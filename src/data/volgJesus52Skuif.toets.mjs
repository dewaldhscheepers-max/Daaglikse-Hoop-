/* node src/data/volgJesus52Skuif.toets.mjs — wanneer die e-boekblad sê
   "VOLG JESUS is nou onder Leesplanne." */
import { wysSkuifNota, saDatum } from './volgJesus52Skuif.js'
let goed = 0, sleg = 0
const eis = (n, j) => { if (j) goed++; else { sleg++; console.log('✗', n) } }
const t = s => Date.parse(s)
eis('die vrystellingsdag self', wysSkuifNota(t('2027-01-01T08:00:00+02:00'), '2027-01-01'))
eis('dag 14 (14 Jan) nog', wysSkuifNota(t('2027-01-14T23:59:00+02:00'), '2027-01-01'))
eis('15 Jan 00:00 SA-tyd weg', !wysSkuifNota(t('2027-01-15T00:00:00+02:00'), '2027-01-01'))
eis('15 Jan 00:30 SA-tyd (nog 14 Jan in UTC) weg', !wysSkuifNota(t('2027-01-14T22:30:00Z'), '2027-01-01'))
eis('een maand later weg', !wysSkuifNota(t('2027-02-01T12:00:00+02:00'), '2027-01-01'))
eis('voor die datum wys dit', wysSkuifNota(t('2026-12-31T12:00:00+02:00'), '2027-01-01'))
eis('oor die jaareinde', wysSkuifNota(t('2027-01-03T12:00:00+02:00'), '2026-12-25') && !wysSkuifNota(t('2027-01-08T12:00:00+02:00'), '2026-12-25'))
eis('rommel-datum wys niks', !wysSkuifNota(Date.now(), 'nie') && !wysSkuifNota(NaN, '2027-01-01'))
eis('saDatum', saDatum(t('2026-12-31T22:30:00Z')) === '2027-01-01')
console.log(`${goed} toetse geslaag${sleg ? `, ${sleg} GEFAAL` : ''}`)
if (sleg) process.exit(1)
