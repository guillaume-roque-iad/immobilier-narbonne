// Only the French home and referral page use the French-language films.
function film(id, title, description) {
  const base = '/videos/video-' + id;
  return `<div class="film-fr">
    <video id="film-${id}" muted loop playsinline preload="none" width="1920" height="1080"
      aria-label="${description}" data-poster="${base}-poster.webp" data-src="${base}.mp4"></video>
    <button type="button" aria-controls="film-${id}" data-title="${title}" aria-label="Lire la vidéo — ${title}">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M5 3v14l12-7Z"/><path d="M4 3h4v14H4zm8 0h4v14h-4z"/>
      </svg>
    </button>
  </div>`;
}

export function addFilms(body, file) {
  function insert(marker, video) {
    if (body.split(marker).length !== 2) throw Error('Emplacement vidéo introuvable ou dupliqué dans '+file);
    body = body.replace(marker, () => video + marker);
  }
  if (file === 'index.html') {
    insert('<div class="svgrid"', film('vendre-en-4-etapes', 'Vendre en 4 étapes',
      'Vendre en 4 étapes : estimer, mettre en valeur et diffuser, visiter et négocier, avancer jusqu’à la signature'));
    insert('</div><div id="secteurs">', film('accueil-immobilier-narbonne', 'Guillaume Roque, à votre écoute',
      'Guillaume Roque, conseiller immobilier iad à Narbonne : présentation, avis clients et estimation gratuite'));
  } else if (file === 'devenir-apporteur-affaires.html') {
    insert('<section class="pt-panel pt-dark" id="calculateur">', film('apporteur-affaires', 'Recommander un proche',
      'Recommandez un proche et recevez 6 % de la commission d’agence si la transaction aboutit'));
  }
  return body;
}
