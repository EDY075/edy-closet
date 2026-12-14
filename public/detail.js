(() => {
  'use strict';
  const {store, catalog} = window;
  const panel = document.getElementById('detail');
  const palette = ['Original', 'Cobalto', 'Tangerina', 'Fúcsia', 'Off-white'];
  const dyes = [null, [47, 92, 241], [247, 115, 20], [231, 50, 124], [247, 244, 235]];
  const pigments = [null, [46, 92, 243], [251, 115, 25], [232, 50, 129], [237, 233, 224]];
  const sizes = ['P', 'M', 'G', 'GG'];
  const flat = ['cream', 'tee', 'sage', 'bonetee'];
  const tones = {black:41, grey:193, navyzip:39, green:43, cream:216,
    burgundy:37, tee:64, sage:131, brown:49, bonetee:231};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let release;

  // Cada matriz desloca a luminância do tecido mantendo a textura.
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('aria-hidden', 'true');
  defs.setAttribute('width', '0');
  defs.setAttribute('height', '0');
  defs.style.position = 'absolute';
  function dyeFilter(product, index, back = false) {
    if (!index) return back ? 'none' : store.baseFilter(product);
    const key = 'dye-' + store.products.indexOf(product) + '-' + index + (back ? '-back' : '');
    if (!document.getElementById(key)) {
      const level = product.id === 'green' && !back ? tones.black : tones[product.id] || 128;
      const factor = (level < 100 ? 2 : 1) / 192;
      const row = [.3*factor*255, .59*factor*255, .11*factor*255, 0, .5-level*factor].join(' ');
      const channels = pigments[index].map((v,i) => {
        // A curva clara recupera as dobras e comprime o brilho das costuras.
        const white = palette[index] === 'Off-white';
        const shadows = white ? [.40, .53, .72, .90, 1] : [.48, .59, .71, .86, 1];
        const values = shadows.map(x => x*v/255);
        const highlights = white ? [9, 13, 16, 18] : [24,35,43,50].map(d => d*(1.45-v/240));
        for (const d of highlights) values.push(Math.min(1, (v+d)/255));
        return `<feFunc${'RGB'[i]} type="table" tableValues="${values.join(' ')}"/>`;
      });
      defs.insertAdjacentHTML('beforeend', `<filter id="${key}" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values="${row} ${row} ${row} 0 0 0 1 0"/>
        <feComponentTransfer>${channels.join('')}</feComponentTransfer>
      </filter>`);
    }
    return 'url(#' + key + ')';
  }
  // O ganho é menor quando há dois ou mais pixels físicos por pixel CSS.
  const sharpness = [0.19, 0.03, 0.15, 0.11, 0.09];
  defs.innerHTML = sharpness.map((value, i) => {
    const k = devicePixelRatio >= 1.5 ? [0.18, 0.02, 0.10, 0.02, 0.08][i] : value;
    const kernel = [0,-k,0,-k,1+4*k,-k,0,-k,0].join(' ');
    return `<filter id="dt-texture-${i}" color-interpolation-filters="sRGB">
      <feConvolveMatrix order="3" kernelMatrix="${kernel}" preserveAlpha="true"/>
    </filter>`;
  }).join('');
  document.body.append(defs);

  // A madeira começa em alturas diferentes. A haste visível pertence ao varão.
  const woodTop = {bonetee:7.8, tee:8.2, cream:7.3, sage:7.9, brown:7.1};
  store.pinHanger = (el, id, view) => {
    const axis = id === 'bonetee' ? {front:48.4, back:49.9, side:50.7}[view] : 50.2;
    el.style.setProperty('--pin-x',axis+'%');
    el.style.setProperty('--pin-y',(woodTop[id] || 0)+'%');
    el.style.setProperty('--neck',store.collar(id,view));
  };
  // Limites opacos da camiseta clara nas fotos de 590 × 716 px.
  // Retira a sombra clara da foto sem apagar as costuras do tecido.
  const boneOutline = {
    back: [[590,0],[590,364],[567,374],[461,434],[460,454],[462,538],[460,686],
      [459,698],[445,700],[416,701],[393,700],[373,694],[363,691],[345,690],
      [325,692],[300,698],[266,701],[250,700],[216,692],[206,692],[181,698],
      [150,701],[131,699],[128,697],[128,648],[126,555],[128,481],[129,430],
      [119,433],[20,374],[0,366]],
    front: [[590,0],[590,361],[552,374],[456,427],[445,431],[445,470],[449,560],
      [448,690],[447,698],[432,700],[401,700],[386,698],[364,690],[347,691],[334,692],
      [314,691],[296,687],[277,687],[259,691],[234,695],[220,695],[194,692],
      [184,693],[164,697],[130,699],[114,698],[112,631],[112,542],[116,428],
      [106,425],[10,374],[0,365]],
    side: [[590,0],[590,649],[375,685],[353,695],[332,700],[300,709],[276,705],
      [240,698],[213,691],[202,684],[207,640],[219,481],[231,326],[0,290]]
  };
  const contours = Object.fromEntries(Object.entries(boneOutline).map(([view,points])=>
    [view,points.map(([x,y])=>(x/5.9).toFixed(3)+'% '+(y/7.16).toFixed(3)+'%').join(',')]));
  // O vão entre a madeira e a gola deve revelar o fundo.
  store.collar = (id,view) => {
    if (id !== 'cream' && id !== 'bonetee') return 'none';
    const outer=id==='bonetee' ? contours[view] : '100% 0%,100% 100%,0% 100%';
    if (view==='side') return id==='bonetee' ? 'polygon(0% 0%,'+outer+')' : 'none';
    const front = view === 'front';
    const x = id === 'bonetee' && front ? 48.35 : 50;
    const y = id === 'cream' ? 12 : 12.7;
    const edge = front ? 10.3 : 8.3;
    const base = front ? 4.9 : 3.9;
    return `polygon(0% 0%,${outer},0% 0%,${x}% ${y}%,${x-edge}% ${y+base-.55}%,${x}% ${y+base}%,${x+edge}% ${y+base-.55}%,${x}% ${y}%)`;
  };

  // As camadas anteriores terminam sob a nova cor, mesmo em toques consecutivos.
  store.revealColor = (container, next, animate) => {
    const previous = container.lastElementChild;
    if (!animate || !previous || reduced.matches || !next.animate) {
      container.replaceChildren(next);
      return;
    }
    previous.setAttribute('aria-hidden','true');
    container.append(next);
    const wave = next.animate([
      {clipPath:'circle(0% at 50% 56%)'},
      {clipPath:'circle(76% at 50% 56%)'}
    ], {duration:480, easing:'cubic-bezier(.28,.55,.36,1)'});
    function settle() {
      while (next.previousElementSibling) next.previousElementSibling.remove();
      reduced.removeEventListener('change', finish);
    }
    function finish() { if (reduced.matches) wave.finish(); }
    reduced.addEventListener('change', finish);
    wave.onfinish = wave.oncancel = settle;
  };

  // Contorno da madeira em coordenadas relativas ao arquivo de cada peça.
  function hanger(id, back) {
    if (flat.includes(id)) {
      const shift = id === 'bonetee' && !back ? -1.65 : 0;
      const yOffset = {cream:-.85, sage:-.1, tee:.2, bonetee:0}[id];
      const contour = back
        ? [[38,0],[62,0],[61,15.2],[59,16.1],[50,12.85],[41,16.1],[39,15.2]]
        : [[37,0],[63,0],[61.7,15],[60,16.9],[50,12.85],[40,16.9],[38.3,15]];
      return 'polygon(' + contour.map(([x,y]) => (x+shift) + '% ' + (y ? y+yOffset : 0) + '%').join(',') + ')';
    }
    if (back) {
      const bottom = {brown:11.6, green:4.4, black:7.2, burgundy:5.8, grey:6.2, navyzip:6.3}[id] ?? 6;
      return 'inset(0 41% ' + (100-bottom) + '% 41%)';
    }
    if (id === 'brown') return 'polygon(44% 0,56% 0,56% 10%,57% 11%,59% 13.3%,58% 14.5%,50% 11.7%,42% 15%,41% 13.5%,44% 10.6%)';
    if (id === 'burgundy') return 'polygon(42% 0,58% 0,58% 5.6%,60.4% 7.6%,59% 9.2%,50% 5.4%,41% 9.2%,39.5% 7.6%,42% 5.5%)';
    if (id === 'navyzip') return 'polygon(43% 0,57% 0,57% 5%,58.6% 7%,60% 7.9%,58.6% 9.6%,50% 5.6%,41.4% 9.6%,40% 7.9%,41.4% 7.2%,43% 5.6%)';
    return 'polygon(45% 0,55% 0,55% 4%,58% 6.8%,60.5% 8.3%,59% 9.5%,50% 5.5%,40.5% 9.6%,39% 8.3%,42% 6.7%,45% 3.6%)';
  }

  store.colorFilter = dyeFilter;
  store.hangerClip = hanger;

  window.showDetail = (product, options = {}) => {
    release?.();
    const tones=['original','cobalto','tangerina','fucsia','off-white'];
    let size=sizes.includes(options.size)?sizes.indexOf(options.size):1;
    let dye=Math.max(0,tones.indexOf(options.color)),back=options.face==='back';
    let animation, firstTimer, lastTimer;
    const at = name => panel.querySelector('.dt-' + name);
    const buttonText = store.icon('bag', 19) + 'Adicionar à sacola';
    const colors = dyes.map((rgb, i) => {
      const color = rgb ? 'rgb(' + rgb.join(',') + ')' : product.color;
      return `<button type="button" aria-label="${palette[i]}" style="--dye:${color}"><span></span></button>`;
    });
    panel.innerHTML = `
      <div class="dt-topbar" role="group" aria-labelledby="dt-product" tabindex="-1">
        <button type="button" class="dt-dismiss" aria-label="Voltar à arara">${store.icon('back',20)}Arara</button>
        <span class="dt-mark" role="img" aria-label="EDY CLOSET"></span>
        <button type="button" class="dt-bag" aria-label="Sua sacola">${store.icon('bag', 21)}<span></span></button>
      </div>
      <div class="dt-scroll">
        <div class="dt-body">
          <div class="dt-stage">
            <div class="dt-rod" aria-hidden="true">${store.rod()}</div>
            <div class="dt-hook" aria-hidden="true">${store.hook(50)}</div>
            <button type="button" class="dt-turn">
              <span class="dt-swing${flat.includes(product.id) ? ' dt-tee' : ''}">
                <span class="dt-scale">
                  <span class="dt-piece">
                    <span class="dt-shadow dt-shade"><span><img alt=""></span></span>
                    <span class="dt-shadow dt-contact"><span><img alt=""></span></span>
                    <span class="dt-layers"></span>
                    <img class="dt-wood" alt="" draggable="false">
                  </span>
                </span>
              </span>
            </button>
            <button type="button" class="dt-skip dt-prev" aria-label="Peça anterior"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 4l-8 8 8 8"/></svg></button>
            <button type="button" class="dt-skip dt-next" aria-label="Próxima peça"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 4l8 8-8 8"/></svg></button>
            <div class="dt-palette" role="group" aria-label="Cor">
              ${colors.join('')}
              <span class="dt-color" aria-live="polite"></span>
            </div>
          </div>
          <div class="dt-info">
            <button type="button" class="dt-hint">
              <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16.6C3 15.5 2 14.2 2 12c0-3.1 4.3-5.5 10-5.5s10 2.4 10 5.5-4.3 5.5-10 5.5h-2m3-3-3 3 3 3"/></svg>
              <span class="dt-face"></span>
            </button>
            <div class="dt-title">
              <h2 class="dt-name" id="dt-product"></h2>
              <div class="dt-price"></div>
            </div>
            <div class="dt-label">Tamanho<span class="dt-measure" aria-live="polite"></span></div>
            <div class="dt-sizes" role="group" aria-label="Tamanho">
              ${sizes.map(s => '<button type="button">' + s + '</button>').join('')}
            </div>
            <button class="dt-add" type="button" aria-live="polite">${buttonText}</button>
            <p class="dt-description"></p>
          </div>
        </div>
      </div>`;
    at('name').textContent = product.name;
    at('price').textContent = store.money(product.price);
    const description=product.description || catalog.fabrics[product.fabric || 'fleece'];
    at('description').textContent=description;
    at('dismiss').onclick = () => store.closeDetail();
    at('bag').onclick = () => window.openShop('bag');

    function updateBag() {
      const count = store.bag.reduce((total, item) => total + item.qty, 0);
      at('bag').querySelector('span').textContent = count || '';
      at('bag').setAttribute('aria-label', 'Sua sacola, ' + count);
    }
    function updateSize(i) {
      size = i;
      at('stage').classList.toggle('dt-wide',i===3);
      at('stage').style.setProperty('--size-step',i);
      const chest=54+i*3;
      at('scale').style.transform='scale('+(chest/57)+')';
      if(product.fabric==='jersey'){
        const art=store.backFit(product,i);
        at('piece').style.setProperty('--art-width',art.width+'%');
        at('piece').style.setProperty('--art-top',art.top+'%');
        at('description').textContent=description+' Estampa nas costas de aproximadamente '+art.print+' cm de largura.';
      }
      at('measure').textContent = `Peito ${chest} cm · Comprimento ${68+i*2} cm`;
      at('sizes').querySelectorAll('button').forEach((el,j) => el.setAttribute('aria-pressed', j === i));
    }
    function updateDye(i, animate = false) {
      if (animate && i === dye) return;
      dye = i;
      const view = back ? 'back' : 'front';
      const layer = document.createElement('span');
      layer.className = 'dt-fabric';
      layer.innerHTML = '<img class="dt-img" alt="" draggable="false"><span class="dt-art">' +
        store.print(product, view, palette[dye]) + '</span>';
      const img = layer.firstElementChild;
      img.src = store.image(product,view);
      at('palette').querySelectorAll('button').forEach((el,j) => el.setAttribute('aria-pressed', j === i));
      const color = dyeFilter(product, dye, back);
      const changed = color && color !== 'none';
      const light = !changed && product.id === 'bonetee' ? 'brightness(.87) contrast(1.32) ' :
        !changed && product.id === 'grey' ? 'brightness(1.009) ' : '';
      img.style.setProperty('--dye-filter',changed ? color : light || 'brightness(1)');
      img.style.filter = (changed ? color + ' ' : light) + 'url(#dt-texture-' + dye + ')';
      store.applyFabric?.(layer,product,view,palette[dye]);
      store.revealColor(at('layers'),layer,animate);
      if(at('stage').classList.contains('dz-active'))store.enlargePrint(layer,product);
      store.lightStage?.(panel,dye,animate);
      at('color').textContent = palette[i];
    }
    function updateFace() {
      const view = back ? 'back' : 'front';
      store.pinHanger(at('piece'),product.id,view);
      panel.querySelectorAll('.dt-shadow img, .dt-wood').forEach(el=>el.src=store.image(product,view));
      at('turn').setAttribute('aria-label', back ? 'Mostrar frente' : 'Mostrar costas');
      at('face').textContent = back ? 'Ver frente' : 'Ver costas';
      at('wood').style.clipPath = hanger(product.id, back);
      updateDye(dye);
    }

    async function turn(direction = 1) {
      if (animation) return;
      const piece = at('piece');
      if (!reduced.matches) {
        const edge = 'perspective(650px) rotateY(' + 90 * direction + 'deg)';
        animation = piece.animate([{transform:'none'}, {transform:edge}], {duration:190,easing:'ease-in',fill:'forwards'});
        try { await animation.finished; } catch { return; }
        animation.cancel();
      }
      back = !back;
      updateFace();
      if (!reduced.matches) {
        animation = piece.animate([{transform:'perspective(650px) rotateY(' + -90 * direction + 'deg)'}, {transform:'none'}], {duration:280,easing:'ease-out'});
        try { await animation.finished; } catch { return; }
      }
      animation = null;
    }

    at('palette').querySelectorAll('button').forEach((el, i) => el.onclick = event => updateDye(i, event.detail > 0));
    at('sizes').querySelectorAll('button').forEach((el, i) => el.onclick = () => updateSize(i));
    at('hint').onclick = () => turn();
    const step=direction=>{
      if(panel.inert || at('stage').classList.contains('dz-active') || panel.querySelector('dialog[open]'))return;
      const focus=document.activeElement;
      const control=focus===at('prev')?'prev':focus===at('next')?'next':null;
      store.stepDetail(product,direction,{size:sizes[size],color:tones[dye],face:back?'back':'front',control});
    };
    at('prev').onclick=()=>step(-1);
    at('next').onclick=()=>step(1);
    at('add').onclick = () => {
      const button = at('add');
      if (button.hasAttribute('aria-disabled')) return;
      button.setAttribute('aria-disabled','true');
      clearTimeout(lastTimer);
      store.add(product, sizes[size], palette[dye], dyeFilter(product, dye));
      button.innerHTML = store.icon('check', 18) + 'Adicionado à sacola';
      firstTimer = setTimeout(() => { button.removeAttribute('aria-disabled'); }, 500);
      lastTimer = setTimeout(() => {
        button.innerHTML = buttonText;
      }, 1200);
    };

    updateFace();
    if(store.layoutDetail)size=store.layoutDetail(panel,product,size);
    updateSize(size);
    const disposeZoom=store.bindZoom?.(panel,product);
    store.enterProduct(panel,options.source);
    updateBag();
    window.addEventListener('bagchange', updateBag);

    release = () => {
      window.removeEventListener('bagchange', updateBag);
      clearTimeout(firstTimer);
      clearTimeout(lastTimer);
      animation?.cancel();
      disposeZoom?.();
      release = null;
    };
    panel.onkeydown=event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||panel.querySelector('dialog[open]'))return;
      if(event.key==='Escape')store.closeDetail();
      if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
        event.preventDefault();
        if(!event.repeat)step(event.key==='ArrowRight'?1:-1);
      }
    };
    if(options.step && !reduced.matches && panel.animate){
      const offset=options.step*Math.min(at('stage').clientWidth*.25,175);
      for(const el of [at('turn'),at('hook'),panel.querySelector('.pv-word')]){
        el?.animate([{translate:offset+'px 0',opacity:0},{translate:'0px 0',opacity:getComputedStyle(el).opacity}],
          {duration:320,easing:'cubic-bezier(.19,.78,.24,1)'});
      }
    }
    at(options.control||'topbar').focus({preventScroll:true});
  };
  window.hideDetail = () => {
    release?.();
    store.leaveProduct(panel);
    panel.replaceChildren();
  };
})();
