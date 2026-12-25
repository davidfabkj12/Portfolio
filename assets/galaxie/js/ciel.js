// Fond : nébuleuse tramée, étoiles, spirale, soleil rayé du portfolio et poussière de vitesse.
import * as T from 'three';
import { cubes, hasard } from './cubes.js';

const TRAME = `float trame(vec2 p){ivec2 i=ivec2(mod(p,4.));int k=i.x+i.y*4;float v[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (v[k]+.5)/16.;}`;

function points(positions, couleurs, taille) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(couleurs, 3));
  const p = new T.Points(g, new T.PointsMaterial({ size: taille, sizeAttenuation: false, vertexColors: true, depthWrite: false }));
  p.frustumCulled = false;
  return p;
}

/** Tout ce qui est trop loin pour bouger : suit la caméra. */
export function lointain() {
  const g = new T.Group(), r = hasard(3), c = new T.Color();
  const nebuleuse = new T.Mesh(new T.SphereGeometry(900, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;${TRAME}
      float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float f(vec3 p){return n(p)*.55+n(p*2.1+4.)*.28+n(p*4.3+9.)*.17;}
      void main(){vec3 p=normalize(d);float a=f(p*2.6+3.),b=f(p*2.2+20.);
        float bande=exp(-pow((p.y*.9+p.x*.28)*2.3,2.));
        float k=clamp((a-.38)*2.1*(.3+bande),0.,.999)*5.;k=floor(k+trame(gl_FragCoord.xy));
        vec3 c=k<1.?vec3(.047,.043,.098):k<2.?vec3(.098,.063,.165):k<3.?vec3(.188,.082,.235):k<4.?vec3(.345,.106,.267):vec3(.545,.161,.290);
        float m=floor(clamp((b-.56)*4.*bande,0.,.999)*2.+trame(gl_FragCoord.xy+2.));if(m>=1.)c=mix(c,vec3(.12,.33,.42),.55);
        gl_FragColor=vec4(c,1.);}` }));
  nebuleuse.renderOrder = -10; g.add(nebuleuse);

  for (const [n, t] of [[1500, 1], [260, 2]]) {
    const p = [], q = [];
    for (let i = 0; i < n; i++) {
      const y = 2 * r() - 1, a = r() * 6.283, s = Math.sqrt(1 - y * y);
      p.push(s * Math.cos(a) * 800, y * 800, s * Math.sin(a) * 800);
      c.set(['#ffffff', '#ffd9c9', '#adfff1', '#ff9db0', '#8d86c9'][Math.floor(r() * 5)]).multiplyScalar(.45 + r() * .55); q.push(c.r, c.g, c.b);
    }
    const e = points(p, q, t); e.renderOrder = -9; g.add(e);
  }

  // Le soleil couchant de l'illustration du portfolio
  const soleil = new T.Mesh(new T.PlaneGeometry(300, 300), new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;${TRAME}void main(){float r=length(u);vec3 c=mix(vec3(1.,.36,.44),vec3(1.,.66,.54),smoothstep(-.4,.45,u.y));
      if(r<.6){float b=fract(u.y*7.);if(u.y<.05&&b<.12+(.05-u.y)*.75)discard;gl_FragColor=vec4(c,1.);}
      else{float a=pow(clamp((1.-r)/.4,0.,1.),2.)*.5;if(a<trame(gl_FragCoord.xy))discard;gl_FragColor=vec4(.6,.17,.32,1.);}}` }));
  soleil.position.set(-70, 120, -770); soleil.lookAt(0, 0, 0); soleil.renderOrder = -8; g.add(soleil);
  return g;
}

/** Bras de la galaxie, traversés par le voyage. */
export function spirale() {
  const r = hasard(99), p = [], q = [], c = new T.Color(), d = new T.Color();
  for (let i = 0; i < 9000; i++) {
    const s = r() ** .7, bras = i % 3, a = bras * 2.094 + s * 5.6 + (r() + r() - 1) * .55, R = 18 + s * 430;
    p.push(Math.cos(a) * R, (r() + r() - 1) * (26 * (1 - s) + 5), Math.sin(a) * R);
    c.set(s < .22 ? '#ffd2b0' : s < .6 ? '#ff6f86' : '#7a5bd0').lerp(d.set('#adfff1'), r() < .1 ? .8 : 0).multiplyScalar(.35 + r() * .6); q.push(c.r, c.g, c.b);
  }
  const s = points(p, q, 1); s.position.set(40, -95, -330); s.rotation.set(.16, 0, -.1);
  return s;
}

/** Poussière qui défile autour du joueur ; les grains sortis d'un côté reviennent de l'autre. */
export function poussiere() {
  const r = hasard(5), L = 70, n = 260, p = [], q = [];
  for (let i = 0; i < n; i++) { p.push((r() - .5) * L, (r() - .5) * L, (r() - .5) * L); q.push(.75, .6, .85); }
  const m = points(p, q, 1), a = m.geometry.attributes.position;
  m.userData.suivre = c => {
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
      const o = c.getComponent(k), v = a.array[i * 3 + k]; a.array[i * 3 + k] = v - Math.round((v - o) / L) * L;
    }
    a.needsUpdate = true;
  };
  return m;
}

/** Quelques rochers, pour sentir le mouvement et la profondeur. */
export function rochers(lieux) {
  const r = hasard(12), l = [];
  for (let i = 0; i < 330; i++) {
    const p = new T.Vector3((r() - .5) * 480, (r() - .5) * 150, 90 - r() * 520);
    if (lieux.some(l => p.distanceTo(l.position) < l.rayon * 2.4) || p.length() < 12) continue;
    const t = .5 + r() ** 3 * 4.5, q = new T.Quaternion().setFromEuler(new T.Euler(r() * 6, r() * 6, r() * 6)), c = ['#4a2f55', '#6b3350', '#352a52', '#80405a'][i & 3];
    for (let n = 0; n < 3; n++) l.push({ p: [p.x + (r() - .5) * t, p.y + (r() - .5) * t, p.z + (r() - .5) * t], t: [t * (.6 + r() * .6), t * (.5 + r() * .5), t * (.6 + r() * .6)], q, c });
  }
  return cubes(l);
}
