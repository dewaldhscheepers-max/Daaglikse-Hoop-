/* ── Hoop Radio in die admin ──
 *
 * Dewald se "DH Radio"-vouer op sy foon: Musiek (24), Radio klanke (13),
 * TikTok boodskappe (44), een Jingle en een "Speel voor TikTok boodskap".
 * Hierdie oortjie is daardie vouers: een blok per soort, en elke blok neem
 * BAIE lêers op een slag — niemand gaan 44 boodskappe een vir een oplaai nie.
 *
 * · Die lêers gaan na Storage onder `audio/` (plat naam, soos 'n stemnota),
 *   en `audio/` word nooit deur die diensketter gekas nie;
 * · elke lêer se LENGTE word hier gelees (`loadedmetadata`) en saam gestoor —
 *   die programme se "wie middel-in inskakel"-reël het dit later nodig;
 * · die lys self skryf die BEDIENER (`/api/hoop-radio`), met die admin-geheim;
 * · 'n nuwe jingle of intro VERVANG die oue: daar is net een van elk.
 *
 * Wat hy hier kan stel: hoeveel liedjies tussen boodskappe, en ná elke
 * hoeveelste boodskap die jingle speel. Die volgorde self is
 * src/data/hoopRadio.js. */
import { useEffect, useRef, useState } from 'react'
import { storage } from '../firebase'
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage'
import { SOORT_NAAM, skoonInstellings } from '../data/hoopRadio'
import './RadioAdmin.css'

const BLOKKE = [
  { soort: 'liedjie', wenk: 'Die liedjies. Hulle word geskommel; elkeen speel een keer voor enige weer speel.', baie: true },
  { soort: 'klank', wenk: 'Die kort radioklanke wat by elke oorgang speel.', baie: true },
  { soort: 'tiktok', wenk: 'Die TikTok-boodskappe. Die intro hieronder speel direk voor elkeen.', baie: true },
  { soort: 'gebed', wenk: 'Kort gebede. Hulle speel tussen die boodskappe in, sonder die TikTok-intro.', baie: true },
  { soort: 'tiktokIntro', wenk: 'Een lêer wat voor elke TikTok-boodskap speel. \'n Nuwe een vervang die oue.', baie: false },
  { soort: 'jingle', wenk: 'Speel wanneer iemand inskakel, en ná elke paar boodskappe. \'n Nuwe een vervang die oue.', baie: false },
]

function lengteVan(lêer) {
  return new Promise(klaar => {
    try {
      const url = URL.createObjectURL(lêer)
      const a = new Audio()
      const los = d => { try { URL.revokeObjectURL(url) } catch {} ; klaar(Number.isFinite(d) && d > 0 ? d : 0) }
      a.preload = 'metadata'
      a.onloadedmetadata = () => los(a.duration)
      a.onerror = () => los(0)
      setTimeout(() => los(0), 8000)
      a.src = url
    } catch { klaar(0) }
  })
}

