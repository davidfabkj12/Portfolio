/** Montre une capture en grand ; Échap, le fond ou le bouton la ferment. */
export function agrandir(img) {
  const dialog = document.createElement('dialog');
  const clone = img.cloneNode();
  const caption = document.createElement('p');
  caption.textContent = img.alt || '';
  const closeBtn = document.createElement('button');
  closeBtn.textContent = 'Fermer';
  dialog.setAttribute('aria-label', img.alt);
  dialog.append(clone, caption, closeBtn);
  document.body.appendChild(dialog);
  dialog.showModal();
  document.documentElement.style.overflow = 'hidden';

  const close = () => { dialog.close(); dialog.remove(); document.documentElement.style.overflow = ''; };
  closeBtn.addEventListener('click', close);
  dialog.addEventListener('click', e => e.target === dialog && close());
  dialog.addEventListener('cancel', close, {once: true});
}
export function enhance(stage) {
  const canvas = stage.querySelector('canvas');
  const buttons = [...stage.querySelectorAll('.controls button[data-view]')];
  let dragDist = 0, startX = 0, startY = 0, isDragging = false;

  canvas.addEventListener("keydown", e => {
    if (e.key === "Enter") buttons[(buttons.findIndex(b => b.ariaPressed === "true") + 1) % buttons.length].click();
  });


  canvas?.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    startX = e.clientX; startY = e.clientY; dragDist = 0; isDragging = true;
  }, {passive: true});

  const pointerMove = e => { if (isDragging) dragDist = Math.max(dragDist, Math.hypot(e.clientX - startX, e.clientY - startY)); };
  const pointerUp = e => {
    if (!isDragging || !e.isPrimary) return; isDragging = false;
    if (dragDist <= 6) {
      const current = buttons.findIndex(b => b.matches('[aria-pressed="true"]'));
      buttons[(current + 1) % buttons.length]?.click();
    }
  };
  canvas.addEventListener('pointermove', pointerMove, {passive: true});
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', () => isDragging = false);
  window.addEventListener('scroll', () => isDragging = false, {passive: true});


  document.querySelectorAll('.fallback figure img').forEach(img => {
    const btn = document.createElement('button');
    btn.title = 'Agrandir la capture';
    btn.setAttribute('aria-label', 'Agrandir la capture');
    img.parentNode.insertBefore(btn, img);
    btn.prepend(img);

    btn.addEventListener('click', () => agrandir(img));
  });
}
