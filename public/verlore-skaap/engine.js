/* 99+1 · Die Verlore Skaap · deterministic, dependency-free puzzle engine.
 * Masks represent exits from a tile: N=1 E=2 S=4 W=8.
 * The board is a flat, row-major array of mutable tiles.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.SheepEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const N=1, E=2, S=4, W=8;
  const bits=[N,E,S,W], dr=[-1,0,1,0], dc=[0,1,0,-1];

  function rotateMask(mask) {
    return (((mask & 15) << 1) & 15) | ((mask & 8) >> 3);
  }

  function rotationsTo(current, target) {
    for (let step=0; step<4; step++) {
      if (current === target) return step;
      current=rotateMask(current);
    }
    return Infinity;
  }

  function hashString(value) {
    const string=String(value);
    let h=2166136261;
    for (let j=0;j<string.length;j++) {
      h ^= string.charCodeAt(j);
      h = Math.imul(h, 16777619);
    }
    return h>>>0;
  }

  function randomSource(seed) {
    let state=hashString(seed);
    return function () {
      state=(state+0x6D2B79F5)>>>0;
      let t=state;
      t=Math.imul(t^(t>>>15),t|1);
      t^=t+Math.imul(t^(t>>>7),t|61);
      return ((t^(t>>>14))>>>0)/4294967296;
    };
  }

  function randomInt(random,limit) {
    return Math.floor(random()*limit);
  }

  function shuffle(array,random) {
    const result=array.slice();
    for(let j=result.length-1;j>0;j--){
      const k=randomInt(random,j+1);
      [result[j],result[k]]=[result[k],result[j]];
    }
    return result;
  }

  function adjacent(index, direction, size) {
    const row=Math.floor(index/size)+dr[direction];
    const col=index%size+dc[direction];
    return row>=0 && row<size && col>=0 && col<size ? row*size+col : -1;
  }

  function directionBetween(from,to,size) {
    for(let d=0;d<4;d++) if(adjacent(from,d,size)===to) return bits[d];
    throw new Error('Route contains non-adjacent tiles.');
  }

  function unpack(board,size) {
    if(board && !Array.isArray(board) && Array.isArray(board.tiles)) {
      return {tiles:board.tiles,size:board.size,start:board.start,goal:board.goal};
    }
    return {
      tiles:board,
      size:size,
      start:Array.isArray(board) ? board.findIndex(t=>t.kind==='start') : -1,
      goal:Array.isArray(board) ? board.findIndex(t=>t.kind==='goal') : -1
    };
  }

  function search(board,size) {
    const {tiles,size:n,start,goal}=unpack(board,size);
    if (!Array.isArray(tiles)||!Number.isInteger(n)||n<=0||tiles.length!==n*n||
        !Number.isInteger(start)||start<0||start>=tiles.length) {
      return {order:[],parents:[],start:-1,goal:-1};
    }
    const parents=new Int32Array(tiles.length).fill(-2);
    const order=[start];
    parents[start]=-1;
    for(let head=0;head<order.length;head++) {
      const at=order[head], mask=tiles[at].mask;
      for(let d=0;d<4;d++) {
        if(!(mask & bits[d])) continue;
        const next=adjacent(at,d,n);
        if(next<0||parents[next]!==-2) continue;
        const reciprocal=bits[(d+2)%4];
        if(!(tiles[next].mask & reciprocal)) continue;
        parents[next]=at;
        order.push(next);
      }
    }
    return {order,parents,start,goal};
  }

  function connectedTiles(board,size) {
    return search(board,size).order;
  }

  function findRoute(board,size) {
    const {parents,start,goal}=search(board,size);
    if(!Number.isInteger(goal)||goal<0||goal>=parents.length||parents[goal]===-2) return [];
    const result=[];
    for(let at=goal;at!==-1;at=parents[at]) result.push(at);
    result.reverse();
    return result[0]===start ? result : [];
  }

  function makeBaseRoute(size, random) {
    // Keep the entry and exit pointing into the board for clear endpoints.
    const r0=randomInt(random,size);
    const others=Array.from({length:size},(_,k)=>k).filter(k=>k!==r0);
    const r1=others[randomInt(random,others.length)];
    let r=r0,c=1;
    const route=[r*size,r*size+c];
    while(c<size-2 || r!==r1) {
      const moves=[];
      if(c<size-2) moves.push([r,c+1]);
      if(r!==r1) moves.push([r+Math.sign(r1-r),c]);
      [r,c]=moves[randomInt(random,moves.length)];
      route.push(r*size+c);
    }
    route.push(r1*size+size-1);
    return route;
  }

  function lengthenRoute(route,size,target,random) {
    // Replace a straight route edge with three sides of an unused square.
    // This keeps every route simple without costly graph backtracking.
    const path=route.slice();
    while(path.length+2<=target) {
      const used=new Set(path), options=[];
      for(let i=1;i<path.length-2;i++) {
        const a=path[i],b=path[i+1];
        const sideDirections=a%size===b%size ? [1,3]:[0,2];
        for(const d of sideDirections) {
          const a2=adjacent(a,d,size),b2=adjacent(b,d,size);
          if(a2<0||b2<0||used.has(a2)||used.has(b2)) continue;
          options.push([i,a2,b2]);
        }
      }
      if(!options.length) break;
      const [index,a2,b2]=options[randomInt(random,options.length)];
      path.splice(index+1,0,a2,b2);
    }
    return path;
  }

  function sizeFor(level) {
    return level<=3?4:level<=9?5:6;
  }

  function routeFor(level,size,random,tutorial) {
    if(tutorial) return [4,5,1,2,6,10,11];
    let target;
    if(size===4) target=level===1?6:level===2?8:10;
    else if(size===5) target=Math.min(17,10+(level-4));
    else target=15+Math.min(8,Math.floor((level-10)/2));
    let best=[];
    for(let tries=0;tries<7;tries++) {
      const route=lengthenRoute(makeBaseRoute(size,random),size,target,random);
      if(route.length>best.length) best=route;
      if(route.length>=target-1) break;
    }
    return best;
  }

  function makeTile(mask,kind,decoration,onRoute) {
    return {mask,solution:mask,kind,decoration,onRoute};
  }

  function scramble(mask,random,minStep=1) {
    let turns=0; const options=[];
    for(let i=1;i<=3;i++) {
      turns=rotateMask(i===1?mask:turns);
      if(turns!==mask && !options.includes(turns) && rotationsTo(turns,mask)>=minStep) options.push(turns);
    }
    return options.length ? options[randomInt(random,options.length)] : rotateMask(mask);
  }

  function initialDifficulty(level,routeLength,random) {
    if(level===1) return Math.min(routeLength,2);
    if(level===2) return Math.min(routeLength,3);
    if(level===3) return Math.min(routeLength,4);
    const proportion=level<=6?0.53:level<=9?0.63:Math.min(0.86,0.68+(level-10)*0.008);
    return Math.max(2,Math.min(routeLength,Math.round(routeLength*proportion)+randomInt(random,2)));
  }

  function hint(puzzle) {
    const {tiles,size}=unpack(puzzle);
    if(!tiles || findRoute(puzzle).length) return -1;
    let route=puzzle.route;
    if(!Array.isArray(route)) {
      route=findRoute(tiles.map(tile=>({...tile,mask:tile.solution})),size);
    }
    for(const i of route) {
      const tile=tiles[i];
      if(tile.kind==='path' && tile.mask!==tile.solution && Number.isFinite(rotationsTo(tile.mask,tile.solution))) return i;
    }
    return -1;
  }

  function generate(level=1,seed) {
    level=Number(level);
    level=Number.isFinite(level)?Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(level))):1;
    const size=sizeFor(level);
    const seedValue=seed===undefined?'campaign':String(seed);
    const random=randomSource('sheep-99-v1|'+seedValue+'|'+level);
    const tutorial=level===1 && seedValue==='campaign';
    const route=routeFor(level,size,random,tutorial);
    const start=route[0],goal=route[route.length-1];
    const tiles=Array.from({length:size*size},(_,index)=>{
      const effect=random();
      // Water is decorative and impassable. Plain rock-kind grass is also non-interactive.
      const decoration=effect<0.52?'grass':effect<0.91?'rock':'water';
      return makeTile(0,'rock',decoration,false);
    });
    route.forEach((index,j)=>{
      let mask=0;
      if(j>0) mask|=directionBetween(index,route[j-1],size);
      if(j<route.length-1) mask|=directionBetween(index,route[j+1],size);
      tiles[index]=makeTile(mask,j===0?'start':j===route.length-1?'goal':'path','grass',true);
    });

    const internal=route.slice(1,-1);
    const misplaced=tutorial?[5,6]:shuffle(internal,random).slice(0,initialDifficulty(level,internal.length,random));
    for(const index of misplaced) {
      const tile=tiles[index];
      if(tutorial || level<=2) {
        // Exactly one clockwise tap fixes these tiles.
        tile.mask=rotateMask(rotateMask(rotateMask(tile.solution)));
      } else {
        tile.mask=scramble(tile.solution,random);
      }
    }

    // Extra pieces become more common with difficulty, while retaining scenery.
    let distractors=0;
    const unused=shuffle(tiles.map((tile,index)=>tile.onRoute?null:index).filter(index=>index!==null),random);
    const distractionRate=level===1?0:level<=3?0.28:level<=9?0.58:Math.min(0.93,0.7+(level-10)*0.008);
    const amount=Math.floor(unused.length*distractionRate);
    const choices=[N|S,E|W,N|E,E|S,S|W,W|N];
    for(const index of unused.slice(0,amount)) {
      const mask=choices[randomInt(random,choices.length)];
      tiles[index]=makeTile(mask,'path','grass',false);
      distractors++;
    }

    if(findRoute(tiles,size).length) {
      // Isolate the start if an alternate path accidentally started connected.
      const neighbor=route[1];
      const tile=tiles[neighbor];
      const towardStart=directionBetween(neighbor,start,size);
      while(tile.mask&towardStart) tile.mask=rotateMask(tile.mask);
    }
    const par=internal.reduce((total,i)=>total+rotationsTo(tiles[i].mask,tiles[i].solution),0);
    // "par" is the exact clockwise rotation budget to the stored solution path.
    return {size,tiles,start,goal,route,par,level,seed:seedValue,distractors};
  }

  return Object.freeze({
    generate,rotateMask,rotationsTo,findRoute,connectedTiles,hint,
    N,E,S,W
  });
});
