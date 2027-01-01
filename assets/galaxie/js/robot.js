// Le robot piloté par un smartphone recyclé : il roule dans la chambre et suit le visiteur.
import * as T from 'three';
import { cubes, k } from './cubes.js';

export function robot(depart) {
  const g = new T.Group(), corps = new T.Group(), SOL = -1.83;
  corps.add(cubes([
    k(0, .32, 0, 1.15, .3, .85, '#3b6f86'), k(0, .5, -.05, .8, .12, .6, '#2b4d66'), k(0, .34, .44, .7, .12, .05, '#ffc24a'),
    ...[-.55, .55].flatMap(x => [-.3, .3].map(z => k(x, .2, z, .2, .4, .4, '#17152a'))),
    k(0, .7, -.05, .16, .35, .16, '#8f98b8'), k(0, 1.3, 0, .72, 1.15, .14, '#e9e4f5'), k(.42, .62, -.2, .05, .7, .05, '#8f98b8')]),
  cubes([k(0, 1.32, .08, .6, .92, .03, '#123346'), k(.42, 1, -.2, .12, .12, .12, '#ff5a6e')], true));
  const yeux = cubes([k(-.14, 0, .11, .13, .2, .03, '#adfff1'), k(.14, 0, .11, .13, .2, .03, '#adfff1')], true); yeux.position.y = 1.38; corps.add(yeux);
  corps.add(cubes([k(0, 1.1, .11, .2, .05, .03, '#adfff1')], true));
  g.add(corps); g.position.set(depart, SOL, 1.7); g.scale.setScalar(.92);

  let v = 0, joie = 0;
  g.userData.feter = () => { joie = 1.1; };
  /** Roule vers but (abscisse), ou attend. */
  g.userData.rouler = (dt, t, but, calme) => {
    const reste = but === null ? 0 : but - g.position.x, voulue = Math.abs(reste) < .5 ? 0 : Math.sign(reste) * Math.min(4.2, Math.abs(reste) * 1.8);
    if (calme) { if (voulue) g.position.x = but; return; }
    v += (voulue - v) * (1 - Math.exp(-5 * dt)); g.position.x += v * dt; joie = Math.max(0, joie - dt);
    const cap = Math.max(-1.25, Math.min(1.25, v * .42)) + (joie ? (1.1 - joie) / 1.1 * Math.PI * 2 : 0);
    g.rotation.y += Math.atan2(Math.sin(cap - g.rotation.y), Math.cos(cap - g.rotation.y)) * (1 - Math.exp(-(joie ? 18 : 7) * dt));
    corps.position.y = Math.abs(Math.sin(t * 13)) * Math.min(.05, Math.abs(v) * .02) + (joie ? Math.abs(Math.sin(joie * 8.5)) * .35 : 0);
    yeux.scale.y = t % 2.9 > 2.78 ? .15 : 1; yeux.position.x = Math.max(-.06, Math.min(.06, v * .03));
  };
  return g;
}
