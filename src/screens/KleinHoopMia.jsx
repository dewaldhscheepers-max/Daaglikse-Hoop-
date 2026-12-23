/* ────────────────────────────────────────────────────────────
   SPEEL SAAM MET MIA — die kinderspeletjie onder "Vir klein kinders"

   Dewald, 23 Desember 2026: "Bou dit so." Die speletjie self is gebou buite
   hierdie kodebasis (die ZIP "Klein Hoop vir Claude") en staan ONVERANDERD
   onder public/klein-hoop/ — behalwe vier Android-reëls in speel.css/speel.js
   (sien CLAUDE.md, "Speel saam met Mia"). Dit is 'n eie blad met eie CSS; ons
   wys dit in 'n RAAM van dieselfde oorsprong, sodat sy CSS en ons s'n nooit
   aan mekaar raak nie.

   · Die raam bestaan net solank die venster oop is. Toemaak haal hom uit, en
     daarmee stop die klank en verdwyn die dag se regmerkies (die speletjie
     stoor niks op die foon nie — dit is sy ontwerp).
   · Die 6 MB (prente en 129 klankies) laai eers wanneer 'n kind die kaart
     druk. Die raam se lêers is nie in die diensketter se vooraf-kas nie
     (`globIgnores` in vite.config.js), en klank word in elk geval nooit gekas
     nie (`magKas`).
   · Die foon se terug-knoppie loop deur App.jsx (`miaTerugOfSluit`): eers
     vra ons die speletjie self om terug te gaan (`kleinHoopTerug()`), en net
     op sy tuisblad maak ons die venster toe.
   ──────────────────────────────────────────────────────────── */
import { useEffect, useRef } from 'react'
import './KleinHoopMia.css'

export const MIA_ADRES = '/klein-hoop/index.html'

/* App.jsx se terug-knoppie het die raam nodig. Een venster op 'n slag, dus is
   een veranderlike genoeg. */
let huidigeRaam = null

/* true = die speletjie het die terug-druk self verbruik (bly oop). */
export function miaTerug() {
  try {
    const f = huidigeRaam && huidigeRaam.contentWindow && huidigeRaam.contentWindow.kleinHoopTerug
    return typeof f === 'function' ? !!f() : false
  } catch { return false }
}

export default function KleinHoopMia({ onClose }) {
  const raam = useRef(null)

  useEffect(() => {
    const el = raam.current
    huidigeRaam = el
    /* Escape op die speletjie se tuisblad: die speletjie vra ons om toe te maak. */
    const toe = () => onClose()
    el && el.addEventListener('mia-toe', toe)
    return () => {
      el && el.removeEventListener('mia-toe', toe)
      if (huidigeRaam === el) huidigeRaam = null
    }
  }, [onClose])

  return (
    <div className="khm" role="dialog" aria-modal="true" aria-label="Speel saam met Mia">
      <div className="khm-kop">
        <button className="khm-terug" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Terug na Vir klein kinders
        </button>
      </div>
      <iframe
        ref={raam}
        className="khm-raam"
        src={MIA_ADRES}
        title="Speel saam met Mia"
        allow="autoplay"
      />
    </div>
  )
}
