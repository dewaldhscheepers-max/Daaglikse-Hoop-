import { useState, useEffect, useRef, useCallback } from 'react'
import Luister from './screens/Luister'
import BidSaam from './screens/BidSaam'
import BidNou from './screens/BidNou'
import Sorg from './screens/Sorg'
import Meer from './screens/Meer'
import EngelseBoeke from './screens/EngelseBoeke'
import HoopRadio from './screens/HoopRadio'
import { isEngels } from './data/engelsBoeke'
import Admin from './screens/Admin'
import { DonationModal } from './screens/Webtuiste'
import NooimyModal from './components/NooimyModal'
import BottomNav from './components/BottomNav'
import TydMetGod from './screens/TydMetGod'
import HoopOntvang from './screens/HoopOntvang'
import { idUitPad as hoopIdUitPad } from './data/hoopSkakel'
import { SLEUTEL as TMG_SLEUTEL, dagSleutel as tmgDag, leegStaat as tmgLeeg, rolDag as tmgRol, magVraGeld } from './data/tydMetGod'
import { naTydMetGod } from './data/tmgPopup'
import { EbookPopup, InstallPopup, SharePopup, KennisgewingPopup, KennisgewingStappe } from './components/Popups'
import InstallHelp from './components/InstallHelp'
import { BOOKS } from './data/books'
import { kiesBoek } from './data/eboekPopup'
import {
  vensterVir, siklusVir, reedsGegee, SIKLUS_SLEUTEL, VENNOOT_SLEUTEL,
} from './data/skenkStatus'
import { haalOpgelaaideBoeke } from './data/eboekLys'
import { subscribeToNotifications, ensureNotificationToken, subscribeSamsung, isSamsungBrowser, isFacebookBrowser, isInApp, db } from './firebase'
import { isInheems, tekenInInheems, houInheemseTokenVars, luisterInheemseTikke, inheemseToestemming } from './data/inheemseKennisgewings'
import { kiesPad, installeerVoorkeur, isAndroidBlaaier, appIntentUrl, PLAY_URL } from './data/installeerPad'
import { wysKnoppie } from './data/kennisgewingStaat'
import { leesKennisgewingStaat, huidigeToken } from './data/kennisgewingLees'
import KennisgewingKnoppie from './components/KennisgewingKnoppie'
import { magVra, wysPadTerug, telVerandering } from './data/kennisgewingVra'
import KennisgewingAf from './components/KennisgewingAf'
import InstallTelling from './components/InstallTelling'
import { getDoc, doc } from 'firebase/firestore'
import ErrorBoundary from './components/ErrorBoundary'
import { magHerlaai, isEgteWissel } from './data/herlaaiBesluit'
import DaeVanVrede from './screens/DaeVanVrede'
import DingeVerander from './screens/DingeVerander'
import SeerNaVryheid from './screens/SeerNaVryheid'
import Vredepad from './screens/Vredepad'
import HoopVennoot from './screens/HoopVennoot'
import Steun from './screens/Steun'
import SteunVerhaal from './components/SteunVerhaal'
import { telBetaling } from './data/steunTel'
import LeuensDuiwel from './screens/LeuensDuiwel'
import BybelMaklikGemaak from './screens/BybelMaklikGemaak'
import WanneerAngsToeslaan from './screens/WanneerAngsToeslaan'
import RustelosGedagtes from './screens/RustelosGedagtes'
import AsAllesWegval from './screens/AsAllesWegval'
import AngsDetox from './screens/AngsDetox'
import WatIsMyne from './screens/WatIsMyne'
import DinkNuutLeefNuut from './screens/DinkNuutLeefNuut'
import DeursoekBreekStuur from './screens/DeursoekBreekStuur'
import Toksies from './screens/Toksies'
import Grense from './screens/Grense'
import BoekLeesplan from './screens/BoekLeesplan'
import Bybel365 from './screens/Bybel365'
import HuiseVanHoop from './screens/HuiseVanHoop'
import Bybel from './screens/Bybel'
import BouDieArk from './screens/BouDieArk'
import Vrugtefees from './screens/Vrugtefees'
import KleinHoopMia, { miaTerug } from './screens/KleinHoopMia'
import SpeletjieRaam from './screens/SpeletjieRaam'
import VolgJesus52 from './screens/VolgJesus52'
import {
  kodeUitAdres, stoorNooi, leesNooi,
  weekUitAdres, stoorWeek, leesWeek,
} from './data/volgJesusNooi'
import BidVirMy from './components/BidVirMy'
import { idUitPad } from './data/gebedDeel'
import Reels from './screens/Reels'
import { idUitPad as reelIdUitPad } from './data/reels'
import { idUitPad as boekIdUitPad } from './data/boekSkakel'
import { kinderBoekUitPad } from './data/kinderBoekSkakel'
import NoodDeel from './components/NoodDeel'
import { magWys as magNoodWys, gesienSleutel as noodSleutel, saDatum as noodDatum } from './data/noodDeel'
import './App.css'

function shouldShowSharePopup() {
  const today        = new Date().toISOString().slice(0, 10)
  const appOpenDays  = JSON.parse(localStorage.getItem('appOpenDays') || '[]')
  const lastShown    = localStorage.getItem('sharePopupLastShownDate')
  const sharedAt     = parseInt(localStorage.getItem('sharePopupSharedAt') || '0')
  const laterAt      = parseInt(localStorage.getItem('sharePopupLaterAt')  || '0')
  if (appOpenDays.length < 2)                              return false
  if (lastShown === today)                                 return false
  if (Date.now() - sharedAt <= 10 * 24 * 60 * 60 * 1000) return false
  if (Date.now() - laterAt  <=  3 * 24 * 60 * 60 * 1000) return false
  return true
}

/* Die reels woon in src/data/skenkStatus.js en is suiwer — sien daardie leer
   se kop vir die twee foute wat hulle regmaak. Hierdie wrapper bly sodat die
   noemers onveranderd lees. */
function getSkenkWindow() {
  return vensterVir(new Date())
}

/* Gee hierdie mens reeds? EEN vraag, EEN antwoord, vir elke skerm.
 *
 * Dit was op drie plekke met drie effens verskillende toetse, en die
 * MAANDELIKSE VENNOOT het in al drie deurgeval — hy is nerens neergeskryf nie
 * en is dus elke maand gevra of hy nie wil begin gee nie. */
function gefeReeds(siklus) {
  let gestoorSiklus = '', gestoorVennoot = ''
  try {
    gestoorSiklus  = localStorage.getItem(SIKLUS_SLEUTEL) || ''
    gestoorVennoot = localStorage.getItem(VENNOOT_SLEUTEL) || ''
  } catch { /* privaat modus — dan vra ons eerder as om te lieg */ }
  return reedsGegee({ siklus, gestoorSiklus, gestoorVennoot })
}

