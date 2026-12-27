/* ────────────────────────────────────────────────────────────
   VOLG JESUS — WEEK 20: "TWAALF JAAR EN NIKS HET BETER GEWORD NIE"

   Dewald het die week op 27 Desember 2026 voluit gestuur. Dit is 'n NUWE week:
   daar was geen Week 20 voor hierdie een nie (die les van Week 8: kyk eers —
   sien CLAUDE.md).

   Dag 1 se boodskap staan hier PRESIES soos hy dit gegee het: *"Gebruik
   Dewald se volledige Dag 1-boodskap presies soos dit hierbo staan. Moenie
   enige woorde verander nie. Moenie die boodskap verkort nie. Moenie sinne
   byvoeg of uitlaat nie. Moenie verdere taalversorging op Dag 1 doen nie."*
   Sy woorde op Dag 2 tot 5 staan ook so.

   ── GEEN STEMBOODSKAP ──

   *"Daar is geen stemnota, klankspeler, speelknoppie of tydsduur in Week 20
   nie."* Dag 1 se hoofboodskap is dus 'n `boodskap`-blok, oop en nie
   toegevou nie, en `geskreweBoodskap: true` op die plat rekord.

   ── DIE PERKE, EN WAAR HIERDIE WEEK VAN WEEK 19 VERSKIL ──

     · Dag 1: LEES, die boodskap (wat met die gebed eindig), die vraag;
     · Dag 2–4: LEES, die teks (met Dewald se eie opskrif), die vraag, die gebed;
     · Dag 5: LEES, die teks, KYK TERUG, JOU VOLGENDE STAP, die gebed.

   Dewald se LEES EERS dra hierdie week net die verwysing; sy woorde staan
   onder 'n eie opskrif ("WEES EERLIK MET GOD", ...), dus is dit die teksblok
   se `kop` en die LEES-blok dra geen versinde reël nie.

   KYK TERUG is hierdie keer 'n `terugblik` en NIE 'n skryfkassie nie: Dewald
   se aanwysing is *"Wys die persoon se eie antwoord van Dag 1."* Dag 5 vra
   dus niks om te skryf nie. Het sy op Dag 1 niks geskryf nie, verdwyn die
   blok — nooit 'n leë aanhaling nie.

   ── DIE TWEE WALLPAPERS ──

   Dewald laai hulle self op. `wallpaperDag1` sluit Dag 1 af, `wallpaper` sluit
   die week af op Dag 5.
   ──────────────────────────────────────────────────────────── */

/* ── Die openingsblad — Dewald se "BEGIN VAN DIE WEEK" ── */
export const WEEK20_OPENING =
  'Wanneer jy lank swaarkry, kan dit moeilik word om aan te hou hoop. '
  + 'Hierdie week leer ons meer oor Jesus se hart deur die verhaal van ’n vrou wat twaalf jaar lank gely het.'

/* ── Dag 1 se hoofboodskap ──
 *
 * Dewald: "Gebruik Dewald se volledige Dag 1-boodskap presies soos dit hierbo
 * staan." Die opskrif en die verwysing staan reeds bo die blok (die dag se
 * titel en die LEES-blok), dus begin die boodskap by sy eerste sin. */
