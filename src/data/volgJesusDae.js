/* ── Watter weke 'n DAG-PAD het ──
 *
 * Week 1 se vorm — een blad per dag, 'n paar blokke, een knoppie onderaan — was
 * vir week 1 alleen gebou. In VolgJesusLewe het letterlik gestaan:
 *
 *     week 1 → die nuwe skerm, alles anders → die ou skerm
 *
 * Die ou skerm is die een wat soos huiswerk gevoel het: lees → klik → lees →
 * klik. Week 2 sou dus heeltemal anders gelyk het as Week 1, en niemand sou
 * verstaan hoekom nie.
 *
 * Hierdie leer is die register. 'n Week kom hier by en kry dieselfde pad. Dit
 * is die enigste plek wat verander wanneer Week 3 kom.
 *
 * ── Waarom die inhoud in KODE staan en nie in die admin nie ──
 *
 * 'n Dag is nie 'n paar velde nie — dit is 'n RY BLOKKE met soorte: lees, stem,
 * teks, groot, vraag, kies, gebed, terugblik, wallpaper, groepbrug. 'n Admin
 * wat dit kan bou, is 'n bladsybouer, en 'n bladsybouer is 'n projek op sy eie.
 *
 * Wat die admin WEL doen, is die dinge wat per week verander en wat 'n mens
 * self moet kan oplaai: die stemboodskap, die twee wallpapers, en die week se
 * plat velde vir die publiseer-hek.
 */
