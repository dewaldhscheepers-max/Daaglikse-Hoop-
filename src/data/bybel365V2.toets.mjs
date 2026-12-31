/* Die verbeterde rooster (V2, `public/b365/v2.json`) — gekeur teen die EGTE
 * Bybelteks, onafhanklik van die bouskrif wat hom gemaak het.
 *
 * Loop met:  node src/data/bybel365V2.toets.mjs
 */
import { readFileSync } from 'node:fs'
import { gedeeltesVan, isGelees, saam, dagKlaar, NT_BOEKE } from './jaarplan.js'
import { pareVan, sterk } from '../../skrifte/_b365Verbande.mjs'

let reg = 0, val = 0
function is(naam, kry, wag) {
  if (JSON.stringify(kry) === JSON.stringify(wag)) { reg++; return }
  val++
  console.log(`  VAL  ${naam}\n         kry: ${JSON.stringify(kry)}\n         wag: ${JSON.stringify(wag)}`)
}
const waar = (n, k) => is(n, !!k, true)

const lees = p => JSON.parse(readFileSync(new URL(p, import.meta.url)))
const V2 = lees('../../public/b365/v2.json')
const V1 = lees('../../public/bybel365.json')
const indeks = lees('../../public/gab/indeks.json')
const kas = {}
const boek = k => kas[k] || (kas[k] = lees(`../../public/gab/${k}.json`))
const telW = t => String(t).split(/\s+/).filter(Boolean).length

console.log('\n── Die vorm ──')
is('365 dae', V2.dae.length, 365)
waar('elke dag het sy eie nommer in volgorde', V2.dae.every((d, i) => d.d === i + 1))

console.log('\n── Elke vers presies een keer ──')
const tel = new Map()
let foute = []
for (const d of V2.dae) for (const [b, h, van, tot, w] of d.l) {
  const v = boek(b).hoofstukke[h - 1]
  if (!v) { foute.push(`Dag ${d.d}: ${b} ${h} bestaan nie`); continue }
  const a = van || 1, z = tot || v.length
  if (z > v.length || a < 1 || z < a) foute.push(`Dag ${d.d}: ${b} ${h}:${a}-${z}`)
  let ww = 0
  for (let i = a; i <= z; i++) {
    const k = `${b} ${h}:${i}`
    tel.set(k, (tel.get(k) || 0) + 1)
    if (!String(v[i - 1] || '').trim()) foute.push(`${k} leeg`)
    ww += telW(v[i - 1])
  }
  if (ww !== w) foute.push(`Dag ${d.d}: ${b} ${h} woorde ${w} ≠ ${ww}`)
  if (van && van === 1 && tot === v.length) foute.push(`Dag ${d.d}: ${b} ${h} is 'n hele hoofstuk maar as 'n reeks geskryf`)
}
let verse = 0, verkeerd = 0
const boeke = new Set(), hoofstukke = new Set()
for (const b of indeks.boeke) boek(b).hoofstukke.forEach((v, hi) => v.forEach((_, vi) => {
  verse++
  if ((tel.get(`${b} ${hi + 1}:${vi + 1}`) || 0) !== 1) verkeerd++
  else { boeke.add(b); hoofstukke.add(`${b} ${hi + 1}`) }
}))
is('geen ongeldige, leë of verkeerd getelde gedeeltes', foute.slice(0, 5), [])
is('31 102 verse, elkeen presies een keer', [verse, verkeerd], [31102, 0])
is('66 boeke', boeke.size, 66)
is('1 189 hoofstukke', hoofstukke.size, 1189)

console.log('\n── Elke dag Ou én Nuwe Testament ──')
is('dae sonder NT', V2.dae.filter(d => !d.l.some(r => NT_BOEKE.has(r[0]))).map(d => d.d), [])
is('dae sonder OT', V2.dae.filter(d => !d.l.some(r => !NT_BOEKE.has(r[0]))).map(d => d.d), [])
is('hoogstens vyf gedeeltes per dag', V2.dae.filter(d => d.l.length > 5).map(d => d.d), [])

console.log('\n── Die beskermde pare, op hul dagnommers ──')
const op = (n, b, h, va, ta) => V2.dae[n - 1].l.some(([bb, hh, van, tot]) => bb === b && hh === h && (van || 1) <= va && (tot || 999) >= ta)
waar('Dag 14: Genesis 14:18-20', op(14, 'GEN', 14, 18, 20))
waar('Dag 14: Hebreërs 7:1-3', op(14, 'HEB', 7, 1, 3))
waar('Dag 14: Hebreërs 7:23-25', op(14, 'HEB', 7, 23, 25))
waar('Dag 16: Levitikus 16:29-34', op(16, 'LEV', 16, 29, 34))
waar('Dag 16: Hebreërs 9:6-14', op(16, 'HEB', 9, 6, 14))
waar('Dag 16: Hebreërs 9:24-28', op(16, 'HEB', 9, 24, 28))
waar('Dag 58: Eksodus 12:43-46', op(58, 'EXO', 12, 43, 46))
waar('Dag 58: Johannes 19:31-37', op(58, 'JHN', 19, 31, 37))
waar('Dag 230: Jesaja 53:4-6', op(230, 'ISA', 53, 4, 6))
waar('Dag 230: 1 Petrus 2:21-25', op(230, '1PE', 2, 21, 25))
waar('Dag 261: Jeremia 31:31-34', op(261, 'JER', 31, 31, 34))
waar('Dag 261: 2 Korintiërs 3:1-6', op(261, '2CO', 3, 1, 6))
waar('Dag 261: 2 Korintiërs 3:17-18', op(261, '2CO', 3, 17, 18))

