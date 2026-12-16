/*
  Scène spatiale en pixel art 3D pour l'accueil du portfolio.
  Moteur maison en Canvas 2D, sans bibliothèque : l'image est calculée à 1/4 de
  résolution puis agrandie en pixels nets. Palette limitée et tramage de Bayer.
  - Planètes : sphères éclairées calculées pixel par pixel.
  - Astronaute : formes 3D (sphères, capsules, boîtes) rendues par ray marching.
  - Terre : masque des terres Natural Earth (domaine public), 192 x 96.
  Économie : 30 images/s au plus, arrêt hors écran ou onglet masqué,
  image fixe si l'utilisateur réduit les animations, bouton pause (WCAG 2.2.2).
*/
(function () {
  "use strict";

  var hero = document.querySelector(".hero");
  var canvas = document.getElementById("espace");
  var pauseBtn = document.getElementById("espace-pause");
  if (!hero || !canvas || !canvas.getContext || typeof Uint32Array === "undefined") return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var PIX = 4;                       // taille d'un pixel de la scène, en pixels CSS
  var FPS = 24;                      // assez pour des mouvements lents, et moins de calcul
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Couleurs (pixels 32 bits, ordre mémoire RGBA) ----------
  var little = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  function c(hex) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return little ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
  }
  function pal(list) { return list.map(c); }
  var NEBULA = pal(["#06050c", "#0b0916", "#120c20", "#1d0f28", "#2c1229"]);
  var STAR_FAR = pal(["#2c3350", "#4a5478", "#7d88ad"]);
  var STAR_NEAR = pal(["#8f9cc4", "#d6e3ff", "#ffffff"]);
  var STAR_WARM = c("#ffd9a8");
  var OCEAN = pal(["#071328", "#0b2049", "#123873", "#1d58a0", "#3a86cc"]);
  var LAND = pal(["#08150b", "#173a1c", "#2c5f2a", "#4d8b3a", "#86b95c"]);
  var ATMO = c("#6fb6f0");
  var CITY = c("#ff3b30"), CITY_HI = c("#ffd166");
  var RING_SIG = pal(["#ff6b5b", "#c2412f"]);
  var GIANT = pal(["#1c0710", "#3d0f1f", "#6e1d2b", "#a8343a", "#d9644a", "#f2a66b"]);
  var GIANT_RING = pal(["#3a2a24", "#6b4f3e", "#a7825f", "#d4b48a"]);
  var MOON = pal(["#1d1d26", "#3c3c4a", "#6b6b7c", "#a6a6b6", "#d8d8e4"]);
  var SUIT = pal(["#2e0b11", "#5c1620", "#962530", "#cc3a40", "#ef6a5e"]);
  var WHITE = pal(["#2f3644", "#5d6779", "#939eb1", "#c9d1de", "#f3f6fa"]);
  var VISOR = pal(["#060b16", "#0d1a33", "#17325d", "#275591"]);
  var GLINT = c("#9ee6e0");
  var LED_ON = c("#ff4040"), LED_OFF = c("#5c1620");
  var OUTLINE = c("#030207");
  var TRAIL = pal(["#ffffff", "#a9c8ff", "#5b6f9c"]);

  // Trame de Bayer 4 x 4 : choisit entre deux teintes voisines pour simuler les dégradés
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(function (v) { return (v + 0.5) / 16; });
  function shade(p, l, x, y) {
    var n = p.length - 1, i = Math.floor(l * n + BAYER[((y & 3) << 2) | (x & 3)] - 0.5);
    return p[i < 0 ? 0 : i > n ? n : i];
  }

  // ---------- Masque des terres ----------
  var MW = 192, MH = 96;
  var maskBits = (function (b64) {
    var s = atob(b64), out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  })("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/gAf+AAAAAAAAAAAAAAAAAAAAAAAAAH//////+AAAAAAAAAAAAAAAAAAAAAAAAH/8////4AA/wAAAAAfgAAAAAAAAAAAMgs/n////wAAdAAAAAAA4AAAAAAAAAAAX83/B////wAAAAAAfAA//gAeAAAAAAAA8E3/AA///gAAAAABgAf//wAGAAAAAAAB/88/wA///AAAAAAHA/////4PwAAAH/wOH/O//Af//AAAB+ABB////////gAgf/////fufgP/4AAAP/4n///////////+P//////8H4f/AEAAf//////////////Mf//////8/wP4B8AB/f/////////////BP/////+HDgHwAAAH9//////////////Af/////8A+ADgAAAH9///////////+fwAH0D///8A/wAAAAAH8///////////sYAABoAf///gf4AAAAGB5//////////4B4AAGAAP///8/+AAAAODx//////////gB4AAAAAX///8//AAAAbH///////////8BwAAAAAD//////gAAAH////////////+BAAAAAAD/////9gAAAB////////////6AAAAAAAB/////zwAAAD////////////0AAAAAAAA/////8AAAAB//9/z///////wAAAAAAAA/////QAAAAB/v4Hn///////nAAAAAAAA////+AAAAAfwz5jz//////8OAAAAAAAA////4AAAAAfiP//x//////4MAAAAAAAA////wAAAAAfAZv/x/////44MAAAAAAAAf///wAAAAAO/AH///////+YYAAAAAAAAP///gAAAAAP/ARf//////8b4AAAAAAAAH///AAAAAAf/hA///////+GAAAAAAAAAD//+AAAAAAf//////////+AAAAAAAAAAB/8CAAAAAA/////3/////+AAAAAAAAAABfwDAAAAAB////f7/////8AAAAAAAAAAAvwCAAAAAD////v9/////8AAAAAAAAAAAXwCAAAAAH////v/w////6AAAAAAAAAAAHwhgAAAAH////3/wf/f/AAAAAAAAAAAAD5wWAAAAH////3/gH8P6AAAAAAAAAAAAB/gkgAAAH////7/AH4P4CAAAAAAAAAAAAP4AAAAAH////58AHwL8CAAAAAAAAAAAAB8AAAAAH/////wADgD8DAAAAAAAAAAAAAcEAAAAH/////AADgD8AgAAAAAAAAAAAAMP8AAAD/////4ADgCYBgAAAAAAAAAAAAH/8AAAB/////4ABwDABwAAAAAAAAAAAAA//AAAA/////wAAQBgIgAAAAAAAAAAAAAf/wAAAaH///wAAAFgcAAAAAAAAAAAAAA//4AAAAB///gAAADh4AAAAAAAAAAAAAB//4AAAAB///AAAABz7oAAAAAAAAAAAAB//+AAAAB//+AAAABz/DAAAAAAAAAAAAB///4AAAB//8AAAAA52L8AAAAAAAAAAAD///+AAAA//4AAAAAYDA/MAAAAAAAAAAB////AAAA//4AAAAAPAAPhAAAAAAAAAAA////AAAAf/4AAAAABsQOgQAAAAAAAAAA///+AAAAf/8AAAAAAAAAQIAAAAAAAAAAf//8AAAAf/8AAAAAAADmAAAAAAAAAAAAf//4AAAA//8YAAAAAAXmAAAAAAAAAAAAP//8AAAA//84AAAAAA/3AAAAAAAAAAAAD//4AAAA//x4AAAAAB//AAAAAAAAAAAAD//4AAAAf/hwAAAAAH//gAAAAAAAAAAAD//wAAAAf/hwAAAAAf//wCAAAAAAAAAAD//AAAAAf/hwAAAAA///4AAAAAAAAAAAD/+AAAAAP/BgAAAAA///8AAAAAAAAAAAD/8AAAAAP/AAAAAAAf//8AAAAAAAAAAAD/8AAAAAH+AAAAAAAf//8AAAAAAAAAAAD/4AAAAAH8AAAAAAAf//8AAAAAAAAAAAD/wAAAAAH4AAAAAAAfh/4AAAAAAAAAAAH/gAAAAACAAAAAAAAMA/4AIAAAAAAAAAH/AAAAAAAAAAAAAAAAAPwAEAAAAAAAAAH+AAAAAAAAAAAAAAAAAHgAGAAAAAAAAAP4AAAAAAAAAAAAAAAAAAAAEAAAAAAAAAPwAAAAAAAAAAAAAAAAABgAYAAAAAAAAAPgAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAPAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAPgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAPCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAHgADA/5//AAAAAAAAAAAAAwAAAAAAAAj//g//////+AAAAAAAAAAAH4AAAAAH/////n///////+AAAAAAABwAP8AAAB////////////////gAAAB//B///8AAAH////////////////AAAA///////gAAD////////////////8AAA///////wADB/////////////////8AAGH//////gEPh/////////////////wAAAP///////8fP/////////////////wAAAP////////////////////////////g////////////////////////////////////////////////////////////////////////////////////////////////");
  function land(u, v) {
    var x = Math.floor(u * MW) % MW, y = Math.floor(v * MH);
    if (x < 0) x += MW;
    if (y < 0) y = 0; else if (y >= MH) y = MH - 1;
    var i = y * MW + x;
    return (maskBits[i >> 3] >> (7 - (i & 7))) & 1;
  }

  // ---------- Bruit pour la nébuleuse et les cratères ----------
  function hash(x, y) {
    var h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(ix, iy), b = hash(ix + 1, iy), d = hash(ix, iy + 1), e = hash(ix + 1, iy + 1);
    return a + (b - a) * fx + (d - a) * fy + (a - b - d + e) * fx * fy;
  }
  function fbm(x, y) { return 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.1, y * 2.1) + 0.15 * vnoise(x * 4.3, y * 4.3); }

  // Lumière : en haut à gauche, devant
  var LX = -0.55, LY = 0.5, LZ = 0.67;
  (function () { var n = Math.hypot(LX, LY, LZ); LX /= n; LY /= n; LZ /= n; })();

  // ---------- État ----------
  var W = 0, H = 0, img = null, buf = null, bg = null, mask = null, stars = [];
  var layout = null, time = 0, last = 0, running = false, visible = true, paused = false;
  var mx = 0, my = 0, tx = 0, ty = 0;      // souris lissée / cible, entre -1 et 1
  var shoot = null, nextShoot = 4, earth = null;

  function resize() {
    var r = hero.getBoundingClientRect();
    W = Math.max(40, Math.ceil(r.width / PIX));
    H = Math.max(40, Math.ceil(r.height / PIX));
    canvas.width = W; canvas.height = H;
    canvas.style.width = W * PIX + "px";
    canvas.style.height = H * PIX + "px";
    img = ctx.createImageData(W, H);
    buf = new Uint32Array(img.data.buffer);
    mask = new Uint8Array(W * H);
    // Nébuleuse sombre (calculée une fois par taille)
    bg = new Uint32Array(W * H);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var n = fbm(x * 0.035, y * 0.05), cloud = Math.max(0, (n - 0.48) * 2.4);
      var l = 0.08 + 0.22 * (y / H) + cloud * 0.6;
      bg[y * W + x] = shade(NEBULA, l > 1 ? 1 : l, x, y);
    }
    // Étoiles sur trois profondeurs
    stars = [];
    var count = Math.round(W * H / 150);
    for (var i = 0; i < count; i++) {
      var d = i % 3 === 0 ? 1 : i % 3 === 1 ? 0.55 : 0.25;
      stars.push({ x: hash(i, 7) * W, y: hash(i, 13) * H, d: d, ph: hash(i, 29) * 6.28, f: 0.6 + hash(i, 31) * 2.2,
                   big: d === 1 && hash(i, 41) < 0.06, warm: hash(i, 53) < 0.15 });
    }
    // Placement selon le format : paysage (bureau) ou portrait (téléphone)
    var wide = W > H * 0.95;
    layout = wide ? {
      ex: W * 0.80, ey: H * 0.92, er: H * 0.46,
      ax: W * 0.585, ay: H * 0.36, as: H * 0.075,
      gx: W * 0.93, gy: H * 0.20, gr: H * 0.075
    } : {
      ex: W * 0.72, ey: H + W * 0.12, er: W * 0.6,
      ax: W * 0.25, ay: H - W * 0.5, as: W * 0.085,
      gx: W * 0.84, gy: H - W * 0.95, gr: W * 0.07
    };
    // Géante gazeuse : presque immobile, dessinée une fois par taille
    var gs = Math.ceil(layout.gr * 2.2 * 2) + 4;
    giantSprite = makeSprite(gs, gs);
    drawInto(giantSprite, function () { drawGiant(gs / 2, gs / 2, layout.gr); });
    // Astronaute : redessiné une trame sur deux (12 images/s, rythme courant en pixel art)
    var as = Math.ceil(2 * 1.95 * layout.as) + 4;
    astroSprite = makeSprite(as, as);
    astroTick = 0;
    earth = null;
  }

  // ---------- Sprites : dessiner hors écran, puis poser l'image à chaque trame ----------
  // Le pixel 0 est transparent (une couleur opaque n'est jamais 0).
  function makeSprite(w, h) { return { w: w, h: h, buf: new Uint32Array(w * h), mask: new Uint8Array(w * h) }; }
  function drawInto(sp, fn) {
    var b = buf, w = W, h = H, m = mask;
    buf = sp.buf; W = sp.w; H = sp.h; mask = sp.mask;
    sp.buf.fill(0);
    fn();
    buf = b; W = w; H = h; mask = m;
  }
  function blit(sp, x0, y0) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    for (var j = 0; j < sp.h; j++) {
      var y = y0 + j;
      if (y < 0 || y >= H) continue;
      for (var i = 0; i < sp.w; i++) {
        var col = sp.buf[j * sp.w + i], x = x0 + i;
        if (col && x >= 0 && x < W) buf[y * W + x] = col;
      }
    }
  }
  var giantSprite = null, astroSprite = null, astroTick = 0;

  function put(x, y, col) {
    x |= 0; y |= 0;
    if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = col;
  }

  // ---------- Étoiles et étoile filante ----------
  function drawStars(dt) {
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      s.x -= dt * 1.6 * s.d;
      if (s.x < -2) s.x += W + 4;
      var x = s.x + mx * 3 * s.d, y = s.y + my * 2 * s.d;
      var tw = Math.sin(time * s.f + s.ph);
      if (s.d < 0.5) { put(x, y, STAR_FAR[tw > 0.6 ? 2 : tw > -0.3 ? 1 : 0]); continue; }
      var col = s.warm ? STAR_WARM : STAR_NEAR[tw > 0.5 ? 2 : tw > -0.4 ? 1 : 0];
      put(x, y, col);
      if (s.big && tw > 0.2) { put(x - 1, y, STAR_NEAR[0]); put(x + 1, y, STAR_NEAR[0]); put(x, y - 1, STAR_NEAR[0]); put(x, y + 1, STAR_NEAR[0]); }
    }
  }
  function drawShootingStar(dt) {
    if (!shoot) {
      nextShoot -= dt;
      if (nextShoot <= 0) {
        shoot = { x: W * (0.35 + Math.random() * 0.6), y: H * Math.random() * 0.35, life: 0 };
        nextShoot = 6 + Math.random() * 7;
      }
      return;
    }
    shoot.life += dt;
    var t = shoot.life, hx = shoot.x - t * 70, hy = shoot.y + t * 28;
    for (var k = 0; k < 9; k++) put(hx + k * 2.5, hy - k, TRAIL[k < 2 ? 0 : k < 5 ? 1 : 2]);
    if (t > 0.9) shoot = null;
  }

  // ---------- Sphère générique : appelle fn(nx, ny, nz, x, y) pour chaque pixel ----------
  function sphere(cx, cy, r, fn) {
    var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r));
    var y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r));
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var dx = (x + 0.5 - cx) / r, dy = (y + 0.5 - cy) / r, d2 = dx * dx + dy * dy;
      if (d2 > 1) continue;
      var col = fn(dx, -dy, Math.sqrt(1 - d2), x, y);
      if (col) buf[y * W + x] = col;
    }
  }

  // ---------- Terre, Lubumbashi et ses signaux ----------
  var TILT = 0.38, VIEW = 0.55, CV = Math.cos(0.55), SV = Math.sin(0.55), LAT_L = -11.66 * Math.PI / 180, LON_L = 27.48 * Math.PI / 180;
  // La lumière ne tourne pas avec la Terre : latitude, longitude de base et éclairage
  // de chaque pixel ne dépendent que du rayon. On les calcule une fois par taille.
  function buildEarth(r) {
    var R = Math.ceil(r) + 2, n = 0, ct = Math.cos(TILT), st = Math.sin(TILT);
    var cap = (2 * R + 1) * (2 * R + 1);
    var ox = new Int16Array(cap), oy = new Int16Array(cap), u0 = new Float32Array(cap), row = new Int16Array(cap), lit = new Float32Array(cap), kind = new Uint8Array(cap);
    for (var y = -R; y <= R; y++) for (var x = -R; x <= R; x++) {
      var dx = (x + 0.5) / r, dy = (y + 0.5) / r, d2 = dx * dx + dy * dy, d = Math.sqrt(d2) * r;
      if (d2 <= 1) {
        var nx = dx, ny = -dy, nz = Math.sqrt(1 - d2);
        var vy = ny * CV - nz * SV, vz = ny * SV + nz * CV;          // regard depuis le sud
        var px = nx * ct + vy * st, py = -nx * st + vy * ct;          // retire l'inclinaison de l'axe
        var lat = Math.asin(py > 1 ? 1 : py < -1 ? -1 : py), lon = Math.atan2(px, vz);
        var lam = nx * LX + ny * LY + nz * LZ, l = lam > 0 ? 0.22 + lam * 0.85 : 0.18 + lam * 0.4;
        var v = 0.5 - lat / Math.PI, ry = Math.floor(v * MH);
        ox[n] = x; oy[n] = y; u0[n] = lon / 6.283185 + 0.5; row[n] = ry < 0 ? 0 : ry >= MH ? MH - 1 : ry;
        lit[n] = l < 0 ? 0 : l > 1 ? 1 : l; kind[n] = 0; n++;
      } else if (d < r + 1.4 && (dx * LX - dy * LY) / Math.sqrt(d2) > -0.1) {
        ox[n] = x; oy[n] = y; kind[n] = 1; n++;                      // atmosphère côté éclairé
      }
    }
    earth = { r: r, n: n, ox: ox, oy: oy, u0: u0, row: row, lit: lit, kind: kind };
  }
  function drawEarth(cx, cy, r) {
    var rot = 0.35 + time * 0.07, ct = Math.cos(TILT), st = Math.sin(TILT);
    if (!earth || earth.r !== r) buildEarth(r);
    var icx = Math.round(cx), icy = Math.round(cy), du = rot / 6.283185, E = earth;
    for (var k = 0; k < E.n; k++) {
      var x = icx + E.ox[k], y = icy + E.oy[k];
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      if (E.kind[k]) { buf[y * W + x] = ATMO; continue; }
      var u = E.u0[k] + du; u -= Math.floor(u);
      var i = E.row[k] * MW + Math.floor(u * MW) % MW;
      buf[y * W + x] = shade((maskBits[i >> 3] >> (7 - (i & 7))) & 1 ? LAND : OCEAN, E.lit[k], x, y);
    }
    cx = icx; cy = icy;
    // Lubumbashi : position du point sur la sphère tournante
    var lv = LON_L - rot, tx3 = Math.cos(LAT_L) * Math.sin(lv), ty3 = Math.sin(LAT_L), tz3 = Math.cos(LAT_L) * Math.cos(lv);
    var nx = tx3 * ct - ty3 * st, vy = tx3 * st + ty3 * ct;
    var ny = vy * CV + tz3 * SV, nz = -vy * SV + tz3 * CV;            // inverse du regard depuis le sud
    if (nz > 0.08) {
      var px2 = cx + nx * r, py2 = cy - ny * r;
      var blink = Math.sin(time * 6) > 0 ? CITY_HI : CITY;
      put(px2, py2, blink); put(px2 + 1, py2, CITY); put(px2, py2 + 1, CITY); put(px2 + 1, py2 + 1, CITY);
      // Signaux d'alerte qui partent de la ville (clin d'œil à Alerte Géo)
      for (var k = 0; k < 2; k++) {
        var ph = ((time + k * 0.9) % 1.8) / 1.8, rad = 2 + ph * r * 0.45;
        var steps = Math.max(12, Math.round(rad * 6));
        for (var a = 0; a < steps; a++) {
          var ang = a / steps * 6.283185, sx = px2 + 0.5 + Math.cos(ang) * rad, sy = py2 + 0.5 + Math.sin(ang) * rad * 0.8;
          if (ph < 0.75 && (ph < 0.45 || a % 2 === 0)) put(sx, sy, RING_SIG[ph < 0.45 ? 0 : 1]);
        }
      }
    }
  }

  function drawMoon(cx, cy, r) {
    sphere(cx, cy, r, function (nx, ny, nz, x, y) {
      var lam = nx * LX + ny * LY + nz * LZ;
      var crater = vnoise(nx * 3.2 + 9, ny * 3.2 + nz * 2) > 0.62 ? -0.18 : 0;
      var l = 0.12 + Math.max(lam, 0) * 0.85 + crater;
      return shade(MOON, l < 0 ? 0 : l > 1 ? 1 : l, x, y);
    });
  }

  // ---------- Géante gazeuse à anneaux ----------
  function drawGiant(cx, cy, r) {
    var ra = -0.42, ca = Math.cos(ra), sa = Math.sin(ra), k = 0.3, rin = 1.4, rout = 2.15;
    function ring(front) {
      var R = r * rout + 1;
      for (var y = Math.max(0, Math.floor(cy - R)); y <= Math.min(H - 1, Math.ceil(cy + R)); y++)
        for (var x = Math.max(0, Math.floor(cx - R)); x <= Math.min(W - 1, Math.ceil(cx + R)); x++) {
          var dx = (x + 0.5 - cx) / r, dy = (y + 0.5 - cy) / r;
          var qx = dx * ca + dy * sa, qy = -dx * sa + dy * ca;
          if ((qy >= 0) !== front) continue;
          var d = Math.sqrt(qx * qx + (qy / k) * (qy / k));
          if (d < rin || d > rout) continue;
          var band = Math.sin(d * 9) * 0.5 + 0.5;
          buf[y * W + x] = shade(GIANT_RING, 0.2 + band * 0.6 + (qx < 0 ? 0.15 : -0.1), x, y);
        }
    }
    ring(false);
    var spin = 0.8;
    sphere(cx, cy, r, function (nx, ny, nz, x, y) {
      var lat = Math.asin(ny * ca - nx * sa), lon = Math.atan2(nx, nz) + spin;
      var band = Math.sin(lat * 9 + vnoise(lon * 1.5 + 4, lat * 4) * 2.2) * 0.5 + 0.5;
      var lam = nx * LX + ny * LY + nz * LZ;
      var l = 0.08 + Math.max(lam, 0) * 0.7 + band * 0.22;
      return shade(GIANT, l > 1 ? 1 : l, x, y);
    });
    ring(true);
  }

  // ---------- Astronaute (formes 3D, ray marching) ----------
  var mat = 0;   // 0 combinaison, 1 blanc, 2 casque, 3 voyant
  function len3(x, y, z) { return Math.sqrt(x * x + y * y + z * z); }
  function capsule(px, py, pz, ax, ay, az, bx, by, bz, r) {
    var pax = px - ax, pay = py - ay, paz = pz - az, bax = bx - ax, bay = by - ay, baz = bz - az;
    var h = (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz);
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    return len3(pax - bax * h, pay - bay * h, paz - baz * h) - r;
  }
  function rbox(px, py, pz, cx, cy, cz, hx, hy, hz, r) {
    var qx = Math.abs(px - cx) - hx + r, qy = Math.abs(py - cy) - hy + r, qz = Math.abs(pz - cz) - hz + r;
    return len3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
  }
  var wave = 0, sway = 0;
  function sdf(x, y, z) {
    var d, best;
    best = len3(x, y - 1.08, z) - 0.56; mat = 2;                                        // casque
    d = rbox(x, y, z, 0, 0.28, 0, 0.42, 0.46, 0.3, 0.14); if (d < best) { best = d; mat = 0; }      // torse
    d = rbox(x, y, z, 0, 0.32, -0.4, 0.36, 0.4, 0.14, 0.06); if (d < best) { best = d; mat = 1; }   // sac à dos
    // Chaque groupe n'est évalué que si le point est assez près de sa sphère englobante
    var hy = 0.62 + wave * 0.28;
    if (len3(x - 0.7, y - 0.62, z - 0.1) - 0.62 < best) {                                    // bras qui salue
      d = capsule(x, y, z, 0.46, 0.58, 0, 0.88, hy, 0.18, 0.15); if (d < best) { best = d; mat = 0; }
      d = len3(x - 0.92, y - hy - 0.05, z - 0.2) - 0.18; if (d < best) { best = d; mat = 1; }
    }
    if (len3(x + 0.66, y - 0.3, z - 0.1) - 0.6 < best) {                                     // bras au repos
      d = capsule(x, y, z, -0.46, 0.58, 0, -0.82, 0.02, 0.16, 0.15); if (d < best) { best = d; mat = 0; }
      d = len3(x + 0.86, y + 0.04, z - 0.18) - 0.18; if (d < best) { best = d; mat = 1; }
    }
    if (len3(x, y + 0.62, z) - 0.78 < best) {                                                // jambes et bottes
      d = capsule(x, y, z, 0.2, -0.2, 0, 0.26 + sway, -0.92, 0.05, 0.17); if (d < best) { best = d; mat = 0; }
      d = capsule(x, y, z, -0.2, -0.2, 0, -0.3 - sway, -0.88, -0.05, 0.17); if (d < best) { best = d; mat = 0; }
      d = len3(x - 0.27 - sway, y + 1.02, z - 0.08) - 0.2; if (d < best) { best = d; mat = 1; }
      d = len3(x + 0.31 + sway, y + 0.98, z + 0.02) - 0.2; if (d < best) { best = d; mat = 1; }
    }
    if (len3(x - 0.27, y - 1.72, z + 0.12) - 0.28 < best) {                                 // antenne et voyant
      d = capsule(x, y, z, 0.22, 1.5, -0.12, 0.3, 1.86, -0.12, 0.035); if (d < best) { best = d; mat = 1; }
      d = len3(x - 0.3, y - 1.9, z + 0.12) - 0.07; if (d < best) { best = d; mat = 3; }
    }
    return best;
  }

  function drawAstronaut(cx, cy, s) {
    wave = Math.sin(time * 3.2); sway = Math.sin(time * 1.3) * 0.07;
    var yaw = time * 0.35 + mx * 0.6, pitch = Math.sin(time * 0.5) * 0.18 - my * 0.35, roll = Math.sin(time * 0.37) * 0.22;
    var cy_ = Math.cos(yaw), sy_ = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    // R = Ry(yaw) * Rx(pitch) * Rz(roll) : du repère local vers le monde
    var r00 = cy_ * cr + sy_ * sp * sr, r01 = -cy_ * sr + sy_ * sp * cr, r02 = sy_ * cp;
    var r10 = cp * sr, r11 = cp * cr, r12 = -sp;
    var r20 = -sy_ * cr + cy_ * sp * sr, r21 = sy_ * sr + cy_ * sp * cr, r22 = cy_ * cp;
    var bob = Math.sin(time * 0.9) * 0.12;
    // Sphère englobante (centre local 0, 0.45, 0 ; rayon 1.75)
    var bcx = r01 * 0.45, bcy = r11 * 0.45 + bob, bcz = r21 * 0.45, BR = 1.75;
    var x0 = Math.max(0, Math.floor(cx + (bcx - BR) * s)), x1 = Math.min(W - 1, Math.ceil(cx + (bcx + BR) * s));
    var y0 = Math.max(0, Math.floor(cy - (bcy + BR) * s)), y1 = Math.min(H - 1, Math.ceil(cy - (bcy - BR) * s));
    if (x0 > x1 || y0 > y1) return;
    for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) mask[yy * W + xx] = 0;
    // Rayon (direction -z dans le monde) exprimé dans le repère local : R^T * (0,0,-1)
    var dx = -r20, dy = -r21, dz = -r22;
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var wx = (x + 0.5 - cx) / s, wy = -(y + 0.5 - cy) / s - bob;
      var ex = wx - bcx, ey = wy - (bcy - bob), e2 = ex * ex + ey * ey;
      if (e2 > BR * BR) continue;
      var t = 4 - bcz - Math.sqrt(BR * BR - e2), tmax = t + 2 * BR, hit = false;
      var ox = r00 * wx + r10 * wy + r20 * 4, oy = r01 * wx + r11 * wy + r21 * 4, oz = r02 * wx + r12 * wy + r22 * 4;
      var px, py, pz, dist;
      for (var i = 0; i < 28 && t < tmax; i++) {
        px = ox + dx * t; py = oy + dy * t; pz = oz + dz * t;
        dist = sdf(px, py, pz);
        if (dist < 0.008) { hit = true; break; }
        t += dist;
      }
      if (!hit) continue;
      var m = mat, e = 0.01;
      var a1 = sdf(px + e, py - e, pz - e), a2 = sdf(px - e, py - e, pz + e), a3 = sdf(px - e, py + e, pz - e), a4 = sdf(px + e, py + e, pz + e);
      var nlx = a1 - a2 - a3 + a4, nly = -a1 - a2 + a3 + a4, nlz = -a1 + a2 - a3 + a4, nl = len3(nlx, nly, nlz) || 1;
      nlx /= nl; nly /= nl; nlz /= nl;
      var nwx = r00 * nlx + r01 * nly + r02 * nlz, nwy = r10 * nlx + r11 * nly + r12 * nlz, nwz = r20 * nlx + r21 * nly + r22 * nlz;
      var lam = nwx * LX + nwy * LY + nwz * LZ, l = 0.2 + Math.max(lam, 0) * 0.85;
      var col;
      if (m === 2) {
        // Visière : la face avant du casque (normale locale vers l'avant)
        if (nlz > 0.42 && nly > -0.45 && nly < 0.62) {
          var hl = nwx * (LX) + nwy * (LY) + nwz * (LZ + 1);
          col = hl > 1.55 ? GLINT : shade(VISOR, 0.15 + Math.max(lam, 0) * 0.7, x, y);
        } else col = shade(WHITE, l > 1 ? 1 : l, x, y);
      } else if (m === 3) col = Math.sin(time * 4) > 0 ? LED_ON : LED_OFF;
      else col = shade(m === 0 ? SUIT : WHITE, l > 1 ? 1 : l, x, y);
      buf[y * W + x] = col; mask[y * W + x] = 1;
    }
    // Contour d'un pixel, comme en pixel art
    for (var oy2 = Math.max(1, y0 - 1); oy2 <= Math.min(H - 2, y1 + 1); oy2++)
      for (var ox2 = Math.max(1, x0 - 1); ox2 <= Math.min(W - 2, x1 + 1); ox2++) {
        var idx = oy2 * W + ox2;
        if (mask[idx]) continue;
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - W] || mask[idx + W]) buf[idx] = OUTLINE;
      }
    for (var yy2 = y0; yy2 <= y1; yy2++) for (var xx2 = x0; xx2 <= x1; xx2++) mask[yy2 * W + xx2] = 0;
  }

  // ---------- Image complète ----------
  function frame(dt) {
    mx += (tx - mx) * Math.min(1, dt * 3);
    my += (ty - my) * Math.min(1, dt * 3);
    buf.set(bg);
    drawStars(dt);
    if (!reduced) drawShootingStar(dt);
    var L = layout;
    blit(giantSprite, L.gx + mx * 2 - giantSprite.w / 2, L.gy + my * 1.5 - giantSprite.h / 2);
    var ea = time * 0.22, ex = L.ex + mx * 4, ey = L.ey + my * 3;
    var mxo = ex + Math.cos(ea) * L.er * 1.35, myo = ey - L.er * 0.62 + Math.sin(ea) * L.er * 0.22, mr = Math.max(3, L.er * 0.13);
    var moonFront = Math.sin(ea) > 0;
    if (!moonFront) drawMoon(mxo, myo, mr);
    drawEarth(ex, ey, L.er);
    if (moonFront) drawMoon(mxo, myo, mr);
    if (astroTick++ % 2 === 0) drawInto(astroSprite, function () { drawAstronaut(astroSprite.w / 2, astroSprite.h / 2, L.as); });
    blit(astroSprite, L.ax + mx * 7 - astroSprite.w / 2, L.ay + my * 5 - astroSprite.h / 2);
    ctx.putImageData(img, 0, 0);
  }

  function loop(now) {
    if (!running) return;
    requestAnimationFrame(loop);
    var dt = (now - last) / 1000;
    if (dt < 1 / FPS - 0.002) return;
    last = now;
    if (dt > 0.1) dt = 0.1;
    time += dt;
    frame(dt);
  }
  function start() {
    if (running || reduced || paused || !visible || document.hidden) return;
    running = true; last = performance.now();
    requestAnimationFrame(loop);
  }
  function stop() { running = false; }

  // ---------- Démarrage ----------
  resize();
  time = 4;                         // image de départ : l'Afrique face à nous
  frame(0);
  canvas.classList.add("is-ready");

  if (reduced) {
    if (pauseBtn) pauseBtn.hidden = true;   // rien ne bouge : pas de bouton
  } else {
    try { paused = localStorage.getItem("espace-pause") === "1"; } catch (e) { paused = false; }
    if (pauseBtn) {
      var setBtn = function () {
        pauseBtn.setAttribute("aria-pressed", String(paused));
        pauseBtn.querySelector(".label").textContent = paused ? "Relancer l’animation" : "Mettre l’animation en pause";
        pauseBtn.querySelector("i").className = paused ? "lni lni-play" : "lni lni-pause";
      };
      setBtn();
      pauseBtn.addEventListener("click", function () {
        paused = !paused;
        try { localStorage.setItem("espace-pause", paused ? "1" : "0"); } catch (e) {}
        setBtn();
        if (paused) stop(); else start();
      });
    }
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
    window.addEventListener("deviceorientation", function (e) {
      if (e.gamma == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30));
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
    start();
  }

  var rt = null;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { resize(); frame(0); }, 150);
  });
})();
