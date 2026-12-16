import {readdirSync} from 'node:fs';
import {fill,series,keys} from './dvf.mjs';
const pages=root=>readdirSync(root,{recursive:true}).filter(f=>/^(?:(?:en|es)\/)?(?:(?:conseils|advice|consejos)\/)?[^/]+\.html$/.test(f)&&!/^google[\da-f]+\.html$/.test(f));
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|#160|#8239);/g,' ').replace(/&(?:amp|quot|apos|#39);/g,"'").replace(/\s+/g,' ').trim();
export function applyAudit({read,write,root}){
 for(const f of pages(root))write(f,fill(read(f)));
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
 const files=pages(root);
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
 }
 validateFacts('llms-full.txt',read('llms-full.txt'));
 const stats=k=>[series[k].all[0],series[k].all[2]].join('/');
 console.log('DVF OK | '+files.length+' HTML + llms-full.txt | '+segments.length+' séries annuelles | 6 communes : '+total+' ventes | Narbonne A '+stats('Narbonne A')+' | Carcassonne M '+stats('Carcassonne M')+' | Quarante M '+stats('Quarante M'));
}
