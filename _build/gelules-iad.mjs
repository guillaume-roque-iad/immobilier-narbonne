// Gélules originales iad de Guillaume. Utiliser le même jeu pour les pages et les documents iad.
// Le cadre réserve la place avant le chargement. Les marges transparentes varient selon le PNG.
import {existsSync} from 'node:fs';
const frames = [
  null, [191,309,480,459], [96,239,671,576], [159,239,600,576], [172,239,636,576],
  [191,191,480,576], [191,143,454,576], [158,143,609,576], [96,239,672,528],
  [163,95,605,576], [95,143,672,621], [96,143,672,640], [154,125,613,642],
  [143,250,625,642], [319,190,449,672], [142,141,625,624]
];
const pathFor = n => '/gelules-iad/IAD_ICONS-'+String(n).padStart(2,'0')+'.png';
for(let n=1;n<frames.length;n++){
  if(!existsSync(new URL('..'+pathFor(n),import.meta.url))) throw Error('Gélule iad manquante '+n);
}
function motif(n,position,immediate=false) {
  const [x,y,r,b]=frames[n];
  const pct=v=>v.toFixed(2)+'%';
  const scale=92/Math.max(r-x,b-y);
  const css='--w:'+pct(768*scale)+';--x:'+pct(50-(x+r)*scale/2)+';--y:'+pct(50-(y+b)*scale/2);
  return '<span class="gelule-iad gelule-'+position+'" aria-hidden="true" style="'+css+'"><img src="'+pathFor(n)+'" width="768" height="768" alt="" decoding="async"'+(immediate?'':' loading="lazy"')+'></span>';
}
export const styleGelules = `
.gelule-iad{--taille:40px;position:relative;display:inline-block;width:var(--taille);height:var(--taille);flex:none;vertical-align:middle;overflow:hidden;pointer-events:none;user-select:none;line-height:0}
.gelule-iad>img{display:block;position:absolute;inset:var(--y) auto auto var(--x);width:var(--w)!important;height:auto!important;max-width:none!important;margin:0;padding:0;border:0;border-radius:0;box-shadow:none}
.hero .hero-tag:has(.gelule-iad){display:inline-flex;gap:12px;align-items:center;background:transparent;padding:0;border:0;border-radius:0;max-width:100%;white-space:normal;line-height:1.45}
.gelule-entete{--taille:46px}
.hero-tag>.gelule-iad+span,.art-cat>.gelule-iad+span{text-wrap:balance}
.art-hero .gelule-iad,.hero-inner .tag .gelule-iad{--taille:38px;box-sizing:content-box;background:white;border:9px solid white;border-radius:16px}
.hero .hero-btns .btn-o:has(.gelule-iad)::after{content:none}
.gelule-lien{--taille:21px}
.eyebrow:has(.gelule-iad),.art-hero .art-cat:has(.gelule-iad),.hero-inner .tag:has(.gelule-iad){display:inline-flex;align-items:center;gap:11px;max-width:100%;line-height:1.45;text-align:left;white-space:normal}
.art-hero .art-cat:has(.gelule-iad),.hero-inner .tag:has(.gelule-iad){border:0;background:transparent;padding:0;border-radius:0}
.gelule-rubrique{--taille:36px}
.gelule-titre{--taille:54px;display:block;margin:0 0 16px}
.gelule-titre:has(+.property-detail){margin:30px auto 0}
.gelule-titre+.property-detail{padding-top:12px}
.new-article>.gelule-titre{margin-top:20px}
.svgrid .svcard .svicon:has(.gelule-iad){width:auto;height:auto;background:none}
.svgrid .svcard .svicon:has(.gelule-iad)::after{content:none}
.gelule-etape{--taille:52px}
.svcard .journey-number:has(.gelule-iad){display:flex;align-items:center;justify-content:space-between;font-size:1.15rem;font-weight:700;color:#006390}
.merci-wrap .merci-check:has(.gelule-iad){background:none;border:none}
@media(max-width:760px){
  .gelule-entete,.gelule-rubrique{--taille:33px}
  .gelule-titre,.gelule-etape{--taille:44px}
  .art-hero .gelule-iad,.hero-inner .tag .gelule-iad{--taille:31px;border-width:7px;border-radius:13px}
  .hero .hero-tag:has(.gelule-iad){gap:9px;padding-block:4px}
  .hero .hero-btns .btn-o:has(.gelule-iad){gap:7px;padding-inline:10px}
  .gelule-lien{--taille:18px}
}
`;

