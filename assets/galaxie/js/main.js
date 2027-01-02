import { showcase } from './showcase.js';
import {warp} from './espace.js';
import { aToucher } from './objets.js';
import { rencontre } from './rencontre.js';
// Pilotage, caméra et interface.
import * as T from 'three';
import { personnage } from './personnage.js';
import { lointain, spirale, poussiere, rochers } from './ciel.js';
import { LIEUX } from './lieux.js';
import { ECRAN } from './chambre.js';

const $ = id => document.getElementById(id), canvas = $('scene');
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, tactile = matchMedia('(pointer:coarse)').matches;
$('commandes').textContent = tactile
  ? 'Gardez le doigt appuyé pour avancer vers lui. Touchez une planète pour y aller.'
  : 'Maintenez le clic pour avancer vers le curseur. Cliquez sur une planète pour y aller. Au clavier : flèches et espace.';

const projets = LIEUX.slice(0,4).map((l,i)=>({
  color:['#ff928b', '#77e4ce', '#f6c77e', '#bda6ff'][i],
  href:document.querySelector('[data-lieu="'+l.id+'"] .action').getAttribute('href')
}));
const routes = [...document.querySelectorAll('body > .orbits a')];
routes.forEach((link, index) => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    voyager(LIEUX[index]);
  });
});
let rendu;
try { rendu = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch {
  $('partir').hidden = true;
  $('commandes').textContent = 'Votre navigateur ne peut pas afficher la galaxie. La version simple présente les mêmes projets.';
  throw new Error('WebGL indisponible');
}

const scene = new T.Scene(), camera = new T.PerspectiveCamera(58, 1, .3, 2000);
const ciel0 = new T.HemisphereLight('#b9a5ff', '#40204a', 1.5); scene.add(ciel0);
const soleil = new T.DirectionalLight('#ffc0a0', 2.6); soleil.position.set(-330, 160, 120); scene.add(soleil);
const appoint = new T.DirectionalLight('#ffd9e0', 1.5); scene.add(appoint, appoint.target); // éclaire ce que la caméra regarde

const vitesse = warp(T); camera.add(vitesse); scene.add(camera);
const maison = LIEUX.find(l => l.id === 'apropos');
const monitor = showcase(T, maison.objet, ECRAN, document.querySelectorAll('#accueil .orbits a'), [
  'projets/alerte-geo/ecrans/sos.webp', 'assets/images/villago.webp', null,
  'assets/images/detecteur-ia.webp', 'projets/alerte-geo/ecrans/mission.webp'
], projets.map(item => item.color));
maison.objet.userData.portal.visible = false;
const chezDavid = rencontre({ T, camera, canvas, piece: maison.objet, ecran: monitor, projets, calme, enChambre: () => etat.phase === 'chambre' });
const objets = aToucher({ camera, hote: $('trouvailles'), annonce: $('annonce'), lieux: LIEUX, calme });
function showPortal() {
  monitor(false);
  maison.objet.userData.portal.visible = true;
}
const ciel = lointain(rendu), grains = poussiere(), joueur = new T.Group(), david = personnage();
joueur.add(david); scene.add(ciel, spirale(), grains, rochers(LIEUX), joueur, ...LIEUX.map(l => l.objet)); joueur.visible = false;

// Résolution volontairement basse : c'est elle qui donne les gros pixels.
let pixel = 2;
function dimensionner() {
  rendu.setPixelRatio(1); rendu.setSize(Math.ceil(innerWidth / pixel), Math.ceil(innerHeight / pixel), false);
  camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth < innerHeight ? 72 : 58; camera.updateProjectionMatrix();
}
addEventListener('resize', dimensionner); dimensionner();

// phase : chambre, plongee (dans l'écran), vol. auto, fiche et ecartee désignent un lieu ou rien.
const etat = { phase: 'chambre', plongee: 0, lacet: 0, tangage: 0, vitesse: 0, auto: null, fiche: null, ecartee: null };
const vise = { x: 0, y: 0 }, appui = { actif: false, t: 0, x: 0, y: 0 }, touches = new Set();
const CROISIERE = 36, LIMITE = 330, borne = (v, a, b) => Math.max(a, Math.min(b, v));
const amorti = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));

