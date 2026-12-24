import {commercial} from './commercial.mjs';
// Finalisation des trois versions, sans changer l’URL ni les règles d’indexation.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { areaTable, rental } from './editorial.mjs';
const {icons,cards}=JSON.parse(readFileSync(new URL('./media.json',import.meta.url)));
const digest=x=>createHash('sha256').update(x).digest('hex').slice(0,14);
const clean=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
const attr=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const jsonld=/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
function graph(html){
 return [...html.matchAll(jsonld)].flatMap(([,s])=>{const data=JSON.parse(s);return data['@graph']||[data]});
}
const local='https://www.google.com/maps?cid=5116106871498769324';
// Git ee67776e6 (publication) et b362e1e81 (révision des 33 traductions).
const translations=JSON.parse(readFileSync(new URL('./translation-dates.json',import.meta.url)));
// https://geo.api.gouv.fr/epcis/241100593/communes?fields=nom,code — 16 décembre 2026
const towns=[
  "Argeliers",
  "Armissan",
  "Bages",
  "Bizanet",
  "Bize-Minervois",
  "Caves",
  "Coursan",
  "Cuxac-d'Aude",
  "Fleury",
  "Ginestas",
  "Gruissan",
  "La Palme",
  "Leucate",
  "Mailhac",
  "Marcorignan",
  "Mirepeisset",
  "Montredon-des-Corbières",
  "Moussan",
  "Narbonne",
  "Névian",
  "Port-la-Nouvelle",
  "Ouveillan",
  "Peyriac-de-Mer",
  "Portel-des-Corbières",
  "Pouzols-Minervois",
  "Raissac-d'Aude",
  "Roquefort-des-Corbières",
  "Saint-Marcel-sur-Aude",
  "Saint-Nazaire-d'Aude",
  "Sainte-Valière",
  "Sallèles-d'Aude",
  "Salles-d'Aude",
  "Sigean",
  "Treilles",
  "Ventenac-en-Minervois",
  "Villedaigne",
  "Vinassan"
];
const useClass=(s,cls)=>s.replace(/<body\b([^>]*)>/i,(_,attrs)=>'<body'+(/\bclass="/.test(attrs)?attrs.replace('class="','class="'+cls+' '):attrs+' class="'+cls+'"')+'>');
function groupReviews(html,t){
 const start='<div class="google-reviews google-reviews--full">';
 const offset=html.indexOf(start);
 if(offset<0||html.includes('review-archive'))return html;
 const items=[...html.slice(offset).matchAll(/<article class="google-review">[\s\S]*?<\/article>/g)];
 if(items.length<=6)return html;
 let out=start+items.slice(0,6).map(m=>m[0]).join('');
 for(let i=6;i<items.length;i+=12){
   const label=t('Avis Google','Google reviews','Reseñas de Google')+' '+(i+1)+'–'+Math.min(i+12,items.length);
   out+='<details class="review-archive"><summary>'+label+'</summary>'+start+items.slice(i,i+12).map(m=>m[0]).join('')+'</div></details>';
 }
 const last=items.at(-1);
 return html.slice(0,offset)+out+html.slice(offset+last.index+last[0].length);
}
function profile(source,origin){
 const home=graph(source);
 const node=type=>home.find(n=>n['@type']===type);
 const agent=node('RealEstateAgent'), person=node('Person'),website=node('WebSite');
 const org={'@type':'Organization','@id':origin+'/#iad-france',name:'iad France',url:'https://www.iadfrance.fr/'};
 person.worksFor={'@id':org['@id']};
 person.identifier=agent.identifier;
 person.sameAs=[...new Set([...person.sameAs,local,'https://www.immodvisor.com/professionnels/mandataire-immobilier/pro/iad-france-guillaume-roque-17492'])];
 agent.sameAs=person.sameAs;
 agent.hasMap=local;
 // Centre communal de Quarante, GeoJSON [longitude, latitude].
 // https://geo.api.gouv.fr/communes/34226?fields=nom,code,centre
 agent.areaServed=[
   {'@type':'GeoCircle',geoMidpoint:{'@type':'GeoCoordinates',latitude:43.353,longitude:2.9881},geoRadius:30000},
   {'@type':'AdministrativeArea',name:"Communauté d'agglomération du Grand Narbonne"},
   ...towns.map(name=>({'@type':'City',name}))
 ];
 agent.openingHoursSpecification={'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map(d=>'https://schema.org/'+d),opens:'09:00',closes:'19:00'};
 website.publisher={'@id':agent['@id']};website.inLanguage=['fr-FR','en-GB','es-ES'];
 return [person,agent,org,website];
}
function structured(html,{lang,page,origin,nodes,date,t,card}){
 const url=origin+page.urls[lang];
 const locale={fr:'fr-FR',en:'en-GB',es:'es-ES'}[lang];
 const mainTitle=clean(html.match(/<h1\b[^>]*>([\s\S]+?)<\/h1>/i)[1]);
 const title=clean(html.match(/<title>(.+?)<\/title>/)[1]);
 const description=clean(html.match(/<meta name="description" content="([^"]*)"/)?.[1]||'');
 // Localise the Person without changing the shared French profile.
 // The localisation audit excluded the English reviews and valuation pages.
 if(lang!=='fr' && !['/en/reviews','/en/property-valuation'].includes(page.urls[lang])){
   const [person,...others]=nodes;
   nodes=[{...person,
     jobTitle:t(person.jobTitle,'Independent property adviser with iad France','Asesor inmobiliario independiente de iad France'),
     description:t(person.description,
       'Guillaume Roque is an independent property adviser with iad France and a commercial agent operating as a sole trader (EI), registered with the Narbonne Register of Commercial Agents (RSAC) under number 512 124 215. He works in Narbonne and the Grand Narbonne area.',
       'Guillaume Roque es asesor inmobiliario independiente de iad France y agente comercial como empresario individual (EI), inscrito en el Registro Especial de Agentes Comerciales de Narbonne (RSAC) con el número 512 124 215. Ejerce su actividad en Narbonne y en el Grand Narbonne.')
   },...others];
 }
 const author={'@id':nodes[0]['@id']},publisher={'@id':nodes[1]['@id']},site={'@id':nodes[3]['@id']};
 // Keep French FAQ and service content. Each identifier gets one definition.
 const old=graph(html);
 const keep=old.filter(e=>!['WebPage','CollectionPage','Person','RealEstateAgent','Organization','WebSite','BreadcrumbList','BlogPosting'].includes(e['@type']));
 const webpage=old.find(n=>['WebPage','CollectionPage'].includes(n['@type']))||{};
 const blog=old.find(n=>n['@type']==='BlogPosting');
 const articleId=url+'#article';
 const webId=page.route==='/'&&lang!=='fr'?url:url+'#webpage';
 const visible=clean(html.split('<body').at(-1).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,''));
 const norm=v=>clean(v).normalize('NFD').replace(/[^a-z0-9]/gi,'').toLowerCase();
 for(const entry of [...keep]){
   if(entry['@type']==='Service')entry.provider=publisher;
   if(entry['@type']==='FAQPage'&&!entry.mainEntity?.every(q=>q.name&&norm(visible).includes(norm(q.name))))keep.splice(keep.indexOf(entry),1);
 }
 Object.assign(webpage,{'@type':page.route==='/conseils/'?'CollectionPage':'WebPage','@id':webId,url,name:title,description,author,isPartOf:site,publisher,inLanguage:locale,dateModified:date});
 if(page.route==='/')webpage.about=publisher;
 const picture=card||blog?.image||(page.route==='/'?origin+'/img-guillaume.jpg':null);
 if(picture)webpage.primaryImageOfPage={'@type':'ImageObject',url:picture};
 if(blog){
  Object.assign(blog,{'@id':articleId,author,publisher,headline:mainTitle,description,url,inLanguage:locale,dateModified:date,isPartOf:site,image:picture,mainEntityOfPage:{'@type':'WebPage','@id':webId}});
  if(lang!=='fr'){
    blog.translationOfWork={'@id':origin+page.route+'#article'};
    blog.datePublished=translations[page.key]?.[lang]?.published||blog.datePublished;
  }
  webpage.mainEntity={'@id':articleId};
  keep.push(blog);
 }
 if(page.route!=='/'){
  const crumbs=[[t('Accueil','Home','Inicio'),t('/','/en/','/es/')]];
  if(blog)crumbs.push([t('Conseils','Property guides','Guías inmobiliarias'),t('/conseils/','/en/advice/','/es/consejos/')]);
  crumbs.push([mainTitle,page.urls[lang]]);
  const id=url+'#breadcrumb';
  keep.push({'@type':'BreadcrumbList','@id':id,itemListElement:crumbs.map(([name,route],i)=>({'@type':'ListItem',position:i+1,name,item:origin+route}))});
  webpage.breadcrumb={'@id':id};
 }
 if(lang!=='fr'&&['/estimation-immobiliere-narbonne','/vendre-bien-narbonne','/acheter'].includes(page.route)&&!keep.some(n=>n['@type']==='Service')){
  keep.push({'@type':'Service','@id':url+'#service',name:mainTitle,url,description,areaServed:nodes[1].areaServed,provider:publisher});
  webpage.mainEntity={'@id':url+'#service'};
 }
 // Les services français préexistants et leurs traductions partagent la zone du même conseiller.
 for(const service of keep){
  if(service["@type"]==="Service" && service.provider?.["@id"]===publisher["@id"]) service.areaServed=nodes[1].areaServed;
 }
 if(page.route==='/vendre-bien-narbonne'){
  const block=html.match(/<section[^>]*id="faq"[^>]*>([\s\S]*?)<\/section>/)[1];
  const mainEntity=[...block.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>\s*<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([,q,a])=>({
    '@type':'Question',name:clean(q),acceptedAnswer:{'@type':'Answer',text:clean(a)}
  }));
  if(!mainEntity.length || mainEntity.length!==block.match(/<h3\b/g).length)throw Error('FAQ '+url);
  const oldFaq=keep.findIndex(n=>n['@type']==='FAQPage');
  if(oldFaq>=0)keep.splice(oldFaq,1);
  keep.push({'@type':'FAQPage','@id':url+'#faq',inLanguage:locale,mainEntity});
 }
 const serialised=JSON.stringify({'@context':'https://schema.org','@graph':[...nodes,webpage,...keep.map(({['@context']:context,...item})=>item)]}).replaceAll('<','\\u003c');
 html=html.replace(jsonld,'').replace('</head>',()=>'<script type="application/ld+json">'+serialised+'</script></head>');
 if(card){
  html=html.replace(/<meta (?:name|property)="(?:og|twitter):image(?::(?:alt|width|height|type))?"[^>]*>/g,'');
  const tags=['og','twitter'].map(k=>'<meta '+(k==='og'?'property':'name')+'="'+k+':image" content="'+card+'"><meta '+(k==='og'?'property':'name')+'="'+k+':image:alt" content="'+attr(mainTitle)+'">').join('');
  html=html.replace('</head>',()=>tags+'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/webp"></head>');
 }
 return html;
}
export function publish({read,write,pagesByRoute,origin,guides}) {
 const nodes=profile(read('index.html'),origin);
 const state=JSON.parse(read('_build/indexing-state.json'));
 const fileFor=r=>r.slice(1)+(r.endsWith('/')?'index.html':'.html');
 const urlset=[];
 const files=new Map();
 function asset(file,content) {
   const version='/static/'+digest(content)+'.'+file.split('.').at(-1);
   if(!files.has(version)){write(version.slice(1),content);files.set(version,file)}
   return version;
 }
 const pageCss=read('_build/pages.css');
 const calcScript=asset('calcul.js',read('_build/rental.js'));
 for(const page of pagesByRoute.values()){
   const sourceDate=state[page.name]?.lastmod;
   const links=Object.entries({...page.urls,'x-default':page.urls.fr}).map(([code,path])=>'<xhtml:link rel="alternate" hreflang="'+code+'" href="'+origin+path+'"/>').join('');
   for(const lang of ['fr','en','es']){
    const t=(fr,en,es)=>({fr,en,es})[lang], route=page.urls[lang],file=fileFor(route);
    let html=read(file);
    const isGuide=!!page.key;
    const article=graph(html).find(n=>n['@type']==='BlogPosting');
    const history=translations[page.key]?.[lang];
    const published=history?.published||article?.datePublished?.slice(0,10);
    // Dates éditoriales d'abord. Le suivi Git prend le relais pour les pages sans date.
    // 809b48efb : catalogue. bd2e14124 : nouveau guide dans le sommaire français.
    const edited=['/','/acheter','/vendre-bien-narbonne','/estimation-immobiliere-narbonne'].includes(page.route)?'2026-12-16':
      page.route==='/conseils/'&&lang==='fr'?'2026-12-16':null;
    const date=isGuide?(history?.updated||article?.dateModified?.slice(0,10)||published||sourceDate)
       : [edited,page.route==='/conseils/'&&lang!=='fr'?null:sourceDate,lang!=='fr'?'2026-12-13':null].filter(Boolean).sort().at(-1);
    if(isGuide){
      const label=t('Mis à jour le','Updated','Actualizado el');
      html=html.replace(/ · (?:Mis à jour le|Updated|Actualizado el) <time[^>]*>[^<]*<\/time>/gi,
        ()=>date&&date>published?' · '+label+' <time datetime="'+date+'">'+new Date(date+'T12:00Z').toLocaleDateString(t('fr-FR','en-GB','es-ES'),{dateStyle:'long',timeZone:'Europe/Paris'})+'</time>':'');
    }
    if(lang==='en')html=html.replace(/>Details<\/a>/g,'>Privacy details</a>');
    if(page.excluded){
      const url=origin+route;
      const minimal={'@context':'https://schema.org','@type':'WebPage','@id':url+'#webpage',url,
        name:clean(html.match(/<title>(.*?)<\/title>/)[1]),inLanguage:t('fr-FR','en-GB','es-ES'),isPartOf:{'@id':origin+'/#website'}};
      html=html.replace(jsonld,'').replace('</head>',()=>'<script type="application/ld+json">'+JSON.stringify(minimal).replaceAll('<','\\u003c')+'</script></head>');
    }
    if(page.route==='/avis-clients'&&lang==='fr')html=html.replace(/(<meta name="description" content=")[^"]+/, '$1Consultez les avis Google et Immodvisor des vendeurs et acheteurs accompagnés à Narbonne, avec les dates de vérification et les sources publiques.');
    if(page.route==='/politique-confidentialite'&&lang==='fr')html=html.replace(/(<meta name="description" content=")[^"]+/, '$1Découvrez comment sont utilisées les informations de vos formulaires, comment exercer vos droits et comment modifier votre choix de cookies.');
    html=commercial(html,{route:page.route,lang,t,read,asset,attr});
    if(!page.excluded){
      urlset.push('  <url><loc>'+origin+route+'</loc>'+(date?'<lastmod>'+date+'</lastmod>':'')+links+'</url>');
      const card=isGuide && cards[lang==='fr'?page.key:lang+'-'+route.split('/').at(-1)];
      html=structured(html,{lang,page,origin,nodes,date,t,card:card&&origin+card});
    }
    if(isGuide){
      const legal=t('/mentions-legales','/en/legal-notice','/es/aviso-legal');
      const about=t('/guillaume-roque','/en/guillaume-roque','/es/guillaume-roque');
      const value=t('/estimation-immobiliere-narbonne','/en/property-valuation','/es/valoracion-inmobiliaria');
      const label=t('Estimer mon bien','Free valuation','Valorar mi casa');
      const proof='<span><a href="'+legal+'">'+t('Agent commercial EI','Independent commercial agent (EI)','Agente comercial independiente (EI)')+' · RSAC Narbonne 512 124 215</a></span>';
      if(lang==='fr'){
        if(!html.includes('class="mobile-project-bar"'))html=useClass(html,'with-mobile-actions').replace('</body>','<div class="mobile-project-bar" role="group" aria-label="Contacter Guillaume Roque"><a href="tel:+33662108396">Appeler</a><a href="'+value+'">'+label+'</a></div></body>');
        if(!html.includes('data-rsac'))html=html.replace(/(<aside class="guide-signature"[\s\S]*?)(<\/div><\/aside>)/,(_,before,end)=>before+proof.replace('<span>','<span data-rsac>')+end);
      }else{
        html=html.replace(/(<div class="mobile-project-bar"[^>]*>[\s\S]*?<\/a>)<a [^>]+>[^<]+<\/a>/,(_,a)=>a+'<a href="'+value+'">'+label+'</a>');
        const signature='<aside class="guide-signature"><img src="/img-guillaume-480.webp" width="64" height="64" loading="lazy" decoding="async" alt="Guillaume Roque"><div><strong><a rel="author" href="'+about+'">Guillaume Roque</a></strong><span>'+t('','Independent iad France property adviser in Narbonne since 2013.','Asesor inmobiliario independiente de iad France en Narbonne desde 2013.')+'</span>'+proof+'</div></aside>';
        html=html.replace('</article></main>',signature+'</article></main>');
      }
      if(page.key==='investir-narbonne'&&!html.includes('id="yield-title"')){
        const before=t('<h2>Centre-ville ou Narbonne-Plage ?','<h2>Your next step','<h2>Su siguiente paso');
        if(!html.includes(before))throw Error(file+' calcul');
        html=html.replace(before,()=>rental(lang)+before).replace('</body>','<script defer src="'+calcScript+'"></script></body>');
      }
    }
    if(page.route==='/avis-clients')html=groupReviews(html,t);
    if(page.route==='/prix-immobilier-narbonne'&&!html.includes('class="local-insight area-data"')){
      const byline='<p class="price-author">'+t('Par','By','Por')+' <a rel="author" href="'+t('/guillaume-roque','/en/guillaume-roque','/es/guillaume-roque')+'">Guillaume Roque</a> · <time datetime="2026-12-13">'+t('13 décembre 2026','13 December 2026','13 de diciembre de 2026')+'</time></p>';
      html=html.replace(/<p class="hero-sub">[\s\S]*?<\/p>/,m=>m+byline).replace(/(<section class="hero"[\s\S]*?<\/section>)/,m=>m+areaTable(lang));
    }
    if(['/','/guillaume-roque'].includes(page.route)&&!html.includes('class="local-insight office-hours"')){
     html=html.replace('</main>','<section class="local-insight office-hours"><h2>'+t('Quand joindre Guillaume Roque ?','When can I reach Guillaume Roque?','¿Cuándo puedo contactar con Guillaume Roque?')+'</h2><p>'+t('Du lundi au samedi, de 9 h à 19 h.','Monday to Saturday, 9 am to 7 pm, French time.','De lunes a sábado, de 9 a 19 h, hora francesa.')+' <a href="tel:+33662108396">+33 6 62 10 83 96</a> · <a href="'+local+'">'+t('Fiche et avis Google','Google profile and reviews','Ficha y reseñas en Google')+'</a></p></section></main>');
    }
    html=html.replace(/<img\b[^>]*id="heroPhoto"[^>]*>/g,tag=>tag.replace(/ (loading|fetchpriority)="[^"]*"/g,'').replace('<img ','<img loading="eager" fetchpriority="high" '))
      .replace(/<img\b[^>]*src="(\/gelules-iad\/IAD_ICONS-\d+\.png)"[^>]*>/g,(tag,src)=>tag.replace(src,icons[src]).replaceAll('="768"','="192"'))
      .replace(/<script\b[^>]*src="(\/(?:(?:en|es)\/)?(?:annonces|navigation)\.js)(?:\?[^"]*)?"[^>]*>/g,(m,src)=>m.replace(/src="[^"]+"/,'src="'+asset(src,read(src.slice(1)))+'"'))
      ;
    // Keep a small base style inline. Group the following rules in cascade order.
    html=html.replace(/<head>([\s\S]*?)<\/head>/,(_,head)=>{
      let first=true;
      const css=[];
      const rest=head.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/g,(block,body)=>{
        if(first){first=false;if(body.length<15000)return block;}
        css.push(body);return '';
      });
      const bundle=asset('page.css',[...css,pageCss].join('\n'));
      return '<head>'+rest+'<link rel="stylesheet" href="'+bundle+'"></head>';
    });
    write(file,html);
   }
 }
 // Conserver les guides originaux français sans traduction : l’indexeur a déjà filtré les pages noindex.
 const indexedRoutes=new Set(urlset.map(entry=>entry.match(/<loc>([^<]+)<\/loc>/)?.[1]).filter(Boolean));
 for(const match of read('sitemap.xml').matchAll(/<url>[\s\S]*?<\/url>/g)){
   const loc=match[0].match(/<loc>([^<]+)<\/loc>/)?.[1];
   if(!loc || !loc.startsWith(origin+'/conseils/'))continue;
   const route=loc.slice(origin.length);
   if(!/^\/conseils\/[a-z0-9-]+$/.test(route) || pagesByRoute.has(route) || indexedRoutes.has(loc))continue;
   const file=fileFor(route),html=read(file);
   const date=graph(html).find(n=>n['@type']==='BlogPosting')?.dateModified?.slice(0,10)||state[file]?.lastmod;
   write(file,structured(html,{lang:'fr',page:{route,urls:{fr:route}},origin,nodes,date,t:fr=>fr}));
   urlset.push('  '+match[0].replace(/<lastmod>.*?<\/lastmod>/,()=>date?'<lastmod>'+date+'</lastmod>':''));
   indexedRoutes.add(loc);
 }
 write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+urlset.join('\n')+'\n</urlset>\n');
}

