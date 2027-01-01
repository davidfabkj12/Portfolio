// La galerie en cubes : trois tableaux dont un faux, une caméra, un chat qui s'échappe et sa balle.
// Ce fichier montre ; le déroulé de la partie est dans partie.js.
import * as T from 'three';
import { V, doux, ecrire, plateau, toile, zone } from '../plateau.js';
import { cubes, hasard, k } from '../../assets/galaxie/js/cubes.js';

const TABLEAUX = { velo: -3.35, chat: 0, maison: 3.35 }, HAUTEUR = 3.05, MUR = -2.1, SOL = .95;
const HALTES = [-2.9, .5, 2.3, -1.2], BALLE = [3, .2, 1.5];

// ---------- Les images, en 40 × 30 ----------
function peindre(x, nom, { vide = false, indices = false } = {}) {
  const r = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); };
  const ligne = (c, x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) r(c, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 2, 2); };
  if (nom === 'velo') {
    r('#f2cd8c', 0, 0, 40, 30); r('#dba869', 0, 4, 40, 1); r('#dba869', 0, 13, 40, 1); r('#a8573c', 0, 25, 40, 5); r('#8d4530', 0, 27, 40, 1);
    for (const cx of [11, 28]) for (let a = 0; a < 44; a++) { const t = a / 44 * 6.283; r('#221b33', Math.round(cx + Math.cos(t) * 5.6), Math.round(19 + Math.sin(t) * 5.6), 1, 1); r('#221b33', Math.round(cx + Math.cos(t) * 5), Math.round(19 + Math.sin(t) * 5), 1, 1); }
    const B = '#1f6a9a'; ligne(B, 11, 18, 16, 10); ligne(B, 16, 11, 25, 11); ligne(B, 11, 18, 19, 18); ligne(B, 19, 18, 25, 11); ligne(B, 16, 10, 19, 18); ligne(B, 28, 18, 24, 7); r('#221b33', 13, 8, 6, 2); r('#221b33', 22, 6, 5, 2); r('#e0503f', 19, 18, 2, 2);
  }
  if (nom === 'maison') {
    r('#8fd6e0', 0, 0, 40, 30); r('#fff2c4', 30, 3, 5, 5); r('#ffffff', 5, 5, 8, 2); r('#ffffff', 7, 4, 4, 1); r('#4fa383', 0, 20, 40, 10); r('#3d8a72', 0, 25, 40, 1);
    r('#f7efe0', 11, 13, 17, 12); for (let i = 0; i < 7; i++) r('#b8483f', 9 + i, 12 - i, 21 - i * 2, 1); r('#7a4636', 18, 18, 4, 7); r('#2f6f98', 13, 16, 3, 3); r('#2f6f98', 24, 16, 3, 3); r('#6b4634', 33, 15, 2, 9); r('#2f8467', 30, 9, 8, 7); r('#dfc79b', 18, 25, 4, 5);
  }
  if (nom === 'chat') {
    const O = '#f0933f', D = '#c4642a', W = '#fff2e0', N = '#221b33'; r('#2c7180', 0, 0, 40, 30); r('#398493', 4, 3, 8, 9); r('#398493', 28, 3, 8, 9); r('#173f52', 0, 23, 40, 7); r('#a83f66', 7, 23, 26, 4); r('#c95a82', 8, 23, 24, 1);
    if (vide) return;
    // De profil, avec deux queues bien séparées derrière lui
    r(O, 11, 14, 3, 3); r(O, 10, 6, 3, 10); r(W, 10, 4, 3, 2); r(O, 5, 17, 9, 3); r(O, 4, 10, 3, 9); r(W, 4, 8, 3, 2);
    r(O, 13, 13, 16, 7); r(W, 15, 18, 12, 2); for (const a of [15, 19, 23]) r(D, a, 13, 2, 3); for (const a of [13, 17, 23, 27]) { r(a % 4 === 1 ? O : D, a, 19, 2, 4); r(W, a, 22, 2, 1); }
    r(O, 26, 7, 9, 9); r(O, 26, 4, 3, 3); r(O, 32, 4, 3, 3); r('#ffb9a8', 27, 5, 1, 2); r('#ffb9a8', 33, 5, 1, 2); r(D, 29, 7, 3, 2); for (const a of [28, 32]) { r(N, a, 10, 2, 2); r('#fff', a, 10, 1, 1); } r(W, 29, 13, 4, 2); r('#d5536b', 30, 13, 2, 1);
    if (indices) { x.strokeStyle = '#ff5a6e'; x.lineWidth = 1; x.strokeRect(2.5, 2.5, 12, 18); }
  }
}

