/* ── Watter knoppies 'n afgelaaide e-boek kry ──
 *
 * Dewald, 29 November 2026, twee reëls:
 *
 *   1. *"Die gewone eboeke is nie a4 nie. As mense dit druk gaan dit mos moer
 *      baie bladsye wees. Dis gemaak om op foon te lees. Net die a4 moet druk."*
 *      Net 'n INKLEURBOEK en 'n boek se A4-WEERGAWE (365 Dae van Hoop) kry
 *      "🖨️ Druk". 'n Gewone e-boek, en die foonweergawe van 365 Dae, kry net
 *      "📖 Maak oop" — ook binne die leser.
 *
 *   2. *"En as hul dit klaar afgelaai het moet daar nie weer staan aflaai nie
 *      net maak oop. Werk dit op gewone browser ook."* Die foon ONTHOU wat
 *      afgelaai is (`fb_pdf_<boek>_<weergawe>` in localStorage), en dan sê die
 *      kaart en die venster "📖 Maak oop" in plaas van "📥 Laai af".
 *
 * Die merkie hou in die app die PAD van die lêer (Downloads), sodat "Maak oop"
 * hom van die foon af lees sonder netwerk. Is die lêer intussen uitgevee, vergeet
 * die venster die merkie en die knoppie word weer "Laai af" (sien FreeBookModal).
 *
 * SUIWER: die berging kom van buite af (verstek localStorage), met toetse in
 * pdfAflaai.toets.mjs. */
import { isInkleur } from './inkleurBoeke.js'

/* Mag hierdie weergawe gedruk word? `sleutel` is 'foon' of 'a4'. */
export function magDruk(boek, sleutel) {
  return sleutel === 'a4' || isInkleur(boek)
}

export function aflaaiSleutel(boekId, sleutel) {
  return `fb_pdf_${String(boekId || '')}_${sleutel === 'a4' ? 'a4' : 'foon'}`
}

function berg(stoor) {
  if (stoor) return stoor
  try { return globalThis.localStorage || null } catch { return null }
}

/* Onthou 'n aflaai. Net die velde wat nodig is om hom weer oop te maak. */
export function onthouAflaai(boekId, sleutel, r, stoor) {
  const s = berg(stoor)
  if (!s || !boekId || !r) return
  const rek = {
    web: !!r.web,
    self: !!r.self,
    gestoor: !!r.gestoor,
    plek: String(r.plek || ''),
    path: r.path ? String(r.path) : '',
    directory: r.directory ? String(r.directory) : '',
    uri: r.uri ? String(r.uri) : '',
  }
  try { s.setItem(aflaaiSleutel(boekId, sleutel), JSON.stringify(rek)) } catch {}
}

/* Die onthoude aflaai, of `null`. 'n Stukkende of vreemde waarde is `null` —
   dan is die knoppie "Laai af", wat altyd werk. */
export function kryAflaai(boekId, sleutel, stoor) {
  const s = berg(stoor)
  if (!s || !boekId) return null
  let r
  try { r = JSON.parse(s.getItem(aflaaiSleutel(boekId, sleutel)) || 'null') } catch { return null }
  if (!r || typeof r !== 'object') return null
  /* 'n App-aflaai sonder 'n pad kan nie oopgemaak word nie. */
  if (!r.web && !(r.path && r.directory)) return null
  return r
}

export function vergeetAflaai(boekId, sleutel, stoor) {
  const s = berg(stoor)
  if (!s || !boekId) return
  try { s.removeItem(aflaaiSleutel(boekId, sleutel)) } catch {}
}

/* Is EEN van die boek se weergawes afgelaai? Dit stuur die kaart se knoppie. */
export function isAfgelaai(boek, stoor) {
  if (!boek || !boek.id) return false
  if (!boek.pdfUrl && !boek.pdfUrlA4) return false
  return !!(kryAflaai(boek.id, 'foon', stoor) || (boek.pdfUrlA4 && kryAflaai(boek.id, 'a4', stoor)))
}

/* Watter weergawe moet "Maak oop" op die KAART dadelik wys? Net as daar geen
   keuse is nie: een weergawe wat afgelaai is. Het die boek twee weergawes en
   is albei afgelaai, wys die venster albei se "Maak oop" — dan kies die mens. */
export function direkteWeergawe(boek, stoor) {
  if (!boek || !boek.id) return null
  const foon = boek.pdfUrl ? kryAflaai(boek.id, 'foon', stoor) : null
  const a4 = boek.pdfUrlA4 ? kryAflaai(boek.id, 'a4', stoor) : null
  if (foon && a4) return null
  if (foon && !boek.pdfUrlA4) return 'foon'
  if (a4 && !boek.pdfUrl) return 'a4'
  return null
}

/* ── Waar sy laaste gelees het ──
 *
 * Dewald, 29 November 2026: *"maak oop waar hulle laaste gelees het"* — vir
 * ELKE boek dieselfde. Die leser (PdfLeser) skryf die bladsy terwyl sy blaai
 * (`fb_blad_<boek>_<foon|a4>`), en maak die volgende keer daar oop. Elke
 * weergawe het sy eie bladsy: 365 Dae se foonweergawe het 1 325 bladsye en die
 * A4 584, dus is "bladsy 47" in die een nie bladsy 47 in die ander nie.
 *
 * Net op die FOON, nooit op 'n bediener nie: ons weet nie wie wat lees nie. */
export function bladSleutel(boekId, sleutel) {
  return `fb_blad_${String(boekId || '')}_${sleutel === 'a4' ? 'a4' : 'foon'}`
}

/* Die laaste bladsy, of 1. 'n Stukkende of vreemde waarde is 1 — dan begin die
   boek voor, wat altyd werk. */
export function kryBladsy(boekId, sleutel, stoor) {
  const s = berg(stoor)
  if (!s || !boekId) return 1
  let n
  try { n = Number(s.getItem(bladSleutel(boekId, sleutel))) } catch { return 1 }
  return Number.isInteger(n) && n >= 1 && n <= 100000 ? n : 1
}

export function onthouBladsy(boekId, sleutel, n, stoor) {
  const s = berg(stoor)
  if (!s || !boekId) return
  const b = Math.floor(Number(n))
  if (!Number.isFinite(b) || b < 1 || b > 100000) return
  try { s.setItem(bladSleutel(boekId, sleutel), String(b)) } catch {}
}

/* Het hierdie foon die boek al ooit gekry? `fb_claimed_<id>` is die ou merkie
   van die gratis-boek-venster (e-pos gegee), van lank voordat die foon onthou
   het WAT afgelaai is. Dewald: *"die ou boeke wat hul reeds afgelaai het moet
   ook sê maak oop."* So 'n boek se kaart sê dus ook "📖 Maak oop". */
export function isOntvang(boek, stoor) {
  const s = berg(stoor)
  if (!s || !boek || !boek.id) return false
  if (!boek.pdfUrl && !boek.pdfUrlA4) return false
  let ja = false
  try { ja = s.getItem(`fb_claimed_${boek.id}`) === '1' } catch {}
  return ja || isAfgelaai(boek, s)
}
