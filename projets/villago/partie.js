// La partie : le visiteur cherche une maison à louer, un soir de coupure.
import { agrandir } from '../detail.js';
import { jeu } from '../jeu.js';
import { rue } from './rue.js';

jeu({
  creer: rue,
  noms: { piscine: 'Avec piscine', etage: 'Avec étage', jardin: 'Avec jardin', fiches: 'Lire les fiches', visite: 'Demander une visite', porte: 'Entrer' },
  dessus: ['piscine', 'etage', 'jardin', 'visite'],
  async debut({ scene, avancer, proposer, finir }) {
    const accueil = 'Vous cherchez une maison à louer ? Choisissez celle qui vous plaît.';
    proposer(accueil); await scene.recommencer();
    const noire = nom => async () => { await scene.couper(nom); avancer(1); proposer('Coupure de courant : tout s’éteint. La pancarte ne vous avait rien dit.', { async fiches() { await scene.lire(); comparer('Sur VillaGo, l’eau et le courant sont écrits sur la fiche. Vous gardez la même ?'); } }); };
    proposer(accueil, { piscine: noire('piscine'), etage: noire('etage'), async jardin() { await scene.couper('jardin'); tenir('Coupure partout, sauf chez vous : elle a des panneaux solaires et un forage.'); } });

    function comparer(phrase) {
      const encore = nom => async () => { await scene.couper(nom); await scene.lire(); comparer('Encore dans le noir. Cherchez la fiche verte.'); };
      proposer(phrase, { piscine: encore('piscine'), etage: encore('etage'), async jardin() { await scene.couper('jardin'); tenir('Coupure partout, sauf chez vous. Elle est pour vous ?'); } }, { piscine: 'Réseau seul', etage: 'Réseau seul', jardin: 'Solaire et forage' });
    }
    function tenir(phrase) { avancer(2); proposer(phrase, { async visite() { await scene.demander(); avancer(3); proposer('Visite acceptée. On vous attend à la porte.', { async porte() { await scene.entrer(); finir('Bienvenue ! Je pilote le développement web et mobile de VillaGo. Lancement en préparation.'); } }); } }); }
  },
});

document.querySelector('[data-capture]').addEventListener('click', () => agrandir(document.querySelector('.fallback img')));
