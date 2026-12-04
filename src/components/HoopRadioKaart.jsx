/* Die ingang na Hoop Radio, op Luister, onder Vandag se Tyd met God.
 *
 * Dewald, 4 Desember 2026, met sy eie ontwerp: *"Nee op luister nou maak dit
 * meer sin."* Die radio speel sy stemboodskap drie keer 'n dag — dit hoort
 * by die stemboodskappe, nie by die boeke nie.
 *
 * Hierdie lêer bestaan sodat Luister.jsx EEN reël bykry (dieselfde patroon as
 * TydMetGodKaart.jsx); Luister se navigasie word nie aangeraak nie.
 *
 * · Sy ontwerp is in CSS GETEKEN, nie as prent ingesit nie: die prent het die
 *   tye ingebak ("07:00 · 12:00 · 20:00"), en die tye kom uit die admin. 'n
 *   Kaart wat 12:00 sê terwyl die boodskap om 12:30 speel, lieg.
 * · Die tye kom uit die radio se eie KAS op die foon (`hoopRadioKas`, geskryf
 *   wanneer die radio oopmaak) — geen ekstra versoek op Luister nie, die blad
 *   wat om 06:30 duisende fone tegelyk laat land. Nog nooit oopgemaak nie →
 *   die verstek-tye, wat dieselfde is as wat die admin by verstek het.
 * · "NUUT · PROEFLOPIE", soos Dewald gevra het: dit is nog in proef.
 * · Die sonsondergang is 'n `radial-gradient` en die berge 'n SVG as
 *   agtergrond op 'n ONDEURSIGTIGE knoppie — geen `<img>`, geen `filter`, geen
 *   `transform` op `:active` nie (CLAUDE.md, die Android-strepe). */
import { useState } from 'react'
import { skoonInstellings } from '../data/hoopRadio'
import './HoopRadioKaart.css'

export function radioTye() {
  let ins = null
  try { ins = (JSON.parse(localStorage.getItem('hoopRadioKas') || 'null') || {}).instellings } catch {}
  return skoonInstellings(ins).dhTye
}

export default function HoopRadioKaart() {
  /* EEN keer gelees: Luister herteken sowat vier keer per sekonde terwyl 'n
     stemboodskap speel, en die kas dra die radio se hele lys. */
  const [tye] = useState(radioTye)
  return (
    <button className="hrk" onClick={() => window.dispatchEvent(new CustomEvent('open-hoop-radio'))} aria-label="Maak Hoop Radio oop">
      <span className="hrk-ikoon" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 10a17 17 0 0 0 0 24M34 10a17 17 0 0 1 0 24M19 15a10 10 0 0 0 0 14M29 15a10 10 0 0 1 0 14" />
          <circle cx="24" cy="22" r="3" fill="currentColor" stroke="none" />
          <path d="M24 25l-7 19M24 25l7 19M19.5 37h9M21.5 31h5" />
        </svg>
      </span>
      <span className="hrk-lyn" aria-hidden="true" />
      <span className="hrk-teks">
        <span className="hrk-proef">Nuut · proeflopie</span>
        <span className="hrk-titel">Hoop Radio</span>
        <span className="hrk-onder">24 uur per dag · Hoop in Jesus</span>
      </span>
      <span className="hrk-speel" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" /></svg>
      </span>
      {tye.length > 0 && (
        <span className="hrk-tye">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" />
            <path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" strokeWidth="2.6" />
          </svg>
          <span>Daaglikse boodskap: {tye.join(' · ')}</span>
        </span>
      )}
    </button>
  )
}
