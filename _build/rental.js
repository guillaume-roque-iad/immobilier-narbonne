(() => {
 const panel=document.querySelector('.yield-calc');
 if(!panel)return;
 const lang=document.documentElement.lang;
 const locale={fr:'fr-FR',en:'en-GB',es:'es-ES'}[lang];
 const texts={
  fr:['Vérifiez les quatre montants et le nombre de mois (de 0 à 12).','Loyers sur un an','Rendement brut','Après dépenses, avant crédit et fiscalité'],
  en:['Check each field and enter a whole number of months from 0 to 12.','Annual rent','Gross yield','After expenses, before borrowing costs and tax'],
  es:['Revise los campos e indique entre 0 y 12 meses completos.','Renta anual','Rentabilidad bruta','Tras gastos, antes de financiación e impuestos']
 }[lang];
 const money=new Intl.NumberFormat(locale,{style:'currency',currency:'EUR',useGrouping:'always'});
 const pct=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2,minimumFractionDigits:2});
 const fields=Array.from(panel.querySelectorAll('input'));
 const out=panel.querySelector('output');
 function update(){
   if(fields.some(i=>!i.validity.valid||!Number.isFinite(i.valueAsNumber))){out.textContent=texts[0];return}
   const [cost,rent,months,expenses]=fields.map(i=>i.valueAsNumber);
   const gross=rent*months,net=gross-expenses;
   out.textContent=[texts[1]+' '+money.format(gross),texts[2]+' '+pct.format(gross/cost),texts[3]+' '+money.format(net)+' ('+pct.format(net/cost)+')'].join('\n');
 }
 panel.addEventListener('input',update);
 update();
})();
