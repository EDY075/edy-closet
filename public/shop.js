(() => {
  'use strict';
  const overlay = document.getElementById('overlay');
  const store = window.store;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const removeIcon = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>';
  let previousFocus, background;

  function updateTotals() {
    const count = store.bag.reduce((n, item) => n + item.qty, 0);
    const amount = store.bag.reduce((n, item) => n + item.qty * item.product.price, 0);
    overlay.querySelector('.shop-heading span').textContent = count + (count === 1 ? ' peça' : ' peças');
    overlay.querySelector('.shop-total strong').textContent = store.money(amount);
    overlay.querySelector('.shop-checkout').disabled = !count;
    overlay.querySelector('.shop-bottom').hidden = !count;
  }

  function renderBag() {
    updateTotals();
    const items = overlay.querySelector('.shop-items');
    if (!store.bag.length) {
      items.innerHTML = '<li class="shop-empty">Sua sacola está vazia.<button type="button">Voltar à loja</button></li>';
      items.querySelector('button').onclick = closeShop;
      return;
    }
    const rows = document.createDocumentFragment();
    store.bag.forEach(({product, color, size, filter, logo = store.logo}, index) => {
      const row = document.createElement('li');
      row.className = 'shop-item';
      row.innerHTML = `
        <span class="shop-photo"><span class="cabide"><img alt="">${store.print(product, 'front', color, logo)}</span></span>
        <span class="shop-description"><strong></strong><span></span></span>
        <button class="shop-remove" type="button">${removeIcon}</button>
        <span class="shop-counter" role="group">
          <button class="shop-less" type="button">${store.icon('minus', 18)}</button>
          <span class="shop-qty"></span>
          <button class="shop-more" type="button">${store.icon('plus', 18)}</button>
        </span>
        <span class="shop-price"></span>`;
      const photo = row.querySelector('img');
      store.pinHanger(photo.parentElement, product.id, 'front');
      photo.src = store.image(product, 'front');
      photo.style.filter = filter || 'none';
      photo.style.clipPath = store.collar(product.id, 'front');
      if (filter && filter !== 'none') {
        const wood = photo.cloneNode();
        wood.style.cssText = 'position:absolute;inset:0;clip-path:' + store.hangerClip(product.id, false);
        photo.after(wood);
      }
      const mark = logo !== catalog.logo ? window.logos[logo - 1]?.name : '';
      const description = `${product.name}, cor ${color}, tamanho ${size}` + (mark ? ', ' + mark : '');
      row.querySelector('strong').textContent = product.name;
      row.querySelector('.shop-description span').textContent = `${color} · Tam.\u00a0${size}` + (mark ? ' · ' + mark : '');
      row.querySelector('.shop-counter').setAttribute('aria-label', 'Quantidade de ' + description);
      const less = row.querySelector('.shop-less');
      const more = row.querySelector('.shop-more');
      const remove = row.querySelector('.shop-remove');
      less.setAttribute('aria-label', 'Diminuir quantidade de ' + description);
      more.setAttribute('aria-label', 'Aumentar quantidade de ' + description);
      remove.setAttribute('aria-label', 'Remover ' + description);
      // Mantém o foco e a rolagem da lista durante os ajustes.
      const setQuantity = delta => {
        if (delta) {
          store.change(index, delta);
          updateTotals();
        }
        const qty = store.bag[index].qty;
        if (qty === 1 && less === document.activeElement) more.focus({preventScroll: true});
        less.disabled = qty === 1;
        row.querySelector('.shop-qty').textContent = qty;
        row.querySelector('.shop-price').textContent = store.money(qty * product.price);
      };
      setQuantity(0);
      less.onclick = () => setQuantity(-1);
      more.onclick = () => setQuantity(1);
      remove.onclick = () => {
        const item = store.bag[index];
        if (!row.isConnected || !item) return;
        const count = item.qty + (item.qty === 1 ? ' peça' : ' peças');
        if (!window.confirm('Remover da sacola?\n\n' + description + '\n' + count)) return;
        store.change(index, -item.qty);
        renderBag();
        const buttons = overlay.querySelectorAll('.shop-remove');
        (buttons[index] || buttons[buttons.length - 1] || overlay.querySelector('.shop-empty button')).focus({preventScroll: true});
      };
      rows.appendChild(row);
    });
    items.replaceChildren(rows);
  }

  function closeShop() {
    const backdrop = overlay.querySelector('.shop-backdrop');
    if (!backdrop || backdrop.inert) return;
    if(history.state?.sacola) history.back();
    const finish = () => {
      overlay.replaceChildren();
      if (background) background.inert = false;
      if (previousFocus?.isConnected) previousFocus.focus({preventScroll: true});
      previousFocus = background = null;
    };
    if (reduced.matches || !backdrop.animate) return finish();
    backdrop.inert = true;
    const options = {duration: 170, easing: 'cubic-bezier(.4,0,.7,.3)', fill: 'forwards'};
    backdrop.animate({backgroundColor: 'transparent'}, options);
    backdrop.querySelector('.shop-sheet').animate({transform: 'translateY(100%)'}, options)
      .finished.then(finish, finish);
  }

  function openShop(view) {
    if (view !== 'bag' || overlay.firstElementChild) return;
    if(!history.state?.sacola){
      try { history.pushState({...history.state,sacola:true},''); } catch {}
    }
    previousFocus = document.activeElement;
    background = document.querySelector('#detail:not(:empty)') || document.querySelector('#showroom');
    if (background?.inert) background = null;
    if (background) background.inert = true;
    overlay.innerHTML = `
      <div class="shop-backdrop">
        <section class="shop-sheet" role="dialog" aria-modal="true" aria-labelledby="shop-title" tabindex="-1">
          <div class="shop-heading">
            <h2 id="shop-title">Sua sacola</h2><span aria-live="polite"></span>
            <button type="button" class="shop-grip" aria-label="Fechar sacola">${store.icon('close', 22)}</button>
          </div>
          <ul class="shop-items"></ul>
          <div class="shop-bottom">
            <div class="shop-total"><span>Total</span><strong aria-live="polite" aria-atomic="true"></strong></div>
            <button type="button" class="shop-checkout">Continuar comprando</button>
            <p>Loja em demonstração. Nenhum pedido será enviado.</p>
          </div>
        </section>
      </div>`;
    renderBag();
    const backdrop = overlay.querySelector('.shop-backdrop');
    const sheet = overlay.querySelector('.shop-sheet');
    const heading = sheet.querySelector('.shop-heading');
    backdrop.onclick = event => { if (event.target === backdrop) closeShop(); };
    sheet.querySelector('.shop-grip').onclick = closeShop;
    sheet.querySelector('.shop-checkout').onclick = closeShop;
    sheet.onkeydown = event => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeShop();
      } else if (event.key === 'Tab') {
        const buttons = [...sheet.querySelectorAll('button:enabled')];
        const current = buttons.indexOf(document.activeElement);
        const next = current < 0 ? (event.shiftKey ? buttons.length - 1 : 0)
          : (current + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
        buttons[next].focus();
        event.preventDefault();
      }
    };
    let drag;
    heading.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
      drag = {id:event.pointerId, y:event.clientY};
      heading.setPointerCapture(event.pointerId);
    };
    heading.onpointermove = event => {
      if (drag?.id !== event.pointerId || reduced.matches) return;
      sheet.style.transform = 'translateY(' + Math.max(0, event.clientY - drag.y) + 'px)';
    };
    heading.onpointerup = heading.onpointercancel = heading.onlostpointercapture = event => {
      if (drag?.id !== event.pointerId) return;
      const dismissed = event.type === 'pointerup' && event.clientY - drag.y > 58;
      drag = null;
      if (dismissed) return closeShop();
      const start = sheet.style.transform;
      sheet.style.transform = '';
      if (start && !reduced.matches) sheet.animate([{transform:start}, {transform:'none'}], {duration:160,easing:'cubic-bezier(.2,.75,.25,1)'});
    };
    sheet.focus({preventScroll: true});
  }

  window.openShop = openShop;
  window.closeShop = closeShop;
})();
