// node src/data/hoopRadioStres.toets.mjs
//
// Hoop Radio se WAARBORGE oor duisende ewekansige radio's — nie net uitgesoekte
// gevalle nie. Dewald, 3 Desember 2026: *"Maak seker die algoritmes werk 100%
// reg. Ek soek geen geen geen foute nie."* Dieselfde vorm as reelsStres.toets.mjs.
//
// Elke lopie bou 'n radio met 'n ewekansige hoeveelheid liedjies, klanke,
// TikTok-boodskappe, gebede, met of sonder jingle en intro, en ewekansige
// instellings, speel 'n paar honderd items, en keur ELKE reël:
//
//   A  nooit 'n leë item terwyl daar iets is om te speel nie;
//   B  tussen twee inhoud-items (liedjie/boodskap) staan altyd 'n oorgang;
//   C  die intro staan DIREK voor elke TikTok, nooit voor 'n gebed, nêrens anders;
//   D  'n boodskap kom ná presies `liedjiesTussen` liedjies;
//   E  die jingle ná ELKE TikTok-boodskap, ná elke `jingleElke`-de GEBED, nooit by
//      inskakel, nêrens anders (4 Desember 2026);
//   F  liedjies, klanke en boodskappe uit 'n SAK: elke venster van n is al n,
//      en nooit dieselfde twee keer agter mekaar nie;
//   G  die EERSTE liedjie is eweredig versprei, ook oor fone wat binne
//      millisekondes van mekaar inskakel;
//   H  dieselfde saad gee dieselfde radio, en `volgende` verander niks wat dit kry;
//   I  'n item wat intussen uitgevee is, speel nooit weer nie;
//   J  programme: op die lug by inskakel, dele in volgorde, een keer per dag,
//      dan die gewone rondte.
import { verdeel, nuweStaat, volgende, programmeVanDag } from './hoopRadio.js'

let goed = 0, sleg = 0
const foute = {}
function eis(naam, ja, detail) {
  if (ja) { goed++; return }
  sleg++
  foute[naam] = (foute[naam] || 0) + 1
  if (foute[naam] <= 3) console.log('✗', naam, detail ? JSON.stringify(detail).slice(0, 400) : '')
}

// Klein deterministiese generator vir die TOETS self (los van die radio s'n).
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const u = n => `https://firebasestorage.googleapis.com/v0/b/x/o/audio%2F${n}.mp3`

function bou(r, o = {}) {
  const n = k => Math.floor(r() * k)
  const L = o.L ?? n(30), K = o.K ?? n(15), T = o.T ?? n(50), G = o.G ?? n(10)
  const items = []
  for (let i = 0; i < L; i++) items.push({ id: 'l' + i, soort: 'liedjie', naam: 'L' + i, url: u('l' + i) })
  for (let i = 0; i < K; i++) items.push({ id: 'k' + i, soort: 'klank', naam: 'K' + i, url: u('k' + i) })
  for (let i = 0; i < T; i++) items.push({ id: 't' + i, soort: 'tiktok', naam: 'T' + i, url: u('t' + i) })
  for (let i = 0; i < G; i++) items.push({ id: 'g' + i, soort: 'gebed', naam: 'G' + i, url: u('g' + i) })
  const J = o.J ?? r() < 0.8, I = o.I ?? r() < 0.8
  if (J) items.push({ id: 'j', soort: 'jingle', naam: 'J', url: u('j') })
  if (I) items.push({ id: 'i', soort: 'tiktokIntro', naam: 'I', url: u('i') })
  return { items, L, K, T, G, J, I }
}

function speel(v, ins, saad, stappe, programme = [], nou = 0) {
  let st = nuweStaat(saad)
  const uit = []
  for (let s = 0; s < stappe; s++) {
    const r = volgende(st, v, ins, programme, typeof nou === 'function' ? nou(s) : nou)
    st = r.staat
    uit.push(r.item)
  }
  return uit
}

const isInhoud = x => x && (x.rol === 'liedjie' || x.rol === 'boodskap')

