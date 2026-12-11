/* VOLG JESUS — WEEK 17: "GEE U NIE OM DAT ONS VERGAAN NIE?"
 *
 * Dewald het die week op 6 Desember 2026 voluit gestuur. Hierdie toets keur
 * die PERKE (wat keer dat 'n dag soos huiswerk voel), die vorm van 'n week
 * SONDER 'n opname, Dag 1 se boodskap woord vir woord, en die vyf plekke wat
 * CLAUDE.md uitwys — veral die twee wat maklik agterbly: die BRUG van Week 16
 * af, en die verse teen die GAB.
 *
 *   node src/data/volgJesusWeek17.toets.mjs
 */
import {
  WEEK17_DAE, WEEK17_REIS, WEEK17_OPENING, WEEK17_DEELSIN, WEEK17_VOLGENDE,
  WEEK17_TRANSKRIPSIE, WEEK17_SESSIE, WEEK17_KLAAR, blokkeVirDag17,
} from './volgJesusWeek17.js'
import { WEEK16_VOLGENDE } from './volgJesusWeek16.js'
import {
  hetDae, weekDae, weekReis, weekOpening, weekDeelsin, weekVolgende,
  weekTranskripsie, weekSessie, weekKlaar, blokkeVir,
} from './volgJesusDae.js'
import { WEKE } from './volgJesusWeke.js'
import { magPubliseer, publiseerFoute, ontleedVerwysing } from './volgJesus.js'

let reg = 0, val = 0
function is(naam, kry, wag) {
  if (JSON.stringify(kry) === JSON.stringify(wag)) { reg++; return }
  val++
  console.log(`  VAL  ${naam}\n         kry: ${JSON.stringify(kry)}\n         wag: ${JSON.stringify(wag)}`)
}
const waar = (n, k) => is(n, !!k, true)

/* ── Die perke ── Dieselfde as Week 6 tot 16: sonder 'n opname staan die hele
   week se onderrig GESKREWE, dus 210. Vyf inhoudsblokke en twee antwoorde het
   nie geskuif nie. */
const MAKS_TEKS = 210
const MAKS_BLOKKE = 5
const MAKS_ANTWOORDE = 2
/* Dag 1 se boodskap, soos Dewald dit gestuur het. */
const WOORDE_DAG1 = 492

console.log('\n── Vyf dae, en elkeen het n naam ──\n')
{
  is('vyf dae', WEEK17_DAE.length, 5)
  is('genommer 1 tot 5', WEEK17_DAE.map(d => d.n), [1, 2, 3, 4, 5])
  for (const d of WEEK17_DAE) {
    waar(`dag ${d.n} het n titel`, d.titel && d.titel.length > 3)
    waar(`dag ${d.n} het n merk`, d.merk && d.merk.length > 2)
    waar(`dag ${d.n} het n knoppie`, d.knop && d.knop.length > 3)
    waar(`dag ${d.n} het n klaar-kop`, d.klaarKop && d.klaarKop.length > 3)
    waar(`dag ${d.n} het n klaar-sin`, d.klaarLyf && d.klaarLyf.length > 10)
  }
  is('Dag 5 se knoppie voltooi die week', WEEK17_DAE[4].knop, 'VOLTOOI WEEK 17')
  is('en die klaar-kop se dit', WEEK17_DAE[4].klaarKop, 'WEEK 17 KLAAR.')
}

console.log('\n── Die perke: dit mag nie soos huiswerk voel nie ──\n')
{
  for (const d of WEEK17_DAE) {
    const EKSTRA = ['wallpaper', 'groepbrug']
    const inhoud = d.blokke.filter(b => !EKSTRA.includes(b.soort))
    waar(`dag ${d.n} het hoogstens ${MAKS_BLOKKE} blokke (${inhoud.length})`,
         inhoud.length <= MAKS_BLOKKE)
    const antwoorde = d.blokke.filter(b => b.soort === 'vraag' || b.soort === 'kies').length
    waar(`dag ${d.n} vra hoogstens ${MAKS_ANTWOORDE} antwoorde (${antwoorde})`,
         antwoorde <= MAKS_ANTWOORDE)
    for (const b of d.blokke.filter(b => b.soort === 'teks')) {
      const woorde = b.lyf.trim().split(/\s+/).length
      waar(`dag ${d.n} se teksblok is hoogstens ${MAKS_TEKS} woorde (${woorde})`,
           woorde <= MAKS_TEKS)
    }
  }
  /* Dag 5 vra EEN ding om te skryf: KYK TERUG eindig met Dewald se PRIVATE VRAAG. */
  is('Dag 5 het presies een skryfkassie', WEEK17_DAE[4].blokke.filter(b => b.soort === 'vraag').length, 1)
  for (const d of WEEK17_DAE.slice(0, 4)) {
    is(`dag ${d.n} het presies een vraag`, d.blokke.filter(b => b.soort === 'vraag').length, 1)
  }
}

