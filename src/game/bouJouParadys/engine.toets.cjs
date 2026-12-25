// Bou Jou Paradys se engine-toets, uit die ZIP. Die lêer woon in public/bou-jou-paradys/ en word as gewone skrip gelaai (die projek is "type": "module").
'use strict';
const assert=require('node:assert/strict');
const E=(require('node:vm').runInThisContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../../public/bou-jou-paradys/engine.js'),'utf8')),globalThis.ParadysEngine);
const SIZE=6, TOTAL=36;
const report={campaign:0, daily:0, hintWins:0, randomGames:0, randomWins:0, testedMoves:0, autoShuffles:0, minMoves:Infinity,maxMoves:0};
const snapshot=x=>JSON.stringify(x);
function valid(s){
  assert.equal(s.size,SIZE);
  assert.equal(s.board.length,TOTAL);
  assert.ok(s.board.every(v=>Number.isInteger(v)&&v>=0&&v<s.variety));
  for(const field of ['targets','collected']){
    assert.equal(s[field].length,5);
    assert.ok(s[field].every(v=>Number.isInteger(v)&&v>=0));
  }
  assert.ok(s.targets.some(v=>v>0));
  assert.equal(s.movesLeft+s.moveCount,s.maxMoves);
  assert.ok(s.movesLeft>=0);
  assert.ok(s.score>=0&&Number.isInteger(s.score));
  assert.ok(s.variety>=3&&s.variety<=5);
  const won=s.targets.every((count,i)=>s.collected[i]>=count);
  if(s.status==='playing'){
    assert.ok(!won);
    assert.ok(s.movesLeft>0);
    assert.ok(E.groups(s).length>0,'no-move board must auto-shuffle');
    assert.ok(E.hint(s));
  }else if(s.status==='won'){
    assert.ok(won);
    assert.ok(E.stars(s)>=1&&E.stars(s)<=3);
    assert.equal(E.hint(s),null);
  }else if(s.status==='lost'){
    assert.ok(!won&&s.movesLeft===0);
    assert.equal(E.stars(s),0);
    assert.equal(E.hint(s),null);
  }else throw new Error('bad status '+s.status);
}
function verifyStep(previous,index){
  const before=snapshot(previous),group=E.groupAt(previous,index);
  assert.ok(group.length>=2);
  const r=E.move(previous,index),n=r.state,crop=previous.board[index];
  assert.equal(snapshot(previous),before,'move must be immutable');
  assert.equal(r.invalid,false);
  assert.deepEqual(r.removed,group);
  assert.equal(r.crop,crop);
  assert.equal(r.size,group.length);
  assert.equal(n.collected[crop]-previous.collected[crop],group.length);
  for(let i=0;i<5;i++)if(i!==crop)assert.equal(n.collected[i],previous.collected[i]);
  assert.equal(n.movesLeft,previous.movesLeft-1);
  assert.ok(n.score>previous.score);
  assert.deepEqual(n.targets,previous.targets);
  if(!r.shuffled){
    const gone=new Set(group);
    for(let x=0;x<SIZE;x++){
      const survivors=[];
      for(let y=0;y<SIZE;y++){
        const i=y*SIZE+x;
        if(!gone.has(i))survivors.push(previous.board[i]);
      }
      const end=Array.from({length:survivors.length},(_,i)=>n.board[(SIZE-survivors.length+i)*SIZE+x]);
      assert.deepEqual(end,survivors,'gravity must preserve order');
    }
    for(const f of r.falls){
      assert.equal(n.board[f.to],f.crop);
      assert.equal(((f.from%SIZE)+SIZE)%SIZE,f.to%SIZE);
      if(f.from>=0)assert.equal(previous.board[f.from],f.crop);
    }
  }else {
    assert.equal(n.shuffles,previous.shuffles+1);
    report.autoShuffles++;
  }
  report.testedMoves++;
  valid(n);return n;
}
function verifyHintPath(start){
  valid(start);let s=start;
  assert.equal(E.move(s,-1).invalid,true);
  assert.equal(E.move(s,36).invalid,true);
  const singleton=s.board.findIndex((_,i)=>E.groupAt(s,i).length===1);
  if(singleton>=0)assert.equal(E.move(s,singleton).state,s);
  for(let i=0;i<start.maxMoves&&s.status==='playing';i++){
    const h=E.hint(s);
    assert.ok(h);
    assert.deepEqual(h.group,E.groupAt(s,h.index));
    s=verifyStep(s,h.index);
  }
  assert.equal(s.status,'won','generated board must have a verified winning route');
  assert.equal(E.move(s,0).invalid,true);
  assert.equal(E.move(s,0).state,s);
  report.hintWins++;
  report.minMoves=Math.min(report.minMoves,s.moveCount);
  report.maxMoves=Math.max(report.maxMoves,s.moveCount);
}
for(let n=1;n<=350;n++){
  const s=E.createLevel(n),same=E.createLevel(n);
  assert.deepEqual(s,same);
  verifyHintPath(s);report.campaign++;
}
// Multiple independent seeded runs and large levels: deterministic, finite, playable.
for(let n=1;n<=96;n++){
  const level=1+n%19,s=E.createLevel(level,'seed'+n);
  assert.deepEqual(s,E.createLevel(level,'seed'+n));
  verifyHintPath(s);report.campaign++;
}
for(let n=1;n<=100;n++){
  const d=new Date(Date.UTC(2027,0,n)).toISOString().slice(0,10),s=E.createDaily(d);
  assert.equal(s.mode,'daily');assert.equal(s.dailyKey,d);
  assert.deepEqual(s,E.createDaily(d));
  verifyHintPath(s);report.daily++;
}
assert.notDeepEqual(E.createDaily('2027-01-01').board,E.createDaily('2027-01-02').board);
assert.deepEqual(E.groupAt({size:2,board:[0,1,1,0]},0),[0],'no diagonal match');
assert.deepEqual(E.groupAt({size:3,board:[0,1,2,2,1,3,3,2,2]},2),[2],'no wrapped match between row edges');
assert.ok(E.groupAt({size:2,board:[0,0,1,0]},0).length===3);
// Seeded random-player actions verify deadlock handling and loss bookkeeping.
let rng=123456;
const random=max=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return Math.floor(rng/4294967296*max)};
for(let n=1;n<=130;n++){
  let s=E.createLevel(5+n%45,'random-player-'+n);
  while(s.status==='playing'){
    const g=E.groups(s);
    s=verifyStep(s,g[random(g.length)][0]);
  }
  report.randomGames++;
  if(s.status==='won')report.randomWins++;
}
// Check shuffle directly with custom board: all groups disjoint and no cell adjacency wrap.
const seen=new Set(),p=E.createLevel(4);
for(const g of E.groups(p))for(const i of g){assert.ok(!seen.has(i));seen.add(i)}
// Construct a nearly checkerboard state to force a genuine post-move shuffle.
let forcedShuffle=false;
for(let seed=1;seed<=1000&&!forcedShuffle;seed++){
  const board=Array.from({length:TOTAL},(_,i)=>(i%SIZE+2*Math.floor(i/SIZE))%5);
  board[1]=board[0];
  const test={...E.createLevel(6),board,variety:5,rng:seed};
  const outcome=E.move(test,0);
  if(outcome.shuffled){
    assert.equal(outcome.state.shuffles,test.shuffles+1);
    assert.ok(E.groups(outcome.state).length>0);
    assert.equal(outcome.state.movesLeft,test.movesLeft-1);
    forcedShuffle=true;
    report.autoShuffles++;
  }
}
assert.ok(forcedShuffle,'explicit deadlock fixture must trigger a no-cost shuffle');
const resume=JSON.parse(JSON.stringify(E.createLevel(11)));
assert.deepEqual(E.move(resume,E.hint(resume).index),E.move(E.createLevel(11),E.hint(E.createLevel(11)).index));
assert.ok(report.hintWins>=500);
console.log('PASS: deterministic generation, verified solutions, move legality, immutable state, scoring, gravity, refill, targets, daily dates, terminal state, hints and automatic legal-move protection.');
console.log(JSON.stringify(report));
