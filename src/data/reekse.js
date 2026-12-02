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
