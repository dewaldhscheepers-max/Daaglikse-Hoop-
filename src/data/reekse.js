/* ── Watter reekse reeds bestaan ──
 *
 * Dewald tik 'n reeks se naam met die hand, en 'n reeks BEGIN altyd by die
 * tweede boodskap daaroor: hy laai vandag een op, besef dis 'n reeks, en dan
 * moet die vorige een ook onder daardie naam staan.
 *
 * Dit is die plek waar 'n stil fout inkom. "Gejaagdheid, druk en uitbranding"
 * en "GEJAAGDHEID, DRUK EN UITBRANDING" is vir Firestore TWEE reekse, en dan
 * staan een boodskap alleen onder 'n naam wat amper reg is. Niemand sien dit
 * nie — die admin wys albei, en die blad wys twee reekse met een item elk.
 *
 * Hierdie lys voed 'n `datalist` by albei plekke waar 'n reeks getik word: die
 * skep-vorm en die "📖"-vorm by 'n bestaande nota. Dit is nie gerief nie, dit
 * is die hek.
 *
 * Suiwer, sodat dit sonder 'n blaaier getoets kan word.
 */

/* Die naam soos 'n mens dit vergelyk: sonder kas, sonder los spasies, en met
   elke ry spasies as een. "Gejaagdheid,  druk" en "gejaagdheid, druk" is
   dieselfde reeks. */
export function reeksSleutel(rou) {
  return String(rou == null ? '' : rou).trim().replace(/\s+/g, ' ').toLowerCase()
}

/* Die reekse uit 'n lys notas, elkeen EEN keer, alfabeties.
 *
 * Die EERSTE spelling wat ons teëkom, wen. Die notas kom nuutste-eerste uit
 * die admin, dus is dit die spelling wat Dewald die LAASTE getik het — en dit
 * is die een wat hy nou in gedagte het. */
export function reekseUit(notas) {
  const gesien = new Map()
  for (const n of Array.isArray(notas) ? notas : []) {
    const naam = String((n && n.series) || '').trim().replace(/\s+/g, ' ')
    if (!naam) continue
    const sleutel = reeksSleutel(naam)
    if (!gesien.has(sleutel)) gesien.set(sleutel, naam)
  }
  return [...gesien.values()].sort((a, b) => a.localeCompare(b, 'af'))
}

/* Pas hierdie nuwe naam by een wat reeds bestaan? Gee die BESTAANDE spelling
   terug, sodat 'n mens wat "gejaagdheid, druk en uitbranding" tik nie 'n
   tweede reeks maak nie. Pas dit by niks, kom sy eie naam terug. */
export function stelReeksGelyk(rou, bestaandes) {
  const naam = String(rou == null ? '' : rou).trim().replace(/\s+/g, ' ')
  if (!naam) return ''
  const sleutel = reeksSleutel(naam)
  for (const b of Array.isArray(bestaandes) ? bestaandes : []) {
    if (reeksSleutel(b) === sleutel) return String(b)
  }
  return naam
}

/* ── Die boodskappe op Luister, per reeks ──
 *
 * Dewald, 2 Desember 2026: *"As ek dalk more i ander boodskap doen wat pas by
 * 'n ander reeks wat ek voorheen gedoen het en ek kies daai reeks sal daai
 * boodskap onder daai reeks val? Want ek het al voor heen na maande dit gedoen
 * en dit het gelyk of dit nie groepeer onder dieselfde reeks nie."*
 *
 * Twee dinge het dit laat lyk asof dit nie groepeer nie:
 *
 *   · Luister het gegroepeer op die PRESIESE naam. "Rustelose gedagtes" en
 *     "RUSTELOSE GEDAGTES" was twee groepe — en notas van voor `stelReeksGelyk`
 *     kan nog so 'n tweede spelling dra. Hier groepeer die SLEUTEL; die
 *     opskrif is die spelling van die NUUTSTE boodskap (die eerste in die lys);
 *   · die lys wys net die nuutste 20. 'n Reeks van maande gelede se ou
 *     boodskappe was nie gelaai nie, dus het die nuwe een alleen onder sy naam
 *     gestaan. Dit los Luister se "📚 Sien die hele reeks" op, nie hierdie
 *     funksie nie.
 *
 * Die groepe staan in die orde waarin hulle die eerste keer voorkom (nuutste
 * bo), en 'n reeks wat met 'n ander een afgewissel word, bly EEN groep.
 *
 * SUIWER: notas in, [{ sleutel, naam, notas }] uit. */
export const GEEN_REEKS = 'Ouer boodskappe'

export function groepeerPerReeks(notas) {
  const groepe = new Map()
  for (const n of Array.isArray(notas) ? notas : []) {
    if (!n) continue
    const naam = String(n.series || '').trim().replace(/\s+/g, ' ')
    const sleutel = naam ? reeksSleutel(naam) : ''
    if (!groepe.has(sleutel)) groepe.set(sleutel, { sleutel, naam: naam || GEEN_REEKS, notas: [] })
    groepe.get(sleutel).notas.push(n)
  }
  return [...groepe.values()]
}

/* Al die boodskappe van een reeks uit 'n lys (die hele versameling), in die
   lys se eie orde. 'n Leë sleutel ("Ouer boodskappe") is nie 'n reeks nie. */
export function notasVanReeks(notas, sleutel) {
  if (!sleutel) return []
  return (Array.isArray(notas) ? notas : []).filter(n => n && reeksSleutel(n.series) === sleutel)
}

