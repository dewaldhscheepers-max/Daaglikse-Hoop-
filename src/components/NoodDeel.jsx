/* Die nood-deel van 14 Desember 2026 — WhatsApp en Facebook was af, en die
   mense wat Dewald se boodskap gewoonlik op WhatsApp kry, sou dit nie vandag
   kry nie. Een opspringer, net vandag, een keer per foon: deel per SMS, of
   kopieer die skakel. Die reëls staan in src/data/noodDeel.js.

   `isBesig` is 'n funksie (App se refs), want refs laat niks herteken nie: hy
   word elke paar sekondes gevra totdat die opspringer kan wys. */
import { useEffect, useState } from 'react'
import { magWys, saDatum, gesienSleutel, deelSkakel, deelTeks, smsAdres, kiesNota } from '../data/noodDeel'
import './NoodDeel.css'

/* Elke keer VARS gelees — by die druk self. Wanneer die opspringer opkom, het
   Luister dalk nog nie vandag se boodskap gehaal nie; teen die tyd dat iemand
   druk, het hy. */
function huidigeTeks() {
  let notas = []
  try { notas = JSON.parse(localStorage.getItem('cachedNotes') || '[]') } catch {}
  return deelTeks(deelSkakel(kiesNota(notas, Date.now())))
}

export default function NoodDeel({ isBesig }) {
  const [oop, setOop] = useState(false)
  const [gekopieer, setGekopieer] = useState(false)

  useEffect(() => {
    let klaar = false
    const kyk = () => {
      if (klaar) return
      const nou = Date.now()
      let gesien = false
      try { gesien = !!localStorage.getItem(gesienSleutel(saDatum(nou))) } catch {}
      let besig = false
      try { besig = !!(isBesig && isBesig()) } catch {}
      if (!magWys({ nou, gesien, besig })) return
      klaar = true
      /* Gesien sodra hy WYS, en die dag se vraag is hiermee gevra: geen
         donasie- of e-boek-opspringer bo-op hierdie een nie. */
      try {
        localStorage.setItem(gesienSleutel(saDatum(nou)), '1')
        localStorage.setItem('lastPopupDate', new Date().toISOString().slice(0, 10))
      } catch {}
      window.__noodOop = true
      setOop(true)
    }
    const eerste = setTimeout(kyk, 2500)
    const iv = setInterval(kyk, 3000)
    return () => { klaar = true; clearTimeout(eerste); clearInterval(iv) }
  }, [isBesig])

  if (!oop) return null
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''

  async function kopieer() {
    const teks = huidigeTeks()
    let ok = false
    try { await navigator.clipboard.writeText(teks); ok = true } catch {}
    if (!ok) {
      try {
        const t = document.createElement('textarea')
        t.value = teks; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.top = '-1000px'
        document.body.appendChild(t); t.select(); ok = document.execCommand('copy'); t.remove()
      } catch {}
    }
    if (ok) { setGekopieer(true); setTimeout(() => setGekopieer(false), 2500) }
  }

  async function ander() {
    try { await navigator.share({ text: huidigeTeks() }) } catch {}
  }

  return (
    <div className="nd" role="dialog" aria-modal="true" aria-labelledby="nd-kop">
      <div className="nd-kaart">
        <h2 id="nd-kop" className="nd-kop">HELP ONS OM HOOP TE VERSPREI!</h2>
        <p className="nd-lyf">Omdat WhatsApp en Facebook tans probleme ondervind, ontvang duisende mense moontlik nie vandag hulle boodskap nie.</p>
        <p className="nd-lyf">Help ons deur vandag se boodskap per SMS met drie mense te deel.</p>
        <a className="nd-sms" href={smsAdres(huidigeTeks(), ua)}
          onClick={e => { e.currentTarget.href = smsAdres(huidigeTeks(), ua) }}>DEEL PER SMS</a>
        <button type="button" className="nd-kopieer" onClick={kopieer}>
          {gekopieer ? '✓ Gekopieer — plak dit waar jy wil' : 'Kopieer die skakel'}
        </button>
        {typeof navigator !== 'undefined' && navigator.share && (
          <button type="button" className="nd-ander" onClick={ander}>Deel op 'n ander manier</button>
        )}
        <p className="nd-klein">Gewone SMS-koste geld.</p>
        <button type="button" className="nd-toe" onClick={() => { window.__noodOop = false; setOop(false) }}>Maak toe</button>
      </div>
    </div>
  )
}
