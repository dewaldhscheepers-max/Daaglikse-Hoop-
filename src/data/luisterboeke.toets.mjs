/* node src/data/luisterboeke.toets.mjs — wie word 'n oudioboek, en wat gaan na buite. */
import { kanLuisterboekWees, boekLys, adminLys, magKeurGoed, openbaar, telVeldVir, moetTel, isOnsPdf, isOnsKlank, boekWeergawe, LUISTER_DREMPEL_S } from './luisterboeke.js'

let goed = 0, sleg = 0
const eis = (ok, naam, x) => { if (ok) goed++; else { sleg++; console.log('  ✗', naam, x === undefined ? '' : JSON.stringify(x).slice(0, 300)) } }

const PDF = 'https://firebasestorage.googleapis.com/v0/b/daaglikse-hoop.appspot.com/o/pdfs%2Frustelose.pdf?alt=media&token=1'
const KLANK = n => `https://firebasestorage.googleapis.com/v0/b/x/o/audio%2Fluisterboeke%2Frustelose_${n}.mp3?alt=media`

eis(isOnsPdf(PDF), 'ons pdf')
eis(!isOnsPdf('https://boos.net/o/pdfs%2Fx.pdf') && !isOnsPdf('http://firebasestorage.googleapis.com/v0/b/x/o/pdfs%2Fx.pdf') && !isOnsPdf('https://firebasestorage.googleapis.com/v0/b/x/o/audio%2Fx.pdf'), 'vreemde pdf-adresse geweier')
eis(isOnsKlank(KLANK(1)) && !isOnsKlank('https://firebasestorage.googleapis.com/v0/b/x/o/audio%2Fradio_x.mp3'), 'net luisterboek-klank')

/* Wie in aanmerking kom. */
eis(kanLuisterboekWees({ id: 'r', pdfUrl: PDF }), 'afrikaanse e-boek met pdf')
eis(!kanLuisterboekWees({ id: 'e', pdfUrl: PDF, taal: 'en' }), 'GEEN Engelse boek nie')
eis(!kanLuisterboekWees({ id: 'i', pdfUrl: PDF, soort: 'inkleur' }), 'geen inkleurboek')
eis(!kanLuisterboekWees({ id: 'n', pdfUrl: null }), 'geen pdf, geen oudioboek')
eis(!kanLuisterboekWees({ id: 'v', pdfUrl: PDF, verwyderDeurAdmin: true }), 'verwyderde boek')
eis(!kanLuisterboekWees(null), 'niks')

/* Vaste boeke + Firestore saam. */
const lys = boekLys([{ id: 'bid-nou', pdfUrl: PDF }, { id: 'nuut', title: 'Nuut', pdfUrl: PDF }, { id: 'en', title: 'Eng', pdfUrl: PDF, taal: 'en' }],
  [{ id: 'bid-nou', title: 'BID NOU', price: 105, free: false }, { id: 'sonder', title: 'Sonder PDF' }])
eis(lys.length === 4 && lys.find(b => b.id === 'bid-nou').title === 'BID NOU' && lys.find(b => b.id === 'bid-nou').pdfUrl === PDF, 'byvoegsel saamgevoeg', lys)

const a = adminLys(lys, [{ id: 'nuut', status: 'kontrole', weergawe: 'ou' }])
eis(a.length === 2, 'net die twee afrikaanse boeke met pdf', a.map(x => x.id))
eis(a[0].id === 'nuut' && a[0].status === 'kontrole' && a[0].nuwePdf, 'kontrole staan bo, nuwe pdf gemerk', a[0])
eis(a[1].status === 'wag' && a[1].betaal, 'betaalde boek gemerk, sonder rekord = wag', a[1])

/* Weergawe: dieselfde skakel, NUWE oplaai = nuwe weergawe. */
eis(boekWeergawe({ pdfUrl: PDF, pdfOpgelaai: 1 }) !== boekWeergawe({ pdfUrl: PDF, pdfOpgelaai: 2 }), 'heroplaai op dieselfde naam is \'n nuwe weergawe')
eis(boekWeergawe({ pdfUrl: PDF }) === boekWeergawe({ pdfUrl: PDF }), 'stabiel')

/* Goedkeur. */
eis(!magKeurGoed({ status: 'wag' }).mag, 'wag kan nie goedgekeur word nie')
eis(magKeurGoed({ status: 'kontrole', hoofstukke: [{}] }).mag, 'kontrole kan')
eis(!magKeurGoed({ status: 'kontrole', hoofstukke: [{}], ernstig: true }).mag && magKeurGoed({ status: 'kontrole', hoofstukke: [{}], ernstig: true }, { tog: true }).mag, 'ernstig net met "tog"')
eis(!magKeurGoed({ status: 'kontrole', hoofstukke: [] }).mag, 'geen hoofstukke')

/* Na buite: nooit 'n halwe boek nie. */
const gereed = { id: 'r', titel: 'Rustelose Gedagtes', status: 'gereed', stem: 'af-ZA-AdriNeural', geheim: 'x', vlae: [1],
  hoofstukke: [{ nr: 1, titel: 'Een', url: KLANK(1), duur: 600, paragrawe: ['teks'] }, { nr: 2, titel: 'Twee', url: KLANK(2), duur: 700 }] }
const o = openbaar(gereed)
eis(o && o.duur === 1300 && o.hoofstukke.length === 2, 'gereede boek na buite', o)
eis(o && JSON.stringify(Object.keys(o).sort()) === JSON.stringify(['duur', 'hoofstukke', 'id', 'stem', 'titel']), 'witlys op die boek', o && Object.keys(o))
eis(o && JSON.stringify(Object.keys(o.hoofstukke[0]).sort()) === JSON.stringify(['duur', 'nr', 'titel', 'url']), 'witlys op die hoofstuk')
eis(openbaar({ ...gereed, hoofstukke: [gereed.hoofstukke[0], { nr: 2, titel: 'Twee', url: '', duur: 0 }] }) === null, 'een hoofstuk sonder klank → die hele boek nie')
eis(openbaar({ ...gereed, hoofstukke: [{ ...gereed.hoofstukke[0], url: 'https://boos.net/x.mp3' }] }) === null, 'vreemde klankadres → nie')
eis(openbaar({ ...gereed, status: 'genereer' }) === null, 'boek wat nog gemaak word → nie')
eis(openbaar({ ...gereed, status: 'kontrole', lewendig: { stem: 'af-ZA-AdriNeural', hoofstukke: gereed.hoofstukke } }).duur === 1300, 'nuwe PDF in kontrole: die OU klank bly lewendig')
eis(openbaar(null) === null && openbaar({ status: 'gereed', hoofstukke: [] }) === null, 'leeg')

/* Die telling. */
eis(telVeldVir('rustelose-gedagtes') === 'boek_rustelose_gedagtes', 'veldnaam uit die id')
eis(telVeldVir('a.b') === null && telVeldVir('a`b') === null && telVeldVir('') === null && telVeldVir('x'.repeat(81)) === null, 'vreemde id → geen veld')
eis(!moetTel({ gespeelS: LUISTER_DREMPEL_S - 1 }) && moetTel({ gespeelS: LUISTER_DREMPEL_S }) && !moetTel({ gespeelS: 9999, reedsGetel: true }), 'vyf minute, een keer')

console.log(`\nluisterboeke: ${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
