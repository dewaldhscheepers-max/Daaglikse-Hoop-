/* VOLG JESUS · 52 dae — die migrasie en die vordering.
 *
 *   node src/data/volgJesus52.toets.mjs
 *
 * Elke voorbeeld in Dewald se opdrag (afdeling 4) staan hier as 'n toets,
 * plus die berging met 'n vals localStorage — ook een wat weier om te skryf. */
import {
  migreer, leesOu, huidigeDag, naKlaar, kaartStand, ouPlek, voltooideDaeUitOu,
  skoonDae, dagUitWeek, DAE,
} from './volgJesus52.js'
import { laai, merkKlaar, merkBegin, leesNuut, SLEUTEL } from './volgJesus52Berging.js'

let goed = 0, sleg = 0
const eis = (naam, ja, info) => {
  if (ja) goed++
  else { sleg++; console.log('✗', naam, info === undefined ? '' : JSON.stringify(info)) }
}
const gelyk = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/* 'n Vals localStorage. `weier` laat elke setItem gooi; `stil` laat dit
   stilweg niks doen nie (party fone doen dit wanneer die berging vol is). */
function vals(begin = {}, { weier = false, stil = false } = {}) {
  const m = new Map(Object.entries(begin))
  return {
    get length() { return m.size },
    key: i => [...m.keys()][i] ?? null,
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (weier) throw new Error('vol'); if (!stil) m.set(k, String(v)) },
    removeItem: k => m.delete(k),
    m,
  }
}
const W = (n, dae) => ({ [`vj_klaar_w${n}`]: JSON.stringify(dae) })
const VOL = [1, 2, 3, 4, 5]
const reeks = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const weke = (tot) => Object.assign({}, ...reeks(1, tot).map(n => W(n, VOL)))

function geval(naam, sleutels, verwagKlaar, verwagPlek) {
  const b = vals(sleutels)
  const s = laai(b)
  eis(`${naam}: voltooide dae`, gelyk(s.klaar, verwagKlaar), s.klaar)
  const dag = huidigeDag(s.klaar, s.plek)
  eis(`${naam}: GAAN VOORT maak Dag ${verwagPlek} oop`, dag === verwagPlek, { dag, plek: s.plek })
  eis(`${naam}: gestoor`, s.gestoor === true)
  /* Die ou sleutels is onaangeraak. */
  for (const [k, v] of Object.entries(sleutels)) eis(`${naam}: ${k} onaangeraak`, b.getItem(k) === v)
  /* Herhaal: niks skuif nie, niks verdubbel nie. */
  for (let i = 0; i < 3; i++) {
    const t = laai(b)
    eis(`${naam}: herhaal ${i + 1} dieselfde`, gelyk(t.klaar, s.klaar) && t.plek === s.plek)
  }
  return b
}

/* ── Die opdrag se voorbeelde ── */
{
  const b = geval('Week 1 nog nie begin nie', {}, [], 1)
  eis('nuwe mens: kaart sê BEGIN', kaartStand(leesNuut(b)).soort === 'begin')
}
geval('Week 1, ou Dag 3 besig', { ...W(1, [1, 2]), vj_modus: 'solo' }, [], 1)
geval('Week 1 volledig voltooi', { ...W(1, VOL), vj_my_week: '2', vj_modus: 'solo' }, [1], 2)
geval('Week 10 besig, 1–9 voltooi', { ...weke(9), vj_my_week: '10', vj_modus: 'groep' }, reeks(1, 9), 10)
geval('Week 10, ou Dag 4 besig', { ...weke(9), ...W(10, [1, 2, 3]), vj_my_week: '10' }, reeks(1, 9), 10)
geval('Week 10 volledig voltooi', { ...weke(10), vj_my_week: '11' }, reeks(1, 10), 11)
geval('Week 20 volledig voltooi', { ...weke(20), vj_my_week: '21' }, reeks(1, 20), 21)
geval('Week 12 oop, Week 11 NIE voltooi nie',
  { ...weke(10), ...W(11, [1, 2]), ...W(12, [1]), vj_my_week: '12' }, reeks(1, 10), 12)
