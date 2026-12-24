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

const copy = {
  fr: {
    play:'Lire', pause:'Mettre en pause', object:' la vidéo', unmute:'Activer le son', mute:'Couper le son',
    portrait:['Propertips', 'Recommander un proche qui souhaite vendre ou acheter avec Propertips'],
    steps:['Vendre en 4 étapes', 'Vendre en 4 étapes : estimer, mettre en valeur et diffuser, visiter et négocier, avancer jusqu’à la signature'],
    adviser:['Guillaume Roque, à votre écoute', 'Guillaume Roque, conseiller immobilier iad à Narbonne : présentation, avis clients et estimation gratuite'],
    referral:['Recommander un proche', 'Recommandez un proche et recevez 6 % de la commission d’agence si la transaction aboutit']
  },
  en: {
    play:'Play', pause:'Pause', object:' video', unmute:'Unmute', mute:'Mute',
    portrait:['Propertips', 'Refer a friend who wants to buy or sell a property through Propertips'],
    steps:['Sell in 4 steps', 'Selling in four steps: valuation, presentation and marketing, viewings and negotiation, then completion'],
    adviser:['Guillaume Roque, here to help', 'Meet Guillaume Roque, your iad property adviser in Narbonne, read client reviews and get a free valuation'],
    referral:['Refer a friend', 'Refer a friend and receive 6% of the agency commission if the transaction goes through']
  },
  es: {
    play:'Reproducir', pause:'Pausar', object:' el vídeo', unmute:'Activar el sonido', mute:'Silenciar',
    portrait:['Propertips', 'Recomiende a un conocido que quiera vender o comprar un inmueble a través de Propertips'],
    steps:['Vender en 4 pasos', 'Vender en cuatro pasos: valoración, presentación y difusión, visitas y negociación, y acompañamiento hasta la firma'],
    adviser:['Guillaume Roque, a su disposición', 'Conozca a Guillaume Roque, asesor inmobiliario iad en Narbonne, las opiniones de sus clientes y la valoración gratuita'],
    referral:['Recomendar a un conocido', 'Recomiende a un conocido y reciba el 6 % de la comisión de agencia si se completa la transacción']
  }
};

// Generate the same player with just the labels for the current page.
export function playerScript(template, lang) {
  return template.replace(/\{\{(play|pause|object|mute|unmute)\}\}/g,
    (_, key) => copy[lang][key].replaceAll("'", "\\'"));
}

function film(lang, id, [title, description], width = 1920, height = 1080) {
  const labels = copy[lang];
  const base = '/videos/video-' + id + (lang === 'fr' ? '' : '-' + lang);
  const poster = base + (lang === 'fr' ? '-poster.webp' : '-poster.jpg');
  return `<div class="film-fr">
    <video id="film-${id}" muted loop playsinline preload="none" width="${width}" height="${height}"
      aria-label="${description}" data-poster="${poster}" data-src="${mediaURL(base)}"></video>
    <button type="button" aria-controls="film-${id}" data-title="${title}" aria-label="${labels.play}${labels.object} — ${title}">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M5 3v14l12-7Z"/><path d="M4 3h4v14H4zm8 0h4v14h-4z"/>
      </svg>
    </button>
    <button class="film-sound" type="button" aria-controls="film-${id}" aria-label="${labels.unmute} — ${title}" title="${labels.unmute}">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polygon points="2,9 6,9 12,4 12,20 6,15 2,15" fill="currentColor"/>
        <path d="M16 9l6 6m0-6-6 6"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>
      </svg>
    </button>
  </div>`;
}

export function addFilms(body, file, lang, isHome) {
  function insert(marker, video) {
    if (body.split(marker).length !== 2) throw Error('Emplacement vidéo introuvable ou dupliqué dans '+file);
    body = body.replace(marker, () => video + marker);
  }
  const labels = copy[lang];
  if (isHome) {
    insert('<!--film-propertips-->', film(lang, 'propertips-accueil', labels.portrait, 1080, 1920));
    insert('<div class="svgrid"', film(lang, 'vendre-en-4-etapes', labels.steps));
    insert('</div><div id="secteurs">', film(lang, 'accueil-immobilier-narbonne', labels.adviser));
  } else {
    insert('<section class="pt-panel pt-dark" id="calculateur">', film(lang, 'apporteur-affaires', labels.referral));
  }
  return body;
}