function keur(naam, cfg, ins, seq) {
  const { L, K, T, G, J, I } = cfg
  const M = T + G
  const iets = L > 0 || M > 0
  // A
  eis('A geen leë item', !iets || seq.every(Boolean), { naam, at: seq.findIndex(x => !x) })
  if (!seq.every(Boolean)) return
  // C
  seq.forEach((x, i) => {
    if (x.rol === 'intro' && i + 1 < seq.length) eis('C intro net voor TikTok', seq[i + 1].soort === 'tiktok', { naam, i, na: seq[i + 1].id })
    if (x.soort === 'tiktok' && I) eis('C TikTok kry altyd sy intro', seq[i - 1] && seq[i - 1].rol === 'intro', { naam, i, voor: seq[i - 1] && seq[i - 1].id })
    if (x.soort === 'gebed') eis('C nooit intro voor gebed', !(seq[i - 1] && seq[i - 1].rol === 'intro'), { naam, i })
  })
  // B: tussen twee inhoud-items staan 'n oorgang (as daar klanke of 'n jingle is)
  if (K > 0) {
    let vorige = -1
    seq.forEach((x, i) => {
      if (!isInhoud(x)) return
      if (vorige >= 0) {
        const tussen = seq.slice(vorige + 1, i).map(y => y.rol)
        const reg = x.rol === 'liedjie'
          ? (tussen.length === 1 && (tussen[0] === 'klank' || tussen[0] === 'jingle'))
          : (tussen[0] === 'klank' && (tussen.length === 1 || (tussen.length === 2 && tussen[1] === 'intro')))
        eis('B oorgang tussen inhoud', reg, { naam, i, tussen, na: x.rol })
      }
      vorige = i
    })
  }
  // D: presies liedjiesTussen liedjies tussen boodskappe
  if (L > 0 && M > 0) {
    let liedjies = 0, eersteBoodskap = true
    for (const x of seq) {
      if (x.rol === 'liedjie') liedjies++
      if (x.rol === 'boodskap') {
        eis('D boodskap ná presies N liedjies', liedjies === ins.liedjiesTussen, { naam, liedjies, N: ins.liedjiesTussen, eersteBoodskap })
        liedjies = 0; eersteBoodskap = false
      }
    }
  }
  if (L === 0 && M > 0) eis('D net boodskappe speel steeds', seq.some(x => x.rol === 'boodskap'), { naam })
  // E: jingle
  if (J) {
    eis('E nooit n jingle by inskakel nie', seq[0].rol !== 'jingle', { naam, eerste: seq[0].rol })
    let gebede = 0
    const wil = (b, g) => b.soort === 'tiktok' || (ins.jingleElke > 0 && g > 0 && g % ins.jingleElke === 0)
    seq.forEach((x, i) => {
      if (x.rol === 'jingle') {
        const v = seq[i - 1]
        const reg = L > 0 && v && v.rol === 'boodskap' && wil(v, gebede)
        eis('E jingle net ná \'n TikTok of die N-de gebed', reg, { naam, i, voor: v && v.soort, gebede, N: ins.jingleElke })
      }
      if (x.rol === 'boodskap') {
        if (x.soort === 'gebed') gebede++
        const na = seq[i + 1]
        if (na && L > 0) eis('E ná \'n TikTok/N-de gebed die jingle, anders die klank', wil(x, gebede) ? na.rol === 'jingle' : na.rol === (K > 0 ? 'klank' : 'liedjie'), { naam, i, soort: x.soort, na: na.rol })
      }
    })
  } else {
    eis('E geen jingle as daar geen is nie', !seq.some(x => x.rol === 'jingle'), { naam })
  }
  // F: sakke
  const sak = (lys, n, wat) => {
    if (n < 1) return
    for (let i = 0; i + n <= lys.length; i += n) {
      const w = lys.slice(i, i + n)
      eis(`F ${wat}: elke venster van n is al n`, new Set(w).size === n, { naam, i, n })
    }
    if (n > 1) for (let i = 1; i < lys.length; i++) eis(`F ${wat}: nooit twee keer agter mekaar`, lys[i] !== lys[i - 1], { naam, i, id: lys[i] })
  }
  sak(seq.filter(x => x.rol === 'liedjie').map(x => x.id), L, 'liedjies')
  sak(seq.filter(x => x.rol === 'klank').map(x => x.id), K, 'klanke')
  sak(seq.filter(x => x.rol === 'boodskap').map(x => x.id), M, 'boodskappe')
}

// ── 1. Duisende ewekansige radio's ──
const r = rng(20261203)
let lopies = 0
for (let k = 0; k < 3000; k++) {
  const cfg = bou(r)
  const ins = { liedjiesTussen: 1 + Math.floor(r() * 5), jingleElke: Math.floor(r() * 5) }
  const v = verdeel(cfg.items)
  const seq = speel(v, ins, 1 + Math.floor(r() * 2e9), 400)
  keur('ewekansig#' + k, cfg, ins, seq)
  lopies++
}
// Randgevalle uitdruklik
const rand = [
  { L: 0, K: 0, T: 0, G: 0, J: false, I: false }, { L: 1, K: 0, T: 0, G: 0 }, { L: 0, K: 3, T: 5, G: 0 },
  { L: 24, K: 13, T: 44, G: 0, J: true, I: true }, { L: 24, K: 13, T: 0, G: 0 }, { L: 2, K: 1, T: 1, G: 1 },
  { L: 1, K: 1, T: 1, G: 0, J: true, I: true }, { L: 5, K: 0, T: 3, G: 0 }, { L: 0, K: 0, T: 0, G: 4 },
]
for (const o of rand) for (const lt of [1, 2, 3]) for (const je of [0, 1, 3]) {
  const cfg = bou(rng(7), o)
  const ins = { liedjiesTussen: lt, jingleElke: je }
  const seq = speel(verdeel(cfg.items), ins, 99, 300)
  if (cfg.L + cfg.T + cfg.G === 0) { eis('A niks om te speel = niks', seq.every(x => x === null)); continue }
  keur('rand ' + JSON.stringify(o), cfg, ins, seq)
  lopies++
}