geval('Week 10 klaar maar vj_my_week agter (ou fout)', { ...weke(10), vj_my_week: '4' }, reeks(1, 10), 11)
geval('Weke oorgeslaan: 1, 2 en 5 klaar', { ...W(1, VOL), ...W(2, VOL), ...W(5, VOL), vj_my_week: '6' }, [1, 2, 5], 6)
geval('Net vj_my_week = 7, geen merkies', { vj_my_week: '7' }, [], 7)
geval('Die ou 52 weke volledig', { ...weke(52), vj_my_week: '52' }, reeks(1, 52), null)
geval('Weke in enige volgorde en as stringe', { 'vj_klaar_w3': '["5","1",4,3,2,2]', vj_my_week: '1' }, [3], 1)
geval('Stukkende ou lys', { 'vj_klaar_w1': '{nie json', vj_my_week: '1', vj_modus: 'solo' }, [], 1)
geval('Rommel in vj_my_week', { vj_my_week: 'abc', ...W(1, VOL) }, [1], 2)
geval('vj_my_week verby 52', { vj_my_week: '99' }, [], 1)

/* "Moenie iemand as klaar verklaar op grond van slegs die hoogste oopgemaakte
   week nie": 51 weke volledig, die laaste halfpad → nie voltooi nie. */
{
  const b = vals({ ...weke(51), ...W(52, [1, 2, 3, 4]), vj_my_week: '52' })
  const s = laai(b)
  eis('51 + halwe 52: nie voltooi nie', kaartStand(s).soort === 'voort' && huidigeDag(s.klaar, s.plek) === 52)
}

/* ── Ná die migrasie ── */
{
  /* Week 10 se mens maak Dag 10 klaar → Dag 11; maak toe en oop → Dag 11. */
  const b = vals({ ...weke(9), vj_my_week: '10', vj_modus: 'solo' })
  let s = laai(b)
  const n = naKlaar([...s.klaar, 10], 10)
  const r = merkKlaar(10, n.dag, b)
  eis('Dag 10 klaar: gestoor', r.ok)
  s = laai(b)
  eis('heropen → Dag 11', huidigeDag(s.klaar, s.plek) === 11)
  eis('heropen → 10 dae klaar', s.klaar.length === 10)

  /* Dubbeltik: Dag 11 twee keer → een keer getel. */
  merkKlaar(11, 12, b); merkKlaar(11, 12, b)
  s = laai(b)
  eis('dubbeltik: 11 net een keer', s.klaar.filter(d => d === 11).length === 1 && s.klaar.length === 11)

  /* Herlees: Dag 3 weer oopmaak verander niks (die skerm skryf niks). */
  eis('herlees skuif niks', huidigeDag(s.klaar, s.plek) === 12)

  /* 'n Ou weergawe skryf later Week 12 volledig → versoen, nie terugstel. */
  b.setItem('vj_klaar_w12', JSON.stringify(VOL))
  s = laai(b)
  eis('laat ou voltooiing: Dag 12 klaar', s.klaar.includes(12) && s.klaar.length === 12)
  eis('laat ou voltooiing: plek stap vorentoe', huidigeDag(s.klaar, s.plek) === 13)

  /* 'n Ou weergawe skryf 'n HALWE week 13 → nie klaar nie. */
  b.setItem('vj_klaar_w13', JSON.stringify([1, 2]))
  s = laai(b)
  eis('laat halwe week: Dag 13 NIE klaar nie', !s.klaar.includes(13))

  /* 'n Ou weergawe skuif vj_my_week terug na 1 → die nuwe plek bly. */
  b.setItem('vj_my_week', '1')
  s = laai(b)
  eis('ou vj_my_week terug: geen terugskuif', huidigeDag(s.klaar, s.plek) === 13)

  /* Die merker staan, en die rugsteun is een keer geskryf. */
  eis('merker geskryf', JSON.parse(b.getItem(SLEUTEL.merker)).v === 1)
  const rug = JSON.parse(b.getItem(SLEUTEL.rugsteun))
  eis('rugsteun hou die OORSPRONKLIKE vj_my_week', rug.rou.vj_my_week === '10')
}

/* ── Dag 52 en die oorblywende dae ── */
{
  const n = naKlaar([...reeks(1, 40), ...reeks(42, 52)], 52)
  eis('ná Dag 52 met Dag 41 oop → Dag 41, terug', n.dag === 41 && n.terug === true)
  const v = naKlaar(reeks(1, 52), 41)
  eis('al 52 → voltooi', v.voltooi === true && v.dag === null)
  eis('kaart: voltooi net met 52', kaartStand({ klaar: reeks(1, 52) }).soort === 'voltooi')
  eis('kaart: 51 is nie voltooi nie', kaartStand({ klaar: reeks(1, 51), begin: true }).soort === 'voort')
  eis('kaart: Dag 10 van 52', gelyk(kaartStand({ klaar: reeks(1, 9), plek: 10, begin: true }), { soort: 'voort', dag: 10, klaar: 9 }))
  eis('kaart: begin sonder klaar → Dag 1', kaartStand({ klaar: [], plek: null, begin: true }).dag === 1)
}

