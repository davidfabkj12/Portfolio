export function countdown(display, done) {
  let timer = null;
  let current = 3;
  let visibilityHandler = null;

  const tick = () => {
    if (current > 0) {
      display.textContent = current--;
      timer = setTimeout(tick, 1000);
    } else {
      display.textContent = '';
      stop(); done();
    }
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      if (timer) clearTimeout(timer);
      timer = null;
    } else if (display.textContent) {
      timer = setTimeout(tick, 1000);
    } else {
      tick();
    }
  };

  const start = () => {
    stop();
    current = 3;
    display.textContent = "";
    visibilityHandler = onVisibilityChange;
    document.addEventListener('visibilitychange', visibilityHandler);
    if (!document.hidden) tick();
  };

  const stop = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    if (visibilityHandler) {
      document.removeEventListener('visibilitychange', visibilityHandler);
      visibilityHandler = null;
    }
  };

  return { start, stop };
}
