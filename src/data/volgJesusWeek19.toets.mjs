/* VOLG JESUS — WEEK 19: "VYF BRODE. TWEE VISSE. DUISENDE MENSE."
 *
 * Dewald het die week op 20 Desember 2026 voluit gestuur. Hierdie toets keur
 * die PERKE (wat keer dat 'n dag soos huiswerk voel), die vorm van 'n week
 * SONDER 'n opname, Dag 1 se boodskap woord vir woord, en die vyf plekke wat
 * CLAUDE.md uitwys — veral die twee wat maklik agterbly: die BRUG van Week 18
 * af, en die verse teen die GAB.
 *
 *   node src/data/volgJesusWeek19.toets.mjs
 */
import {
  WEEK19_DAE, WEEK19_REIS, WEEK19_OPENING, WEEK19_DEELSIN, WEEK19_VOLGENDE,
  WEEK19_TRANSKRIPSIE, WEEK19_SESSIE, WEEK19_KLAAR, blokkeVirDag19,
} from './volgJesusWeek19.js'
import { WEEK18_VOLGENDE } from './volgJesusWeek18.js'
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

/* ── Die perke ── Dieselfde as Week 6 tot 17: sonder 'n opname staan die hele
   week se onderrig GESKREWE, dus 210. Vyf inhoudsblokke en twee antwoorde het
   nie geskuif nie. */
const MAKS_TEKS = 210
const MAKS_BLOKKE = 5
const MAKS_ANTWOORDE = 2
/* Dag 1 se boodskap, soos Dewald dit gestuur het. */
const WOORDE_DAG1 = 442

console.log('\n── Vyf dae, en elkeen het n naam ──\n')
{
  is('vyf dae', WEEK19_DAE.length, 5)
  is('genommer 1 tot 5', WEEK19_DAE.map(d => d.n), [1, 2, 3, 4, 5])
  for (const d of WEEK19_DAE) {
    waar(`dag ${d.n} het n titel`, d.titel && d.titel.length > 3)
    waar(`dag ${d.n} het n merk`, d.merk && d.merk.length > 2)
    waar(`dag ${d.n} het n knoppie`, d.knop && d.knop.length > 3)
    waar(`dag ${d.n} het n klaar-kop`, d.klaarKop && d.klaarKop.length > 3)
    waar(`dag ${d.n} het n klaar-sin`, d.klaarLyf && d.klaarLyf.length > 10)
  }
  is('Dag 5 se knoppie voltooi die week', WEEK19_DAE[4].knop, 'VOLTOOI WEEK 19')
  is('en die klaar-kop se dit', WEEK19_DAE[4].klaarKop, 'WEEK 19 KLAAR.')
}

