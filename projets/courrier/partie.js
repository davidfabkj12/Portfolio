// La partie : le visiteur tient le guichet pour une lettre, de son arrivée à son retour.
import { jeu } from '../jeu.js';
import { guichet } from './guichet.js';

jeu({
  creer: guichet,
  noms: { tampon: 'Enregistrer', sante: 'Santé', travaux: 'Travaux', finances: 'Finances', telephone: 'Lire le SMS', registre: 'Registre papier', ordi: 'Le système' },
  dessus: ['sante', 'travaux', 'finances'],
  async debut({ scene, avancer, proposer, finir }) {
    const accueil = 'Un courrier vient d’arriver. À vous : enregistrez-le.';
    proposer(accueil); await scene.recommencer();
    proposer(accueil, { async tampon() { await scene.tamponner(); avancer(1); trier('N° 0042, attribué tout seul. La lettre parle d’une route abîmée : quel service ?'); } });

    function trier(phrase) {
      const erreur = nom => async () => { await scene.classer(nom, false); trier('Raté, elle revient. Regardez le dessin sur la lettre.'); };
      proposer(phrase, { sante: erreur('sante'), finances: erreur('finances'), async travaux() { await scene.classer('travaux', true); avancer(2); scene.sonner(); proposer('Bien classée. Le service est prévenu par SMS.', { telephone: lire }); } });
    }
    async function lire() { await scene.lire(); avancer(3); proposer('Des semaines plus tard, on vous réclame cette lettre. Où chercher ?', { registre: feuilleter, ordi: retrouver }); }
    async function feuilleter() { await scene.feuilleter(); proposer('Page 12, page 57, toujours rien… Essayez le système.', { ordi: retrouver }); }
    async function retrouver() { await scene.retrouver(); finir('Retrouvée ! J’ai conçu et livré ce système pour remplacer le registre papier.'); }
  },
});