import {
  WEEK1_DAE, WEEK1_REIS, WEEK1_OPENING, WEEK1_DEELSIN, WEEK1_VOLGENDE,
  WEEK1_TRANSKRIPSIE, WEEK1_SESSIE,
} from './volgJesusWeek1.js'
import {
  WEEK2_DAE, WEEK2_REIS, WEEK2_OPENING, WEEK2_DEELSIN, WEEK2_VOLGENDE,
  WEEK2_TRANSKRIPSIE, WEEK2_SESSIE,
} from './volgJesusWeek2.js'
import {
  WEEK3_DAE, WEEK3_REIS, WEEK3_OPENING, WEEK3_DEELSIN, WEEK3_VOLGENDE,
  WEEK3_TRANSKRIPSIE, WEEK3_SESSIE,
} from './volgJesusWeek3.js'
import {
  WEEK4_DAE, WEEK4_REIS, WEEK4_OPENING, WEEK4_DEELSIN, WEEK4_VOLGENDE,
  WEEK4_TRANSKRIPSIE, WEEK4_SESSIE, WEEK4_KLAAR,
} from './volgJesusWeek4.js'
import {
  WEEK5_DAE, WEEK5_REIS, WEEK5_OPENING, WEEK5_DEELSIN, WEEK5_VOLGENDE,
  WEEK5_TRANSKRIPSIE, WEEK5_SESSIE, WEEK5_KLAAR,
} from './volgJesusWeek5.js'
import {
  WEEK6_DAE, WEEK6_REIS, WEEK6_OPENING, WEEK6_DEELSIN, WEEK6_VOLGENDE,
  WEEK6_TRANSKRIPSIE, WEEK6_SESSIE, WEEK6_KLAAR,
} from './volgJesusWeek6.js'
import {
  WEEK7_DAE, WEEK7_REIS, WEEK7_OPENING, WEEK7_DEELSIN, WEEK7_VOLGENDE,
  WEEK7_TRANSKRIPSIE, WEEK7_SESSIE, WEEK7_KLAAR,
} from './volgJesusWeek7.js'
import {
  WEEK8_DAE, WEEK8_REIS, WEEK8_OPENING, WEEK8_DEELSIN, WEEK8_VOLGENDE,
  WEEK8_TRANSKRIPSIE, WEEK8_SESSIE, WEEK8_KLAAR,
} from './volgJesusWeek8.js'
import {
  WEEK9_DAE, WEEK9_REIS, WEEK9_OPENING, WEEK9_DEELSIN, WEEK9_VOLGENDE,
  WEEK9_TRANSKRIPSIE, WEEK9_SESSIE, WEEK9_KLAAR,
} from './volgJesusWeek9.js'
import {
  WEEK10_DAE, WEEK10_REIS, WEEK10_OPENING, WEEK10_DEELSIN, WEEK10_VOLGENDE,
  WEEK10_TRANSKRIPSIE, WEEK10_SESSIE, WEEK10_KLAAR,
} from './volgJesusWeek10.js'
import {
  WEEK11_DAE, WEEK11_REIS, WEEK11_OPENING, WEEK11_DEELSIN, WEEK11_VOLGENDE,
  WEEK11_TRANSKRIPSIE, WEEK11_SESSIE, WEEK11_KLAAR,
} from './volgJesusWeek11.js'
import {
  WEEK12_DAE, WEEK12_REIS, WEEK12_OPENING, WEEK12_DEELSIN, WEEK12_VOLGENDE,
  WEEK12_TRANSKRIPSIE, WEEK12_SESSIE, WEEK12_KLAAR,
} from './volgJesusWeek12.js'
import {
  WEEK13_DAE, WEEK13_REIS, WEEK13_OPENING, WEEK13_DEELSIN, WEEK13_VOLGENDE,
  WEEK13_TRANSKRIPSIE, WEEK13_SESSIE, WEEK13_KLAAR,
} from './volgJesusWeek13.js'
import {
  WEEK14_DAE, WEEK14_REIS, WEEK14_OPENING, WEEK14_DEELSIN, WEEK14_VOLGENDE,
  WEEK14_TRANSKRIPSIE, WEEK14_SESSIE, WEEK14_KLAAR,
} from './volgJesusWeek14.js'
import {
  WEEK15_DAE, WEEK15_REIS, WEEK15_OPENING, WEEK15_DEELSIN, WEEK15_VOLGENDE,
  WEEK15_TRANSKRIPSIE, WEEK15_SESSIE, WEEK15_KLAAR,
} from './volgJesusWeek15.js'
import {
  WEEK16_DAE, WEEK16_REIS, WEEK16_OPENING, WEEK16_DEELSIN, WEEK16_VOLGENDE,
  WEEK16_TRANSKRIPSIE, WEEK16_SESSIE, WEEK16_KLAAR,
} from './volgJesusWeek16.js'
import {
  WEEK17_DAE, WEEK17_REIS, WEEK17_OPENING, WEEK17_DEELSIN, WEEK17_VOLGENDE,
  WEEK17_TRANSKRIPSIE, WEEK17_SESSIE, WEEK17_KLAAR,
} from './volgJesusWeek17.js'
import {
  WEEK18_DAE, WEEK18_REIS, WEEK18_OPENING, WEEK18_DEELSIN, WEEK18_VOLGENDE,
  WEEK18_TRANSKRIPSIE, WEEK18_SESSIE, WEEK18_KLAAR,
} from './volgJesusWeek18.js'
import {
  WEEK19_DAE, WEEK19_REIS, WEEK19_OPENING, WEEK19_DEELSIN, WEEK19_VOLGENDE,
  WEEK19_TRANSKRIPSIE, WEEK19_SESSIE, WEEK19_KLAAR,
} from './volgJesusWeek19.js'
import {
  WEEK20_DAE, WEEK20_REIS, WEEK20_OPENING, WEEK20_DEELSIN, WEEK20_VOLGENDE,
  WEEK20_TRANSKRIPSIE, WEEK20_SESSIE, WEEK20_KLAAR,
} from './volgJesusWeek20.js'

