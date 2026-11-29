/* ── 'n E-boek in die gewone BLAAIER: aflaai en in die app se eie leser wys ──
 *
 * Dewald, 29 November 2026: *"Werk dit op gewone browser ook nie net op play
 * app."* In die app laai `laaiPdfAf` (inheemsBrug.js) na Downloads. In 'n
 * blaaier kan die bladsy self niks op die skyf skryf nie, maar hy kan die PDF
 * HAAL en die blaaier vra om dit te stoor (`<a download>` op 'n blob) — dan
 * beland dit in Downloads soos enige aflaai, en "Maak oop" wys dit in dieselfde
 * PdfLeser as die app.
 *
 * Dit hang aan EEN ding wat ons nie beheer nie: of Firebase Storage die blaaier
 * toelaat om die lêer te lees (CORS). Daarom word dit eers GETOETS
 * (`kanSelfHaal`), voordat iemand druk: 'n knoppie wat ná 'n mislukte haal
 * eers 'n nuwe venster wil oopmaak, word deur die blaaier as 'n opspringer
 * geblokkeer. Mag ons nie, doen die skakel presies wat hy altyd gedoen het —
 * die PDF in die blaaier oopmaak — en die knoppie bly nooit dood nie. */

const TOETS_MS = 6000
const toetse = new Map()          // oorsprong -> Promise<boolean>

function oorsprongVan(url) {
  try { return new URL(String(url), location.href).origin } catch { return '' }
}

/* Mag hierdie bladsy die lêer self lees? Een keer per oorsprong per sessie.
   Die toets breek af sodra die koppe daar is — dit laai nie die boek af nie. */
export function kanSelfHaal(url) {
  const o = oorsprongVan(url)
  if (!o) return Promise.resolve(false)
  if (o === location.origin) return Promise.resolve(true)
  if (toetse.has(o)) return toetse.get(o)
  const p = new Promise(los => {
    let klaar = false
    const ac = typeof AbortController === 'function' ? new AbortController() : null
    const klok = setTimeout(() => { if (!klaar) { klaar = true; los(false); try { ac && ac.abort() } catch {} } }, TOETS_MS)
    fetch(String(url), { signal: ac ? ac.signal : undefined, cache: 'no-store' })
      .then(r => { if (klaar) return; klaar = true; clearTimeout(klok); los(!!r.ok); try { ac && ac.abort() } catch {} })
      .catch(() => { if (klaar) return; klaar = true; clearTimeout(klok); los(false) })
  })
  toetse.set(o, p)
  /* 'n Mislukte toets (dalk net 'n swak lyn) word nie vir die hele sessie
     onthou nie: die volgende venster probeer weer. */
  p.then(ok => { if (!ok) toetse.delete(o) })
  return p
}

/* Die laaste boek se grepe, sodat "Maak oop" net ná die aflaai nie weer haal
   nie. EEN boek, nie meer nie: 365 Dae se foonweergawe is groot. */
let laaste = { url: '', grepe: null }

/* Gee altyd 'n KOPIE: pdf.js stuur die grepe na sy werker en die oorspronklike
   is daarna leeg — die tweede "Maak oop" sou niks wys nie. */
export async function haalPdf(url) {
  if (laaste.url === url && laaste.grepe) return laaste.grepe.slice()
  const r = await fetch(String(url))
  if (!r.ok) throw new Error('PDF ' + r.status)
  const grepe = new Uint8Array(await r.arrayBuffer())
  laaste = { url, grepe }
  return grepe.slice()
}

/* Vra die blaaier om die grepe as 'n lêer te stoor (Downloads). */
export function stoorInBlaaier(grepe, naam) {
  const blob = new Blob([grepe], { type: 'application/pdf' })
  const adres = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = adres
  a.download = String(naam || 'daaglikse-hoop').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 90) + '.pdf'
  a.rel = 'noopener'
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(adres), 60000)
}
