import {readFileSync,readdirSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
const origin='https://immobiliernarbonne.com';
const key=readdirSync('.').find(f=>/^[a-f0-9]{32}\.txt$/.test(f)).slice(0,-4);
const keyLocation=origin+'/'+key+'.txt';
const urls=xml=>[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]).filter(x=>x.startsWith(origin+'/'));
const current=urls(readFileSync('sitemap.xml','utf8'));
const get=async url=>{
 const res=await fetch(url,{signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error(url+' '+res.status);
 return res.text();
};
for(let i=0;;i++){
 try{
   if((await get(origin+'/seo-release.txt')).trim()===process.env.GITHUB_SHA &&
      (await get(keyLocation)).trim()===key)break;
 }catch(e){console.log(e.message)}
 if(i>=39)throw Error('Release not confirmed');
 await wait(15000);
}
const live=new Set(urls(await get(origin+'/sitemap.xml')));
const urlList=current.filter(x=>live.has(x));
if(!urlList.length||urlList.length!==current.length)throw Error('Sitemap mismatch');
const res=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(origin).hostname,key,keyLocation,urlList})});
console.log('IndexNow',res.status,urlList.length,'URLs');
if(!res.ok)throw Error(await res.text());
