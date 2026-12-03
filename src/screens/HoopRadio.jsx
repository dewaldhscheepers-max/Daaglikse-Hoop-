/* ── Hoop Radio: die speler ──
 *
 * Dewald, 3 Desember 2026: musiek, radioklanke by elke oorgang, en ná 'n paar
 * liedjies 'n TikTok-boodskap (met sy eie intro) of 'n gebed. Die volgorde self
 * is `volgende()` in src/data/hoopRadio.js — suiwer, met toetse. Hierdie skerm
 * speel net wat dit sê.
 *
 * Wat 'n mens nie uit die kode aflei nie:
 *
 *   · EEN <audio>-element vir alles. Die Android-app se brug (inheemsBrug.js)
 *     skakel die voorgronddiens aan uit die ELEMENT se gebeure, dus speel die
 *     radio ook met die skerm af — dieselfde pad as die stemboodskap;
 *   · geen "volgende"-knoppie nie. Dit is 'n radio, nie 'n speellys nie;
 *   · 'n item wat nie wil laai nie, word oorgeslaan — maar ná vyf agter mekaar
 *     sê die skerm dit eerlik, in plaas van om vir altyd stil te probeer
 *     (dieselfde les as die speler wat lieg);
 *   · klanke, die intro en die jingle wys nie hulle lêernaam nie: die skerm sê
 *     "Hoop Radio", en net liedjies, boodskappe en programme het 'n naam.
 *
 * Die lys kom van /api/hoop-radio (rand-gekas), met die foon se laaste kopie
 * eerste sodat inskakel dadelik is. */
import { useEffect, useRef, useState } from 'react'
import { verdeel, nuweStaat, volgende, programmeVanDag, programNou, skoonInstellings } from '../data/hoopRadio'
import './HoopRadio.css'

const KAS = 'hoopRadioKas'
const MAKS_FOUTE = 5

function leesKas() {
  try { return JSON.parse(localStorage.getItem(KAS) || 'null') } catch { return null }
}

const ROL_WOORD = {
  liedjie: 'Musiek',
  boodskap: 'Boodskap',
  program: 'Program',
}

