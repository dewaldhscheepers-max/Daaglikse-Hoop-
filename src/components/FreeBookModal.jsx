import { useState, lazy, Suspense } from 'react'
import './FreeBookModal.css'
import { laaiPdfAf, deelLeer, leesPdf, isInheemseApp } from '../data/inheemsBrug'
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
    foonNaam:     'foon',
    druk:         '🖨️ Druk',
    drukWenk:     "By Druk: kies 'Print' in die lys wat oopmaak.",
    leesFout:     "Ons kon nie die boek oopmaak nie. Dit is wel in Downloads gestoor.",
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
    foonNaam:     'phone',
    druk:         '🖨️ Print',
    drukWenk:     "For Print: choose 'Print' in the list that opens.",
    leesFout:     "We couldn't open the book. It is saved in Downloads.",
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

  /* ── In die Android-APP: aflaai na Downloads, dan "Maak oop" en "Druk" ──
     'n PDF-skakel gaan nie na die blaaier nie: die app laai self af
     (`laaiPdfAf`), en die knoppie word 'n boodskap met twee knoppies —
     "📖 Maak oop" wys die boek in die app se EIE leser (PdfLeser), "🖨️ Druk"
     maak die foon se venster oop waar 'Print' staan. Misluk die aflaai, maak
     die skakel oop soos altyd. Buite die app doen die <a> sy gewone werk. */
  const [besig, setBesig] = useState(null)          // sleutel van die weergawe wat laai
  const [klaar, setKlaar] = useState({})            // { foon|a4: { gestoor, plek, uri, path, directory } }
  const [leser, setLeser] = useState(null)          // { grepe, titel, uri }
  const [leesFout, setLeesFout] = useState(false)

  function opPdf(e, w) {
    if (!isInheemseApp()) return
    e.preventDefault()
    if (besig) return
    setBesig(w.sleutel)
    laaiPdfAf(w.url, `${displayTitle || 'daaglikse-hoop'}${w.agter}`)
      .then(r => {
        if (!r.ok) { window.location.href = w.url; return }
        setKlaar(k => ({ ...k, [w.sleutel]: r }))
      })
      .finally(() => setBesig(null))
  }

  async function maakOop(r) {
    setLeesFout(false)
    try {
      const grepe = await leesPdf(r.path, r.directory)
      setLeser({ grepe, titel: displayTitle, uri: r.uri })
    } catch {
      setLeesFout(true)
    }
  }

  const isInkleur = book.soort === 'inkleur'
  const weergawes = displayPdfUrl ? [
    { sleutel: 'foon', url: displayPdfUrl, agter: '',
      etiket: displayA4 ? t.laaiFoon : isInkleur ? t.laaiInkleur : t.laaiEen },
    ...(displayA4 ? [{ sleutel: 'a4', url: displayA4, agter: '-A4', etiket: t.laaiA4 }] : []),
  ] : []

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
                  if (r) return (
                    <div key={w.sleutel} className="fb-pdf-klaar" style={{ textAlign: 'center' }}>
                      <p className="fb-sub" style={{ margin: '0 0 8px' }}>
                        {r.gestoor ? t.gestoor(r.plek) : t.afgelaai}
                        {displayA4 ? ` (${w.sleutel === 'a4' ? 'A4' : t.foonNaam})` : ''}
                      </p>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button className="fb-btn-primary" style={{ flex: 1 }} onClick={() => maakOop(r)}>{t.oopmaak}</button>
                        <button className="fb-btn-primary" style={{ flex: 1 }} onClick={() => deelLeer(r.uri)}>{t.druk}</button>
                      </div>
                    </div>
                  )
                  return (
                    <a key={w.sleutel} href={w.url} target="_blank" rel="noopener noreferrer"
                       onClick={e => opPdf(e, w)}
                       className={`fb-btn-primary fb-weergawe-${w.sleutel}`}
                       style={{ textDecoration: 'none', textAlign: 'center' }}>
                      {besig === w.sleutel ? t.besig : w.etiket}
                    </a>
                  )
                })}
                {Object.keys(klaar).length > 0 && <p className="fb-privacy" style={{ margin: 0 }}>{t.drukWenk}</p>}
                {leesFout && <p className="fb-error" style={{ margin: 0 }}>{t.leesFout}</p>}
              </div>
            ) : (
              <p className="fb-sub">{t.komBinnekort}</p>
            )}

            {leser && (
              <Suspense fallback={null}>
                <PdfLeser grepe={leser.grepe} titel={leser.titel} taal={taal}
                          onClose={() => setLeser(null)} opDruk={() => deelLeer(leser.uri)} />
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
