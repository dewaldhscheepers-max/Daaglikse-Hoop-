/* ────────────────────────────────────────────────────────────
   VOLG JESUS — WEEK 19: "VYF BRODE. TWEE VISSE. DUISENDE MENSE."

   Dewald het die week op 20 Desember 2026 voluit gestuur. Dit is 'n NUWE week:
   daar was geen Week 19 voor hierdie een nie (die les van Week 8: kyk eers —
   sien CLAUDE.md).

   Dag 1 se boodskap staan hier PRESIES soos hy dit gegee het: *"Gebruik
   Dewald se Dag 1-boodskap presies soos dit hierbo staan. Moenie: enige woord
   verander nie; dit verkort nie; dit herskryf nie; taalversorging daarop doen
   nie; sinne byvoeg nie; of sinne uitlaat nie."* Sy woorde op Dag 2 tot 5
   staan ook so.

   ── GEEN STEMBOODSKAP ──

   *"Daar is GEEN stemnota, oudio of klankspeler in Week 19 nie."* Dag 1 se
   hoofboodskap is dus 'n `boodskap`-blok, oop en nie toegevou nie, en
   `geskreweBoodskap: true` op die plat rekord.

   ── DIE PERKE ──

   Dieselfde vorm as Week 18:

     · Dag 1: LEES, die boodskap (wat met die gebed eindig), die vraag;
     · Dag 2–4: LEES, die teks, die vraag, die gebed;
     · Dag 5: LEES, die teks, KYK TERUG, JOU VOLGENDE STAP, die gebed.

   Dag 5 het in Dewald se teks geen eie VRAAG nie. KYK TERUG eindig dus met sy
   "PRIVATE VRAAG" en is die dag se enigste skryfkassie, soos Week 12 tot 18 s'n.

   ── DIE AANHALINGS ──

   Al die gedeeltes is teen die egte public/gab/ nagegaan en bestaan. Dewald se
   aanhalings bly syne. Die GAB lees anders: "Waarvandaan sal ons brood koop,
   dat hierdie mag eet?" (6:5) en "maar wat is hulle onder so baie?" (6:9).

   ── DIE TWEE WALLPAPERS ──

   Dewald laai hulle self op. `wallpaperDag1` sluit Dag 1 af, `wallpaper` sluit
   die week af op Dag 5.
   ──────────────────────────────────────────────────────────── */

/* ── Die openingsblad — Dewald se "BEGIN VAN DIE WEEK" ── */
export const WEEK19_OPENING =
  'Die behoefte is groot.\n\n'
  + 'Wat hulle het, lyk klein.\n\n'
  + 'Maar Jesus weet reeds wat Hy gaan doen.'

/* ── Dag 1 se hoofboodskap ──
 *
 * Dewald: "Gebruik Dewald se Dag 1-boodskap presies soos dit hierbo staan."
 * Die opskrif en die verwysing staan reeds bo die blok (die dag se titel en
 * die LEES-blok), dus begin die boodskap by sy eerste sin. */
