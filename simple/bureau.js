// Le bureau de David devant Lubumbashi. L'heure du visiteur fait la lumière, ce qu'il lit fait la scène.
// Tout est dessiné sur la grille de 144 pixels de l'avatar, sans bibliothèque.
const cadre = document.querySelector('.fenetre'), rebord = document.querySelector('.rebord'), astre = document.querySelector('.astre'), racine = document.documentElement;
const toile = document.createElement('canvas'), vue = toile.getContext('2d'), calque = document.createElement('canvas').getContext('2d'), forme = document.createElement('canvas').getContext('2d'), avant = document.createElement('canvas').getContext('2d'), planche = rebord.getContext('2d'), trame = document.createElement('canvas').getContext('2d');
const calme = matchMedia('(prefers-reduced-motion: reduce)'), sombre = matchMedia('(prefers-color-scheme: dark)'), etapes = [...document.querySelectorAll('[data-scene]')];
const image = src => { const i = new Image(); i.src = src; return i; };
const bureau = image('bureau.png'), face = image('../assets/galaxie/david.png');
let x = vue, large = 144, gauche = 0, haut = 0, scene = 'accueil', debut = 0, derniere = 0, actif = 0, vapeur = 0, saut = 0, regard = 0, fondu = 0;
// Sur un écran étroit, le texte occupe le ciel au-dessus de David : le décor se resserre, et le texte s'efface dans une brume (lignes 24 à 30)
const BRUME = 24, BAS = 132; let debout = false, ax = 102, ay = 0, largeurVue = 0, hauteurVue = 0;

/* ---------- Quatre lumières ---------- */
const ORDRE = ['matin', 'jour', 'soir', 'nuit'];
const LUMIERES = {
  matin: { dire: 'le matin', vers: 'Passer au matin', ciel: ['#bfd2f5', '#dbd2f0', '#f5d3e0', '#ffdccf', '#fff0d8'], y: 40, soleil: ['#ffb65e', '#ffd597'], nuage: ['#fff6f3', '#f3d6e2'], loin: '#efcddb', terril: ['#a98fbd', '#c6abd0'], cheminee: ['#c98167', '#eba98f'], ville: ['#c9aedd', '#b79bd2', '#9179b8'], vitre: '#fff3da', arbre: ['#8f6fd6', '#b095ee'], piece: '#ffeae4', david: '#fff4f0', trait: '#0c5f6b', alerte: '#c9183a', encre: '#1b1733' },
  jour: { dire: 'en journée', vers: 'Passer à la journée', ciel: ['#8ad4ec', '#a8e0f0', '#c6ecf2', '#e0f5ef', '#f3f9ea'], y: 26, soleil: ['#ffd257', '#ffe99c'], nuage: ['#ffffff', '#dff1f6'], loin: '#c9e9dc', terril: ['#8d86b3', '#a49dc8'], cheminee: ['#c98167', '#e0a088'], ville: ['#b9a5dc', '#a38fce', '#8472b3'], vitre: '#f4efff', arbre: ['#8f6fd6', '#a98bea'], piece: '', david: '', trait: '#0c6f66', alerte: '#d8213f', encre: '#1b1733' },
  soir: { dire: 'le soir', vers: 'Passer au soir', ciel: ['#b0a9e6', '#d3abe0', '#f3b0c9', '#ffbda3', '#ffdba3'], y: 42, soleil: ['#ff7f66', '#ffa583'], nuage: ['#ffe0d6', '#efa9bd'], loin: '#e9a0a8', terril: ['#7f669f', '#9f80b6'], cheminee: ['#a85c5f', '#d0807a'], ville: ['#9a80c4', '#856ab2', '#624e91'], vitre: '#ffe7a6', arbre: ['#6f4fb5', '#8d6dd0'], piece: '#f0c4cc', david: '#fbe2e2', trait: '#1d4c78', alerte: '#b3102f', encre: '#1b1733', lampe: true },
  nuit: { dire: 'la nuit', vers: 'Passer à la nuit', ciel: ['#17173d', '#201f4f', '#2b2964', '#3a3277', '#4b3b87'], y: 27, lune: ['#fff1c9', '#ecd8a4'], etoile: ['#e9e4ff', '#4d4a8c'], nuage: ['#38357a', '#302d6b'], loin: '#312b6a', terril: ['#332c66', '#3f3779'], cheminee: ['#553a68', '#6d4b7c'], ville: ['#2f2a63', '#27235a', '#463f86'], vitre: '#ffd98a', arbre: ['#3f2f7c', '#523f96'], piece: '#6c62ac', david: '#d9cdf4', trait: '#8ff5e6', alerte: '#ff7d8c', encre: '#acfff1', lampe: true }
};
let M = LUMIERES[racine.dataset.moment];
const melange = (p, q, v) => '#' + [1, 3, 5].map(i => Math.round(parseInt(p.slice(i, i + 2), 16) * (1 - v) + parseInt(q.slice(i, i + 2), 16) * v).toString(16).padStart(2, '0')).join('');
for (const l of Object.values(LUMIERES)) l.bandes = Array.from({ length: 13 }, (_, i) => { const v = i / 12 * 4, k = Math.min(3, Math.floor(v)); return melange(l.ciel[k], l.ciel[k + 1], v - k); });

