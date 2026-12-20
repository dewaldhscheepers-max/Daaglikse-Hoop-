// node src/data/steunInhoud.toets.mjs — die steun-verhaal se teks (20 Des 2026).
import * as S from './steunInhoud.js'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d ?? '') } }

eis('presies twaalf getuienisse', S.GETUIENISSE.length === 12, S.GETUIENISSE.length)
eis('elke getuienis het n kop en teks', S.GETUIENISSE.every(g => g.kop && g.teks.length > 0 && g.teks.every(p => p.trim())))
eis('koppe is aanhalings', S.GETUIENISSE.every(g => g.kop.startsWith('“') && g.kop.endsWith('”')))
eis('Dewald se volgorde: 1 en 12', S.GETUIENISSE[0].kop === '“Ek wou my lewe neem.”' && S.GETUIENISSE[11].kop === '“Genesing vir my siel.”')
const alles = JSON.stringify(S)
eis('geen uitleg-merkers op die skerm', !/\[(Opskrif|Knoppie|Getuienis|Afdeling|Persoonlike|Onder)/.test(alles))
eis('geen bedrae of teikens', !/R\s?\d|ingesamel|teiken|vennote dra/i.test(alles))
eis('die knoppies se woorde', S.STEUN_KNOP_MAANDELIKS === 'WORD ’N MAANDELIKSE HOOP-VENNOOT' && S.STEUN_KNOP_EENMALIG === 'GEE ’N EENMALIGE BYDRAE')
eis('SKENK NOU ↑', S.STEUN_KNOP_ONDERAAN === 'SKENK NOU ↑')
eis('vier paragrawe inleiding', S.STEUN_INLEIDING.length === 4)
eis('slot eindig met Alle eer aan Jesus', S.SLOT_TEKS.at(-1) === 'Alle eer aan Jesus.')
eis('kaart-skakel', S.KAART_SKAKEL === 'Lees ’n paar getuienisse →')
eis('deel-titel', S.STEUN_DEEL_TITEL === 'Help my om Daaglikse Hoop gratis te hou')

const { metEtikette } = require('../../api/steun-voorskou.js')
const h = metEtikette('<html><head><title>x</title></head><body><div id="root"></div></body></html>')
eis('voorskou: og:title', h.includes('og:title" content="Help my om Daaglikse Hoop gratis te hou"'))
eis('voorskou: die gewone prent', h.includes('notification-image.jpg'))
eis('voorskou: app bly dieselfde', h.includes('<div id="root"></div>'))
eis('voorskou: sonder </head> = null (dan stuur ons deur)', metEtikette('<html></html>') === null)

console.log(`\n${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
