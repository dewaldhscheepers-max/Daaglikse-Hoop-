// node src/data/hoopRadioRooster.toets.mjs
//
// "Een radio vir almal" (Dewald, 3 Desember 2026): elke foon bou dieselfde
// dagrooster en hoor op dieselfde oomblik dieselfde item, op dieselfde sekonde.
import { dagRooster, opLug, naOp, saDag, dagBegin, speelDuur, VALTERUG, keuseByEinde, DRYF_MS } from './hoopRadio.js'

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d ? JSON.stringify(d).slice(0, 300) : '') } }
const u = n => `https://firebasestorage.googleapis.com/v0/b/x/o/audio%2F${n}.mp3`
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
function bou(r, L = 24, K = 13, T = 44) {
  const it = []
  for (let i = 0; i < L; i++) it.push({ id: 'l' + i, soort: 'liedjie', naam: 'L' + i, url: u('l' + i), duur: 150 + Math.floor(r() * 150) })
  for (let i = 0; i < K; i++) it.push({ id: 'k' + i, soort: 'klank', naam: 'K' + i, url: u('k' + i), duur: 3 + Math.floor(r() * 6) })
  for (let i = 0; i < T; i++) it.push({ id: 't' + i, soort: 'tiktok', naam: 'T' + i, url: u('t' + i), duur: 40 + Math.floor(r() * 140) })
  it.push({ id: 'j', soort: 'jingle', naam: 'J', url: u('j'), duur: 12 }, { id: 'i', soort: 'tiktokIntro', naam: 'I', url: u('i'), duur: 4 })
  return it
}
const skommel = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

const r = rng(42)
const items = bou(r)
const ins = { liedjiesTussen: 2 }
const dag = saDag(Date.UTC(2026, 11, 3, 10))

// ── Elke foon dieselfde, ook as die bediener die lys anders orden ──
{
  let selfde = 0, n = 0
  for (let k = 0; k < 400; k++) {
    const t = dagBegin(dag) + Math.floor(r() * 86400e3)
    const a = opLug(items, ins, t)
    const b = opLug(skommel(items, rng(k + 1)), { ...ins }, t)
    n++
    if (a && b && a.item.id === b.item.id && Math.abs(a.offset - b.offset) < 1e-9 && a.index === b.index) selfde++
  }
  eis('400 oomblikke: twee fone (lys in ander volgorde) hoor presies dieselfde, op dieselfde sekonde', selfde === n, { selfde, n })
}

// ── Die rooster is aaneen vanaf middernag ──
{
  const lys = dagRooster(items, ins, dag, dagBegin(dag + 1))
  eis('begin presies om middernag SA-tyd', lys[0].begin === dagBegin(dag))
  eis('geen gaping en geen oorvleueling', lys.every((e, i) => i === 0 || e.begin === lys[i - 1].einde))
  eis('dek die hele dag', lys[lys.length - 1].einde >= dagBegin(dag + 1))
  eis('lengtes kom uit die oplaai', lys.every(e => e.einde - e.begin === speelDuur(e.item) * 1000))
  eis('die dag begin met \'n liedjie, nie die jingle nie', lys[0].item.rol === 'liedjie')
  eis('ná ELKE boodskap die jingle', lys.every((e, i) => e.item.rol !== 'boodskap' || !lys[i + 1] || lys[i + 1].item.rol === 'jingle'))
  eis('die jingle net ná boodskappe', lys.every((e, i) => e.item.rol !== 'jingle' || (i > 0 && lys[i - 1].item.rol === 'boodskap')))
  eis('intro direk voor elke TikTok', lys.every((e, i) => e.item.soort !== 'tiktok' || (lys[i - 1] && lys[i - 1].item.rol === 'intro')))
  // gedurende die hele dag: elke liedjie een keer per sak, nooit twee agter mekaar
  const l = lys.filter(e => e.item.rol === 'liedjie').map(e => e.item.id)
  eis('geen liedjie twee keer agter mekaar oor die hele dag', l.every((id, i) => i === 0 || id !== l[i - 1]))
  let sakke = true; for (let i = 0; i + 24 <= l.length; i += 24) if (new Set(l.slice(i, i + 24)).size !== 24) sakke = false
  eis('elke 24 liedjies is al 24', sakke)
}

// ── opLug en naOp ──
{
  for (let k = 0; k < 300; k++) {
    const t = dagBegin(dag) + Math.floor(r() * 86400e3)
    const o = opLug(items, ins, t)
    eis('opLug: die item wat die klok bevat', o && o.begin <= t && t < o.einde, { t, o: o && [o.begin, o.einde] })
    const n = naOp(items, ins, o.dag, o.index)
    eis('naOp: begin presies waar die vorige eindig (of om middernag)', n && (n.begin === o.einde || (n.dag === o.dag + 1 && n.index === 0)), { o: o.einde, n: n && n.begin })
  }
  const laaste = dagRooster(items, ins, dag, dagBegin(dag + 1))
  const n = naOp(items, ins, dag, laaste.length - 1)
  eis('ná die laaste item van die dag kom die volgende dag se eerste', n && n.dag === dag + 1 && n.index === 0 && n.begin === dagBegin(dag + 1))
  const om = opLug(items, ins, dagBegin(dag + 1) + 1000)
  eis('een sekonde ná middernag is die nuwe dag op die lug', om.dag === dag + 1 && om.index === 0)
}

