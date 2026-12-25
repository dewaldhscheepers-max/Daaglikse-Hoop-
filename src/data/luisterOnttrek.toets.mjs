/* node src/data/luisterOnttrek.toets.mjs
 *
 * 'n EGTE PDF (src/data/toetsdata/luister-toetsboek.pdf, gemaak deur
 * skrifte/maak-luister-toetspdf.py uit die nagemaakte boek) deur pdf.js en die
 * teksverwerker. Die eenheidstoets in luisterTeks.toets.mjs voer die bladsye
 * direk in; hierdie een bewys dat pdf.js se stukkies tot dieselfde reëls
 * saamgevoeg word, met posisies wat die verwerker kan gebruik. */
import { readFileSync } from 'node:fs'
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import { bladsyeUitPdf, reelsUitItems } from './luisterOnttrek.js'
import { skoonBoek } from './luisterTeks.js'
import { maakBoek } from './luisterToetsBoek.mjs'

let goed = 0, sleg = 0
const eis = (ok, naam, x) => { if (ok) goed++; else { sleg++; console.log('  ✗', naam, x === undefined ? '' : JSON.stringify(x).slice(0, 400)) } }

/* Stukkies → reëls, sonder pdf.js. */
{
  const r = reelsUitItems([
    { str: 'Hallo', transform: [11, 0, 0, 11, 60, 700], width: 28 },
    { str: 'wêreld', transform: [11, 0, 0, 11, 91, 700], width: 35 },
    { str: '12', transform: [9, 0, 0, 9, 296, 30], width: 10 },
    { str: 'Rug', transform: [0, 11, -11, 0, 10, 400], width: 20 },
    { str: 'Bo', transform: [20, 0, 0, 20, 60, 760], width: 30 },
  ], { hoogte: 800 })
  eis(r.length === 3, 'drie reëls; gedraaide teks uit', r)
  eis(r[0].teks === 'Bo' && r[0].h === 20 && Math.abs(r[0].y - 20) < 0.01, 'van bo na onder, y van bo gemeet', r[0])
  eis(r[1].teks === 'Hallo wêreld' && r[1].x === 60 && r[1].w === 66, 'spasie tussen stukkies', r[1])
  eis(r[2].teks === '12', 'bladsynommer onderaan', r[2])
}
/* Stukkies wat binne een woord gesny is, kry GEEN spasie nie. */
{
  const r = reelsUitItems([
    { str: 'Ver', transform: [11, 0, 0, 11, 60, 700], width: 18 },
    { str: 'ander', transform: [11, 0, 0, 11, 78.2, 700], width: 28 },
  ], { hoogte: 800 })
  eis(r[0].teks === 'Verander', 'geen vals spasie binne \'n woord', r)
}

/* Die egte PDF. */
const data = new Uint8Array(readFileSync(new URL('./toetsdata/luister-toetsboek.pdf', import.meta.url)))
let vordering = 0
const { bladsye, bladsyTotaal } = await bladsyeUitPdf(pdfjs, data, { opVordering: i => { vordering = i } })
const { egteParagrawe, egteHoofstukke, gemors, bladsye: verwag } = maakBoek()
eis(bladsyTotaal === verwag.length && bladsye.length === verwag.length && vordering === verwag.length, 'elke bladsy gelees', [bladsyTotaal, verwag.length])
eis(bladsye[3].reels.some(r => r.teks === 'Voorwoord' && r.h === 20), 'opskrif se grootte bewaar', bladsye[3].reels.slice(0, 3))
eis(bladsye.every((b, i) => b.reels.length === verwag[i].reels.length), 'dieselfde aantal reëls per bladsy', bladsye.map((b, i) => [b.reels.length, verwag[i].reels.length]))

const r = skoonBoek(bladsye, { titel: 'Rustelose Gedagtes' })
eis(r.hoofstukke.map(h => h.titel).join('|') === egteHoofstukke.join('|'), 'hoofstukke uit die egte PDF', r.hoofstukke.map(h => h.titel))
const paras = r.hoofstukke.flatMap(h => h.paragrawe.filter(p => !p.kop).map(p => p.teks))
const ontbreek = egteParagrawe.filter(p => !paras.includes(p))
eis(ontbreek.length === 0 && paras.length === egteParagrawe.length, 'elke paragraaf presies, uit die egte PDF', { ontbreek: ontbreek.map(p => p.slice(0, 60)), paras: paras.length, wil: egteParagrawe.length })
const lees = r.hoofstukke.map(h => h.titel + '\n' + h.paragrawe.map(p => p.teks).join('\n')).join('\n\n')
for (const g of gemors) eis(!lees.includes(g), 'gemors uit die egte PDF: ' + g)
eis(!r.ernstig, 'geen ernstige vlag', r.vlae)

console.log(`\nluisterOnttrek: ${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
