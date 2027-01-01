export function navigation(stage, rotate) {
  const model = stage.querySelector('.model');

  // --- Rotation buttons (overlay on model) ---
  const createRotationBtn = (direction) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.rotate = direction;
    btn.setAttribute('aria-label', direction === 'left' ? 'Rotation vers la gauche' : 'Rotation vers la droite');

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute('d', direction === 'left'
      ? 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z'
      : 'M8.59 7.41L10 6l6 6-6 6-1.41-1.41L13.17 12z');
    svg.appendChild(path);
    btn.appendChild(svg);

    btn.addEventListener('click', () => rotate(direction === 'left' ? -0.35 : 0.35));
    return btn;
  };

  model.appendChild(createRotationBtn('left'));
  model.appendChild(createRotationBtn('right'));
}
