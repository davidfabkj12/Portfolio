import { hasard } from './cubes.js';
export function nebula(T) {
  return new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vDir;
      // Fast 3D Value Noise (Integer Hash, no sin)
      float hash(vec3 p){ p=fract(p*.1031); p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z); }
      float valueAt(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y), mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
      // 4 Octaves FBM
      float fbm(vec3 p){ float v=0.0,a=0.5; for(int i=0;i<4;i++){ v+=a*valueAt(p); p*=2.02; a*=0.5; } return v; }
      // Domain Warp
      float warp(vec3 p){ vec3 q=vec3(fbm(p+vec3(17.0)),fbm(p+vec3(43.0)),fbm(p+vec3(71.0))); return fbm(p+q*0.3); }
      void main(){
        vec3 d=normalize(vDir);
        // Base Deep Sky
        vec3 col=vec3(0.031,0.035,0.106); // #08091b
        // Nebula Clouds (Filamentary)
        float n=warp(d*3.0);
        float filaments=pow(smoothstep(0.45,0.65,n),2.5);
        // Color Palette: Raspberry, Indigo, Turquoise
        vec3 raspberry=vec3(0.38,0.24,0.56);
        vec3 indigo=vec3(0.1,0.18,0.38);
        vec3 turquoise=vec3(0.05,0.6,0.7);
        vec3 nebCol=mix(indigo,raspberry,smoothstep(0.0,1.0,n));
        nebCol=mix(nebCol,turquoise,smoothstep(0.5,1.0,n)*0.6);
        col+=nebCol*filaments*.67;
        // Milky Way Band (Diagonal: y + .34*x -.12)
        float mw=abs(d.y + 0.34*d.x - 0.12);
        float band=(1.-smoothstep(.02,.18,mw))*pow((1.-smoothstep(.0,.18,mw)),3.0);
        vec3 mwCol=mix(vec3(0.6,0.4,0.8),vec3(1.0,0.9,0.7),fbm(d*5.0+vec3(100.0)));
        col+=mwCol*band*(.09+.32*filaments);
        // Absorption Lanes (Dark Dust)
        float dust=fbm(d*8.0+vec3(13.0));
        float lanes=smoothstep(.35,.67,dust);
        col*=mix(1.0,0.15,lanes*0.9);
        // Fine Stars (High Freq, Rare)
        float starNoise=valueAt(d*150.0);
        float stars=pow(smoothstep(0.995,1.0,starNoise),10.0);
        col+=vec3(1.0,0.95,0.85)*stars*2.0;
        // Output sRGB
        gl_FragColor=vec4(col,1.0);
      }`
  });
}
export function portal(T) {
  const g = new T.Group();
  const rand=hasard(712);
  const W = 4.4, H = 2.8;

  // Fond violet nuit opaque
  const bgMat = new T.MeshBasicMaterial({ color: 0x0d061a, depthWrite: true });
  g.add(new T.Mesh(new T.PlaneGeometry(W, H), bgMat));

  // 90 étoiles ponctuelles (Points)
  const starsGeo = new T.BufferGeometry();
  const starPos = [], starCol = [], starSize = [];
  for (let i = 0; i < 90; i++) {
    starPos.push((rand() - .5) * W * .98, (rand() - .5) * H * .98, rand() * 1.19 + .01);
    starCol.push(1, 1, rand() < .5 ? 1 : .85);
    starSize.push(rand() * 1.8 + .6);
  }
  starsGeo.setAttribute('position', new T.Float32BufferAttribute(starPos, 3));
  starsGeo.setAttribute('color', new T.Float32BufferAttribute(starCol, 3));
  starsGeo.setAttribute('size', new T.Float32BufferAttribute(starSize, 1));
  const starsMat = new T.PointsMaterial({ size: 1, vertexColors: true, transparent: true, opacity: .85, depthWrite: false, sizeAttenuation: false });
  g.add(new T.Points(starsGeo, starsMat));

  // Système solaire centré (0, .16, z)
  const sys = new T.Group();
  sys.position.set(0, .16, .6);
  g.add(sys);

  // Soleil corail + halo additif
  const sunGeo = new T.SphereGeometry(.36, 16, 12);
  const sunMat = new T.MeshBasicMaterial({ color: 0xff6b4a, transparent: true, opacity: 1, depthWrite: false });
  const sun = new T.Mesh(sunGeo, sunMat);
  sys.add(sun);

  // Halo radial shader (plane face caméra)
  const haloGeo = new T.PlaneGeometry(1.6, 1.6);
  const haloMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new T.Color(0xff6b4a) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uColor; varying vec2 vUv; void main(){ float d = length(vUv - .5); float a = (1.-smoothstep(.0,.5,d)) * (.6 + .2*sin(uTime*2.)); gl_FragColor = vec4(uColor, a); }`
  });
  const halo = new T.Mesh(haloGeo, haloMat);
  halo.renderOrder = -1;
  sys.add(halo);

  // 3 orbites elliptiques inclinées + planètes
  const orbits = [];
  const planetData = [
    { a: .75, b: .55, tilt: .35, speed: .42, color: 0x00ffaa, size: .11, ring: false }, // menthe
    { a: 1.15, b: .85, tilt: -.5, speed: .28, color: 0xffd700, size: .14, ring: true },  // or + anneau
    { a: 1.55, b: 1.1, tilt: .7, speed: .18, color: 0xb388ff, size: .12, ring: false }  // lilas
  ];

  planetData.forEach((p, i) => {
    const orbitG = new T.Group();
    orbitG.rotation.x = p.tilt;
    sys.add(orbitG);
    orbits.push({ group: orbitG, angle: rand() * Math.PI * 2, speed: p.speed, a: p.a, b: p.b });

    // Trajectoire fine (Line)
    const pts = [];
    for (let k = 0; k <= 64; k++) {
      const t = k / 64 * Math.PI * 2;
      pts.push(new T.Vector3(p.a * Math.cos(t), 0, p.b * Math.sin(t)));
    }
    const lineGeo = new T.BufferGeometry().setFromPoints(pts);
    const lineMat = new T.LineBasicMaterial({ color: p.color, transparent: true, opacity: .45, depthWrite: false });
    orbitG.add(new T.Line(lineGeo, lineMat));

    // Planète
    const plGeo = new T.SphereGeometry(p.size, 10, 8);
    const plMat = new T.MeshBasicMaterial({ color: p.color, transparent: true, opacity: .95, depthWrite: false });
    const planet = new T.Mesh(plGeo, plMat);
    orbitG.add(planet);
    orbits[i].planet = planet;

    // Anneau pour la 2ème
    if (p.ring) {
      const ringGeo = new T.RingGeometry(p.size * 1.6, p.size * 2.3, 24);
      const ringMat = new T.MeshBasicMaterial({ color: 0xffd700, side: T.DoubleSide, transparent: true, opacity: .35, depthWrite: false });
      const ring = new T.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      planet.add(ring);
    }
  });

  // Animation
  g.userData.update = (seconds) => {
    haloMat.uniforms.uTime.value = seconds;
    sun.rotation.y = seconds * .08;
    sun.rotation.x = seconds * .03;
    orbits.forEach(o => {
      const a = o.angle + seconds*o.speed;
      o.planet.position.set(o.a*Math.cos(a),0,o.b*Math.sin(a));
    });
    // Légère rotation globale du système
    sys.rotation.z = .18;
  };

  return g;
}
export function warp(T) {
  const rand=hasard(947);
  const lines = new T.LineSegments(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false })
  );
  lines.frustumCulled = false;
  const geo = lines.geometry;
  const pos = new Float32Array(72 * 6);
  const col = new Float32Array(72 * 6);
  const params = new Array(72);
  const mint = new T.Color(0x00ffaa), coral = new T.Color(0xff6b6b), black = new T.Color(0x000000);
  for (let i = 0; i < 72; i++) {
    const a = rand() * Math.PI * 2, r = 1 + rand() * 4, ph = rand();
    params[i] = { a, r, ph };
    const c = (i < 36 ? mint : coral).clone().lerp(black, rand() * .5);
    col.set([c.r, c.g, c.b, 0, 0, 0], i * 6);
  }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  lines.userData.update = (s, st) => {
    if (st <= .02) return lines.visible = false;
    lines.visible = true; lines.material.opacity = .6 * st;
    for (let i = 0; i < 72; i++) {
      const { a, r, ph } = params[i];
      const z = -14 + 13 * ((s * .85 + ph) % 1);
      const x = r * Math.cos(a), y = r * Math.sin(a);
      const o = i * 6;
      pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
      pos[o + 3] = x; pos[o + 4] = y; pos[o + 5] = z - 2 * st;
    }
    geo.attributes.position.needsUpdate = true;
  };
  lines.position.z = -5;
  return lines;
}

export function bake(T, renderer, material) {
    const rt = new T.WebGLCubeRenderTarget(192, { generateMipmaps: false, minFilter: T.LinearFilter });

    const scene = new T.Scene();
    const geo = new T.SphereGeometry(10, 32, 16);
    const mesh = new T.Mesh(geo, material);

    scene.add(mesh);
    const cam = new T.CubeCamera(0.1, 30, rt);
    cam.update(renderer, scene);
    geo.dispose();material.dispose();
    const bakedMat = new T.ShaderMaterial({
        uniforms: { envMap: { value: rt.texture } },
        vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform samplerCube envMap; varying vec3 vDir; void main(){ gl_FragColor = textureCube(envMap, vDir); }`,
        side: T.BackSide, depthWrite: false, depthTest: false, toneMapped: false
    });
    bakedMat.addEventListener('dispose',()=>rt.dispose());
    return bakedMat;
}
