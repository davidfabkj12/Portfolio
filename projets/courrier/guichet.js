// Le guichet en cubes : décor, lettre, tampon, tiroirs, téléphone, registre et écran.
// Ce fichier montre ; le déroulé de la partie est dans partie.js.
import * as T from 'three';
import { cubes, hasard, k } from '../../assets/galaxie/js/cubes.js';

// Petits caractères en points, lisibles à très basse définition
const LETTRES = { 0: ['111', '101', '101', '101', '111'], 2: ['111', '001', '111', '100', '111'], 4: ['101', '101', '111', '001', '001'], N: ['1001', '1101', '1011', '1001', '1001'], '°': ['11', '11'], ' ': ['0'] };
function ecrire(x, texte, gauche, haut, e, couleur) {
  x.fillStyle = couleur;
  for (const c of texte) { LETTRES[c].forEach((l, j) => [...l].forEach((v, i) => +v && x.fillRect(gauche + i * e, haut + j * e, e, e))); gauche += (LETTRES[c][0].length + 1) * e; }
}
function toile(l, h) {
  const c = document.createElement('canvas'); c.width = l; c.height = h;
  const texture = new T.CanvasTexture(c); texture.magFilter = texture.minFilter = T.NearestFilter; texture.generateMipmaps = false; texture.colorSpace = T.SRGBColorSpace;
  return { x: c.getContext('2d'), texture };
}
const TIROIRS = { sante: [-2.9, '#5fb7a6'], travaux: [0, '#e59a4c'], finances: [2.9, '#9a86d8'] };

