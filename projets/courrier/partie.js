// La partie : le visiteur tient le guichet pour une lettre, de son arrivée à son retour.
import { guichet } from './guichet.js';

const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, hote = document.querySelector('.guichet');
const canvas = hote.querySelector('canvas'), cibles = hote.querySelector('.cibles'), suivi = [...hote.querySelectorAll('.suivi li')], dit = document.querySelector('.david p'), rejouer = hote.querySelector('[data-rejouer]');

let scene;
try { scene = guichet(canvas, calme); hote.classList.add('ready'); } catch (erreur) { console.warn('Guichet 3D indisponible', erreur); }
requestAnimationFrame(() => window.atterrissage?.pret());

if (scene) {
  const NOMS = { tampon: 'Enregistrer', sante: 'Santé', travaux: 'Travaux', finances: 'Finances', telephone: 'Lire le SMS', registre: 'Registre papier', ordi: 'Le système' };
  let choix = {}, occupe = false, garde = false;      // garde : le clavier était sur la scène
  const boutons = Object.fromEntries(Object.entries(NOMS).map(([id, nom]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'objet nomme' + (['sante', 'travaux', 'finances'].includes(id) ? ' dessus' : ''); b.hidden = true; b.dataset.objet = id;
    const s = document.createElement('span'); s.textContent = nom; b.append(s); b.addEventListener('click', () => choisir(id)); cibles.append(b); return [id, b];
  }));

  /** Pose chaque étiquette sur son objet, sans sortir de la scène. */
  function placer() { for (const [id, b] of Object.entries(boutons)) if (!b.hidden) { const [x, y] = scene.projeter(id), d = b.firstChild.offsetWidth / 2; b.style.transform = `translate(${Math.max(d, Math.min(canvas.clientWidth - d, x)) - 24}px,${y - 24}px)`; } }
  /** Tiroirs trop proches pour trois étiquettes de front : elles se resserrent. */
  function serrer() { cibles.classList.toggle('serre', scene.projeter('travaux')[0] - scene.projeter('sante')[0] < 90); }

  function avancer(n) { suivi.forEach((li, i) => { li.classList.toggle('fait', i < n); if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); }
  // Un objet qui disparaît rend le clavier à la page : on le reprend, sauf si le visiteur est parti ailleurs.
  const suitLeClavier = () => garde && [document.body, rejouer].includes(document.activeElement);
  /** Propose une étape : ce que dit David et les objets utilisables. Le clavier suit. */
  function proposer(phrase, actions) {
    const clavier = suitLeClavier(); if (Object.keys(actions).length) garde = false;
    dit.textContent = phrase; choix = actions; for (const [id, b] of Object.entries(boutons)) b.hidden = !(id in actions);
    serrer(); placer();
    if (clavier) Object.values(boutons).find(b => !b.hidden)?.focus({ preventScroll: true });      // ordre affiché, pas celui de la bonne réponse
  }
  async function choisir(id) {
    if (occupe || !choix[id]) return;
    occupe = true; garde = document.activeElement === boutons[id]; const action = choix[id]; for (const b of Object.values(boutons)) b.hidden = true;
    try { await action(); } finally { occupe = false; }
  }

  async function debut() {
    rejouer.hidden = true; avancer(0); proposer('Un courrier vient d’arriver. À vous : enregistrez-le.', {});
    await scene.recommencer();
    proposer(dit.textContent, { tampon: async () => { await scene.tamponner(); avancer(1); trier('N° 0042, attribué tout seul. La lettre parle d’une route abîmée : quel service ?'); } });
  }
  function trier(phrase) {
    const erreur = nom => async () => { await scene.classer(nom, false); trier('Raté, elle revient. Regardez le dessin sur la lettre.'); };
    proposer(phrase, { travaux: async () => { await scene.classer('travaux', true); avancer(2); scene.sonner(); proposer('Bien classée. Le service est prévenu par SMS.', { telephone: async () => { await scene.lire(); avancer(3); chercher('Des semaines plus tard, on vous réclame cette lettre. Où chercher ?'); } }); }, sante: erreur('sante'), finances: erreur('finances') });
  }
  function chercher(phrase, registre = true) {
    proposer(phrase, { ordi: async () => { await scene.retrouver(); avancer(4); const clavier = suitLeClavier(); proposer('Retrouvée ! J’ai conçu et livré ce système pour remplacer le registre papier.', {}); rejouer.hidden = false; if (clavier) rejouer.focus({ preventScroll: true }); },
      ...(registre && { registre: async () => { await scene.feuilleter(); chercher('Page 12, page 57, toujours rien… Essayez le système.', false); } }) });
  }
  rejouer.addEventListener('click', () => { garde = document.activeElement === rejouer; debut(); });

  // Cliquer l'objet lui-même marche aussi
  const ici = e => { const c = canvas.getBoundingClientRect(); return [e.clientX - c.left, e.clientY - c.top]; };
  canvas.addEventListener('click', e => { const id = scene.sous(...ici(e), Object.keys(choix)); if (id) choisir(id); });
  canvas.addEventListener('pointermove', e => { const [x, y] = ici(e), id = !occupe && scene.sous(x, y, Object.keys(choix)); if (e.pointerType !== 'touch') scene.regarder(x / canvas.clientWidth * 2 - 1, y / canvas.clientHeight * 2 - 1); canvas.style.cursor = id ? 'pointer' : ''; for (const [n, b] of Object.entries(boutons)) b.classList.toggle('vise', n === id); });
  scene.apresImage = placer; addEventListener('resize', serrer);

  Promise.resolve(window.atterrissage?.fini).then(debut);
}