/* ── Hoeveel boodskappe elke reeks het ──
 *
 * Dewald, dieselfde dag: *"dis dom nou as jy sien die hele reeks klik en daars
 * niks meer nie wys daar niks nie."* 'n Knoppie wat niks doen nie, is erger as
 * geen knoppie. Luister kry dus die TELLING per reeks (`/api/reeks-tellings`,
 * gekas aan die rand) en wys "📚 Sien al 12 boodskappe in hierdie reeks" NET as
 * daar meer is as wat reeds op die skerm staan. */
export function telReekse(notas) {
  const uit = {}
  for (const n of Array.isArray(notas) ? notas : []) {
    const s = n ? reeksSleutel(n.series) : ''
    if (!s) continue
    uit[s] = (uit[s] || 0) + 1
  }
  return uit
}

/* Hoeveel van die reeks se boodskappe hoort in die LYS — sonder vandag s'n wat
   bo in die speler staan — of `null` as ons dit nie weet nie. */
export function aantalInLys(tellings, sleutel, vandagSleutel) {
  if (!sleutel || !tellings || typeof tellings !== 'object') return null
  const n = tellings[sleutel]
  if (!Number.isInteger(n) || n < 0) return null
  return Math.max(0, n - (vandagSleutel === sleutel ? 1 : 0))
}

/* ── "REEKS: … · DEEL 6" en die titel sonder sy ou nommer ──
 *
 * Dewald, 19 Desember 2026: *"Reeks naam plus die deel... en die dag en deel
 * voor titels verwyder."* En: *"Elke keer as ek i boodskap oplaai tel dit by.
 * Deel 1 deel 2 deel 3"* — *"as ek een delete dan skyf die ander een net af."*
 *
 * Die nommer word dus NÊRENS gestoor nie. Dit is die boodskap se plek in sy
 * reeks, oudste eerste, op die datum waarop dit gepubliseer is. Vee hy een uit,
 * skuif die res vanself; laai hy een op, word dit die volgende deel.
 *
 * Die titel in Firestore bly presies soos hy dit getik het. Net die SKERM los
 * 'n ou "DAG 8 -" of "Deel 3." aan die BEGIN weg — die radio, gedeelde skakels
 * en gestoorde boodskappe raak niks, en dit is omkeerbaar met een commit. */

/* Die oomblik waarop 'n nota gepubliseer is, in ms. `publishedAt` kom in vier
   vorms: 'n Firestore-Timestamp (die SDK), `{seconds}` (uit localStorage), 'n
   ISO-string (die bediener) of 'n getal. Ontbreek dit, die id se `_<13 syfers>`
   (die oplaai-tyd). */
export function notaMs(n) {
  if (!n) return NaN
  const p = n.publishedAt
  if (p != null) {
    if (typeof p.toMillis === 'function') { const v = p.toMillis(); if (Number.isFinite(v)) return v }
    if (typeof p === 'object' && Number.isFinite(p.seconds)) return p.seconds * 1000 + Math.floor((p.nanoseconds || 0) / 1e6)
    if (typeof p === 'number' && Number.isFinite(p)) return p
    if (typeof p === 'string') { const v = Date.parse(p); if (Number.isFinite(v)) return v }
    if (p instanceof Date && Number.isFinite(p.getTime())) return p.getTime()
  }
  const m = String(n.id || '').match(/_(\d{13})$/)
  return m ? Number(m[1]) : NaN
}

/* Elke reeks se nota-id's, OUDSTE eerste: { "<reeks-sleutel>": [id, …] }.
   Gelyke datums val terug op die id se oplaai-tyd, dan op die id self, sodat
   elke foon en die bediener presies dieselfde volgorde kry. 'n Nota sonder 'n
   bruikbare tyd kry geen plek nie (eerder geen nommer as 'n verkeerde een). */
export function deelOrde(notas) {
  const per = {}
  for (const n of Array.isArray(notas) ? notas : []) {
    if (!n || !n.id) continue
    const s = reeksSleutel(n.series)
    const ms = notaMs(n)
    if (!s || !Number.isFinite(ms)) continue
    ;(per[s] = per[s] || []).push({ id: String(n.id), ms, op: notaMs({ id: n.id }) })
  }
  const uit = {}
  for (const s of Object.keys(per)) {
    uit[s] = per[s]
      .sort((a, b) => (a.ms - b.ms) || ((a.op || 0) - (b.op || 0)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map(x => x.id)
  }
  return uit
}

/* Die nota se deelnommer (1, 2, 3…), of null as ons dit nie weet nie. */
export function deelVan(orde, nota) {
  if (!orde || typeof orde !== 'object' || !nota || !nota.id) return null
  const lys = orde[reeksSleutel(nota.series)]
  if (!Array.isArray(lys)) return null
  const i = lys.indexOf(String(nota.id))
  return i >= 0 ? i + 1 : null
}

/* "DAG 8 - SLEUTEL 3: STORT JOU HART UIT" → "SLEUTEL 3: STORT JOU HART UIT".
   Net 'n NOMMER AAN DIE BEGIN, met 'n skeiding daarna: "Daai deel van jou…" en
   "Wanneer Jou Reus Elke Dag Skree" bly onaangeraak. Bly daar niks oor nie,
   bly die titel soos hy is. */
const DEEL_VOOR = /^\s*(?:dag|deel)\s+\d+(?:\s*(?:en|&|tot|-|–|—)\s*\d+)?\s*[-–—.:,]\s*/i
export function sonderDeelVoorvoegsel(titel) {
  const t = String(titel == null ? '' : titel)
  const rest = t.replace(DEEL_VOOR, '')
  return rest === t || !rest.trim() ? t : rest
}
