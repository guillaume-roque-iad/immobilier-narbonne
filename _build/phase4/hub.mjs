// Editorial scope: canonical French guides only. Leave alternate language builds alone.
const source='https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees';
const h=s=>'<h2>'+s+'</h2>';
const list=items=>'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const f=n=>n.toLocaleString('fr-FR',{minimumFractionDigits:n%1?2:0});
const money=n=>f(n)+' €';
const groups=[
 ['vendre','Vendre','/vendre-bien-narbonne','Préparer la vente de mon bien',
  'Vous préparez une première annonce ? Commencez par le prix et les documents à réunir. Si la vente est déjà lancée, partez des demandes reçues et des retours de visites. Les guides sur la succession, le divorce ou un logement occupé abordent les situations où plusieurs décisions doivent être coordonnées.',
  'combien-vaut-maison-narbonne juste-prix-maison-narbonne article-erreurs-vente-narbonne mandat-exclusif-ou-simple honoraires-mandataire-narbonne diagnostics-vente-narbonne dpe-f-g-vente-location vendre-maison-travaux-justificatifs-narbonne estimation-maison-panneaux-photovoltaiques-narbonne vendre-maison-narbonne-hiver-photos-visites article-delai-vente-narbonne erreurs-qui-ralentissent-vente-narbonne article-juste-prix vendre-bien-succession-narbonne estimation-bien-immobilier-divorce-narbonne vendre-logement-loue-narbonne plus-value-residence-secondaire'],
 ['acheter','Acheter / Investir','/acheter','Voir les biens à acheter',
  'Pour préparer vos visites, mettez en regard le prix annoncé, les frais d’acquisition et les dépenses à prévoir une fois les clés remises. Choisissez ensuite la liste de vérifications adaptée à un appartement en copropriété, une maison ou un terrain. Pour louer, examinez aussi les charges et les périodes sans locataire.',
  'guide-3-acheter frais-notaire-achat-narbonne acheter-appartement-copropriete-narbonne acheter-maison-narbonne-risque-inondation acheter-terrain-constructible-narbonne-verifications investir-narbonne'],
 ['marches','Marchés locaux','/prix-immobilier-narbonne','Consulter les prix au m² à Narbonne',
  'Vous hésitez entre plusieurs communes ? Le baromètre permet de repérer les ventes à comparer. Si vous avez déjà une adresse, ouvrez le guide de la commune et vérifiez le type de logement, la période des ventes et la taille de l’échantillon avant d’utiliser une médiane.',
  'barometre-immobilier-narbonne-minervois article-narbonne article-quartiers-narbonne article-aude immobilier-aude-herault article-lezignan article-carcassonne article-minervois article-quarante article-beziers article-pezenas article-sete article-saint-chinian article-saint-pons article-herault-hauts-cantons']
];
const estimate='/estimation-immobiliere-narbonne';
const intents=[
 [
  ['article-aude','Comparer les prix des maisons entre communes de l’Aude'],
  ['immobilier-aude-herault','Comparer le budget d’achat dans l’Aude et l’Hérault']
 ],[
  ['juste-prix-maison-narbonne','Fixer le prix initial avant la première annonce'],
  ['article-juste-prix','Quand baisser le prix d’un bien déjà en vente ?']
 ],[
  ['article-erreurs-vente-narbonne','Éviter sept erreurs avant la mise en vente'],
  ['erreurs-qui-ralentissent-vente-narbonne','Comprendre pourquoi une annonce ne débouche pas sur une vente']
 ],[
  ['combien-vaut-maison-narbonne','Sélectionner les ventes comparables à votre maison'],
  [estimate,'Demander une estimation personnalisée à Narbonne'],
  ['/prix-immobilier-narbonne','Consulter les médianes au m² et leur méthode de calcul']
 ]
];
const style=`<style>
.guides4{margin:28px auto;text-align:left;max-width:820px;width:90%;box-sizing:border-box;font-size:16px;line-height:1.6;color:#193446;background:#f1f9fc;padding:18px 24px;border-radius:16px;overflow-wrap:anywhere}
.guides4 a{color:#005d80;text-decoration:underline;text-underline-offset:3px}
.guides4 summary{font-weight:700;cursor:pointer;padding:9px 0}
.guides4 ul,.p4 .rubrique ul{padding-left:20px;list-style:disc}
.guides4 li,.p4 .rubrique li{padding:5px 0}
.p4 .rubrique{padding:0;margin:44px 0;background:white;scroll-margin-top:155px}
.p4 .rubrique ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));column-gap:40px}
.p4 .rubrique li{border-bottom:1px solid #d6e8ed;padding:12px 0}
.p4 nav.p4nav{position:static;display:flex;flex-wrap:wrap;gap:12px;padding:0;background:white;box-shadow:none;height:auto}
.p4 .p4nav a{padding:9px 14px;background:#e6f8fe;border-radius:28px;font-weight:600}
.p4 .p4table caption{font-weight:bold;text-align:left;padding:8px 0}
.p4 .p4table td{font-variant-numeric:tabular-nums}
.p4 .p4table td:not(:first-child){white-space:nowrap}
.p4 .p4table:focus{outline:2px solid #006384}
.p4 .p4source{font-size:15px;line-height:1.65}
.p4 .p4source summary{font-weight:600;cursor:pointer;padding:10px 0}
</style>`;
function table(caption,columns,lines){
 return `<div class="p4table" tabindex="0" role="region" aria-label="${caption}"><table><caption>${caption}</caption><thead><tr>${columns.map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead><tbody>${lines.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
}
export function guideHub({read,save,origin,file,main,link,css,box,p,question,stamp,hub}){
 const get=name=>read('_build/phase4/'+name);
 const series=JSON.parse(get('series.json'));
 const routes=k=>k.startsWith('/')?k:hub+k;
 const cross={};
 for(const group of intents)for(const [k,label] of group){
  cross[k]='<strong>'+label+'</strong>'+list(group.filter(([id])=>id!==k).map(([id,title])=>link(routes(id),title)));
 }
 const label=k=>k.slice(0,-2)+' · '+(k.endsWith('M')?'maisons':'appartements');
 function dvf(keys,annual){
  const data=keys.map(k=>{
   const [n,price,m2,area]=series[k].all;
   if(n<30||!area)throw Error('Insufficient DVF data '+k);
   return [label(k),f(n),money(price),money(m2),area.toLocaleString('fr-FR')+' m²',series[k].middle.map(money).join(' – ')];
  });
  const totals=table('Ventes DVF retenues de 2023 à 2025',['Commune et type','Ventes','Prix médian','Médiane au m²','Surface médiane','Prix du 1er au 3e quartile'],data);
  const years=annual?table('Ventes et prix médians par année',['Logement','2023','2024','2025'],keys.map(k=>[label(k),...series[k].years.map(([n,v])=>f(n)+' ventes'+(v?'<br>'+money(v):'<br>—'))])):'';
  const files=['11','34'].map(dep=>(dep==='11'?'Aude':'Hérault')+' · '+[2023,2024,2025].map(y=>link('https://files.data.gouv.fr/geo-dvf/latest/csv/'+y+'/departements/'+dep+'.csv.gz',y)).join(' · '));
  return '<h2 id="ventes">Quelles ventes servent de référence ?</h2>'+totals+years+
   '<div class="p4source">'+p('Source · '+link(source,'DGFiP et Etalab, demandes de valeurs foncières géolocalisées')+'. Fichiers 2023 à 2025 consultés et calculs vérifiés le 16 décembre 2026.')+
   p('Une vente peut inclure des dépendances. Les données ne renseignent pas sur l’état intérieur ou la vue. Nous n’affichons une médiane qu’à partir de 30 ventes retenues. Ce seuil est un choix éditorial.'+(annual?' Un tiret indique un effectif inférieur à ce seuil. La composition des ventes peut changer d’une année à l’autre.':''))+
   '<details><summary>Méthode de calcul et fichiers publics</summary>'+
   p('Pour chaque département et chaque année, nous regroupons les lignes de nature « Vente » par identifiant de mutation. Nous retenons une seule ligne maison ou appartement par mutation, sans local de type 4, avec surface réelle bâtie positive et valeur foncière d’au moins 1 000 €. La commune est celle du logement. Ces filtres peuvent écarter des ventes réelles ou laisser des annexes dans le prix.')+
   p('Pour chaque vente, nous divisons la valeur foncière totale par la surface réelle bâtie du logement. La médiane de ces rapports est arrondie à l’euro. Les prix totaux et les surfaces sont classés séparément. Leurs médianes ne décrivent donc pas nécessairement la même vente. Les quartiles donnent les premiers prix auxquels on atteint respectivement 25 % et 75 % des ventes classées par prix croissant. Ils ne constituent pas une estimation individuelle. Les fichiers ci-dessous sont au format CSV compressé.')+list(files)+'</details></div>';
 }
 const texts=new Map(get('markets.txt').trim().split(/\n(?=[a-z-]+\|)/).map(s=>{
  const [head,title,intro,...lines]=s.split('\n'),[key,rows]=head.split('|');
  const id=({initial:'juste-prix-maison-narbonne',comparables:'combien-vaut-maison-narbonne'})[key]||'article-'+key;
  const [q,a]=lines.pop().slice(2).split('|');
  return [id,{title,intro,rows,copy:lines.map(v=>v.startsWith('# ')?h(v.slice(2)):p(v)).join(''),q,a}];
 }));
 const [title,intro,...items]=get('seven.txt').trim().split('\n');
 const [q,a]=items.pop().split('|');
 if(items.length!==7)throw Error('Expected seven mistakes');
 texts.set('article-erreurs-vente-narbonne',{title,intro,rows:'Narbonne A,Narbonne M',q,a,copy:items.map((s,j)=>{const [heading,text]=s.split('|');return h((j+1)+'. '+heading)+p(text)}).join('')});
 const template=read(file(hub+'article-beziers'));
 const icon=template.match(/<span class="gelule-iad gelule-titre"[^>]*>.*?<\/span>/s)[0];
 const append=(html,content)=>html.replace('</main>',()=>'<div class="guides4">'+content+'</div></main>');
 const styled=(html,full=false)=>html.replace('</head>',(full?css:'')+style+'</head>');
 const used=new Set();
 const sections=[];
 for(const [id,name,service,cta,summary,slugs] of groups){
  const cards=[];
  for(const key of slugs.split(' ')){
   const route=hub+key;
   if(used.has(route))throw Error('Repeated guide '+route);
   used.add(route);
   let html=read(file(route));
   const next=p(link(service,cta)+' · '+link(hub+'#'+id,'Guides · '+name));
   const row=texts.get(key);
   let options={},card;
   if(row){
    const {title,intro,rows,copy,q,a}=row;
    const desc=intro.split('. ')[0]+'.';
    const dates=html.match(/<p class="guide-dates">.*?<\/p>/s)?.[0];
    const byline=dates?.split('</time>')[0]+'</time>';
    if(!dates||!dates.includes('Publié le'))throw Error('Publication date '+key);
    const article=`<main class="p4" id="contenu"><article>${icon}${link(hub,'Conseils immobiliers')}<h1>${title}</h1>
     ${byline} · Mis à jour le <time datetime="2026-12-16">16 décembre 2026</time></p>
     ${p(intro)}${dvf(rows.split(','),!cross[key]||key==='article-aude')}${copy}
     ${h(q)}${p(a)}${box((cross[key]||'')+next)}</article></main>`;
    html=html.replace(main,()=>article)
     .replace(/(<meta (?:name="twitter:image:alt"|property="og:image:alt") content=")[^"]*/g,(_,start)=>start+title);
    options={title,desc,faq:[question(q,a)]};
    card=title;
   }else{
    if(key==='immobilier-aude-herault'){
     const title='Aude ou Hérault, où acheter à budget comparable ?';
     html=html.replace(/<h1>.*?<\/h1>/,'<h1>'+title+'</h1>');
     options={title,desc:'Comparez le budget d’un appartement de 60 m² à Narbonne, Pézenas et Sète à partir des prix DVF 2025, puis vérifiez les dépenses propres à chaque bien.'};
    }
    card=html.match(/<h1\b[^>]*>(.*?)<\/h1>/s)[1].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
    html=append(html,(cross[key]||'')+next);
   }
   html=html.replace(/(>)(Immobilier à Béziers en 2026 — prix et opportunités)(<\/a>)/g,'$1'+texts.get('article-beziers').title+'$3');
   cards.push(link(route,card));
   save(route,styled(html,!!row),options);
  }
  sections.push(`<section class="rubrique" id="${id}">${h(name)+p(summary)+p(link(service,cta))+list(cards)}</section>`);
  const related=`<details><summary>${name} · Guides pratiques</summary>${list(cards)}</details>`;
  save(service,styled(append(read(file(service)),(cross[service]||'')+related)));
 }
 save(estimate,styled(append(read(file(estimate)),cross[estimate])));
 const expected=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1].slice(origin.length)).filter(u=>u.startsWith(hub)&&u!==hub);
 if(expected.some(u=>!used.has(u)))throw Error('Missing guide '+expected.filter(u=>!used.has(u)));
 const nav='<nav class="p4nav" aria-label="Rubriques des conseils">'+groups.map(([id,name])=>link('#'+id,name)).join('')+'</nav>';
 const heading='Conseils immobiliers à Narbonne et dans ses environs';
 const content=`<main class="p4" id="contenu">${icon}<h1>${heading}</h1>${nav}${sections.join('')}</main>`;
 save(hub,styled(read(file(hub)).replace(main,()=>content),true),{title:heading,desc:'Préparez une vente, un achat ou un investissement à Narbonne et comparez les marchés locaux de l’Aude et de l’Hérault à partir des ventes DVF.'});
}
