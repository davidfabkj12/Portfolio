// Les autres projets et rubriques. Chaque objet expose userData.animer(t, dt, {face, joueur}).
import * as T from 'three';
import { CUBE, HAUT, cubes, fibonacci, hasard, k, tourner, versDir } from './cubes.js';

const sol = (rayon, c, detail = 4) => new T.Mesh(new T.IcosahedronGeometry(rayon, detail), new T.MeshLambertMaterial({ color: c, flatShading: true }));
const halo = (rayon, c) => new T.Mesh(new T.SphereGeometry(rayon * 1.2, 24, 16), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .09, side: T.BackSide, depthWrite: false }));

/** VillaGo : des maisons, des arbres, et un repère qui passe d'un logement à l'autre. */
export function planeteVillago(rayon) {
  const g = new T.Group(), monde = new T.Group(), r = hasard(61), murs = [], toits = [], lum = [], q = new T.Quaternion(), tour = new T.Quaternion(), adresses = [];
  for (const [d, i] of fibonacci(300)) {
    const zone = Math.sin(d.x * 5) + Math.cos(d.y * 6 + d.z * 3); if (zone < -1.35) continue;
    q.setFromUnitVectors(HAUT, d).multiply(tour.setFromAxisAngle(HAUT, Math.floor(r() * 4) * .785));
    const pose = (x, y, z, t, c, ou) => ou.push({ p: new T.Vector3(x, y, z).applyQuaternion(q).addScaledVector(d, rayon - .1).toArray(), t, q: q.clone(), c });
    if (r() < .3) { pose(0, .5, 0, [.2, 1, .2], '#6b3a3a', murs); pose(0, 1.25, 0, [.9, .8, .9], i & 1 ? '#2f8f86' : '#3fae96', murs); continue; }
    const l = 1.2 + r() * .6, h = .8 + r() * .4;
    pose(0, h / 2, 0, [l, h, l * .85], ['#e0f3e7', '#99d9c7', '#fff0ce', '#c9e9d6'][i & 3], murs); pose(0, h + .38, 0, [l * .92, .76, l * .8], i & 1 ? '#167c7d' : '#20546a', toits);
    pose(0, h * .5, l * .43, [.3, .42, .06], '#fff2c4', lum); pose(l * .5, h * .5, 0, [.06, .36, .3], '#fff2c4', lum);
    if (d.z > .5 && d.y > .4) adresses.push(d.clone().multiplyScalar(rayon + h + 2.3));
  }
  const cone = new T.ConeGeometry(.78, 1, 4); cone.rotateY(Math.PI / 4);
  const toit = cubes(toits); toit.geometry = cone; toit.computeBoundingSphere();
  const repere = new T.Group(); repere.add(cubes([k(0, .5, 0, 1.1, 1.1, 1.1, '#adfff1'), k(0, -.3, 0, .55, .55, .55, '#adfff1'), k(0, -.75, 0, .25, .4, .25, '#adfff1'), k(0, .5, .5, .45, .45, .2, '#0d3b46')], true));
  monde.add(sol(rayon, '#185668'), cubes(murs), toit, cubes(lum, true), repere); g.add(monde, halo(rayon, '#5fe0cf'));
  g.userData.animer = (t, dt, { face }) => {
    if (face === null) monde.rotation.y += dt * .05; else tourner(monde, face, dt);
    const n = Math.floor(t / 2.6), u = Math.min(1, (t / 2.6 - n) * 2.4), a = adresses[n * 3 % adresses.length], b = adresses[(n + 1) * 3 % adresses.length];
    repere.position.lerpVectors(a, b, u * u * (3 - 2 * u)); repere.position.setLength(repere.position.length() + Math.sin(u * Math.PI) * 3 + Math.sin(t * 4) * .15);
    repere.quaternion.setFromUnitVectors(HAUT, repere.position.clone().normalize());
  };
  return g;
}

