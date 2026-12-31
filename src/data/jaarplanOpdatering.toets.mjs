/* Opdatering en terugrol: niemand verloor iets nie — ook nie 'n halwe hoofstuk.
 *
 * Dewald, 1 Januarie 2027: *"Toets ook dat gedeeltelik geleesde hoofstukke en
 * nuwe vordering ná 'n opdatering en terugrol behoue bly."*
 *
 * Die OU app word hier nagespeel met sy eie leer (`bybel365.js`) en presies sy
 * eie skryfpad (die ou Bybel365.jsx se `stel()`: `b365_gelees` + `standUit` na
 * `b365_stand`). Die NUWE app met `jaarplan.js` + `jaarplanBerging.js`. Albei
 * lees en skryf DIESELFDE berging, soos op 'n foon wat opdateer en terugrol.
 *
 * Loop:  node src/data/jaarplanOpdatering.toets.mjs
 */
import { readFileSync } from 'node:fs'
import * as OU from './bybel365.js'
import * as J from './jaarplan.js'
import { leesRou, toestandUit, skryf } from './jaarplanBerging.js'

let reg = 0, val = 0
function is(n, kry, wag) {
  if (JSON.stringify(kry) === JSON.stringify(wag)) { reg++; return }
  val++; console.log(`  VAL  ${n}\n    kry: ${JSON.stringify(kry)}\n    wag: ${JSON.stringify(wag)}`)
}
const lees = p => JSON.parse(readFileSync(new URL(p, import.meta.url)))
const V1 = lees('../../public/bybel365.json')
const V2 = lees('../../public/b365/v2.json')
const WV1 = lees('../../public/b365/woorde-v1.json')
const VERSE = { ...WV1.verse, ...V2.verse }

function foon(begin = {}) {
  const m = new Map(Object.entries(begin))
  return { m, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }
}

/* ── Die ou app ── */
const ouLees = f => { try { return JSON.parse(f.getItem(OU.SLEUTEL) || '[]') } catch { return [] } }
function ouStel(f, lys) {                       // die ou Bybel365.jsx se stel(), woord vir woord in gedrag
  f.setItem(OU.SLEUTEL, JSON.stringify(lys))
  f.setItem(OU.STAND_SLEUTEL, JSON.stringify(OU.standUit(V1, lys)))
}
const ouDag = f => OU.huidigeDag(V1, ouLees(f))

/* ── Die nuwe app ── */
function nuut(f, v2Aan = false) {
  const r = leesRou(f)
  const t = toestandUit(r)
  const rooster = J.kiesRooster(r.rou, r.fout, v2Aan)
  const plan = rooster === 'v2' ? V2 : V1
  const stel = J.saam(t.v1, t.v2)
  const lv = J.leesVerder(plan, stel, VERSE, t.plek, rooster, WV1.woorde)
  return { ...t, rooster, plan, stel, lv }
}
function nuutMerk(f, sleutel, dag, v2Aan = false) {
  const n = nuut(f, v2Aan)
  const v1 = n.rooster === 'v1' ? J.voegBy(n.v1, sleutel) : n.v1
  const v2 = n.rooster === 'v2' ? J.voegBy(n.v2, sleutel) : n.v2
  const plek = { r: n.rooster, dag, s: sleutel, v: 0, t: 1 }
  const st = J.standVir({ plan: n.plan, stel: J.saam(v1, v2), verse: VERSE, plek, rooster: n.rooster, woorde: WV1.woorde })
  const ver = { [J.K.plek]: plek, [J.K.stand]: st }
  if (v1 !== n.v1) ver[J.K.gelees] = v1
  if (v2 !== n.v2) ver[J.K.geleesV2] = v2
  // soos die skerm: die eerste merkie op die nuwe rooster onthou die rooster
  if (n.rooster === 'v2' && !leesRou(f).rou[J.K.rooster]) ver[J.K.rooster] = 'v2'
  return skryf(ver, { berging: f, stukkend: n.stukkend })
}
const nuutPlek = (f, plek) => skryf({ [J.K.plek]: plek }, { berging: f })

const dae = n => { const l = []; for (let d = 1; d <= n; d++) for (const r of V1.dae[d - 1].l) l.push(`${r[0]} ${r[1]}`); return l }

