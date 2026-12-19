// Final pass on all languages, including standalone guides and noindex pages.
const sizes = '(max-width:760px) 88vw, 420px';
const logo = '/logo-narbonne-220-20261005.webp';
const valuations = new Set(['estimation-immobiliere-narbonne.html','en/property-valuation.html','es/valoracion-inmobiliaria.html']);

// Les modèles utilisent soit le logo historique, soit un srcset déjà optimisé.
// Après normalisation, ne remplacer que le logo de navigation et son préchargement.
function headerLogo(tag) {
  return tag.replace(/\/logo-narbonne-(220|440)-20261005\.webp/g,
    '/logo-narbonne-transparent-$1-20261219.webp');
}

function portrait(tag, format) {
  const candidates = [480,720,900].map(w =>
    '/img-guillaume-'+w+(w===480?'':'-p2')+'.'+format+' '+w+'w'
  );
  return '<source type="image/'+format+'" srcset="'+candidates.join(', ')+'" sizes="'+sizes+'">';
}

function share(html,file,origin) {
  const valuation = valuations.has(file);
  const lang = file.split('/')[0];
  const alt = valuation ? {
    en:'Guillaume Roque — Property valuation in Narbonne',
    es:'Guillaume Roque — Valoración de inmuebles en Narbona'
  }[lang] || 'Guillaume Roque — Estimer votre bien à Narbonne' : {
    en:'Guillaume Roque — Selling your property in Narbonne',
    es:'Guillaume Roque — Vender tu vivienda en Narbona'
  }[lang] || 'Guillaume Roque — Vendre votre bien à Narbonne';
  const url = origin+(valuation?'/og-estimation-p2.jpg':'/og-image.jpg?v=p2');
  const current = html.match(/<meta property="og:image"[^>]*>/i)?.[0];
  if (!current || current.includes('/og-image.jpg') || valuation) {
    html = html.replaceAll(origin+'/og-image.jpg"',url+'"')
      .replace(/<meta property="og:image(?::alt|:width|:height)?"[^>]*>/gi,'')
      .replace('</head>','<meta property="og:image" content="'+url+'"><meta property="og:image:alt" content="'+alt+'"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"></head>');
  } else if (!html.includes('property="og:image:alt"')) {
    const title = html.match(/<title>([^<]*)<\/title>/i)[1].replaceAll('"','&quot;');
    html = html.replace(current,()=>current+'<meta property="og:image:alt" content="'+title+'">');
  }
  return html;
}

export function optimise(html,file,origin,metricool) {
  html = html.replace(/montserrat-(400|700)-latin\.woff2/g,'montserrat-$1-fr-20261005.woff2')
    .replaceAll('src="/metricool-consent.js"', 'src="'+metricool+'"')
    .replace(/<source type="image\/(avif|webp)" srcset="\/img-guillaume-[^>]+>/g,portrait)
    .replace(/<img [^>]*src="\/logo-immobilier-narbonne-guillaume-roque-20261004.webp"[^>]*>/g,tag=>{
      const size = tag.includes('ft-site-logo')?'160px':'(max-width:760px) 120px, 160px';
      return tag.replace(/src="[^"]+"/,'src="'+logo+'" srcset="'+logo+' 220w, /logo-narbonne-440-20261005.webp 440w" sizes="'+size+'"');
    })
    .replace(/<img\b[^>]*class="nb-site-logo"[^>]*>/g,headerLogo)
    .replace(/<link\b[^>]*rel="preload"[^>]*>/g,headerLogo)
    .replace(/<img [^>]*class="bien-image"[^>]*>/g,tag=>tag
      .replace(/ (width|height)="[^"]*"/g,'').replace('<img ','<img width="600" height="450" '));
  // A stylesheet inside noscript is the required fallback for the asynchronous preload.
  const active = html.replace(/<noscript>[\s\S]*?<\/noscript>/gi,'');
  if (/<link rel="stylesheet" href="\/annonces\.css/.test(active)) throw Error(file+' blocking annonces.css');
  return share(html,file,origin);
}
