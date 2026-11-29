/* Loop met:  node src/data/inkleurBoeke.toets.mjs
 * Inkleurboeke (soort: 'inkleur') en die kinderboeke se titels in sinskas. */
import { isInkleur, inkleurBoekeUit, sinskas } from './inkleurBoeke.js'

let reg = 0, val = 0
const is = (n, kry, wag) => { if (JSON.stringify(kry) === JSON.stringify(wag)) reg++; else { val++; console.log(`  VAL  ${n}\n         kry: ${JSON.stringify(kry)}\n         wag: ${JSON.stringify(wag)}`) } }

console.log('── Wat is n inkleurboek ──')
is('soort inkleur', isInkleur({ soort: 'inkleur' }), true)
is('hoofletters en spasies vergewe', isInkleur({ soort: ' Inkleur ' }), true)
is('geen soort is n gewone e-boek', isInkleur({ title: 'x' }), false)
is('n ander soort', isInkleur({ soort: 'boek' }), false)
is('null', isInkleur(null), false)

console.log('── Die lys, nuutste bo ──')
const lys = inkleurBoekeUit({
  'hoppie-1-1764000000000': { title: 'Boek 1', soort: 'inkleur' },
  'hoppie-2-1764000500000': { title: 'Boek 2', soort: 'inkleur' },
  'gewone-boek-1764000900000': { title: 'Rustelose Gedagtes' },
  'engels-1764000900001': { title: 'English', taal: 'en' },
  'sonder-titel-1764000900002': { soort: 'inkleur' },
  'oud': { title: 'Met createdAt', soort: 'inkleur', createdAt: '2026-11-29T10:00:00Z' },
})
is('net inkleurboeke met n titel', lys.map(b => b.id), ['oud', 'hoppie-2-1764000500000', 'hoppie-1-1764000000000'])
is('die id kom saam', lys[1].title, 'Boek 2')
is('n leë voorwerp', inkleurBoekeUit(undefined), [])

console.log('── Sinskas ──')
is('Dewald se voorbeeld', sinskas('WAAR IS DIE VERLORE LAMMETJIE?'), 'Waar is die verlore lammetjie?')
is('elke woord se hoofletter (Klein Leeu is n naam)', sinskas('Klein Leeu Leer Luister'), 'Klein Leeu leer luister')
is('reeds sinskas bly soos dit is', sinskas('Die donker is nie te sterk nie'), 'Die donker is nie te sterk nie')
is('n naam bly n naam', sinskas('WOW! JESUS IS GEBORE!'), 'Wow! Jesus is gebore!')
is('God en Noag', sinskas('GOD SORG VIR NOAG'), 'God sorg vir Noag')
is('n nuwe sin ná n uitroep', sinskas('PADDAS ORAL! GROOT WONDERS'), 'Paddas oral! Groot wonders')
is('n gemengde titel bly onaangeraak', sinskas('Twee-twee in die Ark'), 'Twee-twee in die Ark')
is('ekstra spasies', sinskas('  REUSE   LEEUS  '), 'Reuse leeus')
is('leeg', sinskas(''), '')
is('een woord', sinskas('Hoppie'), 'Hoppie')
is('die Ark bly die Ark', sinskas('TWEE-TWEE IN DIE ARK'), 'Twee-twee in die Ark')

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
