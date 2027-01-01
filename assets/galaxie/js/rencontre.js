// La rencontre : David accueille le visiteur dans sa chambre, et les objets réagissent.
// Chaque objet est un vrai bouton HTML posé sur la scène ; on peut aussi cliquer l'objet lui-même.

const MAIL = 'mailto:davidfabrizi.dev@gmail.com', CV = 'assets/cv/CV_MPUNGU_FABRIZI_David.pdf';
const COUPURE = 10; // secondes, comme dans l'essai réel

export function rencontre({ T, camera, canvas, piece, ecran, projets, calme, enChambre }) {
  const $ = id => document.getElementById(id), { assis, robot, etat } = piece.userData;
  const bulle = $('bulle'), texte = bulle.querySelector('p'), suites = bulle.querySelector('.suites'), annonce = $('annonce'), titre = document.querySelector('#accueil h1');
  const borne = (v, a, b) => Math.max(a, Math.min(b, v)), souris = { x: innerWidth * .7, y: innerHeight * .4, la: false };
  const tactile = matchMedia('(pointer:coarse)').matches;

  // ---------- Parole ----------
  let minuteurs = [], frappe = 0, face = false, salut = 0, propos = 0;
  const plusTard = (f, ms) => minuteurs.push(setTimeout(f, ms));
  function taire(retourner = true) {
    minuteurs.forEach(clearTimeout); minuteurs = []; cancelAnimationFrame(frappe); bulle.hidden = true;
    if (retourner) face = false;
  }
  /** Affiche une phrase lettre par lettre. liens : [[texte, adresse, téléchargement ?]]. Sans lien, elle s'efface seule. */
  function dire(phrase, liens = [], duree = 5200) {
    cancelAnimationFrame(frappe); annonce.textContent = phrase;
    const vu = document.createElement('span'), reste = document.createElement('span'); reste.className = 'reste'; texte.replaceChildren(vu, reste);
    suites.replaceChildren(...liens.map(([nom, href, fichier]) => { const a = document.createElement('a'); a.href = href; a.textContent = nom; if (fichier) a.download = ''; return a; }));
    suites.hidden = !liens.length; bulle.hidden = false;
    const debut = performance.now();
    (function lettre(t) {
      const n = calme ? phrase.length : Math.min(phrase.length, Math.floor((t - debut) / 24) + 1);
      if (vu.textContent.length !== n) { vu.textContent = phrase.slice(0, n); reste.textContent = phrase.slice(n); }
      if (n < phrase.length) frappe = requestAnimationFrame(lettre);
    })(debut);
    if (!liens.length) plusTard(() => taire(), duree);
  }

  // ---------- Objets ----------
  const boite = (a, b) => new T.Box3(new T.Vector3(...a), new T.Vector3(...b));
  const objets = {
    david: { nom: () => 'Parler à David', point: [1.05, 1.75, 0], zone: boite([-1.1, -1.9, -1.5], [1.1, 2.1, 1.2]), action() {
      face = true; salut = propos ? 0 : 1.6;
      dire(['Je développe des applications web et mobiles.', 'J’ai une licence en génie logiciel, faite ici à Lubumbashi.', 'Je parle français et swahili. En anglais, j’ai le niveau B2.'][propos++ % 3], [['M’écrire', MAIL], ['Mon CV', CV, true]]);
    } },
    reseau: { nom: () => etat.reseau ? 'Couper le réseau' : 'Rétablir le réseau', point: [-5.8, 2.35, -4.4], zone: boite([-7.8, .3, -5.8], [-3.8, 4.4, -4.3]), action() { etat.reseau ? couper() : retablir(); } },
    fenetre: { nom: () => etat.store ? 'Baisser le store' : 'Lever le store', point: [3.4, 5.6, -5.6], zone: boite([-3.2, 2.3, -5.9], [5.6, 7.6, -5.5]), action() {
      etat.store = !etat.store; if (etat.store) dire('Lubumbashi, avec son terril et sa cheminée.');
    } },
    lampe: { nom: () => etat.lampe ? 'Éteindre la lampe' : 'Allumer la lampe', point: [-3.5, 1.35, -2], zone: boite([-5.2, -.5, -3.1], [-2.9, 1.75, -1.9]), action() {
      etat.lampe = !etat.lampe; dire(etat.lampe ? 'Mode clair.' : 'Mode sombre.', [], 2600);
    } },
    robot: { nom: () => 'Saluer le robot', point: () => [robot.position.x, robot.position.y + .75, 2.2], zone: () => boite([robot.position.x - .8, -1.9, 1], [robot.position.x + .8, 0, 2.4]), action() {
      robot.userData.feter(); dire('Mon robot : son cerveau est un vieux téléphone, qui commande les moteurs par Bluetooth.', [], 6500);
    } },
  };
  const boutons = $('objets');
  for (const [id, o] of Object.entries(objets)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'objet'; b.dataset.objet = id; b.append(document.createElement('span'));
    b.addEventListener('click', () => agir(id)); boutons.append(b); o.bouton = b;
  }
  const nommer = () => { for (const o of Object.values(objets)) { const n = o.nom(), s = o.bouton.firstChild; if (s.textContent !== n) s.textContent = n; } };
  function agir(id) { taire(); objets[id].bouton.classList.add('vu'); objets[id].action(); nommer(); }

  // ---------- La coupure de réseau ----------
  let coupe = 0, zoom = 0;
  function couper() {
    etat.reseau = false; coupe = COUPURE; ecran.sos('coupe');
    dire('Plus de réseau. Le SOS attend dans le téléphone.', [], COUPURE * 1000);
  }
  function retablir() {
    etat.reseau = true; etat.retour = 0; coupe = 0; ecran.sos('retour'); nommer(); taire();
    plusTard(() => { face = true; dire('Reparti tout seul. Mon essai en vrai : deux téléphones, 10 secondes sans réseau.', [['Voir Alerte Géo', projets[0].href]]); }, 1100);
  }

  // ---------- Viser et cliquer dans la scène ----------
  const lanceur = new T.Raycaster(), p = new T.Vector3(), v2 = new T.Vector2(), moniteur = boite([-2.55, .2, -3.6], [2.55, 3.7, -2.9]);
  function sous(x, y) {
    lanceur.setFromCamera(v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera); lanceur.ray.origin.sub(piece.position);
    let mieux = null, loin = Infinity;
    for (const [id, o] of [...Object.entries(objets), ['ecran', { zone: moniteur }]]) {
      const ici = lanceur.ray.intersectBox(typeof o.zone === 'function' ? o.zone() : o.zone, p); if (!ici) continue;
      const d = ici.distanceTo(lanceur.ray.origin); if (d < loin) { loin = d; mieux = id; }
    }
    return mieux;
  }
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') Object.assign(souris, { x: e.clientX, y: e.clientY, la: true }); });
  canvas.addEventListener('pointerdown', e => { if (enChambre()) Object.assign(souris, { x: e.clientX, y: e.clientY, la: true }); });
  canvas.addEventListener('click', e => {
    if (!enChambre()) return;
    const id = sous(e.clientX, e.clientY);
    if (id === 'ecran') etat.reseau ? document.querySelectorAll('#accueil .orbits a')[ecran.projet()].click() : agir('reseau');
    else if (id) agir(id); else if (!bulle.hidden) taire();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && enChambre() && !bulle.hidden) taire(); });

  // ---------- Image par image ----------
  let cap = 0, elan = 0, tx = 0, ty = 0, tape = 1, main = 0, ouverture = calme ? 1 : 0, vise = null;
  const suit = (a, b, k, dt) => calme ? b : a + (b - a) * (1 - Math.exp(-k * dt));
  function projeter(x, y, z) { p.set(x, y, z).add(piece.position).project(camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }

  function image(dt, t) {
    if (coupe && (coupe -= dt) <= 0) { coupe = 0; retablir(); }
    ouverture = Math.min(1, ouverture + dt / 2.6); zoom = suit(zoom, +!!coupe, 2.6, dt);
    // David : un ressort pour la chaise, le regard suit le visiteur
    const but = face ? Math.PI + Math.atan2(camera.position.x - piece.position.x, 13) : 0;
    if (calme) cap = but; else { elan += ((but - cap) * 34 - elan * 8) * dt; cap += elan * dt; }
    assis.rotation.y = cap; salut = Math.max(0, salut - dt);
    const [dx, dy] = projeter(0, 1.25, 0), tourne = Math.abs(cap) > 1.6;
    tx = suit(tx, tourne ? borne((souris.x - dx) / innerWidth * 1.5, -.6, .6) * souris.la : coupe ? -.35 : 0, 6, dt); ty = suit(ty, tourne ? borne((dy - souris.y) / innerHeight * .9, -.3, .3) * souris.la : 0, 6, dt);
    tape = suit(tape, +!(face || coupe), 7, dt); main = suit(main, +(salut > 0 && tourne), 9, dt);
    assis.userData.vivre(calme ? 1 : t, { tape, salue: main, x: tx, y: ty });
    // Le robot roule vers le curseur, sans passer sous le titre
    const large = innerHeight >= innerWidth ? 2.5 : 5.2, unite = Math.abs(projeter(1, -1, 1.7)[0] - projeter(0, -1, 1.7)[0]);
    const surRobot = vise === 'robot' || objets.robot.bouton.matches(':hover,:focus-visible');
    robot.userData.rouler(dt, t, !souris.la || surRobot ? null : borne((souris.x - projeter(0, -1, 1.7)[0]) / unite, -large, large), calme);

    ecran.image(dt, t, calme);
    for (const o of Object.values(objets)) {
      const [x, y] = projeter(...(typeof o.point === 'function' ? o.point() : o.point));
      o.bouton.style.transform = `translate(${borne(x, 24, innerWidth - 24) - 24}px,${y - 24}px)`; o.bouton.classList.toggle('gauche', x > innerWidth - 190);
    }
    if (!tactile && souris.la) {
      const dessus = document.elementFromPoint(souris.x, souris.y) === canvas ? sous(souris.x, souris.y) : null;
      if (dessus !== vise) { objets[vise]?.bouton.classList.remove('vise'); objets[dessus]?.bouton.classList.add('vise'); vise = dessus; canvas.style.cursor = dessus ? 'pointer' : 'default'; }
    }
    if (!bulle.hidden) {
      const etroit = innerHeight >= innerWidth, [x, y] = etroit ? projeter(0, -1.05, .9) : projeter(1.2, 1.15, 0), w = bulle.offsetWidth, h = bulle.offsetHeight;
      const gx = borne(etroit ? x - w / 2 : x + 16, 12, innerWidth - w - 12), gy = borne(etroit ? Math.min(y + 14, titre.getBoundingClientRect().top - h - 10) : y - h * .45 + zoom * 46, 70, innerHeight - h - 12);
      bulle.classList.toggle('dessous', etroit); bulle.style.transform = `translate(${Math.round(gx)}px,${Math.round(gy)}px)`;
    }
  }

  function accueillir() {
    nommer(); document.body.classList.add('chez-david');
    let deja; try { deja = sessionStorage.getItem('rencontre'); sessionStorage.setItem('rencontre', '1'); } catch { /* stockage refusé */ }
    if (deja) { ouverture = 1; return; }
    plusTard(() => {
      face = true; salut = 2.4; dire('Bonjour, moi c’est David.', [], 1e6);
      plusTard(() => dire('Touchez à tout, vous êtes chez moi.', [], 6000), 2600);
    }, calme ? 300 : 900);
  }
  function quitter() {
    taire(); coupe = 0; ecran.sos(null); Object.assign(etat, { reseau: true }); nommer(); boutons.inert = true; document.body.classList.remove('chez-david'); canvas.style.cursor = '';
  }
  /** Rapprochement de la caméra : vers David à l'ouverture, vers l'écran pendant la coupure. */
  return { image, accueillir, quitter, approche: () => 4.6 * (1 - ouverture) ** 3 + 3.2 * zoom };
}
