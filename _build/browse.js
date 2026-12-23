(() => {
  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    const box = target?.closest('details');
    if (box && !box.open) {
      box.open = true;
      target.scrollIntoView();
    }
  }
  addEventListener('hashchange',reveal);
  reveal();
  const filters = document.getElementById('show-filters');
  if (filters) {
    filters.addEventListener('click', () => {
      const open = filters.getAttribute('aria-expanded') !== 'true';
      filters.setAttribute('aria-expanded',String(open));
    });
    filters.hidden = false;
  }
  const input = document.getElementById('guide-query');
  if (!input) return;
  const normal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const buttons = [...document.querySelectorAll('[data-theme]')];
  const groups = [...document.querySelectorAll('.guide-group')];
  let theme = '';
  function search() {
    const words = normal(input.value.trim()).split(/\s+/);
    let count = 0;
    groups.forEach((g,i) => {
      let found = false;
      g.querySelectorAll('li').forEach(li => {
        li.hidden = !!(theme && theme !== String(i)) || !words.every(w => normal(li.textContent).includes(w));
        if (!li.hidden) { found = true; count++; }
      });
      g.hidden = !found;
    });
    document.getElementById('guide-count').textContent = String(count);
    buttons.forEach(b => b.setAttribute('aria-pressed',String(theme === b.dataset.theme)));
  }
  input.addEventListener('input',search);
  buttons.forEach(b => b.addEventListener('click', () => { theme = b.dataset.theme; search(); }));
  input.closest('div').hidden = false;
  search();
})();

(() => {
  const fee = document.getElementById('pt-fee');
  if (!fee) return;
  const output = document.getElementById('pt-result');
  const currency = new Intl.NumberFormat(document.documentElement.lang, {
    style:'currency', currency:'EUR', minimumFractionDigits:0, maximumFractionDigits:2
  });
  const update = () => {
    const n = fee.valueAsNumber;
    output.textContent = Number.isFinite(n) && n > 0
      ? output.dataset.prefix+' '+currency.format(n * 0.06)
      : output.dataset.empty;
  };
  fee.addEventListener('input',update);
  update();
})();