/** Courrier : une planète d'archives et ses dossiers en orbite, rangés par département. */
export function planeteCourrier(rayon) {
  const g = new T.Group(), monde = new T.Group(), r = hasard(17), m = [], q = new T.Quaternion(), l = [];
  for (const [d, i] of fibonacci(190)) {
    q.setFromUnitVectors(new T.Vector3(0, 0, 1), d);
    m.push({ p: d.clone().multiplyScalar(rayon).toArray(), t: [1.9, 1.35, .7], q: q.clone(), c: ['#c28857', '#ac6848', '#edb673'][i % 3] });
    l.push({ p: d.clone().multiplyScalar(rayon + .4).toArray(), t: [.7, .18, .12], q: q.clone(), c: '#ffe6cf' });
  }
  monde.add(sol(rayon * .99, '#643842', 3), cubes(m), cubes(l, true)); g.add(monde, halo(rayon, '#ffb27a'));
  const anneaux = [['#e6a764', 1.5], ['#ffdb93', 1.74], ['#c18455', 1.98]].map(([c, f], a) => {
    const o = new T.Group(), d = [], n = 30 + a * 6;
    for (let i = 0; i < n; i++) {
      if (r() < .12) continue;
      const u = i / n * 6.283, e = new T.Quaternion().setFromAxisAngle(HAUT, -u), p = new T.Vector3(Math.cos(u) * rayon * f, 0, Math.sin(u) * rayon * f);
      const pose = (x, y, z, t, c2) => d.push({ p: new T.Vector3(x, y, z).applyQuaternion(e).add(p).toArray(), t, q: e, c: c2 });
      pose(0, 0, 0, [.35, 1.3, 1.7], c); pose(.02, .25, .1, [.42, 1.2, 1.3], '#fff4ea'); pose(0, .75, -.45, [.36, .3, .6], c);
    }
    o.add(cubes(d)); g.add(o); return o;
  });
  g.rotation.set(.34, 0, -.2);
  g.userData.animer = (t, dt) => { monde.rotation.y += dt * .06; anneaux.forEach((o, i) => { o.rotation.y = t * (.16 - i * .035) * (i === 1 ? -1 : 1); }); };
  return g;
}

/** IA et vision : un œil qui suit le visiteur, cligne et l'encadre comme un détecteur d'objets. */
export function planeteVision(rayon) {
  const g = new T.Group(), oeil = new T.Group(), calotte = (R, a, c, lum) => {
    const m = new T.Mesh(new T.SphereGeometry(R, 28, 8, 0, 6.2832, 0, a), lum ? new T.MeshBasicMaterial({ color: c }) : new T.MeshLambertMaterial({ color: c, flatShading: true })); m.rotation.x = Math.PI / 2; return m;
  };
  oeil.add(sol(rayon, '#c0c4fc', 5), calotte(rayon * 1.012, .62, '#33325d', true), calotte(rayon * 1.02, .56, '#9084f1', true), calotte(rayon * 1.03, .3, '#0d0c1a', true));
  const rayons = [];
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), a), v = new T.Vector3(Math.cos(a) * Math.sin(.43), Math.sin(a) * Math.sin(.43), Math.cos(.43)).multiplyScalar(rayon * 1.03); rayons.push({ p: v.toArray(), t: [i & 1 ? 2.3 : 1.5, .34, .3], q, c: i & 1 ? '#adfff1' : '#237c86' }); }
  oeil.add(cubes(rayons, true), cubes([k(-rayon * .2, rayon * .24, rayon * 1.0, 1.7, 1.7, .5, '#ffffff')], true));
  const paupiere = s => { const m = new T.Mesh(new T.SphereGeometry(rayon * 1.11, 24, 10, 0, 6.2832, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: '#473f91', flatShading: true, side: T.DoubleSide })); if (s < 0) m.rotation.z = Math.PI; const o = new T.Group(); o.add(m); oeil.add(o); return o; };
  const haut = paupiere(1), bas = paupiere(-1); g.add(oeil, halo(rayon, '#ae94ff'));
  // Cadre de détection autour du visiteur
  const coins = []; for (const x of [-1, 1]) for (const y of [-1, 1]) coins.push(k(x * 1.75, y * 2.5, 0, .9, .13, .13, '#adfff1'), k(x * 2.14, y * 2.1, 0, .13, .9, .13, '#adfff1'));
  const cadre = cubes(coins, true); cadre.visible = false; g.add(cadre);
  const mire = new T.Object3D(), voulu = new T.Quaternion();
  g.userData.animer = (t, dt, { face, joueur }) => {
    mire.position.copy(g.position); if (face !== null) mire.lookAt(joueur); else mire.rotation.set(Math.sin(t * .31) * .25, Math.sin(t * .23) * 1.1, 0);
    voulu.copy(mire.quaternion); oeil.quaternion.slerp(voulu, 1 - Math.exp(-3 * dt));
    cadre.visible = joueur.distanceTo(g.position) < rayon * 3.6;
    if (cadre.visible) { cadre.position.copy(joueur).sub(g.position); cadre.rotation.y = face; cadre.scale.setScalar(1 + .05 * Math.sin(t * 5)); }
    const c = t % 5.2, ferme = c < .3 ? Math.sin(c / .3 * Math.PI) : 0;
    haut.rotation.x = -.72 + ferme * .72; bas.rotation.x = .86 - ferme * .86;
  };
  return g;
}