const DAG1_BOODSKAP = `Jesus kyk op en sien ’n groot skare na Hom toe kom.

Duisende mense.

Toe vra Hy vir Filippus:

“Waar sal ons brood koop sodat hierdie mense kan eet?”

Maar Johannes vertel ons iets wat Filippus nie op daardie oomblik geweet het nie:

Jesus het reeds geweet wat Hy gaan doen.

Filippus sien ’n probleem wat te groot is.

Jesus sien dieselfde skare, maar Hy is nie paniekerig nie.

Filippus begin bereken.

Selfs ’n groot bedrag geld sou nie genoeg wees om vir almal kos te gee nie.

Sy somme was nie noodwendig verkeerd nie.

Die behoefte was groter as wat hulle self kon hanteer.

Maar Filippus het net bereken wat hulle kon doen.

JY KAN DIE PROBLEEM REG BEREKEN EN STEEDS VERGEET WIE SAAM MET JOU STAAN.

Toe kom Andreas met iets.

’n Seuntjie het vyf garsbrode en twee visse.

Maar selfs Andreas vra:

“Wat is dit vir so baie mense?”

En dit is waar ons maklik vassteek.

Ons kyk na die grootte van die behoefte.

Dan kyk ons na wat ons het.

En ons besluit:

“Dit is te min.”

Te min geld.

Te min tyd.

Te min krag.

Te min ervaring.

Maar Jesus kyk nie met minagting na wat klein lyk nie.

Hy neem die brood.

Hy dank God daarvoor.

En Hy deel dit uit.

Die mense eet.

Johannes sê hulle kry soveel as wat hulle wou hê.

En toe almal klaar geëet het, word die oorskiet opgetel.

Twaalf mandjies vol.

Die verhaal begin met:

“Wat is dit vir so baie mense?”

En dit eindig met oorskiet.

MOENIE SO VAS KYK NA WAT JY NIE HET NIE DAT JY NIE MEER SIEN WAT REEDS IN JOU HAND IS NIE.

Maar die diepste punt is nie die hoeveelheid brood nie.

Dit is Jesus.

DIE VERSKIL WAS NIE DIE HOEVEELHEID BROOD NIE. DIE VERSKIL WAS JESUS.

Die dissipels het gevra:

“Hoe kan dit genoeg wees?”

Jesus het reeds geweet wat Hy gaan doen.

Miskien kyk jy vandag na iets in jou lewe en dink:

“Here, dit is al wat ek het.”

Moenie net kyk na wat ontbreek nie.

Bring wat jy wel het na Jesus toe.

Jou tyd.

Jou vermoë.

Jou klein begin.

Jou gehoorsaamheid.

Jy hoef nie vandag te weet hoe alles gaan uitwerk nie.

Filippus het ook nie geweet nie.

Maar Jesus het reeds geweet wat Hy gaan doen.

Vader, vergewe my vir die kere wat ek so vas kyk na wat ek kortkom dat ek vergeet wat U reeds vir my gegee het. Help my om dit wat ek het dankbaar aan Jesus toe te vertrou en Hom te vertrou met wat ek self nie kan doen nie. Amen.`

/* ── Die vyf dae ── */

const DAG1 = [
  { soort: 'lees', merk: 'LEES EERS', skrif: 'Johannes 6:1–13' },
  { soort: 'boodskap', kop: 'LEES VANDAG SE BOODSKAP', lyf: DAG1_BOODSKAP },
  {
    soort: 'vraag', id: 'kortkom1', kop: 'VRAAG',
    lyf: 'Waar in jou lewe kyk jy tans meer na wat jy kortkom as na wat God reeds vir jou gegee het?',
    prompt: 'Skryf dit hier neer…',
  },
  /* §40: die brug na die groep kom NÁ die hoofboodskap. */
  { soort: 'groepbrug', netGroep: true },
  { soort: 'wallpaper', bronVeld: 'wallpaperDag1', kop: 'HOU DIT VOOR JOU' },
]

const DAG2 = [
  {
    soort: 'lees', merk: 'LEES EERS', skrif: 'Johannes 6:5–7',
    lyf: 'Filippus kyk na die skare en bereken wat dit gaan kos.\n\n'
       + 'Die behoefte is groter as wat hulle self kan hanteer.\n\n'
       + 'Maar Jesus weet reeds wat Hy gaan doen.',
  },
  {
    soort: 'teks',
    lyf: 'JY KAN ALLES REG BEREKEN EN STEEDS JESUS BUITE REKENING LAAT.',
  },
  {
    soort: 'vraag', id: 'bereken2', kop: 'VRAAG',
    lyf: 'Waar kyk jy net na wat jy self kan doen?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, help my om nie net na my eie vermoë te kyk nie, maar Jesus ook te vertrou. Amen.',
  },
]