const r = (c, a, b, l, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), l, h); };
const entre = (u, a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
const LETTRES = { A: '757555', B: '656556', C: '744447', E: '744747', I: '722227', J: '111157', M: '577555', R: '756555', U: '555557', V: '555552', '!': '222202', H: '557555', T: '722222', S: '747117', O: '755557', N: '755555', 0: '755557', 1: '262227', 2: '717447', 4: '557111' };
// Lettres de 3 × 6 pixels, chaque chiffre décrit une ligne
function ecrire(texte, a, b, c) { for (const l of texte) { [...(LETTRES[l] || '')].forEach((n, j) => { for (let i = 0; i < 3; i++) if (n & (4 >> i)) r(c, a + i, b + j, 1, 1); }); a += 4; } }
function dessin(lignes, couleurs, a, b, e = 1, miroir = false) { lignes.forEach((l, j) => [...l].forEach((p, i) => { if (couleurs[p]) r(couleurs[p], a + (miroir ? l.length - 1 - i : i) * e, b + j * e, Math.ceil(e), Math.ceil(e)); })); }
const coche = (a, b, c) => { r(c, a, b + 2, 1, 2); r(c, a + 1, b + 3, 1, 2); r(c, a + 2, b + 2, 1, 2); r(c, a + 3, b + 1, 1, 2); r(c, a + 4, b, 1, 2); };

/* ---------- Dehors ---------- */
const NUAGES = [[20, -26, 1.1], [96, -12, .8], [150, 12, 1.4], [58, 6, .6], [210, -34, 1], [270, 20, .7]], NUAGES_HAUTS = [[20, -104, 1], [130, -72, .7]];
const VITRES = [[17, 44], [21, 44], [17, 49], [80, 54], [83, 54], [98, 48], [101, 48], [104, 52], [98, 55], [110, 50], [125, 59], [128, 59], [125, 72], [128, 72], [125, 78]], VITRES_LARGE = [[153, 65], [158, 65], [153, 71], [158, 77], [169, 78], [175, 78], [181, 78], [169, 85], [187, 85]];
function dehors(t, coupure) {
  const H = 102 + haut, tout = gauche + large, [v1, v2, v3] = M.ville, vitre = coupure && M.lune ? v1 : M.vitre;
  for (let j = 0; j < H; j++) r(M.bandes[Math.floor(j / H * 13)], -gauche, j - haut, tout, 1);
  if (M.etoile) for (let i = 0; i < 90; i++) { const a = (i * 89 + i * i * 7) % tout - gauche, b = (i * 53 + i * i * 3) % Math.max(20, H - 34) - haut; if (Math.hypot(a - ax, b - ay) > 17 && (a > 2 || b + haut < 24) && (i % 9 || Math.sin(t * 1.3 + i) > -.4)) r(M.etoile[a < 4 || debout && b < BRUME || i % 3 ? 1 : 0], a, b, 1, 1); }
  if (M.lune) { for (let j = -13; j <= 13; j++) { const l = Math.round(Math.sqrt(13.5 * 13.5 - j * j)); r(M.lune[0], ax - l, ay + j, l * 2, 1); } for (const [a, b, l, h] of [[-7, -5, 5, 4], [2, 2, 6, 5], [-4, 6, 3, 2], [4, -8, 3, 2]]) r(M.lune[1], ax + a, ay + b, l, h); }
  else { for (let j = -23; j <= 23; j++) { const l = Math.round(Math.sqrt(23.5 * 23.5 - j * j)); r(M.soleil[0], ax - l, ay + j, l * 2, 1); } for (const [b, l] of [[-2, 44], [3, 42], [8, 36]]) r(M.soleil[1], ax + 1 - l / 2, ay + b, l, b > 3 ? 2 : 1); }
  for (const [a, b, v] of debout ? [...NUAGES, ...NUAGES_HAUTS] : NUAGES) { const n = (a + t * v) % (tout + 40) - 30 - gauche; x.globalAlpha = debout ? b < BRUME ? .35 : 1 : .3 + .7 * entre(n, -50, 0); r(M.nuage[0], n, b + 3, 26, 3); r(M.nuage[0], n + 5, b, 11, 3); r(M.nuage[0], n + 9, b - 2, 5, 2); r(M.nuage[1], n + 3, b + 6, 20, 1); } x.globalAlpha = 1;
  // Les collines au loin, le terril et la cheminée de Lubumbashi, puis la ville
  for (let i = -gauche; i < 15; i++) { const h = Math.round(8 + 3 * Math.sin(i * .07) + 2 * Math.sin(i * .19 + 1)); r(M.loin, i, 102 - h, 1, h); }
  const mont = debout ? 34 : 24, tour = debout ? 33 : 12;
  for (let j = 0; j < 102 - mont; j++) { const l = Math.min(j, 30); r(M.terril[0], 46 - l * .9, mont + j, l * 1.9 + 3, 1); r(M.terril[1], 46 - l * .9, mont + j, l * .7 + 1, 1); }
  r(M.cheminee[0], 54, tour, 4, 102 - tour); r(M.cheminee[1], 54, tour, 1, 102 - tour); r(M.nuage[0], 54, tour + 3, 4, 2); r(M.nuage[0], 54, tour + 8, 4, 2);
  r(v1, 15, 40, 10, 62); r(v3, 18, 35, 1, 5); r(v1, 78, 51, 10, 51); r(v3, 81, 45, 1, 6);
  r(v2, 88, 47, 8, 55); r(v2, 96, 45, 19, 57); r(v3, 99, 40, 1, 5); r(v3, 108, 41, 1, 4); r(v1, 123, 55, 10, 47); r(v3, 126, 50, 1, 5);
  for (const [a, b] of VITRES) r(vitre, a, b, 2, 1);
  // Un jacaranda au pied de l'immeuble
  r(v3, 133, 92, 1, 10); r(M.arbre[0], 128, 84, 10, 8); r(M.arbre[1], 130, 82, 6, 4); r(M.arbre[1], 127, 88, 4, 3);
  if (large > 150) { r(v1, 150, 60, 14, 42); r(v2, 164, 72, 30, 30); for (const [a, b] of VITRES_LARGE) r(vitre, a, b, 2, 1); }
}

/* ---------- La pièce prend la couleur du dehors ---------- */
function multiplier(c, couleur) {
  if (!couleur) return; const { width: l, height: h } = c.canvas; c.setTransform(1, 0, 0, 1, 0, 0); forme.clearRect(0, 0, l, h); forme.drawImage(c.canvas, 0, 0);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = couleur; c.fillRect(0, 0, l, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(forme.canvas, 0, 0, l, h, 0, 0, l, h); c.globalCompositeOperation = 'source-over';
}
function teinter(couleur, peint) {
  x = calque; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, calque.canvas.width, calque.canvas.height); x.setTransform(1, 0, 0, 1, gauche, haut); peint();
  multiplier(calque, couleur); x = vue; x.drawImage(calque.canvas, -gauche, -haut);
}
function objets() {
  // Une lampe, des livres et une plante grasse sur le bureau qui se prolonge sous le texte
  r('#8a152d', -15, 119, 10, 3); r('#c4213f', -15, 119, 10, 1); r('#2d3454', -11, 97, 2, 22); dessin(['....rrrr....', '...rrrrrr...', '..rrrrrrrr..', '.rrrrrrrrrr.', '.rrrrrrrrrr.', 'dddddddddddd'], { r: '#e0344f', d: '#a91a37' }, -16, 91);
  r('#d99a4e', -66, 121, 27, 2); r('#7b5cc0', -66, 117, 24, 4); r('#9a80d8', -66, 117, 24, 1); r('#2f8fe0', -63, 113, 20, 4); r('#fffdf7', -45, 114, 2, 2); r('#e0503f', -65, 109, 18, 4); r('#ffb0a0', -62, 110, 6, 1);
  r('#d99a4e', -35, 121, 10, 1); r('#fffdf7', -34, 114, 8, 7); r('#dcd3ea', -28, 114, 2, 7); dessin(['..g..g..', '.gg.gg.g', '.gggggg.', '..gGGg..'], { g: '#3f9e72', G: '#56b98a' }, -34, 110);
  if (large > 176) { r('#3f9e72', 158, 88, 3, 14); r('#56b98a', 152, 84, 7, 4); r('#56b98a', 161, 80, 7, 4); r('#3f9e72', 154, 92, 6, 3); r('#3f9e72', 161, 90, 7, 3); r('#56b98a', 157, 78, 4, 6); r('#e0503f', 153, 102, 13, 9); r('#b83a2c', 153, 102, 13, 2); r('#b83a2c', 155, 111, 9, 1); }
}
function eclairer() { r('#fff3c4', -14, 97, 8, 2); for (let j = 0; j < 24; j++) { const l = 10 + Math.floor(j / 2) * 2; r('rgba(255,210,120,.2)', -10 - l / 2, 99 + j, l, 1); } for (const [b, l, h] of [[115, 50, 9], [117, 62, 5]]) r('rgba(255,196,110,.22)', -10 - l / 2, b, l, h); }

/* ---------- L'étagère : des objets de 18 × 15 pixels, montrés en double sur l'écran ---------- */
const caisse = (a, b) => { r('#c98a45', a, b, 8, 6); r('#e8ad66', a, b, 8, 2); r('#fff3d6', a + 3, b, 2, 3); };
const cle = (a, c) => { r(c, a + 1, 0, 4, 1); r(c, a, 1, 2, 4); r(c, a + 4, 1, 2, 4); r(c, a + 1, 5, 4, 1); r(c, a + 2, 6, 2, 9); r(c, a + 4, 10, 2, 2); r(c, a + 4, 13, 2, 2); };
const livre = (c, dos, signe, a, b) => () => { r(c, 3, 0, 12, 15); r(dos, 3, 0, 2, 15); r('#fffdf7', 5, 12, 10, 2); r(dos, 3, 14, 12, 1); dessin(signe, { w: '#ffffff', s: '#ffd257' }, a, b); };
const OBJETS = {
  robot(u) { const p = Math.floor(u * 6) % 2; r('#1b1733', 4, 0, 10, 10); r('#acfff1', 5, 1, 8, 8); r('#1b1733', 7, 3, 1, 2); r('#1b1733', 10, 3, 1, 2); r('#1b1733', 6, 5, 1, 1); r('#1b1733', 11, 5, 1, 1); r('#1b1733', 7, 6, 4, 1); r('#9aa6c9', 8, 10, 2, 1); r('#ff586d', 2, 11, 14, 2); r('#1b1733', 3, 12, 4, 3); r('#1b1733', 11, 12, 4, 3); r('#9aa6c9', 4 + p, 13, 1, 1); r('#9aa6c9', 12 + p, 13, 1, 1); },
  stock(u) { const n = u ? Math.floor(u * 1.5) % 5 : 3; if (n > 0) caisse(1, 9); if (n > 1) caisse(9, 9); if (n > 2) caisse(5, 3); },
  dreamcode(u) { r('#4a5484', 1, 0, 16, 12); r('#fffdf7', 2, 1, 14, 10); ['#7b5cc0', '#17a673', '#ff586d'].forEach((c, i) => { const n = Math.round((3 + i * 2) * (u ? entre(u % 5, i * .5, i * .5 + 1) : 1)); r(c, 4 + i * 4, 10 - n, 3, n); }); r('#4a5484', 8, 12, 2, 2); r('#4a5484', 5, 14, 8, 1); },
  rsa(u) { const e = Math.floor(u) % 2; cle(e ? 10 : 2, '#f2b632'); cle(e ? 2 : 10, '#2fa890'); },
  aes(u) { const o = Math.floor(u) % 2 * 2; r('#8b97bd', 6, 0, 6, 2); r('#8b97bd', 4, 1, 2, 5); r('#8b97bd', 12, 1, 2, 5 - o); r('#6f50b8', 2, 6, 14, 9); r('#9a80d8', 2, 6, 14, 1); r('#1b1733', 8, 8, 2, 2); r('#1b1733', 8, 10, 2, 3); },
  diplome() { r('#a5622e', 0, 0, 18, 15); r('#d99a4e', 0, 0, 18, 1); r('#fffdf7', 2, 2, 14, 11); r('#9a93bd', 5, 4, 8, 1); r('#cfc9e0', 4, 6, 10, 1); r('#cfc9e0', 4, 8, 6, 1); r('#e0344f', 12, 8, 3, 3); r('#a91a37', 12, 11, 1, 2); r('#a91a37', 14, 11, 1, 2); },
  web: livre('#2f74c9', '#1f5299', ['wwwwwwww', 'wswswwww', 'wwwwwwww', 'w......w', 'w.www..w', 'w......w', 'wwwwwwww'], 6, 3),
  mobile: livre('#1f9a78', '#14705a', ['wwwwww', 'w....w', 'w....w', 'w....w', 'w....w', 'w....w', 'wwssww', 'wwwwww'], 7, 2),
  donnees: livre('#d9662b', '#a84817', ['.wwww.', 'wwwwww', 'w....w', 'wwwwww', 'w....w', '.wwww.'], 7, 3),
  serveurs: livre('#5b4bb0', '#41348a', ['wwwwww', 'wwwwsw', '......', 'wwwwww', 'wwwwsw'], 7, 4),
  ia: livre('#c42f5b', '#951d41', ['..wwww..', '.w.ss.w.', 'w.ssss.w', 'w.ssss.w', '.w.ss.w.', '..wwww..'], 6, 3)
};
const choix = { autres: 'robot', competences: 'diplome' }, objetsPoses = [...document.querySelectorAll('[data-objet]')];
function montrer(u) { raye(); const o = choix[scene], a = o === 'robot' ? Math.round(Math.sin(u * 1.6) * 7) : 0; x.save(); x.translate(78 + a, 64); x.scale(2, 2); OBJETS[o](u); x.restore(); }
function garnir() { for (const b of objetsPoses) { x = b.querySelector('canvas').getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 18, 15); OBJETS[b.dataset.objet](0); multiplier(x, M.david); } x = vue; }

