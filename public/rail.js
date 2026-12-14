(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const {products, image, icon, brand, money} = store;
  const stage = $('#stage'), count = products.length;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const readLocation = () => new URLSearchParams(location.hash.includes('estampa=') ? location.hash.slice(1) : location.search);
  const wide = matchMedia('(min-width:900px) and (min-height:551px)');
  const clamp = (n,a,b) => Math.max(a,Math.min(n,b));
  const wrap = n => ((n%count)+count)%count;
  const relative = n => wrap(n + Math.floor(count/2)) - Math.floor(count/2);
  const ease = n => n*n*(3-2*n);
  let desktop, width, fit, gap, limit;
  let selected=-1, position=0, goal=0, speed=0;
  let frame=0, lastTime=0, drag=null, wheel=-Infinity;

  document.title = $('#showroom h1').textContent = brand;
  $('#search').innerHTML = icon('search',21);
  $('#grid').innerHTML = icon('grid',19);
  $('#search').onclick = () => location.assign('colecao.html?simbolo='+store.logo+'#buscar');
  $('#bag').onclick = () => window.openShop('bag');
  $('#collection').textContent = catalog.headline;
  $('#explore').insertAdjacentHTML('beforeend',icon('arrow',17));
  $('#view').insertAdjacentHTML('beforeend',icon('arrow',18));
  $('#rod').innerHTML=store.rod();

  const pieces = products.map((product,i)=>{
    const button=document.createElement('button');
    button.className='piece';
    button.type='button';
    button.hidden=true;
    button.tabIndex=-1;
    button.setAttribute('aria-label',product.name+', '+money(product.price));
    button.setAttribute('aria-pressed','false');
    button.innerHTML=store.hook(40)+'<span class="label" aria-hidden="true"><b></b><em></em></span>';
    const tag=button.querySelector('.label');
    tag.querySelector('b').textContent=brand;
    tag.querySelector('em').textContent=money(product.price).replace(/[.,]00$/,'');
    button.onclick=e=>{ if(!e.detail) activate(i); };
    $('#pieces').append(button);
    return {button,product,tag, spread:0, spreadSpeed:0, turn:0,
      angle:0, angular:0, label:0, labelSpeed:0, lastX:0, velocity:0};
  });

  function layer(piece,view) {
    const el=document.createElement('span');
    el.className='piece-art piece-'+view;
    const photo=new Image();
    photo.alt='';
    photo.draggable=false;
    photo.decoding='sync';
    photo.onload=()=>{
      el.classList.add('ready');
      if(view!=='side' && piece.turn>0 && !piece.button.hidden)animate();
    };
    photo.src=image(piece.product,view);
    el.append(photo);
    store.pinHanger(el,piece.product.id,view);
    if(view!=='side')el.insertAdjacentHTML('beforeend',store.print(piece.product,view));
    if(view==='front' && store.baseFilter(piece.product)!=='none'){
      const wood=photo.cloneNode();
      wood.style.cssText='position:absolute;inset:0;width:100%;clip-path:'+store.hangerClip(piece.product.id,false);
      photo.style.filter=store.baseFilter(piece.product);
      el.append(wood);
    }
    store.applyFabric?.(el,piece.product,view,'Original');
    el.hidden=true;
    piece.tag.before(el);
    piece[view]=el;
    return el;
  }
  function select(index){
    if(selected>=0)pieces[selected].button.setAttribute('aria-pressed','false');
    selected=index;
    const hint=$('#hint');
    if(index<0){
      hint.textContent='Toque para virar a peça.\nToque de novo para abrir.';
      return;
    }
    const {button,product}=pieces[index];
    button.setAttribute('aria-pressed','true');
    const name=document.createElement('h2'), price=document.createElement('span');
    name.textContent=product.name;
    price.textContent=money(product.price);
    hint.replaceChildren(name,price);
  }


  // O gancho segue a curva do varão. A aceleração dele move a roupa e a etiqueta.
  function sway(p, x, dt, i){
    const dx=x-p.lastX;
    p.lastX=x;
    if(!dt || Math.abs(dx)>width || motion.matches){
      p.angle=p.angular=p.label=p.labelSpeed=p.velocity=0;
      return false;
    }
    const velocity=clamp(dx/dt,-1800,1800);
    const impulse=velocity-p.velocity;
    p.velocity=velocity;
    const weight=1+.055*Math.sin(i*2.15);
    const pull=drag?.moved ? .033 :(.08+.07*p.turn);
    p.angular+=impulse*pull/fit;
    p.labelSpeed+=impulse*.062/fit;
    p.angular-=((62-15*p.turn)*weight*p.angle+(1.92+1.25*p.turn)*p.angular)*dt;
    p.labelSpeed-=(137*weight*p.label+2.55*p.labelSpeed)*dt;
    p.angle=clamp(p.angle+p.angular*dt,-19,19);
    p.label=clamp(p.label+p.labelSpeed*dt,-22,22);
    if(Math.abs(p.angle)+Math.abs(p.label)<.08 && Math.abs(p.angular)+Math.abs(p.labelSpeed)<.65 && !velocity){
      p.angle=p.angular=p.label=p.labelSpeed=0;
      return false;
    }
    return true;
  }

  function renderPiece(p, x, t){
    const {button,tag}=p;
    if(x < -190*fit || x > width+190*fit){
      if(!button.hidden)button.hidden=true;
      return;
    }
    if(button.hidden)button.hidden=false;
    const y=-14*(2*x/width-1)**2;
    button.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+p.angle+'deg) scale('+fit+')';
    button.style.zIndex=t>.15?'3':'1';
    const face=desktop?'back':'front';
    if(!p.side)layer(p,'side');
    if((t>0 || Math.abs(x-width/2)<width*.55) && !p[face])layer(p,face);
    const open=p[face]?.classList.contains('ready')?t:0;
    const front=p[face], side=p.side;
    const unfolded=open>=.125;
    if(side.hidden!==unfolded)side.hidden=unfolded;
    if(!side.hidden){
      side.style.transform='scaleX('+(1-open*.78)+')';
    }
    if(front){
      if(front.hidden===unfolded)front.hidden=!unfolded;
      if(!front.hidden){
        front.style.transform='scaleX('+(.23+.77*(1-(1-open)**1.45))+')';
      }
    }
    tag.style.transform='translateY('+(8*open)+'px) rotate('+p.label+'deg) scale('+(1+open*.17)+')';
  }

  // Os passos curtos mantêm o mesmo amortecimento em telas de 60 ou 120 Hz.
  function advance(dt,paint){
    let moving=false;
    if(!dt){
      position=goal;
      speed=0;
    }else if(drag?.moved){
      position+=(goal-position)*(1-Math.exp(-dt/.062));
      if(Math.abs(goal-position)<.0004)position=goal;
      else moving=true;
      speed=0;
    }else{
      const frequency=desktop?15:9.7;
      speed+=((goal-position)*frequency*frequency-1.93*frequency*speed)*dt;
      position+=speed*dt;
      if(Math.abs(goal-position)<.0004 && Math.abs(speed)<.005){
        position=goal;
        speed=0;
      }else moving=true;
    }
    const center=Math.round(position);
    if(desktop && selected!==wrap(center))select(wrap(center));
    const focus=selected<0?clamp(center,0,count-1):selected;
    for(const [i,p] of pieces.entries()){
      const delta=desktop?relative(i-center)+center-position:i-position;
      const side=selected<0?0:Math.sign(i-selected);
      const target=i===selected?1:0;
      if(desktop){
        p.spread=clamp(delta,-1,1);
        p.turn=clamp(1-Math.abs(delta),0,1);
        p.spreadSpeed=0;
      }else if(!dt){
        p.spread=side;
        p.turn=target;
        p.spreadSpeed=0;
      }else{
        p.spreadSpeed+=((side-p.spread)*96-19*p.spreadSpeed)*dt;
        p.spread+=p.spreadSpeed*dt;
        if(Math.abs(side-p.spread)<.0005 && Math.abs(p.spreadSpeed)<.005){
          p.spread=side;
          p.spreadSpeed=0;
        }else moving=true;
        p.turn+=clamp(target-p.turn,-dt/.21,dt/.245);
        if(p.turn!==target)moving=true;
      }
      const x=desktop?width/2+gap*delta+p.spread*100*fit:gap*(delta+.5)+p.spread*82*fit;
      if(sway(p,x,dt,i))moving=true;
      if(paint){
        const tab=i===focus?0:-1;
        if(p.button.tabIndex!==tab)p.button.tabIndex=tab;
        renderPiece(p,x,ease(p.turn));
      }
    }
    return moving;
  }
  function tick(now){
    frame=0;
    const elapsed=clamp((now-lastTime)/1000,.001,.064);
    lastTime=now;
    const steps=Math.ceil(elapsed/.008);
    let moving=false;
    for(let step=1;step<=steps;step++){
      moving=advance(motion.matches?0:elapsed/steps,step===steps);
    }
    if(moving)animate();
    else lastTime=0;
  }
  function animate(){
    if(!lastTime)lastTime=performance.now();
    if(!frame)frame=requestAnimationFrame(tick);
  }
  const centered=i=>i+.5-width/(2*gap);
  function resize(){
    const switched=desktop!==wide.matches;
    desktop=wide.matches;
    width=stage.clientWidth;
    const height=stage.clientHeight;
    fit=clamp((height-12)/(desktop?435:410),.25,desktop?Math.min(1.85,width/870):1);
    // Reserva espaço para exibir as etiquetas das duas extremidades por inteiro.
    if(desktop){
      const room=width/2-100*fit;
      const sides=clamp(Math.floor(room/(133*fit)-.5),2,5);
      gap=room/(sides+.5);
    }else gap=128*Math.max(fit,.78);
    limit=Math.max(0,count-width/gap);
    if(switched){
      drag=null;
      stage.classList.remove('dragging');
      position=goal=desktop?Math.max(0,selected):0;
      select(desktop?position:-1);
    }else if(!desktop){
      goal=selected>=0?centered(selected):clamp(goal,0,limit);
    }
    advance(0,true);
  }

  function open(){
    if(selected<0)return;
    // Conserva a posição e a inclinação do cabide no instante do toque.
    const source=pieces[selected].button;
    if(desktop)goal=Math.round(position);
    if(!source.querySelector('.piece-art:not(.piece-side):not([hidden])'))advance(0,true);
    const face=desktop?'back':'front';
    try {history.pushState({produto:true},'','#estampa='+products[selected].art+'&face='+face);} catch {}
    store.openDetail(products[selected],{face,source});
  }
  function activate(i){
    if(i===selected && i>=0)return open();
    if(desktop){
      if(i<0)return;
      goal=Math.round(position)+relative(i-Math.round(position));
    }else{
      select(i);
      goal=i<0?clamp(position,0,limit):centered(i);
      if(i>=0){
        const p=pieces[i];
        if(!p.front)layer(p,'front');
        if(!motion.matches){
          p.angular+=clamp((position-goal)*gap*.26,-40,40)+(position>=goal?12:-12);
          p.labelSpeed+=38;
        }
      }
    }
    animate();
  }
  $('#view').onclick=open;
  stage.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    const hit=e.target.closest('.piece');
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,prev:e.clientX,time:e.timeStamp,
      origin:position,v:0,idx:pieces.findIndex(p=>p.button===hit)};
    stage.setPointerCapture(e.pointerId);
    if(desktop)goal=Math.round(position);
    else if(selected<0){goal=position;speed=0;}
  };
  stage.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=drag.x-e.clientX;
    if(!drag.moved){
      if(Math.abs(dx)<6 || Math.abs(dx)<Math.abs(drag.y-e.clientY))return;
      drag.moved=true;
      if(!desktop)select(-1);
      stage.classList.add('dragging');
    }
    const v=(drag.prev-e.clientX)/Math.max(8,e.timeStamp-drag.time);
    drag.v=drag.v*.6+v*.4;
    drag.prev=e.clientX;
    drag.time=e.timeStamp;
    const next=drag.origin+dx/gap;
    goal=desktop?next:clamp(next,Math.min(drag.origin,0)-.28,Math.max(drag.origin,limit)+.28);
    animate();
  };
  function release(e){
    if(e.pointerId!==drag?.id)return;
    const d=drag;
    drag=null;
    stage.classList.remove('dragging');
    if(!d.moved && e.type==='pointerup' && Math.abs(d.y-e.clientY)<10)return activate(d.idx);
    const fling=d.moved && e.type==='pointerup' && e.timeStamp-d.time<85 && !motion.matches;
    const velocity=fling?clamp(d.v*1000/gap,-18,18):0;
    const end=goal+velocity*(desktop ? .115 : .06);
    if(fling){
      // A barra continua em movimento quando o gancho desacelera.
      const kick=clamp(d.v*120,-165,165);
      for(const p of pieces){
        p.angular+=kick;
        p.labelSpeed+=kick*.42;
      }
    }
    goal=desktop?Math.round(end):selected>=0?centered(selected):clamp(end,0,limit);
    speed=velocity*.7;
    animate();
  }
  stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release;
  stage.addEventListener('wheel',e=>{
    if(e.ctrlKey)return;
    e.preventDefault();
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(desktop){
      if(e.timeStamp-wheel<185 || Math.abs(delta)<3)return;
      wheel=e.timeStamp;
      goal=Math.round(goal)+Math.sign(delta);
    }else{
      select(-1);
      goal=clamp(goal+delta/gap,0,limit);
    }
    animate();
  },{passive:false});
  $('#showroom').onkeydown=e=>{
    if(e.key==='Escape'&&!desktop)return activate(-1);
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    const current=selected<0?Math.round(position):selected;
    const next=current+(e.key==='ArrowLeft'?-1:1);
    const i=e.key==='Home'?0:e.key==='End'?count-1:desktop?wrap(next):clamp(next,0,count-1);
    if(i!==selected)activate(i);
    if(desktop)position=goal=Math.round(position)+relative(i-Math.round(position));
    advance(0,true);
    pieces[i].button.focus({preventScroll:true});
  };
  resize();
  new ResizeObserver(resize).observe(stage);
  wide.addEventListener('change',resize);
  // A troca dentro do produto ocupa a mesma entrada no histórico.
  store.stepDetail=(product,step,options)=>{
    const index=wrap(products.indexOf(product)+step);
    const next=products[index];
    const route=new URLSearchParams({estampa:next.art,face:options.face,cor:options.color,tamanho:options.size});
    try{history.replaceState(history.state,'','#'+route)}catch{}
    select(index);
    goal=desktop?index:centered(index);
    advance(0,true);
    window.showDetail(next,{...options,step});
  };
  function syncNavigation(){
    const route=readLocation();
    const i=products.findIndex(p=>p.art===route.get('estampa'));
    if(i>=0 && !$('#detail').firstElementChild){
      goal=desktop?i:centered(i);
      if(!desktop)select(i);
      advance(0,true);
      store.openDetail(products[i],{face:route.get('face')==='front'?'front':'back',color:route.get('cor'),size:route.get('tamanho')});
    }else if(i<0 && $('#detail').firstElementChild){
      store.closeDetail();
    }
    if(history.state?.sacola)window.openShop('bag');
    else if($('#overlay').firstElementChild)window.closeShop();
  }
  window.addEventListener('popstate',syncNavigation);
  document.addEventListener('DOMContentLoaded',syncNavigation,{once:true});
})();