console.log('\n── Die perke: dit mag nie soos huiswerk voel nie ──\n')
{
  for (const d of WEEK19_DAE) {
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
  is('Dag 5 het presies een skryfkassie', WEEK19_DAE[4].blokke.filter(b => b.soort === 'vraag').length, 1)
  for (const d of WEEK19_DAE.slice(0, 4)) {
    is(`dag ${d.n} het presies een vraag`, d.blokke.filter(b => b.soort === 'vraag').length, 1)
  }
}

console.log('\n── Elke dag sluit met n gebed ──\n')
{
  const d1 = WEEK19_DAE[0]
  is('dag 1 het geen aparte gebed-blok', d1.blokke.filter(b => b.soort === 'gebed').length, 0)
  const bood = d1.blokke.find(b => b.soort === 'boodskap')
  waar('want die boodskap eindig met die gebed',
       /Vader, vergewe my vir die kere wat ek so vas kyk na wat ek kortkom dat ek vergeet.*met wat ek self nie kan doen nie\. Amen\.$/s.test(bood.lyf.trim()))
  for (const d of WEEK19_DAE.slice(1)) {
    const gebed = d.blokke.filter(b => b.soort === 'gebed')
    is(`dag ${d.n} het presies een gebed`, gebed.length, 1)
    waar(`dag ${d.n} se gebed eindig met Amen`, /Amen\.?$/.test(gebed[0].lyf.trim()))
  }
}

console.log('\n── Elke Skrifgedeelte maak die Bybel oop ──\n')
{
  const skrifte = []
  for (const d of WEEK19_DAE) {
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
  is('Dewald se gedeeltes', skrifte, ['Johannes 6:1–13', 'Johannes 6:5–7', 'Johannes 6:8–9', 'Johannes 6:11', 'Johannes 6:12–13'])
  is('Dag 1 se gedeelte is dertien verse', ontleedVerwysing(skrifte[0]).map(s => [s.hoofstuk, s.van, s.tot]), [[6, 1, 13]])
}

console.log('\n── GEEN STEMBOODSKAP: die boodskap word GELEES ──\n')
{
  for (const d of WEEK19_DAE) {
    is(`dag ${d.n} het geen stem-blok`, d.blokke.some(b => b.soort === 'stem'), false)
  }
  is('en geen transkripsie', WEEK19_TRANSKRIPSIE, '')
  const b = WEEK19_DAE[0].blokke.find(x => x.soort === 'boodskap')
  waar('Dag 1 dra n boodskap-blok', !!b)
  is('met die opskrif', b.kop, 'LEES VANDAG SE BOODSKAP')
  const soorte = WEEK19_DAE[0].blokke.map(x => x.soort)
  waar('die boodskap volg op die lees', soorte.indexOf('boodskap') > soorte.indexOf('lees'))
  for (const d of WEEK19_DAE.slice(1)) {
    is(`dag ${d.n} het geen boodskap-blok`, d.blokke.some(x => x.soort === 'boodskap'), false)
  }
}

console.log('\n── Dag 1 se boodskap is Dewald s\'n, woord vir woord ──\n')
{
  const b = WEEK19_DAE[0].blokke.find(x => x.soort === 'boodskap').lyf
  waar('die begin', b.startsWith('Jesus kyk op en sien ’n groot skare na Hom toe kom.\n\nDuisende mense.\n\nToe vra Hy vir Filippus:'))
  for (const t of [
    '“Waar sal ons brood koop sodat hierdie mense kan eet?”',
    'Sy somme was nie noodwendig verkeerd nie.',
    'JY KAN DIE PROBLEEM REG BEREKEN EN STEEDS VERGEET WIE SAAM MET JOU STAAN.',
    '’n Seuntjie het vyf garsbrode en twee visse.',
    'Te min geld.\n\nTe min tyd.\n\nTe min krag.\n\nTe min ervaring.',
    'Twaalf mandjies vol.',
    'MOENIE SO VAS KYK NA WAT JY NIE HET NIE DAT JY NIE MEER SIEN WAT REEDS IN JOU HAND IS NIE.',
    'DIE VERSKIL WAS NIE DIE HOEVEELHEID BROOD NIE. DIE VERSKIL WAS JESUS.',
    '“Hoe kan dit genoeg wees?”',
    'Jou tyd.\n\nJou vermoë.\n\nJou klein begin.\n\nJou gehoorsaamheid.',
  ]) waar(`"${t.slice(0, 40)}…"`, b.includes(t))
  is('"Wat is dit vir so baie mense?" staan twee keer', b.split('“Wat is dit vir so baie mense?”').length - 1, 2)
  is('"Jesus het reeds geweet wat Hy gaan doen." staan drie keer', b.split('Jesus het reeds geweet wat Hy gaan doen.').length - 1, 3)
  waar('die einde', b.endsWith('Help my om dit wat ek het dankbaar aan Jesus toe te vertrou en Hom te vertrou met wat ek self nie kan doen nie. Amen.'))
  is('woordtelling soos hy dit gestuur het', b.trim().split(/\s+/).length, WOORDE_DAG1)
  waar('geen drie newlines agtermekaar', !/\n\n\n/.test(b))
  waar("geen reguit apostrof in 'n (sy teks gebruik ’)", !/(^|\s)'n\s/.test(b))
}

console.log('\n── Albei wallpapers is in die week ──\n')
{
  const dag1 = WEEK19_DAE[0].blokke.filter(b => b.soort === 'wallpaper')
  const dag5 = WEEK19_DAE[4].blokke.filter(b => b.soort === 'wallpaper')
  is('Dag 1 sluit met n wallpaper', dag1.length, 1)
  is('uit wallpaperDag1', dag1[0].bronVeld, 'wallpaperDag1')
  is('Dag 5 sluit die week af met een', dag5.length, 1)
  is('uit wallpaper', dag5[0].bronVeld, 'wallpaper')
  const almal = WEEK19_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'wallpaper')
  is('presies twee in die hele week', almal.length, 2)
  is('en die wallpaper is die LAASTE ding op Dag 1', WEEK19_DAE[0].blokke.at(-1).soort, 'wallpaper')
  is('en op Dag 5', WEEK19_DAE[4].blokke.at(-1).soort, 'wallpaper')
}

console.log('\n── Elke vraag se id is UNIEK ──\n')
{
  const ids = WEEK19_DAE.flatMap(d => d.blokke).filter(b => b.id).map(b => b.id)
  is('geen duplikaat', new Set(ids).size, ids.length)
  is('en daar is vyf', ids.length, 5)
  const kyk = WEEK19_DAE[4].blokke.find(b => b.kop === 'KYK TERUG')
  is('KYK TERUG is die skryfkassie (dit eindig met die PRIVATE VRAAG)', kyk && kyk.soort, 'vraag')
  waar('met Dewald se opsomming', kyk && kyk.lyf.includes('Filippus sien die tekort.\n\nAndreas sien iets wat te klein lyk.'))
  waar('en sy private vraag', kyk && /Waar fokus ek tans meer op my tekort as op Jesus\?$/.test(kyk.lyf))
  const stap = WEEK19_DAE[4].blokke.find(b => b.kop === 'JOU VOLGENDE STAP')
  is('JOU VOLGENDE STAP is n teksblok (n opdrag)', stap && stap.soort, 'teks')
  waar('en dit staan NA KYK TERUG', WEEK19_DAE[4].blokke.indexOf(stap) > WEEK19_DAE[4].blokke.indexOf(kyk))
  waar('en eindig by Dewald se gebed', /En vertrou Hom met wat jy nie self kan doen nie\.$/.test(stap.lyf))
  for (const id of ids) waar(`"${id}" is n bruikbare id`, /^[a-z][a-z0-9]*$/.test(id))
}

console.log('\n── Dewald se aanhalings staan soos HY dit geskryf het ──\n')
{
  const lees = n => WEEK19_DAE[n - 1].blokke.find(b => b.soort === 'lees').lyf
  waar('Dag 3: Dewald se "Wat is dit vir so baie mense?" (die GAB: "maar wat is hulle onder so baie?")', lees(3).includes('“Wat is dit vir so baie mense?”'))
  waar('Dag 1: Dewald se "Waar sal ons brood koop…" (die GAB: "Waarvandaan sal ons brood koop…")',
       WEEK19_DAE[0].blokke.find(b => b.soort === 'boodskap').lyf.includes('“Waar sal ons brood koop sodat hierdie mense kan eet?”'))
  is('daar is geen keuse-blok nie', WEEK19_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'kies').length, 0)
}

console.log('\n── Die reis aan die einde wys net wat gevra is ──\n')
{
  const geskryf = new Set(WEEK19_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'vraag').map(b => b.id))
  for (const r of WEEK19_REIS) {
    waar(`"${r.id}" is werklik n skryfvraag in die week`, geskryf.has(r.id))
    waar(`"${r.id}" het n kop`, r.kop && r.kop.length > 20)
  }
  is('drie stappe', WEEK19_REIS.length, 3)
  is('dit begin by Dag 1', WEEK19_REIS[0].id, 'kortkom1')
  is('en eindig by Dag 5 se vraag', WEEK19_REIS[2].id, 'tekort5')
}

