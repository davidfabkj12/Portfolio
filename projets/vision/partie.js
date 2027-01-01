// La partie : trouver l'image générée, puis ne plus lâcher le chat qui s'en échappe.
import { jeu } from '../jeu.js';
import { galerie } from './galerie.js';

jeu({
  creer: galerie,
  noms: { velo: 'Le vélo', chat: 'Le chat', maison: 'La maison', camera: 'Analyser', minou: 'L’encadrer', balle: 'Lancer' },
  dessus: ['camera', 'minou', 'balle'],
  async debut({ scene, avancer, proposer, finir }) {
    const accueil = 'Deux photos, une image générée par IA. Trouvez la fausse.';
    proposer(accueil); await scene.recommencer(); trier(accueil);

    function trier(phrase) {
      const vraie = nom => async () => { await scene.refuser(nom); trier('Non, celle-ci est vraie. Comptez les roues, les fenêtres, les queues…'); };
      proposer(phrase, { velo: vraie('velo'), maison: vraie('maison'), async chat() { await scene.trouver(); avancer(1); proposer('Deux queues, bien vu ! Et la caméra, qu’en dit-elle ?', { camera: analyser }); } });
    }
    async function analyser() { await scene.analyser(); avancer(2); proposer('Démasqué, il s’échappe ! Touchez-le pour l’encadrer.', { minou: encadrer }); }
    async function encadrer() { await scene.cadrer(); avancer(3); proposer('Reconnu. Lancez la balle : la caméra le retrouve à chaque image.', { async balle() { await scene.lancer(); finir('Mes deux projets de vision : trier photo ou image générée, et reconnaître un objet en direct.'); } }); }
  },
});
