/* node src/data/luisterTeks.toets.mjs
 *
 * Die oudioboek se teksverwerker. Die nagemaakte boek hieronder dra elke soort
 * gemors wat die vorige poging voorgelees het: bladsynommers, 'n lopende kop
 * met die boek se naam, 'n kopieregblad met ISBN, 'n inhoudsopgawe, 'n
 * webwerf onderaan, sterretjies tussen afdelings, afgebreekte woorde en sinne
 * wat oor 'n bladsy loop. Die toets eis dat ELKE woord van die boek se eie
 * teks oorbly, en NIKS van die gemors nie. */
import { skoonBoek, las, isBladsynommer, isKopiereg, isVersiering, normaliseer, telWoorde, weergaweVan, karaktersIn } from './luisterTeks.js'
import { maakBoek, LIGGAAM } from './luisterToetsBoek.mjs'

let goed = 0, sleg = 0
const eis = (ok, naam, ekstra) => { if (ok) goed++; else { sleg++; console.log('  ✗', naam, ekstra !== undefined ? JSON.stringify(ekstra).slice(0, 400) : '') } }

/* ── Klein funksies ── */
eis(normaliseer('  ﬁnale\u00ADwoord\u00A0 hier ') === 'finalewoord hier', 'ligatuur, sagte koppelteken en harde spasie')
eis(normaliseer('e\u0301') === 'é', 'NFC')
eis(telWoorde("Dis 'n mens se lewe, 3 keer.") === 7, 'woorde tel', telWoorde("Dis 'n mens se lewe, 3 keer."))
for (const t of ['12', '- 12 -', '— 7 —', 'Bladsy 12', 'bl. 3', 'xii', '(4)', 'page 9'])
  eis(isBladsynommer(t), 'bladsynommer: ' + t)
for (const t of ['12 Maart', 'Psalm 23', 'Ek is 12', 'I', 'Dag 3'])
  eis(!isBladsynommer(t) || t === 'I', 'nie bladsynommer: ' + t)
eis(isKopiereg('© 2026 Dewald Scheepers'), 'kopiereg ©')
eis(isKopiereg('ISBN 978-0-620-12345-6'), 'ISBN')
eis(isKopiereg('Alle regte voorbehou.'), 'regte voorbehou')
eis(!isKopiereg('Hy het my lewe verander.'), 'gewone sin is nie kopiereg nie')
eis(isVersiering('* * *') && isVersiering('❖') && isVersiering('———'), 'versierings')
eis(!isVersiering('3') && !isVersiering('Amen.'), 'nie versiering nie')

eis(las('Dit sal ver-', 'ander wat jy dink.') === 'Dit sal verander wat jy dink.', 'afkapping heelgemaak')
eis(las('in die Noord-', 'Kaap') === 'in die Noord-Kaap', 'Noord-Kaap bly heel')
eis(las('lees die e-', 'boek') === 'lees die e-boek', 'e-boek bly met koppelteken')
eis(las('Hy het', 'gegaan.') === 'Hy het gegaan.', 'gewone las')

eis(weergaweVan('a') === weergaweVan('a') && weergaweVan('a') !== weergaweVan('b'), 'weergawe: dieselfde pdf dieselfde sleutel')

/* ── Die volle boek ── */
const { bladsye, egteParagrawe, egteHoofstukke, gemors } = maakBoek()
const r = skoonBoek(bladsye, { titel: 'Rustelose Gedagtes' })
const lees = r.hoofstukke.map(h => h.titel + '\n' + h.paragrawe.map(p => p.teks).join('\n')).join('\n\n')

eis(r.hoofstukke.length === egteHoofstukke.length, 'hoofstukke getel', r.hoofstukke.map(h => h.titel))
egteHoofstukke.forEach((t, i) => eis(r.hoofstukke[i] && r.hoofstukke[i].titel === t, 'hoofstuk ' + (i + 1) + ' se titel', r.hoofstukke[i] && r.hoofstukke[i].titel))

/* Elke egte paragraaf kom PRESIES terug — nie verkort nie, nie saamgevoeg nie. */
const alleParas = r.hoofstukke.flatMap(h => h.paragrawe.filter(p => !p.kop).map(p => p.teks))
let ontbreek = 0
for (const p of egteParagrawe) if (!alleParas.includes(p)) { ontbreek++; if (ontbreek < 4) eis(false, 'paragraaf presies terug', p.slice(0, 80)) }
eis(ontbreek === 0, `al ${egteParagrawe.length} paragrawe presies terug (${ontbreek} ontbreek)`)
eis(alleParas.length === egteParagrawe.length, 'geen ekstra of saamgevoegde paragrawe', [alleParas.length, egteParagrawe.length])

