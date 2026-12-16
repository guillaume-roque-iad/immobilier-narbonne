(() => {
  const form=document.querySelector('#vente-courte');
  const status=form.querySelector('[role=status]');
  const button=form.querySelector('button');
  button.disabled=false;
  const event=name=>{if(typeof trackEvent==='function')trackEvent(name,{form_type:'estimation',lead_source:'vente'})};
  form.addEventListener('focusin',()=>event('estimate_form_start'),{once:true});
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(button.disabled || !form.reportValidity() || form.elements.site_web.value)return;
    const fd=new FormData(form);
    fd.set('canal_contact','telephone');
    fd.set('contexte','estimation');
    fd.set('message','Surface : '+fd.get('surface')+' m² — '+location.pathname);
    fd.set('consent_timestamp',new Date().toISOString());
    fd.set('consent_source',location.origin+location.pathname);
    fd.set('consent_text_version','vente-2026-12');
    button.disabled=true;
    status.textContent=form.dataset.wait;
    try {
      const response=await fetch(form.action,{method:'POST',body:fd});
      if(!response.ok || (await response.json()).success!==true)throw Error('Submission not confirmed');
    }catch{
      status.textContent=form.dataset.error;
      button.disabled=false;
      return;
    }
    form.reset();
    status.textContent=form.dataset.done;
    button.hidden=true;
    for(const input of form.querySelectorAll("input,select")) input.disabled=true;
    event('estimate_form_success');
    event('generate_lead');
  });
})();