export function guichet(canvas, calme) {
  const rendu = new T.WebGLRenderer({ canvas, alpha: true, antialias: false }), scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .1, 100);
  scene.add(new T.HemisphereLight('#ffe0c2', '#3a1f3c', 1.9)); const soleil = new T.DirectionalLight('#ffd2a0', 2.3); soleil.position.set(-4, 7, 8); scene.add(soleil);
  const r = hasard(42), decor = [];
  // Mur, sol et comptoir
  decor.push(k(0, 3.1, -3.5, 11.4, 7.2, .3, '#47283a'), k(0, -.75, -.6, 12, .3, 6.2, '#3a1f2c'), k(0, 6.7, -3.25, 11.4, .3, .3, '#7a4636'), k(0, -.3, -3.3, 12, .6, .15, '#2e1826'));
  for (let i = 0; i < 11; i++) decor.push(k(-5 + i, 5.9, -3.33, .06, 1.3, .04, '#552f42'));
  decor.push(k(0, .95, 1.1, 11.2, .22, 2.3, '#d8924f'), k(0, .8, 2.24, 11.2, .14, .1, '#ffc07a'), k(0, .1, 1.9, 10.8, 1.5, .3, '#7d4a33'));
  for (let i = 0; i < 6; i++) decor.push(k(-4.5 + i * 1.8, .1, 2.08, 1.45, 1.05, .06, '#945a3a'));
  // Meuble à trois tiroirs
  decor.push(k(0, 3.7, -2.75, 9, 2.6, .9, '#6d3f33'), k(0, 5.05, -2.6, 9.3, .16, 1.3, '#9c6040'));
  scene.add(cubes(decor));

  const tiroirs = {};
  for (const [nom, [x, teinte]] of Object.entries(TIROIRS)) {
    const g = new T.Group(), c = [k(0, 0, 0, 2.6, 2.05, .2, '#b06d43'), k(0, 0, .12, 2.3, 1.75, .06, '#c98051'), k(0, .28, .18, 1.25, .95, .05, '#fff3e0'), k(0, -.55, .24, .8, .14, .16, '#ffd596'), k(-1.2, -.1, -.85, .1, 1.7, 1.6, '#8a5236'), k(1.2, -.1, -.85, .1, 1.7, 1.6, '#8a5236'), k(0, -.95, -.85, 2.4, .1, 1.6, '#8a5236')];
    for (let i = 0; i < 5; i++) c.push(k((r() - .5) * .2, .05, -.3 - i * .26, 2, 1.6, .07, i & 1 ? '#f4dfbd' : teinte));
    // Pictogramme du service : croix, cône de chantier, pièces
    const z = .23, p = (px, py, l, h, t = teinte) => c.push(k(px, .28 + py, z, l, h, .05, t));
    if (nom === 'sante') { p(0, 0, .2, .62); p(0, 0, .62, .2); }
    if (nom === 'travaux') { p(0, -.28, .8, .12); p(0, -.12, .5, .2); p(0, .05, .36, .14, '#fff'); p(0, .2, .24, .18); }
    if (nom === 'finances') { p(-.18, -.2, .42, .16); p(-.18, 0, .42, .16, '#c0b1f0'); p(.24, -.2, .36, .16); p(-.18, .2, .42, .16); }
    g.add(cubes(c)); g.position.set(x, 3.7, -2.2); scene.add(g); tiroirs[nom] = g;
  }

  // La lettre
  const papier = toile(64, 44), lettre = new T.Group();
  lettre.add(new T.Mesh(new T.BoxGeometry(2.3, 1.58, .08), new T.MeshLambertMaterial({ color: '#f2dcb8' })));
  const face = new T.Mesh(new T.PlaneGeometry(2.3, 1.58), new T.MeshBasicMaterial({ map: papier.texture })); face.position.z = .05; lettre.add(face); scene.add(lettre);
  function imprimer({ numero, valide }) {
    const { x } = papier, rect = (c, ...r) => { x.fillStyle = c; x.fillRect(...r); };
    rect('#fff6e6', 0, 0, 64, 44); rect('#e8cfa6', 0, 42, 64, 2);
    for (const [y, l] of [[22, 24], [27, 27], [32, 20], [37, 25]]) rect('#b9926b', 4, y, l, 2);
    // Une route abîmée : bitume, lignes blanches, trou et cône
    rect('#9ed0c0', 35, 20, 26, 21); for (let i = 0; i < 21; i++) rect('#4b4a5c', 46 - (i * .45 | 0), 20 + i, 5 + 2 * (i * .45 | 0), 1);
    rect('#fff', 48, 22, 1, 2); rect('#fff', 48, 26, 1, 3); rect('#17151f', 44, 31, 9, 2); rect('#17151f', 42, 33, 11, 4); rect('#e0701f', 56, 30, 2, 3); rect('#fff', 55, 33, 4, 2); rect('#e0701f', 54, 35, 6, 3);
    if (numero) { rect('#d5334a', 2, 2, valide ? 46 : 60, 15); rect('#fff6e6', 3, 3, valide ? 44 : 58, 13); ecrire(x, valide ? '0042' : 'N° 0042', valide ? 9 : 6, 5, 2, '#d5334a'); } else { rect('#e2c79d', 4, 5, 15, 2); rect('#e2c79d', 4, 9, 20, 2); }
    if (valide) { for (let i = 0; i < 3; i++) rect('#1f9d72', 50 + i, 9 + i, 2, 3); for (let i = 0; i < 7; i++) rect('#1f9d72', 52 + i, 11 - i, 2, 3); }
    papier.texture.needsUpdate = true;
  }

  // Tampon, téléphone, registre, écran
  const tampon = new T.Group(); tampon.add(cubes([k(0, .1, 0, 1, .2, .6, '#8f2436'), k(0, .28, 0, .8, .18, .46, '#5b2a22'), k(0, .55, 0, .22, .5, .22, '#a8623c'), k(0, .88, 0, .42, .3, .42, '#d58a52')])); scene.add(tampon);
  const telephone = new T.Group(), ecranTel = new T.Mesh(new T.PlaneGeometry(.66, 1.14), new T.MeshBasicMaterial()), vueTel = toile(22, 38); ecranTel.material.map = vueTel.texture; ecranTel.position.set(0, .75, .09);
  telephone.add(cubes([k(0, .74, 0, .82, 1.44, .14, '#1a1730'), k(0, .05, -.1, .6, .1, .6, '#5b3a4c'), k(0, .3, -.2, .1, .5, .1, '#5b3a4c')]), ecranTel); scene.add(telephone);
  function sms(etat) { const { x } = vueTel; x.fillStyle = etat ? '#123a4c' : '#15152a'; x.fillRect(0, 0, 22, 38); if (etat) { x.fillStyle = '#fff6ee'; x.fillRect(3, 11, 16, 11); x.fillRect(5, 22, 3, 3); x.fillStyle = etat === 'lu' ? '#1f9d72' : '#d5334a'; if (etat === 'lu') { for (let i = 0; i < 3; i++) x.fillRect(7 + i, 15 + i, 2, 2); for (let i = 0; i < 6; i++) x.fillRect(9 + i, 17 - i, 2, 2); } else for (const a of [6, 10, 14]) x.fillRect(a, 15, 2, 3); } vueTel.texture.needsUpdate = true; }
  const registre = new T.Group(), page = new T.Group(); registre.add(cubes([k(0, .06, 0, 2.3, .12, 1.5, '#7b2638'), k(-.56, .2, 0, 1.06, .2, 1.34, '#f1dbb5'), k(.56, .2, 0, 1.06, .2, 1.34, '#f8e6c6'), ...[-.4, -.2, 0, .2, .4].flatMap(z => [k(-.56, .305, z, .8, .01, .05, '#b9926b'), k(.56, .305, z, .8, .01, .05, '#b9926b')])]));
  page.add(cubes([k(.53, 0, 0, 1.04, .03, 1.3, '#fff3da')])); page.position.y = .32; page.visible = false; registre.add(page); registre.rotation.set(.32, .22, 0); scene.add(registre);
  const poudre = cubes(Array.from({ length: 14 }, () => k(0, 0, 0, .12, .12, .12, '#e8cfa6')), true); poudre.frustumCulled = false; poudre.visible = false; scene.add(poudre);
  const ordi = new T.Group(), vueOrdi = toile(56, 38), dalle = new T.Mesh(new T.PlaneGeometry(1.66, 1.12), new T.MeshBasicMaterial({ map: vueOrdi.texture })); dalle.position.set(0, 1.06, .13);
  ordi.add(cubes([k(0, 1.06, 0, 1.9, 1.36, .22, '#3c2b52'), k(0, .25, 0, .3, .4, .2, '#2c2040'), k(0, .05, 0, 1, .1, .6, '#2c2040')]), dalle); scene.add(ordi);
  /** L'écran du système suit la lettre pendant toute la partie. */
  function afficher(etape) { const { x } = vueOrdi; x.fillStyle = '#12313f'; x.fillRect(0, 0, 56, 38); x.fillStyle = '#1d5163'; x.fillRect(0, 0, 56, 7); x.fillStyle = '#adfff1'; x.fillRect(3, 3, 12, 2); if (etape > 0) ecrire(x, '0042', 4, 12, 2, '#fff6ee'); for (let i = 0; i < 4; i++) { x.fillStyle = i < etape ? ['#ff9d8a', '#f6c77e', '#adfff1', '#5dffc9'][i] : '#1d5163'; x.fillRect(4 + i * 12, 28, 10, 5); } vueOrdi.texture.needsUpdate = true; }

  const PLACES = { lettre: [-.35, 2.08, 2.1], tampon: [1.85, 1.07, 1.7], telephone: [2.85, 1.07, 1.5], registre: [-3.55, 1.1, 1.3], ordi: [4.25, 1.07, .7] }, GRANDE = 1.2, HAUT = 3.7;
  for (const [nom, o] of Object.entries({ tampon, telephone, registre, ordi })) o.position.set(...PLACES[nom]);
  telephone.rotation.y = -.12; ordi.rotation.y = -.28;

  // ---------- Mouvements ----------
  let sonne = false;
  const doux = q => q * q * (3 - 2 * q), anime = new Set();
  /** Joue f de 0 à 1 ; d'un coup si les animations sont réduites. */
  const jouer = (ms, f) => new Promise(fin => { if (calme) { f(1); return fin(); } let t = 0; const pas = dt => { t = Math.min(1, t + dt * 1000 / ms); f(t); if (t === 1) { anime.delete(pas); fin(); } }; anime.add(pas); });
  const V = (...a) => new T.Vector3(...a), base = { lettre: V(...PLACES.lettre), flotte: 1 };
  /** Déplace la lettre en cloche, avec changement de taille. */
  function voler(vers, taille, ms, cloche = 1) { const a = base.lettre.clone(), e = lettre.scale.x; return jouer(ms, q => { const d = doux(q); base.lettre.lerpVectors(a, vers, d); base.lettre.y += Math.sin(d * Math.PI) * cloche; lettre.scale.setScalar(e + (taille - e) * d); }); }
  const tirer = (nom, z, ms = 260) => { const t = tiroirs[nom], a = t.position.z; return jouer(ms, q => { t.position.z = a + (z - a) * doux(q); }); };

  const actions = {
    async recommencer() {
      imprimer({}); sms(''); afficher(0); lettre.visible = true; lettre.scale.setScalar(GRANDE); base.lettre.set(0, 9, 2.1);
      await jouer(620, q => { base.lettre.y = 9 + (PLACES.lettre[1] - 9) * (1 - Math.abs(Math.cos(q * Math.PI * 1.5)) * (1 - q) ** 1.1); }); base.lettre.set(...PLACES.lettre);
    },
    async tamponner() {
      const a = V(...PLACES.tampon), haut = V(-.5, 2.6, 3.9), bas = V(-.5, 2.6, 2.55);
      await jouer(360, q => { tampon.position.lerpVectors(a, haut, doux(q)); tampon.rotation.x = Math.PI / 2 * doux(q); });
      await jouer(110, q => tampon.position.lerpVectors(haut, bas, q * q)); imprimer({ numero: true }); afficher(1);
      await jouer(170, q => { base.lettre.z = PLACES.lettre[2] - .35 * Math.sin(q * Math.PI); tampon.position.z = 2.55 + .6 * q; });
      const d = tampon.position.clone(); await jouer(330, q => { tampon.position.lerpVectors(d, a, doux(q)); tampon.rotation.x = Math.PI / 2 * (1 - doux(q)); });
    },
    async classer(nom, bon) {
      const t = tiroirs[nom], x = t.position.x; await tirer(nom, -.7); await voler(V(x, HAUT + 1, -1.5), .78, 430, .9); await voler(V(x, HAUT, -1.5), .74, 180, 0);
      if (bon) { lettre.visible = false; await tirer(nom, -2.2, 200); afficher(2); return; }
      await jouer(380, q => { t.rotation.z = Math.sin(q * Math.PI * 4) * .07 * (1 - q); }); await voler(V(...PLACES.lettre), GRANDE, 460, 1.5); await tirer(nom, -2.2);
    },
    sonner() { sonne = true; sms('nouveau'); },
    async lire() { sonne = false; sms('lu'); afficher(3); await jouer(420, q => { telephone.position.y = PLACES.telephone[1] + Math.sin(q * Math.PI) * .45; }); },
    async feuilleter() {
      page.visible = poudre.visible = true; const M = new T.Matrix4();
      for (let n = 0; n < 7; n++) await jouer(210, q => { page.rotation.z = q * Math.PI; for (let i = 0; i < 14; i++) { const u = (n + q) / 7, e = .16 * Math.sin(u * Math.PI); M.makeScale(e, e, e).setPosition(-3.55 + Math.sin(i * 2.4) * (1 + u), 1.5 + u * (1 + (i % 5) * .35), 1.5 + Math.cos(i * 2.4) * .7); poudre.setMatrixAt(i, M); } poudre.instanceMatrix.needsUpdate = true; });
      page.visible = poudre.visible = false;
    },
    async retrouver() { afficher(4); await tirer('travaux', -.7, 200); base.lettre.set(0, HAUT, -1.5); lettre.scale.setScalar(.74); imprimer({ numero: true, valide: true }); lettre.visible = true; await voler(V(...PLACES.lettre), GRANDE, 520, 1.6); await tirer('travaux', -2.2); },
  };

  // ---------- Objets à viser ----------
  const zone = (x, y, z, l, h, e) => new T.Box3(V(x - l / 2, y - h / 2, z - e / 2), V(x + l / 2, y + h / 2, z + e / 2));
  const objets = { tampon: { point: V(1.85, 1.75, 1.9), zone: [zone(1.85, 1.6, 1.7, 1.2, 1.3, .9), zone(-.35, 2.08, 2.1, 2.8, 1.9, .3)] }, telephone: { point: V(2.85, 1.85, 1.7), zone: [zone(2.85, 1.8, 1.5, 1, 1.7, .6)] }, registre: { point: V(-3.55, 1.6, 1.5), zone: [zone(-3.55, 1.4, 1.3, 2.6, .9, 1.7)] }, ordi: { point: V(4.25, 2.1, .9), zone: [zone(4.25, 2, .7, 2, 1.8, .9)] } };
  for (const [nom, [x]] of Object.entries(TIROIRS)) objets[nom] = { point: V(x, 4.82, -1.9), zone: [zone(x, 3.7, -2.2, 2.7, 2.1, .6)] };
  const lanceur = new T.Raycaster(), v = new T.Vector3(), v2 = new T.Vector2(), souris = { x: 0, y: 0 };
  const api = {
    ...actions,
    /** Position d'un objet dans la toile, en pixels CSS. */
    projeter(nom) { v.copy(objets[nom].point).project(camera); return [(v.x + 1) / 2 * canvas.clientWidth, (1 - v.y) / 2 * canvas.clientHeight]; },
    sous(x, y, parmi) { lanceur.setFromCamera(v2.set(x / canvas.clientWidth * 2 - 1, 1 - y / canvas.clientHeight * 2), camera); return parmi.filter(n => objets[n].zone.some(z => lanceur.ray.intersectsBox(z))).sort((a, b) => objets[b].point.z - objets[a].point.z)[0]; },
    regarder(x, y) { souris.x = x; souris.y = y; },
    apresImage: () => {},
  };

  function cadrer() {
    const l = canvas.clientWidth, h = canvas.clientHeight; if (!l || !h) return;
    rendu.setPixelRatio(1); const gros = l < 600 ? 1.25 : 1.6; rendu.setSize(Math.ceil(l / gros), Math.ceil(h / gros), false); camera.aspect = l / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(cadrer).observe(canvas); cadrer();
  let visible = true, avant = 0, cx = 0, cy = 0; new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  function image(ms) {
    requestAnimationFrame(image); const dt = Math.min(.05, (ms - avant) / 1000), t = ms / 1000; avant = ms; if (!visible || document.hidden) return;
    for (const pas of [...anime]) pas(dt);
    lettre.position.copy(base.lettre); if (!calme) { lettre.position.y += Math.sin(t * 1.7) * .05; lettre.rotation.z = Math.sin(t * 1.2) * .02; cx += (souris.x - cx) * .06; cy += (souris.y - cy) * .06; }
    telephone.rotation.z = sonne && !calme && t % 1.1 < .55 ? Math.sin(t * 60) * .06 : 0;
    const d = Math.max(7.1, 10.9 / camera.aspect) / (2 * Math.tan(Math.PI / 10)); camera.position.set(cx * .9, 4.1 - cy * .4, d + 1.5); camera.lookAt(0, 2.95, 0); camera.updateMatrixWorld();
    rendu.render(scene, camera); api.apresImage();
  }
  requestAnimationFrame(image);
  return api;
}
