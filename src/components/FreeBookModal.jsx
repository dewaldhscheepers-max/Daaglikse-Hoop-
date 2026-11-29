import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import './FreeBookModal.css'
import { laaiPdfAf, deelLeer, leesPdf, isInheemseApp, bestaanLeer } from '../data/inheemsBrug'
import { magDruk, kryAflaai, onthouAflaai, vergeetAflaai } from '../data/pdfAflaai'
import { kanSelfHaal, haalPdf, stoorInBlaaier } from '../data/pdfBlaaier'
/* Die app se eie PDF-leser — LUI, met pdf.js daarin: wie nooit 'n boek in die
   app oopmaak nie, laai dit nooit af nie. */
const PdfLeser = lazy(() => import('./PdfLeser'))

/* ── Die gratis-boek-venster ──
 *
 * Dit vang 'n e-pos, roep `/api/free-book-download` (wat die EEN gedeelde
 * teller `stats/ebooks_given` optel) en wys die aflaai-skakel.
 *
 * ── Twee tale, EEN vloei ──
 *
 * Dewald, 9 Oktober 2026: 'n Engelse e-boekblad vir Engelssprekendes. Hulle gaan
 * deur PRESIES dieselfde venster en dieselfde eindpunt — net die woorde skuif.
 * 'n Tweede venster met sy eie pad is 'n tweede plek wat stilweg agterbly die
 * dag wanneer die telling of die e-pos verander. Die `taal`-prop kies net die
 * string-tabel; die logika bly een. */
