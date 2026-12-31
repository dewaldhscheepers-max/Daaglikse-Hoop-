/* Die Bybelleesplan se reëls — veral: niemand verloor iets nie.
 *
 * Loop met:  node src/data/jaarplan.toets.mjs
 *
 * Dit loop teen die EGTE V1-rooster (`public/bybel365.json`) sodat "Dag 100"
 * hier dieselfde Dag 100 is wat 'n leser op sy foon het.
 */
import { readFileSync } from 'node:fs'
import {
  K, sleutelVan, ontleedSleutel, gedeeltesVan, isGelees, saam, dagStatus, dagKlaar,
  huidigeDag, klaarDae, volgendeIndeks, leesVerder, voegBy, haalAf, isNuut, kiesRooster,
  leesLys, maakRugsteun, herstelLys, standVir, afdelingVan, verwysing, leestyd, welkom,
  letterNa, terugblikWeek, metDatum, LETTER_VERSTEK,
} from './jaarplan.js'

let reg = 0, val = 0
function is(naam, kry, wag) {
  if (JSON.stringify(kry) === JSON.stringify(wag)) { reg++; return }
  val++
  console.log(`  VAL  ${naam}\n         kry: ${JSON.stringify(kry)}\n         wag: ${JSON.stringify(wag)}`)
}
const waar = (n, k) => is(n, !!k, true)
const vals = (n, k) => is(n, !!k, false)

const V1 = JSON.parse(readFileSync(new URL('../../public/bybel365.json', import.meta.url)))
const VERSE = { 'PSA 119': 176, 'GEN 1': 31, 'GEN 3': 24 }
const dag = n => gedeeltesVan(V1, n).map(g => g.sleutel)

console.log('\n── Sleutels ──')
is('hele hoofstuk', sleutelVan({ boek: 'GEN', hoofstuk: 1 }), 'GEN 1')
is('deel', sleutelVan({ boek: 'PSA', hoofstuk: 119, van: 1, tot: 8 }), 'PSA 119:1-8')
is('ontleed hoofstuk', ontleedSleutel('1CO 13'), { boek: '1CO', hoofstuk: 13, van: 0, tot: 0 })
is('ontleed deel', ontleedSleutel('PSA 119:9-16'), { boek: 'PSA', hoofstuk: 119, van: 9, tot: 16 })
is('gemors', ontleedSleutel('Genesis een'), null)
is('agterstevoor reeks', ontleedSleutel('PSA 119:16-9'), null)

console.log('\n── V1 se dae bly V1 se dae ──')
is('Dag 1', dag(1), ['GEN 1', 'LEV 1', 'MAT 1'])
is('Dag 8 se vier, in volgorde', dag(8), ['GEN 8', 'LEV 8', 'MAT 8', 'HEB 1'])
is('Dag 100', dag(100), ['NUM 19', 'PSA 64', 'MRK 10', 'NUM 20'])
is('Dag 366 bestaan nie', dag(366), [])
is('V1 se sleutels is presies die ou b365_gelees-vorm', gedeeltesVan(V1, 23)[0].sleutel, 'GEN 23')

console.log('\n── Wat tel as gelees ──')
const ps = { boek: 'PSA', hoofstuk: 119, van: 0, tot: 0 }
const s3 = { boek: 'PSA', hoofstuk: 119, van: 17, tot: 24 }
waar('hele Psalm 119 dek strofe 3', isGelees(s3, ['PSA 119'], VERSE))
vals('strofe 1 dek nie strofe 3 nie', isGelees(s3, ['PSA 119:1-8'], VERSE))
waar('strofe dek homself', isGelees(s3, ['PSA 119:17-24'], VERSE))
waar('twee aangrensende dele dek saam', isGelees({ boek: 'PSA', hoofstuk: 119, van: 9, tot: 24 }, ['PSA 119:9-16', 'PSA 119:17-24'], VERSE))
vals('een strofe dek nie die hele psalm nie', isGelees(ps, ['PSA 119:1-8'], VERSE))
waar('al die dele saam dek die hele psalm', isGelees(ps, Array.from({ length: 22 }, (_, i) => `PSA 119:${i * 8 + 1}-${i * 8 + 8}`), VERSE))
vals('sonder versgetal kan dele nie die hele hoofstuk bewys nie', isGelees(ps, ['PSA 119:1-176'], {}))
vals('gat in die middel', isGelees(ps, ['PSA 119:1-80', 'PSA 119:89-176'], VERSE))
waar('oorvleuelende dele', isGelees(ps, ['PSA 119:1-100', 'PSA 119:90-176'], VERSE))

