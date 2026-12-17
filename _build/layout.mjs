// Préparation des pages au moment de la publication, sans dépendance de navigateur.
import {readFileSync} from 'node:fs';
import {appliquerGelules,styleGelules} from './gelules-iad.mjs';
const styles = new Map(['refonte.css', 'parcours-20261011.css', 'branding-20261004.css'].map(name =>
  [name,readFileSync(new URL('../'+name,import.meta.url),'utf8')]));
const actions = new Map([
  ['/', ['/estimation-immobiliere-narbonne','Estimer']],
  ['/acheter', ['/#recherche','Ma recherche']],
  ['/bien', ['/acheter','Annonces']],
  ['/estimation-immobiliere-narbonne', ['#estimation-form','Estimer']],
  ['/vendre-bien-narbonne', ['/estimation-immobiliere-narbonne#estimation-form','Estimer']],
  ['/prix-immobilier-narbonne', ['/estimation-immobiliere-narbonne','Estimer']],
  ['/guillaume-roque', ['/estimation-immobiliere-narbonne','Estimer']],
  ['/avis-clients', ['/estimation-immobiliere-narbonne','Estimer']]
]);
const css = `
.mobile-project-bar{display:none}
:where(a[href]){display:inline-block;max-width:100%;overflow-wrap:anywhere}
a[href],button,summary{min-width:24px;min-height:24px}
#carDots{gap:4px!important;flex-wrap:wrap}
#carDots button{padding:7px!important;background-clip:content-box!important;box-sizing:border-box}
#cookieBanner a,.art-crumb a,.crumb a,div[style*="padding:14px 8vw 0"] a{display:inline-flex;align-items:center;vertical-align:middle}
#cookieBanner button{min-height:44px;min-width:44px}
#cookieBanner button[onclick^="setConsent"]{background:#fff!important;color:#163d51!important;font-weight:700!important;border:1px solid white!important;font-size:14px!important;padding:8px 14px!important}
#cookieBanner button[aria-label]{color:white!important;min-width:44px!important;min-height:44px!important;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center}
#cookieBanner .cookie-close-icon{width:24px!important;height:24px!important}
#cookieBanner[data-choice=pending] #consentStatutTexte{display:none}
#cookieBanner p{font-size:14px!important}
#cookieBanner>div>div:last-child{flex-shrink:1!important}
.guide-signature,.guide-content,.local-insight{max-width:860px;width:88%;margin:36px auto;line-height:1.75;color:#273d50;overflow-wrap:anywhere}
.guide-signature{display:flex;gap:16px;align-items:center;padding:24px 0;border-block:1px solid #d5e5ea}
.guide-signature img{flex:none;border-radius:50%;object-fit:cover;object-position:center 25%}
.guide-signature strong,.guide-signature span{display:block}
.guide-signature a,.guide-content a,.local-insight a{color:#006390;text-decoration:underline;text-underline-offset:3px}
.guide-content h2,.local-insight h2{color:#102f45;font-size:clamp(1.4rem,3vw,2rem);line-height:1.25;margin:1.5em 0 .65em;letter-spacing:-.02em}
.guide-content h3,.local-insight h3{margin:1.15em 0 .5em;font-size:1.14rem;line-height:1.4}
.guide-content p,.local-insight p,.guide-content li,.local-insight li{font-size:1rem;margin-bottom:.9em}
.guide-content ul,.guide-content ol,.local-insight ul{padding-left:1.35em}
.guide-content table{border-collapse:collapse;width:100%;margin:1.3em 0}
.guide-content :is(th,td){padding:12px 10px;text-align:left;border-bottom:1px solid #bed3dc;vertical-align:top}
.guide-content th{background:#e9fbff}
.guide-scroll{overflow:auto}
.guide-content .example,.local-insight .example{background:#e9fbff;padding:18px 22px;border-radius:16px;margin:20px 0}
.guide-content .example p:last-child,.local-insight .example p:last-child{margin-bottom:0}
.guide-dates{font:inherit;font-size:.95rem;line-height:1.5;margin:16px 0 0}
.guide-dates a{color:inherit;text-decoration:underline}
#repere-local{padding-block:10px 24px}
#repere-local form{display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap}
#repere-local label{flex:1;min-width:min(165px,100%);display:flex;flex-direction:column;gap:5px;font-weight:bold}
#repere-local :is(select,input,button){border:1px solid #6f8998;border-radius:12px;min-height:48px;padding:10px 14px;background:white;color:#112d3c;min-width:0;max-width:100%;font:inherit}
#repere-local button{background:#006390;color:white;cursor:pointer;border-color:#006390;font-weight:bold}
#repere-local output{display:block;font-weight:bold;margin:16px 0;color:#004e70}
#repere-local output:empty{display:none}
@media(max-width:760px){
  html{scroll-padding-bottom:calc(78px + env(safe-area-inset-bottom))}
  .with-mobile-actions .topbar{display:none}
  .fcopy a{display:inline-flex;align-items:center;min-height:44px;max-width:100%;vertical-align:middle}
  .site-header .navbar{height:86px}
  .site-header .nb-site-logo{width:88px}
  .site-header .nb-links{top:86px;max-height:calc(100dvh - 156px)}
  .site-header .nb-menu-toggle{min-width:48px;min-height:44px}
  .hero{min-width:0;grid-template-columns:minmax(0,1fr);padding-block:26px 34px!important;gap:24px}
  .hero>div{min-width:0}
  .hero .hero-right{width:100%;max-width:min(100%,400px);min-width:0;overflow:clip}
  .hero .hero-right::before{inset:10px 2px 6px 6px;transform:none}
  .hero .hero-right .hero-rating{top:12px;right:8px}
  .hero .hero-tag{font-size:12px;max-width:100%;white-space:normal;line-height:1.45;margin-bottom:12px;padding:6px 10px}
  .hero h1{font-size:clamp(1.85rem,8vw,2.25rem);line-height:1.1;margin-bottom:14px}
  .hero .hero-sub{font-size:1rem;line-height:1.48;margin-bottom:18px}
  .hero .hero-btns{margin-bottom:18px;gap:10px}
  .hero .hero-btns a{padding:12px 14px;min-height:46px;line-height:1.4;justify-content:center}

  #cookieBanner,.mobile-project-bar{max-width:100vw}
  #cookieBanner>div{display:grid!important;grid-template-columns:minmax(0,1fr);justify-items:center}
  #cookieBanner>div>div{max-width:100%}
  #cookieBanner{position:fixed!important;inset:auto 0 0;max-height:80dvh;overflow:auto;overscroll-behavior:contain;border-radius:16px 16px 0 0;box-shadow:0 -4px 18px #0b243622;padding:6px 3vw calc(6px + env(safe-area-inset-bottom))!important}
  html{scroll-padding-bottom:calc(140px + env(safe-area-inset-bottom))}
  body:has(#cookieBanner){padding-bottom:calc(140px + env(safe-area-inset-bottom))}
  body:has(#cookieBanner[style*="display: block"]) .mobile-project-bar,body:has(#cookieBanner[style*="display:block"]) .mobile-project-bar{visibility:hidden}
  #cookieBanner>div{gap:4px!important;justify-content:center!important}
  #cookieBanner>div>div:last-child{gap:8px!important;justify-content:center}
  #cookieBanner p{line-height:1.35!important;margin:0!important;text-align:center}
  .with-mobile-actions{padding-bottom:calc(70px + env(safe-area-inset-bottom))}
  .with-mobile-actions .mobile-project-bar{display:flex;position:fixed;inset:auto 0 0;gap:10px;z-index:90;background:white;border-top:1px solid #d2e6ee;padding:8px 4vw calc(8px + env(safe-area-inset-bottom))}
  .with-mobile-actions .mobile-project-bar a{display:flex;flex:1;align-items:center;justify-content:center;min-height:46px;text-align:center;font-size:.9375rem;font-weight:700;line-height:1.25;text-decoration:none;background:#e9fcff;color:#006390;border-radius:999px;padding:8px}
  .with-mobile-actions .mobile-project-bar a:last-child{background:#006390;color:#fff}
  .guide-signature{gap:12px;align-items:flex-start}
  .guide-signature img{width:48px;height:48px}
  .guide-dates{font-size:.875rem}
  #repere-local form{display:grid;grid-template-columns:minmax(0,1fr)}
}
.cell-heading{display:none}
@media(max-width:600px){
  table.readable,table.readable tbody,table.readable tr,table.readable td{display:block;width:100%;overflow-wrap:anywhere}
  table.readable tr:first-child:has(th){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  table.readable tr:has(td){margin:0 0 16px;border-bottom:1px solid #c1d5db}
  table.readable td{font-size:14px;line-height:1.55;border:0;padding:6px 10px 10px}
  table.readable td:first-child{background:#e9fbff;font-weight:700;color:#153a51;padding:10px}
  .cell-heading{display:block;font-weight:700;color:#125672}
}
@media(max-width:360px) and (max-height:780px){
  .hero{padding-block:14px 26px!important}
  .hero .hero-tag{margin-bottom:8px}
  .hero h1{font-size:1.72rem;margin-bottom:10px}
  .hero .hero-sub{font-size:.955rem;line-height:1.43;margin-bottom:14px}
  .hero .hero-btns{gap:8px}
}
@media(max-width:520px){
  .hero .hero-stats{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;padding-top:16px}
  .hero-stats .hs{display:grid;grid-template-columns:42% 1fr;align-items:center;gap:12px;padding:0;margin:0;border:0;overflow-wrap:anywhere}
  .hero-stats .hs strong{font-size:clamp(17px,5vw,21px);line-height:1.2}
  .hero-stats .hs span{margin:0;font-size:13px;line-height:1.4}
}
@media(max-height:460px) and (max-width:760px){.with-mobile-actions .mobile-project-bar{position:static}.with-mobile-actions{padding-bottom:0}}

/* Focus clavier et retour tactile */
.fg :is(input, select, textarea):focus-visible {
  outline: 3px solid rgba(0, 180, 236, .45);
  outline-offset: 2px;
  border-color: var(--bleu-prof, #007daf);
}

body :is(.qnav a, .btn-w, .btn-o, .bcard, .btn-estim, .pt-cta, .nb-cta, .nb-menu-toggle) {
  transition-property: transform, box-shadow, background-color, border-color, color;
  transition-duration: 200ms;
  transition-timing-function: cubic-bezier(.23, 1, .32, 1);
}

/* Sur écran tactile, :hover et :active peuvent coexister. Priorité à l'appui. */
@media (hover: none), (pointer: coarse) {
  body :is(.bcard, .btn-estim, .btn-w, .pt-cta):hover { transform: none; }
  .bcard:hover { box-shadow: none; }
}
body :is(.qnav a, .btn-w, .btn-o, .btn-estim, .pt-cta, .nb-cta, .nb-menu-toggle):active {
  transform: scale(.97);
  transition-duration: 80ms;
}
body .bcard:active { transform: scale(.985); transition-duration: 80ms; }

/* La règle globale transition:none!important impose une exception ciblée. */
@media (prefers-reduced-motion: reduce) {
  body :is(.qnav a, .btn-w, .btn-o, .btn-estim, .pt-cta, .nb-cta, .nb-menu-toggle, .bcard, .nb-links > a) {
    transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease, box-shadow 150ms ease !important;
  }
  body :is(.qnav a, .btn-w, .btn-o, .btn-estim, .pt-cta, .nb-cta, .nb-menu-toggle, .bcard):is(:hover, :active) {
    transform: none !important;
  }
}

/* Titres et navigation. Propertips injecte ses styles après le chargement. */
.hero h1 { letter-spacing: -.025em; }
body main h2, main h2.stitle { letter-spacing: -.022em; }
body .pt-copy h2, body .propertips-copy h2 { letter-spacing: -.025em !important; }
.topbar, .topbar span { letter-spacing: .03em; }
@media (min-width: 1181px) {
  .nb-links > a:not(.nb-cta) {
    font-size: 14px;
    letter-spacing: .005em;
    padding-block: 12px;
    min-height: 44px;
  }
}
`;
export function prepareLayout(html, route){
  if (html.includes('id="local-layout"')) return html;
  // Conserver l'ordre des styles existants. Les chemins des ressources sont absolus.
  html = html.replace(/<link\b[^>]*>/gi, tag=>{
    const name=tag.match(/href="\/([^"?]+)(?:\?[^"]*)?"/)?.[1];
    if(!styles.has(name)) return tag;
    if(tag.includes('rel="preload"')) return '';
    return tag.includes('rel="stylesheet"') ? '<style data-source="'+name+'">'+styles.get(name)+'</style>' : tag;
  });
  html = html.replace('</head>',()=>'<style id="local-layout">'+css+styleGelules+'</style>\n</head>');
  // Conserver les en-têtes natifs et les rappeler sur les lignes empilées des petits écrans.
  if(route==='/conseils/diagnostics-vente-narbonne' || route==='/politique-confidentialite'){
    html=html.replace(/<table>([\s\S]*?)<\/table>/g,(table,body)=>{
      const labels=[...body.matchAll(/<th>([^<]+)<\/th>/g)].map(m=>m[1]);
      if(labels.length!==3) return table;
      const rows=body.replace(/<tr>([\s\S]*?)<\/tr>/g,(_,row)=>{
        let n=0;
        const cells=row.replaceAll('<th>','<th role="columnheader" scope="col">').replace(/<td>/g,()=>{
          const label=labels[n++];
          return '<td role="cell">'+(n>1 && label ? '<span aria-hidden="true" class="cell-heading">'+label+'</span>' : '');
        });
        return '<tr role="row">'+cells+'</tr>';
      });
      return '<table class="readable" role="table">'+rows+'</table>';
    });
  }
  const action=actions.get(route);
  if(action){
    const bar='<div class="mobile-project-bar" role="group" aria-label="Contacter Guillaume Roque"><a href="tel:+33662108396">Appeler</a><a href="'+action[0]+'">'+action[1]+'</a></div>';
    html=html.replace(/<div class="mobile-project-bar">[\s\S]*?<\/div>/,'')
      .replace(/<body\b([^>]*)>/i,(_,attrs)=>'<body'+(/\bclass="/.test(attrs)?attrs.replace('class="','class="with-mobile-actions '):attrs+' class="with-mobile-actions"')+'>')
      .replace('</body>',bar+'</body>');
  }
  // Le panneau mobile est superposé. Aucune mesure avant consentement.
  const banner = html.match(/<div id="cookieBanner"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>(?=\s*<script\b)/)?.[0];
  if(banner && /<main\b/i.test(html)){
    const panel = banner.replace('id="cookieBanner"', 'id="cookieBanner" role="region" aria-label="Cookies de mesure d’audience" data-choice="pending" tabindex="-1"')
      .replace(/(<p\b[^>]*>)[^<]*(<a href="\/politique-confidentialite[^>]*>)[^<]*(<\/a>)/,
        '$1Autoriser Google Analytics 4 et Metricool à mesurer l’audience ? $2Détails$3');
    // Le script de consentement reste à sa place. L'affichage initial est déterminé avant le rendu du contenu.
    const init='<script>(function(){try{var s=JSON.parse(localStorage.getItem("consent_mesure_audience"));if(s && Date.parse(s.expiresAt)>Date.now() && (s.choice==="denied" || (s.choice==="accepted" && s.version===2)))document.getElementById("cookieBanner").style.display="none"}catch(e){}})();</script>';
    html=html.replace(banner,'').replace(/<main\b/i,()=>panel+init+'\n<main')
      .replace(/(function ouvrirGestionCookies\(\)\s*\{[\s\S]*?)(?=return false;)/, '$1if(banniere){ banniere.focus({preventScroll:true}); banniere.scrollIntoView({block:"center",behavior:"instant"}); }\n  ');
  }
  return appliquerGelules(html,route);
}