/** Autres projets : cinq rochers, un objet reconnaissable sur chacun. */
export function asteroides() {
  const g = new T.Group(), r = hasard(8), objets = [
    // Robot
    [[0, 1.1, 0, 2, 1.5, 1.4, '#8d86c9'], [0, 2.5, 0, 1.6, 1.1, 1.2, '#c9c2f0'], [-.8, .2, 0, .5, .7, 1.8, '#17152a'], [.8, .2, 0, .5, .7, 1.8, '#17152a'], [0, 3.4, 0, .14, .8, .14, '#8d86c9'], [-.38, 2.6, .63, .36, .36, .1, '#adfff1', 1], [.38, 2.6, .63, .36, .36, .1, '#adfff1', 1], [0, 3.9, 0, .32, .32, .32, '#ff5a6e', 1]],
    // Stock d'articles
    [[-.8, .7, 0, 1.4, 1.4, 1.4, '#d98a72'], [.8, .7, 0, 1.4, 1.4, 1.4, '#c56f68'], [0, 2.1, 0, 1.4, 1.4, 1.4, '#e8a583'], [-.8, .7, .72, .3, 1.4, .05, '#ffe6cf', 1], [.8, .7, .72, .3, 1.4, .05, '#ffe6cf', 1], [0, 2.1, .72, .3, 1.4, .05, '#ff5a6e', 1]],
    // Tableau de bord
    [[0, 1.8, 0, 3.6, 2.6, .3, '#26233f'], [0, .3, 0, .6, .8, .6, '#3a3658'], [-1.1, 1.3, .2, .5, 1, .12, '#ff5a6e', 1], [-.35, 1.6, .2, .5, 1.6, .12, '#ffc24a', 1], [.4, 1.2, .2, .5, .8, .12, '#adfff1', 1], [1.15, 1.75, .2, .5, 1.9, .12, '#ff9d8a', 1]],
    // Clé (RSA)
    [[0, 3.6, 0, 1.8, .5, .5, '#ffc24a'], [0, 2.2, 0, 1.8, .5, .5, '#ffc24a'], [-.75, 2.9, 0, .5, 1.4, .5, '#ffc24a'], [.75, 2.9, 0, .5, 1.4, .5, '#ffc24a'], [0, 1, 0, .5, 2.2, .5, '#ffc24a'], [.55, .4, 0, .7, .4, .5, '#ffb27a'], [.5, 1.1, 0, .6, .4, .5, '#ffb27a']],
    // Cadenas (AES)
    [[0, 1, 0, 2.4, 2, 1, '#3fb8b0'], [-.75, 2.6, 0, .42, 1.4, .42, '#c9c2f0'], [.75, 2.6, 0, .42, 1.4, .42, '#c9c2f0'], [0, 3.4, 0, 1.9, .42, .42, '#c9c2f0'], [0, 1.15, .52, .5, .5, .08, '#0d0c1a'], [0, .75, .52, .24, .6, .08, '#0d0c1a']]];
  const places = [[0, 4.8, 2], [-10.2, 2.8, -1], [10, 3.2, -1], [-6.6, -6.7, 1], [6.9, -6.4, 1]];
  const morceaux = objets.map((o, i) => {
    const n = new T.Group(), roche = [];
    for (let j = 0; j < 9; j++) roche.push(k((r() - .5) * 3.4, -1 - r() * 1.8, (r() - .5) * 3, 1.6 + r() * 2, 1 + r() * 1.3, 1.6 + r() * 1.8, ['#6b3350', '#80405a', '#4a2f55'][j % 3]));
    roche.push(k(0, -.55, 0, 4.4, 1.1, 3.6, '#8f4a66'));
    n.add(cubes([...roche, ...o.filter(x => !x[7]).map(x => k(...x))])); const lum = o.filter(x => x[7]); if (lum.length) n.add(cubes(lum.map(x => k(...x)), true));
    n.position.set(...places[i]); Object.assign(n.userData, { pied: 0, milieu: 1.2 }); g.add(n); return n;
  });
  g.userData.objets = Object.fromEntries(['robot', 'stock', 'dreamcode', 'rsa', 'aes'].map((nom, i) => [nom, morceaux[i]]));
  g.userData.animer = (t, dt, { face }) => {
    if (face !== null) tourner(g, face, dt);
    morceaux.forEach((n, i) => { n.position.y = places[i][1] + Math.sin(t * .7 + i * 1.7) * .5; n.rotation.set(Math.sin(t * .4 + i) * .08, Math.sin(t * .35 + i * 2) * .4, 0); });
  };
  return g;
}