console.log('\n── Saam: albei roosters, niks dubbel nie ──')
is('vereniging', [...saam(['GEN 1', 'LEV 1'], ['LEV 1', 'PSA 119:1-8'])].sort(), ['GEN 1', 'LEV 1', 'PSA 119:1-8'])
is('gemors in die lys word geïgnoreer', [...saam([1, null, 'GEN 1'], 'nie-lys')], ['GEN 1'])

console.log('\n── Net Genesis 1 op Dag 1 → hervat by Levitikus 1 ──')
{
  const st = saam(['GEN 1'], [])
  const lv = leesVerder(V1, st, VERSE, null, 'v1')
  is('dag', lv.dag, 1)
  is('gedeelte', lv.gedeelte.sleutel, 'LEV 1')
  vals('nie "Begin Dag 1" nie — sy HET begin', lv.begin)
  is('status', dagStatus(gedeeltesVan(V1, 1), st, VERSE).map(g => g.gelees), [true, false, false])
}

console.log('\n── Splinternuut → Begin Dag 1, Genesis 1 ──')
{
  const lv = leesVerder(V1, saam([], []), VERSE, null, 'v1')
  is('Dag 1, Genesis 1, begin', [lv.dag, lv.gedeelte.sleutel, lv.begin, lv.aantal], [1, 'GEN 1', true, 3])
}

console.log('\n── Dag 1 klaar → Dag 2 ──')
{
  const st = saam(['GEN 1', 'LEV 1', 'MAT 1'], [])
  const lv = leesVerder(V1, st, VERSE, null, 'v1')
  is('Dag 2, Genesis 2', [lv.dag, lv.gedeelte.sleutel], [2, 'GEN 2'])
  waar('Dag 1 klaar', dagKlaar(gedeeltesVan(V1, 1), st, VERSE))
}

console.log('\n── Matteus 1 eerste gelees ──')
{
  const gs = gedeeltesVan(V1, 1)
  const st = saam(['MAT 1'], [])
  is('ná Matteus 1 is Genesis 1 volgende (draai om)', volgendeIndeks(gs, st, VERSE, 2), 0)
  is('ná Genesis 1 is Levitikus 1 volgende', volgendeIndeks(gs, saam(['MAT 1', 'GEN 1'], []), VERSE, 0), 1)
  is('alles klaar → -1', volgendeIndeks(gs, saam(['MAT 1', 'GEN 1', 'LEV 1'], []), VERSE, 1), -1)
}

console.log('\n── Halfpad deur Dag 100: oorgeslaan, vooruit, en een merkie later weg ──')
{
  // Dae 1-98 klaar, Dag 99 OORGESLAAN, Dag 100 net NUM 19, Dag 101 vooruit klaar.
  let lys = []
  for (let d = 1; d <= 98; d++) for (const s of dag(d)) lys = voegBy(lys, s)
  lys = voegBy(lys, 'NUM 19')
  for (const s of dag(101)) lys = voegBy(lys, s)
  // En 'n merkie wat later VERWYDER is: sy het Dag 50 se eerste per ongeluk gemerk en afgehaal.
  const weg = gedeeltesVan(V1, 50)[0]
  const na = haalAf({ v1: lys, v2: [] }, weg, VERSE, 'v1')
  const st = saam(na.v1, na.v2)
  is('die huidige dag is die EERSTE onvoltooide (Dag 50)', huidigeDag(V1, st, VERSE), 50)
  is('Dag 101 se vooruitlees bly getel', dagKlaar(gedeeltesVan(V1, 101), st, VERSE), true)
  is('Dag 100 se NUM 19 bly gemerk', isGelees(gedeeltesVan(V1, 100)[0], st, VERSE), true)
  is('presies 98 dae klaar (97 + Dag 101)', klaarDae(V1, st, VERSE), 98)
  // Met 'n leesplek op Dag 100 hervat sy daar, nie by Dag 50 nie.
  const lv = leesVerder(V1, st, VERSE, { r: 'v1', dag: 100, s: 'PSA 64', v: 5, t: 1 }, 'v1')
  is('hervat op Dag 100 by Psalm 64:5', [lv.dag, lv.gedeelte.sleutel, lv.vers], [100, 'PSA 64', 5])
}