/* ---------- L'écran : 52 × 34 pixels ---------- */
const fondEcran = c => r(c, 70, 62, 52, 34);
const raye = () => { for (let j = 0; j < 34; j++) r(j % 2 ? '#245167' : '#224359', 70, 62 + j, 52, 1); };
const MAISON = ['....pppppppp........', '...pPpPpPpPpp..bb...', '..rrrrrrrrrrrr.bb...', '.rrrrrrrrrrrrrrbb...', '..wwwwwwwwwwww.ss...', '..wjjwwddwwjjw.ss...', '..wjjwwddwwjjw.ss...', '..wwwwwddwwwww.ss...', '..wwwwwddwwwww.ss...'];
const CHAT = [['.............o.o', 'o............ooo', 'o...........oonn', 'oo.ooooooooooooo', '.oooodoodoodooow', '..ooooooooooooo.', '..oowwwwwwwooo..', '..oo.o....oo.o..', '..w..w....w..w..'], ['.............o.o', '.o...........ooo', 'oo..........oonn', 'oo.ooooooooooooo', '.oooodoodoodooow', '..ooooooooooooo.', '..oowwwwwwwooo..', '...oo......oo...', '...ww......ww...']];
const ROUX = { o: '#e8832a', d: '#b85c14', n: '#1b1733', w: '#fff3e2' };
const cadrer = (a, b, l, h, c) => { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { r(c, i ? a + l - 4 : a, j ? b + h - 1 : b, 4, 1); r(c, i ? a + l - 1 : a, j ? b + h - 4 : b, 1, 4); } };
const pasChat = u => { const d = u % 12, a = d < 5 ? entre(d, .4, 4.6) : 1 - entre(d, 6.4, 10.6); return { a: 71 + a * 36, gauche: d >= 6.2, marche: (d > .4 && d < 4.6) || (d > 6.4 && d < 10.6) }; };
const lettre = (a, b) => dessin(['ccccccccccccc', 'cfwwwwwwwwwfc', 'cwffwwwwwffwc', 'cwwwffrffwwwc', 'cwwwwrrrwwwwc', 'cwwwwwrwwwwwc', 'cwwwwwwwwwwwc', 'ccccccccccccc'], { c: '#3a3560', w: '#fffdf7', f: '#9a93bd', r: '#e0344f' }, a, b);

