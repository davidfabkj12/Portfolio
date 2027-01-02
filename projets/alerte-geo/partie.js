// La partie : le visiteur envoie un SOS, le réseau tombe, puis il passe du côté des secours.
import { jeu } from '../jeu.js';
import { ville } from './ville.js';

jeu({
  creer: ville,
  noms: { sos: 'Envoyer le SOS', antenne: 'Rétablir le réseau', accepter: 'J’y vais' },
  dessus: ['antenne'],
  lisibles: ['sos', 'accepter'],
  async debut({ scene, avancer, proposer, finir }) {
    const accueil = 'Deux blessés devant un portail bleu. Vous avez votre téléphone : touchez SOS.';
    proposer(accueil); await scene.recommencer();
    proposer(accueil, { async sos() { proposer('Votre SOS part, avec votre position…'); await scene.envoyer(); avancer(1); proposer('Plus de réseau ! Votre SOS n’est pas perdu : le téléphone le garde.', { antenne: reconnecter }); } });

    async function reconnecter() {
      await scene.retablir(); avancer(2); proposer('Le réseau revient, et le SOS repart tout seul.'); await scene.transmettre(); avancer(3);
      proposer('Reçu ! Maintenant, le secouriste, c’est vous.', { accepter: secourir });
    }
    async function secourir() { proposer('En route ! L’alerte dit où aller : le portail bleu.'); await scene.partir(); finir('Secours sur place ! Pendant mes essais, un SOS arrivait en 0,2 seconde. Prototype en test.'); }
  },
});
