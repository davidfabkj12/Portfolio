// La partie commune aux projets à jouer : ce que dit David, les objets à toucher, les étapes, le clavier.
/**
 * creer(canvas, calme) construit la scène ; noms donne l'étiquette de chaque objet, dans l'ordre affiché ;
 * dessus liste ceux dont l'étiquette se place au-dessus ; lisibles, ceux qui portent déjà leur nom à l'écran ; debut(outils) raconte la partie.
 */
export function jeu({ creer, noms, dessus = [], lisibles = [], debut }) {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, hote = document.querySelector('.jeu');
  const canvas = hote.querySelector('canvas'), cibles = hote.querySelector('.cibles'), suivi = [...hote.querySelectorAll('.suivi li')], dit = document.querySelector('.david p'), final = [...hote.querySelectorAll('.note button')], rejouer = hote.querySelector('[data-rejouer]');
  let scene;
  try { scene = creer(canvas, calme); hote.classList.add('ready'); } catch (erreur) { console.warn('Scène 3D indisponible', erreur); }
  requestAnimationFrame(() => window.atterrissage?.pret());
  if (!scene) return;

  let choix = {}, occupe = false, garde = false;      // garde : le clavier était sur la scène
  const boutons = Object.fromEntries(Object.entries(noms).map(([id, nom]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'objet ' + (lisibles.includes(id) ? 'lisible' : 'nomme') + (dessus.includes(id) ? ' dessus' : ''); b.hidden = true; b.dataset.objet = id;
    const s = document.createElement('span'); s.textContent = nom; b.append(s); b.addEventListener('click', () => choisir(id)); cibles.append(b); return [id, b];
  }));
  const visibles = () => Object.values(boutons).filter(b => !b.hidden);

  /** Pose chaque étiquette sur son objet, sans sortir de la scène. */
  function placer() { for (const b of visibles()) { const [x, y] = scene.projeter(b.dataset.objet), d = b.firstChild.offsetWidth / 2; b.style.transform = `translate(${Math.max(d, Math.min(canvas.clientWidth - d, x)) - 24}px,${y - 24}px)`; } }
  /** Étiquettes qui se touchent : elles se resserrent. */
  function serrer() {
    cibles.classList.remove('serre'); placer();
    const r = visibles().map(b => b.firstChild.getBoundingClientRect());
    cibles.classList.toggle('serre', r.some((a, i) => r.slice(i + 1).some(b => Math.min(a.right, b.right) + 6 > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)))); placer();
  }
  // Un objet qui disparaît rend le clavier à la page : on le reprend, sauf si le visiteur est parti ailleurs.
  const suitLeClavier = () => garde && [document.body, rejouer].includes(document.activeElement);

  async function choisir(id) {
    if (occupe || !choix[id]) return;
    occupe = true; garde = document.activeElement === boutons[id]; const action = choix[id]; for (const b of visibles()) b.hidden = true;
    try { await action(); } finally { occupe = false; }
  }
  const outils = {
    scene,
    avancer(n) { suivi.forEach((li, i) => { li.classList.toggle('fait', i < n); if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); },
    /** Propose une étape : ce que dit David et les objets utilisables, avec une autre étiquette au besoin. */
    proposer(phrase, actions = {}, etiquettes = {}) {
      const clavier = suitLeClavier(); if (Object.keys(actions).length) garde = false;
      dit.textContent = phrase; choix = actions; for (const [id, b] of Object.entries(boutons)) { b.hidden = !(id in actions); b.firstChild.textContent = etiquettes[id] ?? noms[id]; }
      serrer(); if (clavier) visibles()[0]?.focus({ preventScroll: true });      // ordre affiché, pas celui de la bonne réponse
    },
    finir(phrase) { const clavier = suitLeClavier(); outils.avancer(suivi.length); outils.proposer(phrase); for (const b of final) b.hidden = false; if (clavier) rejouer.focus({ preventScroll: true }); },
  };
  const lancer = () => { for (const b of final) b.hidden = true; outils.avancer(0); debut(outils); };
  rejouer.addEventListener('click', () => { garde = document.activeElement === rejouer; lancer(); });

  // Toucher l'objet lui-même marche aussi
  const ici = e => { const c = canvas.getBoundingClientRect(); return [e.clientX - c.left, e.clientY - c.top]; };
  canvas.addEventListener('click', e => { const id = scene.sous(...ici(e), Object.keys(choix)); if (id) choisir(id); });
  canvas.addEventListener('pointermove', e => { const [x, y] = ici(e), id = !occupe && scene.sous(x, y, Object.keys(choix)); if (e.pointerType !== 'touch') scene.regarder(x / canvas.clientWidth * 2 - 1, y / canvas.clientHeight * 2 - 1); canvas.style.cursor = id ? 'pointer' : ''; for (const [n, b] of Object.entries(boutons)) b.classList.toggle('vise', n === id); });
  scene.apresImage = placer; addEventListener('resize', serrer);
  Promise.resolve(window.atterrissage?.fini).then(lancer);
}
