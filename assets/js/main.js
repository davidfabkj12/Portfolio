(function () {
  "use strict";

  var header = document.querySelector(".header");
  var toggler = document.querySelector(".navbar-toggler");
  var menu = document.querySelector(".navbar-collapse");
  var links = Array.prototype.slice.call(document.querySelectorAll(".menu-scroll"));
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ===== En-tête collant
  // L'ancienne version changeait l'image d'un logo absent : une erreur à chaque défilement.
  function onScrollHeader() {
    header.classList.toggle("sticky", window.pageYOffset > 10);
  }

  // ===== Lien actif selon la section visible
  function onScrollActive() {
    var pos = window.pageYOffset + 100;
    var current = null; // dans l'accueil, aucune section du menu n'est active
    links.forEach(function (link) {
      var target = document.querySelector(link.getAttribute("href"));
      if (target && target.offsetTop <= pos) current = link;
    });
    // En bas de page, la dernière section est active même si elle est courte
    if (window.innerHeight + window.pageYOffset >= document.body.offsetHeight - 4) {
      current = links[links.length - 1];
    }
    links.forEach(function (link) {
      var active = link === current;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScrollHeader();
      onScrollActive();
      ticking = false;
    });
  }, { passive: true });
  onScrollHeader();
  onScrollActive();

  // ===== Menu mobile
  function setMenu(open) {
    toggler.classList.toggle("active", open);
    menu.classList.toggle("show", open);
    toggler.setAttribute("aria-expanded", String(open));
    toggler.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  }
  toggler.addEventListener("click", function (event) {
    event.stopPropagation();
    setMenu(!menu.classList.contains("show"));
  });
  document.addEventListener("click", function (event) {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu.classList.contains("show")) {
      setMenu(false);
      toggler.focus();
    }
  });
  // Un lien choisi ferme le menu ; le défilement doux et le décalage passent par le CSS
  links.forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });

  // ===== Apparition des blocs (désactivée si l'utilisateur réduit les animations)
  if (!reducedMotion && typeof WOW === "function") {
    new WOW({ mobile: true }).init();
  }
})();
