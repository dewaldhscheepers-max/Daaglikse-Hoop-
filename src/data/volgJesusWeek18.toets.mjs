/* VOLG JESUS — WEEK 18: "PETRUS KLIM UIT DIE BOOT"
 *
 * Dewald het die week op 12 Desember 2026 voluit gestuur. Hierdie toets keur
 * die PERKE (wat keer dat 'n dag soos huiswerk voel), die vorm van 'n week
 * SONDER 'n opname, Dag 1 se boodskap woord vir woord, en die vyf plekke wat
 * CLAUDE.md uitwys — veral die twee wat maklik agterbly: die BRUG van Week 17
 * af, en die verse teen die GAB.
 *
 *   node src/data/volgJesusWeek18.toets.mjs
 */
import {
  WEEK18_DAE, WEEK18_REIS, WEEK18_OPENING, WEEK18_DEELSIN, WEEK18_VOLGENDE,
  WEEK18_TRANSKRIPSIE, WEEK18_SESSIE, WEEK18_KLAAR, blokkeVirDag18,
} from './volgJesusWeek18.js'
import { WEEK17_VOLGENDE } from './volgJesusWeek17.js'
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
const WOORDE_DAG1 = 464

console.log('\n── Vyf dae, en elkeen het n naam ──\n')
{
  is('vyf dae', WEEK18_DAE.length, 5)
  is('genommer 1 tot 5', WEEK18_DAE.map(d => d.n), [1, 2, 3, 4, 5])
  for (const d of WEEK18_DAE) {
    waar(`dag ${d.n} het n titel`, d.titel && d.titel.length > 3)
    waar(`dag ${d.n} het n merk`, d.merk && d.merk.length > 2)
    waar(`dag ${d.n} het n knoppie`, d.knop && d.knop.length > 3)
    waar(`dag ${d.n} het n klaar-kop`, d.klaarKop && d.klaarKop.length > 3)
    waar(`dag ${d.n} het n klaar-sin`, d.klaarLyf && d.klaarLyf.length > 10)
  }
  is('Dag 5 se knoppie voltooi die week', WEEK18_DAE[4].knop, 'VOLTOOI WEEK 18')
  is('en die klaar-kop se dit', WEEK18_DAE[4].klaarKop, 'WEEK 18 KLAAR.')
}