const WOORDE = {
  af: {
    installTitel: 'Installeer eers die app',
    installSub:   'Hierdie gratis e-boek is deel van die Daaglikse Hoop-app. Installeer die app sodat jy ook die stemnotas, gebedsmuur en gebede kan gebruik.',
    installKnop:  '📲 Installeer die app',
    installKlaar: '✅ App geïnstalleer!',
    installHoe:   'Hoe om te installeer:',
    installHoe2:  'Maak die blaaier se menu oop en kies',
    reedsApp:     'Ek het reeds die app →',
    vormTitel:    (t) => `Kry "${t}" gratis`,
    vormSub:      "Vul jou e-posadres in — ons stuur ook 'n kopie na jou e-pos.",
    epos:         'E-posadres',
    toestem:      'Ek sluit aan by die Daaglikse Hoop e-posgemeenskap en gee toestemming dat Dewald Scheepers vir my boodskappe van hoop, gratis hulpbronne en nuus mag stuur. Ek kan enige tyd uitteken.',
    foutEpos:     "Voer asb 'n geldige e-posadres in.",
    foutToestem:  'Gee asb toestemming om voort te gaan.',
    foutAlg:      'Iets het fout gegaan. Probeer asb weer.',
    stuur:        'Kry my gratis e-boek →',
    besig:        'Besig...',
    privaat:      '🔒 Jou besonderhede word veilig bewaar.',
    klaarTitel:   'Jou boek is gereed!',
    klaarSub:     "Ons het ook 'n kopie na jou e-pos gestuur.",
    /* Die knoppies sê wat hulle DOEN (Dewald: "Maak die knoppies sin").
       Ná die aflaai word die knoppie 'n boodskap met "Maak oop" en "Druk". */
    laaiEen:      '📥 Laai die boek af',
    laaiInkleur:  '📥 Laai af (A4)',
    laaiFoon:     '📱 Laai af vir my foon',
    laaiA4:       '🖨️ Laai af om te druk (A4)',
    gestoor:      (p) => `✅ Gestoor op jou foon in ${p}`,
    afgelaai:     '✅ Afgelaai',
    oopmaak:      '📖 Maak oop',
    weerAf:       '📥 Laai weer af',
    weg:          'Die boek is nie meer op jou foon nie. Laai dit weer af.',
    foonNaam:     'foon',
    druk:         '🖨️ Druk',
    drukWenk:     "By Druk: kies 'Print' in die lys wat oopmaak.",
    drukWenkBlaaier: 'By Druk: die boek maak in die blaaier oop — druk daar op 🖨️ of in die spyskaart (⋮).',
    afgelaaiBlaaier: '✅ Afgelaai — dit is in jou Downloads',
    leesFout:     "Ons kon nie die boek oopmaak nie. Dit is wel in Downloads gestoor.",
    leesFoutBlaaier: 'Ons kon nie die boek nou oopmaak nie. Kyk jou verbinding en probeer weer.',
    komBinnekort: 'Hierdie boek word binnekort beskikbaar. Kyk jou e-pos.',
    deel:         "🔗 Deel met 'n vriend",
    gekopieer:    '✓ Gekopieer!',
    deelMsg:      (t) => `Ek het sopas "${t}" gratis gekry op die Daaglikse Hoop app 🙏\n\nKry ook gratis Bybelse e-boeke:`,
    steunReel:    'Help sodat die volgende persoon ook gratis hoop kan ontvang:',
    maandeliks:   '💜 Maandelikse Vennoot',
    eenmalig:     '🙏 Eenmalige Bydrae',
    nieNou:       'Nie nou nie',
    sluit:        'Sluit',
  },
  en: {
    installTitel: 'Install the app first',
    installSub:   'This free e-book is part of the Daaglikse Hoop app. Install it so you can also use the voice notes, prayer wall and prayers.',
    installKnop:  '📲 Install the app',
    installKlaar: '✅ App installed!',
    installHoe:   'How to install:',
    installHoe2:  "Open your browser's menu and choose",
    reedsApp:     'I already have the app →',
    vormTitel:    (t) => `Get "${t}" free`,
    vormSub:      "Enter your email — we'll also send a copy to your inbox.",
    epos:         'Email address',
    toestem:      'I join the Daaglikse Hoop email community and give permission for Dewald Scheepers to send me messages of hope, free resources and news. I can unsubscribe at any time.',
    foutEpos:     'Please enter a valid email address.',
    foutToestem:  'Please give permission to continue.',
    foutAlg:      'Something went wrong. Please try again.',
    stuur:        'Get my free e-book →',
    besig:        'Working...',
    privaat:      '🔒 Your details are kept safe.',
    klaarTitel:   'Your book is ready!',
    klaarSub:     'We also sent a copy to your inbox.',
    laaiEen:      '📥 Download the book',
    laaiInkleur:  '📥 Download (A4)',
    laaiFoon:     '📱 Download for my phone',
    laaiA4:       '🖨️ Download to print (A4)',
    gestoor:      (p) => `✅ Saved on your phone in ${p}`,
    afgelaai:     '✅ Downloaded',
    oopmaak:      '📖 Open',
    weerAf:       '📥 Download again',
    weg:          'The book is no longer on your phone. Download it again.',
    foonNaam:     'phone',
    druk:         '🖨️ Print',
    drukWenk:     "For Print: choose 'Print' in the list that opens.",
    drukWenkBlaaier: 'For Print: the book opens in your browser — print there with 🖨️ or the menu (⋮).',
    afgelaaiBlaaier: '✅ Downloaded — it is in your Downloads',
    leesFout:     "We couldn't open the book. It is saved in Downloads.",
    leesFoutBlaaier: "We couldn't open the book right now. Check your connection and try again.",
    komBinnekort: 'This book is coming soon. Check your email.',
    deel:         '🔗 Share with a friend',
    gekopieer:    '✓ Copied!',
    deelMsg:      (t) => `I just got "${t}" free on the Daaglikse Hoop app 🙏\n\nGet free Christian e-books too:`,
    steunReel:    'Help the next person receive free hope too:',
    maandeliks:   '💜 Monthly Partner',
    eenmalig:     '🙏 Give once',
    nieNou:       'Not now',
    sluit:        'Close',
  },
}

