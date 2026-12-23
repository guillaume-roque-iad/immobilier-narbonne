(() => {
  const menu = document.getElementById('menu-principal');
  if (!menu || menu.dataset.ready) return;
  menu.dataset.ready = '1';
  const toggle = document.querySelector('.nb-menu-toggle');
  const groups = [...menu.querySelectorAll('details')];
  const collapse = except => groups.forEach(g => { if (g !== except) g.open = false; });
  function show(open) {
    menu.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open ? 'Fermer le menu' : 'Ouvrir le menu');
    if (!open) collapse();
  }
  toggle.addEventListener('click', () => show(!menu.classList.contains('open')));
  groups.forEach(g => g.addEventListener('toggle', () => { if (g.open) collapse(g); }));
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target) && (!menu.contains(e.target) || e.target.closest('a'))) show(false);
  });
  document.addEventListener('focusin', e => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) show(false);
    else collapse(e.target.closest('details'));
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const group = groups.find(g => g.open);
    if (group) {
      group.open = false;
      group.querySelector('summary').focus();
    } else if (menu.classList.contains('open')) {
      show(false);
      toggle.focus();
    }
  });
  matchMedia('(max-width: 1180px)').addEventListener('change', () => show(false));
})();
