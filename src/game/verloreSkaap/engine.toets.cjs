'use strict';
const assert=require('node:assert/strict');
// 99+1 · Die Verlore Skaap se enjin-toets, uit die ZIP. Die enjin woon in
// public/verlore-skaap/ (die speletjie laai hom met <script src>); die projek is
// "type": "module", dus word hy hier as gewone skrip gelaai en via globalThis gelees.
require('node:vm').runInThisContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../../public/verlore-skaap/engine.js'),'utf8'));
const E=globalThis.SheepEngine;
const popcount = a => a.toString(2).replaceAll('0','').length;
function neighbors(a,b,size) {
  return Math.abs(Math.floor(a/size)-Math.floor(b/size))+Math.abs(a%size-b%size)===1;
}
function direction(a,b,size) {
  if(b===a-size) return 1;
  if(b===a+1 && Math.floor(a/size)===Math.floor(b/size)) return 2;
  if(b===a+size) return 4;
  if(b===a-1 && Math.floor(a/size)===Math.floor(b/size)) return 8;
  throw new Error('not adjacent');
}
const report={levels:0,totalPar:0,minPar:Infinity,maxPar:0,minLength:Infinity,maxLength:0};
for (let mask=0;mask<=15;mask++) {
  let rotated=mask;
  for(let d=0;d<4;d++) rotated=E.rotateMask(rotated);
  assert.equal(rotated,mask);
  assert.equal(popcount(mask),popcount(E.rotateMask(mask)));
}
assert.equal(E.rotateMask(1),2);
assert.equal(E.rotateMask(2),4);
assert.equal(E.rotateMask(4),8);
assert.equal(E.rotateMask(8),1);
assert.equal(E.rotateMask(9),3);
assert.equal(E.rotationsTo(5,10),1);
assert.equal(E.rotationsTo(5,5),0);
assert.equal(E.rotationsTo(3,9),3);
assert.equal(E.rotationsTo(3,5),Infinity);

function verify(level,seed) {
  const p=E.generate(level,seed);
  const {tiles,size,start,goal,route,par}=p;
  const expected=level<=3?4:level<=9?5:6;
  assert.equal(size,expected);
  assert.equal(tiles.length,size*size);
  assert.equal(tiles.filter(t=>t.kind==='start').length,1);
  assert.equal(tiles.filter(t=>t.kind==='goal').length,1);
  assert.equal(tiles[start].kind,'start');
  assert.equal(tiles[goal].kind,'goal');
  assert.equal(start%size,0);
  assert.equal(goal%size,size-1);
  assert.equal(tiles[start].mask,2);
  assert.equal(tiles[goal].mask,8);
  assert.ok(par>=1 && Number.isInteger(par));
  assert.deepEqual(route,[...new Set(route)]);
  assert.ok(tiles.every(t=>t.mask>=0&&t.mask<=15));
  assert.ok(tiles.every(t=>t.kind==='path'?(popcount(t.mask)===2&&popcount(t.solution)===2):true));
  assert.ok(tiles.every(t=>t.kind==='rock'?t.mask===0:true));
  assert.equal(route[0], start);assert.equal(route.at(-1),goal);
  let budget=0;
  route.forEach((at,j)=>{
    assert.equal(tiles[at].onRoute,true);
    if(j===0) return;
    assert.ok(neighbors(route[j-1],at,size));
    const bit=direction(route[j-1],at,size);
    const reciprocal=((bit<<2)|(bit>>2))&15;
    assert.ok(tiles[route[j-1]].solution&bit);
    assert.ok(tiles[at].solution&reciprocal);
    if(tiles[at].kind==='path') budget+=E.rotationsTo(tiles[at].mask,tiles[at].solution);
  });
  assert.equal(budget,par);
  assert.deepEqual(E.findRoute(tiles,size),[]);
  assert.deepEqual(E.findRoute(p),[]);
  assert.ok(E.connectedTiles(p).includes(start));
  const solution=tiles.map(t=>({...t,mask:t.solution}));
  assert.deepEqual(E.findRoute(solution,size),route);
  assert.deepEqual(p,E.generate(level,seed));

  let steps=0;
  while(!E.findRoute(p).length && steps<par) {
    const h=E.hint(p);
    assert.ok(h>=0);
    assert.equal(p.tiles[h].kind,'path');
    assert.ok(p.tiles[h].onRoute);
    assert.notEqual(p.tiles[h].mask,p.tiles[h].solution);
    p.tiles[h].mask=E.rotateMask(p.tiles[h].mask);
    steps++;
  }
  assert.ok(E.findRoute(p).length>0,'hints must lead to a solution');
  assert.equal(E.hint(p),-1);
  report.levels++;
  report.totalPar+=par;
  report.minPar=Math.min(par,report.minPar);
  report.maxPar=Math.max(par,report.maxPar);
  report.minLength=Math.min(route.length,report.minLength);
  report.maxLength=Math.max(route.length,report.maxLength);
}
for(let level=1;level<=1000;level++) verify(level,undefined);
for(let n=0;n<400;n++) verify(1+(n%50),'daily-2027-'+String(n));
assert.equal(E.generate(1).par,2);
assert.deepEqual(E.generate(1,'campaign'),E.generate(1));
assert.ok(E.generate(7,'2026-12-25').tiles.some((t,i)=>t.mask!==E.generate(7,'2026-12-26').tiles[i].mask));
// No wrapping at board edges and no links without reciprocal exits.
const bad=[{kind:'rock',mask:0},{kind:'start',mask:2},{kind:'goal',mask:8},{kind:'rock',mask:0}];
assert.deepEqual(E.findRoute(bad,2),[]);
const nonReciprocal=[{kind:'start',mask:2},{kind:'goal',mask:1},{kind:'rock',mask:0},{kind:'rock',mask:0}];
assert.deepEqual(E.findRoute(nonReciprocal,2),[]);
console.log('PASS: rotation rules, fixed edges, deterministic generation, solution/par, hints, reciprocity and boundary checks. '+JSON.stringify(report));
