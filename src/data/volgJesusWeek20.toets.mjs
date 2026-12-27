/* VOLG JESUS — WEEK 20: "TWAALF JAAR EN NIKS HET BETER GEWORD NIE"
 *
 * Dewald het die week op 27 Desember 2026 voluit gestuur. Hierdie toets keur
 * die PERKE (wat keer dat 'n dag soos huiswerk voel), die vorm van 'n week
 * SONDER 'n opname, Dag 1 se boodskap woord vir woord, en die vyf plekke wat
 * CLAUDE.md uitwys — veral die twee wat maklik agterbly: die BRUG van Week 19
 * af, en die verse teen die GAB.
 *
 *   node src/data/volgJesusWeek20.toets.mjs
 */
import {
  WEEK20_DAE, WEEK20_REIS, WEEK20_OPENING, WEEK20_DEELSIN, WEEK20_VOLGENDE,
  WEEK20_TRANSKRIPSIE, WEEK20_SESSIE, WEEK20_KLAAR, blokkeVirDag20,
} from './volgJesusWeek20.js'
import { WEEK19_VOLGENDE } from './volgJesusWeek19.js'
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

/* ── Die perke ── Dieselfde as Week 6 tot 19: sonder 'n opname staan die hele
   week se onderrig GESKREWE, dus 210. Vyf inhoudsblokke en twee antwoorde het
   nie geskuif nie. */
const MAKS_TEKS = 210
const MAKS_BLOKKE = 5
const MAKS_ANTWOORDE = 2
/* Dag 1 se boodskap, soos Dewald dit gestuur het. */
const WOORDE_DAG1 = 469

console.log('\n── Vyf dae, en elkeen het n naam ──\n')
{
  is('vyf dae', WEEK20_DAE.length, 5)
  is('genommer 1 tot 5', WEEK20_DAE.map(d => d.n), [1, 2, 3, 4, 5])
  for (const d of WEEK20_DAE) {
    waar(`dag ${d.n} het n titel`, d.titel && d.titel.length > 3)
    waar(`dag ${d.n} het n merk`, d.merk && d.merk.length > 2)
    waar(`dag ${d.n} het n knoppie`, d.knop && d.knop.length > 3)
    waar(`dag ${d.n} het n klaar-kop`, d.klaarKop && d.klaarKop.length > 3)
    waar(`dag ${d.n} het n klaar-sin`, d.klaarLyf && d.klaarLyf.length > 10)
  }
  is('Dag 5 se knoppie voltooi die week', WEEK20_DAE[4].knop, 'VOLTOOI WEEK 20')
  is('en die klaar-kop se dit', WEEK20_DAE[4].klaarKop, 'WEEK 20 KLAAR.')
  is('Dewald se dag-opskrifte', WEEK20_DAE.map(d => d.titel.toUpperCase()), [
    'TWAALF JAAR EN NIKS HET BETER GEWORD NIE',
    'WANNEER JY MOEG WORD OM TE HOOP',
    'WANNEER ANDER ANTWOORDE KRY EN JY NOG WAG',
    'JY IS STEEDS GOD SE KIND',
    'HOU AAN OM NA JESUS TOE TE KOM',
  ])
}

console.log('\n── Die perke: dit mag nie soos huiswerk voel nie ──\n')
{
  for (const d of WEEK20_DAE) {
    const EKSTRA = ['wallpaper', 'groepbrug']
    const inhoud = d.blokke.filter(b => !EKSTRA.includes(b.soort))
    waar(`dag ${d.n} het hoogstens ${MAKS_BLOKKE} blokke (${inhoud.length})`, inhoud.length <= MAKS_BLOKKE)
    const antwoorde = d.blokke.filter(b => b.soort === 'vraag' || b.soort === 'kies').length
    waar(`dag ${d.n} vra hoogstens ${MAKS_ANTWOORDE} antwoorde (${antwoorde})`, antwoorde <= MAKS_ANTWOORDE)
    for (const b of d.blokke.filter(b => b.soort === 'teks')) {
      const woorde = b.lyf.trim().split(/\s+/).length
      waar(`dag ${d.n} se teksblok is hoogstens ${MAKS_TEKS} woorde (${woorde})`, woorde <= MAKS_TEKS)
    }
  }
  for (const d of WEEK20_DAE.slice(0, 4)) {
    is(`dag ${d.n} het presies een vraag`, d.blokke.filter(b => b.soort === 'vraag').length, 1)
  }
  /* Dag 5: KYK TERUG WYS die Dag 1-antwoord; daar is niks om te skryf nie. */
  is('Dag 5 het geen skryfkassie', WEEK20_DAE[4].blokke.filter(b => b.soort === 'vraag').length, 0)
}

