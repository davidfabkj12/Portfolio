// Dessin d'une planète en gros pixels, avec la même trame que le ciel de l'accueil.
// Chaque projet garde son motif : rues, maisons, classeurs ou iris.
(() => {
  const TEINTES = {
    'alerte-geo': ['#1b0f22', '#4d2138', '#93414f', '#d4706c', '#ff928b', '#ffd0c2'],
    villago: ['#0a1628', '#143c49', '#256c6c', '#47ab9c', '#77e4ce', '#ccfff2'],
    courrier: ['#1c1422', '#4c3131', '#8c6042', '#cb975c', '#f6c77e', '#ffebc4'],
    vision: ['#120f28', '#2f2659', '#55469c', '#8976d5', '#bda6ff', '#e9e0ff'],
  };
  const couleur = h => 0xff000000 | parseInt(h.slice(5, 7) + h.slice(3, 5) + h.slice(1, 3), 16);
  const RAMPES = Object.fromEntries(Object.entries(TEINTES).map(([nom, t]) => [nom, t.map(couleur)]));
  const TOIT = couleur('#ff9d8a'), FENETRE = couleur('#ffe2a8'), ETIQUETTE = couleur('#fff4ea');
  const tamiser = (c, k) => 0xff000000 | (c >> 16 & 255) * k << 16 | (c >> 8 & 255) * k << 8 | (c & 255) * k;
  const NUIT = [couleur('#080c1b'), couleur('#0b1126')], ETOILES = ['#ffffff', '#adfff1', '#ffb9b0', '#8d86c9'].map(couleur);

  const TRAME = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    const x = i & 7, y = i >> 3; let v = 0;
    for (let b = 0; b < 3; b++) { const a = x >> b & 1, c = y >> b & 1; v += ((a ^ c) * 2 + c) * 4 ** (2 - b); }
    TRAME[i] = (v + .5) / 64;
  }
  const hasard = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const bruit = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    const haut = hasard(i, j) * (1 - a) + hasard(i + 1, j) * a, bas = hasard(i, j + 1) * (1 - a) + hasard(i + 1, j + 1) * a;
    return haut * (1 - b) + bas * b;
  };
  const reste = n => n - Math.floor(n);

  // Chaque motif renvoie un écart de lumière, ou une couleur au-delà de 1000.
  const MOTIFS = {
    'alerte-geo'(x, y) {
      const a = (x * .87 + y * .5) * 8, b = (y * .87 - x * .5) * 8, u = reste(a), v = reste(b);
      if (u < .13 || v < .13) return .26;
      const h = hasard(Math.floor(a * 3), Math.floor(b * 3));
      return h > .9 ? FENETRE : hasard(Math.floor(a), Math.floor(b)) * .2 - .2;
    },
    villago(x, y) {
      if (bruit(x * 2.6 + 9, y * 2.6) < .46) return -.2;
      const a = x * 13, b = y * 13, u = reste(a), v = reste(b), h = hasard(Math.floor(a), Math.floor(b));
      if (h > .62 && u > .2 && u < .8 && v > .25 && v < .8) return v < .5 ? TOIT : ETIQUETTE;
      return .08 + h * .08;
    },
    courrier(x, y) {
      const b = y * 9 + bruit(x * 2, y * 2) * .25, v = reste(b), a = x * 7 + Math.floor(b) * .37, u = reste(a);
      if (v < .12) return -.3;
      if (u > .32 && u < .62 && v > .4 && v < .68 && hasard(Math.floor(a), Math.floor(b)) > .45) return ETIQUETTE;
      return u < .06 ? -.18 : .05;
    },
    vision(x, y, nx, ny) {
      const d = Math.hypot(nx, ny);
      if (Math.hypot(nx + .07, ny + .08) < .035) return ETIQUETTE;
      if (d < .15) return -1;
      if (d < .5) return .2 + .25 * bruit(Math.atan2(ny, nx) * 9 + 40, d * 7) - (d > .45 ? .5 : 0);
      return Math.sin(d * 46) * .09 - .04;
    },
  };

  /**
   * Peint une image de la transition dans une toile basse définition.
   * x, y, r : disque de la planète en cases. fond : part du ciel déjà posée. trou : part de la page déjà rendue.
   * jour : lumière du soleil. Elle baisse pendant la descente, pour arriver en douceur sur une page sombre.
   */
  window.peindrePlanete = (ctx, image, nom, { x: cx, y: cy, r, fond = 1, trou = 0, jour = 1 }) => {
    const { width: l, height: h } = image, sortie = new Uint32Array(image.data.buffer), rampe = RAMPES[nom], motif = MOTIFS[nom];
    const accents = new Map([TOIT, FENETRE, ETIQUETTE].map(c => [c, tamiser(c, c === FENETRE ? 1 : .25 + .75 * jour)]));
    const r2 = r * r, halo = r + Math.max(2, Math.min(10, r * .07)), loin = Math.hypot(Math.max(cx, l - cx), Math.max(cy, h - cy));
    const anneau = nom === 'courrier' ? Math.max(0, 1.6 - r / h * 2.2) : 0;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < l; x++, i++) {
      const t = TRAME[(y & 7) << 3 | x & 7], dx = x + .5 - cx, dy = y + .5 - cy, d2 = dx * dx + dy * dy;
      if (trou && TRAME[(y >> 1 & 7) << 3 | x >> 1 & 7] * .5 + Math.sqrt(d2) / loin * .5 < trou) { sortie[i] = 0; continue; }
      let c = 0;
      if (d2 < r2) {
        const nx = dx / r, ny = dy / r, nz = Math.sqrt(1 - d2 / r2), m = motif(nx / (nz + .7), ny / (nz + .7), nx, ny);
        const lum = (.2 + .8 * Math.max(0, nz * .66 - nx * .48 - ny * .58)) * jour;
        c = Math.abs(m) > 1000 ? (lum > .3 * jour ? accents.get(m) : rampe[1]) : rampe[Math.max(0, Math.min(5, Math.floor((lum + m * (.35 + .65 * jour)) * 4.6 + t)))];
      } else if (d2 < halo * halo && 1 - (Math.sqrt(d2) - r) / (halo - r) > t) c = rampe[3];
      if (anneau > t) {
        const ax = dx * .92 - dy * .39, ay = (dx * .39 + dy * .92) * 3.6, a = Math.hypot(ax, ay) / r;
        if (a > 1.42 && a < 1.78 && (ay > 0 || d2 >= r2)) c = a > 1.58 && a < 1.63 ? rampe[2] : rampe[5];
      }
      if (!c && fond > t) c = hasard(x, y) > .9965 ? ETOILES[x & 3] : NUIT[(y / h > t) | 0];
      sortie[i] = c;
    }
    ctx.putImageData(image, 0, 0);
  };
})();
