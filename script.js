// Only publish real testimonials provided by the coach.
const REVIEWS = [];
const CONFIG = {
  stripePaymentLinks: { musculation: "https://buy.stripe.com/5kQ9AVd2t2Gc4Az6QMawo02", hybride: "https://buy.stripe.com/7sYfZjbYpfsY5ED1wsawo01", hyrox: "https://buy.stripe.com/00w9AVaUl94AaYX3EAawo00" },
  formAction: "https://formsubmit.co/ajax/lairiilhame0@gmail.com"
};
const teamRoster = [
  "Linda", "Marjo", "Hind", "Rachida", "Sabrina", "Ekram", "Zineb", "Julie", "Sabrina 2",
  "Florange", "Ummu", "Aya", "Nafissa", "Nassima", "Khadija", "Diama", "Amina", "Émilie",
  "Myriam", "Ronie", "Nadia", "Hasnaa", "Fatou", "Eve", "Samira", "Nacéra", "Audrey", "Astou",
  "Blandine", "Joanna", "Sofia", "Fadma", "Soukaina", "Sylvie", "Coralie", "Léa", "Wafa", "Souadou", "Abla", "Sonia", "Clem",
  "Mariam", "Mona", "Élisabeth", "Félanie"
];
const roster = document.querySelector("#team-roster");
teamRoster.forEach((name, index) => {
  const item = document.createElement("li");
  item.className = "roster-tag";
  const number = String(index + 1).padStart(3, "0");
  const matricule = document.createElement("span");
  matricule.textContent = `NRV-${number}`;
  const memberName = document.createElement("strong");
  memberName.textContent = name;
  item.append(matricule, memberName);
  roster.append(item);
});
const growthTag = document.createElement("li");
growthTag.className = "roster-tag roster-growth";
growthTag.textContent = "ET BIEN D'AUTRES…";
roster.append(growthTag);
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

// Load the approved reviews after the main deferred script.
const approvedReviewsScript = document.createElement('script');
approvedReviewsScript.src = 'reviews.js?v=3';
approvedReviewsScript.defer = true;
document.body.append(approvedReviewsScript);

