import { relay, passage } from './transitions.js';
export function tour(container, frames, onStep) {
  if (!container || !Array.isArray(frames) || !frames.length) return;

  // --- DOM refs ---
  const startBtn = container.querySelector('[data-start]');
  const intro = container.querySelector('.intro');
  const viewer = container.querySelector('.viewer');
  const screen = viewer?.querySelector('.screen');
  const captionEl = viewer?.querySelector('.caption');
  const roleEl = viewer?.querySelector('.role');
  const countEl = viewer?.querySelector('.count');
  const prevBtn = viewer?.querySelector('[data-prev]');
  const nextBtn = viewer?.querySelector('[data-next]');
  const closeBtn = viewer?.querySelector('[data-close]');
  if (!startBtn || !intro || !viewer || !screen || !captionEl || !roleEl || !countEl || !prevBtn || !nextBtn || !closeBtn) {
    console.warn('[tour] Missing required DOM elements');
    return;
  }

  // --- State ---
  let index = 0;
  let isOpen = false;
  let lastFocused = null;
  const total = frames.length;
  const fmt = n => String(n).padStart(2, '0');

  // --- Helpers ---
  const highlight = reel(viewer, frames, i => {
    index = i;
    updateUI();
  });
  const relayPanel = container.querySelector('.relay');
  const ridePanel = container.querySelector('.ride');
  const resume = i => {
    container.classList.remove('driving');
    viewer.hidden = false;
    index = i;
    updateUI();
    nextBtn.focus();
  };
  const network = relay(relayPanel, () => resume(2));
  relayPanel.querySelector('[data-back]').onclick = () => {
    network.close();
    resume(1);
  };
  const journey = passage(ridePanel, value => {
    map.dispatchEvent(new CustomEvent('travel', {
      detail: value
    }));
  }, () => resume(4));
  const updateUI = () => {
    const frame = frames[index];
    highlight(index);
    screen.src = frame.src;
    screen.alt = frame.alt || '';
    roleEl.textContent = frame.role || '';
    captionEl.textContent = frame.title || '';
    countEl.textContent = `${fmt(index + 1)} / ${fmt(total)}`;
    prevBtn.disabled = index === 0;
    nextBtn.textContent = ['Lancer le SOS', 'Simuler la coupure', 'Accepter', 'Suivre le trajet', 'Rétablir le réseau', 'Terminer', 'Rejouer ↻'][index];
    onStep?.(index);
  };
  const open = () => {
    lastFocused = document.activeElement;
    intro.hidden = true;
    viewer.hidden = false;
    container.classList.add('touring');
    isOpen = true;
    index = 0;
    updateUI();
    nextBtn.focus();
    container.addEventListener('keydown', onKeyDown);
  };
  const close = () => {
    viewer.hidden = true;
    intro.hidden = false;
    container.classList.remove('touring');
    network.close();
    journey.stop();
    container.classList.remove('driving');
    isOpen = false;
    onStep?.(-1);
    container.removeEventListener('keydown', onKeyDown);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    } else {
      startBtn.focus();
    }
  };
  const go = delta => {
    if (!isOpen) return;
    if (delta > 0 && index === 1) {
      viewer.hidden = true;
      network.open();
      relayPanel.querySelector('[data-connect]').focus();
      return;
    }
    if (delta > 0 && index === 3 && map.classList.contains('ready') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      viewer.hidden = true;
      container.classList.add('driving');
      journey.start();
      ridePanel.querySelector('[data-hold]').focus();
      return;
    }
    if (delta > 0 && index === total - 1) {
      index = 0;
    } else if (delta < 0 && index === 0) {
      return;
    } else {
      index = Math.max(0, Math.min(total - 1, index + delta));
    }
    updateUI();
  };

  // --- Events ---
  const onKeyDown = e => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    if (viewer.hidden || !viewer.contains(e.target)) return;
    if (e.key === 'ArrowRight') {
      go(1);
      return;
    }
    if (e.key === 'ArrowLeft') {
      go(-1);
      return;
    }
  };
  startBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => go(-1));
  nextBtn.addEventListener('click', () => go(1));
}
const frames = [['2-ouverture2g', 'Citoyenne', 'Choisir le type d’urgence', 'La position est trouvée. Le bouton SOS reste accessible sous les quatre types d’incident.'], ['3-depart', 'Citoyenne', 'Trois secondes pour annuler', 'Le compte à rebours permet d’interrompre l’envoi ou de le déclencher immédiatement.'], ['2-alerte', 'Secouriste', 'Une mission à 1,1 km', 'Le secouriste voit la distance et les précisions avant de décider s’il intervient.'], ['4-mission', 'Secouriste', 'La mission est acceptée', 'La fiche propose l’itinéraire et le bouton « Je pars ». Le départ reste à confirmer.'], ['6-coupure', 'Secouriste', 'Sur place, sans réseau', 'Le téléphone garde la confirmation d’arrivée jusqu’au retour du réseau.'], ['7-place', 'Secouriste', 'Réseau rétabli', 'La fiche affiche « Sur place ». Un rapport sera demandé pour terminer la mission.'], ['10-fini', 'Secouriste', 'Le rapport est reçu', 'L’application confirme la fin de la mission et propose de revenir à l’accueil.']].map(([file, role, title, alt]) => ({
  src: 'ecrans/' + file + '.png',
  role,
  title,
  alt
}));
const map = document.querySelector('.map');
tour(document.querySelector('#projet'), frames, index => {
  map.dataset.frame = index;
  map.dispatchEvent(new Event('viewchange'));
  if (index >= 0) document.querySelector('.note').textContent = frames[index].alt;
});
export function reel(viewer, frames, goTo) {
  const strip = viewer.querySelector('.strip');
  const buttons = [];
  frames.forEach((frame, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'still';
    btn.setAttribute('aria-label', `${i + 1} ${frame.role} ${frame.title}`);
    btn.addEventListener('click', () => goTo(i));
    const img = document.createElement('img');
    img.src = frame.src;
    img.alt = frame.alt;
    img.loading = 'lazy';
    btn.appendChild(img);
    strip.appendChild(btn);
    buttons.push(btn);
  });
  return index => {
    buttons.forEach((btn, i) => {
      btn.setAttribute('aria-current', i === index ? 'step' : 'false');
    });
  };
}
