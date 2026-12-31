import { useState, useEffect, useRef } from 'react'
import { BOOKS as STATIC_BOOKS, UITGEHAAL } from '../data/books'
import { db } from '../firebase'
import { moetSkuifNotaWys, merkSkuifNotaGesien } from '../data/volgJesus52Skuif'
import Bybel365Kaart from '../components/Bybel365Kaart'
import Speel, { SPELETJIES } from './Speel'
import { eboekTotale } from '../data/eboekTotale'
import { boekSkakel, deelBoodskap as boekDeelBoodskap } from '../data/boekSkakel'
import { collection, onSnapshot, doc } from 'firebase/firestore'
import { CAMPAIGN } from '../data/campaign'
import DonationCard from '../components/DonationCard'
import FreeBookModal from '../components/FreeBookModal'
import { isOntvang } from '../data/pdfAflaai'
import './Meer.css'
import './HuiseVanHoop.css'
import KinderBibloteek from './KinderBibloteek'
import LeesplanneLys from './LeesplanneLys'
import { KINDER_BOEKE } from '../data/kinderBoeke'
import { sorteerNuutsteBo } from '../data/eboekeVolgorde'
import { groepeerBoeke } from '../data/eboekGroepe'
import { isEngels } from '../data/engelsBoeke'
import { isInkleur, inkleurBoekeUit } from '../data/inkleurBoeke'
import { ToetsKnoppie } from '../components/KennisgewingKnoppie'
import { huidigeToken } from '../data/kennisgewingLees'

const STATIC_IDS = new Set(STATIC_BOOKS.map(b => b.id))

function fmtNum(n) { return n.toLocaleString('af-ZA') }

/* ── Free book card ── */
/* Dieselfde vorm as die deel-ikoon op Luister en in Reels — geteken, nie n
   emoji nie: n emoji is die FOON se lettertipe en lyk op elke toestel anders. */
function ShareIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
      <line x1="8.6" y1="10.5" x2="15.4" y2="6.5" /><line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
    </svg>
  )
}