export function galerie(canvas, calme) {
  const objets = { camera: { point: V(4.55, 1.75, 1.1), zone: [zone(4.55, .95, .9, 1.3, 2, 1.2)] }, minou: { point: V(0, 1, SOL), zone: [new T.Box3()] }, balle: { point: V(BALLE[0], .35, BALLE[2]), zone: [zone(...BALLE, .8, .8, .8)] } };
  for (const [nom, x] of Object.entries(TABLEAUX)) objets[nom] = { point: V(x, HAUTEUR - 1.02, MUR + .3), zone: [zone(x, HAUTEUR, MUR + .1, 2.7, 2.1, .4)] };
  const cadre = (camera, loin, x, y) => { camera.position.set(x * .8, 3.5 - y * .4, loin(10.9, 5.9) + .8); camera.lookAt(0, 2, 0); };
  const p = plateau(canvas, calme, { objets, cadre, vivre: t => vivre(t) }), { scene, jouer } = p;
  const ambiance = new T.HemisphereLight('#dcd2ff', '#5a4668', 2), soleil = new T.DirectionalLight('#ffe6c4', 1.9); soleil.position.set(-2, 5, 9); scene.add(ambiance, soleil);

  // ---------- Salle ----------
  const r = hasard(5), salle = [k(0, 2.35, MUR - .2, 11.2, 4.9, .3, '#453a78'), k(0, 4.75, MUR, 11.2, .2, .3, '#8a77c9'), k(0, .28, MUR, 11.2, .5, .14, '#2f2757'), k(0, .55, MUR, 11.2, .06, .18, '#8a77c9'), k(0, -.16, .2, 11.2, .3, 4.9, '#5b3d4d')];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) salle.push(k(-4.95 + i * 1.24, .005, -1.55 + j * 1.18, 1.2, .03, 1.14, ['#a9694a', '#b87552', '#9d6045'][(i * 2 + j + (r() * 2 | 0)) % 3]));
  salle.push(k(-4.75, .35, -.9, .7, .7, .7, '#e6dccb'), k(-4.75, .74, -.9, .56, .1, .56, '#4a2f2a')); for (let i = 0; i < 9; i++) salle.push(k(-4.75 + (r() - .5) * .9, 1.1 + r() * .9, -.9 + (r() - .5) * .7, .34, .5, .3, i % 2 ? '#2f8467' : '#43a07c'));
  scene.add(cubes(salle));
  const cadres = {}, spots = [];
  for (const [nom, x] of Object.entries(TABLEAUX)) {
    const g = new T.Group(), t = toile(40, 30), face = new T.Mesh(new T.PlaneGeometry(2.3, 1.725), new T.MeshBasicMaterial({ map: t.texture })), bois = cubes([k(0, 0, 0, 2.62, 2.05, .14, '#e0b15e'), k(0, 0, .06, 2.42, 1.85, .08, '#8a5f2e')]); face.position.z = .11; g.add(bois, face); g.position.set(x, HAUTEUR, MUR + .1); scene.add(g);
    cadres[nom] = { g, bois, x: t.x, texture: t.texture }; spots.push(k(x, 4.5, MUR + .55, .5, .14, .24, '#fff0cf'), k(x, 4.62, MUR + .3, .08, .1, .6, '#2f2757'));
  }
  scene.add(cubes(spots, true)); const montrer = (nom, etat) => { peindre(cadres[nom].x, nom, etat); cadres[nom].texture.needsUpdate = true; };

  // ---------- Caméra sur pied ----------
  const camera3 = new T.Group(), tete = new T.Group(); camera3.add(cubes([k(-.28, .5, .2, .08, 1.05, .08, '#221b33'), k(.28, .5, .2, .08, 1.05, .08, '#221b33'), k(0, .5, -.28, .08, 1.05, .08, '#221b33'), k(0, 1, 0, .7, .08, .7, '#3a2f5c')]), tete);
  const voyant = cubes([k(.3, .3, .36, .1, .1, .05, '#ff5a6e')], true), iris = cubes([k(0, 0, .66, .26, .26, .04, '#adfff1')], true); tete.add(cubes([k(0, 0, 0, .95, .68, .7, '#bda6ff'), k(0, .4, -.05, .5, .14, .4, '#8f78d8'), k(0, 0, .45, .56, .56, .24, '#221b33'), k(0, 0, .6, .42, .42, .1, '#3a2f5c')]), voyant, iris); tete.position.y = 1.35; camera3.position.set(4.55, 0, .9); scene.add(camera3);
  const rayon = cubes([k(0, 0, 0, 2.3, .07, .05, '#adfff1')], true); rayon.position.set(0, HAUTEUR, MUR + .28); rayon.visible = false; scene.add(rayon);

  // ---------- Le chat aux deux queues, sa balle ----------
  const chat = new T.Group(), pattes = [], queues = [];
  chat.add(cubes([k(0, .5, 0, .95, .42, .42, '#f0933f'), k(0, .34, 0, .8, .1, .36, '#fff2e0'), ...[-.25, 0, .25].map(x => k(x, .715, 0, .09, .02, .43, '#c4642a')), k(.6, .78, 0, .46, .44, .5, '#f0933f'), k(.6, 1.05, -.16, .14, .16, .12, '#f0933f'), k(.6, 1.05, .16, .14, .16, .12, '#f0933f'), k(.84, .68, 0, .05, .16, .26, '#fff2e0'), k(.87, .74, 0, .04, .06, .08, '#d5536b'), k(.84, .85, -.13, .03, .1, .08, '#221b33'), k(.84, .85, .13, .03, .1, .08, '#221b33'), k(.66, .85, .255, .09, .1, .02, '#221b33')]));
  for (const [x, z] of [[-.34, -.12], [-.34, .12], [.32, -.12], [.32, .12]]) { const g = new T.Group(); g.add(cubes([k(0, -.16, 0, .13, .34, .13, '#f0933f'), k(0, -.31, 0, .14, .06, .14, '#fff2e0')])); g.position.set(x, .34, z); chat.add(g); pattes.push(g); }
  for (const z of [-.13, .13]) { const g = new T.Group(); g.add(cubes([k(-.14, .1, 0, .32, .12, .1, '#f0933f'), k(-.28, .32, 0, .12, .4, .1, '#f0933f'), k(-.28, .56, 0, .12, .12, .1, '#fff2e0')])); g.position.set(-.45, .58, z); chat.add(g); queues.push(g); }
  scene.add(chat);
  const balle = cubes([k(0, 0, 0, .36, .24, .24, '#e0455a'), k(0, 0, 0, .24, .36, .24, '#e0455a'), k(0, 0, 0, .24, .24, .36, '#e0455a'), k(0, 0, 0, .3, .3, .3, '#e0455a'), k(0, 0, 0, .37, .06, .25, '#ffe3a8')]); scene.add(balle);

  // ---------- Cadres de détection : ils retrouvent leur objet par à-coups, comme image après image ----------
  function detection(mot, l, h, couleur) {
    const g = new T.Group(), c = [], e = .1; for (const x of [-1, 1]) for (const y of [-1, 1]) c.push(k(x * (l / 2 - .14), y * h / 2, 0, .28 + e, e, e, couleur), k(x * l / 2, y * (h / 2 - .14), 0, e, .28 + e, e, couleur));
    const large = mot.length * 4 + 3, t = toile(large, 9); t.x.fillStyle = couleur; t.x.fillRect(0, 0, large, 9); ecrire(t.x, mot, 2, 2, 1, '#16142a');
    const plaque = new T.Mesh(new T.PlaneGeometry(large * .042, 9 * .042), new T.MeshBasicMaterial({ map: t.texture })); plaque.position.set(-l / 2 + large * .021 - e / 2, h / 2 + .24, 0); g.add(cubes(c, true), plaque); g.visible = false; scene.add(g); return g;
  }
  const vus = [[detection('CHAT', 1.8, 1.3, '#adfff1'), () => V(chat.position.x, chat.position.y + .74, chat.position.z + .5)], [detection('BALLE', .7, .7, '#ffd36b'), () => V(balle.position.x, Math.max(.44, balle.position.y), balle.position.z + .3)]];
  const reperer = () => { for (const [g, ou] of vus) if (g.visible) g.position.copy(ou()); };

  // ---------- Mouvements ----------
  let libre = false, depart = null, course = 0, dernier = 0;
  const tourner = droite => { chat.rotation.y = droite ? -.38 : Math.PI + .38; };      // un peu vers nous : on voit sa tête
  const regard = V(0, HAUTEUR, MUR), vise = V();
  /** Le chat va d'une halte à l'autre et s'y arrête assez longtemps pour être touché. */
  function flaner(t) {
    depart ??= t; const s = (t - depart) / 2.7, n = Math.floor(s), u = Math.min(1, (s - n) * 2.6), a = HALTES[n % 4], b = HALTES[(n + 1) % 4];
    chat.position.x = a + (b - a) * doux(u); tourner(b > a); course = u < 1 ? 1 : 0;
  }
  function vivre(t) {
    if (libre) flaner(t);
    pattes.forEach((g, i) => { g.rotation.z = course * Math.sin(t * 22 + (i % 3 ? 0 : Math.PI)) * .7; }); queues.forEach((g, i) => { g.rotation.z = Math.sin(t * 3 + i * 2.1) * .22; });
    vise.copy(chat.visible ? chat.position : V(0, HAUTEUR, MUR)); regard.lerp(vise, calme ? 1 : .08); tete.lookAt(regard); voyant.visible = calme || t % 1.4 < .8;
    objets.minou.point.set(chat.position.x, chat.position.y + 1.25, chat.position.z); objets.minou.zone[0].setFromCenterAndSize(vise.copy(chat.position).setY(chat.position.y + .6), V(1.9, 1.5, 1));
    if (calme || t - dernier > .09) { dernier = t; reperer(); }
  }
  return Object.assign(p, {
    async recommencer() {
      libre = false; course = 0; chat.visible = rayon.visible = false; balle.position.set(...BALLE); balle.rotation.z = 0; for (const [g] of vus) g.visible = false;
      for (const nom in cadres) { montrer(nom); cadres[nom].bois.material.color.set('#fff'); cadres[nom].g.rotation.z = 0; }
      await jouer(850, u => Object.values(cadres).forEach(({ g }, i) => { const q = Math.min(1, Math.max(0, u * 1.8 - i * .4)); g.position.y = HAUTEUR + (1 - doux(q)) * 3.4; g.rotation.z = Math.sin(q * 9) * .08 * (1 - q); }));
    },
    async refuser(nom) { const { g } = cadres[nom]; await jouer(480, u => { g.rotation.z = Math.sin(u * Math.PI * 4) * .07 * (1 - u); }); },
    async trouver() { const { g, bois } = cadres.chat; bois.material.color.set('#ff8d7e'); await jouer(380, u => g.scale.setScalar(1 + Math.sin(u * Math.PI) * .1)); },
    /** La caméra balaie le tableau, entoure les indices, puis le chat saute hors du cadre. */
    async analyser() {
      rayon.visible = true; for (const sens of [1, -1]) await jouer(480, u => { rayon.position.y = HAUTEUR + sens * (.8 - 1.6 * doux(u)); }); rayon.visible = false;
      montrer('chat', { indices: true }); await jouer(950, () => {}); montrer('chat', { vide: true });
      chat.visible = true; tourner(false); const fin = V(HALTES[0], 0, SOL);
      await jouer(850, u => { chat.position.lerpVectors(V(0, HAUTEUR - .6, MUR + .5), fin, u); chat.position.y += Math.sin(u * Math.PI) * .9; chat.scale.setScalar(.7 + .3 * u); course = .6; }); chat.scale.setScalar(1); chat.position.copy(fin); depart = null; libre = true;
    },
    async cadrer() {
      libre = false; course = 0; const [g] = vus[0]; g.visible = true; reperer(); await jouer(420, u => g.scale.setScalar(2.1 - 1.1 * doux(u))); 
    },
    async lancer() {
      vus[1][0].visible = true; const a = chat.position.x, but = -3.4; tourner(a < BALLE[0]); await jouer(200, () => {});
      await jouer(2300, u => {
        const q = 1 - (1 - u) ** 1.7; balle.position.set(BALLE[0] + (but - BALLE[0]) * q, .2 + Math.abs(Math.cos(u * Math.PI * 3.5)) * 1.5 * (1 - u) ** 1.5 * Math.min(1, u * 8), BALLE[2]); balle.rotation.z = q * 16;
        const c = doux(Math.min(1, Math.max(0, (u - .18) / .8))), x = a + (but + 1.15 - a) * c; tourner(balle.position.x > x); chat.position.x = x; course = c > 0 && c < 1 ? 1 : 0;
      });
    },
  });
}