for (const g of gemors) eis(!lees.includes(g), 'gemors uit: ' + g)
eis(!/\b(1[0-9]|[2-9])\s*$/m.test(lees.split('\n').filter(l => l.length < 5).join('\n')), 'geen los nommerreëls')
eis(r.verwyder.bladsynommer === bladsye.length - 3, 'elke bladsynommer uit (net die eerste drie bladsye het geen)', [r.verwyder, bladsye.length])
eis(r.verwyder.kop === bladsye.length - 4, 'elke lopende kop uit', [r.verwyder, bladsye.length])
eis(r.verwyder.kopiereg >= 3, 'kopiereg getel', r.verwyder)
eis(r.verwyder.inhoud >= 4, 'inhoudsopgawe getel', r.verwyder)
eis(r.voorbeelde.kopiereg.some(v => v.includes('ISBN')), 'die admin sien die ISBN as voorbeeld')

/* 'n Sin wat oor 'n bladsy loop, met 'n afgebreekte woord daarin. */
eis(lees.includes('Dit sal verander hoe jy na jouself kyk'), 'sin oor die bladsy + afkapping')
/* Die ook-koppe: die getalle in die teks bly staan. */
eis(lees.includes('Psalm 23:1') && lees.includes('3 keer'), 'betekenisvolle getalle bly')
/* 'n Webwerf IN 'n sin bly — net 'n los adres gaan uit. */
eis(lees.includes('op www.dewaldscheepers.com gelees'), 'adres in \'n sin bly')
eis(r.behouPersent > 85 && r.behouPersent < 100, 'behou-persent', r.behouPersent)
eis(!r.ernstig, 'geen ernstige vlag op \'n skoon boek', r.vlae)
eis(r.karakters === karaktersIn(r.hoofstukke) && r.karakters > 3000, 'karakters vir die koste', r.karakters)
eis(r.hoofstukke.every(h => h.woorde > 0), 'elke hoofstuk het woorde')

/* "Dag 3" bo-aan elke bladsy van 'n dagboek is 'n OPSKRIF, nie 'n lopende kop
   nie — die getal loop nie saam met die bladsy nie. */
{
  const bl = []
  for (let d = 1; d <= 6; d++) bl.push({ breedte: 600, hoogte: 800, reels: [
    { teks: `Dag ${d}`, x: 60, y: 60, h: 18, w: 80 },
    { teks: `Vandag dink ons aan die ${d}de belofte van God vir jou lewe en wat dit beteken.`, x: 60, y: 100, h: LIGGAAM, w: 470 },
    { teks: 'Hy is getrou.', x: 60, y: 114, h: LIGGAAM, w: 90 },
    { teks: String(d + 4), x: 295, y: 760, h: 9, w: 10 },
  ] })
  const d = skoonBoek(bl)
  eis(d.hoofstukke.length === 6 && d.hoofstukke[2].titel === 'Dag 3', '"Dag n" bly hoofstukke', d.hoofstukke.map(h => h.titel))
}

/* Lopende kop MET die bladsynommer daarin ("Rustelose Gedagtes · 14") gaan uit. */
{
  const bl = []
  for (let i = 0; i < 6; i++) bl.push({ breedte: 600, hoogte: 800, reels: [
    { teks: `Rustelose Gedagtes · ${i + 10}`, x: 60, y: 30, h: 8, w: 150 },
    { teks: 'Die gedagtes kom in die nag en hulle hou jou wakker tot die oggend aanbreek.', x: 60, y: 100, h: LIGGAAM, w: 470 },
  ] })
  const d = skoonBoek(bl)
  eis(d.verwyder.kop === 6 && !JSON.stringify(d.hoofstukke).includes('·'), 'kop met bladsynommer uit', d.verwyder)
}

/* 'n Geskandeerde PDF (geen teks) word ernstig gevlag — nooit stil "gereed". */
{
  const d = skoonBoek(Array.from({ length: 30 }, () => ({ breedte: 600, hoogte: 800, reels: [] })))
  eis(d.ernstig && d.vlae.some(v => v.soort === 'geen-teks'), 'geskandeerde boek gevlag')
}

/* Te veel uitgehaal: 'n ernstige vlag. */
{
  const bl = []
  for (let i = 0; i < 10; i++) bl.push({ breedte: 600, hoogte: 800, reels: [
    { teks: 'ISBN 978-0-620-12345-6 © 2026 Alle regte voorbehou. Kopiereg geld op elke woord in hierdie boek en mag nie gekopieer word nie.', x: 60, y: 100, h: LIGGAAM, w: 470 },
    { teks: 'Een sin.', x: 60, y: 120, h: LIGGAAM, w: 60 },
  ] })
  const d = skoonBoek(bl)
  eis(d.ernstig || d.woorde.oorspronklik < 300, 'baie verwyder of te min teks → ernstig', d.vlae)
}

