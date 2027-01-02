// Carte de la galaxie, dans l'ordre de visite conseillé. « hausse » relève l'objet pour que le personnage ne le cache pas. « arret » est la distance où l'on s'arrête. « id » correspond à la fiche data-lieu de index.html.
import { Vector3 } from 'three';
import { planeteLushisure } from './lushisure.js';
import { planeteVillago, planeteCourrier, planeteVision, asteroides, constellation, station } from './planetes.js';
import { chambre } from './chambre.js';

export const LIEUX = [
  { id: 'lushisure', nom: 'Alerte Géo', position: [26, 5, -135], rayon: 14, objet: planeteLushisure },
  { id: 'villago', nom: 'VillaGo', position: [-72, -10, -205], rayon: 13, objet: planeteVillago },
  { id: 'courrier', nom: 'Courrier', position: [98, 26, -250], rayon: 10, objet: planeteCourrier },
  { id: 'vision', nom: 'Vision', position: [-14, 44, -325], rayon: 12, objet: planeteVision },
  { id: 'autres', hausse: 3, nom: 'Autres projets', position: [128, -26, -95], rayon: 12, arret: 25, objet: asteroides },
  { id: 'competences', hausse: 3, nom: 'Compétences', position: [-135, 36, -85], rayon: 15, arret: 28, objet: constellation },
  { id: 'apropos', hausse: 3, nom: 'À propos', position: [-50, 8, 62], rayon: 9.5, objet: chambre },
  { id: 'contact', hausse: 3.5, nom: 'Contact', position: [62, -20, -395], rayon: 9, objet: station },
].map(l => {
  const objet = l.objet(l.rayon), position = new Vector3(...l.position); objet.position.copy(position); objet.position.y += l.hausse || 0;
  return { arret: l.rayon * 2.75, ...l, objet, position };
});
