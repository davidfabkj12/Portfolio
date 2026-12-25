// Planète Lushisûre.
import * as T from 'three';
import { CUBE, HAUT, cubes, hasard, tourner, versDir } from './cubes.js';

/** Une alerte qui part, attend pendant la coupure, puis arrive. */
function alerte(rayon, A, B, decalage) {
  const g = new T.Group(), point = u => {
    const v = A.clone().multiplyScalar(1 - u).addScaledVector(B, u).normalize();
    return v.multiplyScalar(rayon + 1.1 + Math.sin(Math.PI * u) * 4.6);
  };
  g.add(cubes(Array.from({ length: 17 }, (_, i) => ({ p: point((i + .5) / 17).toArray(), t: [.3, .3, .3], c: '#d9c8ff' })), true));
  const bloc = (c, t) => { const m = new T.Mesh(CUBE, new T.MeshBasicMaterial({ color: c })); m.scale.setScalar(t); g.add(m); return m; };
  const depart = bloc('#ff3b55', 1.5), arrivee = bloc('#3d6d75', 1.5), signal = bloc('#ff5a6e', 1.3);
  depart.position.copy(point(0)); arrivee.position.copy(point(1));
  const onde = (d, c) => {
    const m = new T.Mesh(new T.RingGeometry(.82, 1, 20), new T.MeshBasicMaterial({ color: c, transparent: true, side: T.DoubleSide, depthWrite: false }));
    m.position.copy(d).multiplyScalar(rayon + 1.0); m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), d); g.add(m); return m;
  };
  const o1 = onde(A, '#ff5a6e'), o2 = onde(B, '#adfff1');
  const pulser = (o, u) => { o.visible = u > 0 && u < 1; o.scale.setScalar(.5 + u * 4); o.material.opacity = 1 - u; };
  g.userData.animer = t => {
    const s = (t + decalage) % 8;
    pulser(o1, s < 2 ? s % 1 : 0);
    const u = s < 1.2 ? 0 : s < 2.3 ? (s - 1.2) / 1.1 * .48 : s < 4.6 ? .48 : s < 5.7 ? .48 + (s - 4.6) / 1.1 * .52 : 1;
    const attend = s >= 2.3 && s < 4.6;
    signal.position.copy(point(u)); signal.visible = s < 5.8 && (!attend || Math.sin(s * 16) > -.3);
    signal.material.color.set(attend ? '#ffc24a' : s < 4.6 ? '#ff5a6e' : '#adfff1');
    pulser(o2, s > 5.7 ? (s - 5.7) % 1.1 : 0); arrivee.material.color.set(s > 5.7 ? '#adfff1' : '#3d6d75');
  };
  return g;
}

/** Planète Lushisûre : une ville de nuit, sa cheminée et son terril. */
export function planeteLushisure(rayon) {
  const g = new T.Group(), monde = new T.Group(), r = hasard(243), batis = [], lumieres = [];
  g.add(monde);
  monde.add(new T.Mesh(new T.IcosahedronGeometry(rayon, 5), new T.MeshLambertMaterial({ color: '#4a2f6b', flatShading: true })));
  const N = 640, q = new T.Quaternion(), tour = new T.Quaternion();
  const reperes = versDir(.95, 2.6);
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, a = i * 2.39996, d = new T.Vector3(Math.sqrt(1 - y * y) * Math.cos(a), y, Math.sqrt(1 - y * y) * Math.sin(a));
    const quartier = Math.sin(d.x * 4 + 1) * Math.cos(d.z * 3.4) + Math.sin(d.y * 5);
    if (quartier < -.75 || d.distanceTo(reperes) < .3) continue;
    q.setFromUnitVectors(HAUT, d).multiply(tour.setFromAxisAngle(HAUT, Math.floor(r() * 4) * .785));
    const h = .5 + r() * .8 + (quartier > .9 ? r() * 2.3 : 0), l = .62 + r() * .55, e = .62 + r() * .55;
    batis.push({ p: d.clone().multiplyScalar(rayon + h / 2 - .15).toArray(), t: [l, h, e], q: q.clone(), c: ['#7a4a96', '#96509a', '#5f4690', '#b8527f'][i & 3] });
    for (let n = 0; n < 1 + Math.floor(h * 1.4); n++) if (r() < .75) {
      const cote = Math.floor(r() * 4), v = new T.Vector3(cote === 0 ? l / 2 : cote === 1 ? -l / 2 : (r() - .5) * l * .5, .25 + n * .52, cote === 2 ? e / 2 : cote === 3 ? -e / 2 : (r() - .5) * e * .5);
      lumieres.push({ p: v.applyQuaternion(q).addScaledVector(d, rayon - .1).toArray(), t: [.3, .34, .3], q: q.clone(), c: r() < .82 ? '#ffc58a' : '#adfff1' });
    }
  }
  // Cheminée et terril de Lubumbashi
  const base = new T.Quaternion().setFromUnitVectors(HAUT, reperes), pose = (x, y, z, t, c, ou = batis) => ou.push({ p: new T.Vector3(x, y, z).applyQuaternion(base).addScaledVector(reperes, rayon).toArray(), t, q: base, c });
  for (let i = 0; i < 5; i++) pose(1.7, i * .55, 0, [4.6 - i * .95, .7, 4 - i * .8], ['#241a33', '#2b1f3c'][i & 1]);
  for (let i = 0; i < 7; i++) pose(-1.7, .4 + i * .85, 0, [.75 - i * .05, .87, .75 - i * .05], i & 1 ? '#a8415a' : '#7c2f4a');
  pose(-1.7, 6.5, 0, [.36, .36, .36], '#ff3b55', lumieres);
  monde.add(cubes(batis), cubes(lumieres, true));
  const alertes = [[.42, -.62, .5, .62, 0], [-.3, 1.75, .15, 2.55, 2.7], [.1, 3.6, -.25, 4.4, 5.2]].map(([a, b, c, d, t]) => alerte(rayon, versDir(a, b), versDir(c, d), t));
  monde.add(...alertes);
  g.add(new T.Mesh(new T.SphereGeometry(rayon * 1.2, 24, 16), new T.MeshBasicMaterial({ color: '#ff5a8a', transparent: true, opacity: .09, side: T.BackSide, depthWrite: false })));
  // De loin la planète tourne ; de près elle présente l'alerte au visiteur.
  g.userData.animer = (t, dt, { face }) => {
    if (face === null) monde.rotation.y += dt * .05;
    else tourner(monde, face, dt);
    alertes.forEach(a => a.userData.animer(t));
  };
  return g;
}
