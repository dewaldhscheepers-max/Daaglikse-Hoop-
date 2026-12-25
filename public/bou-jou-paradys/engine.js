/* Bou Jou Paradys — dependency-free original harvest puzzle.
 * Pure functions: all gameplay is deterministic and serializable.
 * Crops 0..4 = wheat, grapes, olives, figs, pomegranates.
 */
(function(root,factory){
  const api=factory();
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.ParadysEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const SIZE=6,CROPS=5;
  function hash(v){
    const s=String(v);let h=2166136261;
    for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
    return h>>>0;
  }
  function draw(holder,max){
    holder.rng=(Math.imul(holder.rng,1664525)+1013904223)>>>0;
    return Math.floor(holder.rng/4294967296*max);
  }
  function adjacent(i,size){
    const y=Math.floor(i/size),x=i%size;
    const a=[];
    if(y>0)a.push(i-size);
    if(x+1<size)a.push(i+1);
    if(y+1<size)a.push(i+size);
    if(x>0)a.push(i-1);
    return a;
  }
  function groupAt(state,index){
    if(!state||!Array.isArray(state.board)||!Number.isInteger(index)||index<0||index>=state.board.length)return [];
    const b=state.board,value=b[index];
    if(!Number.isInteger(value)||value<0||value>=CROPS)return [];
    const group=[index],seen=new Set(group);
    for(let j=0;j<group.length;j++)for(const n of adjacent(group[j],state.size)){
      if(b[n]===value&&!seen.has(n)){seen.add(n);group.push(n)}
    }
    return group.sort((a,b)=>a-b);
  }
  function groups(state){
    const seen=new Set(),out=[];
    for(let i=0;i<state.board.length;i++){
      if(seen.has(i))continue;
      const g=groupAt(state,i);
      g.forEach(v=>seen.add(v));
      if(g.length>=2)out.push(g);
    }
    return out;
  }
  function isWon(s){return s.targets.every((target,i)=>s.collected[i]>=target)}
  function stars(state){
    if(!state||state.status!=='won')return 0;
    const portion=state.movesLeft/state.maxMoves;
    return portion>=.28?3:portion>=.10?2:1;
  }
  function hint(state){
    if(!state||state.status!=='playing')return null;
    let best=null,bestValue=-Infinity;
    for(const g of groups(state)){
      const crop=state.board[g[0]],need=Math.max(0,state.targets[crop]-state.collected[crop]);
      // A target harvest is rewarded, but useful big non-target harvests also help.
      const value=Math.min(need,g.length)*4+g.length*.65+(need>0?1.5:0);
      if(value>bestValue){bestValue=value;best={index:g[0],group:g}}
    }
    return best;
  }
  function ensureMoves(state){
    if(groups(state).length)return false;
    // First preserve the existing crop counts by deterministic Fisher–Yates shuffle.
    for(let attempt=0;attempt<12;attempt++){
      for(let j=state.board.length-1;j>0;j--){
        const i=draw(state,j+1);
        [state.board[j],state.board[i]]=[state.board[i],state.board[j]];
      }
      if(groups(state).length){state.shuffles++;return true}
    }
    // The board has 36 cells and at most five kinds, therefore a duplicate exists.
    // Force two existing equal crops together if the random shuffle was unlucky.
    for(let a=0;a<state.board.length;a++){
      const b=state.board.indexOf(state.board[a],a+1);
      if(b!==-1){
        const next=adjacent(a,state.size)[0];
        [state.board[next],state.board[b]]=[state.board[b],state.board[next]];
        state.shuffles++;return true;
      }
    }
    // Defensive fallback for invalid incoming state.
    state.board[1]=state.board[0];state.shuffles++;return true;
  }
  function invalid(state){return {state,removed:[],size:0,crop:null,invalid:true,shuffled:false,falls:[]}}
  function move(state,index){
    if(!state||state.status!=='playing')return invalid(state);
    const removed=groupAt(state,index);
    if(removed.length<2)return invalid(state);
    const crop=state.board[index],next={...state,board:state.board.slice(),collected:state.collected.slice(),targets:state.targets.slice()};
    const set=new Set(removed),falls=[],size=state.size;
    for(let x=0;x<size;x++){
      let yOut=size-1;
      // Gravity: surviving tiles have the same column and retain their ordering.
      for(let y=size-1;y>=0;y--){
        const from=y*size+x;
        if(set.has(from))continue;
        const to=yOut*size+x,c=state.board[from];
        next.board[to]=c;
        if(from!==to)falls.push({from,to,crop:c});
        yOut--;
      }
      const count=yOut+1;
      while(yOut>=0){
        const to=yOut*size+x;
        // A modest tendency to regrow alongside a crop keeps the harvest board
        // rich in satisfying clusters rather than filling it with isolated cells.
        const base=draw(next,next.variety);
        const c=yOut<size-1&&draw(next,10)<2?next.board[to+size]:base;
        next.board[to]=c;
        falls.push({from:(yOut-count)*size+x,to,crop:c});
        yOut--;
      }
    }
    next.collected[crop]+=removed.length;
    next.movesLeft--;next.moveCount++;
    next.score+=removed.length*10+Math.max(0,removed.length-2)*removed.length*2;
    let shuffled=false;
    if(isWon(next)){next.status='won'}
    else if(next.movesLeft<=0){next.status='lost'}
    else {shuffled=ensureMoves(next)}
    return {state:next,removed,size:removed.length,crop,invalid:false,shuffled,falls};
  }
  function configFor(level,selector,mode){
    const daily=mode==='daily';
    let variety=level===1&&!daily?3:level<=4&&!daily?4:5;
    let targetKinds=level<=2&&!daily?2:3;
    let maxMoves=level===1&&!daily?11:level<=4&&!daily?15:18+Math.min(5,Math.floor((level-5)/12));
    if(daily)maxMoves=18;
    const pool=[...Array(variety).keys()];
    for(let j=pool.length-1;j>0;j--){const k=draw(selector,j+1);[pool[j],pool[k]]=[pool[k],pool[j]]}
    let types=pool.slice(0,targetKinds).sort((a,b)=>a-b),targets=Array(CROPS).fill(0);
    if(level===1&&!daily){
      targets=[10,8,0,0,0];
    }else{
      const base=daily?10:level===2?9:level<=4?8:8+Math.min(6,Math.floor((level-5)/8));
      for(const type of types)targets[type]=base+draw(selector,4);
    }
    return {variety,targets,maxMoves};
  }
  function initial(level,seed,config,attempt,mode,dailyKey){
    const state={
      level,seed,size:SIZE,mode,dailyKey:dailyKey||null,variety:config.variety,
      board:[],targets:config.targets.slice(),collected:Array(CROPS).fill(0),
      movesLeft:config.maxMoves,maxMoves:config.maxMoves,score:0,moveCount:0,
      status:'playing',rng:hash('paradys|board|'+seed+'|'+level+'|'+attempt),shuffles:0
    };
    for(let i=0;i<SIZE*SIZE;i++)state.board.push(draw(state,state.variety));
    // Fixed easy-to-spot opening groups: wheat and grapes, visually separate.
    if(level===1&&mode!=='daily'){
      for(const i of [0,1,6,7,8])state.board[i]=0;
      for(const i of [22,23,28,29,35])state.board[i]=1;
    }
    ensureMoves(state);
    state.shuffles=0;return state;
  }
  function simulate(start){
    let s=start,steps=0;
    for(let i=0;i<start.maxMoves&&s.status==='playing';i++){
      const h=hint(s);
      if(!h)break;
      const r=move(s,h.index);
      if(r.invalid)break;
      s=r.state;steps++;
    }
    return {state:s,steps};
  }
  function build(level,seed,mode,dailyKey){
    level=Math.max(1,Math.min(1000000,Math.floor(Number(level)||1)));
    if(!Number.isFinite(level))level=1;
    seed=String(seed==null?'level-'+level:seed);
    const selector={rng:hash('paradys|config|'+seed+'|'+level)};
    // Verify each generated starting board has a winning path using the public hint.
    // On rare difficult seeds, adjust the goal gently rather than releasing an untested level.
    const config=configFor(level,selector,mode);
    let best=null,bestRat=-1;
    for(let attempt=0;attempt<16;attempt++){
      const st=initial(level,seed,config,attempt,mode,dailyKey);
      const solved=simulate(st);
      if(solved.state.status==='won'){
        // The verified route always has breathing room, so one imperfect tap
        // does not ruin a level. Early levels are especially forgiving.
        const spare=level<=4&&mode!=='daily'?4:3;
        const cap=Math.max(st.maxMoves,solved.steps+spare);
        return {...st,maxMoves:cap,movesLeft:cap};
      }
      const ratio=config.targets.reduce((a,t,i)=>a+(t?Math.min(1,solved.state.collected[i]/t):0),0);
      if(ratio>bestRat){bestRat=ratio;best=st}
    }
    // Every generated route remains tested; allow a few extra moves when needed.
    for(let extra=1;extra<=8;extra++){
      const st={...best,maxMoves:best.maxMoves+extra,movesLeft:best.movesLeft+extra};
      const tested=simulate(st);
      if(tested.state.status==='won'){
        const cap=Math.max(st.maxMoves,tested.steps+3);
        return {...st,maxMoves:cap,movesLeft:cap};
      }
    }
    // A deterministic route can be exposed via the hint strategy after reducing
    // the original goals; repeat and verify until a legal winning path exists.
    const reduced={...best,targets:best.targets.slice(),maxMoves:best.maxMoves+8,movesLeft:best.movesLeft+8};
    for(let repeat=0;repeat<32;repeat++){
      const test=simulate(reduced);
      if(test.state.status==='won'){
        const cap=Math.max(reduced.maxMoves,test.steps+3);
        return {...reduced,maxMoves:cap,movesLeft:cap};
      }
      for(let i=0;i<CROPS;i++)if(reduced.targets[i]>0&&test.state.collected[i]<reduced.targets[i]){
        reduced.targets[i]=Math.max(1,reduced.targets[i]-1);
      }
    }
    // Defensive final case: target the first legal group, which is certainly achievable.
    const group=groups(reduced)[0],crop=reduced.board[group[0]];
    reduced.targets=Array(CROPS).fill(0);reduced.targets[crop]=group.length;
    return reduced;
  }
  function createLevel(level=1,seed){return build(level,seed,'campaign',null)}
  function localDateKey(){
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const get=t=>parts.find(p=>p.type===t).value;
    return get('year')+'-'+get('month')+'-'+get('day');
  }
  function createDaily(dateKey=localDateKey()){
    const d=String(dateKey),level=6+hash(d)%7;
    return build(level,'daily-'+d,'daily',d);
  }
  return {SIZE,CROPS,createLevel,createDaily,localDateKey,groupAt,groups,move,hint,stars};
});
