(() => {
  'use strict';
  const preview=store.preview;
  const visual=preview||'3';
  const sizeLabels=['P','M','G','GG'];
  const tones=['original','cobalto','tangerina','fucsia','off-white'];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  store.lightStage=(panel,index,animate)=>{
    if(visual!=='3')return;
    const stage=panel.querySelector('.dt-stage');
    const tone=tones[index];
    let light=stage.querySelector('.pv-light');
    if(!light){
      light=document.createElement('div');
      light.className='pv-light';
      light.setAttribute('aria-hidden','true');
      stage.prepend(light);
    }
    if(light.lastElementChild?.dataset.tone===tone)return;
    panel.dataset.tone=tone;
    const next=document.createElement('span');
    next.dataset.tone=tone;
    if(!animate || reduced.matches || !light.firstChild || !next.animate){
      light.replaceChildren(next);
      return;
    }
    // Uma troca rápida conserva apenas o fundo mais recente sob a nova cor.
    const previous=light.lastElementChild;
    previous.getAnimations().forEach(effect=>effect.cancel());
    light.replaceChildren(previous,next);
    const fade=next.animate([{opacity:0},{opacity:1}],{duration:480,easing:'cubic-bezier(.28,.55,.36,1)'});
    fade.onfinish=()=>previous.remove();
  };
  store.layoutDetail=(panel,product,initial)=>{
    const at=name=>panel.querySelector('.dt-'+name);
    const make=(tag,cls,text)=>{
      const el=document.createElement(tag);
      el.className=cls;
      if(text)el.textContent=text;
      return el;
    };
    panel.dataset.visual=visual;
    const stage=at('stage'),info=at('info');
    stage.dataset.fabric=product.id;
    const title=at('title'),name=at('name'),price=at('price');
    const hint=at('hint'),palette=at('palette'),sizes=at('sizes'),label=at('label');
    const [type,...rest]=product.name.split(' ');
    const shortName=rest.join(' ');
    if(preview){
      at('dismiss').innerHTML=store.icon('back',20)+'Opções';
      at('dismiss').setAttribute('aria-label','Voltar às cinco opções');
      at('dismiss').onclick=()=>location.assign('opcoes.html?peca='+product.art+'#visual-'+visual);
    }
    const brand=make('div','pv-brand');
    brand.innerHTML='<span></span> EDY CLOSET';
    at('mark').replaceWith(brand);
    const cloth=product.fabric==='jersey'?'Camiseta oversized':type;
    const category=make('div','pv-category',cloth);
    name.textContent=shortName;
    name.setAttribute('aria-label',product.name);
    title.before(category);
    const colors=make('div','pv-colors');
    const colorLabel=make('div','pv-color-label','Cor');
    colorLabel.append(at('color'));
    colors.append(colorLabel,palette);
    label.before(colors);
    const switcher=make('div','pv-switch');
    switcher.append(hint);
    stage.append(switcher);
    const more=make('details','pv-more');
    const summary=make('summary','','Sobre a peça');
    more.append(summary,at('description'));
    info.append(more);
    if(visual==='2'){
      category.textContent='Algodão · 260 g/m²';
      if(product.fabric!=='jersey')category.textContent='Felpado · 480 g/m²';
      name.textContent=product.name;
      title.after(price);
      sizes.after(at('measure'));
    }
    if(visual==='3'){
      const ns='http://www.w3.org/2000/svg';
      const word=document.createElementNS(ns,'svg');
      word.setAttribute('class','pv-word');
      word.setAttribute('aria-hidden','true');
      word.setAttribute('viewBox','0 0 600 100');
      word.setAttribute('preserveAspectRatio','none');
      word.style.setProperty('--letters',shortName.length);
      const text=document.createElementNS(ns,'text');
      text.setAttribute('y','94');
      text.setAttribute('textLength','600');
      text.setAttribute('lengthAdjust','spacingAndGlyphs');
      text.textContent=shortName.toLocaleUpperCase('pt-BR');
      word.append(text);
      stage.prepend(word);
      name.style.setProperty('--name-count',Math.max(8,shortName.length));
      category.textContent=cloth+'  /  '+(product.fabric==='jersey'?'260':'480')+' g/m²';
      const code=make('span','pv-code',product.code);
      stage.append(code);
      sizes.after(at('measure'));
    }
    if(visual==='4'){
      name.textContent=product.name;
      category.remove();
      const cols=['Tamanho','Peito','Comprimento'];
      const measure=at('measure');
      measure.hidden=true;
      label.replaceChildren(...cols.map(c=>make('span','',c)),measure);
      [...sizes.children].forEach((btn,i)=>{
        btn.replaceChildren(make('b','',sizeLabels[i]),make('span','',54+i*3+' cm'),make('span','',68+i*2+' cm'));
        btn.setAttribute('aria-label',sizeLabels[i]+', peito '+(54+i*3)+' cm, comprimento '+(68+i*2)+' cm');
      });
    }
    if(visual==='5'){
      const zoom=make('button','pv-zoom','Ver estampa');
      zoom.type='button';
      zoom.insertAdjacentHTML('afterbegin',store.icon('search',17));
      switcher.append(zoom);
      const modal=make('dialog','pv-zoom-view');
      modal.setAttribute('aria-label','Estampa de '+product.name);
      const close=make('button','pv-close','Fechar');
      close.insertAdjacentHTML('beforeend',store.icon('close',19));
      close.onclick=()=>modal.close();
      modal.append(close);
      const art=new Image();
      art.alt='Estampa '+shortName;
      modal.append(art);
      panel.append(modal);
      modal.onkeydown=e=>e.stopPropagation();
      modal.onclick=e=>{if(e.target===modal)modal.close()};
      zoom.onclick=()=>{
        const color=at('color').textContent;
        const print=make('div','');
        print.innerHTML=store.print(product,'back',color);
        art.src=print.querySelector('img').src;
        modal.classList.toggle('pale',art.src.includes('-claro.'));
        modal.showModal();
      };
      category.textContent=cloth+' · '+(product.fabric==='jersey'?'Algodão':'Felpado');
      title.before(colors);
      const bar=make('div','pv-buy');
      bar.append(price,at('add'));
      more.before(bar);
    }
    return preview && product.art==='lobo'?3:initial;
  };
})();
