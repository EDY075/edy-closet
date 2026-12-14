(() => {
  'use strict';
  const light = new Set(['grey','bonetee','sage','cream']);
  const flat = new Set(['cream','sage','tee','bonetee']);
  const preference = 'edy.simbolo.v3';
  const fromURL = Number(new URLSearchParams(location.search).get('simbolo'));
  let saved;
  try { saved=Number(localStorage.getItem(preference)); } catch {}
  store.logo = [fromURL,saved,catalog.logo,1].find(n=>Number.isInteger(n) && logos[n-1]);
  store.useLogo = n => {
    if (!logos[n-1]) return;
    store.logo = n;
    try { localStorage.setItem(preference,String(n)); } catch {}
    const current = new URL(location.href);
    current.searchParams.delete('logo');
    current.searchParams.set('simbolo',String(n));
    try { history.replaceState(history.state,'',current); } catch {}
    window.dispatchEvent(new Event('logochange'));
  };
  store.logoURL = (p='escura',id=store.logo) => './assets/logos/'+logos[id-1].slug+'-'+p+'.svg';
  function refreshLogo(){
    const brand=store.logoURL('escura',catalog.logo);
    document.querySelector('link[rel="icon"]').href = brand;
    document.documentElement.style.setProperty('--brand-logo','url("'+brand+'")');
    document.querySelectorAll('[data-brand]').forEach(el => el.src=store.logoURL(el.dataset.brand || 'escura',catalog.logo));
    document.querySelectorAll('[data-logo-link]').forEach(el => el.href=el.dataset.logoLink+'?simbolo='+store.logo);
  }
  window.addEventListener('logochange',refreshLogo);
  window.addEventListener('pageshow', event => {
    if (!event.persisted && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') return;
    let n;
    try { n=Number(localStorage.getItem(preference)); } catch { return; }
    if (!Number.isInteger(n) || !logos[n-1] || n===store.logo) return;
    store.useLogo(n);
    document.querySelectorAll('.ec-logo').forEach(el=>{
      const p=catalog.products.find(item=>item.art===el.dataset.art);
      if (p) el.outerHTML=store.print(p,'front',el.dataset.color);
    });
  });
  refreshLogo();

  // A frente lisa do moletom Vigília usa a base preta.
  const filters = document.createElementNS('http://www.w3.org/2000/svg','svg');
  filters.setAttribute('aria-hidden','true');
  filters.style.cssText = 'position:absolute;width:0;height:0';
  filters.innerHTML = `<defs>
    <filter id="mata" color-interpolation-filters="sRGB">
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0 .082 .148 .226 .327 .491 .73 .875 1"/>
        <feFuncG type="table" tableValues=".022 .182 .314 .44 .541 .646 .75 .875 1"/>
        <feFuncB type="table" tableValues=".013 .134 .24 .35 .47 .625 .75 .875 1"/>
      </feComponentTransfer>
    </filter>
    <filter id="rail-crisp" color-interpolation-filters="sRGB">
      <feConvolveMatrix order="3" kernelMatrix="0 -.24 0 -.24 1.96 -.24 0 -.24 0" preserveAlpha="true"/>
    </filter></defs>`;
  document.body.append(filters);

  // Geometria em unidades do pôster, para exibição na peça e exportação em SVG.
  store.plate = (p, pale=false) => {
    const g=gravuras[p.art], ink=pale?'#141417':'#f6f1df';
    const accent=p.accent;
    const path=(d,x,y,w,h,color=ink,extra='') =>
      `<path fill="${color}" transform="translate(${x} ${y}) scale(${w/300} ${h/100})" d="${d}" ${extra}/>`;
    const vertical=(d,x,y,len,h,col=ink) =>
      `<g transform="translate(${x} ${y}) rotate(90)">${path(d,0,0,len,h,col)}</g>`;
    const art=(x,y,w,h)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" href="./assets/loja/${p.art}.webp" preserveAspectRatio="xMidYMid meet"/>`;
    const rule=(x,y,w,col=ink,ht=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${ht}" fill="${col}"/>`;
    const barcode=(x,y,w,h,col=ink)=>Array.from(p.art.repeat(3)).slice(0,15).map((c,j)=>rule(x+j*w/15,y,(c.charCodeAt(0)%3+1)*w/65,col,h)).join('');
    const plus=(x,y,col=accent)=>rule(x-5,y,11,col,1.7)+rule(x,y-5,1.7,col,11);
    const cursor=(x,y,c=accent)=>`<path transform="translate(${x} ${y})" fill="${c}" d="M0 0L10 7L0 14V9L4 7L0 5ZM12 11H24V15H12Z"/>`;
    const lines=Array.from({length:6},(_,j)=>path(g.serial,12,40+j*46,276,15,accent)).join('');
    const {i,title,brand,line,serial}=g;
    // A ponta da máscara fica entre os dois títulos, sem cobrir as letras.
    if(p.art==='oni'){
      return path(brand,10,2,280,54,accent)+art(25,62,250,249)+
        vertical(line,17,111,158,11)+vertical(serial,294,118,145,10,accent)+
        plus(12,76)+plus(288,296)+path(title,104,319,92,53)+
        rule(8,345,76,accent,2)+rule(216,345,76,accent,2);
    }
    const cases=[
      ()=>path(brand,9,4,282,52,accent)+vertical(line,15,94,210,11)+vertical(serial,296,114,146,10,accent)+art(16,63,268,245)+plus(12,72)+plus(290,315)+path(title,55,315,190,53)+rule(5,343,39,accent,3)+rule(256,343,39,accent,3),
      ()=>rule(4,5,292)+path(serial,5,10,90,8)+path(brand,187,9,108,12)+`<g opacity=".31">${lines}</g>`+art(2,27,296,261)+path(title,6,295,288,48)+cursor(7,354)+path(line,42,354,203,14)+barcode(256,350,40,20),
      ()=>path(title,3,2,294,57,accent)+rule(22,80,2,ink,223)+vertical(serial,16,122,132,11)+art(20,66,264,254)+vertical(brand,297,98,178,18)+path(line,40,328,224,14)+rule(40,352,224,accent,2)+path(brand,107,359,88,11),
      ()=>path(brand,12,4,276,42)+`<g fill="none" stroke="${accent}" stroke-width="1.5"><circle cx="150" cy="173" r="118"/><circle cx="150" cy="173" r="112"/><path d="M150 50V295M4 173H296"/></g>`+art(4,54,292,238)+path(title,34,299,232,48,accent)+path(line,32,356,236,13)+plus(12,362)+plus(288,362),
      ()=>path(title,0,2,300,63,ink)+art(6,72,288,248)+plus(7,121)+plus(292,202)+path(serial,2,330,99,10,accent)+barcode(2,347,99,23)+path(brand,119,327,179,23)+path(line,119,357,179,12),
      ()=>vertical(brand,299,2,273,39,accent)+vertical(line,15,84,202,13)+path(serial,32,6,106,9)+art(23,21,228,274)+path(title,13,302,275,62,ink)+plus(7,14)+plus(290,286),
      ()=>path(brand,3,3,294,49,ink)+art(7,59,286,245)+vertical(serial,11,87,113,9,accent)+vertical(serial,297,174,113,9,accent)+rule(6,311,288,accent,2)+path(title,9,322,120,37)+path(line,141,325,154,12)+barcode(142,344,154,14,accent),
      ()=>path(title,7,4,282,57,accent)+rule(11,68,278)+path(line,36,75,228,13)+art(10,96,280,215)+path(brand,44,318,212,51)+barcode(5,340,27,26)+barcode(267,340,27,26)
    ];
    return cases[i%cases.length]();
  };

  // Largura do corpo sem mangas, em pixels da foto. A margem da arte é transparente.
  const backs={bonetee:{body:342,width:590,height:716,neck:141},tee:{body:340,width:572,height:722,neck:141}};
  const inkWidth={atlas:600,medusa:576,lobo:588,quimera:577,queda:587,nucleo:600,reliquia:575};
  store.backFit=(p,size=1)=>{
    const photo=backs[p.id];
    const chest=54+3*size, print=43+3*size;
    const pxPerCm=photo.body/chest;
    const artPixels=print*pxPerCm*600/(inkWidth[p.art]||584);
    const top=photo.neck+10*pxPerCm-artPixels*8/600;
    return {width:100*artPixels/photo.width,top:100*top/photo.height,print};
  };

  store.print = (p,view='front',color='Original',logo=store.logo) => {
    if(!catalog.prints || view==='side') return '';
    const pale=color==='Off-white'||(color==='Original' && light.has(p.id));
    const ink=pale?'#141315':'#f8f4ec';
    if(view==='front'){
      const w=[11,13,14,9,10][logo-1],x=(flat.has(p.id)?64.5:66.5)-w/2;
      const y=p.fabric==='jersey'?36:flat.has(p.id)||p.id==='brown'?34:30;
      return logos[logo-1].svg.replace('<svg ',`<svg class="dt-print ec-logo" data-art="${p.art}" data-color="${color}" style="width:${w}%;left:${x}%;top:${y}%;color:${ink}" `);
    }
    if(p.fabric==='jersey'){
      const {width,top}=store.backFit(p);
      const file='./assets/aplicacoes/'+p.art+(pale?'-claro':'-escuro')+'.webp';
      return `<img alt="" draggable="false" class="dt-print ec-back" src="${file}" style="width:var(--art-width,${width}%);left:50%;transform:translateX(-50%);top:var(--art-top,${top}%)">`;
    }
    const widths={black:45.8,navyzip:44,brown:44.5,green:47,burgundy:46,grey:48};
    const w=widths[p.id]??49;
    const y=flat.has(p.id)?27:p.id==='brown'?36:p.id==='grey'?33:32;
    const path='./assets/aplicacoes/'+p.art+(pale?'-claro':'-escuro')+'.webp';
    return `<img alt="" draggable="false" class="dt-print ec-back" src="${path}" style="width:${w}%;left:${(100-w)/2}%;top:${y}%">`;
  };
})();