// ── G. Die eerste liedjie ──
{
  const cfg = bou(rng(1), { L: 24, K: 13, T: 44, G: 0, J: true, I: true })
  const v = verdeel(cfg.items)
  const eerste = saad => { let st = nuweStaat(saad); for (let i = 0; i < 5; i++) { const x = volgende(st, v, {}, [], 0); st = x.staat; if (x.item.rol === 'liedjie') return x.item.id } }
  for (const [naam, stap] of [['ms', 1], ['sekondes', 1000], ['minute', 60000], ['ure', 3600000]]) {
    const tel = {}
    for (let i = 0; i < 4800; i++) { const e = eerste((1764750000000 + i * stap) % 2147483647); tel[e] = (tel[e] || 0) + 1 }
    const w = Object.values(tel)
    eis(`G al 24 liedjies kom eerste (${naam})`, w.length === 24, { naam, n: w.length })
    eis(`G eweredig: elkeen tussen 140 en 270 uit 4800 (${naam})`, Math.min(...w) >= 140 && Math.max(...w) <= 270, { naam, min: Math.min(...w), maks: Math.max(...w) })
  }
  // twee fone wat binne dieselfde sekonde inskakel, kry selde dieselfde eerste liedjie
  let selfde = 0
  for (let i = 0; i < 2000; i++) { const t = 1764750000000 + i * 997; if (eerste(t % 2147483647) === eerste((t + 1 + (i % 900)) % 2147483647)) selfde++ }
  eis('G twee fone byna gelyk: selde dieselfde eerste liedjie (< 8%)', selfde / 2000 < 0.08, { selfde })
  // die eerste liedjie is NIE die eerste in die lys nie, of die laaste opgelaai nie
  const tel0 = {}; for (let i = 0; i < 2000; i++) { const e = eerste(i * 7919 + 13); tel0[e] = (tel0[e] || 0) + 1 }
  eis('G l0 is nie bevoordeel nie', (tel0.l0 || 0) < 150 && (tel0.l23 || 0) < 150, { l0: tel0.l0, l23: tel0.l23 })
}

// ── H. Determinisme en geen newe-effekte ──
{
  const cfg = bou(rng(3), { L: 10, K: 4, T: 8, G: 2 })
  const v = verdeel(cfg.items)
  const a = speel(v, { liedjiesTussen: 2 }, 12345, 200).map(x => x.id).join()
  const b = speel(v, { liedjiesTussen: 2 }, 12345, 200).map(x => x.id).join()
  eis('H dieselfde saad, dieselfde radio', a === b)
  const c = speel(v, { liedjiesTussen: 2 }, 12346, 200).map(x => x.id).join()
  eis('H ander saad, ander radio', a !== c)
  const st = nuweStaat(5), afskrif = JSON.stringify(st), vAfskrif = JSON.stringify(v)
  volgende(st, v, {}, [], 0)
  eis('H volgende verander nie die staat nie', JSON.stringify(st) === afskrif)
  eis('H volgende verander nie die inhoud nie', JSON.stringify(v) === vAfskrif)
}

// ── I. Uitgevee midde-in ──
for (let k = 0; k < 200; k++) {
  const rr = rng(500 + k)
  const cfg = bou(rr, { L: 8, K: 4, T: 6, G: 2, J: true, I: true })
  let v = verdeel(cfg.items)
  let st = nuweStaat(k + 1)
  for (let s = 0; s < 15; s++) st = volgende(st, v, {}, [], 0).staat
  const weg = ['l' + Math.floor(rr() * 8), 'k' + Math.floor(rr() * 4), 't' + Math.floor(rr() * 6)]
  v = verdeel(cfg.items.filter(x => !weg.includes(x.id)))
  let ok = true, leeg = false
  for (let s = 0; s < 200; s++) { const x = volgende(st, v, {}, [], 0); st = x.staat; if (!x.item) leeg = true; else if (weg.includes(x.item.id)) ok = false }
  eis('I uitgevee speel nooit weer', ok, { weg })
  eis('I ná uitvee nooit leeg', !leeg)
}