console.log('\n── Elke dag sluit met n gebed ──\n')
{
  const d1 = WEEK17_DAE[0]
  is('dag 1 het geen aparte gebed-blok', d1.blokke.filter(b => b.soort === 'gebed').length, 0)
  const bood = d1.blokke.find(b => b.soort === 'boodskap')
  waar('want die boodskap eindig met die gebed',
       /Vader, wanneer ek bang raak en U stil voel,.*selfs wanneer die storm nog nie stil geword het nie\. Amen\.$/s.test(bood.lyf.trim()))
  for (const d of WEEK17_DAE.slice(1)) {
    const gebed = d.blokke.filter(b => b.soort === 'gebed')
    is(`dag ${d.n} het presies een gebed`, gebed.length, 1)
    waar(`dag ${d.n} se gebed eindig met Amen`, /Amen\.?$/.test(gebed[0].lyf.trim()))
  }
}

console.log('\n── Elke Skrifgedeelte maak die Bybel oop ──\n')
{
  const skrifte = []
  for (const d of WEEK17_DAE) {
    const lees = d.blokke.filter(b => b.soort === 'lees')
    is(`dag ${d.n} het presies een LEES-blok`, lees.length, 1)
    const s = lees[0].skrif
    skrifte.push(s)
    waar(`dag ${d.n}: "${s}" ontleed`, !!ontleedVerwysing(s))
    if (d.n === 1) is('dag 1 se LEES-blok versin geen reel nie', lees[0].lyf, undefined)
    else waar(`dag ${d.n} se leesreel se wat om raak te sien`, lees[0].lyf && lees[0].lyf.length > 20)
  }
  for (let i = 1; i < skrifte.length; i++) {
    is(`dag ${i + 1} se Skrif verskil van dag ${i} s n`, skrifte[i] === skrifte[i - 1], false)
  }
  is('al vyf gedeeltes verskil', new Set(skrifte).size, 5)
  is('Dewald se gedeeltes', skrifte, ['Markus 4:35–41', 'Markus 4:37', 'Markus 4:38', 'Markus 4:39', 'Markus 4:41'])
  is('Dag 1 se gedeelte is sewe verse', ontleedVerwysing(skrifte[0]).map(s => [s.hoofstuk, s.van, s.tot]), [[4, 35, 41]])
}

console.log('\n── GEEN STEMBOODSKAP: die boodskap word GELEES ──\n')
{
  for (const d of WEEK17_DAE) {
    is(`dag ${d.n} het geen stem-blok`, d.blokke.some(b => b.soort === 'stem'), false)
  }
  is('en geen transkripsie', WEEK17_TRANSKRIPSIE, '')
  const b = WEEK17_DAE[0].blokke.find(x => x.soort === 'boodskap')
  waar('Dag 1 dra n boodskap-blok', !!b)
  is('met die opskrif', b.kop, 'LEES VANDAG SE BOODSKAP')
  const soorte = WEEK17_DAE[0].blokke.map(x => x.soort)
  waar('die boodskap volg op die lees', soorte.indexOf('boodskap') > soorte.indexOf('lees'))
  for (const d of WEEK17_DAE.slice(1)) {
    is(`dag ${d.n} het geen boodskap-blok`, d.blokke.some(x => x.soort === 'boodskap'), false)
  }
}

