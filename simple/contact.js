// Sans logiciel de mail, un lien « mailto » ne fait rien : l'adresse est aussi copiée, et on le dit.
const mail = document.querySelector('.mail'), avis = document.querySelector('.avis');
mail.addEventListener('click', async () => {
  document.dispatchEvent(new Event('envoi'));
  try { await navigator.clipboard.writeText(mail.textContent.trim()); avis.textContent = 'Adresse copiée.'; } catch { /* le lien et l'adresse restent lisibles */ }
});
