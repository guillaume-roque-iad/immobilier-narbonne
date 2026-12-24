import fs from 'node:fs';
import {enrich} from './editorial.mjs';
import {publish} from './publish.mjs';
import path from 'node:path';
import {makeCatalogue} from './catalogue.mjs';
import {guideContent, guideStyles} from './guides.mjs';
const mainPages = {
 '/':[
 ['','Property in Narbonne | Guillaume Roque, iad France','Buy or sell a home in Narbonne and the surrounding towns. Browse listings, explore local prices or request a free valuation from Guillaume Roque.'],
 ['','Inmobiliaria en Narbonne | Guillaume Roque, iad France','Compre o venda una vivienda en Narbonne y alrededores. Consulte anuncios, precios y solicite una valoración gratuita con Guillaume Roque.']],
 '/acheter':[
 ['buy','Properties for sale and rent around Narbonne','Find houses, flats and plots in and around Narbonne. Filter by town, budget, bedrooms or new developments and open the original iad listing.'],
 ['comprar','Inmuebles en venta y alquiler en Narbonne','Busque casas, pisos y terrenos en Narbonne y alrededores. Filtre por municipio, presupuesto, dormitorios u obra nueva y abra el anuncio de iad.']],
 '/vendre-bien-narbonne':[
 ['sell','Selling your house or flat in Narbonne','Prepare your sale in Narbonne with Guillaume Roque. Understand valuation, marketing, viewings, negotiation and signing with the notary.'],
 ['vender','Vender una casa o un piso en Narbonne','Prepare la venta en Narbonne con Guillaume Roque. Conozca la valoración, el anuncio, las visitas, la negociación y la firma ante notario.']],
 '/estimation-immobiliere-narbonne':[
 ['property-valuation','Free property valuation in Narbonne','Calculate an initial figure from Narbonne’s median prices and request a free valuation using comparable sales and an individual visit.'],
 ['valoracion-inmobiliaria','Valoración inmobiliaria gratuita en Narbonne','Calcule una referencia a partir de las medianas de Narbonne y solicite una valoración gratuita con ventas comparables y una visita.']],
 '/prix-immobilier-narbonne':[
 ['property-prices','Narbonne property prices per square metre','Compare house and flat prices in Narbonne. Explore 2025 DVF sale records, the number of sales and the limitations of local medians.'],
 ['precios-inmobiliarios','Precio por metro cuadrado en Narbonne','Compare precios de casas y pisos en Narbonne con las ventas DVF de 2025. Consulte el número de operaciones y los límites de las medianas.']],
 '/avis-clients':[
 ['reviews','Guillaume Roque’s client reviews in Narbonne','Check ratings and read original French reviews from buyers and sellers on Google and Immodvisor, with links to their public sources.'],
 ['opiniones','Opiniones de clientes de Guillaume Roque en Narbonne','Consulte las puntuaciones y reseñas originales en francés de compradores y vendedores en Google e Immodvisor, con enlaces a las fuentes.']],
 '/guillaume-roque':[
 ['guillaume-roque','Guillaume Roque, iad property adviser in Narbonne','Meet Guillaume Roque, independent iad France adviser since 2013. Discover his valuation method, local coverage and direct contact details.'],
 ['guillaume-roque','Guillaume Roque, asesor inmobiliario en Narbonne','Conozca a Guillaume Roque, asesor independiente de iad France desde 2013. Descubra su método de valoración, la zona que cubre y cómo contactarle.']],
 '/conseils/':[
 ['advice/','Narbonne property guides for buyers and sellers','Explore local sale prices and practical guides to buying, valuing and selling property in Narbonne, Aude and Hérault.'],
 ['consejos/','Guías para comprar y vender en Narbonne','Consulte precios de venta y guías prácticas para comprar, valorar y vender una vivienda en Narbonne, Aude y Hérault.']],
 '/mentions-legales':[
 ['legal-notice','Legal notice','Publisher, professional registration, fees, mediation and hosting details for Immobilier Narbonne.'],
 ['aviso-legal','Aviso legal','Editor, registro profesional, honorarios, mediación y alojamiento de Immobilier Narbonne.']],
 '/politique-confidentialite':[
 ['privacy','Privacy policy','How your data is used on Immobilier Narbonne, privacy rights and cookie preferences.'],
 ['privacidad','Política de privacidad','Tratamiento de datos en Immobilier Narbonne, derechos y preferencias de cookies.']],
 '/merci-estimation':[
 ['valuation-request-received','Thank you for your valuation request','What happens after your property valuation request.'],
 ['solicitud-recibida','Gracias por su solicitud de valoración','Próximos pasos tras su solicitud de valoración.']]
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const compact=s=>s.replace(/\s+/g,' ').trim();
const style=`
body .topbar:has(.lang-nav){display:block!important;background:#3c4a5f;color:white;padding:3px 0}
body .topbar:has(.lang-nav) .topbar-inner{display:flex;align-items:center;gap:18px;max-width:1240px;margin:auto;padding:0 36px}
.topbar .topbar-inner:has(.lang-nav)>a{margin-left:auto}
.lang-nav{display:flex;align-items:center;justify-content:flex-end;gap:2px;flex-shrink:0;font:700 12px/1.1 Montserrat,Arial,sans-serif}
body .lang-nav a{display:grid;place-items:center;min-height:32px;min-width:36px;border-radius:6px;color:white!important;text-decoration:none!important;letter-spacing:.03em}
body .lang-nav a[aria-current],body .lang-nav a:hover{color:#152f44!important;background:#fff}
.lang-nav a:focus-visible{outline:2px solid #50b9eb;outline-offset:1px}
@media(max-width:1060px){body .topbar .topbar-inner:has(.lang-nav)>span{display:none}body .topbar:has(.lang-nav) .topbar-inner{padding:0 4vw;justify-content:space-between;gap:6px}.topbar .topbar-inner:has(.lang-nav)>a{margin-left:0;font-size:12px}}
@media(max-width:550px){body .topbar .topbar-inner:has(.lang-nav)>a{font-size:0}body .topbar .topbar-inner:has(.lang-nav)>a:after{font:600 12px Montserrat,Arial,sans-serif;content:"+33 6 62 10 83 96"}}
@media(max-width:335px){body .lang-nav a{min-width:32px}}
html:not([lang=fr]) .hero-btns{flex-wrap:wrap}
html:not([lang=fr]) .nb-links a{white-space:nowrap}
html:not([lang=fr]) .hero h1{overflow-wrap:break-word}
html:not([lang=fr]) main :is(p,li,label,button){overflow-wrap:anywhere}
html:not([lang=fr]) .hero-tag{height:auto}
@media(max-width:760px){html:not([lang=fr]) .hero-btns a{white-space:normal;text-align:center;line-height:1.35}}
`;
const langs=['fr','en','es'], labels=['Français','English','Español'];
function switcher(html,lang,urls,origin,indexed,guide) {
 const links=langs.map((l,i)=>`<a href="${urls[l]}" hreflang="${l}" lang="${l}" aria-label="${labels[i]}" title="${labels[i]}"${l===lang?' aria-current="page"':''}>${l.toUpperCase()}</a>`).join('');
 const nav=`<nav class="lang-nav" aria-label="${({fr:'Langue',en:'Language',es:'Idioma'})[lang]}">${links}</nav>`;
 const alternates=indexed?[...langs,'x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${origin+urls[l==='x-default'?'fr':l]}">`).join('\n'):'';
 const extra='<!-- i18n:head -->'+alternates+'<style>'+style+(guide?guideStyles:'')+'</style><!-- /i18n:head -->';
 html=html.replace('</head>',extra+'</head>');
 const bar=/<div class="topbar-inner">[\s\S]*?<\/div>/;
 if(bar.test(html))html=html.replace(bar,match=>match.replace('</div>',nav+'</div>'));
 else html=html.replace(/<body\b[^>]*>/,m=>m+'<div class="topbar"><div class="topbar-inner">'+nav+'</div></div>');
 return html.replace('</body>',`<script data-language>for(const link of document.querySelectorAll('.lang-nav a')){link.addEventListener('click',()=>{link.search=location.search;link.hash=location.hash})}</script></body>`);
}
// Keep the POST payload untouched. The contact handler prefixes message with
// French routing details, so read the visitor's original text from the form.
function localiseDraft(script, t) {
 if(!script.includes('function envoyerParMailto()'))return script;
 const draft=String.raw`const field = name => form.elements.namedItem(name)?.value || '';
      const project = {vendre:'${t('Selling','Venta')}', acheter:'${t('Buying','Compra')}', information:'${t('General information','Información general')}'}[field('projet') || 'vendre'];
      const sujet = contexte === 'guide' ? '${t('Request for the Narbonne seller’s guide','Solicitud de la guía del vendedor de Narbonne')}'
        : contexte === 'estimation' ? '${t('Request for a free property valuation in Narbonne','Solicitud de valoración inmobiliaria gratuita en Narbonne')}'
        : '${t('Property enquiry','Consulta inmobiliaria')} — ' + project;
      const phoneLabel = '${t('Telephone','Teléfono')}';
      const emailLabel = '${t('Email','Correo electrónico')}';
      const lines = [
        '${t('Name','Nombre')}: ' + nom,
        phoneLabel + ': ' + tel,
        emailLabel + ': ' + email
      ];
      if(canal) lines.push('${t('Preferred contact method','Vía de contacto preferida')}: ' + (canal === 'telephone' ? phoneLabel : emailLabel));
      lines.push('${t('Consent to a call back','Consentimiento para recibir una llamada')}: ' + (consentTel === 'oui' ? '${t('Yes','Sí')}' : 'No'));
      if(secteur) lines.push('${t('Area','Zona')}: ' + secteur);
      if(typebien) lines.push('${t('Property type','Tipo de inmueble')}: ' + form.elements.namedItem('typebien').selectedOptions[0].textContent);
      if(contexte === 'contact'){
        lines.push('${t('Enquiry type','Tipo de consulta')}: ' + project);
        if(field('reference')) lines.push('${t('Reference','Referencia')}: ' + field('reference'));
        if(field('projet') === 'acheter'){
          const unspecified = '${t('To be confirmed','Por concretar')}';
          lines.push('${t('Maximum budget','Presupuesto máximo')}: ' + (field('budget') ? ${t("'€' + field('budget')","field('budget') + ' €'")} : unspecified));
          lines.push('${t('Minimum number of bedrooms','Número mínimo de dormitorios')}: ' + (field('chambres') || unspecified));
        }
      }
      if(field('message')) lines.push('${t('Message','Mensaje')}: ' + field('message'));
      const corps = lines.join('\n');`;
 const pattern=/var sujet = [^\n]+\s+var corps = [\s\S]*?;(?=\s+function envoyerParMailto\(\))/;
 if(!pattern.test(script))throw Error('Unexpected fallback email template');
 return script.replace(pattern,()=>draft);
}

function translateScript(s,lang) {
 const t=(a,b)=>lang==='en'?a:b;
 return localiseDraft(s,t).replaceAll('fr-FR',t('en-GB','es-ES'))
  .replaceAll("Mesure d\\'audience acceptée le ",t('Analytics accepted on ','Análisis aceptado el '))
  .replaceAll("Mesure d\\'audience refusée le ",t('Analytics declined on ','Análisis rechazado el '))
  .replaceAll('Aucun choix enregistré pour le moment.',t('No choice saved yet.','Aún no ha guardado su elección.'))
  .replaceAll('Envoi en cours...',t('Sending…','Enviando…'))
  .replaceAll(/(?:Message envoyé|Demande envoyée) ✓/g,t('Sent ✓','Enviado ✓'))
  .replaceAll("'Merci '",t("'Thank you '","'Gracias '"))
  .replaceAll(/, votre demande .*?appelez directement le /g,t(', your enquiry has been sent to Guillaume. Expect a personal reply within 24 hours or call ', ', se ha enviado su solicitud a Guillaume. Recibirá respuesta en 24 horas o puede llamar al '))
  .replaceAll(/L'envoi automatique .*?83 96\./g,t('Unable to submit. Please send the draft in your email app or call +33 6 62 10 83 96.','No se ha podido enviar. Envíe el borrador de su aplicación de correo o llame al +33 6 62 10 83 96.'))
  .replaceAll("'/merci-estimation'","'/"+lang+'/'+mainPages['/merci-estimation'][lang==='en'?0:1][0]+"'")
  .replaceAll(' à Narbonne · ',t(' in Narbonne · ',' en Narbonne · '))
  .replaceAll('(repère 2025)',t('(2025 benchmark)','(referencia de 2025)'))
  .replace(/"date": "Visité en (\S+) (\d{4})"/g,(match,month,year)=>{
   const i='janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ').indexOf(month);
   return i<0?match:'"date": "'+new Intl.DateTimeFormat(t('en-GB','es-ES'),{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(+year,i,1)))+'"';
  })
  .replaceAll('aria-label="Avis ',t('aria-label="Review ','aria-label="Reseña '))
  .replaceAll('&#183; Avis Google',t('&#183; Google review','&#183; Reseña de Google'))
  .replaceAll('<p style="font-size:15px;color:var(--gris-fonce);','<p lang="fr" style="font-size:15px;color:var(--gris-fonce);');
}
function head(html,page,lang,origin,source) {
 const [,title,description]=page[lang];
 const url=origin+page.urls[lang];
 // Le graphe complet est construit une fois le contenu et les illustrations disponibles.
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':page.key?'BlogPosting':page.route==='/conseils/'?'CollectionPage':'WebPage',url,name:title,description,inLanguage:lang,
   ...(page.key?{datePublished:source.match(/"datePublished"\s*:\s*"([^"]+)"/)?.[1]}:{})}
 ]};
 const attr={'description':description,'robots':page.excluded?'noindex, follow':'index, follow','og:title':title,'og:description':description,'og:locale':lang==='en'?'en_GB':'es_ES','og:type':page.key?'article':'website','og:site_name':'Immobilier Narbonne','og:url':url,'og:image':origin+'/og-image.jpg','twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':origin+'/og-image.jpg'};
 const meta=Object.entries(attr).map(([k,v])=>`<meta ${k.startsWith('og:')?'property':'name'}="${k}" content="${esc(v)}">`).join('\n');
 return html.replace(/<html\b[^>]*>/,'<html lang="'+lang+'">')
  .replace(/<title>[\s\S]*?<\/title>|<link\b[^>]*rel="(?:canonical|alternate)"[^>]*>|<meta\b[^>]*(?:property="og:|name="(?:twitter:|description"|keywords"|robots"))[^>]*>|<script\b[^>]*application\/ld\+json[^>]*>[\s\S]*?<\/script>/gi,'')
  .replace('</head>',()=>`<title>${esc(title)}</title><link rel="canonical" href="${url}">\n${meta}\n<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script></head>`);
}
function translateBody(body,lang,dict,field,menu){
 const months='janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');
 const monthNames=(lang==='en'?'January February March April May June July August September October November December':'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre').split(' ');
 function translate(s) {
  const key=compact(s);
  if(!key)return s;
  if(Object.hasOwn(dict,key))return s.replace(s.trim(),esc(dict[key]));
  if(/^(?:Visité en |il y a |Le |[0-9]+ )/.test(key)&&months.some(m=>key.includes(m))){
   return s.replace('Visité en ',lang==='en'?'Visited in ':'Visita en ').replace(new RegExp(months.join('|')),m=>monthNames[months.indexOf(m)]);
  }
  if(/^\d+ biens?$/.test(key))return s.replace(/biens?/,lang==='en'?'properties':'inmuebles');
  if(/^Annonces importées le /.test(key))return lang==='en'?'Listings from ':'Anuncios de ';
  if(key==='il y a 9 ans')return lang==='en'?'9 years ago':'hace 9 años';
  if(key==='vous@exemple.fr')return lang==='en'?'you@example.com':'usted@ejemplo.es';
  const other=field(key.replaceAll('&#39;',"'"));
  return other===key?s:s.replace(s.trim(),esc(other));
 }
 return body.replace(/<div class="nb-links"[^>]*>[\s\S]*?<\/div>/,()=>menu)
 .replace(/<select\b[^>]*name="typebien"[^>]*>[\s\S]*?<\/select>/g,s=>s.replace(/<option>([^<]+)/g,'<option value="$1">$1'))
 .replace('Commencez par <br/>une <em>estimation gratuite.',lang==='en'?'Start with <br>a <em>free valuation.':'Empiece con <br>una <em>valoración gratuita.')
 .replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<(\w+) class="(?:google-review__text|rvtext|rvtitle)"[^>]*>[\s\S]*?<\/\1>|<[^>]+>|[^<]+/gi,s=>{
   if(s.startsWith('<script'))return translateScript(s,lang);
   if(s.startsWith('<!--')||s.startsWith('<style'))return s;
   if(/^<\w+ class="(?:google-review__text|rvtext|rvtitle)"/.test(s)) return s.includes('Note déposée sans commentaire écrit.')?s.replace('Note déposée sans commentaire écrit.',dict['Note déposée sans commentaire écrit.']):s.replace(' class=', ' lang="fr" class=');
   if(s.startsWith('<')) return s.replace(/\b(aria-label|aria-description|placeholder|alt|title)="([^"]*)"/g,(m,attr,v)=>attr+'="'+translate(v)+'"');
   return translate(s);
 });
}
export function localise({root,read,write,pages,origin,originalRedirects}){
 const guides=JSON.parse(read('_build/guides.json'));
 enrich(guides);
 const pagesByRoute=new Map(), rendered=new Map();
 for(const p of pages){
   const source=read(p.name).replace(/<link\b[^>]*\bhreflang=[^>]+>/gi,'').replace(/<!-- i18n:head -->[\s\S]*?<!-- \/i18n:head -->|<script data-language>[\s\S]*?<\/script>|<nav class="lang-nav"[\s\S]*?<\/nav>/g,'');
   const key=p.route.split('/conseils/')[1];
   const g=guides[key];
   const versions=mainPages[p.route] || (g && ['en','es'].map(l=>[mainPages['/conseils/'][l==='en'?0:1][0]+g[l].slug,g[l].title,g[l].description||g[l].lead]));
   if(!versions){
     // Les pages sans traduction ne passent pas par publish(). Reprendre uniquement le bloc commun.
     const styles=read('_build/pages.css');
     const start=styles.indexOf('/* Focus clavier et retour tactile */');
     if(start<0)throw Error('Bloc CSS commun introuvable');
     write(p.name,read(p.name).replace('</head>',()=>'<style>'+styles.slice(start)+'</style></head>'));
     continue;
   }
   const [en,es]=versions,urls={fr:p.route,en:'/en/'+en[0],es:'/es/'+es[0]};
   rendered.set(p.route,source);
   pagesByRoute.set(p.route,{...p,en,es,urls,key});
 }
 const redirects=[];
 const menu=rendered.get('/').match(/<div class="nb-links"[^>]*>[\s\S]*?<\/div>/)[0];
 for(const lang of ['en','es']){
   fs.mkdirSync(path.join(root,lang,mainPages['/conseils/'][lang==='en'?0:1][0]),{recursive:true});
   const dict=JSON.parse(read('_build/'+lang+'.json'));
   const field=makeCatalogue(lang,read,write,dict);
   for(const page of pagesByRoute.values()){
    const source=rendered.get(page.route),route=page.urls[lang];
    const isGuide=page.route.startsWith('/conseils/');
    let html=head(isGuide?rendered.get('/acheter'):source,page,lang,origin,source);
    let at=html.indexOf('<body');
    let body=html.slice(at);
    if(isGuide)body=body.replace(/<main\b[\s\S]*?<\/main>/,'<main id="guide-slot"></main>');
    body=translateBody(body,lang,dict,field,menu)
      .replace(/(class="stitle"[^>]*>[^<]+)(<br\s*\/?>)/g,'$1 $2');
    // Translate only the heading inside the French reply, leaving the reply itself intact.
    if(route==='/en/reviews' || route==='/es/opiniones')body=body.replace(
      /(<div lang="fr" class="google-review__text"[^>]*>)<strong>Réponse du professionnel<\/strong>/g,
      lang==='en' ? '$1<strong lang="en">Adviser’s reply</strong>' : '$1<strong lang="es">Respuesta del asesor</strong>'
    );
    if(isGuide)body=body.replace('<main id="guide-slot"></main>',()=>guideContent({page,guides,lang,source,esc}));
    body=body.replace(/<a\b[^>]*>/g,tag=>tag.replace(/\bhref="([^"]+)"/,(m,v)=>{
     if(!v.startsWith('/')&&!v.startsWith(origin+'/'))return m;
     const u=new URL(v,origin),target=pagesByRoute.get(u.pathname);
     return target && u.origin===origin?'href="'+target.urls[lang]+u.search+u.hash+'"':m;
    }));
    html=(html.slice(0,at)+body).replace(/src="\/(navigation|parcours-20261213|annonces)\.js(\?[^"]*)?"/g,'src="/'+lang+'/$1.js?v=20261213i"');
    html=switcher(html,lang,page.urls,origin,!page.excluded,isGuide);
    const file=route.slice(1)+(route.endsWith('/')?'index.html':'.html');

    redirects.push('/'+file+' '+route+' 301');
    if(!route.endsWith('/'))redirects.push(route+'/ '+route+' 301');
    else redirects.push(route.slice(0,-1)+' '+route+' 301');
    if(!html.includes('class="lang-nav"')||!html.includes('gelule-iad')||(html.match(/<h1\b/g)||[]).length!==1)throw Error('Missing layout on '+route);
    write(file,html);
   }
 }
 for(const p of pagesByRoute.values())write(p.name,switcher(rendered.get(p.route),'fr',p.urls,origin,!p.excluded,false));

 // Cloudflare treats all rules following a wildcard as dynamic. Keep the
 // legacy /mickael/* fallback last, after every exact match including its exceptions.
 const legacy='/mickael/* https://immobilier-grand-narbonne.fr/:splat 301';
 const rules=read('_redirects').split('\n');
 const hadFallback=rules.includes(legacy) || originalRedirects.includes(legacy);
 const fixed=rules.filter(line=>line!==legacy).join('\n').trimEnd();
 fs.mkdirSync(path.join(root,'static'),{recursive:true});
 publish({read,write,pagesByRoute,origin,guides});
 if(redirects.length+rules.length>=2000)throw Error('Too many static redirects');
 write('_redirects',fixed+'\n# Localised pages\n'+redirects.join('\n')+'\n'+(hadFallback?legacy+'\n':''));
 console.log('Trilingual page sets: '+pagesByRoute.size);
}
