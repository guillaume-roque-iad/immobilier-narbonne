// Éléments éditoriaux des guides. Les calculs restent dans le navigateur.
import {readFileSync} from 'node:fs';
const data=JSON.parse(readFileSync(new URL('./chapters.json',import.meta.url),'utf8'));
export function enrich(guides) {
  for (const [key,chapter] of Object.entries(data.guides)) {
    if(!guides[key])continue;
    for(const lang of ['en','es']) Object.assign(guides[key][lang],chapter[lang],{
      method:data.methods[chapter.method][lang], revised:'2026-12-13'
    });
  }
}
const price='https://www.immovrai.com/prix-immobilier/occitanie/';
const refs={
  'article-delai-vente-narbonne':[['Laforêt 2025','https://www.laforet.com/storage/media/78283/CP---Point-march%C3%A9-immobilier-2025---Lafor%C3%AAt--2.pdf#page=5']],
  'acheter-maison-narbonne-risque-inondation':[['Géorisques','https://www.georisques.gouv.fr/information-des-acquereurs-et-locataires'],['ERRIAL','https://errial.georisques.gouv.fr/']],
  'honoraires-mandataire-narbonne':[['iad France (PDF)','https://www.iadfrance.fr/bareme_honoraires_iad.pdf'],['DGCCRF','https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques-et-les-faq/lagent-immobilier-les-regles-qui-encadrent-la-profession']],
  'combien-vaut-maison-narbonne':[['Immovrai Narbonne',price+'aude/11790-narbonne']],
  'immobilier-aude-herault':[['Narbonne',price+'aude/11790-narbonne'],['Pézenas',price+'herault/34120-pezenas'],['Sète',price+'herault/34209-sete']]
};
export function extraSections(g,key,t,esc,sources) {
  if(!g.sections)return '';
  for(const [label,url] of refs[key]||[]) {
    for(const [id,value] of sources)if(value===url)sources.delete(id);
    sources.set(label,url);
  }
  if(key.startsWith('article-') && !/erreurs|juste-prix|delai/.test(key) || key.includes('barometre') || key.includes('immobilier-aude'))sources.set('explore.data.gouv.fr','https://explore.data.gouv.fr/fr/immobilier');
  const [heading,p1,p2,question,answer]=g.sections;
  const [method,step1,step2]=g.method;
  const section=(name,...items)=>'<h2>'+esc(name)+'</h2>'+items.map(x=>'<p>'+esc(x)+'</p>').join('');
  const context={
    'article-quartiers-narbonne':'/prix-immobilier-narbonne',
    'combien-vaut-maison-narbonne':'/estimation-immobiliere-narbonne#repere-local',
    'article-narbonne':'/prix-immobilier-narbonne',
    'honoraires-mandataire-narbonne':'/vendre-bien-narbonne',
    'article-delai-vente-narbonne':'/vendre-bien-narbonne'
  }[key];
  const labels={'/prix-immobilier-narbonne':t('View house and flat prices for Narbonne','Consultar precios de casas y pisos en Narbonne'),'/vendre-bien-narbonne':t('Plan a sale in Narbonne','Preparar la venta en Narbonne'),'/estimation-immobiliere-narbonne#repere-local':t('Try the floor area calculator','Calcular una referencia por superficie')};
  return section(heading,p1,p2)+(context?'<p><a href="'+context+'">'+labels[context]+'</a></p>':'')+section(question,answer)+section(method,step1,step2);
}
export function rental(lang) {
 const t=(fr,en,es)=>({fr,en,es})[lang];
 const inputs=[
 [t('Coût total du projet (€)','Total project cost (€)','Coste total del proyecto (€)'),125000,1,1e9],
 [t('Loyer mensuel hors charges (€)','Monthly rent excluding charges (€)','Renta mensual sin gastos (€)'),600,0,1e7],
 [t('Mois loués par an','Months let per year','Meses alquilados al año'),11,0,12],
 [t('Dépenses annuelles du propriétaire (€)','Annual owner expenses (€)','Gastos anuales del propietario (€)'),1800,0,1e8]];
 const heading=t('Calculer le rendement locatif','Calculate rental yield','Calcular la rentabilidad del alquiler');
 return '<section class="yield-calc" aria-labelledby="yield-title"><h2 id="yield-title">'+heading+'</h2><p>'+t('Modifiez cet exemple fictif pour tester votre budget. Le calcul exclut les impôts sur les revenus et le crédit.','Edit this illustrative example to test your budget before income tax and borrowing costs.','Modifique el ejemplo ficticio para probar su presupuesto antes de impuestos sobre la renta y financiación.')+'</p><div>'+inputs.map(([name,value,min,max],i)=>'<label>'+name+'<input type="number" step="'+(i===2?1:'0.01')+'" min="'+min+'" max="'+max+'" required value="'+value+'" inputmode="'+(i===2?'numeric':'decimal')+'"></label>').join('')+'</div><output aria-live="polite"></output><noscript>'+t('Exemple avec onze loyers de 600 € pour 125 000 € investis, soit 5,28 % brut.','Eleven payments of €600 on €125,000 give a 5.28% gross yield.','Once mensualidades de 600 € sobre 125.000 € dan un 5,28 % bruto.')+'</noscript></section>';
}
export function areaTable(lang) {
 const t=(fr,en,es)=>({fr,en,es})[lang];
 const places=[['Bourg-Charité',1748,74],['Cité',1942,163],['Roches Grises-Fontfroide',2356,34]];
 const number=n=>new Intl.NumberFormat(lang,{useGrouping:'always'}).format(n);
 return '<section class="local-insight area-data" id="quartiers"><h2>'+t('Quel prix au m² par quartier à Narbonne ?','What do flats cost in different parts of Narbonne?','¿Cuánto cuesta un piso por metro cuadrado en cada barrio?')+'</h2><p>'+t('Pour les appartements, ces trois médianes de quartier vont de 1 748 à 2 356 €/m². Le tableau source ne précise pas la période. Ces chiffres sont donc présentés à part des ventes de 2025.','These three neighbourhood medians for flats range from €1,748 to €2,356 per m². The source does not specify the period, so these figures are separate from the 2025 series.','Estas tres medianas de pisos van de 1.748 a 2.356 €/m². La fuente no precisa el periodo, por lo que se presentan aparte de las ventas de 2025.')+'</p><div class="guide-scroll"><table><thead><tr><th scope="col">'+t('Quartier','District','Barrio')+'</th><th scope="col">'+t('Médiane €/m²','Median €/m²','Mediana €/m²')+'</th><th scope="col">'+t('Ventes','Sales','Ventas')+'</th></tr></thead><tbody>'+places.map(([s,m,n])=>'<tr><th scope="row">'+s+'</th><td>'+number(m)+'</td><td>'+n+'</td></tr>').join('')+'</tbody></table></div><p><a href="'+price+'aude/11790-narbonne">Immovrai · DVF</a> · '+t('Consulté le 13 décembre 2026','Checked on 13 December 2026','Consulta del 13 de diciembre de 2026')+'</p><p><a href="'+t('/conseils/article-quartiers-narbonne','/en/advice/narbonne-neighbourhoods','/es/consejos/barrios-narbonne')+'">'+t('Comparer les quartiers de Narbonne','Compare Narbonne neighbourhoods','Comparar barrios de Narbonne')+'</a></p></section>';
}