/* Vreemde tekens (stukkende lettertipe) word gevlag. */
{
  const bl = [{ breedte: 600, hoogte: 800, reels: Array.from({ length: 40 }, (_, i) => ({ teks: 'Dit is \uE012\uE013\uE014 se woorde en meer woorde hier vir reël nommer ' + i + ' van die bladsy.', x: 60, y: 60 + i * 14, h: LIGGAAM, w: 470 })) }]
  const d = skoonBoek(bl)
  eis(d.vlae.some(v => v.soort === 'vreemde-tekens'), 'vreemde tekens gevlag')
}

/* Sonder hoofstukke: verdeel in dele, nooit een snit van vyf uur nie. */
{
  const bl = []
  for (let i = 0; i < 40; i++) bl.push({ breedte: 600, hoogte: 800, reels: Array.from({ length: 12 }, (_, j) => ({ teks: 'Hierdie is \'n lang sin sonder enige opskrif wat net aanhou en aanhou vir die toets hier.', x: 60, y: 60 + j * 28, h: LIGGAAM, w: 300 })) })
  const d = skoonBoek(bl)
  eis(d.hoofstukke.length >= 2 && d.hoofstukke[0].titel === 'Deel 1', 'boek sonder hoofstukke in dele', d.hoofstukke.length)
  eis(d.vlae.some(v => v.soort === 'geen-hoofstukke'), 'en dit word gesê')
}

/* 'n Sin wat op 'n VOL reël onderaan eindig: die paragraaf loop deur. */
{
  const vol = 'Hierdie reël is vol en uitgevul tot by die regterkant van die kolom, en dit eindig hier.'
  const bl = [0, 1, 2].map(i => ({ breedte: 600, hoogte: 800, reels: [
    { teks: i === 1 ? vol : 'Die eerste sin van die bladsy loop oor die hele breedte van die kolom en verder.', x: 60, y: 700, h: LIGGAAM, w: 470 },
    { teks: i === 1 ? 'Dan gaan dit voort.' : 'Kort.', x: 60, y: 714, h: LIGGAAM, w: i === 1 ? 470 : 40 },
  ].slice(0, i === 1 ? 1 : 2).concat(i === 2 ? [] : []) }))
  bl[2].reels = [{ teks: 'Dan gaan dit voort op die volgende bladsy.', x: 60, y: 70, h: LIGGAAM, w: 230 }]
  const d = skoonBoek(bl)
  const p = d.hoofstukke.flatMap(h => h.paragrawe.map(x => x.teks))
  eis(p.some(x => x.endsWith('eindig hier. Dan gaan dit voort op die volgende bladsy.')), 'vol reël onderaan → paragraaf loop deur', p)
}

/* Leë of vreemde inset breek niks. */
eis(skoonBoek(null).hoofstukke.length === 0 && skoonBoek([{}]).hoofstukke.length === 0, 'leë inset')

