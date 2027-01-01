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