console.log('\n── Die perke: dit mag nie soos huiswerk voel nie ──\n')
{
  for (const d of WEEK18_DAE) {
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
  is('Dag 5 het presies een skryfkassie', WEEK18_DAE[4].blokke.filter(b => b.soort === 'vraag').length, 1)
  for (const d of WEEK18_DAE.slice(0, 4)) {
    is(`dag ${d.n} het presies een vraag`, d.blokke.filter(b => b.soort === 'vraag').length, 1)
  }
}

console.log('\n── Elke dag sluit met n gebed ──\n')
{
  const d1 = WEEK18_DAE[0]
  is('dag 1 het geen aparte gebed-blok', d1.blokke.filter(b => b.soort === 'gebed').length, 0)
  const bood = d1.blokke.find(b => b.soort === 'boodskap')
  waar('want die boodskap eindig met die gebed',
       /Vader, help my om my oë op Jesus te hou wanneer die wind hard waai\..*voordat Hy hoor nie\. Amen\.$/s.test(bood.lyf.trim()))
  for (const d of WEEK18_DAE.slice(1)) {
    const gebed = d.blokke.filter(b => b.soort === 'gebed')
    is(`dag ${d.n} het presies een gebed`, gebed.length, 1)
    waar(`dag ${d.n} se gebed eindig met Amen`, /Amen\.?$/.test(gebed[0].lyf.trim()))
  }
}

console.log('\n── Elke Skrifgedeelte maak die Bybel oop ──\n')
{
  const skrifte = []
  for (const d of WEEK18_DAE) {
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
  is('Dewald se gedeeltes', skrifte, ['Matteus 14:22–33', 'Matteus 14:28–29', 'Matteus 14:30', 'Matteus 14:30–31', 'Matteus 14:32–33'])
  is('Dag 1 se gedeelte is twaalf verse', ontleedVerwysing(skrifte[0]).map(s => [s.hoofstuk, s.van, s.tot]), [[14, 22, 33]])
}

console.log('\n── GEEN STEMBOODSKAP: die boodskap word GELEES ──\n')
{
  for (const d of WEEK18_DAE) {
    is(`dag ${d.n} het geen stem-blok`, d.blokke.some(b => b.soort === 'stem'), false)
  }
  is('en geen transkripsie', WEEK18_TRANSKRIPSIE, '')
  const b = WEEK18_DAE[0].blokke.find(x => x.soort === 'boodskap')
  waar('Dag 1 dra n boodskap-blok', !!b)
  is('met die opskrif', b.kop, 'LEES VANDAG SE BOODSKAP')
  const soorte = WEEK18_DAE[0].blokke.map(x => x.soort)
  waar('die boodskap volg op die lees', soorte.indexOf('boodskap') > soorte.indexOf('lees'))
  for (const d of WEEK18_DAE.slice(1)) {
    is(`dag ${d.n} het geen boodskap-blok`, d.blokke.some(x => x.soort === 'boodskap'), false)
  }
}

console.log('\n── Dag 1 se boodskap is Dewald s\'n, woord vir woord ──\n')
{
  const b = WEEK18_DAE[0].blokke.find(x => x.soort === 'boodskap').lyf
  waar('die begin', b.startsWith('Die dissipels is weer op die water.\n\nDie wind is sterk.\n\nDie golwe slaan teen die boot.'))
  for (const t of [
    '“Hou moed! Dit is Ek. Moenie bang wees nie.”',
    '“Here, as dit U is, beveel my om op die water na U toe te kom.”',
    'Jesus sê net:\n\n“Kom.”\n\nEn Petrus klim uit die boot.',
    'GELOOF WAG NIE ALTYD DAT DIE OMSTANDIGHEDE VEILIG VOEL VOORDAT DIT JESUS GEHOORSAAM NIE.',
    'Sy aandag het verander.',
    'TOE PETRUS MEER NA DIE WIND KYK AS NA JESUS, HET VREES OORGENEEM.',
    'Hy het net geroep:\n\n“Here, red my!”\n\nDrie eenvoudige woorde.',
    'Eers die hand.\n\nDan die gesprek.',
    'WANNEER JY SINK, HOEF JOU GEBED NIE MOOI TE KLINK NIE. ROEP NA JESUS.',
    'Die Een wat oor die water loop.',
    'Roep net eerlik:\n\n“Here, red my.”',
  ]) waar(`"${t.slice(0, 40)}…"`, b.includes(t))
  is('"U is waarlik die Seun van God." staan twee keer', b.split('“U is waarlik die Seun van God.”').length - 1, 2)
  waar('die einde', b.endsWith('Dankie dat Jesus nie wag vir perfekte woorde voordat Hy hoor nie. Amen.'))
  is('woordtelling soos hy dit gestuur het', b.trim().split(/\s+/).length, WOORDE_DAG1)
  waar('geen drie newlines agtermekaar', !/\n\n\n/.test(b))
  waar("geen reguit apostrof in 'n (sy teks gebruik ’)", !/(^|\s)'n\s/.test(b))
}

console.log('\n── Albei wallpapers is in die week ──\n')
{
  const dag1 = WEEK18_DAE[0].blokke.filter(b => b.soort === 'wallpaper')
  const dag5 = WEEK18_DAE[4].blokke.filter(b => b.soort === 'wallpaper')
  is('Dag 1 sluit met n wallpaper', dag1.length, 1)
  is('uit wallpaperDag1', dag1[0].bronVeld, 'wallpaperDag1')
  is('Dag 5 sluit die week af met een', dag5.length, 1)
  is('uit wallpaper', dag5[0].bronVeld, 'wallpaper')
  const almal = WEEK18_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'wallpaper')
  is('presies twee in die hele week', almal.length, 2)
  is('en die wallpaper is die LAASTE ding op Dag 1', WEEK18_DAE[0].blokke.at(-1).soort, 'wallpaper')
  is('en op Dag 5', WEEK18_DAE[4].blokke.at(-1).soort, 'wallpaper')
}

console.log('\n── Elke vraag se id is UNIEK ──\n')
{
  const ids = WEEK18_DAE.flatMap(d => d.blokke).filter(b => b.id).map(b => b.id)
  is('geen duplikaat', new Set(ids).size, ids.length)
  is('en daar is vyf', ids.length, 5)
  const kyk = WEEK18_DAE[4].blokke.find(b => b.kop === 'KYK TERUG')
  is('KYK TERUG is die skryfkassie (dit eindig met die PRIVATE VRAAG)', kyk && kyk.soort, 'vraag')
  waar('met Dewald se opsomming', kyk && kyk.lyf.includes('En die dissipels ontdek weer wie Jesus werklik is.'))
  waar('en sy private vraag', kyk && /Wat trek tans soveel van my aandag dat ek begin vergeet wie Jesus is\?$/.test(kyk.lyf))
  const stap = WEEK18_DAE[4].blokke.find(b => b.kop === 'JOU VOLGENDE STAP')
  is('JOU VOLGENDE STAP is n teksblok (n opdrag)', stap && stap.soort, 'teks')
  waar('en dit staan NA KYK TERUG', WEEK18_DAE[4].blokke.indexOf(stap) > WEEK18_DAE[4].blokke.indexOf(kyk))
  waar('en eindig by Dewald se gebed', /“Here, help my om weer na U te kyk\.”$/.test(stap.lyf))
  for (const id of ids) waar(`"${id}" is n bruikbare id`, /^[a-z][a-z0-9]*$/.test(id))
}

console.log('\n── Dewald se aanhalings staan soos HY dit geskryf het ──\n')
{
  const lees = n => WEEK18_DAE[n - 1].blokke.find(b => b.soort === 'lees').lyf
  waar('Dag 2: "Kom."', lees(2).includes('“Kom.”'))
  waar('Dag 4: Dewald se "Here, red my!" (die GAB: "Here, red my.")', lees(4).includes('“Here, red my!”'))
  waar('Dag 5: Dewald se "U is waarlik die Seun van God." (die GAB: "Waarlik, U is…")', lees(5).includes('“U is waarlik die Seun van God.”'))
  is('daar is geen keuse-blok nie', WEEK18_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'kies').length, 0)
}

console.log('\n── Die reis aan die einde wys net wat gevra is ──\n')
{
  const geskryf = new Set(WEEK18_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'vraag').map(b => b.id))
  for (const r of WEEK18_REIS) {
    waar(`"${r.id}" is werklik n skryfvraag in die week`, geskryf.has(r.id))
    waar(`"${r.id}" het n kop`, r.kop && r.kop.length > 20)
  }
  is('drie stappe', WEEK18_REIS.length, 3)
  is('dit begin by Dag 1', WEEK18_REIS[0].id, 'wind1')
  is('en eindig by Dag 5 se vraag', WEEK18_REIS[2].id, 'vergeet5')
}

