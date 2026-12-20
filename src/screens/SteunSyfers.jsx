import { useState } from 'react'
import { steunSyfers } from '../data/steunMeet'

/* ── 📊 Werk die skenk-blad? (Admin → 🕊️ Getuienisse) ──
 *
 * Net totale — geen name, geen fone. Op 'n KNOPPIE gehaal, nie by elke oopmaak
 * nie (tien dokument-lesings, dieselfde besluit as die radio en Reels).
 * "Betaal" is wie ná 'n knoppie werklik van PayFast af teruggekom het. */
export default function SteunSyfers({ geheim }) {
  const [syfers, setSyfers] = useState(null)
  const [besig, setBesig] = useState(false)

  async function haal() {
    setBesig(true)
    try {
      const r = await fetch('/api/steun-tel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim || '' },
        body: JSON.stringify({ doen: 'tellers' }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.fout || `Fout ${r.status}`)
      setSyfers(steunSyfers(d.tellers))
    } catch (e) { setSyfers({ fout: e.message }) }
    setBesig(false)
  }

  const ry = (titel, x, gewysWoord) => (
    <div style={{ background: '#fff', border: '1px solid #ECE4D6', borderRadius: 12, padding: '12px 14px', marginTop: 10 }}>
      <b style={{ fontSize: 16 }}>{titel}</b>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 12px', marginTop: 8, fontSize: 15 }}>
        <span>{gewysWoord}</span><b>{x.gewys}</b>
        <span>op "Maandelikse Hoop-Vennoot" gedruk</span><b>{x.maandeliks}</b>
        <span>op "Eenmalige bydrae" gedruk</span><b>{x.eenmalig}</b>
        <span>het werklik betaal</span><b>{x.betaal}</b>
      </div>
    </div>
  )

  return (
    <div className="admin-section">
      <div className="admin-section-title">📊 Werk die skenk-blad?</div>
      <p style={{ fontSize: 14, color: '#5A5464', margin: '4px 0 10px' }}>
        Net totale — geen name, geen fone. Die maandelikse opspringer wys van die 25ste tot maandeinde, en weer van die 1ste tot die 4de.
      </p>
      <button className="admin-save-btn" onClick={haal} disabled={besig}>{besig ? 'Besig…' : (syfers ? '↻ Haal weer' : 'Wys die getalle')}</button>
      {syfers && syfers.fout && <p style={{ color: '#B3261E' }}>Kon nie die getalle haal nie: {syfers.fout}</p>}
      {syfers && !syfers.fout && (
        <>
          {ry('Die maandelikse opspringer', syfers.opspringer, 'keer gewys')}
          {ry('/support (en die kaartjies se skakel)', syfers.blad, 'keer oopgemaak')}
          <p style={{ fontSize: 15, marginTop: 10 }}>"Lees ’n paar getuienisse →" op die kaartjies gedruk: <b>{syfers.kaartGetuienisse}</b></p>
        </>
      )}
    </div>
  )
}