export default function HoopRadio({ onClose }) {
  const [lys, setLys] = useState(() => leesKas())
  const [laaiFout, setLaaiFout] = useState(false)
  const [speel, setSpeel] = useState(false)
  const [besig, setBesig] = useState(false)
  const [nou, setNou] = useState(null)        // die item wat nou speel
  const [stukkend, setStukkend] = useState(false)
  const klank = useRef(null)
  const staatRef = useRef(nuweStaat(Date.now() % 2147483647))
  const inhoudRef = useRef(null)
  const foute = useRef(0)
  const speelRef = useRef(false)

  // Die lys: die foon se kas dadelik, dan die bediener.
  useEffect(() => {
    let dood = false
    fetch('/api/hoop-radio')
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(d => {
        if (dood || !d || !Array.isArray(d.items)) return
        setLys(d)
        try { localStorage.setItem(KAS, JSON.stringify(d)) } catch {}
      })
      .catch(() => { if (!dood) setLaaiFout(true) })
    return () => { dood = true }
  }, [])

  useEffect(() => { inhoudRef.current = lys ? verdeel(lys.items) : null }, [lys])

  // Toe: stilte, en die element los.
  useEffect(() => () => {
    const a = klank.current
    if (a) { try { a.pause(); a.removeAttribute('src'); a.load() } catch {} }
  }, [])

  function stelMedia(item) {
    try {
      if (!('mediaSession' in navigator) || typeof window.MediaMetadata !== 'function') return
      const titel = ROL_WOORD[item.rol] ? item.naam : 'Hoop Radio'
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: titel, artist: 'Hoop Radio', album: 'Daaglikse Hoop',
        artwork: [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }],
      })
      navigator.mediaSession.setActionHandler('play', () => hervat())
      navigator.mediaSession.setActionHandler('pause', () => pouseer())
    } catch {}
  }

  function speelVolgende() {
    const a = klank.current
    const inhoud = inhoudRef.current
    if (!a || !inhoud) return
    const nu = Date.now()
    const ins = skoonInstellings(lys && lys.instellings)
    const r = volgende(staatRef.current, inhoud, ins, programmeVanDag(lys && lys.items, ins.programTyd, nu), nu)
    staatRef.current = r.staat
    if (!r.item) { setSpeel(false); speelRef.current = false; return }
    const item = r.item
    if (item.rol === 'liedjie' || item.rol === 'boodskap' || item.rol === 'program' || !nou) setNou(item)
    stelMedia(item)
    a.src = item.url
    if (item.beginBy > 0) {
      const spring = () => { try { a.currentTime = item.beginBy } catch {} ; a.removeEventListener('loadedmetadata', spring) }
      a.addEventListener('loadedmetadata', spring)
    }
    setBesig(true)
    a.play().catch(() => {})
  }

  function begin() {
    // Ander klank in die app hou op: twee spelers tegelyk is 'n stukkende app.
    document.querySelectorAll('audio').forEach(el => { if (el !== klank.current) { try { el.pause() } catch {} } })
    setStukkend(false); foute.current = 0
    speelRef.current = true; setSpeel(true)
    const a = klank.current
    if (a && a.currentSrc && !a.error && !a.ended) {
      a.play().catch(() => {})
    } else {
      speelVolgende()
    }
  }
  function hervat() { begin() }
  function pouseer() {
    speelRef.current = false; setSpeel(false)
    try { klank.current && klank.current.pause() } catch {}
  }

  function opKlaar() {
    foute.current = 0
    if (speelRef.current) speelVolgende()
  }
  function opFout() {
    if (!speelRef.current) return
    foute.current += 1
    if (foute.current >= MAKS_FOUTE) {
      speelRef.current = false; setSpeel(false); setBesig(false); setStukkend(true)
      return
    }
    setTimeout(() => { if (speelRef.current) speelVolgende() }, 800)
  }

  const inhoud = lys ? verdeel(lys.items) : null
  const leeg = inhoud && !inhoud.liedjie.length && !inhoud.boodskap.length
  /* Vandag se tema, sodat 'n mens weet wanneer om in te skakel. */
  const insNou = skoonInstellings(lys && lys.instellings)
  const vandag = (() => {
    const pr = programmeVanDag(lys && lys.items, insNou.programTyd, Date.now())
    if (!pr.length) return null
    const op = programNou(pr, Date.now())
    return op ? { titel: op.program.titel, nou: true } : { titel: pr[1].titel, nou: false, verby: Date.now() > pr[1].begin }
  })()

  return (
    <div className="hr" role="dialog" aria-label="Hoop Radio">
      <audio
        ref={klank}
        preload="auto"
        onEnded={opKlaar}
        onError={opFout}
        onPlaying={() => { setBesig(false); foute.current = 0 }}
        onWaiting={() => setBesig(true)}
      />
      <div className="hr-kop">
        <button className="hr-terug" onClick={onClose} aria-label="Terug">‹ Terug</button>
      </div>

      <div className="hr-lyf">
        <h1 className="hr-naam">Hoop Radio</h1>
        <p className="hr-onder">Musiek, gebede en boodskappe van hoop</p>

        {!lys && !laaiFout && <p className="hr-status">Besig om in te skakel…</p>}
        {!lys && laaiFout && <p className="hr-status">Ons kon nie die radio bereik nie. Kyk jou verbinding en probeer weer.</p>}
        {leeg && <p className="hr-status">Hoop Radio kom binnekort.</p>}

        {inhoud && !leeg && (
          <>
            <button className={`hr-speel ${speel ? 'aan' : ''}`} onClick={speel ? pouseer : begin}
              aria-label={speel ? 'Pouseer' : 'Speel Hoop Radio'}>
              {speel ? (
                <svg width="46" height="46" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
              ) : (
                <svg width="46" height="46" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" /></svg>
              )}
            </button>
            <div className="hr-nou" aria-live="polite">
              {speel && besig && <span className="hr-nou-etiket">Besig om te laai…</span>}
              {speel && !besig && nou && (
                <>
                  <span className="hr-nou-etiket">{nou.rol === 'program' ? `Program · ${nou.program || ''}` : (ROL_WOORD[nou.rol] || 'Hoop Radio')}</span>
                  <span className="hr-nou-titel">{ROL_WOORD[nou.rol] ? nou.naam : 'Hoop Radio'}</span>
                </>
              )}
              {!speel && <span className="hr-nou-etiket">Druk speel om in te skakel</span>}
            </div>
            {vandag && !vandag.verby && (
              /* Die ONDERWERP is die grootste reël — dit is wat 'n luisteraar
                 laat besluit om in te skakel (Dewald, 3 Desember 2026). */
              <div className="hr-program">
                <span className="hr-program-etiket">{vandag.nou ? 'Nou op die lug' : 'Volgende program'}</span>
                <span className="hr-program-titel">{vandag.titel}</span>
                {!vandag.nou && <span className="hr-program-tyd">Vandag om {insNou.programTyd}</span>}
              </div>
            )}
            {stukkend && (
              <p className="hr-status">Die radio kon nie speel nie. Kyk jou verbinding en druk weer speel.</p>
            )}
            {/* Die radio kos data vir elke luisteraar, dus 'n SAGTE uitnodiging
                heel onder — dieselfde twee skenk-vorms as Tyd met God se
                klaar-skerm (open-donation / open-hoop-vennoot), geen eie
                betaalpad nie. Geen opspringer en geen goue pil: die speelknoppie
                bly die enigste ding wat skree, en die musiek speel deur terwyl
                die venster oop is. */}
            <div className="hr-steun">
              <p>Hoop Radio is gratis. Help my om dit so te hou:</p>
              <div className="hr-steun-ry">
                <button className="hr-steun-knop" onClick={() => window.dispatchEvent(new CustomEvent('open-donation'))}>Eenmalige skenking</button>
                <button className="hr-steun-knop" onClick={() => window.dispatchEvent(new CustomEvent('open-hoop-vennoot'))}>Maandelikse skenking</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
