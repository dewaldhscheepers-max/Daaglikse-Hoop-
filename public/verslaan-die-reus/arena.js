/* Original VERSLAAN DIE REUS arena. Engine owns all physics and collision.
 * This module draws a 960×540 world without cropping and supports touch,
 * pointer, keyboard and externally initiated aim/shot actions. */
(function(root,factory){'use strict';var api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.ReusArena=api})(typeof globalThis!=='undefined'?globalThis:this,function(root){
'use strict';
function mount(canvas,config){
  if(!canvas||typeof canvas.getContext!=='function')throw new Error('Arena requires a canvas.');
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  if(!ctx)throw new Error('Canvas not available.');
  const E=config.engine||root.ReusEngine;if(!E)throw new Error('ReusEngine missing.');
  const world=E.WORLD||{width:960,height:540,groundY:480,launch:{x:112,y:411},projectileRadius:10,maxVx:760,maxPull:112};
  const W=world.width,H=world.height,G=world.groundY,L=world.launch;
  const prefersReduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const getState=()=>typeof config.getState==='function'?config.getState():null;
  const noop=()=>{};
  const clock=()=>typeof performance!=='undefined'&&performance.now?performance.now():Date.now();
  let view={sx:1,sy:1,logicalScale:1,ox:0,oy:0,dpr:1,cw:W,ch:H},destroyed=false;
  let pointer=null,aim=null,aimKind='',aimPoint=null,previewCache=null,previewState=null,previewSig='';
  let particles=[],floats=[],trail=[],prevHits=new Set(),lastShot=-1,lastKey='',lastFrame=clock(),lastProjectile=null,prevStatus='';
  let observer=null;
  const imgs=[],listeners=[];
  const canvasPrev={touchAction:canvas.style.touchAction,display:canvas.style.display,aspectRatio:canvas.style.aspectRatio,tabindex:canvas.getAttribute('tabindex'),label:canvas.getAttribute('aria-label')};
  canvas.style.touchAction='none';
  canvas.style.display='block';
  if(!canvas.style.aspectRatio)canvas.style.aspectRatio=W+' / '+H;
  if(!canvas.hasAttribute('tabindex'))canvas.tabIndex=0;
  if(!canvas.hasAttribute('aria-label'))canvas.setAttribute('aria-label','Mik op die teikens. Tik om te skiet, of trek die klip terug. Gebruik die pyltjies en spasiebalk met ’n sleutelbord.');
  const isImage=x=>x&&typeof x==='object'&&(typeof x.naturalWidth==='number'||typeof x.width==='number');
  function load(src){
    if(isImage(src))return src;
    if(typeof src!=='string'||!src)return null;
    const i=new Image();
    i.decoding='async';i.src=src;
    i.addEventListener('load',()=>{if(!destroyed)render()},{once:true});
    imgs.push(i);return i;
  }
  const bg=(Array.isArray(config.images)?config.images:Object.values(config.images||{})).map(load);
  const art=Object.fromEntries(Object.entries(config.sprites||{}).map(([k,v])=>[k,load(v)]));
  function ready(i){return !!i&&(i.naturalWidth||i.width)>0&&(i.naturalHeight||i.height)>0&&(i.complete===undefined||i.complete)}
  function themeIndex(state){
    let t=typeof config.getTheme==='function'?config.getTheme():null;
    if(typeof t==='object'&&t)t=t.index??t.id??t.name;
    if(typeof t==='string'){
      t=t.toLowerCase();if(t.includes('canyon')||t.includes('woest')||t.includes('kloof'))return 1;
      if(t.includes('oasis')||t.includes('oase')||t.includes('olyf'))return 2;
      if(t.includes('elah')||t.includes('vallei'))return 0;
      if(Number.isFinite(Number(t)))return Math.max(0,Math.floor(Number(t)));
    }if(Number.isFinite(t))return Math.max(0,Math.floor(t));
    return Math.floor(Math.max(0,(state?.level||1)-1)/8)%Math.max(1,bg.length||3);
  }
  function resize(){
    if(destroyed)return;
    const r=canvas.getBoundingClientRect();
    const cw=r.width||canvas.clientWidth||W, ch=r.height||canvas.clientHeight||cw*H/W;
    if(cw<1||ch<1)return;
    const dpr=Math.min(2.5,Math.max(1,root.devicePixelRatio||1));
    const w=Math.max(1,Math.round(cw*dpr)),h=Math.max(1,Math.round(w*H/W));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const logicalScale=Math.min(w/W,h/H);
    view={sx:logicalScale,sy:logicalScale,logicalScale,ox:(w-W*logicalScale)/2,oy:(h-H*logicalScale)/2,dpr,cw,ch};
  }
  function point(event){
    const r=canvas.getBoundingClientRect();const x=(event.clientX-r.left)*(canvas.width/Math.max(1,r.width));const y=(event.clientY-r.top)*(canvas.height/Math.max(1,r.height));
    return {x:Math.min(W,Math.max(0,(x-view.ox)/view.sx)),y:Math.min(H,Math.max(0,(y-view.oy)/view.sy))};
  }
  function imageBox(i,x,y,w,h,cover=false){
    if(!ready(i))return false;
    const iw=i.naturalWidth||i.width,ih=i.naturalHeight||i.height;
    try{
      if(cover){const scale=Math.max(w/iw,h/ih);const sw=w/scale,sh=h/scale;
        ctx.drawImage(i,(iw-sw)/2,(ih-sh)/2,sw,sh,x,y,w,h);
      }else{const s=Math.min(w/iw,h/ih);const dw=iw*s,dh=ih*s;ctx.drawImage(i,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}
      return true;
    }catch(_){return false}
  }
  function rounded(x,y,w,h,r){
    const rr=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+rr,y);ctx.lineTo(x+w-rr,y);ctx.quadraticCurveTo(x+w,y,x+w,y+rr);ctx.lineTo(x+w,y+h-rr);ctx.quadraticCurveTo(x+w,y+h,x+w-rr,y+h);ctx.lineTo(x+rr,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-rr);ctx.lineTo(x,y+rr);ctx.quadraticCurveTo(x,y,x+rr,y);ctx.closePath();
  }
  function circle(x,y,r,fill,stroke,line=1){ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}
  function shadow(x,y,rx,ry,opacity=.28){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);circle(0,0,1,'rgba(21,15,9,'+opacity+')');ctx.restore()}
  function fallbackLandscape(theme){
    const palettes=[['#84afbb','#f2d1a0','#b0a785','#827b59','#997b52'],['#c3ae8b','#f9d19b','#a4856b','#855e45','#a57d55'],['#a0c7b5','#efd6a6','#849b6e','#687951','#8b764f']];
    const p=palettes[theme%3];const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,p[0]);sky.addColorStop(.72,p[1]);sky.addColorStop(1,p[4]);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    circle(738,93,37,'#fff1c6');
    ctx.fillStyle=p[2];ctx.beginPath();ctx.moveTo(0,290);ctx.lineTo(132,177);ctx.lineTo(257,258);ctx.lineTo(394,154);ctx.lineTo(536,277);ctx.lineTo(701,198);ctx.lineTo(828,235);ctx.lineTo(960,172);ctx.lineTo(960,480);ctx.lineTo(0,480);ctx.closePath();ctx.fill();
    ctx.fillStyle=p[3];ctx.beginPath();ctx.moveTo(0,330);ctx.quadraticCurveTo(170,250,315,343);ctx.quadraticCurveTo(440,270,550,340);ctx.quadraticCurveTo(740,257,960,332);ctx.lineTo(960,480);ctx.lineTo(0,480);ctx.closePath();ctx.fill();
    let ground=ctx.createLinearGradient(0,365,0,H);ground.addColorStop(0,p[4]);ground.addColorStop(1,'#635038');ctx.fillStyle=ground;ctx.beginPath();ctx.moveTo(0,397);ctx.quadraticCurveTo(450,358,960,393);ctx.lineTo(960,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
  }
  function drawBackdrop(theme){
    fallbackLandscape(theme);
    if(bg.length)imageBox(bg[theme%bg.length],0,0,W,H,true);
    // Slight grading, preserving bright artwork and clarifying the physics floor.
    const top=ctx.createLinearGradient(0,0,0,H);top.addColorStop(0,'rgba(16,32,39,.11)');top.addColorStop(.4,'rgba(20,32,27,0)');top.addColorStop(.82,'rgba(24,20,13,.025)');top.addColorStop(1,'rgba(30,20,11,.24)');ctx.fillStyle=top;ctx.fillRect(0,0,W,H);
    ctx.save();ctx.strokeStyle='rgba(72,52,31,.3)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,G+1);ctx.lineTo(W,G+1);ctx.stroke();ctx.restore();
  }
  function drawBarrier(o){
    const x=o.x,y=o.y,w=o.w,h=o.h;
    if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)return;
    if(y+h>=G-8)shadow(x+w*.5,G+3,Math.max(12,w*.62),8,.23);
    ctx.save();rounded(x,y,w,h,Math.min(6,w*.15));ctx.clip();
    const stone=ctx.createLinearGradient(x,y,x+w,y+h);stone.addColorStop(0,'#e3d0a5');stone.addColorStop(.45,'#b29a76');stone.addColorStop(1,'#796348');ctx.fillStyle=stone;ctx.fillRect(x,y,w,h);
    if(ready(art.barrier)){try{ctx.drawImage(art.barrier,x,y,w,h)}catch(_){}}
    else{
      let plank=0;for(let by=y+2;by<y+h;by+=29){ctx.strokeStyle='rgba(76,55,36,.48)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,by);ctx.lineTo(x+w,by+1);ctx.stroke();for(let bx=x+((plank++%2)?14:35);bx<x+w;bx+=42){ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx-1,Math.min(y+h,by+28));ctx.stroke();}}
    }ctx.restore();
    rounded(x,y,w,h,Math.min(6,w*.15));ctx.strokeStyle='#8d7657';ctx.lineWidth=2;ctx.stroke();
    ctx.beginPath();ctx.moveTo(x+3,y+h-4);ctx.lineTo(x+3,y+4);ctx.lineTo(x+w-4,y+4);ctx.strokeStyle='rgba(255,243,204,.44)';ctx.lineWidth=2;ctx.stroke();
  }
  function pos(t,state){try{return E.targetPosition(t,state?.time||0)||t}catch(_){return t}}
  function drawTarget(t,state,index){
    const p=pos(t,state),r=t.r||25,x=p.x,y=p.y;
    if(![x,y,r].every(Number.isFinite))return;
    if(t.hit)return;
    if(y+r>G-4)shadow(x,G+1,r*.9,7,.22);
    ctx.save();
    const halo=ctx.createRadialGradient(x,y,r*.75,x,y,r*1.65);halo.addColorStop(0,'rgba(255,215,118,.32)');halo.addColorStop(1,'rgba(255,213,113,0)');ctx.fillStyle=halo;ctx.beginPath();ctx.arc(x,y,r*1.65,0,Math.PI*2);ctx.fill();
    // the border of this shield is exactly the engine's circular hitbox.
    circle(x,y,r,'#81502e','rgba(255,239,168,.9)',Math.max(2,r*.075));
    const face=ctx.createRadialGradient(x-r*.35,y-r*.35,2,x,y,r);face.addColorStop(0,'#f3c57b');face.addColorStop(.65,'#c69050');face.addColorStop(1,'#85502c');circle(x,y,r*.92,face);
    if(!imageBox(art.target,x-r*.95,y-r*.95,r*1.9,r*1.9)){
      circle(x,y,r*.70,'#c67a38','#ffdf90',r*.09);
      circle(x,y,r*.45,'#f4d18e','#96542d',r*.08);
      circle(x,y,r*.24,'#ad4430','#fff2ca',r*.075);
      circle(x-r*.06,y-r*.08,r*.075,'#fff1cf');
    }else{
      // The ring remains visible on detailed artwork at small screen sizes.
      circle(x,y,r*.96,null,'rgba(255,240,175,.92)',2.1);
    }
    if(t.motion){
      ctx.strokeStyle='rgba(255,244,198,.72)';ctx.lineWidth=2;ctx.setLineDash([3,5]);
      ctx.beginPath();ctx.arc(x,y,r+6,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    }
    ctx.restore();
  }
  function drawShepherd(){
    shadow(74,G+3,58,9,.24);
    if(!imageBox(art.shepherd,8,G-195,155,195)){
      // Warm simple original fallback while the detailed sprite loads.
      ctx.save();ctx.translate(55,G-14);
      ctx.strokeStyle='#61402b';ctx.lineWidth=16;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-14,-12);ctx.lineTo(-14,-52);ctx.moveTo(16,-12);ctx.lineTo(15,-52);ctx.stroke();
      const cloth=ctx.createLinearGradient(-24,0,34,-110);cloth.addColorStop(0,'#9a783e');cloth.addColorStop(1,'#d9b26b');ctx.fillStyle=cloth;ctx.beginPath();ctx.moveTo(-28,-119);ctx.lineTo(27,-119);ctx.lineTo(38,-55);ctx.quadraticCurveTo(1,-44,-35,-55);ctx.closePath();ctx.fill();
      circle(0,-145,25,'#c89460');ctx.fillStyle='#644330';ctx.beginPath();ctx.arc(-3,-151,25,Math.PI,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#bf8d5b';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(24,-101);ctx.lineTo(53,-67);ctx.stroke();
      ctx.restore();
    } 
  }
  function drawPebble(x,y,r,flight=false){
    const glow=ctx.createRadialGradient(x,y,1,x,y,r*2.5);glow.addColorStop(0,flight?'rgba(255,244,179,.7)':'rgba(255,231,143,.28)');glow.addColorStop(1,'rgba(255,239,176,0)');ctx.fillStyle=glow;ctx.fillRect(x-r*2.5,y-r*2.5,r*5,r*5);
    if(!imageBox(art.pebble,x-r,y-r,r*2,r*2)){const g=ctx.createRadialGradient(x-r*.35,y-r*.35,0,x,y,r);g.addColorStop(0,'#f7edd7');g.addColorStop(.4,'#c9b9a0');g.addColorStop(1,'#7c7369');circle(x,y,r,g,'#e9dcc0',1.5)}
    if(flight)circle(x,y,r+1,null,'rgba(255,241,179,.70)',1.5);
  }
  function velocity(v){
    if(!v||!Number.isFinite(v.vx)||!Number.isFinite(v.vy))return null;
    return {vx:v.vx,vy:v.vy};
  }
  function reportAim(active){
    if(typeof config.onAim==='function'){
      const max=world.maxVx||760;
      try{config.onAim({vx:aim?.vx||0,vy:aim?.vy||0,pullPct:aim?Math.min(1,Math.hypot(aim.vx,aim.vy)/max):0,active:!!active,hint:aimKind==='hint'})}catch(_){}
    }
  }
  function setAim(v,kind,p){
    aim=velocity(v);aimKind=kind||'';aimPoint=p||null;previewCache=null;previewState=null;previewSig='';
    reportAim(!!aim);
  }
  function clearAim(doRender=true){pointer=null;setAim(null,'',null);if(doRender)render()}
  function aimAt(x,y){
    const state=getState();if(!state||state.status!=='aiming')return false;
    if(typeof x==='object'&&x){y=x.y;x=x.x}
    if(!Number.isFinite(x)||!Number.isFinite(y))return false;
    setAim(E.velocityForAim(x,y),'direct',{x,y});render();return !!aim;
  }
  function showHint(h){
    const state=getState();if(!state||state.status!=='aiming')return false;
    const v=h||E.hint(state);if(!velocity(v))return false;pointer=null;setAim(v,'hint',null);render();return true;
  }
  function shootCurrent(){
    const s=getState();if(!s||s.status!=='aiming'||!aim)return false;
    const v={...aim};let result;
    try{result=config.shoot(v.vx,v.vy)}catch(err){clearAim();throw err}
    clearAim();return !(result===false||(result&&result.accepted===false));
  }
  function shootHint(h){if(!showHint(h))return false;return shootCurrent()}
  function getPreview(state){
    if(!aim||state?.status!=='aiming')return [];
    const sig=aim.vx.toFixed(3)+':'+aim.vy.toFixed(3);
    if(previewCache&&previewState===state&&previewSig===sig)return previewCache;
    try{previewCache=E.preview(state,aim.vx,aim.vy)||[];previewState=state;previewSig=sig;return previewCache}catch(_){return []}
  }
  function drawPreview(state){
    const points=getPreview(state);if(!points.length)return;
    let last={x:L.x,y:L.y},first=true;
    for(let i=0;i<points.length;i++){
      const p=points[i];if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;
      if(p.x<0||p.x>W||p.y<0||p.y>H)continue;
      if(Math.hypot(p.x-last.x,p.y-last.y)<25&&i!==points.length-1)continue;
      const a=Math.max(.32,1-i/(points.length*1.25));
      if(first){first=false}
      circle(p.x,p.y,3.6,'rgba(255,252,221,'+a+')','rgba(22,35,25,.53)',.9);
      last=p;
    }
    let end=points[points.length-1];
    if(end&&end.x>=0&&end.x<W&&end.y>=0&&end.y<H){
      const c=aimKind==='hint'?'#fbe39b':'rgba(255,250,219,.94)';
      circle(end.x,end.y,11,null,c,2);
      ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(end.x-15,end.y);ctx.lineTo(end.x-8,end.y);ctx.moveTo(end.x+8,end.y);ctx.lineTo(end.x+15,end.y);ctx.moveTo(end.x,end.y-15);ctx.lineTo(end.x,end.y-8);ctx.moveTo(end.x,end.y+8);ctx.lineTo(end.x,end.y+15);ctx.stroke();
    }
  }
  function drawLauncher(state){
    if(state?.status!=='aiming')return;
    let x=L.x,y=L.y,r=world.projectileRadius||10;
    if(pointer&&aimKind==='pull'&&aimPoint){
      // Visual pull matches velocity direction while the engine fires from L.
      const dx=aimPoint.x-L.x,dy=aimPoint.y-L.y,dist=Math.hypot(dx,dy),max=world.maxPull||112,scale=dist>max?max/dist:1;
      x=L.x+dx*scale;y=L.y+dy*scale;
      ctx.lineCap='round';ctx.lineWidth=3;ctx.strokeStyle='rgba(69,43,25,.8)';ctx.beginPath();ctx.moveTo(L.x-4,L.y-9);ctx.lineTo(x,y);ctx.lineTo(L.x+7,L.y+9);ctx.stroke();
      ctx.strokeStyle='rgba(230,188,108,.63)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(L.x-4,L.y-9);ctx.lineTo(x,y);ctx.lineTo(L.x+7,L.y+9);ctx.stroke();
    }else{
      circle(x,y,22,null,'rgba(255,244,188,.76)',2);
      // Four short ticks make a touchable launch marker.
      ctx.strokeStyle='rgba(255,244,188,.84)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-27,y);ctx.lineTo(x-20,y);ctx.moveTo(x+20,y);ctx.lineTo(x+27,y);ctx.moveTo(x,y-27);ctx.lineTo(x,y-20);ctx.moveTo(x,y+20);ctx.lineTo(x,y+27);ctx.stroke();
    }
    drawPebble(x,y,r+3);
  }
  function emit(x,y,count){
    const n=prefersReduced?5:count;for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+Math.random()*.38,speed=55+Math.random()*160;particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-36,life:.42+Math.random()*.32,max:.74,r:1.5+Math.random()*3.2,color:['#ffe5a1','#fff5d8','#e4b05d','#f2cb7a'][i%4]});}
    floats.push({x:Math.min(W-80,Math.max(80,x)),y:Math.max(38,y-22),life:1.05,max:1.05});
  }
  function updateEffects(state,dt){
    if(!state)return;
    const key=state.mode+'|'+state.level+'|'+state.seed;
    const shot=Number(state.shots)||0;
    if(key!==lastKey||shot<lastShot){
      lastKey=key;lastShot=shot;particles=[];floats=[];trail=[];lastProjectile=null;prevHits=new Set(state.targets.filter(t=>t.hit).map(t=>t.id));prevStatus=state.status;
    }
    for(const t of state.targets||[]){
      if(t.hit&&!prevHits.has(t.id)){prevHits.add(t.id);let p=pos(t,state);if(state.lastHit&&Number.isFinite(state.lastHit.x)&&Number.isFinite(state.lastHit.y))p=state.lastHit;emit(p.x,p.y,24);}
      if(!t.hit&&prevHits.has(t.id))prevHits.delete(t.id);
    }
    if(shot!==lastShot){trail=[];lastProjectile=null;lastShot=shot;}
    if(state.projectile&&state.status==='flying'){
      const p=state.projectile;
      if(!lastProjectile||Math.hypot(p.x-lastProjectile.x,p.y-lastProjectile.y)>6){
        trail.push({x:p.x,y:p.y,life:.25});lastProjectile={x:p.x,y:p.y};
        if(trail.length>28)trail.shift();
      }
      if(aim)clearAim(false);
    }else if(prevStatus==='flying'){lastProjectile=null;}
    prevStatus=state.status;
    particles=particles.filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=200*dt;return p.life>0});
    floats=floats.filter(f=>{f.life-=dt;f.y-=20*dt;return f.life>0});
    trail=trail.filter(p=>{p.life-=dt;return p.life>0});
  }
  function drawTrail(){for(let p of trail){const f=p.life/.25;circle(p.x,p.y,Math.max(1.5,6*f),'rgba(251,225,149,'+(f*.75)+')')}}
  function drawEffects(){
    ctx.save();for(const p of particles){ctx.globalAlpha=Math.max(0,Math.min(1,p.life/.28));circle(p.x,p.y,p.r,p.color)}ctx.globalAlpha=1;
    for(const f of floats){ctx.globalAlpha=Math.min(1,f.life/.26);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 23px DM Sans, system-ui, sans-serif';ctx.lineWidth=4;ctx.strokeStyle='rgba(29,30,19,.76)';ctx.strokeText('TREFFER!',f.x,f.y);ctx.fillStyle='#fff1a8';ctx.fillText('TREFFER!',f.x,f.y)}
    ctx.restore()
  }
  function render(){
    if(destroyed)return;
    resize();const state=getState();const t=clock(),dt=Math.max(0,Math.min(.045,(t-lastFrame)/1000));lastFrame=t;
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#2f342b';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(view.sx,0,0,view.sy,view.ox,view.oy);
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    drawBackdrop(themeIndex(state));
    if(state){updateEffects(state,dt);if(state.status==='aiming')drawPreview(state);
      for(const o of state.obstacles||[])drawBarrier(o);
      (state.targets||[]).forEach((target,i)=>drawTarget(target,state,i));
      drawShepherd();
      drawTrail();if(state.projectile&&state.status==='flying')drawPebble(state.projectile.x,state.projectile.y,world.projectileRadius||10,true);else drawLauncher(state);
      drawEffects();
    }else drawShepherd();
    ctx.restore();
  }
  function down(e){
    const s=getState();if(!s||s.status!=='aiming'||(e.button!==undefined&&e.button!==0)||pointer)return;
    resize();const p=point(e),near=Math.hypot(p.x-L.x,p.y-L.y)<82;
    pointer={id:e.pointerId,start:p,mode:near?'pull':'direct',moved:false};
    try{canvas.setPointerCapture?.(e.pointerId)}catch(_){}
    if(near){setAim(null,'pull',p)}else{setAim(E.velocityForAim(p.x,p.y),'direct',p);}
    if(e.cancelable)e.preventDefault();render();
  }
  function move(e){
    if(!pointer||e.pointerId!==pointer.id)return;
    const s=getState();if(!s||s.status!=='aiming'){clearAim();return}
    const p=point(e),d=Math.hypot(p.x-pointer.start.x,p.y-pointer.start.y);
    if(d>8)pointer.moved=true;
    if(pointer.mode==='pull'){
      const dx=L.x-p.x,dy=L.y-p.y;
      if(pointer.moved&&p.x>L.x+30){pointer.mode='direct';setAim(E.velocityForAim(p.x,p.y),'direct',p)}
      else if(pointer.moved&&Math.hypot(dx,dy)>11){setAim(E.velocityForPull(dx,dy),'pull',p)}
    }else setAim(E.velocityForAim(p.x,p.y),'direct',p);
    if(e.cancelable)e.preventDefault();render();
  }
  function up(e){
    if(!pointer||e.pointerId!==pointer.id)return;
    const s=getState(),p=point(e),mode=pointer.mode,moved=pointer.moved||Math.hypot(p.x-pointer.start.x,p.y-pointer.start.y)>8;
    if(s?.status==='aiming'){
      if(mode==='direct')setAim(E.velocityForAim(p.x,p.y),'direct',p);
      else if(moved&&p.x>L.x+30)setAim(E.velocityForAim(p.x,p.y),'direct',p);
      else if(moved&&Math.hypot(L.x-p.x,L.y-p.y)>11)setAim(E.velocityForPull(L.x-p.x,L.y-p.y),'pull',p);
      else setAim(null,'',null);
      pointer=null;
      if(aim)shootCurrent();else clearAim();
    }else clearAim();
    try{if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId)}catch(_){}
    if(e.cancelable)e.preventDefault();
  }
  function cancel(e){if(pointer&&e.pointerId===pointer.id){pointer=null;clearAim();}}
  function keydown(e){
    const s=getState();if(!s||s.status!=='aiming')return;
    const keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Enter','h','H','Escape'];if(!keys.includes(e.key))return;e.preventDefault();
    if(e.key==='Escape'){clearAim();return;}
    if(e.key==='h'||e.key==='H'){showHint();return;}
    if(e.key===' '||e.key==='Enter'){if(!aim)showHint();shootCurrent();return;}
    let p=aimPoint;
    if(!p){const target=s.targets.find(t=>!t.hit);p=target?pos(target,s):{x:W*.6,y:H*.45}}
    p={x:p.x,y:p.y};
    const d=e.shiftKey?48:22;
    if(e.key==='ArrowUp')p.y-=d;else if(e.key==='ArrowDown')p.y+=d;else if(e.key==='ArrowLeft')p.x-=d;else if(e.key==='ArrowRight')p.x+=d;
    aimAt(Math.max(L.x+25,Math.min(W-2,p.x)),Math.max(0,Math.min(G,p.y)));
  }
  function add(type,handler,opts){canvas.addEventListener(type,handler,opts);listeners.push([type,handler,opts])}
  add('pointerdown',down,{passive:false});add('pointermove',move,{passive:false});add('pointerup',up,{passive:false});add('pointercancel',cancel);add('lostpointercapture',cancel);add('keydown',keydown);
  if(typeof ResizeObserver==='function'){observer=new ResizeObserver(()=>{if(!destroyed)render()});observer.observe(canvas)}
  else if(root.addEventListener)root.addEventListener('resize',render);
  render();
  return {
    render,showHint,shootHint,aimAt,clearAim,shootCurrent,
    getAim:()=>aim?{...aim}:null,
    destroy(){destroyed=true;observer?.disconnect();if(root.removeEventListener)root.removeEventListener('resize',render);listeners.forEach(([type,h,o])=>canvas.removeEventListener(type,h,o));canvas.style.touchAction=canvasPrev.touchAction;canvas.style.display=canvasPrev.display;canvas.style.aspectRatio=canvasPrev.aspectRatio;if(canvasPrev.tabindex===null)canvas.removeAttribute('tabindex');else canvas.setAttribute('tabindex',canvasPrev.tabindex);if(canvasPrev.label===null)canvas.removeAttribute('aria-label');else canvas.setAttribute('aria-label',canvasPrev.label);particles=[];floats=[];trail=[];}
  }
}
return{mount};
});
