export function skyline(T, scene) {
  // --- Deterministic RNG ---
  let seed = 0xC0FFEE;
  const rand = () => (seed = seed * 1664525 + 1013904223 >>> 0) / 0x100000000;
  const randRange = (min, max) => min + rand() * (max - min);
  const randInt = max => Math.floor(rand() * max);
  const pick = arr => arr[randInt(arr.length)];

  // --- Materials (2 Draw Calls) ---
  const matLit = new T.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.1,
    flatShading: true
  });
  const matUnlit = new T.MeshBasicMaterial({});
  const geo = new T.BoxGeometry(1, 1, 1);
  const maxInst = 520;
  const meshLit = new T.InstancedMesh(geo, matLit, maxInst);
  const meshUnlit = new T.InstancedMesh(geo, matUnlit, maxInst);
  meshLit.instanceMatrix.setUsage(T.DynamicDrawUsage);
  meshUnlit.instanceMatrix.setUsage(T.DynamicDrawUsage);
  meshUnlit.instanceColor = new T.InstancedBufferAttribute(new Float32Array(maxInst * 3), 3);
  meshUnlit.instanceColor.setUsage(T.DynamicDrawUsage);
  scene.add(meshLit, meshUnlit);
  let idxLit = 0,
    idxUnlit = 0;
  const m4 = new T.Matrix4();
  const color = new T.Color();
  const pos = new T.Vector3();
  const scl = new T.Vector3();

  // --- Helper ---
  const box = (x, y, z, w, h, d, hex, lit = false) => {
    if ((lit ? idxLit : idxUnlit) >= maxInst) return;
    pos.set(x, y, z);
    scl.set(w, h, d);
    m4.compose(pos, new T.Quaternion(), scl);
    if (lit) {
      meshLit.setColorAt(idxLit, color.setHex(hex));
      meshLit.setMatrixAt(idxLit++, m4);
    } else {
      meshUnlit.setMatrixAt(idxUnlit, m4);
      color.setHex(hex);
      meshUnlit.instanceColor.setXYZ(idxUnlit++, color.r, color.g, color.b);
    }
  };

  // --- Ground ---
  const groundSize = 42;
  box(0, -0.02, 0, groundSize, 0.04, groundSize, 0x061022, true);

  // --- Street Lines (Main Axes) ---
  const lineW = 0.018,
    lineH = 0.015;
  for (let c = -21; c <= 21; c += 3) {
    if (Math.abs(c) % 3 === 0) {
      // Main axes every 3 units (center of 3-block groups)
      box(c, 0.025, 0, lineW, lineH, groundSize, 0x216283); // X lines
      box(0, 0.025, c, groundSize, lineH, lineW, 0x216283); // Z lines
    }
  }

  // --- City Blocks Generation ---
  const blockCount = 14;
  const spacing = 3;
  const blockSize = 2.28;
  const streetWidth = 0.72;
  const halfExtent = blockCount * spacing / 2;
  const hospitalCoord = {
    i: -2,
    j: -1
  }; // Centered at (-4.5, -1.5) -> i=-1, j=-1

  for (let i = -7; i < 7; i++) {
    for (let j = -7; j < 7; j++) {
      const cx = i * spacing + 1.5;
      const cz = j * spacing + 1.5;
      const isHospital = i === hospitalCoord.i && j === hospitalCoord.j;
      const distCenter = Math.sqrt(cx * cx + cz * cz);

      // Sidewalk Base
      box(cx, 0.03, cz, blockSize, 0.06, blockSize, 0x122639, true);
      if (!isHospital) continue;
      box(cx, .61, cz, 1.9, 1.1, 1.55, 0x21547c, true);
      for (const y of [.3, .6, .9]) box(cx, y, cz, 1.92, .08, 1.58, 0x55cddc);
      box(cx, 1.18, cz, .98, .05, .28, 0xffffff);
      box(cx, 1.18, cz, .28, .05, .98, 0xffffff);
    }
  }
  meshLit.count = idxLit;
  meshUnlit.count = idxUnlit;
  meshLit.instanceMatrix.needsUpdate = true;
  meshUnlit.instanceMatrix.needsUpdate = true;
  meshUnlit.instanceColor.needsUpdate = true;
}
export function journey(T, scene) {
  const C = T.Color,
    V = T.Vector3,
    Q = T.Quaternion,
    M = T.Mesh,
    G = T.Group,
    B = T.BoxGeometry,
    S = T.SphereGeometry,
    Cy = T.CylinderGeometry,
    R = T.RingGeometry,
    P = T.PlaneGeometry,
    Cg = T.CircleGeometry,
    Mb = T.MeshBasicMaterial,
    Ms = T.MeshStandardMaterial,
    L = T.DirectionalLight,
    A = T.AmbientLight;
  const red = 0xff342a,
    white = 0xffffff,
    glass = 0x88ccff,
    dark = 0x111111,
    transRed = new Mb({
      color: red,
      transparent: true,
      opacity: .45,
      side: 2,
      depthWrite: false
    }),
    matRed = new Ms({
      emissive: 0xdf1610,
      emissiveIntensity: .7,
      color: red,
      roughness: .6
    }),
    matWhite = new Ms({
      color: white,
      roughness: .4
    }),
    matGlass = new Ms({
      color: glass,
      metalness: .2,
      roughness: .1,
      transparent: true,
      opacity: .5
    }),
    matDark = new Ms({
      color: dark,
      roughness: .9
    }),
    matEmissive = new Mb({
      color: red,
      transparent: true,
      opacity: .9,
      depthWrite: false
    });
  const segs = [[-3, -1.5], [-3, 3], [0, 3], [0, 0], [3, 0]];
  const path = segs.map(([x, z]) => new V(x, .04, z));
  const roadG = new G();
  for (let i = 0; i < segs.length - 1; i++) {
    const a = segs[i],
      b = segs[i + 1];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    const midX = (a[0] + b[0]) / 2,
      midZ = (a[1] + b[1]) / 2;
    const box = new M(new B(len + .18, .04, .18), matRed);
    box.position.set(midX, .065, midZ);
    if (Math.abs(dx) > Math.abs(dz)) box.rotation.y = 0;else box.rotation.y = Math.PI / 2;
    roadG.add(box);
    for (const width of [.32, .56, .88]) {
      const aura = new M(new B(len + .18, .01, width), new Mb({
        color: red,
        transparent: true,
        opacity: .085 / width,
        depthWrite: false,
        blending: T.AdditiveBlending
      }));
      aura.rotation.copy(box.rotation);
      aura.position.set(midX, .055, midZ);
      roadG.add(aura);
    }
  }
  scene.add(roadG);
  let len = 0;
  const lens = path.map((p, i) => {
    if (i) len += p.distanceTo(path[i - 1]);
    return len;
  });
  const total = len;
  const speed = 2;
  const pause = 2;
  const cycle = total / speed + pause;
  const amb = new G();
  const body = new M(new B(.5, .35, 1), matWhite);
  body.position.y = .35;
  amb.add(body);
  const cab = new M(new B(.38, .3, .45), matWhite);
  cab.position.set(0, .55, .1);
  amb.add(cab);
  const winF = new M(new B(.34, .24, .02), matGlass);
  winF.position.set(0, .55, .345);
  amb.add(winF);
  const winB = new M(new B(.34, .24, .02), matGlass);
  winB.position.set(0, .55, -.145);
  amb.add(winB);
  const winL = new M(new B(.02, .24, .4), matGlass);
  winL.position.set(-.19, .55, .1);
  amb.add(winL);
  const winR = new M(new B(.02, .24, .4), matGlass);
  winR.position.set(.19, .55, .1);
  amb.add(winR);
  const wheelGeo = new Cy(.16, .16, .06, 12);
  const wheelMat = new Ms({
    color: dark,
    roughness: .8
  });
  [[-.22, .12, .45], [.22, .12, .45], [-.22, .12, -.45], [.22, .12, -.45]].forEach(p => {
    const w = new M(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(...p);
    amb.add(w);
  });
  const crossV = new M(new B(.1, .04, .35), matRed);
  crossV.position.set(0, .72, 0);
  amb.add(crossV);
  const crossH = new M(new B(.2, .04, .1), matRed);
  crossH.position.set(0, .72, 0);
  amb.add(crossH);
  const lightL = new M(new S(.05, 8, 8), matEmissive);
  lightL.position.set(-.15, .65, .48);
  amb.add(lightL);
  const lightR = new M(new S(.05, 8, 8), matEmissive);
  lightR.position.set(.15, .65, .48);
  amb.add(lightR);
  scene.add(amb);
  const markerG = new G();
  const sphere = new M(new S(1, 24, 24), matRed);
  sphere.position.y = 3;
  markerG.add(sphere);
  const cone = new M(new Cy(0, .9, 2.45, 24), matRed);
  cone.position.y = 1.335;
  cone.rotation.x = Math.PI;
  markerG.add(cone);
  markerG.position.set(3, 0, 0);
  scene.add(markerG);
  const badgeG = new G();
  badgeG.position.set(3, 3, 0);
  const ring = new M(new Cg(.62, 32), new Mb({
    color: white,
    side: 2,
    depthWrite: false
  }));
  ring.position.z = 1.01;
  badgeG.add(ring);
  const cross1 = new M(new B(.18, .82, .03), matRed);
  cross1.position.z = 1.05;
  badgeG.add(cross1);
  const cross2 = new M(new B(.82, .18, .03), matRed);
  cross2.position.z = 1.05;
  badgeG.add(cross2);
  scene.add(badgeG);
  const pulseRings = [new M(new R(.6, 1.1, 32), transRed.clone()), new M(new R(.6, 1.1, 32), transRed.clone())];
  pulseRings.forEach((r, i) => {
    r.rotation.x = -Math.PI / 2;
    r.position.set(3, .06, 0);
    r.scale.setScalar(.5 + i * .5);
    r.userData.phase = i * .5;
    scene.add(r);
  });
  return (seconds, camera) => {
    const frame = scene.userData.frame ?? -1;
    roadG.visible = frame < 0 || frame >= 3;
    amb.visible = frame < 0 || frame >= 2;
    const t = scene.userData.travel !== undefined ? scene.userData.travel * total / speed : frame < 0 ? seconds % cycle : frame < 4 ? 0 : total / speed;
    let d = Math.min(total, t * speed),
      idx = 1;
    while (idx < path.length - 1 && d > lens[idx]) idx++;
    const p0 = path[idx - 1],
      p1 = path[idx];
    const local = (d - lens[idx - 1]) / (lens[idx] - lens[idx - 1]);
    amb.position.lerpVectors(p0, p1, local);
    const dir = new V().subVectors(p1, p0).normalize();
    amb.rotation.y = Math.atan2(dir.x, dir.z);
    pulseRings.forEach(r => {
      const ph = (seconds + r.userData.phase) % 1;
      const s = .5 + ph * 1.5;
      r.scale.setScalar(s);
      r.material.opacity = .45 * (1 - ph);
    });
    badgeG.quaternion.copy(camera.quaternion);
  };
}
export function buildCity(T, scene) {
  scene.fog = new T.FogExp2(0x061020, .019);
  skyline(T, scene);
  architecture(T, scene);
  const glow = atmosphere(T, scene);
  const move = traffic(T, scene),
    respond = journey(T, scene);
  return (seconds, camera) => {
    move(seconds);
    glow(seconds, (scene.userData.frame ?? -1) < 0 || scene.userData.frame === 3);
    respond(seconds, camera);
  };
}
export function traffic(T, scene) {
  const geo = new T.BoxGeometry(.14, .02, .045);
  const matF = new T.MeshBasicMaterial({
    color: 0xfff2d0,
    transparent: true,
    opacity: .95,
    depthWrite: false
  });
  const matR = new T.MeshBasicMaterial({
    color: 0xff4830,
    transparent: true,
    opacity: .95,
    depthWrite: false
  });
  const meshF = new T.InstancedMesh(geo, matF, 60);
  const meshR = new T.InstancedMesh(geo, matR, 60);
  meshF.frustumCulled = false;
  meshR.frustumCulled = false;
  scene.add(meshF);
  scene.add(meshR);
  const m = new T.Matrix4(),
    lanes = [-9, -6, 6, 9],
    cars = [];
  for (let i = 0; i < 30; i++) {
    const s = (i * 7 + 13) % 97 / 97,
      s2 = (i * 11 + 17) % 97 / 97,
      s3 = (i * 13 + 19) % 97 / 97,
      s4 = (i * 17 + 23) % 97 / 97;
    const axis = s < .5 ? 'x' : 'z',
      line = lanes[s2 * 4 | 0],
      dir = s3 < .5 ? 1 : -1;
    const speed = 1.2 + s4 * .6,
      phase = i * 29 % 28,
      off = dir * .16;
    cars.push({
      axis,
      line,
      dir,
      speed,
      phase,
      off,
      y: .09,
      fixed: axis === 'x' ? 'z' : 'x'
    });
  }
  return t => {
    cars.forEach((c, i) => {
      const d = ((c.phase + c.dir * c.speed * t) % 28 + 28) % 28 - 14;
      const x = c.axis === 'x' ? d : c.line + c.off,
        z = c.axis === 'z' ? d : c.line + c.off;
      const rot = c.axis === 'x' ? c.dir > 0 ? 0 : Math.PI : c.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      m.makeRotationY(rot);
      for (const side of [0, 1]) {
        const offset = side ? .08 : -.08;
        for (const [lights, sign] of [[meshF, 1], [meshR, -1]]) {
          const along = sign * c.dir * .175;
          m.setPosition(x + (c.axis === 'x' ? along : offset), c.y, z + (c.axis === 'z' ? along : offset));
          lights.setMatrixAt(i * 2 + side, m);
        }
      }
    });
    meshF.instanceMatrix.needsUpdate = meshR.instanceMatrix.needsUpdate = true;
  };
}
export function architecture(T, scene) {
  const geo = new T.BoxGeometry(1, 1, 1);
  const count = 12 * 12 * 4;
  const mesh = new T.InstancedMesh(geo, new T.ShaderMaterial({
    vertexShader: `precision highp float;


            varying vec3 vWorldPos, vNormal, vLocalPos;
            varying vec3 vDim; varying float vSeed, vHeight;
            float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
            void main(){
                vLocalPos = position;
                vec4 wPos = instanceMatrix * vec4(position,1.0);
                vWorldPos = wPos.xyz;
                vNormal = normal;
                vec3 s = vec3(instanceMatrix[0].x, instanceMatrix[1].y, instanceMatrix[2].z);
                vDim = s; vHeight = s.y;
                vec2 id = vec2(instanceMatrix[3].x, instanceMatrix[3].z);
                vSeed = hash(id);
                gl_Position = projectionMatrix * modelViewMatrix * wPos;
            }`,
    fragmentShader: `varying vec3 vWorldPos, vNormal, vLocalPos, vDim;
varying float vSeed, vHeight;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hash1(float p) { return fract(sin(p * 127.1) * 43758.5453); }

void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vWorldPos);
    float sideU = 0.0;
    if (abs(N.x) > abs(N.z)) sideU = (N.x > 0.0) ? vLocalPos.z + 0.5 : 0.5 - vLocalPos.z;
    else sideU = (N.z > 0.0) ? 0.5 - vLocalPos.x : vLocalPos.x + 0.5;
    float heightNorm = vLocalPos.y + 0.5;

    vec2 grid = vec2(sideU * floor(vDim.x * 6.0 + 1.0), heightNorm * floor(vHeight * 7.0 + 1.0));
    vec2 cell = floor(grid);
    vec2 f = abs(fract(grid) - 0.5);
    vec2 aa = fwidth(grid) * 1.5;
    vec2 winMask = 1.0-smoothstep(vec2(.31,.25)-aa*.35, vec2(.31,.25)+aa*.35, f);
    float isWin = winMask.x * winMask.y;

    vec3 col = vec3(.055,.11,.19)*(.5+heightNorm*.65+abs(N.x)*.22);
    float roof = step(.98,N.y);

    if (roof > 0.5) {
        vec2 uv = vLocalPos.xz * 4.0;
        float h = hash(floor(uv)) * 0.045;
        col = vec3(.07,.13,.22) + h;
        float ridge = 1.0 - smoothstep(0.48, 0.52, abs(vLocalPos.x));
        ridge *= 1.0 - smoothstep(0.48, 0.52, abs(vLocalPos.z));
        col += (1.-ridge) * vec3(.06,.22,.3);
        float vent = step(0.9, hash(floor(uv * 0.5) + vSeed * 100.0));
        col += vent * vec3(0.02);
    } else {
        float winHash = hash(cell + vSeed * 7.0);
        float lit = step(0.75, winHash);
        vec3 winCol = mix(vec3(0.02, 0.04, 0.12), mix(vec3(1.0, 0.55, 0.15), vec3(0.4, 0.6, 1.0), hash1(cell.x * 17.0)), lit);
        col = mix(col, winCol, isWin);

        float frame = 1.0 - max(winMask.x, winMask.y);
        float frameFade = mix(0.3, 1.0, heightNorm);
        col = mix(col, vec3(0.01) * frameFade, frame * .25);

        float refl = pow(max(0.0, dot(reflect(V, N), vec3(0.0, 0.0, 1.0))), 30.0);
        col += refl * vec3(0.0, 0.1, 0.4) * (1.0 - isWin) * 0.5;

        vec3 L = normalize(vec3(3.0, 2.0, 0.0) - vWorldPos);
        float diff = max(0.0, dot(N, L)) * .55 * exp(-.36*distance(vWorldPos,vec3(3.,2.,0.)));
        col += diff * vec3(0.6, 0.1, 0.02) * (1.0 - isWin);
    }

    float distXZ = length(vWorldPos.xz);
    float fog = smoothstep(8.0, 25.0, distXZ);
    col = mix(col, vec3(0.0, 0.02, 0.08), fog);

    gl_FragColor = vec4(col, 1.0);
}
`
  }), count);
  const dummy = new T.Object3D();
  let idx = 0;
  for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) {
    const cx = 3 * i + 1.5,
      cz = 3 * j + 1.5;
    if (Math.abs(cx + 4.5) < 0.1 && Math.abs(cz + 1.5) < 0.1) continue;
    const center = Math.abs(cx) < 6 && Math.abs(cz) < 6;
    const far = cz < -4 || cx < -5;
    const hMin = center ? .35 : far ? 1.2 : 1.2,
      hMax = center ? 1.25 : far ? 5 : 2;
    const n = Math.floor(hash1(i * 100 + j) * 3) + 1;
    for (let k = 0; k < n; k++) {
      const h = hMin + hash1(idx * 10 + k) * (hMax - hMin);
      const sx = .6 + hash1(idx * 10 + k + 1) * .7,
        sz = .6 + hash1(idx * 10 + k + 2) * .7;
      const ox = (hash1(idx * 10 + k + 3) - .5) * (2.2 - sx),
        oz = (hash1(idx * 10 + k + 4) - .5) * (2.2 - sz);
      dummy.position.set(cx + ox, h * .5, cz + oz);
      dummy.scale.set(sx, h, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      idx++;
    }
  }
  mesh.count = idx;
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);
  function hash1(n) {
    const v = Math.sin(n * 43758.5453) * 43758.5453;
    return v - Math.floor(v);
  }
}
export function atmosphere(T, scene) {
  // 1. Texture radiale gaussienne 128² RGBA
  const texSize = 128,
    data = new Uint8Array(texSize * texSize * 4);
  for (let y = 0; y < texSize; y++) for (let x = 0; x < texSize; x++) {
    const dx = (x - texSize * .5) / (texSize * .5),
      dy = (y - texSize * .5) / (texSize * .5);
    const a = Math.exp(-(dx * dx + dy * dy) * 4.5);
    const i = (y * texSize + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = a * 255;
  }
  const haloTex = new T.DataTexture(data, texSize, texSize, T.RGBAFormat, T.UnsignedByteType);
  haloTex.needsUpdate = true;

  // Helper Sprite Additif
  const makeHalo = (x, y, z, size, color, opacity) => {
    const m = new T.SpriteMaterial({
      map: haloTex,
      color,
      transparent: true,
      opacity,
      blending: T.AdditiveBlending,
      depthTest: true,
      depthWrite: false
    });
    const s = new T.Sprite(m);
    s.scale.set(size, size, size);
    s.position.set(x, y, z);
    scene.add(s);
    return s;
  };

  // 2. Phare principal (Balise rouge existante en (3,3,0))
  const beaconAura = makeHalo(3, 3, 0, 6, 0xff6644, 0.35); // Aura corail généreuse
  makeHalo(3, .15, 0, 1.2, 0xff6644, 0.5); // Lueur contact pied
  const beaconLight = new T.PointLight(0xff4422, 1.8, 12, 2);
  beaconLight.position.set(3, 3, 0);
  scene.add(beaconLight); // Éclairage immeubles

  // 3. Lumière toit centre secours
  const rescueLight = new T.PointLight(0x00ffff, 1.2, 8, 2);
  rescueLight.position.set(-4.5, 1.35, -1.5);
  scene.add(rescueLight);

  // 4. Halos urbains carrefours (bleu azur / ambre)
  const urbanSpots = [[-3, -3, 0x00aaff], [3, -3, 0x00aaff], [-3, 3, 0xffcc00], [6, 0, 0xffcc00], [0, -6, 0x00aaff], [-6, 3, 0xffcc00], [3, 6, 0x00aaff], [-6, -3, 0xffcc00], [6, 3, 0x00aaff], [0, 6, 0xffcc00]];
  urbanSpots.forEach(([x, z, c]) => makeHalo(x, .2, z, 1.8, c, 0.15));

  // 5. Signaux trajet secours (CurvePath)
  const path = new T.CurvePath();
  path.add(new T.LineCurve3(new T.Vector3(-3, 0, -1.5), new T.Vector3(-3, 0, 3)));
  path.add(new T.LineCurve3(new T.Vector3(-3, 0, 3), new T.Vector3(0, 0, 3)));
  path.add(new T.LineCurve3(new T.Vector3(0, 0, 3), new T.Vector3(0, 0, 0)));
  path.add(new T.LineCurve3(new T.Vector3(0, 0, 0), new T.Vector3(3, 0, 0)));
  const pathLen = path.getLength();
  const signals = [0, .33, .66].map(offset => {
    const sprite = makeHalo(0, .13, 0, .6, 0xffee88, 0.9); // Doré-blanc
    const halo = makeHalo(0, .13, 0, 1.2, 0xff3300, 0.4); // Rouge avançant
    return {
      sprite,
      halo,
      offset,
      speed: 0.8
    }; // Vitesse constante
  });

  // Retour animation
  return (seconds, showPath) => {
    const pulse = 1 + Math.sin(seconds * 1.5) * 0.03; // Pulsation subtile aura phare
    beaconAura.scale.setScalar(6 * pulse);
    beaconAura.material.opacity = 0.35 * pulse;
    signals.forEach(sig => {
      const t = (seconds * sig.speed + sig.offset * pathLen) % pathLen;
      const pt = path.getPoint(t / pathLen);
      sig.sprite.position.set(pt.x, .13, pt.z);
      sig.halo.position.set(pt.x, .13, pt.z);
      sig.sprite.visible = sig.halo.visible = showPath;
    });
  };
}
