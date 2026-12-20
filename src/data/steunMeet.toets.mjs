// node src/data/steunMeet.toets.mjs — werk die skenk-blad? (20 Des 2026)
import { STEUN_GEBEURE, isSteunGebeurtenis, isBron, steunSyfers } from './steunMeet.js'
let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d ?? '') } }
eis('witlys het die gebeure', ['opspringerGewys','bladOop','kaartGetuienisse','maandeliks_opspringer','eenmalig_blad','betaal_opspringer','betaal_blad'].every(isSteunGebeurtenis))
eis('geen vreemde veldnaam', !isSteunGebeurtenis('__name__') && !isSteunGebeurtenis('a.b') && !isSteunGebeurtenis('') && !isSteunGebeurtenis(null))
eis('geen betaal_vreemd', !isSteunGebeurtenis('betaal_iets'))
eis('bronne', isBron('blad') && isBron('opspringer') && !isBron('x'))
eis('geen gebeurtenis met n punt of skuinsstreep', STEUN_GEBEURE.every(g => /^[a-zA-Z_]+$/.test(g)))
const s = steunSyfers({ opspringerGewys: 100, maandeliks_opspringer: 7, eenmalig_opspringer: 4, betaal_opspringer: 3, bladOop: 50, kaartGetuienisse: 9, betaal_blad: -2 })
eis('opspringer se getalle', s.opspringer.gewys === 100 && s.opspringer.maandeliks === 7 && s.opspringer.eenmalig === 4 && s.opspringer.betaal === 3)
eis('blad', s.blad.gewys === 50 && s.blad.betaal === 0)
eis('nooit negatief', s.blad.betaal === 0)
eis('kaart', s.kaartGetuienisse === 9)
eis('niks in', steunSyfers(null).opspringer.gewys === 0)
console.log(`\n${goed} goed, ${sleg} sleg`); process.exit(sleg ? 1 : 0)