function viser(e) { vise.x = e.clientX / innerWidth * 2 - 1; vise.y = e.clientY / innerHeight * 2 - 1; }
addEventListener('pointermove', viser);
canvas.addEventListener('pointerdown', e => {
  deplier(false);
  if (etat.phase !== 'vol' || e.button) return;
  viser(e); Object.assign(appui, { actif: true, t: performance.now(), x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId);
});
const rayon = new T.Raycaster(), souris = new T.Vector2(), boule = new T.Sphere();
canvas.addEventListener('pointerup', e => {
  if (!appui.actif) return;
  appui.actif = false;
  const bref = performance.now() - appui.t < 260 && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) < 10;
  if (!bref) return;
  const trouve = etat.fiche && objets.sous(e.clientX, e.clientY, etat.fiche);
  if (trouve) return objets.choisir(trouve);
  rayon.setFromCamera(souris.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
  const touche = LIEUX.filter(l => rayon.ray.intersectsSphere(boule.set(l.position, l.rayon * 1.2))).sort((a, b) => a.position.distanceTo(joueur.position) - b.position.distanceTo(joueur.position))[0];
  if (touche && touche !== etat.fiche) voyager(touche);
});
for (const n of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(n, () => { appui.actif = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { appui.actif = false; touches.clear(); });
const PILOTAGE = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
addEventListener('keydown', e => {
  if (e.code === 'Escape' && !$('carte').hidden) { deplier(false); return $('ouvrir-carte').focus(); }
  if (e.code === 'Escape' && etat.fiche) return fermer();
  if (etat.phase !== 'vol' || !PILOTAGE.includes(e.code) || e.target.closest?.('button,a,#fiche')) return;
  touches.add(e.code); e.preventDefault();
});
addEventListener('keyup', e => touches.delete(e.code));

let finAide;
function aider(texte, duree = 7000) { clearTimeout(finAide); $('aide').textContent = texte; $('aide').hidden = false; finAide = setTimeout(() => { $('aide').hidden = true; }, duree); }
$('partir').addEventListener('click', () => {
  chezDavid.quitter(); showPortal(); etat.phase = 'plongee'; $('accueil').classList.add('parti'); $('accueil').inert = true; $('partir').blur();
});
function sortir() {
  etat.phase = 'vol'; joueur.visible = true; appoint.intensity = ciel0.intensity = 1.5; soleil.intensity = 2.6; maison.objet.userData.assis.visible = false; $('ouvrir-carte').hidden = false; decalX = decalY = 0;
  document.body.classList.add('en-vol');
  aider('Choisissez une planète', 3200);
}

$('arriver').onclick=()=>{if(etat.auto)voyager(etat.auto,true);};
function voyager(lieu, direct=calme) {
  $('aide').hidden = true;
  if (etat.fiche === lieu) { $("fiche").focus({ preventScroll: true }); return; }

  if(direct){
    if(etat.fiche) fermer();
    etat.ecartee=null;
    deplier(false);
    etat.auto=null; etat.vitesse=etat.tangage=etat.lacet=0;
    joueur.position.copy(lieu.position);
    joueur.position.z += lieu.arret;
    joueur.quaternion.identity();
    ouvrir(lieu);
    return;
  }
   if (etat.fiche) fermer(); etat.auto = lieu; etat.ecartee = null; deplier(false); $('aide').hidden=true; $('arriver').textContent = 'Vers '+lieu.nom+' · Passer le vol →'; }
function ouvrir(lieu) {
  routes.forEach((link,i) => {
    if (LIEUX[i] === lieu) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  etat.fiche = lieu; lieu.vu = true; $('aide').hidden = true;
  document.querySelectorAll('#fiche article').forEach(a => { a.hidden = a.dataset.lieu !== lieu.id; });
  const n = LIEUX.indexOf(lieu), suite = [...LIEUX.slice(n + 1), ...LIEUX.slice(0, n)].find(l => !l.vu);
  $('suivant').hidden = !suite; $('suivant').onclick = () => voyager(suite); if (suite) $('suivant').textContent = `Vol vers ${suite.nom}`;
  lieu.bouton.querySelector('.vu').textContent = 'vu';
  $('fiche').style.setProperty('--accent', projets[LIEUX.indexOf(lieu)]?.color || '#adfff1');
  $('fiche').hidden = false; $('fiche').scrollTop = 0; (objets.premier(lieu) || $('fiche')).focus({ preventScroll: true });
}
function fermer() { etat.ecartee = etat.fiche; etat.fiche = null; $('fiche').hidden = true; document.activeElement?.blur(); }
$('fermer').addEventListener('click', fermer);

function deplier(oui) { $('carte').hidden = !oui; $('ouvrir-carte').setAttribute('aria-expanded', oui); }
$('ouvrir-carte').addEventListener('click', () => deplier($('carte').hidden));
for (const lieu of LIEUX) {
  const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span></span><span class="vu"></span>'; b.firstChild.textContent = lieu.nom;
  b.addEventListener('click', () => { b.blur(); voyager(lieu); }); li.append(b); $('carte').append(li); lieu.bouton = b;
  const r = document.createElement('button'); r.type = 'button'; r.className = 'repere'; r.hidden = true; r.tabIndex = -1; r.innerHTML = '<span class="fleche" aria-hidden="true"></span><span class="texte"></span>';
  r.addEventListener('click', () => { r.blur(); voyager(lieu); }); $('reperes').append(r); lieu.repere = r; r.style.setProperty('--accent',projets[LIEUX.indexOf(lieu)]?.color || '#b7b1de');
}

const avant = new T.Vector3(), vers = new T.Vector3(), tmp = new T.Vector3(), regard = new T.Vector3(), rot = new T.Euler(0, 0, 0, 'YXZ');
let roulis = 0, decalX = 0, decalY = 0, poussee = 0, proche = 0;

function piloter(dt) {
  const tient = appui.actif && performance.now() - appui.t > 130, cx = touches.has('ArrowRight') - touches.has('ArrowLeft'), cy = touches.has('ArrowDown') - touches.has('ArrowUp');
  const avance = tient || touches.has('Space');
  let dx = 0, dy = 0, cible = 0;
  const but = etat.auto; let distance = 0;
  if (but) { vers.copy(but.position).sub(joueur.position); distance = vers.length(); }
  if (avance || cx || cy) {
    etat.auto = null;
    dx = tient ? vise.x : cx * .7; dy = tient ? vise.y : cy * .6;
    if (Math.hypot(dx, dy) < .07) dx = dy = 0;
    if (avance) { cible = CROISIERE; if (etat.vitesse > 20 && !etat.vole) { etat.vole = true; $('aide').hidden = true; } }
  } else if (but) {
    dx = borne(-angle(Math.atan2(-vers.x, -vers.z) - etat.lacet) * 1.6, -1, 1);
    dy = borne(-(Math.asin(vers.y / distance) - etat.tangage) * 1.6, -1, 1);
    const reste = distance - but.arret;
    cible = Math.abs(dx) > .8 ? 6 : borne(reste * 1.55, 0, CROISIERE * 3.5);
    if (reste < 1.2 && Math.abs(dx) < .08) { etat.auto = null; ouvrir(but); }
  }
  etat.lacet -= dx * 1.35 * dt; etat.tangage = borne(etat.tangage - dy * 1.05 * dt, -1.1, 1.1);
  etat.vitesse = amorti(etat.vitesse, cible, cible > etat.vitesse ? 1.7 : 2.4, dt);
  poussee = amorti(poussee, cible / CROISIERE, 6, dt); roulis = amorti(roulis, -dx * .5, 5, dt);
  joueur.quaternion.setFromEuler(rot.set(etat.tangage, etat.lacet, 0));
  avant.set(0, 0, -1).applyQuaternion(joueur.quaternion);
  joueur.position.addScaledVector(avant, etat.vitesse * dt);

  // On ne traverse pas les planètes ; en pilotage automatique, on les contourne
  let proche = null, ecart = Infinity;
  for (const l of LIEUX) {
    vers.copy(joueur.position).sub(l.position); let d = vers.length(); const mur = l.rayon * 1.75;
    if (d < mur) {
      if (but && but !== l) vers.add(tmp.set(0, dt * CROISIERE, 0));
      joueur.position.copy(l.position).addScaledVector(vers.normalize(), mur); d = mur;
    }
    if (d / l.rayon < ecart) { ecart = d / l.rayon; proche = l; }
  }
  // Au bord de la galaxie, on est ramené doucement
  const loin = joueur.position.distanceTo(tmp.set(0, 0, -170));
  if (loin > LIMITE) { joueur.position.lerp(tmp, (loin - LIMITE) / loin); if (!etat.auto && $('aide').hidden) aider('Plus loin, il n’y a que des étoiles', 3000); }

  if (etat.ecartee && joueur.position.distanceTo(etat.ecartee.position) > etat.ecartee.rayon * 4) etat.ecartee = null;
  if (etat.fiche && joueur.position.distanceTo(etat.fiche.position) > etat.fiche.rayon * 4) { etat.fiche = null; $('fiche').hidden = true; }
  else if (ecart < 3 && !etat.fiche && !etat.auto && proche !== etat.ecartee) ouvrir(proche);
}

/** Caméra de la chambre, puis plongée dans l'écran. Renvoie vrai tant qu'elle s'en charge. */
const DUREE = 2.1, dansChambre = v => v.add(maison.objet.position);
function filmerChambre(dt, t) {
  if (etat.phase === 'vol') return false;
  const portrait = innerHeight >= innerWidth, u = etat.plongee, s = u * u * (3 - 2 * u), recul = (portrait ? 15.5 : 12.8 + Math.max(0, 1.65 - innerWidth / innerHeight) * 7) - chezDavid.approche();
  if (etat.phase === 'plongee') etat.plongee = calme ? 1 : Math.min(1, u + dt / DUREE);
  const bouge = calme ? 0 : 1 - s, x = bouge * (Math.sin(t * .3) * .5 + (tactile ? 0 : vise.x * .7)), y = bouge * (tactile ? 0 : -vise.y * .35);
  // Courbe qui passe au-dessus de la tête avant d'entrer dans l'écran
  const a = (1 - s) ** 2, b = calme ? 0 : 2 * s * (1 - s), c = calme ? 0 : s * s, d = calme ? 1 : a;
  camera.position.set(x * d, (3 + y) * d + 4.6 * b + ECRAN.y * c, recul * d + 1.6 * b + (ECRAN.z + .9) * c); dansChambre(camera.position);
  regard.set(0, 2.2 + (ECRAN.y - 2.2) * s, ECRAN.z - 4 * s); dansChambre(regard);
  const cote = calme ? 1 : 1 - s;
  camera.setViewOffset(innerWidth, innerHeight, (portrait ? 0 : -.2) * cote * innerWidth, (portrait ? .22 : 0) * cote * innerHeight, innerWidth, innerHeight);
  camera.up.set(0, 1, 0); camera.lookAt(regard); camera.updateMatrixWorld();
  ciel.position.copy(camera.position); grains.userData.suivre(camera.position); appoint.position.copy(camera.position); appoint.target.position.copy(regard); appoint.intensity = ciel0.intensity = 1.5 * maison.objet.userData.ambiance(); soleil.intensity = 2.6 * maison.objet.userData.ambiance();
  $('voile').style.opacity = etat.phase === 'plongee' ? borne((u - .65) / .33, 0, 1) : 0;
  if (etat.plongee >= 1) { sortir(); if (calme) return false; }
  return true;
}

/** Téléphone ou tablette debout : la fiche est en bas, la scène se centre entre les boutons du haut et elle. */
const debout = matchMedia('(max-width:760px),(max-width:900px) and (orientation:portrait)');
const moitie = () => (innerHeight - 72 - $('fiche').offsetTop) / innerHeight / 2;
function cadrer(dt, t) {
  const portrait = debout.matches, flotte = calme ? 0 : Math.sin(t * 1.3) * .12;
  david.position.y = flotte; david.rotation.set(-etat.vitesse * .003, 0, roulis);
  // La fiche ouverte pousse la scène à gauche (vers le haut sur téléphone)
  const ox = portrait ? 0 : etat.fiche ? .17 : 0, oy = portrait && etat.fiche ? moitie() : 0;
  decalX = calme ? ox : amorti(decalX, ox, 3, dt); decalY = calme ? oy : amorti(decalY, oy, 3, dt);
  camera.setViewOffset(innerWidth, innerHeight, decalX * innerWidth, decalY * innerHeight, innerWidth, innerHeight);
  proche = calme ? +!!etat.fiche : amorti(proche, +!!etat.fiche, 2.5, dt);
  const recul = 10 + etat.vitesse * .035 + proche * 4;
  tmp.set(0, 2.7 + proche * 2.2, recul).applyQuaternion(joueur.quaternion).add(joueur.position);
  camera.position.copy(tmp);
  regard.set(0, 2.1 + proche * 1.6, -20).applyQuaternion(joueur.quaternion).add(joueur.position); camera.up.set(0, 1, 0); camera.lookAt(regard);
  camera.updateMatrixWorld(); ciel.position.copy(camera.position); appoint.position.copy(camera.position); appoint.target.position.copy(regard); grains.userData.suivre(joueur.position);
}

/** À la souris, l'objet survolé se signale. */
let survol = null;
function survoler() {
  if (tactile) return;
  const x = (vise.x + 1) / 2 * innerWidth, y = (vise.y + 1) / 2 * innerHeight, o = etat.phase === 'vol' && etat.fiche && !appui.actif && document.elementFromPoint(x, y) === canvas ? objets.sous(x, y, etat.fiche) : null;
  if (o !== survol) { survol = o; objets.viser(o); if (etat.phase === 'vol') canvas.style.cursor = o ? 'pointer' : ''; }
}

/** Étiquettes : les lieux visibles, plus une flèche vers la prochaine visite si rien n'est en vue. */
const places = [];
function reperer() {
  const montrer = etat.phase === 'vol' && !etat.fiche;
  if (!montrer) { for (const l of LIEUX) l.repere.hidden = true; return; }
  places.length = 0;
  for (const l of LIEUX) {
    l.distance = joueur.position.distanceTo(l.position);
    tmp.copy(l.position); tmp.y += l.rayon * 1.3; tmp.applyMatrix4(camera.matrixWorldInverse); const derriere = tmp.z > 0; tmp.applyMatrix4(camera.projectionMatrix);
    l.x = derriere ? -tmp.x : tmp.x; l.y = derriere ? tmp.y : -tmp.y; l.dehors = derriere || Math.abs(l.x) > .95 || Math.abs(l.y) > .85;
    tmp.copy(l.position).project(camera); l.cx = tmp.x * camera.aspect; l.cy = tmp.y; l.r = l.rayon / (l.distance * Math.tan(camera.fov * Math.PI / 360));
  }
  const tri = [...LIEUX].sort((a, b) => (b === etat.auto) - (a === etat.auto) || a.distance - b.distance);
  const guide = etat.auto || (tri.some(l => !l.dehors && !l.vu) ? null : tri.find(l => !l.vu));
  for (const l of tri) {
    const r = l.repere; if (etat.auto && l!==etat.auto) { r.hidden=true;continue; } if (l.dehors && l !== guide) { r.hidden = true; continue; }
    // Un lieu caché derrière une planète plus proche n'a pas d'étiquette
    if (!l.dehors && LIEUX.some(m => m.distance < l.distance && !m.dehors && Math.hypot(m.cx - l.cx, m.cy - l.cy) < m.r)) { r.hidden = true; continue; }
    let { x, y } = l; if (l.dehors) { const n = Math.max(Math.abs(x) / .95, Math.abs(y) / .8, 1e-3); x /= n; y /= n; }
    r.hidden = false; r.classList.toggle('discret', !!l.vu && l !== guide);
    const libelle = `${l.nom}, ${Math.max(0, Math.round((l.distance - l.rayon) / 5) * 5)} m`, texte = r.lastChild, fleche = r.firstChild; if (texte.textContent !== libelle) texte.textContent = libelle;
    fleche.style.display = l.dehors ? '' : 'none'; fleche.style.transform = `rotate(${Math.atan2(y, x)}rad)`;
    const w = r.offsetWidth, h = r.offsetHeight, px = borne((x + 1) / 2 * innerWidth - w / 2, 12, innerWidth - w - 12), haut = v => borne((v + 1) / 2 * innerHeight - h / 2, 76, innerHeight - h - 106);
    // Au-dessus du lieu, sinon dessous ; si les deux places sont prises par un lieu plus proche, rien
    const py = (l.dehors ? [haut(y)] : [haut(y), haut(-l.cy + l.r * 1.3)]).find(py => !places.some(p => px < p[0] + p[2] + 6 && p[0] < px + w + 6 && py < p[1] + p[3] + 6 && p[1] < py + h + 6));
    if (py === undefined) { r.hidden = true; continue; }
    places.push([px, py, w, h]); r.style.transform = `translate(${px}px,${py}px)`;
  }
}

// Si l'appareil peine, on grossit les pixels plutôt que de saccader.
// Si cela ne change rien, la lenteur vient d'ailleurs : on revient en arrière et on arrête.
let cumul = 0, images = -60, avantHausse = 0, surveille = true;
function surveiller(dt) {
  if (!surveille || ++images <= 0) return;
  cumul += dt; if (images < 90) return;
  const moyenne = cumul / images; cumul = images = 0;
  if (avantHausse && moyenne > avantHausse * .88) { pixel--; dimensionner(); surveille = false; return; }
  avantHausse = 0;
  if (moyenne > .026 && pixel < 5) { avantHausse = moyenne; pixel++; dimensionner(); }
}

// Retour d’une page projet, directement devant sa planète.
const retour = LIEUX.find(l => location.hash === '#planete-' + l.id);
if (retour) {
  chezDavid.quitter(); showPortal();
  $('accueil').classList.add('parti');
  $('accueil').inert = true;
  sortir();
  proche = 1; decalX = debout.matches ? 0 : .17;
  joueur.position.copy(retour.position);
  joueur.position.z += retour.arret;
  ouvrir(retour); decalY = debout.matches ? moitie() : 0;
  history.replaceState(null, '', location.pathname + location.search);
} else chezDavid.accueillir();

/** Disque occupé à l'écran par la planète d'un projet : l'atterrissage part de là et y revient. */
window.planeteAEcran = nom => {
  const lieu = LIEUX[projets.findIndex(p => p.href.includes('/' + nom + '/'))];
  if (!lieu || etat.phase !== 'vol') return null;
  tmp.copy(lieu.position).project(camera);
  const r = lieu.rayon / (camera.position.distanceTo(lieu.position) * Math.tan(camera.fov * Math.PI / 360)) * innerHeight / 2;
  return tmp.z < 1 && Math.abs(tmp.x) < 1 && Math.abs(tmp.y) < 1 ? { x: (tmp.x + 1) / 2 * innerWidth, y: (1 - tmp.y) / 2 * innerHeight, r } : null;
};

let dernier = performance.now(), t = 0, affichees = 0;
function boucle(maintenant) {
  const brut = (maintenant - dernier) / 1000, dt = borne(brut, 0, .05); dernier = maintenant; t += dt;
  if (window.atterrissage?.depart) { requestAnimationFrame(boucle); return; }
  if (etat.phase === 'vol') {
    piloter(dt);
    if (!etat.fiche) {
      for (const link of routes) if (link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
    } $('voile').style.opacity = Math.max(0, $('voile').style.opacity - dt * 1.4); }
  vitesse.userData.update(t, calme ? 0 : borne((etat.vitesse-12)/55,0,1));
  david.userData.animer(calme ? 0 : t, poussee);
  for (const l of LIEUX) {
    const pres = etat.phase === 'vol' && joueur.position.distanceTo(l.position) < l.rayon * 6;
    l.objet.userData.animer(calme ? 0 : t, dt, { face: pres ? Math.atan2(joueur.position.x - l.position.x, joueur.position.z - l.position.z) : null, joueur: joueur.position, depart: etat.phase !== 'vol' });
  }
  if (!filmerChambre(dt, t)) cadrer(dt, t);
  if (etat.phase === 'chambre') chezDavid.image(dt, t);
  $('arriver').hidden = !etat.auto;
  reperer(); objets.image(dt, etat.phase === 'vol' ? etat.fiche : null); survoler();
  rendu.render(scene, camera); if (brut < .5) surveiller(brut);
  if (++affichees === 3) window.atterrissage?.pret();
  requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);
