/* ── 'n PDF-skakel in die Android-APP: aflaai na Downloads en dadelik wys ──
 *
 * Vir plekke wat 'n boek met EEN druk oopmaak (Dra Mekaar se "Lees ook").
 * Buite die app doen dit niks — die <a> maak die skakel oop soos altyd. In die
 * app: `laaiPdfAf` (Downloads), dan die app se eie leser — SONDER Druk: dit is
 * gewone e-boeke in foongrootte (pdfAflaai.js, `magDruk`).
 * Misluk die aflaai, maak die skakel oop soos voorheen. Sien inheemsBrug.js. */
import { useState, lazy, Suspense } from 'react'
import { laaiPdfAf, leesPdf, deelLeer, isInheemseApp } from '../data/inheemsBrug'

const PdfLeser = lazy(() => import('./PdfLeser'))

export function usePdfInApp(taal = 'af') {
  const [besig, setBesig] = useState(false)
  const [leser, setLeser] = useState(null)

  function opKlik(e, url, titel, boekId) {
    if (!isInheemseApp() || !url) return
    e.preventDefault()
    if (besig) return
    setBesig(true)
    laaiPdfAf(url, titel)
      .then(async r => {
        if (!r.ok) { window.location.href = url; return }
        try { setLeser({ grepe: await leesPdf(r.path, r.directory), titel, uri: r.uri, boekId }) }
        catch { deelLeer(r.uri) }
      })
      .finally(() => setBesig(false))
  }

  const element = leser ? (
    <Suspense fallback={null}>
      <PdfLeser grepe={leser.grepe} titel={leser.titel} taal={taal}
                onClose={() => setLeser(null)}
                onthou={leser.boekId ? { boekId: leser.boekId, sleutel: 'foon' } : undefined} />
    </Suspense>
  ) : null

  return { besig, opKlik, element }
}
