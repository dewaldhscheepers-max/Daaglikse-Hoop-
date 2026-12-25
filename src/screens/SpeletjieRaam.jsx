/* ────────────────────────────────────────────────────────────
   'n Speletjie wat BUITE hierdie kodebasis gebou is, in 'n raam

   Dewald stuur speletjies as 'n ZIP (99+1 · Die Verlore Skaap op 25 Desember
   2026, Bou Jou Paradys dieselfde dag). Elkeen staan onder public/<naam>/ as 'n
   eie blad met eie CSS en JS, en word hier in 'n RAAM van dieselfde oorsprong
   gewys — die ZIP's se brief vra dit uitdruklik ("do not inject unscoped CSS or
   global scripts into unrelated app screens"). Dieselfde vorm as Speel saam met
   Mia (KleinHoopMia.jsx).

   · Die raam bestaan net solank die venster oop is: toemaak stop die musiek.
   · Elke speletjie se vordering bly in localStorage van dieselfde oorsprong
     (sy eie sleutel), en oorleef toemaak, herlaai en 'n nuwe weergawe.
   · Niks laai voordat 'n mens die kaart druk nie (`globIgnores`).
   · Die foon se terug-knoppie maak toe (App.jsx se `oorlegLae`).
   ──────────────────────────────────────────────────────────── */
import './SpeletjieRaam.css'

export default function SpeletjieRaam({ src, titel, grond = '#1c3f36', kop = '#153e35', onClose }) {
  return (
    <div className="spr" role="dialog" aria-modal="true" aria-label={titel} style={{ background: grond }}>
      <div className="spr-kop" style={{ background: kop }}>
        <button className="spr-terug" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Terug
        </button>
      </div>
      <iframe
        className="spr-raam"
        src={src}
        title={titel}
        style={{ background: grond }}
        allow="autoplay; clipboard-write; web-share"
      />
    </div>
  )
}