console.log('\n── Die leesplek ──')
{
  const st = saam(['GEN 1', 'GEN 2', 'LEV 1', 'LEV 2', 'MAT 1', 'MAT 2'], [])
  const lv = leesVerder(V1, st, VERSE, { r: 'v1', dag: 3, s: 'GEN 3', v: 12, t: 5 }, 'v1')
  is('Genesis 3:12 op Dag 3', [lv.dag, lv.gedeelte.sleutel, lv.vers], [3, 'GEN 3', 12])
  const lv2 = leesVerder(V1, st, VERSE, { r: 'v2', dag: 3, s: 'GEN 3', v: 12, t: 5 }, 'v1')
  is('n plek van die ANDER rooster word nie gebruik nie', [lv2.gedeelte.sleutel, lv2.vers], ['GEN 3', 0])
  const lv3 = leesVerder(V1, saam([...st, 'GEN 3'], []), VERSE, { r: 'v1', dag: 3, s: 'GEN 3', v: 12, t: 5 }, 'v1')
  is('n plek in n GELEESDE gedeelte wys na die volgende', lv3.gedeelte.sleutel, 'LEV 3')
  const lv4 = leesVerder(V1, st, VERSE, { r: 'v1', dag: 999, s: 'X', v: 1 }, 'v1')
  is('n onmoontlike plek val terug op die huidige dag', lv4.gedeelte.sleutel, 'GEN 3')
  is('halfpad-status', dagStatus(gedeeltesVan(V1, 3), st, VERSE, { s: 'GEN 3', v: 12 })[0].halfpad, 12)
  is('vers 1 is nie halfpad nie', dagStatus(gedeeltesVan(V1, 3), st, VERSE, { s: 'GEN 3', v: 1 })[0].halfpad, 0)
  const deels = dagStatus(gedeeltesVan(V1, 3), saam([...st, 'GEN 3:1-10'], []), VERSE)[0]
  is('n deels gemerkte hoofstuk sonder plek is "reeds begin"', [deels.gelees, deels.halfpad, deels.begin], [false, 0, true])
  const deelsPlek = dagStatus(gedeeltesVan(V1, 3), saam([...st, 'GEN 3:1-10'], []), VERSE, { s: 'GEN 3', v: 11 })[0]
  is('met n plek noem dit die vers, nie "reeds begin" nie', [deelsPlek.halfpad, deelsPlek.begin], [11, false])
  is('niks gemerk is nie "reeds begin" nie', dagStatus(gedeeltesVan(V1, 3), st, VERSE)[0].begin, false)
}

console.log('\n── Merk is idempotent: dubbeltik gee nie dubbele krediet nie ──')
{
  const a = voegBy(['GEN 1'], 'LEV 1')
  is('een keer', voegBy(a, 'LEV 1'), ['GEN 1', 'LEV 1'])
  is('gemors uit die lys gefiltreer', voegBy([null, 'GEN 1', 3], 'GEN 1'), ['GEN 1'])
}

console.log('\n── Ongedaan maak ──')
{
  is('n gewone merkie af', haalAf({ v1: ['GEN 1', 'LEV 1'], v2: [] }, { boek: 'LEV', hoofstuk: 1 }, VERSE, 'v1'), { v1: ['GEN 1'], v2: [] })
  is('strofe 3 af uit n hele Psalm 119: die res bly as dele',
    haalAf({ v1: ['PSA 119'], v2: [] }, s3, VERSE, 'v2'),
    { v1: [], v2: ['PSA 119:1-16', 'PSA 119:25-176'] })
  const na = haalAf({ v1: ['PSA 119'], v2: [] }, s3, VERSE, 'v2')
  vals('strofe 3 nou ongelees', isGelees(s3, saam(na.v1, na.v2), VERSE))
  waar('strofe 4 nog gelees', isGelees({ boek: 'PSA', hoofstuk: 119, van: 25, tot: 32 }, saam(na.v1, na.v2), VERSE))
  is('hele hoofstuk af haal ook die dele af', haalAf({ v1: [], v2: ['PSA 119:1-8', 'PSA 119:9-16', 'GEN 1'] }, ps, VERSE, 'v2'), { v1: [], v2: ['GEN 1'] })
  is('ander hoofstukke onaangeraak', haalAf({ v1: ['GEN 1', 'GEN 2'], v2: [] }, { boek: 'GEN', hoofstuk: 2 }, VERSE, 'v1'), { v1: ['GEN 1'], v2: [] })
  is('merk → ongedaan → presies soos voorheen', haalAf({ v1: voegBy(['GEN 1'], 'LEV 1'), v2: [] }, { boek: 'LEV', hoofstuk: 1 }, VERSE, 'v1').v1, ['GEN 1'])
}

