import {fill} from './dvf.mjs';
const compact = s=>s.replace(/\s+/g,' ').trim();
const decode = s=>s.replace(/&#(x[\da-f]+|\d+);/gi,(_,n)=>String.fromCodePoint(Number(n.replace(/^x/i,'0x'))))
 .replaceAll('&nbsp;',' ').replaceAll('&quot;','"').replaceAll('&apos;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
const plain = s=>compact(decode(s.replace(/<[^>]*>/g,'')));
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const sources = [
 [/Immovrai/,'https://www.immovrai.com/prix-immobilier/occitanie/aude/11790-narbonne'],
 [/MeilleursAgents/,'https://www.meilleursagents.com/prix-immobilier/narbonne-11100/'],
 [/\bPAP\b/,'https://www.pap.fr/vendeur/prix-m2/narbonne-11100-g10545'],
 [/DGFiP/,'https://www.data.gouv.fr/fr/datasets/demandes-de-valeurs-foncieres/'],
 [/Google/,'https://www.google.com/maps?cid=5116106871498769324'],
 [/mentions légales|legal notice|aviso legal/,'/mentions-legales'],
 [/iad France/,'https://www.iadfrance.fr/conseiller-immobilier/guillaume.roque']
];
function answer(line){
 let s=escape(line.replace(/^\+/,'')), n=s.split(/\s+/).length;
 if(n<40||n>60||!/\b20\d\d\b/.test(s))throw Error(line);
 for(let [pattern,url] of sources){
  if(url.includes('conseiller-immobilier')&&/barème|schedule|baremo/.test(s))url='https://www.iadfrance.fr/bareme_honoraires_iad.pdf';
  s=s.replace(pattern,'<a style="color:inherit;text-decoration:underline" href="'+url+'">$&</a>');
 }
 if(!s.includes('<a '))throw Error(line);
 return '<p class="answer5" style="line-height:1.65;margin:1em auto;max-width:72ch">'+s+'</p>';
}
function narrative(table,lang){
 const [headers,...rows]=[...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(r=>
  [...r[1].matchAll(/<t[hd]\b([^>]*)>([\s\S]*?)<\/t[hd]>/gi)].map(c=>({
   label:escape(plain(c[2].replace(/<br\s*\/?>|<small\b[^>]*>/gi,' '))),span:c[1].includes('colspan')
  })));
 if(!rows.length)throw Error('Missing rows');
 const title={fr:'Lecture du tableau en texte',en:'Table in words',es:'Datos de la tabla en texto'}[lang];
 return '<div class="table5" style="margin:1em 0;line-height:1.6;overflow-wrap:anywhere"><strong>'+title+'</strong><ul style="padding-inline-start:1.3em">'+rows.map(row=>
  '<li>'+row.map(({label,span},i)=>span?label:'<b>'+headers[i].label+'</b> '+label).join(' · ')+'</li>').join('')+'</ul></div>';
}
function article(raw,origin){
 return decode(raw.replace(/<!--[\s\S]*?-->/g,'')
 .replace(/<(nav|script|style|noscript|form|aside|svg|footer|button)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
 .replace(/<table\b[^>]*>[\s\S]*?<\/table>\s*(<\/div>\s*)?(?=<div class="table5")/g,'')
 .replace(/<a\b[^>]*href="(https?:\/\/[^"]+|\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi,(_,url,label)=>label+' ('+(url.startsWith('/')?origin:'')+url+')')
 .replace(/<h([1-6])\b[^>]*>/gi,(_,n)=>'\n'+'#'.repeat(Number(n)+1)+' ')
 .replace(/<li\b[^>]*>/gi,'\n- ').replace(/<\/t[hd]>/gi,' | ')
 .replace(/<br\s*\/?>|<\/(?:p|li|tr|caption|summary|h\d|section|div|blockquote)>/gi,'\n')
 .replace(/<[^>]*>/g,'')).split('\n').map(compact).filter(Boolean).join('\n\n');
}
export function phase5({read,write,origin}){
 const answers=JSON.parse(fill(read('_build/answers5.json')));
 const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
 for(const [path,sections] of Object.entries(answers)){
  const file=path+'.html', lang=path.match(/^(en|es)\//)?.[1]||'fr';
  if(!urls.includes(origin+'/'+path))throw Error(path);
  const remaining=new Map(Object.entries(sections));
  const html=read(file).replace(/(<h2\b[^>]*>[\s\S]*?<\/h2>)(\s*<p\b[^>]*>[\s\S]*?<\/p>)?/gi,(_,h,p)=>{
   const key=plain(h), line=remaining.get(key);
   if(!line||(!line.startsWith('+')&&!p))throw Error(path+' '+key);
   remaining.delete(key);
   return h+answer(line)+(line.startsWith('+')&&p?p:'');
  }).replace(/<table\b[^>]*>[\s\S]*?<\/table>(?:\s*<\/div>)?/gi,t=>t+narrative(t,lang));
  if(remaining.size)throw Error(path+' '+[...remaining.keys()]);
  write(file,html.replace('</head>','<style>.estim .answer5{color:white}.section.wrap>.answer5{padding-inline:1rem}.table5 li{margin-block:.45em}</style></head>'));
 }
 const guides=urls.filter(url=>/^\/(?:conseils|en\/advice|es\/consejos)\/[^/]+$/.test(url.slice(origin.length)));
 // Retain distinct text once across the collection. Preserve page headings,
 // links to the originals, and the column context of each table row.
 const seen=new Set();
 function unique(text){
  const kept=[];
  let headings=[];
  for(const block of text.split('\n\n')){
   if(/^## /.test(block)){kept.push(block);headings=[];continue;}
   if(/^#{3,} /.test(block)){
    const level=block.indexOf(' ');
    headings=headings.filter(h=>h.indexOf(' ')<level);
    headings.push(block);
    continue;
   }
   const key=block.normalize('NFC').replace(/\s+/g,' ').trim();
   if(!key||seen.has(key))continue;
   seen.add(key);
   kept.push(...headings,block);
   headings=[];
  }
  return kept.join('\n\n');
 }
 const texts=guides.map(url=>{
  const page=read(url.slice(origin.length+1)+'.html');
  const main=page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if(!main)throw Error(url);
  return url+'\n\n'+unique(article((/<h1\b/i.test(main)?'':page.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i)?.[0]||'')+main,origin));
 });
 write('llms-full.txt','# Guillaume Roque — Conseils immobiliers / Property guides / Guías inmobiliarias\n\n'+texts.join('\n\n---\n\n')+'\n');
 console.log('Phase 5:',Object.keys(answers).length,'pages,',texts.length,'guides');
}
