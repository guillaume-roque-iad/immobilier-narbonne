import {createHash} from 'node:crypto';
import {copyFileSync, readFileSync} from 'node:fs';

// Each new soundtrack has its own cache key, even when the source name is unchanged.
function mediaURL(base) {
  const source = new URL('..' + base + '.mp4', import.meta.url);
  const version = createHash('sha256').update(readFileSync(source)).digest('hex').slice(0,16);
  const path = base + '.' + version + '.mp4';
  copyFileSync(source, new URL('..' + path, import.meta.url));
  return path;
}

// Only the French home and referral page use the French-language films.
function film(id, title, description, width = 1920, height = 1080) {
  const base = '/videos/video-' + id;
  return `<div class="film-fr">
    <video id="film-${id}" muted loop playsinline preload="none" width="${width}" height="${height}"
      aria-label="${description}" data-poster="${base}-poster.webp" data-src="${mediaURL(base)}"></video>
    <button type="button" aria-controls="film-${id}" data-title="${title}" aria-label="Lire la vidéo — ${title}">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M5 3v14l12-7Z"/><path d="M4 3h4v14H4zm8 0h4v14h-4z"/>
      </svg>
    </button>
    <button class="film-sound" type="button" aria-controls="film-${id}" aria-label="Activer le son — ${title}" title="Activer le son">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polygon points="2,9 6,9 12,4 12,20 6,15 2,15" fill="currentColor"/>
        <path d="M16 9l6 6m0-6-6 6"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>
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
    insert('<div class="pt-six">', film('propertips-accueil', 'Propertips',
      'Recommander un proche qui souhaite vendre ou acheter avec Propertips', 1080, 1920));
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
