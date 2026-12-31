export function relay(root, onReady) {
  const btn = root.querySelector('[data-connect]');
  const res = root.querySelector('[data-result]');
  const steps = [...root.querySelectorAll('ol li')];
  const labels = [{
    btn: 'Rétablir le réseau',
    res: 'Le SOS reste sur ce téléphone. Personne ne l’a encore reçu.'
  }, {
    btn: 'Transmettre la demande',
    res: 'Le serveur confirme la réception. Aucun secouriste n’a encore accepté.'
  }, {
    btn: 'Voir la proposition',
    res: 'Le secouriste reçoit une proposition. Il peut encore la refuser.'
  }];
  let stage = 0;
  function render() {
    root.dataset.stage = stage;
    root.querySelector('h2').firstChild.nodeValue = ['Le réseau coupe', 'Le SOS est reçu', 'La demande arrive'][stage];
    steps.forEach((li, i) => {
      li.dataset.reached = i <= stage;
      if (i === stage) li.setAttribute('aria-current', 'step');else li.removeAttribute('aria-current');
    });
    if (stage < 3) {
      btn.textContent = labels[stage].btn;
      res.textContent = labels[stage].res;
    }
  }
  function next() {
    if (++stage === 3) {
      close();
      onReady();
      return;
    }
    render();
  }
  function open() {
    stage = 0;
    root.hidden = false;
    render();
  }
  function close() {
    root.hidden = true;
  }
  btn.onclick = next;
  return {
    open,
    close
  };
}
export function passage(root, paint, done) {
  const progress = root.querySelector('progress');
  const holdBtn = root.querySelector('[data-hold]');
  const skipBtn = root.querySelector('[data-skip]');
  let raf = 0,
    elapsed = 0,
    last = 0,
    held = false,
    running = false;
  let holdHandler, skipHandler, visHandler;
  const easing = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const cleanup = () => {
    raf && cancelAnimationFrame(raf);
    document.removeEventListener('visibilitychange', visHandler);
    holdBtn?.removeEventListener('click', holdHandler);
    skipBtn?.removeEventListener('click', skipHandler);
    raf = elapsed = last = 0;
    held = running = false;
  };
  const finish = () => {
    if (!running) return;
    running = false;
    cleanup();
    progress.value = 1;
    paint(1);
    root.hidden = true;
    done();
  };
  const tick = now => {
    if (!running) return;
    if (!held && !document.hidden) elapsed += Math.max(0, Math.min(100, now - last));
    last = now;
    const p = Math.min(elapsed / 5600, 1);
    const eased = easing(p);
    progress.value = eased;
    paint(eased);
    if (p >= 1) finish();else raf = requestAnimationFrame(tick);
  };
  visHandler = () => {
    if (!held && running) last = performance.now();
  };
  holdHandler = () => {
    if (!running) return;
    held = !held;
    holdBtn.textContent = held ? 'Reprendre' : 'Pause';
    if (!held) last = performance.now();
  };
  skipHandler = finish;
  const start = () => {
    cleanup();
    running = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    root.hidden = false;
    progress.value = 0;
    paint(0);
    holdBtn.textContent = 'Pause';
    elapsed = 0;
    last = performance.now();
    document.addEventListener('visibilitychange', visHandler);
    holdBtn?.addEventListener('click', holdHandler);
    skipBtn?.addEventListener('click', skipHandler);
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cleanup();
    root.hidden = true;
  };
  const toggle = () => holdHandler();
  return {
    start,
    stop,
    toggle,
    finish
  };
}
