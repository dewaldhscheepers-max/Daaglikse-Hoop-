/* ── Die app se eie PDF-leser ──
 *
 * Dewald, 29 November 2026: *"As ek op oopmaak kliek hoekom maak dit nie oop
 * nie hoekom wys dit ek kan dit share op whatsapp."* Die Android-app kan nie 'n
 * ander app reguit met 'n lêer oopmaak nie (daarvoor moet 'n nuwe weergawe na
 * Google Play). Die app wys die PDF dus SELF, met pdf.js, uit die lêer wat
 * reeds in Downloads gestoor is — geen netwerk, geen blaaier.
 *
 * Twee dinge daaraan is met opset:
 *
 *   · bladsye word eers geteken wanneer hulle naby die skerm kom
 *     (IntersectionObserver). "365 Dae van Hoop" het 1 325 bladsye; almal
 *     tegelyk teken sou die foon laat vasval;
 *   · die Android-reëls vir 'n <canvas> (CLAUDE.md): `willReadFrequently`, geen
 *     border-radius op die doek nie, die buffer net uit die BREEDTE, en geen
 *     transform of opacity op :active nie.
 *
 * Hierdie lêer word LUI gelaai (React.lazy in FreeBookModal), en pdf.js saam
 * met hom: wie nooit 'n boek in die app oopmaak nie, laai dit nooit af nie. */
import { useEffect, useRef, useState } from 'react'
import * as pdfjs from 'pdfjs-dist'
import werker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import './PdfLeser.css'

pdfjs.GlobalWorkerOptions.workerSrc = werker

const WOORDE = {
  af: { terug: 'Terug', druk: '🖨️ Druk', laai: 'Besig om die boek oop te maak…', fout: 'Ons kon nie die boek oopmaak nie. Dit is wel in Downloads gestoor.', bladsy: (n, t) => `${n} van ${t}` },
  en: { terug: 'Back', druk: '🖨️ Print', laai: 'Opening the book…', fout: "We couldn't open the book. It is saved in Downloads.", bladsy: (n, t) => `${n} of ${t}` },
}

function Bladsy({ doc, nommer, breedte, verhouding, opSigbaar }) {
  const doek = useRef(null)
  const houer = useRef(null)
  const [geteken, setGeteken] = useState(false)

  useEffect(() => {
    const el = houer.current
    if (!el) return
    const w = new IntersectionObserver(inskrywings => {
      for (const i of inskrywings) {
        if (i.isIntersecting) { opSigbaar(nommer); if (!geteken) teken() }
      }
    }, { rootMargin: '600px 0px' })
    w.observe(el)
    return () => w.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, breedte, geteken])

  async function teken() {
    setGeteken(true)
    try {
      const bladsy = await doc.getPage(nommer)
      const basis = bladsy.getViewport({ scale: 1 })
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const skaal = (breedte * dpr) / basis.width
      const vp = bladsy.getViewport({ scale: skaal })
      const c = doek.current
      if (!c) return
      /* Die buffer net uit die breedte (en die bladsy se eie verhouding). */
      c.width = Math.floor(vp.width)
      c.height = Math.floor(vp.height)
      const ctx = c.getContext('2d', { willReadFrequently: true })
      await bladsy.render({ canvasContext: ctx, viewport: vp }).promise
    } catch {
      setGeteken(false)
    }
  }

  return (
    <div ref={houer} className="pdfl-bladsy" style={{ aspectRatio: String(verhouding) }}>
      <canvas ref={doek} className="pdfl-doek" />
    </div>
  )
}

export default function PdfLeser({ grepe, titel, taal = 'af', onClose, opDruk }) {
  const t = WOORDE[taal] || WOORDE.af
  const [doc, setDoc] = useState(null)
  const [verhoudings, setVerhoudings] = useState([])
  const [fout, setFout] = useState(false)
  const [huidige, setHuidige] = useState(1)
  const lyf = useRef(null)
  const [breedte, setBreedte] = useState(0)

  useEffect(() => {
    let dood = false
    let taak = null
    ;(async () => {
      try {
        taak = pdfjs.getDocument({ data: grepe })
        const d = await taak.promise
        if (dood) return
        /* Die eerste bladsy se verhouding vir almal, en die egte een word
           ingevul soos bladsye laai — so staan die rolbalk reg van die begin. */
        const eerste = (await d.getPage(1)).getViewport({ scale: 1 })
        if (dood) return
        setVerhoudings(Array.from({ length: d.numPages }, () => eerste.width / eerste.height))
        setDoc(d)
      } catch {
        if (!dood) setFout(true)
      }
    })()
    return () => { dood = true; try { taak && taak.destroy() } catch {} }
  }, [grepe])

  useEffect(() => {
    const el = lyf.current
    if (!el) return
    const meet = () => setBreedte(Math.min(el.clientWidth - 24, 900))
    meet()
    const w = new ResizeObserver(meet)
    w.observe(el)
    return () => w.disconnect()
  }, [])

  return (
    <div className="pdfl" role="dialog" aria-label={titel}>
      <div className="pdfl-kop">
        <button className="pdfl-knop" onClick={onClose}>‹ {t.terug}</button>
        <div className="pdfl-titel">{titel}</div>
        {opDruk && <button className="pdfl-knop pdfl-druk" onClick={opDruk}>{t.druk}</button>}
      </div>
      <div className="pdfl-lyf" ref={lyf}>
        {fout && <p className="pdfl-boodskap">{t.fout}</p>}
        {!fout && !doc && <p className="pdfl-boodskap">{t.laai}</p>}
        {doc && breedte > 0 && verhoudings.map((v, i) => (
          <Bladsy key={i} doc={doc} nommer={i + 1} breedte={breedte} verhouding={v} opSigbaar={setHuidige} />
        ))}
      </div>
      {doc && <div className="pdfl-teller">{t.bladsy(huidige, doc.numPages)}</div>}
    </div>
  )
}
