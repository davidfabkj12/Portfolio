// Le personnage de l'avatar.
import * as T from 'three';
import { CUBE, cubes, hasard, k } from './cubes.js';

/** Articulation : le groupe tourne autour de p, son contenu garde les coordonnées du personnage. */
const pivot = (p, ...contenu) => {
  const g = new T.Group(); g.position.set(...p);
  for (const c of contenu) { c.position.set(-p[0], -p[1], -p[2]); g.add(c); }
  return g;
};

/** David sur sa chaise de bureau. Regarde et avance vers -Z. */
export function personnage() {
  const g = new T.Group(), r = hasard(7), PEAU = '#7d4334', POIL = '#2f1518';
  g.add(cubes([
    // Sweat rouge, capuche
    k(0, .1, 0, 1.3, 1.35, .75, '#c2243f'), k(0, .72, .12, 1.05, .34, .8, '#e0354f'), k(0, .5, .42, .7, .42, .16, '#9c1b35'),
    k(0, .12, -.39, .7, .3, .05, '#9c1b35'), k(-.13, .5, -.42, .05, .34, .04, '#ffd9cf'), k(.13, .5, -.42, .05, .28, .04, '#ffd9cf'),
    // Jambes
    k(-.34, -.72, -.55, .42, .4, 1.25, '#2b2547'), k(.34, -.72, -.55, .42, .4, 1.25, '#2b2547'),
    k(-.34, -1.2, -1.1, .36, .75, .36, '#2b2547'), k(.34, -1.2, -1.1, .36, .75, .36, '#2b2547'),
    // Chaise
    k(0, -.32, .58, 1.1, .85, .16, '#262343'), k(0, -.32, .68, .8, .55, .06, '#383460'), k(0, -1.0, .0, 1.3, .18, 1.2, '#1b1930'),
    k(0, -1.4, .05, .18, .65, .18, '#3a3658'), k(0, -1.72, .05, 1.5, .12, .18, '#3a3658'), k(0, -1.72, .05, .18, .12, 1.5, '#3a3658')]));

  // Bras, articulés à l'épaule
  const bras = [-1, 1].map(c => pivot([c * .8, .5, -.1], cubes([
    k(c * .8, .2, -.2, .36, .85, .5, '#b01f3a'), k(c * .72, -.15, -.75, .32, .32, .9, '#c2243f'), k(c * .66, -.15, -1.28, .24, .22, .22, '#8a4b3a')])));

  // Tête : casque, visage et cheveux en bataille
  const tete = [
    k(0, 1.22, -.02, .82, .78, .8, PEAU),
    k(-.5, 1.2, -.02, .18, .46, .46, '#17152a'), k(.5, 1.2, -.02, .18, .46, .46, '#17152a'), k(0, 1.86, -.02, 1.0, .1, .2, '#17152a'),
    k(0, 1.13, -.46, .12, .15, .1, '#6b382b'), k(0, 1.045, -.43, .24, .03, .04, '#4d2420'),
    k(0, .955, -.435, .26, .075, .04, '#fff3e6'), k(-.155, .985, -.435, .05, .07, .04, '#a34b46'), k(.155, .985, -.435, .05, .07, .04, '#a34b46'), k(0, .9, -.435, .24, .035, .045, '#a34b46'), k(0, .835, -.43, .18, .05, .06, POIL)];
  for (const c of [-1, 1]) tete.push(k(c * .19, 1.25, -.43, .18, .14, .04, '#fff3e6'), k(c * .17, 1.245, -.455, .09, .12, .04, '#1a1016'), k(c * .2, 1.4, -.44, .2, .045, .05, POIL));
  for (let i = 0; i < 46; i++) {
    const a = r() * 6.28, h = r(), d = .46 * Math.sqrt(1 - h * h * .6), z = .06 + Math.sin(a) * d * .9 + .04, y = 1.3 + h * .52;
    tete.push(k(Math.cos(a) * d, z < -.1 ? Math.max(y, 1.6) : y, z, .2 + r() * .16, .2 + r() * .18, .2 + r() * .16, ['#5a1f26', '#74262c', '#8f3034', '#431820'][i & 3])); // le front reste dégagé
  }
  const paupieres = cubes([k(-.19, 1.25, -.465, .2, .15, .04, PEAU), k(.19, 1.25, -.465, .2, .15, .04, PEAU)]); paupieres.visible = false;
  const cou = pivot([0, .85, 0], cubes(tete), paupieres, cubes([k(-.6, 1.2, -.02, .05, .2, .2, '#ff5a6e'), k(.6, 1.2, -.02, .05, .2, .2, '#ff5a6e')], true));

  const clavier = new T.Group();
  clavier.add(cubes([k(0, -.36, -1.45, 1.5, .1, .5, '#2a2745')]), cubes([-.5, -.25, 0, .25, .5].map((x, i) => k(x, -.3, -1.45, .16, .04, .3, i & 1 ? '#ff9d8a' : '#adfff1')), true));
  g.add(...bras, cou, clavier);

  // Flammes sous la chaise
  const flammes = [-.62, .62].map(x => {
    const f = new T.Mesh(CUBE, new T.MeshBasicMaterial({ color: '#ffb27a' }));
    f.position.set(x, -1.72, .85); g.add(f); return f;
  });
  Object.assign(g.userData, { flammes, clavier });
  g.userData.animer = (t, poussee) => flammes.forEach((f, i) => {
    const l = .15 + poussee * (1.3 + .5 * Math.sin(t * 41 + i * 2));
    f.scale.set(.26, .26, l); f.position.z = .85 + l / 2; f.material.color.set(Math.sin(t * 29 + i) > 0 ? '#ffb27a' : '#ff5a6e');
  });
  /** Gestes dans la chambre. tape et salue vont de 0 à 1 ; x et y orientent la tête. */
  g.userData.vivre = (t, { tape, salue, x, y }) => {
    bras[0].rotation.x = tape * (.05 + .07 * Math.sin(t * 17)) - (1 - tape) * .28;
    bras[1].rotation.x = (1 - salue) * (tape * (.05 + .07 * Math.sin(t * 17 + 2.4)) - (1 - tape) * .28) + salue * 2.05;
    bras[1].rotation.z = salue * (.28 * Math.sin(t * 11) - .12);
    cou.rotation.set(y + tape * .05 * Math.sin(t * 5.2), x, 0);
    paupieres.visible = t % 3.7 > 3.58;
  };
  return g;
}
