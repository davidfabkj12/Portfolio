// Le personnage de l'avatar.
import * as T from 'three';
import { CUBE, cubes, hasard, k } from './cubes.js';

/** David vu de dos, sur sa chaise de bureau. Avance vers -Z. */
export function personnage() {
  const g = new T.Group(), r = hasard(7);
  const corps = [
    // Sweat rouge, capuche, bras posés vers l'avant
    k(0, .1, 0, 1.3, 1.35, .75, '#c2243f'), k(0, .72, .12, 1.05, .34, .8, '#e0354f'), k(0, .5, .42, .7, .42, .16, '#9c1b35'),
    k(-.8, .2, -.2, .36, .85, .5, '#b01f3a'), k(.8, .2, -.2, .36, .85, .5, '#b01f3a'),
    k(-.72, -.15, -.75, .32, .32, .9, '#c2243f'), k(.72, -.15, -.75, .32, .32, .9, '#c2243f'),
    k(-.66, -.15, -1.28, .24, .22, .22, '#8a4b3a'), k(.66, -.15, -1.28, .24, .22, .22, '#8a4b3a'),
    // Jambes
    k(-.34, -.72, -.55, .42, .4, 1.25, '#2b2547'), k(.34, -.72, -.55, .42, .4, 1.25, '#2b2547'),
    k(-.34, -1.2, -1.1, .36, .75, .36, '#2b2547'), k(.34, -1.2, -1.1, .36, .75, .36, '#2b2547'),
    // Tête et casque audio
    k(0, 1.22, -.02, .82, .78, .8, '#7d4334'),
    k(-.5, 1.2, -.02, .18, .46, .46, '#17152a'), k(.5, 1.2, -.02, .18, .46, .46, '#17152a'), k(0, 1.86, -.02, 1.0, .1, .2, '#17152a'),
    // Chaise
    k(0, -.32, .58, 1.1, .85, .16, '#262343'), k(0, -.32, .68, .8, .55, .06, '#383460'), k(0, -1.0, .0, 1.3, .18, 1.2, '#1b1930'),
    k(0, -1.4, .05, .18, .65, .18, '#3a3658'), k(0, -1.72, .05, 1.5, .12, .18, '#3a3658'), k(0, -1.72, .05, .18, .12, 1.5, '#3a3658'),
    // Clavier
    k(0, -.36, -1.45, 1.5, .1, .5, '#2a2745')];
  // Cheveux en bataille
  for (let i = 0; i < 46; i++) {
    const a = r() * 6.28, h = r(), d = .46 * Math.sqrt(1 - h * h * .6);
    corps.push(k(Math.cos(a) * d, 1.3 + h * .52, .06 + Math.sin(a) * d * .9 + .04, .2 + r() * .16, .2 + r() * .18, .2 + r() * .16, ['#5a1f26', '#74262c', '#8f3034', '#431820'][i & 3]));
  }
  g.add(cubes(corps));
  g.add(cubes([k(-.6, 1.2, -.02, .05, .2, .2, '#ff5a6e'), k(.6, 1.2, -.02, .05, .2, .2, '#ff5a6e'),
    ...[-.5, -.25, 0, .25, .5].map((x, i) => k(x, -.3, -1.45, .16, .04, .3, i & 1 ? '#ff9d8a' : '#adfff1'))], true));
  // Flammes sous la chaise
  const flammes = [-.62, .62].map(x => {
    const f = new T.Mesh(CUBE, new T.MeshBasicMaterial({ color: '#ffb27a' }));
    f.position.set(x, -1.72, .85); g.add(f); return f;
  });
  g.userData.flammes = flammes;
  g.userData.animer = (t, poussee) => flammes.forEach((f, i) => {
    const l = .15 + poussee * (1.3 + .5 * Math.sin(t * 41 + i * 2));
    f.scale.set(.26, .26, l); f.position.z = .85 + l / 2; f.material.color.set(Math.sin(t * 29 + i) > 0 ? '#ffb27a' : '#ff5a6e');
  });
  return g;
}