console.log('\n── Elke dag sluit met n gebed ──\n')
{
  const d1 = WEEK20_DAE[0]
  is('dag 1 het geen aparte gebed-blok', d1.blokke.filter(b => b.soort === 'gebed').length, 0)
  const bood = d1.blokke.find(b => b.soort === 'boodskap')
  waar('want die boodskap eindig met die gebed',
       /Vader, U weet hoe lank ek reeds swaarkry.*selfs terwyl ek nog op ’n antwoord wag\. Amen\.$/s.test(bood.lyf.trim()))
  for (const d of WEEK20_DAE.slice(1)) {
    const gebed = d.blokke.filter(b => b.soort === 'gebed')
    is(`dag ${d.n} het presies een gebed`, gebed.length, 1)
    waar(`dag ${d.n} se gebed eindig met Amen`, /Amen\.?$/.test(gebed[0].lyf.trim()))
  }
}

console.log('\n── Elke Skrifgedeelte maak die Bybel oop ──\n')
{
  const skrifte = []
  for (const d of WEEK20_DAE) {
    const lees = d.blokke.filter(b => b.soort === 'lees')
    is(`dag ${d.n} het presies een LEES-blok`, lees.length, 1)
    const s = lees[0].skrif
    skrifte.push(s)
    waar(`dag ${d.n}: "${s}" ontleed`, !!ontleedVerwysing(s))
    /* Dewald se LEES EERS dra net die verwysing; sy woorde staan onder 'n eie opskrif. */
    is(`dag ${d.n} se LEES-blok versin geen reel nie`, lees[0].lyf, undefined)
    is(`dag ${d.n}: die LEES staan eerste`, d.blokke[0].soort, 'lees')
  }
  is('al vyf gedeeltes verskil', new Set(skrifte).size, 5)
  is('Dewald se gedeeltes', skrifte, ['Markus 5:25–34', 'Psalm 13:1–6', 'Markus 5:35–43', 'Romeine 8:15–17', 'Hebreërs 4:14–16'])
  is('Dag 1 se gedeelte is tien verse', ontleedVerwysing(skrifte[0]).map(s => [s.hoofstuk, s.van, s.tot]), [[5, 25, 34]])
}

console.log('\n── Dag 2 tot 5 se teks dra Dewald se eie opskrif ──\n')
{
  const koppe = WEEK20_DAE.slice(1).map(d => d.blokke.find(b => b.soort === 'teks').kop)
  is('die vier opskrifte', koppe, ['WEES EERLIK MET GOD', 'GOD HET JOU NIE VERGEET NIE', 'ONTHOU AAN WIE JY BEHOORT', 'KOM MET VERTROUE NA GOD TOE'])
  const slot = WEEK20_DAE.slice(1).map(d => d.blokke.find(b => b.soort === 'teks').lyf.split('\n\n').at(-1))
  is('elkeen eindig by sy hoofletter-sin', slot, [
    'JY HOEF NIE VOOR GOD VOOR TE GEE DAT DIT MET JOU GOED GAAN NIE.',
    'GOD SE GOEDHEID TEENOOR IEMAND ANDERS BETEKEN NIE DAT HY VAN JOU VERGEET HET NIE.',
    'JY IS NIE MINDER KOSBAAR VIR GOD OMDAT JOU LEWE MOEILIK GEWORD HET NIE.',
    'JOU GELOOF WORD NIE GEMEET AAN HOE VINNIG JOU OMSTANDIGHEDE VERANDER NIE.',
  ])
  is('die vrae is Dewald s\'n', WEEK20_DAE.slice(0, 4).map(d => d.blokke.find(b => b.soort === 'vraag').lyf), [
    'Waarmee sukkel jy al so lank dat jy dit moeilik vind om aan te hou hoop?',
    'Wat lê vandag swaar op jou hart waaroor jy met God wil praat?',
    'Vind jy dit moeilik wanneer ander mense ontvang waarvoor jy ook al lank bid?',
    'Het jou swaarkry verander hoe jy na jouself kyk?',
  ])
}

