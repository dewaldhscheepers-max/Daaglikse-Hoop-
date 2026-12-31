/* Watter tellers 'n VOLG JESUS-gebeurtenis mag optel.
 *
 * Dewald: "en as iemand die program doen moet dit in admin tel hoeveel mense
 * begin het en so."
 *
 * ── Waarom die KLIËNT nooit 'n veldnaam stuur nie ──
 *
 * Die versoek is oop — 'n gewone foon roep dit sonder wagwoord, presies soos
 * `api/tel-toestemming.js`. Wie 'n veldnaam mag stuur, mag enige veld op
 * daardie dokument skryf, en 'n `fieldPath` wat 'n mens self kies, is die pad
 * na `__proto__`-agtige verrassings en na 500's uit Firestore.
 *
 * Die kliënt stuur dus 'n GEBEURTENIS ('n handjievol woorde) en 'n
 * weeknommer; hierdie lêer maak die name. Kom daar iets onbekends in, gebeur
 * daar niks.
 *
 * ── Wat NIE gestoor word nie ──
 *
 * Geen naam, geen e-pos, geen toestel-id, geen IP, geen tydstempel per mens.
 * Heelgetalle op EEN dokument. 'n Mens kan uit hierdie data onmoontlik
 * agterkom wie wie is, want daar is niks om aan iemand te koppel nie. Wat die
 * mens self in die program tik — sy refleksies, sy hartsantwoorde — verlaat
 * nooit sy toestel nie, en niks daarvan raak hierdie lêer nie.
 *
 * ── Waarom die veldname geen koppeltekens het nie ──
 *
 * `w1dag3`, nie `w1-dag-3`. 'n Firestore-`fieldPath` met 'n koppelteken moet
 * aangehaal word, en 'n veld wat soms aangehaal is en soms nie, is 'n veld
 * wat op een pad stil misluk.
 *
 * Suiwer, sodat plain node dit kan toets sonder om aan Firestore te raak.
 */

/* Die vier dinge wat 'n mens in die program doen. Meer as dit is 'n
   dopgehou-app, nie 'n dissipelskapprogram nie. */
const GEBEURE = ['oop', 'doen', 'begin', 'dag', 'weekKlaar']

/* ── Die 52 DAE (31 Desember 2026) ──
 *
 * Die nuwe program het sy EIE velde, met 'n `d52`-voorvoegsel. Die ou
 * velde (`begin`, `w10dag3`, `weekKlaar` …) bly presies soos hulle is: hulle
 * is die geskiedenis, en niks skryf weer daarin nie.
 *
 *   d52begin      'n toestel het die nuwe program BEGIN sonder ou vordering
 *   d52dag<n>     'n toestel het Dag n klaar (een keer per toestel per dag)
 *   d52klaarDae   die som van al die d52dag<n>
 *   d52voltooi    'n toestel het al 52 klaar
 *   d52gemigreer  'n toestel se ou voltooide weke het dae geword
 *
 * 'd52migreer' dra 'n LYS dae in een versoek: 'n foon wat by week 20 was, stuur
 * een POST, nie twintig nie. Dit is nie 'n "begin" nie — die opdrag: "moet nie
 * vals nuwe 'begin'-gebeurtenisse genereer nie." */
const GEBEURE_52 = ['d52begin', 'd52dag', 'd52voltooi', 'd52migreer']

/* Die totale langs die per-week getalle. Die admin lees die groot prentjie
   hieruit sonder om 52 velde op te tel. */
const TOTAAL = { oop: 'oop', doen: 'doen', begin: 'begin', dag: 'dagKlaar', weekKlaar: 'weekKlaar' }

function heelIn(waarde, van, tot) {
  const n = Number(waarde)
  return Number.isInteger(n) && n >= van && n <= tot ? n : null
}

/* Gee die lys `fieldPath`s wat met 1 opgetel moet word — of 'n leë lys.
   'n Leë lys beteken die versoek word geweier voordat Firestore geraak word. */
function velde(lyf) {
  if (!lyf || typeof lyf !== 'object') return []
  const ding = lyf.ding
  if (!GEBEURE.includes(ding)) return []

  const uit = [TOTAAL[ding]]

  /* `oop` is die kaart op Luister. Dit hoort by geen week nie — dit is die
     mens wat kyk wat dit is.

     `doen` is die mens wat GEKIES het: alleen of saam. Dit is die enigste
     getal wat "hoeveel mense doen die program" beteken, en dit hoort ook by
     geen week nie.

     Let op hoe dit van `begin` verskil. `begin` tel WEEK-BEGINNE: dieselfde
     mens tel weer wanneer hy Week 2 oopmaak, want sy toestel-merkie dra die
     weeknommer. Vir 'n mens-telling sou dit stadig opblaas, en dit is presies
     die soort getal wat later soos 'n feit aangehaal word terwyl dit dit nie
     is nie. */
  if (ding === 'oop' || ding === 'doen') return uit

  const w = heelIn(lyf.week, 1, 52)
  if (w === null) return []

  if (ding === 'begin')     uit.push(`w${w}begin`)
  if (ding === 'weekKlaar') uit.push(`w${w}klaar`)
  if (ding === 'dag') {
    const d = heelIn(lyf.dag, 1, 5)
    if (d === null) return []
    uit.push(`w${w}dag${d}`)
  }
  return uit
}

/* Gee [{ pad, n }] — hoeveel elke veld opgetel moet word. Vir die ou
   gebeure is dit velde() met n = 1, presies soos altyd. */
function toenames(lyf) {
  if (!lyf || typeof lyf !== 'object') return []
  const ding = lyf.ding
  if (GEBEURE.includes(ding)) return velde(lyf).map(pad => ({ pad, n: 1 }))
  if (!GEBEURE_52.includes(ding)) return []
  if (ding === 'd52begin') return [{ pad: 'd52begin', n: 1 }]
  if (ding === 'd52voltooi') return [{ pad: 'd52voltooi', n: 1 }]
  if (ding === 'd52dag') {
    const d = heelIn(lyf.dag, 1, 52)
    return d === null ? [] : [{ pad: 'd52klaarDae', n: 1 }, { pad: `d52dag${d}`, n: 1 }]
  }
  /* d52migreer */
  if (!Array.isArray(lyf.dae) || lyf.dae.length > 52) return []
  const dae = [...new Set(lyf.dae.map(x => heelIn(x, 1, 52)))]
  if (!dae.length || dae.includes(null)) return []
  return [
    { pad: 'd52gemigreer', n: 1 },
    { pad: 'd52klaarDae', n: dae.length },
    ...dae.sort((a, b) => a - b).map(d => ({ pad: `d52dag${d}`, n: 1 })),
  ]
}

module.exports = { velde, toenames, GEBEURE, GEBEURE_52, TOTAAL }