export default function App() {
  const [tab, setTab]               = useState('luister')
  const [showDonation, setDonation] = useState(false)
  const [showNooimy, setNooimy]     = useState(false)
  const [paymentResult, setPayment] = useState(null)
  const [showNotifBanner, setNotifBanner] = useState(false)
  const [isInstalled, setIsInstalled] = useState(
    /* isInApp sluit die Capacitor-app in, wat nie "standalone" is nie. */
    isInApp ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
  const [installPrompt, setInstallPrompt] = useState(null)
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false)
  const [showInstallPopup, setShowInstallPopup] = useState(false)
  /* ── Iemand het deur 'n gedeelde Sorg-skakel gekom ──
   *
   * Presies dieselfde twee vlae as Bid Nou se `gebedId` / `gebedGebid`: het hy
   * deur 'n skakel gekom, en het hy al iets gedoen. Solank die eerste waar is
   * en die tweede nie, vra ons hom niks. */
  const [sorgGesprek, setSorgGesprek] = useState(false)
  const [sorgGedra, setSorgGedra] = useState(false)
  const [samsungBannerDismissed, setSamsungBannerDismissed] = useState(
    () => !!localStorage.getItem('samsungBannerDismissed')
  )
  const [showInstallHelp, setShowInstallHelp] = useState(false)
  const [activePopup, setActivePopup] = useState(null)
  const [pendingPopup, setPendingPopup] = useState(null)
  const isPlayingRef = useRef(false)

  /* ── Vandag se Tyd met God ──
   *
   * Solank dit oop is, word die donasie- en e-boekopspringers TERUGGEHOU —
   * dieselfde meganisme as die een wat hulle terughou terwyl klank speel.
   * 'n Geldvraag tussen "luister" en "bid" is presies die tolhek wat van Dra
   * Mekaar afgehaal is.
   *
   * 'n Ref EN 'n toestand: die ref is wat die popup-bestuurder lees (hy loop
   * uit 'n timer en sien nie 'n toestand wat intussen verander het nie), die
   * toestand is wat teken. */
  const [tmgOop, setTmgOop] = useState(false)
  const tmgOopRef = useRef(false)
  const [showAdmin, setShowAdmin]       = useState(false)
  const [targetBookId, setTargetBookId] = useState(null)
  const [showJourney, setShowJourney]   = useState(false)
  const [showDingeVerander, setShowDingeVerander] = useState(false)
  const [showSeerNaVryheid, setShowSeerNaVryheid] = useState(false)
  const [showVredepad, setShowVredepad]           = useState(false)
  const [showHoopVennoot, setShowHoopVennoot]     = useState(false)
  const [wysSteun, setWysSteun]                   = useState(false)
  /* 'getuienisse' = /support#getuienisse of die kaartjies se "Lees 'n paar
     getuienisse →": die blad spring reguit na daardie afdeling. */
  const [steunBegin, setSteunBegin]               = useState(null)
  const wysSteunRef = useRef(false)
  /* Die Engelse e-boekblad (/english) — 'n volskerm-oorname, soos HoopOntvang. */
  const [engelsOop, setEngelsOop]                 = useState(false)
  /* Vir die opspringers wat uit 'n tydhouer loop. Op /english mag GEEN
     Afrikaanse opspringer kom nie: hy sit onsigbaar agter die Engelse blad
     (z-index 2000) en verbruik intussen die dag — of, by die kennisgewing-
     vraag, een van die drie keer in 'n leeftyd. */
  const engelsOopRef = useRef(false)
  /* Hoop Radio: 'n volskerm-oorname met sy eie klank. Geen opspringer bo-op
     iemand wat na die radio luister nie — dieselfde hek as /english. */
  const [radioOop, setRadioOop] = useState(() => {
    try { return (window.location.pathname || '').toLowerCase().replace(/\/+$/, '') === '/radio' } catch { return false }
  })
  const radioOopRef = useRef(false)
  /* Speel saam met Mia: 'n kind speel — geen opspringer, geen vraag. */
  const miaOopRef = useRef(false)
  /* Dewald, 4 Desember 2026: "as jy op terug klik hou die radio op met speel"
     — en hy wil hê dit moet AANHOU. Speel die radio wanneer 'n mens terug
     druk, bly hy gemonteer maar VERBORGE (`radioWeg`), met 'n klein balkie
     onder op die skerm. Speel hy nie, gaan hy toe soos altyd. */
  const [radioWeg, setRadioWeg] = useState(false)
  const radioSpeelRef = useRef(false)
  const [showLeuensDuiwel,    setShowLeuensDuiwel]    = useState(false)
  const [showBybelMaklik,     setShowBybelMaklik]     = useState(false)
  const [showWanneerAngs,     setShowWanneerAngs]     = useState(false)
  const [showRustelosGedagtes, setShowRustelosGedagtes] = useState(false)
  const [showAsAllesWegval,    setShowAsAllesWegval]    = useState(false)
  const [showAngsDetox,        setShowAngsDetox]        = useState(false)
  const [showWatIsMyne,        setShowWatIsMyne]        = useState(false)
  const [showDinkNuut,         setShowDinkNuut]         = useState(false)
  const [showDeursoekBreekStuur, setShowDeursoekBreekStuur] = useState(false)
  const [showToksies,            setShowToksies]            = useState(false)
  const [showGrense,             setShowGrense]             = useState(false)
  const [boekPlan,               setBoekPlan]               = useState(null)
  const [showBybel365,           setShowBybel365]           = useState(false)
  const [b365Opdrag, setB365Opdrag] = useState(null)
  const b365TerugRef = useRef(null)
  const [showHuise, setShowHuise]                 = useState(false)
  const [showBybel, setShowBybel]                 = useState(false)
  const [bybelBeginBy, setBybelBeginBy]           = useState(null)
  const [showArk, setShowArk]                     = useState(false)
  const [showVrugtefees, setShowVrugtefees]       = useState(false)
  const [showMia, setShowMia]                     = useState(false)
  const sluitMia = useCallback(() => setShowMia(false), [])
  const [showSkaap, setShowSkaap]                 = useState(false)
  const [showParadys, setShowParadys]             = useState(false)
  const [showGrootArk, setShowGrootArk]           = useState(false)
  const [showEscape, setShowEscape]               = useState(false)
  const [showReus, setShowReus]                   = useState(false)
  const [showVolgJesus, setShowVolgJesus]         = useState(false)
  /* Wat die VOLG JESUS-ingang vra: { doen: 'begin'|'voort'|'alle', dag? }. */
  const [vjOpdrag, setVjOpdrag]                   = useState(null)
  const vjTerugRef = useRef(null)
  const [showLeesplanNotice, setShowLeesplanNotice] = useState(false)
  /* Die clip-id uit 'n gedeelde skakel — /reels/<id>. Dit staan hier by die
     ander deep links sodat die voer weet watter clip EERSTE moet wees. */
  const [reelId, setReelId] = useState(null)
  /* Is die voer oop? 'n Opspringer oor 'n video is 'n opspringer wat weggedruk
     word sonder dat iemand hom lees. */
  const reelsOopRef = useRef(false)
  /* En het sy deur 'n GEDEELDE clip hier gekom? Dan is sy 'n vreemdeling, en
     dan word daar glad nie oor geld gepraat nie — 'n aparte vraag van
     `reelsOopRef`, want die app se eie mens op die Reels-oortjie is nie 'n
     vreemdeling nie. */
  const reelDeepRef = useRef(false)

  /* ── 'n Nuwe weergawe word AFGEDWING ──
   *
   * Dewald het die reel twee keer omgedraai. Eers: "die app refresh heeltyd en
   * skop mense uit." Toe, nadat die vyf-minute-reel beteken het dat 'n mens die
   * app moet toemaak en oopmaak om iets nuuts te sien: "vergeet di fokken blok
   * en forseer dit. almal kry nou dadelik die nuwe weergawe."
   *
   * Die enigste hek wat bly, is KLANK. Sien herlaaiBesluit.js.
   *
   * Hierdie verwysing laat die klank-terugroep die besluit weer weeg sodra 'n
   * stemboodskap klaar is. */
  const weegRef = useRef(null)
  /* Die id van 'n gedeelde gebedsversoek — /bid/<id>. Dit staan HIER by die
     res van die toestand en nie langs sy eie effek nie: die
     installasie-uitklap se effek noem dit in sy afhanklikheidslys, en daardie
     lys word tydens die render gelees. Staan die verklaring later, val die
     hele app om met "Cannot access before initialization". */
  const [gebedId, setGebedId] = useState(null)
  const [gebedGebid, setGebedGebid] = useState(false)
  /* Die nota-id van 'n gedeelde HOOP-skakel — /hoop/<id>. Dit staan hier om
     PRESIES dieselfde rede as `gebedId` hierbo: die installasie-uitklap se
     effek noem dit in sy afhanklikheidslys, en daardie lys word tydens die
     render gelees. Die ref daarby is vir die popup-bestuurder, wat uit 'n
     `setTimeout` loop en nie 'n toestand sien wat intussen verander het nie. */
  const [hoopId, setHoopId] = useState(null)
  const hoopOopRef = useRef(false)
  /* Die nood-deel wag terwyl iets anders oop is — dieselfde hekke as die
     ander opspringers. 'n Vaste funksie, sodat NoodDeel se effek nie herbegin nie. */
  const noodBesig = useCallback(() => !!(hoopOopRef.current || reelDeepRef.current || engelsOopRef.current
    || radioOopRef.current || miaOopRef.current || tmgOopRef.current || isPlayingRef.current), [])

  /* ── Twee opspringers mag NOOIT saam op die skerm wees nie ──
   *
   * 'n Blaaierlopie het dit gevang terwyl dit die e-boek-opspringer gemeet
   * het: die kennisgewing-vraag kom 2,5s ná oopmaak, die e-boek-opspringer ná
   * 30s, en niemand het vir die ander gekyk nie. Die tweede het dus bo-op die
   * eerste kom staan.
   *
   * Dit is duurder as wat dit lyk, en dit is presies die fout wat reeds een
   * keer reggemaak is toe die vraag bo-op Tyd met God beland het: 'n mens word
   * HOOGSTENS DRIE KEER in sy leeftyd oor kennisgewings gevra, en 'n vraag wat
   * weggedruk word omdat iets anders oor haar lê, brand een van daardie drie.
   *
   * Albei kante kyk nou. Refs en nie toestand nie, want albei word uit 'n
   * `setTimeout` gelees wat 'n ou render se waardes vashou. */
  const activePopupRef = useRef(null)
  const notifBannerRef = useRef(false)

  /* ── Die teruggehoue opspringer kom LOS ──
   *
   * Hy word teruggehou terwyl klank speel, Tyd met God oop is, die voer oop
   * is, of die kennisgewing-vraag staan. Die klank-kant het sy eie loslating
   * in `onAudioPlayingChange`; hierdie een is vir die vraag.
   *
   * Sonder dit is "wag" 'n uitvee met 'n ander naam: die mens druk die vraag
   * weg, en die e-boek wat sy sou sien, kom eers môre — of nooit, want die
   * volgende oopmaak begin weer van voor af. */
  useEffect(() => {
    if (showNotifBanner || !pendingPopup) return
    if (isPlayingRef.current || tmgOopRef.current || reelsOopRef.current) return
    setActivePopup(pendingPopup)
    setPendingPopup(null)
  }, [showNotifBanner, pendingPopup])

  function onAudioPlayingChange(playing) {
    isPlayingRef.current = playing
    /* Klaar geluister — as 'n nuwe weergawe gewag het, kom dit nou. */
    if (!playing && weegRef.current) { try { weegRef.current() } catch {} }
    if (!playing && pendingPopup && !tmgOopRef.current) {
      setActivePopup(pendingPopup)
      setPendingPopup(null)
    }
  }

  // ── Track unique app-open days (for share popup eligibility) ──
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    const days  = JSON.parse(localStorage.getItem('appOpenDays') || '[]')
    if (!days.includes(today)) {
      localStorage.setItem('appOpenDays', JSON.stringify([...days, today].slice(-30)))
    }
  }, [])

  // ── Capture beforeinstallprompt (Chrome/Edge) ──
  useEffect(() => {
    if (isInstalled) return
    // Pick up any prompt captured before React mounted
    if (window.__installPrompt) {
      setInstallPrompt(window.__installPrompt)
      window.__installPrompt = null
    }
    function onPrompt(e) { e.preventDefault(); setInstallPrompt(e) }
    function onInstalled() { setIsInstalled(true); recordInstall() }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [isInstalled])

  // ── Count installs once per device ──
  function recordInstall() {
    if (localStorage.getItem('installCounted')) return
    localStorage.setItem('installCounted', '1')
    fetch('/api/count-install', { method: 'POST' }).catch(() => {})
  }

  useEffect(() => {
    if (isInstalled) recordInstall()
  }, [isInstalled])

  // ── Once-per-day install popup (3s delay, not while audio plays) ──
  useEffect(() => {
    if (isInstalled) return
    /* Nie oor 'n gedeelde gebedsversoek nie. Die mens wat daar land, het 'n
       boodskap gekry wat vra dat sy vir iemand bid — 'n installasie-uitklap
       drie sekondes later maak van daardie oomblik 'n advertensie.

       Dit is UITGESTEL, nie afgeskakel nie. Sodra sy gebid het, mag die app
       vra -- presies dieselfde vloei as 'n nuwe mens wat die app in 'n
       blaaier oopmaak. Sien gebedGebidHanteer(). */
    if (gebedId && !gebedGebid) return
    /* ── Dieselfde uitstel vir 'n gedeelde SORG-skakel ──
     *
     * Dewald: "maak seker dit werk reg soos bid nou se share knoppie... sodat
     * dit eventually die app installeer op hulle fone en notification stuur
     * elke oggend."
     *
     * Bid Nou vra NADAT die mens gebid het. Sorg het na drie sekondes gevra —
     * terwyl iemand nog besig is om 'n vreemdeling se storie te lees. Dit is
     * die verkeerde oomblik: hy het nog niks van hierdie plek gekry nie, en
     * dan is die venster net 'n hindernis wat hy wegdruk.
     *
     * Ons wag totdat hy iets GEDOEN het — 'n woord van bemoediging geskryf.
     * Dan is hy 'n mens wat by iemand gaan sit het, en dan is die vraag
     * verdien. Sien `sorgGedraHanteer()`. */
    if (sorgGesprek && !sorgGedra) return
    /* ── Dieselfde uitstel vir 'n gedeelde HOOP-skakel ──
     *
     * Iemand het aan hierdie mens gedink en 'n boodskap gestuur. 'n
     * installasie-uitklap drie sekondes later maak van daardie geskenk 'n
     * advertensie, en dit is presies die muur wat HoopOntvang.jsx bestaan om
     * te vermy.
     *
     * Die skerm vra self, NA die ervaring, met sy eie knoppie na /go. Dit is
     * dus nie uitgestel nie — dit is oorbodig. */
    if (hoopId) return
    /* ── En dieselfde uitstel vir 'n gedeelde REELS-skakel ──
     *
     * Dit is die belangrikste een van die vier, want dit is die pad wat die app
     * moet laat groei. 'n Vreemdeling druk op 'n skakel om 'n VIDEO te sien.
     * Sonder hierdie reël staan die installasie-uitklap DRIE SEKONDES later
     * voor haar — voordat sy iets gesien het — en die antwoord is nee.
     *
     * Die voer vra self, NÁ die tweede swiep, wanneer sy self besluit het om
     * aan te hou. Sien `magVraInstalleer()` in reels.js. */
    if (reelId) return
    /* Op /english staan 'n eie Engelse knoppie na /go bo-aan; die Afrikaanse
       uitklap sou agter die blad sit en die dag verbruik. */
    if (engelsOop || (radioOop && !radioWeg)) return
    const today = new Date().toISOString().slice(0, 10)
    if (localStorage.getItem('installPopupDate') === today) return
    /* Op 'n rekenaar sonder Chrome se venster is daar niks om te doen nie —
       die uitklap sou net "Later" hê. Die balk op Luister bly wel.
       Kom Chrome se venster later, loop hierdie effek weer (`installPrompt`). */
    if (kiesPad({ ua: navigator.userAgent, kanPrompt: !!(installPrompt || window.__installPrompt) }) === 'rekenaar') return
    let t
    let pogings = 0
    function probeer() {
      /* Is iets in die pad (klank speel, die Engelse blad), probeer hy
         weer elke 3s vir sowat 'n minuut. Dit het eers EEN keer gekyk en dan
         vir die dag opgegee — wie die app oopmaak en dadelik druk speel, is
         nooit gevra nie. Die dag word eers gemerk wanneer hy werklik wys. */
      /* 14 Desember 2026: die nood-deel gaan voor — nooit twee vrae tegelyk. */
      let nood = !!window.__noodOop
      try { nood = nood || magNoodWys({ nou: Date.now(), gesien: !!localStorage.getItem(noodSleutel(noodDatum(Date.now()))), besig: false }) } catch {}
      if (!isPlayingRef.current && !engelsOopRef.current && !miaOopRef.current && !nood) {
        setShowInstallPopup(true)
        localStorage.setItem('installPopupDate', today)
        return
      }
      if (++pogings < 20) t = setTimeout(probeer, 3000)
    }
    t = setTimeout(probeer, 3000)
    return () => clearTimeout(t)
  }, [isInstalled, gebedId, gebedGebid, sorgGesprek, sorgGedra, hoopId, reelId, engelsOop, radioOop, radioWeg, installPrompt])

  // ── Popup manager ──
  useEffect(() => {
    let afgeskiet = false
    const timer = setTimeout(async () => {
      const today     = new Date().toISOString().slice(0, 10)
      if (!isInstalled) return
      if (localStorage.getItem('lastPopupDate') === today) return

      const thisMonth = new Date().toISOString().slice(0, 7)
      const appOpenDays = JSON.parse(localStorage.getItem('appOpenDays') || '[]')

      // Don't show ebook/donation to someone who only opened the app once
      if (appOpenDays.length < 2) return

      const sw = getSkenkWindow()
      let donationDue = false
      if (sw) {
        const { cycleId, chance } = sw
        const paid = gefeReeds(cycleId)
        const c1   = localStorage.getItem('skenkChance1') === cycleId
        const c2   = localStorage.getItem('skenkChance2') === cycleId
        if (!paid && chance === 1 && !c1) donationDue = true
        if (!paid && chance === 2 && !c2) donationDue = true
      }

      let popup = null
      if (donationDue) {
        popup = { type: 'donation' }
      } else {
        /* ── Die opgelaaide boeke tel OOK ──
         *
         * Hier het `BOOKS.find(...)` gestaan — die ingeboude lys alleen. 'n Boek
         * wat Dewald deur die admin oplaai, leef net in Firestore en was dus
         * nooit eens 'n kandidaat nie: Skinderstories is opgelaai en daar was
         * geen opspringer nie, en dit sou vir elke toekomstige boek so gewees
         * het. Sien die kop van src/data/eboekPopup.js.
         *
         * Die haal staan HIER, ná die goedkoop hekke, sodat die oorgrote
         * meerderheid oopmaak steeds niks van Firestore vra nie. */
        const seenEbooks = JSON.parse(localStorage.getItem('seenEbooks') || '[]')
        const opgelaai = await haalOpgelaaideBoeke()
        if (afgeskiet) return
        const boek = kiesBoek({ ingebou: BOOKS, opgelaai, gesien: seenEbooks })
        if (boek) popup = { type: 'ebook', book: boek }
      }

      if (!popup) return

      /* Terwyl klank speel OF die vloei oop is, wag die popup. Die vloei se
         eie klaar-skerm vra dan die een vraag van die dag — sien
         `tmgKlaarGemaak` en `tmgSluit`. */
      /* 'n Vreemdeling wat pas 'n geskenk oopgemaak het, word nie vir geld
         gevra nie. Sy het nog niks van hierdie plek ontvang nie. */
      if (hoopOopRef.current) return
      /* 'n Vreemdeling wat deur 'n GEDEELDE clip hier gekom het, word nie oor
         geld gevra nie — nie nou en nie later in hierdie sessie nie. Sy het nog
         niks van hierdie plek ontvang; sy het op 'n skakel gedruk om 'n video te
         sien. Dieselfde besluit as by 'n gedeelde HOOP-skakel hierbo, en dit is
         'n LAAT VAL en nie 'n uitstel nie. */
      if (reelDeepRef.current) return
      /* Op /english: die Afrikaanse e-boek- of donasie-opspringer sou agter die
         Engelse blad sit, ongesiens, en die dag se vraag verbruik. */
      if (engelsOopRef.current || radioOopRef.current || miaOopRef.current) return
      /* Wie /support self oopgemaak het, sien reeds die hele verhaal; die
         maandelikse venster sou dit net herhaal (Dewald, 20 Des 2026). */
      if (wysSteunRef.current) return
      /* Die voer is oop (haar eie app, haar eie oortjie). 'n Donasievraag oor 'n
         video word weggedruk sonder dat iemand hom lees — en dan is daardie
         vraag vir vandag verbruik. Hy WAG, net soos terwyl klank speel. */
      /* Die kennisgewing-vraag staan reeds (sy kom ná 2,5s, hierdie een ná
         30s). Sy WAG — sy word nie laat val nie, want dit is 'n e-boek wat
         Dewald opgelaai het en môre is daar weer 'n kans. */
      if (isPlayingRef.current || tmgOopRef.current || reelsOopRef.current
          || notifBannerRef.current) {
        setPendingPopup(popup)
      } else {
        setActivePopup(popup)
      }
    }, 30000)

    /* Die haal is `await`, dus kan die komponent intussen afgaan. Sonder
       hierdie vlag stel ons toestand op 'n afgeskiete komponent. */
    return () => { afgeskiet = true; clearTimeout(timer) }
  }, [isInstalled])

  function dismissPopup() {
    const today = new Date().toISOString().slice(0, 10)

    if (activePopup?.type === 'ebook') {
      localStorage.setItem('lastPopupDate', today)
      const seen = JSON.parse(localStorage.getItem('seenEbooks') || '[]')
      seen.push(activePopup.book.id)
      localStorage.setItem('seenEbooks', JSON.stringify(seen))
    } else if (activePopup?.type === 'donation') {
      merkSkenkVraGesien()
    } else if (activePopup?.type === 'share') {
      localStorage.setItem('sharePopupLastShownDate', today)
    }
    setActivePopup(null)
  }

  function handleEbookView() {
    const bookId = activePopup?.book?.id || null
    dismissPopup()
    setTab('meer')
    setTargetBookId(bookId)
  }

  /* Twee paaie, nie een nie. Dewald: "Daar moet 2 knopies wees... Word 'n
     Maandelikse Hoop-Vennoot of Eenmalige bydrae." Aan die einde van 'n
     maand — wanneer mense besluit om te gee — moes hierdie opspringer die
     maandelikse opsie glad nie gewys het nie. */
  /* Die maandelikse venster is GESIEN: vandag geen ander opspringer nie, en
     hierdie kans van die siklus is gebruik. Apart van toemaak, want 'n
     bydraeknoppie maak die vorm BO-OOR die venster oop (Dewald se spesifikasie:
     wie die vorm toemaak, kom sonder oorvleuelende vensters terug). */
  function merkSkenkVraGesien() {
    try {
      localStorage.setItem('lastPopupDate', new Date().toISOString().slice(0, 10))
      const sw = getSkenkWindow()
      if (sw) {
        const key = sw.chance === 1 ? 'skenkChance1' : 'skenkChance2'
        localStorage.setItem(key, sw.cycleId)
      }
    } catch {}
  }

  function handleDonationOnce() {
    merkSkenkVraGesien()
    setDonation(true)
  }

  function handleDonationMonthly() {
    merkSkenkVraGesien()
    setShowHoopVennoot(true)
  }

  async function handleShareApp() {
    localStorage.setItem('sharePopupSharedAt', String(Date.now()))
    const msg = 'Ek dink hierdie app gaan jou help. Daaglikse Hoop gee elke oggend \'n kort boodskap van hoop, gebed en bemoediging.\n\nLaai dit hier af: https://www.dewaldscheepers.com/go'
    if (navigator.share) {
      try { await navigator.share({ title: 'Daaglikse Hoop', text: msg, url: 'https://www.dewaldscheepers.com/go' }) } catch {}
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank')
    }
  }

  function handleShareDone() { dismissPopup() }

  function handleShareLater() {
    localStorage.setItem('sharePopupLaterAt', String(Date.now()))
    dismissPopup()
  }

  // ── Install handlers ──
  async function handleInstallCta() {
    /* Op Android is die app op Google Play — nooit die webweergawe nie. */
    if (!isInApp && installeerVoorkeur({ ua: navigator.userAgent }) === 'play') {
      setShowInstallPopup(false)
      window.location.href = PLAY_URL
      return
    }
    if (installPrompt) {
      installPrompt.prompt()
      const { outcome } = await installPrompt.userChoice
      if (outcome === 'accepted') setIsInstalled(true)
      setInstallPrompt(null)
      /* Chrome se venster is beantwoord — ja of nee. Bly ons uitklap staan,
         word hy 'n kaart met net "Later" (of hy spring na "Wys my hoe"),
         want die venster kan nie twee keer gebruik word nie. */
      setShowInstallPopup(false)
    } else {
      setShowInstallPopup(false)
      setShowInstallHelp(true)
    }
  }

  function dismissInstallPopup() {
    setShowInstallPopup(false)
    /* Kom die uitklap uit die gebedsvloei, is die kennisgewing-vraag die
       volgende stap. Andersins bly alles soos dit was. */
    if (gebedGebid) vraKennisgewingsDalk()
  }

  // ── Forward install requests from FreeBookModal ──
  useEffect(() => {
    function onInstallRequest() { handleInstallCta() }
    window.addEventListener('trigger-install-prompt', onInstallRequest)
    return () => window.removeEventListener('trigger-install-prompt', onInstallRequest)
  }, [installPrompt])

  /* ── Kennisgewings: die stil deel ──

     Hier het 'n tydhouer gestaan wat die balkie drie sekondes ná elke
     oopmaak gewys het, sonder enige geheue. Sien `src/data/kennisgewingVra.js`
     vir waarom dit teen homself gewerk het. Die VRAAG gebeur nou ná 'n nota
     klaar gespeel het; hier bly net wat stil moet gebeur.

     Samsung Internet val nie meer hier uit nie. Dit het `if (isSamsungBrowser)
     return` gehad, en dit is die rede waarom `webPushSubscriptions` een
     inskrywing het. */
  useEffect(() => {
    /* Tel waar hierdie toestel staan — drie getalle, niks wat na 'n mens
       teruglei nie. Net wanneer dit VERANDER, sodat dieselfde foon nie elke
       oggend weer getel word nie.

       In die Android-app moet dit die INHEEMSE toestemming tel. Die WebView
       se `Notification.permission` is 'n ander ding en het niks te doen met
       of hierdie foon die oggendboodskap gaan kry nie; dit sou die drie
       getalle stilweg bederf. */
    function tel(perm) {
      if (!perm) return
      const verandering = telVerandering({
        toestemming: perm,
        laasGetel: localStorage.getItem('toestemmingGetel') || '',
      })
      if (!verandering) return
      fetch('/api/tel-toestemming', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(verandering),
      }).then(r => { if (r.ok) localStorage.setItem('toestemmingGetel', verandering.nuwe) })
        .catch(() => {})
    }

    /* Wie reeds ja gesê het: hou net die token vars.

       Albei kante is nodig. Sou net die Chrome-kant hier gestaan het, sou 'n
       Samsung-mens wat REEDS toestemming gegee het nooit 'n intekening kry
       nie — hy word nie gevra nie (want hy het klaar ja gesê) en niks skryf
       hom in nie. Hy sou vir altyd stil bly terwyl alles reg lyk.

       `subscribeSamsung` hergebruik 'n bestaande intekening en die
       toestemming is reeds gegee, dus wys dit niks en vra dit niks.
       `houInheemseTokenVars` kyk self na die toestemming en doen niks as dit
       nie gegee is nie — daarom hoef ons hier nie te wag nie. */
    if (isInheems) {
      houInheemseTokenVars()
      inheemseToestemming().then(staat => {
        tel(staat === 'granted' ? 'granted' : staat === 'denied' ? 'denied' : 'default')
      })
      return
    }

    if (!('Notification' in window)) return
    const perm = Notification.permission
    tel(perm)
    if (perm === 'granted') {
      if (isSamsungBrowser) subscribeSamsung().catch(() => {})
      else                  ensureNotificationToken()
    }
  }, [])

  /* ── Die vraag self ──

     Word geroep wanneer 'n nota klaar gespeel het. Op daardie oomblik het
     iemand pas gekry waarvoor hy gekom het, en "wil jy môre weer hoor?" is
     'n redelike vraag eerder as 'n onderbreking. */
  /* ── Wie se toestemming tel? ──

     In die Android-app is `Notification.permission` die WEBVIEW se
     toestemming, en dit is nie die een wat saak maak nie. Die een wat saak
     maak is POST_NOTIFICATIONS, wat aan die APP behoort.

     Die twee stem nie ooreen nie. 'n WebView wat nooit gevra is nie, gee
     dikwels `denied` terug — en `magVra` sou dan vir altyd nee se en die
     mens sou nooit die vraag sien nie, in presies die app waar dit die
     meeste saak maak.

     Ons lees dus die INHEEMSE staat een keer by die oopmaak en hou dit in 'n
     ref, want `vraKennisgewingsDalk` moet sinchroon 'n antwoord gee.
     'prompt' en 'prompt-with-rationale' is Android se manier om "nog nooit
     gevra nie" te se — dieselfde as die web se 'default'. */
  const inheemsePermRef = useRef(null)
  const androidBlaaier = isAndroidBlaaier({ ua: typeof navigator !== 'undefined' ? navigator.userAgent : '', inApp: isInApp })
  useEffect(() => {
    if (!isInheems) return
    let leef = true
    inheemseToestemming().then(staat => {
      if (!leef || !staat) return
      inheemsePermRef.current =
        staat === 'granted' ? 'granted' : staat === 'denied' ? 'denied' : 'default'
    })
    return () => { leef = false }
  }, [])

  /* Weet ons die inheemse staat nog NIE, vra ons niks. Hier het
     `|| 'default'` gestaan: die vraag ná 2,5s het 'n mens wat lankal ja gesê
     het, gevra wanneer die antwoord van Android net 'n bietjie laat was —
     Dewald, 27 November 2026: *"ek kry nou en dan"* 'n opspringer terwyl die
     oggendboodskap werk. Die volgende oopmaak vra weer as dit nodig is. */
  function huidigeToestemming() {
    if (isInheems) return inheemsePermRef.current
    return 'Notification' in window ? Notification.permission : null
  }

  function vraKennisgewingsDalk() {
    const toestemming = huidigeToestemming()
    if (!toestemming) return false
    /* 'n Android-blaaier: die Play-app is die plek vir kennisgewings. */
    if (androidBlaaier) return false

    /* ── Nooit bo-op iets anders nie ──
     *
     * Dit het bo-op Vandag se Tyd met God kom staan — 'n blaaiertoets het dit
     * gevang terwyl dit die opspringers gemeet het. En dit is duurder as dit
     * lyk: 'n mens word HOOGSTENS DRIE KEER in sy leeftyd gevra, en die
     * vraag wat weggedruk word omdat dit in die pad staan, brand een van
     * daardie drie.
     *
     * Dit word nie uitgestel nie — dit word net nie NOU gevra nie. `merkGevra`
     * loop eers wanneer die vraag werklik gewys is, dus bly die kans staan en
     * die volgende oopmaak vra weer. */
    if (tmgOopRef.current || isPlayingRef.current || hoopOopRef.current || reelsOopRef.current || engelsOopRef.current || radioOopRef.current || miaOopRef.current) return false
    /* En nie bo-op 'n opspringer nie — die e-boek-, donasie- of deelkaart. */
    if (activePopupRef.current) return false

    const mag = magVra({
      toestemming,
      kere: parseInt(localStorage.getItem('vraKennisgewingKere') || '0', 10),
      laas: parseInt(localStorage.getItem('vraKennisgewingLaas') || '0', 10),
      nou:  Date.now(),
    })
    if (!mag) return false
    setNotifBanner(true)
    return true
  }

  /* ── "Kennisgewings af" — die merkie regs bo op Luister ──

     Daar is mense wat die app op hulle foon het en al maande niks kry nie.
     Hulle weet dit nie; hulle dink die app is stil. Ons het geen kanaal na
     daardie foon nie — die enigste oomblik waarop ons iets kan doen, is
     wanneer hulle die app oopmaak.

     Daarom is dit nie 'n uitklap nie. 'n Uitklap kom een keer en gaan weg.
     Dit is 'n merkie wat ELKE KEER daar is totdat dit reg is.

     `null` beteken "ons weet nog nie" — dan wys ons niks, want 'n merkie wat
     'n halwe sekonde flikker en verdwyn, lyk soos 'n fout. */
  const [kgStaat, setKgStaat] = useState(null)

  async function herlaaiKgStaat() {
    try { setKgStaat(await leesKennisgewingStaat()) } catch { setKgStaat(null) }
  }

  useEffect(() => {
    let leef = true
    leesKennisgewingStaat()
      .then(s => { if (leef) setKgStaat(s) })
      .catch(() => {})
    /* Kom die mens terug van sy foon se instellings af, is die antwoord dalk
       nou anders. Dit is die pad wat 'n mens loop nadat hy "Wys my hoe"
       gedruk het. */
    const opWys = () => { if (document.visibilityState === 'visible') herlaaiKgStaat() }
    document.addEventListener('visibilitychange', opWys)
    return () => { leef = false; document.removeEventListener('visibilitychange', opWys) }
  }, [])

  /* Wat die merkie se knoppie doen. Nooit "vra" vir iemand wat geblokkeer
     het nie — sien kennisgewingStaat.js. */
  async function kgDoen(watter) {
    if (watter === 'vra' || watter === 'herstel') {
      const gelukt = await probeerKennisgewings()
      await herlaaiKgStaat()
      return gelukt
        ? { ok: true,  boodskap: 'Klaar! Jy kry môreoggend jou eerste boodskap.' }
        : { ok: false, boodskap: 'Dit het nie gewerk nie. Kom ons kyk wat jou foon sê.' }
    }
    return { ok: false, boodskap: 'Iets het verkeerd geloop. Probeer asseblief weer.' }
  }

  /* "Wys my hoe" — die stappe. Vir wie geblokkeer het is dit die ENIGSTE pad
     terug; vir 'n iPhone wat dit nog nie geinstalleer het nie, is die
     volgende stap die tuisskerm. */
  function kgStappe(watter) {
    if (watter === 'installeer') setShowInstallPopup(true)
    else if (isInApp)            setWysStappe(true)
    else                         setToestemmingAf(true)
  }

  const kennisgewingMerkie = kgStaat && !androidBlaaier && wysKnoppie(kgStaat)
    ? <KennisgewingKnoppie staat={kgStaat} opDoen={kgDoen} opStappe={kgStappe} />
    : null

  /* Druk iemand die oggendkennisgewing, maak Android die app oop. Bring hom
     na Luister toe — dit is waar die boodskap sit. Dieselfde bestemming as
     die web-kennisgewing se `data.url`. */
  useEffect(() => {
    let opruim = () => {}
    luisterInheemseTikke(() => setTab('luister')).then(f => { opruim = f })
    return () => opruim()
  }, [])

  /* ── In die GEÏNSTALLEERDE app vra ons by die oopmaak ──

     Die vraag het net gekom NADAT 'n nota klaar gespeel het. In 'n blaaier
     is dit reg: iemand wat toevallig op 'n webblad beland, moet nie 'n
     toestemmingsvraag in sy gesig kry voordat hy weet wat die plek is nie.

     Maar in die app wat 'n mens SELF van Google Play af geïnstalleer het,
     is dit verkeerd. Hy het reeds gekies. Hy maak dit oop, kyk rond, maak
     dit toe — en word nooit gevra nie. En kennisgewings is die hele rede
     waarom hierdie app werk: dit is die ding wat mense elke oggend
     terugbring.

     Dus: in die app vra ons by die oopmaak, EEN keer, met dieselfde
     `magVra`-reels as altyd — hoogstens drie keer in 'n leeftyd, minstens
     sewe dae uitmekaar, en nooit vir iemand wat reeds ja of nee gesê het
     nie. Groter en vroeër beteken nie MEER nie; sien
     src/data/kennisgewingVra.js vir waarom dit so moet bly.

     Die kort wag is sodat die app eers kan gaan staan. 'n Vraag wat oor 'n
     halwe skerm oopklap terwyl dit nog laai, voel soos 'n fout. */
  useEffect(() => {
    if (!isInApp) return
    const t = setTimeout(() => { vraKennisgewingsDalk() }, 2500)
    return () => clearTimeout(t)
  }, [])

  /* Weggedruk of geantwoord — albei tel as 'n keer. Iemand wat drie keer
     weggedruk het, het geantwoord, en ons vra nie 'n vierde keer nie. */
  function merkGevra() {
    const kere = parseInt(localStorage.getItem('vraKennisgewingKere') || '0', 10)
    localStorage.setItem('vraKennisgewingKere', String(kere + 1))
    localStorage.setItem('vraKennisgewingLaas', String(Date.now()))
  }

  /* ── Wanneer die vraag misluk ──

     BINNE die app is 'n mislukking amper altyd dieselfde ding, en dit is
     NIE dat die mens nee gesê het nie. Op Android 13+ moet die app self
     toestemming he om kennisgewings te wys, en die app se venster kry dit
     nie aangeskakel nie — 'n oop fout in die TWA-gereedskap. Die stelsel
     wys niks, en die webvraag word dadelik geweier.

     Dewald en sy vrou het albei "Ja" gedruk en albei niks gekry nie. Toe sy
     dit handmatig in Android se instellings aangeskakel het, het dit
     dadelik gewerk. Die weg is dus daar; die app moet net vertel waar.

     Daarom: in die app wys ons die stappe DADELIK, as 'n uitklap, op die
     oomblik waar die mens dit wil he. In 'n blaaier bly dit soos dit was —
     die stil reel onderaan, want daar het 'n mens werklik "Block" gedruk en
     'n uitklap sou niks help nie. */
  const [wysStappe, setWysStappe] = useState(false)

  async function probeerKennisgewings() {
    /* Drie paaie, en presies EEN mag loop.

       1. Die Android-app uit Google Play. Ons praat self met Android deur
          Firebase se inheemse SDK — geen blaaier in die middel nie. Dit is
          die enigste pad wat op 'n Samsung werk.
       2. Samsung Internet as blaaier. Doen nie Firebase se getToken nie,
          maar wel die gewone pushManager. Sien `subscribeSamsung`.
       3. Alles anders.

       Loop twee van hulle, kry een mens twee tokens en die oggendboodskap
       kom twee keer. Die app laai die LEWENDE webwerf, dus is dit dieselfde
       bundel wat in al drie gevalle loop — `isInheems` is die skakelaar. */
    const result = isInheems
      ? await tekenInInheems()
      : isSamsungBrowser
        ? await subscribeSamsung()
        : await subscribeToNotifications()
    return !!(result && result.ok)
  }

  async function handleNotifYes() {
    setNotifBanner(false)
    merkGevra()
    let gelukt = false
    try { gelukt = await probeerKennisgewings() } catch { gelukt = false }
    if (gelukt) {
      setWysStappe(false)
      setToestemmingAf(false)
      if (isInheems) inheemsePermRef.current = 'granted'
      return
    }
    /* Misluk dit, hou die inheemse staat by. Android wys sy venster nie 'n
       tweede keer nie, en 'n knoppie wat niks doen nie is erger as stilte. */
    if (isInheems) {
      const staat = await inheemseToestemming()
      inheemsePermRef.current =
        staat === 'granted' ? 'granted' : staat === 'denied' ? 'denied' : 'default'
    }
    if (isInApp) setWysStappe(true)
    else         setToestemmingAf(Notification.permission === 'denied')
  }

  /* "Ek het dit aangesit" — probeer weer sonder om die mens weer te vra. */
  async function stappeKlaar() {
    let gelukt = false
    try { gelukt = await probeerKennisgewings() } catch { gelukt = false }
    if (gelukt) { setWysStappe(false); setToestemmingAf(false) }
  }

  /* Is kennisgewings geblokkeer, wys 'n stil reël met die stappe om dit self
     aan te sit. Dit vra niks en onderbreek niks — dit is die enigste pad
     terug wat bestaan, want die app self mag nie weer vra nie. */
  const [toestemmingAf, setToestemmingAf] = useState(
    /* In die Play-app is Notification.permission die WEBVIEW s'n en sê niks
       oor die app nie; in 'n Android-blaaier hoort kennisgewings by die app. */
    () => !isInheems && !androidBlaaier && typeof Notification !== 'undefined' && wysPadTerug(Notification.permission)
  )

  useEffect(() => {
    const params   = new URLSearchParams(window.location.search)
    const status   = params.get('payment')
    const type     = params.get('type') || 'ebook'
    const urlBooks    = (params.get('books') || '').split(',').filter(Boolean)
    const storedBooks = (localStorage.getItem('pendingPurchase') || '').split(',').filter(Boolean)
    const bookIds     = urlBooks.length > 0 ? urlBooks : storedBooks
    const email       = params.get('em') ? decodeURIComponent(params.get('em')) : (localStorage.getItem('pendingEmail') || '')
    localStorage.removeItem('pendingPurchase')
    localStorage.removeItem('pendingEmail')
    /* Kom die skenking van die ENGELSE blad (`&lang=en`, sien payfast.js), is
       die dankie Engels en die mens land terug op /english — nie in die
       Afrikaanse app nie. Sonder `lang` loop alles presies soos altyd. */
    const en = params.get('lang') === 'en'
    /* ── Die dankie-e-pos gaan van HIER af, nie net van PayFast se ITN nie ──
       Dewald: *"Sodra hulle terug kom... en die thankyou message wys... kan
       die epos mos ook gestuur word."* Die ITN kan stil misluk; hierdie
       oomblik sien ons. Die bediener sorg dat dit net EEN e-pos is, ook as die
       ITN ook aankom (api/_skenkDankie.js). */
    if (status === 'success' && email && (type === 'donation' || type === 'subscription')) {
      fetch('/api/skenk-dankie', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, tipe: type, taal: en ? 'en' : 'af' }),
        keepalive: true,
      }).catch(() => {})
    }
    /* Kom die betaling van die skenk-blad of die maandelikse venster, tel dit
       by daardie bron (net 'n totaal; sien steunMeet.js). */
    if (status === 'success' && (type === 'donation' || type === 'subscription')) telBetaling()
    if (status === 'success') {
      if (en) {
        window.history.replaceState({}, '', '/english')
        setEngelsOop(true)
        setPayment({ status: 'success', type, count: bookIds.length, taal: 'en' })
        if (type === 'donation') { try { localStorage.setItem(SIKLUS_SLEUTEL, siklusVir(new Date())) } catch {} }
        if (type === 'subscription') { try { localStorage.setItem(VENNOOT_SLEUTEL, new Date().toISOString()) } catch {} }
        return
      }
      if (type !== 'subscription') setTab('meer')
      window.history.replaceState({}, '', '/')
      /* ── Wat 'n betaling neerskryf ──
       *
       * Hier het `if (sw)` gestaan — die siklus is net geskryf as ons op
       * daardie oomblik toevallig BESIG was om te vra. Gee iemand op die 10de,
       * is dit vergeet en op die 25ste word sy weer gevra. `siklusVir` gee
       * altyd 'n antwoord, ook op 'n dag wanneer ons niks vra nie.
       *
       * En `type === 'subscription'` het NIKS geskryf nie. Sien die kop van
       * src/data/skenkStatus.js. */
      if (type === 'donation') {
        try { localStorage.setItem(SIKLUS_SLEUTEL, siklusVir(new Date())) } catch {}
      }
      if (type === 'subscription') {
        try { localStorage.setItem(VENNOOT_SLEUTEL, new Date().toISOString()) } catch {}
      }
      if (type === 'ebook' && bookIds.length > 0) {
        // Trigger immediate email delivery and get download tokens
        const deliverPromise = email
          ? fetch('/api/deliver-purchase', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, bookIds }),
            }).then(r => r.json()).catch(() => ({}))
          : Promise.resolve({})

        Promise.all([
          deliverPromise,
          Promise.all(bookIds.map(async id => {
            try {
              const snap       = await getDoc(doc(db, 'books', id))
              const fsData     = snap.data() || {}
              const staticBook = BOOKS.find(b => b.id === id) || {}
              return { id, title: staticBook.title || id, pdfUrl: fsData.pdfUrl || staticBook.pdfUrl || null }
            } catch {
              const staticBook = BOOKS.find(b => b.id === id) || {}
              return { id, title: staticBook.title || id, pdfUrl: staticBook.pdfUrl || null }
            }
          }))
        ]).then(([deliverResult, purchasedBooks]) => {
          const tokens = deliverResult?.downloadTokens || {}
          const booksWithDownload = purchasedBooks.map(b => ({
            ...b,
            downloadUrl: tokens[b.id]
              ? `/api/download-pdf?bookId=${b.id}&token=${tokens[b.id]}`
              : null,
          }))
          setPayment({ status: 'success', type, count: bookIds.length, purchasedBooks: booksWithDownload })
        })
      } else {
        setPayment({ status: 'success', type, count: bookIds.length })
      }
    } else if (status === 'cancel' && en) {
      window.history.replaceState({}, '', '/english')
      setEngelsOop(true)
      setPayment({ status: 'cancel', taal: 'en' })
    } else if (status === 'cancel') {
      setPayment({ status: 'cancel' })
      if (type !== 'subscription') setTab('meer')
      window.history.replaceState({}, '', '/')
    }
  }, [])

  const screenRef = useRef(null)

  // ── BidNou → BidSaam navigation ──
  useEffect(() => {
    function onBidNouNav(e) {
      setTab(e.detail)
      if (screenRef.current) screenRef.current.scrollTop = 0
    }
    window.addEventListener('bidnou-navigate', onBidNouNav)
    return () => window.removeEventListener('bidnou-navigate', onBidNouNav)
  }, [])

  // ── 11 Dae van Vrede journey ──
  useEffect(() => {
    function onOpen() { setShowJourney(true) }
    window.addEventListener('open-daevrede', onOpen)
    return () => window.removeEventListener('open-daevrede', onOpen)
  }, [])

  // ── Rustelose Gedagtes leesplan ──
  useEffect(() => {
    function onOpen() { setShowRustelosGedagtes(true) }
    window.addEventListener('open-rustelose-gedagtes', onOpen)
    return () => window.removeEventListener('open-rustelose-gedagtes', onOpen)
  }, [])

  // ── As Alles Wegval leesplan ──
  useEffect(() => {
    function onOpen() { setShowAsAllesWegval(true) }
    window.addEventListener('open-as-alles-wegval', onOpen)
    return () => window.removeEventListener('open-as-alles-wegval', onOpen)
  }, [])

  // ── Angs Detox leesplan ──
  useEffect(() => {
    function onOpen() { setShowAngsDetox(true) }
    window.addEventListener('open-angs-detox', onOpen)
    return () => window.removeEventListener('open-angs-detox', onOpen)
  }, [])

  // ── WAT IS MYNE OM TE DRA? leesplan ──
  useEffect(() => {
    function onOpen() { setShowWatIsMyne(true) }
    window.addEventListener('open-wat-is-myne', onOpen)
    return () => window.removeEventListener('open-wat-is-myne', onOpen)
  }, [])

  // ── Dink Nuut, Leef Nuut leesplan ──
  useEffect(() => {
    function onOpen() { setShowDinkNuut(true) }
    window.addEventListener('open-dink-nuut-leef-nuut', onOpen)
    return () => window.removeEventListener('open-dink-nuut-leef-nuut', onOpen)
  }, [])

  // ── Deursoek my · Breek my · Stuur my leesplan ──
  useEffect(() => {
    function onOpen() { setShowDeursoekBreekStuur(true) }
    window.addEventListener('open-deursoek-breek-stuur', onOpen)
    return () => window.removeEventListener('open-deursoek-breek-stuur', onOpen)
  }, [])

  // ── Toksies leesplan ──
  useEffect(() => {
    function onOpen() { setShowToksies(true) }
    window.addEventListener('open-toksies', onOpen)
    return () => window.removeEventListener('open-toksies', onOpen)
  }, [])

  // ── Die e-boeke as leesplanne: een skerm, die plan se id in `detail` ──
  useEffect(() => {
    function onOpen(e) { if (typeof e.detail === 'string') setBoekPlan(e.detail) }
    window.addEventListener('open-boekplan', onOpen)
    return () => window.removeEventListener('open-boekplan', onOpen)
  }, [])

  // ── GRENSE leesplan ──
  useEffect(() => {
    function onOpen() { setShowGrense(true) }
    window.addEventListener('open-grense', onOpen)
    return () => window.removeEventListener('open-grense', onOpen)
  }, [])

  /* ── Die Bybelleesplan in 365 dae ──
   *
   * Die plan wys nou SELF die GAB-teks en sit op z-index 255, BO die Bybel
   * (250): die kaart bo-aan die Bybel maak dit oop, en wie die plan toemaak,
   * staan weer in die Bybel. `detail.doen === 'verder'` gaan reguit na die
   * teks — Dewald se twee tikke: BYBEL, LEES VERDER. */
  useEffect(() => {
    function onOpen(e) { setB365Opdrag((e && e.detail) || null); setShowBybel365(true) }
    window.addEventListener('open-bybel-365', onOpen)
    return () => window.removeEventListener('open-bybel-365', onOpen)
  }, [])

  // ── Dinge Wat Jou Lewe Kan Verander journey ──
  useEffect(() => {
    function onOpen() { setShowDingeVerander(true) }
    window.addEventListener('open-dinge-verander', onOpen)
    return () => window.removeEventListener('open-dinge-verander', onOpen)
  }, [])

  // ── Seer na Vryheid journey ──
  useEffect(() => {
    function onOpen() { setShowSeerNaVryheid(true) }
    window.addEventListener('open-seer-na-vryheid', onOpen)
    return () => window.removeEventListener('open-seer-na-vryheid', onOpen)
  }, [])

  /* ── Die eie steunskakel ──
     Dit maak NET oop wanneer iemand die spesiale skakel gebruik. 'n Gewone
     besoeker aan die app kom nooit hier uit nie — dit is die hele punt.

     Ons aanvaar 'n paar vorms, want die skakel word in e-pos, WhatsApp en
     Facebook gedeel en 'n mens tik dit nie altyd eners nie:
       /steun · /support · /go/support · /go/steun · ?steun=1 · ?support=true

     Sodra dit oop is, vee ons die pad uit die adresbalk uit. Anders bly 'n
     mens op /steun sit en sien dit weer by elke herlaai, en dan begin dit
     na 'n muur voel. */
  useEffect(() => {
    try {
      const pad = (window.location.pathname || '').toLowerCase().replace(/\/+$/, '')
      const vraag = new URLSearchParams(window.location.search)
      const perPad = ['/steun', '/support', '/go/support', '/go/steun'].includes(pad)
      const perVraag = ['1', 'true', 'ja'].includes((vraag.get('steun') || vraag.get('support') || '').toLowerCase())
      /* Die bedoeling gaan in sessionStorage, NIE net in die toestand nie.

         Die diensketter herlaai die bladsy by 'n eerste besoek wanneer daar
         'n nuwe weergawe is. Ons het toe die pad klaar na '/' herskryf, en
         ná die herlaai was daar niks meer om op te gaan nie — die steunblad
         het eenvoudig nie verskyn nie. Presies wat 'n mens in 'n e-pos of op
         WhatsApp sou klik.

         Die vlag oorleef die herlaai; ons vee dit uit wanneer die mens die
         blad toemaak. */
      /* /support#getuienisse spring reguit na die getuienisse; die vlag onthou
         dit oor 'n herlaai heen ('getuienisse' in plaas van '1'). */
      const hash = (window.location.hash || '').toLowerCase()
      if (perPad || perVraag) {
        sessionStorage.setItem('steun_versoek', hash === '#getuienisse' ? 'getuienisse' : '1')
        window.history.replaceState({}, '', '/')
      }
      const versoek = sessionStorage.getItem('steun_versoek')
      if (versoek === '1' || versoek === 'getuienisse') {
        setSteunBegin(versoek === 'getuienisse' ? 'getuienisse' : null)
        setWysSteun(true)
      }
    } catch {}
  }, [])

  /* "Lees 'n paar getuienisse →" op die donasie-kaartjies: dieselfde blad as
     /support#getuienisse, BO-OOR die huidige skerm — die skerm agter bly
     staan, dus is "Maak toe" of die foon se terug-knoppie reg terug op
     dieselfde plek. */
  useEffect(() => {
    function onOpen(e) {
      setSteunBegin(e?.detail?.begin === 'getuienisse' ? 'getuienisse' : null)
      setWysSteun(true)
    }
    window.addEventListener('open-steun', onOpen)
    return () => window.removeEventListener('open-steun', onOpen)
  }, [])

  /* ── 'n Gedeelde Sorg-skakel ──

     Elke Deel-knoppie op Pastorale Sorg maak 'n skakel soos
     #sorg-plasing-m1 of #sorg-video-abc123. Iemand wat dit op WhatsApp kry,
     moet die DING sien waaroor die persoon gepraat het — nie 'n vreemde
     tuisblad nie. Sorg self rol na die regte plek toe; hier maak ons net die
     oortjie oop. */
  useEffect(() => {
    try {
      const h = window.location.hash || ''
      const pad = (window.location.pathname || '').toLowerCase().replace(/\/+$/, '')

      /* 'n Kaal #sorg (of /sorg) maak net die blad oop. Dit is die skakel wat
         in 'n WhatsApp-groep geplak word: sonder dit land 'n mens op Luister
         en moet hy self gaan soek — en dan gaan die helfte van hulle nie.

         Die bedoeling gaan in sessionStorage, NIE net in die toestand nie.
         Die diensketter herlaai die bladsy by 'n eerste besoek wanneer daar
         'n nuwe weergawe is, en dan is die hash weg. Presies dieselfde fout
         het die Steun-blad gehad; sien die kommentaar daar bo. */
      /* ── ELKE Sorg-pad, nie net /sorg nie ──
       *
       * Dewald se punt 15: /sorg/deel, /sorg/wag, /sorg/saam, /sorg/videos en
       * /sorg/<id> moet elkeen op sy EIE skerm land. "Moenie die gebruiker
       * eers na die algemene app-tuisblad stuur nie."
       *
       * Die pad self gaan ook in sessionStorage — Sorg lees dit daar, en nie
       * uit die adresbalk nie, want ons vee die adresbalk hier onder skoon en
       * die diensketter kan die bladsy in elk geval herlaai voordat Sorg
       * gemonteer is. */
      if (h === '#sorg' || pad === '/sorg' || pad.startsWith('/sorg/')) {
        sessionStorage.setItem('sorg_versoek', '1')
        /* 'n Skakel na 'n SPESIFIEKE gesprek — dus iemand wat genooi is. Die
           vlag oorleef die diensketter se herlaai, net soos die pad self. */
        if (/^\/sorg\/[^/]+/.test(pad) && !/^\/sorg\/(deel|wag|saam|videos)$/.test(pad)) {
          sessionStorage.setItem('sorg_genooi', '1')
        }
        if (pad.startsWith('/sorg')) sessionStorage.setItem('sorg_pad', window.location.pathname)
        window.history.replaceState({}, '', '/' + window.location.search)
      }
      /* Die vlag word HIER nie uitgevee nie. Doen 'n mens dit, en die
         diensketter herlaai die bladsy 'n oomblik later, is die bedoeling
         weg en land hy weer op Luister. Hy word uitgevee wanneer die mens
         self 'n ander oortjie kies — sien handleNav. */
      if (sessionStorage.getItem('sorg_genooi') === '1') setSorgGesprek(true)
      if (sessionStorage.getItem('sorg_versoek') === '1') {
        setTab('sorg')
        return
      }

      if (/^#sorg-(plasing|video)-/.test(h)) setTab('sorg')
    } catch {}
  }, [])

  /* ── 'n Gedeelde gebedsversoek ──

     /bid/<id> — iemand het aan 'n vriend gestuur: "Sal jy asseblief saam met
     my bid?" Daardie vriend moet DADELIK by die versoek land, sonder om die
     app te installeer en sonder om iets te registreer.

     Dieselfde sessionStorage-patroon as Sorg en Steun hierbo, en om dieselfde
     rede: die diensketter herlaai die bladsy by 'n eerste besoek wanneer daar
     'n nuwe weergawe is, en dan is die pad weg. Sonder die vlag land 'n
     splinternuwe mens op Luister en die gebed is verlore.

     Die id bly in die toestand nadat die pad uit die adresbalk gevee is —
     anders sit dit in die geskiedenis en 'n mens deel per ongeluk sy eie
     blaaierblad. */
  useEffect(() => {
    try {
      const pad = window.location.pathname || ''
      const uitPad = idUitPad(pad)
      if (uitPad) {
        sessionStorage.setItem('gebed_versoek', uitPad)
        window.history.replaceState({}, '', '/')
      }
      const onthou = sessionStorage.getItem('gebed_versoek')
      if (onthou) setGebedId(onthou)
    } catch {}
  }, [])

  /* Die blad is klaar. Wat nou gebeur, hang af van wat sy gekies het.

     'bidsaam' beteken sy wil self 'n versoek plaas — dan vat ons haar tot IN
     die kassie, dieselfde vlag wat Bid Saam self al lees. */
  /* ── Sy het gebid ──

     Nou doen die app wat hy vir enige nuwe mens doen: vra of sy dit op haar
     foon wil hê, en daarna of sy kennisgewings wil kry. Niks nuuts nie —
     dieselfde twee vensters, net op die regte oomblik.

     Die volgorde is installasie eerst, kennisgewings daarna. Vra 'n mens vir
     kennisgewings in 'n blaaier waar die app nie geinstalleer is nie, is die
     toestemming in elk geval minder werd. */
  function gebedGebidHanteer() {
    setGebedGebid(true)
    if (!isInstalled) {
      setShowInstallPopup(true)
    } else {
      vraKennisgewingsDalk()
    }
  }

  /* ── Hy het by iemand gaan sit ──
   *
   * Dieselfde vloei as `gebedGebidHanteer()`: eers vra of hy die app op sy
   * foon wil hê, en DAARNA of hy kennisgewings wil kry. Vra 'n mens vir
   * kennisgewings in 'n blaaier waar die app nie geïnstalleer is nie, is die
   * toestemming in elk geval minder werd.
   *
   * Dit loop vir ELKE mens wat 'n woord skryf, nie net vir wie deur 'n skakel
   * gekom het nie — maar die venster kom hoogstens een keer per dag op, en dit
   * is presies die oomblik waarop dit die minste soos 'n hindernis voel. */
  function sorgGedraHanteer() {
    setSorgGedra(true)
    try { sessionStorage.removeItem('sorg_genooi') } catch { /* privaat venster */ }
    if (!isInstalled) setShowInstallPopup(true)
    else vraKennisgewingsDalk()
  }

  useEffect(() => {
    const aan = () => sorgGedraHanteer()
    window.addEventListener('sorg-gedra', aan)
    return () => window.removeEventListener('sorg-gedra', aan)
  })

  function gebedKlaar(waarheen) {
    try { sessionStorage.removeItem('gebed_versoek') } catch {}
    setGebedId(null)
    setGebedGebid(false)
    if (waarheen === 'bidsaam') {
      try { sessionStorage.setItem('bidsaam_fokus', '1') } catch {}
      setTab('bidsaam')
    }
  }

  // ── Donation card CTA ──
  /* Die bedrag wat 'n mens reeds gekies het, byvoorbeeld op Pastorale Sorg
     se Ondersteun-blad. Niks gestuur nie, dan begin die modaal soos altyd. */
  const [steunBedrag, setSteunBedrag] = useState(null)

  useEffect(() => {
    function onOpen(e) { setSteunBedrag(e?.detail?.bedrag ?? null); setDonation(true) }
    window.addEventListener('open-donation', onOpen)
    return () => window.removeEventListener('open-donation', onOpen)
  }, [])

  /* ── 'n Gedeelde skakel: /hoop/<nota-id> ──
   *
   * Iemand het aan die einde van Vandag se Tyd met God "Stuur vandag se hoop
   * vir iemand" gedruk, en hierdie mens het daardie skakel oopgemaak. Sy moet
   * DADELIK by die boodskap land — geen installasie, geen registrasie.
   *
   * Dieselfde sessionStorage-patroon as /bid/<id> hierbo, en om dieselfde
   * rede: die diensketter herlaai die bladsy by 'n eerste besoek wanneer daar
   * 'n nuwe weergawe is, en dan is die pad weg. Sonder die vlag land 'n
   * splinternuwe mens op Luister en die geskenk is verlore.
   *
   * Die pad word uit die adresbalk gevee sodra ons hom het — anders sit dit
   * in die geskiedenis en 'n mens deel per ongeluk sy eie blaaierblad. */
  useEffect(() => {
    try {
      const uitPad = hoopIdUitPad(window.location.pathname || '')
      if (uitPad) {
        sessionStorage.setItem('hoop_nota', uitPad)
        window.history.replaceState({}, '', '/')
      }
      const onthou = sessionStorage.getItem('hoop_nota')
      if (onthou) { setHoopId(onthou); hoopOopRef.current = true }
    } catch {}
  }, [])

  /* ── 'n Gedeelde skakel: /boek/<boek-id> ──
   *
   * Dewald, 1 Oktober 2026: *"dis juis hoe die app groei."* Die skakel dra die
   * BOEK, nie die tuisblad nie — dieselfde reel as /hoop/<nota-id>.
   *
   * Dit stel die oortjie op E-boeke en gee die id vir `Meer`, wat na daardie
   * kaart rol. Die pad word uit die adresbalk gevee sodra ons hom het, anders
   * sit dit in die geskiedenis en 'n mens deel per ongeluk sy eie blaaierblad.
   *
   * Geen sessie-berging hier nie, anders as by HOOP: daardie een moet 'n
   * installasie-sprong oorleef omdat die ontvanger dalk eers installeer. 'n
   * Boek staan op 'n blad wat in elk geval bly, en 'n id wat n week later
   * weer rol, is 'n app wat vreemd optree. */
  /* ── 'n Gedeelde KINDERBOEK: /boeke/kinders/<id> (en die ou /go/...-vorm) ──
   * Sien src/data/kinderBoekSkakel.js. Die e-boekblad maak die biblioteek oop
   * by daardie boek; die pad word uitgevee soos by /boek. */
  useEffect(() => {
    try {
      const kind = kinderBoekUitPad(window.location.pathname || '')
      if (!kind) return
      window.history.replaceState({}, '', '/')
      try { sessionStorage.setItem('kinderboek_oop', kind) } catch {}
      setTab('meer')
      window.dispatchEvent(new CustomEvent('open-kinderboek'))
    } catch {}
  }, [])

  useEffect(() => {
    try {
      const boek = boekIdUitPad(window.location.pathname || '')
      if (!boek) return
      window.history.replaceState({}, '', '/')
      setTab('meer')
      setTargetBookId(boek)
      /* 'n ENGELSE boek staan nie op die Afrikaanse e-boekblad nie (hy word daar
         weggesteek), dus sou 'n ou /boek/<id>-skakel na 'n Engelse boek op 'n
         blad land waar die boek nie is nie. Maak dan die Engelse blad oop. */
      getDoc(doc(db, 'books', boek)).then(snap => {
        if (snap.exists() && isEngels(snap.data())) {
          window.history.replaceState({}, '', '/english')
          setEngelsOop(true)
        }
      }).catch(() => {})
    } catch {}
  }, [])

  /* ── Die Engelse e-boekblad: /english ──
   *
   * Dewald, 9 Oktober 2026. 'n Aparte ingang wat hy met Engelssprekendes deel.
   * Dit is 'n volskerm-oorname (soos HoopOntvang): 'n besoeker op /english sien
   * net die Engelse biblioteek, nie die Afrikaanse app nie.
   *
   * Anders as /boek en /hoop VEE ons die pad NIE uit nie — die hele punt is 'n
   * DEELBARE adres, en 'n herlaai moet die mens op dieselfde blad hou. Die kaart
   * op die e-boekblad waai 'open-engels' en stoot die pad by, sodat die
   * terug-knoppie die oorname toemaak in plaas van die hele app te verlaat. */
  useEffect(() => {
    try {
      const pad = (window.location.pathname || '').toLowerCase().replace(/\/+$/, '')
      if (pad === '/english') {
        /* ── Die e-pos se skenk-knoppies: /english?give=once | monthly ──
           Dieselfde as die Afrikaanse e-pos se /go/support: wie op "Give once"
           of "Monthly Partner" druk, land DADELIK in die Engelse skenk-venster,
           nie bo-aan 'n blad waar hy self moet soek nie. Die bedoeling gaan in
           sessionStorage om dieselfde rede as `steun_versoek`: die diensketter
           kan die eerste besoek herlaai, en dan is die ?give= weg. */
        const gee = (new URLSearchParams(window.location.search).get('give') || '').toLowerCase()
        if (gee === 'once' || gee === 'monthly') {
          sessionStorage.setItem('en_gee', gee)
          window.history.replaceState({}, '', '/english')
        }
        const wil = sessionStorage.getItem('en_gee')
        if (wil) {
          sessionStorage.removeItem('en_gee')
          if (wil === 'monthly') setShowHoopVennoot(true)
          else if (wil === 'once') setDonation(true)
        }
        setEngelsOop(true)
      }
    } catch {}
  }, [])

  useEffect(() => {
    function onOpen() {
      try {
        if ((window.location.pathname || '').toLowerCase().replace(/\/+$/, '') !== '/english') {
          window.history.pushState({}, '', '/english')
        }
      } catch {}
      setEngelsOop(true)
    }
    function onPop() {
      try {
        setEngelsOop((window.location.pathname || '').toLowerCase().replace(/\/+$/, '') === '/english')
      } catch {}
    }
    window.addEventListener('open-engels', onOpen)
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('open-engels', onOpen)
      window.removeEventListener('popstate', onPop)
    }
  }, [])

  /* Hoop Radio: /radio is 'n deelbare adres (soos /english), en 'open-hoop-radio'
     stoot die pad by sodat die terug-knoppie die radio toemaak. */
  useEffect(() => {
    const isRadio = () => { try { return (window.location.pathname || '').toLowerCase().replace(/\/+$/, '') === '/radio' } catch { return false } }
    function onOpen() {
      try { if (!isRadio()) window.history.pushState({}, '', '/radio') } catch {}
      setRadioOop(true)
      setRadioWeg(false)
    }
    /* Die foon se terug-knoppie doen dieselfde as "Terug": speel die radio,
       word hy net weggesteek. */
    function onPop() {
      if (isRadio()) { setRadioOop(true); setRadioWeg(false); return }
      if (radioSpeelRef.current) setRadioWeg(true)
      else setRadioOop(false)
    }
    window.addEventListener('open-hoop-radio', onOpen)
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('open-hoop-radio', onOpen)
      window.removeEventListener('popstate', onPop)
    }
  }, [])

  function radioPad() {
    try {
      const pad = (window.location.pathname || '').toLowerCase().replace(/\/+$/, '')
      if (pad === '/radio') window.history.replaceState({}, '', '/')
    } catch {}
  }
  /* Reels speel sy eie klank in TikTok se raam — iets wat die radio nie kan
     hoor begin nie. Twee klanke tegelyk is 'n stukkende app, dus gaan 'n
     radio wat in die agtergrond speel, toe wanneer Reels oopmaak. */
  useEffect(() => {
    if (tab === 'reels' && radioOop && radioWeg) radioToe()
  }, [tab, radioOop, radioWeg]) // eslint-disable-line react-hooks/exhaustive-deps

  /* "Terug": speel hy, steek hom weg (die klank speel deur); anders toe. */
  function radioSluit(speel) {
    radioPad()
    if (speel) setRadioWeg(true)
    else { setRadioOop(false); setRadioWeg(false) }
  }
  /* Die balkie se ✕, of ander klank wat begin: heeltemal toe. */
  function radioToe() {
    radioPad()
    setRadioOop(false); setRadioWeg(false)
  }
  /* Die balkie se tik: terug na die radio-skerm. */
  function radioToon() {
    try { window.history.pushState({}, '', '/radio') } catch {}
    setRadioWeg(false)
  }

  function engelsSluit() {
    setEngelsOop(false)
    /* Terug land op die Afrikaanse e-boekblad — dit is waar die kaart staan en
       waarheen 'n mens wat reeds in die app is, hoort terug te gaan. */
    setTab('meer')
    try {
      const pad = (window.location.pathname || '').toLowerCase().replace(/\/+$/, '')
      if (pad === '/english') window.history.replaceState({}, '', '/')
    } catch {}
  }

  function hoopKlaar() {
    setHoopId(null)
    hoopOopRef.current = false
    try { sessionStorage.removeItem('hoop_nota') } catch {}
  }

  /* ── Vandag se Tyd met God ──
   *
   * Die nota kom SAAM met die gebeurtenis, uit Luister, wat hom reeds gelaai
   * het. App haal hom nie self nie — dit sou 'n tweede lees wees op die blad
   * waar duisende fone om 06:30 tegelyk oopmaak.
   */
  const [tmgNota, setTmgNota] = useState(null)

  function tmgMaakOop(nota) {
    if (!nota || !nota.id) return
    setTmgNota(nota)
    setTmgOop(true)
    tmgOopRef.current = true
  }

  useEffect(() => {
    function onOpen(e) { tmgMaakOop(e && e.detail && e.detail.nota) }
    window.addEventListener('open-tyd-met-god', onOpen)
    return () => window.removeEventListener('open-tyd-met-god', onOpen)
  }, [])

  /* ── Wat met die teruggehoue popup gebeur ──
   *
   * Klaargemaak → die vloei se eie klaar-skerm HET die vraag van vandag
   * gevra, dus word die dag gemerk en die popup val weg. Een vraag per dag.
   *
   * Halfpad uitgeklim → ook weg, en die dag word NIE gemerk nie. 'n Popup op
   * pad uit is 'n straf; môre is daar weer 'n kans.
   *
   * En in albei gevalle: het hy vandag iets in die gebedskassie getik, mag
   * daar hoegenaamd nie oor geld gepraat word nie. Sien magVraGeld(). */
  function tmgVergeetPopup(merkDagAsGevra) {
    setPendingPopup(null)
    if (!merkDagAsGevra) return
    try { localStorage.setItem('lastPopupDate', new Date().toISOString().slice(0, 10)) } catch {}
  }

  /* Het hy die vloei VOLTOOI? Dit is wat bepaal of die teruggehoue opspringer
     deurgaan wanneer hy toemaak. */
  const tmgVoltooiRef = useRef(false)

  /* Die klaar-skerm wys. Dit merk NIE meer die dag as gevra nie.
   *
   * Dit het — en die gevolg was stil en duur: Tyd met God is die DAAGLIKSE
   * ritueel, dus het wie dit elke dag doen, nooit weer 'n nuwe e-boek of 'n
   * donasievraag gesien nie. Die trouste mense in die app was presies dié wat
   * niks meer gewys is nie. Dewald het dit op 11 September 2026 laat verander;
   * sien src/data/tmgPopup.js. */
  function tmgKlaarGemaak() {
    tmgVoltooiRef.current = true
  }

  function tmgSluit() {
    setTmgOop(false)
    tmgOopRef.current = false
    tmgTerugRef.current = null

    let staat = tmgLeeg()
    try { staat = tmgRol(JSON.parse(localStorage.getItem(TMG_SLEUTEL) || 'null') || tmgLeeg(), tmgDag()) } catch {}

    let reedsGevra = false
    try { reedsGevra = localStorage.getItem('lastPopupDate') === new Date().toISOString().slice(0, 10) } catch {}

    /* Die hele besluit staan in naTydMetGod(), suiwer en met toetse. */
    const besluit = naTydMetGod({
      voltooi: tmgVoltooiRef.current,
      magGeld: magVraGeld(staat),
      reedsGevra,
    })
    tmgVoltooiRef.current = false

    if (besluit === 'wys') {
      /* Presies soos wanneer 'n nota klaar gespeel het — sien
         `onAudioPlayingChange`. Wag daar niks, gebeur daar niks. */
      setPendingPopup(null)
      if (pendingPopup && !hoopOopRef.current) setActivePopup(pendingPopup)
      return
    }
    tmgVergeetPopup(besluit === 'stil')
  }

  /* Die skenk-knoppie op die klaar-skerm IS die vraag van vandag. */
  function tmgMerkGevra() { tmgVergeetPopup(true) }

  /* Die vloei plaas 'n terug-hanteerder hierin. Die foon se terug-knoppie
     stap dan BINNE die vloei en maak eers toe by die eerste skerm — presies
     wat 'n mens van 'n oorlegblad met stappe verwag. */
  const tmgTerugRef = useRef(null)
  function tmgTerugOfSluit() {
    if (tmgTerugRef.current && tmgTerugRef.current()) return 'bly'
    tmgSluit()
  }

  /* Gee hierdie mens reeds hierdie maand? Dan word hy BEDANK en nooit gevra
     nie. Die skenk-VENSTER speel nie meer 'n rol in die vloei nie — die
     klaar-skerm se geldvraag is nou 'n klein, stil ry heel onder wat elke dag
     daar is. Sien slotVraag() en wysKleinSteun(). */
  /* Die klein steun-ry op die klaar-skerm. 'n Vennoot sien 'n DANKIE, nie 'n
     vraag nie — en hy het dit voorheen nooit gesien nie, want daar is net na
     `skenkPaid` gekyk. Die siklus kom nou van die DAG af, nie van die venster
     nie, sodat dit ook op die 12de die waarheid praat (die ou `tmgVenster` was
     `null` op die meeste dae, en dan was `reedsGegee` altyd vals). */
  const tmgReedsGegee = gefeReeds(siklusVir(new Date()))

  // ── Maandelikse Hoop-Vennoot CTA ──
  useEffect(() => {
    function onOpen(e) { setSteunBedrag(e?.detail?.bedrag ?? null); setShowHoopVennoot(true) }
    window.addEventListener('open-hoop-vennoot', onOpen)
    return () => window.removeEventListener('open-hoop-vennoot', onOpen)
  }, [])

  // ── 7 Leuens van die Duiwel ──
  useEffect(() => {
    function onOpen() { setShowLeuensDuiwel(true) }
    window.addEventListener('open-leuens-duiwel', onOpen)
    return () => window.removeEventListener('open-leuens-duiwel', onOpen)
  }, [])

  useEffect(() => {
    function onOpen() { setShowBybelMaklik(true) }
    window.addEventListener('open-bybel-maklik-gemaak', onOpen)
    return () => window.removeEventListener('open-bybel-maklik-gemaak', onOpen)
  }, [])

  useEffect(() => {
    function onOpen() { setShowWanneerAngs(true) }
    window.addEventListener('open-wanneer-angs-toeslaan', onOpen)
    return () => window.removeEventListener('open-wanneer-angs-toeslaan', onOpen)
  }, [])

  // ── Vredepad, vanaf die Speel-blad ──
  useEffect(() => {
    function onOpen() { setShowVredepad(true) }
    window.addEventListener('open-vredepad', onOpen)
    return () => window.removeEventListener('open-vredepad', onOpen)
  }, [])

  // ── Bou die Ark, vanaf die Speel-blad ──
  useEffect(() => {
    function onOpen() { setShowArk(true) }
    window.addEventListener('open-bou-die-ark', onOpen)
    return () => window.removeEventListener('open-bou-die-ark', onOpen)
  }, [])

  // ── Vrugtefees, vanaf die Speel-blad ──
  useEffect(() => {
    function onOpen() { setShowVrugtefees(true) }
    window.addEventListener('open-vrugtefees', onOpen)
    return () => window.removeEventListener('open-vrugtefees', onOpen)
  }, [])

  // ── 99+1 · Die Verlore Skaap, vanaf die speletjies ──
  useEffect(() => {
    function onOpen() { setShowSkaap(true) }
    window.addEventListener('open-verlore-skaap', onOpen)
    return () => window.removeEventListener('open-verlore-skaap', onOpen)
  }, [])

  // ── Bou Jou Paradys, vanaf die speletjies ──
  useEffect(() => {
    function onOpen() { setShowParadys(true) }
    window.addEventListener('open-bou-jou-paradys', onOpen)
    return () => window.removeEventListener('open-bou-jou-paradys', onOpen)
  }, [])

  // ── Die Groot Ark, vanaf die speletjies ──
  useEffect(() => {
    function onOpen() { setShowGrootArk(true) }
    window.addEventListener('open-groot-ark', onOpen)
    return () => window.removeEventListener('open-groot-ark', onOpen)
  }, [])

  // ── Bybel Escape, vanaf die speletjies ──
  useEffect(() => {
    function onOpen() { setShowEscape(true) }
    window.addEventListener('open-bybel-escape', onOpen)
    return () => window.removeEventListener('open-bybel-escape', onOpen)
  }, [])

  // ── Verslaan die Reus, vanaf die speletjies ──
  useEffect(() => {
    function onOpen() { setShowReus(true) }
    window.addEventListener('open-verslaan-die-reus', onOpen)
    return () => window.removeEventListener('open-verslaan-die-reus', onOpen)
  }, [])

  // ── Speel saam met Mia, vanaf "Vir klein kinders" ──
  useEffect(() => {
    function onOpen() { setShowMia(true) }
    window.addEventListener('open-klein-hoop', onOpen)
    return () => window.removeEventListener('open-klein-hoop', onOpen)
  }, [])

  // ── VOLG JESUS ──
  // Die kaart staan onder Leesplanne (31 Desember 2026) en stuur hierheen.
  useEffect(() => {
    function onOpen(e) { setVjOpdrag((e && e.detail) || null); setShowVolgJesus(true) }
    window.addEventListener('open-volg-jesus', onOpen)
    return () => window.removeEventListener('open-volg-jesus', onOpen)
  }, [])

  /* ── 'n Uitnodiging na 'n groep ──
   *
   *   /go/volg-jesus/join?kode=DA4055
   *
   * Dewald het die eerste uitnodiging op WhatsApp gestuur, en toe lees NIKS
   * daardie kode nie: 'n mens het geklik en op die gewone tuisblad geland.
   * Die kode is gemaak, die skakel is gebou, die groep het bestaan — en die
   * een ding wat moes gebeur, het nêrens gestaan nie.
   *
   * Die kode gaan in sessionStorage voor ons die adresbalk skoonmaak. Presies
   * die les van die steunblad hierbo: die diensketter herlaai die blad by 'n
   * eerste besoek wanneer daar 'n nuwe weergawe is, en 'n bedoeling wat net in
   * React se toestand lê, oorleef dit nie. */
  useEffect(() => {
    try {
      const kode = kodeUitAdres(window.location.pathname, window.location.search)
      if (kode) {
        stoorNooi(kode)
        window.history.replaceState({}, '', '/')
      }
      /* En 'n gedeelde week: /go/volg-jesus?week=1. Dit is wat die
         "Deel die stemboodskap"-knoppie stuur. */
      const w = weekUitAdres(window.location.pathname, window.location.search)
      if (w) {
        stoorWeek(w)
        window.history.replaceState({}, '', '/')
      }
      if (leesNooi() || leesWeek()) setShowVolgJesus(true)
    } catch {}
  }, [])

  // ── Bybel ──
  // Die gebeurtenis mag 'n gedeelte saambring: VOLG JESUS stuur mense hierheen
  // om die week se Skrif te gaan lees, en dan moet die Bybel by daardie
  // hoofstuk oopmaak en nie by die boekelys nie.
  useEffect(() => {
    function onOpen(e) {
      const d = (e && e.detail) || null
      /* `d` word heel deurgegee: boek, hoofstuk, vers EN versTot. Die
         eindvers is wat die Bybel toelaat om die hele gedeelte te merk. */
      setBybelBeginBy(d && d.boek && d.hoofstuk ? d : null)
      setShowBybel(true)
    }
    window.addEventListener('open-bybel', onOpen)
    return () => window.removeEventListener('open-bybel', onOpen)
  }, [])

  // ── 1000 Huise van Hoop veldtog ──
  useEffect(() => {
    function onOpen() { setShowHuise(true) }
    window.addEventListener('open-huise-van-hoop', onOpen)
    return () => window.removeEventListener('open-huise-van-hoop', onOpen)
  }, [])

  // ── Leesplanne-verhuis notice (once, only if user has an active plan) ──
  useEffect(() => {
    if (localStorage.getItem('leesplan_moved_notice') === '1') return
    const plans = [
      { prefix: 'dvv', total: 11 },
      { prefix: 'dvk', total: 24 },
      { prefix: 'snv', total: 14 },
      { prefix: 'ld',  total: 7  },
    ]
    const hasActive = plans.some(({ prefix, total }) => {
      const lastDay   = parseInt(localStorage.getItem(`${prefix}_lastDay`) || '0')
      const completed = (() => { try { return JSON.parse(localStorage.getItem(`${prefix}_completed`) || '[]') } catch { return [] } })()
      return lastDay > 0 && completed.length < total
    })
    if (!hasActive) return
    const t = setTimeout(() => setShowLeesplanNotice(true), 4000)
    return () => clearTimeout(t)
  }, [])



  /* ── 'n Gedeelde skakel: /reels/<id> ──
   *
   * Dieselfde patroon as /bid/<id> en /hoop/<id>, en om dieselfde rede: die
   * diensketter bedien `index.html` vir elke pad, dus is die adres weg teen die
   * tyd dat React begin. sessionStorage dra hom oor.
   *
   * Die clip word NIE 'n eie oorlegskerm nie — die voer IS 'n oortjie, en die
   * gedeelde clip staan eenvoudig eerste. Sien `volgordeVanaf()` in reels.js:
   * sy is 'n spesifieke video belowe, en 'n voer wat by clip 1 begin, maak van
   * daardie belofte 'n leuen. */
  useEffect(() => {
    try {
      const uitPad = reelIdUitPad(window.location.pathname || '')
      if (uitPad) {
        sessionStorage.setItem('reel_id', uitPad)
        window.history.replaceState({}, '', '/')
      }
      const onthou = sessionStorage.getItem('reel_id')
      if (onthou) { setReelId(onthou); setTab('reels') }
    } catch { /* privaat modus: dan is dit net die gewone voer */ }
  }, [])

  // ── Auto-reload when new service worker takes control ──
  useEffect(() => {
    if (!navigator.serviceWorker) return
    let refreshing = false

    // Chrome kyk net by 'n vars navigasie vir 'n nuwe weergawe. 'n Tab wat
    // oop bly kan dus vir dae op ou kode sit. Vra self.
    let stop = false
    async function kykVirNuut() {
      if (stop) return
      try {
        const reg = await navigator.serviceWorker.getRegistration()
        if (reg) await reg.update()
      } catch {}
    }
    kykVirNuut()
    const tik = setInterval(kykVirNuut, 15 * 60 * 1000)
    function opWakker() { if (!document.hidden) kykVirNuut() }
    document.addEventListener('visibilitychange', opWakker)
    window.addEventListener('focus', opWakker)
    /* 'n Nuwe weergawe word AFGEDWING. Dewald: "vergeet di fokken blok en
       forseer dit. almal kry nou dadelik die nuwe weergawe."
       Die enigste hek wat oorbly is klank — sien magHerlaai(). */
    let wagtend = false
    /* Het die bladsy MET 'n diensketter oopgemaak? Nee beteken 'n eerste
       besoek, en dan is die eerste oorname net die installasie — geen nuwe
       weergawe nie. Sien isEgteWissel() in herlaaiBesluit.js. */
    const hadAanvanklik = !!navigator.serviceWorker.controller
    let reedsOorgeneem = false

    function weeg() {
      if (magHerlaai({
        wagtend, speelKlank: isPlayingRef.current, herlaaiTans: refreshing,
      })) { refreshing = true; window.location.reload() }
    }
    /* Speel daar klank, wag ons — en weeg dan weer sodra dit stop. Sonder
       hierdie draad bly 'n foon wat pas 'n stemboodskap klaar gespeel het op
       die ou weergawe tot die volgende oopmaak. */
    weegRef.current = weeg
    function merkWagtend() { wagtend = true; weeg() }

    function onMessage(e) {
      if (e.data?.type !== 'SW_UPDATED') return
      /* Sê vir die diensketter ons vat dit self. Doen ons dit nie, herlaai HY
         die bladsy ná 'n paar sekondes — wat presies is wat 'n ou weergawe
         nodig het, maar hier sou dit ons klank-hek omseil. Sien sw.js. */
      try { e.source && e.source.postMessage({ type: 'EK_HANTEER' }) } catch {}
      /* 'n Bladsy wat sonder 'n beheerder begin het en nog nie 'n egte wissel
         gesien het nie, het reeds die nuutste kode. */
      if (!isEgteWissel({ hadAanvanklik, reedsOorgeneem })) return
      merkWagtend()
    }
    function onControllerChange() {
      const egte = isEgteWissel({ hadAanvanklik, reedsOorgeneem })
      reedsOorgeneem = true
      if (egte) merkWagtend()
    }
    navigator.serviceWorker.addEventListener('message',          onMessage)
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)
    return () => {
      stop = true
      weegRef.current = null
      clearInterval(tik)
      document.removeEventListener('visibilitychange', opWakker)
      window.removeEventListener('focus', opWakker)
      navigator.serviceWorker.removeEventListener('message',          onMessage)
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
    }
  }, [])

  function handleNav(id) {
    /* Kies die mens self 'n ander oortjie, is die skakel se werk gedoen. */
    try { if (id !== 'sorg') sessionStorage.removeItem('sorg_versoek') } catch {}
    if (id === 'nooiomy') { setNooimy(true); return }
    setTab(id)
    if (screenRef.current) screenRef.current.scrollTop = 0
  }

  /* ────────────────────────────────────────────────────────────
     Die Android terug-knoppie

     In die Play-app (die TWA) IS die stelsel se terug-knoppie die blaaier
     se terug. Daar was geen geskiedenis-hantering nie, dus het die eerste
     druk 'n mens reguit UIT die app uit gegooi — ook al was hy diep binne
     'n leesplan of 'n speletjie. Dit laat die app stukkend voel op die
     enigste knoppie wat elke Android-mens outomaties druk.

     Hoe dit nou werk: elke keer wat 'n laag OOPGAAN, sit ons 'n inskrywing
     in die geskiedenis. Die terug-knoppie eet dan daardie inskrywing en ons
     maak die boonste laag toe. Is niks meer oop nie en staan ons op
     Luister, is daar geen inskrywing oor nie en die stelsel doen sy gewone
     ding — die app gaan toe. Dit is presies wat 'n mens verwag.

     Twee reels wat maklik is om te mis:

     · Maak die mens iets toe met die app se EIE knoppie, moet die
       inskrywing ook weg, anders is die volgende terug-druk 'n dooie een.
       Daarom `history.go(-n)` — en `negeerPop`, sodat daardie terugspring
       nie weer 'n laag toemaak nie.
     · Kom die toemaak UIT 'n terug-druk, het die blaaier reeds teruggegaan
       en mag ons nie weer nie. Daarvoor is `uitPop`.
     ──────────────────────────────────────────────────────────── */

  /* Onderste eerste, boonste laaste. Is meer as een oop, maak ons die
     laaste een toe — die modale sit bo-op die skerms. */
  const oorlegLae = [
    { oop: showAdmin,               toe: () => setShowAdmin(false) },
    /* Onder die Bybel: die "Maak in die Bybel oop"-knoppie op skerm 2 moet
       werk, en 'n terug-druk moet EERS die Bybel toemaak. */
    { oop: hoopId,                  toe: hoopKlaar },
    { oop: tmgOop,                  toe: tmgTerugOfSluit },
    /* Die foon se terug-knoppie stap eers BINNE VOLG JESUS (alle dae of 'n
       herleesdag → die mens se eie dag), en maak dan toe — terug na waar die
       mens vandaan kom (Leesplanne). */
    { oop: showVolgJesus,           toe: () => { if (vjTerugRef.current && vjTerugRef.current()) return 'bly'; setShowVolgJesus(false) } },
    /* Die leesplanne maak die Bybel BO-OP hulle oop (z-index 239 teen 250):
       'n terug-druk maak eers die Bybel toe en die mens staan weer by die dag. */
    { oop: !!boekPlan,              toe: () => setBoekPlan(null) },
    { oop: showBybel,               toe: () => setShowBybel(false) },
    /* BO die Bybel: 'n terug-druk stap eers BINNE die plan (leser → dag →
       toe), en eers dan is die Bybel agter hom weer bo. */
    { oop: showBybel365,            toe: () => { if (b365TerugRef.current && b365TerugRef.current()) return 'bly'; setShowBybel365(false) } },
    { oop: showArk,                 toe: () => setShowArk(false) },
    { oop: showVrugtefees,          toe: () => setShowVrugtefees(false) },
    { oop: showVredepad,            toe: () => setShowVredepad(false) },
    /* Die speletjie het sy eie skerms: 'n terug-druk gaan EERS daarin terug
       (`miaTerug`), en net op sy tuisblad maak ons die venster toe. */
    { oop: showSkaap,               toe: () => setShowSkaap(false) },
    { oop: showParadys,             toe: () => setShowParadys(false) },
    { oop: showGrootArk,            toe: () => setShowGrootArk(false) },
    { oop: showEscape,              toe: () => setShowEscape(false) },
    { oop: showReus,                toe: () => setShowReus(false) },
    { oop: showMia,                 toe: () => { if (miaTerug()) return 'bly'; setShowMia(false) } },
    { oop: showHuise,               toe: () => setShowHuise(false) },
    { oop: showJourney,             toe: () => setShowJourney(false) },
    { oop: showDingeVerander,       toe: () => setShowDingeVerander(false) },
    { oop: showSeerNaVryheid,       toe: () => setShowSeerNaVryheid(false) },
    { oop: showLeuensDuiwel,        toe: () => setShowLeuensDuiwel(false) },
    { oop: showBybelMaklik,         toe: () => setShowBybelMaklik(false) },
    { oop: showWanneerAngs,         toe: () => setShowWanneerAngs(false) },
    { oop: showRustelosGedagtes,    toe: () => setShowRustelosGedagtes(false) },
    { oop: showAsAllesWegval,       toe: () => setShowAsAllesWegval(false) },
    { oop: showAngsDetox,           toe: () => setShowAngsDetox(false) },
    { oop: showWatIsMyne,           toe: () => setShowWatIsMyne(false) },
    { oop: showDinkNuut,            toe: () => setShowDinkNuut(false) },
    { oop: showDeursoekBreekStuur,  toe: () => setShowDeursoekBreekStuur(false) },
    { oop: showToksies,             toe: () => setShowToksies(false) },
    { oop: showGrense,              toe: () => setShowGrense(false) },
    { oop: wysSteun,                toe: () => { setWysSteun(false); try { sessionStorage.removeItem('steun_versoek') } catch {} } },
    { oop: showNooimy,              toe: () => setNooimy(false) },
    { oop: showLeesplanNotice,      toe: () => setShowLeesplanNotice(false) },
    { oop: showInstallHelp,         toe: () => setShowInstallHelp(false) },
    { oop: showInstallPopup,        toe: () => setShowInstallPopup(false) },
    { oop: showHoopVennoot,         toe: () => setShowHoopVennoot(false) },
    { oop: showDonation,            toe: () => setDonation(false) },
  ]
  const boonsteLaag = [...oorlegLae].reverse().find(l => l.oop) || null

  /* Sien die kop by `activePopupRef`: die twee opspringer-paaie lees mekaar
     hiermee, en hulle loop albei uit 'n tydhouer. */
  activePopupRef.current = activePopup
  notifBannerRef.current = showNotifBanner
  /* Die voer is 'n OORTJIE, nie 'n oorleg nie — hy staan dus nie in
     `oorlegLae` nie en moet sy eie ref dra. */
  reelsOopRef.current = tab === 'reels'
  reelDeepRef.current = !!reelId
  engelsOopRef.current = engelsOop
  wysSteunRef.current = wysSteun
  /* Net die SIGBARE radio hou die opspringers terug; 'n mens wat met die radio
     in die agtergrond deur die app blaai, is weer gewoon in die app. */
  radioOopRef.current = radioOop && !radioWeg
  miaOopRef.current = showMia

  /* Hoeveel lae die terug-knoppie kan afpel: die oortjie (as ons nie op
     Luister is nie) plus 'n oop oorlegblad. */
  const oopLae = (tab !== 'luister' ? 1 : 0) + (boonsteLaag ? 1 : 0)

  const diepteRef  = useRef(0)
  const negeerPop  = useRef(0)
  const uitPop     = useRef(false)
  const boonsteRef = useRef(null)
  const tabRef     = useRef(tab)
  useEffect(() => { boonsteRef.current = boonsteLaag })
  useEffect(() => { tabRef.current = tab }, [tab])

  useEffect(() => {
    const vorige = diepteRef.current
    if (oopLae === vorige) return
    diepteRef.current = oopLae

    if (oopLae > vorige) {
      for (let i = vorige; i < oopLae; i++) {
        try { window.history.pushState({ dh: i + 1 }, '') } catch {}
      }
      return
    }
    /* Dit het toegegaan. Kom dit uit 'n terug-druk, het die blaaier reeds
       teruggegaan; anders moet ons die inskrywing self gaan haal. */
    if (uitPop.current) { uitPop.current = false; return }
    const aantal = vorige - oopLae
    negeerPop.current += aantal
    try { window.history.go(-aantal) } catch {}
  }, [oopLae])

  useEffect(() => {
    function opTerug() {
      if (negeerPop.current > 0) { negeerPop.current--; return }
      const laag = boonsteRef.current
      if (laag) {
        uitPop.current = true
        /* 'n Laag met eie stappe (Tyd met God) kan 'n terug-druk BINNE homself
           verbruik en oop bly. Dan het die blaaier tog sy inskrywing geëet, en
           sonder 'n nuwe een gooi die VOLGENDE druk die mens uit die app uit —
           op skerm 2 van die vloei. Sit dit dus terug, en laat `uitPop` los:
           niks het toegegaan nie. */
        if (laag.toe() === 'bly') {
          uitPop.current = false
          try { window.history.pushState({ dh: diepteRef.current }, '') } catch {}
        }
        return
      }
      if (tabRef.current !== 'luister') { uitPop.current = true; setTab('luister'); return }
      /* Niks oop en ons is op Luister — daar is geen inskrywing meer nie en
         die stelsel maak die app toe. Presies wat 'n mens verwag. */
    }
    window.addEventListener('popstate', opTerug)
    return () => window.removeEventListener('popstate', opTerug)
  }, [])

  // ── Samsung Internet → open in Chrome banner ──
  const [samsungChromeDismissed, setSamsungChromeDismissed] = useState(
    () => !!localStorage.getItem('samsungChromeDismissed')
  )
  /* Na /go toe, NIE na die bladsy waarop hy nou staan nie.

     Dit was dieselfde fout as in public/go.html: die skakel het Chrome op
     die APP oopgemaak, waar daar geen installeerknoppie is nie, en die mens
     se enigste pad was daarna die drie kolletjies in Chrome se spyskaart.

     /go is die installeerblad. Chrome vuur daar `beforeinstallprompt` en die
     groot knoppie wys — een tik en dit is klaar. */
  const installIntentUrl = `intent://${window.location.host}/go#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(`https://${window.location.host}/go`)};end`
  const chromeIntentUrl = installIntentUrl

  /* Wat KAN hierdie besoeker werklik doen? Een besluit, een plek — dieselfde
     funksie wat /go gebruik. Sien src/data/installeerPad.js.

     Binne die Play-app is daar niks om te installeer nie; dit staan reeds op
     sy foon. */
  const installeerPad = isInApp
    ? 'geinstalleer'
    /* Android → Google Play (sien installeerVoorkeur in installeerPad.js). */
    : installeerVoorkeur({ ua: navigator.userAgent, kanPrompt: !!installPrompt, geinstalleer: isInstalled })

  // ── Facebook in-app browser → open externally banner ──
  const [fbBannerDismissed, setFbBannerDismissed] = useState(
    () => !!localStorage.getItem('fbBannerDismissed')
  )
  const isiOS = /iPhone|iPad|iPod/.test(navigator.userAgent)
  /* Ook hier `!isInApp` — dieselfde klas fout. 'n Balk wat se die app werk
     nie, hoort nooit BINNE die app nie. */
  const fbBanner = isFacebookBrowser && !isInApp && !fbBannerDismissed ? (
    <div className="fb-browser-banner">
      <div className="fb-browser-text">
        <strong>Daaglikse Hoop werk nie in Facebook se browser nie.</strong>
        {isiOS
          ? <span>Tik op <strong>···</strong> regs bo en kies <strong>"Open in Safari"</strong>.</span>
          : <span>Maak die app oop in Chrome vir die beste ervaring.</span>
        }
      </div>
      {!isiOS && (
        <a className="fb-browser-btn" href={`intent://${window.location.host}${window.location.pathname}#Intent;scheme=https;package=com.android.chrome;end`}>
          Maak in Chrome oop
        </a>
      )}
      <button className="fb-browser-close" onClick={() => {
        setFbBannerDismissed(true)
        localStorage.setItem('fbBannerDismissed', '1')
      }}>✕</button>
    </div>
  ) : null

  /* `!isInApp` is die belangrike deel.

     Die Play-app word deur die foon se verstekblaaier gehuisves. Op 'n
     Samsung is dit Samsung Internet, dus was `isSamsungBrowser` WAAR
     binne-in ons eie app — en die eerste ding wat 'n mens ná 'n
     Play-installasie gesien het, was 'n balk wat hom uit die app uit
     stuur. Druk hy dit, kry hy 'n "Open with"-keuse en dan 'n leë
     Chrome-oortjie.

     Buite die app bly die balk soos hy was: Samsung Internet se web-push
     is onbetroubaar en Chrome is daar die regte raad. */
  const samsungOpenInChromeBanner = isSamsungBrowser && !isInApp && !samsungChromeDismissed && installeerPad !== 'play' ? (
    <div className="samsung-chrome-banner">
      <div className="samsung-chrome-text">
        <strong>Kry kennisgewings elke oggend</strong>
        <span>Maak Daaglikse Hoop in Chrome oop vir daaglikse kennisgewings.</span>
      </div>
      <a className="samsung-chrome-btn" href={chromeIntentUrl}>
        Maak in Chrome oop
      </a>
      <button className="samsung-chrome-close" onClick={() => {
        setSamsungChromeDismissed(true)
        localStorage.setItem('samsungChromeDismissed', '1')
      }}>✕</button>
    </div>
  ) : null

  // ── Persistent install banner ──
  const persistBanner = !isInstalled ? (
    <div className="install-persist-banner">
      <div className="install-persist-text">
        <strong>Sit Daaglikse Hoop op jou foon</strong>
        <span>Luister maklik elke oggend sonder om deur jou browser te soek.</span>
        {/* Die getal oorreed beter as die sin daarbo. Iemand wat twyfel, wil
            weet of ander mense dit gedoen het. */}
        <InstallTelling klas="install-persist-telling" />
      </div>
      {/* Die balk het twee knoppies gehad, en op die meeste fone was albei
          dood: "Sit op my foon" het net gewys as die blaaier ons sy venster
          gegee het, en "Hoe om te installeer" het die drie-kolletjies-les
          oopgemaak — ook in Facebook se blaaier, waar daar geen kolletjies
          is nie.

          Nou is daar EEN knoppie, en dit maak die uitklap oop. Die uitklap
          weet watter pad hierdie foon het (sien kiesPad) en wys 'n knoppie
          wat werklik iets doen. */}
      <div className="install-persist-actions">
        <button className="install-persist-btn" onClick={() => setShowInstallPopup(true)}>
          {installeerPad === 'play' ? 'Kry dit op Google Play' : installeerPad === 'prompt' ? 'Sit op my foon' : 'Wys my hoe'}
        </button>
      </div>
    </div>
  ) : null

  return (
    <div className="app">
      {fbBanner}
      <div className="screen" ref={screenRef}>
        <ErrorBoundary>
          <div style={tab !== 'luister' ? {display:'none'} : undefined}>
            {/* Net vir wie geblokkeer het. Vir almal anders bestaan dit nie. */}
            {toestemmingAf && <KennisgewingAf />}
            <Luister onPlayingChange={onAudioPlayingChange} installBanner={samsungOpenInChromeBanner || persistBanner} onAdminAccess={() => setShowAdmin(true)} onNoteFinished={() => {
              /* Die kennisgewing-vraag kry voorrang. Sy nie: dit gebeur
                 hoogstens drie keer in 'n mens se lewe, en die deel-popup
                 kom weer. Twee dinge op een slag is nie 'n keuse nie — dit
                 is 'n muur. */
              if (vraKennisgewingsDalk()) return
              if (shouldShowSharePopup()) setActivePopup({ type: 'share' })
            }} onNavigate={handleNav} kennisgewingMerkie={kennisgewingMerkie} />
          </div>
          {tab === 'bidsaam' && <BidSaam />}
          {tab === 'bidnou'  && <BidNou />}
          {/* Sorg kan na Bid Saam toe stuur — sien die "Soek jy net gebed?"-
              kaart. Dit gebruik dieselfde handleNav as die onderste nav, nie
              'n eie gebeurtenis nie. */}
          {tab === 'sorg'    && <Sorg onNavigate={handleNav} />}
          {tab === 'meer'    && <Meer targetBookId={targetBookId} onScrolled={() => setTargetBookId(null)} installPrompt={installPrompt} isInstalled={isInstalled} onNavigate={handleNav} />}
        </ErrorBoundary>
      </div>

      {/* ── Die voer ──

          Dit staan BUITE `.screen`, en dit is nie 'n netheidsding nie:
          `.screen` rol self en dra 'n padding vir die nav. 'n Snap-voer binne
          'n rollende houer veg met sy ouer — die snap gryp, die ouer skuif, en
          niks klik ooit vas nie. Die voer kry dus sy eie laag onder die nav.

          Die installasievraag kom uit die voer self, NA die tweede swiep. Sien
          `magVraInstalleer()` in reels.js: sy het op 'n skakel gedruk om iets
          te SIEN, en 'n vraag voor die waarde is hoe 'n mens 'n vreemdeling
          verloor. */}
      {tab === 'reels' && (
        <ErrorBoundary>
          <Reels
            deepId={reelId}
            isInstalled={isInstalled}
            onNavigate={handleNav}
            klankSpeelNou={() => isPlayingRef.current}
            onInstalleer={() => {
              if (isInstalled) return
              setShowInstallPopup(true)
            }}
          />
        </ErrorBoundary>
      )}

      {/* Bid Nou is nie meer 'n oortjie nie — hy sit onder Bid Saam. Wys dus
          Bid Saam as die aktiewe een terwyl 'n mens op Bid Nou is, anders lyk
          dit of niks gekies is nie. */}
      <BottomNav active={tab === 'bidnou' ? 'bidsaam' : tab} onChange={handleNav} onBybel={() => setShowBybel(true)} />

      {/* 'n Gedeelde gebedsversoek sit BO-OP alles.

          Die mens wat hier land, het waarskynlik nog nooit van Daaglikse Hoop
          gehoor nie. Sy het 'n boodskap van iemand gekry wat vra dat sy bid.
          Sien sy eers 'n tuisblad, 'n installasie-uitklap en 'n onderste
          navigasie, is sy weg voor sy by die gebed kom. */}
      {gebedId && (
        <BidVirMy
          id={gebedId}
          onKlaar={gebedKlaar}
          onGebid={gebedGebidHanteer}
        />
      )}

      {showAdmin    && <Admin onClose={() => setShowAdmin(false)} />}
      {/* Die steunblad sit onder die twee betaalvensters, sodat 'n mens
          daarheen kan gaan en weer terugkom sonder om dit te verloor. */}
      {wysSteun     && <Steun begin={steunBegin} onSluit={() => {
        setWysSteun(false)
        try { sessionStorage.removeItem('steun_versoek') } catch {}
      }} />}
      {showDonation && <DonationModal beginBedrag={steunBedrag} taal={engelsOop ? 'en' : 'af'} onClose={() => setDonation(false)} />}
      {showNooimy   && <NooimyModal   onClose={() => setNooimy(false)} />}

      {activePopup?.type === 'ebook' && (
        <EbookPopup
          book={activePopup.book}
          onView={handleEbookView}
          onClose={dismissPopup}
        />
      )}

      {/* Die maandelikse venster is Dewald se volle verhaal met die twaalf
          getuienisse (20 Des 2026) — dieselfde komponent as /support. */}
      {activePopup?.type === 'donation' && (
        <SteunVerhaal
          modus="opspringer"
          onMaandeliks={handleDonationMonthly}
          onEenmalig={handleDonationOnce}
          onSluit={dismissPopup}
        />
      )}

      {activePopup?.type === 'share' && (
        <SharePopup
          onShare={handleShareApp}
          onDone={handleShareDone}
          onLater={handleShareLater}
        />
      )}

      {showInstallPopup && !activePopup && (
        <InstallPopup
          pad={installeerPad}
          onInstall={handleInstallCta}
          onLater={dismissInstallPopup}
          onHelp={() => { setShowInstallPopup(false); setShowInstallHelp(true) }}
          chromeUrl={installIntentUrl}
        />
      )}

      {showInstallHelp && (
        <InstallHelp onClose={() => setShowInstallHelp(false)} />
      )}

      {showJourney && (
        <DaeVanVrede
          onClose={() => setShowJourney(false)}
          onBuyBook={() => {
            setShowJourney(false)
            setTab('meer')
            if (screenRef.current) screenRef.current.scrollTop = 0
          }}
        />
      )}

      {showDingeVerander && (
        <DingeVerander onClose={() => setShowDingeVerander(false)} />
      )}

      {showSeerNaVryheid && (
        <SeerNaVryheid onClose={() => setShowSeerNaVryheid(false)} />
      )}

      {showVredepad && (
        <Vredepad onClose={() => setShowVredepad(false)} />
      )}

      {hoopId && <HoopOntvang notaId={hoopId} onKlaar={hoopKlaar} geinstalleer={isInstalled} />}

      {/* Die Engelse e-boekblad — 'n volskerm-oorname bo-op alles. */}
      {engelsOop && (
        <EngelseBoeke
          onClose={engelsSluit}
          isInstalled={isInstalled}
          installPrompt={installPrompt}
        />
      )}

      {/* 14 Desember 2026: WhatsApp en Facebook af — deel per SMS. Net
          vandag, een keer per foon; sien src/data/noodDeel.js. */}
      <NoodDeel isBesig={noodBesig} />

      {radioOop && (
        <HoopRadio
          sigbaar={!radioWeg}
          onClose={radioSluit}
          onToe={radioToe}
          onToon={radioToon}
          onSpeel={s => { radioSpeelRef.current = s }}
        />
      )}

      {tmgOop && tmgNota && (
        <TydMetGod
          nota={tmgNota}
          reedsGegee={tmgReedsGegee}
          onSluit={tmgSluit}
          onKlaarGemaak={tmgKlaarGemaak}
          terugRef={tmgTerugRef}
        />
      )}

      {showHoopVennoot && (
        <HoopVennoot beginBedrag={steunBedrag} taal={engelsOop ? 'en' : 'af'} onClose={() => setShowHoopVennoot(false)} />
      )}

      {showBybelMaklik && (
        <BybelMaklikGemaak onClose={() => setShowBybelMaklik(false)} />
      )}
      {showWanneerAngs && (
        <WanneerAngsToeslaan onClose={() => setShowWanneerAngs(false)} />
      )}
      {showRustelosGedagtes && (
        <RustelosGedagtes onClose={() => setShowRustelosGedagtes(false)} />
      )}
      {showAsAllesWegval && (
        <AsAllesWegval onClose={() => setShowAsAllesWegval(false)} />
      )}
      {showAngsDetox && (
        <AngsDetox onClose={() => setShowAngsDetox(false)} />
      )}
      {showWatIsMyne && (
        <WatIsMyne onClose={() => setShowWatIsMyne(false)} />
      )}
      {showDinkNuut && (
        <DinkNuutLeefNuut onClose={() => setShowDinkNuut(false)} />
      )}
      {showDeursoekBreekStuur && (
        <DeursoekBreekStuur onClose={() => setShowDeursoekBreekStuur(false)} />
      )}
      {showGrense && (
        <Grense onClose={() => setShowGrense(false)} />
      )}
      {boekPlan && (
        <BoekLeesplan key={boekPlan} planId={boekPlan} onClose={() => setBoekPlan(null)} />
      )}

      {showBybel365 && (
        <Bybel365 onClose={() => setShowBybel365(false)} opdrag={b365Opdrag} terugRef={b365TerugRef} />
      )}

      {showToksies && (
        <Toksies onClose={() => setShowToksies(false)} />
      )}
      {showLeuensDuiwel && (
        <LeuensDuiwel onClose={() => setShowLeuensDuiwel(false)} />
      )}

      {showMia && <KleinHoopMia onClose={sluitMia} />}
      {/* Speletjies uit Dewald se ZIP's, elkeen in 'n raam (SpeletjieRaam.jsx). */}
      {showSkaap && <SpeletjieRaam src="/verlore-skaap/index.html" titel="99+1 · Die Verlore Skaap" onClose={() => setShowSkaap(false)} />}
      {showParadys && <SpeletjieRaam src="/bou-jou-paradys/index.html" titel="Bou Jou Paradys" grond="#183c30" kop="#12392d" onClose={() => setShowParadys(false)} />}
      {showReus && <SpeletjieRaam src="/verslaan-die-reus/index.html" titel="Verslaan die Reus" grond="#3f382c" kop="#2e392c" onClose={() => setShowReus(false)} />}
      {showEscape && <SpeletjieRaam src="/bybel-escape/index.html" titel="Bybel Escape" grond="#171b20" kop="#111418" onClose={() => setShowEscape(false)} />}
      {showGrootArk && <SpeletjieRaam src="/groot-ark/index.html" titel="Die Groot Ark" grond="#143b47" kop="#0f3240" onClose={() => setShowGrootArk(false)} />}
      {showVrugtefees && (
        <Vrugtefees onClose={() => setShowVrugtefees(false)} />
      )}

      {showVolgJesus && (
        <VolgJesus52 opdrag={vjOpdrag} terugRef={vjTerugRef} onClose={() => setShowVolgJesus(false)} />
      )}

      {showArk && (
        <BouDieArk onClose={() => setShowArk(false)} />
      )}

      {showBybel && (
        <Bybel onClose={() => { setShowBybel(false); setBybelBeginBy(null) }} beginBy={bybelBeginBy} />
      )}

      {showHuise && (
        <HuiseVanHoop
          onClose={() => setShowHuise(false)}
          installPrompt={installPrompt}
          isInstalled={isInstalled}
          onNavigate={handleNav}
        />
      )}

      {showLeesplanNotice && (
        <div className="payment-popup-backdrop" onClick={() => { setShowLeesplanNotice(false); localStorage.setItem('leesplan_moved_notice', '1') }}>
          <div className="payment-popup" onClick={e => e.stopPropagation()}>
            <div className="payment-popup-icon">📖</div>
            <div className="payment-popup-title">Leesplanne is verhuis</div>
            <p className="payment-popup-msg">
              Jou leesplanne is nou op die <strong>e-boek blad</strong>. Alle vordering is bewaar.
            </p>
            <button
              className="payment-popup-btn"
              onClick={() => {
                setShowLeesplanNotice(false)
                localStorage.setItem('leesplan_moved_notice', '1')
                setTab('meer')
                if (screenRef.current) screenRef.current.scrollTop = 0
              }}
            >
              Gaan na Meer →
            </button>
            <button
              className="payment-popup-cancel"
              onClick={() => { setShowLeesplanNotice(false); localStorage.setItem('leesplan_moved_notice', '1') }}
            >
              Ek verstaan
            </button>
          </div>
        </div>
      )}



      {/* 'n Regte uitklap, nie 'n balkie onderaan nie. Dit vra nie meer
          dikwels nie — sien KennisgewingPopup se kop en
          src/data/kennisgewingVra.js. */}
      {wysStappe && (
        <KennisgewingStappe
          opProbeerWeer={stappeKlaar}
          onLater={() => setWysStappe(false)}
        />
      )}

      {showNotifBanner && (
        <KennisgewingPopup
          onJa={handleNotifYes}
          onLater={() => { setNotifBanner(false); merkGevra() }}
        />
      )}

      {/* ── Die ENGELSE dankie / kansellasie ──
          Bo-op die Engelse blad (z-index 2000), dus 'n eie, hoër laag. Die
          Afrikaanse opspringers hieronder bly presies soos hulle was. */}
      {paymentResult?.taal === 'en' && (
        <div className="payment-popup-backdrop" style={{ zIndex: 2100 }} onClick={() => setPayment(null)}>
          <div className="payment-popup" onClick={e => e.stopPropagation()}>
            {paymentResult.status === 'cancel' ? (
              <>
                <div className="payment-popup-icon">😔</div>
                <div className="payment-popup-title">Payment cancelled</div>
                <p className="payment-popup-msg">No payment was processed. You can try again any time.</p>
              </>
            ) : paymentResult.type === 'subscription' ? (
              <>
                <div className="payment-popup-icon">🌿</div>
                <div className="payment-popup-title">Thank you for becoming a Hope Partner</div>
                <p className="payment-popup-msg">
                  Your monthly gift helps us keep Daaglikse Hoop freely available for people who need hope, prayer and God's Word.
                </p>
                <p className="payment-popup-note">May the Lord bless you richly.</p>
              </>
            ) : (
              <>
                <div className="payment-popup-icon">🙏</div>
                <div className="payment-popup-title">Thank you so much!</div>
                <p className="payment-popup-msg">
                  Your donation has been received.<br />
                  <strong>May God bless you abundantly.</strong>
                </p>
                <p className="payment-popup-note">"God loves a cheerful giver." — 2 Cor. 9:7</p>
              </>
            )}
            <button className="btn-primary payment-popup-btn" onClick={() => setPayment(null)}>
              {paymentResult.status === 'cancel' ? 'OK' : 'Thank you! 🙏'}
            </button>
            {/* Die bank se app het die mens in die blaaier laat land — sien appIntentUrl. */}
            {androidBlaaier && paymentResult.status === 'success' && (
              <a className="payment-popup-terug" href={appIntentUrl()}>Back to the app</a>
            )}
          </div>
        </div>
      )}

      {paymentResult?.status === 'success' && paymentResult?.taal !== 'en' && (
        <div className="payment-popup-backdrop" onClick={() => setPayment(null)}>
          <div className="payment-popup" onClick={e => e.stopPropagation()}>
            {paymentResult.type === 'donation' ? (
              <>
                <div className="payment-popup-icon">🙏</div>
                <div className="payment-popup-title">Baie dankie!</div>
                <p className="payment-popup-msg">
                  Jou skenking is ontvang.<br />
                  <strong>Mag God jou oorvloedig seën.</strong>
                </p>
                <p className="payment-popup-note">"Elke gewer wat vrolik gee, is vir God aangenaam." — 2 Kor. 9:7</p>
              </>
            ) : paymentResult.type === 'subscription' ? (
              <>
                <div className="payment-popup-icon">🌿</div>
                <div className="payment-popup-title">Dankie dat jy 'n Hoop-Vennoot geword het</div>
                <p className="payment-popup-msg">
                  Jou maandelikse bydrae help ons om Daaglikse Hoop gratis beskikbaar te hou vir mense wat hoop, gebed en God se Woord nodig het.
                </p>
                <p className="payment-popup-note">Mag die Here jou ryklik seën.</p>
              </>
            ) : (
              <>
                <div className="payment-popup-icon">🎉</div>
                <div className="payment-popup-title">Betaling geslaag!</div>
                <p className="payment-popup-msg">
                  Jou e-boek{paymentResult.count > 1 ? 'e is' : ' is'} op pad na jou e-pos.<br />
                  <strong>Geen wag nie — dit kom outomaties.</strong>
                </p>
                {paymentResult.purchasedBooks?.some(b => b.pdfUrl) && (
                  <div className="payment-popup-downloads">
                    <p className="payment-popup-download-label">Laai direk af na jou foon:</p>
                    {paymentResult.purchasedBooks.filter(b => b.pdfUrl).map(b => (
                      <a key={b.id}
                        href={b.downloadUrl || b.pdfUrl}
                        download={b.title + '.pdf'}
                        className="payment-popup-download-btn">
                        📥 {b.title}
                      </a>
                    ))}
                  </div>
                )}
                <p className="payment-popup-note">Kyk ook jou spam-houer as jy die e-pos nie sien nie.</p>
              </>
            )}
            <button className="btn-primary payment-popup-btn" onClick={() => setPayment(null)}>
              Dankie! 🙏
            </button>
            {/* Die bank se app het die mens in die blaaier laat land — sien appIntentUrl. */}
            {androidBlaaier && (
              <a className="payment-popup-terug" href={appIntentUrl()}>Terug na die app</a>
            )}
          </div>
        </div>
      )}

      {paymentResult?.status === 'cancel' && paymentResult?.taal !== 'en' && (
        <div className="payment-popup-backdrop" onClick={() => setPayment(null)}>
          <div className="payment-popup" onClick={e => e.stopPropagation()}>
            <div className="payment-popup-icon">😔</div>
            <div className="payment-popup-title">Betaling gekanselleer</div>
            <p className="payment-popup-msg">Geen betaling is verwerk nie. Jy kan enige tyd weer probeer.</p>
            <button className="btn-primary payment-popup-btn" onClick={() => setPayment(null)}>
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
