import {extraSections} from './editorial.mjs';
const sales = [
 ['Narbonne',1097,228000,2699],['Narbonne',2032,100000,2222,1],
 ['Carcassonne',1169,148200,1638],['Carcassonne',1125,67500,1253,1],
 ['Lézignan-Corbières',354,150000,1761],['Lézignan-Corbières',106,77350,1390,1],
 ['Quarante',86,114000,1508],['Saint-Chinian',89,127000,1606],['Saint-Pons-de-Thomières',74,59894,793]
];
const rowsFor = {'article-aude':[0,2,4],'article-carcassonne':[2,3],'article-lezignan':[4,5],
 'article-quarante':[6],'article-saint-chinian':[7],'article-saint-pons':[8],'article-herault-hauts-cantons':[6,7,8],
 'article-narbonne':[0,1],'barometre-immobilier-narbonne-minervois':sales.map((_,i)=>i)};
export function guideContent({page,guides,lang,source,esc}) {
 const t=(a,b)=>lang==='en'?a:b;
 const fmt=new Intl.NumberFormat(t('en-GB','es-ES'),{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'});
 const groups=[
 [t('Buying and investing','Comprar e invertir'),['guide-3-acheter','acheter-appartement-copropriete-narbonne','acheter-maison-narbonne-risque-inondation','acheter-terrain-constructible-narbonne-verifications','investir-narbonne','article-narbonne']],
 [t('Valuations and selling','Valoración y venta'),Object.keys(guides).filter(k=>/^(vendre|estimation|diagnostics|honoraires|combien|juste|erreurs|article-(delai|erreurs|juste))/.test(k))],
 ];
 groups.push([t('Local markets and sale prices','Mercado local y precios de venta'),Object.keys(guides).filter(k=>!groups.some(([,a])=>a.includes(k)))]);
 const links=keys=>'<ul>'+keys.filter(k=>guides[k]).map(k=>' <li><a href="/conseils/'+k+'">'+esc(guides[k][lang].title)+'</a></li>').join('')+'</ul>';
 const icon=source.match(/<span class="gelule-iad gelule-[^"]+"[^>]*><img [^>]+><\/span>/)?.[0]||'';
 const g=guides[page.key]?.[lang];
 const title=g?.title || page[lang][1];
 const lead=g?.lead || page[lang][2];
 const dates=[...source.matchAll(/<time[^>]+datetime="(\d{4}-\d\d-\d\d)[^"]*"/g)].map(m=>m[1]);
 const date=[...dates,g?.revised].filter(Boolean).sort().at(-1);
 let body='';
 if(!g) {
  body=groups.map(([name,keys])=>'<section><h2>'+name+'</h2>'+links(keys)+'</section>').join('');
 } else {
  const sources=new Map();
  for(const [,href] of (source.match(/<main\b[\s\S]+?<\/main>/)?.[0]||'').matchAll(/<a\b[^>]*href="(https:\/\/[^"]+)"/g)){
   const host=new URL(href).hostname.replace(/^www\./,'');
   if(/(?:\.gouv\.fr|^service-public\.fr|^anil\.org|^insee\.fr|^immovrai\.com|^iadfrance\.fr|^enedis\.fr|^edf-oa\.fr|^narbonne\.fr|\.arcep\.fr)$/.test(host)&&!sources.has(host)) sources.set(host,href);
  }
  body=`<h2${page.key==='guide-3-acheter'?' id="frais-acquisition"':''}>${esc(g.heading)}</h2><p>${esc(g.detail)}</p>`;
  const rows=rowsFor[page.key];
  if(rows)body+=`<div class="price-list" role="region" tabindex="0" aria-label="DVF 2023–2025"><table><caption>DVF 2023–2025 · ${t('Selected sales','Ventas seleccionadas')}</caption><thead><tr><th>${t('Town','Municipio')}</th><th>${t('Type','Tipo')}</th><th>${t('Sales','Ventas')}</th><th>${t('Median','Mediana')}</th><th>€/m²</th></tr></thead><tbody>${rows.map(i=>{const [town,n,price,unit,flat]=sales[i];return `<tr><th scope="row">${town}</th><td>${flat?t('Flat','Piso'):t('House','Casa')}</td><td>${n}</td><td>${fmt.format(price)}</td><td>${fmt.format(unit)}</td></tr>`}).join('')}</tbody></table></div>`;
  body+=extraSections(g,page.key,t,esc,sources);
  body+=`<h2>${t('Your next step','Su siguiente paso')}</h2><p>${esc(g.action)}</p>`;
  if(sources.size)body+='<p class="refs">'+t('Sources in French','Fuentes en francés')+' · '+[...sources].map(([host,url])=>'<a href="'+esc(url.replaceAll('&amp;','&'))+'">'+esc(host)+'</a>').join(' · ')+'</p>';
  const [,related]=groups.find(([,keys])=>keys.includes(page.key));
  const byTopic={
    'buying-a-flat':['buyers-guide','flood-risk','rental-investment'],
    'flood-risk':['building-plot','buyers-guide','narbonne-neighbourhoods'],
    'inherited-property':['home-value','sale-surveys','iad-fees'],
    'home-value':['dvf-market-report','house-asking-price','iad-fees'],
    'iad-fees':['house-asking-price','selling-times','inherited-property'],
    'rental-investment':['buying-a-flat','tenanted-property','narbonne-neighbourhoods'],
    'aude':['carcassonne','lezignan-corbieres','narbonne'],
    'narbonne':['narbonne-neighbourhoods','flood-risk','buying-a-flat'],
    'solar-panels':['sale-surveys','home-value','house-asking-price'],
    'buyers-guide':['buying-a-flat','building-plot','flood-risk']
  };
  const ordered=byTopic[guides[page.key].en.slug]?.map(slug=>Object.keys(guides).find(k=>guides[k].en.slug===slug));
  const order=related.indexOf(page.key);
  body+='<h2>'+t('Related guides','Otras guías')+'</h2>'+links(ordered||[...related.slice(order+1),...related.slice(0,order)].slice(0,3));
 }
 return `<main id="contenu" class="local-guide"><div class="guide-head"><div>${icon}<p><a href="/">${t('Home','Inicio')}</a> / <a href="/conseils/">${t('Property guides','Guías inmobiliarias')}</a></p><h1>${esc(title)}</h1><p>${t('By','Por')} <a href="/guillaume-roque">Guillaume Roque</a>${date?' · '+t('Updated','Actualizado el')+' <time datetime="'+date+'">'+new Date(date+'T12:00Z').toLocaleDateString(t('en-GB','es-ES'),{dateStyle:'long',timeZone:'Europe/Paris'})+'</time>':''}</p></div></div><article><p class="intro">${esc(lead)}</p>${body}<div class="guide-action"><a href="/acheter">${t('Browse properties','Ver inmuebles')} →</a><a href="/estimation-immobiliere-narbonne#estimation-form">${t('Get a free valuation','Valoración gratuita')} →</a></div><p><a href="/#contact">${t('Contact Guillaume','Contactar con Guillaume')}</a></p></article></main>`;
}
export const guideStyles=`
.local-guide{background:white;color:#24374b;overflow-wrap:anywhere}
.local-guide .guide-head{padding:42px 6vw;background:#f0f9fc}
.local-guide .guide-head>div,.local-guide article{width:min(100%,800px);margin:auto}
.local-guide .guide-head .gelule-iad{--taille:56px;float:right;margin-left:12px}
.local-guide h1{color:#172e42;font-size:clamp(29px,4vw,48px);font-weight:750;line-height:1.13;margin:20px 0;letter-spacing:-.03em;text-wrap:balance}
.local-guide article{padding:32px 0 64px}
.local-guide h2{font-size:clamp(22px,3vw,29px);line-height:1.25;margin:1.4em 0 .55em;color:#142d40;letter-spacing:-.02em}
.local-guide p,.local-guide li{line-height:1.7;font-size:16px;margin:.7em 0}
.local-guide .intro{font-size:19px;line-height:1.6}
.local-guide .refs,.local-guide .guide-head p{font-size:14px}
.local-guide ul{list-style:disc;padding:0 0 0 1.3em}
.local-guide li::marker{color:#008bbb}
.local-guide a{color:#00668a;text-decoration:underline;text-underline-offset:3px}
.local-guide a:hover{color:#16334d}
.guide-action{display:flex;flex-wrap:wrap;gap:12px;margin:36px 0 20px}
.guide-action a{background:#0b455a;border-radius:26px;padding:13px 22px;font-size:15px;font-weight:650;color:white;text-decoration:none}
.guide-action a:hover{background:#1b3245;color:white}
.local-guide .price-list{max-width:100%;overflow:auto}
.local-guide table{width:100%;border-collapse:collapse;font-size:14px;text-align:left}
.local-guide th,.local-guide td,.local-guide caption{padding:10px;border-bottom:1px solid #dfe7ed;white-space:nowrap}
.local-guide th,.local-guide caption{background:#eff8fb;font-weight:bold}
@media(max-width:900px){.local-guide article{padding:16px 6vw 56px}}
`;
