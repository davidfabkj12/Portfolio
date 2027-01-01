import {portal} from './espace.js';
// La chambre de l'avatar : point de départ, puis page « À propos » flottant dans l'espace.
import * as T from 'three';
import { cubes, hasard, k, tourner } from './cubes.js';
import { personnage } from './personnage.js';
import { robot } from './robot.js';

export const ECRAN = new T.Vector3(0, 1.95, -3.05);

/** Lubumbashi la nuit, derrière la fenêtre : la ville, le terril et sa cheminée. */
function ville(r) {
  const m = [], l = [], Z = -5.8;
  for (const [y, h, c] of [[7.1, .9, '#111a3c'], [6.25, .8, '#1f2152'], [5.5, .7, '#3a2766'], [4.85, .6, '#642f6b'], [3.45, 2.2, '#9c3f62']]) m.push(k(1.2, y, Z - .08, 8.4, h, .04, c));
  for (let i = 0; i < 18; i++) l.push(k(-2.8 + r() * 8, 5.9 + r() * 1.4, Z - .05, .05, .05, .02, i % 3 ? '#8f8bc4' : '#fff3e6'));
  for (let i = 0; i < 12; i++) m.push(k(2.55 + i * .03, 2.6 + i * .24, Z - .04, 5 - i * .4, .26, .03, i > 9 ? '#452850' : '#2c1a3f'));
  for (let i = 0; i < 6; i++) m.push(k(4.62, 2.7 + i * .6, Z - .02, .42 - i * .035, .62, .03, i & 1 ? '#d98a7c' : '#4a2346'));
  const fanaux = [k(4.62, 6.08, Z + .02, .12, .12, .03, '#ff5a6e'), k(4.62, 4.5, Z + .02, .1, .1, .03, '#ff5a6e')];
  let x = -3; while (x < 5.3) {
    const w = .42 + r() * .5, h = x < .9 ? 1.6 + r() * 1.5 : .7 + r() * .9, n = Math.max(1, Math.floor(w / .2)); m.push(k(x + w / 2, 2.4 + h / 2, Z, w - .04, h, .03, r() < .5 ? '#151631' : '#1b1a3a'));
    for (let a = 0; a < n; a++) for (let b = 0; b < h / .24 - 1; b++) if (r() < .42) l.push(k(x + .13 + a * .19, 2.58 + b * .24, Z + .03, .09, .1, .02, ['#ffd2b0', '#ffc24a', '#adfff1', '#ff9d8a', '#7fb7d6'][Math.floor(r() * 5)]));
    x += w;
  }
  return [cubes(m, true), cubes(l, true), cubes(fanaux, true)];
}