const DAG3 = [
  {
    soort: 'lees', merk: 'LEES EERS', skrif: 'Johannes 6:8–9',
    lyf: '’n Seuntjie het vyf brode en twee visse.\n\n'
       + 'Andreas kyk daarna en vra:\n\n'
       + '“Wat is dit vir so baie mense?”',
  },
  {
    soort: 'teks',
    lyf: 'Dit lyk klein.\n\n'
       + 'Maar dit word na Jesus gebring.\n\n'
       + 'MOENIE VERAG WAT KLEIN LYK NIE.',
  },
  {
    soort: 'vraag', id: 'toevertrou3', kop: 'VRAAG',
    lyf: 'Wat het jy reeds wat jy aan Jesus kan toevertrou?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, help my om raak te sien wat U reeds vir my gegee het en dit aan Jesus toe te vertrou. Amen.',
  },
]

const DAG4 = [
  {
    soort: 'lees', merk: 'LEES EERS', skrif: 'Johannes 6:11',
    lyf: 'Jesus neem die brood.\n\n'
       + 'En voordat die mense geëet het, dank Hy God.',
  },
  {
    soort: 'teks',
    lyf: 'VOORDAT DAAR OORSKIET WAS, WAS DAAR DANKBAARHEID.\n\n'
       + 'Moenie wag totdat alles genoeg voel voordat jy dankbaar is nie.',
  },
  {
    soort: 'vraag', id: 'dankie4', kop: 'VRAAG',
    lyf: 'Waarvoor kan jy vandag vir God dankie sê?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, leer my om raak te sien wat U reeds gegee het en daarvoor dankbaar te wees. Amen.',
  },
]

const DAG5 = [
  {
    soort: 'lees', merk: 'LEES EERS', skrif: 'Johannes 6:12–13',
    lyf: 'Almal eet genoeg.\n\n'
       + 'Toe word die oorskiet opgetel.\n\n'
       + 'Twaalf mandjies vol.',
  },
  {
    soort: 'teks',
    lyf: 'Die verhaal begin met ’n tekort.\n\n'
       + 'Dit eindig met oorskiet.\n\n'
       + 'Maar die middelpunt van die verhaal bly Jesus.\n\n'
       + 'DIE VERSKIL WAS NIE DIE HOEVEELHEID BROOD NIE. DIE VERSKIL WAS JESUS.',
  },
  {
    /* KYK TERUG eindig met Dewald se PRIVATE VRAAG en is dus die skryfkassie —
       dieselfde vorm as Week 12 tot 18, sodat die dag by vyf blokke bly. */
    soort: 'vraag', id: 'tekort5', kop: 'KYK TERUG',
    lyf: 'Hierdie week het jy gesien:\n\n'
       + 'Filippus sien die tekort.\n\n'
       + 'Andreas sien iets wat te klein lyk.\n\n'
       + 'Jesus neem die brood.\n\n'
       + 'Hy dank God.\n\n'
       + 'En almal eet genoeg.\n\n'
       + 'Waar fokus ek tans meer op my tekort as op Jesus?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    /* 'n Opdrag, nie 'n vraag nie — daar is niks om te skryf nie. */
    soort: 'teks', kop: 'JOU VOLGENDE STAP',
    lyf: 'Kyk vandag na wat jy reeds het.\n\n'
       + 'Bring dit na Jesus toe.\n\n'
       + 'En vertrou Hom met wat jy nie self kan doen nie.',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, help my om minder vas te kyk na wat ek kortkom en meer op Jesus te vertrou. Amen.',
  },
  { soort: 'wallpaper', bronVeld: 'wallpaper', kop: 'HOU DIT VOOR JOU' },
]

