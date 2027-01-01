// La rue en cubes, un soir à Lubumbashi : trois maisons à louer, leurs pancartes, le courant et la visite.
// Ce fichier montre ; le déroulé de la partie est dans partie.js.
import * as T from 'three';
import { V, doux, plateau, toile, zone } from '../plateau.js';
import { cubes, hasard, k } from '../../assets/galaxie/js/cubes.js';

const MAISONS = { piscine: -3.9, etage: -.1, jardin: 3.6 }, FOND = -1.2;      // place de chaque maison sur la rue
const PANCARTES = { piscine: -5.2, etage: -1.75, jardin: 1.85 }, LUEUR = '#ffcf7d';

export function rue(canvas, calme) {
  const objets = {
    piscine: { point: V(-3.9, 1.65, -.2), zone: [zone(-3.9, .8, -1, 3.3, 1.8, 3.4)] },
    etage: { point: V(-.1, 3.4, -.2), zone: [zone(-.1, 1.4, -1.2, 2.7, 3, 2.6)] },
    jardin: { point: V(3.6, 1.95, -.2), zone: [zone(3.6, 1, -1.2, 3.3, 2.2, 3)] },
    fiches: { point: V(-1.75, .95, 1.35), zone: Object.values(PANCARTES).map(x => zone(x, .8, 1.3, 1.4, 1.5, .5)) },
    visite: { point: V(1.85, 1.4, 1.35), zone: [zone(1.85, .8, 1.3, 1.4, 1.5, .5), zone(3.6, 1, -1.2, 3.3, 2.2, 3)] },
    porte: { point: V(3.6, .75, .1), zone: [zone(3.6, .7, -.1, 1, 1.4, .6), zone(3.6, 1, -1.2, 3.3, 2.2, 3)] },
  };
  const LARGE = { x: 0, y: 1.35, z: -.2, l: 12.9, h: 6, e: .36 }, DEDANS = { x: 3.6, y: .35, z: -1.15, l: 4.3, h: 3.7, e: .84 }, vue = { ...LARGE };
  const cadre = (camera, loin, x, y) => { const d = loin(vue.l, vue.h) + 1, e = vue.e + y * .03; camera.position.set(vue.x + x * .8, vue.y + Math.sin(e) * d, vue.z + Math.cos(e) * d); camera.lookAt(vue.x, vue.y, vue.z); };
  const p = plateau(canvas, calme, { objets, cadre, vivre: t => vivre(t) }), { scene, jouer } = p;
  const ciel = new T.HemisphereLight('#a9b8ff', '#2b4a4a', 1.5), lune = new T.DirectionalLight('#c9d4ff', 1.5); lune.position.set(-5, 9, 6); scene.add(ciel, lune);

  // ---------- Décor ----------
  const r = hasard(7), sol = [k(0, -.25, -.3, 12, .5, 7.8, '#2c6a5c'), k(0, -.55, -.3, 11.6, .2, 7.4, '#173c3c'), k(0, .02, 2.55, 12, .06, 1.5, '#b4603f')];
  for (let i = 0; i < 46; i++) sol.push(k((r() - .5) * 11.6, .06, 1.9 + r() * 1.3, .12 + r() * .25, .03, .1 + r() * .12, i % 3 ? '#9c4f35' : '#cf7b52'));
  for (let i = 0; i < 70; i++) { const x = (r() - .5) * 11.6, z = -4 + r() * 5.6; sol.push(k(x, .05, z, .1, .1 + r() * .12, .1, i % 2 ? '#3d8a72' : '#4fa383')); }
  const arbre = (x, z, h) => sol.push(k(x, h / 2, z, .22, h, .22, '#6b4634'), k(x, h + .25, z, 1.25, .7, 1.1, '#2f8467'), k(x + .15, h + .7, z, .8, .5, .75, '#43a07c'));
  arbre(-1.95, -2.9, 1.5); arbre(1.65, -3.1, 1.8); arbre(5.55, -3, 1.3);
  // Le quartier au fond : petites maisons, et leurs fenêtres sur le même réseau
  const fond = [], loinDeux = []; for (let i = 0; i < 9; i++) { const x = -5.4 + i * 1.35, h = .5 + r() * .5; fond.push(k(x, h / 2, -3.85, .95, h, .5, i % 2 ? '#3b5a74' : '#34506b'), k(x, h + .08, -3.85, 1.1, .16, .6, '#27405a')); loinDeux.push(k(x - .2, h * .55, -3.58, .17, .2, .03, LUEUR), k(x + .22, h * .55, -3.58, .17, .2, .03, LUEUR)); }
  const poteaux = [], ampoules = []; for (const x of [-1.85, 1.62]) { poteaux.push(k(x, 1.2, -.3, .1, 2.4, .1, '#4a3b52'), k(x, 2.4, -.1, .1, .1, .5, '#4a3b52')); ampoules.push(k(x, 2.31, .1, .24, .1, .24, '#ffe3a8')); }
  const lampadaires = new T.Group(); lampadaires.add(cubes(poteaux)); scene.add(cubes(sol), cubes(fond), lampadaires);
  const etoiles = cubes(Array.from({ length: 90 }, () => { const e = .05 + r() * .07; return k((r() - .5) * 22, 2.6 + r() * 6, -8 - r() * 2, e, e, e, r() < .2 ? '#adfff1' : '#ffffff'); }), true); scene.add(etoiles);

  // ---------- Maisons ----------
  /** lampes : tout ce qui s'éteint ensemble (fenêtres et halo). */
  const lampes = {}, allumer = (nom, v) => { for (const o of lampes[nom]) o.isLight ? o.intensity = o.userData.plein * v : o.material.color.setRGB(.05 + .95 * v, .07 + .93 * v, .16 + .84 * v); };
  const halo = (x, y, z, plein, portee) => { const l = new T.PointLight('#ffb35c', plein, portee, 1.3); l.position.set(x, y, z); l.userData.plein = plein; return l; };
  function maison(nom, murs, feux) { const g = new T.Group(), f = cubes(feux, true), h = halo(0, .8, 1.9, 7, 4.2); g.add(cubes(murs), f, h); g.position.set(MAISONS[nom], 0, FOND); scene.add(g); lampes[nom] = [f, h]; return g; }

  const piscine = maison('piscine', [
    k(0, .65, -.1, 3.1, 1.3, 2, '#f4ecdf'), k(0, 1.36, -.05, 3.4, .14, 2.4, '#fffaf0'), k(-.75, 1.62, -.4, 1.4, .42, 1.2, '#e6dccb'), k(-.75, 1.87, -.4, 1.6, .1, 1.4, '#fffaf0'), k(1.55, .65, 1, .12, 1.3, .12, '#d8cdb9'), k(-1.55, .65, 1, .12, 1.3, .12, '#d8cdb9'),
    k(1.05, .45, .92, .5, .9, .06, '#8a4b35'), k(.35, .06, 1.85, 2, .1, 1.05, '#efe5d2'), k(.35, .1, 1.85, 1.75, .06, .82, '#3fc3d6'),
  ], [k(-.75, .68, .92, 1.15, .72, .05, LUEUR), k(.35, .74, .92, .55, .5, .05, LUEUR), k(-.75, 1.62, .22, .8, .2, .05, LUEUR), k(-.1, .14, 1.75, .5, .02, .08, '#c9fbff'), k(.7, .14, 2, .4, .02, .08, '#c9fbff')]);
  const etage = maison('etage', [
    k(0, .6, 0, 2.5, 1.2, 2, '#e79a72'), k(0, 1.26, .08, 2.75, .12, 2.3, '#fbe0bd'), k(0, 1.9, -.1, 2.5, 1.2, 1.8, '#f2bd8e'), k(0, 2.56, -.1, 2.9, .14, 2.3, '#8f3b3f'), k(0, 2.7, -.1, 2.2, .16, 1.7, '#a8484a'), k(0, 2.84, -.1, 1.3, .14, 1, '#bd5854'),
    k(0, 1.62, 1.16, 2.7, .05, .05, '#fff2dc'), ...[-1.3, -.78, -.26, .26, .78, 1.3].map(x => k(x, 1.46, 1.16, .05, .34, .05, '#fff2dc')), k(-.75, .45, 1.02, .5, .9, .06, '#6b3040'),
  ], [k(.45, .68, 1.02, .9, .55, .05, LUEUR), k(-.65, 1.88, .82, .6, .7, .05, LUEUR), k(.55, 1.95, .82, .8, .5, .05, LUEUR)]);

  // La maison avec jardin s'ouvre : murs, intérieur, façade et toit sont séparés
  const jardin = maison('jardin', [
    k(0, .03, 0, 2.95, .08, 2.1, '#d79a68'), k(0, .65, -1.02, 2.95, 1.25, .1, '#c7ecdb'), k(-1.45, .65, 0, .1, 1.25, 2.1, '#b3dfcd'), k(1.45, .65, 0, .1, 1.25, 2.1, '#b3dfcd'),
    // Cloisons, puis chambre, salle d'eau, séjour et cuisine
    k(.25, .45, -.5, .07, .85, .95, '#e9f7ee'), k(-.85, .45, -.02, 1.15, .85, .07, '#e9f7ee'), k(.95, .45, -.02, .95, .85, .07, '#e9f7ee'),
    k(-.75, .2, -.6, .95, .22, .72, '#fff6e6'), k(-.75, .33, -.45, .95, .1, .42, '#e5566b'), k(-.75, .4, -.88, .8, .12, .16, '#ffffff'), k(-1.25, .2, -.85, .2, .28, .2, '#8a5236'),
    k(.9, .08, -.52, 1.05, .04, .9, '#8fd6e0'), k(1.1, .22, -.75, .55, .28, .36, '#ffffff'), k(1.1, .33, -.75, .42, .08, .24, '#4fc6da'), k(.5, .2, -.8, .22, .26, .22, '#fff'),
    k(-.9, .08, .5, 1, .03, .62, '#2f8f86'), k(-1.2, .22, .5, .26, .26, .7, '#f0a03c'), k(-1.32, .38, .5, .1, .3, .7, '#d98728'), k(-.72, .17, .5, .3, .14, .38, '#8a5236'), k(.95, .28, .16, .85, .42, .22, '#fff0d0'), k(.95, .51, .16, .9, .05, .28, '#5b3a4c'), k(1.28, .28, .5, .22, .42, .5, '#fff0d0'),
  ], [k(0, 0, 0, .01, .01, .01, LUEUR)]);
  const facade = new T.Group(), porte = new T.Group(), toit = new T.Group(), vitres = cubes([k(-.9, .72, 1.03, .8, .55, .05, LUEUR), k(.92, .72, 1.03, .7, .55, .05, LUEUR)], true);
  facade.add(cubes([k(-.9, .65, .98, 1.2, 1.25, .1, '#c7ecdb'), k(.9, .65, .98, 1.2, 1.25, .1, '#c7ecdb'), k(0, 1.15, .98, .62, .25, .1, '#c7ecdb'), k(-.9, .41, 1.05, .9, .06, .1, '#fff'), k(.92, .41, 1.05, .8, .06, .1, '#fff')]), vitres);
  porte.add(cubes([k(.28, .5, 0, .56, 1, .07, '#d5643f'), k(.48, .48, .05, .06, .06, .06, '#ffe3a8')])); porte.position.set(-.28, .05, 1);
  const q = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), .55), pan = (x, y, z, l, h, e, c) => ({ ...k(x, y, z, l, h, e, c), q });
  toit.add(cubes([k(0, 1.36, 0, 3.3, .14, 2.5, '#167c7d'), k(0, 1.5, -.1, 2.7, .16, 1.9, '#1b8d8a'), k(0, 1.65, -.2, 2, .16, 1.2, '#24a199'), ...[-.72, .72].flatMap(x => [pan(x, 1.72, .68, 1.2, .06, .95, '#e6eef8'), pan(x, 1.76, .69, 1.1, .05, .85, '#1f3f96')]), ...[-.72, .72].flatMap(x => [-.27, 0, .27].map(d => pan(x + d, 1.795, .69, .03, .03, .85, '#7fa5ff')))]));
  jardin.add(facade, porte, toit); lampes.jardin.push(vitres);
  const plafonnier = halo(0, 1.5, .1, 0, 2.9); plafonnier.userData.plein = 9; jardin.add(plafonnier);
  // Le forage, sa citerne et le jardin
  scene.add(cubes([...[-.25, .25].flatMap(x => [-.25, .25].map(z => k(5.55 + x, .65, -1.7 + z, .08, 1.3, .08, '#6a7f95'))), k(5.55, 1.32, -1.7, .75, .08, .75, '#8ba0b5'), k(5.55, 1.72, -1.7, .7, .72, .56, '#2f78d6'), k(5.55, 1.72, -1.7, .56, .72, .7, '#2f78d6'), k(5.55, 2.12, -1.7, .36, .1, .36, '#8fc0ff'), k(5.3, .5, -1.35, .06, 1, .06, '#8fc0ff'),
    ...[[2.35, .35, '#ff8d7e'], [4.9, .4, '#ffd36b'], [5.35, .1, '#ff8d7e'], [4.5, .55, '#fff']].flatMap(([x, z, c]) => [k(x, .17, z, .42, .3, .36, '#3d9a77'), k(x - .08, .36, z + .06, .1, .1, .1, c), k(x + .12, .34, z - .04, .1, .1, .1, c)]), ...[0, 1, 2].map(i => k(3.6, .04, .25 + i * .42, .5, .05, .28, '#e6cfa8'))]));

  const reseau = [cubes(loinDeux, true), cubes(ampoules, true)]; lampadaires.add(reseau[1]); for (const x of [-1.85, 1.62]) reseau.push(halo(x, 1.9, .9, 5, 3.6)); scene.add(...reseau.filter(o => !o.parent)); lampes.reseau = reseau;

  // ---------- Pancartes : une clé d'un côté, la fiche de l'autre ----------
  const fiches = {};
  for (const [nom, x] of Object.entries(PANCARTES)) {
    const g = new T.Group(), t = toile(34, 24), face = new T.Mesh(new T.PlaneGeometry(1.16, .82), new T.MeshBasicMaterial({ map: t.texture })); face.position.z = .05;
    const panneau = new T.Group(); panneau.add(cubes([k(0, 0, 0, 1.28, .94, .08, '#fff6ee')]), face); panneau.position.y = 1.05; g.add(cubes([k(0, .3, -.02, .1, .6, .08, '#7a4636')]), panneau); g.position.set(x, 0, 1.3); scene.add(g); fiches[nom] = { x: t.x, texture: t.texture, panneau };
  }
  const pixels = (x, motif, gauche, haut, e, c) => { x.fillStyle = c; motif.forEach((l, j) => [...l].forEach((v, i) => v === '#' && x.fillRect(gauche + i * e, haut + j * e, e, e))); };
  const ECLAIR = ['...##', '..##.', '.##..', '#####', '..##.', '.##..', '##...'], GOUTTE = ['..#..', '..#..', '.###.', '.###.', '#####', '#####', '.###.'], CLE = ['.###.......', '#...#......', '#...#######', '#...#..#.#.', '.###...#.#.'], CROIX = ['#...#', '##.##', '.###.', '.###.', '##.##', '#...#'], COCHE = ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....'];
  function ecrireFiche(nom, face) {
    const { x, texture } = fiches[nom], rect = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); };
    if (face === 'louer') { rect('#d5643f', 0, 0, 34, 24); pixels(x, CLE, 6, 7, 2, '#fff6ee'); }
    if (face === 'fiche') { const bon = nom === 'jardin', c = bon ? '#1c8f6a' : '#c93549'; rect(bon ? '#d9f7e6' : '#ffe1dc', 0, 0, 34, 24); pixels(x, ECLAIR, 4, 5, 2, bon ? c : '#7d5560'); pixels(x, bon ? GOUTTE : CROIX, 20, bon ? 5 : 6, 2, c); }
    if (face === 'oui') { rect('#1c8f6a', 0, 0, 34, 24); pixels(x, COCHE, 7, 4, 3, '#fff'); }
    texture.needsUpdate = true;
  }
  const retourner = (nom, face, ms = 420) => { const { panneau } = fiches[nom]; let fait = false; return jouer(ms, u => { if (u >= .5 && !fait) { fait = true; ecrireFiche(nom, face); } panneau.rotation.y = u < .5 ? u * Math.PI : (u - 1) * Math.PI; }); };

  // La personne qui fait visiter
  const guide = new T.Group(), jambes = [-.09, .09].map(x => { const j = new T.Group(); j.add(cubes([k(0, -.16, 0, .13, .34, .15, '#27365e')])); j.position.set(x, .34, 0); guide.add(j); return j; });
  guide.add(cubes([k(0, .52, 0, .38, .4, .24, '#2f9f86'), k(0, .84, 0, .27, .27, .26, '#8a5238'), k(0, .99, -.02, .29, .1, .28, '#2a1a1c'), k(-.24, .52, .02, .1, .36, .14, '#2f9f86'), k(.24, .6, .12, .1, .12, .3, '#2f9f86'), k(.24, .6, .32, .12, .12, .08, '#ffdd7a')])); scene.add(guide);

  // ---------- Mouvements ----------
  const tout = Object.keys(MAISONS), corps = { piscine, etage, jardin };
  let secteur = 1;
  /** Le courant du réseau, de 0 à 1. La maison solaire n'en dépend pas. */
  function courant(v) { secteur = v; for (const nom of ['reseau', 'piscine', 'etage']) allumer(nom, v); ciel.intensity = .75 + .75 * v; lune.intensity = .8 + .7 * v; etoiles.material.color.setScalar(1 - .6 * v); }
  const viser = (but, ms) => { const a = { ...vue }; return jouer(ms, u => { const d = doux(u); for (const c in vue) vue[c] = a[c] + (but[c] - a[c]) * d; }); };
  function vivre(t) { if (secteur === 1) lampes.reseau[0].material.color.setScalar(1 - .12 * (Math.sin(t * 9) > .96)); }

  return Object.assign(p, {
    async recommencer() {
      Object.assign(vue, LARGE); courant(1); allumer('jardin', 1); plafonnier.intensity = 0; guide.visible = false; lampadaires.scale.y = 1; lampadaires.visible = true; toit.position.set(0, 0, 0); facade.position.y = porte.rotation.y = 0; toit.visible = facade.visible = porte.visible = true;
      for (const nom of tout) { ecrireFiche(nom, 'louer'); fiches[nom].panneau.parent.visible = true; }
      await jouer(900, u => tout.forEach((nom, i) => { const q = Math.min(1, Math.max(0, u * 1.9 - i * .4)); corps[nom].scale.y = Math.max(.01, 1 - Math.cos(q * Math.PI * 1.5) * (1 - q)); }));
    },
    /** La maison choisie répond, puis le réseau tombe dans tout le quartier. */
    async couper(nom) {
      await jouer(360, u => { corps[nom].scale.y = 1 + Math.sin(u * Math.PI) * .09; }); await jouer(420, () => {});
      await jouer(620, u => courant(u < .12 ? .2 : u < .25 ? 1 : u < .33 ? .1 : u < .5 ? .75 : u < .56 ? .3 : 0)); await jouer(300, () => {});
    },
    async lire() { await Promise.all([...tout.map((nom, i) => jouer(i * 130, () => {}).then(() => retourner(nom, 'fiche'))), jouer(700, u => courant(u))]); },
    async demander() {
      await retourner('jardin', 'oui'); guide.visible = true;
      await jouer(1700, u => { const d = Math.min(1, u * 1.25), b = Math.max(0, (u - .8) * 5); guide.position.set(-6.2 + 9.05 * d, 0, 2.35 - 1.9 * b); guide.rotation.y = d < 1 ? Math.PI / 2 : Math.PI / 2 * (1 - b); const pas = u < 1 ? Math.sin(u * 42) * .6 : 0; jambes[0].rotation.x = pas; jambes[1].rotation.x = -pas; guide.position.y = Math.abs(pas) * .06; });
    },
    async entrer() {
      await jouer(380, u => { porte.rotation.y = -1.9 * doux(u); });
      await Promise.all([viser(DEDANS, 1300), jouer(1100, u => { const d = doux(u); toit.position.set(0, d * 3.4, -d * 2.6); facade.position.y = -1.4 * d; lampadaires.scale.y = 1.001 - d; plafonnier.intensity = plafonnier.userData.plein * d; })]);
      toit.visible = facade.visible = porte.visible = lampadaires.visible = false; fiches.jardin.panneau.parent.visible = false;
    },
  });
}