console.log('\n── Die opening is kort ──\n')
{
  waar('maar dit is nie n les nie', WEEK19_OPENING.trim().split(/\s+/).length <= 120)
  waar('dit dra die week se kern', /Maar Jesus weet reeds wat Hy gaan doen\.$/.test(WEEK19_OPENING))
  is('en die admin se openingskerm is dieselfde teks', WEKE[19].openingskerm, WEEK19_OPENING)
}

console.log('\n── Die register ken Week 19 ──\n')
{
  is('hetDae(19)', hetDae(19), true)
  is('die dae', weekDae(19), WEEK19_DAE)
  is('die reis', weekReis(19), WEEK19_REIS)
  is('die opening', weekOpening(19), WEEK19_OPENING)
  is('die deelsin', weekDeelsin(19), WEEK19_DEELSIN)
  is('die transkripsie', weekTranskripsie(19), WEEK19_TRANSKRIPSIE)
  is('die sessie', weekSessie(19), WEEK19_SESSIE)
  is('die klaar-skerm', weekKlaar(19), WEEK19_KLAAR)
  is('blokkeVir stem ooreen', blokkeVir(19, 3), blokkeVirDag19(3))
  is('n dag wat nie bestaan nie gee niks', blokkeVirDag19(9), [])
  is('maar nie week 21 nie', hetDae(21), false)
}

