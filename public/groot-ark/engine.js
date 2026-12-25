/* Die Groot Ark — original deterministic animal-rescue engine.
   Place animals in reverse order; the resulting initial map has a verified
   rescue order. Rescue lines only become less obstructed as animals leave.
   The waiting pen makes the order matter: four unmatched animals max on
   ordinary levels, so rescue each one's mate before filling the pen.
   No timer, no lost lives, safe undo. Standalone CommonJS / browser global. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ArkEngine = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const DIRS = ['N', 'E', 'S', 'W'];
  const VECTORS = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
  const SPECIES = 8;

  function hashString(value) {
    let h = 2166136261;
    for (const ch of String(value)) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function makeRng(seed) {
    let n = hashString(seed) || 123456789;
    return function () {
      // Mulberry32: repeatable, simple 32-bit seeded arithmetic.
      n = (n + 0x6D2B79F5) >>> 0;
      let t = n;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rng) {
    arr = arr.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function cleanLevel(level) {
    return Math.max(1, Math.min(1000000, Math.floor(Number(level) || 1)));
  }
  function params(level) {
    if (level <= 3) return { size: 5, count: 6 + 2 * level, cap: level <= 2 ? 6 : 4 };
    if (level <= 10) return { size: 6, count: Math.min(28, 12 + 2 * (level - 3)), cap: 4 };
    return { size: 7, count: Math.min(38, 26 + 2 * (level - 10)), cap: 4 };
  }
  // Every index along a direction up to the board edge, excluding the animal itself.
  const rayCache = new Map();
  function raysFor(size) {
    if (rayCache.has(size)) return rayCache.get(size);
    const all = Array.from({ length: size * size }, (_, index) => {
      const row = Math.floor(index / size);
      const col = index % size;
      const paths = {};
      for (const dir of DIRS) {
        const [dr, dc] = VECTORS[dir];
        const path = [];
        let r = row + dr, c = col + dc;
        while (r >= 0 && c >= 0 && r < size && c < size) {
          path.push(r * size + c);
          r += dr; c += dc;
        }
        paths[dir] = path;
      }
      return paths;
    });
    rayCache.set(size, all);
    return all;
  }
  function pathFor(state, index) {
    const animal = state && state.board && state.board[index];
    if (!animal || !Number.isInteger(index)) return { clear: false, path: [], blocker: null };
    const ray = raysFor(state.size)[index][animal.dir] || [];
    const path = [];
    for (const i of ray) {
      if (state.board[i]) return { clear: false, path, blocker: i };
      path.push(i);
    }
    return { clear: true, path, blocker: null };
  }
  function penAllows(state, species) {
    return state.pen.includes(species) || state.pen.length < state.penCapacity;
  }
  function canRescue(state, index) {
    const animal = state && state.board && state.board[index];
    return !!(state && state.status === 'playing' && animal &&
      penAllows(state, animal.species) && pathFor(state, index).clear);
  }
  function legalMoves(state) {
    if (!state || state.status !== 'playing') return [];
    const moves = [];
    for (let i = 0; i < state.board.length; i++) if (canRescue(state, i)) moves.push(i);
    return moves;
  }
  function isStuck(state) {
    return !!(state && state.status === 'playing' && !legalMoves(state).length);
  }

  function placeLayout(size, count, rng, level) {
    const rays = raysFor(size);
    let best = null, bestScore = -1;
    // Dense reverse-placements need inner cells first. Try several seeded layouts;
    // score dependency-rich boards so later levels feel less obvious.
    const attempts = level <= 2 ? 3 : 8;
    for (let attempt = 0; attempt < attempts; attempt++) {
      const board = Array(size * size).fill(null);
      const placed = [];
      for (let k = 0; k < count; k++) {
        const candidates = [];
        for (let at = 0; at < board.length; at++) {
          if (board[at]) continue;
          const r = Math.floor(at / size), c = at % size;
          const depth = Math.min(r, c, size - 1 - r, size - 1 - c);
          let blocking = 0;
          for (const old of placed)
            if (rays[old][board[old].dir].includes(at)) blocking++;
          for (const dir of DIRS) {
            const path = rays[at][dir];
            if (path.some(i => board[i])) continue;
            const early = (count - k) / count;
            // A center-first bias prevents layouts from surrounding empty cells.
            // A dependency bias makes previous animals wait behind new ones.
            const score = depth * (2.2 + early * 3.4) +
              blocking * (level <= 2 ? 1.4 : 3.0) +
              path.length * 0.30 + rng() * 4.0;
            candidates.push({ at, dir, score });
          }
        }
        if (!candidates.length) break;
        candidates.sort((a, b) => b.score - a.score);
        const pick = candidates[Math.floor(rng() * Math.min(candidates.length, level > 5 ? 4 : 6))];
        board[pick.at] = { id: pick.at + 1, species: 0, dir: pick.dir };
        placed.push(pick.at);
      }
      if (placed.length !== count) continue;
      let obstructed = 0, pathLen = 0;
      const dirs = new Set();
      for (const at of placed) {
        const animal = board[at];
        if (rays[at][animal.dir].some(i => board[i])) obstructed++;
        pathLen += rays[at][animal.dir].length;
        dirs.add(animal.dir);
      }
      const score = obstructed * 5 + dirs.size * 2 + pathLen * 0.05;
      if (score > bestScore) {
        best = { board, order: placed.slice().reverse() };
        bestScore = score;
      }
    }
    if (best) return best;

    // Constructive fallback: a full board may be built center-out by clearing
    // an outward ray from every inserted cell. Never return an incomplete board.
    // All cells along each row are inserted left/right from the middle, so the
    // next outer cell always has an empty path to its chosen edge.
    const board = Array(size * size).fill(null), placed = [];
    const center = Math.floor(size / 2);
    const cols = Array.from({ length: size }, (_, c) => c)
      .sort((a, b) => Math.abs(a - center) - Math.abs(b - center));
    for (const col of cols) {
      for (const row of shuffle(Array.from({ length: size }, (_, r) => r), rng)) {
        if (placed.length >= count) break;
        const at = row * size + col, dir = col < center ? 'W' : 'E';
        board[at] = { id: at + 1, species: 0, dir };
        placed.push(at);
      }
      if (placed.length >= count) break;
    }
    return { board, order: placed.reverse() };
  }
  function scheduleSpecies(order, board, rng, level, cap) {
    const pairs = order.length / 2;
    const all = shuffle(Array.from({ length: SPECIES }, (_, s) => s), rng);
    // Every eight pair opportunities contain all eight species, helping the
    // collection grow steadily without chance-only or paid rewards.
    const left = Array.from({ length: pairs }, (_, i) => all[i % SPECIES]);
    const pending = [];
    for (const index of order) {
      const openerIndices = [];
      for (let k = 0; k < left.length; k++) if (!pending.includes(left[k])) openerIndices.push(k);
      const openingRoom = pending.length < cap && openerIndices.length > 0;
      let open = !pending.length;
      if (pending.length && openingRoom) {
        // First level teaches an immediate match; later boards interleave pairs.
        const chance = level === 1 ? 0 : level === 2 ? 0.36 : level <= 5 ? 0.63 : 0.76;
        open = rng() < chance;
      }
      if (!openingRoom) open = false;
      let species;
      if (open) {
        const k = openerIndices[Math.floor(rng() * openerIndices.length)];
        species = left.splice(k, 1)[0];
        pending.push(species);
      } else {
        const k = Math.floor(rng() * pending.length);
        species = pending.splice(k, 1)[0];
      }
      board[index] = Object.assign({}, board[index], { species });
    }
  }
  function createLevel(level, customSeed) {
    level = cleanLevel(level);
    const seed = customSeed == null ? 'ark-campaign-v1:' + level : String(customSeed);
    const config = params(level);
    const rng = makeRng(seed + '|' + level);
    const { board, order } = placeLayout(config.size, config.count, rng, level);
    scheduleSpecies(order, board, rng, level, config.cap);
    return {
      level, mode: 'campaign', seed, size: config.size, board,
      initialCount: config.count, rescued: [], rescuedCounts: Array(SPECIES).fill(0),
      pen: [], penCapacity: config.cap, solutionOrder: order,
      moves: 0, blocked: 0, undos: 0, status: 'playing'
    };
  }
  function dateToday() {
    let formatter;
    try {
      formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit'
      });
      const parts = Object.fromEntries(formatter.formatToParts(new Date()).map(p => [p.type, p.value]));
      return parts.year + '-' + parts.month + '-' + parts.day;
    } catch (_) { return new Date().toISOString().slice(0, 10); }
  }
  function createDaily(dateKey) {
    const date = String(dateKey || dateToday());
    const level = 7 + hashString(date) % 8;
    const state = createLevel(level, 'ark-daily-v1:' + date);
    return Object.assign({}, state, { mode: 'daily', date });
  }

  function resultBase(state, index) {
    return {
      state, from: index, index, invalid: false, blocked: false,
      blocker: null, reason: null, rescued: null, rescuedAnimal: null,
      dir: null, path: [], species: null, pairCompleted: false
    };
  }
  function tap(state, index) {
    const result = resultBase(state, index);
    if (!state || state.status !== 'playing' || !Number.isInteger(index) ||
        index < 0 || index >= state.board.length || !state.board[index])
      return Object.assign(result, { invalid: true, reason: 'empty' });
    const animal = state.board[index], path = pathFor(state, index);
    result.dir = animal.dir;
    result.species = animal.species;
    result.path = path.path;
    if (!path.clear)
      return Object.assign(result, { blocked: true, blocker: path.blocker, reason: 'path',
        state: Object.assign({}, state, { blocked: (state.blocked || 0) + 1 }) });
    if (!penAllows(state, animal.species))
      return Object.assign(result, { blocked: true, reason: 'pen',
        state: Object.assign({}, state, { blocked: (state.blocked || 0) + 1 }) });

    const board = state.board.slice();
    board[index] = null;
    const rescuedCounts = state.rescuedCounts.slice();
    const pen = state.pen.slice();
    const mate = pen.indexOf(animal.species);
    const pairCompleted = mate >= 0;
    if (pairCompleted) pen.splice(mate, 1);
    else pen.push(animal.species);
    rescuedCounts[animal.species]++;
    const rescue = Object.assign({}, animal, { index, penBefore: state.pen.slice() });
    const rescued = state.rescued.concat(rescue);
    const next = Object.assign({}, state, {
      board, pen, rescued, rescuedCounts, moves: state.moves + 1,
      status: rescued.length === state.initialCount ? 'won' : 'playing'
    });
    return Object.assign(result, {
      state: next, rescued: rescue, rescuedAnimal: rescue, pairCompleted
    });
  }
  function undo(state) {
    if (!state || state.status !== 'playing' || !state.rescued.length) return state;
    const previous = state.rescued[state.rescued.length - 1];
    const board = state.board.slice();
    const rescuedCounts = state.rescuedCounts.slice();
    const { id, species, dir, index } = previous;
    board[index] = { id, species, dir };
    rescuedCounts[species]--;
    const rescued = state.rescued.slice(0, -1);
    const pen = previous.penBefore ? previous.penBefore.slice() :
      rescuedCounts.flatMap((n, species) => n % 2 ? [species] : []);
    return Object.assign({}, state, {
      board, rescued, rescuedCounts, pen, moves: state.moves - 1,
      undos: (state.undos || 0) + 1, status: 'playing'
    });
  }

  // Find a full legal suffix from any saved game. Usually checking the original
  // solution order suffices. Otherwise use bounded memoized dependency search.
  // BigInt allows exact set keys for boards up to 7x7; saved data contains
  // regular numbers/arrays only, so JSON localStorage needs no custom handling.
  function findSolution(state, budget = 14000) {
    if (!state || state.status !== 'playing') return state && state.status === 'won' ? [] : null;
    const rays = raysFor(state.size);
    const bits = state.board.map((_, i) => 1n << BigInt(i));
    let initial = 0n, penMask = 0;
    const animals = [];
    const rank = new Map((state.solutionOrder || []).map((at, i) => [at, i]));
    for (const species of state.pen) penMask |= (1 << species);
    for (let i = 0; i < state.board.length; i++) {
      const animal = state.board[i];
      if (!animal) continue;
      initial |= bits[i];
      let deps = 0n;
      for (const at of rays[i][animal.dir]) if (state.board[at]) deps |= bits[at];
      animals.push({ i, bit: bits[i], deps, sbit: 1 << animal.species,
        rank: rank.has(i) ? rank.get(i) : 1000 });
    }
    if (!initial) return [];
    animals.sort((a, b) => a.rank - b.rank);
    const pop = n => {
      let k = 0;
      while (n) { n &= n - 1; k++; }
      return k;
    };
    const allowed = (a, mask, p) => !(mask & a.deps) && ((p & a.sbit) || pop(p) < state.penCapacity);
    const canonical = [];
    let mask = initial, p = penMask;
    for (const a of animals) {
      if (!allowed(a, mask, p)) break;
      mask ^= a.bit;
      p ^= a.sbit;
      canonical.push(a.i);
    }
    if (!mask) return canonical;

    const failed = new Set();
    let visits = 0;
    function visit(mask, p) {
      if (!mask) return [];
      if (++visits > budget || failed.has(mask)) return null;
      const choices = [];
      for (const a of animals) {
        if (!(mask & a.bit) || !allowed(a, mask, p)) continue;
        let unlock = 0;
        // Prefer closing pairs and clearing a blocker for other animals.
        for (const b of animals)
          if ((mask & b.bit) && (b.deps & mask) === a.bit) unlock++;
        const score = ((p & a.sbit) ? 100 : 0) + unlock * 8 - a.rank * 0.12;
        choices.push({ a, score });
      }
      choices.sort((a, b) => b.score - a.score);
      for (const { a } of choices) {
        const remainder = visit(mask ^ a.bit, p ^ a.sbit);
        if (remainder) return [a.i].concat(remainder);
        if (visits > budget) return null;
      }
      failed.add(mask);
      return null;
    }
    return visit(initial, penMask);
  }
  function hint(state) {
    const remaining = findSolution(state);
    if (!remaining || !remaining.length) return null;
    const index = remaining[0];
    return { index, path: pathFor(state, index).path, safe: true };
  }
  function stars(state) {
    if (!state || state.status !== 'won') return 0;
    const mistakes = (state.blocked || 0) + (state.undos || 0);
    return mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1;
  }

  return {
    DIRS, SPECIES, params, createLevel, createDaily, dateToday,
    pathFor, canRescue, legalMoves, isStuck, tap, undo, hint, findSolution, stars
  };
});
