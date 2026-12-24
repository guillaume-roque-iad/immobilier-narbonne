import {addFilms, playerScript} from './videos.mjs';
import {referrals,referralBlock,generateReferrals} from './referrals.mjs';
import {createHash} from 'node:crypto';

// Operate on the final, translated templates. Never parse or rebuild form fields.
function block(html, start) {
  const pos = html.indexOf(start);
  if (pos < 0) throw Error('Missing layout block: '+start);
  const tag = start.match(/^<(\w+)/)[1];
  const tags = new RegExp('</?'+tag+'\\b[^>]*>','gi');
  tags.lastIndex = pos;
  let depth = 0, m;
  while ((m=tags.exec(html))) {
    depth += m[0][1] === '/' ? -1 : 1;
    if (!depth) return html.slice(pos,tags.lastIndex);
  }
  throw Error('Unclosed '+start);
}
const plain = s => s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const digest = s => createHash('sha256').update(s).digest('hex').slice(0,14);

export function redesign(read,write,external,origin) {
  generateReferrals(read,write,origin);
  const css = read('_build/redesign.css')+'\n'+read('_build/referrals.css');
  const sheet = 'static/'+digest(css)+'.css';
  write(sheet,css);
  const browse = external(read('_build/browse.js'));
  const fallback = block(read('index.html'),'<header class="site-header"')
    .replace(/logo-narbonne-(220|440)-20261005/g,'logo-narbonne-transparent-$1-20261219');
  return (html,file) => {
    const lang = file.startsWith('en/') ? 1 : file.startsWith('es/') ? 2 : 0;
    const t = (...values) => values[lang];
    const home = t('/','/en/','/es/');
    const route = '/'+file.replace(/(?:^|\/)index\.html$/,m=>m.startsWith('/')?'/':'').replace(/\.html$/,'');
    const referral = referrals[lang];
    const buy = home+t('acheter','buy','comprar');
    const sell = home+t('vendre-bien-narbonne','sell','vender');
    const value = home+t('estimation-immobiliere-narbonne','property-valuation','valoracion-inmobiliaria');
    const estimate = value+'#estimation-form';
    const prices = home+t('prix-immobilier-narbonne','property-prices','precios-inmobiliarios');
    const profile = home+'guillaume-roque';
    const reviews = home+t('avis-clients','reviews','opiniones');
    const hub = home+t('conseils/','advice/','consejos/');
    const inheritance = hub+t('vendre-bien-succession-narbonne','inherited-property','vivienda-heredada');
    const divorce = hub+t('estimation-bien-immobilier-divorce-narbonne','divorce-valuation','valoracion-divorcio');
    const label = t('Conseils','Advice','Consejos');
    const appraisal = t('Estimer mon bien','Value my property','Valorar mi vivienda');
    const search = t('Confier ma recherche','Tell me what you need','Encargar mi búsqueda');
    const catalogue = t('Biens disponibles','Available properties','Inmuebles disponibles');
    const groups = [
      [t('Acheter','Buy','Comprar'),[
        [buy,catalogue,t('Ancien et neuf, avec filtres','Filter all listings','Obra nueva y segunda mano')],
        [buy+'#programmes-neufs',t('Programmes neufs','New developments','Obra nueva')],
        [home+'#recherche',search]]],
      [t('Vendre','Sell','Vender'),[
        [sell,t('Les étapes de la vente','Selling step by step','Pasos para vender')],
        [estimate,t('Estimation gratuite','Free valuation','Valoración gratuita')],
        [prices,t('Prix au m²','Prices per m²','Precios por m²')],
        [inheritance,t('Succession','Inheritance','Herencia')],
        [divorce,t('Divorce','Divorce','Divorcio')]]],
      [t('Votre conseiller','Your adviser','Su asesor'),[
        [profile,'Guillaume Roque',t('Mon parcours et mes secteurs','Experience and areas covered','Mi trayectoria y mis zonas')],
        [reviews,t('Avis clients','Client reviews','Opiniones de clientes')],
        [referral.path,referral.name]]]
    ];
    const active = url => url===route || (url===estimate && route===value);
    const current = url => active(url)?' aria-current="page"':'';
    const guide = route.startsWith(hub) && route!==hub;
    const nav = groups.map(([name,links])=>`<details${links.some(([url])=>active(url))?' class="selected"':''}><summary>${name}</summary><div>${links.map(([url,text,hint])=>`<a href="${url}"${current(url)}>${text}${hint?'<small>'+hint+'</small>':''}</a>`).join('')}</div></details>`).join('');
    const menu = `<div class="nb-links" id="menu-principal">${nav}<a href="${hub}"${current(hub)} class="${guide && ![inheritance,divorce].includes(route)?'selected':''}">${label}</a><a href="${home}#contact">${t('Contact','Contact','Contacto')}</a><a class="nb-cta" href="${estimate}">${appraisal}</a></div>`;
    const navCode = read(home.slice(1)+'navigation.js');
    const navSrc = '/static/'+digest(navCode)+'.js';
    if (!html.includes('<header class="site-header"')) {
      const header = fallback.replace('aria-label="Navigation principale"',`aria-label="${t('Menu','Menu','Menú')}"`).replace('Ouvrir le menu',t('Ouvrir le menu','Open menu','Abrir menú'));
      html = html.replace(/<nav class="(?:article-nav|nb-simple)"[\s\S]*?<\/nav>/,'')
        .replace(/(<div id="cookieBanner"|<header class="hero"|<main\b)/,header+'$1');
    }
    const original = block(html,'<header class="site-header"');
    html = html.replace(original,original.replace(block(original,'<div class="nb-links"'),menu)
      .replace(/href="[^"]*" class="nb-brand"/,`href="${home}" class="nb-brand"`));
    const extra = html.includes(navSrc) || html.includes('/navigation.js') ? '' : `<script defer src="${external(navCode)}"></script>`;
    html = html.replace('</head>',`<link rel="stylesheet" href="/${sheet}">${extra}<script defer src="${browse}"></script></head>`);
    const kind = route===home?'home':route===value?'estimate':route===buy?'buy':route===hub?'hub':route===profile?'profile':route===sell?'sell':'inner';
    html = html.replace('<body',`<body data-layout="${kind}"`);
    if (route!==home) {
      const name = groups.flatMap(g=>g[1]).find(([url])=>active(url))?.[1] || (route===hub?label:plain(html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/)?.[0]||''));
      const crumb = `<nav class="trail" aria-label="${t('Fil d’Ariane','Breadcrumb','Ruta de navegación')}"><a href="${home}">${t('Accueil','Home','Inicio')}</a> › ${guide?'<a href="'+hub+'">'+label+'</a> › ':''}<span aria-current="page">${name}</span></nav>`;
      html = html.replace(/(<main[^>]*>)\s*(?:<!--[^>]*-->\s*)?<div style="padding:14px[^>]*>[^]*?<\/div>/,'$1')
        .replace(/<div class="(?:art-crumb|crumb)">[^]*?<\/div>/,'')
        .replace(/<a [^>]*class="back"[^>]*>[^<]*<\/a>/,'')
        .replace(/<p><a href="\/(?:en|es)\/">[^<]*<\/a> \/ <a href="[^"]+">[^<]*<\/a><\/p>/,'')
        .replace(/<a href="\/conseils\/">Conseils immobiliers<\/a>(?=<h1)/,'')
        .replace('</header>','</header>'+crumb);
    }
    // Keep original sections intact unless this is one of the redesigned landing pages.
    const old = block(html,'<main');
    let body = old;
    const heading = (title,url,text) => `<div class="row-title"><h2>${title}</h2><a href="${url}">${text}</a></div>`;
    if (route===home) {
      const hero = block(body,'<section class="hero"');
      const scores = [...block(body,'<div class="ascores"').matchAll(/<strong>(.*?)<\/strong>[^]*?<span[^>]*>(.*?)<\/span>/g)];
      const proof = scores.map(([,rating,n],i)=>`<div><b>${lang === 1 ? rating.replace(',', '.') : rating}</b>${plain(n).split(' ')[0]} ${t('avis','reviews','reseñas')} ${i?'Immodvisor':'Google'}</div>`).join('');
      const intro = `<section class="welcome"><div>${block(hero,'<h1').replace(/<\/?em>/g,'').replace(/\.<\/h1>/,'</h1>')}<p>${t('Guillaume Roque, conseiller immobilier indépendant iad France. De l’estimation gratuite à la signature chez le notaire, un seul interlocuteur.','Guillaume Roque, independent iad France property adviser. One point of contact from your free valuation to signing at the notary’s office.','Guillaume Roque, asesor inmobiliario independiente iad France. Un único interlocutor desde la valoración gratuita hasta la firma ante notario.')}</p><div class="actions"><a href="${estimate}">${t('Faire estimer mon bien','Get a free valuation','Valorar mi vivienda')}</a><a href="${buy}">${t('Voir les biens','View properties','Ver inmuebles')}</a></div><div class="proof">${proof}<div><b>${t('Depuis','Since','Desde')} 2013</b>${t('conseiller iad','iad adviser','asesor iad')}</div></div></div>${block(hero,'<picture')}</section>`;
      const cards = [...body.matchAll(/<li class="rv-card[^]*?<\/li>/g)].slice(0,3).map(([card])=>card.replace(/(<p class="google-review__text">)([^<]{125,170})\s[^<]+<\/p>/,'$1$2…</p>'));
      if (cards.length!==3 || scores.length!==2) throw Error('Review template changed '+file);
      const testimonials = `<section id="avis" class="tint">${heading(t('Des clients qui témoignent','What clients say','Lo que dicen mis clientes'),reviews,t('Lire tous les avis','Read all reviews','Ver todas las opiniones'))}<ul class="rail">${cards.join('')}</ul></section>`;
      const listings = block(body,'<section class="annonces"');
      let number=0;
      const preview = listings.replace(block(listings,'<div class="biens-intro"'),heading(t('Les dernières annonces','Latest listings','Últimos anuncios'),buy,t('Voir tous les biens','View all properties','Ver todos los inmuebles')))
        .replace(/<article\b[^]*?<\/article>/g,m=>++number<=3?m:'')
        .replace(block(listings,'<div class="journey-actions"'),'');
      const steps = `<section class="tint" id="services">${heading(t('Vendre en 4 étapes','Sell in 4 steps','Vender en 4 pasos'),sell,t('Découvrir les étapes','Explore the steps','Ver los pasos'))}${block(body,'<div class="svgrid"')}</section>`;
      const sectors = [...new Set([...block(body,'<section class="secteurs"').matchAll(/<a href="([^"]+)"/g)].map(m=>m[1])),hub+t('article-minervois','minervois','minervois')];
      const topics = [...block(body,'<div class="project-cards"').matchAll(/<a [^>]*href="([^"]+)"/g)].map(m=>m[1]);
      const chips = (urls,names) => '<div class="chips">'+urls.map((url,i)=>`<a href="${url}">${names[i]}</a>`).join('')+'</div>';
      const adviser = `<section id="guillaume" class="welcome"><div><h2>${t('Guillaume Roque, à votre écoute','Guillaume Roque, here to help','Guillaume Roque, a su disposición')}</h2><p>${t('Des conseils clairs et un accompagnement personnel, de la première visite à la signature chez le notaire.','Clear advice and personal support from your first viewing to completion.','Asesoramiento claro y acompañamiento personal desde la primera visita hasta la firma ante notario.')}</p><a class="outline" href="${profile}">${t('Découvrir mon parcours','About me','Mi trayectoria')}</a></div><div id="secteurs"><h3>${t('Mes secteurs','Areas I cover','Mis zonas')}</h3>${chips(sectors,[t('Narbonne et ses quartiers','Narbonne neighbourhoods','Barrios de Narbonne'),'Grand Narbonne &amp; Aude','Minervois'])}<h3>${t('Votre situation','Your circumstances','Su situación')}</h3>${chips(topics,[t('Succession','Inheritance','Herencia'),t('Divorce','Divorce','Divorcio'),t('Investir','Invest','Invertir')])}<a id="articles" href="${hub}">${t('Tous les conseils','All guides','Todas las guías')}</a></div></section>`;
      const hours = block(body,'<section class="local-insight office-hours"');
      const guideForm = block(body,'<details class="seller-guide-disclosure"');
      const news = block(body,'<section class="newsletter-section"');
      const contact = block(body,'<section id="contact"').replace('<div class="fr">',`<div class="fr"><span id="recherche"></span>`);
      const left = block(contact,'<div class="fl"');
      const bundle = contact.replace(left,left.slice(0,-6)+block(hours,'<p').replace(/<p>[^]*?<\/a> · /,'<p>')+`<details><summary>${t('Newsletter','Newsletter','Boletín')}</summary>${news}</details>`+guideForm+'</div>');
      const tip = '<section class="pt-panel pt-dark" id="propertips" aria-label="Propertips"><!--film-propertips--></section>';
      const scripts = body.match(/<script[^>]*>[^]*?<\/script>/g)||[];
      body = '<main id="contenu">'+intro+testimonials+preview+steps+tip+adviser+bundle+scripts.filter(s=>!bundle.includes(s)&&!s.includes('carTrack')).join('')+'</main>';
    }
    if (route===value) {
      const hero = block(body,'<section class="hero"');
      const form = block(body,'<section id="estimation-form"');
      const metrics = block(body,'<div class="metrics"');
      const period = block(body,'<div class="period4"');
      const calc = block(body,'<section class="local-insight" id="repere-local"');
      const left = block(form,'<div class="fl"');
      const title = '<h1>'+t('Estimation immobilière à Narbonne','Property valuation in Narbonne','Valoración inmobiliaria en Narbonne')+'</h1>';
      const proof = [...block(body,'<div class="ascores"').matchAll(/<strong>(.*?)<\/strong>[^]*?<span[^>]*>(.*?)<\/span>/g)].map(([,score,n])=>`<div><b>${score.includes('/')?score:score+'/5'}</b>${plain(n)}</div>`).join('');
      const jump = plain(block(hero,'<a href="#repere-local"'));
      const panel = form.replace(left,`<div class="fl">${title}<p>${t('Gratuite et sans engagement. Je vous réponds personnellement sous 24 heures.','Free, with no obligation. I will reply personally within 24 hours.','Gratuita y sin compromiso. Le responderé personalmente en 24 horas.')}</p><a class="calculator-link" href="#repere-local">${jump}</a><div class="proof">${proof}</div></div>`);
      // Preserve the local valuation guidance and contact details without repeating the pitch.
      const guidance = block(left,'<p class="answer5"');
      const contacts = block(left,'<div class="fcoords"');
      const questions = block(body,'<section class="services"');
      const faq = questions.replace(block(questions,'<div class="svgrid"'), grid =>
        grid.replace('class="svgrid"','class="valuation-faq"')
          .replace(/<div class="svcard">\s*<h3>([^]*?)<\/h3>([^]*?)<\/div>/g,
            '<details><summary>$1</summary>$2</details>'));
      const adviser = block(body,'<section class="guil"');
      if (!faq.includes('<details><summary>')) throw Error('Unexpected valuation FAQ in '+file);
      const steps = block(body,'<section class="services" id="etapes"');
      const compare = period.replace(/(<strong>)[^]*?\)\. /,'$1');
      body = body.replace(form,'').replace(metrics,'').replace(period,'').replace(hero,panel)
        .replace(calc,calc+compare).replace(questions,faq)
        .replace(steps, steps.replace('<div class="svgrid">',guidance+'<div class="svgrid">'))
        .replace(adviser,adviser.replace(/<\/div>\s*<\/section>$/,contacts+'</div></section>'));
      body = body.replace(block(body,'<div class="ascores"'),'');
    }
    if (lang === 1 && (route === value || route === reviews)) {
      // Only format aggregate ratings and their summaries, never customer quotes.
      const formatRatings = text => text.replace(/(\d),(\d+\/5\b)/g, '$1.$2');
      if (route === value) {
        body = body.replace(block(body, '<div class="proof"'), formatRatings)
          .replace(/<div id="carDots"[^>]*><\/div>\s*<p\b[^>]*>[^<]*/, formatRatings);
      } else {
        for (const start of ['<strong class="google-rating__score"', '<p class="google-panel__copy"', '<div class="ascores"']) {
          body = body.replace(block(body, start), formatRatings);
        }
      }
    }
    if (route===profile) {
      const feedback = block(body,'<section class="local-insight"');
      if (!feedback.includes('href="'+reviews+'"')) throw Error('Missing client reviews on '+file);
      body = body.replace(feedback,feedback+referralBlock(referral,'conseiller'));
    }
    if (route===profile || route===sell) {
      const hero = block(body,'<section class="hero"');
      const oldTitle = block(hero,'<h1');
      body = body.replace(oldTitle,oldTitle.replace(/<br\s*\/?>/g,' '));
    }
    if (route===sell) {
      const photo = block(body,'<div class="hero-right"');
      body = body.replace(photo,`<img class="sale-photo" src="/vente-terrasse.webp" alt="${t('Maison avec terrasse','House with terrace','Casa con terraza')}" width="640" height="480" fetchpriority="high">`);
      html = html.replace(/<link[^>]*rel="preload"[^>]*img-guillaume[^>]*>/g,'');
    }
    if (route===buy) {
      const intro = block(body,'<section class="buyer-intro"');
      const summary = block(body,'<div class="biens-intro"');
      const filters = block(body,'<div class="biens-filtres"');
      const sort = `<div><label for="biens-sort">${t('Trier par','Sort by','Ordenar por')}</label><select id="biens-sort"><option value="">${t('Plus récents','Newest first','Más recientes')}</option><option value="1">${t('Prix croissant','Price ascending','Precio ascendente')}</option><option value="-1">${t('Prix décroissant','Price descending','Precio descendente')}</option></select></div>`;
      const reset = block(filters,'<button id="biens-reset"');
      const grid = block(body,'<div class="biens-grid"');
      const status = block(body,'<p id="biens-resultat"');
      const source = block(body,'<p class="biens-source"');
      const title = '<h1>'+t('Acheter à Narbonne et alentours','Buy in and around Narbonne','Comprar en Narbonne y alrededores')+'</h1>';
      const actions = block(body,'<div class="biens-actions"');
      const more = actions.replace('id="biens-plus"',`id="biens-plus" data-one="${t('restant','left','restante')}" data-many="${t('restants','left','restantes')}"`);
      const newBuilds = block(intro,'<a class="journey-primary"');
      body = body.replace(intro,`<div class="row-title">${title}<a class="outline" href="${home}#recherche">${search}</a></div>`)
        .replace(summary,'').replace(source,'').replace(actions,'')
        .replace(block(body,'<div class="buyer-help"'),'')
        .replace(grid,grid+more+source)
        .replace(status,`<div class="listing-status">${newBuilds}${status}</div>`)
        .replace(filters,`<button hidden type="button" id="show-filters" aria-expanded="false" aria-controls="filters">${t('Filtrer les biens','Filter properties','Filtrar inmuebles')}</button>`+filters.replace(reset,'').replace('<div ','<div id="filters" ').slice(0,-6)+sort+reset+'</div>');
    }
    if (route===buy || route===sell) {
      const reading = block(body,'<section class="section wrap"');
      body = body.replace(reading,reading.replace(/<ul>(?=\s*<li><a )/g,'<ul class="reading-cards">'));
    }
    if (route===hub) {
      const groups = [...body.matchAll(/<section\b[^]*?<\/section>/g)].map(m=>m[0]).filter(g=>g.includes('<li'));
      if (groups.length!==3) throw Error('Guide themes changed '+file);
      const themes = groups.map(g=>plain(block(g,'<h2')));
      const featured = groups.map((group,i)=>block(group,'<li').match(/<a [^]*?<\/a>/)[0].replace('>','><small>'+themes[i]+'</small>')).join('');
      const controls = `<div class="featured">${featured}</div><div class="lookup" hidden><label for="guide-query">${t('Rechercher un guide','Search guides','Buscar una guía')}</label><input id="guide-query" type="search"><button data-theme="">${t('Tous','All','Todos')}</button>${themes.map((name,i)=>`<button data-theme="${i}">${name}</button>`).join('')} <span role="status">${t('Résultats','Results','Resultados')} <b id="guide-count"></b></span></div>`;
      body = body.replace(/<nav class="p4nav"[^>]*>[^]*?<\/nav>/,'');
      for (const [i,g] of groups.entries()) body = body.replace(g,(i===0?controls:'')+g.replace('class="rubrique"','').replace('<section','<section class="guide-group"'));
    }
    // Reject template drift before writing a page that loses a form or a public anchor.
    const forms = s => [...s.matchAll(/<form\b[^]*?<\/form>/g)].map(m=>m[0]).sort();
    if (JSON.stringify(forms(old))!==JSON.stringify(forms(body))) throw Error('Form changed: '+file);
    if (route===home) {
      for (const id of ['contact','recherche','newsletter','guide-vendeur','avis','annonces','services','guillaume','secteurs','articles']) {
        if (body.split('id="'+id+'"').length!==2) throw Error('Missing or duplicated anchor: '+file+'#'+id);
      }
    }
    if (route === home || route === referral.path) {
      body = addFilms(body, file, referral.lang, route === home);
      const player = external(playerScript(read('_build/videos.js'), referral.lang));
      const portrait = route === home ? read('_build/propertips-video.css') : '';
      html = html.replace('</head>',`<style>${read('_build/videos.css')}${portrait}</style><script defer src="${player}" fetchpriority="low"></script></head>`);
    }
    html = html.replace(old,()=>body)
      .replace(/(<div class="topbar-inner">\s*<span>)[^<]+/, '$1'+t('Votre projet immobilier à Narbonne. Un conseiller à vos côtés.','Your property adviser in Narbonne.','Su asesor inmobiliario en Narbonne.'))
      .replace(/(<a href="tel:[^"]+">)[^<]+(<\/a>\s*<nav class="lang-nav")/,'$1'+t('06 62 10 83 96','+33 6 62 10 83 96','+33 6 62 10 83 96')+'$2');
    const topLink = `<a class="pt-top" href="${referral.path}">${referral.top}</a>`;
    const footerLink = `<a class="pt-footer" href="${referral.path}">${referral.name}</a>`;
    if (html.includes('class="topbar-inner"')) {
      html = html.replace(/<div class="topbar-inner">(?:\s*<span>[^<]*<\/span>)?/,m=>m+topLink);
    }
    if (html.includes('<div class="fc">')) {
      html = html.replace(/<div class="fc">[^]*?<\/div>/,m=>m.slice(0,-6)+footerLink+'</div>');
    } else if (html.includes('</footer>')) {
      html = html.replace('</footer>',footerLink+'</footer>');
    }
    if (route===hub) {
      html = html.replace(/<div class="mobile-project-bar"[^]*?<\/div>/,'');
      html = html.replace('</body>',`<div class="mobile-project-bar"><a href="tel:+33662108396">${t('Appeler','Call','Llamar')}</a><a href="${estimate}">${t('Estimer','Valuation','Valorar')}</a></div></body>`);
    }
    return html.replace(/<a\b[^>]*>[^]*?<\/a>/gi,a=>{
      if (/^<a\b[^>]*href="https:\/\/(?:www\.)?iadfrance\.fr\//i.test(a)) {
        const arrow = '<span class="iad-arrow" aria-hidden="true">↗︎</span>';
        const clean = a.replace(/<svg[^>]*material-symbol--arrow[^>]*>[^]*?<\/svg>/g,'').replace(/[→↗]/g,'');
        return clean.includes('class="bien-lien"')
          ? clean.replace(/(<span class="bien-lien">[^<]*?)\s*<\/span>/,'$1 '+arrow+'</span>')
          : clean.replace(/\s*<\/a>$/,' '+arrow+'</a>');
      }
      if (a.includes('hreflang=') || !/^<a\b[^>]*href="(?:https:\/\/immobiliernarbonne\.com\/|\/|#)/i.test(a)) return a;
      a = a.replace('href="https://immobiliernarbonne.com'+value+'"','href="'+estimate+'"');
      return a.replaceAll('↗','').replace(`href="${value}"`,`href="${estimate}"`);
    }).replace(/(<button\b[^>]*>[^<]*)↗/g,'$1');
  };
}
