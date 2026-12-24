import {methods} from './method.mjs';
import {guideDates} from './guide-dates.mjs';
import {international} from './phase4/international.mjs';
import {guideHub} from "./phase4/hub.mjs";
import fs from 'node:fs';
const date='2026-12-16';
const file=url=>url.slice(1)+(url.endsWith('/')?'index.html':'.html');
const main=/<main\b[^>]*>[\s\S]*?<\/main>/;
const css=`<style>
.p4{max-width:820px;margin:auto;padding:clamp(22px,5vw,56px) 5%;box-sizing:content-box;color:#193446;line-height:1.75;font-size:17px;overflow-wrap:anywhere;text-align:left;background:#fff}
.p4{padding-top:18px}
.p4 .gelule-titre{position:relative;display:block;width:76px;height:76px;margin-bottom:16px;overflow:hidden}
.p4 h1,.p4 h2,.p4 h3{text-wrap:balance;line-height:1.24;letter-spacing:-.025em;color:#103548;margin:1.4em 0 .65em}
.p4 h1{font-size:clamp(30px,4.6vw,49px);margin-top:.55em}.p4 h2{font-size:clamp(23px,3vw,30px)}
.p4 p{margin:1em 0}.p4 a{color:#006384;text-decoration:underline;text-underline-offset:3px}
.p4box{margin:28px 0;padding:16px 21px;border-radius:4px 20px 20px 4px;background:#effaff;border-left:4px solid #00b4ec}
.p4table{overflow:auto;overflow-wrap:normal;margin:22px 0}.p4table table{font:inherit;font-size:15px;width:100%;border-collapse:collapse}.p4table th,.p4table td{padding:10px;border-bottom:1px solid #cee4ec;text-align:left}.p4table th{background:#005e80;color:white}
</style>`;
const link=(url,title)=>`<a href="${url}">${title}</a>`;
const p=s=>'<p>'+s+'</p>';
const box=s=>'<div class="p4box">'+s+'</div>';
const question=(name,text)=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}});
function update(html,{title,desc,faq,fresh,url,published=date,modified=date}){
 const portrait='https://immobiliernarbonne.com/img-guillaume.jpg';
 const meta={'article:modified_time':modified};
 if(title)Object.assign(meta,{'og:title':title,'twitter:title':title,description:desc,'og:description':desc,'twitter:description':desc});
 if(fresh)Object.assign(meta,{'article:published_time':published,'og:image':portrait,'twitter:image':portrait,'og:image:width':'900','og:image:height':'1350','og:image:alt':'Guillaume Roque · iad France','twitter:image:alt':'Guillaume Roque · iad France'});
 if(fresh)meta['og:image:type']='image/jpeg';
 if(title)html=html.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>');
 return html.replace(/(<meta (?:name|property)="([^"]+)" content=")[^"]*/g,(s,start,k)=>Object.hasOwn(meta,k)?start+meta[k].replaceAll('"','&quot;'):s)
 .replace(/(<script type="application\/ld\+json">)(.*?)<\/script>/gs,(s,open,raw)=>{
  const d=JSON.parse(raw);
  if(!d['@graph'])return s;
  if(faq)d['@graph']=d['@graph'].filter(x=>x['@type']!=='FAQPage');
  for(const x of d['@graph']){
   const type=x['@type'];
   if(type==='BreadcrumbList'&&title)x.itemListElement.at(-1).name=title;
   if(!['WebPage','BlogPosting','CollectionPage'].includes(type))continue;
   x.dateModified=modified;
   if(title){x.name=title;x.description=desc;if(type==='BlogPosting')x.headline=title}
   if(fresh){
    if(type==='BlogPosting'){x.datePublished=published;x.image=portrait}
    else x.primaryImageOfPage={'@type':'ImageObject',url:portrait};
   }
  }
  if(faq?.length)d['@graph'].push({'@type':'FAQPage','@id':url+'#faq',isPartOf:{'@id':url+'#webpage'},mainEntity:faq});
  return open+JSON.stringify(d)+'</script>';
 });
}
export function phase4({root,read,write,origin}){
 const get=name=>JSON.parse(read('_build/phase4/'+name+'.json'));
 const sources=get('sources');
 const changed=new Map();
 const save=(route,html,options={})=>{
  write(file(route),update(html,{...options,url:origin+route}));
  changed.set(origin+route,options.modified??date);
 };
 const stamp='Vérifié le <time datetime="2026-12-16">16 décembre 2026</time>';
 const hub='/conseils/';
 const hubs=[hub,'/en/advice/','/es/consejos/'];
 const bases=[hub+'article-beziers',hubs[1]+'beziers',hubs[2]+'beziers'];
 const templates=bases.map(route=>read(file(route)));
 const translations={};
 let sitemap=read('sitemap.xml');
 for(const key of ['fees','gain','mandate','energy','method']){
  const method=key==='method';
  const items=method?methods:[get(key),get(key+'.en'),get(key+'.es')];
  const routes=items.map((item,i)=>hubs[i]+item.slug);
  translations[key]=routes;
  const alts=['fr','en','es','x-default'].map((lang,j)=>`<xhtml:link rel="alternate" hreflang="${lang}" href="${origin+routes[j%3]}"/>`).join('');
  for(const [i,{title,desc,blocks}] of items.entries()){
  const route=routes[i],url=origin+route,template=templates[i];
  const t=(...values)=>values[i];
  const faq=[];
  if(!method)for(const [j,block] of blocks.entries()){
   if(/^<h[23]>/.test(block)){
    const answer=blocks[j+1].match(/^<p>([^<]+)<\/p>$/)?.[1];
    if(!answer)throw Error('Missing answer '+route);
    if(block.startsWith('<h3>'))faq.push(question(block.slice(4,-5),answer));
    else if(answer.split(/\s+/).length<40||answer.split(/\s+/).length>60)throw Error('Answer length '+route);
   }
  }
  if(!method&&!faq.length)throw Error('FAQ '+route);
  const cta=key==='fees'
   ?link(t('/acheter','/en/buy','/es/comprar'),t('Voir les biens à acheter autour de Narbonne','Browse homes for sale near Narbonne','Ver viviendas en venta en Narbona y alrededores'))
   :link(t('/vendre-bien-narbonne','/en/sell','/es/vender'),t('Préparer la vente de mon bien à Narbonne','Plan a sale in Narbonne','Preparar la venta en Narbona'));
  const refs=method?'':items[0].sources.split(' ').map(k=>{
    const [fr,url,en,es]=sources[k];
    return link(url,t(fr,en,es) ?? fr);
  }).join(' · ');
  const icon=template.match(/<span class="gelule-iad gelule-titre"[^>]*>.*?<\/span>/s)[0];
  const author=link(t('','/en','/es')+'/guillaume-roque','Guillaume Roque');
  const checked=t(stamp,'Checked on <time datetime="2026-12-16">16 December 2026</time>','Verificado el <time datetime="2026-12-16">16 de diciembre de 2026</time>');
  const content=`<main class="p4" id="contenu"><article>${icon}${link(hubs[i],t('Conseils immobiliers','Property guides','Guías inmobiliarias'))}<h1>${title}</h1>
   <p>${t('Par','By','Por')} ${author} · ${checked}</p>
   ${blocks.join('\n')}
   ${method?'':box(p('<strong>'+t('Sources officielles','Official French sources','Fuentes oficiales francesas')+'</strong> · '+refs)+p(cta))}
   </article></main>`;
  let html=template.replace(main,()=>content).replace('</head>',css+'</head>');
  bases.forEach((base,j)=>{html=html.replaceAll(base,routes[j])});
  save(route,html,{title,desc,faq,fresh:true,...(method?{}:guideDates(route,blocks,refs))});
  if(method)write('llms.txt',read('llms.txt')+'\n- ['+title+']('+url+')\n');
  sitemap=sitemap.replace('</urlset>',`  <url><loc>${url}</loc><lastmod>${date}</lastmod>${alts}</url>\n</urlset>`);
  }
 }
 for(const slug of ['honoraires-mandataire-narbonne','vendre-bien-succession-narbonne','estimation-bien-immobilier-divorce-narbonne']){
  const route=hub+slug;
  save(route,read(file(route)).replace(/(<p class="guide-dates">.*?)<\/p>/s,'$1 · '+stamp+'</p>')
   .replace('Sources juridiques et fiscales vérifiées le 23 septembre 2026','Sources juridiques et fiscales vérifiées le 16 décembre 2026'));
 }
 const errors=[
  ['Set the price to cover your next purchase without checking what buyers have paid locally.',
   'Copy the asking price of a competing listing without checking completed sales.',
   'Publish dark photographs that hide the layout or exaggerate the size of a room.',
   'Wait until a buyer asks before gathering reports and invoices.',
   'Offer viewing times that never let visitors see the rooms in daylight.',
   'Leave contradictory details online about bedrooms or parking.',
   'Compare offers on price alone without checking financing and proposed completion dates.'],
  ['Fijar el precio según el dinero que necesita para su próxima compra.',
   'Copiar el precio de otro anuncio sin consultar ventas cerradas.',
   'Publicar fotos oscuras o que distorsionan el tamaño de las habitaciones.',
   'Esperar a que un comprador pida los informes y facturas para reunirlos.',
   'Proponer únicamente horarios que impiden ver la casa con luz natural.',
   'Mantener anuncios con datos contradictorios sobre dormitorios o aparcamiento.',
   'Comparar las ofertas solo por el precio sin revisar la financiación y la fecha de firma propuesta.']
 ];
 for(const [i,route] of ['/en/advice/seven-selling-mistakes','/es/consejos/siete-errores-venta'].entries()){
  const intro=i?'Revise estos siete puntos antes de publicar el anuncio y al recibir las primeras ofertas.':'Use this seven-point checklist before listing and again when the first offers arrive.';
  const checklist=`<p class="intro">${intro}</p><ol style="list-style:decimal;padding-left:1.6em;line-height:1.75">${errors[i].map(s=>'<li>'+s+'</li>').join('')}</ol>`;
  save(route,read(file(route)).replace(/<p class="intro">.*?<\/p><h2>.*?<\/h2><p>.*?<\/p>/s,checklist));
 }
 const reviews='/avis-clients';
 const reviewLink=link('https://g.page/r/CayDnuQXEABHEAE/review','Laisser un avis Google');
 const snapshot=JSON.parse(read('avis-google.json')).aggregateCheckedAt.split('-').reverse().join('/');
 save(reviews,read(file(reviews)).replace('102 avis publics sur Google','102 avis Google (au '+snapshot+')<br>'+reviewLink));
 international({read,save,file,get,link,p,box,hubs,translations});
 for(const name of fs.readdirSync(root,{recursive:true}).filter(x=>/^(?:(?:en|es)\/)?(?:(?:conseils|advice|consejos)\/)?[^/]+\.html$/.test(x))){
  const html=read(name);
  if(!html.includes('<footer'))continue;
  const line=name.startsWith('en/')?'Independent commercial agent (EI) — RSAC Narbonne 512 124 215 · Professional licence CPI 7702 2018 000 028 002 held by iad France':name.startsWith('es/')?'Agente comercial (EI) — RSAC Narbonne 512 124 215 · Tarjeta profesional CPI 7702 2018 000 028 002 de iad France':'Agent commercial EI — RSAC Narbonne 512 124 215 · Carte professionnelle CPI 7702 2018 000 028 002 détenue par iad France';
  write(name,html.replace('</footer>','<p class="fleg">'+line+'</p></footer>'));
 }
 guideHub({read,save,origin,file,main,link,css,box,p,question,stamp,hub});
 write('sitemap.xml',sitemap.replace(/<url><loc>(.*?)<\/loc>(?:<lastmod>.*?<\/lastmod>)?/g,(s,u)=>changed.has(u)?'<url><loc>'+u+'</loc><lastmod>'+changed.get(u)+'</lastmod>':s));
}