// ── Elke dag 'n ander rooster ──
{
  const a = dagRooster(items, ins, dag, dagBegin(dag) + 3600e3).slice(0, 20).map(e => e.item.id).join()
  const b = dagRooster(items, ins, dag + 1, dagBegin(dag + 1) + 3600e3).slice(0, 20).map(e => e.item.id).join()
  eis('môre klink anders as vandag', a !== b)
}

// ── Nuwe inhoud: die rooster word herbou, nie die ou een uit die geheue nie ──
{
  const t = dagBegin(dag) + 10 * 3600e3
  const voor = opLug(items, ins, t)
  const meer = items.concat([{ id: 'l99', soort: 'liedjie', naam: 'Nuut', url: u('l99'), duur: 200 }])
  const na = opLug(meer, ins, t)
  const lys = dagRooster(meer, ins, dag, dagBegin(dag + 1))
  eis('die nuwe liedjie speel vandag', lys.some(e => e.item.id === 'l99'))
  eis('ander inhoud gee \'n ander rooster', voor.item.id !== na.item.id || voor.index !== na.index || voor.offset !== na.offset)
  const anderDuur = items.map(x => x.id === 'l0' ? { ...x, duur: x.duur + 7 } : x)
  eis('ook \'n ander LENGTE herbou die rooster', JSON.stringify(dagRooster(anderDuur, ins, dag, t).map(e => e.begin)) !== JSON.stringify(dagRooster(items, ins, dag, t).map(e => e.begin)))
}

// ── Ontbrekende lengte: 'n redelike skatting ──
{
  const sonder = bou(rng(3), 5, 3, 4).map(x => ({ ...x, duur: 0 }))
  const lys = dagRooster(sonder, ins, dag, dagBegin(dag) + 3600e3)
  eis('sonder lengte: liedjie = VALTERUG', lys.filter(e => e.item.rol === 'liedjie').every(e => e.einde - e.begin === VALTERUG.liedjie * 1000))
  eis('sonder lengte: klank = VALTERUG', lys.filter(e => e.item.rol === 'klank').every(e => e.einde - e.begin === VALTERUG.klank * 1000))
}

// ── Leeg ──
eis('geen inhoud: niks op die lug, geen fout', opLug([], ins, Date.now()) === null)

// ── Programme in die rooster ──
{
  const dele = Array.from({ length: 4 }, (_, i) => ({ id: 'p' + i, soort: 'programdeel', program: 'Seer', volgorde: i + 1, naam: '' + (i + 1), url: u('p' + i), duur: 420 }))
  const met = items.concat(dele)
  const pins = { liedjiesTussen: 2, programTyd: '15:00' }
  const lys = dagRooster(met, pins, dag, dagBegin(dag + 1))
  const p = lys.filter(e => e.item.rol === 'program')
  const vyf = dagBegin(dag) + 15 * 3600e3
  eis('die program speel een keer, al vier dele', p.length === 4, { n: p.length })
  eis('dele in volgorde en aaneen', p.every((e, i) => i === 0 || (e.begin === p[i - 1].einde && e.item.id.endsWith('#' + (Number(p[i - 1].item.id.split('#')[1]) + 1)))))
  eis('dit begin binne een item ná 15:00', p[0].begin >= vyf && p[0].begin - vyf <= 6 * 60e3, { laat: (p[0].begin - vyf) / 1000 })
  // wie om 15:10 inskakel, hoor die program — die deel volgens die klok
  const o = opLug(met, pins, vyf + 10 * 60e3)
  eis('om 15:10 is die program op die lug', o.item.rol === 'program')
  eis('ná die program: \'n klank, dan die gewone rondte', lys[lys.indexOf(p[3]) + 1].item.rol === 'klank')
}

// ── Spoed: 'n hele dag van nuuts af op 'n stadige foon ──
{
  const vars = bou(rng(77), 30, 15, 50)
  const t0 = Date.now()
  dagRooster(vars, ins, dag + 5, dagBegin(dag + 6))
  const ms = Date.now() - t0
  eis('\'n hele dag se rooster in minder as 400 ms', ms < 400, { ms })
  const t1 = Date.now()
  for (let k = 0; k < 1000; k++) opLug(vars, ins, dagBegin(dag + 5) + k * 60000)
  eis('1000 opLug-vrae daarna in minder as 400 ms (geheue)', Date.now() - t1 < 400, { ms: Date.now() - t1 })
}

// ── By 'n einde: volgende of lewend ──
eis('betyds: volgende', keuseByEinde(1000, 1000) === 'volgende')
eis('effens agter: volgende (geen afgesnyde klanke)', keuseByEinde(1000 + DRYF_MS, 1000) === 'volgende')
eis('ver agter: lewend', keuseByEinde(1000 + DRYF_MS + 1, 1000) === 'lewend')
eis('VOOR die rooster (lêer korter as sy lengte): volgende, nooit dieselfde item weer', keuseByEinde(1000, 1000 + 10 * 60e3) === 'volgende')
eis('geen volgende item: lewend', keuseByEinde(1000, undefined) === 'lewend')

console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
