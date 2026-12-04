/* ── Hoop Radio: die speler ──
 *
 * Dewald, 3 Desember 2026: musiek, radioklanke by elke oorgang, en ná 'n paar
 * liedjies 'n TikTok-boodskap (met sy eie intro) of 'n gebed. Die volgorde self
 * is die DAGROOSTER in src/data/hoopRadio.js (`opLug`, `naOp`) — suiwer, met
 * toetse, en op elke foon dieselfde: almal hoor op dieselfde oomblik dieselfde
 * ding, soos 'n regte radio. Wie inskakel of terugkom, val in by die lewende
 * uitsending. Hierdie skerm speel net wat die rooster sê.
 *
 * Wat 'n mens nie uit die kode aflei nie:
 *
 *   · TWEE <audio>-elemente: een speel, die ander laai reeds die volgende item
 *     (sien "Twee elemente" hieronder). Die Android-app se brug (inheemsBrug.js)
 *     volg ELKE element se gebeure, dus hou die voorgronddiens aan oor die
 *     oorgang — die volgende element begin lank voor die 5s-wag verby is;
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
import { verdeel, opLug, naOp, keuseByEinde, programmeVanDag, programNou, skoonInstellings, daaglikseHoopVanDag } from '../data/hoopRadio'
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
  daagliks: 'Vandag se Daaglikse Hoop',
  dhIntro: 'Vandag se Daaglikse Hoop',
}

// 'n TikTok-boodskap se lêernaam ("TikTok 38") is vir die admin, nie vir die
// luisteraar nie. Dewald, 3 Desember 2026: "Wys 'n oomblik saam met Dewald
// Scheepers." Een plek, sodat die skerm en die sluitskerm dieselfde sê.
const TIKTOK_TITEL = "'n Oomblik saam met Dewald Scheepers"
function titelVan(item) {
  if (!item || !ROL_WOORD[item.rol]) return 'Hoop Radio'
  if (item.soort === 'tiktok') return TIKTOK_TITEL
  return item.naam
}

/* ── Twee elemente, sodat die radio met die skerm AF aanhou ──
 *
 * Dewald, 3 Desember 2026: *"Op die browser op die link stop die play speel as
 * die liedjie klaar is... as iemand luister moet dit aanhou speel tot hulle dit
 * stop en al gaan hulle uit die app uit... soos met luister nou."*
 *
 * Luister speel EEN lêer; die radio moet by elke einde 'n NUWE lêer begin. Met
 * die skerm af was dit 'n nuwe aflaai op die oomblik dat die foon die minste
 * wil doen — die blad is stil (die vorige lêer het klaar gespeel), die netwerk
 * word gesmoor, en die volgende lêer kom nooit. Nou laai die VOLGENDE item
 * reeds terwyl die huidige speel, in die tweede element (`berei`), en by die
 * einde begin daardie element dadelik: dit is reeds gebuffer, dus is daar geen
 * stilte en geen aflaai op die slegste oomblik nie. Die oorgang is ook naatloos.
 *
 * Die vooruit-item is die volgende inskrywing in die rooster. Is die foon by die
 * einde meer as DRYF_MS van die klok af (die lengtes was nie presies nie, of die
 * lys het intussen verander), spring hy na die lewende uitsending en laai vars.
 *
 * iOS laat 'n element net speel as hy een keer binne 'n TIK begin het; die
 * tweede element kry daarom by die eerste druk 'n stil klankie (`ontsluit`). */
const STIL = (() => {
  try {
    const n = 400, b = new Uint8Array(44 + n), d = new DataView(b.buffer)
    const sk = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i) }
    sk(0, 'RIFF'); d.setUint32(4, 36 + n, true); sk(8, 'WAVE'); sk(12, 'fmt ')
    d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true)
    d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true)
    sk(36, 'data'); d.setUint32(40, n, true); b.fill(128, 44)
    let bin = ''; for (let i = 0; i < b.length; i++) bin += String.fromCharCode(b[i])
    return 'data:audio/wav;base64,' + btoa(bin)
  } catch { return '' }
})()