// ── J. Programme ──
{
  const dele = n => Array.from({ length: n }, (_, i) => ({ id: `p${n}_${i + 1}`, soort: 'programdeel', program: 'Tema' + n, volgorde: i + 1, naam: `${i + 1}`, url: u(`p${n}_${i}`), duur: 300 }))
  const basis = bou(rng(9), { L: 10, K: 5, T: 6, G: 0, J: true, I: true }).items
  const items = basis.concat(dele(3), dele(4), dele(2))
  const v = verdeel(items)
  const DAG = 864e5, SA = 72e5
  const dag0 = Math.floor((Date.UTC(2026, 11, 3, 13, 0) + SA) / DAG)
  for (let k = 0; k < 300; k++) {
    // inskakel op 'n ewekansige oomblik tussen 14:00 en 17:00 SA, elke item ~3 min
    const begin = dag0 * DAG - SA + (14 * 60 + Math.floor((k * 37) % 180)) * 60000
    let t = begin
    const pr = programmeVanDag(items, '15:00', t)
    let st = nuweStaat(k + 7)
    const seq = []
    for (let s = 0; s < 120; s++) {
      const x = volgende(st, v, {}, programmeVanDag(items, '15:00', t), t)
      st = x.staat; seq.push(x.item)
      t += (x.item.rol === 'program' ? 300 : x.item.rol === 'liedjie' || x.item.rol === 'boodskap' ? 180 : 5) * 1000
    }
    eis('J geen leë item', seq.every(Boolean))
    const progs = seq.map((x, i) => [x, i]).filter(([x]) => x.rol === 'program')
    const vandag = pr[1]
    const opLugByBegin = begin >= vandag.begin && begin < vandag.begin + vandag.dele.length * 300000
    if (begin < vandag.begin + vandag.dele.length * 300000) {
      eis('J die program speel vandag', progs.length > 0, { k })
      // dele aaneen en in volgorde
      const idx = progs.map(([x]) => Number(x.id.split('#')[1]))
      eis('J dele in volgorde, aaneen', idx.every((n, i) => i === 0 || n === idx[i - 1] + 1), { idx })
      const plekke = progs.map(([, i]) => i)
      eis('J dele staan aaneen in die tou', plekke.every((p, i) => i === 0 || p === plekke[i - 1] + 1), { plekke })
      if (opLugByBegin) eis('J op die lug by inskakel: eerste item is die program', seq[0].rol === 'program', { eerste: seq[0].rol })
      const na = seq[plekke[plekke.length - 1] + 1]
      eis('J ná die program: klank, dan die gewone rondte', na && (na.rol === 'klank'), { na: na && na.rol })
      eis('J net een keer per sessie per dag', new Set(progs.map(([x]) => x.id)).size === progs.length, { n: progs.length })
    } else {
      eis('J ná die program se tyd speel hy nie', progs.length === 0, { k, n: progs.length })
    }
  }
  // 'n Program wat begin terwyl iemand luister, wag nie vir die res van die tou nie
  let laatste = 0
  for (let k = 0; k < 200; k++) {
    let t = dag0 * DAG - SA + (14 * 60 + 50) * 60000 + k * 1000
    let st = nuweStaat(k + 1)
    let i = 0, eersteProg = -1, nouAanLug = -1
    for (; i < 60; i++) {
      const pr = programmeVanDag(items, '15:00', t)
      if (nouAanLug < 0 && t >= pr[1].begin) nouAanLug = i
      const x = volgende(st, v, {}, pr, t); st = x.staat
      if (x.item.rol === 'program') { eersteProg = i; break }
      t += (x.item.rol === 'liedjie' || x.item.rol === 'boodskap' ? 180 : 5) * 1000
    }
    // hoogstens: die item wat op die tydstip begin het + een klank
    laatste = Math.max(laatste, eersteProg - nouAanLug)
  }
  eis('J program kom binne 2 items nadat sy tyd aangebreek het', laatste <= 2, { laatste })
  // Twee dae: elke dag sy eie tema, nooit dieselfde twee dae agter mekaar nie
  let vorige = null, herhaal = 0
  for (let d = 0; d < 120; d++) {
    const t = (dag0 + d) * DAG - SA + 15 * 3600e3 + 60000
    const naam = programmeVanDag(items, '15:00', t)[1].titel
    if (naam === vorige) herhaal++
    vorige = naam
  }
  eis('J nooit dieselfde tema twee dae agter mekaar', herhaal === 0, { herhaal })
}

console.log(`${lopies} radio's gespeel`)
for (const [n, c] of Object.entries(foute)) console.log(`  ${c} × ${n}`)
console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