const introductions=new Map([
  ['/',11],['/acheter',11],['/bien',11],['/vendre-bien-narbonne',2],['/guillaume-roque',9],
  ['/estimation-immobiliere-narbonne',3],['/prix-immobilier-narbonne',7],['/avis-clients',9],
  ['/conseils/',15],['/404',14],['/merci-estimation',4],['/politique-confidentialite',4],
  ['/mentions-legales',8],['/ventes-realisees',4]
]);
const rubriques = new Map([
  ['Mes annonces immobilières',2],['Avis clients Google',9],['Guides &amp; conseils immobiliers',15],
  ['Zone d’intervention',12],["Zone d'intervention",12],['Me contacter',8],['La lettre Immobilier Narbonne',13],
  ['Les chiffres',3],['Méthode',4],['Limites et avertissement',14],['Aller plus loin',10],
  ['Première étape',6],['Preuve officielle',4],['Questions fréquentes',15],
  ["Ils m'ont fait confiance",9],['Coordonnées',8],['Expertise du marché local',7]
]);
const parcours=new Map([
  ['/vendre-bien-narbonne',[3,2,10,9,11,7,15,4]],
  ['/estimation-immobiliere-narbonne',[6,3,11,4]],
  ['/guillaume-roque',[3,9,12,8]]
]);
function choisir(route) {
  if(introductions.has(route))return introductions.get(route);
  if(/erreurs|inondation/.test(route))return 14;
  if(/delai/.test(route))return 5;
  if(/diagnostics|verifications/.test(route))return 4;
  if(/copropriete|succession|divorce/.test(route))return 9;
  if(/logement-loue/.test(route))return 1;
  if(/photovoltaiques/.test(route))return 13;
  if(/honoraires|investir|barometre/.test(route))return 7;
  if(/prix|vaut|estimation/.test(route))return 3;
  if(/quartiers|aude-herault|minervois/.test(route))return 12;
  if(/article-/.test(route))return 2;
  return 11;
}
export function appliquerGelules(html,route){
  if(!/<h1\b/i.test(html)||html.includes('class="gelule-iad '))return html;
  const sujet=choisir(route);
  let introduit=false;
  html=html.replace(/<(div|p) class="(hero-tag|eyebrow|art-cat|tag)"([^>]*)>([^<]+)<\/\1>/g,(source,tag,classe,attrs,titre,offset)=>{
    const debut=offset<html.indexOf('<h1');
    const numero=debut?sujet:rubriques.get(titre.trim());
    if(!numero)return source;
    if(debut)introduit=true;
    const marque=motif(numero,debut?'entete':'rubrique',debut);
    return '<'+tag+' class="'+classe+'"'+attrs+'>'+marque+'<span>'+titre.replace('24 h','24&#8239;h')+'</span></'+tag+'>';
  });
  if(route==='/merci-estimation' && html.includes('class="merci-check"')){
    html=html.replace(/(<div class="merci-check"[^>]*>).*?(<\/div>)/,(_,a,b)=>a+motif(4,'etape',true)+b);
  }else if(!introduit){
    // L'annonce est rendue à nouveau par le filtre de biens. Le repère reste en dehors.
    const ancre=route==='/bien'?'<section class="buyer-intro property-detail"':'<h1';
    html=html.replace(ancre,()=>motif(sujet,'titre',true)+ancre);
  }
  html=html.replace(/(<a\b[^>]*class="btn-o"[^>]*>[^<]+)(<\/a>)/g,
    (_,a,b)=>a+motif(10,'lien',true)+b);
  const etapes=parcours.get(route);
  if(etapes){
    let i=0;
    html=html.replace(/<svg class="iad-brand-icon"[^>]*>[\s\S]*?<\/svg>/g,
      ()=>motif(etapes[i++]||4,'etape'));
  }
  if(route==='/')html=html.replace(/<span class="journey-number">(0[1-4])<\/span>/g,
    (_,chiffre)=>'<span class="journey-number">'+motif([3,11,9,4][Number(chiffre)-1],'etape')+chiffre+'</span>');
  return html;
}
