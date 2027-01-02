// Lubumbashi en cubes, la nuit : deux blessés, une antenne, un centre de secours et son ambulance.
// Ce fichier montre ; le déroulé de la partie est dans partie.js.
import * as T from 'three';
import { V, doux, ecrire, plateau, toile, zone } from '../plateau.js';
import { cubes, hasard, k } from '../../assets/galaxie/js/cubes.js';

const LUEUR = '#ffc98a', MENTHE = '#adfff1', ROUGE = '#ff4d5e', AMBRE = '#ffc24a';
const TEMOIN = V(3.1, 0, 1.05), ANTENNE = V(2.6, 4.75, -2.9), CENTRE = V(-4.4, 2.2, -2.1);
const TRAJET = [[-4.4, -1.15], [.1, -1.15], [.1, 1.95], [1.55, 1.95]];      // du centre de secours au portail bleu
/** Bouton dessiné sur chaque écran : sa hauteur depuis le bas, et où poser le repère. */
const TOUCHES = { sos: { part: .295, x: .76, y: .8 }, accepter: { part: .262, x: .76, y: .855 } };

export function ville(canvas, calme) {
  const objets = { antenne: { point: V(2.6, 2.95, -2.5), zone: [zone(2.6, 2.3, -2.9, 1.7, 5.2, 1.7)] } };
  const PRES = { x: 4.7, y: 1, z: .7, l: 4.2, h: 3.5, e: .42 }, COUPURE = { x: 3, y: 2.5, z: -.6, l: 6, h: 6.9, e: .32 }, LARGE = { x: 0, y: 1.35, z: -.5, l: 13, h: 6.5, e: .6 };
  const SECOURS = { x: -3.5, y: 1.3, z: -1.7, l: 5.9, h: 4, e: .36 }, ARRIVEE = { x: 2.9, y: 1.3, z: 1, l: 5.6, h: 3.9, e: .46 }, vue = { ...PRES };
  const cadre = (camera, loin, x, y) => { const d = loin(vue.l, vue.h) + 1, e = vue.e + y * .03; camera.position.set(vue.x + x * .7, vue.y + Math.sin(e) * d, vue.z + Math.cos(e) * d); camera.lookAt(vue.x, vue.y, vue.z); };
  const p = plateau(canvas, calme, { objets, cadre, vivre: t => vivre(t) }), { scene, jouer } = p;
  const lune = new T.DirectionalLight('#ffd9c4', 1.7); lune.position.set(-5, 9, 6); scene.add(new T.HemisphereLight('#c3b4ff', '#5a2f45', 1.7), lune);

  // ---------- Décor : rues de terre, maisons basses, terril et cheminée au loin ----------
  const r = hasard(11), sol = [k(0, -.25, -.9, 13.4, .5, 9, '#4b3557'), k(0, -.58, -.9, 13, .2, 8.6, '#241a33')], feux = [];
  const rue = (x, z, l, e) => { sol.push(k(x, .015, z, l, .05, e, '#a4553f')); for (let i = 0; i < l * e * 4; i++) sol.push(k(x + (r() - .5) * l * .96, .045, z + (r() - .5) * e * .9, .1 + r() * .2, .02, .08 + r() * .1, i % 3 ? '#8c4434' : '#c4704f')); };
  rue(0, 1.95, 13.4, 1.05); rue(0, -1.15, 13.4, .9); rue(.1, .4, .9, 2.3); rue(-4.4, 2.9, .01, .01);
  function maison(x, z, l, h, e, mur, toit) {
    sol.push(k(x, h / 2, z, l, h, e, mur), k(x, h + .06, z, l + .22, .12, e + .22, toit), k(x, h + .18, z - .04, l * .7, .12, e * .7, toit), k(x + l * .28, h * .34, z + e / 2 + .02, .24, h * .68, .05, '#5a2c38'));
    feux.push(k(x - l * .2, h * .55, z + e / 2 + .03, l * .32, h * .34, .03, LUEUR));
  }
  for (const [x, z, l, h, e, mur, toit] of [
    [-5.5, .45, 1.35, .72, 1, '#c97862', '#7f3348'], [-3.75, .5, 1.3, .84, .95, '#e0a27c', '#8f3b4a'], [-2.1, .42, 1.25, .7, 1, '#b8657a', '#6d2f4c'], [-.95, .62, .62, .6, .7, '#d98a6c', '#7f3348'],
    [1.55, .35, 1.2, .78, 1, '#d98a6c', '#7f3348'], [5.85, -.15, 1.1, .9, 1.2, '#b8657a', '#6d2f4c'], [-1.9, -2.5, 1.3, .8, .9, '#d08468', '#7f3348'], [-.2, -2.7, 1.15, 1.05, .9, '#b56a80', '#6d2f4c'], [4.5, -2.6, 1.3, .8, .9, '#e0a27c', '#8f3b4a'], [6, -2.7, 1, 1, .9, '#c97862', '#7f3348'],
  ]) maison(x, z, l, h, e, mur, toit);
  for (const [x, z, h] of [[-6.25, 1.15, .8], [-2.9, 1.05, .7], [1, -2.2, .9], [5.3, 1.1, .8], [-6.3, -2.6, 1.1], [3.6, -2, .7], [.95, .95, .6]]) sol.push(k(x, h / 2, z, .14, h, .14, '#6b4634'), k(x, h + .2, z, .74, .5, .68, '#2f8467'), k(x + .1, h + .52, z, .46, .32, .44, '#43a07c'));
  for (let i = 0; i < 6; i++) sol.push(k(-2.9, .25 + i * .5, -4.6, 4.6 - i * .78, .5, 1.2, i % 2 ? '#3d2c4d' : '#463357'));
  for (let i = 0; i < 9; i++) sol.push(k(.55, .3 + i * .5, -4.5, .44 - i * .018, .5, .44, i % 2 ? '#a8455a' : '#f0d5cd'));
  feux.push(k(.55, 4.72, -4.5, .2, .14, .2, ROUGE));
  // La maison au portail bleu, celle que décrit l'alerte
  sol.push(k(3.75, .55, -.2, 1.7, 1.1, 1, '#f0c9a0'), k(3.75, 1.16, -.2, 1.95, .13, 1.25, '#9c4150'), k(3.75, 1.3, -.24, 1.3, .15, .85, '#b04c58'), ...[-.98, .98].map(x => k(3.75 + x, .36, .72, .62, .72, .1, '#e8b88f')), k(3.75, .8, .72, 1.5, .1, .14, '#fff2dc'), ...[-.36, .36].map(x => k(3.75 + x, .38, .74, .68, .74, .07, '#2f7de0')), ...[-.56, -.36, -.16, .16, .36, .56].map(x => k(3.75 + x, .38, .79, .05, .62, .03, '#7fb5ff')));
  feux.push(k(3.3, .98, .32, .5, .2, .04, LUEUR), k(4.2, .98, .32, .5, .2, .04, LUEUR));
  // Le centre de secours
  sol.push(k(-4.4, .7, -2.75, 3, 1.4, 1.5, '#eaf1fb'), k(-4.4, 1.46, -2.75, 3.25, .14, 1.75, '#ffffff'), k(-4.4, .1, -1.95, 3.05, .2, .12, '#55b8b0'), k(-4.4, 1.22, -1.98, 3.05, .14, .06, '#55b8b0'), k(-4.4, .46, -1.97, .8, .92, .07, '#35597a'), k(-4.4, 1.98, -2.35, 1.2, .96, .16, '#ffffff'));
  for (const x of [-5.45, -3.35]) feux.push(k(x, .72, -1.97, .62, .46, .05, '#c9f7ff'));
  const croix = cubes([k(-4.4, 1.98, -2.25, .22, .72, .06, '#ffffff'), k(-4.4, 1.98, -2.25, .72, .22, .06, '#ffffff')], true); croix.material.color.set('#e8283c');
  const halo = new T.PointLight(MENTHE, 0, 6, 1.2); halo.position.set(-4.4, 2.2, -1.2); const chaud = new T.PointLight('#ffb35c', 5, 4, 1.3); chaud.position.set(3.75, 1.3, 1.9);
  const etoiles = cubes(Array.from({ length: 110 }, () => { const e = .05 + r() * .07; return k((r() - .5) * 24, 2.2 + r() * 8, -7 - r() * 2, e, e, e, r() < .2 ? MENTHE : '#ffffff'); }), true);
  scene.add(cubes(sol), cubes(feux, true), croix, halo, chaud, etoiles);

  // ---------- L'antenne et ses ondes ----------
  const mat = []; for (let i = 0; i < 8; i++) { const l = .62 - i * .058, y = .28 + i * .55, c = i % 2 ? '#fff2dc' : '#e0503f'; for (const a of [-1, 1]) for (const b of [-1, 1]) mat.push(k(2.6 + a * l, y, -2.9 + b * l, .1, .56, .1, c)); mat.push(k(2.6, y + .26, -2.9 + l, l * 2, .07, .07, c), k(2.6 - l, y + .26, -2.9, .07, .07, l * 2, c), k(2.6 + l, y + .26, -2.9, .07, .07, l * 2, c)); }
  for (const a of [-.34, 0, .34]) mat.push(k(2.6 + a, 4.15, -2.55, .2, .7, .1, '#fff6ee'));
  const phare = cubes([k(2.6, 4.72, -2.9, .24, .24, .24, '#ffffff')], true), panne = cubes([-.3, -.15, 0, .15, .3].flatMap(d => [k(d, d, 0, .17, .17, .12, '#ffffff'), k(d, -d, 0, .17, .17, .12, '#ffffff')]), true);
  panne.material.color.set(ROUGE); panne.position.set(2.6, 5.35, -2.8); scene.add(cubes(mat), phare, panne);
  const ondes = [0, 1, 2].map(() => { const o = new T.Mesh(new T.RingGeometry(.88, 1, 28), new T.MeshBasicMaterial({ color: MENTHE, transparent: true, depthWrite: false, side: T.DoubleSide })); o.position.copy(ANTENNE); scene.add(o); return o; });

  // ---------- Personnages ----------
  const personne = (haut, peau, coiffe) => [k(0, .5, 0, .34, .38, .22, haut), k(0, .8, 0, .25, .25, .24, peau), k(0, .94, -.02, .27, .09, .26, coiffe), k(-.08, .16, 0, .13, .32, .14, '#27365e'), k(.08, .16, 0, .13, .32, .14, '#27365e')];
  const assis = (haut, peau, coiffe) => [k(0, .24, 0, .34, .36, .22, haut), k(0, .53, 0, .25, .25, .24, peau), k(0, .67, -.02, .27, .09, .26, coiffe), k(-.09, .09, .24, .13, .14, .44, '#3a4a74'), k(.09, .09, .24, .13, .14, .44, '#3a4a74')];
  const temoin = new T.Group(); temoin.add(cubes([...personne('#f0b23f', '#7a4630', '#20151a'), k(.24, .56, .14, .1, .1, .28, '#f0b23f'), k(-.22, .5, 0, .09, .34, .13, '#f0b23f')]), cubes([k(.24, .66, .3, .12, .22, .04, MENTHE)], true)); temoin.position.copy(TEMOIN);
  for (const [x, a, h] of [[3.85, -.35, '#5fb7a6'], [4.4, .3, '#c98ad8']]) { const g = cubes(assis(h, '#7a4630', '#20151a')); g.position.set(x, .03, 1.1); g.rotation.y = a; scene.add(g); }
  const secouriste = cubes([...personne('#e8283c', '#8a5238', '#ffffff'), k(0, .5, .12, .36, .07, .02, '#fff6ee'), k(-.22, .5, 0, .09, .34, .13, '#e8283c'), k(.22, .5, 0, .09, .34, .13, '#e8283c')]); scene.add(temoin, secouriste);

  // Ce que fait le SOS, écrit au-dessus de celui qui l'envoie
  const papier = toile(26, 16), panneau = new T.Group(), face = new T.Mesh(new T.PlaneGeometry(1.3, .8), new T.MeshBasicMaterial({ map: papier.texture })); face.position.z = .06;
  panneau.add(cubes([k(0, 0, 0, 1.42, .92, .1, '#fff6ee'), k(0, -.52, 0, .2, .16, .1, '#fff6ee')]), face); scene.add(panneau);
  let etat = '', points = -1;
  function afficher(nouveau, n = 0) {
    if (nouveau === etat && n === points) return; etat = nouveau; points = n; const { x } = papier, rect = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); };
    rect({ envoi: '#d5293e', attente: AMBRE, recu: '#1c8f6a' }[etat], 0, 0, 26, 16);
    if (etat === 'recu') { for (let i = 0; i < 4; i++) rect('#fff', 7 + i, 7 + i, 2, 3); for (let i = 0; i < 8; i++) rect('#fff', 10 + i, 10 - i, 2, 3); }
    else { ecrire(x, 'SOS', 2, etat === 'attente' ? 1 : 3, 2, etat === 'attente' ? '#3a1c10' : '#fff'); if (etat === 'attente') for (let i = 0; i < 3; i++) rect(i < n ? '#3a1c10' : '#d99a2c', 7 + i * 5, 13, 2, 2); }
    papier.texture.needsUpdate = true;
  }

  // ---------- Le signal, la route et l'ambulance ----------
  const signal = new T.Group(), grains = Array.from({ length: 6 }, (_, i) => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: ROUGE })); m.scale.setScalar(.3 - i * .038); signal.add(m); return m; }); scene.add(signal);
  const arc = (a, b, h) => u => { const v = V().lerpVectors(a, b, u); v.y += Math.sin(Math.PI * u) * h; return v; };
  const MONTEE = arc(V(3.34, .8, 1.35), ANTENNE, .5), DESCENTE = arc(ANTENNE, CENTRE, 1.3);
  const poser = (f, u) => grains.forEach((m, i) => { m.position.copy(f(Math.max(0, u - i * .07))); m.rotation.set(u * 5, u * 7, 0); });

  const longueurs = TRAJET.map(([x, z], i) => i ? Math.hypot(x - TRAJET[i - 1][0], z - TRAJET[i - 1][1]) : 0), total = longueurs.reduce((a, b) => a + b);
  function surRoute(u) { let d = u * total, i = 1; while (i < TRAJET.length - 1 && d > longueurs[i]) d -= longueurs[i++]; const [a, b] = [TRAJET[i - 1], TRAJET[i]], q = Math.min(1, d / longueurs[i]); return { x: a[0] + (b[0] - a[0]) * q, z: a[1] + (b[1] - a[1]) * q, cap: -Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
  const N = 34, bornes = cubes(Array.from({ length: N }, () => k(0, 0, 0, 1, 1, 1, '#ffffff')), true), M = new T.Matrix4(), Q = new T.Quaternion(); bornes.material.color.set('#ff6b70'); bornes.frustumCulled = false; scene.add(bornes);
  /** La route se dessine jusqu'à « fin » et s'efface derrière l'ambulance. */
  const tracer = (debut, fin) => { for (let i = 0; i < N; i++) { const u = (i + .5) / N, { x, z } = surRoute(u), e = u > debut && u < fin ? .17 : 0; bornes.setMatrixAt(i, M.compose(V(x, .09, z), Q, V(e, e * .4, e))); } bornes.instanceMatrix.needsUpdate = true; };
  const ambulance = new T.Group(), gyro = [-.13, .13].map(z => cubes([k(.18, .92, z, .18, .13, .18, '#ffffff')], true));
  ambulance.add(cubes([k(-.16, .5, 0, .98, .66, .62, '#ffffff'), k(.48, .4, 0, .36, .46, .6, '#f3f6ff'), k(.56, .55, 0, .24, .22, .62, '#3b6d93'), k(-.16, .42, 0, 1, .12, .64, '#e8283c'), k(-.3, .64, .32, .1, .28, .02, '#e8283c'), k(-.3, .64, .32, .28, .1, .02, '#e8283c'), ...[-.42, .42].flatMap(x => [-.27, .27].map(z => k(x, .14, z, .24, .24, .12, '#17151f')))]), cubes([k(.67, .32, -.18, .04, .1, .12, '#fff3c4'), k(.67, .32, .18, .04, .1, .12, '#fff3c4')], true), ...gyro); ambulance.scale.setScalar(1.12); scene.add(ambulance);
  const garer = u => { const { x, z, cap } = surRoute(u); ambulance.position.set(x, .04, z); const e = cap - ambulance.rotation.y; ambulance.rotation.y += Math.atan2(Math.sin(e), Math.cos(e)) * (u && u < 1 ? .22 : 1); };

  // ---------- Le téléphone : les vrais écrans de l'application ----------
  const telephone = canvas.parentElement.querySelector('.telephone'); let ecran = '';
  const montrer = (nom, ms = 420) => { ecran = nom; if (nom) telephone.dataset.ecran = nom; telephone.classList.toggle('la', !!nom); return jouer(ms, () => {}); };
  const presser = async nom => { telephone.dataset.presse = nom; await jouer(240, () => {}); delete telephone.dataset.presse; await montrer('', 260); };
  const { projeter, sous } = p;
  p.projeter = nom => TOUCHES[nom] ? [telephone.offsetLeft + telephone.offsetWidth * TOUCHES[nom].x, telephone.offsetTop + telephone.offsetHeight * TOUCHES[nom].y] : projeter(nom);
  p.sous = (x, y, parmi) => { const a = x - telephone.offsetLeft, b = y - telephone.offsetTop, dessus = ecran && a >= 0 && a <= telephone.offsetWidth && b >= 0 && b <= telephone.offsetHeight; return dessus ? parmi.find(n => n === ecran && b >= telephone.offsetHeight * (1 - TOUCHES[n].part)) : sous(x, y, parmi.filter(n => !TOUCHES[n])); };

  // ---------- Mouvements ----------
  let reseau = true, sirene = false, attend = false, joie = false;
  const viser = (but, ms) => { const a = { ...vue }; return jouer(ms, u => { const d = doux(u); for (const c in vue) vue[c] = a[c] + (but[c] - a[c]) * d; }); };
  function couper(oui) { reseau = !oui; panne.visible = oui; phare.material.color.set(oui ? '#4a3b52' : MENTHE); }
  function vivre(t) {
    ondes.forEach((o, i) => { const u = (t * .45 + i / 3) % 1; o.visible = reseau; o.scale.setScalar(.35 + u * 2.1); o.material.opacity = (1 - u) * .8; });
    if (attend) afficher('attente', calme ? 3 : Math.floor(t * 2.2) % 4);
    panneau.position.set(TEMOIN.x - .1, 1.92 + Math.sin(t * 2.4) * .05, TEMOIN.z + .1); panne.scale.setScalar(1 + Math.sin(t * 5) * .08);
    gyro.forEach((g, i) => g.material.color.set(sirene && Math.floor(t * 7) % 2 === i ? i ? '#ff4d5e' : '#4db5ff' : '#35597a'));
    temoin.position.y = joie ? Math.abs(Math.sin(t * 6)) * .16 : 0;
  }

  return Object.assign(p, {
    async recommencer() {
      Object.assign(vue, PRES); couper(false); sirene = attend = joie = false; signal.visible = panneau.visible = secouriste.visible = false; secouriste.position.set(-3.2, .03, -1.85); halo.intensity = 0; croix.scale.setScalar(1); tracer(0, 0); ambulance.rotation.y = 0; garer(0);
      await montrer('sos');
    },
    /** Le SOS part, l'antenne tombe, il revient attendre dans le téléphone. */
    async envoyer() {
      await presser('sos'); afficher('envoi'); panneau.visible = signal.visible = true; grains.forEach(m => m.material.color.set(ROUGE));
      await Promise.all([viser(COUPURE, 900), jouer(1250, u => poser(MONTEE, doux(u) * .62))]);
      await jouer(420, u => couper(u < .25 || (u > .4 && u < .6) || u > .75)); grains.forEach(m => m.material.color.set(AMBRE));
      await jouer(640, u => poser(MONTEE, .62 * (1 - doux(u)))); signal.visible = false; attend = true; await jouer(250, () => {});
    },
    async retablir() { await jouer(420, u => couper(u < .2 || (u > .45 && u < .65))); couper(false); },
    /** Il repart sans qu'on y touche, jusqu'au centre de secours. */
    async transmettre() {
      attend = false; afficher('envoi'); signal.visible = true; grains.forEach(m => m.material.color.set(ROUGE));
      await jouer(900, u => poser(MONTEE, doux(u))); await Promise.all([viser(SECOURS, 1300), jouer(1300, u => poser(DESCENTE, doux(u)))]);
      signal.visible = false; afficher('recu'); secouriste.visible = true;
      await jouer(620, u => { halo.intensity = Math.sin(u * Math.PI) * 22 + u * 5; secouriste.position.z = -1.85 + .7 * u; }); await montrer('accepter');
    },
    async partir() {
      await presser('accepter'); sirene = true; secouriste.visible = false; await Promise.all([viser(LARGE, 900), jouer(900, u => tracer(0, u))]);
      let proche = false; await jouer(3600, u => { const q = doux(u); garer(q); tracer(q + .03, 1); if (u > .62 && !proche) { proche = true; viser(ARRIVEE, 1300); } });
      tracer(0, 0); secouriste.visible = true; secouriste.position.set(2.55, .03, 1.45); joie = true; await jouer(300, () => {});
    },
  });
}
