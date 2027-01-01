// Passage entre la galaxie et un projet : la planète choisie grossit jusqu'à sa surface,
// la page change pendant que l'écran est couvert, puis les pixels se dissipent sur le projet.
// Sans JavaScript ou avec les animations réduites, les liens fonctionnent normalement.
(() => {
  const CLE = 'atterrissage', CREPUSCULE = .56, racine = document.documentElement;
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  const attendre = ms => new Promise(r => setTimeout(r, ms));
  const projetDe = url => new URL(url, location).pathname.match(/\/projets\/(alerte-geo|villago|courrier|vision)\/(index\.html)?$/)?.[1];
  const ici = projetDe(location.href);

  let hote, toile, ctx, image, grain, passer = false;
  function ouvrir() {
    grain = innerWidth < 600 ? 3 : Math.max(4, Math.round(innerWidth / 380));
    // Racine isolée : ni les styles « canvas » des pages ni leurs scripts ne doivent atteindre cette toile.
    hote = document.createElement('div'); hote.className = 'atterrissage'; hote.setAttribute('aria-hidden', 'true');
    toile = document.createElement('canvas');
    toile.width = Math.ceil(innerWidth / grain); toile.height = Math.ceil(innerHeight / grain);
    toile.style.cssText = `display:block;image-rendering:pixelated;width:${toile.width * grain}px;height:${toile.height * grain}px`;
    ctx = toile.getContext('2d'); image = ctx.createImageData(toile.width, toile.height);
    hote.attachShadow({ mode: 'open' }).append(toile); racine.append(hote);
  }
  function fermer() { hote?.remove(); hote = toile = null; window.atterrissage.depart = false; }

  const surface = (zoom = 1) => ({ x: toile.width / 2, y: toile.height / 2, r: Math.hypot(toile.width, toile.height) / 2 * 1.12 * zoom, jour: CREPUSCULE });
  const enCases = d => ({ x: d.x / grain, y: d.y / grain, r: Math.max(2, d.r / grain) });
  /** Agrandissement régulier à l'œil : le rayon croît par facteur, le centre suit le rayon. */
  function entre(a, b, q) {
    const r = a.r * (b.r / a.r) ** q, k = Math.abs((r - a.r) / (b.r - a.r || 1)) ** .6;
    const [ja, jb] = [a.jour ?? 1, b.jour ?? 1];
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r, jour: ja + (jb - ja) * k };
  }
  const doux = q => q * q * (3 - 2 * q), borne = q => Math.max(0, Math.min(1, q));

  /** Joue une étape image par image ; un clic ou une touche la termine aussitôt. */
  const jouer = (duree, scene) => new Promise(fin => {
    const debut = performance.now();
    (function image_(maintenant) {
      if (!toile) return fin();
      const q = passer ? 1 : borne((maintenant - debut) / duree);
      scene(q); q < 1 ? requestAnimationFrame(image_) : fin();
    })(debut);
  });
  const peindre = (nom, scene) => window.peindrePlanete(ctx, image, nom, scene);

  const memoriser = etape => { try { sessionStorage.setItem(CLE, JSON.stringify({ ...etape, quand: Date.now() })); } catch { /* stockage refusé */ } };
  function reprendre() {
    try {
      const e = JSON.parse(sessionStorage.getItem(CLE)); sessionStorage.removeItem(CLE);
      return e && Date.now() - e.quand < 8000 ? e : null;
    } catch { return null; }
  }

  // ---------- Départ ----------
  function origine(lien, nom) {
    const visible = e => { const b = e?.getBoundingClientRect(); return b?.width && b.bottom > 0 && b.top < innerHeight ? { x: b.x + b.width / 2, y: b.y + b.height / 2, r: b.width / 2 } : null; };
    return (lien.closest('#fiche') && window.planeteAEcran?.(nom)) || visible(lien.querySelector('i') || lien.closest('.destination')?.querySelector('.globe'))
      || [...document.querySelectorAll('.orbits a')].filter(a => projetDe(a.href) === nom).map(a => visible(a.querySelector('i'))).find(Boolean)
      || { ...visible(lien), r: 8 };
  }
  async function partir(href, nom, sens, disque) {
    document.querySelector('dialog[open]')?.close();
    window.atterrissage.depart = true; passer = false; ouvrir();
    const but = surface();
    if (sens === 'aller') { const a = enCases(disque); await jouer(540, q => peindre(nom, { ...entre(a, but, doux(q)), fond: borne(q * 1.7) })); }
    else await jouer(340, q => peindre(nom, { ...surface(1.25 - .25 * doux(q)), trou: 1 - doux(q) }));
    memoriser({ nom, sens }); location.href = href;
    await attendre(7000); fermer();               // page injoignable : on rend la main
  }
  document.addEventListener('click', e => {
    const lien = e.target.closest?.('a[href]');
    if (!lien || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || lien.target || reduit.matches || toile) return;
    const nom = projetDe(lien.href), retour = ici && /#planete-/.test(lien.hash);
    if (retour) { e.preventDefault(); partir(lien.href, ici, 'retour'); }
    else if (nom && nom !== ici) { e.preventDefault(); partir(lien.href, nom, 'aller', origine(lien, nom)); }
  });
  // La page du projet se charge dès que l'on vise sa planète.
  const demandees = new Set();
  for (const type of ['pointerover', 'focusin']) document.addEventListener(type, e => {
    const lien = e.target.closest?.('a[href]'), nom = lien && projetDe(lien.href);
    if (!nom || nom === ici || demandees.has(nom)) return;
    demandees.add(nom); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = lien.href; document.head.append(l);
  });
  addEventListener('pageshow', e => { if (e.persisted) fermer(); });

  // ---------- Arrivée ----------
  let pret; const scenePrete = new Promise(r => { pret = r; });
  async function arriver() {
    const etape = reprendre(), type = performance.getEntriesByType('navigation')[0]?.type;
    if (reduit.matches || document.hidden || type !== 'navigate') return;
    const retour = !ici && etape?.sens === 'retour', nom = ici || etape?.nom;
    if (!retour && (!ici || location.hash)) return;
    ouvrir();
    const finir = () => { passer = true; pret(); };
    addEventListener('pointerdown', finir, true); addEventListener('keydown', finir);
    if (!retour && etape?.nom !== ici) {          // lien direct : la planète vient de loin
      const a = { x: toile.width / 2, y: toile.height / 2, r: Math.min(toile.width, toile.height) * .16 };
      await jouer(650, q => peindre(nom, entre(a, surface(), doux(q))));
    } else peindre(nom, surface());
    // L'écran reste couvert pendant que la 3D se prépare, mais jamais longtemps. La descente continue :
    // cette animation appartient au navigateur et reste fluide même si le script est occupé.
    const descente = toile.animate({ transform: ['scale(1)', retour ? 'scale(1.06)' : 'scale(1.5)'] }, { duration: retour ? 2600 : 1900, easing: 'cubic-bezier(.3,.6,.6,1)', fill: 'forwards' });
    await Promise.race([scenePrete, attendre(retour ? 2600 : 1300)]);
    // La page redevient visible : ses liens et ses boutons répondent aussitôt, sans attendre la fin.
    hote.style.pointerEvents = 'none';
    if (retour) {
      descente.cancel();
      const b = window.planeteAEcran?.(nom), but = b ? enCases(b) : surface(.1);
      await jouer(640, q => peindre(nom, { ...entre(surface(), but, doux(q)), fond: 1 - borne(q * 1.5 - .4) }));
      await jouer(160, q => peindre(nom, { ...but, fond: 0, trou: q * 1.1 }));
    } else await jouer(500, q => peindre(nom, { ...surface(), trou: doux(q) * 1.05 }));
    removeEventListener('pointerdown', finir, true); removeEventListener('keydown', finir); fermer();
  }

  window.atterrissage = { depart: false, pret };
  window.atterrissage.fini = arriver().catch(fermer);
})();
