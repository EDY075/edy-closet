(() => {
  'use strict';
  const {products, brand, currency, locale, fabrics} = catalog;
  for (const p of products) p.description ??= fabrics[p.fabric || 'fleece'];
  const bag = [];
  const layout=new URLSearchParams(location.search).get('visual');
  const preview=/^[1-5]$/.test(layout)?layout:null;
  const bagKey=preview?'edy.sacola.previa':'edy.sacola.1';
  const colors = ['Original','Cobalto','Tangerina','Fúcsia','Off-white'];
  function saveBag() {
    try {
      const data = bag.map(({product,size,color,qty,logo})=>[product.art,size,color,qty,logo]);
      sessionStorage.setItem(bagKey,JSON.stringify(data));
    } catch { /* A sacola em memória continua disponível. */ }
  }
  function restoreBag() {
    let data;
    try { data = JSON.parse(sessionStorage.getItem(bagKey) || '[]'); } catch { return; }
    if (!Array.isArray(data)) return;
    bag.length = 0;
    for (const entry of data) {
      if (!Array.isArray(entry)) continue;
      const [art,size,color,qty,logo] = entry;
      const product = products.find(p=>p.art===art);
      if (!product || !['P','M','G','GG'].includes(size) || !colors.includes(color) ||
          !Number.isSafeInteger(qty) || qty<1 || !Number.isInteger(logo) || logo<1 || logo>5) continue;
      bag.push({product,size,color,qty,logo,filter:store.colorFilter(product,colors.indexOf(color))});
    }
    updateBag();
  }
  const moneyFormat = new Intl.NumberFormat(locale, {style: 'currency', currency});
  const icons = {
    search: '<circle cx="10" cy="10" r="6"/><path d="m14.4 14.4 5.9 5.9"/>',
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
    bag: '<rect x="4.5" y="7" width="15" height="15" rx="1.3"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    close: '<path d="M6 6 18 18M18 6 6 18"/>',
    arrow: '<path d="M5 12H19M12 5l7 7-7 7"/>',
    back: '<path d="M19 12H5m7 7-7-7 7-7"/>',
    heart: '<path d="M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12Z"/>',
    plus: '<path d="M5 12H19M12 5V19"/>',
    minus: '<path d="M5 12H19"/>',
    check: '<path d="m4 12 6 6L20 6"/>'
  };
  function icon(name, size = 22) {
    return `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name] || ''}</svg>`;
  }

  // O eixo do trilho fica a 15 px da borda superior do SVG.
  function rod() {
    const lines = [[0,5.5,'#857f78'],[-0.7,4,'#d7d4cf'],[-1,1.6,'#fffdfa'],[1.2,1.4,'#9c9892']];
    return `<svg width="100%" height="30" viewBox="0 0 390 30" preserveAspectRatio="none" aria-hidden="true" fill="none" style="overflow:visible;filter:drop-shadow(4px 8px 5px #291c1129)">${lines.map(([y,w,c]) =>
      `<path d="M-1 1Q195 29 391 1" transform="translate(0 ${y})" stroke-width="${w}" stroke="${c}"/>`).join('')}</svg>`;
  }
  function hook(length = 47) {
    return `<svg width="22" height="75" aria-hidden="true" viewBox="0 0 22 75" fill="none" style="overflow:visible;filter:drop-shadow(2px 3px 2px #22180840)">
      <path d="M11 ${length}V16a5.3 5.3 0 1 1 8.9 4.2" stroke="#88847e" stroke-linecap="round" stroke-width="1.9"/>
      <path d="M10.5 ${length}V16a5.3 5.3 0 1 1 8.9 4" stroke="#e1ded9" stroke-width=".8"/></svg>`;
  }
  const bagButton = document.querySelector('#bag');
  function updateBag() {
    const count = bag.reduce((n, item) => n + item.qty, 0);
    bagButton.innerHTML = icon('bag',18) + (count ? `<small>${count}</small>` : '');
    bagButton.setAttribute('aria-label', 'Sua sacola, ' + count);
    window.dispatchEvent(new CustomEvent('bagchange', {detail:count}));
  }
  function add(product, size, color = 'Original', filter = '') {
    const logo = store.logo;
    const item = bag.find(i => i.product.art === product.art && i.size === size && i.color === color && i.logo===logo);
    if (item) item.qty++;
    else bag.push({product, size, color, filter, logo, qty: 1});
    saveBag();
    updateBag();
  }
  function change(index, delta) {
    if (!bag[index]) return;
    bag[index].qty += delta;
    if (bag[index].qty <= 0) bag.splice(index, 1);
    saveBag();
    updateBag();
  }
  let lastFocus;
  window.store = {
    brand, products, bag, icon, rod, hook, add, change, preview,
    image: (product, view='front') => './assets/garments/' + (product.id === 'green' && view === 'front' ? 'black' : product.id) + '_' + view + '.webp',
    baseFilter: product => product.id === 'green' ? 'url(#mata)' : 'none',
    money: value => moneyFormat.format(value),
    clear() { bag.length = 0; saveBag(); updateBag(); },
    openDetail(product, options) {
      lastFocus = document.activeElement;
      document.querySelector('#showroom').inert = true;
      window.showDetail(product, options);
    },
    closeDetail() {
      if (history.state?.produto) history.back();
      else if (location.hash.includes('estampa=') || location.search.includes('estampa=')) {
        const clean=new URL(location.href);
        clean.hash='';
        for (const key of ['estampa','face','cor']) clean.searchParams.delete(key);
        try { history.replaceState(null,'',clean); } catch {}
      }
      window.hideDetail();
      document.querySelector('#showroom').inert = false;
      lastFocus?.focus({preventScroll:true});
    }
  };
  document.addEventListener('DOMContentLoaded',restoreBag,{once:true});
  window.addEventListener('pageshow',e=>{if(e.persisted)restoreBag()});
  updateBag();
})();
