/* ────────────────────────────────────────────────────────────
   VOLG JESUS — WEEK 18: "PETRUS KLIM UIT DIE BOOT"

   Dewald het die week op 12 Desember 2026 voluit gestuur. Dit is 'n NUWE week:
   daar was geen Week 18 voor hierdie een nie (die les van Week 8: kyk eers —
   sien CLAUDE.md).

   Dag 1 se boodskap staan hier PRESIES soos hy dit gegee het: *"Gebruik
   Dewald se Dag 1-boodskap presies soos dit hierbo staan. Moenie enige woord
   verander nie… of taalversorging daarop doen nie."* Sy woorde op Dag 2 tot 5
   staan ook so.

   ── GEEN STEMBOODSKAP ──

   *"Daar is GEEN stemnota, oudio of klankspeler in Week 18 nie."* Dag 1 se
   hoofboodskap is dus 'n `boodskap`-blok, oop en nie toegevou nie, en
   `geskreweBoodskap: true` op die plat rekord.

   ── DIE PERKE ──

   Dieselfde vorm as Week 17:

     · Dag 1: LEES, die boodskap (wat met die gebed eindig), die vraag;
     · Dag 2–4: LEES, die teks, die vraag, die gebed;
     · Dag 5: LEES, die teks, KYK TERUG, JOU VOLGENDE STAP, die gebed.

   Dag 5 het in Dewald se teks geen eie VRAAG nie. KYK TERUG eindig dus met sy
   "PRIVATE VRAAG" en is die dag se enigste skryfkassie, soos Week 12 tot 17 s'n.

   ── DIE AANHALINGS ──

   Al die gedeeltes is teen die egte public/gab/ nagegaan en bestaan. Dewald se
   aanhalings bly syne. Die GAB lees anders by twee: "Here, red my." (14:30,
   sonder uitroepteken) en "Waarlik, U is die Seun van God." (14:33). Dag 3 en
   Dag 4 lees nie dieselfde gedeelte nie (14:30 en 14:30–31).

   ── DIE TWEE WALLPAPERS ──

   Dewald laai hulle self op. `wallpaperDag1` sluit Dag 1 af, `wallpaper` sluit
   die week af op Dag 5.
   ──────────────────────────────────────────────────────────── */

/* ── Die openingsblad — Dewald se "BEGIN VAN DIE WEEK" ── */
export const WEEK18_OPENING =
  'Petrus sien Jesus op die water.\n\n'
  + 'Jesus sê:\n\n'
  + '“Kom.”\n\n'
  + 'Petrus klim uit.\n\n'
  + 'Hy loop.\n\n'
  + 'Toe raak sy aandag vas by die wind.\n\n'
  + 'Hy begin sink.\n\n'
  + 'En sy gebed word net:\n\n'
  + '“Here, red my!”\n\n'
  + 'Jesus steek dadelik Sy hand uit en gryp hom.'

/* ── Dag 1 se hoofboodskap ──
 *
 * Dewald: "Gebruik Dewald se Dag 1-boodskap presies soos dit hierbo staan." */
