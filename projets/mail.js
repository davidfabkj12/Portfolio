export function build(T, root) {
    const mats = {
        metal: new T.MeshStandardMaterial({ color: 0xA95733, roughness: 0.35, metalness: 0.43 }),
        metalDark: new T.MeshStandardMaterial({ color: 0x79442D, roughness: 0.4, metalness: 0.43 }),
        brass: new T.MeshStandardMaterial({ color: 0xC5A04A, roughness: 0.2, metalness: 0.43 }),
        ivory: new T.MeshStandardMaterial({ color: 0xFFFFF0, roughness: 0.6, metalness: 0.05 }),
        wood: new T.MeshStandardMaterial({ color: 0x4A3728, roughness: 0.7, metalness: 0.0 }),
        brassDark: new T.MeshStandardMaterial({ color: 0x9B7A30, roughness: 0.3, metalness: 0.9 }),
        folderOchre: new T.MeshStandardMaterial({ color: 0xCC7722, roughness: 0.85, metalness: 0.0, side: T.DoubleSide }),
        folderBeige: new T.MeshStandardMaterial({ color: 0xE8D5B7, roughness: 0.85, metalness: 0.0, side: T.DoubleSide }),
        folderTeal: new T.MeshStandardMaterial({ color: 0x008080, roughness: 0.85, metalness: 0.0, side: T.DoubleSide }),
        tabOchre: new T.MeshStandardMaterial({ color: 0xAA5511, roughness: 0.8, metalness: 0.0 }),
        tabBeige: new T.MeshStandardMaterial({ color: 0xD4C4A8, roughness: 0.8, metalness: 0.0 }),
        tabTeal: new T.MeshStandardMaterial({ color: 0x006666, roughness: 0.8, metalness: 0.0 }),
        envPaper: new T.MeshStandardMaterial({ color: 0xF5F0E1, roughness: 0.9, metalness: 0.0, side: T.DoubleSide }),
        envFlap: new T.MeshStandardMaterial({ color: 0xE8E0CC, roughness: 0.85, metalness: 0.0, side: T.DoubleSide }),
        stampRed: new T.MeshStandardMaterial({ color: 0xC0392B, roughness: 0.7, metalness: 0.0 }),
        sealWax: new T.MeshStandardMaterial({ color: 0x8B0000, roughness: 0.4, metalness: 0.2 }),
    };

    const box = (p, x, y, z, w, h, d, mat) => {
        const g = new T.BoxGeometry(w, h, d);
        const m = new T.Mesh(g, mat);
        m.position.set(x, y, z);
        m.castShadow = m.receiveShadow = true;
        p.add(m);
        return m;
    };
    const cyl = (p, x, y, z, rt, rb, h, rs, mat) => {
        const g = new T.CylinderGeometry(rt, rb, h, rs);
        const m = new T.Mesh(g, mat);
        m.position.set(x, y, z);
        m.castShadow = m.receiveShadow = true;
        p.add(m);
        return m;
    };
    const roundBox = (p, x, y, z, w, h, d, r, mat) => {
        const g = new T.BoxGeometry(w, h, d);
        const m = new T.Mesh(g, mat);
        m.position.set(x, y, z);
        m.castShadow = m.receiveShadow = true;
        p.add(m);
        return m;
    };

    const cabinet = new T.Group();
    root.position.y = -3.8; cabinet.position.y = 1.8;
    root.add(cabinet);

    const body = new T.Group();
    cabinet.add(body);
    box(body, 0, 2.25, -1.8, 5.0, 4.5, 0.08, mats.metalDark);
    box(body, -2.5, 2.25, 0, 0.08, 4.5, 3.52, mats.metalDark);
    box(body, 2.5, 2.25, 0, 0.08, 4.5, 3.52, mats.metalDark);
    box(body, 0, 4.5, 0, 5.0, 0.08, 3.6, mats.metalDark);
    box(body, 0, 0.0, 0, 5.0, 0.08, 3.6, mats.metalDark);

    box(body, 0, 2.25, 0, 4.84, 0.06, 3.4, mats.metalDark);

    const base = new T.Group();
    cabinet.add(base);
    base.position.y = -0.04;

    const baseWood = new T.Mesh(new T.CylinderGeometry(2.7, 2.7, 0.12, 32), mats.wood);
    baseWood.scale.set(1.1, 1, 0.85);
    baseWood.position.y = 0.06;
    baseWood.castShadow = baseWood.receiveShadow = true;
    base.add(baseWood);

    const baseRing = new T.Mesh(new T.TorusGeometry(2.65, 0.06, 8, 64), mats.brass);
    baseRing.scale.set(1.1, 1, 0.85);
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = 0.12;
    baseRing.castShadow = baseRing.receiveShadow = true;
    base.add(baseRing);

    for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;
        const px = Math.cos(a) * 2.2, pz = Math.sin(a) * 1.7;
        cyl(base, px, 0.04, pz, 0.18, 0.12, 0.16, 12, mats.brass);
    }

    const drawerTop = new T.Group();
    body.add(drawerTop);
    drawerTop.position.y = 3.375;

    const facadeTop = box(drawerTop, 0, 0, 1.82, 4.84, 2.15, 0.1, mats.metal);

    const handleTop = new T.Group();
    drawerTop.add(handleTop);
    handleTop.position.set(0, 0, 1.95);
    box(handleTop, 0, 0, 0, 1.8, 0.12, 0.12, mats.brass);
    cyl(handleTop, -0.9, 0, 0, 0.14, 0.14, 0.14, 16, mats.brass);
    cyl(handleTop, 0.9, 0, 0, 0.14, 0.14, 0.14, 16, mats.brass);

    for (let x = -2.2; x <= 2.2; x += 4.4) for (let y = -0.9; y <= 0.9; y += 1.8)
        cyl(drawerTop, x, y, 1.88, 0.06, 0.06, 0.04, 12, mats.brassDark);

    const labelHolderTop = new T.Group();
    drawerTop.add(labelHolderTop);
    labelHolderTop.position.set(0, -0.65, 1.92);
    box(labelHolderTop, 0, 0, 0, 2.2, 0.7, 0.04, mats.brass);
    box(labelHolderTop, 0, 0, 0.045, 2.0, 0.5, 0.02, mats.ivory);

    for (let i = 0; i < 3; i++) box(labelHolderTop, 0, -0.15 + i * 0.15, 0.07, 1.8, 0.01, 0.01, mats.brassDark);

    const bottomDrawer = drawerTop.clone();
    bottomDrawer.position.y = 1.125;
    body.add(bottomDrawer);

    const innerTop = new T.Group();
    drawerTop.add(innerTop);
    innerTop.position.z = 0.48;

    box(innerTop, -2.32, 0, -0.2, 0.06, 1.95, 3, mats.metalDark);
    box(innerTop, 2.32, 0, -0.2, 0.06, 1.95, 3, mats.metalDark);
    box(innerTop, 0, -1.0, -0.2, 4.6, 0.06, 3, mats.metalDark);
    box(innerTop, 0, 0, -2.1, 4.6, 1.95, 0.06, mats.metalDark);

    const folders = [];
    const folderData = [
        { x: -1.4, mat: mats.folderOchre, tabMat: mats.tabOchre, tabY: 0.85 },
        { x: 0.0, mat: mats.folderBeige, tabMat: mats.tabBeige, tabY: 0.95 },
        { x: 1.4, mat: mats.folderTeal, tabMat: mats.tabTeal, tabY: 0.85 }
    ];
    folderData.forEach(d => {
        const f = new T.Group();
        innerTop.add(f);
        f.position.x = d.x;

        box(f, 0, 0, 0, 0.04, 1.7, 2.4, d.mat);

        box(f, 0, 0.85, 0, 0.04, 0.2, 2.4, d.mat);

        box(f, 0, d.tabY, 1.3, 0.8, 0.3, 0.06, d.tabMat);

        cyl(f, 0, d.tabY, 1.34, 0.04, 0.04, 0.02, 8, mats.brass);
        folders.push(f);
    });

    const envelope = new T.Group();
    root.add(envelope);
    envelope.scale.setScalar(0.95);

    const envBody = box(envelope, 0, 0, 0, 1.6, 1.1, 0.06, mats.envPaper);

    const flap = new T.Group();
    envelope.add(flap);
    flap.position.y = 0.55;
    flap.rotation.x = -0.35;
    box(flap, 0, 0.15, -0.03, 1.5, 0.6, 0.05, mats.envFlap);

    box(envelope, 0, 0.65, 0.02, 0.4, 0.3, 0.06, mats.envFlap);

    const stamp = box(envelope, 0.55, 0.3, 0.04, 0.35, 0.35, 0.015, mats.stampRed);

    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) if(i||j) box(envelope, 0.55+i*0.12, 0.3+j*0.12, 0.045, 0.04, 0.04, 0.01, mats.envPaper);

    const seal = cyl(envelope, -0.5, 0.0, 0.05, 0.18, 0.18, 0.04, 16, mats.sealWax);
    cyl(envelope, -0.5, 0.0, 0.07, 0.1, 0.1, 0.02, 12, mats.brass);

    const drawerOpenZ = 2.2;
    const envStartY = 7.5;
    const envMidY = 5.175 - 0.2;
    const envEndY = 1.8 + 3.375 - 0.2;

    return (phase, time) => {

        let drawerZ, envY, envRotX;

        if (phase <= 1.0) {
            const t = phase;
            drawerZ = drawerOpenZ;

            envY = envStartY + (envMidY - envStartY) * t;

            envRotX = -0.1 * Math.sin(t * Math.PI);
        } else {
            const t = phase - 1.0;

            drawerZ = drawerOpenZ * (1.0 - t);

            envY = envMidY;
            envRotX = -0.1 * Math.sin(Math.PI + t * Math.PI);
        }

        drawerTop.position.z = drawerZ;

        const envZ = drawerZ + 1.4;
        envelope.position.set(0, envY, envZ);
        envelope.rotation.x = envRotX;

        if (phase < 1.0) {
            envelope.position.y += Math.sin(time * 2.5) * 0.02;
            envelope.rotation.z = Math.sin(time * 1.8) * 0.015;
        } else {
            envelope.rotation.z = 0;
        }
    };
}
