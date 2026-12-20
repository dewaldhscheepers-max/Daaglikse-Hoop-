import SteunVerhaal from '../components/SteunVerhaal'

/* ────────────────────────────────────────────────────────────
   Die steunblad agter die eie skakel: /support (ook /steun, /go/support,
   ?steun=1), en /support#getuienisse reguit na die getuienisse.

   Sedert 20 Desember 2026 is dit Dewald se volle verhaal met die twaalf
   getuienisse — dieselfde komponent en dieselfde teks as die maandelikse
   opspringer (`SteunVerhaal`, `src/data/steunInhoud.js`).

   Dit is nie 'n betaalmuur nie: "Maak toe ✕" staan altyd bo-aan. Die twee
   knoppies stuur presies dieselfde gebeurtenisse as die res van die app, dus
   loop dit deur die bestaande PayFast-vloei.
   ──────────────────────────────────────────────────────────── */
export default function Steun({ onSluit, begin = null }) {
  return (
    <SteunVerhaal
      modus="blad"
      begin={begin}
      onMaandeliks={() => window.dispatchEvent(new CustomEvent('open-hoop-vennoot'))}
      onEenmalig={() => window.dispatchEvent(new CustomEvent('open-donation'))}
      onSluit={onSluit}
    />
  )
}