const DAG1_BOODSKAP = `Vir twaalf jaar lank het hierdie vrou aanhoudend gebloei. Sy het hulp by baie dokters gesoek en alles uitgegee wat sy gehad het. Tog het dit net slegter met haar gegaan.

Volgens die wet in Levitikus 15 is sy weens haar toestand as onrein beskou. Haar siekte het dit dus ook moeilik gemaak om tussen ander mense te leef.

Wanneer jy lank swaarkry, raak jy soms so moeg vir teleurstelling dat jy bang word om weer te hoop.

Maar toe hierdie vrou van Jesus hoor, gaan sy deur die skare en raak aan Sy klere.

Baie mense het daardie dag teen Jesus gedruk, maar hierdie vrou het na Hom uitgereik omdat sy geglo het dat Hy haar kon genees.

En onmiddellik hou die bloeding op.

Maar wat daarna gebeur, wys vir ons iets besonders van Jesus se hart.

Jesus is op pad na Jaïrus se huis, waar sy dogtertjie op sterwe lê. Tog stop Hy vir hierdie vrou.

Later lees ons dat Jaïrus se dogtertjie twaalf jaar oud was.

Dink daaroor.

’n Pa is bang dat hy sy dogter ná twaalf jaar gaan verloor, terwyl hierdie vrou reeds twaalf jaar lank ly.

En Jesus het tyd vir albei.

IEMAND ANDERS SE NOOD MAAK JOUNE NIE MINDER BELANGRIK VIR JESUS NIE.

Die vrou was reeds genees, maar Jesus laat haar nie bloot tussen die mense verdwyn nie.

Sy val bang en bewend voor Hom neer en vertel Hom die volle waarheid.

Markus vertel ons nie eens wat haar naam was nie, maar hy vertel ons hoe Jesus haar aanspreek:

“Dogter.”

Vir twaalf jaar is sy weens haar toestand as onrein beskou. Maar toe Jesus haar aanspreek, noem Hy haar “Dogter”.

Hy sien ’n mens wat vir Hom kosbaar is. Hy erken haar geloof, bevestig haar genesing en stuur haar in vrede weg.

VIR JESUS IS JY NIE NET NOG ’N PROBLEEM IN ’N SKARE NIE.

Miskien sukkel jy ook al jare met iets. Jy is moeg daarvoor om dieselfde gebed te bid, dieselfde stryd te stry en telkens teleurgesteld te word.

Maar moenie toelaat dat dit waarmee jy al jare sukkel, jou laat vergeet hoe kosbaar jy vir God is nie.

Jy weet dalk nie wanneer jou omstandighede gaan verander nie, maar moenie die lengte van jou lyding as bewys sien dat God jou vergeet het nie.

JOU PROBLEEM MAG DIE EERSTE DING WEES WAT MENSE VAN JOU RAAKSIEN, MAAR DIT IS NIE AL WAT JESUS IN JOU SIEN NIE.

Vader, U weet hoe lank ek reeds swaarkry en hoeveel teleurstellings ek al beleef het. Help my om nie aan U liefde te twyfel omdat my omstandighede nog nie verander het nie. Gee my die moed om steeds na Jesus uit te reik. Herinner my dat ek U geliefde kind is, selfs terwyl ek nog op ’n antwoord wag. Amen.`

/* ── Die vyf dae ── */

const DAG1 = [
  { soort: 'lees', merk: 'LEES EERS', skrif: 'Markus 5:25–34' },
  { soort: 'boodskap', kop: 'LEES VANDAG SE BOODSKAP', lyf: DAG1_BOODSKAP },
  {
    soort: 'vraag', id: 'sukkel1', kop: 'VRAAG',
    lyf: 'Waarmee sukkel jy al so lank dat jy dit moeilik vind om aan te hou hoop?',
    prompt: 'Skryf dit hier neer…',
  },
  /* §40: die brug na die groep kom NÁ die hoofboodskap. */
  { soort: 'groepbrug', netGroep: true },
  { soort: 'wallpaper', bronVeld: 'wallpaperDag1', kop: 'HOU DIT VOOR JOU' },
]

const DAG2 = [
  { soort: 'lees', merk: 'LEES EERS', skrif: 'Psalm 13:1–6' },
  {
    soort: 'teks', kop: 'WEES EERLIK MET GOD',
    lyf: 'Dawid vra in hierdie psalm herhaaldelik hoe lank hy nog moet wag. Hy vertel God eerlik van sy hartseer, maar eindig sy gebed deur sy vertroue in God se liefde uit te spreek.\n\n'
       + 'Jy kan moedeloos wees en steeds op God vertrou.\n\n'
       + 'JY HOEF NIE VOOR GOD VOOR TE GEE DAT DIT MET JOU GOED GAAN NIE.',
  },
  {
    soort: 'vraag', id: 'swaar2', kop: 'VRAAG',
    lyf: 'Wat lê vandag swaar op jou hart waaroor jy met God wil praat?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, help my om eerlik met U te praat en aan U vas te hou, selfs wanneer ek moedeloos voel. Amen.',
  },
]