const SCENES = {
  // ecran(u) dessine le moniteur ; devant(u) ce qui se passe à la fenêtre ou sur le moniteur ; fin = image des animations réduites
  accueil: { fin: 1.2, get mot() { return saluer(); }, ecran(u) {
    raye(); const c = '#acfff1'; if (u > .3) { r(c, 76, 67, 12, 3); r(c, 76, 67, 3, 21); r(c, 88, 70, 3, 15); r(c, 76, 85, 12, 3); } if (u > .7) { r(c, 94, 67, 3, 21); r(c, 94, 67, 15, 3); r(c, 94, 76, 12, 3); }
    if (u % 1 < .6) r('#ff586d', u > .7 ? 112 : u > .3 ? 94 : 76, 85, 6, 3);
  } },
  alerte: { duree: 9, fin: 8, ecran(u) {
    fondEcran('#17325a'); for (const b of [71, 83]) r('#2f5688', 70, b, 52, 3); for (const a of [82, 104]) r('#2f5688', a, 62, 3, 34); for (const [a, b] of [[72, 64], [88, 64], [110, 76], [88, 76], [72, 88], [88, 89], [110, 88]]) r('#234573', a, b, 8, 5);
    const parti = u > 3; if (parti) { r('#ff586d', 74, 84, 32, 1); r('#ff586d', 105, 72, 1, 13); }
    r('#ff586d', 103, 63, 5, 5); r('#ff586d', 104, 68, 3, 2); r('#ff586d', 105, 70, 1, 2); r('#ffffff', 105, 64, 1, 3); r('#ffffff', 104, 65, 3, 1);
    if (!parti) { r('#ff586d', 73, 73, 17, 10); ecrire('SOS', 76, 75, '#ffffff'); for (let i = 0; i < 3; i++) r(Math.floor(u * 3) % 4 > i ? '#ffffff' : '#56749f', 93 + i * 3, 78, 2, 2); }
    const v = entre(u, 3.4, 7), a = v < .75 ? 71 + v / .75 * 31 : 102, b = v < .75 ? 81 : 81 - (v - .75) * 4 * 9; if (parti) { r('#ffffff', a, b, 8, 5); r('#ff586d', a + 2, b + 1, 1, 3); r('#ff586d', a + 1, b + 2, 3, 1); r('#9fd6ff', a + 6, b + 1, 2, 2); r('#1b1733', a + 1, b + 5, 2, 1); r('#1b1733', a + 5, b + 5, 2, 1); r(Math.floor(u * 6) % 2 && v < 1 ? '#ff586d' : '#6fd3ff', a + 4, b - 1, 1, 1); }
    if (u > 7.3) { r('#17a673', 112, 64, 9, 9); coche(114, 66, '#ffffff'); }
  }, devant(u) {          // l'antenne : coupée, puis de retour
    if (u < 2.6) { r(M.alerte, 97, 33, 1, 1); r(M.alerte, 98, 34, 1, 1); r(M.alerte, 99, 35, 1, 1); r(M.alerte, 100, 34, 1, 1); r(M.alerte, 101, 33, 1, 1); r(M.alerte, 98, 36, 1, 1); r(M.alerte, 100, 36, 1, 1); r(M.alerte, 97, 37, 1, 1); r(M.alerte, 101, 37, 1, 1); return; }
    const n = calme.matches ? 3 : Math.floor(u * 3) % 4; for (let i = 1; i <= n; i++) for (let a = -.9; a <= .9; a += .12) for (const s of [-1, 1]) r(M.trait, 99 + s * Math.cos(a) * i * 4, 38 + Math.sin(a) * i * 4, 1, 1);
  } },
  villago: { duree: 9, fin: 5, coupure: u => u > 2 && u < 7, ecran(u) {
    const noir = SCENES.villago.coupure(u); fondEcran(noir ? '#1d2450' : '#bfe9f4'); if (noir) for (const [a, b] of [[74, 65], [86, 64], [101, 66], [113, 64], [118, 71]]) r('#ffffff', a, b, 1, 1); r(noir ? '#1f4a4a' : '#7ccf8d', 70, 88, 52, 8); r(noir ? '#2b5f5b' : '#62b877', 70, 88, 52, 1);
    dessin(MAISON, { p: '#2f57c9', P: '#7fa4ff', r: noir ? '#9c3340' : '#e0503f', w: noir ? '#ffe2a8' : '#fff6e3', d: '#c1502b', j: noir ? '#ffd257' : '#9fd6ff', b: '#3f8fe0', s: noir ? '#4b5584' : '#9aa6c9' }, 72, 70, 2);
    dessin(['..jj', '.jj.', 'jjjj', '.jj.', 'jj..', 'j...'], { j: noir ? '#ffd257' : '#d98a00' }, 113, 67, 1.5); dessin(['..e..', '..e..', '.eee.', 'eeeee', 'eleee', '.eee.'], { e: '#2f8fe0', l: '#d6efff' }, 113, 79);
  } },
  courrier: { duree: 10, fin: 8, ecran(u) {
    fondEcran('#fff8e8'); r('#e9d6b4', 70, 62, 52, 1); ['0040', '0041', '0042'].forEach((n, i) => { const b = 66 + i * 10; r('#e9d6b4', 73, b + 8, 46, 1); if (u > 1.7 + i * 2) { ecrire(n, 74, b, i === 2 ? '#d8213f' : '#6b4a2e'); r('#dcc7a0', 92, b + 2, 14, 1); r('#dcc7a0', 92, b + 4, 9, 1); coche(112, b, '#17a673'); } });
  }, devant(u) { for (let i = 0; i < 3; i++) { const v = entre(u, .2 + i * 2, 1.7 + i * 2); if (!v) continue; const e = 1 - (1 - v) ** 2; lettre(150 - (77 - i * 16) * e, -24 + 74 * v * v + Math.sin(v * 9) * 5 * (1 - v)); } } },
  vision: { duree: 12, fin: 2.5, ecran(u) {
    fondEcran('#3a2c66'); r('#8a5744', 70, 88, 52, 8); const p = pasChat(Math.floor(u * 9) / 9), a = 72 + (p.a - 71) * .42; dessin(CHAT[p.marche ? Math.floor(u * 5) % 2 : 0], ROUX, a, 73, 2, p.gauche); cadrer(a - 2, 70, 36, 23, '#acfff1'); r('#acfff1', a - 2, 63, 18, 8); ecrire('CHAT', a, 64, '#1b1733');
  }, devant(u) { const p = pasChat(u), q = pasChat(Math.floor(u * 9) / 9), s = Math.round(Math.sin(saut * Math.PI) * 12); dessin(CHAT[p.marche ? Math.floor(u * 5) % 2 : 0], ROUX, p.a, 49 - s, 1, p.gauche); cadrer(q.a - 3, 46 - s, 22, 14, M.encre); } },
  autres: { fin: 2, ecran: montrer },
  competences: { fin: 3.2, ecran: montrer },
  contact: { fin: 1.2, mot: 'MERCI !', ecran(u) {
    raye(); const o = u > 1.4; r('#ffffff', 84, 70, 25, 17); for (let i = 0; i < 8; i++) { if (o) r(i ? '#dfe7f5' : '#ffffff', 84 + i * 1.5, 69 - i, 25 - i * 3, 1); else { r('#9fb0cc', 84 + i * 1.5, 70 + i, 2, 1); r('#9fb0cc', 107 - i * 1.5, 70 + i, 2, 1); } } r('#ff586d', 95, 77, 3, 3); if (u % 1 < .6) r('#ff586d', 112, 89, 6, 3);
  }, devant(u) { const v = entre(u, 1.5, 5); if (!v || v === 1) return; const a = 92 + v * 66, b = 66 - v * 74 - Math.sin(v * 7) * 4; dessin(['.........w', '......www.', '...wwwsw..', 'wwwwssww..', '..sssww...', '...s.w....'], { w: '#ffffff', s: '#a9bcd8' }, a, b); } }
};

