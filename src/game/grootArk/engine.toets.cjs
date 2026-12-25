// Die Groot Ark se engine-toets, uit die ZIP. Die lêer woon in public/groot-ark/ en word as gewone skrip gelaai (die projek is "type": "module").
'use strict';
const assert = require('node:assert/strict');
const E = (require('node:vm').runInThisContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../../public/groot-ark/engine.js'),'utf8')),globalThis.ArkEngine);
let verified = 0, solved = 0, rescueMoves = 0, blockedChecks = 0;
let undoChecks = 0, randomMoves = 0, deadlocks = 0, alternateHints = 0;
let rngState = 0x3B2C1A89;
function rng() {
  rngState ^= rngState << 13;
  rngState ^= rngState >>> 17;
  rngState ^= rngState << 5;
  return (rngState >>> 0) / 4294967296;
}

function validate(s) {
  assert(s && [5, 6, 7].includes(s.size));
  assert.equal(s.board.length, s.size ** 2);
  assert.equal(s.board.filter(Boolean).length + s.rescued.length, s.initialCount);
  assert(s.initialCount % 2 === 0 && s.initialCount <= s.board.length);
  assert.equal(s.moves, s.rescued.length);
  assert(s.pen.length <= s.penCapacity);
  assert.equal(new Set(s.pen).size, s.pen.length);
  assert.deepEqual(s.pen.slice().sort((a,b)=>a-b),
    s.rescuedCounts.flatMap((n, i) => n % 2 ? [i] : []));
  const all = Array(8).fill(0), ids = new Set();
  for (const a of [...s.board.filter(Boolean), ...s.rescued]) {
    assert(E.DIRS.includes(a.dir));
    assert(Number.isInteger(a.species) && a.species >= 0 && a.species < 8);
    all[a.species]++;
    assert(!ids.has(a.id));
    ids.add(a.id);
  }
  assert(all.every(n => n % 2 === 0));
  for (let i = 0; i < s.board.length; i++) {
    const animal = s.board[i];
    if (!animal) continue;
    const path = E.pathFor(s, i);
    const [dr, dc] = {N:[-1,0],E:[0,1],S:[1,0],W:[0,-1]}[animal.dir];
    let row = Math.floor(i / s.size), col = i % s.size;
    for (const at of path.path) {
      row += dr; col += dc;
      assert(row >= 0 && row < s.size && col >= 0 && col < s.size);
      assert.equal(at, row * s.size + col);
      assert.equal(s.board[at], null);
    }
    row += dr; col += dc;
    if (path.clear) assert(row < 0 || row >= s.size || col < 0 || col >= s.size);
    else {
      assert(row >= 0 && row < s.size && col >= 0 && col < s.size);
      assert.equal(path.blocker, row * s.size + col);
      assert(s.board[path.blocker]);
    }
    assert.equal(E.canRescue(s, i),
      s.status === 'playing' && path.clear &&
      (s.pen.includes(animal.species) || s.pen.length < s.penCapacity));
  }
  if (s.status === 'won') {
    assert.equal(s.rescued.length, s.initialCount);
    assert.equal(s.pen.length, 0);
    assert(s.board.every(a => !a));
    assert.deepEqual(E.legalMoves(s), []);
    assert.equal(E.hint(s), null);
  }
}
function immutableMove(s, i) {
  const before = JSON.stringify(s);
  const r = E.tap(s, i);
  assert.equal(JSON.stringify(s), before, 'tap mutated previous state');
  return r;
}
function follow(s, route, doUndo = false) {
  assert(route && Array.isArray(route));
  for (const i of route) {
    const prev = s;
    const r = immutableMove(s, i);
    assert(r.rescued, 'verified route contained blocked animal: '+r.reason);
    assert.equal(r.invalid, false);
    assert.equal(r.blocked, false);
    assert.equal(r.species, prev.board[i].species);
    assert.equal(r.pairCompleted, prev.pen.includes(r.species));
    assert.equal(r.state.board[i], null);
    assert.equal(r.state.rescuedCounts[r.species], prev.rescuedCounts[r.species] + 1);
    s = r.state;
    validate(s);
    rescueMoves++;
    if (doUndo && s.status === 'playing' && rng() < .10) {
      const snapshot = JSON.stringify(s);
      const undone = E.undo(s);
      assert.equal(JSON.stringify(s), snapshot, 'undo mutated state');
      assert.deepEqual(undone.board, prev.board);
      assert.deepEqual(undone.rescued, prev.rescued);
      assert.deepEqual(undone.pen, prev.pen);
      assert.deepEqual(undone.rescuedCounts, prev.rescuedCounts);
      assert.equal(undone.moves, prev.moves);
      assert.equal(undone.undos, (prev.undos || 0) + 1);
      validate(undone);
      s = immutableMove(undone, i).state;
      undoChecks++;
    }
  }
  assert.equal(s.status, 'won');
  solved++;
  return s;
}
function verify(initial, replay = false) {
  validate(initial);
  assert(E.legalMoves(initial).length > 0);
  assert.equal(initial.solutionOrder.length, initial.initialCount);
  assert.equal(new Set(initial.solutionOrder).size, initial.initialCount);
  assert.equal(initial.pen.length, 0);
  const invalid = immutableMove(initial, -9);
  assert.equal(invalid.invalid, true);
  assert.equal(invalid.state, initial);
  const empty = initial.board.findIndex(a => !a);
  if (empty >= 0) assert(immutableMove(initial, empty).invalid);
  const blocked = initial.board.findIndex((a, i) => a && !E.pathFor(initial, i).clear);
  if (blocked >= 0) {
    const r = immutableMove(initial, blocked);
    assert.equal(r.blocked, true);
    assert.equal(r.reason, 'path');
    assert.equal(r.state.blocked, initial.blocked + 1);
    assert.deepEqual(r.state.board, initial.board);
    blockedChecks++;
  }
  const route = E.findSolution(initial);
  assert.equal(route.length, initial.initialCount);
  assert.deepEqual(route, initial.solutionOrder);
  const h = E.hint(initial);
  assert(h && E.canRescue(initial, h.index));
  assert.equal(h.index, route[0]);
  const done = follow(initial, route, replay);
  if (!replay) assert.equal(E.stars(done), 3);
  assert.equal(E.tap(done, 0).state, done);
  assert.equal(E.undo(done), done);
  verified++;
}
const start = Date.now();
// Mix early and difficult generated levels and independent seed variations.
for (let i = 1; i <= 420; i++) {
  const level = 1 + ((i * 13) % 45);
  const seed = 'test-campaign-' + i;
  const first = E.createLevel(level, seed);
  if (i % 33 === 0) assert.deepEqual(first, E.createLevel(level, seed));
  verify(first, i % 7 === 0);
}
for (let i = 0; i < 120; i++) {
  const date = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
  const first = E.createDaily(date);
  assert.equal(first.mode, 'daily');
  assert.equal(first.date, date);
  if (i % 12 === 0) assert.deepEqual(first, E.createDaily(date));
  verify(first, i % 9 === 0);
}
assert.notDeepEqual(E.createDaily('2027-01-01').board, E.createDaily('2027-01-02').board);
assert.equal(E.createLevel(-10).level, 1);
assert.equal(E.createLevel(1e12).level, 1000000);

// Random players can produce strategic dead ends. Undo must restore the exact
// previous position; verified hints must never recommend an unsolvable move.
for (let i = 0; i < 150; i++) {
  let s = E.createLevel(3 + i % 24, 'random-' + i);
  let encounter = false;
  for (let step = 0; step < s.initialCount && s.status === 'playing'; step++) {
    const legal = E.legalMoves(s);
    if (!legal.length) {
      assert(E.isStuck(s));
      assert.equal(E.hint(s), null);
      deadlocks++;
      encounter = true;
      for (let attempts = 0; attempts < 20 && !E.hint(s) && s.rescued.length; attempts++) {
        s = E.undo(s); undoChecks++; validate(s);
      }
      const verifiedRoute = E.findSolution(s);
      // If the random player ended up deeply stuck, repeated undo to a point
      // with a remaining solution works. Restart is always available too.
      if (verifiedRoute) {
        follow(s, verifiedRoute);
      } else {
        const fresh = E.createLevel(3 + i % 24, 'random-' + i);
        follow(fresh, E.findSolution(fresh));
      }
      break;
    }
    const fullPen = s.pen.length === s.penCapacity;
    if (fullPen) {
      const newAnimal = s.board.findIndex((a, at) =>
        a && !s.pen.includes(a.species) && E.pathFor(s, at).clear);
      if (newAnimal >= 0) {
        const r = immutableMove(s, newAnimal);
        assert(r.blocked && r.reason === 'pen');
        assert.deepEqual(r.state.pen, s.pen);
        assert.deepEqual(r.state.board, s.board);
        blockedChecks++;
      }
    }
    const at = legal[Math.floor(rng() * legal.length)];
    s = immutableMove(s, at).state;
    randomMoves++;
    validate(s);
    if (step % 5 === 0 && s.status === 'playing') {
      // A hint may be absent on an unsolvable suffix even before immediate
      // moves run out; whenever it exists its complete solution is valid.
      const h = E.hint(s);
      if (h) {
        const route = E.findSolution(s);
        assert.equal(h.index, route[0]);
        assert(E.canRescue(s, h.index));
        let t = s;
        for (const next of route) {
          const r = E.tap(t, next);
          assert(r.rescued);
          t = r.state;
        }
        assert.equal(t.status, 'won');
        alternateHints++;
      }
    }
  }
  if (!encounter) assert.equal(s.status, 'won');
}
console.log('Ark engine validated:', {
  verifiedLevels: verified, solvedRoutes: solved, rescueMoves, randomMoves,
  blockedChecks, undoChecks, deadlocks, alternateHints, elapsedMs: Date.now()-start
});