const DAG3 = [
  { soort: 'lees', merk: 'LEES EERS', skrif: 'Markus 5:35–43' },
  {
    soort: 'teks', kop: 'GOD HET JOU NIE VERGEET NIE',
    lyf: 'Op pad na Jaïrus se huis genees Jesus die vrou wat twaalf jaar lank gely het. Kort daarna hoor Jaïrus dat sy dogtertjie gesterf het.\n\n'
       + 'Jesus moedig hom aan om te glo en gaan saam met hom verder na sy huis toe.\n\n'
       + 'Wanneer ander mense vertel hoe God hulle gehelp het, terwyl jy nog op ’n antwoord wag, onthou:\n\n'
       + 'GOD SE GOEDHEID TEENOOR IEMAND ANDERS BETEKEN NIE DAT HY VAN JOU VERGEET HET NIE.',
  },
  {
    soort: 'vraag', id: 'ontvang3', kop: 'VRAAG',
    lyf: 'Vind jy dit moeilik wanneer ander mense ontvang waarvoor jy ook al lank bid?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, help my om saam met ander bly te wees oor U goedheid en om U steeds met my eie behoeftes te vertrou. Amen.',
  },
]

const DAG4 = [
  { soort: 'lees', merk: 'LEES EERS', skrif: 'Romeine 8:15–17' },
  {
    soort: 'teks', kop: 'ONTHOU AAN WIE JY BEHOORT',
    lyf: 'Paulus leer ons dat die Heilige Gees ons daarvan verseker dat ons God se kinders is.\n\n'
       + 'Wanneer jy lank met siekte, seer of teleurstelling sukkel, kan dit begin verander hoe jy na jouself kyk.\n\n'
       + 'Maar jou omstandighede verander nie die feit dat jy aan God behoort nie.\n\n'
       + 'JY IS NIE MINDER KOSBAAR VIR GOD OMDAT JOU LEWE MOEILIK GEWORD HET NIE.',
  },
  {
    soort: 'vraag', id: 'kyk4', kop: 'VRAAG',
    lyf: 'Het jou swaarkry verander hoe jy na jouself kyk?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, herinner my dat ek U geliefde kind is. Help my om nie my waarde aan my omstandighede te meet nie. Amen.',
  },
]

const DAG5 = [
  { soort: 'lees', merk: 'LEES EERS', skrif: 'Hebreërs 4:14–16' },
  {
    soort: 'teks', kop: 'KOM MET VERTROUE NA GOD TOE',
    lyf: 'Jesus verstaan ons swakhede. Daarom kan ons met vertroue na God toe kom om genade en hulp te ontvang wanneer ons dit nodig het.\n\n'
       + 'Jy hoef nie te wag totdat jy weer sterk voel voordat jy bid nie. Bring jou moegheid, jou vrae en jou teleurstellings na Hom toe.\n\n'
       + 'JOU GELOOF WORD NIE GEMEET AAN HOE VINNIG JOU OMSTANDIGHEDE VERANDER NIE.',
  },
  {
    /* Dewald: "Wys die persoon se eie antwoord van Dag 1." Die opskrif is sy
       sin, in die blok se hoofletters. Niks geskryf nie → die blok verdwyn. */
    soort: 'terugblik', bronId: 'sukkel1',
    kop: 'KYK TERUG · AAN DIE BEGIN VAN DIE WEEK HET JY NEERGESKRYF WAARMEE JY AL LANK SUKKEL:',
  },
  {
    /* 'n Opdrag, nie 'n vraag nie — daar is niks om te skryf nie. */
    soort: 'teks', kop: 'JOU VOLGENDE STAP',
    lyf: 'Praat vandag weer met God oor dit waarmee jy sukkel. Vertrou Hom daarmee, selfs wanneer jy nog nie weet hoe dinge gaan uitwerk nie.',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, dankie dat ek altyd na U toe kan kom. Help my om U liefde te vertrou, ook wanneer ek nog op ’n antwoord wag. Amen.',
  },
  { soort: 'wallpaper', bronVeld: 'wallpaper', kop: 'HOU DIT VOOR JOU' },
]

