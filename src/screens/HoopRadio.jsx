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
import { drempelsOor, tikTyd } from '../data/radioMeet'
import { verdeel, opLug, naOp, dagRooster, keuseByEinde, landing, programmeVanDag, programNou, skoonInstellings, weekRooster, mengSiklus, WEEKDAG_NAAM } from '../data/hoopRadio'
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
  weekgebed: 'Gebed',
  ekstern: 'Program',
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

/* ── Die telling (Dewald, 4 Desember 2026) ──
   Net totale: hoeveel keer oopgemaak, op speel gedruk, en langer as 5, 15 en 60
   minute geluister. Die eenheid is 'n SESSIE (een oopmaak van hierdie skerm),
   en elke drempel word getel op die oomblik dat hy oorgesteek word — sien
   src/data/radioMeet.js. 'n Telling wat misluk, breek niks: geen wag, geen fout
   op die skerm. `keepalive`, sodat 'n drempel wat net voor die toemaak kom,
   steeds uitgaan. */
function tel(wat) {
  try {
    fetch('/api/hoop-radio', {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doen: 'tel', wat }),
    }).catch(() => {})
  } catch {}
}

function isIos() {
  try {
    const ua = navigator.userAgent || ''
    return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  } catch { return false }
}

export default function HoopRadio({ onClose, sigbaar = true, onToe, onToon, onSpeel }) {
  const [lys, setLys] = useState(() => leesKas())
  const [laaiFout, setLaaiFout] = useState(false)
  const [speel, setSpeel] = useState(false)
  const [besig, setBesig] = useState(false)
  const [nou, setNou] = useState(null)        // die item wat nou speel
  const [stukkend, setStukkend] = useState(false)
  const [steunOop, setSteunOop] = useState(false)
  /* "Daar is meer hieronder" (Dewald, 4 Desember 2026: *"Add pyltjie om te wys
     jy kan af scroll... want die donasie kaart is ver onder."*). Dieselfde
     reël as Tyd met God se `.tmg-meer`: net as daar meer as 48px onder die
     rand lê, en weg sodra sy self gerol het — nie weer op hierdie oopmaak nie.
     Gemeet by elke rol en elke grootteverandering, dus sien niemand op 'n
     groot skerm hom nie. */
  const hrRef = useRef(null)
  const steunRef = useRef(null)
  const gerol = useRef(false)
  const [meer, setMeer] = useState(false)
  const el0 = useRef(null)
  const el1 = useRef(null)
  const aktief = useRef(0)                    // watter element nou speel
  const voorRef = useRef(null)                // { idx, dag, index, fout } — die volgende, reeds aan die laai
  const plekRef = useRef(null)                // { dag, index } — waar in die rooster ons nou speel
  const ontsluit = useRef(false)
  const lysRef = useRef(lys)
  const foute = useRef(0)
  const speelRef = useRef(false)
  /* Hierdie sessie se luistertyd. `laasTik` is 0 wanneer niks speel nie, dus
     tel 'n pouse, 'n laai of 'n hang nooit as luister nie. */
  const meet = useRef({ gelui: 0, laasTik: 0, speelGetel: false })
  const elVan = i => (i === 0 ? el0.current : el1.current)
  const [log, setLog] = useState([])
  const skryf = (t) => {
    if (!DEBUG) return
    const d = new Date()
    const tyd = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
    setLog(l => [`${tyd} ${t}`, ...l].slice(0, 40))
  }

  /* Een oopmaak is een sessie. Die ref-hek hou dit by EEN, ook as React die
     effek twee keer loop (StrictMode in dev doen dit). */
  const oopGetel = useRef(false)
  useEffect(() => { if (oopGetel.current) return; oopGetel.current = true; tel('oop') }, [])

  /* Elke `timeupdate` van die element wat NOU speel, tel die klok sedert die
     vorige een (hoogstens 15s — 'n foon wat geslaap het, tel nie). */
  function opTyd(i) {
    const a = elVan(i)
    const m = meet.current
    if (i !== aktief.current || !a || a.paused || !speelRef.current) { m.laasTik = 0; return }
    const nouMs = Date.now()
    const d = tikTyd(m.laasTik, nouMs)
    m.laasTik = nouMs
    if (!d) return
    const voor = m.gelui
    m.gelui += d
    drempelsOor(voor, m.gelui).forEach(wat => { skryf(`telling: ${wat}`); tel(wat) })
  }

  useEffect(() => {
    const e = hrRef.current
    if (!e) return
    function meet() {
      if (e.scrollTop > 24) gerol.current = true
      const onder = e.scrollHeight - e.clientHeight - e.scrollTop
      setMeer(!gerol.current && onder > 48)
    }
    meet()
    e.addEventListener('scroll', meet, { passive: true })
    window.addEventListener('resize', meet)
    let ro = null
    try { ro = new ResizeObserver(meet); ro.observe(e); if (e.lastElementChild) ro.observe(e.lastElementChild) } catch {}
    return () => { e.removeEventListener('scroll', meet); window.removeEventListener('resize', meet); try { ro && ro.disconnect() } catch {} }
  }, [lys])
  function rolAf() {
    const k = steunRef.current
    try { k ? k.scrollIntoView({ behavior: 'smooth', block: 'end' }) : hrRef.current.scrollBy({ top: 400, behavior: 'smooth' }) } catch {}
  }

  /* Die radio besit die sluitskerm solank hy oop is (Luister se hek kyk hierna).
     By toemaak sê hy dit hardop (`hoop-radio-toe`), sodat Luister die
     sluitskerm dadelik weer vat — anders het 'n stemboodskap wat die radio
     laat stop het, geen knoppies op die sluitskerm nie. */
  useEffect(() => {
    window.__hoopRadioOop = true
    return () => {
      window.__hoopRadioOop = false
      try { window.dispatchEvent(new CustomEvent('hoop-radio-toe')) } catch {}
    }
  }, [])

  // App moet weet of die radio speel: "Terug" steek hom dan net weg.
  useEffect(() => { try { onSpeel && onSpeel(speel) } catch {} }, [speel]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Ander klank in die app ──
     Speel die radio in die agtergrond en iemand druk 'n stemboodskap (of enige
     ander klank of video in die app), gaan die radio TOE. Twee klanke tegelyk is
     'n stukkende app. `play` borrel nie, dus luister ons in die vang-fase. */
  const sigbaarRef = useRef(sigbaar)
  sigbaarRef.current = sigbaar
  useEffect(() => {
    function opAnderSpeel(e) {
      const t = e.target
      if (!t || t === el0.current || t === el1.current) return
      if (typeof HTMLMediaElement !== 'undefined' && !(t instanceof HTMLMediaElement)) return
      // Op die radio-skerm self wen die radio: die ander klank hou op.
      if (sigbaarRef.current) { if (speelRef.current) { try { t.pause() } catch {} } return }
      skryf('ander klank begin: radio toe')
      speelRef.current = false
      for (const a of [el0.current, el1.current]) { try { a && a.pause() } catch {} }
      window.__hoopRadioOop = false
      try { onToe && onToe() } catch {}
    }
    document.addEventListener('play', opAnderSpeel, true)
    return () => document.removeEventListener('play', opAnderSpeel, true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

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

  /* Die lys: die foon se kas dadelik, dan die bediener — en daarna elke tien
     minute weer, en wanneer die skerm terugkom ná vyf minute. Sonder dit het 'n
     foon wat van 06:00 af luister, nooit van die boodskap gehoor wat om 06:30
     opgelaai is nie: om 07:00 het elke ander foon die Daaglikse Hoop gespeel en
     hy musiek, en hy was die res van die dag uit pas. Die GET word op die rand
     gekas, dus kos dit amper niks. */
  const laasHaal = useRef(0)
  useEffect(() => {
    let dood = false
    function haal() {
      laasHaal.current = Date.now()
      fetch('/api/hoop-radio')
        .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then(d => {
          if (dood || !d || !Array.isArray(d.items)) return
          const ou = lysRef.current
          if (ou && JSON.stringify(ou.items) === JSON.stringify(d.items) && JSON.stringify(ou.instellings) === JSON.stringify(d.instellings)) return
          lysRef.current = d
          setLys(d)
          try { localStorage.setItem(KAS, JSON.stringify(d)) } catch {}
        })
        .catch(() => { if (!dood && !lysRef.current) setLaaiFout(true) })
    }
    haal()
    const t = setInterval(haal, 10 * 60 * 1000)
    const sigbaar = () => { if (!document.hidden && Date.now() - laasHaal.current > 5 * 60 * 1000) haal() }
    document.addEventListener('visibilitychange', sigbaar)
    return () => { dood = true; clearInterval(t); document.removeEventListener('visibilitychange', sigbaar) }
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
        title: titel, artist: item && item.soort === 'gasLiedjie' ? `${item.kunstenaar || 'JesusPOD'} · Hoop Radio` : 'Hoop Radio', album: 'Daaglikse Hoop',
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
    if (plek && plek.dag === e.dag && plek.index === e.index && plek.url === e.item.url && oud && oud.currentSrc && oud.currentSrc !== STIL && !oud.error) {
      idx = aktief.current                         // dieselfde item: net soek en speel
      soek(oud, e, true)
    } else if (v && !v.fout && v.dag === e.dag && v.index === e.index && v.url === e.item.url) {
      idx = v.idx                                   // reeds gebuffer
      soek(elVan(idx), e, lewend)
    } else {
      idx = 1 - aktief.current
      laaiIn(elVan(idx), e, lewend)
    }
    const nuut = elVan(idx)
    if (oud && nuut !== oud) { try { oud.pause() } catch {} }
    aktief.current = idx
    plekRef.current = { dag: e.dag, index: e.index, url: e.item.url }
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
    const l = landing(items, ins, o)
    speelInskrywing(l.e, l.lewend, l.lewend ? 'lewend' : 'lewend (intro eers)')
  }

  /* By 'n einde (of 'n stukkende lêer): die volgende in die rooster. */
  function speelVolgende() {
    const plek = plekRef.current
    if (!plek) { speelLewend(); return }
    const { items, ins } = bron()
    /* Het die lys intussen verander (nuwe inhoud), wys ons plek in die rooster
       dalk na 'n ander item. Dan is "die volgende" betekenisloos: na die lewende
       uitsending, soos elke ander foon. */
    const hier = dagRooster(items, ins, plek.dag, Date.now())[plek.index]
    if (!hier || hier.item.url !== plek.url) { skryf('lys het verander: na die lewende uitsending'); voorRef.current = null; speelLewend(); return }
    const n = naOp(items, ins, plek.dag, plek.index)
    if (n && keuseByEinde(Date.now(), n.begin, hier.item.rol, n.item.rol) === 'volgende') speelInskrywing(n, false, 'volgende')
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
    voorRef.current = { idx, dag: n.dag, index: n.index, url: n.item.url, fout: false }
    laaiIn(a, n, false)
  }

  function begin() {
    const eie = [el0.current, el1.current]
    // Ander klank in die app hou op: twee spelers tegelyk is 'n stukkende app.
    document.querySelectorAll('audio').forEach(el => { if (!eie.includes(el)) { try { el.pause() } catch {} } })
    setStukkend(false); foute.current = 0
    speelRef.current = true; setSpeel(true)
    if (!meet.current.speelGetel) { meet.current.speelGetel = true; tel('speel') }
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
    speelRef.current = false; setSpeel(false); meet.current.laasTik = 0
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
  /* Die JesusPOD-krediet (die lisensie vra dit): onderaan die blad en in die
     weekrooster solank die mengsel aan is — NIE by die speler nie (Dewald, 29
     Desember 2026: "Haal die sin uit wat sê music by jesus pod"). */
  const gasAan = !!(inhoud && mengSiklus(insNou, inhoud))
  const gasNou = speel && nou && nou.soort === 'gasLiedjie'
  /* Die weekrooster: uit dieselfde reëls as die uitsending (weekRooster). */
  const [weekOop, setWeekOop] = useState(false)
  const weekRef = useRef(null)
  const week = lys ? weekRooster(lys.items, lys.instellings, Date.now()) : []
  const nouHM = (() => { const d = new Date(Date.now() + 2 * 3600e3); return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}` })()
  /* Vandag se programme bo die weekrooster-knoppie (Dewald, 29 Desember 2026):
     die HELE dag, uit dieselfde weekRooster, een reël elk; wat reeds verby is,
     staan dof. Dewald, 30 Desember 2026: *"Dit wys nie vandag se hele program
     nie"* — dit was hoogstens drie. Is vandag s'n verby, wys môre s'n. */
  const kortTitel = t => /Daaglikse Hoop/.test(t) && !/^Tema/.test(t) ? 'Daaglikse Hoop' : (/^Tema · /.test(t) ? t : t.split(' · ')[0])
  const vandagAl = week.length ? week[0].rye.filter(r => r.soort === 'program') : []
  const programLys = vandagAl.some(r => r.tyd > nouHM)
    ? { wanneer: 'Vandag op Hoop Radio', rye: vandagAl.map(r => ({ ...r, verby: r.tyd <= nouHM })) }
    : (week[1] ? { wanneer: 'Môre op Hoop Radio', rye: week[1].rye.filter(r => r.soort === 'program') } : null)

  return (
    <>
    <div className={`hr${sigbaar ? '' : ' hr-weg'}`} role="dialog" aria-label="Hoop Radio" ref={hrRef} aria-hidden={sigbaar ? undefined : 'true'}>
      {[0, 1].map(i => (
        <audio
          key={i}
          ref={i === 0 ? el0 : el1}
          preload="auto"
          onEnded={() => opKlaar(i)}
          onError={() => opFout(i)}
          onPlaying={() => opSpeel(i)}
          onWaiting={() => { if (i === aktief.current) { setBesig(true); meet.current.laasTik = 0; skryf(`wag ${i}`) } }}
          onPause={() => { skryf(`pouse ${i}`); if (i === aktief.current) meet.current.laasTik = 0 }}
          onTimeUpdate={() => opTyd(i)}
          onStalled={() => skryf(`haper ${i}`)}
        />
      ))}
      <div className="hr-kop">
        <button className="hr-terug" onClick={() => onClose && onClose(speelRef.current)} aria-label="Terug">‹ Terug</button>
      </div>

      <div className="hr-lyf">
        {/* Die SPELER vul die skerm (onder die mikrofoon, soos altyd); die
            skenk-kaart staan direk daaronder en sy bokant loer uit — 'n mens
            rol af. Langs mekaar op een skerm het die kaart die titel tot oor
            die mikrofoon gedruk (kykRadioSkenk.mjs meet dit). */}
        <div className="hr-speler">
        {/* Dewald, 4 Desember 2026: die radio gaan lewendig terwyl hy nog musiek
            maak — en dit moet so sê. 'n Hapering in iets wat sê dit is nuut,
            word vergewe; in iets wat klaar lyk, lyk dit na 'n stukkende app. */}
        <span className="hr-proef">Nuut · proeflopie</span>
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
                  <span className="hr-nou-etiket">{nou.rol === 'program' || nou.rol === 'ekstern' ? `Program · ${nou.program || ''}` : (ROL_WOORD[nou.rol] || 'Hoop Radio')}</span>
                  <span className="hr-nou-titel">{titelVan(nou)}</span>
                  {speel && nou.rol === 'ekstern' && nou.spreker && <span className="hr-nou-kunstenaar">{nou.spreker}</span>}
                  {speel && nou.rol === 'ekstern' && nou.krediet && <span className="hr-nou-kunstenaar hr-nou-krediet">{nou.krediet}</span>}
                  {gasNou && nou.kunstenaar && <span className="hr-nou-kunstenaar">{nou.kunstenaar}</span>}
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
            {programLys && programLys.rye.length > 0 && (
              <div className="hr-vandag" aria-label={programLys.wanneer}>
                <span className="hr-vandag-kop">{programLys.wanneer}</span>
                <ul>
                  {programLys.rye.map((r, k) => (
                    <li key={k} className={r.verby ? 'hr-vandag-verby' : undefined}>
                      <span className="hr-vandag-tyd">{r.label ? r.label.replace(/^Ná die /, 'ná ') : r.tyd}</span>
                      <span className="hr-vandag-wat">{kortTitel(r.titel)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button className="hr-weekknop" aria-expanded={weekOop} onClick={() => {
              setWeekOop(o => !o)
              setTimeout(() => { try { weekRef.current && weekRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }) } catch {} }, 60)
            }}>📅 {weekOop ? 'Maak die weekrooster toe' : 'Sien die weekrooster'}</button>
            {stukkend && (
              <p className="hr-status">Die radio kon nie speel nie. Kyk jou verbinding en druk weer speel.</p>
            )}
          </>
        )}
        {/* In die gaping tussen die speler en die skenk-kaart, nie bo-oor die
            kaart nie — daar het hy die hartjie bedek. */}
        {meer && inhoud && !leeg && (
          <button className="hr-meer" onClick={rolAf} aria-label="Daar is meer hieronder — rol af">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
        )}
        </div>

        {inhoud && !leeg && weekOop && (
          <div className="hr-week" ref={weekRef} aria-label="Hoop Radio se weekrooster">
            <h2 className="hr-week-titel">Die week op Hoop Radio</h2>
            <p className="hr-week-wenk">Tussen die programme speel musiek, gebede en boodskappe van hoop. Alle tye is SA-tyd.</p>
            {week.map((d, i) => (
              <div className="hr-week-dag" key={d.dag} data-vandag={i === 0 ? 'ja' : undefined}>
                <h3 className="hr-week-dagnaam">{i === 0 ? 'Vandag' : i === 1 ? 'Môre' : WEEKDAG_NAAM[d.weekdag]} <span>{Number(d.datum.slice(8))} {['Jan', 'Feb', 'Mrt', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Des'][Number(d.datum.slice(5, 7)) - 1]}</span></h3>
                <ul>
                  {d.rye.map((r, k) => {
                    const nouHier = i === 0 && (r.soort === 'musiek'
                      ? (r.tot > r.tyd ? (nouHM >= r.tyd && nouHM < r.tot) : (nouHM >= r.tyd || nouHM < r.tot))
                      : false)
                    return (
                      <li key={k} className={`hr-week-ry ${r.soort}${nouHier ? ' nou' : ''}`}>
                        <span className={`hr-week-tyd${r.label ? ' lang' : ''}`}>{r.label ? r.label : r.tyd}{r.tot ? `–${r.tot}` : ''}</span>
                        <span className="hr-week-wat">{r.soort === 'musiek' ? `Musiek: ${r.titel}` : r.titel}{nouHier ? ' · nou' : ''}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
            {gasAan && <a className="hr-krediet hr-week-krediet" href="https://jesuspod.com" target="_blank" rel="noopener noreferrer">Music by JesusPOD.com</a>}
          </div>
        )}

        {inhoud && !leeg && (
          <>
            {/* ── Die skenk-kaart (Dewald, 4 Desember 2026, met sy eie ontwerp:
                "I think the donation button should look something like this...
                if they klik it they get the option like the rest of the app
                eenmalig of maandeliks"). Die radio kos data vir elke luisteraar.
                EEN goue knoppie; 'n druk vou die twee keuses oop, en hulle maak
                dieselfde twee skenk-vensters oop as oral in die app
                (open-donation / open-hoop-vennoot, z-index 10000 — bo die radio).
                Geen eie betaalpad nie, en die musiek speel deur terwyl die
                venster oop is. ── */}
            <div className="hr-steun" ref={steunRef}>
              <svg className="hr-steun-hart" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.9 1.3 5.1 3 1.2-1.7 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
                <path d="M7.5 12.5l2.5-2.3 2.2 1.8 2.4-2.2 1.9 1.6" />
              </svg>
              <h2 className="hr-steun-titel">Help ons om hoop uit te saai</h2>
              <p className="hr-steun-teks">Hoop Radio is gratis om na te luister, maar jou ondersteuning help ons om die radio aan die gang te hou en meer mense met die evangelie te bereik.</p>
              {!steunOop ? (
                <button className="hr-steun-goud" onClick={() => setSteunOop(true)}>♡ Ondersteun Hoop Radio</button>
              ) : (
                <div className="hr-steun-ry">
                  <button className="hr-steun-knop" onClick={() => window.dispatchEvent(new CustomEvent('open-donation'))}>Eenmalige skenking</button>
                  <button className="hr-steun-knop" onClick={() => window.dispatchEvent(new CustomEvent('open-hoop-vennoot'))}>Maandelikse skenking</button>
                </div>
              )}
            </div>
            <p className="hr-proef-reel">Ons bou nog aan Hoop Radio. Meer musiek kom binnekort.</p>
            {gasAan && <p className="hr-proef-reel">Gasmusiek: <a className="hr-krediet" href="https://jesuspod.com" target="_blank" rel="noopener noreferrer">Music by JesusPOD.com</a></p>}
          </>
        )}
      </div>
      {DEBUG && (
        <pre className="hr-log">{log.join('\n') || 'Logboek: druk speel…'}</pre>
      )}
    </div>
    {/* Die radio speel in die agtergrond: 'n klein balkie onder op die skerm.
        Die knoppie staan LINKS — die sweefende BYBEL-knoppie hang regs oor elke
        skerm (dieselfde les as Luister se speelbalkie), vandaar die 90px regs. */}
    {!sigbaar && (
      <div className="hr-balk" role="region" aria-label="Hoop Radio speel">
        <button className="hr-balk-speel" onClick={speel ? pouseer : begin} aria-label={speel ? 'Pouseer die radio' : 'Speel die radio'}>
          {speel ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" /></svg>
          )}
        </button>
        <button className="hr-balk-lyf" onClick={() => onToon && onToon()} aria-label="Maak Hoop Radio oop">
          <span className="hr-balk-naam">📻 Hoop Radio</span>
          <span className="hr-balk-titel">{nou && ROL_WOORD[nou.rol] ? titelVan(nou) : 'Musiek, gebede en boodskappe van hoop'}</span>
        </button>
        <button className="hr-balk-toe" onClick={() => { pouseer(); onToe && onToe() }} aria-label="Maak die radio toe">✕</button>
      </div>
    )}
    </>
  )
}