console.log('── A. V1-leser: ou app → opdatering → terugrol → weer opdatering ──')
{
  const f = foon()
  ouStel(f, [...dae(9), 'GEN 10'])                                 // die ou app: Dag 1–9 en Genesis 10
  const ouString = f.getItem(OU.SLEUTEL)
  is('ou app: Dag 10 is die huidige dag', ouDag(f), 10)

  // opdatering
  let n = nuut(f, true)
  is('nuwe app: bly op die oorspronklike rooster (ook met die nuwe rooster aan)', n.rooster, 'v1')
  is('nuwe app: dieselfde dag as die ou app', n.lv.dag, 10)
  is('nuwe app: Lees verder gaan na Levitikus 10 (Genesis 10 is gelees)', n.lv.gedeelte.sleutel, 'LEV 10')
  is('gedeeltelik: plek by Levitikus 10:12 gestoor', nuutPlek(f, { r: 'v1', dag: 10, s: 'LEV 10', v: 12, t: 5 }), true)
  is('rugsteun hou die ou lys presies', JSON.parse(f.getItem(J.K.rugsteun)).data[J.K.gelees], ouString)
  n = nuut(f)
  is('nuwe app hervat by Levitikus 10, vers 12', [n.lv.gedeelte.sleutel, n.lv.vers], ['LEV 10', 12])
  is('nuwe vordering: Matteus 10 gemerk', nuutMerk(f, 'MAT 10', 10), true)

  // terugrol
  const ouNa = ouLees(f)
  is('terugrol: die ou app sien al die ou merkies plus Matteus 10', ouNa.length, dae(9).length + 2)
  is('terugrol: die ou app se dag is steeds 10 (Levitikus 10 en Hebreërs 3 oop)', ouDag(f), 10)
  is('terugrol: ou app merk Levitikus 10 en Hebreërs 3', (ouStel(f, OU.merk(OU.merk(ouNa, 'LEV 10', true), 'HEB 3', true)), ouDag(f)), 11)
  is('terugrol: die ou app het die nuwe plek nie aangeraak nie', JSON.parse(f.getItem(J.K.plek)).s, 'MAT 10')

  // weer opdatering
  n = nuut(f)
  is('weer opdatering: Dag 11, niks verlore', [n.lv.dag, J.klaarDae(V1, n.stel, VERSE)], [11, 10])
  is('weer opdatering: die ou plek (nou gelees) hou haar nie vas nie', n.lv.gedeelte.sleutel, 'GEN 11')
  is('weer opdatering: die ou opsomming word verstaan', OU.kaartStand(JSON.parse(f.getItem(J.K.stand))).dag, 11)
}

console.log('── B. Halfpad in \'n hoofstuk tydens die terugrol ──')
{
  const f = foon()
  ouStel(f, dae(9))
  nuutPlek(f, { r: 'v1', dag: 10, s: 'MAT 10', v: 20, t: 5 })
  ouStel(f, ouLees(f))                                              // ou app maak oop en skryf
  const n = nuut(f)
  is('ná terugrol en opdatering: hervat by Matteus 10, vers 20', [n.lv.gedeelte.sleutel, n.lv.vers], ['MAT 10', 20])
}

console.log('── C. Nuwe leser op die nuwe rooster, met Psalm 119 halfpad ──')
{
  const f = foon()
  const n0 = nuut(f, true)
  is('nuwe leser kry die nuwe rooster', n0.rooster, 'v2')
  for (let d = 1; d <= 137; d++) for (const g of J.gedeeltesVan(V2, d)) nuutMerk(f, g.sleutel, d, true)
  nuutMerk(f, 'PSA 116', 138, true); nuutMerk(f, 'PSA 117', 138, true)
  nuutPlek(f, { r: 'v2', dag: 138, s: 'PSA 118', v: 15, t: 5 })
  is('rooster as nuwe rooster onthou', f.getItem(J.K.rooster), 'v2')
  const v2Voor = f.getItem(J.K.geleesV2)

  // terugrol: die ou app ken net b365_gelees en begin by Dag 1; hy merk Genesis 1
  is('terugrol: ou app raak die nuwe lys nie aan nie', ouLees(f), [])
  ouStel(f, OU.merk(ouLees(f), 'GEN 1', true))
  is('terugrol: nuwe lys ongeskonde', f.getItem(J.K.geleesV2), v2Voor)

  // weer opdatering
  const n = nuut(f, true)
  is('weer opdatering: steeds op die nuwe rooster', n.rooster, 'v2')
  is('weer opdatering: hervat by Dag 138, Psalm 118 vers 15', [n.lv.dag, n.lv.gedeelte.sleutel, n.lv.vers], [138, 'PSA 118', 15])
  is('weer opdatering: 137 dae klaar', J.klaarDae(V2, n.stel, VERSE), 137)
  is('weer opdatering: die nuwe rooster bly ook as die nuwe rooster weer AF is', nuut(f, false).rooster, 'v1')
  // en dan nog: met die skakelaar af val sy terug op V1, maar verloor niks
  const n1 = nuut(f, false)
  is('...op V1 tel alles wat sy op V2 gelees het (Genesis 1–… gedek)', J.isGelees({ boek: 'GEN', hoofstuk: 1 }, n1.stel, VERSE), true)
}

console.log('── D. Gedeeltelike strofe van Psalm 119 bly ná terugrol ──')
{
  const f = foon({ [J.K.rooster]: 'v2', [J.K.geleesV2]: JSON.stringify(['PSA 119:1-48']) })
  ouStel(f, ['GEN 1'])
  const n = nuut(f, true)
  is('PSA 119:1–48 steeds gelees', J.isGelees({ boek: 'PSA', hoofstuk: 119, van: 1, tot: 48 }, n.stel, VERSE), true)
  is('PSA 119:49–96 nog nie', J.isGelees({ boek: 'PSA', hoofstuk: 119, van: 49, tot: 96 }, n.stel, VERSE), false)
  is('die ou app se Genesis 1 tel ook', J.isGelees({ boek: 'GEN', hoofstuk: 1 }, n.stel, VERSE), true)
}

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