console.log('\n── Dag 1 se boodskap is Dewald s\'n, woord vir woord ──\n')
{
  const b = WEEK17_DAE[0].blokke.find(x => x.soort === 'boodskap').lyf
  waar('die begin', b.startsWith('Jesus sê vir Sy dissipels:\n\n“Laat ons oorgaan na die ander kant.”\n\nHulle klim in die boot en vertrek.'))
  for (const t of [
    'Die golwe slaan oor die boot, en die boot begin vol water word.',
    'GELOOF BETEKEN NIE DAT DIE STORM NIE WERKLIK IS NIE.',
    'Die dissipels was juis in die boot omdat Jesus gesê het hulle moet oorvaar.',
    '“Meester, gee U nie om dat ons vergaan nie?”',
    'Hulle vra nie net:\n\n“Kan U ons help?”\n\nnie.',
    'Wanneer jy bid en niks verander nie.\n\nWanneer dinge nie verander soos jy gehoop het nie.\n\nWanneer jy wag.\n\nWanneer jy bang is.',
    '“God het jou vergeet.”\n\n“Hy gee nie om nie.”\n\n“Jy is alleen.”',
    'GOD SE STILTE KAN SOOS AFWESIGHEID VOEL — MAAR GEVOEL IS NIE ALTYD BEWYS VAN WAARHEID NIE.',
    '“Swyg! Wees stil!”',
    '“Waarom is julle so bang? Het julle dan nog nie geloof nie?”',
    '“Wie is Hy tog, dat selfs die wind en die see Hom gehoorsaam?”',
    'Dít is die diepste vraag in hierdie verhaal.',
    'DIE GROOTSTE WAARHEID IN DIE STORM IS NIE DAT DIE STORM SAL OPHOU NIE. DIT IS WIE SAAM MET JOU IN DIE BOOT IS.',
    'Maar moenie Sy stilte verwar met ’n gebrek aan sorg nie.',
    'Toe Hy praat, het dit gewys wie Hy werklik is.',
  ]) waar(`"${t.slice(0, 40)}…"`, b.includes(t))
  is('die kernwaarheid staan presies een keer', b.split('GOD SE STILTE KAN SOOS AFWESIGHEID VOEL').length - 1, 1)
  waar('die einde', b.endsWith('Help my om Hom te vertrou, selfs wanneer die storm nog nie stil geword het nie. Amen.'))
  is('woordtelling soos hy dit gestuur het', b.trim().split(/\s+/).length, WOORDE_DAG1)
  waar('geen drie newlines agtermekaar', !/\n\n\n/.test(b))
  waar("geen reguit apostrof in 'n (sy teks gebruik ’)", !/(^|\s)'n\s/.test(b))
}

console.log('\n── Albei wallpapers is in die week ──\n')
{
  const dag1 = WEEK17_DAE[0].blokke.filter(b => b.soort === 'wallpaper')
  const dag5 = WEEK17_DAE[4].blokke.filter(b => b.soort === 'wallpaper')
  is('Dag 1 sluit met n wallpaper', dag1.length, 1)
  is('uit wallpaperDag1', dag1[0].bronVeld, 'wallpaperDag1')
  is('Dag 5 sluit die week af met een', dag5.length, 1)
  is('uit wallpaper', dag5[0].bronVeld, 'wallpaper')
  const almal = WEEK17_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'wallpaper')
  is('presies twee in die hele week', almal.length, 2)
  is('en die wallpaper is die LAASTE ding op Dag 1', WEEK17_DAE[0].blokke.at(-1).soort, 'wallpaper')
  is('en op Dag 5', WEEK17_DAE[4].blokke.at(-1).soort, 'wallpaper')
}

console.log('\n── Elke vraag se id is UNIEK ──\n')
{
  const ids = WEEK17_DAE.flatMap(d => d.blokke).filter(b => b.id).map(b => b.id)
  is('geen duplikaat', new Set(ids).size, ids.length)
  is('en daar is vyf', ids.length, 5)
  const kyk = WEEK17_DAE[4].blokke.find(b => b.kop === 'KYK TERUG')
  is('KYK TERUG is die skryfkassie (dit eindig met die PRIVATE VRAAG)', kyk && kyk.soort, 'vraag')
  waar('met Dewald se opsomming', kyk && kyk.lyf.includes('En hulle het ontdek dat Hy groter is as die storm.'))
  waar('en sy private vraag', kyk && /Waar in my lewe verwar ek God se stilte met Sy afwesigheid\?$/.test(kyk.lyf))
  const stap = WEEK17_DAE[4].blokke.find(b => b.kop === 'JOU VOLGENDE STAP')
  is('JOU VOLGENDE STAP is n teksblok (n opdrag)', stap && stap.soort, 'teks')
  waar('en dit staan NA KYK TERUG', WEEK17_DAE[4].blokke.indexOf(stap) > WEEK17_DAE[4].blokke.indexOf(kyk))
  waar('en eindig by Dewald se vraag', /“Jesus, wat moet ek in hierdie storm van U onthou\?”$/.test(stap.lyf))
  for (const id of ids) waar(`"${id}" is n bruikbare id`, /^[a-z][a-z0-9]*$/.test(id))
}

