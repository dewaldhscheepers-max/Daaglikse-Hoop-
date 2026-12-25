// Die Groot Ark se collection-toets, uit die ZIP. Die lêer woon in public/groot-ark/ en word as gewone skrip gelaai (die projek is "type": "module").
'use strict';
const assert = require('node:assert/strict');
const C = (require('node:vm').runInThisContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../../public/groot-ark/collection.js'),'utf8')),globalThis.ArkCollection);
assert.equal(C.species.length,8);
assert.deepEqual(C.species.map(s=>s.id),[0,1,2,3,4,5,6,7]);
assert.equal(new Set(C.species.map(s=>s.name)).size,8);
let s=C.summary({});
assert.equal(s.unique,0);assert.equal(s.total,0);assert.equal(s.pairs,0);
assert.equal(s.currentMilestone.goal,0);assert.equal(s.nextMilestone.goal,2);assert.equal(s.progress,0);
s=C.summary({rescued:[3,0,1,2,4,0,0,1]});
assert.equal(s.unique,5);assert.equal(s.total,11);assert.equal(s.pairs,4);assert.equal(s.pairedSpecies,3);
assert.equal(s.currentMilestone.goal,8);assert.equal(s.nextMilestone.goal,16);
assert.deepEqual(C.normalizeCounts({rescued:[-1,NaN,'3.5',Infinity,0,1.1,undefined,Infinity,99]}),[0,0,3,0,0,1,0,0]);
let previousPairs=0;let previousUnique=0;let previousMilestone=0;let counts=Array(8).fill(0);
for(let n=0;n<=250;n++){
 const st=C.summary({rescued:counts});
 assert.equal(st.total,n);
 assert.ok(st.pairs>=previousPairs);
 assert.ok(st.unique>=previousUnique);
 assert.ok(st.unlockedMilestones.length>=previousMilestone);
 assert.ok(st.progress>=0&&st.progress<=100);
 assert.ok(st.unique<=8);assert.ok(st.pairedSpecies<=8);
 previousPairs=st.pairs;previousUnique=st.unique;previousMilestone=st.unlockedMilestones.length;
 counts[n%8]++;
}
s=C.summary({rescued:[20,20,20,20,20,20,20,20]});assert.equal(s.nextMilestone,null);assert.equal(s.progress,100);assert.equal(s.pairedSpecies,8);assert.equal(s.unique,8);
assert.equal(C.milestones.length,8);
console.log('PASS: local collection counts, pair unlocks, 8 milestone definitions, monotonic progression and robust inputs (251 profile states).');
