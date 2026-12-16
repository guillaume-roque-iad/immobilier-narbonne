const notary='https://www.notaires.fr/fr/profession-notaire/role-du-notaire-et-ses-principaux-domaines-dintervention/procuration-chez-le-notaire-comment-signer';
const withdrawal='https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037667917';
const publicData='https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees';
const annual='https://www.immovrai.com/prix-immobilier/occitanie/aude/11790-narbonne';
const styles=`<style>
.period4,.overseas4{max-width:820px;width:90%;margin:30px auto;box-sizing:border-box;font-size:16px;line-height:1.75;color:#193446;background:#fff;overflow-wrap:anywhere;text-align:left}
.period4{padding:18px 22px;background:#effaff;border-left:4px solid #00b4ec;border-radius:4px 18px 18px 4px}
.period4 p,.overseas4 p{font-size:16px;line-height:1.75;margin:12px 0;color:#193446}
.period4 a,.overseas4 a{color:#006384;text-decoration:underline;text-underline-offset:3px}
.overseas4 h2{color:#103548;font-size:clamp(22px,3vw,30px);margin:32px 0 15px;line-height:1.3}
.overseas4 .period4,.local-guide .overseas4,.local-guide .period4{width:100%}
</style>`;
const loadSections=s=>new Map(s.trim().split(/\n\n/).map(x=>{
 const [key,...lines]=x.split('\n');
 if(lines.length%2)throw Error('Missing language '+key);
 return [key,lines];
}));
function insert(html,marker,content){
 if(!html.includes(marker))throw Error('Missing insertion point '+marker);
 return html.replace(marker,()=>content+marker);
}
export function international({read,save,file,get,link,p,hubs,translations}){
 const texts=loadSections(read('_build/phase4/abroad.txt'));
 const field=loadSections(read('_build/phase4/fieldwork.txt'));
 const guides=JSON.parse(read('_build/guides.json'));
 const series=get('series');
 const styled=(route,html)=>save(route,html.replace('</head>',styles+'</head>'));
 for(const i of [0,1,2]){
  const t=(...s)=>s[i],lang=t('fr','en','es'),hub=hubs[i];
  const prices=t('/prix-immobilier-narbonne','/en/property-prices','/es/precios-inmobiliarios');
  const valuation=t('/estimation-immobiliere-narbonne','/en/property-valuation','/es/valoracion-inmobiliaria');
  const route=key=>hub+(i?guides[key][lang].slug:key);
  const number=n=>n.toLocaleString(t('fr-FR','en-GB','es-ES'),{useGrouping:'always'});
  const euros=n=>i===1?'€'+number(n):number(n)+' €';
  const unit=n=>euros(n)+'/m²';
  const [nh,ph,mh,sh]=series['Narbonne M'].all,[nf,pf,mf,sf]=series['Narbonne A'].all;
  const both=t(
   'Maisons à Narbonne · 2 640 €/m² pour 2025 seule (430 ventes). Sur 2023–2025, la sélection de '+number(nh)+' ventes donne '+unit(mh)+'.',
   'Narbonne houses · €2,640/m² for 2025 alone (430 sales). The 2023–2025 selection of '+number(nh)+' sales gives '+unit(mh)+'.',
   'Casas en Narbona · 2.640 €/m² solo en 2025 (430 ventas). La selección de '+number(nh)+' ventas de 2023–2025 da '+unit(mh)+'.');
  const flat=t(
   'Appartements · 2 452 €/m² en 2025 (878 ventes), contre '+unit(mf)+' sur 2023–2025 ('+number(nf)+' ventes retenues).',
   'Flats · €2,452/m² in 2025 (878 sales) and '+unit(mf)+' across 2023–2025 ('+number(nf)+' selected sales).',
   'Pisos · 2.452 €/m² en 2025 (878 ventas) y '+unit(mf)+' en 2023–2025 ('+number(nf)+' ventas seleccionadas).');
  const historical=t(
   'Pour les appartements de Narbonne sur 2023–2025, le baromètre initial compte 2 032 ventes à 2 222 €/m². Le recalcul du 16 décembre 2026 retient 2 031 ventes à 2 221 €/m² sur cette même période.',
   'For Narbonne flats in 2023–2025, the original report counts 2,032 sales at €2,222/m². The selection recalculated on 16 December 2026 covers 2,031 sales at €2,221/m² for the same period.',
   'Para los pisos de Narbona en 2023–2025, el informe inicial recoge 2.032 ventas a 2.222 €/m². El nuevo cálculo del 16 de diciembre de 2026 conserva 2.031 ventas a 2.221 €/m² para ese mismo periodo.');
  const refs=link(annual,t('Immovrai, ventes 2025 · 13 décembre 2026','Immovrai, 2025 sales · 13 December 2026','Immovrai, ventas de 2025 · 13 de diciembre de 2026'))+' · '+
   link(publicData,t('DVF géolocalisées 2023–2025 · 16 décembre 2026','Geocoded DVF 2023–2025 · 16 December 2026','DVF geolocalizadas 2023–2025 · 16 de diciembre de 2026'));
  const note=(detail='')=>'<div class="period4">'+p('<strong>'+both+'</strong>')+(detail?p(detail):'')+p(t(
   'Les périodes se chevauchent et les filtres de sélection diffèrent. Cet écart ne mesure pas une évolution des prix.',
   'The periods overlap and the selection rules differ. The gap cannot be read as a price trend.',
   'Los periodos se solapan y los filtros difieren. La diferencia no mide la evolución del mercado.'))+p(refs)+'</div>';
  const brief=t(
   'Le calculateur utilise uniquement les médianes de 2025.',
   'The calculator uses the 2025 medians only.',
   'La calculadora utiliza solo las medianas de 2025.');
  let val=read(file(valuation));
  val=insert(val,'<section class="local-insight" id="repere-local">',note(brief))
   .replace(/<noscript>(?=[^<]*2[., ]640)/,'<noscript>DVF 2025 · ');
  styled(valuation,val);
  const basic=read(file(prices));
  if(!i){
   styled(prices,insert(basic,'<section class="local-insight area-data"',note(flat)));
   const bar=route('barometre-immobilier-narbonne-minervois');
   styled(bar,read(file(bar)).replace(/(<table[^>]*>)(\s*<thead><tr><th>Commune<\/th><th>Type<\/th>)/,'$1<caption>Baromètre initial · ventes DVF 2023–2025</caption>$2')
    .replace('<!-- dvf:fin:principal -->',m=>m+note(historical)));
   const budget=route('immobilier-aude-herault');
   styled(budget,insert(read(file(budget)),'<h2>Quel budget comparer',note()));
   continue;
  }
  const dict=key=>get(key+'.'+lang);
  const guideLink=key=>link(translations[key][i],dict(key).title);
  let index=read(file(hub));
  const more=keys=>keys.map(k=>'<li>'+guideLink(k)+'</li>').join('');
  for(const [name,keys] of [[t('','Buying and investing','Comprar e invertir'),['fees']],[t('','Valuations and selling','Valoración y venta'),['gain','mandate','energy']]]){
   const marker='<h2>'+name+'</h2><ul>';
   if(!index.includes(marker))throw Error(name);
   index=index.replace(marker,marker+more(keys));
  }
  save(hub,index);
  const parts=(map,key)=>(map.get(key)||[]).filter((_,j)=>j%2===i-1).map(l=>l.startsWith('#')?'<h2>'+l.slice(1)+'</h2>':p(l)).join('');
  const target=t('','<h2>Your next step</h2>','<h2>Su siguiente paso</h2>');
  const method=t('',
   'For each year from 2023 to 2025, we grouped DVF sale rows in Aude by transaction and kept one house or flat per sale in Narbonne, with positive built area, at least €1,000 in total and no type 4 business premises. Ancillary buildings may be included. We took the median of individual price-to-area ratios and rounded it to the nearest euro. The editorial minimum for a median is 30 transactions.',
   'Para cada año entre 2023 y 2025 agrupamos las líneas de venta de DVF en Aude por operación. Seleccionamos en Narbona las ventas con una única línea de casa o piso, superficie construida positiva, importe mínimo de 1.000 € y sin local de tipo 4. Puede haber anexos. Calculamos la mediana de los cocientes individuales y la redondeamos al euro. Solo publicamos medianas a partir de 30 operaciones.');
  const findings=t('',
   'In the 2023–2025 Narbonne sample, the median house sale was '+euros(ph)+' and the median built area was '+sh+' m². For flats those figures were '+euros(pf)+' and '+sf+' m². These separate medians may describe different transactions.',
   'En la selección de Narbona de 2023–2025, la mediana del precio de las casas fue de '+euros(ph)+' y la superficie construida mediana de '+sh+' m². En los pisos fueron '+euros(pf)+' y '+sf+' m². Las dos medianas pueden corresponder a ventas distintas.');
  for(const key of texts.keys()){
   if(key==='common')continue;
   const pageKey=Object.keys(guides).find(k=>guides[k].en.slug===key);
   const isPrices=key==='property-prices';
   const page=isPrices?prices:route(pageKey);
   let html=read(file(page));
   const related={'rental-investment':'energy','iad-fees':'mandate','buying-a-flat':'energy'}[key]||'fees';
   if(key==='buyers-guide'){
    html=html.replace(/<p>[^<]*180[,.]000[^<]*<\/p>/,p(t('',
     'In the Service Public example, a €200,000 flat gives a proportional notarial sale fee of €1,995.25 before tax. This is only one part of the amount you need. Ask the notaire for the full cost statement, then budget separately for loan guarantees, insurance and work.',
     'En el ejemplo de Service Public, para un piso de 200.000 € los honorarios notariales proporcionales de la venta son 1.995,25 € antes de impuestos. Es solo parte del desembolso. Pida a la notaría el desglose completo y presupueste aparte la garantía del préstamo, el seguro y las obras.')));
   }
   let article=parts(texts,key)+parts(field,key);
   if(isPrices||key==='narbonne-neighbourhoods')article+=p(findings)+p(method);
   if(!isPrices){
    const why={
     'building-plot':t('','These figures describe completed homes. Do not apply a house price per square metre to the area of a building plot.','Estos importes corresponden a viviendas. No aplique el precio por metro cuadrado de una casa a la superficie del solar.'),
     'flood-risk':t('','Neither series isolates flood exposure. Compare the risk documents for the specific addresses before using the sale prices.','Ninguna de las dos series aísla el riesgo de inundación. Compare los informes de las direcciones concretas antes de utilizar los precios.'),
     'iad-fees':t('','These are market benchmarks. The amount due for the sale service comes from your agreement.','Son referencias del mercado. Consulte su encargo para conocer los honorarios pactados.'),
     'rental-investment':t('','Sale prices alone cannot establish rent or occupancy.','El precio de compraventa por sí solo no permite determinar el alquiler ni la ocupación.')
    };
    article+=note(why[key]||flat);
   }
   const procedure=key==='building-plot'?'land':key==='iad-fees'?'sale':'common';
   article+=parts(procedure==='common'?texts:field,procedure)+
    p('<strong>'+t('','French sources checked on 16 December 2026','Fuentes francesas verificadas el 16 de diciembre de 2026')+'</strong> · '+link(withdrawal,'CCH L271-1')+' · '+link(notary,'Notaires de France')+' · '+link(get('sources').A[1],'Service Public F17701'))+
    p(guideLink(related)+' · '+link(prices,t('','Narbonne price data and selection method','Precios en Narbona y método de selección')));
   article='<div class="overseas4">'+article+'</div>';
   if(isPrices){
    html=insert(html,'<section class="local-insight area-data"',note(flat));
    html=insert(html,'<section class="estim">',article.replace(link(prices,t('','Narbonne price data and selection method','Precios en Narbona y método de selección')),link(route('article-quartiers-narbonne'),t('','Compare neighbourhoods','Comparar barrios'))));
   }else html=insert(html,target,article);
   styled(page,html);
  }
  for(const key of ['article-aude','article-narbonne','barometre-immobilier-narbonne-minervois','immobilier-aude-herault','combien-vaut-maison-narbonne']){
   const page=route(key);
   const add=note(['article-narbonne','barometre-immobilier-narbonne-minervois'].includes(key)?historical:'');
   let html=read(file(page)).replace('The corresponding house figures were','For 2025 alone, the corresponding house figures were').replace('Las cifras correspondientes a casas fueron','Solo en 2025, las cifras correspondientes a casas fueron');
   if(html.includes('<caption>DVF 2023–2025'))html=html.replace('</table></div>',()=>'</table></div>'+add);
   else html=insert(html,target,add);
   styled(page,html);
  }
 }
}
