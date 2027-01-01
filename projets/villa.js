export function build(T, root) {

  const m = {
    white: new T.MeshStandardMaterial({ color: 0xf5f0e8, roughness: 0.85, metalness: 0.02, flatShading: true }),
    stone: new T.MeshStandardMaterial({ color: 0xd4cfc7, roughness: 0.9, metalness: 0, flatShading: true }),
    wood: new T.MeshStandardMaterial({ color: 0x8b7355, roughness: 0.7, metalness: 0, flatShading: true }),
    woodDk: new T.MeshStandardMaterial({ color: 0x6b5540, roughness: 0.7, metalness: 0, flatShading: true }),
    glass: new T.MeshStandardMaterial({ color: 0x1a3a3f, roughness: 0.05, metalness: 0.9, opacity: 0.35, transparent: true, side: T.DoubleSide, envMapIntensity: 1.5 }),
    glassDk: new T.MeshStandardMaterial({ color: 0x0d1f22, roughness: 0.02, metalness: 0.95, opacity: 0.5, transparent: true, side: T.DoubleSide, envMapIntensity: 2 }),
    water: new T.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.02, metalness: 0.12, opacity: 0.6, transparent: true, side: T.DoubleSide }),
    deck: new T.MeshStandardMaterial({ color: 0xc9b896, roughness: 0.6, metalness: 0, flatShading: true }),
    sage: new T.MeshStandardMaterial({ color: 0x7a8a6b, roughness: 0.95, metalness: 0, flatShading: true }),
    sageDk: new T.MeshStandardMaterial({ color: 0x5a6a4b, roughness: 0.95, metalness: 0, flatShading: true }),
    olive: new T.MeshStandardMaterial({ color: 0x6b7a5b, roughness: 0.95, metalness: 0, flatShading: true }),
    gravel: new T.MeshStandardMaterial({ color: 0xb8b0a0, roughness: 0.9, metalness: 0, flatShading: true }),
    frame: new T.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.3, metalness: 0.7, flatShading: true }),
    cushion: new T.MeshStandardMaterial({ color: 0xe8dfd0, roughness: 0.9, metalness: 0, flatShading: true }),
    metalDk: new T.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.4, metalness: 0.8, flatShading: true }),
  };

  const box = (p, x, y, z, w, h, d, mat) => {
    const g = new T.BoxGeometry(w, h, d);
    const o = new T.Mesh(g, mat);
    o.position.set(x, y + h / 2, z);
    o.castShadow = o.receiveShadow = true;
    p.add(o);
    return o;
  };
  const cyl = (p, x, y, z, rt, rb, h, seg, mat) => {
    const g = new T.CylinderGeometry(rt, rb, h, seg);
    const o = new T.Mesh(g, mat);
    o.position.set(x, y + h / 2, z);
    o.castShadow = o.receiveShadow = true;
    p.add(o);
    return o;
  };
  const plane = (p, x, y, z, w, h, mat, rotX = -Math.PI / 2) => {
    const g = new T.PlaneGeometry(w, h);
    const o = new T.Mesh(g, mat);
    o.rotation.x = rotX;
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    p.add(o);
    return o;
  };

  const grpRDC = new T.Group(); grpRDC.name = "RDC";
  const grpEtage = new T.Group(); grpEtage.name = "Etage";
  const grpToit = new T.Group(); grpToit.name = "Toit";
  root.add(grpRDC, grpEtage, grpToit);

  const baseY = -2.0;
  const floorH = 1.6;
  const slabTh = 0.25;
  const wallTh = 0.12;
  const frameW = 0.06;

  const socle = box(grpRDC, 0, baseY, 0.8, 8, 0.5, 8.6, m.stone);
  const terrain = box(grpRDC, 0, baseY + 0.25, 0, 8, 0.02, 7, m.gravel);

  for (let i = 0; i < 5; i++) {
    box(grpRDC, -3.5 + i * 0.9, baseY + 0.26, 0, 0.7, 0.04, 1.2, m.stone);
  }

  const poolX = 0, poolZ = 3.85, poolW = 3.2, poolD = 2.0, poolH = 0.5;
  const poolBase = box(grpRDC, poolX, baseY + 0.25, poolZ, poolW, poolH, poolD, m.stone);
  box(grpRDC, poolX, baseY + 0.25 + poolH, poolZ, poolW - 0.3, 0.15, poolD - 0.3, m.water);

  box(grpRDC, poolX, baseY + 0.25 + poolH, poolZ + 1, poolW, 0.12, 0.18, m.stone);
  box(grpRDC, poolX, baseY + 0.25 + poolH, poolZ - 1, poolW, 0.12, 0.18, m.stone);
  box(grpRDC, poolX + 1.6, baseY + 0.25 + poolH, poolZ, 0.18, 0.12, poolD, m.stone);
  box(grpRDC, poolX - 1.6, baseY + 0.25 + poolH, poolZ, 0.18, 0.12, poolD, m.stone);

  const makeLounger = (g, x, z, rotY) => {
    const lg = new T.Group(); lg.rotation.y = rotY; lg.position.set(x, baseY + 0.5, z);
    box(lg, 0, 0, 0, 0.7, 0.08, 1.9, m.deck);
    box(lg, 0, 0.15, -0.7, 0.7, 0.08, 0.5, m.deck);
    box(lg, -0.39, 0.04, 0, 0.05, 0.05, 1.9, m.metalDk);
    box(lg, 0.39, 0.04, 0, 0.05, 0.05, 1.9, m.metalDk);
    g.add(lg);
  };
  makeLounger(grpRDC, -2.3, 3.8, 0);
  makeLounger(grpRDC, 2.3, 3.8, 0);

  const makeBush = (g, x, z, s, mat) => {
    const bg = new T.Group(); bg.position.set(x, baseY + 0.5, z);
    const geo = new T.IcosahedronGeometry(s, 1);
    const msh = new T.Mesh(geo, mat);
    msh.position.y = s * 0.6;
    msh.scale.set(1, 0.7, 1);
    msh.castShadow = msh.receiveShadow = true;
    bg.add(msh);
    g.add(bg);
  };
  const makeTree = (g, x, z, hTrunk, rCrown) => {
    const tg = new T.Group(); tg.position.set(x, baseY + 0.25, z);
    cyl(tg, 0, 0, 0, 0.12, 0.18, hTrunk, 8, m.woodDk);
    const crown = new T.Mesh(new T.IcosahedronGeometry(rCrown, 1), m.olive);
    crown.position.y = hTrunk + rCrown * 0.5;
    crown.scale.set(1, 0.85, 1);
    crown.castShadow = crown.receiveShadow = true;
    tg.add(crown);
    g.add(tg);
  };

  makeBush(grpRDC, -3.2, 3.5, 0.6, m.sage);
  makeBush(grpRDC, 3.2, 3.5, 0.6, m.sageDk);

  makeBush(grpRDC, -3.8, -2.5, 0.8, m.sage);
  makeBush(grpRDC, 3.8, -2.5, 0.8, m.sageDk);
  makeBush(grpRDC, -3.8, 1.5, 0.7, m.sage);

  makeTree(grpRDC, -3.0, -3.0, 1.8, 1.0);
  makeTree(grpRDC, 3.0, -3.0, 2.0, 1.1);
  makeTree(grpRDC, 0, -3.2, 1.5, 0.9);

  const rdcY = baseY + 0.5;

  box(grpRDC, 0, rdcY, 0, 7.5, slabTh, 6.5, m.white);

  box(grpRDC, 0, rdcY + floorH / 2, -3.25 - wallTh / 2, 7.5 - 2 * wallTh, floorH, wallTh, m.white);

  box(grpRDC, -3.75 - wallTh / 2, rdcY + floorH / 2, 0, wallTh, floorH, 6.5, m.white);

  box(grpRDC, 3.75 + wallTh / 2, rdcY + floorH / 2, -1.5, wallTh, floorH, 3.5, m.white);

  box(grpRDC, -1.0, rdcY + floorH / 2, -1.0, 0.1, floorH, 4.5, m.white);

  const glazingH = 1.2, glazingBot = rdcY + 0.2;

  for (let i = 0; i < 12; i++) {
    const lx = -3.5 + i * 0.6;
    box(grpRDC, lx, rdcY + floorH / 2, 3.25 + 0.06, 0.04, floorH - 0.1, 0.08, m.wood);
    box(grpRDC, lx, rdcY + floorH / 2, 3.25 + 0.02, 0.55, glazingH, 0.04, m.glass);
  }

  box(grpRDC, -1.875, rdcY + floorH - 0.05, 3.25, 3.75, 0.1, wallTh, m.white);
  box(grpRDC, -1.875, rdcY + 0.1, 3.25, 3.75, 0.1, wallTh, m.white);

  box(grpRDC, -3.2, rdcY + 1.0, 3.25 + 0.08, 0.8, 1.4, 0.06, m.woodDk);
  box(grpRDC, -3.2, rdcY + 1.0, 3.25 + 0.04, 0.7, 1.3, 0.02, m.glassDk);

  box(grpRDC, 3.75 + 0.06, rdcY + 0.9, -2.3, 0.08, 1.0, 1.2, m.glass);
  box(grpRDC, 3.75 + 0.06, rdcY + 0.9, -2.3, 0.1, 1.0, 1.2, m.frame);

  for (let i = 0; i < 10; i++) {
    const lz = -3.0 + i * 0.65;
    box(grpRDC, -3.75 - 0.06, rdcY + floorH / 2, lz, 0.08, floorH - 0.1, 0.04, m.wood);
  }
  for (let i = 0; i < 11; i++) {
    const lx = -3.5 + i * 0.65;
    box(grpRDC, lx, rdcY + floorH / 2, -3.25 - 0.06, 0.04, floorH - 0.1, 0.08, m.wood);
  }

  box(grpRDC, 2.0, rdcY + slabTh, 2.0, 3.0, 0.08, 2.5, m.deck);

  box(grpRDC, 2.0, rdcY + slabTh + 0.5, 3.25, 3.0, 0.05, 0.05, m.metalDk);
  for (let i = 0; i < 4; i++) box(grpRDC, 0.6 + i * 0.9, rdcY + slabTh + 0.25, 3.25, 0.03, 0.5, 0.03, m.metalDk);

  const etageY = rdcY + floorH + slabTh;

  box(grpEtage, 1.25, etageY, -1.5, 4.5, slabTh, 6.5, m.white);
  box(grpEtage, -2.0, etageY, 1.0, 3.5, slabTh, 3.5, m.white);

  box(grpEtage, 1.25, etageY + floorH / 2, -3.25 - wallTh / 2, 4.5, floorH, wallTh, m.white);
  box(grpEtage, 3.5 + wallTh / 2, etageY + floorH / 2, 0, wallTh, floorH, 6.5, m.white);
  box(grpEtage, -1.0, etageY + floorH / 2, 0.5, 0.1, floorH, 5.5, m.white);

  box(grpEtage, -3.75 - wallTh / 2, etageY + floorH / 2, 1.0, wallTh, floorH, 3.5, m.white);
  box(grpEtage, -2.0, etageY + floorH / 2, 2.75 + wallTh / 2, 3.5, floorH, wallTh, m.white);

  for (let i = 0; i < 7; i++) {
    const lx = -3.5 + i * 0.5;
    box(grpEtage, lx, etageY + floorH / 2, 2.75 + 0.06, 0.04, floorH - 0.1, 0.08, m.wood);
    box(grpEtage, lx, etageY + floorH / 2, 2.75 + 0.02, 0.45, 1.1, 0.04, m.glass);
  }
  box(grpEtage, -2.0, etageY + floorH - 0.05, 2.75, 3.5, 0.1, wallTh, m.white);
  box(grpEtage, -2.0, etageY + 0.1, 2.75, 3.5, 0.1, wallTh, m.white);

  for (let i = 0; i < 3; i++) {
    const lz = -2.5 + i * 1.5;
    box(grpEtage, 3.5 + 0.06, etageY + 0.9, lz, 0.08, 1.0, 1.0, m.glass);
    box(grpEtage, 3.5 + 0.06, etageY + 0.9, lz, 0.1, 1.0, 1.0, m.frame);
  }

  box(grpEtage, 1.25, etageY + 0.9, -3.25 - 0.06, 2.0, 1.0, 0.08, m.glass);
  box(grpEtage, 1.25, etageY + 0.9, -3.25 - 0.06, 2.0, 1.0, 0.1, m.frame);

  for (let i = 0; i < 9; i++) {
    const lz = -3.0 + i * 0.65;
    box(grpEtage, -1.0 - 0.06, etageY + floorH / 2, lz, 0.08, floorH - 0.1, 0.04, m.wood);
  }
  for (let i = 0; i < 6; i++) {
    const lx = -3.5 + i * 0.6;
    box(grpEtage, lx, etageY + floorH / 2, 2.75 + 0.06, 0.04, floorH - 0.1, 0.08, m.wood);
  }

  box(grpEtage, 1.25, etageY + slabTh, 1.5, 4.5, 0.08, 3.0, m.deck);
  box(grpEtage, 1.25, etageY + slabTh + 0.5, 3.0, 4.5, 0.05, 0.05, m.metalDk);
  for (let i = 0; i < 5; i++) box(grpEtage, -1.0 + i * 1.1, etageY + slabTh + 0.25, 3.0, 0.03, 0.5, 0.03, m.metalDk);

  const toitY = etageY + floorH + slabTh;
  const toitW = 7.5 + 1.2, toitD = 6.5 + 1.2;
  box(grpToit, 0, toitY, 0, toitW, 0.2, toitD, m.white);

  const paraH = 0.5;
  box(grpToit, 0, toitY + 0.1 + paraH / 2, -toitD / 2, toitW, paraH, 0.12, m.white);
  box(grpToit, 0, toitY + 0.1 + paraH / 2, toitD / 2, toitW, paraH, 0.12, m.white);
  box(grpToit, -toitW / 2, toitY + 0.1 + paraH / 2, 0, 0.12, paraH, toitD, m.white);
  box(grpToit, toitW / 2, toitY + 0.1 + paraH / 2, 0, 0.12, paraH, toitD, m.white);

  for (let i = 0; i < 14; i++) {
    const lx = -toitW / 2 + 0.3 + i * 0.6;
    box(grpToit, lx, toitY + 0.1 + paraH, toitD / 2 - 0.06, 0.04, 0.4, 0.08, m.wood);
  }

  box(grpToit, -3.5, toitY + 0.3, -3.0, 1.5, 0.4, 1.5, m.stone);
  const bushRoof = new T.Mesh(new T.IcosahedronGeometry(0.6, 1), m.sage);
  bushRoof.position.set(-3.5, toitY + 0.9, -3.0); bushRoof.scale.set(1, 0.7, 1);
  bushRoof.castShadow = bushRoof.receiveShadow = true; grpToit.add(bushRoof);

  box(grpToit, 4.0, toitY - 0.8, -3.5, 0.4, 1.8, 0.1, m.metalDk);

  const yRDC = 0;
  const yEtageBase = 0;
  const yToitBase = 0;

  return (phase, time) => {

    root.position.y = -0.45 - phase * 0.32; let p = phase;
    let liftEtage = 0, liftToit = 0;

    if (p <= 1.0) {
      liftEtage = p * 0.85;
      liftToit = p * 0.85;
    } else {
      liftEtage = 0.85;
      liftToit = 0.85 + (p - 1.0) * 0.8;
    }

    grpEtage.position.y = yEtageBase + liftEtage;
    grpToit.position.y = yToitBase + liftToit;

      };
}