export const WEEK20_DAE = [
  {
    n: 1, titel: 'Twaalf jaar en niks het beter geword nie', merk: 'TWAALF JAAR',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 1 KLAAR.',
    klaarLyf: 'Vir Jesus is jy nie net nog ’n probleem in ’n skare nie.',
    blokke: DAG1,
  },
  {
    n: 2, titel: 'Wanneer jy moeg word om te hoop', merk: 'EERLIK',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 2 KLAAR.',
    klaarLyf: 'Jy hoef nie voor God voor te gee dat dit met jou goed gaan nie.',
    blokke: DAG2,
  },
  {
    n: 3, titel: 'Wanneer ander antwoorde kry en jy nog wag', merk: 'NOG WAG',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 3 KLAAR.',
    klaarLyf: 'God se goedheid teenoor iemand anders beteken nie dat Hy van jou vergeet het nie.',
    blokke: DAG3,
  },
  {
    n: 4, titel: 'Jy is steeds God se kind', merk: 'GOD SE KIND',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 4 KLAAR.',
    klaarLyf: 'Jy is nie minder kosbaar vir God omdat jou lewe moeilik geword het nie.',
    blokke: DAG4,
  },
  {
    n: 5, titel: 'Hou aan om na Jesus toe te kom', merk: 'MET VERTROUE',
    knop: 'VOLTOOI WEEK 20', klaarKop: 'WEEK 20 KLAAR.',
    klaarLyf: 'Jou geloof word nie gemeet aan hoe vinnig jou omstandighede verander nie.',
    blokke: DAG5,
  },
]

/* Wat aan die einde van die week teruggewys word. Net wat werklik geskryf is. */
export const WEEK20_REIS = [
  { id: 'sukkel1', kop: 'Aan die begin van hierdie week het jy geskryf waarmee jy al so lank sukkel:' },
  { id: 'swaar2',  kop: 'Daarna het jy geskryf wat swaar op jou hart lê:' },
  { id: 'kyk4',    kop: 'En jy het geskryf of jou swaarkry verander het hoe jy na jouself kyk:' },
]

/* Die klaar-skerm se eie woorde — Dewald se "EINDE VAN WEEK 20". */
export const WEEK20_KLAAR = {
  kop: 'JESUS SIEN JOU',
  lyf: 'Die vrou het twaalf jaar lank gely. Toe sy na Jesus toe kom, het Hy vir haar stilgehou, haar genees, na haar geluister en haar as “Dogter” aangespreek.\n\n'
     + 'Onthou dat jy vir God kosbaar bly, selfs wanneer jou omstandighede nog nie verander het nie.',
}

/* Die deelbare kaart aan die einde — Dewald se "DIE EEN SIN OM SAAM TE DRA",
   in die gewone skryfwyse van die ander weke se deelsinne. Dieselfde woorde. */
export const WEEK20_DEELSIN =
  'Jou omstandighede bepaal nie hoeveel God jou liefhet nie.'

/* ── Die brug na Week 21 ──
 *
 * `null` totdat Dewald Week 21 stuur. 'n Brug wat 'n titel VOORSPEL, is 'n
 * belofte wat ons nie kan hou nie. Sien CLAUDE.md se "Om 'n WEEK by te voeg". */
export const WEEK20_VOLGENDE = null

export function blokkeVirDag20(n) {
  const dag = WEEK20_DAE.find(d => d.n === n)
  return dag ? dag.blokke : []
}

/* Geen opname hierdie week, dus geen transkripsie nie. */
export const WEEK20_TRANSKRIPSIE = ''

/* ── Die groepsessie — Dewald se "VIR DIE GROEP" ── */
export const WEEK20_SESSIE = {
  titel: 'Twaalf jaar en niks het beter geword nie',
  skrifte: ['Markus 5:25–34'],
  vrae: [
    'Wat tref jou die meeste van die manier waarop Jesus hierdie vrou behandel?',
    'Waarom kan dit moeilik wees om God se liefde te vertrou wanneer ons lank swaarkry?',
    'Wat leer die woord “Dogter” ons oor Jesus se hart?',
    'Hoe kan ons iemand ondersteun wat moedeloos geword het?',
  ],
  gebed:
    'Vader, U weet waarmee elkeen van ons sukkel en hoe lank ons reeds wag. '
    + 'Gee ons nuwe moed en help ons om U liefde te vertrou, selfs wanneer ons omstandighede moeilik is. '
    + 'Leer ons ook om raak te sien wanneer ander mense ons ondersteuning nodig het. Amen.',
}
