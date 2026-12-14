(() => {
  'use strict';
  const clamp = (n,min,max) => Math.max(min,Math.min(n,max));
  const limit = 5;
  const desktop = matchMedia('(min-width:900px) and (min-height:540px)');
  const lens = '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>';

  // As curvas e a ilustração original só são pedidas ao ampliar as costas.
  let curves;
  function loadCurves(){
    if(window.gravuras)return Promise.resolve();
    if(!curves)curves=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='./gravuras.js';
      script.onload=resolve;
      script.onerror=()=>{curves=null;script.remove();reject()};
      document.head.append(script);
    });
    return curves;
  }
  store.enlargePrint=async(layer,product)=>{
    if(location.protocol==='file:'){
      if(!document.getElementById('mascaras-locais')){
        const sheet=document.createElement('link');
        sheet.id='mascaras-locais';
        sheet.rel='stylesheet';
        sheet.href='./assets/mascaras-locais.css';
        document.head.append(sheet);
      }
      layer.style.setProperty('--zoom-mask','none');
      layer.dataset.mask=layer.querySelector('.dt-img').src.split('/').pop();
    }
    const preview=layer.querySelector('img.ec-back');
    if(!preview || layer.querySelector('.ampliada'))return;
    const master=new Image();
    master.src='./assets/loja/'+product.art+'.webp';
    // A prévia permanece visível se os dados em alta não estiverem disponíveis.
    try{await Promise.all([loadCurves(),master.decode()])}catch{return}
    if(!layer.isConnected || layer.querySelector('.ampliada'))return;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const pale=preview.src.endsWith('-claro.webp');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 300 377');
    svg.style.cssText=preview.style.cssText;
    svg.innerHTML=store.plate(product,pale);
    svg.classList.add('ampliada');
    preview.after(svg);
    preview.classList.add('com-vetor');
  };

  store.bindZoom = (panel,product) => {
    const stage = panel.querySelector('.dt-stage');
    const turn = stage.querySelector('.dt-turn');
    const swing = stage.querySelector('.dt-swing');
    const piece = swing.querySelector('.dt-piece');
    const hint = panel.querySelector('.dt-hint');
    const turning = () => piece.getAnimations().find(a=>a.playState==='running' && !a.animationName);
    const touches = new Map();
    const toggle = document.createElement('button');
    const controls = document.createElement('div');
    toggle.className = 'dz-toggle';
    toggle.type = 'button';
    controls.className = 'dz-controls';
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','Ampliação');
    controls.innerHTML =
      '<button type="button" aria-label="Diminuir zoom">'+store.icon('minus',19)+'</button>'+
      '<button type="button" class="dz-reset" aria-label="Restaurar tamanho original"></button>'+
      '<button type="button" aria-label="Aumentar zoom">'+store.icon('plus',19)+'</button>';
    const [minus,reset,plus] = controls.children;
    stage.append(toggle,controls);
    let first, scale=1, x=0, y=0, frame, raster, timer;
    const center = () => {
      const r=stage.getBoundingClientRect();
      return {x:r.left+r.width/2, y:r.top+r.height/2};
    };
    function showControls(open) {
      stage.classList.toggle('dz-active',open);
      toggle.innerHTML=open?store.icon('close',22):lens;
      toggle.setAttribute('aria-label',open?'Fechar zoom':'Ampliar '+product.name);
      toggle.setAttribute('aria-expanded',String(open));
      controls.hidden=!open;
      if(open)turn.setAttribute('aria-label','Mover a peça ampliada');
    }
    showControls(false);

    function close() {
      if(!frame)return;
      clearTimeout(timer);
      if(controls.contains(document.activeElement))toggle.focus({preventScroll:true});
      frame=null;
      scale=1;
      swing.style.removeProperty('width');
      swing.style.removeProperty('transform');
      showControls(false);
      turn.setAttribute('aria-label',hint.textContent.trim());
    }

    // Mantém as bordas acessíveis sem perder a peça fora do enquadramento.
    function bound(offset,start,span,size) {
      const margin=Math.min(70,span*.18);
      return size<span-2*margin ? start+(span-size)/2 :
        clamp(offset,start+span-margin-size,start+margin);
    }
    function paint() {
      x=bound(x,frame.left,frame.width,scale*frame.w);
      y=bound(y,frame.top,frame.height,scale*frame.h);
      swing.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(scale/raster)+')';
      reset.textContent=Math.round(scale*100)+'%';
      plus.disabled=scale>=limit;
    }
    function zoom(value,point=center(),dx=0,dy=0) {
      value=clamp(value,1,limit);
      if(value<=1.01)return close();
      if(!frame){
        if(turning())return;
        const image=piece.getBoundingClientRect();
        if(!image.width || !image.height)return;
        const area=stage.getBoundingClientRect();
        x=image.left-area.left;
        y=image.top-area.top;
        frame={left:0,top:0,width:area.width,height:area.height,w:image.width,h:image.height};
        raster=1;
        swing.style.width=frame.w+'px';
        showControls(true);
        store.enlargePrint(piece.querySelector('.dt-fabric:last-child'),product);
      }
      const origin=stage.getBoundingClientRect();
      const px=point.x-origin.left, py=point.y-origin.top;
      x=px-(px-x)*value/scale+dx;
      y=py-(py-y)*value/scale+dy;
      scale=value;
      paint();
      // Recalcula os pixels da estampa no fim da pinça, sem refazer filtros a cada evento.
      clearTimeout(timer);
      timer=setTimeout(()=>{
        const maxWidth=Math.max(1200,3200/devicePixelRatio);
        raster=Math.min(scale,maxWidth/frame.w);
        swing.style.setProperty('--soften',Math.max(.35,frame.w*raster/730)+'px');
        swing.style.width=(frame.w*raster)+'px';
        paint();
      },130);
    }
    function inspect() {
      if(!toggle.isConnected || frame)return;
      // Durante a virada, a largura projetada pode chegar a zero.
      const animation=turning();
      if(animation)return animation.finished.then(inspect,()=>{});
      const target=piece.querySelector('.dt-fabric:last-child .dt-print') || piece;
      const rect=target.getBoundingClientRect(), c=center();
      const point={x:rect.left+rect.width/2,y:rect.top+rect.height/2};
      const factor=Math.min(stage.clientWidth*.81/rect.width,(stage.clientHeight-96)/rect.height);
      zoom(clamp(factor,2,4),point,c.x-point.x,c.y-point.y-24);
    }
    toggle.onclick=()=>frame?close():inspect();
    plus.onclick=()=>zoom(scale*1.35);
    minus.onclick=()=>zoom(scale/1.35);
    reset.onclick=close;
    turn.onclick=e=>{if(!e.detail && !frame)hint.click()};
    const pair=()=>{
      const [a,b]=touches.values();
      return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
    };
    turn.onpointerdown=e=>{
      if(e.button!==0 || touches.size>=2)return;
      const point={x:e.clientX,y:e.clientY};
      first=touches.size || frame?null:point;
      touches.set(e.pointerId,point);
      turn.setPointerCapture(e.pointerId);
    };
    turn.ontouchmove=e=>{
      if(!e.cancelable)return;
      // Evita que o navegador descarte o toque seguinte como parte do deslize.
      const finger=e.touches[0];
      const horizontal=first && finger && Math.abs(finger.clientX-first.x)>Math.max(10,Math.abs(finger.clientY-first.y)*1.4);
      if(e.touches.length>1 || horizontal)e.preventDefault();
    };
    turn.onpointermove=e=>{
      const before=touches.get(e.pointerId);
      if(!before)return;
      const old=touches.size===2?pair():null;
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(old){
        const next=pair();
        zoom(scale*next.d/old.d,old,next.x-old.x,next.y-old.y);
      }else if(frame){
        x+=e.clientX-before.x;
        y+=e.clientY-before.y;
        paint();
      }
    };
    turn.onpointerup=turn.onpointercancel=turn.onlostpointercapture=e=>{
      if(!touches.delete(e.pointerId))return;
      if(first && e.type==='pointerup' && !frame){
        const dx=Math.abs(e.clientX-first.x),dy=Math.abs(e.clientY-first.y);
        if(Math.hypot(dx,dy)<10)hint.click();
        else if(dx>=38 && dx>dy*1.4)stage.querySelector(e.clientX<first.x?'.dt-next':'.dt-prev').click();
      }
      first=null;
    };
    function wheel(e) {
      if(!e.deltaY || e.ctrlKey || (!frame && (!desktop.matches || e.deltaY>0)))return;
      e.preventDefault();
      const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1);
      zoom(scale*Math.exp(clamp(-delta*.003,-.55,.55)),{x:e.clientX,y:e.clientY});
    }
    function key(e) {
      if(panel.inert || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]'))return;
      if(frame && e.key==='Escape')close();
      else if(!stage.contains(e.target) && (!frame || (e.target!==document.body && !panel.contains(e.target))))return;
      else if(e.key==='+' || e.key==='=')zoom(scale*1.35);
      else if(e.key==='-')zoom(scale/1.35);
      else if(e.key==='0')close();
      else if(frame && e.key.startsWith('Arrow')){
        x+=e.key==='ArrowLeft'?45:e.key==='ArrowRight'?-45:0;
        y+=e.key==='ArrowUp'?45:e.key==='ArrowDown'?-45:0;
        paint();
      }
      else return;
      e.preventDefault();
      e.stopPropagation();
    }
    const onSize=e=>{if(e.target.closest('.dt-sizes button'))close()};
    turn.addEventListener('wheel',wheel,{passive:false});
    document.addEventListener('keydown',key,true);
    panel.addEventListener('click',onSize,true);
    window.addEventListener('resize',close);
    return ()=>{
      close();
      touches.clear();
      document.removeEventListener('keydown',key,true);
      panel.removeEventListener('click',onSize,true);
      window.removeEventListener('resize',close);
      turn.removeEventListener('wheel',wheel);
      controls.remove();
      toggle.remove();
    };
  };
})();