console.log('\n── Die opening is kort ──\n')
{
  waar('maar dit is nie n les nie', WEEK18_OPENING.trim().split(/\s+/).length <= 120)
  waar('dit dra die week se kern', /Jesus steek dadelik Sy hand uit en gryp hom\.$/.test(WEEK18_OPENING))
  is('en die admin se openingskerm is dieselfde teks', WEKE[18].openingskerm, WEEK18_OPENING)
}

console.log('\n── Die register ken Week 18 ──\n')
{
  is('hetDae(18)', hetDae(18), true)
  is('die dae', weekDae(18), WEEK18_DAE)
  is('die reis', weekReis(18), WEEK18_REIS)
  is('die opening', weekOpening(18), WEEK18_OPENING)
  is('die deelsin', weekDeelsin(18), WEEK18_DEELSIN)
  is('die transkripsie', weekTranskripsie(18), WEEK18_TRANSKRIPSIE)
  is('die sessie', weekSessie(18), WEEK18_SESSIE)
  is('die klaar-skerm', weekKlaar(18), WEEK18_KLAAR)
  is('blokkeVir stem ooreen', blokkeVir(18, 3), blokkeVirDag18(3))
  is('n dag wat nie bestaan nie gee niks', blokkeVirDag18(9), [])
  is('maar nie week 20 nie', hetDae(20), false)
}

