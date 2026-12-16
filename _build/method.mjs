const source='https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees';
export const methods=[
 ['methode-dvf','Prix immobiliers à Narbonne et en région · Méthode DVF',
 'Comment sélectionnons-nous les ventes DVF dans l’Aude et l’Hérault ? Retrouvez les fichiers sources, le calcul des médianes et les limites des chiffres.',
 'Quelles ventes retenons-nous ?',
 'Nous utilisons les demandes de valeurs foncières (DVF) géolocalisées de la DGFiP et d’Etalab. Pour chaque département et chaque année de 2023 à 2025, nous regroupons les lignes « Vente » par identifiant de mutation.',
 'Nous gardons les ventes comportant exactement une ligne maison ou appartement, sans local de type 4, avec une surface réelle bâtie positive et une valeur foncière d’au moins 1 000 €. La commune est celle du logement.',
 'Comment lire le prix au m² ?',
 'Pour chaque vente, nous divisons la valeur foncière totale par la surface réelle bâtie du logement. Nous classons ces rapports et arrondissons leur médiane à l’euro. Diviser le prix médian par la surface médiane peut donner un autre résultat, car ces deux valeurs peuvent concerner des logements différents.',
 'Les premier et troisième quartiles sont les premiers prix auxquels on atteint 25 % et 75 % des ventes classées par prix croissant. Pour situer votre bien, comparez d’abord des logements de même type dans la même commune et sur la même période.',
 'Pourquoi certains tableaux affichent-ils un tiret ?',
 'Nous publions une médiane à partir de 30 ventes retenues. En dessous de ce seuil éditorial, un tiret remplace la médiane. La composition des ventes peut varier selon l’année. Le prix peut inclure des dépendances et les fichiers ne décrivent ni la vue ni l’état intérieur.',
 'Fichiers sources · CSV compressés','Consulter les ventes à Narbonne','/prix-immobilier-narbonne'],
 ['dvf-method','How we calculate property prices from DVF sales',
 'See how we select recorded sales in Aude and Hérault, calculate median prices per square metre and handle small samples. Includes source files.',
 'Which sales qualify?',
 'We use geocoded French property transactions (DVF) from DGFiP and Etalab. For each department and each year from 2023 to 2025, we group records marked “Vente” by transaction ID.',
 'We keep transactions with exactly one house or flat record, no type 4 premises, a positive recorded floor area and a total price of at least €1,000. We use the municipality of the dwelling.',
 'What does the price per square metre mean?',
 'We divide each sale price by the recorded floor area of the dwelling, then take the median of those ratios and round it to the nearest euro. Dividing the median price by the median area can give a different result because those figures may refer to different homes.',
 'The first and third quartiles are the first prices that reach 25% and 75% of sales ranked by price. Compare the same type of home in the same town over the same period.',
 'Why does a table show a dash?',
 'We publish a median only for samples of at least 30 sales. A dash marks a smaller sample. The mix of homes sold can change each year. Prices may include outbuildings and the records do not describe the view or interior condition.',
 'Source files · compressed CSV','Explore Narbonne sales','/en/property-prices'],
 ['metodo-dvf','Cómo calculamos los precios inmobiliarios con DVF',
 'Consulta cómo seleccionamos las ventas de Aude y Hérault, calculamos la mediana por metro cuadrado y tratamos las muestras pequeñas. Incluye las fuentes.',
 '¿Qué ventas seleccionamos?',
 'Utilizamos los datos geolocalizados de compraventas francesas (DVF) de la DGFiP y Etalab. Para cada departamento y cada año de 2023 a 2025 agrupamos los registros « Vente » por identificador de operación.',
 'Conservamos las operaciones con un único registro de casa o piso, sin locales de tipo 4, con superficie construida positiva y un precio total de al menos 1.000 €. Tomamos el municipio de la vivienda.',
 '¿Cómo se interpreta el precio por metro cuadrado?',
 'Dividimos el precio de cada venta por la superficie construida de la vivienda y redondeamos la mediana de esos cocientes al euro más próximo. Dividir la mediana de los precios por la de las superficies puede dar otro resultado porque pueden corresponder a viviendas distintas.',
 'El primer y el tercer cuartil son los primeros precios que alcanzan el 25 % y el 75 % de las ventas ordenadas por precio. Compare viviendas del mismo tipo en el mismo municipio y período.',
 '¿Por qué aparece una raya en la tabla?',
 'Publicamos la mediana a partir de 30 ventas. Por debajo de ese umbral editorial aparece una raya. El tipo de viviendas vendidas puede variar de un año a otro. El precio puede incluir anexos y los datos no describen las vistas ni el estado interior.',
 'Archivos originales · CSV comprimidos','Consultar ventas en Narbona','/es/precios-inmobiliarios']
].map(([slug,title,desc,h,a,b,j,c,d,k,e,label,cta,target])=>{
 const files=['11','34'].map(dep=>'<li>'+(dep==='11'?'Aude':'Hérault')+' · '+[2023,2024,2025].map(y=>
  `<a href="https://files.data.gouv.fr/geo-dvf/latest/csv/${y}/departements/${dep}.csv.gz">${y}</a>`).join(' · ')+'</li>').join('');
 return {slug,title,desc,blocks:[`<h2>${h}</h2><p>${a}</p><p>${b}</p><h2>${j}</h2><p>${c}</p><p>${d}</p><h2>${k}</h2><p>${e}</p>
 <h2>${label}</h2><p><a href="${source}">DGFiP · Etalab · DVF</a></p><ul>${files}</ul><p><a href="${target}">${cta}</a></p>`]};
});