console.log('\n── Wie is nuut? (net met sekerheid) ──')
const leeg = Object.fromEntries(Object.values(K).map(k => [k, null]))
waar('niks hoegenaamd', isNuut(leeg))
vals('n leë-maar-bestaande lys tel as begin', isNuut({ ...leeg, [K.gelees]: '[]' }))
vals('net die opsomming', isNuut({ ...leeg, [K.stand]: '{"dag":1}' }))
vals('net n leesplek', isNuut({ ...leeg, [K.plek]: '{}' }))
vals('net die leesplanlys se begin-merkie', isNuut({ ...leeg, [K.begin]: '1' }))
vals('n leesfout is geen bewys nie', isNuut(leeg, true))
vals('niks gekry nie (berging nie beskikbaar)', isNuut(null))
waar('lettergrootte alleen maak nie iemand bestaand nie', isNuut({ ...leeg, [K.letter]: '25' }))

console.log('\n── Watter rooster? ──')
is('voor V2 goedgekeur is: almal V1', kiesRooster(leeg, false, false), 'v1')
is('nuut en V2 beskikbaar: V2', kiesRooster(leeg, false, true), 'v2')
is('bestaande leser bly V1 al is V2 beskikbaar', kiesRooster({ ...leeg, [K.gelees]: '["GEN 1"]' }, false, true), 'v1')
is('leesfout → V1', kiesRooster(leeg, true, true), 'v1')
is('self V2 gekies', kiesRooster({ ...leeg, [K.rooster]: 'v2', [K.gelees]: '["GEN 1"]' }, false, true), 'v2')
is('V2 gekies maar V2 nie meer beskikbaar nie: V1 werk steeds', kiesRooster({ ...leeg, [K.rooster]: 'v2' }, false, false), 'v1')
is('self teruggekeer na V1', kiesRooster({ ...leeg, [K.rooster]: 'v1' }, false, true), 'v1')

console.log('\n── Stukkende data word nie oorskryf nie ──')
is('geen lys', leesLys(null), { lys: [], stukkend: false })
is('goeie lys', leesLys('["GEN 1"]'), { lys: ['GEN 1'], stukkend: false })
is('gemors', leesLys('{nie json'), { lys: [], stukkend: true })
is('n voorwerp in plaas van n lys', leesLys('{"a":1}'), { lys: [], stukkend: true })

console.log('\n── Rugsteun en herstel ──')
{
  const rou = { ...leeg, [K.gelees]: '["GEN 1","LEV 1"]', [K.stand]: '{"dag":1}', [K.letter]: '25' }
  const r = maakRugsteun(rou, 123)
  is('die rou stringe, presies', r.data, { [K.gelees]: '["GEN 1","LEV 1"]', [K.stand]: '{"dag":1}', [K.letter]: '25' })
  is('herstel voeg by en vee nooit uit nie', herstelLys(['MAT 1'], r), ['MAT 1', 'GEN 1', 'LEV 1'])
  is('herstel van n leë lys', herstelLys([], r), ['GEN 1', 'LEV 1'])
  is('twee keer herstel gee nie dubbel nie', herstelLys(herstelLys([], r), r), ['GEN 1', 'LEV 1'])
  is('herstel sonder rugsteun verander niks', herstelLys(['MAT 1'], null), ['MAT 1'])
}

