export function atlas(root, items, onChoose) {
  const list = root.querySelector('.destinations');
  const dismissBtn = root.querySelector('[data-dismiss]');
  const frag = document.createDocumentFragment();

  items.forEach((item, i) => {
    const art = document.createElement('article');
    art.className = 'destination';
    art.style.setProperty('--accent', item.color);

    const num = document.createElement('span');
    num.className = 'num';
    num.textContent = `${String(i + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    art.appendChild(num);

    const globe = document.createElement('div');
    globe.className = 'globe';
    globe.setAttribute('aria-hidden', 'true');
    art.appendChild(globe);

    const h3 = document.createElement('h3');
    h3.textContent = item.title;
    art.appendChild(h3);

    const p = document.createElement('p');
    p.textContent = item.category;
    art.appendChild(p);

    const flyBtn = document.createElement('button');
    flyBtn.textContent = 'Voyager';
    flyBtn.addEventListener('click', () => { root.close(); onChoose(i); });
    art.appendChild(flyBtn);

    const link = document.createElement('a');
    link.textContent = 'Ouvrir ↗';
    link.href = item.href;
    flyBtn.setAttribute('aria-label', 'Voyager vers '+item.title);
    link.setAttribute('aria-label', 'Ouvrir le projet '+item.title);
    art.appendChild(link);

    frag.appendChild(art);
  });

  list.appendChild(frag);

  const close = () => root.close();
  dismissBtn.addEventListener('click', close);
  root.addEventListener('click', e => e.target === root && close());

  return () => { root.showModal(); dismissBtn.focus(); };
}