const WEKE = {
  1: {
    dae: WEEK1_DAE,
    reis: WEEK1_REIS,
    opening: WEEK1_OPENING,
    deelsin: WEEK1_DEELSIN,
    volgende: WEEK1_VOLGENDE,
    transkripsie: WEEK1_TRANSKRIPSIE,
    sessie: WEEK1_SESSIE,
  },
  2: {
    dae: WEEK2_DAE,
    reis: WEEK2_REIS,
    opening: WEEK2_OPENING,
    deelsin: WEEK2_DEELSIN,
    volgende: WEEK2_VOLGENDE,
    transkripsie: WEEK2_TRANSKRIPSIE,
    sessie: WEEK2_SESSIE,
  },
  3: {
    dae: WEEK3_DAE,
    reis: WEEK3_REIS,
    opening: WEEK3_OPENING,
    deelsin: WEEK3_DEELSIN,
    volgende: WEEK3_VOLGENDE,
    transkripsie: WEEK3_TRANSKRIPSIE,
    sessie: WEEK3_SESSIE,
  },
  4: {
    dae: WEEK4_DAE,
    reis: WEEK4_REIS,
    opening: WEEK4_OPENING,
    deelsin: WEEK4_DEELSIN,
    volgende: WEEK4_VOLGENDE,
    transkripsie: WEEK4_TRANSKRIPSIE,
    sessie: WEEK4_SESSIE,
    klaar: WEEK4_KLAAR,
  },
  5: {
    dae: WEEK5_DAE,
    reis: WEEK5_REIS,
    opening: WEEK5_OPENING,
    deelsin: WEEK5_DEELSIN,
    volgende: WEEK5_VOLGENDE,
    /* Leeg: hierdie week het geen opname nie. Sien volgJesusWeek5.js se kop. */
    transkripsie: WEEK5_TRANSKRIPSIE,
    sessie: WEEK5_SESSIE,
    klaar: WEEK5_KLAAR,
  },
  6: {
    dae: WEEK6_DAE,
    reis: WEEK6_REIS,
    opening: WEEK6_OPENING,
    deelsin: WEEK6_DEELSIN,
    /* Wys nou na Week 7. Dit was `null` en Week 6 het op 'n doodloopstraat
       geëindig; sien die kop van volgJesusWeek6.js. */
    volgende: WEEK6_VOLGENDE,
    /* Leeg: ook hierdie week het geen opname nie. Dewald: "WEEK 6 HET GEEN
       STEMBOODSKAP OF KLANKLÊER NIE." */
    transkripsie: WEEK6_TRANSKRIPSIE,
    sessie: WEEK6_SESSIE,
    klaar: WEEK6_KLAAR,
  },
  7: {
    dae: WEEK7_DAE,
    reis: WEEK7_REIS,
    opening: WEEK7_OPENING,
    deelsin: WEEK7_DEELSIN,
    /* Wys nou na Week 8. Dit was `null` en Week 7 het op 'n doodloopstraat
       geëindig; sien die kop van volgJesusWeek7.js. */
    volgende: WEEK7_VOLGENDE,
    /* Leeg: ook hierdie week het geen opname nie. Dewald: "WEEK 7 HET GEEN
       STEMBOODSKAP OF AUDIO NIE." */
    transkripsie: WEEK7_TRANSKRIPSIE,
    sessie: WEEK7_SESSIE,
    klaar: WEEK7_KLAAR,
  },
  8: {
    dae: WEEK8_DAE,
    reis: WEEK8_REIS,
    opening: WEEK8_OPENING,
    deelsin: WEEK8_DEELSIN,
    volgende: WEEK8_VOLGENDE,
    /* Leeg: ook hierdie week het geen opname nie. Dewald: "WEEK 8 HET GEEN
       STEMBOODSKAP OF AUDIO NIE." */
    transkripsie: WEEK8_TRANSKRIPSIE,
    sessie: WEEK8_SESSIE,
    klaar: WEEK8_KLAAR,
  },
  9: {
    dae: WEEK9_DAE,
    reis: WEEK9_REIS,
    opening: WEEK9_OPENING,
    deelsin: WEEK9_DEELSIN,
    volgende: WEEK9_VOLGENDE,
    /* Leeg: ook hierdie week het geen opname nie — die boodskap word gelees. */
    transkripsie: WEEK9_TRANSKRIPSIE,
    sessie: WEEK9_SESSIE,
    klaar: WEEK9_KLAAR,
  },
  10: {
    dae: WEEK10_DAE,
    reis: WEEK10_REIS,
    opening: WEEK10_OPENING,
    deelsin: WEEK10_DEELSIN,
    volgende: WEEK10_VOLGENDE,
    /* Leeg: Dewald: "Daar is GEEN stemnota of klank in Week 10 nie." */
    transkripsie: WEEK10_TRANSKRIPSIE,
    sessie: WEEK10_SESSIE,
    klaar: WEEK10_KLAAR,
  },
  11: {
    dae: WEEK11_DAE,
    reis: WEEK11_REIS,
    opening: WEEK11_OPENING,
    deelsin: WEEK11_DEELSIN,
    volgende: WEEK11_VOLGENDE,
    /* Leeg: Dewald: "Daar is GEEN stemnota of audio in Week 11 nie." */
    transkripsie: WEEK11_TRANSKRIPSIE,
    sessie: WEEK11_SESSIE,
    klaar: WEEK11_KLAAR,
  },
  12: {
    dae: WEEK12_DAE,
    reis: WEEK12_REIS,
    opening: WEEK12_OPENING,
    deelsin: WEEK12_DEELSIN,
    volgende: WEEK12_VOLGENDE,
    /* Leeg: Dewald: "Daar is GEEN stemnota, audio of klankspeler in Week 12 nie." */
    transkripsie: WEEK12_TRANSKRIPSIE,
    sessie: WEEK12_SESSIE,
    klaar: WEEK12_KLAAR,
  },
  13: {
    dae: WEEK13_DAE,
    reis: WEEK13_REIS,
    opening: WEEK13_OPENING,
    deelsin: WEEK13_DEELSIN,
    volgende: WEEK13_VOLGENDE,
    /* Leeg: Dewald: "Daar is GEEN stemnota, audio of klankspeler in Week 13 nie." */
    transkripsie: WEEK13_TRANSKRIPSIE,
    sessie: WEEK13_SESSIE,
    klaar: WEEK13_KLAAR,
  },
  14: {
    dae: WEEK14_DAE,
    reis: WEEK14_REIS,
    opening: WEEK14_OPENING,
    deelsin: WEEK14_DEELSIN,
    volgende: WEEK14_VOLGENDE,
    /* Leeg: Dewald: "Daar is GEEN stemnota, audio of klankspeler in Week 14 nie." */
    transkripsie: WEEK14_TRANSKRIPSIE,
    sessie: WEEK14_SESSIE,
    klaar: WEEK14_KLAAR,
  },
  15: {
    dae: WEEK15_DAE,
    reis: WEEK15_REIS,
    opening: WEEK15_OPENING,
    deelsin: WEEK15_DEELSIN,
    volgende: WEEK15_VOLGENDE,
    /* Leeg: Dewald: "Daar is GEEN stemnota, audio of klankspeler in Week 15 nie." */
    transkripsie: WEEK15_TRANSKRIPSIE,
    sessie: WEEK15_SESSIE,
    klaar: WEEK15_KLAAR,
  },
  16: {
    dae: WEEK16_DAE,
    reis: WEEK16_REIS,
    opening: WEEK16_OPENING,
    deelsin: WEEK16_DEELSIN,
    volgende: WEEK16_VOLGENDE,
    /* Leeg: Dewald: "Daar is GEEN stemnota, oudio of klankspeler in Week 16 nie." */
    transkripsie: WEEK16_TRANSKRIPSIE,
    sessie: WEEK16_SESSIE,
    klaar: WEEK16_KLAAR,
  },
  17: {
    dae: WEEK17_DAE,
    reis: WEEK17_REIS,
    opening: WEEK17_OPENING,
    deelsin: WEEK17_DEELSIN,
    volgende: WEEK17_VOLGENDE,
    /* Leeg: Dewald: "Daar is GEEN stemnota, oudio of klankspeler in Week 17 nie." */
    transkripsie: WEEK17_TRANSKRIPSIE,
    sessie: WEEK17_SESSIE,
    klaar: WEEK17_KLAAR,
  },
  18: {
    dae: WEEK18_DAE,
    reis: WEEK18_REIS,
    opening: WEEK18_OPENING,
    deelsin: WEEK18_DEELSIN,
    volgende: WEEK18_VOLGENDE,
    /* Leeg: Dewald: "Daar is GEEN stemnota, oudio of klankspeler in Week 18 nie." */
    transkripsie: WEEK18_TRANSKRIPSIE,
    sessie: WEEK18_SESSIE,
    klaar: WEEK18_KLAAR,
  },
  19: {
    dae: WEEK19_DAE,
    reis: WEEK19_REIS,
    opening: WEEK19_OPENING,
    deelsin: WEEK19_DEELSIN,
    /* Die brug na Week 20. */
    volgende: WEEK19_VOLGENDE,
    /* Leeg: Dewald: "Daar is GEEN stemnota, oudio of klankspeler in Week 19 nie." */
    transkripsie: WEEK19_TRANSKRIPSIE,
    sessie: WEEK19_SESSIE,
    klaar: WEEK19_KLAAR,
  },
  20: {
    dae: WEEK20_DAE,
    reis: WEEK20_REIS,
    opening: WEEK20_OPENING,
    deelsin: WEEK20_DEELSIN,
    /* `null` totdat Week 21 bestaan — sien die kop van volgJesusWeek20.js. */
    volgende: WEEK20_VOLGENDE,
    /* Leeg: Dewald: "Daar is geen stemnota, klankspeler, speelknoppie of tydsduur in Week 20 nie." */
    transkripsie: WEEK20_TRANSKRIPSIE,
    sessie: WEEK20_SESSIE,
    klaar: WEEK20_KLAAR,
  },
}