export function chambre() {
  const g = new T.Group(), r = hasard(31), m = [], l = [];
  // Sol, murs, plinthe
  m.push(k(0, -2.1, -1.6, 17, .5, 9, '#4a1a34'), k(0, 2.9, -6.1, 17, 10, .4, '#392144'), k(-8.4, 2.9, -2.6, .4, 10, 7, '#201937'), k(8.4, 2.9, -2.6, .4, 10, 7, '#201937'), k(0, -1.7, -5.8, 16.6, .35, .3, '#3b132b'));
  for (let i = 0; i < 9; i++) m.push(k(0, -1.83, 2.4 - i, 16.6, .03, .06, '#5d2340'));
  // Bureau, tiroirs, unité centrale
  m.push(k(0, -.62, -2.75, 15, .28, 3.1, '#c2485a'), k(0, -.62, -1.17, 15, .3, .1, '#ff8a86'));
  for (const x of [-6.2]) { m.push(k(x, -1.3, -2.5, 2.3, 1.1, 2.4, '#3a1530')); for (let i = 0; i < 2; i++) m.push(k(x, -1.03 - i * .5, -1.27, 2, .4, .08, '#58203f'), k(x, -1.03 - i * .5, -1.2, .5, .08, .08, '#ff8a86')); }
  m.push(k(6.2, -1.25, -2.4, 1.6, 1.2, 2.2, '#26304f'), k(6.2, -.95, -1.27, 1.1, .16, .06, '#151b33')); l.push(k(5.7, -1.4, -1.27, .12, .12, .08, '#adfff1'));
  // Grand écran, comme sur l'avatar
  m.push(k(0, 1.95, -3.4, 5.1, 3.5, .55, '#7a2238'), k(0, 1.95, -3.14, 4.8, 3.2, .12, '#3a1530'), k(0, -.1, -3.5, 1.2, .8, .5, '#4a1a34'), k(0, -.43, -3.3, 2.6, .12, 1.2, '#4a1a34'));
  const orrery = portal(T);
  orrery.position.copy(ECRAN);
  orrery.position.z += .02;
  orrery.scale.z = .44;
  g.add(orrery);
  g.userData.portal = orrery;
  // Fenêtre : la ville la nuit derrière un store
  m.push(k(1.2, 4.9, -5.95, 8.4, 5.2, .06, '#10162f'));
  const [murs, lumieres, fanaux] = ville(hasard(12)), store = cubes(Array.from({ length: 13 }, () => k(1.2, 0, -5.64, 8.3, .2, .05, '#2d2a55'))); g.add(murs, lumieres, fanaux, store); store.frustumCulled = false;
  m.push(k(-3.1, 4.9, -5.7, .3, 5.4, .3, '#8a2a42'), k(5.5, 4.9, -5.7, .3, 5.4, .3, '#8a2a42'), k(1.2, 7.55, -5.7, 8.9, .3, .3, '#8a2a42'), k(1.2, 2.3, -5.7, 8.9, .3, .4, '#8a2a42'));
  // À gauche : téléviseur rouge et baies clignotantes
  const diodes = [];
  m.push(k(-5.8, 5.9, -5.2, 3.7, 2.9, 1.2, '#331229'));
  l.push(k(-5.8, 6, -4.57, 2.9, 2, .06, '#ff5a6e')); for (let i = 0; i < 5; i++) l.push(k(-5.8 + (r() - .5), 5.4 + i * .3, -4.52, 1 + r() * 1.6, .07, .05, '#ff9d8a'));
  for (let e = 0; e < 3; e++) {
    m.push(k(-5.8, 3.7 - e * 1.35, -5.1, 3.8, 1.15, 1.3, ['#43182f', '#38142e', '#4d1c36'][e]));
    for (let i = 0; i < 16; i++) if (r() < .75) diodes.push(k(-7.3 + (i % 8) * .42, 3.95 - e * 1.35 - Math.floor(i / 8) * .42, -4.43, .18, .12, .05, r() < .5 ? '#ff5a6e' : r() < .6 ? '#ffc24a' : '#7fd6c8'));
  }
  // Lampe de bureau
  m.push(k(-4.6, -.38, -2.6, 1.1, .2, .9, '#8a2a42'), k(-4.75, .55, -2.6, .16, 1.8, .16, '#8a2a42'), k(-4.2, 1.5, -2.6, 1.3, .16, .16, '#8a2a42'), k(-3.5, 1.35, -2.5, 1, .5, .9, '#ff8a86'));
  const ampoule = cubes([k(-3.5, 1.06, -2.5, .8, .1, .7, '#ffffff')], true); g.add(ampoule);
  // À droite : haut-parleurs, petit écran, boîtes, tasse
  m.push(k(7, 5.9, -5.3, 1.7, 3, 1, '#241126'), k(7, 6.6, -4.76, 1, 1, .1, '#45304f'), k(7, 5.2, -4.76, 1.2, 1.2, .1, '#45304f'), k(7, 5.2, -4.68, .5, .5, .1, '#241126'), k(5, .55, -3.6, 2.9, 2, 1.3, '#38142e'), k(7.2, .1, -3.3, 1, 1.1, 1, '#5d2340'), k(3.4, -.3, -2, .4, .45, .4, '#ff5a6e'), k(3.7, -.3, -2, .16, .22, .12, '#ff5a6e'));
  l.push(k(4.8, .65, -2.93, 1.9, 1.4, .06, '#1d4a5c')); for (let i = 0; i < 6; i++) l.push(k(4.2 + r() * .6, 1.15 - i * .2, -2.88, .4 + r() * .8, .09, .05, i % 3 ? '#adfff1' : '#ff9d8a'));
  m.push(k(6.9, 2.9, -5.85, 1.5, 1.9, .08, '#a83550')); l.push(k(6.9, 3.1, -5.79, .8, .8, .05, '#ff9d8a'));
  // Câbles
  for (let i = 0; i < 9; i++) m.push(k(4.4 + i * .18, -1 - Math.sin(i / 8 * 3.14) * .5, -1.35, .2, .07, .07, '#1b0e1e'));
  g.add(cubes(m), cubes(l, true));

  const lueur = new T.PointLight('#8dfbea', 26, 11); lueur.position.set(0, 2, -1.9); g.add(lueur);
  const lampe = new T.PointLight('#ff9a6a', 30, 10); lampe.position.set(-3.5, .8, -2.2); g.add(lampe);
  const assis = personnage(); assis.userData.flammes.forEach(f => { f.visible = false; }); g.add(assis);
  g.add(assis.userData.clavier);                   // le clavier reste sur le bureau quand la chaise tourne
  const baies = cubes(diodes, true), vapeur = cubes(Array.from({ length: 4 }, () => k(3.4, 0, -2, .1, .1, .1, '#d9b9c4')), true), bot = robot(innerWidth < innerHeight ? 2.3 : 4);
  vapeur.frustumCulled = false; g.add(baies, vapeur, bot);

  /** Ce que le visiteur peut changer. */
  const etat = { reseau: true, store: false, lampe: true, retour: 9 };
  let ouvert = 0, jour = 1, tic = 0;
  const M = new T.Matrix4(), c = new T.Color(), alea = hasard(5), suit = (a, b, v, dt, calme) => calme ? b : a + (b - a) * (1 - Math.exp(-v * dt));
  Object.assign(g.userData, { assis, robot: bot, etat });
  g.userData.ambiance = () => .22 + .78 * jour;
  g.userData.animer = (t, dt, { face, depart }) => {
    const calme = t === 0;
    orrery.userData.update(t);
    ouvert = suit(ouvert, +etat.store, 3.2, dt, calme); jour = suit(jour, +etat.lampe, 9, dt, calme); etat.retour += dt;
    lueur.intensity = (etat.reseau ? 26 : 15) + Math.sin(t * 7) * 1.2; lampe.intensity = 30 * jour; ampoule.material.color.set('#4a2030').lerp(c.set('#ffe0b8'), jour);
    for (let i = 0; i < 13; i++) { const bas = 2.55 + i * .4, haut = 7.34 - (12 - i) * .05; M.makeScale(8.3, .2, .05).setPosition(1.2, bas + (haut - bas) * ouvert, -5.64); store.setMatrixAt(i, M); }
    store.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 4; i++) { const u = (t * .35 + i / 4) % 1, e = calme ? 0 : .11 * Math.sin(u * Math.PI); M.makeScale(e, e, e).setPosition(3.38 + Math.sin(u * 7 + i) * .09, u * 1.15, -2); vapeur.setMatrixAt(i, M); }
    vapeur.instanceMatrix.needsUpdate = true;
    if ((tic -= dt) <= 0 || calme) {
      tic = .09; fanaux.visible = calme || t % 1.8 < 1.1;
      diodes.forEach((d, i) => {
        const vague = etat.reseau && etat.retour < 1 && Math.abs((d.p[0] + 7.3) / 3.1 - etat.retour * 1.25) < .22;
        c.set(vague ? '#d8fff6' : etat.reseau ? d.c : i % 3 || (!calme && t % .9 > .5) ? '#2a0f20' : '#ff2f45');
        if (etat.reseau && !vague && !calme && alea() < .13) c.multiplyScalar(.25);
        baies.setColorAt(i, c);
      });
      baies.instanceColor.needsUpdate = true;
    }
    if (assis.visible) assis.position.y = Math.sin(t * 1.8) * .02;
    if (depart) g.rotation.y = 0; else if (face !== null) tourner(g, face, dt);
  };
  return g;
}
