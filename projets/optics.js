import {glass} from "./glass.js";
export function build(T, root) {

  const box = (p, x, y, z, w, h, d, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.7 })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const cyl = (p, x, y, z, rt, rb, h, rs, c, mtl) => { const g = new T.CylinderGeometry(rt, rb, h, rs, 1, true); const m = new T.Mesh(g, mtl || new T.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.8 })); m.position.set(x, y, z); m.rotation.x = Math.PI / 2; m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const torus = (p, x, y, z, r, tu, c, mtl) => { const m = new T.Mesh(new T.TorusGeometry(r, tu, 16, 64), mtl || new T.MeshStandardMaterial({ color: c, roughness: 0.1, metalness: 0.5 })); m.position.set(x, y, z);  m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const ring = (p, x, y, z, r, w, c) => torus(p, x, y, z, r, w, c, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false }));

  const M_GRAPHITE = new T.MeshStandardMaterial({ color: 0x44405e, roughness: 0.4, metalness: 0.5 });
  const M_VIOLET = new T.MeshStandardMaterial({ color: 0x6a0dad, roughness: 0.2, metalness: 0.85 });
  const M_MINT = new T.MeshBasicMaterial({ color: 0x00ffaa, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false });
  const M_MINT_SOLID = new T.MeshStandardMaterial({ color: 0x00ffaa, roughness: 0.0, metalness: 1.0, emissive: 0x00ffaa, emissiveIntensity: 0.5 });
  const M_IRIS = new T.MeshStandardMaterial({ color: 0x050510, roughness: 0.05, metalness: 0.95 });
  const M_SCREW = new T.MeshStandardMaterial({ color: 0x3a3a4a, roughness: 0.3, metalness: 0.5 });

  const mod = [new T.Group(), new T.Group(), new T.Group()];
  mod.forEach(g => root.add(g));

  const g0 = mod[0];
  cyl(g0, 0, 0, 0, 3.3, 3.3, 1.2, 48, 0x0d0d1a, M_GRAPHITE);
  torus(g0, 0, 0, 0.6, 3.3, 0.15, 0x6a0dad, M_VIOLET);
  ring(g0, 0, 0, 0.6, 3.3, 0.04, 0x00ffaa);

  for (let i = 0; i < 12; i++) {
    const z = -2.8 + i * 0.5;
    cyl(g0, 0, 0, z, 2.9, 2.9, 0.35, 48, 0x44405e, M_GRAPHITE);
    if (i % 3 === 0) ring(g0, 0, 0, z, 2.9, 0.03, 0x00ffaa);
  }

  const focusRing = new T.Group(); g0.add(focusRing);
  cyl(focusRing, 0, 0, 3.2, 3.1, 3.1, 0.6, 64, 0x44405e, M_GRAPHITE);
  torus(focusRing, 0, 0, 3.2, 3.1, 0.08, 0x6a0dad, M_VIOLET);
  ring(focusRing, 0, 0, 3.2, 3.1, 0.03, 0x00ffaa);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const m = new T.Mesh(new T.BoxGeometry(0.08, 0.25, 0.1), M_MINT);
    m.position.set(Math.cos(a) * 3.0, Math.sin(a) * 3.0, 3.2);
    m.rotation.z = a; focusRing.add(m); m.castShadow = m.receiveShadow = true;
  }

  const g1 = mod[1];
  cyl(g1, 0, 0, 0, 2.8, 2.8, 4.0, 48, 0x121222, M_GRAPHITE);

  for (let i = 1; i < 4; i++) {
    const z = -1.5 + i * 1.0;
    const m = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 0.05, 48, 1, true), M_IRIS);
    m.position.set(0, 0, z); m.rotation.x = Math.PI / 2; g1.add(m); m.castShadow = m.receiveShadow = true;
  }

  const irisGroup = new T.Group(); g1.add(irisGroup);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const blade = new T.Mesh(new T.ShapeGeometry(new T.Shape().moveTo(0,0).lineTo(0.1,1.0).quadraticCurveTo(0.15,1.1,0,1.2).quadraticCurveTo(-0.15,1.1,-0.1,1.0).closePath()), M_IRIS);
    blade.position.set(0,0,0); blade.rotation.z = a; blade.scale.set(1, 0.8, 1);
    irisGroup.add(blade); blade.castShadow = blade.receiveShadow = true;
  }
  irisGroup.position.z = 0; irisGroup.scale.setScalar(0.6);

  ring(g1, 0, 0, -1.8, 2.8, 0.04, 0x00ffaa);
  torus(g1, 0, 0, 1.8, 2.8, 0.12, 0x6a0dad, M_VIOLET);
  ring(g1, 0, 0, 1.8, 2.8, 0.03, 0x00ffaa);

  const g2 = mod[2];

  const lens = new T.Mesh(new T.SphereGeometry(2.5, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.52), glass(T));
  lens.position.z = 0.65; lens.scale.y = 0.3; lens.rotation.x = Math.PI / 2; g2.add(lens); lens.castShadow = lens.receiveShadow = true;


  cyl(g2, 0, 0, -0.2, 2.7, 2.7, 1.6, 64, 0x0d0d1a, M_GRAPHITE);
  torus(g2, 0, 0, -1.0, 2.7, 0.1, 0x6a0dad, M_VIOLET);
  ring(g2, 0, 0, -1.0, 2.7, 0.03, 0x00ffaa);
  torus(g2, 0, 0, 0.6, 2.7, 0.08, 0x6a0dad, M_VIOLET);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const s = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.3, 8), M_SCREW);
    s.position.set(Math.cos(a) * 2.4, Math.sin(a) * 2.4, 0.7); s.rotation.x = Math.PI / 2; g2.add(s); s.castShadow = s.receiveShadow = true;
  }

  for (let i = 0; i < 5; i++) torus(g2, 0, 0, 1.1 + i * 0.05, 2.55, 0.015, 0x3a3a4a, M_GRAPHITE);

  return phase => {
    g0.position.z = -2 - phase*1.35;
    g1.position.z = 1.9;
    g2.position.z = 3.6 + phase*1.35;
    focusRing.rotation.z = phase*.6;
    irisGroup.scale.setScalar(.85-phase*.21);
  };
}
