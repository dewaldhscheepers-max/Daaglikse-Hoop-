// node src/data/noodDeel.toets.mjs — die nood-deel van 14 Desember 2026.
import { magWys, saDatum, deelSkakel, deelTeks, smsAdres, gesienSleutel } from './noodDeel.js'
let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d ?? '') } }
const SA = (j, m, d, h, mi = 0) => Date.UTC(j, m - 1, d, h - 2, mi)

eis('SA-datum om 01:30 SA-tyd is vandag (UTC is nog gister)', saDatum(SA(2026, 12, 14, 1, 30)) === '2026-12-14')
eis('wys op 14 Desember', magWys({ nou: SA(2026, 12, 14, 8), gesien: false, besig: false }))
eis('wys nog om 23:59', magWys({ nou: SA(2026, 12, 14, 23, 59), gesien: false, besig: false }))
eis('nie op 15 Desember nie', !magWys({ nou: SA(2026, 12, 15, 0, 1), gesien: false, besig: false }))
eis('nie op 13 Desember nie', !magWys({ nou: SA(2026, 12, 13, 23, 59), gesien: false, besig: false }))
eis('nie as hierdie foon hom al gesien het nie', !magWys({ nou: SA(2026, 12, 14, 8), gesien: true, besig: false }))
eis('wag terwyl iets anders oop is', !magWys({ nou: SA(2026, 12, 14, 8), gesien: false, besig: true }))
eis('geen klok: nooit', !magWys({ nou: NaN, gesien: false, besig: false }))
eis('sleutel per dag', gesienSleutel('2026-12-14') === 'noodDeel_2026-12-14')

eis('skakel na vandag se boodskap', deelSkakel('Rus_in_Hom_1797000000000') === 'https://www.dewaldscheepers.com/hoop/Rus_in_Hom_1797000000000')
eis('geen nota: /go', deelSkakel('') === 'https://www.dewaldscheepers.com/go')
eis('vreemde id: /go', deelSkakel('a/b') === 'https://www.dewaldscheepers.com/go')
const t = deelTeks('https://www.dewaldscheepers.com/go')
eis('die teks', t.startsWith('WhatsApp ondervind probleme.') && t.endsWith('https://www.dewaldscheepers.com/go'))
eis('Android: sms:?body=', smsAdres('a b', 'Mozilla/5.0 (Linux; Android 14)') === 'sms:?body=a%20b')
eis('iPhone: sms:&body=', smsAdres('a b', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)') === 'sms:&body=a%20b')

console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
