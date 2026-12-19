/* Watter reekse bestaan, en hoe 'n mens keer dat een reeks twee word.
 *
 * Loop met:  node src/data/reekse.toets.mjs
 */
import { reeksSleutel, reekseUit, stelReeksGelyk, groepeerPerReeks, notasVanReeks, GEEN_REEKS, telReekse, aantalInLys } from './reekse.js'

let reg = 0, val = 0
function is(naam, kry, wag) {
  if (JSON.stringify(kry) === JSON.stringify(wag)) { reg++; return }
  val++
  console.log(`  VAL  ${naam}\n         kry: ${JSON.stringify(kry)}\n         wag: ${JSON.stringify(wag)}`)
}
const waar = (n, k) => is(n, !!k, true)

const GEJAAGD = 'Gejaagdheid, druk en uitbranding'

console.log('\n── Die reekse uit die notas ──')
is('een reeks', reekseUit([{ series: GEJAAGD }]), [GEJAAGD])
is('twee, alfabeties', reekseUit([{ series: 'Vergifnis' }, { series: GEJAAGD }]),
   [GEJAAGD, 'Vergifnis'])
is('dieselfde reeks twee keer tel een keer',
   reekseUit([{ series: GEJAAGD }, { series: GEJAAGD }]), [GEJAAGD])
is('n nota sonder reeks tel nie', reekseUit([{ series: '' }, { series: '   ' }, {}]), [])
is('geen notas', reekseUit([]), [])
is('en niks wat n lys is nie, gooi nie', reekseUit(null), [])
is('ook nie n nota wat null is nie', reekseUit([null, { series: 'A' }]), ['A'])

console.log('\n── Die HEK: een reeks mag nie twee word nie ──')
/* Dit is die hele punt van hierdie leer. Firestore sien twee stringe; 'n mens
   sien een reeks met die verkeerde helfte daarin. */
is('ander kas is DIESELFDE reeks',
   reekseUit([{ series: GEJAAGD }, { series: GEJAAGD.toUpperCase() }]), [GEJAAGD])
is('los spasies ook',
   reekseUit([{ series: GEJAAGD }, { series: `  ${GEJAAGD}  ` }]), [GEJAAGD])
is('en n dubbele spasie binne-in',
   reekseUit([{ series: 'Gejaagdheid,  druk en uitbranding' }, { series: GEJAAGD }]),
   ['Gejaagdheid, druk en uitbranding'])
/* Die EERSTE spelling wen. Die notas kom nuutste-eerste, dus is dit die een
   wat hy die laaste getik het. */
is('die eerste spelling wen',
   reekseUit([{ series: GEJAAGD.toUpperCase() }, { series: GEJAAGD }]),
   [GEJAAGD.toUpperCase()])

console.log('\n── Die sleutel self ──')
is('kas maak nie saak nie', reeksSleutel('ABC'), reeksSleutel('abc'))
is('spasies ook nie', reeksSleutel('  a  b  '), 'a b')
is('leeg bly leeg', reeksSleutel(''), '')
is('null gooi nie', reeksSleutel(null), '')
is('n getal ook nie', reeksSleutel(7), '7')
/* Twee WERKLIK verskillende reekse mag nooit saamsmelt nie. */
waar('verskillende reekse bly verskillend',
     reeksSleutel('Vergifnis') !== reeksSleutel(GEJAAGD))

console.log('\n── Tik hy dit half oor, kry hy die bestaande naam ──')
is('presies dieselfde', stelReeksGelyk(GEJAAGD, [GEJAAGD]), GEJAAGD)
is('ander kas gee die BESTAANDE spelling terug',
   stelReeksGelyk(GEJAAGD.toLowerCase(), [GEJAAGD]), GEJAAGD)
is('los spasies ook', stelReeksGelyk(`  ${GEJAAGD} `, [GEJAAGD]), GEJAAGD)
is('n nuwe naam bly sy eie', stelReeksGelyk('Iets nuuts', [GEJAAGD]), 'Iets nuuts')
is('maar netjies afgerond', stelReeksGelyk('  Iets  nuuts ', []), 'Iets nuuts')
is('leeg bly leeg', stelReeksGelyk('', [GEJAAGD]), '')
is('en niks gooi op gemors nie', stelReeksGelyk(null, null), '')