console.log('\n── Dewald se aanhalings staan soos HY dit geskryf het ──\n')
{
  const lees = n => WEEK17_DAE[n - 1].blokke.find(b => b.soort === 'lees').lyf
  waar('Dag 3: GAB 4:38 "Gee U nie om dat ons vergaan nie?"', lees(3).includes('“Gee U nie om dat ons vergaan nie?”'))
  waar('Dag 5: Dewald se "Wie is Hy tog…"', lees(5).includes('“Wie is Hy tog, dat selfs die wind en die see Hom gehoorsaam?”'))
  waar('Dag 2: die storm was ernstig', lees(2).startsWith('Die storm was ernstig.'))
  waar('Dag 4: die storm gaan lê', lees(4).endsWith('En die storm gaan lê.'))
  is('daar is geen keuse-blok nie', WEEK17_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'kies').length, 0)
}

console.log('\n── Die reis aan die einde wys net wat gevra is ──\n')
{
  const geskryf = new Set(WEEK17_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'vraag').map(b => b.id))
  for (const r of WEEK17_REIS) {
    waar(`"${r.id}" is werklik n skryfvraag in die week`, geskryf.has(r.id))
    waar(`"${r.id}" het n kop`, r.kop && r.kop.length > 20)
  }
  is('drie stappe', WEEK17_REIS.length, 3)
  is('dit begin by Dag 1', WEEK17_REIS[0].id, 'stil1')
  is('en eindig by Dag 5 se vraag', WEEK17_REIS[2].id, 'stilte5')
}

console.log('\n── Die opening is kort ──\n')
{
  waar('maar dit is nie n les nie', WEEK17_OPENING.trim().split(/\s+/).length <= 120)
  waar('dit dra die week se kern', /Die Een wat saam met hulle in die boot is, het gesag oor die storm\.$/.test(WEEK17_OPENING))
  is('en die admin se openingskerm is dieselfde teks', WEKE[17].openingskerm, WEEK17_OPENING)
}

console.log('\n── Die register ken Week 17 ──\n')
{
  is('hetDae(17)', hetDae(17), true)
  is('die dae', weekDae(17), WEEK17_DAE)
  is('die reis', weekReis(17), WEEK17_REIS)
  is('die opening', weekOpening(17), WEEK17_OPENING)
  is('die deelsin', weekDeelsin(17), WEEK17_DEELSIN)
  is('die transkripsie', weekTranskripsie(17), WEEK17_TRANSKRIPSIE)
  is('die sessie', weekSessie(17), WEEK17_SESSIE)
  is('die klaar-skerm', weekKlaar(17), WEEK17_KLAAR)
  is('blokkeVir stem ooreen', blokkeVir(17, 3), blokkeVirDag17(3))
  is('n dag wat nie bestaan nie gee niks', blokkeVirDag17(9), [])
  is('maar nie week 19 nie', hetDae(19), false)
}

console.log('\n── Week 16 wys nou NA Week 17, en die titel stem ──\n')
{
  waar('WEEK16_VOLGENDE bestaan', !!WEEK16_VOLGENDE)
  is('en dit wys na week 17', WEEK16_VOLGENDE.week, 17)
  is('die register gee dieselfde', weekVolgende(16), WEEK16_VOLGENDE)
  is('die titel is Week 17 se egte titel', WEEK16_VOLGENDE.titel, WEKE[17].titel)
  waar('en dit se iets oor die week', WEEK16_VOLGENDE.lyf.length > 40)
}

console.log('\n── Week 17 wys nou NA Week 18, en die titel stem ──\n')
{
  waar('WEEK17_VOLGENDE bestaan', !!WEEK17_VOLGENDE)
  is('en dit wys na week 18', WEEK17_VOLGENDE.week, 18)
  is('die register gee dieselfde', weekVolgende(17), WEEK17_VOLGENDE)
  is('die titel is Week 18 se egte titel', WEEK17_VOLGENDE.titel, WEKE[18].titel)
  waar('en dit se iets oor die week', WEEK17_VOLGENDE.lyf.length > 40)
}

