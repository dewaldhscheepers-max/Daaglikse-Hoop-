// node src/data/noodDeel.toets.mjs — die nood-deel van 14 Desember 2026.
import { magWys, saDatum, deelSkakel, deelTeks, smsAdres, gesienSleutel, kiesNota, notaMs } from './noodDeel.js'
let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d ?? '') } }
const SA = (j, m, d, h, mi = 0) => Date.UTC(j, m - 1, d, h - 2, mi)
const D = ['2026-12-14']

eis('AF: geen nood-dag meer (WhatsApp werk weer)', !magWys({ nou: SA(2026, 12, 14, 15), gesien: false, besig: false }))

eis('SA-datum om 01:30 SA-tyd is vandag (UTC is nog gister)', saDatum(SA(2026, 12, 14, 1, 30)) === '2026-12-14')
eis('wys op 14 Desember', magWys({ nou: SA(2026, 12, 14, 8), gesien: false, besig: false, dae: D }))
eis('wys nog om 23:59', magWys({ nou: SA(2026, 12, 14, 23, 59), gesien: false, besig: false, dae: D }))
eis('nie op 15 Desember nie', !magWys({ nou: SA(2026, 12, 15, 0, 1), gesien: false, besig: false, dae: D }))
eis('nie op 13 Desember nie', !magWys({ nou: SA(2026, 12, 13, 23, 59), gesien: false, besig: false, dae: D }))
eis('nie as hierdie foon hom al gesien het nie', !magWys({ nou: SA(2026, 12, 14, 8), gesien: true, besig: false, dae: D }))
eis('wag terwyl iets anders oop is', !magWys({ nou: SA(2026, 12, 14, 8), gesien: false, besig: true, dae: D }))
eis('geen klok: nooit', !magWys({ nou: NaN, gesien: false, besig: false, dae: D }))
eis('sleutel per dag', gesienSleutel('2026-12-14') === 'noodDeel_2026-12-14')

eis('skakel na vandag se boodskap', deelSkakel('Rus_in_Hom_1797000000000') === 'https://www.dewaldscheepers.com/hoop/Rus_in_Hom_1797000000000')
eis('geen nota: /go', deelSkakel('') === 'https://www.dewaldscheepers.com/go')
eis('vreemde id: /go', deelSkakel('a/b') === 'https://www.dewaldscheepers.com/go')
const t = deelTeks('https://www.dewaldscheepers.com/go')
eis('die teks', t.startsWith('WhatsApp ondervind probleme.') && t.endsWith('https://www.dewaldscheepers.com/go'))
eis('Android: sms:?body=', smsAdres('a b', 'Mozilla/5.0 (Linux; Android 14)') === 'sms:?body=a%20b')
eis('iPhone: sms:&body=', smsAdres('a b', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)') === 'sms:&body=a%20b')

// Watter nota gedeel word
const nou = SA(2026, 12, 14, 8)
const vandag = { id: 'CHRONIESE_STRES_1797220642059', publishedAt: { seconds: Math.floor(SA(2026, 12, 14, 5) / 1000) } }
const gister = { id: 'Gister_1797130000000', publishedAt: { seconds: Math.floor(SA(2026, 12, 13, 5) / 1000) } }
const oud = { id: 'Oud_1796000000000', publishedAt: { seconds: Math.floor(SA(2026, 12, 1, 5) / 1000) } }
eis('vandag se nota', kiesNota([vandag, gister, oud], nou) === vandag.id)
eis('die volgorde maak nie saak nie', kiesNota([oud, gister, vandag], nou) === vandag.id)
eis('net gister s\'n (vandag s\'n nog nie gelaai): gister s\'n', kiesNota([gister, oud], nou) === gister.id)
eis('net ou notas (foon dae laas oop): niks, dus /go', kiesNota([oud], nou) === '')
eis('leë kas: niks', kiesNota([], nou) === '' && kiesNota(null, nou) === '')
eis('publishedAt as string', notaMs({ publishedAt: '2026-12-14T03:00:00Z' }) === Date.UTC(2026, 11, 14, 3))
eis('geen publishedAt: uit die id', notaMs({ id: 'x_1797220642059' }) === 1797220642059)
eis('niks: 0', notaMs({ id: 'x' }) === 0)
eis('n nota sonder tyd word nooit gekies nie', kiesNota([{ id: 'x' }], nou) === '')

console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
