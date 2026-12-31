/* ── "VOLG JESUS is nou onder Leesplanne." ──
 *
 * 'n Stil reël op die e-boekblad, waar VOLG JESUS se kaart tot 31 Desember
 * 2026 gestaan het. Dewald, dieselfde aand:
 *
 *   "Moet net een keer wys vir iemand wat die plan volg. Vir niemand anders
 *    nie. Ook net vir iemand wat dit aktief doen. As jy dit 4 weke laas gedoen
 *    het moenie daai sin wys nie."
 *
 * Dus drie hekke:
 *   1. EEN keer: sodra dit gewys is, skryf die blad `vj52_skuif_gesien`.
 *   2. Net wie die 52 dae nog NIE op sy nuwe plek oopgemaak het nie
 *      (`vj52_oopgemaak`, geskryf deur VolgJesus52.jsx) — wie dit reeds
 *      gevind het, hoef nie gesê te word waar dit is nie.
 *   3. Net wie dit die afgelope VIER WEKE gedoen het.
 *
 * Die ou program het GEEN tyd gestoor nie — net watter dae van watter week
 * klaar is. Ons weet wel wanneer elke week in die app gekom het, en 'n mens kan
 * nie 'n week doen voordat hy bestaan nie. Die datum van die jongste week
 * waaraan iemand gewerk het, is dus die VROEGSTE moontlike tyd van sy laaste
 * aktiwiteit. Is daardie datum binne vier weke, was hy beslis binne vier weke
 * aktief. Die fout is aan die veilige kant: wie onlangs 'n OU week gedoen het,
 * sien die reël nie — maar niemand wat lankal opgehou het, sien dit ooit nie.
 *
 * WEEK_DATUM: die dag waarop die week in die kodebasis gekom het (git). Weke
 * wat ouer as vier weke voor die vrystelling is, kan nooit tel nie en staan nie
 * in die tabel nie.
 *
 * Suiwer: die berging en die klok kom van buite. */
export const GESIEN = 'vj52_skuif_gesien'
export const OOPGEMAAK = 'vj52_oopgemaak'
export const AKTIEF_DAE = 28

export const WEEK_DATUM = {
  14: '2026-11-27', 15: '2026-11-27', 16: '2026-11-28', 17: '2026-12-06',
  18: '2026-12-11', 19: '2026-12-20', 20: '2026-12-27',
}

/* Die SA-datum (UTC+2, geen somertyd) as 'YYYY-MM-DD'. */
export function saDatum(ms) {
  return new Date(Number(ms) + 2 * 3600e3).toISOString().slice(0, 10)
}

function hetDag(rou) {
  try {
    const l = JSON.parse(rou)
    return Array.isArray(l) && l.some(d => Number.isInteger(d) && d >= 1 && d <= 5)
  } catch { return false }
}

/* Die jongste ou week waaraan gewerk is: 'n dag gemerk, of 'n plek onthou. */
export function laasteOuWeek(lees) {
  let laas = 0
  for (let w = 1; w <= 52; w++) {
    const k = lees(`vj_klaar_w${w}`)
    const p = lees(`vj_plek_w${w}`)
    if ((k && hetDag(k)) || (p !== null && p !== undefined && p !== '')) laas = w
  }
  return laas
}

export function wysSkuifNota(lees, nouMs) {
  try {
    if (typeof lees !== 'function' || !Number.isFinite(Number(nouMs))) return false
    if (lees(GESIEN) || lees(OOPGEMAAK)) return false
    const datum = WEEK_DATUM[laasteOuWeek(lees)]
    if (!datum) return false
    const sedert = (Date.parse(saDatum(nouMs) + 'T00:00:00Z') - Date.parse(datum + 'T00:00:00Z')) / 864e5
    return sedert >= 0 && sedert < AKTIEF_DAE
  } catch { return false }
}

/* Vir die blad: lees uit localStorage, en merk dit as gewys. */
export function moetSkuifNotaWys(nouMs = Date.now()) {
  try { return wysSkuifNota(k => localStorage.getItem(k), nouMs) } catch { return false }
}
export function merkSkuifNotaGesien() {
  try { localStorage.setItem(GESIEN, '1') } catch { /* privaat venster: dan wys dit weer, en dit is onskadelik */ }
}
export function merkVolgJesusOopgemaak() {
  try { localStorage.setItem(OOPGEMAAK, '1') } catch {}
}
