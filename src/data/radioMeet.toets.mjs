// node src/data/radioMeet.toets.mjs — Hoop Radio se telling: net totale, drempels een keer.
import { MEET_GEBEURE, isMeetGebeurtenis, drempelsOor, tikTyd, MAKS_TIK_MS, radioSyfers } from './radioMeet.js'

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d !== undefined ? JSON.stringify(d) : '') } }
const M = 60000

eis('vyf gebeurtenisse', JSON.stringify(MEET_GEBEURE) === '["oop","speel","luister5","luister15","luister60"]')
eis('witlys: bekend', isMeetGebeurtenis('speel') && isMeetGebeurtenis('luister60'))
eis('witlys: vreemd nee', !isMeetGebeurtenis('luister30') && !isMeetGebeurtenis('__proto__') && !isMeetGebeurtenis('') && !isMeetGebeurtenis(null))

eis('4:59 → 5:00 steek 5 oor', JSON.stringify(drempelsOor(5 * M - 1000, 5 * M)) === '["luister5"]')
eis('5:00 → 5:30 niks meer', drempelsOor(5 * M, 5 * M + 30000).length === 0)
eis('een groot sprong steek almal oor', drempelsOor(0, 61 * M).length === 3)
eis('agteruit: niks', drempelsOor(20 * M, 10 * M).length === 0)
eis('gemors: niks', drempelsOor('x', NaN).length === 0)
// 'n Hele sessie in klein tikkies: elke drempel presies een keer.
{
  const gestuur = []; let t = 0
  for (let i = 0; i < 4000; i++) { const n = t + 1000 + (i % 7) * 100; gestuur.push(...drempelsOor(t, n)); t = n }
  eis('ná 80 minute in tikkies: elke drempel presies een keer', JSON.stringify(gestuur) === '["luister5","luister15","luister60"]', gestuur)
}

eis('tik: gewone gaping tel', tikTyd(1000, 1250) === 250)
eis('tik: eerste tik (geen vorige) tel nie', tikTyd(0, 5000) === 0)
eis('tik: groot gaping (foon geslaap) tel nie', tikTyd(1000, 1000 + MAKS_TIK_MS + 1) === 0)
eis('tik: agteruit tel nie', tikTyd(5000, 4000) === 0)

{
  const s = radioSyfers({ oop: 100, speel: 70, luister5: 40, luister15: 20, luister60: 5 })
  eis('syfers: totale', s.oop === 100 && s.speel === 70)
  eis('syfers: rye', JSON.stringify(s.rye.map(r => r.aantal)) === '[30,30,20,15,5]', s.rye)
  eis('syfers: rye tel op tot oop', s.rye.reduce((a, r) => a + r.aantal, 0) === 100)
  const r = radioSyfers({ oop: 2, speel: 5, luister5: 9 })
  eis('syfers: nooit negatief', r.rye.every(x => x.aantal >= 0), r.rye)
  eis('syfers: leeg is nul', radioSyfers(null).rye.every(x => x.aantal === 0) && radioSyfers(undefined).oop === 0)
  eis('syfers: strings en gemors', radioSyfers({ oop: '7', speel: 'baie' }).oop === 7 && radioSyfers({ speel: 'baie' }).speel === 0)
}

console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
