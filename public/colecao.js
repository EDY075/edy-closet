(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const all=s=>Array.from(document.querySelectorAll(s));
  const items=catalog.products;
  const modal=$('dialog');
  const prices=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  let face='back',tone='original',index=0;
  const active=new Set();
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const el=entry.target;
      if(entry.isIntersecting){
        active.add(el);
        render(el,items[Number(el.dataset.idx)]);
      } else if(active.delete(el)) el.replaceChildren();
    }
  },{rootMargin:'350px 0px'});
  function render(el,p,animate=false){
    const white=tone==='off-white';
    el.classList.toggle('art',face==='art');
    el.classList.toggle('white',white);
    if(face==='art'){
      el.innerHTML='<svg class="poster" aria-hidden="true" viewBox="0 0 300 377">'+store.plate(p,white)+'</svg>';
      return;
    }
    const id=p.id==='green' && face==='front'?'black':p.id;
    const filter=white?store.colorFilter(p,4,face==='back'):face==='front'?store.baseFilter(p):'none';
    const cloth=document.createElement('span');
    cloth.className='garment cabide';
    store.pinHanger(cloth,id,face);
    cloth.style.setProperty('--ink',filter==='none'?'brightness(1)':filter);
    if(filter!=='none')cloth.style.setProperty('--ink-bone',filter);
    const photo=new Image();
    photo.alt='';
    photo.src='./assets/garments/'+id+'_'+face+'.webp';
    photo.style.clipPath=store.collar(id,face);
    cloth.append(photo);
    if(filter!=='none') {
      const wood=photo.cloneNode();
      wood.style.cssText='position:absolute;inset:0;filter:none;clip-path:'+store.hangerClip(id,face==='back');
      cloth.append(wood);
    }
    cloth.insertAdjacentHTML('beforeend',store.print(p,face,white?'Off-white':'Original'));
    store.applyFabric?.(cloth,p,face,white?'Off-white':'Original');
    store.revealColor(el,cloth,animate);
  }
  function modalView(animate=false){
    const p=items[index];
    $('#poster-title').textContent=p.name;
    $('#amount').textContent=prices.format(p.price);
    $('.go').href='index.html?simbolo='+store.logo+'#'+new URLSearchParams({cor:tone,estampa:p.art,face});
    render($('.stage'),p,animate);
  }
  function selectLogo(n){
    face='front';
    store.useLogo(n);
    $('#logos').open=false;
    $('summary').focus({preventScroll:true});
  }
  window.addEventListener('logochange',()=>{refreshLogo();update()});
  function refreshLogo(){
    const logo=logos[store.logo-1];
    $('#chosen').src=store.logoURL();
    $('#symbol-name').textContent=logo.name;
    $('#download').href=store.logoURL();
    all('.mark').forEach((el,i)=>el.setAttribute('aria-pressed',String(i+1===store.logo)));
  }
  function update(animate=false){
    all('[data-side]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.side===face)));
    all('[data-color]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.color===tone)));
    if(modal.open) return modalView(animate);
    for (const el of active) render(el,items[+el.dataset.idx],animate);
  }
  logos.forEach((l,i)=>{
    const el=document.createElement('button');
    el.className='mark';
    el.innerHTML=l.svg;
    el.setAttribute('aria-label',l.name);
    el.onclick=()=>selectLogo(i+1);
    $('.marks').append(el);
  });
  items.forEach((p,i)=>{
    const f=document.createElement('figure');
    f.innerHTML='<button class="photo"></button><figcaption><b></b><span></span></figcaption>';
    f.querySelector('b').textContent=p.name;
    f.querySelector('span').textContent=prices.format(p.price);
    const button=f.querySelector('button');
    button.dataset.idx=i;
    button.setAttribute('aria-label','Ampliar '+p.name);
    button.onclick=()=>{
      index=i;
      try {
        const busca=$('#buscar').value;
        history.replaceState({busca},'');
        history.pushState({ampliada:true,busca},'','#ampliada');
      } catch {}
      modal.showModal();
      modal.focus({preventScroll:true});
      modalView();
      modal.scrollTop=0;
    };
    $('.pieces').append(f);
    observer.observe(button);
  });
  all('[data-side]').forEach(el=>el.onclick=()=>{if(face!==el.dataset.side){face=el.dataset.side;update()}});
  all('[data-color]').forEach(el=>el.onclick=e=>{
    if(tone===el.dataset.color) return;
    tone=el.dataset.color;
    update(e.detail>0);
  });
  const normalize=str=>str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function search(){
    const q=normalize($('#buscar').value.trim());
    all('figure').forEach((f,i)=>f.hidden=!normalize(items[i].name+' '+items[i].code+' '+items[i].art).includes(q));
    const count=all('figure:not([hidden])').length;
    $('#empty').hidden=count!==0;
    $('#count').textContent=count+(count===1?' peça':' peças');
  }
  $('#buscar').oninput=search;
  $('#reset').onclick=()=>{$('#buscar').value='';search()};
  function shift(delta){
    const visible=all('figure:not([hidden]) .photo').map(el=>+el.dataset.idx);
    index=visible[(visible.indexOf(index)+delta+visible.length)%visible.length];
    modalView();
  }
  $('#prev').onclick=()=>shift(-1);
  $('#next').onclick=()=>shift(1);
  modal.onkeydown=e=>{
    if(e.key==='ArrowLeft')shift(-1);
    if(e.key==='ArrowRight')shift(1);
  };
  $('#close').onclick=()=>modal.close();
  modal.onclose=()=>{
    if(history.state?.ampliada)history.back();
    $('.stage').replaceChildren();
    update();
  };
  window.addEventListener('popstate',()=>{if(modal.open&&!history.state?.ampliada)modal.close()});
  window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{
    if(typeof history.state?.busca==='string')$('#buscar').value=history.state.busca;
    search();
  }));
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  const stage=$('.stage');
  let start;
  stage.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return;
    start={x:e.clientX,y:e.clientY};
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointercancel=()=>{start=null};
  stage.onpointerup=e=>{
    if(!start||!e.isPrimary)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(Math.abs(dx)>Math.max(32,Math.abs(dy)*1.25))shift(dx<0?1:-1);
    start=null;
  };
  document.addEventListener('click',e=>{if(!e.target.closest('#logos'))$('#logos').open=false});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#logos').open=false});
  if(location.hash==='#logos')$('#logos').open=true;
  if(location.hash==='#buscar') $('#buscar').focus();
  search();
  refreshLogo();
  update();
})();
