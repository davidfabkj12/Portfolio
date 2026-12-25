// Outils communs à tous les objets en cubes.
import * as T from 'three';

export const CUBE = new T.BoxGeometry(1, 1, 1);
export const HAUT = new T.Vector3(0, 1, 0);

/** Regroupe des cubes en un seul appel de dessin. Cube : {p, t, c, q?} (position, taille, couleur, rotation). */
export function cubes(liste, lumineux = false) {
  const matiere = lumineux ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial();
  const m = new T.InstancedMesh(CUBE, matiere, liste.length);
  const M = new T.Matrix4(), Q = new T.Quaternion(), p = new T.Vector3(), t = new T.Vector3(), c = new T.Color();
  liste.forEach((k, i) => {
    m.setMatrixAt(i, M.compose(p.fromArray(k.p), k.q || Q, t.fromArray(k.t)));
    m.setColorAt(i, c.set(k.c));
  });
  m.computeBoundingSphere();
  return m;
}

/** Tirage reproductible : la planète est la même à chaque visite. */
export function hasard(graine) {
  return () => {
    graine = (graine + 0x6d2b79f5) | 0;
    let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Raccourci : cube au centre (x, y, z), de taille (l, h, e), de couleur c. */
export const k = (x, y, z, l, h, e, c) => ({ p: [x, y, z], t: [l, h, e], c });

/** Direction sur une sphère, en radians. */
export const versDir = (lat, lon) => new T.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));

/** Points répartis régulièrement sur une sphère. */
export function* fibonacci(n) {
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, s = Math.sqrt(1 - y * y); yield [new T.Vector3(s * Math.cos(a), y, s * Math.sin(a)), i]; }
}

/** Tourne vers l'angle voulu par le chemin le plus court. */
export function tourner(objet, face, dt, rapidite = 1.6) {
  const e = face - objet.rotation.y; objet.rotation.y += Math.atan2(Math.sin(e), Math.cos(e)) * (1 - Math.exp(-rapidite * dt));
}