/* ---------- David se retourne vers le visiteur pour l'accueillir et le remercier ---------- */
function deFace(t, u) {
  const a = 12, b = 43, salue = u < 3, pose = calme.matches ? 2 : salue ? 2 + Math.floor(u * 5) % 2 : t % 3.8 < .15 ? 1 : 0;
  r('#2f3858', 17, 82, 62, 46); r('#2f3858', 15, 86, 66, 38); r('#4d5a88', 17, 84, 62, 42); r('#8fa0d6', 20, 84, 56, 1);          // dossier
  r('#2f3858', 20, 126, 56, 8); r('#4d5a88', 20, 126, 56, 3); r('#2f3858', 45, 134, 6, 10);                                         // assise
  for (const c of [25, 49]) { r('#1f2c52', c, 117, 22, 15); r('#2f4377', c + 1, 117, 19, 11); r('#3d5592', c + 2, 117, 14, 3); r('#1f2c52', c + 3, 132, 15, 12); r('#2a3c6c', c + 4, 132, 11, 12); }
  x.drawImage(face, pose * 72, 0, 72, 76, a, b, 72, 76);
  if (pose !== 1) for (const o of [30, 40]) { r('#e9c0c2', a + o, b + 26, 5, 3); r('#170a11', a + o + (o === 30 ? 2 : 1) + regard, b + 26, 2, 3); }
}
// Le bon salut à la bonne heure ; un mot neutre quand la lumière choisie n'est pas celle de l'heure
function saluer() { const h = new Date().getHours(), jour = h >= 5 && h < 18, clair = racine.dataset.moment === 'matin' || racine.dataset.moment === 'jour'; return racine.dataset.moment === momentDeLHeure() || jour === clair ? jour ? 'BONJOUR !' : 'BONSOIR !' : 'BIENVENUE !'; }
function bulle(u, mot) {
  if (mot && u > .4 && u < 7) { const l = mot.length * 4 + 7, b = debout ? 37 : 30; r('#1b1733', 76, b, l + 2, 14); r('#1b1733', 75, b + 1, l + 4, 12); r('#ffffff', 76, b + 1, l + 2, 12); dessin(['.....wwwww', '....nwwwwn', '..nnwwwnn.', 'nnwwnnn...', 'nnnn......'], { n: '#1b1733', w: '#ffffff' }, 74, b + 13); ecrire(mot, 81, b + 4, '#1b1733'); }
}

