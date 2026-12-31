/* ── Die Bybelleesplan se berging: die enigste plek wat localStorage raak ──
 *
 * `jaarplan.js` is suiwer en besluit; hierdie lêer lees en skryf. Drie reëls
 * hier is die hele belofte aan 'n bestaande leser:
 *
 *  1. **Lees veilig.** Gooi die foon se berging, of staan daar iets wat nie
 *     'n lys is nie, is dit nooit "niks gelees" nie. `stukkend` keer elke skryf
 *     oor daardie sleutel totdat die rugsteun gemaak is.
 *  2. **'n Rugsteun voor die eerste skryf.** Die eerste keer dat die nuwe kode
 *     iets wil skryf, word die ROU stringe van elke bestaande sleutel gekopieer
 *     na `b365_rugsteun` — en daarna nooit weer oorskryf nie.
 *  3. **'n Skryf sê of dit geslaag het.** Die skerm wys "Ons kon jou plek nie
 *     stoor nie" net as dit waar is, en "Probeer weer" doen dieselfde skryf.
 *
 * `berging` word van buite af gegee (verstek: window.localStorage), sodat die
 * toets dit met 'n vals berging kan loop — ook een wat gooi.
 */
import { K, BESTAANDE_SLEUTELS, leesLys, leesVoorwerp, maakRugsteun, herstelLys, LETTER_VERSTEK } from './jaarplan.js'

/* V2 is AF op die lewende app totdat Dewald dit goedkeur. Die voorskou sit dit
 * aan met `b365_voorskou = 'v2'` op die toestel (net die blaaiertoetse en
 * Dewald se eie foon). 'n Bestaande leser bly ALTYD op V1 — sien kiesRooster. */
export const V2_AAN = false
export const VOORSKOU = 'b365_voorskou'

function verstekBerging() {
  try { return typeof window !== 'undefined' ? window.localStorage : null } catch { return null }
}

/* Alles in een keer, as rou stringe. `fout` is waar as die berging gegooi het. */
export function leesRou(berging = verstekBerging()) {
  const rou = {}
  let fout = !berging
  for (const k of [...BESTAANDE_SLEUTELS, K.letter, K.rugsteun, VOORSKOU]) {
    try { rou[k] = berging ? berging.getItem(k) : null } catch { fout = true; rou[k] = null }
  }
  return { rou, fout }
}

/* Die toestand wat die skerm nodig het, uit die rou stringe. */
export function toestandUit({ rou, fout }) {
  const v1 = leesLys(rou[K.gelees])
  const v2 = leesLys(rou[K.geleesV2])
  const letter = Number(rou[K.letter]) || LETTER_VERSTEK
  return {
    v1: v1.lys,
    v2: v2.lys,
    stukkend: { v1: v1.stukkend, v2: v2.stukkend },
    plek: leesVoorwerp(rou[K.plek]),
    datums: leesVoorwerp(rou[K.datums]) || {},
    letter,
    rugsteun: leesVoorwerp(rou[K.rugsteun]),
    leesFout: !!fout,
  }
}

export function v2Beskikbaar(rou) {
  return V2_AAN || (rou && rou[VOORSKOU] === 'v2')
}

/* Maak die rugsteun as daar nog nie een is nie. Gee true as daar nou een is
 * (of niks om te bewaar nie). */
export function verseker(berging = verstekBerging(), nou = Date.now()) {
  if (!berging) return false
  let bestaan
  try { bestaan = berging.getItem(K.rugsteun) } catch { return false }
  if (bestaan) return true
  const { rou, fout } = leesRou(berging)
  if (fout) return false
  const r = maakRugsteun(rou, nou)
  if (!Object.keys(r.data).length) return true                // niks om te bewaar nie
  try { berging.setItem(K.rugsteun, JSON.stringify(r)); return true } catch { return false }
}

/* Skryf 'n stel sleutels. Gee true net as AL die skrywes geslaag het. 'n
 * Sleutel wat stukkend gelees is, word nie oorskryf nie (die skerm hou die
 * merkie in sy geheue en vra om weer te probeer). */
export function skryf(veranderinge, { berging = verstekBerging(), stukkend = {}, nou = Date.now() } = {}) {
  if (!berging) return false
  if (!verseker(berging, nou)) return false
  let reg = true
  for (const [k, w] of Object.entries(veranderinge)) {
    if ((k === K.gelees && stukkend.v1) || (k === K.geleesV2 && stukkend.v2)) { reg = false; continue }
    try {
      if (w === null) berging.removeItem(k)
      else berging.setItem(k, typeof w === 'string' ? w : JSON.stringify(w))
      if (berging.getItem(k) !== (w === null ? null : (typeof w === 'string' ? w : JSON.stringify(w)))) reg = false
    } catch { reg = false }
  }
  return reg
}

/* Is 'n lys stukkend en is daar 'n rugsteun, kan die skerm dit herstel. Die
 * stukkende waarde self word eers apart bewaar (`b365_stukkend_<sleutel>`),
 * sodat selfs DIT nie verlore gaan nie. */
export function herstel(berging = verstekBerging(), nou = Date.now()) {
  const { rou } = leesRou(berging)
  const rs = leesVoorwerp(rou[K.rugsteun])
  if (!rs) return false
  let reg = true
  for (const k of [K.gelees, K.geleesV2]) {
    const l = leesLys(rou[k])
    if (!l.stukkend) continue
    try {
      berging.setItem(`b365_stukkend_${k}_${nou}`, String(rou[k]))
      berging.setItem(k, JSON.stringify(herstelLys([], rs, k)))
    } catch { reg = false }
  }
  return reg
}
