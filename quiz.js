// Quiz « Quel programme pour toi ? » — lead magnet ILAM.NRV.
// La clé "publishable" Supabase est publique par conception : elle ne donne accès qu'à capture_lead.
(function () {
  "use strict";
  const SUPABASE_URL = "https://cgpqkeuxdhkydkheqmja.supabase.co";
  const SUPABASE_KEY = "sb_publishable_RktySkz4hVgMCdM8EKS4Aw_o5-29vI3";
  const $ = (id) => document.getElementById(id);

  const Q = [
    { key: "goal", q: "Ton objectif numéro 1 ?", opts: [
      ["tonif", "Perdre du poids et me tonifier", "Me sentir bien dans mon corps"],
      ["fess", "Muscler mes fessiers et mes jambes", "Du galbe, de la force"],
      ["run", "Courir, ou courir plus loin", "Enfin aimer la course"],
      ["hyb", "Devenir une athlète complète", "Force + cardio, HYROX"]
    ] },
    { key: "place", q: "Tu t’entraînes où ?", opts: [
      ["maison", "À la maison", "Pas de salle, ou pas envie"],
      ["salle", "En salle", "J’ai un abonnement ou je vais en prendre un"],
      ["any", "Peu importe", "Je m’adapte"]
    ] },
    { key: "level", q: "Ton niveau, honnêtement ?", opts: [
      ["1", "Je débute ou je reprends", "Après une longue pause, ou jamais vraiment commencé"],
      ["2", "Je m’entraîne depuis quelques mois", "Mais sans vraie méthode"],
      ["3", "Je m’entraîne depuis plus d’un an", "Régulièrement, et je veux passer un cap"]
    ] },
    { key: "block", q: "Qu’est-ce qui t’a fait lâcher jusqu’ici ?", opts: [
      ["plan", "Je ne savais pas quoi faire", "Trop d’infos, aucun plan clair"],
      ["motiv", "Je perds la motivation toute seule", "Au bout de 3 semaines, j’arrête"],
      ["time", "Je manque de temps", "Il me faut des séances efficaces"]
    ] },
    { key: "support", q: "Tu veux avancer comment ?", opts: [
      ["seule", "Avec un plan clair, j’avance seule", "Le programme dans l’appli, à mon rythme"],
      ["suivie", "Suivie chaque semaine, recadrée", "Quelqu’un derrière moi qui ne me lâche pas"]
    ] }
  ];

  const A = {};
  let i = 0;

  // Deux réponses possibles : l'accompagnement (Signature, Élite) ou l'appli ONE NRV. Aucun prix.
  const suivie = () => A.support === "suivie";

  function renderQuestion() {
    const item = Q[i];
    $("qz-step").textContent = "QUESTION " + (i + 1) + " / " + Q.length;
    $("qz-q").textContent = item.q;
    $("qz-bar").style.width = Math.round((i / Q.length) * 100) + "%";
    const box = $("qz-options");
    box.textContent = "";
    item.opts.forEach(([val, label, hint]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "qz-opt";
      b.setAttribute("aria-pressed", A[item.key] === val ? "true" : "false");
      b.append(label);
      const s = document.createElement("small");
      s.textContent = hint;
      b.append(s);
      b.addEventListener("click", () => {
        A[item.key] = val;
        if (i < Q.length - 1) { i++; renderQuestion(); $("qz-q").focus(); }
        else showForm();
      });
      box.append(b);
    });
    $("qz-back").hidden = i === 0;
  }

  function showForm() {
    $("qz-bar").style.width = "100%";
    $("qz-questions").hidden = true;
    $("qz-form").hidden = false;
    $("qz-name").focus();
  }

  $("qz-back").addEventListener("click", () => { if (i > 0) { i--; renderQuestion(); } });

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function btn(href, label, primary) {
    const a = el("a", "button " + (primary ? "button-primary" : "button-outline"));
    a.href = href; a.append(label + " ");
    const s = el("span", "", "↗"); s.setAttribute("aria-hidden", "true"); a.append(s);
    return a;
  }

  function renderResult(name) {
    const box = $("qz-result");
    box.textContent = "";
    const card = el("div", "qz-result");
    card.append(el("p", "eyebrow", "TON RÉSULTAT, " + name.toUpperCase()));
    const ul = el("ul", "qz-why");
    const act = el("div", "qz-actions");
    const alt = el("div", "qz-alt");
    if (suivie()) {
      card.append(el("h2", "", "Signature ou Élite"));
      card.append(el("p", "", "Tu me l’as dit : tu veux être suivie. Ce n’est pas un problème de volonté, c’est un problème de cadre. Et le cadre, c’est mon métier."));
      ["16 ou 24 semaines, à distance, pour ton corps et ta tête", "Un groupe de femmes, et un call chaque semaine", "Moi derrière toi : avec moi, t’as pas le choix"].forEach((t) => ul.append(el("li", "", t)));
      act.append(btn("/#contact", "Je postule", true));
      alt.append(el("h3", "", "Pas encore prête ?"));
      alt.append(el("p", "", "Commence seule, à ton rythme, avec mon appli ONE NRV."));
      alt.append(btn("appli.html", "Voir l’appli", false));
    } else {
      card.append(el("h2", "", "L’appli ONE NRV"));
      card.append(el("p", "", "Tu veux avancer seule, avec un plan clair. C’est exactement pour ça que je l’ai créée."));
      const why = ["Tu réponds à quelques questions, tu as ton programme", "Tu choisis ta durée selon ta journée"];
      if (A.block === "motiv") why.push("Un défi chaque mois avec la Team, pour ne pas lâcher");
      else if (A.block === "time") why.push("20 minutes, 40 ou 1 heure : c’est toi qui décides");
      else why.push("Des séances guidées en vidéo : fini les vidéos au hasard");
      why.forEach((t) => ul.append(el("li", "", t)));
      act.append(btn("appli.html", "Je découvre l’appli", true));
      alt.append(el("h3", "", "Et si tu lâches encore ?"));
      alt.append(el("p", "", "Avec Signature et Élite, je suis derrière toi pendant 16 ou 24 semaines."));
      alt.append(btn("/#contact", "Je postule", false));
    }
    card.append(ul, act, alt);
    const again = el("button", "qz-back qz-restart", "↺ Refaire le quiz");
    again.type = "button";
    again.addEventListener("click", () => { Object.keys(A).forEach((k) => delete A[k]); i = 0; box.hidden = true; $("qz-questions").hidden = false; renderQuestion(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    card.append(again);
    box.append(card);
    box.hidden = false;
    $("qz-form").hidden = true;
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function save(name, email, result) {
    const res = await fetch(SUPABASE_URL + "/rest/v1/rpc/capture_lead", {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ p_first_name: name, p_email: email, p_source: "quiz", p_result: result, p_consent: true })
    });
    if (!res.ok) throw new Error("save " + res.status);
    try { fetch(SUPABASE_URL + "/functions/v1/systemeio-sync", { method: "POST", headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY }, body: "{}", keepalive: true }).catch(() => {}); } catch (e) { /* rien */ }
  }

  $("qz-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const status = $("qz-status");
    const name = $("qz-name").value.trim();
    const email = $("qz-email").value.trim();
    status.className = "ch-status is-error";
    if (!name) { status.textContent = "Indique ton prénom."; $("qz-name").focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = "Indique un email valide."; $("qz-email").focus(); return; }
    if (!$("qz-consent").checked) { status.textContent = "Coche la case pour recevoir ton résultat."; $("qz-consent").focus(); return; }
    status.className = "ch-status"; status.textContent = "Je calcule ton résultat…";
    const result = suivie() ? "coaching|signature-elite" : "programme|appli-one-nrv";
    try { await save(name, email, result); } catch (e) { /* le résultat s'affiche quand même */ }
    status.textContent = "";
    renderResult(name);
  });

  renderQuestion();
})();
