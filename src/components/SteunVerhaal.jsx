import { useEffect, useRef, useState } from 'react'
import {
  STEUN_OPSKRIF, STEUN_INLEIDING, STEUN_KNOP_MAANDELIKS, STEUN_KNOP_EENMALIG,
  STEUN_ONDER_KNOPPIES, GETUIENIS_OPSKRIF, GETUIENIS_INLEIDING, GETUIENISSE,
  SLOT_OPSKRIF, SLOT_TEKS, SLOT_GROET, STEUN_KNOP_ONDERAAN, STEUN_DEEL_TITEL,
} from '../data/steunInhoud'
import { telSteun, onthouBron } from '../data/steunTel'
import './SteunVerhaal.css'

/* ── Die steun-verhaal: /support én die maandelikse opspringer ──
 *
 * Dewald, 20 Desember 2026: al twaalf getuienisse op albei plekke, en *"Alles
 * moet maklik werk sodat oumense nie vashaak nie."* Daarom:
 *
 *  · die twee knoppies staan BO, vóór die getuienisse — niemand hoef te lees
 *    voordat hy kan gee nie;
 *  · "Maak toe ✕" staan altyd bo-aan (die kop is `sticky`), groot en met
 *    WOORDE, nie net 'n kruisie nie;
 *  · sodra die twee knoppies van die skerm af is, verskyn onderaan 'n klein
 *    "Skenk nou ↑" wat terug na hulle rol. Dit KIES niks en maak geen vorm oop
 *    nie — die mens kies self;
 *  · groot, donker, linksbelynde teks op 'n ligte grond; geen karrousel, geen
 *    "Lees meer", net afblaai.
 *
 * `modus`: 'opspringer' (die maandelikse venster, met "Nie nou nie") of 'blad'
 * (/support). `begin`: 'getuienisse' spring reguit na "Aan die ander kant van
 * die foon". Die bydraevorms is die BESTAANDE vorms (`onMaandeliks`,
 * `onEenmalig`); hulle maak bo-oor hierdie blad oop, en wie hulle toemaak, is
 * terug op presies dieselfde plek hier.
 *
 * Android-reëls (CLAUDE.md): geen transform/opacity op :active, geen
 * backdrop-filter; die swewende knoppie word met marges gesentreer. */
export default function SteunVerhaal({ modus = 'blad', begin = null, onMaandeliks, onEenmalig, onSluit }) {
  const rolRef = useRef(null)
  const knoppieRef = useRef(null)
  const onderRef = useRef(null)
  const getuienisRef = useRef(null)
  const [knoppiesWeg, setKnoppiesWeg] = useState(false)
  const [onderSigbaar, setOnderSigbaar] = useState(false)
  const getelRef = useRef(false)

  /* Die telling (net totale, sien steunMeet.js): een keer per oopmaak. Die
     ref hou dit by een, ook as React se StrictMode die effek twee keer loop. */
  useEffect(() => {
    if (getelRef.current) return
    getelRef.current = true
    telSteun(modus === 'opspringer' ? 'opspringerGewys' : 'bladOop')
  }, [modus])

  function maandeliks() {
    telSteun(`maandeliks_${modus}`); onthouBron(modus)
    onMaandeliks && onMaandeliks()
  }
  function eenmalig() {
    telSteun(`eenmalig_${modus}`); onthouBron(modus)
    onEenmalig && onEenmalig()
  }

  /* "Skenk nou ↑" swewend: net as die twee knoppies NIE op die skerm is nie,
     en ook nie wanneer die groot knoppie onderaan reeds sigbaar is nie (twee
     dieselfde knoppies op een skerm verwar). */
  useEffect(() => {
    const wortel = rolRef.current
    if (!wortel || typeof IntersectionObserver === 'undefined') return
    const w1 = new IntersectionObserver(([e]) => setKnoppiesWeg(!e.isIntersecting), { root: wortel, threshold: 0 })
    const w2 = new IntersectionObserver(([e]) => setOnderSigbaar(e.isIntersecting), { root: wortel, threshold: 0 })
    if (knoppieRef.current) w1.observe(knoppieRef.current)
    if (onderRef.current) w2.observe(onderRef.current)
    return () => { w1.disconnect(); w2.disconnect() }
  }, [])

  /* /support#getuienisse: reguit na die getuienisse. Ná die uitleg, sodat die
     hoogte reeds daar is. */
  useEffect(() => {
    if (begin !== 'getuienisse') return
    const t = setTimeout(() => {
      const w = rolRef.current, g = getuienisRef.current
      if (w && g) w.scrollTop = g.offsetTop - 64
    }, 0)
    return () => clearTimeout(t)
  }, [begin])

  function naKnoppies() {
    const w = rolRef.current, k = knoppieRef.current
    if (!w || !k) return
    const doel = Math.max(0, k.offsetTop - 80)
    try { w.scrollTo({ top: doel, behavior: 'smooth' }) } catch { w.scrollTop = doel }
  }

  return (
    <div className={`sv-steun sv-steun-${modus}`} role="dialog" aria-modal="true" aria-label={STEUN_DEEL_TITEL} ref={rolRef}>
      <div className="sv-steun-kop">
        <button type="button" className="sv-steun-toe" onClick={onSluit} aria-label="Maak toe">
          Maak toe <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div className="sv-steun-lyf">
        <h1 className="sv-steun-titel">{STEUN_OPSKRIF}</h1>
        {STEUN_INLEIDING.map((p, i) => <p key={i} className="sv-steun-p">{p}</p>)}

        <div className="sv-steun-knoppies" ref={knoppieRef}>
          <button type="button" className="sv-steun-knop sv-steun-knop-maand" onClick={maandeliks}>
            {STEUN_KNOP_MAANDELIKS}
          </button>
          <button type="button" className="sv-steun-knop sv-steun-knop-een" onClick={eenmalig}>
            {STEUN_KNOP_EENMALIG}
          </button>
          <p className="sv-steun-gratis">{STEUN_ONDER_KNOPPIES}</p>
          {modus === 'opspringer' && (
            <button type="button" className="sv-steun-niknou" onClick={onSluit}>Nie nou nie</button>
          )}
        </div>

        <section id="getuienisse" className="sv-steun-getuienisse" ref={getuienisRef}>
          <h2 className="sv-steun-titel2">{GETUIENIS_OPSKRIF}</h2>
          <p className="sv-steun-p">{GETUIENIS_INLEIDING}</p>
          {GETUIENISSE.map((g, i) => (
            <article key={i} className="sv-steun-getuienis">
              <h3 className="sv-steun-gkop">{g.kop}</h3>
              {g.teks.map((p, j) => <p key={j} className="sv-steun-p">{p}</p>)}
            </article>
          ))}
        </section>

        <section className="sv-steun-slot">
          <h2 className="sv-steun-titel2">{SLOT_OPSKRIF}</h2>
          {SLOT_TEKS.map((p, i) => <p key={i} className="sv-steun-p">{p}</p>)}
          <p className="sv-steun-p sv-steun-groet">{SLOT_GROET[0]}<br />{SLOT_GROET[1]}</p>
        </section>

        <button type="button" className="sv-steun-knop sv-steun-knop-maand sv-steun-onderaan" ref={onderRef} onClick={naKnoppies}>
          {STEUN_KNOP_ONDERAAN}
        </button>
      </div>

      {knoppiesWeg && !onderSigbaar && (
        <div className="sv-steun-sweef">
          <button type="button" className="sv-steun-sweef-knop" onClick={naKnoppies}>Skenk nou ↑</button>
        </div>
      )}
    </div>
  )
}