console.log('\n── Week 18 wys nou NA Week 19, en die titel stem ──\n')
{
  waar('WEEK18_VOLGENDE bestaan', !!WEEK18_VOLGENDE)
  is('en dit wys na week 19', WEEK18_VOLGENDE.week, 19)
  is('die register gee dieselfde', weekVolgende(18), WEEK18_VOLGENDE)
  is('die titel is Week 19 se egte titel', WEEK18_VOLGENDE.titel, WEKE[19].titel)
  waar('en dit se iets oor die week', WEEK18_VOLGENDE.lyf.length > 40)
}

console.log('\n── Week 19 wys nou NA Week 20, en die titel stem ──\n')
{
  waar('WEEK19_VOLGENDE bestaan', !!WEEK19_VOLGENDE)
  is('en dit wys na week 20', WEEK19_VOLGENDE.week, 20)
  is('die register gee dieselfde', weekVolgende(19), WEEK19_VOLGENDE)
  is('die titel is Week 20 se egte titel', WEEK19_VOLGENDE.titel, WEKE[20].titel)
  waar('en dit se iets oor die week', WEEK19_VOLGENDE.lyf.length > 40)
}

console.log('\n── Die klaar-skerm praat oor HIERDIE week ──\n')
{
  const k = weekKlaar(19)
  is('Dewald se opskrif', k.kop, 'KYK NA WAT JY REEDS HET')
  waar('dit is nie Week 18 se slot nie', weekKlaar(18).kop !== k.kop)
  waar('dit eindig by Dewald se slotsin', /VRA OOK: “HET EK DIT AL AAN JESUS TOEVERTROU\?”$/.test(k.lyf))
}

console.log('\n── Die week se rekord kan PUBLISEER, SONDER n opname ──\n')
{
  const w = { ...WEKE[19] }
  const kontroles = { teks: true, konteks: true, jesus: true, toepassing: true, grens: true }
  is('weeknommer 19', w.weeknommer, 19)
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
  const w = WEKE[19]
  for (let i = 0; i < 5; i++) is(`dag ${i + 1}`, w[`dag${i + 1}Titel`], WEEK19_DAE[i].titel)
  is('die week se titel is Dag 1 s\'n', w.titel, WEEK19_DAE[0].titel)
  is('môre se teaser noem Dag 2', w.moreTeaser, 'Môre: ' + WEEK19_DAE[1].titel)
  waar(`"${w.primereSkrif}" ontleed`, !!ontleedVerwysing(w.primereSkrif))
  is('kernwaarheid en weekKern is dieselfde sin', w.kernwaarheid, w.weekKern)
  is('die private vraag is Dewald s\'n', w.privaatRefleksie, 'Waar fokus ek tans meer op my tekort as op Jesus?')
  waar('die groepleier: geen formule nie', /gaan nie oor ’n formule om meer geld, tyd of besittings te kry nie\./.test(w.fasiliteerderHoofpunt))
  waar('die grens: geen belofte van vermenigvuldiging', /Moenie belowe dat Jesus altyd ons hulpbronne op dieselfde manier sal vermenigvuldig nie\./.test(w.fasiliteerderGrens))
  waar('en niks wat Johannes nie se nie', /“in die dissipels se hande” vermenigvuldig nie\. Johannes sê dit nie\./.test(w.fasiliteerderGrens))
  waar('en die ses dinge wat die teks wys', /Die behoefte is groot\.\nWat beskikbaar is, lyk klein\.\nJesus weet wat Hy gaan doen\.\nJesus voorsien\.\nDie mense eet genoeg\.\nDaar bly twaalf mandjies oor\./.test(w.fasiliteerderGrens))
}

console.log('\n── Die groepsessie ──\n')
{
  is('vier vrae', WEEK19_SESSIE.vrae.length, 4)
  for (const v of WEEK19_SESSIE.vrae) {
    waar(`"${v.slice(0, 30)}…" is n vraag`, v.includes('?'))
    waar(`"${v.slice(0, 30)}…" pas op n kaart (${v.length})`, v.length <= 200)
  }
  waar('n gebed', /Amen\.?$/.test(WEEK19_SESSIE.gebed.trim()))
  is('en dit is die admin se weekgebed', WEKE[19].gebed, WEEK19_SESSIE.gebed)
  for (let i = 0; i < 4; i++) is(`groepvraag ${i + 1} stem`, WEKE[19][`groepVraag${i + 1}`], WEEK19_SESSIE.vrae[i])
}

console.log('\n── Die deelsin ──\n')
{
  waar('dit pas in n boodskap', WEEK19_DEELSIN.length <= 220)
  is('en dit stem met die admin se eenSin', WEKE[19].eenSin, WEEK19_DEELSIN)
}

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
