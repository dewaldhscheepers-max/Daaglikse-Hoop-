// Bybel Escape se enjin-toets, uit die ZIP. Die lêer woon in public/bybel-escape/ en word as gewone skrip gelaai (die projek is "type": "module").
'use strict';
const assert=require('node:assert/strict');
const E=(require('node:vm').runInThisContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../../public/bybel-escape/engine.js'),'utf8')),globalThis.EscapeEngine);
// Independent fixture checked against the authored clues.
const answers=[
 [['water','leaf','paw'],['2','4','1'],['1','5','9']],
 [['wheat','bread','cup'],['1','3','7','9'],['moon','star','sun']],
 [['tree','house','water','gate'],['2','4','5','6','8'],['2','4','3','2']],
 [['lotus','fish','sun','feather'],['1','2','3','5'],['eye','sun','sun','feather']],
 [['stone','scroll','shield','feather'],['1','4','7','8','9'],['lamp','key','scroll','crown']]
];
assert.equal(E.rooms.length,5);
let puzzleCount=0,invalidCount=0;
for(let r=0;r<5;r++){
 const room=E.rooms[r];
 assert.equal(room.objects.length,3);
 assert.ok(room.name.length>2&&room.complete.length>20&&room.artifact.name);
 assert.equal(new Set(room.objects.map(o=>o.id)).size,3);
 for(let o=0;o<3;o++){
  const object=room.objects[o],p=object.puzzle;
  puzzleCount++;
  assert.ok(object.description&&object.clue&&p.hint&&p.explanation&&object.reward.name);
  assert.ok(object.x>0&&object.x<100&&object.y>0&&object.y<100);
  assert.equal(p.options.length,new Set(p.options.map(x=>x.id)).size);
  assert.ok(p.options.every(x=>x.id&&x.label&&x.icon));
  assert.equal(p.solution.length,p.length);
  assert.deepEqual(p.solution,answers[r][o]);
  assert.equal(E.check(p,answers[r][o]),true);
  assert.equal(E.check(p,[]),false);
  assert.equal(E.check(p,['x',...p.solution.slice(1)]),false);
  assert.equal(E.check(p,[...p.solution,'x']),false);
  assert.equal(E.check(p,null),false);
  if(p.type==='pattern'){
   assert.equal(p.options.length,p.size**2);
   assert.equal(E.check(p,[...p.solution].reverse()),true);
   assert.equal(E.check(p,[p.solution[0],p.solution[0],...p.solution.slice(2)]),false);
  } else {
   assert.notDeepEqual([...p.solution].reverse(),p.solution);
   assert.equal(E.check(p,[...p.solution].reverse()),false);
  }
  if(p.type==='order') assert.equal(new Set(p.solution).size,p.length);
  // Check every one-symbol substitution, including repeated symbols and invalid IDs.
  for(let j=0;j<p.length;j++)for(const item of p.options){
   if(item.id===p.solution[j])continue;
   const wrong=[...p.solution];wrong[j]=item.id;
   assert.equal(E.check(p,wrong),false,room.name+' '+object.name);
   invalidCount++;
  }
 }
}
const initial=E.createState();
assert.equal(E.summary(initial).totalPuzzles,15);
assert.equal(E.summary(initial).solvedPuzzles,0);
assert.equal(E.isUnlocked(initial,0,0),true);
assert.equal(E.isUnlocked(initial,0,1),false);
assert.equal(E.isUnlocked(initial,1),false);
assert.equal(E.attempt(initial,0,1,[]).reason,'locked');
assert.equal(E.attempt(initial,0,0,answers[0][0]).reason,'inspect');
assert.equal(E.inspect(initial,1,0),initial);
assert.equal(E.inspect(initial,0,10),initial);
assert.equal(E.hint(initial,-1,0).state,initial);
assert.equal(E.resetRoom(initial,1),initial);
let transitions=0,wrongAttempts=0,hints=0,saves=0;
// Repeat varied answer/hint/refresh paths, including reversed valid patterns.
for(let run=0;run<120;run++){
 let state=E.createState();
 for(let r=0;r<5;r++){
  assert.equal(state.currentRoom,r);
  for(let o=0;o<3;o++){
   const p=E.rooms[r].objects[o].puzzle;
   assert.equal(E.isUnlocked(state,r,o),true);
   assert.ok(!E.status(state,r,o).solved);
   if(o<2)assert.equal(E.isUnlocked(state,r,o+1),false);
   if(run%3===0){
    const h=E.hint(state,r,o);state=h.state;hints++;
    assert.equal(h.text,p.hint);
    assert.equal(E.status(state,r,o).inspected,true);
    const h2=E.hint(state,r,o);state=h2.state;hints++;
    assert.ok(h2.text.includes(p.options.find(x=>x.id===p.solution[0]).label));
    assert.equal(E.status(state,r,o).hints,2);
   } else {
    const prev=JSON.stringify(state);
    const inspected=E.inspect(state,r,o);
    assert.equal(JSON.stringify(state),prev);
    state=inspected;
   }
   assert.ok(E.status(state,r,o).inspected);
   if(run%2===0){
    const prior=JSON.stringify(state);
    const wrong=E.attempt(state,r,o,[]);wrongAttempts++;
    assert.equal(wrong.correct,false);
    assert.equal(wrong.reason,'incorrect');
    assert.equal(JSON.stringify(state),prior);
    state=wrong.state;
   }
   state=E.hydrate(JSON.parse(JSON.stringify(state)));saves++;
   const ans=p.type==='pattern'&&run%2===0?[...answers[r][o]].reverse():answers[r][o];
   const before=JSON.stringify(state);
   const yes=E.attempt(state,r,o,ans);transitions++;
   assert.equal(JSON.stringify(state),before,'attempt mutates prior state');
   assert.ok(yes.correct);
   assert.equal(yes.reason,'solved');
   state=yes.state;
   assert.equal(E.status(state,r,o).solved,true);
   assert.equal(yes.roomComplete,o===2);
   const repeated=E.attempt(state,r,o,ans);
   assert.equal(repeated.state,state);
   assert.equal(repeated.reason,'already');
   if(o<2)assert.equal(E.isUnlocked(state,r,o+1),true);
  }
  assert.equal(E.summary(state).completedRooms,r+1);
  assert.equal(E.summary(state).artifacts.length,r+1);
  assert.equal(E.gameComplete(state),r===4);
  if(r<4)assert.equal(E.isUnlocked(state,r+1),true);
 }
 const summary=E.summary(state);
 assert.equal(summary.gameComplete,true);
 assert.equal(summary.completedRooms,5);
 assert.equal(summary.cluesFound,15);
 assert.equal(summary.solvedPuzzles,15);
 assert.equal(summary.currentRoom,4);
 assert.deepEqual(E.hydrate(JSON.parse(JSON.stringify(state))),state);
 const reset=E.resetRoom(state,2);
 assert.equal(E.summary(reset).completedRooms,2);
 assert.equal(E.summary(reset).solvedPuzzles,6);
 assert.equal(reset.currentRoom,2);
 assert.equal(E.isUnlocked(reset,3),false);
 assert.equal(E.summary(state).completedRooms,5);
}
assert.deepEqual(E.hydrate(null),initial);
assert.deepEqual(E.hydrate({version:99,rooms:[]}),initial);
assert.deepEqual(E.hydrate({version:1,rooms:[{}, {objects:[{solved:true}]}]}),initial);
const corrupt=E.createState();
corrupt.rooms[4].objects[2].solved=true;
assert.equal(E.summary(E.hydrate(corrupt)).solvedPuzzles,0);
assert.equal(E.status(initial,100,100).unlocked,false);
assert.equal(E.summary(initial).solvedPuzzles,0);
console.log('PASS: '+puzzleCount+' authored puzzles, '+invalidCount+' invalid one-symbol substitutions, '+transitions+' correct solves across 120 full campaigns, '+wrongAttempts+' wrong-answer checks, '+hints+' hints, '+saves+' save/resume checks, all room progression, no mutations, reset and invalid-save recovery.');
