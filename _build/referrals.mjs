// Referral copy and tracking contract from propertips.js at 699431b.
export const referrals = [
  {
    lang:'fr', locale:'fr_FR', path:'/devenir-apporteur-affaires', template:'avis-clients.html',
    name:'Devenir apporteur d’affaires', top:'Recommander un proche',
    title:'Devenir apporteur d’affaires à Narbonne | Propertips',
    description:'Recommandez un proche à Guillaume Roque avec Propertips. Si la transaction aboutit, recevez 6 % de sa commission d’agence à Narbonne.',
    heading:'Recommandez un proche et soyez rémunéré.',
    intro:'Avec propertips, vous pouvez recommander un proche qui souhaite vendre ou acheter.',
    reward:'Si la transaction aboutit, je vous reverse 6 % de ma commission d’agence.',
    note:'Rémunération sous réserve de l’aboutissement de la transaction et des conditions applicables de propertips. Les sommes perçues peuvent constituer un revenu imposable.',
    official:'Informations officielles', signup:'M’inscrire gratuitement', more:'Comment ça marche', call:'M’appeler',
    caption:'de ma commission d’agence, si la transaction aboutit',
    steps:['Inscription gratuite','Vous recommandez un proche','Vous suivez l’avancement'],
    howMuch:'Combien pouvez-vous recevoir ?', help:'Indiquez un montant de commission d’agence pour voir ce que représentent 6 %.',
    amount:'Commission d’agence (€)', result:'Vous recevez', empty:'Indiquez un montant positif.', example:'Exemple fictif, à titre indicatif.',
    questions:'Vos questions', faq:[
      ['L’inscription est-elle payante ?', 'Non, elle est gratuite.'],
      ['Quand suis-je rémunéré ?', 'Uniquement si la transaction aboutit, sous réserve des conditions applicables de propertips.'],
      ['Qui puis-je recommander ?', 'Un proche qui souhaite vendre ou acheter un bien.']
    ], closing:'Un proche à recommander ?', contact:'Me poser une question'
  },
  {
    lang:'en', locale:'en_EN', path:'/en/property-referrals', template:'en/reviews.html',
    name:'Become a referral partner', top:'Refer a friend',
    title:'Become a property referral partner in Narbonne | Propertips',
    description:'Refer someone buying or selling in Narbonne to Guillaume Roque through Propertips. If the transaction goes through, receive 6% of his agency commission.',
    heading:'Refer a friend and get paid.',
    intro:'With Propertips, you can refer someone you know who wants to buy or sell a property.',
    reward:'If the transaction goes through, I pay you 6% of my agency commission.',
    note:'Payment is subject to completion of the transaction and the applicable Propertips terms. Payments received may constitute taxable income.',
    official:'Official information', signup:'Sign up for free', more:'How it works', call:'Call me',
    caption:'of my agency commission if the transaction goes through',
    steps:['Sign up for free','Refer someone you know','Track the progress of your referral'],
    howMuch:'How much could you receive?', help:'Enter an agency commission to see what 6% would amount to.',
    amount:'Agency commission (€)', result:'You receive', empty:'Enter a positive amount.', example:'Illustrative example only.',
    questions:'Your questions', faq:[
      ['Is there a sign-up fee?', 'No, registration is free.'],
      ['When do I get paid?', 'Only if the transaction goes through, subject to the applicable Propertips terms.'],
      ['Who can I refer?', 'Someone you know who wants to sell or buy a property.']
    ], closing:'Know someone to refer?', contact:'Ask me a question'
  },
  {
    lang:'es', locale:'es_ES', path:'/es/recomendar-inmuebles', template:'es/opiniones.html',
    name:'Ser colaborador inmobiliario', top:'Recomendar a un amigo',
    title:'Ser colaborador inmobiliario en Narbonne | Propertips',
    description:'Recomiende a un conocido a Guillaume Roque con Propertips. Si se concreta la operación en Narbonne, recibirá el 6 % de su comisión de agencia.',
    heading:'Recomiende a un conocido y reciba una remuneración.',
    intro:'Con Propertips puede recomendar a alguien de su entorno que quiera vender o comprar un inmueble.',
    reward:'Si se concreta la operación, le abono el 6 % de mi comisión de agencia.',
    note:'La remuneración está sujeta a la finalización de la operación y a las condiciones aplicables de Propertips. Las cantidades percibidas pueden constituir ingresos sujetos a impuestos.',
    official:'Información oficial', signup:'Registrarme gratis', more:'Cómo funciona', call:'Llamarme',
    caption:'de mi comisión de agencia si se concreta la operación',
    steps:['Registro gratuito','Recomienda a un conocido','Sigue el progreso de su recomendación'],
    howMuch:'¿Cuánto podría recibir?', help:'Indique el importe de la comisión de agencia para calcular el 6 %.',
    amount:'Comisión de agencia (€)', result:'Recibe', empty:'Indique un importe positivo.', example:'Ejemplo ficticio y orientativo.',
    questions:'Preguntas frecuentes', faq:[
      ['¿Hay que pagar para registrarse?', 'No, el registro es gratuito.'],
      ['¿Cuándo cobro?', 'Solo si se concreta la operación, según las condiciones aplicables de Propertips.'],
      ['¿A quién puedo recomendar?', 'A un conocido que quiera vender o comprar un inmueble.']
    ], closing:'¿Quiere recomendar a alguien?', contact:'Hacerme una pregunta'
  }
];

