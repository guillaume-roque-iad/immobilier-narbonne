// Derive the two catalogues from the same feed as the French page at every build.
export function makeCatalogue(lang, read, write, dict) {
 const en = lang === 'en';
 const t = (a,b) => en ? a : b;
 const locale = t('en-GB','es-ES');
 const names = {...dict,
  "Maison d'architecte":t('Architect-designed house','Casa de diseño'),
  'Maison de campagne':t('Country house','Casa de campo'),
  'Maison traditionnelle':t('Traditional house','Casa tradicional'),
  'Maison de ville':t('Townhouse','Casa urbana'),
  'Maison de village':t('Village house','Casa de pueblo'),
  'Appartement neuf – L’Impériale':t('New flat – L’Impériale','Piso de obra nueva – L’Impériale'),
  'Divers Commerces':t('Business premises','Locales comerciales'),
  'Studio':t('Studio','Estudio'),
  'Viager sans rente':t('Life-contingent sale (viager) with no monthly annuity payments','Venta en modalidad vitalicia (viager) sin renta mensual'),
  'Prestige':t('Luxury','Lujo'),
  'Sous compromis':t('Under offer','Con contrato preliminar'),
  'Exclusivité':t('Exclusive','Exclusiva'),
  'Neuf':t('New build','Obra nueva'),
  'Nouveau':t('New listing','Novedad'),
  'Terrasse':t('Terrace','Terraza'),
  'charges comprises':t('Charges included','Gastos incluidos'),
  'Prix affiché sur iad':t('Price listed on iad','Precio publicado en iad'),
  'Voir l’annonce sur iad':t('View on iad (FR)','Ver en iad (FR)'),
  'Photo disponible sur iad':t('Photo on iad','Foto en iad')
 };
 const field = s => {
  const match=s.match(/^(.+?)\s+à\s+(.+)$/);
  if(match && names[match[1].trim()]) return names[match[1].trim()]+t(' in ',' en ')+match[2].replace(/ — viager sans rente$/i,' — '+names['Viager sans rente']);
  return s.split(' · ').map(x=>names[x] || x
    .replace('m² de terrain',t('m² plot','m² de terreno'))
    .replace('m² de surface brute',t('m² gross area','m² construidos'))
    .replace(/chambre/g,t('bedroom','dormitorio')).replace(/pièce/g,t('room','estancia'))
    .replace(' / mois',t(' / month',' / mes')).replace(/^Référence /,t('Reference ','Referencia '))).join(' · ');
 };
 const feed=JSON.parse(read('annonces-iad.json'));
 for(const item of feed.items){
   for(const key of ['title','type','offre','charges']) if(item[key]) item[key]=field(item[key]);
   for(const key of ['tags','details']) item[key]=(item[key]||[]).map(field);
 }
 write(lang+'/annonces-iad.json',JSON.stringify(feed));
 const js = read('annonces.js')
 .replace('/annonces-iad.json','/'+lang+'/annonces-iad.json')
 .replace("'fr-FR'","'"+locale+"'").replace("'fr',","'"+lang+"',")
 .replace("'Tous'","'"+dict['Tous les biens']+"'")
 .replace('Annonces importées le ${date} depuis ',t('Listings imported on ${date} from ','Anuncios importados el ${date} de '))
 .replace(/\. Retrouvez la disponibilité[^']+/,dict[Object.keys(dict).find(k=>k.startsWith('. Retrouvez la disponibilité'))])
 .replace("=== 'Location'","=== '"+names.Location+"'")
 .replace(' / mois',t(' / month',' / mes')).replace('Référence ',t('Reference ','Referencia '))
 .replace('Photo disponible sur iad',names['Photo disponible sur iad'])
 .replace('Prix affiché sur iad',names['Prix affiché sur iad'])
 .replace('Voir l’annonce sur iad',names['Voir l’annonce sur iad'])
 .replace(' chambre/',t(' bedroom/',' dormitorio/'))
 .replace("includes('Neuf')","includes('"+names.Neuf+"')")
 .replace(/`\$\{matches.length\} bien[^`]+`/,t('`Showing ${visible.length} of ${matches.length}`','`Mostrando ${visible.length} de ${matches.length}`'))
 .replace(/Aucun bien ne correspond[^']+/,t('No matching properties. Try another location or property type.','Sin resultados. Pruebe otro municipio o tipo de inmueble.'))
 .replace(/Les premières annonces restent[^']+/,t('Only the first listings are available here. Use the iad link below for the full selection.','Solo se muestran los primeros anuncios. Consulte el catálogo completo en el enlace de iad.'))
 .replace('Catalogue invalide',t('Invalid catalogue','Catálogo no válido'));
 write(lang+'/annonces.js',js);
 write(lang+'/parcours-20261213.js',read('parcours-20261213.js')
   .replace('Vos communes, votre calendrier et les critères importants pour votre recherche…',t('Towns, timing and your main search criteria…','Municipios, plazos y criterios de búsqueda…'))
   .replace('Décrivez votre bien et votre calendrier de vente…',t('Describe your home and when you hope to sell…','Describa su inmueble y cuándo desea vender…'))
   .replace('Votre question…',t('Your question…','Su pregunta…'))
   .replace('Je souhaite obtenir des informations et organiser une visite pour le bien ',t('I would like details and a viewing for property ','Quisiera información y concertar una visita para el inmueble ')));
 write(lang+'/navigation.js',read('navigation.js')
   .replaceAll('Ouvrir le menu',dict['Ouvrir le menu']).replaceAll('Fermer le menu',t('Close menu','Cerrar menú')));
 return field;
}