const DAG1_BOODSKAP = `Die dissipels is weer op die water.

Die wind is sterk.

Die golwe slaan teen die boot.

Toe sien hulle iemand op die water na hulle toe kom.

Hulle raak bang.

Maar Jesus sê:

“Hou moed! Dit is Ek. Moenie bang wees nie.”

Petrus antwoord:

“Here, as dit U is, beveel my om op die water na U toe te kom.”

Jesus sê net:

“Kom.”

En Petrus klim uit die boot.

Dink daaroor.

Die wind het nie opgehou waai voordat Petrus uitgeklim het nie.

Die water het nie eers kalm geword nie.

Hy klim uit omdat Jesus gesê het:

“Kom.”

GELOOF WAG NIE ALTYD DAT DIE OMSTANDIGHEDE VEILIG VOEL VOORDAT DIT JESUS GEHOORSAAM NIE.

Maar toe gebeur iets.

Petrus sien die wind.

Hy raak bang.

En hy begin sink.

Die storm was reeds daar toe hy begin loop het.

Die groot verandering was nie die storm nie.

Sy aandag het verander.

Hy het van Jesus na die wind begin kyk.

Dit gebeur maklik met ons ook.

Jy kan weet wat Jesus gesê het, maar dan begin jou aandag vassteek by alles wat verkeerd kan gaan.

Die probleem begin groter voel.

Die vrees raak harder.

En skielik voel Jesus verder weg.

TOE PETRUS MEER NA DIE WIND KYK AS NA JESUS, HET VREES OORGENEEM.

Maar hier is vir my een van die mooiste dele van die verhaal.

Petrus begin sink.

Hy het nie tyd gehad vir ’n lang gebed nie.

Hy het net geroep:

“Here, red my!”

Drie eenvoudige woorde.

En Matteus sê:

Jesus steek dadelik Sy hand uit en gryp hom.

Jesus laat hom nie eers sink om hom ’n les te leer nie.

Hy red hom.

Daarna praat Hy met Petrus oor sy twyfel.

Eers die hand.

Dan die gesprek.

WANNEER JY SINK, HOEF JOU GEBED NIE MOOI TE KLINK NIE. ROEP NA JESUS.

En moenie die grootste punt van hierdie verhaal mis nie.

Wanneer Jesus en Petrus in die boot klim, gaan die wind lê.

Die dissipels aanbid Jesus en sê:

“U is waarlik die Seun van God.”

Die verhaal gaan dus uiteindelik nie net oor Petrus se geloof nie.

Dit gaan oor Jesus.

Die Een wat oor die water loop.

Die Een wat sê:

“Kom.”

Die Een wat jou hand gryp wanneer jy sink.

En die Een voor wie die dissipels uiteindelik buig en sê:

“U is waarlik die Seun van God.”

Miskien voel jy vandag asof jy begin sink.

Moenie probeer om eers ’n perfekte gebed bymekaar te kry nie.

Roep net eerlik:

“Here, red my.”

Vader, help my om my oë op Jesus te hou wanneer die wind hard waai. Wanneer vrees my aandag oorneem en ek begin sink, help my om na Hom te roep. Dankie dat Jesus nie wag vir perfekte woorde voordat Hy hoor nie. Amen.`

/* ── Die vyf dae ── */

const DAG1 = [
  { soort: 'lees', merk: 'LEES EERS', skrif: 'Matteus 14:22–33' },
  { soort: 'boodskap', kop: 'LEES VANDAG SE BOODSKAP', lyf: DAG1_BOODSKAP },
  {
    soort: 'vraag', id: 'wind1', kop: 'VRAAG',
    lyf: 'Waar in jou lewe voel dit tans asof die wind jou aandag van Jesus af wegtrek?',
    prompt: 'Skryf dit hier neer…',
  },
  /* §40: die brug na die groep kom NÁ die hoofboodskap. */
  { soort: 'groepbrug', netGroep: true },
  { soort: 'wallpaper', bronVeld: 'wallpaperDag1', kop: 'HOU DIT VOOR JOU' },
]

const DAG2 = [
  {
    soort: 'lees', merk: 'LEES EERS', skrif: 'Matteus 14:28–29',
    lyf: 'Petrus vra Jesus om hom te roep.\n\n'
       + 'Jesus antwoord:\n\n'
       + '“Kom.”\n\n'
       + 'Petrus klim uit die boot omdat Jesus hom geroep het.',
  },
  {
    soort: 'teks',
    lyf: 'GELOOF BEGIN NIE BY ’N GROOT WAAGSTUK NIE. DIT BEGIN BY GEHOORSAAMHEID AAN JESUS.\n\n'
       + 'Petrus probeer nie homself bewys nie.\n\n'
       + 'Hy reageer op Jesus se woord.',
  },
  {
    soort: 'vraag', id: 'kom2', kop: 'VRAAG',
    lyf: 'Wat het Jesus reeds duidelik gemaak wat jy nog uitstel om te doen?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, help my om Jesus te gehoorsaam, selfs wanneer ek nog nie weet hoe alles gaan uitwerk nie. Amen.',
  },
]

const DAG3 = [
  {
    soort: 'lees', merk: 'LEES EERS', skrif: 'Matteus 14:30',
    lyf: 'Petrus sien die sterk wind.\n\n'
       + 'Hy raak bang.\n\n'
       + 'En hy begin sink.',
  },
  {
    soort: 'teks',
    lyf: 'Die wind was reeds daar.\n\n'
       + 'Maar nou kry dit sy volle aandag.\n\n'
       + 'DIE STORM HET NIE SKIELIK VERANDER NIE. PETRUS SE FOKUS HET VERANDER.\n\n'
       + 'Wanneer die wind al jou aandag kry, begin vrees maklik harder praat as geloof.',
  },
  {
    soort: 'vraag', id: 'aandag3', kop: 'VRAAG',
    lyf: 'Wat kry tans meer van jou aandag as Jesus?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, wanneer vrees my aandag oorneem, help my om weer na Jesus te kyk. Amen.',
  },
]

