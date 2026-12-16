import {readFileSync} from 'node:fs';
export const series=JSON.parse(readFileSync(new URL('./phase4/series.json',import.meta.url)));
const towns={N:'Narbonne',C:'Carcassonne',L:'Lézignan-Corbières',Q:'Quarante',S:'Saint-Chinian',P:'Saint-Pons-de-Thomières',T:'Sète'};
const ids=['NM','NA','CM','CA','LM','LA','QM','SM','PM'];
const key=id=>towns[id[0]]+' '+id[1];
export const keys=ids.map(key);
const fmt=(n,lang='fr')=>n.toLocaleString(lang,{useGrouping:'always'}).replace(/\u202f/g,' ');
const values={audit:{area:0,...series._audit}};
for(const [id,town] of Object.entries(towns)){
 const total=['M','A'].reduce((n,t)=>n+(series[town+' '+t]?.all[0]||0),0);
 for(const type of ['M','A']){
  const data=series[town+' '+type];
  if(!data)continue;
  const [n,price,rate,area]=data.all;
  const [q1,q3]=data.middle;
  values[id+type]={n,price,rate,area,q1,q3,total,land:type==='M'?series._land[town]:undefined,r1:series._rateQuartiles[town+" "+type]?.[0],r3:series._rateQuartiles[town+" "+type]?.[1],p23:data.years[0][1],p24:data.years[1][1],p25:data.years[2][1],n23:data.years[0][0],n24:data.years[1][0],n25:data.years[2][0]};
 }
}
const slugs={N:'narbonne',C:'carcassonne',L:'lezignan',Q:'quarante',S:'saint-chinian',P:'saint-pons'};
const row=cells=>'<tr>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
const label=id=>id[1]==='M'?'Maison':'Appartement';
const mainRows=ids.map(id=>{
 const {n,price,rate,area,q1,q3,land}=values[id];
 const town='<a href="/conseils/article-'+slugs[id[0]]+'">'+towns[id[0]]+'</a>';
 return row([town,label(id),n,fmt(price)+' €',fmt(q1)+' € à '+fmt(q3)+' €',fmt(area)+' m²',fmt(rate)+' €/m²'+(land?' · terrain '+fmt(land)+' m²':'')]);
}).join('');
const smallRows=Object.entries(series._small).map(([town,n])=>row([town,'Appartement',n,'Médiane non publiée','—','—','—'])).join('');
const annual=id=>row([towns[id[0]]+' — '+label(id).toLowerCase(),...series[key(id)].years.map(([n,p])=>(p?fmt(p)+' €':'Médiane non publiée')+'<br><em>'+n+' ventes</em>')]);
const yearRows=ids.slice(0,6).map(annual).join('');
export function fill(s){
 return s.replaceAll('{{lezYears}}',annual('LM')+annual('LA')).replaceAll('{{mainRows}}',mainRows+smallRows).replaceAll('{{yearRows}}',yearRows)
 .replace(/\{\{(\w+)\.(\w+)(?:\|(fr|en|es))?\}\}/g,(_,id,k,lang)=>fmt(values[id][k],lang));
}
export function localComparisons(path){
 const groups={'minervois':['Bize-Minervois M','Olonzac M','Rieux-Minervois M'],'hauts-cantons':['Bédarieux A','Bédarieux M','Lamalou-les-Bains A','Lamalou-les-Bains M'],'sete-thau':['Sète A','Sète M']};
 const names=groups[path.split('/').pop()];
 if(!names)return '';
 const en=path.startsWith('en/'),lang=en?'en':'es';
 const heading=en?'Selected sales from 2023 to 2025':'Ventas seleccionadas de 2023 a 2025';
 const stats=names.map(k=>{
  const [n,p,r,a]=series[k].all, flat=k.endsWith(' A');
  const type=en?(flat?'flats':'houses'):(flat?'pisos':'casas');
  return '<li>'+k.slice(0,-2)+' · '+fmt(n,lang)+' '+type+' · '+(en?'median price €'+fmt(p,lang)+' · median floor area ':'precio mediano '+fmt(p,lang)+' € · superficie mediana ')+fmt(a,lang)+' m² · '+fmt(r,lang)+' €/m²</li>';
 }).join('');
 return '<section><h2>'+heading+'</h2><ul>'+stats+'</ul><p><a href="https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees">DGFiP · DVF</a> · '+(en?'16 December 2026. One dwelling per sale, no commercial premises, recorded floor area above zero and a price of at least €1,000.':'16 de diciembre de 2026. Una vivienda por venta, sin locales comerciales, con superficie construida positiva y precio mínimo de 1.000 €.')+'</p></section>';
}