/* ---------- Une image ---------- */
function image144(ligne) { x.drawImage(bureau, 0, ligne, 144, 144, 0, 0, 144, 144); }
function peindre(t, u) {
  if (!bureau.complete || !face.complete) return;
  const s = SCENES[scene]; if (s.duree) u %= s.duree; const coupure = s.coupure?.(u); x = vue; x.setTransform(1, 0, 0, 1, gauche, haut);
  dehors(t, coupure);
  teinter(M.piece, () => { if (gauche) x.drawImage(bureau, 0, 0, 1, 144, -gauche, 0, gauche, 144); if (large > 144) x.drawImage(bureau, 143, 0, 1, 144, 144, 0, large - 144, 144); image144(0); objets(); });
  if (M.lampe) eclairer();
  if (coupure) r('#171b38', 7, 56, 52, 41); else x.drawImage(bureau, 7, 56, 52, 41, 7, 56, 52, 41);
  s.ecran(u); s.devant?.(u);
  for (let i = 0; i < (vapeur ? 9 : 5); i++) { const b = (t * 5 + i * 2.2) % (vapeur ? 20 : 11); r(M.lune ? '#8f8ac4' : 110 - b > 101 ? '#a9c3cf' : '#ffffff', 127 + Math.sin(b * .8 + i) * 1.4 + (vapeur ? i % 3 * 2 : 0), 110 - b, 1, 2); }
  if (s.mot) { teinter(M.david, () => deFace(t, u)); bulle(u, s.mot); }
  else teinter(M.david, () => { image144(144); const tape = !calme.matches && Math.floor(t * 6) % 3 === 0 ? 1 : 0; r('#8a4239', 90, 115 - tape, 6, 4); r('#72332a', 96, 117 - tape, 3, 2); x.drawImage(bureau, 0, 288, 144, 144, 0, !calme.matches && t % 1.2 < .4 ? 1 : 0, 144, 144); });
  if (fondu > 0) { x.globalAlpha = fondu; x.drawImage(avant.canvas, -gauche, -haut); x.globalAlpha = 1; }
  if (debout) { const l = toile.width, n = rebord.height; planche.clearRect(0, 0, l, n); planche.drawImage(toile, 0, haut + BRUME, l, n, 0, 0, l, n); planche.globalCompositeOperation = 'destination-out'; planche.drawImage(trame.canvas, 0, 0); planche.globalCompositeOperation = 'source-over'; }
  else if (gauche) planche.drawImage(toile, 0, haut + 102, gauche, 42, 0, 0, gauche, 42);
}

