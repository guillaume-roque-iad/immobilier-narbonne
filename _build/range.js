(() => {
  const $=id=>document.getElementById(id);
  const form=$('calcul-surface'), result=$('repere-resultat'), works=$('repere-travaux');
  const currency=new Intl.NumberFormat(document.documentElement.lang,{style:'currency',currency:'EUR',maximumFractionDigits:0});
  const money=n=>currency.format(n);
  function update(){
    result.textContent='';
    works.required=$('repere-etat').value==='works';
    works.disabled=!works.required;
    works.parentElement.hidden=works.disabled;
  }
  update();
  form.addEventListener('input',update);
  $('repere-etat').addEventListener('change',update);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    const base=$('repere-surface').valueAsNumber*Number($('repere-type').value);
    const delta=base*$('repere-variation').valueAsNumber/100;
    const cost=works.disabled?0:works.valueAsNumber;
    result.textContent=cost>=base-delta ? form.dataset.invalid :
      form.dataset.range+' '+money(base-delta-cost)+' – '+money(base+delta-cost)+
      ' · '+form.dataset.base+' '+money(base)+(cost?' − '+money(cost):'');
  });
})();