function FreeBookCard({ book, claimed, onClaim, onDeel }) {
  return (
    <div className="book-card">
      <div className="book-cover" style={{ background: book.coverUrl ? 'transparent' : book.color }}>
        {book.coverUrl
          ? <img src={book.coverUrl} className="book-cover-img" alt={book.title} />
          : <span className="book-emoji">{book.emoji || '📚'}</span>}
        <span className="book-badge free-badge">GRATIS</span>
      </div>
      <div className="book-info">
        {/* Geen "X keer afgelaai" meer nie — Dewald, 29 November 2026: "Moenie
            bokant die gewone eboeke wys hoeveel keer dit afgelaai is nie." Die
            tellings bly; hulle rangskik steeds die "Mees gewild"-groep. */}
        {book.badge && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span className="book-new-badge">{book.badge}</span>
          </div>
        )}
        <h4 className="book-title">{book.title}</h4>
        <p className="book-desc">{book.desc}</p>
        <div className="book-footer">
          {claimed
            /* Die venster doen die aflaai, in die app EN in die blaaier (sien
               FreeBookModal). Is die boek reeds afgelaai, sê die knoppie wat
               hy doen: "Maak oop" — Dewald: "as hul dit klaar afgelaai het moet
               daar nie weer staan aflaai nie net maak oop." */
            ? <button className="btn-free book-buy-btn" onClick={onClaim}>
                {isOntvang(book) ? '📖 Maak oop' : '📥 Laai af'}
              </button>
            : <button className="btn-primary book-buy-btn" onClick={onClaim}>Kry gratis →</button>
          }
          {/* ── DEEL ──
           *
           * Dewald, 1 Oktober 2026: *"daar is geen deel knoppie op enige
           * eboek. En dis juis hoe die app groei."*
           *
           * Die skakel dra die BOEK se id, nie die tuisblad nie — dieselfde
           * reel as /hoop/<nota-id>. 'n Mens stuur nie "laai hierdie app af"
           * nie; sy stuur n BOEK, want sy weet waarmee haar vriendin sukkel.
           * Land die skakel op die tuisblad, moet die ontvanger deur 21 boeke
           * soek en die sin daarby is n leuen. */}
          <button className="book-deel-btn" onClick={onDeel} aria-label={`Deel ${book.title}`}>
            <ShareIcon /> Deel
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Main screen ── */
/* Die laaste totale wat ons WEL geken het. Een keer gelees, buite die
   komponent, sodat dit nie by elke render weer uit localStorage kom nie. */
const gekasteTotale = (() => {
  try {
    const d = JSON.parse(localStorage.getItem('eboekTotale') || 'null')
    if (d && typeof d.b === 'number' && typeof d.w === 'number') return d
  } catch {}
  return { b: null, w: null }
})()

export default function Meer({ targetBookId, onScrolled, installPrompt, isInstalled }) {
  /* ── "Stuur vir my 'n toetsboodskap" ──

     Die enigste eerlike bewys dat hierdie foon ons kan hoor. Daar is geen
     "is hierdie token lewendig"-navraag by Google nie; 'n mens leer dit eers
     wanneer 'n stuur UNREGISTERED teruggee. Die bediener stuur dus EEN egte
     boodskap en se wat gebeur het. Sien api/toets-kennisgewing.js. */
  async function toetsKennisgewing() {
    const token = huidigeToken()
    if (!token) {
      return { ok: false, boodskap: 'Hierdie foon is nie ingeteken nie. Tik op "Kennisgewings af" bo-aan Luister.' }
    }
    const r = await fetch('/api/toets-kennisgewing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
    const j = await r.json().catch(() => ({}))
    return {
      ok: !!j.ok,
      boodskap: j.boodskap || 'Iets het verkeerd geloop. Probeer asseblief weer.',
    }
  }

  /* "VOLG JESUS is nou onder Leesplanne." — EEN keer, net vir wie dit die
     afgelope vier weke gedoen het (volgJesus52Skuif.js). Een keer gelees by
     die oopmaak, sodat die reël vir hierdie besoek bly staan en daarna nooit
     weer kom nie. */
  const [skuifNota] = useState(() => moetSkuifNotaWys())
  useEffect(() => { if (skuifNota) merkSkuifNotaGesien() }, [skuifNota])
  const [bookOverrides,       setBookOverrides]       = useState({})
  /* ── Die twee groot getalle bo-aan ──

     Hulle het voor 'n mens se oe gespring: eers 7 681, en sowat tien
     sekondes later 8 545. Die rede is dat hulle uit TWEE bronne kom —
     `rgCount` uit /api/campaign-count en `liveCount` uit Firestore — en
     albei het 'n plekhouer gehad wat soos 'n antwoord gelyk het:
     CAMPAIGN.goal en 0.

     'n Getal oor hoeveel boeke weggegee is en wat dit werd is, wat voor
     iemand se oe met 900 verander, lyk soos 'n leuen. Dit is die laaste
     plek waar 'n mens 'n raaiskoot moet wys.

     Nou: die laaste GOEIE totale word in localStorage gehou en dadelik
     gewys, en 'n vars bladlaai wys 'n rustige — totdat albei bronne in is.
     Niks spring meer nie. */
  const [rgCount,             setRgCount]             = useState(null)
  const [liveCount,           setLiveCount]           = useState(null)
  const [liveValue,           setLiveValue]           = useState(null)
  /* Hoeveel mense VOLG JESUS doen. 0 tot ons weet — dit mag die twee getalle
     nooit ophou nie. */
  const [vjDoen,              setVjDoen]              = useState(0)
  const [activeBook,          setActiveBook]          = useState(null)
  /* Wys kort "Gekopieer!" wanneer die foon nie self kan deel nie. */
  const [deelKopie,           setDeelKopie]           = useState(false)

  /* ── Deel een boek ──
   *
   * `navigator.share` gee die foon se eie deelvenster — WhatsApp, e-pos,
   * alles. Dieselfde patroon as Luister se deel-knoppie.
   *
   * Op 'n rekenaar bestaan dit nie, en dan gaan die boodskap na die knipbord
   * met 'n reel wat dit se. 'n Knoppie wat stilweg niks doen nie, is erger as
   * geen knoppie — dit is die les van die hele kodebasis.
   *
   * Die mens wat die venster TOEMAAK, kry niks: dit is nie 'n fout nie, sy het
   * van plan verander. */
  async function deelBoek(boek) {
    const skakel = boekSkakel(boek.id)
    const boodskap = boekDeelBoodskap(boek.title, skakel)
    try {
      if (navigator.share) {
        await navigator.share({ title: boek.title, text: boodskap })
        return
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(boodskap)
      setDeelKopie(true)
      setTimeout(() => setDeelKopie(false), 2500)
    } catch { /* geen knipbord — dan kan ons niks doen en se ons ook niks */ }
  }
  const [claimedMap,          setClaimedMap]          = useState({})
  const [showKinderBibloteek, setShowKinderBibloteek] = useState(false)
  /* Die boek uit 'n gedeelde kinderboek-skakel. App.jsx sit dit in
     sessionStorage (die blad is dalk nog nie gemonteer nie) EN waai 'n sein
     (vir as hy reeds oop is). */
  const [kinderBeginBoek, setKinderBeginBoek] = useState(null)
  useEffect(() => {
    function kyk() {
      let id = null
      try { id = sessionStorage.getItem('kinderboek_oop'); sessionStorage.removeItem('kinderboek_oop') } catch {}
      if (id) { setKinderBeginBoek(id); setShowKinderBibloteek(true) }
    }
    kyk()
    window.addEventListener('open-kinderboek', kyk)
    return () => window.removeEventListener('open-kinderboek', kyk)
  }, [])
  const [showLeesplanne,     setShowLeesplanne]     = useState(false)
  /* Die speletjies sit agter een stil kaart — hulle is bysaak op hierdie blad.
     Sien die kaart self vir Dewald se eie woorde. */
  const [showSpeletjies,     setShowSpeletjies]     = useState(false)

  // Scroll to target book
  useEffect(() => {
    if (!targetBookId) return
    const t = setTimeout(() => {
      const el = document.getElementById(`book-${targetBookId}`)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        if (onScrolled) onScrolled()
      }
    }, 150)
    return () => clearTimeout(t)
  }, [targetBookId])

  // Load book overrides from Firestore
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'books'), snap => {
      const overrides = {}
      snap.docs.forEach(d => { overrides[d.id] = d.data() })
      setBookOverrides(overrides)
    })
    return unsub
  }, [])

  /* ── Die kinderboek-telling is weg ──

     Hier het 'n haal gestaan wat by ELKE oopmaak van die e-boekblad die egte
     aantal kinderboeke gaan vra het. Dit het net een ding gevoed: die reël
     "16 gratis kinderboeke beskikbaar" op die banier.

     Dewald, 12 September 2026: *"maak die kinder eboeke kaart kleiner...
     verwyder die woorde."* Met daardie reël weg, het die versoek niks meer om
     te doen gehad — en die biblioteek haal in elk geval sy eie lys wanneer 'n
     mens hom oopmaak (`KinderBibloteek.jsx`), dus verloor niks.

     Sit die telling ooit terug, moet dit uit `boekeWatWys()` kom en nie uit
     `KINDER_BOEKE.length` nie: daardie ingeboude lys staan vir altyd stil en
     die banier het toe 'n ander getal gewys as die blad waarheen hy lei. */

  /* Kom die API nie deur nie, val ons terug op die ou plekhouer. Sonder
     hierdie terugval bly `rgCount` vir altyd null en die twee getalle wys
     vir altyd 'n strepie — 'n dooie eindpunt sou dus die hele banier
     doodmaak. */
  function fetchRgCount() {
    fetch('/api/campaign-count')
      .then(r => r.json())
      .then(d => setRgCount(d && d.total ? d.total : CAMPAIGN.goal))
      .catch(() => setRgCount(CAMPAIGN.goal))
  }

  useEffect(() => {
    fetchRgCount()
  }, [])

  /* Hoeveel mense VOLG JESUS doen. Elkeen is R280 se materiaal wat hy nie
     betaal het nie, en dit tel by dieselfde twee getalle.

     Val dit om, bly dit 0 — die blad se getalle mag nooit op hierdie een wag
     nie. Sien eboekTotale.js. */
  useEffect(() => {
    let dood = false
    fetch('/api/volg-jesus-openbaar')
      .then(r => r.json())
      .then(j => { if (!dood) setVjDoen(Number(j && j.doen) || 0) })
      .catch(() => { if (!dood) setVjDoen(0) })
    return () => { dood = true }
  }, [])

  // Load liveCount + liveValue from stats/ebooks_given
  useEffect(() => {
    /* Bestaan die dokument nie, is die antwoord NUL en nie "ons weet nie" —
       anders hang die banier vir altyd op 'n strepie. Dieselfde by 'n fout. */
    const unsub = onSnapshot(doc(db, 'stats', 'ebooks_given'), snap => {
      const data = snap.exists() ? snap.data() : {}
      setLiveCount(data.count ?? 0)
      setLiveValue(data.value ?? 0)
    }, () => { setLiveCount(0); setLiveValue(0) })
    return unsub
  }, [])

  // Build claimedMap from localStorage
  function buildClaimedMap(overrides) {
    const map = {}
    STATIC_BOOKS.forEach(b => {
      if (localStorage.getItem(`fb_claimed_${b.id}`) === '1') map[b.id] = true
    })
    Object.keys(overrides).forEach(id => {
      if (!STATIC_IDS.has(id) && localStorage.getItem(`fb_claimed_${id}`) === '1') map[id] = true
    })
    // Also accept old huise_claimed key for RG (backwards compat)
    if (localStorage.getItem('huise_claimed') === '1') map['rustelose-gedagtes'] = true
    return map
  }

  useEffect(() => {
    setClaimedMap(buildClaimedMap(bookOverrides))
  }, [bookOverrides])

  /* ── "Mees gewild": die aflaai-tellings, een keer per oopmaak ──
     Uit /api/top-boeke (die rand kas dit 'n uur). Eers die foon se kas, sodat
     die groepe nie spring wanneer die antwoord kom nie; en 'n LEË antwoord
     vervang nooit 'n goeie lys nie — dieselfde les as Luister se getDocs.
     Sien src/data/eboekGroepe.js vir die reëls. */
  const [topTel, setTopTel] = useState(() => {
    try { const k = JSON.parse(localStorage.getItem('topBoekeKas') || 'null'); return Array.isArray(k) ? k : null } catch { return null }
  })
  useEffect(() => {
    let weg = false
    fetch('/api/top-boeke')
      .then(r => (r.ok ? r.json() : null))
      .then(j => {
        if (weg || !j || !Array.isArray(j.boeke) || j.boeke.length === 0) return
        setTopTel(j.boeke)
        try { localStorage.setItem('topBoekeKas', JSON.stringify(j.boeke)) } catch { /* privaat modus */ }
      })
      .catch(() => {})
    return () => { weg = true }
  }, [])

  const BOOKS = [
    /* ── Die opgelaaide boeke, NUUTSTE BO ──

       Hier het 'n sortering gestaan wat net die een boek met die
       NUUT-baadjie laat dryf het. Al die ander het gebly in die volgorde
       waarin Firestore hulle gee — alfabeties op die dokument se id — dus
       het 'n vars opgelaaide boek iewers in die middel geland.

       Die reel is nou een reel, en dit staan met sy toetse in
       src/data/eboekeVolgorde.js: uitgelig eerste, dan nuutste eerste. */
    ...sorteerNuutsteBo(
      Object.entries(bookOverrides)
        /* Engelse boeke woon op /english, nie hier nie — hulle sou andersins
           dubbel wys, op twee blaaie, vir dieselfde leser. Sien engelsBoeke.js. */
        /* Net so die kinder-INKLEURBOEKE: hulle woon op die kinderboekblad.
           Sien inkleurBoeke.js. */
        .filter(([id, d]) => !STATIC_IDS.has(id) && !UITGEHAAL.has(id) && d.title && !isEngels(d) && !isInkleur(d))
        .map(([id, d]) => {
          const isRG = id === 'rustelose-gedagtes' || (d.title || '').toLowerCase().includes('rustelose')
          return { id, color: '#EDE8F8', emoji: '📚', ...d, ...(isRG ? { badge: 'NUUT', isRG: true } : {}) }
        })
    ),
    // Static books with Firestore overrides for pdfUrl/coverUrl
    ...STATIC_BOOKS.map(b => {
      const ov = bookOverrides[b.id] || {}
      return { ...b, pdfUrl: ov.pdfUrl ?? b.pdfUrl ?? null, pdfUrlA4: ov.pdfUrlA4 ?? null, coverUrl: ov.coverUrl ?? null }
    }),
  ]

  // Omslae vir die Leesplanne-kaart — Bybel Maklik Gemaak, Rustelose Gedagtes, Dink Nuut
  const LP_PROMO_IDS = ['bybel-hulpbron', 'rustelose-gedagtes', 'dink-nuut-leef-nuut']
  const lpPromoCovers = LP_PROMO_IDS
    .map(id => {
      const ov = bookOverrides[id] || {}
      const st = BOOKS.find(b => b.id === id) || {}
      return ov.coverUrl || st.coverUrl || null
    })
    .filter(Boolean)

  /* Die som staan in src/data/eboekTotale.js sodat dit getoets kan word. Dit is
     die getal wat ons aan die wêreld wys, en dit het al een keer 'n fout gehad
     wat soos 'n feit gelyk het. */
  const { boeke: totalBooks, waarde: totalValue } =
    eboekTotale({ rgCount, liveCount, liveValue, vjDoen })
  const getalleGereed = totalBooks !== null

  /* Hou die laaste goeie paar, sodat 'n mens wat terugkom dadelik iets sien
     in plaas van 'n strepie wat dan 'n getal word. */
  useEffect(() => {
    if (!getalleGereed) return
    try { localStorage.setItem('eboekTotale', JSON.stringify({ b: totalBooks, w: totalValue })) } catch {}
  }, [getalleGereed, totalBooks, totalValue])

  const wysBoeke = totalBooks !== null ? totalBooks : gekasteTotale.b
  const wysWaarde = totalValue !== null ? totalValue : gekasteTotale.w

  return (
    <div className="meer">
      {/* Impact Header */}
      <div className="screen-header meer-header">
        <div className="meer-header-label">GRATIS HOOP-BIBLIOTEEK</div>
        <h1 className="meer-header-title">Elke e-boek is gratis</h1>
        <p className="meer-header-sub">Hoop behoort nie net beskikbaar te wees vir mense wat kan betaal nie.</p>
        <div className="meer-stats-row">
          <div className="meer-stat-box">
            <span className="meer-stat-num">{wysBoeke === null ? '—' : `${fmtNum(wysBoeke)}+`}</span>
            <span className="meer-stat-lbl">e-boeke afgelaai</span>
          </div>
          <div className="meer-stat-box">
            <span className="meer-stat-num">{wysWaarde === null ? '—' : `R${Math.floor(wysWaarde).toLocaleString('af-ZA')}+`}</span>
            <span className="meer-stat-lbl">se e-boeke gratis weggegee</span>
          </div>
        </div>
      </div>

      <div className="meer-body">
        {/* ── Die steun-kaart praat HIER oor e-boeke ──
         *
         * Dewald, 24 September 2026. Die gewone kaart begin by ONS kostes
         * ("stemboodskappe, app-kostes, advertensies"). Op die blad waar sy pas
         * iets gratis gekry het, is die eerlike sin 'n ander een: help die
         * VOLGENDE mens om dieselfde te kry.
         *
         * Die bewys is `wysWaarde` — dieselfde lewende getal as die banier
         * hierbo, nie 'n syfer wat iemand in die kaart getik het. Getik sou dit
         * binne 'n maand 'n leuen wees, en op sewe ander skerms ook. */}
        {/* ── "SE E-BOEKE", en nooit net "weggegee" nie ──
         *
         * Die eerste weergawe het gesê "R260 000+ reeds gratis weggegee".
         * Dewald: *"nie net R8000.... weggegee... eboeke weggegee."*
         *
         * Hy is reg, en dit is nie 'n woordkeuse nie — dit is 'n feit wat
         * verkeerd gelees kan word. Sonder "se e-boeke" lyk dit of hierdie
         * bediening 'n kwart miljoen rand KONTANT uitgedeel het. Dit is die
         * WAARDE van boeke wat weggegee is, en die sin moet dit sê. */}
        <DonationCard
          bewys={wysWaarde === null
            ? null
            : `R${Math.floor(wysWaarde).toLocaleString('af-ZA')}+ se e-boeke reeds gratis weggegee`}
          titel="Help die volgende persoon om ook gratis hoop te ontvang."
          teks="Jou bydrae help om die app, e-boeke en daaglikse boodskappe gratis te hou."
        />

        {/* ── VOLG JESUS staan nou onder Leesplanne ──
            Die kaart wat hier gestaan het, het op 31 Desember 2026 na
            Leesplanne geskuif (Dewald: "Verwyder die VOLG JESUS-kaart van die
            hoof-e-boekblad en plaas dit onder Leesplanne"). Daar staan net
            hierdie stil reël, met Leesplanne tikbaar — EEN keer, en net vir wie
            VOLG JESUS die afgelope vier weke gedoen het. Sien volgJesus52Skuif.js. */}
        {skuifNota && (
          <p className="vj-skuif-nota">
            VOLG JESUS is nou onder{' '}
            <button type="button" className="vj-skuif-skakel" onClick={() => setShowLeesplanne(true)}>
              Leesplanne.
            </button>
          </p>
        )}

        {/* ── Die hele Bybel in 365 dae ──
            Hier EN bo-aan Leesplanne (Dewald, 31 Desember 2026: "Dit moet
            nogsteeds onder eboeke wees en onder lees planne"). Dieselfde kaart,
            dieselfde gebeurtenis, een plan, een vordering. */}
        <div className="b365-kaart-meer">
          <Bybel365Kaart />
        </div>

        {/* ── Kinder promo card ── */}
        <div
          className="kinder-promo"
          role="button"
          tabIndex={0}
          onClick={() => setShowKinderBibloteek(true)}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setShowKinderBibloteek(true) }}
        >
          <div className="kinder-promo-row">
            <div className="kinder-promo-text">
              <span className="kinder-promo-badge">NUUT</span>
              <h2 className="kinder-promo-title">Vir klein kinders</h2>
              {/* Die slagreël ("Lees saam. Beweeg saam...") en die telling is op
                  12 September 2026 uitgehaal — Dewald: *"maak die kinder eboeke
                  kaart kleiner... verwyder die woorde."* Die kaart het vier
                  stukke teks gedra en soos die hoofsaak van die blad gelyk. Die
                  naam, een sin en die knoppie sê alles wat 'n mens moet weet om
                  te besluit of sy wil kyk. */}
              <p className="kinder-promo-subtitle">Gratis Afrikaanse Bybelprenteboeke vir kinders van 2–5 jaar.</p>
            </div>
            <div className="kinder-promo-covers" aria-hidden="true">
              {[KINDER_BOEKE[0], KINDER_BOEKE[3], KINDER_BOEKE[4]].map((b, i) => (
                <div key={i} className="kinder-promo-cover">
                  <img src={b.cover} alt="" />
                </div>
              ))}
            </div>
          </div>
          <button className="kinder-promo-btn" onClick={e => { e.stopPropagation(); setShowKinderBibloteek(true) }}>
            SIEN DIE KINDERBOEKE →
          </button>
        </div>

        {/* ── Leesplanne promo card ── */}
        <div
          className="lp-promo"
          role="button"
          tabIndex={0}
          onClick={() => setShowLeesplanne(true)}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setShowLeesplanne(true) }}
        >
          <div className="lp-promo-row">
            <div className="lp-promo-left">
              <h2 className="lp-promo-title">Leesplanne</h2>
              <p className="lp-promo-sub">Kort en langer Bybelse leesplanne wat jy dag vir dag kan volg. Almal gratis.</p>
            </div>
            {lpPromoCovers.length > 0 && (
              <div className="lp-promo-covers" aria-hidden="true">
                {lpPromoCovers.map((src, i) => (
                  <div key={i} className="lp-promo-cover">
                    <img src={src} alt="" loading="lazy" draggable="false" />
                  </div>
                ))}
              </div>
            )}
          </div>
          <button className="lp-promo-btn" onClick={e => { e.stopPropagation(); setShowLeesplanne(true) }}>
            SIEN PLANNE →
          </button>
        </div>

        {/* ── Speletjies ──

            Dewald het hierdie kaart TWEE keer laat verander, en albei kere was
            hy reg oor iets anders.

            Eers, 12 September 2026: *"die speletjies moet onder 'n kaart wees op
            eboek blad en as hulle die kaart kliek moet hulle die speletjies
            sien... net bokant al die eboeke. klein kaart baie mooi."* Dit het 'n
            KLEIN, stil kaart geword — 'n dun wassing, een ry, geen knoppie.

            Toe, met 'n skermkiekie van sy foon: *"speletjies se kaart moet soos
            die ander kaarte lyk.. met kleur en knopie wat sê, sien al die
            speletjies."*

            Hy is reg, en dit is nie 'n omkeer van die eerste besluit nie. Op sy
            foon, TUSSEN die Kinderboeke-kaart en die Leesplanne-kaart — albei
            vol kleur met 'n wit knoppie — het die stil weergawe nie soos 'n
            beskeie kaart gelyk nie. Dit het gelyk soos 'n kaart wat nog nie klaar
            is nie. Een vorm wat van al sy maats verskil, lees soos 'n fout, nie
            soos 'n keuse.

            Dieselfde vorm as `.lp-promo` dus: kleur, serif-titel, 'n reël wat sê
            wat dit is, en 'n volbreedte wit knoppie. Die PLEK bly waar dit was
            (direk bo die e-boeklys, laag genoeg dat die boeke die hoofsaak bly),
            en dit bly EEN kaart in plaas van 'n uitgestalde lys — dit is waar
            die "bysaak" werklik lê.

            Die kleur is GROEN, nie pers of oranje nie. Kinderboeke is warm en
            Leesplanne is pers; 'n derde kaart in een van daardie twee kleure sou
            soos 'n herhaling lees. Groen is ook Vredepad se eie kleur, en dit is
            die speletjie wat die meeste mense hier al gespeel het.

            Die drie teëls kom uit `SPELETJIES` in Speel.jsx — dieselfde ikone en
            dieselfde kleure as die speletjies self. Dit is nie net mooi nie: 'n
            kaart met sy eie versinde ikone sou van die speletjies af wegdryf die
            dag wanneer een bykom.

            Die `id` was die anker waarheen die "die speletjies het geskuif"-
            boodskap gerol het. Daardie boodskap is weg (1 Oktober 2026), maar
            die anker BLY: hy kos niks, en enigiets wat ooit weer hierheen moet
            rol — 'n skakel, 'n kennisgewing — het hom nodig. */}
        <div
          className="speel-promo"
          id="speletjies"
          role="button"
          tabIndex={0}
          onClick={() => setShowSpeletjies(true)}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setShowSpeletjies(true) }}
        >
          <div className="speel-promo-row">
            <div className="speel-promo-left">
              <h2 className="speel-promo-title">Speletjies</h2>
              {/* Die NAME, nie "drie gratis speletjies" nie. 'n Mens herken
                  Vredepad; sy herken nie 'n telling nie. */}
              {/* "werk sonder data" het hier gestaan en dit is uit. Die speletjies
                  SPEEL wel aflyn, maar die ranglyste kort netwerk — en 'n kaart
                  wat 'n belofte maak wat nie heeltemal waar is nie, is presies
                  die soort reël wat hierdie app nie mag dra nie. */}
              <p className="speel-promo-sub">Die Verlore Skaap, Bou Jou Paradys, Die Groot Ark, Bybel Escape, Verslaan die Reus, Vredepad, Bou die Ark en Vrugtefees. Almal gratis.</p>
            </div>
            <div className="speel-promo-teels" aria-hidden="true">
              {SPELETJIES.map(s => (
                <span key={s.id} className="speletjie-teel" style={{ background: s.tint }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke={s.stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    {s.ikoon}
                  </svg>
                </span>
              ))}
            </div>
          </div>
          <button className="speel-promo-btn" onClick={e => { e.stopPropagation(); setShowSpeletjies(true) }}>
            SIEN AL DIE SPELETJIES →
          </button>
        </div>

        {/* ── Engelse e-boeke & oudioboeke ──
         *
         * Dewald, 9 Oktober 2026: 'n aparte Engelse ingang (/english) wat hy met
         * Engelssprekendes kan deel sonder dat hulle eers deur die Afrikaanse app
         * hoef te gaan. Die kaart waai 'open-engels'; App.jsx maak die volskerm-
         * blad oop en stoot die pad /english by (deelbaar, terug-knoppie werk).
         *
         * Dewald, 10 Oktober 2026: dit staan nou ONDER die speletjies, net bo die
         * e-boeklys. Die kleur bly TEAL — nie pers (Leesplanne), warm
         * (Kinderboeke) of groen (Speletjies) nie, sodat dit nie soos 'n
         * herhaling van 'n ander kaart lees nie. */}
        <div
          className="eng-promo"
          role="button"
          tabIndex={0}
          onClick={() => window.dispatchEvent(new CustomEvent('open-engels'))}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') window.dispatchEvent(new CustomEvent('open-engels')) }}
        >
          <div className="eng-promo-row">
            <div className="eng-promo-left">
              <div className="eng-promo-flag">🌍 ENGLISH</div>
              <h2 className="eng-promo-title">English E-books</h2>
              <p className="eng-promo-sub">Free Christian books to read in English.</p>
            </div>
            <div className="eng-promo-icon" aria-hidden="true">📚</div>
          </div>
          <button
            className="eng-promo-btn"
            onClick={e => { e.stopPropagation(); window.dispatchEvent(new CustomEvent('open-engels')) }}
          >
            EXPLORE ENGLISH LIBRARY →
          </button>
        </div>

        {/* ── Die boeke in drie groepe: nuut, mees gewild, al die ander ──
            Dewald, 20 November 2026. Die reëls staan in eboekGroepe.js; elke
            boek wys presies een keer, dus bly elke #book-<id>-sprong werk. */}
        {(() => {
          const groepe = groepeerBoeke(BOOKS, topTel)
          /* 'n "NUUT"-baadjie (Rustelose Gedagtes dra een vas) mag net in die
             Nuut-groep staan — onder "Mees gewild" sou dit lieg. */
          const kaart = (b, telling, nuut = false) => (
            <div key={b.id} id={`book-${b.id}`}>
              <FreeBookCard
                book={!nuut && b.badge === 'NUUT' ? { ...b, badge: undefined } : b}
                claimed={!!claimedMap[b.id]}
                onClaim={() => setActiveBook(b)}
                onDeel={() => deelBoek(b)}
              />
            </div>
          )
          return (
            <>
              {groepe.nuut.length > 0 && (
                <div className="meer-section boeke-nuut">
                  <div className="section-header">
                    <h3 className="section-title">✨ Nuutste boeke</h3>
                    <span className="section-count">{BOOKS.length} boeke</span>
                  </div>
                  <div className="book-list">{groepe.nuut.map(b => kaart(b, undefined, true))}</div>
                </div>
              )}
              {groepe.gewild.length > 0 && (
                <div className="meer-section boeke-gewild">
                  <div className="section-header">
                    <h3 className="section-title">⭐ Mees gewild</h3>
                  </div>
                  <div className="book-list">{groepe.gewild.map(b => kaart(b, groepe.aantalVan(b.id)))}</div>
                </div>
              )}
              <div className="meer-section boeke-res">
                <div className="section-header">
                  <h3 className="section-title">📚 {groepe.nuut.length || groepe.gewild.length ? 'Al die ander e-boeke' : 'Al die e-boeke'}</h3>
                  {!groepe.nuut.length && <span className="section-count">{BOOKS.length} boeke</span>}
                </div>
                <div className="book-list">{groepe.res.map(b => kaart(b))}</div>
              </div>
            </>
          )
        })()}

        {/* ── "Kry ek kennisgewings?" ──

            Vir die mense vir wie ALLES reg lyk en wat steeds niks kry nie.
            Hulle sien geen merkie op Luister nie, want toestemming is daar en
            die intekening is daar — maar hulle token is by FCM dood en net die
            bediener weet dit. 'n Groen merkie op 'n skerm bewys niks; een egte
            boodskap wel.

            Dit staan HEEL ONDER, saam met die privaatheidsbeleid. Dewald:
            *"dit lyk stupid. dit pas nie... sit dit eder onder aan."* Hy is reg
            — dit is 'n diagnostiese ding tussen gratis boeke, en dit het soos 'n
            foutboodskap gelees op 'n blad wat oor geskenke gaan. Dit is nie
            versteek nie: wie dit nodig het, soek dit, en hierdie is die enigste
            skerm waar 'n mens tot heel onder rol. */}
        <div className="meer-section meer-onderaan">
          <div className="section-header">
            <h3 className="section-title">🔔 Kennisgewings</h3>
          </div>
          <p className="kg-toets-lyf">
            Kry jy nie elke oggend jou boodskap nie? Stuur vir jouself een nou,
            dan weet ons of hierdie foon ons kan hoor.
          </p>
          <ToetsKnoppie opToets={toetsKennisgewing} />
        </div>

        {/* ── Die privaatheidsbeleid ──
             Google Play se User Data-beleid vra dat die beleid op TWEE plekke
             staan: op die winkelblad EN binne die app self. Een van die twee is
             nie genoeg nie — dit is 'n gewone rede vir 'n afgekeurde aansoek.

             Dit staan hier onderaan die Meer-blad omdat dit die enigste skerm is
             waar 'n mens tot heel onder rol en waar 'n stil reël niks in die pad
             is nie. Dit is 'n gewone <a>, nie 'n roete in die app nie: die
             bladsy is 'n statiese HTML-lêer wat laai al sou die app se
             JavaScript val, en Google se keurders maak dit in 'n blaaier oop. */}
        <p className="meer-privaatheid">
          <a href="/privaatheid" target="_blank" rel="noopener noreferrer">Privaatheidsbeleid</a>
        </p>
      </div>

      {showKinderBibloteek && (
        <KinderBibloteek
          beginBoek={kinderBeginBoek}
          /* Die inkleurboeke kom uit DIESELFDE `books`-luisteraar as die e-boeke,
             en die gewone FreeBookModal hieronder (z-index 10000, bo die
             biblioteek se 9000) doen die e-posvorm en die aflaai. */
          inkleurBoeke={inkleurBoekeUit(bookOverrides)}
          opInkleur={b => setActiveBook(b)}
          onClose={() => { setShowKinderBibloteek(false); setKinderBeginBoek(null) }}
        />
      )}

      {showLeesplanne && (
        <LeesplanneLys onClose={() => setShowLeesplanne(false)} />
      )}

      {showSpeletjies && (
        <Speel onClose={() => setShowSpeletjies(false)} />
      )}

      {activeBook && (
        <FreeBookModal
          book={activeBook}
          installPrompt={installPrompt}
          isInstalled={isInstalled}
          onClose={() => {
            setClaimedMap(buildClaimedMap(bookOverrides))
            setActiveBook(null)
            // Refresh RG count in case they just downloaded it
            if (activeBook.isRG) fetchRgCount()
          }}
        />
      )}

      {/* Net wanneer die foon nie self kon deel nie — dan het die boodskap na
          die knipbord gegaan en die mens moet dit WEET. */}
      {deelKopie && (
        <div className="meer-deel-toast">Gekopieer! Plak dit in WhatsApp om te deel.</div>
      )}
    </div>
  )
}
