const metadata={
 '/conseils/article-aude':["Maisons dans l'Aude : médianes DVF 2023-2025 par commune","Médiane DVF 2023-2025 d'une maison : 228 000 € à Narbonne, 148 200 € à Carcassonne, 150 000 € à Lézignan-Corbières. Comment choisir des ventes comparables."],
 '/conseils/immobilier-aude-herault':['Aude ou Hérault : Narbonne, Pézenas, Sète (DVF 2025)','Médianes DVF 2025 des appartements et maisons à Narbonne, Pézenas et Sète, calcul pour 60 m² et points à vérifier avant de comparer deux communes.']
};
export function commercial(html,{route,lang,t,read,asset,attr}){
 if(metadata[route]&&lang==='fr'){
   const [title,desc]=metadata[route];
   return html.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>')
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?(title|description)" content=")[^"]*/g,(_,p,k)=>p+(k==='title'?title:desc));
 }
 if(!['/','/acheter','/vendre-bien-narbonne','/estimation-immobiliere-narbonne'].includes(route))return html;
 const guide=t('/conseils/','/en/advice/','/es/consejos/');
 const cards=(title,rows)=>`<section class="local-insight"><h2>${title}</h2><div class="project-cards">${rows.map(([h,p,slug,label])=>`<article><h3>${h}</h3><p>${p}</p><a href="${guide+slug}">${label}</a></article>`).join('')}</div></section>`;
 const js=name=>`<script defer src="${asset(name,read('_build/'+name))}"></script>`;
 html=html.replace('</head>',()=>'<style>'+read('_build/commercial.css')+'</style></head>');
 if(route==='/vendre-bien-narbonne'){
  const endpoint=read('estimation-immobiliere-narbonne.html').match(/var APPS_SCRIPT_URL = '(https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec)'/)[1];
  const intro=t('Vendre à Narbonne avec Guillaume Roque, conseiller iad France depuis 2013 : estimation gratuite, mise en valeur du bien, visites qualifiées, négociation puis signature chez le notaire.',
  'Selling in Narbonne with Guillaume Roque, an iad France property adviser since 2013, starts with a free valuation. I help present your home, arrange viewings with qualified buyers and negotiate the sale through to signing at the notary’s office.',
  'Para vender en Narbona, Guillaume Roque, asesor de iad France desde 2013, le ofrece una valoración gratuita y le acompaña en la presentación del inmueble, las visitas con compradores cualificados, la negociación y la firma ante notario.');
  const url=t('/estimation-immobiliere-narbonne','/en/property-valuation','/es/valoracion-inmobiliaria');
  const privacy=t('/politique-confidentialite','/en/privacy','/es/privacidad');
  const form=`<section class="local-insight" id="estimation-vente"><h2>${t('Demander une estimation gratuite','Request a free valuation','Solicite una valoración gratuita')}</h2>
  <form id="vente-courte" method="post" action="${endpoint}" data-wait="${t('Envoi en cours…','Sending…','Enviando…')}" data-done="${t('Merci, votre demande a été transmise à Guillaume Roque.','Thank you. Your request has been sent to Guillaume Roque.','Gracias. Su solicitud se ha enviado a Guillaume Roque.')}" data-error="${t('Envoi non confirmé. Appelez le 06 62 10 83 96 pour vérifier la réception.','Delivery unconfirmed. Please call +33 6 62 10 83 96 to check.','Envío sin confirmar. Llame al +33 6 62 10 83 96 para comprobarlo.')}">
  <input class="sale-trap" type="text" name="site_web" tabindex="-1" aria-hidden="true" autocomplete="off">
  <label>${t('Nom et prénom','Full name','Nombre y apellidos')}<input name="nom" autocomplete="name" required maxlength="120" pattern=".*\\S.*"></label>
  <label>${t('Téléphone','Phone','Teléfono')}<input type="tel" name="telephone" autocomplete="tel" required pattern="\\+?[0-9][0-9 .\\-]{5,19}"></label>
  <label>${t('E-mail','Email','Correo electrónico')}<input type="email" name="email" autocomplete="email" required></label>
  <label>${t('Adresse du bien et commune','Property address and town','Dirección y municipio del inmueble')}<input name="secteur" required maxlength="240" pattern=".*\\S.*"></label>
  <label>${t('Type de bien','Property type','Tipo de inmueble')}<select name="typebien" required><option value="">—</option>${[t('Maison','House','Casa'),t('Appartement','Flat','Piso'),t('Terrain','Land','Terreno'),t('Autre','Other','Otro')].map(x=>'<option>'+x+'</option>').join('')}</select></label>
  <label>${t('Surface (m²)','Area (m²)','Superficie (m²)')}<input type="number" min="0.1" step="0.1" name="surface" required></label>
  <label class="wide"><input type="checkbox" name="consent_telephone" value="oui" required><span>${t('J’accepte que Guillaume Roque utilise ces informations pour traiter ma demande d’estimation et me rappeler.','I agree that Guillaume Roque may use these details to handle my valuation request and call me back.','Acepto que Guillaume Roque utilice estos datos para tramitar mi solicitud de valoración y llamarme.')}</span></label>
  <small class="wide">${t('Je peux retirer mon consentement à tout moment.','I can withdraw my consent at any time.','Puedo retirar mi consentimiento en cualquier momento.')} <a href="${privacy}">${t('Données personnelles et droits','Privacy and your rights','Privacidad y derechos')}</a></small>
  <button type="submit" disabled>${t('Demander mon estimation','Request my valuation','Solicitar mi valoración')}</button><p role="status" aria-live="polite"></p><noscript><a href="tel:+33662108396">+33 6 62 10 83 96</a></noscript></form>${js('sale.js')}</section>`;
  return html.replace(/<p class="hero-sub">.*?<\/p>/,()=>'<p class="hero-sub">'+intro+'</p>')
    .replaceAll('href="'+url+'#estimation-form"','href="#estimation-vente"')
    .replaceAll('href="'+url+'" class="btn-', 'href="#estimation-vente" class="btn-')
    .replace('<section class="services" id="etapes">',m=>form+m);
 }
 if(route==='/estimation-immobiliere-narbonne'){
  const intro=t('Repère 2025 à Narbonne : 2 640 €/m² pour une maison (430 ventes DVF) et 2 452 €/m² pour un appartement (878 ventes DVF). Ces médianes communales ne remplacent pas une visite : quartier, état, étage et extérieurs font varier le prix.',
   'Narbonne in 2025: €2,640/m² for houses (430 DVF sales) and €2,452/m² for flats (878 sales). These town-wide medians cannot replace a visit. Neighbourhood, condition, floor and outdoor space all matter.',
   'En Narbona, la mediana de 2025 fue de 2.640 €/m² para casas (430 ventas DVF) y de 2.452 €/m² para pisos (878 ventas). La zona, el estado, la planta y los espacios exteriores influyen en el precio. Estas cifras no sustituyen una visita.');
  const fields=`<label>${t('État du bien','Condition','Estado')}<select id="repere-etat"><option value="standard">${t('Sans travaux chiffrés','No priced works','Sin obras presupuestadas')}</option><option value="works">${t('À rénover avec devis','Renovation with a quote','Para reformar con presupuesto')}</option></select></label>
  <label>${t('Écart à tester (± %)','Variation to test (± %)','Variación simulada (± %)')}<input type="number" id="repere-variation" value="10" min="0.1" max="99.9" step="0.1" required></label>
  <label hidden>${t('Montant du devis (€)','Quoted cost (€)','Importe del presupuesto (€)')}<input type="number" id="repere-travaux" min="0.01" step="0.01"></label>`;
  const method=t('Les données DVF recensent des ventes réalisées. La moitié des prix au m² du type choisi se situe sous la médiane, l’autre moitié au-dessus. Le calcul multiplie cette médiane par la surface. Les ±10 % illustrent deux scénarios, un prix au m² inférieur ou supérieur d’un dixième. Modifiez cet écart selon les ventes comparables de votre quartier. Ce n’est ni une dispersion mesurée par DVF, ni un avis de valeur. Pour un bien à rénover, le devis saisi est déduit des deux bornes à titre de simulation.',
  'DVF records completed sales. The median divides prices per square metre for the selected property type into two halves. Multiply it by the floor area, then test a price per square metre one tenth lower or higher. Adjust the 10% assumption using comparable local sales. This is a scenario, not an observed DVF interval or a valuation. A renovation quote is deducted from both endpoints.',
  'DVF recoge compraventas realizadas. La mediana separa en dos mitades los precios por m² del tipo elegido. Se multiplica por la superficie y se simula un precio por m² un 10 % inferior o superior. Ajuste ese supuesto según ventas comparables de la zona. No es un intervalo observado en DVF ni una tasación. Para reformar, se resta el presupuesto indicado de ambos extremos.');
  return html.replace(/(<section [^>]+id="repere-local"><h2>).*?<\/h2>/,(_,h)=>h+t('Quelle fourchette pour votre bien à Narbonne ?', 'What price range could your home fall into?', '¿En qué intervalo de precios se sitúa su vivienda?')+'</h2>').replace(/<\/h1>\s*<p class="hero-sub">[\s\S]*?<\/p>/,()=>'</h1><p class="hero-sub">'+intro+'</p>')
   .replace('<form id="calcul-surface"',()=>`<form id="calcul-surface" data-range="${t('Fourchette simulée','Illustrative range','Intervalo simulado')}" data-base="${t('Base DVF','DVF baseline','Base DVF')}" data-invalid="${t('Devis supérieur ou égal à la borne basse. Une visite est nécessaire.','The quote reaches the lower bound. Please arrange a visit.','El presupuesto alcanza el límite inferior. Solicite una visita.')}"`)
   .replace(/(<form id="calcul-surface"[\s\S]*?)(<button)/,(_,a,b)=>a+fields+b)
   .replace(/(<output id="repere-resultat"[^>]*><\/output>)\s*<p>[\s\S]*?<\/p>/,(_,a)=>a+'<p>'+method+'</p>')
   .replace(/<script>\s*\(\(\) => \{\s*const form=document.getElementById\('calcul-surface'\);[\s\S]*?<\/script>/,()=>js('range.js'));
 }
 if(route==='/'){
  const situations=cards(t('Votre situation','Your circumstances','Su situación'),[
   [t('Succession','Inheritance','Herencia'),t('Préparez les documents utiles avant de faire estimer un bien hérité.','Gather the documents needed to value an inherited home.','Reúna la documentación necesaria para valorar la vivienda heredada.'),t('vendre-bien-succession-narbonne','inherited-property','vivienda-heredada'),t('Préparer la vente','Prepare for a sale','Preparar la venta')],
   [t('Divorce','Divorce','Divorcio'),t('Appuyez la discussion sur des ventes comparables et une estimation documentée.','Use comparable sales and a documented valuation to discuss the next steps.','Compare ventas similares y solicite una valoración documentada.'),t('estimation-bien-immobilier-divorce-narbonne','divorce-valuation','valoracion-divorcio'),t('Évaluer le bien commun','Value a shared home','Valorar la vivienda común')],
   [t('Investissement','Rental investment','Inversión'),t('Comparez le loyer attendu aux frais d’achat, aux charges et aux travaux.','Weigh expected rent against purchase costs, running expenses and repairs.','Compare el alquiler previsto con los gastos de compra, mantenimiento y obras.'),t('investir-narbonne','rental-investment','inversion-alquiler'),t('Calculer le rendement','Calculate the yield','Calcular la rentabilidad')]
  ]);
  return html.replace('Je suis votre interlocuteur en tant que mandataire indépendant de iad France.', 'En tant que conseiller immobilier indépendant iad France, je prépare votre estimation et j’organise les visites.')
    .replace('<section class="blog" id="articles">',m=>situations+m);
 }
 const buyer=t('guide-3-acheter','buyers-guide','guia-comprador');
 const help=cards(t('Avant de faire une offre','Before making an offer','Antes de presentar una oferta'),[
  [t('Budget','Budget','Presupuesto'),t('Ajoutez au prix les frais d’acquisition et les travaux prévus.','Include purchase costs and planned repairs in your budget.','Sume al precio los gastos de adquisición y las reformas previstas.'),buyer+'#frais-acquisition',t('Prévoir les frais','Plan for costs','Prever los gastos')],
  [t('Quartiers','Neighbourhoods','Barrios'),t('Testez le trajet entre le logement et vos lieux de vie aux heures habituelles.','Try your daily journey at the time you normally travel.','Pruebe sus desplazamientos diarios en el horario habitual.'),t('article-quartiers-narbonne','narbonne-neighbourhoods','barrios-narbonne'),t('Comparer les quartiers','Compare neighbourhoods','Comparar barrios')],
  [t('Financement','Financing','Financiación'),t('Vérifiez avec la banque la mensualité assurance comprise et l’apport disponible.','Ask your lender about repayments including insurance and the deposit needed.','Consulte con el banco la cuota con seguro y la aportación inicial.'),buyer,t('Préparer son achat','Plan your purchase','Preparar la compra')],
  [t('Inondation','Flood risk','Inundaciones'),t('Vérifiez le risque à l’adresse exacte et demandez où se trouvent les pièces de vie.','Check the exact address and ask which rooms are on the ground floor.','Compruebe el riesgo en la dirección exacta y qué estancias hay en la planta baja.'),t('acheter-maison-narbonne-risque-inondation','flood-risk','riesgo-inundacion'),t('Vérifier le risque','Check flood risk','Consultar el riesgo')]
 ]);
 const feed=JSON.parse(read((lang==='fr'?'':lang+'/')+'annonces-iad.json')).items;
 const local=feed.filter(i=>i.ville==='Narbonne');
 const matches=local.length?local:feed;
 const first=matches.slice(0,9);
 const listing=i=>{
   const src=attr(i.image||'');
   const img=src?`<img class="bien-image" loading="lazy" decoding="async" src="${src}" alt="${attr(i.title)}">`:'';
   const tags=[i.offre,...i.tags].map(s=>'<span class="bien-tag">'+attr(s)+'</span>').join('');
   const extra=[i.honoraires||i.fees,i.dpe?'DPE '+i.dpe:''].filter(v=>typeof v==='string'&&v);
   return `<article class="bien-card" data-ville="${attr(i.ville)}" data-type="${attr(i.type)}" data-offre="${attr(i.offre)}"><a href="${attr(i.url)}" target="_blank" rel="noopener noreferrer">${img}<div class="bien-content"><div class="bien-tags">${tags}</div><p class="bien-prix">${attr(i.price)}${i.offre===t('Location','Rental','Alquiler')?t(' / mois',' / month',' / mes'):''}</p><p class="bien-charge">${attr([i.charges||t('Prix affiché sur iad','Price listed on iad','Precio publicado en iad'),...extra].join(' · '))}</p><h3>${attr(i.title)}</h3><p class="bien-details">${attr(i.details.join(' · '))}</p><span class="bien-lien">${t('Voir l’annonce sur iad','View on iad (FR)','Ver en iad (FR)')} →</span></div></a></article>`;
 };
 return html.replace(/<select id="biens-ville">[\s\S]*?<\/select>/,m=>local.length?m.replace('<option>Narbonne</option>','<option selected>Narbonne</option>'):m)
  .replace(/(<p id="biens-resultat"[^>]*>).*?<\/p>/,(_,p)=>p+t(matches.length+' biens · '+first.length+' affichés','Showing '+first.length+' of '+matches.length,'Mostrando '+first.length+' de '+matches.length)+'</p>')
  .replace(/<div class="biens-grid">[\s\S]*?<\/div><div class="biens-actions">/,()=>'<div class="biens-grid">'+first.map(listing).join('')+'</div><div class="biens-actions">')
  .replace('</main>',()=>help+'</main>');
}