console.log('\n── Oorskakel heen en terug: niks verlore, niks dubbel ──')
{
  // V1-leser met Dag 1-2 klaar. Skakel na V2 (V2-rooster hier: 'n plan met dele).
  const V2 = { dae: [
    { d: 1, l: [['GEN', 1, 0, 0, 800], ['MAT', 1, 0, 0, 500]] },
    { d: 2, l: [['PSA', 119, 1, 8, 120], ['MAT', 2, 0, 0, 500]] },
    { d: 3, l: [['PSA', 119, 9, 176, 2000], ['LEV', 1, 0, 0, 700]] },
  ] }
  const v1 = ['GEN 1', 'LEV 1', 'MAT 1', 'GEN 2', 'LEV 2', 'MAT 2', 'PSA 119']
  const st = saam(v1, [])
  is('op V2 is dag 1-3 reeds klaar (dieselfde verse)', [1, 2, 3].map(d => dagKlaar(gedeeltesVan(V2, d), st, VERSE)), [true, true, true])
  // Sy lees op V2 nog iets, dan gaan terug na V1.
  const v2 = voegBy([], 'GEN 3')
  const terug = saam(v1, v2)
  waar('terug op V1 tel die V2-lees mee', isGelees({ boek: 'GEN', hoofstuk: 3 }, terug, VERSE))
  is('V1 se eie lys is NIE aangeraak nie', v1.length, 7)
  is('en weer na V2: dieselfde', isGelees({ boek: 'GEN', hoofstuk: 3 }, saam(v1, v2), VERSE), true)
}

console.log('\n── Die kaart se opsomming ──')
{
  const s = standVir({ plan: V1, stel: saam(['GEN 1'], []), verse: VERSE, plek: null, rooster: 'v1' })
  is('dag, hoofstukke, dae', [s.dag, s.hoofstukke, s.dae, s.totaal], [1, 1, 0, 365])
  is('volgende verwysing', s.volgende, { s: 'LEV 1', v: 0 })
  vals('nie begin nie', s.begin)
  is('splinternuut', standVir({ plan: V1, stel: saam([], []), verse: VERSE, plek: null, rooster: 'v1' }).begin, true)
}

console.log('\n── Op die skerm ──')
is('Levitikus hoort by die Wet', afdelingVan('LEV'), 'Die Wet')
is('Psalms', afdelingVan('PSA'), 'Psalms en wysheid')
is('Jesaja', afdelingVan('ISA'), 'Die profete')
is('Johannes', afdelingVan('JHN'), 'Die Evangelies')
is('Hebreërs', afdelingVan('HEB'), 'Die briewe')
is('Psalm enkelvoud', verwysing({ boek: 'PSA', hoofstuk: 119, van: 1, tot: 8 }, () => 'Psalms'), 'Psalm 119:1–8')
is('hoofstuk', verwysing({ boek: 'LEV', hoofstuk: 1 }, () => 'Levitikus'), 'Levitikus 1')
is('leestyd 180 wpm', leestyd(2247), 'Ongeveer 12 minute')
is('leestyd kort', leestyd(100), 'Ongeveer 1 minuut')
is('geen woorde, geen belofte', leestyd(0), '')

console.log('\n── Welkom terug ──')
const DAG = 864e5
is('twee dae weg: niks', welkom({ plek: { t: 0 + 1 }, nou: 1 + 2 * DAG, dag: 23, dagBegin: true }), null)
is('14 dae weg, halfpad deur Dag 23',
  welkom({ plek: { t: 1 }, nou: 1 + 14 * DAG, dag: 23, dagBegin: true }).reels,
  ['Welkom terug. 🌻', 'Jy het by Dag 23 opgehou.', 'Jou plek is gestoor.'])
is('14 dae weg, vorige dag klaar',
  welkom({ plek: { t: 1 }, nou: 1 + 14 * DAG, dag: 24, dagBegin: false, vorigeKlaar: true }).reels,
  ['Welkom terug. 🌻', 'Dag 24 is vir jou gereed.'])
is('sonder bevestigde plek: niks', welkom({ plek: null, nou: 99 * DAG, dag: 3 }), null)

console.log('\n── Letters, terugblik, datums ──')
is('groter', letterNa(LETTER_VERSTEK, 1), 25)
is('kleiner', letterNa(LETTER_VERSTEK, -1), 19)
is('nie kleiner as 18', letterNa(18, -1), 18)
is('nie groter as 40', letterNa(40, 1), 40)
is('gemors → verstek + stap', letterNa('x', 1), 25)
is('terugblik ná 7', terugblikWeek(7), 1)
is('geen terugblik ná 8', terugblikWeek(8), 0)
is('ná 14', terugblikWeek(14), 2)
is('eerste datum bly', metDatum({ v1: { 1: '2026-01-01' } }, 'v1', 1, '2026-02-02'), { v1: { 1: '2026-01-01' } })
is('apart per rooster', metDatum({ v1: { 1: 'a' } }, 'v2', 1, 'b'), { v1: { 1: 'a' }, v2: { 1: 'b' } })

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