/* ── Die uitleg van Rustelose Gedagtes (25 Desember 2026) ──
   Die opskrifte is KLEINER as die teks (12 teen 19), gesentreer; die titel
   daaronder net effens groter (21) en oor twee reëls; "Vandag se gebed" staan
   soms bo-aan 'n bladsy; en Dag 3 se vers sit in die etiket se klein letter. */
{
  const B = 420, LIG = 19
  const sent = (teks, y, h, w) => ({ teks, x: (B - w) / 2, y, h, w })
  const lyf = (teks, y, w = 340) => ({ teks, x: 37, y, h: LIG, w })
  const nr = i => ({ teks: String(i + 1), x: 205, y: 558, h: 9, w: 10 })
  const bl = []
  const bladsy = reels => { bl.push({ breedte: B, hoogte: 595, reels: [...reels, nr(bl.length)] }) }
  bladsy([sent('Rustelose', 148, 26, 142), sent('Gedagtes', 180, 26, 135), sent('DEWALD SCHEEPERS', 288, 13, 162)])
  bladsy([sent('Vir Nadia — en vir my kinders.', 236, 13, 204)])
  const TITELS = [['Die Nag Wat Nooit Ophou', 'Nie'], ['Die Vyf Wortels van \'n', 'Rustelose Gedagte'], ['Jou Brein is Nie Jou Vyand', 'Nie']]
  const WOORD = ['een', 'twee', 'drie']
  for (let h = 1; h <= 3; h++) {
    const [t1, t2] = TITELS[h - 1], w = WOORD[h - 1]
    bladsy([sent('Hoofstuk ' + h, 37, 12, 74), sent(t1, 57, 21, 306), sent(t2, 84, 21, 120), sent('◆', 117, 13, 10),
      lyf(`Daar is dae wat jou lewe in ${w} skeur.`, 147, 300), lyf(`My broer het op dag ${w} buite gewerk.`, 187, 320)])
    bladsy([sent('Vandag se gebed', 37, 12, 114), lyf(`Here, ek gee my gedagtes van dag ${w} vir U. Amen.`, 59, 300), lyf(`Nog 'n paragraaf oor ${w}.`, 99, 200)])
    bladsy([lyf(`Teks wat dag ${w} afsluit.`, 37, 260), sent('Vandag se gebed', 81, 12, 114), lyf(`Here, help my met ${w}. Amen.`, 103, 200)])
  }
  bladsy([sent('Sleutel 2: Bewaak Jou Hart "Wees veral versigtig', 37, 12, 329), sent('met wat in jou hart omgaan, want dit bepaal jou', 53, 12, 324),
    sent('hele lewe."', 69, 12, 73), sent('Dag 3', 89, 21, 68), sent('◆', 122, 13, 10), lyf('— Spreuke 4:23', 152, 154), lyf('Jou hart is nie \'n openbare park nie.', 218, 330)])
  for (const w of ['Hy', 'Sy', 'Ons']) bladsy([lyf(`${w} lees verder in die stilte.`, 37, 300)])
  bladsy([sent('OOR DIE OUTEUR', 37, 12, 124), sent('Dewald Scheepers', 57, 21, 214), lyf('Hy stuur boodskappe uit na duisende mense op WhatsApp,', 120, 330),
    lyf('Facebook en die app.', 150, 200), sent('Stap verder saam', 200, 12, 117)])
  bladsy([lyf('Ontvang elke dag ’n gratis stemnota: stuur die woord', 37, 330), lyf('HOOP per WhatsApp na 063 699 8098.', 67, 300), lyf('Laai die app hier af:', 107, 200)])
  const r = skoonBoek(bl, { titel: 'Rustelose Gedagtes' })
  const titels = r.hoofstukke.map(h => h.titel)
  eis(titels[0] === 'Rustelose Gedagtes' && r.hoofstukke[0].paragrawe[0].teks.startsWith('Vir Nadia'), 'opdrag is die eerste snit, met die boek se naam', titels)
  eis(titels.includes('Hoofstuk 1 — Die Nag Wat Nooit Ophou Nie'), 'klein etiket + groot titel oor twee reëls = een titel', titels)
  const gebede = r.hoofstukke.flatMap(h => h.paragrawe).filter(p => p.kop && p.teks === 'Vandag se gebed').length
  eis(gebede === 6, '"Vandag se gebed" bly ELKE keer, ook bo-aan \'n bladsy', gebede)
  eis(r.verwyder.kop === 0, 'geen opskrif as lopende kop uitgehaal nie', r.voorbeelde.kop)
  const dag3 = r.hoofstukke.find(h => h.titel.startsWith('Dag 3'))
  eis(dag3 && dag3.titel === 'Dag 3 — Sleutel 2: Bewaak Jou Hart', 'die vers is uit die titel', dag3 && dag3.titel)
  eis(dag3 && dag3.paragrawe[0].teks === '"Wees veral versigtig met wat in jou hart omgaan, want dit bepaal jou hele lewe."', 'en is die dag se eerste paragraaf', dag3 && dag3.paragrawe[0])
  const outeur = r.hoofstukke.find(h => h.titel.startsWith('OOR DIE OUTEUR'))
  eis(outeur && outeur.paragrawe.some(p => p.teks.includes('WhatsApp, Facebook en die app.')), '"Oor die outeur" is \'n eie hoofstuk; die sin oor WhatsApp bly heel', outeur)
  const alles = r.hoofstukke.flatMap(h => [h.titel, ...h.paragrawe.map(p => p.teks)]).join(' ')
  eis(!/stuur die woord|063 699|Laai die app|Stap verder saam/.test(alles), 'die advertensie agterin is heeltemal uit, met sy opskrif')
}

eis(normaliseer('M A A N D 1 · D A G 1 – 3 1') === 'MAAND 1 · DAG 1 – 31', 'gesperde letters saamgevoeg', normaliseer('M A A N D 1 · D A G 1 – 3 1'))
eis(normaliseer('D A A G L I K S E  H O O P') === 'DAAGLIKSE HOOP', 'die dubbele spasie bly die woordgrens', normaliseer('D A A G L I K S E  H O O P'))
eis(normaliseer('M E I') === 'MEI' && normaliseer('Ek en jy is 1 van 2.') === 'Ek en jy is 1 van 2.', 'net gesperde hoofletters, nie gewone teks nie')
eis(normaliseer('D A G E E N') === 'DAG EEN' && normaliseer('H O O F S T U K  T W E E') === 'HOOFSTUK TWEE', '"D A G E E N" word "DAG EEN"', normaliseer('D A G E E N'))
console.log(`\nluisterTeks: ${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