console.log('\n── GEEN STEMBOODSKAP: die boodskap word GELEES ──\n')
{
  for (const d of WEEK20_DAE) {
    is(`dag ${d.n} het geen stem-blok`, d.blokke.some(b => b.soort === 'stem'), false)
  }
  is('en geen transkripsie', WEEK20_TRANSKRIPSIE, '')
  const b = WEEK20_DAE[0].blokke.find(x => x.soort === 'boodskap')
  waar('Dag 1 dra n boodskap-blok', !!b)
  is('met die opskrif', b.kop, 'LEES VANDAG SE BOODSKAP')
  const soorte = WEEK20_DAE[0].blokke.map(x => x.soort)
  waar('die boodskap volg op die lees', soorte.indexOf('boodskap') > soorte.indexOf('lees'))
  for (const d of WEEK20_DAE.slice(1)) {
    is(`dag ${d.n} het geen boodskap-blok`, d.blokke.some(x => x.soort === 'boodskap'), false)
  }
}

console.log('\n── Dag 1 se boodskap is Dewald s\'n, woord vir woord ──\n')
{
  const b = WEEK20_DAE[0].blokke.find(x => x.soort === 'boodskap').lyf
  waar('die begin', b.startsWith('Vir twaalf jaar lank het hierdie vrou aanhoudend gebloei. Sy het hulp by baie dokters gesoek en alles uitgegee wat sy gehad het.'))
  for (const t of [
    'Volgens die wet in Levitikus 15 is sy weens haar toestand as onrein beskou.',
    'En onmiddellik hou die bloeding op.',
    'Later lees ons dat Jaïrus se dogtertjie twaalf jaar oud was.\n\nDink daaroor.',
    'En Jesus het tyd vir albei.',
    'IEMAND ANDERS SE NOOD MAAK JOUNE NIE MINDER BELANGRIK VIR JESUS NIE.',
    '“Dogter.”',
    'Hy sien ’n mens wat vir Hom kosbaar is.',
    'VIR JESUS IS JY NIE NET NOG ’N PROBLEEM IN ’N SKARE NIE.',
    'moenie die lengte van jou lyding as bewys sien dat God jou vergeet het nie.',
    'JOU PROBLEEM MAG DIE EERSTE DING WEES WAT MENSE VAN JOU RAAKSIEN, MAAR DIT IS NIE AL WAT JESUS IN JOU SIEN NIE.',
  ]) waar(`"${t.slice(0, 40)}…"`, b.includes(t))
  is('"twaalf jaar" staan vyf keer', b.split(/twaalf jaar/i).length - 1, 5)
  waar('die einde', b.endsWith('Herinner my dat ek U geliefde kind is, selfs terwyl ek nog op ’n antwoord wag. Amen.'))
  is('woordtelling soos hy dit gestuur het', b.trim().split(/\s+/).length, WOORDE_DAG1)
  is('paragrawe soos hy dit gestuur het', b.split('\n\n').length, 25)
  waar('geen drie newlines agtermekaar', !/\n\n\n/.test(b))
  waar("geen reguit apostrof in 'n (sy teks gebruik ’)", !/(^|\s)'n\s/.test(b))
}

console.log('\n── Albei wallpapers is in die week ──\n')
{
  const dag1 = WEEK20_DAE[0].blokke.filter(b => b.soort === 'wallpaper')
  const dag5 = WEEK20_DAE[4].blokke.filter(b => b.soort === 'wallpaper')
  is('Dag 1 sluit met n wallpaper', dag1.length, 1)
  is('uit wallpaperDag1', dag1[0].bronVeld, 'wallpaperDag1')
  is('Dag 5 sluit die week af met een', dag5.length, 1)
  is('uit wallpaper', dag5[0].bronVeld, 'wallpaper')
  const almal = WEEK20_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'wallpaper')
  is('presies twee in die hele week', almal.length, 2)
  is('en die wallpaper is die LAASTE ding op Dag 1', WEEK20_DAE[0].blokke.at(-1).soort, 'wallpaper')
  is('en op Dag 5', WEEK20_DAE[4].blokke.at(-1).soort, 'wallpaper')
}

