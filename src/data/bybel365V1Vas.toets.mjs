/* Die OORSPRONKLIKE 365-dae-rooster (V1) mag nooit verander nie.
 *
 * Dewald, 31 Desember 2026: *"Elke bestaande leser behou die huidige rooster,
 * leesplek, geskiedenis en merkies."* Mense is reeds op hul eie Dag 23 of Dag
 * 150, en hul vordering is 'n lys hoofstukke (`b365_gelees`) wat teen HIERDIE
 * lêer gelees word. Verander een dag se inhoud, en iemand se "Dag 100" wys
 * skielik ander hoofstukke as gister — sonder dat hy iets gedoen het.
 *
 * Die verbeterde rooster (V2) is 'n APARTE lêer. Hierdie toets hou die oue
 * greep vir greep vas, plus die syfers wat Dewald in sy opdrag noem.
 *
 * Loop met:  node src/data/bybel365V1Vas.toets.mjs
 */
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { SLEUTEL, STAND_SLEUTEL } from './bybel365.js'

let reg = 0, val = 0
function is(naam, kry, wag) {
  if (JSON.stringify(kry) === JSON.stringify(wag)) { reg++; return }
  val++
  console.log(`  VAL  ${naam}\n         kry: ${JSON.stringify(kry)}\n         wag: ${JSON.stringify(wag)}`)
}

const rou = readFileSync(new URL('../../public/bybel365.json', import.meta.url))
const plan = JSON.parse(rou)

console.log('\n── Die lêer self ──')
is('greep vir greep die oorspronklike (sha256)',
  createHash('sha256').update(rou).digest('hex'),
  '92a77f2914d535d2a942401feffb5a39128c74eaa2cfb0f07b05492cad4cadd6')
is('weergawe', plan.weergawe, 2)

console.log('\n── Die syfers in Dewald se opdrag ──')
const NT = new Set('MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' '))
const per = {}
let geenNT = 0
const hs = new Set(), boeke = new Set()
for (const d of plan.dae) {
  per[d.l.length] = (per[d.l.length] || 0) + 1
  if (!d.l.some(x => NT.has(x[0]))) geenNT++
  for (const [b, h] of d.l) { hs.add(`${b} ${h}`); boeke.add(b) }
}
is('365 dae', plan.dae.length, 365)
is('66 boeke', boeke.size, 66)
is('1 189 unieke hoofstukke', hs.size, 1189)
is('271 dae met drie, 94 met vier', per, { 3: 271, 4: 94 })
is('118 dae sonder Nuwe Testament', geenNT, 118)

console.log('\n── Die dae wat ons met die hand nagegaan het ──')
const dag = n => plan.dae[n - 1].l.map(([b, h]) => `${b} ${h}`)
is('Dag 1', dag(1), ['GEN 1', 'LEV 1', 'MAT 1'])
is('Dag 8 het VIER gedeeltes', dag(8), ['GEN 8', 'LEV 8', 'MAT 8', 'HEB 1'])
is('Dag 14 (Melgisedek)', dag(14), ['GEN 14', 'LEV 14', 'MAT 14', 'HEB 7'])
is('Dag 16 (Versoendag)', dag(16), ['GEN 16', 'LEV 16', 'MAT 16', 'HEB 9'])
is('Dag 58 (die paaslam)', dag(58), ['EXO 12', 'PSA 3', 'JHN 19', 'PSA 4'])
is('Dag 138 (Psalm 119)', dag(138), ['DEU 26', 'PSA 119', 'ACT 6', 'DEU 27'])
is('Dag 230 (Jesaja 53)', dag(230), ['2SA 16', 'ISA 53', '1PE 2'])
is('Dag 261 (nuwe verbond)', dag(261), ['2KI 6', 'JER 31', '2CO 3'])
is('Dag 365', dag(365), ['EST 9', 'MAL 4', 'REV 22', 'EST 10'])

console.log('\n── Die bergingsleutels bly dieselfde ──')
is('vordering', SLEUTEL, 'b365_gelees')
is('opsomming', STAND_SLEUTEL, 'b365_stand')

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
