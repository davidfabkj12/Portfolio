import { countdown } from './countdown.js';
import { passage } from './transitions.js?v=5';

const dialog = document.querySelector('.experience');
const get = selector => dialog.querySelector(selector);
const map = document.querySelector('.map');
const origin = document.createComment('emplacement de la carte');
map.before(origin);
const phone = get('[data-phone]');
const image = get('.device img');
const next = get('[data-next]');
const prev = get('[data-prev]');
const hold = get('[data-hold]');
const trip = get('.trip');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Le signal distingue la mise en attente, la réception serveur et la remise aux secours.
const scenes = {
  start: [0, 0, '2-ouverture2g', 'Urgence médicale', 'Appuyez sur SOS sur le téléphone.', 'SOS', 'count'],
  count: [0, 0, null, 'Envoi dans…', '', null, 'offline'],
  offline: [0, 1, null, 'Réseau coupé', 'Le SOS reste sur le téléphone.', 'Rétablir le réseau', 'server'],
  server: [1, 1, null, 'SOS reçu', 'Le serveur cherche un secouriste.', null, 'alert'],
  alert: [2, 2, '2-alerte', 'À vous d’intervenir', 'Acceptez la mission avec « J’y vais ».', 'J’y vais', 'accepted'],
  accepted: [2, 3, '4-mission', 'Mission acceptée', 'Appuyez sur « Je pars » pour suivre l’ambulance.', 'Je pars', 'ride'],
  ride: [2, 3, null, 'En route', ''],
  arrived: [2, 4, '6-coupure', 'Sur place, hors ligne', 'La confirmation d’arrivée attend le réseau.', 'Rétablir le réseau', 'online'],
  online: [2, 5, '7-place', 'Arrivée confirmée', 'Appuyez sur « Terminer » pour envoyer le rapport simulé.', 'Terminer', 'done'],
  done: [2, 6, '10-fini', 'Rapport reçu', 'La mission est terminée.', 'Rejouer', 'start']
};
let delivery;
let state;
const timer = countdown(get('output'), () => show('offline'));
const journey = passage(dialog, progress => {
  map.dispatchEvent(new CustomEvent('travel', { detail: progress }));
}, () => show('arrived'));
function restoreMap() {
  if (trip.contains(map)) origin.after(map);
}
function show(id) {
  if (!dialog.open) return;
  clearTimeout(delivery);
  timer.stop();
  if (state === 'ride') journey.stop();
  if (id === 'ride' && (!map.classList.contains('ready') || reduced.matches)) id = 'arrived';
  state = id;
  const [phase, frame, file, title, hint, action] = scenes[id];
  const driving = id === 'ride';
  dialog.dataset.state = id;
  get('.signal').dataset.phase = phase;
  get('.signal').hidden = !['start','count','offline','server','alert'].includes(id);
  get('#scene-title').textContent = title;
  get('[data-hint]').textContent = hint;
  image.parentElement.hidden = !file;
  const onPhone = ['start','alert','accepted','online'].includes(id);
  phone.hidden = !onPhone;
  if (file) {
    image.src = 'ecrans/' + file + '.png';
    image.alt = title;
    phone.setAttribute('aria-label', action);
  }
  trip.hidden = !driving;
  get('.offline').hidden = !!file || driving;
  get('output').textContent = id === 'server' ? '✓' : id === 'offline' ? 'En attente' : '';
  prev.hidden = id !== 'count';
  next.hidden = onPhone || !action;
  next.textContent = action || '';
  for (const el of [hold,get('[data-skip]'),get('progress')]) el.hidden = !driving;
  if (driving) trip.append(map);
  else restoreMap();
  map.dataset.frame = frame;
  map.dispatchEvent(new Event('viewchange'));
  if (id === 'count') timer.start();
  if (driving) journey.start();
  if (id === 'server') delivery = setTimeout(() => show('alert'), 1700);
  const target = driving ? hold : onPhone ? phone : !prev.hidden ? prev : action ? next : get('#scene-title');
  target.focus({preventScroll:true});
}
function openTour() {
  if (dialog.open) return;
  dialog.showModal();
  show('start');
}
document.querySelector('[data-start]').onclick = openTour;
document.querySelector('[data-start]').disabled = false;

get('[data-exit]').onclick = () => dialog.close();
dialog.addEventListener('close', () => {
  clearTimeout(delivery);
  timer.stop();
  journey.stop();
  restoreMap();
  map.dataset.frame = -1;
  map.dispatchEvent(new Event('viewchange'));
});
phone.onclick = next.onclick = () => show(scenes[state][6]);
prev.onclick = () => show('start');
if (location.hash === '#parcours') openTour();
