import { useState, useEffect, useRef, Fragment } from 'react'
import KinderAdmin from './KinderAdmin'
import RadioAdmin from './RadioAdmin'
import SteunSyfers from './SteunSyfers'
import ReelsAdmin from './ReelsAdmin'
import SorgAdmin from './SorgAdmin'
import AdminGetuienisse from './AdminGetuienisse'
import VolgJesus52Admin from './VolgJesus52Admin'
import { db, storage } from '../firebase'
import { collection, query, orderBy, getDocs, getDoc, setDoc, deleteDoc, doc, onSnapshot, addDoc, limit, where, Timestamp, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage'
import { videoBronUit } from '../data/videoBron'
import { subscribeToNotifications, isSamsungBrowser } from '../firebase'
import { BOOKS as STATIC_BOOKS, UITGEHAAL } from '../data/books'
import { isEngels } from '../data/engelsBoeke'
import { isInkleur } from '../data/inkleurBoeke'
import { bouEposHtml, fotoReel } from '../data/eposOpmaak'
import './Admin.css'
import { reekseUit, stelReeksGelyk } from '../data/reekse'
/* Die opspringer se boeklys hou ses uur. Laai Dewald 'n boek op, moet hy nie
   ses uur wag voordat die app dit kan adverteer nie. */
import { vergeetBoeke } from '../data/eboekLys'
import { lengteVan } from '../utils/klankLengte'
import { klankNaam } from '../data/klankAflaai'
import { isInheemseApp, laaiPdfAf } from '../data/inheemsBrug'

function plaaslikeDatum() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/* ── Die wagwoord ──

   Dit was `const ADMIN_PIN = '2025'` — 'n string in die kode. So 'n string
   beskerm niks: die app se lêers is openbaar en enigiemand kan hulle
   oopmaak en dit lees. 'n Langer wagwoord op dieselfde plek sou presies net
   so oop wees; hy sou net sterker gelyk het.

   Nou weet die app die wagwoord NIE. Wat hier getik word, gaan na
   /api/sorg-sluit, en die BEDIENER vergelyk dit met SORG_ADMIN_GEHEIM wat
   net op Vercel bestaan. Dieselfde wagwoord ontsluit alles, ook Pastorale
   Sorg se boodskappe — een wagwoord, een keer getik.

   Die sleutel word plaaslik gehou sodat Dewald dit nie elke keer hoef te tik
   nie. Dit is DIESELFDE sleutel wat SorgAdmin gebruik. */
const GEHEIM_SLEUTEL = 'sorg_admin_geheim'

function leesGeheim() {
  try { return localStorage.getItem(GEHEIM_SLEUTEL) || '' } catch { return '' }
}

const OORTJIE_SLEUTEL = 'admin_oortjie'
const OORTJIES = ['notes', 'books', 'kinders', 'notif', 'email', 'english', 'video', 'getuienis', 'sorg', 'radio']

/* Wat uit localStorage kom, word nagegaan. 'n Onbekende waarde sou elke
   oortjie leeg laat en soos 'n stukkende admin lyk. */
function leesOortjie() {
  try {
    const o = localStorage.getItem(OORTJIE_SLEUTEL)
    return OORTJIES.includes(o) ? o : 'notes'
  } catch { return 'notes' }
}

export default function Admin({ onClose }) {
  const [pin, setPin]           = useState('')
  const [geheim, setGeheim]     = useState(leesGeheim)
  const [unlocked, setUnlocked] = useState(false)
  const [pinError, setPinError] = useState('')
  const [pinBesig, setPinBesig] = useState(false)
  /* Die oortjie waarop 'n mens laas gewerk het.

     Sewe oortjies pas nie op 'n foon nie — die strook rol, en Sorg is die
     laaste een. Sorg is deesdae die oortjie wat die meeste werk vra, en om
     elke keer eers daarheen te swiep is 'n irritasie wat elke dag herhaal.
     Dit onthou dus waar jy laas was en gaan reguit daarheen. */
  const [activeTab, setActiveTab] = useState(leesOortjie)

  // ── Saturday video state ──
  const [svActive,   setSvActive]   = useState(false)
  const [svVideoId,  setSvVideoId]  = useState('')
  const [svTitle,    setSvTitle]    = useState('')
  const [svSubtitle, setSvSubtitle] = useState('')
  const [svSaving,   setSvSaving]   = useState(false)
  const [svSaved,    setSvSaved]    = useState(false)
  const [svFout,     setSvFout]     = useState('')


  // ── Notes state ──
  const [title, setTitle]             = useState('')
  const [audioFile, setAudioFile]     = useState(null)
  const [scripture, setScripture]     = useState('')
  const [scriptureText, setScriptText]= useState('')
  const [series, setSeries]           = useState('')
  /* Die PLAASLIKE datum, nie UTC nie. `toISOString()` is UTC, en tussen 00:00
     en 02:00 SA-tyd gaf dit GISTER — dan staan die nuwe nota op gister se
     datum, langs gister se nota, en wys die app dalk die verkeerde een as
     "vandag se boodskap". */
  const [publishedAt, setPublishedAt] = useState(plaaslikeDatum)
  const [uploadProgress, setProgress] = useState(0)
  const [uploading, setUploading]     = useState(false)
  const [saving, setSaving]           = useState(false)
  const [saved, setSaved]             = useState(false)
  const [formError, setFormError]     = useState('')
  const [notes, setNotes]             = useState([])
  const [notesLoading, setNotesLoading] = useState(true)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const fileInputRef = useRef(null)

  // ── Wallpaper state ──
  const [wpUploading, setWpUploading] = useState(null)
  const [wpProgress,  setWpProgress]  = useState(0)
  const [wpSaved,     setWpSaved]     = useState(null)
  const [wpTarget,    setWpTarget]    = useState(null)
  const wpInputRef = useRef(null)
  /* Die klank van 'n nota wat REEDS lewendig is, vervang — sien vervangKlank. */
  const [klankTarget, setKlankTarget] = useState(null)
  const [klankBesig,  setKlankBesig]  = useState(null)
  const [klankPers,   setKlankPers]   = useState(0)
  const [klankKlaar,  setKlankKlaar]  = useState(null)
  const [aflaaiBesig, setAflaaiBesig] = useState(null)
  const [aflaaiOop,   setAflaaiOop]   = useState(null)   // nota-id: wys die oop-skakel
  const klankInputRef = useRef(null)

  /* Die vers by 'n BESTAANDE nota — sien beginVers/stoorVers. */
  const [versTarget, setVersTarget] = useState(null)
  const [versRef,    setVersRef]    = useState('')
  const [versTeks,   setVersTeks]   = useState('')
  const [versReeks,  setVersReeks]  = useState('')
  const [versBesig,  setVersBesig]  = useState(false)
  const [versKlaar,  setVersKlaar]  = useState(null)
  const [versFout,   setVersFout]   = useState('')

  /* Die reekse wat REEDS bestaan, uit die notas self. Dit voed 'n `datalist`
     by albei plekke waar 'n reeks getik word. Die besluit is suiwer en staan
     in src/data/reekse.js — sien daardie leer se kop vir waarom dit 'n hek is
     en nie 'n gerief nie. */
  const reekse = reekseUit(notes)

  // ── Recording state ──
  const [recording,    setRecording]    = useState(false)
  const [recordedUrl,  setRecordedUrl]  = useState(null)
  const [recordedBlob, setRecordedBlob] = useState(null)
  const [recordSecs,   setRecordSecs]   = useState(0)
  const mediaRecorderRef = useRef(null)
  const chunksRef        = useRef([])
  const timerRef         = useRef(null)

  // ── Books state ──
  const [bookOverrides, setBookOverrides]     = useState({})
  const [pdfUploading, setPdfUploading]       = useState(null)
  const [pdfProgress, setPdfProgress]         = useState(0)
  const [pdfSaved, setPdfSaved]               = useState(null)
  const pdfInputRef                           = useRef(null)
  const [pdfUploadTarget, setPdfUploadTarget] = useState(null)
  const [coverUploading, setCoverUploading]   = useState(null)
  const [coverProgress, setCoverProgress]     = useState(0)
  const [coverSaved, setCoverSaved]           = useState(null)
  const coverInputRef                         = useRef(null)
  const [coverUploadTarget, setCoverUploadTarget] = useState(null)

  // ── Install count ──
  const [installCount, setInstallCount] = useState(null)

  useEffect(() => {
    if (!unlocked) return
    getDoc(doc(db, 'config', 'saturdayVideo')).then(d => {
      if (d.exists()) {
        setSvActive(d.data().active || false)
        setSvVideoId(d.data().videoId || '')
        setSvTitle(d.data().title || '')
        setSvSubtitle(d.data().subtitle || '')
      }
    }).catch(() => {})
  }, [unlocked])

  /* YouTube OF TikTok (sien src/data/videoBron.js). 'n KORT TikTok-skakel van
     die foon dra nie sy ID nie, dus maak die bediener hom oop — dieselfde
     admin-alleen oplosser as die Reels-invoer. Niks word gestoor voordat daar
     'n egte ID is nie: 'n leë speler op Bid Saam is erger as die ou video. */
  async function handleSvSave() {
    setSvFout('')
    let { bron, id, kort } = videoBronUit(svVideoId)
    if (!bron) {
      setSvFout('Dit lyk nie soos \'n YouTube- of TikTok-videoskakel nie.')
      return
    }
    setSvSaving(true)
    try {
      if (kort) {
        const r = await fetch('/api/reels-skakel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim },
          body: JSON.stringify({ skakel: svVideoId.trim() }),
        })
        const d = await r.json().catch(() => ({}))
        id = d && d.id ? String(d.id) : ''
        if (!id) {
          setSvFout('Ons kon nie die TikTok-skakel oopmaak nie. Probeer weer, of plak die volle skakel.')
          return
        }
      }
      await setDoc(doc(db, 'config', 'saturdayVideo'), { active: svActive, videoId: id, bron, title: svTitle.trim(), subtitle: svSubtitle.trim() })
      setSvVideoId(id)
      setSvSaved(true)
      setTimeout(() => setSvSaved(false), 2500)
    } catch {
      setSvFout('Dit het nie gestoor nie. Probeer weer.')
    } finally {
      setSvSaving(false)
    }
  }

  useEffect(() => {
    if (!unlocked) return
    fetch('/api/count-install', { headers: { 'x-sorg-geheim': geheim } })
      .then(r => r.json())
      .then(d => setInstallCount(d.total ?? 0))
      .catch(() => {})
  }, [unlocked])

  // ── Bulk email state ──
  const [emailCount,     setEmailCount]     = useState(null)
  // Waar die verskil tussen die rou lys en die stuurlys vandaan kom.
  const [lysOpsomming,   setLysOpsomming]   = useState(null)
  /* Die Engelse lys — eers gehaal wanneer hy die knoppie druk. */
  const [enLys,       setEnLys]       = useState(null)
  const [enLysBesig,  setEnLysBesig]  = useState(false)
  const [enLysFout,   setEnLysFout]   = useState('')
  const [topBoeke,    setTopBoeke]    = useState(null)   /* { totaal, boeke } */
  const [topBesig,    setTopBesig]    = useState(false)
  const [topFout,     setTopFout]     = useState('')
  const [soekLys,     setSoekLys]     = useState(null)   /* die Afrikaanse lys se adresse */
  const [soekWoord,   setSoekWoord]   = useState('')
  const [soekBesig,   setSoekBesig]   = useState(false)
  const [soekFout,    setSoekFout]    = useState('')
  const [activeCampaign, setActiveCampaign] = useState(null)
  const [bulkSubject,    setBulkSubject]    = useState('')
  const [bulkBody,       setBulkBody]       = useState('')
  const [eposVoorskou,   setEposVoorskou]   = useState(false)
  /* 📷 'n Foto in die e-pos (Dewald, 20 Desember 2026). */
  const [eposFotoBesig,  setEposFotoBesig]  = useState('')
  const eposTeksRef  = useRef(null)
  const eposFotoRef  = useRef(null)
  /* Waar die wyser laas in die kassie was. Op 'n foon verloor die kassie sy
     fokus sodra die knoppie gedruk word, dus word dit hier onthou. */
  const eposWyserRef = useRef(null)

  /* Verklein die foto op die foon VOORDAT dit oplaai: 'n foon se foto is 3-6 MB,
     en duisende ontvangers sou dit elkeen moes aflaai. 1200px breed, JPEG 85%,
     is skerp genoeg vir 'n e-pos en gewoonlik onder 250 KB. Die doek word nooit
     gewys nie (net gebruik om te verklein). */
  async function verkleinFoto(lêer) {
    const url = URL.createObjectURL(lêer)
    try {
      const prent = await new Promise((klaar, fout) => { const i = new Image(); i.onload = () => klaar(i); i.onerror = fout; i.src = url })
      const skaal = Math.min(1, 1200 / (prent.naturalWidth || 1200))
      const w = Math.round((prent.naturalWidth || 1200) * skaal), h = Math.round((prent.naturalHeight || 800) * skaal)
      const doek = document.createElement('canvas'); doek.width = w; doek.height = h
      const k = doek.getContext('2d', { willReadFrequently: true })
      k.fillStyle = '#ffffff'; k.fillRect(0, 0, w, h)
      k.drawImage(prent, 0, 0, w, h)
      const blob = await new Promise(klaar => doek.toBlob(klaar, 'image/jpeg', 0.85))
      return blob || lêer
    } finally { URL.revokeObjectURL(url) }
  }

  async function voegEposFotoBy(lêer) {
    if (!lêer) return
    if (!/^image\//.test(lêer.type || '')) { alert('Kies asseblief \'n foto.'); return }
    setEposFotoBesig('Besig om die foto op te laai…')
    try {
      const blob = await verkleinFoto(lêer)
      /* 'n EIE naam by elke oplaai: dieselfde naam is dieselfde skakel, en elke
         kas hou die oue (dieselfde les as die nota-wallpaper). */
      const sRef = ref(storage, `covers/epos_${Date.now()}.jpg`)
      await new Promise((klaar, fout) => {
        const taak = uploadBytesResumable(sRef, blob, { contentType: 'image/jpeg', cacheControl: 'public, max-age=31536000, immutable' })
        taak.on('state_changed',
          st => setEposFotoBesig(`Besig om die foto op te laai… ${Math.round(st.bytesTransferred / st.totalBytes * 100)}%`),
          fout, klaar)
      })
      const url = await getDownloadURL(sRef)
      /* Sit die FOTO-reël waar die wyser in die kassie staan (op sy eie
         paragraaf), anders heel bo. */
      setBulkBody(ou => {
        /* Waar die wyser was; nooit gesit nie: ná die eerste paragraaf (die
           titel), sodat die foto nie bo die titel beland nie. */
        let plek = eposWyserRef.current
        if (!Number.isFinite(plek) || plek > ou.length) {
          const eerste = ou.search(/\n\s*\n/)
          plek = eerste >= 0 ? eerste : ou.length
        }
        const voor = ou.slice(0, plek).replace(/\s+$/, '')
        const na = ou.slice(plek).replace(/^\s+/, '')
        return [voor, fotoReel(url), na].filter(Boolean).join('\n\n')
      })
      setEposFotoBesig('✓ Die foto is bygevoeg. Skryf die onderskrif (bv. "Ek en Hennie") op die reël direk onder die FOTO-reël, en druk "👁 Wys hoe die e-pos gaan lyk".')
    } catch (e) {
      setEposFotoBesig('Die foto kon nie oplaai nie: ' + (e && e.message ? e.message : 'probeer weer'))
    }
  }
  const [bulkSending,    setBulkSending]    = useState(false)
  const [bulkResult,     setBulkResult]     = useState(null)
  const [bulkImporting,  setBulkImporting]  = useState(false)
  const [bulkImported,   setBulkImported]   = useState(false)
  const [processResult,  setProcessResult]  = useState(null)

  // ── Email test state ──
  const [testEmailAddr,    setTestEmailAddr]    = useState('dewald.h.scheepers@gmail.com')
  const [testEmailBookId,  setTestEmailBookId]  = useState('')
  const [testEmailBusy,    setTestEmailBusy]    = useState(false)
  const [testEmailResult,  setTestEmailResult]  = useState(null)

  // ── Notification test state ──
  const [notifStatus,  setNotifStatus]  = useState(null)
  const [notifBusy,    setNotifBusy]    = useState(false)
  const [notifDetail,  setNotifDetail]  = useState(null)
  const [swUrl,        setSwUrl]        = useState(null)

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(reg => setSwUrl(reg.active?.scriptURL || reg.scope))
    }
  }, [])

  const [sendAllBusy,   setSendAllBusy]   = useState(false)
  const [sendAllResult, setSendAllResult] = useState(null)
  const [customTitle,   setCustomTitle]   = useState('')
  const [customBody,    setCustomBody]    = useState('')

  /* ── Die Engelse e-poslys ──
     Hierdie twee funksies is per ongeluk saam met LUISTER uitgehaal
     (0c87008), terwyl die knoppies bly staan het — die 🌍-oortjie het dan op
     'n onbekende naam omgeval. */
  async function haalEngelseLys() {
    setEnLysBesig(true); setEnLysFout('')
    try {
      const r = await fetch('/api/epos-engels', { headers: { 'x-sorg-geheim': geheim } })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) setEnLysFout(j.fout || 'Kon nie die lys lees nie')
      else setEnLys(j)
    } catch { setEnLysFout('Kon nie die lys lees nie') }
    setEnLysBesig(false)
  }

  function laaiEngelseLysAf() {
    if (!enLys || !enLys.adresse) return
    const csv = 'email\n' + enLys.adresse.join('\n') + '\n'
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `engelse-eposlys-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  /* ── Aflaaie per boek (freeDownloads, een per e-pos per boek) ── */
  async function haalTopBoeke() {
    setTopBesig(true); setTopFout('')
    try {
      const r = await fetch('/api/boek-aflaaie', { headers: { 'x-sorg-geheim': geheim } })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || !Array.isArray(j.boeke)) setTopFout(j.fout || 'Kon nie die aflaaie lees nie')
      else setTopBoeke(j)
    } catch { setTopFout('Kon nie die aflaaie lees nie') }
    setTopBesig(false)
  }

  /* ── Soek op die Afrikaanse lys ──
     Die lys stoor net ADRESSE, geen name nie. Die lys word EEN keer gehaal en
     dan in die blaaier gefilter — elke letter is dus nie 'n nuwe lesing nie. */
  async function haalSoekLys() {
    setSoekBesig(true); setSoekFout('')
    try {
      const r = await fetch('/api/epos-engels?lys=af', { headers: { 'x-sorg-geheim': geheim } })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || !Array.isArray(j.adresse)) setSoekFout(j.fout || 'Kon nie die lys lees nie')
      else setSoekLys(j.adresse)
    } catch { setSoekFout('Kon nie die lys lees nie') }
    setSoekBesig(false)
  }

  async function handleSendAll() {
    if (!customTitle.trim()) { alert('Voer eers \'n titel in'); return }
    if (!window.confirm(`Stuur aan ALMAL?\n\n"${customTitle.trim()}"\n${customBody.trim()}`)) return
    setSendAllBusy(true)
    setSendAllResult(null)
    try {
      /* Die wagwoord waarmee hy pas oopgesluit het, in 'n kopstuk. Die ou
         `?secret=…` het in die bondel gestaan en enigiemand kon dus 'n
         boodskap aan almal stuur. */
      const r = await fetch('/api/send-notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim },
        body: JSON.stringify({ title: customTitle.trim(), body: customBody.trim() })
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) {
        setSendAllResult(`❌ Misluk (HTTP ${r.status}): ${JSON.stringify(data)}`)
      } else {
        /* Die HELE prentjie, nie net die goeie helfte nie.

           Dit het net "Gestuur aan N mense" gewys. Was daar duisend tokens
           en het driehonderd deurgekom, sou dit "Gestuur aan 300 mense" se
           en niks daarvan verklap dat sewehonderd misluk het nie. */
        const gestuur = (data.fcm?.sent ?? 0) + (data.webpush?.sent ?? 0)
        const totaal  = (data.fcm?.total ?? 0) + (data.webpush?.total ?? 0)
        const misluk  = (data.fcm?.misluk ?? 0) + (data.webpush?.misluk ?? 0)
        const dele = [`✅ Gestuur aan ${gestuur} van ${totaal}`]
        if (misluk) dele.push(`${misluk} misluk`)
        if (data.dood) dele.push(`${data.dood} fone het die app verwyder`)
        /* Hulle is nou UIT die lys uit. Sonder hierdie woord lyk 'n lys wat
           môre kleiner is soos mense wat weggeloop het. */
        if (data.uitgevee) dele.push(`${data.uitgevee} uit die lys uit`)
        if (data.opruimingOorgeslaan) dele.push(`⚠️ opruiming oorgeslaan (${data.opruimingOorgeslaan})`)
        if (data.vapid === false) dele.push('VAPID ontbreek — Firefox kry niks')
        /* Die getal wat waarsku voordat dit weer breek. Vercel kap by 300s
           af; sien jy dit opkruip, kom dit weer. */
        if (data.sekondes) dele.push(`${data.sekondes}s van 300`)
        setSendAllResult(dele.join(' · '))
      }
    } catch (e) {
      setSendAllResult('❌ Netwerkfout: ' + e.message)
    }
    setSendAllBusy(false)
  }

  async function handleTestEmail(allBooks) {
    if (!testEmailBookId) { alert('Kies eers \'n boek'); return }
    setTestEmailBusy(true)
    setTestEmailResult(null)
    try {
      const r = await fetch('/api/test-itn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim },
        body: JSON.stringify({ email: testEmailAddr, bookIds: [testEmailBookId] })
      })
      const data = await r.json()
      setTestEmailResult(data)
    } catch (e) {
      setTestEmailResult({ steps: ['❌ Netwerkfout: ' + e.message] })
    }
    setTestEmailBusy(false)
  }

  async function handleNotifSubscribe() {
    setNotifBusy(true)
    setNotifStatus(null)
    setNotifDetail(null)
    try {
      const perm = await Notification.requestPermission()
      if (perm !== 'granted') { setNotifStatus('denied'); setNotifBusy(false); return }
      const result = await subscribeToNotifications()
      const token = localStorage.getItem('fcmToken')
      setNotifDetail(token ? `Token: ${token.slice(0,30)}…` : 'Geen token')
      setNotifStatus(result.ok ? 'ok' : 'fail')
    } catch (e) { setNotifDetail(e.message); setNotifStatus('fail') }
    setNotifBusy(false)
  }

  async function handleNotifTest() {
    setNotifBusy(true)
    setNotifStatus(null)
    setNotifDetail(null)
    const token = localStorage.getItem('fcmToken')
    if (!token) { setNotifStatus('notoken'); setNotifBusy(false); return }
    try {
      const r = await fetch('/api/test-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim },
        body: JSON.stringify({ token })
      })
      const data = await r.json().catch(() => ({}))
      setNotifDetail(JSON.stringify(data))
      setNotifStatus(r.ok ? 'testsent' : 'fail')
    } catch (e) { setNotifDetail(e.message); setNotifStatus('fail') }
    setNotifBusy(false)
  }

  /* ── Die droëloop ──

     Gaan die hele oggendpad na sonder om vir een mens iets te stuur: die
     diensrekening, die twee lyste, die titel wat sou uitgaan, en of
     vanoggend se outomatiese lopie geloop het.

     Dit bestaan omdat die enigste ander manier om te weet of half-sewe gaan
     werk, was om ses duisend mense 'n kennisgewing te stuur. */
  const [kykBusy,   setKykBusy]   = useState(false)
  const [kykUitslag, setKykUitslag] = useState(null)
  const [repBusy,   setRepBusy]   = useState(false)
  const [repUitslag, setRepUitslag] = useState('')

  /* ── Die repetisie ──
     Die egte oggendlopie, met die egte opskrif uit die egte nota, maar die
     ontvangerslys is net hierdie foon. */
  async function handleRepetisie() {
    const token = localStorage.getItem('fcmToken')
    if (!token) { setRepUitslag('❌ Geen token op hierdie foon — tik eers "Registreer".'); return }
    setRepBusy(true)
    setRepUitslag('')
    try {
      const r = await fetch('/api/send-notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim },
        body: JSON.stringify({ net: token }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok)               setRepUitslag(`❌ ${d.fout || `HTTP ${r.status}`}`)
      else if (d.fcm?.sent)    setRepUitslag(`✅ Gestuur — kyk jou kennisgewings.\n“${d.opskrif}”\n${d.teks}`)
      else                     setRepUitslag(`❌ FCM het dit nie aanvaar nie${d.dood ? ' — hierdie foon se token is dood; tik "Registreer".' : '.'}`)
    } catch (e) {
      setRepUitslag('❌ Netwerkfout: ' + e.message)
    }
    setRepBusy(false)
  }

  async function handleKyk(metDooies = false) {
    setKykBusy(true)
    setKykUitslag(null)
    try {
      const r = await fetch(`/api/send-notifications?kyk=1${metDooies ? '&dooies=1' : ''}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim },
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { setKykUitslag({ fout: d.fout || `HTTP ${r.status}` }); setKykBusy(false); return }
      setKykUitslag(d)
    } catch (e) {
      setKykUitslag({ fout: e.message })
    }
    setKykBusy(false)
  }

  // ── New book form ──
  const [newTitle, setNewTitle]   = useState('')
  const [newDesc, setNewDesc]     = useState('')
  const [newValue, setNewValue]   = useState('')
  const [newEmoji, setNewEmoji]   = useState('📚')
  /* Merk 'n nuwe boek as ENGELS — dan woon hy op /english, nie op die
     Afrikaanse e-boekblad nie. Sien engelsBoeke.js. */
  const [newEngels, setNewEngels] = useState(false)
  /* 'n Kinder-inkleurboek: dieselfde oplaai, maar hy wys by die kinderboeke
     en nie op die e-boekblad nie. Sien src/data/inkleurBoeke.js. */
  const [newInkleur, setNewInkleur] = useState(false)
  const [addingBook, setAddingBook] = useState(false)
  const [bookAdded, setBookAdded] = useState(false)
  /* Watter boek se skrap-vraag oop is, en of die skryf loop. Sien skrapBoek. */
  const [boekSkrap, setBoekSkrap] = useState(null)
  const [boekBesig, setBoekBesig] = useState(false)
  /* ✏️ Die naam van 'n boek wat hy self bygevoeg het. Dewald, 23 November
     2026: "Verander die eboek se naam". Daar was geen manier nie — net skrap
     en weer oplaai, wat die aflaai-tellings by die ou id laat. Net `title`
     word met merge geskryf; die id, PDF en cover bly. */
  const [boekNaam, setBoekNaam] = useState(null) /* { id, titel } */
  async function stoorBoekNaam() {
    const titel = (boekNaam?.titel || '').trim()
    if (!titel) return
    setBoekBesig(true)
    try {
      await setDoc(doc(db, 'books', boekNaam.id), { title: titel }, { merge: true })
      vergeetBoeke()
      setBoekNaam(null)
    } catch (e) { alert('Kon nie die naam stoor nie: ' + e.message) }
    setBoekBesig(false)
  }

  function getAdminTodaySAST() {
    return new Date(Date.now() + 2 * 3600000).toISOString().slice(0, 10)
  }

  function addDays(dateStr, n) {
    const d = new Date(dateStr + 'T12:00:00')
    d.setDate(d.getDate() + n)
    return d.toISOString().slice(0, 10)
  }

  useEffect(() => {
    if (!unlocked) return
    loadNotes()
    const unsub = onSnapshot(collection(db, 'books'), snap => {
      const overrides = {}
      snap.docs.forEach(d => { overrides[d.id] = d.data() })
      setBookOverrides(overrides)
    })
    // Load email subscriber count and active campaign via API (avoids Firestore permission errors)
    fetch('/api/email-status')
      .then(r => r.json())
      .then(d => {
        setEmailCount(d.emailCount || 0)
        setLysOpsomming(d.lys || null)
        if (d.activeCampaign) setActiveCampaign(d.activeCampaign)
      })
      .catch(() => {})
    return unsub
  }, [unlocked])


  async function loadNotes() {
    setNotesLoading(true)
    try {
      const q = query(collection(db, 'notes'), orderBy('publishedAt', 'desc'))
      const snap = await getDocs(q)
      setNotes(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch {}
    setNotesLoading(false)
  }

  function formatTime(s) {
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  }

  function clearRecording() {
    if (recordedUrl) URL.revokeObjectURL(recordedUrl)
    setRecordedUrl(null)
    setRecordedBlob(null)
    setRecordSecs(0)
  }

  async function startRecording() {
    clearRecording()
    setAudioFile(null)
    chunksRef.current = []
    setRecordSecs(0)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', '']
        .find(t => !t || MediaRecorder.isTypeSupported(t))
      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : {})
      mediaRecorderRef.current = mr
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop())
        const mime = mr.mimeType || 'audio/webm'
        const blob = new Blob(chunksRef.current, { type: mime })
        const url  = URL.createObjectURL(blob)
        const ext  = mime.includes('mp4') ? 'm4a' : 'webm'
        const file = new File([blob], `opname_${Date.now()}.${ext}`, { type: mime })
        setRecordedBlob(blob)
        setRecordedUrl(url)
        setAudioFile(file)
      }
      mr.start()
      setRecording(true)
      timerRef.current = setInterval(() => setRecordSecs(s => s + 1), 1000)
    } catch {
      alert('Mikrofoon toegang geweier. Gaan na jou foon se instellings om dit toe te laat.')
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop()
    clearInterval(timerRef.current)
    setRecording(false)
  }

  /* Onthou die oortjie, en bring hom in die strook in sig.

     Sonder die tweede helfte help die eerste helfte niks: die admin sou op
     Sorg oopmaak terwyl die Sorg-oortjie self buite die strook se rand le,
     en dan lyk dit of niks gekies is nie. `inline: 'nearest'` skuif net die
     strook — nie die bladsy en nie die paneel nie. */
  const strookRef = useRef(null)
  useEffect(() => {
    try { localStorage.setItem(OORTJIE_SLEUTEL, activeTab) } catch { /* privaat modus */ }
    const el = strookRef.current && strookRef.current.querySelector('.admin-tab.active')
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [activeTab, unlocked])

  /* Die bediener besluit, nie hierdie kode nie. */
  async function keurWagwoord(w) {
    try {
      const r = await fetch('/api/sorg-sluit', {
        method: 'POST',
        headers: { 'x-sorg-geheim': w },
      })
      const d = await r.json().catch(() => ({}))
      return { ok: !!d.ok, fout: d.fout }
    } catch {
      return { ok: false, fout: 'Ons kon nie by die bediener uitkom nie. Is jy aanlyn?' }
    }
  }

  async function checkPin() {
    const w = pin.trim()
    if (!w || pinBesig) return
    setPinBesig(true)
    setPinError('')
    const d = await keurWagwoord(w)
    setPinBesig(false)
    if (d.ok) {
      try { localStorage.setItem(GEHEIM_SLEUTEL, w) } catch { /* privaat modus */ }
      setGeheim(w)
      setUnlocked(true)
      setPin('')
      return
    }
    setPinError(d.fout || 'Verkeerde wagwoord.')
    setPin('')
  }

  /* Was dit al 'n keer reg getik, gaan ons stilweg deur. Die bediener keur
     dit steeds by elke oproep — hierdie is net gerief, nie 'n hek nie. */
  useEffect(() => {
    if (unlocked || !geheim) return
    let lewendig = true
    keurWagwoord(geheim).then(d => {
      if (!lewendig) return
      if (d.ok) setUnlocked(true)
      else { try { localStorage.removeItem(GEHEIM_SLEUTEL) } catch {} ; setGeheim('') }
    })
    return () => { lewendig = false }
  }, [geheim, unlocked])


  // ── Save voice note ──
  async function handleSave() {
    setFormError('')
    if (!title.trim()) { setFormError('Titel is verpligtend'); return }
    if (!audioFile)    { setFormError("Kies 'n oudiolêer"); return }

    setUploading(true); setProgress(0)
    let audioUrl = '', fileId = ''

    try {
      const ext      = audioFile.name.split('.').pop().toLowerCase()
      const safeName = title.trim().replace(/[^a-zA-Z0-9]/g, '_').slice(0, 40)
      fileId         = `${safeName}_${Date.now()}`
      const sRef     = ref(storage, `audio/${fileId}.${ext}`)

      await new Promise((resolve, reject) => {
        const task = uploadBytesResumable(sRef, audioFile)
        task.on('state_changed',
          s => setProgress(Math.round(s.bytesTransferred / s.totalBytes * 100)),
          reject,
          async () => { audioUrl = await getDownloadURL(task.snapshot.ref); resolve() }
        )
      })
    } catch (e) { setFormError('Upload misluk: ' + e.message); setUploading(false); return }

    setUploading(false); setSaving(true)

    /* Die lengte vir Hoop Radio, wat die boodskap drie keer 'n dag speel. 'n EIE
       veld: `lengthSeconds` bly 0, want die stemboodskap-speler meet dit self
       en toets 'n vroeë `ended` daarteen — die radio raak nie aan die speler nie. */
    const radioDuur = Math.round(await lengteVan(audioFile))

    try {
      await setDoc(doc(db, 'notes', fileId), {
        title: title.trim(), audioUrl, fileId,
        publishedAt: new Date(publishedAt + 'T06:00:00'),
        scripture: scripture.trim(), scriptureText: scriptureText.trim(),
        series: stelReeksGelyk(series, reekse), color: '', lengthSeconds: 0,
        ...(radioDuur > 0 ? { radioDuur } : {}),
      })
      try { localStorage.removeItem('cachedNotesTime') } catch {}
      setSaved(true)
      setTitle(''); setAudioFile(null); setScripture(''); setScriptText(''); setSeries('')
      setPublishedAt(plaaslikeDatum())
      if (fileInputRef.current) fileInputRef.current.value = ''
      clearRecording()
      await loadNotes()
      setTimeout(() => setSaved(false), 3000)
    } catch (e) { setFormError('Kon nie stoor nie: ' + e.message) }
    setSaving(false)
  }

  async function handleDelete(id) {
    try { await deleteDoc(doc(db, 'notes', id)); setNotes(prev => prev.filter(n => n.id !== id)) }
    catch { alert('Kon nie skrap nie') }
    setDeleteConfirm(null)
  }

  // ── Upload PDF for a book ──
  /* `soort` is 'gewoon' (die foon-PDF, `pdfUrl`) of 'a4' (die drukweergawe,
     `pdfUrlA4`). Dewald, 24 November 2026: "365 Dae van Hoop" kom in twee
     groottes. EEN boek, twee lêers — sien FreeBookModal se twee knoppies. */
  const pdfSoortRef = useRef('gewoon')
  function triggerPdfUpload(book, soort = 'gewoon') {
    pdfSoortRef.current = soort
    setPdfUploadTarget(book)
    pdfInputRef.current?.click()
  }

  async function handlePdfUpload(e) {
    const file = e.target.files[0]
    if (!file || !pdfUploadTarget) return
    e.target.value = ''

    const book = pdfUploadTarget
    setPdfUploading(book.id); setPdfProgress(0)

    try {
      const a4   = pdfSoortRef.current === 'a4'
      /* Die A4 kry 'n EIE naam met 'n tydstempel: dieselfde naam is dieselfde
         skakel, en 'n foon wat die oue het, hou die oue. */
      const sRef = ref(storage, a4 ? `pdfs/${book.id}_a4_${Date.now()}.pdf` : `pdfs/${book.id}.pdf`)
      await new Promise((resolve, reject) => {
        const task = uploadBytesResumable(sRef, file)
        task.on('state_changed',
          s => setPdfProgress(Math.round(s.bytesTransferred / s.totalBytes * 100)),
          reject,
          async () => {
            const url = await getDownloadURL(task.snapshot.ref)
            await setDoc(doc(db, 'books', book.id), a4 ? { pdfUrlA4: url } : { pdfUrl: url }, { merge: true })
            vergeetBoeke()
            resolve()
          }
        )
      })
      setPdfSaved(book.id)
      setTimeout(() => setPdfSaved(null), 3000)
    } catch (e) { alert('PDF upload misluk: ' + e.message) }

    setPdfUploading(null); setPdfUploadTarget(null)
  }

  /* ── 'n Boek skrap ──
   *
   * Daar was net 'n skrap-knoppie vir NOTAS. 'n Boek wat verkeerd opgelaai is,
   * kon nie weg nie — Dewald: "delete net die eboek GEJAAGDHEID, DRUK EN
   * UITBRANDING. dit werk nie. ek sal vanvooraf oplaai."
   *
   * Dit geld NET vir 'n boek wat hy self bygevoeg het. Die vaste boeke staan
   * in `src/data/books.js` en die Firestore-dokument is net hul BYVOEGSEL (die
   * PDF, die cover). Skrap 'n mens daardie dokument, verdwyn die boek nie —
   * hy kom kaal terug, sonder sy PDF. Dit is erger as om niks te doen nie, en
   * daarom kry 'n vaste boek glad nie hierdie knoppie nie.
   *
   * Die leer in Storage bly staan. Dit is met opset: die app lees die
   * DOKUMENT, en 'n weesleer kos niks. 'n Nuwe oplaai kry in elk geval 'n nuwe
   * pad, want `handleAddBook` maak 'n nuwe id met 'n tydstempel. */
  async function skrapBoek(id) {
    setBoekBesig(true)
    try {
      await deleteDoc(doc(db, 'books', id))
      vergeetBoeke()
      /* Die lys kom uit 'n onSnapshot en werk homself by; ons maak net die
         vraag toe. */
      setBoekSkrap(null)
    } catch (e) { alert('Kon nie skrap nie: ' + e.message) }
    setBoekBesig(false)
  }

  // ── Add a new book ──
  async function handleAddBook({ inkleur = false } = {}) {
    if (!newTitle.trim()) { alert('Titel is verpligtend'); return }
    setAddingBook(true)
    try {
      const slug = newTitle.trim().toLowerCase()
        .replace(/[àáâäã]/g,'a').replace(/[èéêë]/g,'e')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)
      const id = `${slug}-${Date.now()}`
      await setDoc(doc(db, 'books', id), {
        title:  newTitle.trim(),
        desc:   newDesc.trim(),
        free:   true,
        /* 'n Inkleurboek is R45 (Dewald); die bediener dwing dit ook af. */
        value:  (newInkleur || inkleur) ? 45 : Math.round(parseFloat(newValue) || 50),
        emoji:  newEmoji || '📚',
        color:  '#EDE8F8',
        /* Engels → /english. Ons skryf die veld NET wanneer dit Engels is; 'n
           ontbrekende veld lees as Afrikaans (die verstek). Sien engelsBoeke.js. */
        ...(newEngels ? { taal: 'en' } : {}),
        ...(newInkleur || inkleur ? { soort: 'inkleur' } : {}),
        /* Sodat die blad weet wat nuut is. Die id dra reeds `-${Date.now()}`
           en `boekTyd()` kan dit daaruit lees — hierdie veld is die
           betroubare een, en dit is die enigste manier om 'n boek later te
           herrangskik sonder om sy id te verander. Sien
           src/data/eboekeVolgorde.js. */
        createdAt: new Date().toISOString(),
      })
      vergeetBoeke()
      setNewTitle(''); setNewDesc(''); setNewValue(''); setNewEmoji('📚'); setNewEngels(false); setNewInkleur(false)
      setBookAdded(true)
      setTimeout(() => setBookAdded(false), 3000)
    } catch (e) { alert('Kon nie boek byvoeg nie: ' + e.message) }
    setAddingBook(false)
  }

  // ── Upload cover image for a book ──
  function triggerCoverUpload(book) {
    setCoverUploadTarget(book)
    coverInputRef.current?.click()
  }

  async function handleCoverUpload(e) {
    const file = e.target.files[0]
    if (!file || !coverUploadTarget) return
    e.target.value = ''

    const book = coverUploadTarget
    setCoverUploading(book.id); setCoverProgress(0)

    try {
      const ext  = file.name.split('.').pop().toLowerCase() || 'jpg'
      /* 'n Eie naam by elke oplaai — sien die nota-wallpaper hieronder. 'n
         Vervangde omslag onder dieselfde naam bly in elke kas die oue. */
      const sRef = ref(storage, `covers/${book.id}_${Date.now()}.${ext}`)
      await new Promise((resolve, reject) => {
        const task = uploadBytesResumable(sRef, file)
        task.on('state_changed',
          s => setCoverProgress(Math.round(s.bytesTransferred / s.totalBytes * 100)),
          reject,
          async () => {
            const coverUrl = await getDownloadURL(task.snapshot.ref)
            await setDoc(doc(db, 'books', book.id), { coverUrl }, { merge: true })
            vergeetBoeke()
            resolve()
          }
        )
      })
      setCoverSaved(book.id)
      setTimeout(() => setCoverSaved(null), 3000)
    } catch (e) { alert('Cover upload misluk: ' + e.message) }

    setCoverUploading(null); setCoverUploadTarget(null)
  }

  // ── Bulk email handlers ──
  async function handleImportEmails() {
    setBulkImporting(true)
    try {
      const r = await fetch('/api/import-emails', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim },
        body: JSON.stringify({}),
      })
      const data = await r.json()
      if (r.ok) { setBulkImported(true); setEmailCount(data.imported) }
      else alert('Fout: ' + (data.error || 'Onbekend'))
    } catch (e) { alert('Fout: ' + e.message) }
    setBulkImporting(false)
  }

  async function handleBulkSend() {
    if (!bulkSubject.trim() || !bulkBody.trim()) { alert('Onderwerp en boodskap is verpligtend'); return }
    setBulkSending(true); setBulkResult(null)
    try {
      const r = await fetch('/api/send-bulk-email', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim },
        body: JSON.stringify({ subject: bulkSubject, body: bulkBody }),
      })
      const data = await r.json()
      if (r.ok) {
        setBulkResult(data); setBulkSubject(''); setBulkBody('')
        if (data.remaining > 0) {
          setActiveCampaign({ id: data.campaignId, subject: bulkSubject.trim(), sentCount: data.sentCount, total: data.total, remaining: data.remaining })
        }
      } else {
        alert('Fout: ' + (data.error || 'Onbekend'))
      }
    } catch (e) { alert('Fout: ' + e.message) }
    setBulkSending(false)
  }

  async function handleProcessQueue() {
    setProcessResult(null)
    try {
      const r = await fetch('/api/process-email-queue', {
        headers: { 'x-sorg-geheim': geheim },
      })
      const data = await r.json()
      setProcessResult(data)
      if (data.remaining > 0) {
        setActiveCampaign(prev => prev ? { ...prev, sentCount: data.totalSent, remaining: data.remaining } : null)
      } else {
        setActiveCampaign(null)
      }
    } catch (e) { alert('Fout: ' + e.message) }
  }

  /* ── Die vers EN die reeks by 'n nota wat reeds lewendig is ──
   *
   * `handleSave` skep 'n nota en eis 'n oudiolêer. Word die Skrifverwysing of
   * die Reeks by die oplaai vergeet — en dit gebeur, want hulle staan ONDER
   * die knoppie wat 'n mens die nodigste het — was daar geen manier om hulle
   * by te sit nie. Net die wallpaper kon agterna kom.
   *
   * By die vers was die gevolg stil: Tyd met God se "Lees die Woord"-skerm
   * bestaan net as daar 'n vers is, dus was die vloei daardie dag een skerm
   * korter en niks het gesê hoekom.
   *
   * By die REEKS is die gevolg 'n ander een, en dit tref altyd terugwerkend:
   * 'n reeks begin wanneer die TWEEDE boodskap oor daardie ding kom, en dan
   * moet die eerste een ook onder daardie naam staan. Sonder hierdie veld sou
   * 'n mens die ou nota moes uitvee en die oudio weer oplaai.
   *
   * Dieselfde `merge`-skryf as die wallpaper: net hierdie drie velde word
   * aangeraak, die oudio, die titel en die datum bly presies soos hulle is. */
  function beginVers(note) {
    setVersFout('')
    setVersTarget(note.id)
    setVersRef(note.scripture || '')
    setVersTeks(note.scriptureText || '')
    setVersReeks(note.series || '')
  }

  async function stoorVers() {
    if (!versTarget) return
    setVersBesig(true); setVersFout('')
    try {
      await setDoc(doc(db, 'notes', versTarget), {
        scripture: versRef.trim(), scriptureText: versTeks.trim(),
        /* Nie `versReeks.trim()` nie. Tik hy die naam met die hand oor en die
           kas verskil met een letter, is dit vir Firestore 'n TWEEDE reeks —
           en dan staan hierdie boodskap alleen onder 'n naam wat amper reg is.
           `stelReeksGelyk` gee die bestaande spelling terug. */
        series: stelReeksGelyk(versReeks, reekse),
      }, { merge: true })
      /* Die app hou notas in localStorage. Sonder hierdie reël sien hy sy eie
         verandering eers wanneer daardie kas verval. */
      try { localStorage.removeItem('cachedNotesTime') } catch {}
      const klaar = versTarget
      setVersKlaar(klaar); setVersTarget(null)
      await loadNotes()
      setTimeout(() => setVersKlaar(k => (k === klaar ? null : k)), 3000)
    } catch (e) { setVersFout('Kon nie stoor nie: ' + e.message) }
    setVersBesig(false)
  }

  /* ── Die klank van 'n bestaande nota vervang ──
   *
   * Dewald, 14 Oktober 2026: "i made a mistake in my voicenote. So i edit the
   * voicenote. There is no place to edit it and delete old one and just
   * replace it with new voicenote in admin." Die enigste pad was om die nota
   * uit te vee en 'n nuwe een te maak — en dan is die likes, die wallpaper,
   * die vers en elke gedeelde /hoop/<id>-skakel weg.
   *
   * Hier bly die NOTA dieselfde en net `audioUrl` verander, met `merge`.
   *
   *   · 'n EIE lêernaam (`_v<tyd>`), nooit die ou een oorskryf nie. 'n Nuwe
   *     naam is 'n nuwe skakel, en dan kan geen kas iewers die ou opname bedien
   *     nie — dieselfde les as die wallpaper hieronder.
   *   · `lengthSeconds: 0`. Die speler vergelyk 'n vroeë `ended` met daardie
   *     getal; bly die OU opname se lengte staan en die nuwe een is korter, dink
   *     die speler die klank het te vroeg gestop en probeer weer. Op 0 meet die
   *     speler die nuwe lengte self, presies soos by 'n nuwe nota.
   *   · Die ou lêer bly in Storage — die app lees net die dokument, en 'n
   *     weeslêer kos niks. */
  function beginKlankVervang(note) { setKlankTarget(note); klankInputRef.current?.click() }

  async function vervangKlank(e) {
    const file = e.target.files[0]
    e.target.value = ''
    const note = klankTarget
    if (!file || !note) return
    const ext = (file.name.split('.').pop() || '').toLowerCase()
    if (!(file.type || '').startsWith('audio/') && !['mp3', 'm4a', 'aac', 'wav', 'ogg', 'opus', 'webm'].includes(ext)) {
      alert('Dit lyk nie soos ’n klanklêer nie. Kies die stemboodskap self (mp3, m4a, …).')
      setKlankTarget(null); return
    }
    if (!window.confirm(`Vervang die klank van “${note.title}”?\n\nDie likes, die wallpaper, die vers en gedeelde skakels bly. Net die opname verander.`)) {
      setKlankTarget(null); return
    }
    setKlankBesig(note.id); setKlankPers(0)
    // Die nuwe opname se lengte vir Hoop Radio (0 = die radio skat dit).
    const radioDuur = Math.round(await lengteVan(file))
    try {
      const basis = String(note.fileId || note.id).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60)
      const sRef = ref(storage, `audio/${basis}_v${Date.now()}.${ext || 'mp3'}`)
      await new Promise((resolve, reject) => {
        const task = uploadBytesResumable(sRef, file)
        task.on('state_changed',
          sn => setKlankPers(Math.round(sn.bytesTransferred / sn.totalBytes * 100)),
          reject,
          async () => {
            const audioUrl = await getDownloadURL(task.snapshot.ref)
            await setDoc(doc(db, 'notes', note.id), { audioUrl, lengthSeconds: 0, radioDuur }, { merge: true })
            try { localStorage.removeItem('cachedNotesTime') } catch {}
            resolve()
          }
        )
      })
      setKlankKlaar(note.id)
      await loadNotes()
      setTimeout(() => setKlankKlaar(k => (k === note.id ? null : k)), 4000)
    } catch (err) { alert('Kon nie die klank vervang nie: ' + err.message) }
    setKlankBesig(null); setKlankTarget(null)
  }

  /* ⬇ Laai die stemboodskap af — om te redigeer en met 🎙 ↻ terug te sit.
   * In die app: die foon self laai na Downloads (geen CORS nie). In 'n
   * blaaier: haal die lêer as 'n blob en stoor hom onder die nota se TITEL.
   * Laat Storage dit nie toe nie (CORS), verskyn 'n SKAKEL onder die nota wat
   * die klank in 'n nuwe oortjie oopmaak (daar is ⋮ → Aflaai). 'n Skakel en
   * nie `window.open` nie: ná die mislukte haal is die tik se toestemming weg
   * en die blaaier blokkeer 'n nuwe venster. Nooit 'n knoppie wat niks doen nie. */
  async function laaiKlankAf(note) {
    if (!note?.audioUrl) { alert('Hierdie nota het geen klanklêer nie.'); return }
    const naam = klankNaam(note)
    setAflaaiBesig(note.id); setAflaaiOop(null)
    try {
      if (isInheemseApp()) {
        const r = await laaiPdfAf(note.audioUrl, naam)
        if (r.ok) { alert(r.gestoor ? `Gestoor in ${r.plek}:\n${naam}` : 'Afgelaai.'); return }
      } else {
        const ac = new AbortController()
        const klok = setTimeout(() => ac.abort(), 60000)
        try {
          const res = await fetch(note.audioUrl, { signal: ac.signal })
          if (!res.ok) throw new Error(String(res.status))
          const blob = await res.blob()
          const adres = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = adres; a.download = naam; a.style.display = 'none'
          document.body.appendChild(a); a.click(); a.remove()
          setTimeout(() => URL.revokeObjectURL(adres), 60000)
          return
        } finally { clearTimeout(klok) }
      }
    } catch (err) { console.warn('Klank-aflaai:', err) }
    finally { setAflaaiBesig(null) }
    // Terugval: 'n skakel na die lêer self.
    setAflaaiOop(note.id)
  }

  // ── Upload wallpaper for a voice note ──
  function triggerWpUpload(note) { setWpTarget(note); wpInputRef.current?.click() }

  async function handleWpUpload(e) {
    const file = e.target.files[0]
    if (!file || !wpTarget) return
    e.target.value = ''
    const note = wpTarget
    setWpUploading(note.id); setWpProgress(0)
    try {
      const ext = file.name.split('.').pop().toLowerCase() || 'jpg'
      /* 'n EIE naam by elke oplaai, nooit `wp_<id>.<ext>` nie. Dewald, 14 Okt
         2026: "I reupload the wallpaper of today... but the old wallpaper is
         still showing." Dieselfde naam gee dieselfde skakel, en drie kaste hou
         die prent per SKAKEL: Vercel se rand en die blaaier deur
         /api/wallpaper (24 uur), en die diensketter (CacheFirst). Die nuwe
         prent het dus nêrens deurgekom nie. 'n Nuwe naam is 'n nuwe skakel, en
         dan is daar niks om uit 'n kas te bedien nie. Dieselfde as
         PrentOplaai.jsx s'n. */
      const sRef = ref(storage, `covers/wp_${note.id}_${Date.now()}.${ext}`)
      await new Promise((resolve, reject) => {
        const task = uploadBytesResumable(sRef, file)
        task.on('state_changed',
          s => setWpProgress(Math.round(s.bytesTransferred / s.totalBytes * 100)),
          reject,
          async () => {
            const wallpaperUrl = await getDownloadURL(task.snapshot.ref)
            await setDoc(doc(db, 'notes', note.id), { wallpaperUrl }, { merge: true })
            /* Soos by die vers: anders sien hy sy eie nuwe prent eers wanneer
               die notas-kas verval. */
            try { localStorage.removeItem('cachedNotesTime') } catch {}
            resolve()
          }
        )
      })
      setWpSaved(note.id)
      setTimeout(() => { setWpSaved(null); loadNotes() }, 3000)
    } catch (err) { alert('Wallpaper upload misluk: ' + err.message) }
    setWpUploading(null); setWpTarget(null)
  }

  if (!unlocked) {
    return (
      <div className="admin-overlay">
        <div className="admin-pin-screen">
          <button className="admin-x" onClick={onClose}>✕</button>
          <div className="admin-pin-logo">🔐</div>
          <div className="admin-pin-title">Admin</div>
          <input
            className={`admin-pin-input ${pinError ? 'error' : ''}`}
            type="password" placeholder="Wagwoord"
            value={pin}
            onChange={e => { setPin(e.target.value); setPinError('') }}
            onKeyDown={e => e.key === 'Enter' && checkPin()}
            autoFocus
          />
          {pinError && <div className="admin-pin-error">{pinError}</div>}
          <button className="admin-pin-btn" onClick={checkPin} disabled={pinBesig || !pin.trim()}>
            {pinBesig ? 'Besig…' : 'Toegang'}
          </button>
          <div className="admin-pin-fyn">
            Die wagwoord staan op Vercel as SORG_ADMIN_GEHEIM, nooit in die
            app se kode nie. Dieselfde wagwoord ontsluit ook Pastorale Sorg se
            boodskappe.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-overlay">
      <div className="admin-screen">
        <div className="admin-header">
          <span className="admin-header-title">Admin</span>
          {installCount !== null && (
            <span style={{ fontSize: 13, color: 'var(--text-muted)', marginRight: 'auto', marginLeft: 10 }}>
              📲 {installCount} installe
            </span>
          )}
          <button className="admin-x" onClick={onClose}>✕</button>
        </div>

        <div className="admin-tabs" ref={strookRef}>
          <button className={`admin-tab ${activeTab === 'notes' ? 'active' : ''}`} onClick={() => setActiveTab('notes')}>
            🎙️ Notas
          </button>
          <button className={`admin-tab ${activeTab === 'books' ? 'active' : ''}`} onClick={() => setActiveTab('books')}>
            📚 Boeke
          </button>
          <button className={`admin-tab ${activeTab === 'kinders' ? 'active' : ''}`} onClick={() => setActiveTab('kinders')}>
            🧒 Kinders
          </button>
          <button className={`admin-tab ${activeTab === 'notif' ? 'active' : ''}`} onClick={() => setActiveTab('notif')}>
            🔔 Notifs
          </button>
          <button className={`admin-tab ${activeTab === 'email' ? 'active' : ''}`} onClick={() => setActiveTab('email')}>
            ✉️ E-pos
          </button>
          {/* Die ENGELSE e-poslys — 'n eie oortjie sodat die Afrikaanse
              e-pos-afdeling glad nie aangeraak word nie. */}
          <button className={`admin-tab ${activeTab === 'english' ? 'active' : ''}`} onClick={() => setActiveTab('english')}>
            🌍 English
          </button>
          <button className={`admin-tab ${activeTab === 'video' ? 'active' : ''}`} onClick={() => setActiveTab('video')}>
            📹 Video
          </button>
          <button className={`admin-tab ${activeTab === 'getuienis' ? 'active' : ''}`} onClick={() => setActiveTab('getuienis')}>
            🕊️ Getuienisse
          </button>
          <button className={`admin-tab ${activeTab === 'volgjesus' ? 'active' : ''}`} onClick={() => setActiveTab('volgjesus')}>
            ✝️ Volg Jesus
          </button>
          <button className={`admin-tab ${activeTab === 'reels' ? 'active' : ''}`} onClick={() => setActiveTab('reels')}>
            🎞️ Reels
          </button>
          <button className={`admin-tab ${activeTab === 'sorg' ? 'active' : ''}`} onClick={() => setActiveTab('sorg')}>
            🤍 Sorg
          </button>
          <button className={`admin-tab ${activeTab === 'radio' ? 'active' : ''}`} onClick={() => setActiveTab('radio')}>
            📻 Radio
          </button>
        </div>

        <div className="admin-body">

          {/* ── NOTES TAB ── */}
          {activeTab === 'notes' && (
            <>
              <div className="admin-section">
                <div className="admin-section-title">Voeg nuwe nota by</div>

                <div className="admin-field">
                  <label>Titel *</label>
                  <input value={title} onChange={e => setTitle(e.target.value)} placeholder="bv. Vergifnis dag 1" />
                </div>

                <div className="admin-field">
                  <label>Oudioléer *</label>
                  <input ref={fileInputRef} type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
                    style={{ display: 'none' }} onChange={e => {
                      clearRecording()
                      setAudioFile(e.target.files[0] || null)
                    }} />

                  {!recording && !recordedUrl && (
                    <div className="audio-row">
                      <button className="admin-file-btn" style={{ flex: 1 }} onClick={() => fileInputRef.current?.click()}>
                        {audioFile ? `✓ ${audioFile.name}` : '📎 Kies lêer'}
                      </button>
                      <button className="record-btn" onClick={startRecording}>🎙 Opneem</button>
                    </div>
                  )}

                  {recording && (
                    <div className="record-live">
                      <span className="record-dot" />
                      <span className="record-timer">{formatTime(recordSecs)}</span>
                      <button className="record-stop-btn" onClick={stopRecording}>⏹ Stop</button>
                    </div>
                  )}

                  {recordedUrl && !recording && (
                    <div className="record-preview">
                      <audio src={recordedUrl} controls className="record-audio" />
                      <button className="record-redo-btn" onClick={startRecording}>🔁 Opneem weer</button>
                    </div>
                  )}
                </div>

                {uploading && (
                  <div className="admin-upload-progress">
                    <div className="admin-upload-bar">
                      <div className="admin-upload-fill" style={{ width: `${uploadProgress}%` }} />
                    </div>
                    <span>{uploadProgress}% opgelaai...</span>
                  </div>
                )}

                <div className="admin-field">
                  <label>Skrifverwysing</label>
                  <input value={scripture} onChange={e => setScripture(e.target.value)} placeholder="bv. Psalm 56:9" />
                </div>
                <div className="admin-field">
                  <label>Skrifteks</label>
                  <input value={scriptureText} onChange={e => setScriptText(e.target.value)} placeholder="Die teksvers (opsioneel)" />
                </div>
                <div className="admin-field">
                  <label>Reeks / Series</label>
                  <input value={series} onChange={e => setSeries(e.target.value)}
                         list="admin-reekse" placeholder="bv. Vergifnis" />
                  {/* EEN keer op die blad. Twee `datalist`-elemente met
                      dieselfde id is 'n dubbele id, en die blaaier gebruik
                      dan net die eerste — albei velde wys hierheen. */}
                  <datalist id="admin-reekse">
                    {reekse.map(r => <option key={r} value={r} />)}
                  </datalist>
                </div>
                <div className="admin-field">
                  <label>Datum</label>
                  <input type="date" value={publishedAt} onChange={e => setPublishedAt(e.target.value)} />
                </div>

                {formError && <div className="admin-error">{formError}</div>}
                {saved     && <div className="admin-success">✅ Nota gestoor en lewendig!</div>}

                <button className="admin-save-btn" onClick={handleSave} disabled={saving || uploading}>
                  {uploading ? `Laai op... ${uploadProgress}%` : saving ? 'Stoor...' : 'Stoor nota'}
                </button>
              </div>

              <div className="admin-section">
                <div className="admin-section-title">Bestaande notas ({notes.length})</div>
                <input ref={wpInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleWpUpload} />
                <input ref={klankInputRef} type="file" accept="audio/*" style={{ display: 'none' }} onChange={vervangKlank} />
                {notesLoading ? <div className="admin-loading">Laai notas...</div>
                  : notes.map(note => (
                    <div key={note.id}>
                    <div className="admin-note-row admin-nota-ry">
                      <div className="admin-note-info">
                        <div className="admin-note-title">{note.title}</div>
                        <div className="admin-note-meta">
                          {[note.scripture, note.series].filter(Boolean).join(' · ') ||
                            new Date((note.publishedAt?.seconds || 0) * 1000).toLocaleDateString('af')}
                          {note.wallpaperUrl && ' · 🖼 ✓'}
                        </div>
                      </div>
                      {deleteConfirm === note.id ? (
                        <div className="admin-delete-confirm">
                          <button className="admin-delete-yes" onClick={() => handleDelete(note.id)}>Ja, skrap</button>
                          <button className="admin-delete-no" onClick={() => setDeleteConfirm(null)}>Nee</button>
                        </div>
                      ) : (
                        <div className="admin-nota-knoppies">
                          {/* Die vers BY 'n nota wat reeds opgelaai is. Dit was
                              nie moontlik nie: `handleSave` eis 'n oudiolêer,
                              dus was 'n vers wat by die oplaai vergeet is, vir
                              altyd weg — en sonder vers bestaan "Lees die
                              Woord" in Tyd met God nie. */}
                          <button
                            className="admin-pdf-btn"
                            onClick={() => beginVers(note)}
                            title="Skrifverwysing, teksvers en reeks"
                          >
                            {versKlaar === note.id ? '✅'
                             : (note.scripture || note.series) ? '📖 ✎' : '📖 +'}
                          </button>
                          <button
                            className="admin-pdf-btn"
                            onClick={() => triggerWpUpload(note)}
                            disabled={wpUploading === note.id}
                            title="Laai wallpaper op"
                          >
                            {wpUploading === note.id ? `🖼 ${wpProgress}%`
                             : wpSaved === note.id ? '✅'
                             : note.wallpaperUrl ? '🖼 ↑' : '🖼 +'}
                          </button>
                          <button
                            className="admin-pdf-btn"
                            onClick={() => beginKlankVervang(note)}
                            disabled={klankBesig === note.id}
                            title="Vervang die stemboodskap (die nota bly dieselfde)"
                          >
                            {klankBesig === note.id ? `🎙 ${klankPers}%`
                             : klankKlaar === note.id ? '✅' : '🎙 ↻'}
                          </button>
                          <button
                            className="admin-pdf-btn"
                            onClick={() => laaiKlankAf(note)}
                            disabled={aflaaiBesig === note.id}
                            title="Laai die stemboodskap af"
                          >
                            {aflaaiBesig === note.id ? '⬇ …' : '⬇'}
                          </button>
                          <button className="admin-delete-btn" onClick={() => setDeleteConfirm(note.id)}>🗑</button>
                        </div>
                      )}
                    </div>

                    {aflaaiOop === note.id && (
                      <div className="admin-aflaai-oop">
                        <a href={note.audioUrl} target="_blank" rel="noopener noreferrer" download={klankNaam(note)}
                          onClick={() => setTimeout(() => setAflaaiOop(null), 500)}>
                          ⬇ Tik hier om die klank oop te maak
                        </a>
                        <span>Druk dan ⋮ (of hou die speler in) → <b>Aflaai</b>.</span>
                      </div>
                    )}

                    {versTarget === note.id && (
                      <div className="admin-vers-blok">
                        <div className="admin-field">
                          <label>Skrifverwysing</label>
                          <input value={versRef} onChange={e => setVersRef(e.target.value)}
                                 placeholder="bv. Lukas 22:42" autoFocus />
                        </div>
                        <div className="admin-field">
                          <label>Skrifteks</label>
                          <textarea value={versTeks} onChange={e => setVersTeks(e.target.value)}
                                    rows={3} placeholder="Die vers self (opsioneel)" />
                        </div>
                        {/* 'n Reeks begin wanneer die TWEEDE boodskap daaroor
                            kom. Die eerste een moet dan terugwerkend onder
                            dieselfde naam kan staan. */}
                        <div className="admin-field">
                          <label>Reeks</label>
                          <input value={versReeks} onChange={e => setVersReeks(e.target.value)}
                                 list="admin-reekse" placeholder="bv. Gejaagdheid, druk en uitbranding" />
                          <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                            Kies een wat reeds bestaan, of tik 'n nuwe naam.
                          </span>
                        </div>
                        {versFout && <div className="admin-error">{versFout}</div>}
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="admin-save-btn" onClick={stoorVers} disabled={versBesig}>
                            {versBesig ? 'Stoor...' : 'Stoor vers'}
                          </button>
                          <button className="admin-delete-no" onClick={() => setVersTarget(null)}>Kanselleer</button>
                        </div>
                      </div>
                    )}
                    </div>
                  ))}
              </div>
            </>
          )}

          {/* ── BOOKS TAB ── */}
          {activeTab === 'books' && (() => {
            const staticIds = new Set(STATIC_BOOKS.map(b => b.id))
            const allBooks = [
              ...STATIC_BOOKS.map(b => ({ ...b, ...(bookOverrides[b.id] || {}) })),
              ...Object.entries(bookOverrides)
                .filter(([id, d]) => !staticIds.has(id) && !UITGEHAAL.has(id) && d.title)
                .map(([id, d]) => ({ id, color: '#EDE8F8', emoji: '📚', price: 0, free: false, ...d }))
            ]
            const titelVan = id => (allBooks.find(b => b.id === id) || {}).title || id
            return (
            <div className="admin-section">
              {/* ── Die mees afgelaaide boeke ── */}
              <div className="admin-books-note" style={{ marginBottom: 18 }}>
                <b>📊 Mees afgelaai</b>
                <div style={{ fontSize: 12, margin: '4px 0 8px' }}>
                  Mense per boek: wie dieselfde boek twee keer vra, tel een keer.
                </div>
                <button className="admin-save-btn" onClick={haalTopBoeke} disabled={topBesig}>
                  {topBesig ? 'Besig om te tel…' : (topBoeke ? 'Tel weer' : 'Wys die mees afgelaaide boeke')}
                </button>
                {topFout && <div style={{ marginTop: 6 }}>⚠️ {topFout}</div>}
                {topBoeke && (
                  <ol className="top-boeke" style={{ margin: '10px 0 0', paddingLeft: 22, fontSize: 14, lineHeight: 1.8 }}>
                    {topBoeke.boeke.map(b => (
                      <li key={b.bookId}>{titelVan(b.bookId)} — <b>{b.aantal.toLocaleString('af-ZA')}</b></li>
                    ))}
                  </ol>
                )}
                {topBoeke && <div style={{ fontSize: 12, marginTop: 6 }}>{topBoeke.totaal.toLocaleString('af-ZA')} aflaaie in totaal.</div>}
              </div>

              <div className="admin-section-title">Voeg nuwe boek by</div>
              <div className="admin-field">
                <label>Titel *</label>
                <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="bv. Geloof bo Vrees" />
              </div>
              <div className="admin-field">
                <label>Beskrywing</label>
                <input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Kort beskrywing..." />
              </div>
              <div className="admin-field">
                <label>Rand Waarde vir teller (R)</label>
                <input type="number" value={newValue} onChange={e => setNewValue(e.target.value)} placeholder="bv. 50" />
                <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>Watter bedrag tel op in die "hoop weggegee" teller?</span>
              </div>
              <div className="admin-field">
                <label>Emoji</label>
                <input value={newEmoji} onChange={e => setNewEmoji(e.target.value)} placeholder="📚" style={{ width: 60 }} />
              </div>
              {/* ── Taal ──
                  'n Engelse boek woon op die /english-blad, nie op die
                  Afrikaanse e-boekblad nie. Hy tel by PRESIES dieselfde teller.
                  Verstek is Afrikaans. */}
              <div className="admin-field">
                <label>
                  <input type="checkbox" checked={newEngels}
                         onChange={e => setNewEngels(e.target.checked)}
                         style={{ marginRight: 8 }} />
                  🌍 Engelse boek (wys op /english)
                </label>
              </div>
              <div className="admin-field">
                <label>
                  <input type="checkbox" checked={newInkleur}
                         onChange={e => setNewInkleur(e.target.checked)}
                         style={{ marginRight: 8 }} />
                  🖍️ Inkleurboek vir kinders (wys by die kinderboeke, nie by die e-boeke nie)
                </label>
              </div>
              {bookAdded && <div className="admin-success">✅ Boek bygevoeg! Laai nou cover en PDF op.</div>}
              <button className="admin-save-btn" onClick={() => handleAddBook()} disabled={addingBook}>
                {addingBook ? 'Byvoeg...' : '+ Voeg boek by'}
              </button>

              <div className="admin-section-title" style={{ marginTop: 24 }}>Alle boeke ({allBooks.length})</div>
              <div className="admin-books-note">Laai cover en PDF op vir elke boek.</div>


              {allBooks.map(book => {
                const override          = bookOverrides[book.id]
                const hasPdf            = override?.pdfUrl
                const hasCover          = override?.coverUrl
                const isPdfUploading    = pdfUploading === book.id
                const isCoverUploading  = coverUploading === book.id
                const isPdfSaved        = pdfSaved === book.id
                const isCoverSaved      = coverSaved === book.id

                return (
                  <Fragment key={book.id}>
                  <div className="admin-book-row">
                    <div className="admin-book-icon" style={{ position: 'relative' }}>
                      {hasCover
                        ? <img src={override.coverUrl} style={{ width: 36, height: 48, borderRadius: 6, objectFit: 'cover' }} />
                        : book.emoji}
                    </div>
                    <div className="admin-note-info">
                      <div className="admin-note-title">{book.title}</div>
                      <div className="admin-note-meta">
                        {`🎁 Gratis${book.value ? ` · Teller R${book.value}` : book.price ? ` · Teller R${book.price}` : ''}`}
                        {' · '}
                        {isPdfUploading ? `PDF ${pdfProgress}%...`
                          : isCoverUploading ? `Cover ${coverProgress}%...`
                          : isPdfSaved ? '✅ PDF opgelaai!'
                          : isCoverSaved ? '✅ Cover opgelaai!'
                          : [hasCover ? 'Cover ✓' : null, hasPdf ? 'PDF ✓' : 'Geen PDF', override?.pdfUrlA4 ? 'A4 ✓' : null].filter(Boolean).join(' · ')}
                      </div>
                      {/* WAAR die boek wys — sodat niemand hoef te raai nie. */}
                      {!staticIds.has(book.id) && (
                        <div className="admin-note-meta" style={{ marginTop: 2 }}>
                          {isInkleur(book) ? '🖍️ Inkleurboek · by die kinderboeke' : isEngels(book) ? '🌍 Op /english' : '🇿🇦 Op Afrikaans'}
                        </div>
                      )}
                      {(isPdfUploading || isCoverUploading) && (
                        <div className="admin-upload-bar" style={{ marginTop: 4 }}>
                          <div className="admin-upload-fill" style={{ width: `${isPdfUploading ? pdfProgress : coverProgress}%` }} />
                        </div>
                      )}
                    </div>
                    <div className="admin-book-btns">
                      <button
                        className="admin-pdf-btn"
                        onClick={() => triggerCoverUpload(book)}
                        disabled={isCoverUploading || isPdfUploading}
                        title="Laai cover foto op"
                      >
                        {hasCover ? '🖼 Opdateer' : '🖼 Cover'}
                      </button>
                      <button
                        className="admin-pdf-btn"
                        onClick={() => triggerPdfUpload(book)}
                        disabled={isPdfUploading || isCoverUploading}
                        title="Laai PDF op"
                      >
                        {hasPdf ? '↑ PDF' : '↑ PDF'}
                      </button>
                      {/* Die drukweergawe. Opsioneel: sonder dit lyk die boek
                          presies soos altyd. */}
                      <button
                        className="admin-pdf-btn"
                        onClick={() => triggerPdfUpload(book, 'a4')}
                        disabled={isPdfUploading || isCoverUploading}
                        title="Laai die A4-weergawe (om te druk) op"
                      >
                        {override?.pdfUrlA4 ? '↑ A4 ✓' : '↑ A4-PDF'}
                      </button>
                      <button
                        className="admin-pdf-btn"
                        onClick={() => setDoc(doc(db, 'books', book.id), { featured: !book.featured }, { merge: true })}
                        title="Wys 'n oranje lyn om hierdie boek se kaart"
                      >
                        {book.featured ? '★ Uitgelig' : '☆ Lyn'}
                      </button>
                      {/* ── Taal: TWEE knoppies, nooit een wissel-knoppie nie ──
                          Hier was EEN knoppie wat die HUIDIGE taal gewys het
                          ("🌍 Engels") en by 'n druk OMGERUIL het. Dewald het
                          hom op 'n Engelse boek gedruk om seker te maak dit is
                          Engels — en die boek het Afrikaans geword en van
                          /english verdwyn. 'n Etiket wat 'n TOESTAND sê, lees
                          soos 'n BEVEL. Nou staan albei tale daar, die gekose
                          een is vol, en om hom weer te druk doen niks. */}
                      {!staticIds.has(book.id) && (
                        <div style={{ display: 'flex', gap: 4 }}>
                          {[['af', '🇿🇦 Afr'], ['en', '🌍 English']].map(([t, etiket]) => {
                            const gekies = (t === 'en') === isEngels(book)
                            return (
                              <button
                                key={t}
                                className="admin-pdf-btn"
                                style={gekies ? undefined : { background: 'transparent', color: 'var(--purple, #5B4E8C)', border: '1.5px solid currentColor' }}
                                aria-pressed={gekies}
                                onClick={() => {
                                  if (gekies) return
                                  setDoc(doc(db, 'books', book.id), { taal: t }, { merge: true })
                                  vergeetBoeke()
                                }}
                                title={t === 'en' ? 'Wys hierdie boek op /english' : 'Wys hierdie boek op die Afrikaanse e-boekblad'}
                              >
                                {gekies ? '✓ ' : ''}{etiket}
                              </button>
                            )
                          })}
                        </div>
                      )}
                      {/* ── Waar die boek woon: TWEE knoppies, soos die taal ── */}
                      {!staticIds.has(book.id) && (
                        <div style={{ display: 'flex', gap: 4 }}>
                          {[['eboek', '📚 E-boek'], ['inkleur', '🖍️ Inkleurboek']].map(([s, etiket]) => {
                            const gekies = (s === 'inkleur') === isInkleur(book)
                            return (
                              <button
                                key={s}
                                className="admin-pdf-btn"
                                style={gekies ? undefined : { background: 'transparent', color: 'var(--purple, #5B4E8C)', border: '1.5px solid currentColor' }}
                                aria-pressed={gekies}
                                onClick={() => {
                                  if (gekies) return
                                  setDoc(doc(db, 'books', book.id), { soort: s === 'inkleur' ? 'inkleur' : '' }, { merge: true })
                                  vergeetBoeke()
                                }}
                                title={s === 'inkleur' ? 'Wys hierdie boek by die kinderboeke onder Inkleurboeke' : 'Wys hierdie boek op die e-boekblad'}
                              >
                                {gekies ? '✓ ' : ''}{etiket}
                              </button>
                            )
                          })}
                        </div>
                      )}
                      {/* NET 'n boek wat hy self bygevoeg het. 'n Vaste boek se
                          dokument is sy byvoegsel, nie sy bestaan nie — sien
                          skrapBoek. */}
                      {!staticIds.has(book.id) && boekNaam?.id !== book.id && (
                        <button className="admin-pdf-btn" title="Verander die boek se naam"
                                onClick={() => setBoekNaam({ id: book.id, titel: book.title || '' })}>
                          ✏️ Naam
                        </button>
                      )}
                      {!staticIds.has(book.id) && (
                        boekSkrap === book.id ? (
                          <>
                            <button className="admin-delete-yes" disabled={boekBesig}
                                    onClick={() => skrapBoek(book.id)}>
                              {boekBesig ? '…' : 'Ja, skrap'}
                            </button>
                            <button className="admin-delete-no" onClick={() => setBoekSkrap(null)}>Nee</button>
                          </>
                        ) : (
                          <button className="admin-delete-btn" title="Skrap hierdie boek"
                                  onClick={() => setBoekSkrap(book.id)}>🗑</button>
                        )
                      )}
                    </div>
                  </div>
                  {/* Die naam-kassie staan op sy EIE volbreedte-lyn: langs die
                      knoppies was hy so smal dat die naam nie leesbaar was nie
                      en die knoppies oor "Kanselleer" gelê het. */}
                  {boekNaam?.id === book.id && (
                    <div className="admin-boeknaam" style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: '-4px 0 12px', padding: '12px', background: '#F6F2FB', borderRadius: 12 }}>
                      <label style={{ fontSize: 12, fontWeight: 600, color: '#5B4E8C' }}>Nuwe naam vir die boek</label>
                      <input
                        value={boekNaam.titel}
                        onChange={e => setBoekNaam({ id: book.id, titel: e.target.value })}
                        onKeyDown={e => { if (e.key === 'Enter') stoorBoekNaam() }}
                        autoFocus
                        style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #DDD5EC', fontSize: 15 }}
                      />
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="admin-pdf-btn" disabled={boekBesig || !boekNaam.titel.trim()} onClick={stoorBoekNaam}>
                          {boekBesig ? '…' : 'Stoor naam'}
                        </button>
                        <button className="admin-delete-no" onClick={() => setBoekNaam(null)}>Kanselleer</button>
                      </div>
                    </div>
                  )}
                  </Fragment>
                )
              })}

              <div className="admin-section-title" style={{ marginTop: 28 }}>📧 Toets E-pos Aflewering</div>
              <div className="admin-field">
                <label>Boek</label>
                <select
                  value={testEmailBookId}
                  onChange={e => setTestEmailBookId(e.target.value)}
                  style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #DDD5EC', fontSize: 14, background: '#FDFAF6' }}
                >
                  <option value="">— Kies 'n boek —</option>
                  {allBooks.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
                </select>
              </div>
              <div className="admin-field">
                <label>E-posadres</label>
                <input
                  type="email"
                  value={testEmailAddr}
                  onChange={e => setTestEmailAddr(e.target.value)}
                  placeholder="jou@epos.com"
                />
              </div>
              <button
                className="admin-save-btn"
                style={{ background: '#27713f' }}
                onClick={() => handleTestEmail(allBooks)}
                disabled={testEmailBusy}
              >
                {testEmailBusy ? 'Besig...' : '📧 Stuur toets-e-pos'}
              </button>
              {testEmailResult && (
                <div style={{ marginTop: 12, background: '#f5f5f5', borderRadius: 10, padding: '12px 14px' }}>
                  {testEmailResult.steps?.map((s, i) => (
                    <div key={i} style={{ fontSize: 13, fontFamily: 'monospace', lineHeight: 1.8,
                      color: s.startsWith('✅') ? '#1a6b2e' : s.startsWith('❌') ? '#c0392b' : '#333' }}>
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </div>
            )
          })()}

          {/* ── NOTIFICATIONS TAB ── */}
          {activeTab === 'notif' && (
            <div className="admin-section">
              <div className="admin-section-title">Kennisgewings Toets</div>

              <div style={{ fontSize: 12, fontFamily: 'monospace', background: '#f5f5f5', borderRadius: 6, padding: '8px 10px', marginBottom: 10, lineHeight: 1.8 }}>
                <div>Browser: {isSamsungBrowser ? '📱 Samsung Internet (Web Push)' : '✅ Chrome/Standaard (FCM)'}</div>
                <div>Toestemming: {
                  'Notification' in window
                    ? (Notification.permission === 'granted' ? '✅ granted' : Notification.permission === 'denied' ? '❌ denied' : '⏳ default')
                    : '❌ nie ondersteun'
                }</div>
                <div>SW: {swUrl ? swUrl.split('/').pop() : '⏳ laai...'}</div>
                  <div>FCM Token: {localStorage.getItem('fcmToken') ? `✅ ${localStorage.getItem('fcmToken').slice(0,25)}…` : '❌ geen'}</div>
              </div>

              {notifStatus === 'ok'       && <div className="admin-success">✅ Geregistreer! Tik nou "Stuur toets" om te bevestig.</div>}
              {notifStatus === 'testsent' && <div className="admin-success">✅ FCM aanvaar. Kyk jou kennisgewings nou.</div>}
              {notifStatus === 'fail'     && <div className="admin-error">❌ Misluk. Kyk instellings of kennisgewings toegelaat is.</div>}
              {notifStatus === 'denied'   && <div className="admin-error">❌ Toestemming geweier. Gaan na Instellings → Kennisgewings.</div>}
              {notifStatus === 'notoken'  && <div className="admin-error">❌ Geen token — tik eers Registreer.</div>}
              {notifDetail && <div style={{ fontSize: 11, fontFamily: 'monospace', background: '#eee', borderRadius: 4, padding: '4px 8px', marginTop: 4, wordBreak: 'break-all' }}>{notifDetail}</div>}

              <div className="admin-section-title" style={{ marginTop: 4, marginBottom: 8 }}>📣 Stuur boodskap aan almal</div>
              <div className="admin-field">
                <label>Titel *</label>
                <input
                  value={customTitle}
                  onChange={e => setCustomTitle(e.target.value)}
                  placeholder="bv. Ek bid vir jou"
                  maxLength={60}
                />
              </div>
              <div className="admin-field">
                <label>Boodskap</label>
                <input
                  value={customBody}
                  onChange={e => setCustomBody(e.target.value)}
                  placeholder="bv. God is by jou vandag. Hy hoor jou gebede."
                  maxLength={120}
                />
              </div>
              <button
                className="admin-save-btn"
                style={{ background: '#5C4E8E', marginBottom: 4 }}
                onClick={handleSendAll}
                disabled={sendAllBusy || notifBusy}
              >
                {sendAllBusy ? 'Besig...' : '📣 Stuur nou aan almal'}
              </button>
              {sendAllResult && (
                <div style={{ fontSize: 13, background: '#f5f5f5', borderRadius: 8, padding: '8px 12px', marginBottom: 8,
                  color: sendAllResult.startsWith('✅') ? '#1a6b2e' : '#c0392b' }}>
                  {sendAllResult}
                </div>
              )}

              <button className="admin-save-btn" onClick={handleNotifSubscribe} disabled={notifBusy}>
                {notifBusy ? 'Besig...' : '🔔 Registreer / Herregistreer'}
              </button>

              <button className="admin-save-btn" style={{ background: '#27713f', marginTop: 4 }} onClick={handleNotifTest} disabled={notifBusy}>
                {notifBusy ? 'Besig...' : '📨 Stuur toets (app oop)'}
              </button>

              {(() => {
                const token = localStorage.getItem('fcmToken')
                if (!token) return null
                /* Die skakel word op die BEDIENER geteken. Vroeer het hier
                   `&pin=2025` gestaan, en daardie string was in die openbare
                   bondel. Die blaaier het nie die sleutel nie en kan dus nie
                   self 'n skakel maak nie — dit is die punt. */
                return (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Toets terwyl app TOE is:</div>
                    <button
                      className="admin-save-btn"
                      style={{ background: '#555', fontSize: 13 }}
                      onClick={async () => {
                        try {
                          const r = await fetch('/api/test-notification', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim },
                            body: JSON.stringify({ token, maakSkakel: true }),
                          })
                          const d = await r.json().catch(() => ({}))
                          if (!d.pad) { setNotifDetail('Kon nie skakel maak nie: ' + JSON.stringify(d)); return }
                          await navigator.clipboard.writeText(window.location.origin + d.pad).catch(() => {})
                          setNotifDetail('✅ Skakel gekopieer — geldig tot môre.')
                        } catch (e) { setNotifDetail(e.message) }
                      }}
                    >
                      📋 Kopieer toets-skakel
                    </button>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.5 }}>
                      1. Tik hierbo om te kopieer<br/>
                      2. Maak die PWA toe (swipe weg)<br/>
                      3. Plak skakel in adresbalk → Enter
                    </div>
                  </div>
                )
              })()}

              {/* ── Gaan die oggend na, sonder om iets te stuur ── */}
              <div className="admin-section-title" style={{ marginTop: 18, marginBottom: 8 }}>🌅 Die oggend-kennisgewing</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.55, marginBottom: 8 }}>
                Loop outomaties elke oggend <b>06:30</b> (SA-tyd) uit die projek self.
                Hierdie knoppie gaan die hele pad na en stuur vir <b>niemand</b> nie.
              </div>
              <button
                className="admin-save-btn"
                style={{ background: '#8a6d1f' }}
                onClick={() => handleKyk(false)}
                disabled={kykBusy}
              >
                {kykBusy ? 'Besig...' : '🔍 Gaan die opstelling na'}
              </button>

              {/* Vra Google oor ELKE token. Dit stuur niks — FCM se
                  `validate_only` gaan die token na en lewer nie af nie — maar
                  dit vat sowat 'n halwe minuut by vyfduisend, en daarom is dit
                  'n aparte knoppie. */}
              <button
                className="admin-save-btn"
                style={{ background: '#6b5b95', marginTop: 4 }}
                onClick={() => handleKyk(true)}
                disabled={kykBusy}
              >
                {kykBusy ? 'Besig… dit vat ’n halwe minuut' : '🗑️ Tel hoeveel tokens dood is'}
              </button>

              {/* Die egte oggendlopie, net na hierdie foon toe. */}
              <button
                className="admin-save-btn"
                style={{ background: '#27713f', marginTop: 4 }}
                onClick={handleRepetisie}
                disabled={repBusy}
              >
                {repBusy ? 'Besig...' : '🌅 Stuur die oggendboodskap NET aan my'}
              </button>
              {repUitslag && (
                <div style={{ fontSize: 12.5, background: '#f5f5f5', borderRadius: 8, padding: '10px 12px',
                  marginTop: 8, lineHeight: 1.6, whiteSpace: 'pre-line',
                  color: repUitslag.startsWith('✅') ? '#1a6b2e' : '#c0392b' }}>
                  {repUitslag}
                </div>
              )}
              {kykUitslag && (
                <div style={{ fontSize: 12.5, background: '#f5f5f5', borderRadius: 8, padding: '10px 12px', marginTop: 8, lineHeight: 1.7 }}>
                  {kykUitslag.fout ? (
                    <div style={{ color: '#c0392b' }}>❌ {kykUitslag.fout}</div>
                  ) : (
                    <>
                      <div>{kykUitslag.firebase ? '✅' : '❌'} Firebase-sleutels</div>
                      <div>{kykUitslag.cronGeheim ? '✅' : '❌'} CRON_SECRET (die oggend-cron)</div>
                      <div>{kykUitslag.adminGeheim ? '✅' : '❌'} Admin-wagwoord</div>
                      <div>{kykUitslag.vapid ? '✅' : '⚠️'} VAPID {kykUitslag.vapid ? '' : '— net Firefox raak geraak'}</div>
                      <div style={{ marginTop: 6 }}><b>{kykUitslag.ontvangers?.totaal ?? 0}</b> ontvangers
                        {' '}({kykUitslag.ontvangers?.fcm ?? 0} FCM, {kykUitslag.ontvangers?.webpush ?? 0} web-push)</div>

                      {/* Waar toestelle staan — getel, nie afgetrek nie. */}
                      <div style={{ marginTop: 6 }}>
                        {kykUitslag.toestemming ? (
                          <>
                            <div>✅ <b>{kykUitslag.toestemming.ja}</b> het kennisgewings aan</div>
                            <div>🔕 <b>{kykUitslag.toestemming.geblok}</b> het geblokkeer — hulle sien nou die pad terug</div>
                            <div>⏳ <b>{kykUitslag.toestemming.stil}</b> het nog nie geantwoord nie — hulle word gevra</div>
                          </>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>
                            Die toestemming-telling begin sodra mense die nuwe weergawe oopmaak.
                          </span>
                        )}
                      </div>
                      {/* Die opskrif is die NUUTSTE nota s'n. Laai jy môre 'n
                          nuwe een, gaan daardie een uit — nie hierdie een nie. */}
                      <div style={{ marginTop: 6 }}>Opskrif nou: <b>{kykUitslag.boodskap?.titel}</b></div>
                      <div style={{ color: 'var(--text-muted)' }}>{kykUitslag.boodskap?.teks}</div>
                      {/* Die VOLLE uitslag. "2589 van 4651" alleen is nie te
                          verklaar nie — 'n mens weet nie of tweeduisend fone
                          die app verwyder het en of daar iets stukkend is
                          nie. Dood en misluk is twee heeltemal verskillende
                          probleme. */}
                      {['vandag', 'gister'].map(w => {
                        const l = kykUitslag.oggendlopies?.[w]
                        return (
                          <div key={w} style={{ marginTop: w === 'vandag' ? 6 : 0 }}>
                            {w === 'vandag' ? `Vandag (${kykUitslag.vandagSA})` : 'Gister'}:{' '}
                            {l ? (
                              <>
                                ✅ <b>{l.gestuur}</b> van {l.totaal}
                                {l.dood > 0 && <> · <b>{l.dood}</b> fone het die app verwyder</>}
                                {l.uitgevee > 0 && <> · <b>{l.uitgevee}</b> uit die lys uit</>}
                                {l.misluk - l.dood > 0 && <> · {l.misluk - l.dood} ander mislukkings</>}
                                {l.sekondes > 0 && <> · {l.sekondes}s van 300</>}
                                {/* Wat Google GESE het. Sonder dit is die
                                    volgende stap raaiwerk. */}
                                {l.redes && (
                                  <div style={{ fontFamily: 'monospace', fontSize: 11.5, color: '#8a3b3b', marginTop: 2 }}>
                                    {l.redes}
                                  </div>
                                )}
                              </>
                            ) : '— geen rekord'}
                          </div>
                        )
                      })}

                      {kykUitslag.dooieTelling && (
                        <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #ddd' }}>
                          <b>Google se antwoord oor die lys:</b><br />
                          ✅ <b>{kykUitslag.dooieTelling.lewend}</b> tokens leef nog<br />
                          🗑️ <b>{kykUitslag.dooieTelling.dooies}</b> is dood — die foon het die app verwyder
                          of die token het verander en die ou een is nooit uitgevee nie
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── EMAIL TAB ── */}
          {activeTab === 'email' && (
            <div className="admin-section">
              <div className="admin-section-title">
                ✉️ E-pos Inskrywers
                {emailCount !== null && (
                  <span style={{ fontWeight: 400, fontSize: 13, color: 'var(--text-muted)', marginLeft: 8 }}>
                    ({emailCount} aktief)
                  </span>
                )}
              </div>

              {/* Die paneel het "alle 2731" belowe en 2131 gelewer. Nie een
                  van die twee was verkeerd nie — die een het rou dokumente
                  getel en die ander die unieke adresse. Nou staan albei hier,
                  met die verskil uitgeskryf. */}
              {lysOpsomming && (lysOpsomming.uitgesluit > 0 || lysOpsomming.afgemeld > 0) && (
                <div className="admin-books-note" style={{ marginBottom: 14 }}>
                  {lysOpsomming.totaal} rekords · <b>{lysOpsomming.aktief} aktief</b> · {lysOpsomming.uitgesluit} uitgesluit
                  <br />
                  <span style={{ fontSize: 12 }}>
                    Uitgesluit: {lysOpsomming.duplikate} duplikate
                    {lysOpsomming.ongeldig > 0 && ` · ${lysOpsomming.ongeldig} ongeldige adresse`}
                    {lysOpsomming.sonderVeld > 0 && ` · ${lysOpsomming.sonderVeld} sonder adres`}
                    {/* Mense wat gevra het om af te kom. Dit staan APART van
                        "ongeldig" — hulle adres is reg, ons stuur net nie. */}
                    {lysOpsomming.geblok > 0 && ` · ${lysOpsomming.geblok} het gevra om af te kom`}
                    {/* Die afmeld-knoppie onder elke e-pos (_eposAfmeld.js). Hulle
                        staan nog in die lys; die stuur slaan hulle oor. */}
                    {lysOpsomming.afgemeld > 0 && ` · ${lysOpsomming.afgemeld} het met die knoppie afgemeld (kry niks meer nie)`}
                  </span>
                </div>
              )}

              {/* ── Soek 'n mens op die lys ── */}
              <div className="admin-books-note" style={{ marginBottom: 14 }}>
                <b>🔍 Soek op die lys</b>
                <div style={{ fontSize: 12, margin: '4px 0 8px' }}>
                  Die lys stoor net e-posadresse, geen name nie. Tik 'n stuk van die adres,
                  bv. "jordaan" of "liekie".
                </div>
                {!soekLys ? (
                  <button className="admin-save-btn" onClick={haalSoekLys} disabled={soekBesig}>
                    {soekBesig ? 'Besig…' : 'Laai die lys om te soek'}
                  </button>
                ) : (
                  <>
                    <input
                      className="admin-input"
                      type="search"
                      value={soekWoord}
                      onChange={e => setSoekWoord(e.target.value)}
                      placeholder="Tik 'n naam of stuk van die adres"
                      style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontSize: 16 }}
                    />
                    {(() => {
                      const woorde = soekWoord.toLowerCase().split(/[\s,]+/).filter(w => w.length >= 2)
                      if (!woorde.length) return <div style={{ fontSize: 12, marginTop: 6 }}>{soekLys.length} aktiewe adresse gelaai.</div>
                      const treffers = soekLys.filter(a => woorde.some(w => a.toLowerCase().includes(w)))
                      return (
                        <div className="soek-treffers" style={{ marginTop: 8, fontSize: 13, lineHeight: 1.7 }}>
                          {treffers.length === 0
                            ? <div>Niks gevind nie.</div>
                            : <>
                                <div><b>{treffers.length}</b> gevind:</div>
                                {treffers.slice(0, 100).map(a => <div key={a}>{a}</div>)}
                              </>}
                        </div>
                      )
                    })()}
                  </>
                )}
                {soekFout && <div style={{ marginTop: 6 }}>⚠️ {soekFout}</div>}
              </div>

              {/* Import existing list */}
              {!bulkImported && (emailCount === 0 || emailCount === null) && (
                <div style={{ marginBottom: 20 }}>
                  <div className="admin-books-note">Geen inskrywers gevind nie. Laai die 836 bestaande adresse eenmalig op:</div>
                  <button className="admin-save-btn" onClick={handleImportEmails} disabled={bulkImporting}>
                    {bulkImporting ? 'Besig om in te voer...' : '⬆ Voer 836 e-posadresse in'}
                  </button>
                </div>
              )}
              {bulkImported && <div className="admin-success">✅ {emailCount} adresse ingevoer!</div>}

              {/* Active campaign progress */}
              {activeCampaign && (
                <div style={{ background: '#f8f5ff', borderRadius: 12, padding: 16, marginBottom: 20 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
                    Aktiewe kampanje: "{activeCampaign.subject}"
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>
                    {activeCampaign.sentCount} / {activeCampaign.total} gestuur
                    {activeCampaign.remaining > 0 &&
                      ` · nog ${Math.ceil(activeCampaign.remaining / 100)} dae oor`}
                  </div>
                  <div style={{ background: '#e8e4f0', borderRadius: 8, height: 8, overflow: 'hidden', marginBottom: 14 }}>
                    <div style={{
                      background: '#5C4E8E', height: '100%',
                      width: `${Math.round(((activeCampaign.sentCount || 0) / (activeCampaign.total || 1)) * 100)}%`,
                      transition: 'width 0.3s',
                    }} />
                  </div>
                  <button className="admin-save-btn" style={{ background: '#27713f', marginTop: 0 }} onClick={handleProcessQueue}>
                    Stuur volgende 100 nou
                  </button>
                  {processResult && (
                    <div className="admin-success" style={{ marginTop: 8 }}>
                      ✅ {processResult.sent} gestuur · {processResult.remaining} oor
                      {processResult.message === 'Kampanje voltooi!' && ' 🎉 Klaar!'}
                    </div>
                  )}
                  <div className="admin-books-note" style={{ marginTop: 8 }}>
                    Die stelsel stuur ook outomaties elke oggend om 9:00 die volgende 100.
                  </div>
                </div>
              )}

              {/* Compose form — only when no active campaign */}
              {!activeCampaign && emailCount > 0 && (
                <>
                  <div className="admin-section-title" style={{ marginTop: 8 }}>Nuwe e-pos stuur</div>
                  <div className="admin-field">
                    <label>Onderwerp</label>
                    <input
                      value={bulkSubject}
                      onChange={e => setBulkSubject(e.target.value)}
                      placeholder="bv. 'n Boodskap van Dewald"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Boodskap</label>
                    <textarea
                      ref={eposTeksRef}
                      value={bulkBody}
                      onChange={e => { setBulkBody(e.target.value); eposWyserRef.current = e.target.selectionStart }}
                      onSelect={e => { eposWyserRef.current = e.target.selectionStart }}
                      placeholder="Skryf jou boodskap hier...&#10;&#10;Gebruik 'n leë reël tussen paragrawe."
                      rows={9}
                      style={{
                        resize: 'vertical', fontFamily: 'inherit', fontSize: 14,
                        padding: '10px 12px', borderRadius: 10, border: '1px solid #DDD5EC',
                        width: '100%', boxSizing: 'border-box', lineHeight: 1.6,
                      }}
                    />
                    {/* Die opmaak kom uit wat hy reeds tik (src/data/eposOpmaak.js):
                        HOOFLETTERS op 'n eie reël = 'n vet opskrif, 'n reël met net
                        'n skakel = 'n knoppie. Die voorskou bou die e-pos met
                        presies dieselfde funksie as die bediener. */}
                    <p className="epos-wenk" style={{ fontSize: 12.5, color: '#6B5F8A', margin: '8px 0 0', lineHeight: 1.5 }}>
                      ✨ 'n Reël in <strong>HOOFLETTERS</strong> word 'n vet opskrif · 'n reël met net 'n skakel (🌐 www…) word 'n knoppie · <strong>**so**</strong> maak woorde vet · 📷 'n <strong>FOTO:</strong>-reël word die foto, en die reël direk daaronder die onderskrif.
                    </p>
                    {/* 📷 Die foto gaan waar die wyser in die kassie staan. */}
                    <input ref={eposFotoRef} type="file" accept="image/*" style={{ display: 'none' }}
                      onChange={e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; voegEposFotoBy(f) }} />
                    <button type="button" className="epos-foto-knop"
                      onMouseDown={e => e.preventDefault()}
                      onClick={() => eposFotoRef.current && eposFotoRef.current.click()}
                      disabled={eposFotoBesig.startsWith('Besig')}
                      style={{ marginTop: 10, width: '100%', padding: '11px 12px', borderRadius: 10, border: '2px dashed #5C4E8E', background: '#F7F4FC', color: '#5C4E8E', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
                      {eposFotoBesig.startsWith('Besig') ? eposFotoBesig : "📷 Voeg 'n foto by"}
                    </button>
                    {eposFotoBesig && !eposFotoBesig.startsWith('Besig') && (
                      <p className="epos-foto-status" style={{ fontSize: 12.5, color: eposFotoBesig.startsWith('✓') ? '#2F6A46' : '#B3261E', margin: '6px 0 0', lineHeight: 1.5 }}>{eposFotoBesig}</p>
                    )}
                    <button type="button" className="epos-voorskou-knop"
                      onClick={() => setEposVoorskou(v => !v)}
                      disabled={!bulkBody.trim()}
                      style={{ marginTop: 10, width: '100%', padding: '11px 12px', borderRadius: 10, border: '2px solid #5C4E8E', background: 'white', color: '#5C4E8E', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
                      {eposVoorskou ? '✕ Maak die voorskou toe' : '👁 Wys hoe die e-pos gaan lyk'}
                    </button>
                    {eposVoorskou && bulkBody.trim() && (
                      <iframe className="epos-voorskou" title="Voorskou van die e-pos"
                        srcDoc={`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:12px;background:#f4f2f8;">${bouEposHtml(bulkBody)}</body></html>`}
                        style={{ marginTop: 10, width: '100%', height: 560, border: '1px solid #DDD5EC', borderRadius: 10, background: '#f4f2f8' }} />
                    )}
                  </div>
                  {bulkResult && (
                    <div className={bulkResult.failedCount > 0 ? 'admin-error' : 'admin-success'}>
                      {bulkResult.failedCount > 0 ? '⚠️' : '✅'} {bulkResult.sentCount} gestuur
                      {bulkResult.failedCount > 0 && ` · ${bulkResult.failedCount} het misluk`}
                      {bulkResult.lys && bulkResult.lys.uitgesluit > 0 &&
                        ` · ${bulkResult.lys.uitgesluit} uitgesluit (${bulkResult.lys.duplikate} duplikate)`}
                      {bulkResult.remaining > 0 && ` · ${bulkResult.remaining} oor (${bulkResult.daysLeft} dae)`}
                      {bulkResult.foute && bulkResult.foute.length > 0 && (
                        <div style={{ fontSize: 12, marginTop: 6, opacity: 0.85 }}>
                          {bulkResult.foute.join(' · ')}
                        </div>
                      )}
                    </div>
                  )}
                  <button className="admin-save-btn" onClick={handleBulkSend} disabled={bulkSending}>
                    {bulkSending ? 'Besig om te stuur...' : `Stuur na ${emailCount} aktiewe inskrywers`}
                  </button>
                  <div className="admin-books-note">
                    Alle e-posse gaan onmiddellik uit.
                  </div>
                </>
              )}
            </div>
          )}


          {/* Die PDF- en cover-insette staan BUITE die oortjies: die Boeke- en die
              Kinders-oortjie (inkleurboeke) gebruik albei dieselfde oplaai. */}
          <input ref={pdfInputRef} type="file" accept=".pdf,application/pdf"
            style={{ display: 'none' }} onChange={handlePdfUpload} />
          <input ref={coverInputRef} type="file" accept="image/*"
            style={{ display: 'none' }} onChange={handleCoverUpload} />

          {/* ── KINDERS TAB ── */}
          {activeTab === 'kinders' && (
            <>
              {/* ── Inkleurboeke ── Dewald, 29 November 2026: "Why cant i upload
                  it in admin onder die huidige tab kinders." Dieselfde boeke as
                  die 🖍️-merkie in 📚 Boeke (`soort: 'inkleur'` in `books`), net
                  hier waar 'n mens hulle soek. Sien src/data/inkleurBoeke.js. */}
              <div className="admin-section">
                <div className="admin-section-title">🖍️ Inkleurboeke</div>
                <div className="admin-books-note">
                  Hulle wys op die kinderboekblad onder "Inkleurboeke". Wie een druk, gee sy e-pos en kry
                  die PDF om te druk — net soos 'n e-boek.
                </div>
                <div className="admin-field">
                  <label>Titel</label>
                  <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="bv. Wow! Jesus is gebore!" />
                </div>
                {bookAdded && <div className="admin-success">✅ Bygevoeg! Laai nou die cover en die PDF hieronder op.</div>}
                <button className="admin-save-btn" disabled={addingBook}
                        onClick={() => handleAddBook({ inkleur: true })}>
                  {addingBook ? 'Byvoeg...' : '+ Voeg inkleurboek by'}
                </button>

                {(() => {
                  const inkleur = Object.entries(bookOverrides)
                    .filter(([, d]) => isInkleur(d) && d.title)
                    .map(([id, d]) => ({ id, emoji: '🖍️', ...d }))
                    .sort((a, b) => String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id)))
                  if (!inkleur.length) return <div className="admin-books-note" style={{ marginTop: 12 }}>Nog geen inkleurboeke nie.</div>
                  return inkleur.map(book => {
                    const busyPdf   = pdfUploading === book.id
                    const busyCover = coverUploading === book.id
                    return (
                      <div key={book.id} className="admin-book-row" style={{ marginTop: 10 }}>
                        <div className="admin-book-icon">
                          {book.coverUrl
                            ? <img src={book.coverUrl} alt="" style={{ width: 36, height: 50, borderRadius: 6, objectFit: 'cover' }} />
                            : '🖍️'}
                        </div>
                        <div className="admin-note-info">
                          <div className="admin-note-title">{book.title}</div>
                          <div className="admin-note-meta">
                            {busyPdf ? `PDF ${pdfProgress}%...`
                              : busyCover ? `Cover ${coverProgress}%...`
                              : pdfSaved === book.id ? '✅ PDF opgelaai!'
                              : coverSaved === book.id ? '✅ Cover opgelaai!'
                              : [book.coverUrl ? 'Cover ✓' : 'Geen cover', book.pdfUrl ? 'PDF ✓' : 'Geen PDF'].join(' · ')}
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <button className="admin-pdf-btn" disabled={busyCover} onClick={() => triggerCoverUpload(book)}>🖼 Cover</button>
                          <button className="admin-pdf-btn" disabled={busyPdf} onClick={() => triggerPdfUpload(book)}>↑ PDF</button>
                        </div>
                      </div>
                    )
                  })
                })()}
              </div>

              <KinderAdmin geheim={geheim} />
            </>
          )}
          {activeTab === 'volgjesus' && <VolgJesus52Admin geheim={geheim} />}
          {activeTab === 'reels'   && <ReelsAdmin geheim={geheim} />}
          {activeTab === 'sorg'    && <SorgAdmin geheim={geheim} />}
          {activeTab === 'radio'   && <RadioAdmin geheim={geheim} />}

          {activeTab === 'english' && (
            <div className="admin-section">
              <div className="admin-section-title">🌍 Engelse e-poslys</div>
              <div className="admin-books-note">
                Mense wat 'n ENGELSE e-boek aflaai of vanaf die Engelse blad skenk. Hulle
                staan APART van die Afrikaanse lys en kry nooit 'n Afrikaanse nuusbrief nie.
                Hulle kry die boek en die dankie-e-pos in Engels.
              </div>
              <button className="admin-save-btn" onClick={haalEngelseLys} disabled={enLysBesig}>
                {enLysBesig ? 'Besig…' : (enLys ? 'Herlaai' : 'Wys die Engelse lys')}
              </button>
              {enLysFout && <div className="admin-note-meta" style={{ marginTop: 8 }}>⚠️ {enLysFout}</div>}
              {enLys && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 15, marginBottom: 6 }}>
                    <b>{enLys.aktief}</b> Engelse inskrywers
                    {enLys.totaal !== enLys.aktief && (
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                        {' '}({enLys.totaal} rekords · {enLys.duplikate} duplikate{enLys.ongeldig ? ` · ${enLys.ongeldig} ongeldig` : ''}{enLys.geblok ? ` · ${enLys.geblok} geblok` : ''})
                      </span>
                    )}
                  </div>
                  {enLys.aktief > 0 && (
                    <>
                      <button className="admin-pdf-btn" onClick={laaiEngelseLysAf}>↓ Laai af as CSV</button>
                      <div style={{ maxHeight: 260, overflowY: 'auto', marginTop: 10, fontSize: 13, lineHeight: 1.7,
                                    background: 'var(--cream, #FAF8F5)', borderRadius: 10, padding: '8px 12px' }}>
                        {enLys.adresse.map(a => <div key={a}>{a}</div>)}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'getuienis' && <><SteunSyfers geheim={geheim} /><AdminGetuienisse /></>}

          {activeTab === 'video' && (
            <div className="admin-section">
              <div className="admin-section-title">📹 Saterdag Videogebed</div>
              <p className="admin-books-note">
                Wys 'n tydelike videogebed bo-aan die Luister bladsy. Skakel aan Saterdag, af Maandag.
              </p>
              <div className="admin-field">
                <label>Wys video</label>
                <label className="sv-toggle-row">
                  <input
                    type="checkbox"
                    checked={svActive}
                    onChange={e => setSvActive(e.target.checked)}
                  />
                  <span>{svActive ? '✅ Aan — video wys nou' : '⬜ Af — video is versteek'}</span>
                </label>
              </div>
              <div className="admin-field">
                <label>Titel</label>
                <input
                  value={svTitle}
                  onChange={e => setSvTitle(e.target.value)}
                  placeholder="bv. Naweekgebed vir jou / Weekgebed / Maandgebed"
                />
              </div>
              <div className="admin-field">
                <label>Onderskrif</label>
                <input
                  value={svSubtitle}
                  onChange={e => setSvSubtitle(e.target.value)}
                  placeholder="bv. Rustelose Gedagtes Dag 7 gaan Maandag voort..."
                />
              </div>
              <div className="admin-field">
                <label>YouTube- of TikTok-skakel</label>
                <input
                  value={svVideoId}
                  onChange={e => { setSvVideoId(e.target.value); setSvFout('') }}
                  placeholder="Plak die skakel van YouTube of TikTok"
                />
                <div className="admin-books-note" style={{ marginTop: 6 }}>
                  {(() => {
                    const b = videoBronUit(svVideoId)
                    if (!svVideoId.trim()) return 'Plak die hele skakel soos jou foon dit gee — YouTube of TikTok.'
                    if (b.bron === 'tiktok') return b.kort ? '🎵 TikTok-skakel. Ons maak dit oop wanneer jy stoor.' : '🎵 TikTok-video'
                    if (b.bron === 'youtube') return '▶️ YouTube-video'
                    return 'Dit lyk nie soos \'n YouTube- of TikTok-videoskakel nie.'
                  })()}
                </div>
              </div>
              {svFout && <div className="admin-error">{svFout}</div>}
              {svSaved && <div className="admin-success">✅ Gestoor!</div>}
              <button className="admin-save-btn" onClick={handleSvSave} disabled={svSaving || !svVideoId.trim()}>
                {svSaving ? 'Besig om te stoor...' : 'Stoor'}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