console.log('\n── Die eerste week en die beskermde dae is dieselfde Skrif as V1 ──')
const verseVan = (plan, n) => {
  const s = new Set()
  for (const r of plan.dae[n - 1].l) {
    const v = boek(r[0]).hoofstukke[r[1] - 1]
    const a = typeof r[2] === 'number' && r[2] ? r[2] : 1, z = typeof r[3] === 'number' && r[3] ? r[3] : v.length
    for (let i = a; i <= z; i++) s.add(`${r[0]} ${r[1]}:${i}`)
  }
  return [...s].sort()
}
for (const n of [1, 2, 3, 4, 5, 6, 7, 14, 16, 230, 261]) is(`Dag ${n} = V1 se Dag ${n}`, verseVan(V2, n), verseVan(V1, n))
waar('Dag 58 het Eksodus 12 en Johannes 19 se kruisiging (19:17-42)', op(58, 'JHN', 19, 17, 42) && op(58, 'EXO', 12, 1, 51))

console.log('\n── Geen sterk V1-paar word geskei nie ──')
{
  const geskei = []
  for (const d of V1.dae) for (const p of pareVan(d).filter(sterk)) {
    const saamOp = V2.dae.some(dd => dd.l.some(r => r[0] === p.ot.b && r[1] === p.ot.h) && dd.l.some(r => r[0] === p.nt.b && r[1] === p.nt.h))
    if (!saamOp) geskei.push(`V1 Dag ${d.d}: ${p.ot.b} ${p.ot.h} + ${p.nt.b} ${p.nt.h}`)
  }
  is('elke paar met twee of meer kruisverwysings staan saam op een V2-dag', geskei, [])
}

console.log('\n── Volgorde ──')
const pos = {}
let orde = []
for (const d of V2.dae) for (const [b, h, van] of d.l) {
  const p = h * 1000 + (van || 1)
  if (pos[b] !== undefined && p < pos[b]) orde.push(`${b} op Dag ${d.d}`)
  pos[b] = p
}
is('binne elke boek bly die teks se volgorde', orde, [])
const eerste = b => V2.dae.findIndex(d => d.l.some(r => r[0] === b)) + 1
waar('2 Korintiërs begin voor 1 Korintiërs', eerste('2CO') < eerste('1CO'))
waar('2 Tessalonisense begin voor 1 Tessalonisense', eerste('2TH') < eerste('1TH'))
is('2 Korintiërs begin op dieselfde dag as in V1 (257)', eerste('2CO'), 257)
const laaste = V2.dae[364].l.at(-1)
is('die jaar eindig met Openbaring 22', [laaste[0], laaste[1]], ['REV', 22])
waar('dieselfde boek staan langs mekaar op elke dag', V2.dae.every(d => {
  const gesien = new Set(); let vorige = null
  for (const [b] of d.l) { if (b !== vorige && gesien.has(b)) return false; gesien.add(b); vorige = b }
  return true
}))

console.log('\n── Psalm 119 ──')
const ps = V2.dae.flatMap(d => d.l.filter(r => r[0] === 'PSA' && r[1] === 119).map(r => ({ d: d.d, van: r[2], tot: r[3] })))
waar('oor meer as een dag versprei', new Set(ps.map(p => p.d)).size >= 3)
waar('elke deel begin en eindig by n strofe (8 verse)', ps.every(p => p.van && (p.van - 1) % 8 === 0 && p.tot % 8 === 0))
waar('hoogstens ses strofes op n dag', ps.every(p => (p.tot - p.van + 1) <= 48))
const v1ps = saam(['PSA 119'], [])
waar('wie die hele Psalm 119 op V1 gelees het, het elke V2-deel klaar', ps.every(p => isGelees({ boek: 'PSA', hoofstuk: 119, van: p.van, tot: p.tot }, v1ps, V2.verse)))

console.log('\n── Hoeveel lees n mens per dag ──')
const w = V2.dae.map(d => d.l.reduce((a, r) => a + r[4], 0))
const gem = w.reduce((a, b) => a + b, 0) / 365
const binne = w.filter(x => Math.abs(x - gem) <= gem * 0.25).length
waar(`minstens 90% binne 25% van die gemiddelde (${binne}/365)`, binne / 365 >= 0.9)
waar('V1 se langste dag (4 586) is weg', Math.max(...w) < 4000)
waar('V1 se kortste dag (484) is weg', Math.min(...w) > 1000)

console.log('\n── Die skerm se leer lees V2 reg ──')
is('Dag 138 deur gedeeltesVan', gedeeltesVan(V2, 138).map(g => g.sleutel).slice(-2), ['PSA 119:1-48', 'ACT 6:1-7'])
const alles = saam([], V2.dae.flatMap(d => gedeeltesVan(V2, d.d).map(g => g.sleutel)))
waar('alles gemerk → elke dag klaar', V2.dae.every(d => dagKlaar(gedeeltesVan(V2, d.d), alles, V2.verse)))
const v1Alles = saam(V1.dae.flatMap(d => d.l.map(([b, h]) => `${b} ${h}`)), [])
waar('wie die HELE V1 klaar het, het ook die hele V2 klaar', V2.dae.every(d => dagKlaar(gedeeltesVan(V2, d.d), v1Alles, V2.verse)))

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