/* ---------- Rythme : douze images par seconde, repos quand plus personne ne bouge ---------- */
const temps = () => performance.now() / 1000;
function figer() { peindre(8, SCENES[scene].fin); }
function tourner() {
  const t = temps(); if (document.hidden || t - actif > 25) { boucle = 0; return; } boucle = requestAnimationFrame(tourner); if (t - derniere < 1 / 12) return; derniere = t;
  saut = Math.max(0, saut - .12); vapeur = Math.max(0, vapeur - 1); fondu = Math.max(0, fondu - .11); peindre(t, t - debut);
}
let boucle = 0; function reveiller() { actif = temps(); if (calme.matches) figer(); else if (!boucle) boucle = requestAnimationFrame(tourner); }
function mesurer() {
  const d = devicePixelRatio || 1, zone = cadre.clientWidth * getComputedStyle(cadre).getPropertyValue('--zone') / 100, W = cadre.clientWidth * d, L = zone * d, H = cadre.clientHeight * d;
  // Debout, l'échelle se règle sur la plus petite hauteur vue : la barre du navigateur qui se replie ne fait pas grandir David
  debout = zone === cadre.clientWidth; hauteurVue = W === largeurVue ? Math.min(hauteurVue, H) : H; largeurVue = W;
  const k = Math.max(1, Math.min(Math.floor(L / 144), Math.floor(debout ? hauteurVue * .42 / 96 : H / 100))), lignes = Math.ceil(H / k), tout = Math.ceil(W / k), px = n => n * k / d + 'px';
  large = Math.ceil(L / k); gauche = Math.max(0, tout - large); haut = lignes - (debout ? BAS : lignes < 130 ? 128 : 144);
  for (const c of [toile, calque.canvas, forme.canvas, avant.canvas]) { c.width = gauche + large; c.height = lignes; } rebord.width = debout ? large : Math.max(1, gauche); rebord.height = debout ? BAS - BRUME : 42; fondu = 0;
  if (debout) { trame.canvas.width = large; trame.canvas.height = 6; x = trame; for (let j = 0; j < 6; j++) for (let i = 0; i < large; i++) if ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][j % 4 * 4 + i % 4] >= (j + 1) * 16 / 7) r('#000000', i, j, 1, 1); x = vue; }
  for (const c of [vue, calque, forme, avant, planche]) c.imageSmoothingEnabled = false;
  toile.style.width = px(gauche + large); toile.style.height = px(lignes); rebord.style.width = px(rebord.width); rebord.style.height = px(rebord.height); racine.style.setProperty('--rebord', debout ? px(BAS - BRUME) : gauche && rebord.offsetHeight ? px(Math.min(42, lignes - haut - 102)) : '0px');
  racine.style.setProperty('--case', Math.max(debout ? 0 : k, Math.round((debout ? 3.3 : 3.6) * d)) / d + 'px'); placer(); garnir(); peindre(calme.matches ? 8 : temps(), calme.matches ? SCENES[scene].fin : temps() - debut);
}