console.log('\n── Die klaar-skerm praat oor HIERDIE week ──\n')
{
  const k = weekKlaar(17)
  is('Dewald se opskrif', k.kop, 'WIE IS SAAM MET JOU IN DIE BOOT?')
  waar('dit is nie Week 16 se slot nie', weekKlaar(16).kop !== k.kop)
  waar('dit eindig by Dewald se slotsin', /DIT HET UITEINDELIK GEWYS WIE HY WERKLIK IS\.$/.test(k.lyf))
}

console.log('\n── Die week se rekord kan PUBLISEER, SONDER n opname ──\n')
{
  const w = { ...WEKE[17] }
  const kontroles = { teks: true, konteks: true, jesus: true, toepassing: true, grens: true }
  is('weeknommer 17', w.weeknommer, 17)
  is('daar is geen stemboodskap nie', w.stemboodskapUrl, '')
  is('en geen video nie', w.videoId, '')
  waar('maar die boodskap is as GESKREWE gemerk', w.geskreweBoodskap === true)
  const gereed = { ...w, kontroles, hersieningStatus: 'goedgekeur' }
  is('met alles reg is daar geen fout nie', publiseerFoute(gereed), [])
  is('en dit mag publiseer', magPubliseer(gereed), true)
  waar('sonder die merkie mag dit NIE', !magPubliseer({ ...gereed, geskreweBoodskap: false }))
  waar('sonder die vyf kontroles mag dit NIE', !magPubliseer({ ...w, hersieningStatus: 'goedgekeur' }))
}

console.log('\n── Die dag-titels stem ooreen met die admin se rekord ──\n')
{
  const w = WEKE[17]
  for (let i = 0; i < 5; i++) is(`dag ${i + 1}`, w[`dag${i + 1}Titel`], WEEK17_DAE[i].titel)
  is('die week se titel is Dag 1 s\'n', w.titel, WEEK17_DAE[0].titel)
  is('môre se teaser noem Dag 2', w.moreTeaser, 'Môre: ' + WEEK17_DAE[1].titel)
  waar(`"${w.primereSkrif}" ontleed`, !!ontleedVerwysing(w.primereSkrif))
  is('kernwaarheid en weekKern is dieselfde sin', w.kernwaarheid, w.weekKern)
  is('die private vraag is Dewald s\'n', w.privaatRefleksie, 'Waar in my lewe verwar ek God se stilte met Sy afwesigheid?')
  waar('die groepleier: die vraag "Wie is Hy tog?"', /Die dissipels ontdek iets nuuts oor Jesus en Sy gesag\./.test(w.fasiliteerderHoofpunt))
  waar('die grens: geloof is nie nooit bang wees nie', /Moenie leer dat ware geloof beteken ’n Christen sal nooit bang wees nie\./.test(w.fasiliteerderGrens))
  waar('en geen belofte van n onmiddellike stil see', /Moet ook nie belowe dat Jesus elke storm onmiddellik sal stilmaak nie\./.test(w.fasiliteerderGrens))
}

console.log('\n── Die groepsessie ──\n')
{
  is('vier vrae', WEEK17_SESSIE.vrae.length, 4)
  for (const v of WEEK17_SESSIE.vrae) {
    waar(`"${v.slice(0, 30)}…" is n vraag`, v.includes('?'))
    waar(`"${v.slice(0, 30)}…" pas op n kaart (${v.length})`, v.length <= 200)
  }
  waar('n gebed', /Amen\.?$/.test(WEEK17_SESSIE.gebed.trim()))
  is('en dit is die admin se weekgebed', WEKE[17].gebed, WEEK17_SESSIE.gebed)
  for (let i = 0; i < 4; i++) is(`groepvraag ${i + 1} stem`, WEKE[17][`groepVraag${i + 1}`], WEEK17_SESSIE.vrae[i])
}

console.log('\n── Die deelsin ──\n')
{
  waar('dit pas in n boodskap', WEEK17_DEELSIN.length <= 220)
  is('en dit stem met die admin se eenSin', WEKE[17].eenSin, WEEK17_DEELSIN)
}

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