// All three online programmes are cancellable without commitment.
document.querySelectorAll('.program-card .price').forEach((price) => {
  if (price.nextElementSibling?.classList.contains('no-commit')) return;
  const label = document.createElement('p');
  label.className = 'no-commit';
  label.textContent = 'SANS ENGAGEMENT';
  label.style.cssText = 'margin:-.5rem 0 1rem;color:#a9ab83;font:700 .7rem/1.5 "Space Mono",monospace;letter-spacing:.1em';
  price.insertAdjacentElement('afterend', label);
});

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Ouvrir le menu" : "Fermer le menu");
  mainNav.classList.toggle("is-open", !isOpen);
});
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Ouvrir le menu");
    mainNav.classList.remove("is-open");
  });
});
document.querySelectorAll("[data-program]").forEach((link) => {
  const key = link.dataset.program.toLowerCase();
  const paymentUrl = CONFIG.stripePaymentLinks[key];
  if (paymentUrl) {
    link.href = paymentUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.addEventListener("click", () => {
      document.querySelector('select[name="goal"]').value = link.dataset.program;
    });
  }
});
// Stop waiting when the delivery service does not answer.
async function submitToFormSubmit(form) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    return await fetch(CONFIG.formAction, {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      signal: controller.signal
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
function showFormError(status) {
  status.textContent = "Oups, l’envoi n’a pas fonctionné. Écris-moi directement sur ";
  const whatsappLink = document.createElement("a");
  whatsappLink.href = "https://wa.me/33601022268";
  whatsappLink.target = "_blank";
  whatsappLink.rel = "noopener noreferrer";
  whatsappLink.textContent = "WhatsApp";
  status.append(whatsappLink, document.createTextNode("."));
}
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  const submitButton = contactForm.querySelector("[type=submit]");
  submitButton.disabled = true;
  formStatus.textContent = "Envoi en cours…";
  try {
    const data = new FormData(contactForm);
    if (data.get("_honey")) { formStatus.textContent = "Candidature reçue ! Je la lis et je te rappelle très vite."; contactForm.reset(); return; }
    // Candidature enregistrée dans Supabase (l'ancien service mail ne livre plus depuis le 12/11).
    const SB = "https://cgpqkeuxdhkydkheqmja.supabase.co";
    const KEY = "sb_publishable_RktySkz4hVgMCdM8EKS4Aw_o5-29vI3";
    const response = await fetch(SB + "/rest/v1/rpc/submit_candidature", {
      method: "POST",
      headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ p_prenom: data.get("firstName"), p_email: data.get("email"), p_telephone: data.get("phone"), p_niveau: data.get("niveau"), p_objectif: data.get("objectif_3_mois"), p_budget: data.get("budget"), p_attire: data.get("goal"), p_quand: data.get("time") })
    });
    if (!response.ok) throw new Error("Form submission failed");
    // Mail d'alerte à Ilam (Brevo), puis copie par l'ancien service si jamais il repart. Rien ne bloque la candidate.
    fetch(SB + "/functions/v1/candidature-alerte", { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY }, body: "{}", keepalive: true }).catch(() => {});
    submitToFormSubmit(contactForm).catch(() => {});
    formStatus.textContent = "Candidature reçue ! Je la lis et je te rappelle très vite.";
    // Signature : elle choisit son rendez-vous tout de suite. Pas pour le présentiel, ni si elle n'est pas prête.
    if (data.get("goal") !== "Coaching en présentiel" && !/^Non/.test(data.get("budget"))) {
      try { sessionStorage.setItem("nrv-rdv", JSON.stringify({ prenom: data.get("firstName"), email: data.get("email"), tel: data.get("phone") })); } catch {}
      const rdvLink = document.createElement("a");
      rdvLink.href = "rendez-vous.html";
      rdvLink.className = "button button-violet";
      rdvLink.style.cssText = "display:flex;margin:1rem 0";
      rdvLink.textContent = "Je choisis mon rendez-vous";
      formStatus.textContent = "Candidature reçue ! Dernière étape : choisis le moment où on se parle.";
      formStatus.append(rdvLink);
    }
    contactForm.reset();
  } catch {
    showFormError(formStatus);
  } finally {
    submitButton.disabled = false;
  }
});
const reviewForm = document.querySelector("#avis-form-fields");
const reviewStatus = document.querySelector("#avis-form-status");
const ratingOptions = document.querySelector("#rating-options");
ratingOptions.addEventListener("change", (event) => {
  if (event.target.matches('input[name="rating"]')) {
    ratingOptions.dataset.rating = event.target.value;
  }
});
reviewForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!reviewForm.reportValidity()) return;
  const submitButton = reviewForm.querySelector("[type=submit]");
  submitButton.disabled = true;
  reviewStatus.textContent = "Envoi en cours…";
  try {
    const data = new FormData(reviewForm);
    if (data.get("_honey")) { reviewStatus.textContent = "Merci !"; reviewForm.reset(); return; }
    const response = await fetch("https://cgpqkeuxdhkydkheqmja.supabase.co/rest/v1/rpc/submit_avis", {
      method: "POST",
      headers: { apikey: "sb_publishable_RktySkz4hVgMCdM8EKS4Aw_o5-29vI3", Authorization: "Bearer sb_publishable_RktySkz4hVgMCdM8EKS4Aw_o5-29vI3", "Content-Type": "application/json" },
      body: JSON.stringify({ p_prenom: data.get("prenom"), p_note: Number(data.get("rating")), p_programme: data.get("program") || null, p_message: data.get("message"), p_consent: data.get("consent") === "oui" })
    });
    if (!response.ok) throw new Error("Review submission failed");
    // Copie par mail en plus (si le service répond), sans bloquer l'avis.
    submitToFormSubmit(reviewForm).catch(() => {});
    reviewStatus.textContent = "Merci guerrière ! Ton avis est en ligne.";
    reviewForm.reset();
    const grid = document.querySelector("#review-grid");
    if (grid && typeof addReviewCard === "function") {
      addReviewCard(grid, String(data.get("prenom")).trim(), String(data.get("message")).split(/\n+/).filter(Boolean), true);
      if (typeof showReviewSection === "function") showReviewSection(document.querySelector("#avis"));
    }
    delete ratingOptions.dataset.rating;
  } catch {
    showFormError(reviewStatus);
  } finally {
    submitButton.disabled = false;
  }
});