console.log('\n── Luister: die boodskappe per reeks ──')
{
  const GEES = 'Jesus en die oorlog om jou geestesgesondheid'
  // Die nuutste bo: die geestesgesondheid-reeks, toe EEN boodskap uit 'n ou
  // reeks (Dewald se "more 'n ander boodskap"), toe weer die geestesgesondheid.
  const notas = [
    { id: 'n5', series: GEES },
    { id: 'n4', series: 'RUSTELOSE GEDAGTES' },
    { id: 'n3', series: GEES },
    { id: 'n2', series: '  jesus en die  OORLOG om jou geestesgesondheid ' },
    { id: 'n1', series: 'Rustelose gedagtes' },
    { id: 'n0' },
  ]
  const g = groepeerPerReeks(notas)
  is('drie groepe (twee reekse + geen reeks)', g.length, 3)
  is('afgewissel bly EEN groep', g[0].notas.map(n => n.id), ['n5', 'n3', 'n2'])
  is('opskrif = die nuutste se spelling', g[0].naam, GEES)
  is('ou reeks: albei spellings saam', g[1].notas.map(n => n.id), ['n4', 'n1'])
  is('ou reeks se opskrif', g[1].naam, 'RUSTELOSE GEDAGTES')
  is('sonder reeks = Ouer boodskappe', g[2].naam, GEEN_REEKS)
  is('sonder reeks se sleutel is leeg', g[2].sleutel, '')
  is('orde van eerste verskyning', g.map(x => x.naam), [GEES, 'RUSTELOSE GEDAGTES', GEEN_REEKS])
  is('leë lys', groepeerPerReeks([]), [])
  is('gemors gooi nie', groepeerPerReeks(null), [])
  is('null-nota word oorgeslaan', groepeerPerReeks([null, { id: 'a', series: 'X' }]).length, 1)
  is('notasVanReeks: die hele reeks', notasVanReeks(notas, reeksSleutel(GEES)).map(n => n.id), ['n5', 'n3', 'n2'])
  is('notasVanReeks: ander reeks', notasVanReeks(notas, reeksSleutel('rustelose gedagtes')).map(n => n.id), ['n4', 'n1'])
  is('notasVanReeks: geen sleutel = niks', notasVanReeks(notas, ''), [])
  is('notasVanReeks: gemors', notasVanReeks(null, 'x'), [])
}

console.log('\n── Hoeveel boodskappe elke reeks het ──')
{
  const t = telReekse([{ series: 'Rustelose Gedagtes' }, { series: 'RUSTELOSE  GEDAGTES' }, { series: 'X' }, {}, null, { series: '  ' }])
  is('tel op die sleutel', t, { 'rustelose gedagtes': 2, x: 1 })
  is('leeg', telReekse(null), {})
  is('in lys: telling', aantalInLys(t, 'x', 'ander'), 1)
  is('in lys: sonder vandag s\'n', aantalInLys(t, 'rustelose gedagtes', 'rustelose gedagtes'), 1)
  is('onbekende reeks = 0', aantalInLys(t, 'nuut', ''), null)
  is('geen tellings = null (dan geen knoppie)', aantalInLys(null, 'x', ''), null)
  is('geen sleutel = null', aantalInLys(t, '', ''), null)
  is('gemors-telling = null', aantalInLys({ x: 'baie' }, 'x', ''), null)
  is('nooit negatief', aantalInLys({ x: 0 }, 'x', 'x'), 0)
}

