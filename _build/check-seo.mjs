import {redesign} from "./redesign.mjs";
import {optimise} from "./performance.mjs";
import {createHash} from 'node:crypto';
import {readdirSync} from 'node:fs';
const hash=s=>createHash('sha256').update(s).digest('base64');
const attr=(tag,k)=>tag.match(new RegExp('\\s'+k+'=["\']([^"\']+)','i'))?.[1];
export function check(html,file){
 for(const [,body] of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)){
   if(body.includes('undefined')||JSON.stringify(JSON.parse(body)).includes('undefined'))throw Error(file+' JSON-LD undefined');
 }
 const tags=[...html.matchAll(/<(?:link|meta)\b[^>]*>/gi)].map(m=>m[0]);
 const canonical=tags.filter(t=>attr(t,'rel')==='canonical');
 const og=tags.filter(t=>attr(t,'property')==='og:url');
 if(file!=='404.html'&&(canonical.length!==1||og.length!==1||attr(canonical[0],'href')!==attr(og[0],'content')))throw Error(file+' og:url ≠ canonical');
}
export function finish({root,read,write,origin}){
 const scripts=new Set(),handlers=new Set();
 const tracking=`document.addEventListener("click",event=>{
 const link=event.target.closest("[data-track-location]");
 if(link&&typeof trackEvent==="function")trackEvent(link.dataset.trackName,{emplacement:link.dataset.trackLocation});
 },true);`;
 function external(code){
   const path='static/'+createHash('sha256').update(code).digest('hex').slice(0,20)+'.js';
   write(path,code);
   return '/'+path;
 }
 const metricool=external(read("metricool-consent.js"));
 let count=0;
 const layout=redesign(read,write,external,origin);
 for(const file of readdirSync(root,{recursive:true}).filter(f=>/^(?:(?:en|es)\/)?(?:(?:conseils|advice|consejos)\/)?[^/]+\.html$/.test(f))){
   let html=read(file);
   if(!/<head\b/i.test(html))continue;
   html=optimise(html,file,origin,metricool);
   html=layout(html,file);
   html=html.replace(/<a\b[^>]*>/gi,tag=>tag.replace(/\bhref=(["'])(.*?)\1/i,(m,q,v)=>{
     if(!v.startsWith('/')&&!v.startsWith(origin+'/'))return m;
     const u=new URL(v,origin);
     if(u.origin!==origin||!/^\/(en|es|conseils|en\/advice|es\/consejos)$/.test(u.pathname))return m;
     return 'href='+q+u.pathname+'/'+u.search+u.hash+q;
   }));
   const url=html.match(/<link\b[^>]*rel="canonical"[^>]*>/i)?.[0];
   if(url&&!html.includes('property="og:url"'))html=html.replace('</head>','<meta property="og:url" content="'+attr(url,'href')+'"></head>');
   check(html,file);
   html=html.replace(/onclick="if\(typeof trackEvent==='function'\)trackEvent\('([\w]+)',\{emplacement:'([\w]+)'\}\)"/g,'data-track-name="$1" data-track-location="$2"');
   if(html.includes('data-track-location='))html=html.replace('</body>','<script defer src="'+external(tracking)+'"></script></body>');
   html=html.replaceAll(`onclick="carGo(' + i + ')"`,`data-slide="' + i + '" onclick="carGo(Number(this.dataset.slide))"`);
   // Keep script order. Large blocks use same-origin fingerprinted assets.
   html=html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi,(block,attrs,code)=>{
     if(/\bsrc=|application\/(?:ld\+)?json/i.test(attrs)||!code.trim())return block;
     if(code.length>400)return '<script'+attrs+' src="'+external(code)+'"></script>';
     scripts.add(hash(code.replace(/\r\n?/g,'\n')));return block;
   });
   for(const [,code] of html.matchAll(/\son[a-z]+="([^"]+)"/gi))handlers.add(hash(code));
   if(read(file).includes('carGo('))handlers.add(hash('carGo(Number(this.dataset.slide))'));
   write(file,html);count++;
 }
 const hashes=set=>[...set].sort().map(h=>"'sha256-"+h+"'").join(' ');
 const policy=[
   "default-src 'self'","base-uri 'self'","object-src 'none'","frame-ancestors 'self'","upgrade-insecure-requests",
   "script-src 'self' https://www.googletagmanager.com https://static.cloudflareinsights.com https://tracker.metricool.com "+hashes(scripts),
   "script-src-attr 'unsafe-hashes' "+hashes(handlers),
   "style-src 'self' 'unsafe-inline'","font-src 'self'","img-src 'self' data: https://images.iadfrance.fr https://*.google-analytics.com https://tracker.metricool.com https://*.googletagmanager.com",
   "connect-src 'self' https://script.google.com https://script.googleusercontent.com https://*.google-analytics.com https://*.analytics.google.com https://cloudflareinsights.com https://tracker.metricool.com https://*.googletagmanager.com",
   "frame-src 'self' https://www.youtube-nocookie.com","form-action 'self' https://script.google.com https://script.googleusercontent.com https://c3c1ab51.sibforms.com"
 ].join('; ');
 const header='  Content-Security-Policy: '+policy;
 console.log('SEO/CSP:',count,'HTML,',scripts.size,'scripts,',handlers.size,'handlers,',header.length,'characters');
 if(header.length>2000)throw Error('CSP too long');
 write('_headers',read('_headers').replace(/^  Content-Security-Policy:.*$/m,header));
}