/* ── Foutlogboek: /radio?debug=1 ──
   Die radio stop op Dewald se foon en nie in 'n blaaier op 'n rekenaar nie. Met
   ?debug=1 wys die skerm die laaste gebeure (einde, speel, pouse, foute, of die
   foon play() geweier het, en wanneer die skerm af en aan gaan), sodat 'n
   skermkiekie van die foon sê wat gebeur het. Sonder die vlag word niks gewys
   en niks gestoor nie. */
const DEBUG = (() => { try { return /(^|[?&])debug=1/.test(location.search) } catch { return false } })()

function isIos() {
  try {
    const ua = navigator.userAgent || ''
    return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  } catch { return false }
}

export default function HoopRadio({ onClose }) {
  const [lys, setLys] = useState(() => leesKas())
  const [laaiFout, setLaaiFout] = useState(false)
  const [speel, setSpeel] = useState(false)
  const [besig, setBesig] = useState(false)
  const [nou, setNou] = useState(null)        // die item wat nou speel
  const [stukkend, setStukkend] = useState(false)
  const el0 = useRef(null)
  const el1 = useRef(null)
  const aktief = useRef(0)                    // watter element nou speel
  const voorRef = useRef(null)                // { idx, dag, index, fout } — die volgende, reeds aan die laai
  const plekRef = useRef(null)                // { dag, index } — waar in die rooster ons nou speel
  const ontsluit = useRef(false)
  const lysRef = useRef(lys)
  const foute = useRef(0)
  const speelRef = useRef(false)
  const elVan = i => (i === 0 ? el0.current : el1.current)
  const [log, setLog] = useState([])
  const skryf = (t) => {
    if (!DEBUG) return
    const d = new Date()
    const tyd = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
    setLog(l => [`${tyd} ${t}`, ...l].slice(0, 40))
  }

  /* Die radio besit die sluitskerm solank hy oop is (Luister se hek kyk hierna). */
  useEffect(() => {
    window.__hoopRadioOop = true
    return () => { window.__hoopRadioOop = false }
  }, [])

  /* Kom die skerm terug terwyl die radio moes speel, en speel niks nie, gaan hy
     vanself voort — nooit 'n speelknoppie vir iemand wat nooit gepouseer het nie. */
  useEffect(() => {
    function opSigbaar() {
      skryf(document.hidden ? 'skerm weg' : 'skerm terug')
      if (document.hidden || !speelRef.current) return
      const a = elVan(aktief.current)
      if (!a || a.paused || a.ended) {
        skryf('herstel ná skerm terug')
        speelLewend()
      }
    }
    document.addEventListener('visibilitychange', opSigbaar)
    return () => document.removeEventListener('visibilitychange', opSigbaar)
  })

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

  useEffect(() => { lysRef.current = lys }, [lys])

  // Toe: stilte, en albei elemente los.
  useEffect(() => () => {
    for (const a of [el0.current, el1.current]) {
      if (a) { try { a.pause(); a.removeAttribute('src'); a.load() } catch {} }
    }
  }, [])

  function stelMedia(item) {
    try {
      if (!('mediaSession' in navigator) || typeof window.MediaMetadata !== 'function') return
      const titel = titelVan(item)
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: titel, artist: 'Hoop Radio', album: 'Daaglikse Hoop',
        artwork: [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }],
      })
      navigator.mediaSession.setActionHandler('play', () => { skryf('sluitskerm: speel'); hervat() })
      navigator.mediaSession.setActionHandler('pause', () => { skryf('sluitskerm: pouse'); pouseer() })
      for (const a of ['seekbackward', 'seekforward', 'seekto']) { try { navigator.mediaSession.setActionHandler(a, null) } catch {} }
      navigator.mediaSession.playbackState = 'playing'
    } catch {}
  }

  /* ── Een radio vir almal ──
   * Die foon volg die DAGROOSTER (`opLug`, `naOp` in hoopRadio.js): wat nou op
   * die lug is, is op elke foon dieselfde item op dieselfde sekonde. By 'n einde
   * speel die VOLGENDE item in die rooster van voor af — tensy die foon meer as
   * DRYF_MS van die klok af is, dan spring hy na die lewende uitsending. */
  function bron() {
    const l = lysRef.current
    return { items: (l && l.items) || [], ins: (l && l.instellings) || {} }
  }

  /* Waar in die LÊER ons moet wees: die program se eie beginpunt (`beginBy`), plus
     — as ons die lewende uitsending volg — hoe lank die item al op die lug is.
     Dit word op die oomblik van die sprong bereken, nie toe die laai begin het
     nie: 'n lêer wat drie sekondes neem om te laai, is drie sekondes verder. */
  function lêerPlek(e, lewend) {
    return (Number(e.item.beginBy) || 0) + (lewend ? Math.max(0, (Date.now() - e.begin) / 1000) : 0)
  }
  /* Spring net as die lêer dit toelaat (die doel binne `seekable`). 'n Lêer wat
     nie spring-baar is nie, speel van waar hy is — nooit 'n lus wat elke keer
     weer probeer en die lêer so van voor af laat begin nie. */
  function soek(a, e, lewend) {
    const doel = lêerPlek(e, lewend)
    if (doel < 0.5) return true
    try {
      if (Math.abs((a.currentTime || 0) - doel) <= 1.5) return true
      const sb = a.seekable
      if (!sb || !sb.length || sb.end(sb.length - 1) < doel) return false
      a.currentTime = doel
      return true
    } catch { return false }
  }
  function laaiIn(a, e, lewend) {
    a.preload = 'auto'
    a.src = e.item.url
    if (lêerPlek(e, lewend) >= 0.5) {
      // By die metadata, en weer by canplay as dit nog nie kon nie — hoogstens
      // drie pogings, dan speel hy net.
      let pogings = 0
      const los = () => { a.removeEventListener('loadedmetadata', probeer); a.removeEventListener('canplay', probeer) }
      function probeer() {
        if (!(a.currentSrc || a.src || '').includes(e.item.url)) return los()
        pogings++
        if (soek(a, e, lewend) || pogings >= 3) los()
      }
      a.addEventListener('loadedmetadata', probeer)
      a.addEventListener('canplay', probeer)
    }
    try { a.load() } catch {}
  }

  /* Speel een inskrywing van die rooster — `lewend`: op die klok se plek daarin,
     anders van die begin af. */
  function speelInskrywing(e, lewend, hoe) {
    const v = voorRef.current
    voorRef.current = null
    const plek = plekRef.current
    const oud = elVan(aktief.current)
    let idx
    if (plek && plek.dag === e.dag && plek.index === e.index && oud && oud.currentSrc && oud.currentSrc !== STIL && !oud.error) {
      idx = aktief.current                         // dieselfde item: net soek en speel
      soek(oud, e, true)
    } else if (v && !v.fout && v.dag === e.dag && v.index === e.index) {
      idx = v.idx                                   // reeds gebuffer
      soek(elVan(idx), e, lewend)
    } else {
      idx = 1 - aktief.current
      laaiIn(elVan(idx), e, lewend)
    }
    const nuut = elVan(idx)
    if (oud && nuut !== oud) { try { oud.pause() } catch {} }
    aktief.current = idx
    plekRef.current = { dag: e.dag, index: e.index }
    const item = e.item
    if (ROL_WOORD[item.rol] || !nou) setNou(item)
    stelMedia(item)
    if (nuut.readyState < 3) setBesig(true)
    const plekS = lêerPlek(e, lewend)
    skryf(`${hoe}: ${item.rol} ${item.naam}${plekS > 1 ? ` @${Math.round(plekS)}s` : ''}${v && idx === v.idx ? ' (gebuffer)' : ''}`)
    nuut.play().then(() => skryf('play ok')).catch(er => skryf('play geweier: ' + (er && er.name)))
  }

  /* Na wat NOU op die lug is. */
  function speelLewend() {
    const { items, ins } = bron()
    const o = opLug(items, ins, Date.now())
    if (!o) { setSpeel(false); speelRef.current = false; return }
    speelInskrywing(o, true, 'lewend')
  }

  /* By 'n einde (of 'n stukkende lêer): die volgende in die rooster. */
  function speelVolgende() {
    const plek = plekRef.current
    if (!plek) { speelLewend(); return }
    const { items, ins } = bron()
    const n = naOp(items, ins, plek.dag, plek.index)
    if (n && keuseByEinde(Date.now(), n.begin) === 'volgende') speelInskrywing(n, false, 'volgende')
    else { skryf('agter: terug na die lewende uitsending'); speelLewend() }
  }

  /* Die volgende item in die rooster laai reeds in die ANDER element. */
  function berei() {
    const plek = plekRef.current
    if (voorRef.current || !plek) return
    const { items, ins } = bron()
    const n = naOp(items, ins, plek.dag, plek.index)
    if (!n) return
    const idx = 1 - aktief.current
    const a = elVan(idx)
    if (!a) return
    voorRef.current = { idx, dag: n.dag, index: n.index, fout: false }
    laaiIn(a, n, false)
  }

  function begin() {
    const eie = [el0.current, el1.current]
    // Ander klank in die app hou op: twee spelers tegelyk is 'n stukkende app.
    document.querySelectorAll('audio').forEach(el => { if (!eie.includes(el)) { try { el.pause() } catch {} } })
    setStukkend(false); foute.current = 0
    speelRef.current = true; setSpeel(true)
    if (!ontsluit.current && isIos() && STIL) {
      ontsluit.current = true
      const b = elVan(1 - aktief.current)
      if (b && !b.currentSrc) { try { b.src = STIL; b.play().then(() => b.pause()).catch(() => {}) } catch {} }
    }
    // 'n Radio: wie weer druk, hoor wat NOU op die lug is.
    speelLewend()
  }
  function hervat() { begin() }
  function pouseer() {
    speelRef.current = false; setSpeel(false)
    try { const a = elVan(aktief.current); a && a.pause() } catch {}
  }

  function opKlaar(i) {
    skryf(`einde ${i}${i === aktief.current ? '' : ' (nie aktief)'}`)
    if (i !== aktief.current) return
    foute.current = 0
    if (speelRef.current) speelVolgende()
  }
  function opFout(i) {
    const fe = elVan(i) && elVan(i).error
    skryf(`fout ${i} kode ${fe ? fe.code : '?'}${i === aktief.current ? '' : ' (vooruit)'}`)
    if (i !== aktief.current) {
      // Die vooruit-lêer wou nie laai nie: vergeet hom, die einde laai vars.
      if (voorRef.current && voorRef.current.idx === i) voorRef.current.fout = true
      return
    }
    if (!speelRef.current) return
    foute.current += 1
    if (foute.current >= MAKS_FOUTE) {
      speelRef.current = false; setSpeel(false); setBesig(false); setStukkend(true)
      return
    }
    setTimeout(() => { if (speelRef.current) speelVolgende() }, 800)
  }
  function opSpeel(i) {
    skryf(`speel ${i}`)
    if (i !== aktief.current) return
    setBesig(false); foute.current = 0
    try { navigator.mediaSession && (navigator.mediaSession.playbackState = 'playing') } catch {}
    berei()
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
  /* Wanneer vandag se Daaglikse Hoop-boodskap weer speel — 'n rede om terug
     te kom. Net as daar vandag 'n boodskap IS, en net 'n tyd wat nog kom. */
  const dhVolgende = (() => {
    const t = Date.now()
    const g = daaglikseHoopVanDag(lys && lys.items, insNou.dhTye, t).find(p => p.begin > t)
    if (!g) return ''
    return g.id.split('@')[2]
  })()
  const dhNou = nou && (nou.rol === 'daagliks' || nou.rol === 'dhIntro')

  return (
    <div className="hr" role="dialog" aria-label="Hoop Radio">
      {[0, 1].map(i => (
        <audio
          key={i}
          ref={i === 0 ? el0 : el1}
          preload="auto"
          onEnded={() => opKlaar(i)}
          onError={() => opFout(i)}
          onPlaying={() => opSpeel(i)}
          onWaiting={() => { if (i === aktief.current) { setBesig(true); skryf(`wag ${i}`) } }}
          onPause={() => skryf(`pouse ${i}`)}
          onStalled={() => skryf(`haper ${i}`)}
        />
      ))}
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
                  <span className="hr-nou-titel">{titelVan(nou)}</span>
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
            {dhVolgende && !(speel && dhNou) && (
              <p className="hr-dh">Vandag se Daaglikse Hoop speel weer om <b>{dhVolgende}</b></p>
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
      {DEBUG && (
        <pre className="hr-log">{log.join('\n') || 'Logboek: druk speel…'}</pre>
      )}
    </div>
  )
}