console.log('\n── KYK TERUG wys die Dag 1-antwoord ──\n')
{
  const ids = WEEK20_DAE.flatMap(d => d.blokke).filter(b => b.id).map(b => b.id)
  is('geen duplikaat', new Set(ids).size, ids.length)
  is('en daar is vier', ids.length, 4)
  for (const id of ids) waar(`"${id}" is n bruikbare id`, /^[a-z][a-z0-9]*$/.test(id))
  const dag5 = WEEK20_DAE[4].blokke
  const kyk = dag5.find(b => b.soort === 'terugblik')
  waar('Dag 5 het n terugblik', !!kyk)
  is('en dit wys Dag 1 se vraag', kyk.bronId, WEEK20_DAE[0].blokke.find(b => b.soort === 'vraag').id)
  waar('met Dewald se sin', kyk.kop.includes('KYK TERUG') && kyk.kop.includes('AAN DIE BEGIN VAN DIE WEEK HET JY NEERGESKRYF WAARMEE JY AL LANK SUKKEL'))
  const stap = dag5.find(b => b.kop === 'JOU VOLGENDE STAP')
  is('JOU VOLGENDE STAP is n teksblok (n opdrag)', stap && stap.soort, 'teks')
  waar('en dit staan NA KYK TERUG', dag5.indexOf(stap) > dag5.indexOf(kyk))
  is('Dewald se woorde', stap.lyf, 'Praat vandag weer met God oor dit waarmee jy sukkel. Vertrou Hom daarmee, selfs wanneer jy nog nie weet hoe dinge gaan uitwerk nie.')
  is('daar is geen keuse-blok nie', WEEK20_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'kies').length, 0)
}

console.log('\n── Die reis aan die einde wys net wat gevra is ──\n')
{
  const geskryf = new Set(WEEK20_DAE.flatMap(d => d.blokke).filter(b => b.soort === 'vraag').map(b => b.id))
  for (const r of WEEK20_REIS) {
    waar(`"${r.id}" is werklik n skryfvraag in die week`, geskryf.has(r.id))
    waar(`"${r.id}" het n kop`, r.kop && r.kop.length > 20)
  }
  is('drie stappe', WEEK20_REIS.length, 3)
  is('dit begin by Dag 1', WEEK20_REIS[0].id, 'sukkel1')
}

console.log('\n── Die opening is kort ──\n')
{
  waar('maar dit is nie n les nie', WEEK20_OPENING.trim().split(/\s+/).length <= 120)
  waar('dit is Dewald se BEGIN VAN DIE WEEK', /^Wanneer jy lank swaarkry, kan dit moeilik word om aan te hou hoop\..*twaalf jaar lank gely het\.$/.test(WEEK20_OPENING))
  is('en die admin se openingskerm is dieselfde teks', WEKE[20].openingskerm, WEEK20_OPENING)
}

console.log('\n── Die register ken Week 20 ──\n')
{
  is('hetDae(20)', hetDae(20), true)
  is('die dae', weekDae(20), WEEK20_DAE)
  is('die reis', weekReis(20), WEEK20_REIS)
  is('die opening', weekOpening(20), WEEK20_OPENING)
  is('die deelsin', weekDeelsin(20), WEEK20_DEELSIN)
  is('die transkripsie', weekTranskripsie(20), WEEK20_TRANSKRIPSIE)
  is('die sessie', weekSessie(20), WEEK20_SESSIE)
  is('die klaar-skerm', weekKlaar(20), WEEK20_KLAAR)
  is('blokkeVir stem ooreen', blokkeVir(20, 3), blokkeVirDag20(3))
  is('n dag wat nie bestaan nie gee niks', blokkeVirDag20(9), [])
  is('maar nie week 21 nie', hetDae(21), false)
}

