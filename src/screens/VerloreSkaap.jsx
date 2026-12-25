/* ────────────────────────────────────────────────────────────
   99+1 · DIE VERLORE SKAAP

   Dewald, 25 Desember 2026: "Add die speletjie. Sit dit bo die ander
   speletjies... op e-boek blad onder speletjies heel bo."

   Die speletjie is BUITE hierdie kodebasis gebou (die ZIP "99+1 Claude
   Complete") en staan onder public/verlore-skaap/ as 'n eie blad met eie CSS
   en JS. Ons wys dit in 'n RAAM van dieselfde oorsprong — die ZIP se brief
   vra dit uitdruklik ("Avoid injecting the game's unscoped document styles and
   global scripts into an existing SPA"), en dit is dieselfde vorm as Speel saam
   met Mia (KleinHoopMia.jsx).

   · Die raam bestaan net solank die venster oop is: toemaak stop die musiek.
   · Die vordering bly op die foon onder `dh-sheep-v1` (localStorage van
     dieselfde oorsprong) en oorleef toemaak, herlaai en 'n nuwe weergawe.
   · Niks laai voordat 'n mens die kaart druk nie: `verlore-skaap/**` staan in
     vite.config.js se `globIgnores`.
   · Die foon se terug-knoppie maak toe (App.jsx se `oorlegLae`), soos by die
     ander speletjies.
   ──────────────────────────────────────────────────────────── */
import './VerloreSkaap.css'

export default function VerloreSkaap({ onClose }) {
  return (
    <div className="vsk" role="dialog" aria-modal="true" aria-label="99+1 · Die Verlore Skaap">
      <div className="vsk-kop">
        <button className="vsk-terug" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Terug
        </button>
      </div>
      <iframe
        className="vsk-raam"
        src="/verlore-skaap/index.html"
        title="99+1 · Die Verlore Skaap"
        allow="autoplay; clipboard-write; web-share"
      />
    </div>
  )
}
