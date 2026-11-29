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
import { kryBladsy, onthouBladsy } from '../data/pdfAflaai'

pdfjs.GlobalWorkerOptions.workerSrc = werker

const WOORDE = {
  af: { terug: 'Terug', druk: '🖨️ Druk', laai: 'Besig om die boek oop te maak…', fout: 'Ons kon nie die boek oopmaak nie. Dit is wel in Downloads gestoor.', bladsy: (n, t) => `${n} van ${t}`, was: (n) => `Jy was by bladsy ${n}`, voor: 'Begin voor' },
  en: { terug: 'Back', druk: '🖨️ Print', laai: 'Opening the book…', fout: "We couldn't open the book. It is saved in Downloads.", bladsy: (n, t) => `${n} of ${t}`, was: (n) => `You were on page ${n}`, voor: 'Start over' },
}

function Bladsy({ doc, nommer, breedte, verhouding }) {
  const doek = useRef(null)
  const houer = useRef(null)
  const [geteken, setGeteken] = useState(false)

  useEffect(() => {
    const el = houer.current
    if (!el) return
    const w = new IntersectionObserver(inskrywings => {
      for (const i of inskrywings) {
        if (i.isIntersecting && !geteken) teken()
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

/* ── Waar sy laaste gelees het ──
 *
 * Dewald: *"maak oop waar hulle laaste gelees het"*. `onthou` is
 * { boekId, sleutel } — die leser lees die bladsy by oopmaak (`kryBladsy`),
 * rol daarheen, en skryf elke nuwe bladsy terwyl sy blaai (`onthouBladsy`).
 *
 * Die huidige bladsy kom uit die ROL-posisie (die bladsy wat bo-aan die skerm
 * staan, met 'n binêre soek oor 1 325 bladsye), nie uit die waarnemer wat
 * teken nie: daardie een vuur 600px vooruit en sou 'n bladsy onthou wat sy nog
 * nie gesien het nie. En niks word geskryf voordat die sprong klaar is nie —
 * anders oorskryf "bladsy 1" die plek op die oomblik dat die boek oopmaak. */
function bladsyBo(lyf) {
  const kinders = lyf.querySelectorAll('.pdfl-bladsy')
  if (!kinders.length) return 1
  const y = lyf.scrollTop + lyf.clientHeight * 0.3
  let lo = 0, hi = kinders.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (kinders[mid].offsetTop <= y) lo = mid
    else hi = mid - 1
  }
  return lo + 1
}

export default function PdfLeser({ grepe, titel, taal = 'af', onClose, opDruk, onthou }) {
  const t = WOORDE[taal] || WOORDE.af
  const [doc, setDoc] = useState(null)
  const [verhoudings, setVerhoudings] = useState([])
  const [fout, setFout] = useState(false)
  const [huidige, setHuidige] = useState(1)
  const lyf = useRef(null)
  const [breedte, setBreedte] = useState(0)
  const begin = useRef(onthou ? kryBladsy(onthou.boekId, onthou.sleutel) : 1)
  const herstel = useRef(false)              // die sprong na die laaste bladsy is klaar
  const [wenk, setWenk] = useState(0)        // "Jy was by bladsy n", of 0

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

  /* Spring EEN keer na die laaste bladsy sodra die bladsye daar staan. */
  useEffect(() => {
    if (!doc || !(breedte > 0) || herstel.current) return
    const el = lyf.current
    const n = Math.min(begin.current, doc.numPages)
    requestAnimationFrame(() => {
      const kinders = el ? el.querySelectorAll('.pdfl-bladsy') : []
      if (n > 1 && kinders[n - 1]) {
        el.scrollTop = kinders[n - 1].offsetTop - 12
        setHuidige(n)
        setWenk(n)
      }
      herstel.current = true
    })
  }, [doc, breedte])

  /* Die wenk gaan vanself weg. */
  useEffect(() => {
    if (!wenk) return
    const k = setTimeout(() => setWenk(0), 6000)
    return () => clearTimeout(k)
  }, [wenk])

  function opRol() {
    const el = lyf.current
    if (!el || !doc || !herstel.current) return
    const n = bladsyBo(el)
    if (n !== huidige) {
      setHuidige(n)
      if (onthou) onthouBladsy(onthou.boekId, onthou.sleutel, n)
    }
  }

  function beginVoor() {
    const el = lyf.current
    if (el) el.scrollTop = 0
    setHuidige(1)
    setWenk(0)
    if (onthou) onthouBladsy(onthou.boekId, onthou.sleutel, 1)
  }

  return (
    <div className="pdfl" role="dialog" aria-label={titel}>
      <div className="pdfl-kop">
        <button className="pdfl-knop" onClick={onClose}>‹ {t.terug}</button>
        <div className="pdfl-titel">{titel}</div>
        {opDruk && <button className="pdfl-knop pdfl-druk" onClick={opDruk}>{t.druk}</button>}
      </div>
      <div className="pdfl-lyf" ref={lyf} onScroll={opRol}>
        {fout && <p className="pdfl-boodskap">{t.fout}</p>}
        {!fout && !doc && <p className="pdfl-boodskap">{t.laai}</p>}
        {doc && breedte > 0 && verhoudings.map((v, i) => (
          <Bladsy key={i} doc={doc} nommer={i + 1} breedte={breedte} verhouding={v} />
        ))}
      </div>
      {wenk > 0 && (
        <div className="pdfl-wenk" role="status">
          <span>{t.was(wenk)}</span>
          <button className="pdfl-voor" onClick={beginVoor}>{t.voor}</button>
        </div>
      )}
      {doc && <div className="pdfl-teller">{t.bladsy(huidige, doc.numPages)}</div>}
    </div>
  )
}