console.log('\n── Week 19 wys nou NA Week 20, en die titel stem ──\n')
{
  waar('WEEK19_VOLGENDE bestaan', !!WEEK19_VOLGENDE)
  is('en dit wys na week 20', WEEK19_VOLGENDE.week, 20)
  is('die register gee dieselfde', weekVolgende(19), WEEK19_VOLGENDE)
  is('die titel is Week 20 se egte titel', WEEK19_VOLGENDE.titel, WEKE[20].titel)
}

console.log('\n── En Week 20 loop nog nie verder nie ──\n')
{
  is('WEEK20_VOLGENDE is null', WEEK20_VOLGENDE, null)
  is('en die register gee ook null', weekVolgende(20), null)
}

console.log('\n── Die klaar-skerm praat oor HIERDIE week ──\n')
{
  const k = weekKlaar(20)
  is('Dewald se opskrif', k.kop, 'JESUS SIEN JOU')
  waar('dit is nie Week 19 se slot nie', weekKlaar(19).kop !== k.kop)
  waar('dit eindig by Dewald se slotsin', /selfs wanneer jou omstandighede nog nie verander het nie\.$/.test(k.lyf))
}

console.log('\n── Die week se rekord kan PUBLISEER, SONDER n opname ──\n')
{
  const w = { ...WEKE[20] }
  const kontroles = { teks: true, konteks: true, jesus: true, toepassing: true, grens: true }
  is('weeknommer 20', w.weeknommer, 20)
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
  const w = WEKE[20]
  for (let i = 0; i < 5; i++) is(`dag ${i + 1}`, w[`dag${i + 1}Titel`], WEEK20_DAE[i].titel)
  is('die week se titel is Dag 1 s\'n', w.titel, WEEK20_DAE[0].titel)
  is('môre se teaser noem Dag 2', w.moreTeaser, 'Môre: ' + WEEK20_DAE[1].titel)
  waar(`"${w.primereSkrif}" ontleed`, !!ontleedVerwysing(w.primereSkrif))
  is('kernwaarheid en weekKern is dieselfde sin', w.kernwaarheid, w.weekKern)
  is('Dewald se kernwaarheid', w.kernwaarheid, 'VIR JESUS IS JY NIE NET NOG ’N PROBLEEM IN ’N SKARE NIE.')
  is('die private vraag is Dewald s\'n', w.privaatRefleksie, 'Het die dinge waarmee ek al lank sukkel, verander hoe ek oor God se liefde vir my dink?')
  waar('die groepleier: die drie waarhede', /Jesus sien elke mens tussen die skare raak\.\nHy neem die vrou se nood ernstig op.*\nHy spreek haar as “Dogter” aan\.$/s.test(w.fasiliteerderHoofpunt))
  waar('die grens: geen "genoeg geloof"-formule', /Moenie hierdie verhaal gebruik om mense te leer dat almal wat genoeg geloof het, onmiddellik genees sal word nie\./.test(w.fasiliteerderGrens))
  waar('en siekte is nie haar sonde nie', /Dit beteken nie dat haar siekte die gevolg van haar eie sonde was nie\./.test(w.fasiliteerderGrens))
}

console.log('\n── Die groepsessie ──\n')
{
  is('vier vrae', WEEK20_SESSIE.vrae.length, 4)
  for (const v of WEEK20_SESSIE.vrae) {
    waar(`"${v.slice(0, 30)}…" is n vraag`, v.includes('?'))
    waar(`"${v.slice(0, 30)}…" pas op n kaart (${v.length})`, v.length <= 200)
  }
  waar('n gebed', /Amen\.?$/.test(WEEK20_SESSIE.gebed.trim()))
  is('en dit is die admin se weekgebed', WEKE[20].gebed, WEEK20_SESSIE.gebed)
  for (let i = 0; i < 4; i++) is(`groepvraag ${i + 1} stem`, WEKE[20][`groepVraag${i + 1}`], WEEK20_SESSIE.vrae[i])
}

console.log('\n── Die deelsin ──\n')
{
  waar('dit pas in n boodskap', WEEK20_DEELSIN.length <= 220)
  is('Dewald se sin', WEEK20_DEELSIN.toUpperCase(), 'JOU OMSTANDIGHEDE BEPAAL NIE HOEVEEL GOD JOU LIEFHET NIE.')
  is('en dit stem met die admin se eenSin', WEKE[20].eenSin, WEEK20_DEELSIN)
}

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