/** Compétences : une constellation de six objets, un par domaine. */
export function constellation() {
  const g = new T.Group(), P = { diplome: [-1.2, 8.8, -1], web: [-11.5, 6, 0], mobile: [10, 7.6, 1], donnees: [-9.5, -3.2, 1], serveurs: [1.4, -1.2, -1], ia: [11.5, -2.4, 0] };
  const liens = [['web', 'diplome'], ['diplome', 'mobile'], ['mobile', 'ia'], ['ia', 'serveurs'], ['serveurs', 'donnees'], ['donnees', 'web'], ['serveurs', 'diplome']], traits = [];
  const formes = {
    diplome: [[0, 0, 0, 4, 3, .3, '#a8623c'], [0, 0, .18, 3.4, 2.4, .1, '#fff6ee', 1], [-.2, .65, .26, 2.4, .24, .06, '#b9926b', 1], [-.5, .1, .26, 1.8, .2, .06, '#d9bd96', 1], [-.5, -.35, .26, 1.8, .2, .06, '#d9bd96', 1], [1, -.5, .3, .8, .8, .16, '#ff5a6e', 1], [.78, -1.2, .28, .24, .8, .1, '#d5293e', 1], [1.22, -1.2, .28, .24, .8, .1, '#d5293e', 1]],
    web: [[0, 0, 0, 4.2, 3.2, .3, '#26233f'], [0, 1.3, .2, 4.2, .6, .12, '#8fb8ff', 1], ...[-1.7, -1.3, -.9].map(x => [x, 1.3, .3, .24, .24, .06, '#16142a', 1]), [-1.05, -.05, .2, 1.5, 1.4, .1, '#adfff1', 1], [.95, .45, .2, 1.6, .32, .1, '#fff6ee', 1], [.95, -.1, .2, 1.6, .24, .1, '#8d86c9', 1], [.7, -.55, .2, 1.1, .24, .1, '#8d86c9', 1], [0, -1.15, .2, 3.5, .36, .1, '#ff9d8a', 1]],
    mobile: [[0, 0, 0, 2.2, 4, .4, '#4a4570'], [0, .1, .22, 1.8, 3.2, .1, '#1b1830', 1], ...[[-.42, 1.1, '#ff5a6e'], [.42, 1.1, '#ffc24a'], [-.42, .25, '#adfff1'], [.42, .25, '#8fb8ff']].map(([x, y, c]) => [x, y, .3, .6, .6, .08, c, 1]), [0, -.9, .3, 1.44, .44, .08, '#ff9d8a', 1], [0, -1.76, .24, .5, .12, .06, '#c9c2f0', 1]],
    donnees: [-1.25, 0, 1.25].flatMap(y => [[0, y, 0, 3.2, .9, 2, '#3fb8b0'], [0, y, 0, 2.2, .9, 3, '#3fb8b0'], [0, y + .48, 0, 2.9, .08, 1.8, '#adfff1', 1], [0, y + .48, 0, 2, .08, 2.7, '#adfff1', 1], [.55, y, 1.52, .3, .3, .06, '#fff6ee', 1]]),
    serveurs: [[0, 0, 0, 3, 4.2, 2, '#5b5584'], ...[-1.3, 0, 1.3].flatMap(y => [[0, y, 1.02, 2.6, 1, .08, '#1b1830', 1], [-.9, y, 1.1, .28, .28, .06, '#adfff1', 1], [-.4, y, 1.1, .28, .28, .06, y ? '#adfff1' : '#ffc24a', 1], [.65, y, 1.1, .9, .16, .05, '#8d86c9', 1]])],
    ia: [[0, 0, 0, 3.6, 2.6, 1.4, '#c79bff'], [-.9, 1.55, 0, 1, .5, .8, '#8d6bd0'], [0, 0, .78, 2, 2, .3, '#2a2048'], [0, 0, .98, 1.3, 1.3, .2, '#adfff1', 1], [0, 0, 1.1, .6, .6, .1, '#16142a', 1], [.2, .2, 1.18, .2, .2, .06, '#ffffff', 1], [1.35, .9, .74, .32, .32, .1, '#ff5a6e', 1]],
  };
  for (const [a, b] of liens) for (let i = 1; i < 14; i++) { const u = i / 14; if (u > .2 && u < .8) traits.push(k(...P[a].map((v, n) => v + (P[b][n] - v) * u), .2, .2, .2, '#a99be0')); }
  g.add(cubes(traits, true));
  const noms = Object.keys(P), objets = g.userData.objets = Object.fromEntries(noms.map(nom => {
    const n = new T.Group(); n.add(cubes(formes[nom].filter(x => !x[7]).map(x => k(...x))), cubes(formes[nom].filter(x => x[7]).map(x => k(...x)), true)); n.position.set(...P[nom]); Object.assign(n.userData, { pied: nom === 'web' || nom === 'diplome' || nom === 'ia' ? 1.6 : 2, milieu: 0 }); g.add(n); return [nom, n];
  }));
  const signal = new T.Mesh(CUBE, new T.MeshBasicMaterial({ color: '#ffffff' })); signal.scale.setScalar(.5); g.add(signal);
  g.userData.animer = (t, dt, { face }) => {
    if (face !== null) tourner(g, face, dt);
    noms.forEach((nom, i) => { objets[nom].position.y = P[nom][1] + Math.sin(t * .8 + i * 1.7) * .3; objets[nom].rotation.set(Math.sin(t * .5 + i) * .07, Math.sin(t * .4 + i * 2) * .35, 0); });
    const u = t * .5 % 6, i = Math.floor(u), [a, b] = liens[i]; signal.position.lerpVectors(objets[a].position, objets[b].position, u - i);
  };
  return g;
}