const DAG4 = [
  {
    soort: 'lees', merk: 'LEES EERS', skrif: 'Matteus 14:30–31',
    lyf: 'Petrus begin sink en roep:\n\n'
       + '“Here, red my!”\n\n'
       + 'Jesus steek dadelik Sy hand uit en gryp hom.',
  },
  {
    soort: 'teks',
    lyf: 'Petrus se gebed was kort.\n\n'
       + 'Maar dit was eerlik.\n\n'
       + 'JY HET NIE PERFEKTE WOORDE NODIG OM NA JESUS TE ROEP NIE.\n\n'
       + 'Wanneer jy nie weet wat om te bid nie, begin eenvoudig.\n\n'
       + '“Here, help my.”\n\n'
       + '“Here, red my.”',
  },
  {
    soort: 'vraag', id: 'roep4', kop: 'VRAAG',
    lyf: 'Wat moet jy vandag eenvoudig en eerlik vir Jesus sê?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, dankie dat ek nie perfekte woorde nodig het om na Jesus te roep nie. Help my om eerlik na Hom toe te kom. Amen.',
  },
]

const DAG5 = [
  {
    soort: 'lees', merk: 'LEES EERS', skrif: 'Matteus 14:32–33',
    lyf: 'Jesus en Petrus klim terug in die boot.\n\n'
       + 'Die wind gaan lê.\n\n'
       + 'Toe aanbid die dissipels Jesus en sê:\n\n'
       + '“U is waarlik die Seun van God.”',
  },
  {
    soort: 'teks',
    lyf: 'Die verhaal eindig nie by Petrus wat sink nie.\n\n'
       + 'Dit eindig by Jesus.\n\n'
       + 'DIE VERHAAL GAAN UITEINDELIK NIE OOR HOE DAPPER PETRUS WAS NIE, MAAR OOR WIE JESUS IS.\n\n'
       + 'Hy loop oor die water.\n\n'
       + 'Hy roep Petrus.\n\n'
       + 'Hy gryp hom wanneer hy sink.\n\n'
       + 'En die dissipels aanbid Hom.',
  },
  {
    /* KYK TERUG eindig met Dewald se PRIVATE VRAAG en is dus die skryfkassie —
       dieselfde vorm as Week 12 tot 17, sodat die dag by vyf blokke bly. */
    soort: 'vraag', id: 'vergeet5', kop: 'KYK TERUG',
    lyf: 'Hierdie week het jy gesien:\n\n'
       + 'Jesus sê: “Kom.”\n\n'
       + 'Petrus klim uit.\n\n'
       + 'Vrees neem sy aandag oor.\n\n'
       + 'Hy begin sink.\n\n'
       + 'Hy roep na Jesus.\n\n'
       + 'Jesus gryp hom.\n\n'
       + 'En die dissipels ontdek weer wie Jesus werklik is.\n\n'
       + 'Wat trek tans soveel van my aandag dat ek begin vergeet wie Jesus is?',
    prompt: 'Skryf dit hier neer…',
  },
  {
    /* 'n Opdrag, nie 'n vraag nie — daar is niks om te skryf nie. */
    soort: 'teks', kop: 'JOU VOLGENDE STAP',
    lyf: 'Wanneer vrees vandag begin oorneem, stop vir ’n oomblik.\n\n'
       + 'Noem dit eerlik.\n\n'
       + 'En bid:\n\n'
       + '“Here, help my om weer na U te kyk.”',
  },
  {
    soort: 'gebed',
    lyf: 'Vader, help my om nie so vas te kyk in wat rondom my gebeur dat ek vergeet wie Jesus is nie. '
       + 'Wanneer ek begin sink, leer my om na Hom te roep en Hom te vertrou. Amen.',
  },
  { soort: 'wallpaper', bronVeld: 'wallpaper', kop: 'HOU DIT VOOR JOU' },
]

