'use strict';
const assert=require('node:assert/strict');
const E=(require('node:vm').runInThisContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../../public/verslaan-die-reus/engine.js'),'utf8')),globalThis.ReusEngine);
let checks={campaigns:0,dailies:0,completeShots:0,resume:0,misses:0,deterministic:0,preview:0,blocked:0};
const tick=(state,dt)=>{
  let s=state,limit=0;
  while(s.status==='flying'&&limit++<1000)s=E.step(s,dt);
  assert.notEqual(s.status,'flying','shot must end');
  assert.ok(limit<1000,'no endless flight');
  assert.ok(s.events.some(e=>e.type==='hit'||e.type==='miss'));
  return s;
};
function solve(s, cadence=1/60){
  let count=0;
  while(s.status==='aiming'){
    assert.ok(count++<8);
    const v=E.hint(s);
    assert.ok(v,'every still-reachable target has a hint: '+s.seed);
    const unchanged=JSON.stringify(s);
    const path=E.preview(s,v.vx,v.vy);
    assert.equal(JSON.stringify(s),unchanged);
    assert.ok(path.length>=2);
    assert.ok(path.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
    checks.preview++;
    let t=E.shoot(s,v.vx,v.vy);
    assert.ok(t.accepted);
    assert.equal(JSON.stringify(s),unchanged,'shoot must not mutate input');
    assert.equal(t.state.shots,s.shots+1);
    assert.equal(t.state.shotsLeft,t.state.maxShots-t.state.shots);
    assert.equal(E.shoot(t.state,v).accepted,false);
    // Save while flying then resume identically.
    const advanced=E.step(t.state,.07);
    if(advanced.status==='flying'){
      t.state=E.hydrate(JSON.parse(JSON.stringify(advanced)));
      assert.equal(t.state.status,'flying');
      assert.deepEqual(t.state.projectile,advanced.projectile);
      assert.equal(t.state.time,advanced.time);
      checks.resume++;
    }else t.state=advanced;
    const r=tick(t.state,cadence);
    assert.ok(r.lastHit,'hint must hit: '+s.seed);
    assert.equal(r.targets.filter(x=>x.hit).length,s.targets.filter(x=>x.hit).length+1);
    assert.ok(Math.hypot(path.at(-1).x-r.lastImpact.x,path.at(-1).y-r.lastImpact.y)<3,'preview and integrated impact agree');
    assert.ok(r.events.find(x=>x.type==='hit'&&x.targetId===r.lastHit.id));
    s=r;
    checks.completeShots++;
  }
  assert.equal(s.status,'won','verified board won: '+s.seed);
  assert.equal(s.targets.every(t=>t.hit),true);
  assert.equal(s.shots,s.targets.length);
  assert.equal(E.stars(s),3);
  assert.equal(E.hint(s),null);
  assert.equal(E.shoot(s,640,-220).accepted,false);
  assert.deepEqual(E.hydrate(JSON.stringify(s)).targets,s.targets);
  assert.equal(E.hydrate(JSON.stringify(s)).status,'won');
  return s;
}
const first=E.createLevel();
const target=first.targets[0];
const aim=E.velocityForAim(target.x,target.y);
let direct=tick(E.shoot(first,aim).state,1/60);
assert.equal(direct.status,'won');
assert.equal(direct.shots,1);
assert.equal(E.stars(direct),3);
assert.ok(E.velocityForPull(90,-40).vx>500);
assert.ok(E.velocityForPull(90,-40).vy<0);
assert.deepEqual(E.velocityForPull({dx:90,dy:-40}),E.velocityForPull(90,-40));
assert.equal(E.shoot(first,Infinity,-10).accepted,false);
assert.equal(E.shoot(first,undefined,-20).accepted,false);
assert.equal(E.shoot(first,30,-20).accepted,false);
assert.deepEqual(E.step(first,1),first);
assert.deepEqual(E.preview(first,0,0),[]);
assert.deepEqual(E.hydrate('wrong'),first);
for(let l=1;l<=250;l++){
  const s=E.createLevel(l);
  assert.deepEqual(s,E.createLevel(l),'campaign must repeat exactly');
  assert.equal(s.targets.every(t=>!t.hit),true);
  assert.ok(s.maxShots>=s.targets.length&&s.maxShots<=7);
  assert.equal(E.restart(s).seed,s.seed);
  assert.ok(s.targets.every(t=>t.x>=300&&t.x<=960&&t.y>=0&&t.y<=480));
  solve(s,[1/30,1/60,1/90,1/120][l%4]);
  checks.campaigns++;checks.deterministic++;
}
for(let i=0;i<110;i++){
  const date=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
  const s=E.createDaily(date);
  assert.equal(s.date,date);
  assert.equal(s.mode,'daily');
  assert.deepEqual(s,E.createDaily(date));
  assert.deepEqual(s,E.restart(s));
  solve(s,1/60);
  checks.dailies++;checks.deterministic++;
}
for(let l=3;l<60;l+=2){
  let s=E.createLevel(l);
  // Spend one deliberately weak shot. Remaining solution must still be reachable
  // despite the elapsed moving-target phase.
  const miss=tick(E.shoot(s,180,110).state,1/30);
  assert.equal(miss.lastHit,null);
  assert.equal(miss.status,'aiming');
  checks.misses++;
  s=miss;
  while(s.status==='aiming'){
    const v=E.hint(s);
    assert.ok(v,'one miss must not lead to unreachable target');
    s=tick(E.shoot(s,v).state,1/45);
  }
  assert.equal(s.status,'won');
  assert.equal(E.stars(s),2);
}
let s=E.createLevel(4);
while(s.status==='aiming')s=tick(E.shoot(s,180,110).state,1/60);
assert.equal(s.status,'lost');
assert.equal(s.shots,s.maxShots);
assert.equal(E.stars(s),0);
assert.equal(E.restart(s).status,'aiming');
// Deliberately shoot along a low arc into a generated wall. This is a pure
// game-object collision, not a hit; preview endpoint is the barrier face.
for(let l=4;l<=40;l++){
  const field=E.createLevel(l),wall=field.obstacles[0];
  if(!wall)continue;
  const vx=640, t=(wall.x-E.WORLD.launch.x)/vx;
  const y=Math.max(wall.y+12,Math.min(E.WORLD.groundY-20,wall.y+wall.h/2));
  const vy=(y-E.WORLD.launch.y-.5*E.WORLD.gravity*t*t)/t;
  if(vy<E.WORLD.minVy||vy>E.WORLD.maxVy)continue;
  const path=E.preview(field,vx,vy);
  const hit=tick(E.shoot(field,vx,vy).state,1/60);
  assert.equal(hit.lastHit,null);
  assert.equal(hit.lastImpact.kind,'obstacle');
  assert.ok(Math.hypot(path.at(-1).x-hit.lastImpact.x,path.at(-1).y-hit.lastImpact.y)<2);
  checks.blocked++;
}
assert.ok(checks.blocked>=20);
console.log('REUS ENGINE QA PASS',checks);