/** Contact : une station radio qui émet. */
export function station() {
  const g = new T.Group(), corps = [k(0, 0, 0, 4, 4, 5, '#c9c2f0'), k(0, 0, 2.7, 3, 3, .5, '#8d86c9'), k(0, 0, -2.8, 2.6, 2.6, .8, '#8d86c9'), k(0, 2.6, 0, .5, 1.6, .5, '#8d86c9')], lum = [k(-1, .7, 2.98, .7, .7, .1, '#ffc58a'), k(1, .7, 2.98, .7, .7, .1, '#ffc58a'), k(0, -.8, 2.98, 2, .3, .1, '#ff5a6e')];
  for (const s of [-1, 1]) { corps.push(k(s * 3, 0, 0, 2.4, .4, .4, '#8d86c9')); for (let i = 0; i < 3; i++) corps.push(k(s * (5.2 + i * 2.5), 0, 0, 2.2, 3.8, .2, i & 1 ? '#31508c' : '#3b62a8'), k(s * (5.2 + i * 2.5), 0, .12, 2.2, .14, .06, '#9fc0ff'), k(s * (5.2 + i * 2.5), 0, .12, .14, 3.8, .06, '#9fc0ff')); }
  g.add(cubes(corps), cubes(lum, true));
  const parabole = new T.Group(), d = [];
  for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) { const q = Math.hypot(x, y); if (q <= 4.3) d.push(k(x * .8, y * .8, q * q * .1, .8, .8, .3, (x + y) & 1 ? '#fff4ea' : '#f0d6dc')); }
  d.push(k(0, 0, 1.6, .2, .2, 3, '#8d86c9')); parabole.add(cubes(d), cubes([k(0, 0, 3.2, .6, .6, .6, '#ff5a6e')], true)); parabole.position.set(0, 6.2, .5); parabole.rotation.x = -.18; g.add(parabole);
  const ondes = [0, 1, 2].map(() => { const m = new T.Mesh(new T.RingGeometry(.9, 1, 24), new T.MeshBasicMaterial({ color: '#adfff1', transparent: true, side: T.DoubleSide, depthWrite: false })); parabole.add(m); return m; });
  g.userData.animer = (t, dt, { face }) => {
    if (face !== null) tourner(g, face, dt); else g.rotation.y += dt * .1;
    g.rotation.z = Math.sin(t * .4) * .06; parabole.rotation.y = Math.sin(t * .5) * .25;
    ondes.forEach((o, i) => { const u = (t * .45 + i / 3) % 1; o.position.z = 3.4 + u * 9; o.scale.setScalar(.8 + u * 5); o.material.opacity = 1 - u; });
  };
  return g;
}