export function referralBlock(copy, location) {
  const dedicated = location === 'page';
  const tag = dedicated ? 'h1' : 'h2';
  const signup = 'https://propertips.com/signup.php?code_invitation=KXECW41680&amp;lang='+copy.locale;
  const secondary = dedicated
    ? `<a class="pt-call" href="tel:+33662108396">${copy.call}</a>`
    : `<a class="pt-info" href="${copy.path}">${copy.more}</a>`;
  return `<section class="pt-panel${dedicated?'':' pt-dark'}" id="propertips" aria-labelledby="propertips-title">
    <div><${tag} id="propertips-title">${copy.heading}</${tag}>
      <p class="pt-lead">${copy.intro} <strong>${copy.reward}</strong></p>
      <div class="pt-links"><a class="pt-signup" id="propertips-cta" href="${signup}" target="_blank" rel="noopener noreferrer" data-track-name="click_propertips" data-track-location="${location}_propertips">${copy.signup} <span aria-hidden="true">↗︎</span></a>${secondary}</div>
      <p class="pt-terms">${copy.note} <a href="https://www.propertips.com/" target="_blank" rel="noopener noreferrer">${copy.official} ↗︎</a></p>
    </div>
    ${location === 'accueil' ? '<!--film-propertips-->' : `<div class="pt-six"><img src="/logo-propertips.webp" width="736" height="217" alt="Propertips by iad">
      <b>6 %</b><p>${copy.caption}</p>
      <ol>${copy.steps.map(step=>`<li>${step}</li>`).join('')}</ol>
    </div>`}
  </section>`;
}

function content(c) {
  const home = c.lang==='fr' ? '/' : '/'+c.lang+'/';
  return `<main id="contenu">${referralBlock(c,'page')}
    <section class="pt-panel pt-dark" id="calculateur">
      <div><h2>${c.howMuch}</h2><p class="pt-lead">${c.help}</p></div>
      <div class="pt-calc"><label for="pt-fee">${c.amount}</label>
        <input id="pt-fee" type="number" min="0" step="any" inputmode="decimal" value="8000">
        <output for="pt-fee" id="pt-result" aria-live="polite" data-prefix="${c.result}" data-empty="${c.empty}">${c.result} 480 €</output>
        <small>${c.example}</small>
      </div>
    </section>
    <section class="pt-faq"><h2>${c.questions}</h2>
      ${c.faq.map(([q,a])=>`<details open><summary>${q}</summary><p>${a}</p></details>`).join('')}
    </section>
    <section class="pt-end"><h2>${c.closing}</h2><a href="${home}#contact">${c.contact}</a></section>
  </main>`;
}

// Reuse the localised reviews shell for its navigation, consent scripts and legal footer only.
export function generateReferrals(read,write,origin) {
  const alternates = [...referrals, {...referrals[0],lang:'x-default'}];
  const links = alternates.map(c=>`<link rel="alternate" hreflang="${c.lang}" href="${origin+c.path}"/>`).join('');
  let sitemap = read('sitemap.xml');
  for (const c of referrals) {
    const url = origin+c.path;
    const graph = {'@context':'https://schema.org','@graph':[
      {'@type':'WebPage','@id':url+'#webpage',url,name:c.title,description:c.description,inLanguage:c.lang},
      {'@type':'FAQPage','@id':url+'#faq',isPartOf:{'@id':url+'#webpage'},inLanguage:c.lang,
        mainEntity:c.faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
    ]};
    let html = read(c.template)
      .replace(/<main\b[^]*?<\/main>/,()=>content(c))
      .replace(/<title>[^]*?<\/title>/,`<title>${c.title}</title>`)
      .replace(/<meta (?:name="description"|property="og:(?:url|title|description)")[^>]*>|<link rel="(?:canonical|alternate)"[^>]*>|<script[^>]*application\/ld\+json[^>]*>[^]*?<\/script>/g,'')
      .replace('</head>',`<meta name="description" content="${c.description}"><link rel="canonical" href="${url}">${links}
        <meta property="og:url" content="${url}"><meta property="og:title" content="${c.title}"><meta property="og:description" content="${c.description}">
        <script type="application/ld+json">${JSON.stringify(graph)}</script></head>`)
      .replace(/<nav class="lang-nav"[^]*?<\/nav>/,nav=>nav.replace(/href="[^"]+" hreflang="(fr|en|es)"/g,(_,lang)=>
        `href="${referrals.find(r=>r.lang===lang).path}" hreflang="${lang}"`));
    write(c.path.slice(1)+'.html',html);
    sitemap = sitemap.replace('</urlset>',`  <url><loc>${url}</loc>${links.replaceAll('<link ','<xhtml:link ')}</url>\n</urlset>`);
  }
  write('sitemap.xml',sitemap);
}