export const WEEK18_DAE = [
  {
    n: 1, titel: 'Petrus klim uit die boot', merk: 'UIT DIE BOOT',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 1 KLAAR.',
    klaarLyf: 'Wanneer jy sink, hoef jou gebed nie mooi te klink nie. Roep na Jesus.',
    blokke: DAG1,
  },
  {
    n: 2, titel: 'Jesus sê: “Kom”', merk: 'KOM',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 2 KLAAR.',
    klaarLyf: 'Geloof begin nie by ’n groot waagstuk nie. Dit begin by gehoorsaamheid aan Jesus.',
    blokke: DAG2,
  },
  {
    n: 3, titel: 'Toe hy die wind sien', merk: 'DIE WIND',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 3 KLAAR.',
    klaarLyf: 'Die storm het nie skielik verander nie. Petrus se fokus het verander.',
    blokke: DAG3,
  },
  {
    n: 4, titel: '“Here, red my!”', merk: 'HERE, RED MY',
    knop: 'KLAAR VIR VANDAG', klaarKop: 'DAG 4 KLAAR.',
    klaarLyf: 'Jy het nie perfekte woorde nodig om na Jesus te roep nie.',
    blokke: DAG4,
  },
  {
    n: 5, titel: '“U is waarlik die Seun van God”', merk: 'DIE SEUN VAN GOD',
    knop: 'VOLTOOI WEEK 18', klaarKop: 'WEEK 18 KLAAR.',
    klaarLyf: 'Die verhaal gaan uiteindelik nie oor hoe dapper Petrus was nie, maar oor wie Jesus is.',
    blokke: DAG5,
  },
]

/* Wat aan die einde van die week teruggewys word. Net wat werklik geskryf is. */
export const WEEK18_REIS = [
  { id: 'wind1',    kop: 'Aan die begin van hierdie week het jy geskryf waar die wind jou aandag van Jesus af wegtrek:' },
  { id: 'aandag3',  kop: 'Daarna het jy geskryf wat meer van jou aandag kry as Jesus:' },
  { id: 'vergeet5', kop: 'En vandag het jy geskryf wat jou laat vergeet wie Jesus is:' },
]

/* Die klaar-skerm se eie woorde — Dewald se "EINDE VAN WEEK 18". */
export const WEEK18_KLAAR = {
  kop: 'ROEP NA JESUS',
  lyf: 'Petrus het uitgeklim.\n\n'
     + 'Hy het geloop.\n\n'
     + 'Hy het bang geword.\n\n'
     + 'Hy het gesink.\n\n'
     + 'Maar toe hy roep, het Jesus hom gegryp.\n\n'
     + 'JOU SWAKSTE OOMBLIK HOEF NIE DIE EINDE VAN DIE VERHAAL TE WEES NIE. ROEP NA JESUS.',
}

/* Die deelbare kaart aan die einde — Dewald se "DIE EEN SIN OM SAAM TE DRA",
   in die gewone skryfwyse van die ander weke se deelsinne. Dieselfde woorde. */
export const WEEK18_DEELSIN =
  'Die storm het nie skielik verander nie. Petrus se fokus het verander.'

/* ── Die brug na Week 19 ──
 *
 * Dewald het Week 19 op 20 Desember 2026 gestuur. Die woorde is sy eie
 * "BEGIN VAN DIE WEEK". */
export const WEEK18_VOLGENDE = {
  week: 19,
  titel: 'Vyf brode. Twee visse. Duisende mense.',
  lyf: 'Die behoefte is groot. Wat hulle het, lyk klein. '
     + 'Maar Jesus weet reeds wat Hy gaan doen.',
}

export function blokkeVirDag18(n) {
  const dag = WEEK18_DAE.find(d => d.n === n)
  return dag ? dag.blokke : []
}

/* Geen opname hierdie week, dus geen transkripsie nie. */
export const WEEK18_TRANSKRIPSIE = ''

/* ── Die groepsessie — Dewald se "VIR DIE GROEP" ── */
export const WEEK18_SESSIE = {
  titel: 'Petrus klim uit die boot',
  skrifte: ['Matteus 14:22–33'],
  vrae: [
    'Waarom dink jy het Petrus uit die boot geklim?',
    'Wat het verander toe Petrus na die wind begin kyk?',
    'Wat leer “Here, red my!” ons oor gebed?',
    'Waarom is dit belangrik dat die verhaal eindig met die dissipels wat Jesus aanbid?',
  ],
  gebed:
    'Vader, help ons om ons oë op Jesus te hou wanneer die wind hard waai. Wanneer vrees ons '
    + 'aandag oorneem en ons begin sink, leer ons om eerlik na Hom te roep. Dankie dat Jesus '
    + 'groter is as die storm en dat Hy ons hoor wanneer ons Hom nodig het. Amen.',
}
