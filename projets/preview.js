export function preview(stage, setView, freeze) {
  const btn = stage.querySelector('[data-preview]');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!btn) return;
  let started = prefersReduced;
  const toggle = stage.querySelector('[data-switch]');
  const model = stage.querySelector('.model');
  const output = stage.querySelector('.fallback');
  function reveal(show) {
    stage.classList.toggle('result', show);
    model.inert = show;
    output.inert = !show;
    toggle.textContent = show ? 'Vue 3D' : 'Voir le résultat';
  }
  reveal(prefersReduced);

  let rafId = 0, start = 0, paused = true, currentStep = 0;
  const steps = [
    { t: 650, view: 1 },
    { t: 1550, view: 2 },
    { t: 2850, view: null }
  ];

  const updateBtn = () => btn.textContent = paused ? 'Rejouer' : 'Pause';
  const cancel = () => { if (!paused && currentStep < steps.length) freeze(); paused = true; cancelAnimationFrame(rafId); currentStep = 0; updateBtn(); };
  const tick = (now) => {
    if (!start) start = now;
    const elapsed = now - start;
    while (currentStep < steps.length && elapsed >= steps[currentStep].t) {
      if (steps[currentStep].view !== null) setView(steps[currentStep].view);
      currentStep++;
    }
    if (currentStep < steps.length) rafId = requestAnimationFrame(tick);
    else { cancel(); reveal(true); }
  };

  const startDemo = () => { if (paused) { paused = false; start = 0; currentStep = 0; rafId = requestAnimationFrame(tick); updateBtn(); } };

  btn.addEventListener('click', (e) => { e.stopPropagation(); if (paused) {started = true; reveal(false); setView(0, false); startDemo();} else cancel(); });
  toggle.addEventListener('click', () => {
    started = true;
    cancel();
    const show = !stage.classList.contains('result');
    reveal(show);
    if (!show) setView(0);
  });
  stage.addEventListener('pointerdown', (e) => { if (!e.target.closest('.playback')) {started = true; cancel();} });
  stage.addEventListener('keydown', (e) => { if (!e.target.closest('.playback')) {started = true; cancel();} });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) cancel();
    else if (!started && entry.intersectionRatio >= .4 && !document.hidden) {
      started = true;
      startDemo();
    }
  }, {threshold: [0,.4]});
  // La démonstration commence une fois la planète atteinte.
  Promise.resolve(window.atterrissage?.fini).then(() => observer.observe(stage));
}