console.log('\n── Week 17 wys nou NA Week 18, en die titel stem ──\n')
{
  waar('WEEK17_VOLGENDE bestaan', !!WEEK17_VOLGENDE)
  is('en dit wys na week 18', WEEK17_VOLGENDE.week, 18)
  is('die register gee dieselfde', weekVolgende(17), WEEK17_VOLGENDE)
  is('die titel is Week 18 se egte titel', WEEK17_VOLGENDE.titel, WEKE[18].titel)
  waar('en dit se iets oor die week', WEEK17_VOLGENDE.lyf.length > 40)
}

console.log('\n── Week 18 wys nou NA Week 19, en die titel stem ──\n')
{
  waar('WEEK18_VOLGENDE bestaan', !!WEEK18_VOLGENDE)
  is('en dit wys na week 19', WEEK18_VOLGENDE.week, 19)
  is('die register gee dieselfde', weekVolgende(18), WEEK18_VOLGENDE)
  is('die titel is Week 19 se egte titel', WEEK18_VOLGENDE.titel, WEKE[19].titel)
  waar('en dit se iets oor die week', WEEK18_VOLGENDE.lyf.length > 40)
}

console.log('\n── Die klaar-skerm praat oor HIERDIE week ──\n')
{
  const k = weekKlaar(18)
  is('Dewald se opskrif', k.kop, 'ROEP NA JESUS')
  waar('dit is nie Week 17 se slot nie', weekKlaar(17).kop !== k.kop)
  waar('dit eindig by Dewald se slotsin', /HOEF NIE DIE EINDE VAN DIE VERHAAL TE WEES NIE\. ROEP NA JESUS\.$/.test(k.lyf))
}

console.log('\n── Die week se rekord kan PUBLISEER, SONDER n opname ──\n')
{
  const w = { ...WEKE[18] }
  const kontroles = { teks: true, konteks: true, jesus: true, toepassing: true, grens: true }
  is('weeknommer 18', w.weeknommer, 18)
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
  const w = WEKE[18]
  for (let i = 0; i < 5; i++) is(`dag ${i + 1}`, w[`dag${i + 1}Titel`], WEEK18_DAE[i].titel)
  is('die week se titel is Dag 1 s\'n', w.titel, WEEK18_DAE[0].titel)
  is('môre se teaser noem Dag 2', w.moreTeaser, 'Môre: ' + WEEK18_DAE[1].titel)
  waar(`"${w.primereSkrif}" ontleed`, !!ontleedVerwysing(w.primereSkrif))
  is('kernwaarheid en weekKern is dieselfde sin', w.kernwaarheid, w.weekKern)
  is('die private vraag is Dewald s\'n', w.privaatRefleksie, 'Wat trek tans soveel van my aandag dat ek begin vergeet wie Jesus is?')
  waar('die groepleier: die vier bewegings', /Jesus roep\.\nPetrus gehoorsaam\.\nVrees neem sy aandag oor\.\nPetrus roep en Jesus gryp hom\./.test(w.fasiliteerderHoofpunt))
  waar('die grens: die boot is nie die gemaksone nie', /Moenie die boot verander in ’n algemene simbool vir “jou gemaksone”/.test(w.fasiliteerderGrens))
  waar('en geen "genoeg geloof"-belofte', /Moenie leer dat elke probleem verdwyn as iemand net genoeg geloof het nie\./.test(w.fasiliteerderGrens))
}

console.log('\n── Die groepsessie ──\n')
{
  is('vier vrae', WEEK18_SESSIE.vrae.length, 4)
  for (const v of WEEK18_SESSIE.vrae) {
    waar(`"${v.slice(0, 30)}…" is n vraag`, v.includes('?'))
    waar(`"${v.slice(0, 30)}…" pas op n kaart (${v.length})`, v.length <= 200)
  }
  waar('n gebed', /Amen\.?$/.test(WEEK18_SESSIE.gebed.trim()))
  is('en dit is die admin se weekgebed', WEKE[18].gebed, WEEK18_SESSIE.gebed)
  for (let i = 0; i < 4; i++) is(`groepvraag ${i + 1} stem`, WEKE[18][`groepVraag${i + 1}`], WEEK18_SESSIE.vrae[i])
}

console.log('\n── Die deelsin ──\n')
{
  waar('dit pas in n boodskap', WEEK18_DEELSIN.length <= 220)
  is('en dit stem met die admin se eenSin', WEKE[18].eenSin, WEEK18_DEELSIN)
}

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
