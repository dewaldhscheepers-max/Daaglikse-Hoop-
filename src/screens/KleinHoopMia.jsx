/* ────────────────────────────────────────────────────────────
   SPEEL SAAM MET MIA — die kinderspeletjie onder "Vir klein kinders"

   Dewald, 23 Desember 2026: "Bou dit so." Die speletjie self is gebou buite
   hierdie kodebasis (die ZIP "Klein Hoop vir Claude") en staan ONVERANDERD
   onder public/klein-hoop/ — behalwe vier Android-reëls in speel.css/speel.js
   (sien CLAUDE.md, "Speel saam met Mia"). Dit is 'n eie blad met eie CSS; ons
   wys dit in 'n RAAM van dieselfde oorsprong, sodat sy CSS en ons s'n nooit
   aan mekaar raak nie.

   · Die raam bestaan net solank die venster oop is. Toemaak haal hom uit, en
     daarmee stop die klank en verdwyn die dag se regmerkies. Die foon onthou
     net EEN getal: waar die kind in Mia se pad is (`kleinHoop.pad`).
   · Die 6 MB (prente en 129 klankies) laai eers wanneer 'n kind die kaart
     druk. Die raam se lêers is nie in die diensketter se vooraf-kas nie
     (`globIgnores` in vite.config.js), en klank word in elk geval nooit gekas
     nie (`magKas`).
   · Daar is GEEN "Terug"-balk bo die raam nie. Dewald wou 'n slot sodat die
     kind net in die speletjie bly; die enigste uitgang is die slot (regs bo)
     plus 'n som, en dan waai die speletjie `mia-toe` op die raam.
   · Die foon se terug-knoppie loop deur App.jsx: ons vra die speletjie self
     (`kleinHoopTerug()`). In Mia se pad sê dit ALTYD "hanteer" — op die
     tuisblad wys dit die somvraag — sodat 'n kind nie met die terug-knoppie uit
     die speletjie kan kom nie. Net 'n raam wat nog nie gelaai het nie, laat
     die venster toegaan.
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
