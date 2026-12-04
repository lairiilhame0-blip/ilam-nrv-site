// Animations du site ILAM.NRV (même DA, seulement du mouvement).
// Sans JavaScript ou avec « réduire les animations », tout reste affiché normalement.
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  // Bande qui défile sous l'accueil
  var hero = document.querySelector(".hero");
  if (hero) {
    var words = ["TON CORPS. TES RÈGLES.", "TEAM NRV", "PLUS FORTES ENSEMBLE", "SANS JUGEMENT. SANS COMPARAISON.", "FORTE, JAMAIS SEULE"];
    var row = words.map(function (w) { return "<span>" + w + "</span><i>●</i>"; }).join("");
    var band = document.createElement("div");
    band.className = "nrv-ticker";
    band.setAttribute("aria-hidden", "true");
    band.innerHTML = '<div class="nrv-track">' + row + row + "</div>";
    hero.insertAdjacentElement("afterend", band);
  }

  if (reduce || !("IntersectionObserver" in window)) return;
  root.classList.add("nrv-js");

  // Numéro de chaque dossard pour l'allumage un par un
  var tags = document.querySelectorAll(".roster-grid .roster-tag");
  for (var i = 0; i < tags.length; i++) tags[i].style.setProperty("--i", i);

  // Éléments qui apparaissent au défilement
  var targets = document.querySelectorAll(
    "main section:not(.hero) h2, .program-card, .how-steps li, main section:not(.hero) .photo-frame, .team-message, .about-copy, .studio-copy"
  );
  for (var j = 0; j < targets.length; j++) targets[j].classList.add("nrv-reveal");

  var countUp = function (el, end) {
    var t0 = performance.now(), dur = 1500;
    var step = function (now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(end * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add("is-in");
      io.unobserve(el);
      if (el.classList.contains("roster-counter")) {
        var node = el.firstChild;
        var m = node && node.nodeType === 3 && node.textContent.match(/^(\d+)(.*)$/);
        if (m) {
          var num = document.createElement("b");
          num.style.cssText = "font-weight:inherit;color:inherit";
          num.textContent = "0";
          node.textContent = m[2];
          el.insertBefore(num, node);
          countUp(num, parseInt(m[1], 10));
        }
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".nrv-reveal, .roster-grid, .roster-counter").forEach(function (el) { io.observe(el); });

  // Sécurité : si un élément n'a pas été vu au bout de 4 s (impression, capture), on l'affiche.
  setTimeout(function () {
    document.querySelectorAll(".nrv-reveal:not(.is-in)").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) el.classList.add("is-in");
    });
  }, 4000);
})();
