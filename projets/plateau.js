// Le plateau commun aux projets à jouer : rendu en gros pixels, mouvements et objets à viser.
import * as T from 'three';

export const V = (...a) => new T.Vector3(...a), doux = q => q * q * (3 - 2 * q);

// Petits caractères en points, lisibles à très basse définition
const LETTRES = { 0: ['111', '101', '101', '101', '111'], 2: ['111', '001', '111', '100', '111'], 4: ['101', '101', '111', '001', '001'], N: ['1001', '1101', '1011', '1001', '1001'], '°': ['11', '11'], ' ': ['0'],
  A: ['111', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['111', '100', '100', '100', '111'], E: ['111', '100', '110', '100', '111'], H: ['101', '101', '111', '101', '101'], L: ['100', '100', '100', '100', '111'], O: ['111', '101', '101', '101', '111'], S: ['111', '100', '111', '001', '111'], T: ['111', '010', '010', '010', '010'] };
export function ecrire(x, texte, gauche, haut, e, couleur) {
  x.fillStyle = couleur;
  for (const c of texte) { LETTRES[c].forEach((l, j) => [...l].forEach((v, i) => +v && x.fillRect(gauche + i * e, haut + j * e, e, e))); gauche += (LETTRES[c][0].length + 1) * e; }
}
export function toile(l, h) {
  const c = document.createElement('canvas'); c.width = l; c.height = h;
  const texture = new T.CanvasTexture(c); texture.magFilter = texture.minFilter = T.NearestFilter; texture.generateMipmaps = false; texture.colorSpace = T.SRGBColorSpace;
  return { x: c.getContext('2d'), texture };
}
/** Boîte à viser, donnée par son centre et sa taille. */
export const zone = (x, y, z, l, h, e) => new T.Box3(V(x - l / 2, y - h / 2, z - e / 2), V(x + l / 2, y + h / 2, z + e / 2));

/**
 * objets : { nom: { point, zone: [Box3] } }
 * cadre(camera, loin, x, y) place la caméra ; loin(l, h) donne le recul qui fait tenir l × h à l'écran.
 * vivre(t) anime ce qui bouge tout seul.
 */
export function plateau(canvas, calme, { objets, cadre, vivre = () => {} }) {
  const rendu = new T.WebGLRenderer({ canvas, alpha: true, antialias: false }), scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .1, 100);
  const anime = new Set(), lanceur = new T.Raycaster(), v = V(), v2 = new T.Vector2(), souris = { x: 0, y: 0 };
  const loin = (l, h) => Math.max(h, l / camera.aspect) / (2 * Math.tan(Math.PI / 10));
  const p = {
    scene,
    /** Joue f de 0 à 1 ; d'un coup si les animations sont réduites. */
    jouer: (ms, f) => new Promise(fin => { if (calme) { f(1); return fin(); } let t = 0; const pas = dt => { t = Math.min(1, t + dt * 1000 / ms); f(t); if (t === 1) { anime.delete(pas); fin(); } }; anime.add(pas); }),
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
    requestAnimationFrame(image); const dt = Math.min(.05, (ms - avant) / 1000); avant = ms; if (!visible || document.hidden) return;
    for (const pas of [...anime]) pas(dt);
    if (!calme) { cx += (souris.x - cx) * .06; cy += (souris.y - cy) * .06; }
    vivre(calme ? 0 : ms / 1000); cadre(camera, loin, cx, cy); camera.updateMatrixWorld(); rendu.render(scene, camera); p.apresImage();
  }
  requestAnimationFrame(image);
  return p;
}