/* ---------- L'heure : celle du visiteur, ou la nuit s'il préfère le thème sombre ; toucher l'astre en change ---------- */
function placer() {
  ax = debout ? M.lune ? 131 : 120 : 102; ay = debout ? M.lune ? 46 : 55 : M.y;
  const k = parseFloat(toile.style.width) / toile.width, n = Math.max(M.lune ? 15 : 24, Math.ceil(22 / k)), b = Math.max(0, haut + ay - n), suivant = ORDRE[(ORDRE.indexOf(racine.dataset.moment) + 1) % 4];
  astre.style.cssText = `left:${(gauche + ax - n) * k}px;top:${b * k}px;width:${n * 2 * k}px;height:${Math.max(44, (haut + ay + n - b) * k)}px`; astre.setAttribute('aria-label', LUMIERES[suivant].vers); astre.title = LUMIERES[suivant].vers;
  toile.setAttribute('aria-label', `David à son bureau ${M.dire}, casque sur les oreilles, devant la ville de Lubumbashi`); document.querySelector('meta[name=theme-color]').content = M.ciel[0];
}
function eclairage(moment) {
  if (moment === racine.dataset.moment) return; if (!calme.matches) { avant.setTransform(1, 0, 0, 1, 0, 0); avant.drawImage(toile, 0, 0); fondu = 1; }
  racine.dataset.moment = moment; M = LUMIERES[moment]; placer(); garnir(); reveiller();
}
astre.addEventListener('click', () => { const m = ORDRE[(ORDRE.indexOf(racine.dataset.moment) + 1) % 4]; try { sessionStorage.moment = m; } catch { /* le choix vaut pour cette page */ } choisi = true; if (SCENES[scene].mot) debut = temps(); eclairage(m); });
let choisi = false; try { choisi = !!sessionStorage.moment; } catch { /* stockage refusé */ }
sombre.addEventListener('change', () => { try { sessionStorage.removeItem('moment'); } catch { /* rien à oublier */ } choisi = false; eclairage(momentDuVisiteur()); });
setInterval(() => { if (!choisi) eclairage(momentDuVisiteur()); }, 30000);

/* ---------- Ce qu'on lit choisit la scène ---------- */
let survol = null;
function choisir() {
  const ligne = innerHeight * (debout ? .28 : .42);
  let e = survol; if (!e) { const fini = innerHeight + scrollY >= document.documentElement.scrollHeight - 4; e = fini && scrollY > 0 ? etapes.at(-1) : etapes.reduce((m, q) => { const b = q.getBoundingClientRect(), v = ligne < b.top ? b.top - ligne : ligne > b.bottom ? ligne - b.bottom : 0; return v < m[1] ? [q, v] : m; }, [etapes[0], 1e9])[0]; }
  for (const q of etapes) q.classList.toggle('lu', q === e); if (e.dataset.scene !== scene) { scene = e.dataset.scene; debut = temps(); } reveiller();
}
for (const e of document.querySelectorAll('article')) { e.addEventListener('pointerenter', p => { if (p.pointerType === 'mouse') { survol = e; choisir(); } }); e.addEventListener('pointerleave', () => { if (survol) { survol = null; choisir(); } }); }

/* ---------- Toucher un objet de l'étagère l'ouvre et le montre à l'écran ---------- */
for (const b of objetsPoses) b.addEventListener('click', () => {
  const rayon = b.closest('[data-scene]'); for (const q of rayon.querySelectorAll('[data-objet]')) { q.setAttribute('aria-expanded', q === b); q.parentElement.classList.toggle('choisi', q === b); }
  choix[rayon.dataset.scene] = b.dataset.objet; scene = rayon.dataset.scene; debut = temps(); reveiller();
});

/* ---------- Le chat saute, le café fume ---------- */
const sous = p => { const b = toile.getBoundingClientRect(), a = (p.clientX - b.x) / b.width * toile.width - gauche, c = (p.clientY - b.y) / b.height * toile.height - haut; return a > 119 && a < 140 && c > 106 && c < 124 ? 'tasse' : scene === 'vision' && a > 68 && a < 126 && c > 44 && c < 60 ? 'chat' : ''; };
// Ses yeux suivent le visiteur ; envoyer un message fait partir l'avion
addEventListener('pointermove', p => { const b = toile.getBoundingClientRect(), d = p.clientX - (b.x + b.width * (gauche + 48) / toile.width); regard = Math.abs(d) < b.width * .12 ? 0 : Math.sign(d); }, { passive: true });
document.addEventListener('envoi', () => { debut = temps() - 1.4; reveiller(); });
for (const c of [cadre, rebord]) c.addEventListener('pointermove', p => { c.style.cursor = sous(p) ? 'pointer' : ''; reveiller(); });
for (const c of [cadre, rebord]) c.addEventListener('click', p => { const q = sous(p); if (q === 'chat') saut = 1; if (q === 'tasse') vapeur = 30; reveiller(); });

// La toile prend sa taille avant d'entrer dans la page, pour que rien ne bouge au chargement
toile.setAttribute('role', 'img'); debut = temps(); mesurer(); cadre.prepend(toile);
new ResizeObserver(mesurer).observe(cadre); addEventListener('scroll', choisir, { passive: true }); addEventListener('resize', choisir); document.addEventListener('visibilitychange', reveiller); calme.addEventListener('change', reveiller);
Promise.all([bureau.decode(), face.decode()]).then(() => { mesurer(); choisir(); });