export const WEEK19_DAE = [
  {
    n: 1, titel: 'Vyf brode. Twee visse. Duisende mense.', merk: 'VYF BRODE',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 1 KLAAR.',
    klaarLyf: 'Moenie so vas kyk na wat jy nie het nie dat jy nie meer sien wat reeds in jou hand is nie.',
    blokke: DAG1,
  },
  {
    n: 2, titel: 'Filippus begin bereken', merk: 'BEREKEN',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 2 KLAAR.',
    klaarLyf: 'Jy kan alles reg bereken en steeds Jesus buite rekening laat.',
    blokke: DAG2,
  },
  {
    n: 3, titel: '“Wat is dit vir so baie mense?”', merk: 'TE KLEIN',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 3 KLAAR.',
    klaarLyf: 'Moenie verag wat klein lyk nie.',
    blokke: DAG3,
  },
  {
    n: 4, titel: 'Jesus dank God', merk: 'DANKBAARHEID',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 4 KLAAR.',
    klaarLyf: 'Voordat daar oorskiet was, was daar dankbaarheid.',
    blokke: DAG4,
  },
  {
    n: 5, titel: 'Twaalf mandjies oor', merk: 'OORSKIET',
    knop: 'VOLTOOI WEEK 19', klaarKop: 'WEEK 19 KLAAR.',
    klaarLyf: 'Die verskil was nie die hoeveelheid brood nie. Die verskil was Jesus.',
    blokke: DAG5,
  },
]

/* Wat aan die einde van die week teruggewys word. Net wat werklik geskryf is. */
export const WEEK19_REIS = [
  { id: 'kortkom1',    kop: 'Aan die begin van hierdie week het jy geskryf waar jy meer kyk na wat jy kortkom:' },
  { id: 'toevertrou3', kop: 'Daarna het jy geskryf wat jy reeds het om aan Jesus toe te vertrou:' },
  { id: 'tekort5',     kop: 'En vandag het jy geskryf waar jy meer op jou tekort fokus as op Jesus:' },
]

/* Die klaar-skerm se eie woorde — Dewald se "EINDE VAN WEEK 19". */
export const WEEK19_KLAAR = {
  kop: 'KYK NA WAT JY REEDS HET',
  lyf: 'Vyf brode.\n\n'
     + 'Twee visse.\n\n'
     + 'Duisende mense.\n\n'
     + 'Wat hulle gehad het, het klein gelyk.\n\n'
     + 'Maar Jesus was daar.\n\n'
     + 'MOENIE NET VRA: “IS DIT GENOEG?” NIE. VRA OOK: “HET EK DIT AL AAN JESUS TOEVERTROU?”',
}

/* Die deelbare kaart aan die einde — Dewald se "DIE EEN SIN OM SAAM TE DRA",
   in die gewone skryfwyse van die ander weke se deelsinne. Dieselfde woorde. */
export const WEEK19_DEELSIN =
  'Jesus het reeds geweet wat Hy gaan doen.'

/* ── Die brug na Week 20 ──
 *
 * Dewald het Week 20 op 27 Desember 2026 gestuur. Die titel is Week 20 se
 * egte titel (die toets eis dit), en die lyf is sy eie "BEGIN VAN DIE WEEK". */
export const WEEK19_VOLGENDE = {
  week: 20,
  titel: 'Twaalf jaar en niks het beter geword nie',
  lyf: 'Wanneer jy lank swaarkry, kan dit moeilik word om aan te hou hoop. '
     + 'Hierdie week leer ons meer oor Jesus se hart deur die verhaal van ’n vrou wat twaalf jaar lank gely het.',
}

export function blokkeVirDag19(n) {
  const dag = WEEK19_DAE.find(d => d.n === n)
  return dag ? dag.blokke : []
}

/* Geen opname hierdie week, dus geen transkripsie nie. */
export const WEEK19_TRANSKRIPSIE = ''

/* ── Die groepsessie — Dewald se "VIR DIE GROEP" ── */
export const WEEK19_SESSIE = {
  titel: 'Vyf brode. Twee visse. Duisende mense.',
  skrifte: ['Johannes 6:1–13'],
  vrae: [
    'Wat leer Filippus se reaksie jou oor hoe ons na groot probleme kyk?',
    'Wat tref jou van die seuntjie se vyf brode en twee visse?',
    'Wat leer Jesus se dankgebed jou?',
    'Wat wys die twaalf mandjies oorskiet vir jou oor hierdie wonderwerk?',
  ],
  gebed:
    'Vader, help ons om nie so vas te kyk na wat ons kortkom dat ons vergeet wat U reeds gegee het nie. '
    + 'Leer ons om dit wat ons het aan Jesus toe te vertrou en Hom te vertrou met wat ons self nie kan doen nie. Amen.',
}
