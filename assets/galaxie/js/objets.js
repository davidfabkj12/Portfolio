// Les objets à toucher autour d'un lieu : rochers des autres projets, constellation des compétences.
// Chaque objet est un vrai bouton HTML posé sur la scène ; on peut aussi toucher l'objet lui-même.
import * as T from 'three';

export function aToucher({ camera, hote, annonce, lieux, calme }) {
  const ECHELLE = 1.3, p = new T.Vector3(), lanceur = new T.Raycaster(), v2 = new T.Vector2(), boule = new T.Sphere();
  const tout = [];
  for (const lieu of lieux) for (const [id, noeud] of Object.entries(lieu.objet.userData.objets || {})) {
    const detail = document.querySelector(`[data-lieu=${lieu.id}] [data-detail=${id}]`), b = document.createElement('button'), s = document.createElement('span');
    b.type = 'button'; b.className = 'objet nomme'; b.dataset.objet = id; b.hidden = true; s.textContent = detail.dataset.nom; b.append(s);
    const o = { id, lieu, noeud, detail, bouton: b, taille: 1, tour: 0 }; b.addEventListener('click', () => choisir(o)); hote.append(b); tout.push(o);
  }
  const de = lieu => tout.filter(o => o.lieu === lieu);

  /** Montre le détail d'un objet, et lui seul. */
  function choisir(o, dire = true) {
    for (const a of de(o.lieu)) { const oui = a === o; a.choisi = oui; a.detail.classList.toggle('choisi', oui); a.bouton.setAttribute('aria-pressed', oui); a.bouton.classList.toggle('vu', oui); }
    if (dire) { o.tour = Math.PI * 2; annonce.textContent = o.detail.textContent.replace(/\s+/g, ' ').trim(); }
  }
  for (const lieu of lieux) { const [premier] = de(lieu); if (premier) choisir(premier, false); }

  /** L'objet sous le doigt, s'il y en a un. */
  function sous(x, y, lieu) {
    lanceur.setFromCamera(v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
    return de(lieu).map(o => ({ o, d: o.noeud.getWorldPosition(p).distanceTo(camera.position), touche: lanceur.ray.intersectsSphere(boule.set(p.setY(p.y + o.noeud.userData.milieu * ECHELLE), 3.6)) })).filter(a => a.touche).sort((a, b) => a.d - b.d)[0]?.o;
  }

  /** Affiche les boutons du lieu, ou les range tous. */
  let avant = null;
  function montrer(lieu) { if (lieu === avant) return; for (const o of tout) o.bouton.hidden = o.lieu !== lieu; hote.hidden = !de(lieu).length; avant = lieu; }
  /** À chaque image, après la caméra : l'objet choisi grandit, chaque étiquette suit le sien. */
  function image(dt, lieu) {
    montrer(lieu);
    for (const o of tout) {
      const but = o.choisi && o.lieu === lieu ? 1.22 : 1; o.taille = calme ? but : o.taille + (but - o.taille) * (1 - Math.exp(-9 * dt)); o.noeud.scale.setScalar(ECHELLE * o.taille);
      if (calme) o.tour = 0; else o.tour *= Math.exp(-4 * dt); o.noeud.rotation.y += o.tour;
      if (o.lieu !== lieu) continue;
      o.noeud.getWorldPosition(p); p.y -= o.noeud.userData.pied * ECHELLE * o.taille; p.project(camera);
      const d = o.bouton.firstChild.offsetWidth / 2 + 6, x = Math.max(d, Math.min(innerWidth - d, (p.x + 1) / 2 * innerWidth));
      o.bouton.style.transform = `translate(${x - 24}px,${(1 - p.y) / 2 * innerHeight - 2}px)`;
    }
  }
  return { choisir, sous, image, premier(lieu) { montrer(lieu); return de(lieu).find(o => o.choisi)?.bouton; }, viser(o) { for (const a of tout) a.bouton.classList.toggle('vise', a === o); } };
}