{
  // ── Deel-nommers en die titel sonder sy ou nommer (19 Des 2026) ──
  const { notaMs, deelOrde, deelVan, sonderDeelVoorvoegsel } = await import('./reekse.js')
  is('ms uit Timestamp', notaMs({ publishedAt: { toMillis: () => 5 } }), 5)
  is('ms uit {seconds}', notaMs({ publishedAt: { seconds: 2, nanoseconds: 5e8 } }), 2500)
  is('ms uit ISO', notaMs({ publishedAt: '2026-02-06T04:00:00Z' }), Date.UTC(2026, 1, 6, 4))
  is('ms uit id', notaMs({ id: 'X_1780058354383' }), 1780058354383)
  is('geen tyd', Number.isNaN(notaMs({ id: 'x' })), true)
  const n = (id, d, series = 'Angs Detox') => ({ id, series, publishedAt: d })
  const lys = [n('c', '2026-02-07'), n('a', '2026-02-05'), n('b', '2026-02-06'), n('x', '2026-01-01', 'Ander'), n('z', '2026-01-02', ''), { id: 'geen', series: 'Angs Detox' }]
  const o = deelOrde(lys)
  is('oudste eerste', o['angs detox'], ['a', 'b', 'c'])
  is('net reekse', Object.keys(o).sort(), ['ander', 'angs detox'])
  is('deel 1', deelVan(o, lys[1]), 1)
  is('deel 3', deelVan(o, lys[0]), 3)
  is('kas tel nie', deelVan(o, { id: 'b', series: 'ANGS  DETOX' }), 2)
  is('onbekend = null', deelVan(o, { id: 'q', series: 'Angs Detox' }), null)
  is('geen orde = null', deelVan(null, lys[0]), null)
  is('sonder reeks = null', deelVan(o, lys[4]), null)
  // Uitvee: die res skuif af
  is('uitvee skuif af', deelVan(deelOrde(lys.filter(x => x.id !== 'a')), lys[0]), 2)
  // Bylaai: word die volgende deel
  is('nuwe word laaste', deelVan(deelOrde([...lys, n('d', '2026-02-08')]), { id: 'd', series: 'Angs Detox' }), 4)
  // Volgorde van die invoer maak nie saak nie
  is('dieselfde orde ongeag invoer', deelOrde([...lys].reverse())['angs detox'], ['a', 'b', 'c'])
  // Gelyke datums: id se oplaai-tyd, dan die id
  is('gelyk: oplaai-tyd', deelOrde([n('B_1780000000002', '2026-01-01'), n('A_1780000000001', '2026-01-01')])['angs detox'], ['A_1780000000001', 'B_1780000000002'])

  const T = sonderDeelVoorvoegsel
  is('DAG 8 -', T('DAG 8 - SLEUTEL 3: STORT JOU HART UIT VOOR GOD'), 'SLEUTEL 3: STORT JOU HART UIT VOOR GOD')
  is('Dag 14 -', T('Dag 14 - Sleutel 6: Bid en Dank'), 'Sleutel 6: Bid en Dank')
  is('DAG 4 —', T('DAG 4 — SLEUTEL 1: PRAAT MET IEMAND'), 'SLEUTEL 1: PRAAT MET IEMAND')
  is('DAG 16 en 17 -', T('DAG 16 en 17 - Sleutel 7: WERP JOU LAS OP GOD'), 'Sleutel 7: WERP JOU LAS OP GOD')
  is('Deel 3.', T('Deel 3. ANGS DETOX'), 'ANGS DETOX')
  is('Deel 1. ander naam', T('Deel 1. JOU HART EN GEDAGTES'), 'JOU HART EN GEDAGTES')
  is('gewone woord: deel', T('Daai deel van jou wat jy wegsteek'), 'Daai deel van jou wat jy wegsteek')
  is('gewone woord: dag', T('Wanneer Jou Reus Elke Dag Skree'), 'Wanneer Jou Reus Elke Dag Skree')
  is('gewone woord: Deel van', T("SOMMIGE MENSE WAS DEEL VAN 'N SEISOEN"), "SOMMIGE MENSE WAS DEEL VAN 'N SEISOEN")
  is('Dag sonder nommer', T('Dag van genade'), 'Dag van genade')
  is('nommer sonder skeiding bly', T('Deel 3 ANGS'), 'Deel 3 ANGS')
  is('niks oor nie: bly', T('Deel 3.'), 'Deel 3.')
  is('leeg', T(undefined), '')
}

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
