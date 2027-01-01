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
    done();
  };
  const tick = now => {
    if (!running) return;
    if (!held && !document.hidden) elapsed += Math.max(0, now - last);
    last = now;
    const p = Math.min(elapsed / 5600, 1);
    const eased = easing(p);
    progress.value = eased;
    if (!held) paint(eased);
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
  };
  const toggle = () => holdHandler();
  return {
    start,
    stop,
    toggle,
    finish
  };
}
