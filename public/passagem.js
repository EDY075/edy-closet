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

  store.enterProduct=(panel,source)=>travel(panel,source,false);
  store.leaveProduct=panel=>{
    const button=document.querySelector('#showroom .piece[aria-pressed="true"]');
    travel(panel,button,true);
  };
})();
