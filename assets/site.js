// Rejoue le test de coupure du mémoire Alerte Géo.
// 100 alertes, une toutes les 0,5 s ; coupure de 20 s à 30 s (alertes 40 à 59).
// Session persistante : les alertes de la coupure attendent puis sont livrées (100 %).
// Session propre : 19 d'entre elles sont perdues (81 %, moyenne mesurée).
(function () {
  var strip = document.getElementById("strip");
  var result = document.getElementById("bench-result");
  if (!strip || !result) return;

  var TOTAL = 100, CUT_START = 40, CUT_END = 60, STEP_MS = 32;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timers = [];
  var dots = [];

  var TEXT = {
    persist: "100 alertes sur 100 livrées. Celles envoyées pendant la coupure restent en file sur le serveur MQTT et arrivent dès la reconnexion, avec jusqu’à 9,5 s de retard.",
    clean: "81 alertes sur 100 livrées. Sans session persistante, le serveur ne garde rien pour le téléphone déconnecté : les alertes de la coupure sont perdues."
  };

  for (var i = 0; i < TOTAL; i++) {
    var cell = document.createElement("span");
    cell.className = "cell" + (i >= CUT_START && i < CUT_END ? " in-cut" : "");
    var dot = document.createElement("i");
    dot.className = "dot";
    cell.appendChild(dot);
    strip.appendChild(cell);
    dots.push(dot);
  }

  function inCut(i) { return i >= CUT_START && i < CUT_END; }
  // En session propre, la première alerte de la fenêtre part avant que la coupure ne soit effective.
  function lost(i, mode) { return mode === "clean" && i > CUT_START && i < CUT_END; }

  function finalState(i, mode) { return lost(i, mode) ? "is-lost" : "is-ok"; }

  function set(dot, state) {
    dot.className = "dot is-sent " + state;
  }

  function run(mode) {
    timers.forEach(clearTimeout);
    timers = [];
    result.textContent = "";

    if (reduced) {
      dots.forEach(function (d, i) { set(d, finalState(i, mode)); });
      result.textContent = TEXT[mode];
      return;
    }

    dots.forEach(function (d) { d.className = "dot"; });

    dots.forEach(function (d, i) {
      timers.push(setTimeout(function () {
        set(d, inCut(i) && !(mode === "clean" && i === CUT_START) ? "is-wait" : "is-ok");
      }, i * STEP_MS));
    });

    // Reconnexion : les alertes en attente sont livrées ou perdues.
    timers.push(setTimeout(function () {
      for (var i = CUT_START; i < CUT_END; i++) set(dots[i], finalState(i, mode));
    }, CUT_END * STEP_MS + 120));

    timers.push(setTimeout(function () {
      result.textContent = TEXT[mode];
    }, TOTAL * STEP_MS + 200));
  }

  document.querySelectorAll('input[name="mode"]').forEach(function (input) {
    input.addEventListener("change", function () { if (input.checked) run(input.value); });
  });

  // Lance l'animation quand la figure devient visible.
  var started = false;
  function start() {
    if (started) return;
    started = true;
    var checked = document.querySelector('input[name="mode"]:checked');
    run(checked ? checked.value : "persist");
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { start(); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(strip);
  } else {
    start();
  }
})();
