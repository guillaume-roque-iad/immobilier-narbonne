import {readdirSync} from 'node:fs';
import {fill,localComparisons,series,keys} from './dvf.mjs';
const pages=root=>readdirSync(root,{recursive:true}).filter(f=>/^(?:(?:en|es)\/)?(?:(?:conseils|advice|consejos)\/)?[^/]+\.html$/.test(f)&&!/^google[\da-f]+\.html$/.test(f));
const legal=new Set(['mentions-legales','politique-confidentialite','en/legal-notice','en/privacy','es/aviso-legal','es/privacidad']);
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|#160|#8239);/g,' ').replace(/&(?:amp|quot|apos|#39);/g,"'").replace(/\s+/g,' ').trim();
const review='https://g.page/r/CayDnuQXEABHEAE/review';
const sellerLinks={
 'vendre-bien-narbonne':['2. Préparation du bien','Après une rénovation, rassemblez les ','justificatifs des travaux réalisés',' avant les visites.'],
 'conseils/diagnostics-vente-narbonne':['Dans quel ordre organiser ses diagnostics','En complément des diagnostics, préparez les ','factures et justificatifs de travaux',' pour expliquer les interventions réalisées.'],
 'conseils/erreurs-qui-ralentissent-vente-narbonne':['Des visites sans offre','Si les visiteurs hésitent sur la qualité des rénovations, voici ','comment présenter les travaux aux acheteurs','.'],
 'conseils/juste-prix-maison-narbonne':['Comment passer des ventes à une fourchette ?','Pour comparer deux maisons rénovées, vérifiez la nature et la date des interventions à partir des ','pièces justificatives des travaux','.']
};
function sellerLink(html,path){
 if(!sellerLinks[path])return html;
 const [heading,before,label,after]=sellerLinks[path];
 const start=html.indexOf('>'+heading+'</h');
 const end=html.indexOf('</p>',start);
 if(start<0||end<0)throw Error('Missing link context '+path);
 return html.slice(0,end)+' '+before+'<a href="/conseils/vendre-maison-travaux-justificatifs-narbonne">'+label+'</a>'+after+html.slice(end);
}
// These translations use visible question headings instead of a separate FAQ section.
const translatedQuestions=new Set([
 'narbonne','lezignan-corbieres','flood-risk','riesgo-inundacion','building-plot',
 'solar-edificable','divorce-valuation','valoracion-divorcio'
]);
function translatedFaq(html,path){
 if(!/^(en\/advice|es\/consejos)\//.test(path)||!translatedQuestions.has(path.split('/').pop())||html.includes('FAQPage'))return html;
 const article=html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1]||'';
 const mainEntity=Array.from(article.matchAll(/<h2>([^<]+\?)<\/h2>\s*<p>([\s\S]*?)<\/p>/g),([,name,answer])=>({
  '@type':'Question',name:plain(name),acceptedAnswer:{'@type':'Answer',text:plain(answer)}
 }));
 if(!mainEntity.length)throw Error('Missing visible questions '+path);
 return html.replace(scripts,(s,open,raw)=>{
  const data=JSON.parse(raw);
  if(!data['@graph']?.some(n=>n['@type']==='WebPage'))return s;
  data['@graph'].push({'@type':'FAQPage',mainEntity});
  return open+JSON.stringify(data)+'</script>';
 });
}
function visitFaq(node,callback){
 if(!node||typeof node!=='object')return;
 if([node['@type']].flat().includes('FAQPage'))callback(node);
 for(const child of Object.values(node))visitFaq(child,callback);
}
const canonical=s=>s.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const scripts=/(<script type="application\/ld\+json">)([\s\S]*?)<\/script>/g;
export function applyAudit({read,write,root,origin}){
 const meta=JSON.parse(fill(read('_build/metadata.json')));
 const home={'index':'Laisser un avis Google','en/index':'Leave a Google review','es/index':'Dejar una reseña en Google'};
 for(const f of pages(root)){
  const path=f.slice(0,-5);
  let html=translatedFaq(sellerLink(fill(read(f)),path),path);
  const url=canonical(html);
  if(home[path]){
   html=html.replace(/<a class="link-secondary" href="\/(?:avis-clients|en\/reviews|es\/opiniones)">[^<]*<\/a>/,m=>m+'<a class="link-secondary" href="'+review+'" target="_blank" rel="noopener noreferrer">'+home[path]+'</a>');
   if(!html.includes(review))throw Error(f+' missing review link');
  }
  if(/^(en\/advice|es\/consejos)\//.test(path)){
   const content=localComparisons(path);
   if(content)html=html.replace(/(<article\b[^>]*>[\s\S]*?<\/p>)/,m=>m+content);
  }
  const [title,desc]=meta[path]||[];
  if(title)html=html.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>');
  if(title||desc||html.includes('FAQPage')){
   html=html.replace(/(<meta (?:name|property)="((?:og:|twitter:)?(?:title|description))" content=")([^"]*)/g,(_,start,k,old)=>start+((k.endsWith('title')?title:desc)||old))
    .replace(scripts,(_,open,raw)=>{
     const data=JSON.parse(raw);
     visitFaq(data,node=>{
      if(!url)throw Error('Missing canonical '+f);
      node['@id']=url+'#faq';
      node.isPartOf={'@id':url+'#webpage'};
     });
     for(const node of data['@graph']||[data]){
      if(['WebPage','BlogPosting','Article'].includes(node['@type'])){
       if(title)node[node['@type']==='WebPage'?'name':'headline']=title;
       if(desc)node.description=desc;
      }
     }
     return open+JSON.stringify(data)+'</script>';
    });
   delete meta[path];
  }
  write(f,html);
 }
 if(Object.keys(meta).length)throw Error('Missing metadata pages '+Object.keys(meta));
}
const normalized=s=>plain(s).replace(/(?<!\d)(\d)[,.\s](\d{3})(?!\d)/g,'$1$2');
const comparables=[...keys.flatMap(k=>[series[k].all,series[k].other]),[878,0,2452],[430,0,2640]];
function validateFacts(f,raw){
 if(/\{\{(?:\w+\.|mainRows|yearRows|lezYears)/.test(raw))throw Error('DVF unresolved '+f);
 const text=normalized(raw.replace(/<(style|svg|script(?![^>]*ld\+json))\b[^>]*>[\s\S]*?<\/(?:style|svg|script)>/gi,'').replace(/<meta [^>]*content="([^"]*)"[^>]*>/g,' $1 '));
 const stale=text.match(/\b(?:2032|2222|1169|1638|2294|6148|3129)\b|baromètre (?:historique|initial)|original report counts|informe inicial recoge/i);
 if(stale)throw Error('DVF '+f+' obsolete '+stale[0]);
 if(/quarante|dvf-market-report|barometro-dvf|barometre-immobilier/.test(f)&&/\b86 (?:maisons|ventes|house sales|ventas)|\b1508\b|\b214800\b/.test(text))throw Error('DVF Quarante '+f);
 // Check paired count/rate references even for values not seen in older builds.
 for(const part of raw.split(/<\/(?:p|li|tr)>|\n\n/)){
  const line=normalized(part);
  for(const k of ['Narbonne A','Carcassonne M']){
   const [n,,rate]=series[k].all;
   if(!line.includes(n)&&!line.includes(rate))continue;
   const counts=[...line.matchAll(/\b(\d{4}) (?:ventes|transactions|sales|selected sales|ventas|pisos|flats|houses|maisons|casas)\b/g)].map(m=>+m[1]);
   const rates=[...line.matchAll(/(?:€(\d{4})|(\d{4})\s*€)(?:\/m²| per m²)/g)].map(m=>+(m[1]||m[2]));
   if(line.includes(rate)&&counts.some(x=>x!==n&&!comparables.some(v=>v[0]===x)))throw Error('DVF conflicting sales '+f+' '+line.slice(0,170));
   if(line.includes(n)&&rates.some(x=>x!==rate&&!comparables.some(v=>v[2]===x)))throw Error('DVF conflicting rate '+f+' '+line.slice(0,170));
  }
 }
 for(const [,body] of raw.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
  const cells=[...body.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m=>normalized(m[1]));
  const [town,type]=cells;
  const nums=v=>plain(v).replace(/(?<=\d)[ .,\u00a0\u202f](?=\d{3}\b)/g,'').match(/\d+(?:[.,]\d+)?/g)?.map(x=>Number(x.replace(',','.')))||[];
  const line=town?.match(/^(.+) (?:—|·) (maisons?|appartements?)$/);
  const local=line&&series[line[1]+' '+line[2][0].toUpperCase()];
  if(local&&cells.length===4){
   local.years.forEach(([n,price],j)=>{
    const actual=nums(cells[j+1]);
    if(!actual.includes(n)||(price!==undefined&&!actual.includes(price)))throw Error('DVF year '+(2023+j)+' '+f+' '+cells);
   });
  }
  if(local&&cells.length===6){
   const [n,p,r,a]=local.all;
   if([n,p,r,a,...local.middle].join()!==cells.slice(1).flatMap(nums).join())throw Error('DVF local '+f+' '+cells);
  }
  const k=town+' '+({House:'M',Casa:'M',Maison:'M',Appartement:'A',Piso:'A',Flat:'A'})[type];
  if(keys.includes(k)){
   if(type==='Appartement'&&/terrain/i.test(cells.at(-1)))throw Error('DVF terrain appartement '+f);
   const [n,p,r]=series[k].all;
   if(+cells[2]!==n||nums(cells[3])[0]!==p||nums(cells.at(-1))[0]!==r||
      (cells.length===7&&nums(cells[4]).join()!==series[k].middle.join()))throw Error('DVF '+f+' '+cells);
  }
 }
}
export function controls({root,read}){
 let faqs=0;
 const files=pages(root),lengths=[];
 const total=keys.reduce((sum,k)=>sum+series[k].all[0],0)+Object.values(series._small).reduce((a,b)=>a+b,0);
 if(total!==series._audit.accepted)throw Error('DVF inconsistent total '+total);
 const segments=Object.keys(series).filter(k=>!k.startsWith('_'));
 for(const k of segments){
  const v=series[k];
  if(v.years.reduce((a,b)=>a+b[0],0)!==v.all[0])throw Error('DVF annual total '+k);
 }
 for(const f of files){
  const s=read(f);
  validateFacts(f,s);
  const url=canonical(s);
  for(const [, ,raw] of s.matchAll(scripts))visitFaq(JSON.parse(raw),node=>{
   if(!url||node['@id']!==url+'#faq'||node.isPartOf?.['@id']!==url+'#webpage')throw Error('FAQPage @id/isPartOf '+f);
   faqs++;
  });
  if(!legal.has(f.slice(0,-5))){
   const title=plain(s.match(/<title>(.*?)<\/title>/s)?.[1]||'');
   const description=plain(s.match(/<meta name="description" content="([^"]*)"/)?.[1]||'');
   lengths.push([[...title].length,[...description].length,f]);
  }
 }
 validateFacts('llms-full.txt',read('llms-full.txt'));
 console.log('FAQ OK | '+faqs+' FAQPage | @id + isPartOf');
 const stats=k=>[series[k].all[0],series[k].all[2]].join('/');
 console.log('DVF OK | '+files.length+' HTML + llms-full.txt | '+segments.length+' séries annuelles | 6 communes : '+total+' ventes | Narbonne A '+stats('Narbonne A')+' | Carcassonne M '+stats('Carcassonne M')+' | Quarante M '+stats('Quarante M'));
 const bad=lengths.filter(([a,b])=>!a||a>60||b<110||b>160);
 if(bad.length)throw Error('Metadata title/description '+JSON.stringify(bad));
 console.log('META OK | '+lengths.length+' pages | title max '+Math.max(...lengths.map(x=>x[0]))+' | description '+Math.min(...lengths.map(x=>x[1]))+'–'+Math.max(...lengths.map(x=>x[1]))+' | '+legal.size+' legal exclusions');
}