/* ── Die berging weier ── */
{
  const b = vals({ ...weke(3), vj_my_week: '4' }, { weier: true })
  const s = laai(b)
  eis('berging weier: die staat is steeds reg', huidigeDag(s.klaar, s.plek) === 4 && s.klaar.length === 3)
  eis('berging weier: gestoor = false', s.gestoor === false)
  eis('berging weier: geen merker', b.getItem(SLEUTEL.merker) === null)
  eis('berging weier: merkKlaar sê NIE ok nie', merkKlaar(4, 5, b).ok === false)
}
{
  const b = vals({ ...weke(3), vj_my_week: '4' }, { stil: true })
  eis('stil berging: gestoor = false', laai(b).gestoor === false)
  eis('stil berging: merkKlaar sê NIE ok nie', merkKlaar(4, 5, b).ok === false)
}
{
  /* 'n Stukkende NUWE lys word nooit oorskryf nie. */
  const b = vals({ [SLEUTEL.klaar]: '[1,2,', ...weke(5), vj_my_week: '6' })
  laai(b)
  eis('stukkende nuwe lys: onaangeraak', b.getItem(SLEUTEL.klaar) === '[1,2,')
  eis('stukkende nuwe lys: merkKlaar weier', merkKlaar(6, 7, b).ok === false)
}
{
  const b = vals({})
  eis('merkBegin', merkBegin(b) && kaartStand(leesNuut(b)).soort === 'voort')
}

/* ── Ou skakels ── */
eis('ou Week 10-skakel → Dag 10', dagUitWeek(10) === 10)
eis('ou Week 52 → Dag 52', dagUitWeek('52') === 52)
eis('rommel → null', dagUitWeek(0) === null && dagUitWeek(53) === null && dagUitWeek('x') === null)

/* ── Verspreiding oor baie ewekansige ou fone ──
 *
 * Duisend fone met elke soort geskiedenis. Vir ELKE foon: geen ou voltooide
 * week word gemis, geen halwe week word klaar, die plek is nooit voor die ou
 * app se plek nie (tensy die dag self klaar is), en 'n tweede laai verander
 * niks. */
{
  let r = 12345
  const toeval = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648
  let fout = 0
  for (let i = 0; i < 1000; i++) {
    const s = {}
    const tot = Math.floor(toeval() * 53)
    for (let w = 1; w <= tot; w++) {
      const kans = toeval()
      if (kans < 0.75) s[`vj_klaar_w${w}`] = JSON.stringify(VOL)
      else if (kans < 0.9) s[`vj_klaar_w${w}`] = JSON.stringify(VOL.filter(() => toeval() < 0.5))
    }
    if (toeval() < 0.8) s.vj_my_week = String(Math.max(1, Math.min(52, tot + (toeval() < 0.5 ? 1 : 0))))
    if (toeval() < 0.6) s.vj_modus = toeval() < 0.5 ? 'solo' : 'groep'
    const b = vals(s)
    const ou = leesOu(k => b.getItem(k))
    const a = laai(b)
    const verwag = voltooideDaeUitOu(ou)
    const p = ouPlek(ou)
    const ok = gelyk(a.klaar, verwag) && a.plek === p &&
      gelyk(laai(b).klaar, a.klaar) && laai(b).plek === a.plek &&
      Object.entries(s).every(([k, v]) => b.getItem(k) === v)
    if (!ok) { fout++; if (fout < 4) console.log('  foon', i, s, a) }
  }
  eis('1000 ewekansige fone: elkeen presies reg en herhaalveilig', fout === 0, fout)
}

eis('skoonDae', gelyk(skoonDae(['3', 1, 1, 0, 53, 'x', 52]), [1, 3, 52]))
eis('DAE is 52', DAE === 52)

console.log(`${goed} toetse geslaag${sleg ? `, ${sleg} GEFAAL` : ''}`)
if (sleg) process.exit(1)
