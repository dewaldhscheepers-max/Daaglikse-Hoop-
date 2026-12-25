// Bou Jou Paradys se garden-toets, uit die ZIP. Die lêer woon in public/bou-jou-paradys/ en word as gewone skrip gelaai (die projek is "type": "module").
'use strict';
const assert = require('node:assert/strict');
const G = (require('node:vm').runInThisContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../../public/bou-jou-paradys/garden.js'),'utf8')),globalThis.ParadysGarden);
assert.equal(G.projects.length, 12);
assert.equal(new Set(G.projects.map(p=>p.id)).size, 12);
assert.ok(G.projects.every(p=>p.cost>=3 && p.description && p.verse));
const profile={water:0,built:[],wins:0};
let count=0, spent=0;
assert.equal(G.nextProject(profile).id,'bron');
while (count < G.projects.length) {
  const options=G.availableProjects(profile);
  assert.equal(options.length, count%2===0?2:1);
  assert.ok(options.every(p=>p.chapter===Math.floor(count/2)));
  // Two choices in each chapter: intentionally build in reverse order.
  const p=options.at(-1);
  spent+=p.cost; profile.built.push(p.id); count++;
  assert.equal(G.stage(profile), count<=4?1:count<=9?2:3);
}
assert.equal(G.availableProjects(profile).length,0);
assert.equal(G.nextProject(profile),null);
assert.equal(G.stage({built:[]}),0);
assert.equal(G.stage({built:null}),0);
assert.equal(G.stage({built:['unknown','bron','bron']}),1);
assert.equal(G.availableProjects({built:['unknown','bron','bron']}).length,1);
assert.equal(spent,73);
console.log('PASS: garden restoration, 12 unique projects, chapter choices, 4 art stages, completion. Total restoration water:',spent);