export default function FreeBookModal({ book, onClose, installPrompt, isInstalled, taal = 'af' }) {
  const t = WOORDE[taal] || WOORDE.af
  const storageKey = `fb_claimed_${book.id}`

  const alreadyClaimed = localStorage.getItem(storageKey) === '1'
  const isStandalone   = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
  /* ── Niemand word eers gevra om te installeer nie ──
     Dit was 'n stap VOOR die e-posvorm: "Installeer eers die app". Eers het die
     Engelse blad dit verloor (Dewald: *"Moenie vir hulle vra om eers app te
     install nie"*), en toe die Afrikaanse een: *"everyone can download it. Only
     remove that popup... i still need them to give their email... dont change
     anything else."* Die e-posvorm bly presies soos dit was. Die
     installeer-stap se kode hieronder bly staan maar word nie meer bereik nie;
     moet dit nie weer aanskakel sonder dat Dewald dit vra nie. */
  const skipInstall    = true

  const [step,        setStep]        = useState(alreadyClaimed && book.pdfUrl ? 'success' : skipInstall ? 'form' : 'install')
  const [installDone, setInstallDone] = useState(false)
  const [email,       setEmail]       = useState('')
  const [consent,     setConsent]     = useState(false)
  const [busy,        setBusy]        = useState(false)
  const [error,       setError]       = useState('')
  const [result,      setResult]      = useState(alreadyClaimed && book.pdfUrl ? { pdfUrl: book.pdfUrl, pdfUrlA4: book.pdfUrlA4 || null, title: book.title } : null)
  const [shareToast,  setShareToast]  = useState(false)

  async function handleInstall() {
    if (!installPrompt) return
    try {
      installPrompt.prompt()
      const { outcome } = await installPrompt.userChoice
      if (outcome === 'accepted') {
        setInstallDone(true)
        setTimeout(() => setStep('form'), 900)
      }
    } catch {}
  }

  // Close on backdrop click
  function handleBackdropClick(e) {
    if (busy) return
    if (e.target === e.currentTarget) onClose()
  }

  async function handleSubmit() {
    const trimmedEmail = email.trim().toLowerCase()
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError(t.foutEpos)
      return
    }
    if (!consent) {
      setError(t.foutToestem)
      return
    }

    setBusy(true)
    setError('')
    try {
      const r = await fetch('/api/free-book-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, bookId: book.id, consent }),
      })
      const data = await r.json()
      if (!r.ok) {
        setError(data.error || t.foutAlg)
        return
      }
      localStorage.setItem(storageKey, '1')
      setResult(data)
      setStep('success')
    } catch {
      setError(t.foutAlg)
    } finally {
      setBusy(false)
    }
  }

  async function handleShare() {
    /* Engels deel die Engelse blad — die ontvanger moet by die BOEKE land. */
    const shareUrl = taal === 'en' ? 'https://www.dewaldscheepers.com/english' : 'https://www.dewaldscheepers.com/go'
    const msg = t.deelMsg(book.title)
    if (navigator.share) {
      try { await navigator.share({ text: msg, url: shareUrl }) } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(`${msg}\n${shareUrl}`)
        setShareToast(true)
        setTimeout(() => setShareToast(false), 2500)
      } catch {
        window.open(
          `https://wa.me/?text=${encodeURIComponent(`${msg}\n${shareUrl}`)}`,
          '_blank'
        )
      }
    }
  }

  const displayPdfUrl = result?.pdfUrl ?? book.pdfUrl
  /* 'n Boek kan 'n tweede, A4-weergawe dra (365 Dae van Hoop, November 2026).
     Dan is daar TWEE knoppies; sonder dit lyk die skerm presies soos altyd. */
  const displayA4     = result?.pdfUrlA4 ?? book.pdfUrlA4 ?? null
  const displayTitle  = result?.title  || book.title

  /* ── Aflaai, dan "📖 Maak oop" (en "🖨️ Druk" net vir A4) ──
     In die Android-APP laai die app self af na Downloads (`laaiPdfAf`); in 'n
     BLAAIER haal die bladsy die PDF en vra die blaaier om dit te stoor
     (pdfBlaaier.js). Albei kere word die knoppie daarna 'n boodskap met
     "📖 Maak oop" — die app se EIE leser (PdfLeser) — en, net vir 'n
     inkleurboek of 'n A4-weergawe, "🖨️ Druk" (`magDruk`, pdfAflaai.js).

     Die foon ONTHOU die aflaai (`onthouAflaai`): kom die mens môre terug, sê
     die venster dadelik "Maak oop" en nie weer "Laai af" nie. Misluk iets, doen
     die skakel presies wat hy altyd gedoen het — die PDF oopmaak. */
  const inApp = isInheemseApp()
  const [besig, setBesig] = useState(null)          // sleutel van die weergawe wat laai
  const [klaar, setKlaar] = useState(() => {        // { foon|a4: onthoude aflaai }
    const k = {}
    for (const s of ['foon', 'a4']) {
      const r = kryAflaai(book.id, s)
      if (r && (inApp ? !r.web : r.web)) k[s] = r
    }
    return k
  })
  const [leser, setLeser] = useState(null)          // { grepe, titel, uri, url, druk }
  const [leesFout, setLeesFout] = useState(false)
  /* Blaaier: mag die bladsy self die PDF lees? null = nog besig om te toets. */
  const [kanSelf, setKanSelf] = useState(null)
  /* Die kaart maak ALTYD eers hierdie venster oop, nooit reguit die leser nie.
     Dewald: *"wat gebeur as hulle hul download verloor."* Hier staan
     "📖 Maak oop" en "📥 Laai weer af" langs mekaar, dus is daar altyd 'n pad
     terug na die boek — ook as die lêer uit Downloads verdwyn het (en in 'n
     blaaier kan ons dit nie eens sien nie). */
  const [weg, setWeg] = useState(false)   // app: die weergawe ('foon'|'a4') wie se lêer weg is
  /* 'n OU boek: die venster het oopgemaak op 'n boek wat hierdie foon lankal
     gekry het (`fb_claimed_`), maar van voor die foon onthou het wat afgelaai
     is. Dewald: *"die ou boeke wat hul reeds afgelaai het moet ook sê maak
     oop."* Die knoppie sê dan "📖 Maak oop" en nie "Laai af" nie — in die app
     laai dit stil na Downloads (die leser lees van die foon af) en maak
     dadelik oop; in 'n blaaier maak dit net oop. */
  const ouBoek = useRef(alreadyClaimed).current

  /* App: staan die onthoude lêers nog op die foon? Anders vergeet. */
  useEffect(() => {
    if (!inApp) return
    let dood = false
    for (const [s, r] of Object.entries(klaar)) {
      bestaanLeer(r.path, r.directory).then(ok => {
        if (ok || dood) return
        vergeetAflaai(book.id, s)
        setKlaar(k => { const n = { ...k }; delete n[s]; return n })
      })
    }
    return () => { dood = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const isInkleur = book.soort === 'inkleur'
  const weergawes = displayPdfUrl ? [
    { sleutel: 'foon', url: displayPdfUrl, agter: '',
      etiket: displayA4 ? t.laaiFoon : isInkleur ? t.laaiInkleur : t.laaiEen },
    ...(displayA4 ? [{ sleutel: 'a4', url: displayA4, agter: '-A4', etiket: t.laaiA4 }] : []),
  ] : []

  /* Blaaier: toets een keer of ons self mag haal — VOOR iemand druk. */
  useEffect(() => {
    if (inApp || step !== 'success' || !displayPdfUrl) return
    let dood = false
    kanSelfHaal(displayPdfUrl).then(ok => { if (!dood) setKanSelf(ok) })
    return () => { dood = true }
  }, [inApp, step, displayPdfUrl])

  function onthou(w, r) {
    onthouAflaai(book.id, w.sleutel, r)
    setKlaar(k => ({ ...k, [w.sleutel]: r }))
  }

  function opPdf(e, w) {
    if (besig) { e.preventDefault(); return }
    setWeg(false); setLeesFout(false)
    const naam = `${displayTitle || 'daaglikse-hoop'}${w.agter}`
    if (inApp) {
      e.preventDefault()
      setBesig(w.sleutel)
      laaiPdfAf(w.url, naam)
        .then(r => {
          if (!r.ok) { window.location.href = w.url; return }
          onthou(w, r)
        })
        .finally(() => setBesig(null))
      return
    }
    /* Blaaier, en ons mag nie self haal nie: die <a> maak die PDF oop soos
       altyd. Dit tel steeds as afgelaai. */
    if (kanSelf !== true) { onthou(w, { web: true, self: false }); return }
    e.preventDefault()
    setBesig(w.sleutel)
    haalPdf(w.url)
      .then(grepe => { stoorInBlaaier(grepe, naam); onthou(w, { web: true, self: true }) })
      .catch(() => setLeesFout(true))
      .finally(() => setBesig(null))
  }

  /* "📖 Maak oop" op 'n OU boek wat nog geen aflaai-merkie het nie. */
  function maakOopNuut(e, w) {
    if (besig) { e.preventDefault(); return }
    setWeg(false); setLeesFout(false)
    const naam = `${displayTitle || 'daaglikse-hoop'}${w.agter}`
    if (inApp) {
      e.preventDefault()
      setBesig(w.sleutel)
      laaiPdfAf(w.url, naam)
        .then(r => {
          if (!r.ok) { window.location.href = w.url; return }
          onthou(w, r)
          return maakOop(null, w, r)
        })
        .finally(() => setBesig(null))
      return
    }
    /* Blaaier sonder self-haal: die <a> maak die PDF oop soos altyd. */
    onthou(w, { web: true, self: false })
    if (kanSelf !== true) return
    e.preventDefault()
    maakOop(null, w, null)
  }

  /* "📖 Maak oop". In die app van die foon af; in die blaaier uit die netwerk
     (of die laaste aflaai). Mag ons nie self haal nie, maak die <a> die PDF in
     die blaaier oop. */
  async function maakOop(e, w, r) {
    setLeesFout(false)
    const druk = magDruk(book, w.sleutel)
    setWeg(false)
    if (inApp) {
      if (e) e.preventDefault()
      try {
        const grepe = await leesPdf(r.path, r.directory)
        setLeser({ grepe, titel: displayTitle, uri: r.uri, url: w.url, druk, sleutel: w.sleutel })
      } catch {
        /* Die lêer is weg (uitgevee, of die foon het skoongemaak): vergeet die
           aflaai, dan staan "Laai af" weer daar — en sê dit. */
        vergeetAflaai(book.id, w.sleutel)
        setKlaar(k => { const n = { ...k }; delete n[w.sleutel]; return n })
        setWeg(w.sleutel)
      }
      return
    }
    if (kanSelf !== true) return
    if (e) e.preventDefault()
    setBesig(w.sleutel)
    try {
      const grepe = await haalPdf(w.url)
      setLeser({ grepe, titel: displayTitle, url: w.url, druk, sleutel: w.sleutel })
    } catch {
      setLeesFout(true)
    } finally {
      setBesig(null)
    }
  }

  function druk(r, url) {
    if (inApp) deelLeer(r.uri)
    else window.open(url, '_blank', 'noopener')
  }

  return (
    <div className="fb-backdrop" onClick={handleBackdropClick}>
      <div className="fb-modal" onClick={e => e.stopPropagation()}>
        <button className="fb-close" onClick={onClose} aria-label={t.sluit}>✕</button>

        {/* ── Install step ── */}
        {step === 'install' && (
          <>
            <div className="fb-book-cover" style={{ background: book.coverUrl ? 'transparent' : book.color }}>
              {book.coverUrl
                ? <img src={book.coverUrl} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }} />
                : <span style={{ fontSize: 36 }}>{book.emoji || '📚'}</span>}
            </div>
            <h2 className="fb-title">{t.installTitel}</h2>
            <p className="fb-sub">{t.installSub}</p>

            {installDone ? (
              <div className="fb-install-done">{t.installKlaar}</div>
            ) : installPrompt ? (
              <button className="fb-btn-primary" onClick={handleInstall}>{t.installKnop}</button>
            ) : (
              <div className="fb-ios-tip">
                <strong>{t.installHoe}</strong><br />
                {t.installHoe2} <em>"Add to Home Screen"</em> / <em>"Install app"</em>.
              </div>
            )}

            <button className="fb-btn-skip" onClick={() => setStep('form')}>{t.reedsApp}</button>
          </>
        )}

        {/* ── Form step ── */}
        {step === 'form' && (
          <>
            <div className="fb-book-cover" style={{ background: book.coverUrl ? 'transparent' : book.color }}>
              {book.coverUrl
                ? <img src={book.coverUrl} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }} />
                : <span style={{ fontSize: 36 }}>{book.emoji || '📚'}</span>}
            </div>

            <h2 className="fb-title">{t.vormTitel(book.title)}</h2>
            <p className="fb-sub">{t.vormSub}</p>

            <label className="fb-label">{t.epos}</label>
            <input
              className="fb-input"
              type="email"
              placeholder={taal === 'en' ? 'name@email.com' : 'naam@epos.com'}
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              autoFocus
            />

            <label className="fb-consent">
              <input
                type="checkbox"
                checked={consent}
                onChange={e => { setConsent(e.target.checked); setError('') }}
              />
              <span>{t.toestem}</span>
            </label>

            {error && <p className="fb-error">{error}</p>}

            <button className="fb-btn-primary" onClick={handleSubmit} disabled={busy}>
              {busy ? t.besig : t.stuur}
            </button>

            <p className="fb-privacy">{t.privaat}</p>
          </>
        )}

        {/* ── Success step ── */}
        {step === 'success' && (
          <>
            <div className="fb-success-icon">🎁</div>
            <h2 className="fb-title">{t.klaarTitel}</h2>
            <p className="fb-sub">{t.klaarSub}</p>

            {weergawes.length > 0 ? (
              <div className="fb-weergawes" style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
                {weergawes.map(w => {
                  const r = klaar[w.sleutel]
                  const magD = magDruk(book, w.sleutel)
                  if (r) return (
                    <div key={w.sleutel} className={`fb-pdf-klaar fb-klaar-${w.sleutel}`} style={{ textAlign: 'center' }}>
                      <p className="fb-sub" style={{ margin: '0 0 8px' }}>
                        {inApp
                          ? (r.gestoor ? t.gestoor(r.plek) : t.afgelaai)
                          : (r.self ? t.afgelaaiBlaaier : t.afgelaai)}
                        {displayA4 ? ` (${w.sleutel === 'a4' ? 'A4' : t.foonNaam})` : ''}
                      </p>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <a href={w.url} target="_blank" rel="noopener noreferrer"
                           className="fb-btn-primary fb-oopmaak"
                           style={{ flex: 1, textDecoration: 'none', textAlign: 'center' }}
                           onClick={e => maakOop(e, w, r)}>
                          {besig === w.sleutel ? t.besig : t.oopmaak}
                        </a>
                        {magD && (
                          <a href={w.url} target="_blank" rel="noopener noreferrer"
                             className="fb-btn-primary fb-druk"
                             style={{ flex: 1, textDecoration: 'none', textAlign: 'center' }}
                             onClick={e => { if (inApp) { e.preventDefault(); deelLeer(r.uri) } }}>
                            {t.druk}
                          </a>
                        )}
                      </div>
                      <a href={w.url} target="_blank" rel="noopener noreferrer"
                         className="fb-weer-af"
                         onClick={e => opPdf(e, w)}>
                        {t.weerAf}
                      </a>
                    </div>
                  )
                  return (
                    <a key={w.sleutel} href={w.url} target="_blank" rel="noopener noreferrer"
                       onClick={e => (ouBoek && weg !== w.sleutel ? maakOopNuut(e, w) : opPdf(e, w))}
                       className={`fb-btn-primary fb-weergawe-${w.sleutel}${ouBoek ? ' fb-oopmaak-ou' : ''}`}
                       style={{ textDecoration: 'none', textAlign: 'center' }}>
                      {besig === w.sleutel ? t.besig
                        : weg === w.sleutel ? t.weerAf
                        : ouBoek ? (displayA4 ? `${t.oopmaak} (${w.sleutel === 'a4' ? 'A4' : t.foonNaam})` : t.oopmaak)
                        : w.etiket}
                    </a>
                  )
                })}
                {weergawes.some(w => klaar[w.sleutel] && magDruk(book, w.sleutel)) &&
                  <p className="fb-privacy fb-druk-wenk" style={{ margin: 0 }}>{inApp ? t.drukWenk : t.drukWenkBlaaier}</p>}
                {weg && <p className="fb-error" style={{ margin: 0 }}>{t.weg}</p>}
                {leesFout && <p className="fb-error" style={{ margin: 0 }}>{inApp ? t.leesFout : t.leesFoutBlaaier}</p>}
              </div>
            ) : (
              <p className="fb-sub">{t.komBinnekort}</p>
            )}

            {leser && (
              <Suspense fallback={null}>
                <PdfLeser grepe={leser.grepe} titel={leser.titel} taal={taal}
                          onClose={() => setLeser(null)}
                          opDruk={leser.druk ? () => druk(leser, leser.url) : undefined}
                          onthou={{ boekId: book.id, sleutel: leser.sleutel }} />
              </Suspense>
            )}

            <button className="fb-btn-share" onClick={handleShare}>
              {shareToast ? t.gekopieer : t.deel}
            </button>

            <div className="fb-donate-block">
              <p>{t.steunReel}</p>
              <div className="fb-donate-row">
                <button
                  className="fb-btn-monthly"
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('open-hoop-vennoot'))
                    onClose()
                  }}
                >
                  {t.maandeliks}
                </button>
                <button
                  className="fb-btn-once"
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('open-donation'))
                    onClose()
                  }}
                >
                  {t.eenmalig}
                </button>
              </div>
            </div>

            <button className="fb-btn-skip" onClick={onClose}>{t.nieNou}</button>
          </>
        )}
      </div>
    </div>
  )
}
