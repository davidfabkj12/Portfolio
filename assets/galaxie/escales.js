// Le carnet reste dans cet onglet. Une simple approche en vol ne compte pas.
const links = document.querySelectorAll('.orbits a');
function markVisits() {
  try {
    for (const link of links) {
      const key = 'escale:' + new URL(link.href).pathname;
      if (link.getAttribute('aria-current') === 'page') sessionStorage.setItem(key, '1');
      if (sessionStorage.getItem(key)) {
        link.dataset.visited = '';
        link.setAttribute('aria-label', link.textContent.trim() + ', projet visité');
      }
    }
  } catch {
    // La navigation reste indépendante du stockage local.
  }
}
markVisits();
addEventListener('pageshow', markVisits);
