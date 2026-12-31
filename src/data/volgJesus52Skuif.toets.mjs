/* node src/data/volgJesus52Skuif.toets.mjs — wie die e-boekblad se
   "VOLG JESUS is nou onder Leesplanne." sien: een keer, net wie dit aktief doen. */
import { wysSkuifNota, laasteOuWeek, saDatum } from './volgJesus52Skuif.js'
let goed = 0, sleg = 0
const eis = (n, j) => { if (j) goed++; else { sleg++; console.log('✗', n) } }
const t = s => Date.parse(s)
const VANDAG = t('2026-12-31T19:00:00+02:00')
const foon = o => k => (k in o ? o[k] : null)
const VOL = '[1,2,3,4,5]'

eis('niemand sonder VOLG JESUS', !wysSkuifNota(foon({}), VANDAG))
eis('Week 20 begin (Dag 1) → wys', wysSkuifNota(foon({ vj_klaar_w20: '[1]' }), VANDAG))
eis('Week 19 besig → wys', wysSkuifNota(foon({ vj_klaar_w18: VOL, vj_klaar_w19: '[1,2]' }), VANDAG))
eis('net n plek in Week 18 (oopgemaak, niks klaar) → wys', wysSkuifNota(foon({ vj_plek_w18: '2' }), VANDAG))
eis('laas by Week 12 (Oktober) → NIE', !wysSkuifNota(foon({ vj_klaar_w12: VOL, vj_my_week: '13' }), VANDAG))
eis('laas by Week 16 (28 Nov, meer as 4 weke) → NIE', !wysSkuifNota(foon({ vj_klaar_w16: VOL }), VANDAG))
eis('Week 17 (6 Des) op 2 Jan: 27 dae → wys', wysSkuifNota(foon({ vj_klaar_w17: '[1]' }), t('2027-01-02T12:00:00+02:00')))
eis('Week 17 (6 Des) op 3 Jan: 28 dae → NIE', !wysSkuifNota(foon({ vj_klaar_w17: '[1]' }), t('2027-01-03T12:00:00+02:00')))
eis('Week 20 (27 Des) op 24 Jan → NIE meer', !wysSkuifNota(foon({ vj_klaar_w20: VOL }), t('2027-01-24T12:00:00+02:00')))
eis('reeds gewys → nooit weer', !wysSkuifNota(foon({ vj_klaar_w20: '[1]', vj52_skuif_gesien: '1' }), VANDAG))
eis('reeds die nuwe program oopgemaak → NIE', !wysSkuifNota(foon({ vj_klaar_w20: '[1]', vj52_oopgemaak: '1' }), VANDAG))
eis('net vj_my_week sonder merkies → NIE', !wysSkuifNota(foon({ vj_my_week: '20' }), VANDAG))
eis('stukkende lys tel nie', !wysSkuifNota(foon({ vj_klaar_w20: 'rommel' }), VANDAG) && !wysSkuifNota(foon({ vj_klaar_w20: '[]' }), VANDAG))
eis('net nuwe 52-dae-vordering → NIE', !wysSkuifNota(foon({ vj52_klaar: '[1,2]' }), VANDAG))
eis('laasteOuWeek', laasteOuWeek(foon({ vj_klaar_w3: VOL, vj_klaar_w19: '[2]', vj_plek_w7: '1' })) === 19)
eis('rommel-klok of -berging wys niks', !wysSkuifNota(foon({ vj_klaar_w20: '[1]' }), NaN) && !wysSkuifNota(null, VANDAG))
eis('berging wat gooi wys niks', !wysSkuifNota(() => { throw new Error('x') }, VANDAG))
eis('saDatum', saDatum(t('2026-12-31T22:30:00Z')) === '2027-01-01')
console.log(`${goed} toetse geslaag${sleg ? `, ${sleg} GEFAAL` : ''}`)
if (sleg) process.exit(1)
