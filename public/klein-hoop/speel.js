'use strict';
(() => {
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
// Gemeenskapsweergawe. Slegs die huidige spel, keuses en dagplan bly in die oop blad.
const embedded = window.parent && window.parent !== window.self;
const app=$('#app'), player=$('#stem');
const today=()=>{const d=new Date();return new Date(d.getTime()-60000*d.getTimezoneOffset()).toISOString().slice(0,10)};
const data={sound:true,level:[0,0,0],day:null};
const safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ink={
 sound:'<path d="M11 4 5.5 9H2.7v6h2.8l5.5 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
 quiet:'<path d="M11 4 5.5 9H2.7v6h2.8l5.5 5zM16 9l6 6m0-6-6 6"/>',
 house:'<path d="m3 10 9-8 9 8v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2Z"/>',
 play:'<path d="M5.8 4Q5.8 2 7.8 3L21 11Q22.5 12 21 13L7.8 21Q5.8 22 5.8 20Z" fill="currentColor" stroke-width="1"/>',
 user:'<circle cx="9" cy="7.5" r="3.8"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 4.2a3.8 3.8 0 0 1 0 7.1M18.8 14a5 5 0 0 1 3.2 4.8V20"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 6 2 2 4-4"/>',
 check:'<path d="M4 12.5 9 18 20 6" stroke-width="3.2"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',
 star:'<path fill="#ffd65c" stroke="#e5a632" d="m12 2 3.2 6.3 6.9 1.1-5 4.9 1.2 7L12 18 5.7 21.3l1.2-7-5-4.9 6.9-1.1z"/>',
 again:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 heart:'<path d="M12 21 3.5 12.3C-2 5.5 7-.4 12 6c5-6.4 14-.5 8.5 6.3Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 pause:'<path stroke-width="5" d="M8 5v14m8-14v14"/>',
 lock:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 bulb:'<path d="M9 17h6c0-4 4-4 4-9a7 7 0 0 0-14 0c0 5 4 5 4 9Zm1 4h4"/>'
};
const ic=k=>`<svg aria-hidden="true" class="ic" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">${ink[k]||''}</svg>`;
const paint=['#ffe4ab','#ffdcd7','#ccf1e9','#e7e0ff','#d7edff','#ffe2c6','#e0efc8','#ffdfec','#c6efef','#fff0b7','#e0e4ff','#fbe0ca'];
function art(set,i,label='',cls=''){
 const [w,h]=({topics:[4,3],objects:[4,4],faces:[3,3],stories:[2,3],faith:[2,3]})[set];
 return `<span class="art ${set} ${cls}" ${label?'role="img" aria-label="'+safe(label)+'"':'aria-hidden="true"'} style="background-size:${w*100}% ${h*100}%;background-position:${(i%w)*100/(w-1)}% ${Math.floor(i/w)*100/(h-1)}%"></span>`
}
const obj=(i,cls='')=>art('objects',i,NAME[i],cls), face=i=>art('faces',i,'','face'), topic=i=>art('topics',i,'',i===5?'topicCar':'');
const btn=(action,text,cls='',attrs='')=>`<button type="button" class="${cls}" data-do="${action}" ${attrs}>${text}</button>`;
const soundBtn=()=>btn('sound',ic(data.sound?'sound':'quiet'),'round sound',`aria-label="${data.sound?'Skakel klank af':'Skakel klank aan'}" aria-pressed="${data.sound}"`);
let timer,toastId,seq=0,raf,padTimer,wagTimer;
function toast(s){const t=$('#toast');t.textContent=s;t.classList.toggle('show',!!s);clearTimeout(toastId);toastId=setTimeout(()=>t.classList.remove('show'),3400)}
// A prerecorded line controls only the aperture of the illustrated mouth, never the child's voice.
function mia(){return `<span class="mia" aria-hidden="true"><img alt="" src="./media/mia.webp"><canvas class="mouth" width="214" height="120"></canvas></span>`}
function mouth(level=0){
 let c=$('.mouth');if(!c)return;let x=c.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,214,120);if(level<.07)return;
 x.save();x.translate(107,16);
 const a=Math.max(0,level),w=82-a*15,deep=27+a*49;
 x.beginPath();x.moveTo(-w,0);x.bezierCurveTo(-45,29-10*a,45,29-10*a,w,0);x.bezierCurveTo(w*.58,deep*1.34,-w*.58,deep*1.34,-w,0);x.closePath();
 let g=x.createLinearGradient(0,0,0,deep);g.addColorStop(0,'#43100b');g.addColorStop(.7,'#6a211f');g.addColorStop(1,'#8b3830');x.fillStyle=g;x.fill();x.strokeStyle='#912f21';x.lineWidth=3;x.stroke();x.clip();
 x.fillStyle='#df746d';x.beginPath();x.ellipse(0,deep+5,38,19*a,0,0,Math.PI*2);x.fill();
 x.fillStyle='#fff2d8';x.beginPath();x.moveTo(-w,0);x.quadraticCurveTo(0,43+a*14,w,0);x.lineTo(w,-12);x.lineTo(-w,-12);x.fill();x.restore()
}
function stop(){
 seq++;cancelAnimationFrame(raf);clearTimeout(timer);clearTimeout(padTimer);clearTimeout(wagTimer);player.onended=player.onpause=player.onerror=null;
 player.pause();document.body.classList.remove('speaking');mouth()
}
function speak(input,stil=false){
 stop();if(!data.sound){naPraat(seq,1500);return}
 let steps=(Array.isArray(input)?[...input]:[input]).filter(k=>STEM[k]),run=seq;
 function next(){
 if(seq!==run)return;
 const k=steps.shift();if(!k){stop();naPraat(seq,0);return}
 player.src='./klank/'+k+'.mp3';
 const env=STEM[k][1];
 const error=()=>{if(run===seq){stop();if(!stil)toast('Klank is nie beskikbaar nie. Lees die sin saam of tik weer op Luister.');naPraat(seq,1500)}};
 player.onerror=error;player.onended=()=>{if(run===seq){cancelAnimationFrame(raf);mouth();timer=setTimeout(next,170)}};
 player.play().then(()=>{
 if(seq!==run)return;document.body.classList.add('speaking');
 function move(){if(seq!==run)return;let t=player.currentTime*25,i=Math.floor(t);const open=(parseInt(env[i]||'0',16)*(1-(t-i))+parseInt(env[i+1]||'0',16)*(t-i))/15;mouth(open);if(!player.paused)raf=requestAnimationFrame(move)}
 cancelAnimationFrame(raf);move()
 }).catch(e=>{if(e.name!=='AbortError')error()})
 }
 next()
}
let page='kidhome', playing=null, fromDay=false, slot=0, lastTopic=0;

/* ── MIA SE PAD (Daaglikse Hoop, 23 Desember 2026) ──
   Dewald: "Hoe kan ons dit maak dat 'n kind dit self kan doen sonder enige
   hulp... dit beweeg self verder... dan stoor dit waar jy laaste was. Dan kies
   jy nie speletjies nie", en "'n lock icon vir ouers sodat hulle net daar kan
   bly. Die foon moet presies sê wat hul moet doen die hele tyd."

   · Een knoppie. Die speletjies kom in 'n vaste volgorde (PAD), net dié wat 'n
     kind ALLEEN kan doen — Gesels en Gevoelens vra 'n grootmens en bly onder
     die ouerblad.
   · Mia sê elke opdrag vanself; is die kind stil, sê sy dit weer (wag()), en
     die knoppie wat gedruk moet word, gloei.
   · Reg → "Ja, dis die een!" en die volgende kom vanself. Twee keer verkeerd →
     Mia wys self hoe en gaan verder. Daar is geen doodloopstraat nie.
   · Die foon onthou EEN getal: by watter speletjie in die pad (PAD_SLEUTEL).
   · Geen tydsperk nie — Dewald: "Hulle moet self stop."
   · Die SLOT hou die kind IN die speletjie. Dewald: "Die lock is sodat die
     kind nie speel op die ouers se foon en soos whatsapps stuur sodat hul daar
     bly", en "Niks vir die ouer." Die enigste uitgang is 'n somvraag wat 'n
     kleuter nie kan lees nie (hek()); die foon se terug-knoppie wys ook net
     die som — handleBack() gee in Mia se pad NOOIT false terug nie. */
let kind=true;
/* Geen stories nie (Stories en Bybeltyd): daar luister die kind net en het
   niks om te druk nie. Dewald, 25 Desember 2026: "Die kinders wil nie wag nie
   hul moet iets hê om te druk." */
const PAD=(()=>{const orde=[0,1,4,3,10,5,9,8],r=[];for(let i=0;i<6;i++)for(const t of orde)if(LESSE[t][i])r.push([t,i]);return r})();
const PAD_SLEUTEL='kleinHoop.pad';
function padPlek(){try{const n=parseInt(localStorage.getItem(PAD_SLEUTEL),10);return Number.isFinite(n)&&n>=0?n%PAD.length:0}catch{return 0}}
function stoorPlek(n){try{localStorage.setItem(PAD_SLEUTEL,String(((n%PAD.length)+PAD.length)%PAD.length))}catch{}}
function padBegin(){kind=true;data.sound=true;const [t,i]=PAD[padPlek()];setup(t,i)}
function padVolgende(){stoorPlek(padPlek()+1);padBegin()}
const slotBtn=()=>btn('slot',ic('lock'),'round slot','aria-label="Maak toe (vir ouers)"');
// Elke keer wat Mia klaar gepraat het (of die klank kon nie speel nie).
function naPraat(tok,ms){if(!kind)return;clearTimeout(padTimer);padTimer=setTimeout(()=>{if(tok===seq)klaarGepraat()},ms)}
function klaarGepraat(){
 if(!kind||page!=='game'||!playing)return;
 const g=playing,t=g.t;
 if(g.win||t===6||t===11||t===8||(t===5&&g.can)){
  padTimer=setTimeout(()=>{if(page==='game'&&playing===g)next()},t===8?5000:(t===6||t===11)?1300:1200);return
 }
 wag()
}
// Die kind is stil: wys wat om te druk, en sê die opdrag weer.
function wag(){
 if(!kind||page!=='game'||!playing)return;
 const g=playing;clearTimeout(wagTimer);wys();
 wagTimer=setTimeout(()=>{if(page==='game'&&playing===g&&(g.wag=(g.wag||0)+1)<=6)speak(g.current)},8000)
}
function wys(){
 $$('.wys').forEach(e=>e.classList.remove('wys'));
 const g=playing;let e=null;
 if(g.t===0&&!g.win)e=$('.cars .pick:not(.chosen)');
 else if(g.t===5&&!g.can)e=$('[data-do="drive"]');
 if(e)e.classList.add('wys')
}
function kidHome(){
 kind=true;data.sound=true;
 shell('kidhome',`<section class="hero kidhero">
 <div class="herocopy">
 <h1>Speel saam<br>met <em>Mia!</em></h1>
 </div>${btn('hello',mia()+'<span class="voicebubble">'+ic('sound')+'<span>Hallo!</span></span>','heroMia','aria-label="Hoor hoe juffrou Mia groet"')}
 </section>
 <div class="kidspeel">${btn('pad',ic('play')+'Speel','primary sunny groot wys','aria-label="Speel"')}</div>`);
 speak('hello',true)
}
function hek(){
 stop();page='hek';toast('');
 const a=2+Math.floor(Math.random()*5),b=2+Math.floor(Math.random()*5),r=a+b;
 app.innerHTML=`<main class="wrap inner hek"><div class="sectionhead"><h1>Maak toe?</h1>${btn('kidhome',ic('play')+'Terug na Mia','smallbtn')}</div>
 <p class="hekvraag">Hoeveel is ${a} + ${b}?</p>
 <div class="hekgetalle">${mix([r,r+1,r-1,r+2]).map(o=>btn('hek:'+(o===r?1:0),String(o),'hekgetal')).join('')}</div>
 <p class="hint">${ic('lock')}<span>Die regte antwoord maak die speletjie toe.</span></p></main>`;
 resetScroll()
}
const completed=(t,i)=>plan().done.some(s=>plan().chosen[s][0]===t && plan().chosen[s][1]===i);
const mix=a=>{let r=[...a];for(let j=r.length-1;j>0;j--){const b=Math.floor(Math.random()*(j+1));[r[b],r[j]]=[r[j],r[b]]}return r};
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const pick=(a,i)=>a[(i%a.length+a.length)%a.length];
const mainTopics=[0,1,2];
function plan(){
 const d=today();
 if(data.day?.date===d)return data.day;
 // Die plaaslike datum kies ’n tema sonder om kinders te identifiseer.
 const rotation=[2,2,4,10,2,6,7,2,8,11,2,5,3,2,9,6,2,4,8,2,11,10,2,7,3,2,5,9];
 const j=Math.floor(Date.parse(d+'T00:00:00Z')/86400000);
 const t=pick(rotation,j), idx=t===2?data.level[2]:pick([0,1,2,3,4],Math.floor(j/rotation.length));
 data.day={date:d,num:j+1,chosen:[[0,data.level[0]],[1,data.level[1]],[t,idx]],done:[]};
 return data.day
}
function resetScroll(){window.scrollTo({top:0,behavior:'instant'});const h=$('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
function header(){
 if(kind)return `<header><div class="wrap bar"><span class="brand">${obj(14)}<span>Klein <em>Hoop</em></span></span><div class="utilities">${slotBtn()}</div></div></header>`;
 const at=page==='home';
 return `<header><div class="wrap bar">${btn('home',obj(14)+'<span>Klein <em>Hoop</em></span>','brand','aria-label="Klein Hoop se tuisblad"')}
 <nav>${btn('home',ic('house')+'Tuis','navlink '+(at?'active':''))}${btn('plan',ic('calendar')+'Vandag','navlink '+(page==='plan'?'active':''))}</nav>
 <div class="utilities">${soundBtn()}${btn('parents',ic('user')+'<span>Vir ouers</span>','parentbtn '+(page==='parents'?'active':''))}</div></div></header>`
}
function shell(type,html){
 stop();page=type;toast('');app.innerHTML=header()+`<main class="wrap ${type}">${html}</main>`+`<footer>Klein Hoop <span>•</span> Daaglikse Hoop</footer>`;resetScroll()
}
function home(){
 const p=plan(),done=p.done.length;
 shell('home',`<section class="hero">
 <div class="herocopy">
 <h1>Speel saam<br>met <em>Mia!</em></h1>
 <p>${done===3?'Mooi saamgespeel vandag!':'Drie speletjies vir vandag'}</p>
 ${btn('plan',ic(done===3?'check':'play')+(done===3?'Vandag se plan':done?'Speel verder':'Begin speel'),'primary sunny')}
 </div>${btn('hello',mia()+'<span class="voicebubble">'+ic('sound')+'<span>Hallo!</span></span>','heroMia','aria-label="Hoor hoe juffrou Mia groet"')}
 </section>
 <div class="padterug">${btn('kidhome',ic('play')+'Terug na Mia se pad','smallbtn')}</div>
 <div class="sectionhead"><h2>Kies ’n speletjie</h2>${btn('plan',ic('calendar')+'<span>Vandag</span><b>'+done+'/3</b>','todaymini')}</div>
 <div class="topicsGrid">${TEMAS.map(([title],t)=>btn('topic:'+t,topic(t)+`<span>${title}</span>`,'topic',`style="--tile:${paint[t]}"`)).join('')}</div>`);
}
const backBtn=(where,txt='Terug')=>btn(where,ic(where==='home'?'house':'grid')+txt,'smallbtn');
function tilePic(t,i){
 const l=LESSE[t][i];
 if(t===1)return color(i);
 if(t===3)return shape(i);
 if([6,11].includes(t))return scene(t,i);
 if(t===7||t===8)return face(l[2]);
 if(t===0)return `<span class="numeral">${i+1}</span>`;
 return obj(l[2])
}
function lessonBtn(t,i,target,done,sub=''){
 return btn(target,`<span class="thumb" style="--tile:${paint[t]}">${tilePic(t,i)}</span><span class="details">${sub?'<small>'+sub+'</small>':''}${LESSE[t][i][0]}</span><span class="miniPlay ${done?'done':''}">${ic(done?'check':'play')}</span>`,'lessonrow')
}
function day(){
 const p=plan(), finished=p.done.length===3;
 shell('plan',`<div class="inner"><div class="sectionhead">${backBtn('home','Tuis')}<strong class="daycount">${p.done.length} van 3 gespeel</strong></div>
 <div class="daylead"><h1>${finished?'Mooi saamgespeel!':'Vandag se speletjies'}</h1>
 <p>${finished?'Die foon kan nou rus. Speel gerus later weer.':'Speel een op ’n slag, tot tien minute elk. Gebruik die meeste van dié tyd vir speel weg van die foon.'}</p></div>
 <div class="lessons">${p.chosen.map(([t,i],n)=>lessonBtn(t,i,'daily:'+n,p.done.includes(n),TEMAS[t][0])).join('')}</div>
 <p class="hint">${ic('bulb')}<span>${['Vra een keer. Wag rustig vir ’n woord, ’n geluid of ’n gebaar.','Probeer vandag met regte speelgoed of sokkies uit die wasgoedmandjie.','Praat oor wat jou kind kies. Bou net een of twee woorde by.','Gee julle speelgoed name en ruil rolle. Laat jou kind die leiding neem.','Volg jou kind se belangstelling en stop terwyl dit nog lekker is.'][(p.num-1)%5]}</span></p>
 ${btn('home','Kies ’n ander speletjie','linkbtn')}</div>`)
}
function topicPage(t){
 lastTopic=t;shell('topicPage',`<div class="inner"><div class="sectionhead">${backBtn('home','Tuis')}<strong>${LESSE[t].length} speletjies</strong></div>
 <div class="categoryhead" style="--tile:${paint[t]}">${topic(t)}<div><h1>${TEMAS[t][0]}</h1><p>${TEMAS[t][1]}</p></div></div>
 <div class="lessons">${LESSE[t].map((l,i)=>lessonBtn(t,i,'start:'+t+':'+i,completed(t,i),t===11?SKRIF[i]:'')).join('')}</div></div>`)
}

const color=i=>`<span class="swatch" role="img" aria-label="${KLEUR[i]}" style="--fill:${PALET[i]}"></span>`;
const shape=i=>`<span class="shape s${i}" role="img" aria-label="${VORMS[i]}"></span>`;
const scene=(t,i)=>art(t===6?'stories':'faith',i,LESSE[t][i][0],'scene');
const freeTypes=[2,7,8];
function setup(t,i,dailyIndex=-1){
 const l=LESSE[t][i];fromDay=dailyIndex>=0;slot=dailyIndex;
 playing={t,i,l,n:i+1,step:0,sel:[],ready:false,win:false,retry:false,action:0,stage:0};
 let g=playing;lastTopic=t;
 if(t===1||t===3)g.choices=mix([i,...mix((t===1?KLEUR:VORMS).map((_,z)=>z).filter(z=>z!==i&&(i>1||z<2))).slice(0,i>1?2:1)]);
 if(t===4)g.choices=mix([l[2],...mix(DIERE.filter(x=>x!==l[2])).slice(0,i<2?1:2)]);
 if(t===10)g.choices=mix([...OPDRAG[i],...[[8],[8,10],[13],[6],[12]][i]]);
 if(t===9){g.choices=mix([[0,1],[.55,.78,1],[1,.55,.78],[1,3],[5,5,4,11]][i]);g.pattern=mix([0,1])}
 game()
}
function tile(act,html,desc,cl='',attrs=''){return btn(act,html,'pick '+cl,`aria-label="${safe(desc)}" ${attrs}`)}
function game(say=true){
 stop();page='game';const g=playing,{i,t,l,n,sel,step,ready,win}=g;
 let text=l[1],panel='',tip='',next='Speel by die huis',can=false,alt='',wide=false,progress='';
 const speakable=(t===6||t===11);
 const choiceList=(choices,render,describe)=>`<div class="choices k${choices.length}">${choices.map((k,x)=>tile('answer:'+x,render(k,x),describe(k),sel.includes(x)?'chosen':'',sel.includes(x)?'aria-pressed="true"':'')).join('')}</div>`;
 if(t===0){
  text=step?'give'+n:'count';can=win;next=step?'Speel by die huis':'Kies self';
  const limit=step?n+1:n;
  tip=step?'Tik om te kies of weg te neem. Tik dan op “Klaar”.':'Tel stadig. Raak net een keer aan elke karretjie.';
  panel=`<div class="counter" aria-live="polite">${sel.length?sel.length+' '+(sel.length===1?'karretjie':'karretjies'):'&nbsp;'}</div><div class="choices cars k${limit}">${times(limit,x=>tile('car:'+x,obj(x%2), 'Karretjie '+(x+1),sel.includes(x)?'chosen':'',`aria-pressed="${sel.includes(x)}"`))}</div>`;
  if(!win&&step)alt=btn('verify',ic('check')+'Klaar','primary','id="verify"');
  if(win){text=GETAL[n];tip=step?'Probeer nou dieselfde met speelgoed.':'Tel weer saam. Hoeveel is daar altesaam?'}
 }else if(t===1||t===3){
  const col=t===1, names=col?KLEUR:VORMS,draw=col?color:shape;
  text=step?l[1]:(col?'pair':'find');
  tip=step?'Luister na die woord. Kies die regte prentjie.':col?'Kies die kleur wat dieselfde is.':'Soek dieselfde vorm.';
  if(!step)panel=`<div class="model">${draw(i)}</div>`;
  panel+=choiceList(g.choices,draw,k=>names[k]);
  next=step?'Speel by die huis':'Luister en kies';can=win;
  if(win){text=(col?'c':'v')+n;tip=step?'Wag ’n bietjie. Gee jou kind kans om die woord self te gebruik.':'Dit pas! Probeer nou sonder die voorbeeld.'}
 }else if(freeTypes.includes(t)){
  const pic=t===2?obj(l[2]):face(l[2]);
  panel=btn('do',pic,'single toy'+i,'aria-label="Speel die beweging en hoor die sin"');
  tip=t===2?['Maak die geluid saam. Wag vir jou kind se eie beurt.','Rol ’n denkbeeldige bal terug. Wie se beurt is dit?','Speel winkel. Jou kind kan ook wys wat julle moet koop.','Laat julle arms vlerke wees.','Laat jou vingers soos ’n padda spring.'][i]:t===7?'Neem beurte. Enige gevoel is welkom.':'Sit die foon neer en doen dit saam. Stop as julle moeg raak.';
  can=true
 }else if(t===4||t===10){
  let want=t===4?[l[2]]:OPDRAG[i];
  panel=choiceList(g.choices,(k,x)=>obj(k)+(sel.includes(x)&&want.length>1?`<b class="position">${sel.indexOf(x)+1}</b>`:''),k=>NAME[k]);
  if(t===10&&want.length>1)progress=`<div class="dots">${times(want.length,x=>`<i class="${x<sel.length?'fill':''}"></i>`)}</div>`;
  if(win)text=t===4?'a'+n:'yes';
  tip=t===4?(win?'Maak die geluid saam. Hoe beweeg die dier?':'Tik op die dier wat by die leidraad pas.'):win?'Nou kan julle rolle ruil.':want.length>1?'Tik in die volgorde wat jy hoor.':'Tik op die prent wat pas.';
  can=win
 }else if(t===5){
  panel=`<div class="road ${g.action%2?'over':''} ${i===1?'quick':''}"><div class="roadend">${obj(i===3?13:12)}</div><div class="caravan">${obj(i%2)}</div></div>`;
  const label=[g.action%2?'Terug':'Ry!',g.action%2?'Vinniger':'Stadig',g.action%2?'Weer':'Ry huis toe',g.action%2?'Weer':'Ry tot by die boom',g.action%2?'Jou beurt':'My beurt'][i];
  alt=btn('drive',ic('play')+label,'primary '+(g.action?'pale':''));
  can=i===1||i===4?g.action>=2:g.action>0;
  tip=['Laat die kar aan die ander kant stop. Sê saam “Stop!”','Ry stadig heen en vinniger terug.','Parkeer die kar by die huis.','Parkeer die kar langs die boom.','Tik om die beurt. Gee die foon terug aan jou grootmens.'][i];
 }else if(speakable){
  text=(t===6?'s':'b')+n+step;wide=true;
  panel=scene(t,i);
  tip=(t===11?SKRIF[i]+' · ':'')+(['Kyk saam. Wat sien julle?','Wag ’n oomblik. Wat gebeur volgende?','Laat jou kind in eie woorde vertel of wys.'][step]);
  if(step>0)alt=btn('prev',ic('again')+'Vorige sin','smallbtn');
  next=step<2?'Volgende sin':'Speel by die huis';can=true;
  progress=`<div class="dots">${times(3,x=>`<i class="${x<=step?'fill':''}"></i>`)}</div>`
 }else if(t===9){
  const patt=g.pattern,labels=['blou of rooi','grootte','grootte','appels','prentjie'];
  if(i===0)panel=`<div class="sequence">${obj(patt[0])+obj(patt[1])+obj(patt[0])}${win?obj(patt[1]):'<span>?</span>'}</div>`;
  panel+=choiceList(g.choices,k=>i===0||i===4?obj(k):i===3?`<span class="apples">${times(k,()=>obj(8))}</span>`:`<span style="width:${k*100}%">${obj(i===1?8:2)}</span>`,k=>i===0||i===4?NAME[k]:i===3?(k+' '+(k===1?'appel':'appels')):k===1?'groot':k<.6?'klein':'middelgroot');
  if(win)text='yes';tip=win?'Probeer dit nou met dinge in die kamer.':['Tik op die kar wat pas.','Kyk mooi na die appels.','Kyk mooi na die eendjies.','Tel die appels in elke groep.','Tik op albei prente wat dieselfde lyk.'][i];
  can=win
 }
 g.current=text;g.can=can;const showHint=!can&&t!==5;
 app.innerHTML=`<main class="playarea" style="--tile:${paint[t]}">
  <div class="playhead">${kind?slotBtn():btn('exit',ic('x'),'round','aria-label="Sluit speletjie"')}<div><b>${t===0?TEMAS[t][0]:l[0]}</b>${progress}</div>${kind?'<span class="round spasie" aria-hidden="true"></span>':soundBtn()}</div>
  <section class="stage ${wide?'wide':''}"><div class="guide">${mia()}<div class="speech"><h1 aria-live="polite">${safe(STEM[text][0])}</h1>${btn('hear',ic('sound')+'Luister','listen')}</div></div>
   <div class="board ${TIPE[t]}">${panel}</div>
   <p id="tip" class="tip ${g.retry?'retry':''}" role="status">${g.retry?(t===0?'Tel weer. Kies net '+TEL[n]+'.':'Kom ons kyk weer saam.'):tip}</p>
   <div class="commands">${kind?(t===5?alt:''):alt}${kind?(showHint?btn('show',ic('bulb')+'Wys my','smallbtn'):''):can?btn('next',next,'primary'):showHint?btn('show',ic('bulb')+'Wys my','smallbtn'):''}</div>
   ${can||kind?'':btn('skip','Speel sonder die foon','skip linkbtn')}
  </section></main>`;
 if(say){resetScroll();speak(text)}
 if(kind)wys()
}
function wrong(){
 if(kind&&(playing.foute=(playing.foute||0)+1)>=2){playing.foute=0;model();return}
 playing.retry=true;
 const tip=$('#tip');tip.textContent=playing.t===0?'Tel weer saam. Kies net '+TEL[playing.n]+'.':'Kom ons kyk weer saam.';tip.classList.add('retry');speak('again')
}
function reply(x){
 let g=playing,{t,i,choices:c,sel,win}=g;if(win)return;
 if(t===9&&i===4){
 if(sel.includes(x)){g.sel=[];game(false);return}
 if(!sel.length){sel.push(x);game(false);return}
 if(c[sel[0]]!==c[x]){g.sel=[];game(false);wrong();return}
 }else{
 if(sel.includes(x))return;
 let correct=t===4?DIERE[i]:t===10?OPDRAG[i][sel.length]:t===9?[g.pattern[1],1,.55,3][i]:i;
 if(c[x]!==correct){if(t===10&&sel.length)g.sel=[];game(false);wrong();return}
 }
 g.sel.push(x); g.retry=false;
 if(t===10&&g.sel.length<OPDRAG[i].length){game(false);return}
 g.win=true;game()
}
function model(){
 const g=playing,{t,i,n,choices:c}=g;g.retry=false;
 if(t===0){g.sel=Array.from({length:n},(_,j)=>j)}
 else if(t===9&&i===4)g.sel=c.map((k,x)=>k===5?x:-1).filter(x=>x>=0);
 else if(t===10)g.sel=OPDRAG[i].map(k=>c.indexOf(k));
 else g.sel=[c.indexOf(t===4?DIERE[i]:t===9?[g.pattern[1],1,.55,3][i]:i)];
 g.win=true;game(false);$('#tip').textContent='Mia wys hoe. Kyk saam en probeer weer as julle wil.';
 if(!kind)$('.commands').insertAdjacentHTML('afterbegin',btn('retry','Self probeer','smallbtn'));
 speak(t===0?[...g.sel.map(x=>'n'+(x+1)),GETAL[n]]:g.l[1])
}
function next(){
 const g=playing;
 if(([0,1,3].includes(g.t)&&g.step===0)||([6,11].includes(g.t)&&g.step<2)){
 g.step++;g.sel=[];g.win=false;g.retry=false;g.foute=0;g.wag=0;if(g.choices)g.choices=mix(g.choices);game()
 }else outside()
}
function outside(){
 if(kind){padVolgende();return}
 const g=playing,[name,key,pic,play,observe,easy,more]=g.l;
 stop();page='outside';
 app.innerHTML=`<main class="wrap inner out"><div class="sectionhead">${btn('backgame',ic('again')+'Speel weer','smallbtn')}${soundBtn()}</div>
 <div class="offcard" style="--tile:${paint[g.t]}">${topic(g.t)}<div><h1>Speel sonder die foon</h1><p>${play}</p></div></div>
 <p class="hint">${ic('bulb')}<span>${observe}</span></p>
 <details class="fold"><summary>${g.t===11?'Makliker speel en saam bid':'Maak dit makliker of probeer meer'}</summary><p><b>Makliker</b> · ${easy}</p><p><b>${g.t===11?'Bid saam':'Probeer ook'}</b> · ${more}</p></details>
 <div class="commands">${btn('save',ic('check')+'Klaar gespeel','primary')}${btn('exit','Los vir later','linkbtn')}</div></main>`;
 resetScroll();speak('away')
}
function record(){
 const {t,i}=playing,q=plan();
 q.chosen.forEach(([topic,num],s)=>{if(t===topic&&i===num&&!q.done.includes(s))q.done.push(s)});
 const all=q.done.length===3;stop();page='finish';
 app.innerHTML=`<main class="wrap inner finish"><div class="endcover">${mia()}</div><h1>${all?'Dankie vir die lekker speel!':'Dankie vir jou beurt!'}</h1>
 <p>${all?'Julle het vandag se drie speletjies gespeel. Tyd vir ’n ruskans.':'Julle kan enige tyd verder speel.'}</p>
 <div class="commands">${btn(fromDay&&!all?'plan':'home',ic(fromDay&&!all?'calendar':'house')+(fromDay&&!all?'Vandag se plan':'Tuis'),'primary')}${btn('restart',ic('again')+'Speel weer','smallbtn')}</div></main>`;resetScroll();speak('bye')
}

function parents(tab='guide'){
 let content='';
 if(tab==='settings'){
 content=`<h2>Waar begin ons?</h2><p>Kies ’n vlak wat vir julle lekker is. Dit geld solank hierdie blad oop is. Wanneer julle die speelplek toemaak, verval die keuses.</p>
 ${mainTopics.map(t=>`<fieldset class="levels"><legend>${TEMAS[t][0]}</legend><div class="marks">${LESSE[t].map((l,i)=>btn('set:'+t+':'+i,l[0],'mark',`aria-pressed="${data.level[t]===i}"`)).join('')}</div></fieldset>`).join('')}
 <div class="hint">${ic('calendar')}<span>Elke speeldag bring tel en kleure saam met ’n derde speletjie. Dit wissel tussen praat, stories, dink, luister, diere, karre, vorms, Bybeltyd, gevoel en beweging. Gesels deur al drie. Kies ’n ander tema op die tuisblad wanneer julle wil.</span></div>
 ${btn('plan','Sien vandag se plan','primary')}`
 }else{
 content=`<h2>Speel vir ’n paar minute op ’n slag</h2><p>Gemaak vir kleuters van omtrent 3 tot 4 jaar met ’n grootmens langs hulle. Jy lei die spel. Gee die foon ’n ruskans sodra julle die idee het en probeer dit met regte voorwerpe.</p>
 <h3>Praat saam</h3><p>Volg jou kind se belangstelling. As jy “my karretjie” hoor, sê “Ja, jou karretjie ry!” Wag rustig vir ’n gebaar, ’n klank of ’n sin. Gee een opdrag op ’n slag. Dis reg om te wys, stil te bly of twee tale te meng.</p>
 <h3>Tel wat julle kan raak</h3><p>Skuif een ding vir elke telwoord. Sê laastens hoeveel daar altesaam is. Probeer later met ’n ander groep speelgoed. Hou kleure apart van vorms wanneer julle iets nuuts leer.</p>
 <h3>Gesels oor die prente</h3><p>Stop tussen sinne. Laat jou kind voorspel, wys, uitbeeld of ’n nuwe einde gee. Lees ’n gunsteling weer. Probeer die storie later sonder die prent.</p>
 <h3>Hou dit veilig</h3><p>Bly naby. Kies groot, veilige speelgoed sonder los dele. Speel op ’n oop, gelyke plek. Pas elke beweging aan sodat julle gemaklik kan deelneem. ’n Paar minute saam is genoeg. Die WGO beveel vir 3- en 4-jariges hoogstens ’n uur se sittende skermtyd per dag aan. Minder is beter.</p>
 <h3>Wanneer julle bekommerd is</h3><p>As dit dikwels moeilik is om jou kind te verstaan, bespreek dit nou met jou kliniek of dokter. Vra oor ’n gehoortoets en ’n spraak- en taalassessering wat al die kind se tale in ag neem. Kry gou hulp as vaardighede verlore gaan. Moenie wag vir ’n reeks speletjies om klaar te wees nie.</p>
 <p>Mia is ’n getekende karakter met voorafgemaakte, sintetiese klank. Sy luister nie na julle nie en beoordeel geen uitspraak nie. Hierdie speletjies is nie ’n toets of terapie nie.</p>
 <details class="fold"><summary>Waarop die idees berus</summary><p>SA se nasionale kurrikulumraamwerk van geboorte tot vier jaar · IES, Teaching Math to Young Children · Harvard, Serve and Return · EEF, ShREC en Interactive Reading · ASHA, 3–4 jaar · American Academy of Pediatrics · Wêreldgesondheidsorganisasie.</p><p>Die roetine, volgorde en speletjies is ons eie ontwerp. Dit is nie ’n gestandaardiseerde program nie.</p></details>`
 }
 shell('parents',`<div class="inner"><div class="sectionhead"><h1>Vir ouers</h1>${backBtn('home','Kies self')}</div>
 <div class="padblok"><h2>Mia se pad</h2><p>Jou kind is by speletjie ${padPlek()+1} van ${PAD.length}. Die speletjies gaan vanself verder en die foon onthou waar jou kind opgehou het.</p>
 <div class="commands">${btn('kidhome',ic('play')+'Terug na Mia se pad','primary')}${btn('padvoor',ic('again')+'Begin van voor af','smallbtn')}${embedded?btn('toe',ic('x')+'Maak Mia toe','smallbtn'):''}</div></div>
 <p class="hint">${ic('lock')}<span>Geen name of opnames nie. Die foon onthou net by watter speletjie jou kind in Mia se pad is. Die dagplan se regmerkies en julle keuses verdwyn wanneer die speelplek toemaak.</span></p>
 <div class="tabs">${[['guide','Wenke'],['settings','Beginvlak']].map(([id,txt])=>btn('tab:'+id,txt,tab===id?'active':'')).join('')}</div>
 <section class="notes">${content}</section></div>`)
}
function exitPlay(){if(fromDay)day();else topicPage(lastTopic)}
function goBack(){
 if(page==='game'||page==='outside'){exitPlay();return}
 if(page!=='home')home()
}
function chooseDateSlot(index){const [t,i]=plan().chosen[index];setup(t,i,index)}
function refreshLevel(t,i){
 const q=plan();data.level[t]=i;
 q.chosen.forEach((a,s)=>{if(a[0]===t&&a[1]!==i){a[1]=i;q.done=q.done.filter(x=>x!==s)}});
 const scroll=window.scrollY;parents('settings');window.scrollTo(0,scroll);toast('Beginvlak aangepas.')
}
function toggleSound(){
 data.sound=!data.sound;stop();const b=$('.sound');
 if(b){b.innerHTML=ic(data.sound?'sound':'quiet');b.setAttribute('aria-label',data.sound?'Skakel klank af':'Skakel klank aan');b.setAttribute('aria-pressed',String(data.sound))}
 if(data.sound&&page==='game')speak(playing.current);
 else if(data.sound&&page==='home')speak('hello');
 else toast(data.sound?'Klank aan':'Klank af')
}
function act(el){
 const [k,v,w]=el.dataset.do.split(':'),x=Number(v),y=Number(w);let g=playing;
 switch(k){
 case 'home':home();break;
 case 'pad':padBegin();break;
 case 'kidhome':kidHome();break;
 case 'slot':hek();break;
 case 'hek':if(v==='1'&&embedded){stop();window.frameElement?.dispatchEvent(new Event('mia-toe'))}else kidHome();break;
 case 'padvoor':stoorPlek(0);parents();toast('Mia se pad begin weer by die eerste speletjie.');break;
 case 'toe':stop();window.frameElement?.dispatchEvent(new Event('mia-toe'));break;
 case 'sound':toggleSound();break;
 case 'hello':case 'hear':case 'do':
  if(!data.sound){data.sound=true;const sb=$('.sound');if(sb)sb.outerHTML=soundBtn()}
  if(k==='do'){el.classList.remove('bounce');void el.offsetWidth;el.classList.add('bounce')}
  speak(k==='hello'?'hello':g.current);break;
 case 'parents':parents();break;
 case 'tab':parents(v);break;
 case 'set':refreshLevel(x,y);break;
 case 'plan':day();break;
 case 'daily':chooseDateSlot(x);break;
 case 'topic':topicPage(x);break;
 case 'start':setup(x,y);break;
 case 'restart':case 'backgame':setup(g.t,g.i,fromDay?slot:-1);break;
 case 'exit':exitPlay();break;
 case 'answer':reply(x);break;
 case 'car':{
  if(g.win)break;let index=g.sel.indexOf(x);
  if(g.step&&index===-1&&g.sel.length>=g.n){wrong();break}
  if(index>-1){if(!g.step)break;g.sel.splice(index,1)}
  else g.sel.push(x);
  g.retry=false;
  if(g.sel.length===g.n&&(!g.step||kind))g.win=true;
  game(false);
  const count=g.sel.length;
  if(count)speak(g.win?['n'+count,GETAL[count]]:'n'+count);
  const same=$('[data-do="car:'+x+'"]');if(same)same.focus({preventScroll:true});break}
 case 'verify':if(g.sel.length===g.n){g.win=true;g.retry=false;game()}else wrong();break;
 case 'show':model();break;
 case 'retry':g.sel=[];g.win=false;g.retry=false;if(g.choices)g.choices=mix(g.choices);game();break;
 case 'drive':{
  g.action++;
  const here=window.scrollY;
  game(false);const road=$('.road');road.classList.toggle('over',g.action%2===0);void road.offsetWidth;road.classList.toggle('over',!!(g.action%2));
  window.scrollTo(0,here);speak(g.i===4?'share':'ride');break}
 case 'next':next();break;
 case 'prev':g.step--;game();break;
 case 'skip':outside();break;
 case 'mark':note(v,y,el);break;
 case 'save':record();break;
 }
}
app.addEventListener('click',e=>{
 clearTimeout(wagTimer);if(playing)playing.wag=0;
 let b=e.target.closest('button[data-do]');if(b&&app.contains(b))act(b);
 if(kind&&page==='game')setTimeout(()=>{if(kind&&page==='game'&&player.paused&&!document.body.classList.contains('speaking'))wag()},400)
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(kind&&page==='game'&&playing)setTimeout(()=>{if(!document.hidden&&page==='game')speak(playing.current)},500);else if(['plan','home'].includes(page)&&data.day?.date!==today())page==='plan'?day():home()});
window.addEventListener('pagehide',stop);
// Dieselfde oorsprong. Die ouerblad kan sy eie Terug-knoppie hierheen stuur.
function handleBack(){
 stop();
 if(kind){if(page==='kidhome')hek();else kidHome();return true}
 if(page==='home'){kidHome();return true}
 goBack();return true
}
if(embedded){
 window.kleinHoopTerug=handleBack;
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   e.preventDefault();
   handleBack()
  }
 });
}else{
 window.addEventListener('keydown',e=>{if(e.key==='Escape')handleBack()});
 window.addEventListener('popstate',()=>{handleBack();history.pushState({kh:true},'','')});
 app.addEventListener('click',()=>{if(page!=='kidhome'&&!history.state?.kh){try{history.pushState({kh:true},'','')}catch{}}});
}
kidHome()
})();