/* Het hierdie week 'n dag-pad? VolgJesusLewe vra dit voordat dit kies watter
   skerm om te wys. */
export function hetDae(w) {
  return !!WEKE[Number(w)]
}

/* Alles vir een week. Gee 'n LEË week terug vir 'n nommer wat ons nie ken nie —
   die skerm wys dan niks eerder as om om te val. */
const LEEG = {
  dae: [], reis: [], opening: '', deelsin: '', volgende: null, transkripsie: '',
  klaar: null,
  /* 'n Sessie sonder inhoud, nie `null` nie: die skerm hoef nie te toets of dit
     bestaan voor dit kan teken nie. */
  sessie: { titel: '', skrifte: [], vrae: [], gebed: '' },
}

export function weekDae(w)         { return (WEKE[Number(w)] || LEEG).dae }
export function weekReis(w)        { return (WEKE[Number(w)] || LEEG).reis }
export function weekOpening(w)     { return (WEKE[Number(w)] || LEEG).opening }
export function weekDeelsin(w)     { return (WEKE[Number(w)] || LEEG).deelsin }
export function weekVolgende(w)    { return (WEKE[Number(w)] || LEEG).volgende }
export function weekTranskripsie(w){ return (WEKE[Number(w)] || LEEG).transkripsie }
/* Die groepsessie volg die OOP week. Dit het op die skerm hardgekodeer gestaan
   en het Week 1 se Skrif en vrae gewys nadat Week 2 lewendig geword het. */
export function weekSessie(w)      { return (WEKE[Number(w)] || LEEG).sessie }

/* Die klaar-skerm se eie woorde. Dit was vir ELKE week Week 1 s'n — "JY HET
   BEGIN KYK", hardgekodeer in VolgJesusStap.jsx — sodat iemand wat Week 4
   klaarmaak, Week 1 se sin gelees het. 'n Week wat niks gee nie, kry `null` en
   die skerm val terug op daardie ou woorde; weke 1 tot 3 lyk dus presies soos
   hulle altyd gelyk het. */
export function weekKlaar(w)       { return (WEKE[Number(w)] || LEEG).klaar || null }

/* Die blokke vir een dag van een week. */
export function blokkeVir(w, n) {
  const dag = weekDae(w).find(d => d.n === Number(n))
  return dag ? dag.blokke : []
}

export function dagVir(w, n) {
  return weekDae(w).find(d => d.n === Number(n)) || null
}
