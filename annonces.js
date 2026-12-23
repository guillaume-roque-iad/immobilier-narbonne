(() => {
  const root = document.querySelector('[data-catalogue]');
  if (!root) return;

  const grid = root.querySelector('.biens-grid');
  const town = root.querySelector('#biens-ville');
  const type = root.querySelector('#biens-type');
  const offer = root.querySelector('#biens-offre');
  const count = root.querySelector('#biens-resultat');
  const more = root.querySelector('#biens-plus');
  const reset = root.querySelector('#biens-reset');
  const source = root.querySelector('.biens-source');
  let items = null;
  let loading = null;
  const preview = root.hasAttribute('data-preview');
  const pageSize = preview ? 3 : 9;
  const sort = root.querySelector('#biens-sort');
  const budget = root.querySelector('#biens-budget'), bedrooms = root.querySelector('#biens-chambres'), neuf = root.querySelector('#biens-neuf');
  const moreLabel = more.textContent.trim();
  let limit = pageSize;

  function clearFilters() {
    for (const control of [town,type,offer,budget,bedrooms,neuf,sort]) {
      if (control) control.value = '';
    }
    limit = pageSize;
  }

  function showNew() {
    if (!neuf) return;
    clearFilters();
    neuf.value = '1';
    neuf.dispatchEvent(new Event('change'));
  }
  if (new URLSearchParams(location.search).get('neuf') === '1' || location.hash === '#programmes-neufs') showNew();
  window.addEventListener('hashchange', () => {
    if (location.hash === '#programmes-neufs') showNew();
  });
  // A second visit to the same fragment does not fire hashchange.
  document.querySelectorAll('a[href$="#programmes-neufs"]').forEach(link => {
    link.addEventListener('click', event => {
      if (location.hash === link.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey) showNew();
    });
  });

  // Corrections vérifiées sur la page publique iad de Guillaume Roque.
  // Au 04/10/2026, le catalogue source a été resynchronisé avec les annonces iad publiques.
  const catalogueCorrections = {
    updated: null,
    additionalItems: [],
    excludedRefs: new Set([]),
    removedTagsByRef: new Map([])
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function getReference(item) {
    return (item.url || '').split('/').filter(Boolean).pop() || '';
  }

  function sortByChronology(list) {
    return [...list].sort((a, b) => {
      if (!preview) {
        const priority = Number(b.ville === 'Narbonne') - Number(a.ville === 'Narbonne');
        if (priority) return priority;
      }
      const parseRef = (item) => {
        const ref = getReference(item).replace(/^r/, '');
        const [base, suffix = '0'] = ref.split('-');
        return { base: Number(base) || 0, suffix: Number(suffix) || 0 };
      };
      const A = parseRef(a);
      const B = parseRef(b);
      if (B.base !== A.base) return B.base - A.base;
      return B.suffix - A.suffix;
    });
  }

  function applyCatalogueCorrections(item) {
    const reference = getReference(item);
    const removedTags = catalogueCorrections.removedTagsByRef.get(reference);
    if (!removedTags) return item;
    return {
      ...item,
      tags: (item.tags || []).filter(tag => !removedTags.has(tag))
    };
  }

  function syncSelect(select, values) {
    if (!select) return;
    const placeholder = select.options[0]?.textContent || 'Tous';
    const current = select.value;
    const first = element('option', '', placeholder);
    first.value = '';
    const fragment = document.createDocumentFragment();
    fragment.append(first);
    values
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'fr', {sensitivity: 'base'}))
      .forEach(value => {
        const option = element('option', '', value);
        option.value = value;
        fragment.append(option);
      });
    select.replaceChildren(fragment);
    if (values.includes(current)) select.value = current;
  }

  function syncFilters() {
    syncSelect(town, [...new Set(items.map(item => item.ville))]);
    syncSelect(type, [...new Set(items.map(item => item.type))]);
  }

  function formatUpdatedDate(value) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Europe/Paris'
    }).format(new Date(Date.UTC(year, month - 1, day)));
  }

  function syncSource(updated) {
    if (!source) return;
    const date = formatUpdatedDate(updated);
    if (!date) return;
    const link = source.querySelector('a');
    source.replaceChildren(document.createTextNode(`Annonces importées le ${date} depuis `));
    if (link) source.append(link);
    source.append(document.createTextNode('. Retrouvez la disponibilité, le descriptif complet, les diagnostics et les informations sur les honoraires dans chaque fiche iad.'));
  }

  function createCard(item) {
    const article = element('article', 'bien-card');
    article.dataset.ville = item.ville;
    article.dataset.type = item.type;
    article.dataset.offre = item.offre;

    const link = element('a');
    link.href = item.url;

    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const displayPrice = item.offre === 'Location' ? `${item.price} / mois` : item.price;
    // Let the visible card text provide the accessible name.
    link.setAttribute('aria-description', `Référence ${getReference(item)}.`);

    if (item.image) {
      const image = element('img', 'bien-image');
      const photo = new URL(item.image, document.baseURI);
      if (photo.origin === 'https://images.iadfrance.fr' && photo.searchParams.has('width')) {
        const variant = width => {
          photo.searchParams.set('width', width);
          return photo.href;
        };
        image.sizes = '(max-width: 600px) 88vw, (max-width: 1000px) 43vw, 390px';
        image.srcset = [300,390,600].map(w => variant(w)+' '+w+'w').join(', ');
        image.src = variant(390);
      } else {
        image.src = item.image;
      }
      image.alt = item.title;
      image.width = 600;
      image.height = 450;
      image.loading = 'lazy';
      image.decoding = 'async';
      link.append(image);
    } else {
      link.append(element('div', 'bien-image bien-sans-photo', 'Photo disponible sur iad'));
    }

    const content = element('div', 'bien-content');
    const tags = element('div', 'bien-tags');
    [item.offre, ...(item.tags || [])].forEach(label => tags.append(element('span', 'bien-tag', label)));
    content.append(tags);
    content.append(element('p', 'bien-prix', displayPrice));
    content.append(element('p', 'bien-charge', item.charges || 'Prix affiché sur iad'));
    const fees = item.honoraires || item.fees;
    if (typeof fees === 'string' && fees.trim()) content.append(element('p','bien-charge',fees));
    if (item.dpe) content.append(element('p','bien-charge','DPE '+item.dpe));
    content.append(element('h3', '', item.title));
    content.append(element('p', 'bien-details', (item.details || []).join(' · ')));

    const action = element('span', 'bien-lien', 'Voir l’annonce sur iad ');
    const arrow = element('span', 'iad-arrow', '↗︎');
    arrow.setAttribute('aria-hidden', 'true');
    action.append(arrow);
    content.append(action);
    link.append(content);
    article.append(link);
    return article;
  }

  function render(focusIndex) {
    if (!items) return;
    const matches = items.filter(item =>
      (!town.value || item.ville === town.value) &&
      (!type.value || item.type === type.value) &&
      (!offer.value || item.offre === offer.value) &&
      (!budget?.value || Number(item.price.replace(/[^0-9]/g,'')) <= Number(budget.value)) &&
      (!bedrooms?.value || Number((item.details||[]).join(' ').match(/(\d+) chambre/)?.[1]||0) >= Number(bedrooms.value)) &&
      (!neuf?.value || (item.tags||[]).includes('Neuf'))
    );
    if (sort?.value) {
      const price = item => Number(item.price.replace(/[^0-9]/g, ''));
      matches.sort((a,b) => Number(sort.value) * (price(a) - price(b)));
    }
    const visible = matches.slice(0, limit);
    const fragment = document.createDocumentFragment();
    visible.forEach(item => fragment.append(createCard(item)));
    grid.replaceChildren(fragment);
    count.textContent = matches.length
      ? `${matches.length} bien${matches.length > 1 ? 's' : ''} · ${visible.length} affiché${visible.length > 1 ? 's' : ''}`
      : 'Aucun bien ne correspond à ces critères. Essayez une autre commune ou un autre type de bien.';
    const remaining = matches.length - visible.length;
    more.hidden = preview || remaining === 0;
    if (!preview) {
      const suffix = remaining === 1 ? more.dataset.one : more.dataset.many;
      more.textContent = remaining ? `${moreLabel} (${remaining} ${suffix})` : moreLabel;
    }
    if (Number.isInteger(focusIndex)) {
      const next = grid.children[focusIndex];
      if (next) next.querySelector('a').focus({preventScroll:true});
    }
  }

  async function ensureCatalogue() {
    if (items) return true;
    if (loading) return loading;
    root.setAttribute('aria-busy', 'true');
    loading = fetch('/annonces-iad.json', {credentials:'same-origin', cache:'no-store'})
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(data => {
        if (!Array.isArray(data.items)) throw new Error('Catalogue invalide');
        const baseItems = data.items
          .filter(item => !catalogueCorrections.excludedRefs.has(getReference(item)))
          .map(applyCatalogueCorrections);
        const existingRefs = new Set(baseItems.map(getReference));
        const additionalItems = catalogueCorrections.additionalItems
          .filter(item => !existingRefs.has(getReference(item)))
          .map(applyCatalogueCorrections);
        const firstNonPrestige = baseItems.findIndex(item => !(item.tags || []).includes('Prestige'));
        const insertionIndex = firstNonPrestige === -1 ? baseItems.length : firstNonPrestige;
        items = sortByChronology([
          ...baseItems.slice(0, insertionIndex),
          ...additionalItems,
          ...baseItems.slice(insertionIndex)
        ]);
        syncFilters();
        syncSource(catalogueCorrections.updated || data.updated);
        render();
        return true;
      })
      .catch(() => {
        count.textContent = 'Les premières annonces restent disponibles. Pour consulter tout le catalogue, utilisez le lien vers iad ci-dessous.';
        return false;
      })
      .finally(() => root.removeAttribute('aria-busy'));
    return loading;
  }

  [town, type, offer, budget, bedrooms, neuf, sort].filter(Boolean).forEach(input => input.addEventListener('change', async () => {
    limit = pageSize;
    if (await ensureCatalogue()) render();
  }));

  more.addEventListener('click', async () => {
    if (!await ensureCatalogue()) return;
    const previousCount = grid.children.length;
    limit += 9;
    render(previousCount);
  });

  reset.addEventListener('click', async () => {
    clearFilters();
    if (await ensureCatalogue()) render();
  });

  root.querySelector('.biens-filtres').hidden = preview;

  // Refresh the catalogue on every visit, after the first screen is painted.
  // User interaction still calls ensureCatalogue immediately.
  const refresh = () => requestAnimationFrame(() => setTimeout(ensureCatalogue, 0));
  if (document.readyState !== 'loading') refresh();
  else document.addEventListener('DOMContentLoaded', refresh, { once: true });
})();