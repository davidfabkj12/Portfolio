import {portal} from './espace.js';
// La chambre de l'avatar : point de départ, puis page « À propos » flottant dans l'espace.
import * as T from 'three';
import { cubes, hasard, k, tourner } from './cubes.js';
import { personnage } from './personnage.js';

export const ECRAN = new T.Vector3(0, 1.95, -3.05);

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
  m.push(k(1.2, 4.9, -5.88, 8.4, 5.2, .12, '#10162f'));
  for (let i = 0; i < 90; i++) { const b = r() * 8 - 2.8, h = r(); l.push(k(b, 2.7 + h * h * 3.4, -5.8, .1 + r() * .22, .1, .04, ['#7fb7d6', '#adfff1', '#ff9d8a', '#ffd2b0', '#4d6fa8'][Math.floor(r() * 5)])); }
  for (let i = 0; i < 13; i++) m.push(k(1.2, 2.55 + i * .4, -5.68, 8.4, .09, .1, '#27304f'));
  m.push(k(-3.1, 4.9, -5.7, .3, 5.4, .3, '#8a2a42'), k(5.5, 4.9, -5.7, .3, 5.4, .3, '#8a2a42'), k(1.2, 7.55, -5.7, 8.9, .3, .3, '#8a2a42'), k(1.2, 2.3, -5.7, 8.9, .3, .4, '#8a2a42'));
  // À gauche : téléviseur rouge et baies clignotantes
  m.push(k(-5.8, 5.9, -5.2, 3.7, 2.9, 1.2, '#331229'));
  l.push(k(-5.8, 6, -4.57, 2.9, 2, .06, '#ff5a6e')); for (let i = 0; i < 5; i++) l.push(k(-5.8 + (r() - .5), 5.4 + i * .3, -4.52, 1 + r() * 1.6, .07, .05, '#ff9d8a'));
  for (let e = 0; e < 3; e++) {
    m.push(k(-5.8, 3.7 - e * 1.35, -5.1, 3.8, 1.15, 1.3, ['#43182f', '#38142e', '#4d1c36'][e]));
    for (let i = 0; i < 16; i++) if (r() < .75) l.push(k(-7.3 + (i % 8) * .42, 3.95 - e * 1.35 - Math.floor(i / 8) * .42, -4.43, .18, .12, .05, r() < .5 ? '#ff5a6e' : r() < .6 ? '#ffc24a' : '#7fd6c8'));
  }
  // Lampe de bureau
  m.push(k(-4.6, -.38, -2.6, 1.1, .2, .9, '#8a2a42'), k(-4.75, .55, -2.6, .16, 1.8, .16, '#8a2a42'), k(-4.2, 1.5, -2.6, 1.3, .16, .16, '#8a2a42'), k(-3.5, 1.35, -2.5, 1, .5, .9, '#ff8a86')); l.push(k(-3.5, 1.06, -2.5, .8, .1, .7, '#ffe0b8'));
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
  g.userData.assis = assis;
  g.userData.animer = (t, dt, { face, depart }) => {
    orrery.userData.update(t);
    lueur.intensity = 26 + Math.sin(t * 7) * 1.2;
    if (assis.visible) assis.position.y = Math.sin(t * 1.8) * .02;
    if (depart) g.rotation.y = 0; else if (face !== null) tourner(g, face, dt);
  };
  return g;
}