function naamVan(lêer) {
  return String(lêer.name || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ').trim()
}

function minute(s) {
  const n = Math.round(Number(s) || 0)
  return n ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : ''
}

export default function RadioAdmin({ geheim }) {
  const [items, setItems] = useState(null)
  const [ins, setIns] = useState(skoonInstellings())
  const [fout, setFout] = useState('')
  const [besig, setBesig] = useState(null)       // { soort, klaar, totaal, pers }
  const [insBesig, setInsBesig] = useState(false)
  const [insStoor, setInsStoor] = useState('')
  const insette = useRef({})

  async function pos(liggaam) {
    const r = await fetch('/api/hoop-radio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim || '' },
      body: JSON.stringify(liggaam),
    })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(d.fout || `Fout ${r.status}`)
    return d
  }

  async function laai() {
    try {
      const d = await pos({ doen: 'lees' })
      setItems(d.items || [])
      setIns(skoonInstellings(d.instellings))
      setFout('')
    } catch (e) { setFout('Kon nie die radio se lys lees nie: ' + e.message) }
  }
  useEffect(() => { laai() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function laaiOp(soort, lêers) {
    const lys = Array.from(lêers || []).filter(f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|opus)$/i.test(f.name))
    if (!lys.length) { setFout('Kies klanklêers (mp3, m4a, wav).'); return }
    const enkel = !BLOKKE.find(b => b.soort === soort).baie
    const werk = enkel ? lys.slice(0, 1) : lys
    setFout('')
    const oud = enkel ? (items || []).filter(i => i.soort === soort) : []
    const nuut = []
    const misluk = []
    for (let i = 0; i < werk.length; i++) {
      const f = werk[i]
      setBesig({ soort, klaar: i, totaal: werk.length, pers: 0 })
      try {
        const duur = await lengteVan(f)
        const ext = (f.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3'
        const veilig = naamVan(f).replace(/[^a-zA-Z0-9]/g, '_').slice(0, 40) || 'klank'
        const sRef = ref(storage, `audio/radio_${soort}_${Date.now()}_${veilig}.${ext}`)
        const url = await new Promise((reg, verkeerd) => {
          const t = uploadBytesResumable(sRef, f, { contentType: f.type || 'audio/mpeg' })
          t.on('state_changed',
            s => setBesig({ soort, klaar: i, totaal: werk.length, pers: Math.round(s.bytesTransferred / s.totalBytes * 100) }),
            verkeerd,
            async () => { try { reg(await getDownloadURL(t.snapshot.ref)) } catch (e) { verkeerd(e) } })
        })
        nuut.push({ soort, naam: naamVan(f) || 'Sonder naam', url, duur })
        // Elke 10 lêers skryf ons reeds: val die blad halfpad toe, is die
        // werk tot dusver nie weg nie.
        if (nuut.length >= 10) { await pos({ doen: 'voegBy', items: nuut.splice(0) }) }
      } catch (e) { misluk.push(f.name) }
    }
    try {
      if (nuut.length) await pos({ doen: 'voegBy', items: nuut })
      for (const o of oud) await pos({ doen: 'verwyder', id: o.id })
    } catch (e) { setFout('Die lys kon nie gestoor word nie: ' + e.message) }
    setBesig(null)
    if (misluk.length) setFout(`${misluk.length} lêer(s) kon nie oplaai nie: ${misluk.slice(0, 5).join(', ')}${misluk.length > 5 ? '…' : ''}`)
    if (insette.current[soort]) insette.current[soort].value = ''
    laai()
  }

  async function verwyder(it) {
    if (!window.confirm(`Haal "${it.naam}" uit die radio?`)) return
    try { await pos({ doen: 'verwyder', id: it.id }); laai() } catch (e) { setFout(e.message) }
  }

  async function stoorIns() {
    setInsBesig(true); setInsStoor('')
    try {
      const d = await pos({ doen: 'instellings', ...ins })
      setIns(skoonInstellings(d.instellings)); setInsStoor('✅ Gestoor. Fone kry dit binne \'n paar minute.')
    } catch (e) { setInsStoor('Kon nie stoor nie: ' + e.message) }
    setInsBesig(false)
  }

  return (
    <div className="rda">
      <div className="admin-section">
        <div className="admin-section-title">📻 Hoop Radio</div>
        <p className="rda-wenk">Liedjie → radioklank → liedjie → radioklank → TikTok-intro → boodskap → radioklank → liedjie. Elke foon skommel self.</p>
        <button className="rda-oop" onClick={() => window.dispatchEvent(new CustomEvent('open-hoop-radio'))}>▶ Maak die radio oop</button>
      </div>

      <div className="admin-section">
        <div className="admin-section-title">Hoe die radio speel</div>
        <label className="rda-getal">
          <span>Liedjies tussen boodskappe</span>
          <input type="number" min="1" max="10" value={ins.liedjiesTussen}
            onChange={e => setIns(v => ({ ...v, liedjiesTussen: e.target.value }))} />
        </label>
        <label className="rda-getal">
          <span>Jingle ná elke … boodskappe <small>(0 = net by inskakel)</small></span>
          <input type="number" min="0" max="20" value={ins.jingleElke}
            onChange={e => setIns(v => ({ ...v, jingleElke: e.target.value }))} />
        </label>
        <button className="rda-stoor" onClick={stoorIns} disabled={insBesig}>{insBesig ? 'Besig…' : 'Stoor'}</button>
        {insStoor && <p className="rda-wenk">{insStoor}</p>}
      </div>

      {fout && <p className="rda-fout">{fout}</p>}
      {items === null && !fout && <p className="rda-wenk">Besig om te laai…</p>}

      {items && BLOKKE.map(b => {
        const hier = items.filter(i => i.soort === b.soort)
        const dié = besig && besig.soort === b.soort
        return (
          <div className="admin-section rda-blok" key={b.soort} data-soort={b.soort}>
            <div className="admin-section-title">{SOORT_NAAM[b.soort]} <span className="rda-tel">{hier.length}</span></div>
            <p className="rda-wenk">{b.wenk}</p>
            <label className={`rda-kies ${besig ? 'gesper' : ''}`}>
              {b.baie ? '↑ Kies lêers (een of baie)' : (hier.length ? '↻ Vervang' : '↑ Kies die lêer')}
              <input type="file" accept="audio/*" multiple={b.baie} disabled={!!besig}
                ref={el => { insette.current[b.soort] = el }}
                onChange={e => laaiOp(b.soort, e.target.files)} />
            </label>
            {dié && (
              <p className="rda-vordering">Laai op: {besig.klaar + 1} van {besig.totaal} · {besig.pers}%</p>
            )}
            {hier.length > 0 && (
              <ul className="rda-lys">
                {hier.map(it => (
                  <li key={it.id}>
                    <span className="rda-naam">{it.naam}</span>
                    <span className="rda-duur">{minute(it.duur)}</span>
                    <button className="rda-weg" onClick={() => verwyder(it)} aria-label={`Haal ${it.naam} uit`}>🗑</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      })}
    </div>
  )
}
