(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const app=document.querySelector('#app');
  let finish;
  const stop=()=>finish?.();
  window.addEventListener('resize',stop);
  window.addEventListener('pagehide',stop);
  reduced.addEventListener('change',stop);

  // O eixo fica no centro do gancho, 19 px acima da madeira.
  function travel(panel,button,returning){
    stop();
    if(reduced.matches || !button || button.hidden || !button.animate)return;
    const art=button.querySelector('.piece-art.ready:not([hidden]):not(.piece-side)');
    const swing=panel.querySelector('.dt-swing');
    if(!art || !swing || !button.offsetParent || panel.querySelector('.dz-active'))return;
    const start=button.offsetParent.getBoundingClientRect();
    const matrix=new DOMMatrixReadOnly(getComputedStyle(button).transform);
    const angle=Math.atan2(matrix.b,matrix.a)*180/Math.PI;
    const origin={x:start.left+matrix.m41,y:start.top+matrix.m42+15,
      angle,scale:Math.hypot(matrix.a,matrix.b)};
    const target=swing.getBoundingClientRect();
    const size=new DOMMatrixReadOnly(getComputedStyle(swing.querySelector('.dt-scale')).transform);
    const scale=target.width*size.a/art.offsetWidth;
    if(!scale || target.bottom<0 || target.top<0)return;
    const end={x:target.left+target.width/2,y:target.top-19*scale,angle:0,scale};
    const from=returning?end:origin,to=returning?origin:end;
    const distance=to.x-from.x;
    const mid={x:from.x+distance*.67,y:from.y+(to.y-from.y)*.68-12,
      angle:from.angle*.32+Math.max(-4,Math.min(4,distance*.012))+(returning?-1.4:1.4),
      scale:(from.scale*.32+to.scale*.68)*1.055};
    const pose=p=>'translate3d('+p.x+'px,'+p.y+'px,0) rotate('+p.angle+'deg) scale('+p.scale+')';
    const duration=returning?410:520;
    const options={duration,easing:'cubic-bezier(.28,.02,.17,1)',fill:'both'};
    const running=[];
    const play=(el,frames,timing=options)=>{
      const animation=el.animate(frames,timing);
      running.push(animation);
      return animation;
    };

    // Mantém apenas o cabide visível em trânsito, acima dos dois ambientes.
    const copy=button.cloneNode(true);
    copy.querySelectorAll('.piece-art[hidden]').forEach(el=>el.remove());
    copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    copy.tabIndex=-1;
    copy.inert=true;
    copy.setAttribute('aria-hidden','true');
    copy.classList.add('rail-transfer');
    copy.style.cssText='top:-15px;position:absolute;z-index:5;pointer-events:none';
    app.append(copy);
    const done=()=>{
      if(finish!==done)return;
      finish=null;
      copy.remove();
      for(const effect of running)effect.cancel();
      button.style.removeProperty('opacity');
      document.removeEventListener('pointerdown',stop,true);
      document.removeEventListener('keydown',stop,true);
      document.removeEventListener('wheel',stop,true);
    };
    finish=done;
    button.style.opacity='0';
    document.addEventListener('pointerdown',stop,true);
    document.addEventListener('keydown',stop,true);
    document.addEventListener('wheel',stop,true);
    const flight=play(copy,[{transform:pose(from)},{transform:pose(mid),offset:.66},{transform:pose(to)}]);
    const tag=copy.querySelector('.label');
    const hook=copy.querySelector(':scope > svg');
    if(returning){
      // A cor escolhida e o lado exibido acompanham a volta até a arara.
      const current=swing.querySelector('.dt-piece').cloneNode(true);
      current.querySelectorAll('.dt-shadow,.dt-fabric:not(:last-child)').forEach(el=>el.remove());
      Object.assign(current.style,{
        position:'absolute',left:'50%',top:'34px',width:art.offsetWidth+'px',
        translate:'calc(0% - var(--pin-x)) calc(0% - var(--pin-y))',animation:'none'
      });
      copy.append(current);
      play(current,[{opacity:1},{opacity:1,offset:.14},{opacity:0,offset:.53},{opacity:0}],{duration,fill:'both'});
      play(copy.querySelector('.piece-art'),[{opacity:0},{opacity:1}],{delay:55,duration:145,fill:'both'});
      play(tag,[{opacity:0},{opacity:0,offset:.42},{opacity:1}]);
      play(hook,[{opacity:0},{opacity:1}]);
    }else{
      // A troca de ambiente ocorre por baixo da mesma peça.
      for(const el of [panel,panel.querySelector('.dt-info'),panel.querySelector('.dt-piece')]){
        for(const animation of el.getAnimations())animation.finish();
      }
      for(const el of document.querySelectorAll('#showroom header,#showroom footer,#collection')){
        play(el,[{opacity:1},{opacity:0}],{duration:90,fill:'forwards'});
      }
      play(panel,[{opacity:0},{opacity:1}],{delay:65,duration:235,easing:'ease-out',fill:'backwards'});
      play(panel.querySelector('.dt-info'),[
        {transform:'translateY(18px)',opacity:0},{transform:'none',opacity:1}
      ],{delay:110,duration:350,easing:'ease-out',fill:'backwards'});
      play(tag,[{opacity:1},{opacity:0}],{duration:140,fill:'forwards'});
      play(hook,[{opacity:1},{opacity:0}],{duration:210,fill:'forwards'});
      const destination=[{opacity:0},{opacity:0,offset:.56},{opacity:1,offset:.89},{opacity:1}];
      play(swing,destination,{duration});
      play(panel.querySelector('.dt-hook'),destination,{duration});
      play(copy,[{opacity:1},{opacity:1,offset:.68},{opacity:0,offset:.94},{opacity:0}],{duration});
    }
    flight.onfinish=flight.oncancel=done;
  }

  const glide='cubic-bezier(.28,.55,.36,1)';
  const settle='cubic-bezier(.23,1,.32,1)';
  let endSlide, endFlight;
  const reset=()=>{endSlide?.();endFlight?.()};
  reduced.addEventListener('change',reset);
  window.addEventListener('resize',reset);
  window.addEventListener('pagehide',reset);
  store.stopEffects=reset;

  function duplicate(piece){
    const copy=piece.cloneNode(true);
    copy.inert=true;
    copy.setAttribute('aria-hidden','true');
    copy.querySelectorAll('.dt-fabric:not(:last-child),.ampliada').forEach(el=>el.remove());
    copy.querySelector('.dt-art')?.removeAttribute('class');
    copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    copy.style.animation='none';
    return copy;
  }

  // Conserva o cabide anterior enquanto a próxima foto é decodificada.
  store.captureHanger=panel=>{
    if(reduced.matches || !panel.animate)return;
    const stage=panel.querySelector('.dt-stage');
    if(!stage)return;
    const previous=stage.querySelector('.dt-outgoing');
    if(previous && stage.classList.contains('dt-loading'))return previous.cloneNode(true);
    const swing=stage.querySelector('.dt-swing');
    const hook=stage.querySelector('.dt-hook');
    const holder=document.createElement('div');
    holder.className='dt-outgoing';
    holder.setAttribute('aria-hidden','true');
    holder.inert=true;
    const copy=duplicate(stage.querySelector('.dt-piece'));
    const pivot=document.createElement('div');
    pivot.style.cssText='position:absolute;left:50%;transform-origin:50% 0';
    pivot.style.width=getComputedStyle(swing).width;
    pivot.style.top=stage.querySelector('.dt-turn').offsetTop+swing.offsetTop+'px';
    pivot.style.transform=getComputedStyle(swing).transform;
    const size=stage.querySelector('.dt-scale').cloneNode(false);
    size.style.transform=getComputedStyle(stage.querySelector('.dt-scale')).transform;
    size.append(copy);
    pivot.append(size);
    const wire=hook.cloneNode(true);
    wire.style.translate='none';
    const word=stage.querySelector('.pv-word');
    if(word)holder.append(word.cloneNode(true));
    holder.append(wire,pivot);
    return holder;
  };

  store.slideHanger=(panel,outgoing,direction)=>{
    const stage=panel.querySelector('.dt-stage');
    const turn=stage.querySelector('.dt-turn');
    const hook=stage.querySelector('.dt-hook');
    const word=stage.querySelector('.pv-word');
    const incoming=[turn,hook];
    const animations=[];
    const play=(el,frames,timing)=>animations.push(el.animate(frames,timing));
    const interrupt=e=>{
      if(e.target.closest?.('.dt-skip') && stage.classList.contains('dt-loading'))return;
      finishSlide();
    };
    const finishSlide=()=>{
      if(endSlide!==finishSlide)return;
      endSlide=null;
      stage.classList.remove('dt-loading');
      outgoing.remove();
      for(const a of animations)a.cancel();
      document.removeEventListener('pointerdown',interrupt,true);
      document.removeEventListener('keydown',finishSlide,true);
      stage.removeEventListener('wheel',finishSlide);
    };
    endSlide=finishSlide;
    stage.classList.add('dt-loading');
    const photos=Array.from(turn.querySelectorAll('.dt-img,.dt-print[src]'));
    stage.append(outgoing);
    document.addEventListener('pointerdown',interrupt,true);
    document.addEventListener('keydown',finishSlide,true);
    stage.addEventListener('wheel',finishSlide,{passive:true});
    for(const label of panel.querySelectorAll('.dt-title,.pv-category,.pv-code')){
      play(label,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:200,easing:settle});
    }
    const start=()=>{
      if(endSlide!==finishSlide)return;
      if(!stage.isConnected || !stage.clientWidth || reduced.matches)return finishSlide();
      stage.classList.remove('dt-loading');
      const distance=direction*Math.min(stage.clientWidth*.79,stage.clientWidth*.42+turn.querySelector('.dt-swing').offsetWidth*.55);
      const lift=-14*(2*distance/stage.clientWidth)**2;
      const move=(dx,dy)=>'translate3d('+dx+'px,'+dy+'px,0)';
      const timing={duration:480,easing:glide,fill:'both'};
      const slide=outgoing.animate([
        {transform:move(0,0),opacity:1},
        {transform:move(-distance*.5,lift*.25),opacity:1,offset:.5},
        {transform:move(-distance,lift),opacity:0}
      ],timing);
      animations.push(slide);
      for(const el of incoming){
        const base=el===hook?' translateX(-50%)':'';
        play(el,[
          {transform:move(distance,lift)+base,opacity:0},
          {transform:move(distance*.5,lift*.25)+base,opacity:1,offset:.5},
          {transform:move(0,0)+base,opacity:1}
        ],timing);
      }
      const lastWord=outgoing.querySelector('.pv-word');
      if(lastWord)play(lastWord,[{opacity:getComputedStyle(lastWord).opacity},{opacity:0}],
        {duration:160,easing:settle,fill:'forwards'});
      if(word)play(word,[{opacity:0},{opacity:getComputedStyle(word).opacity}],
        {duration:250,delay:110,easing:settle,fill:'backwards'});
      slide.onfinish=slide.oncancel=finishSlide;
    };
    const waiting=photos.filter(img=>!img.complete);
    if(!waiting.length)start();
    else Promise.allSettled(waiting.map(img=>img.decode())).then(start);
  };

  // A miniatura usa a cor e o lado visíveis no momento da compra.
  store.flyToBag=panel=>{
    endFlight?.();
    if(reduced.matches || !panel.animate)return;
    const bag=panel.querySelector('.dt-bag');
    const button=panel.querySelector('.dt-add');
    const source=panel.querySelector('.dt-piece');
    const target=bag.querySelector('svg').getBoundingClientRect();
    const rect=button.getBoundingClientRect();
    const flight=document.createElement('div');
    flight.className='dt-flight';
    flight.inert=true;
    flight.setAttribute('aria-hidden','true');
    const copy=duplicate(source);
    copy.querySelectorAll('.dt-shadow').forEach(el=>el.remove());
    copy.style.translate='none';
    flight.append(copy);
    document.body.append(flight);
    const size=flight.getBoundingClientRect();
    const x=rect.left+rect.width/2-size.width/2;
    const y=rect.top+rect.height/2-size.height/2;
    const dx=target.left+target.width/2-size.width/2;
    const dy=target.top+target.height/2-size.height/2;
    const pose=(a,b,k,angle)=>'translate3d('+a+'px,'+b+'px,0) rotate('+angle+'deg) scale('+k+')';
    const duration=520;
    const travel=flight.animate([
      {transform:pose(x,y,.6,0),opacity:0},
      {transform:pose(x+(dx-x)*.06,y-72,1,-7),opacity:1,offset:.2},
      {transform:pose(x+(dx-x)*.53,y+(dy-y)*.66,.94,-2),opacity:1,offset:.67},
      {transform:pose(x+(dx-x)*.89,y+(dy-y)*.94,.56,5),opacity:1,offset:.93},
      {transform:pose(dx,dy,.18,0),opacity:0}
    ],{duration,easing:glide,fill:'both'});
    const pulse=bag.animate([{transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],
      {delay:duration-110,duration:250,easing:'cubic-bezier(.28,.55,.36,1)'});
    const finishFlight=()=>{
      if(endFlight!==finishFlight)return;
      endFlight=null;
      flight.remove();
      travel.cancel();
      pulse.cancel();
    };
    endFlight=finishFlight;
    travel.onfinish=()=>flight.remove();
    pulse.onfinish=pulse.oncancel=finishFlight;
  };

  store.enterProduct=(panel,source)=>travel(panel,source,false);
  store.leaveProduct=panel=>{
    const button=document.querySelector('#showroom .piece[aria-pressed="true"]');
    travel(panel,button,true);
  };
})();
