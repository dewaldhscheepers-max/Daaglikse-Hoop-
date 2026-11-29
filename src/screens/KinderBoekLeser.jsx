import { useState, useEffect, useRef, useCallback } from 'react'
import './KinderBoekLeser.css'
import { kinderBoekSkakel } from '../data/kinderBoekSkakel'
import { sinskas } from '../data/inkleurBoeke'

export default function KinderBoekLeser({ book, onClose }) {
  const [currentPage, setCurrentPage]       = useState(0)
  const [showResume, setShowResume]         = useState(false)
  const [resumePage, setResumePage]         = useState(0)
  const [showCompletion, setShowCompletion] = useState(false)
  const [audioPlaying, setAudioPlaying]     = useState(false)
  const scrollRef          = useRef(null)
  const lastScrolledPage   = useRef(0)
  const audioRef           = useRef(null)

  const totalPages = book.pages.length

  /* "Gly jou vinger" — tot die mens een keer self vorentoe gegaan het, op
     enige toestel. Daarna nooit weer nie (dieselfde vorm as Reels se wenk). */
  const [swiepGesien, setSwiepGesien] = useState(() => {
    try { return localStorage.getItem('kb_swiep_gesien') === '1' } catch { return false }
  })
  useEffect(() => {
    if (currentPage > 0 && !swiepGesien) {
      setSwiepGesien(true)
      try { localStorage.setItem('kb_swiep_gesien', '1') } catch {}
    }
  }, [currentPage, swiepGesien])

  // ── On mount: count read once per book per device ──
  useEffect(() => {
    const countKey = `kb_counted_${book.id}`
    if (!localStorage.getItem(countKey)) {
      fetch('/api/kinder-boek-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: book.id }),
      }).then(() => localStorage.setItem(countKey, '1')).catch(() => {})
    }
  }, [book.id])

  // ── On mount: check for saved page ──
  useEffect(() => {
    const saved = parseInt(localStorage.getItem(`kb_page_${book.id}`) || '0', 10)
    if (!isNaN(saved) && saved > 0 && saved < totalPages) {
      setResumePage(saved)
      setShowResume(true)
    }
  }, [book.id, totalPages])

  // ── Persist current page ──
  useEffect(() => {
    localStorage.setItem(`kb_page_${book.id}`, String(currentPage))
  }, [currentPage, book.id])

  // Completion is triggered by user action (tapping forward on last page), not auto-timer

  // ── Stop audio on unmount ──
  useEffect(() => {
    return () => { if (audioRef.current) audioRef.current.pause() }
  }, [])

  function toggleAudio() {
    const a = audioRef.current
    if (!a) return
    if (audioPlaying) { a.pause() } else { a.play().catch(() => {}) }
  }

  // ── Scroll helpers ──
  const scrollToPage = useCallback((page, instant = false) => {
    const el = scrollRef.current
    if (!el) return
    if (instant) {
      el.scrollLeft = page * window.innerWidth
    } else {
      el.scrollTo({ left: page * window.innerWidth, behavior: 'smooth' })
    }
  }, [])

  function handleScroll() {
    const el = scrollRef.current
    if (!el) return
    const page = Math.round(el.scrollLeft / window.innerWidth)
    if (page !== lastScrolledPage.current) {
      lastScrolledPage.current = page
      setCurrentPage(page)
    }
  }

  function goBack() {
    if (currentPage > 0) scrollToPage(currentPage - 1)
  }

  function goForward() {
    if (currentPage < totalPages - 1) scrollToPage(currentPage + 1)
    else setShowCompletion(true)
  }

  // ── Tap-zone click navigation (left 35% / right 35%) ──
  function handleScrollAreaClick(e) {
    const w = window.innerWidth
    const x = e.clientX
    if (x < w * 0.35)      goBack()
    else if (x > w * 0.65) goForward()
    // Middle 30% does nothing
  }

  // ── Resume handlers ──
  function handleResumeContinue() {
    scrollToPage(resumePage, true)
    setShowResume(false)
  }

  function handleResumeRestart() {
    localStorage.setItem(`kb_page_${book.id}`, '0')
    setShowResume(false)
  }

  // ── Share ──
  async function handleShare() {
    const url  = kinderBoekSkakel(book.id)
    const text = `Hierdie gratis Bybelse prenteboek is gemaak vir klein hartjies. Lees dit saam met jou kind:`
    if (navigator.share) {
      try { await navigator.share({ title: book.title, text: `${text}\n${url}`, url }) } catch {}
    } else {
      try { await navigator.clipboard.writeText(`${text}\n${url}`) } catch {}
    }
  }

  // ── Completion actions ──
  function handleReadAgain() {
    setShowCompletion(false)
    scrollToPage(0, true)
    localStorage.setItem(`kb_page_${book.id}`, '0')
  }

  function handleDonation() {
    window.dispatchEvent(new CustomEvent('open-donation'))
  }

  return (
    <div className="kbl-reader">

      {/* ── Hidden audio element ── */}
      {book.audioUrl && (
        <audio
          ref={audioRef}
          src={book.audioUrl}
          onPlay={() => setAudioPlaying(true)}
          onPause={() => setAudioPlaying(false)}
          onEnded={() => setAudioPlaying(false)}
        />
      )}

      {/* ── Horizontal scroll strip ── */}
      <div
        ref={scrollRef}
        className="kbl-scroll"
        onScroll={handleScroll}
        onClick={handleScrollAreaClick}
      >
        {book.pages.map((src, i) => (
          <div key={i} className="kbl-page">
            <img
              src={src}
              alt={`${book.title} — bladsy ${i + 1}`}
              className="kbl-page-img"
              onError={e => {
                e.currentTarget.style.display = 'none'
                const fb = e.currentTarget.nextElementSibling
                if (fb) fb.style.display = 'flex'
              }}
            />
            {/* Colored fallback shown when image is missing */}
            <div className="kbl-page-fallback" />

          </div>
        ))}
      </div>

      {/* ── Top controls ── */}
      <div className="kbl-controls">
        <button className="kbl-ctrl-btn" onClick={onClose} aria-label="Terug na kinderboeke">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <span className="kbl-kop-titel">{sinskas(book.title)}</span>

        {book.audioUrl && (
          <button
            className={`kbl-ctrl-btn kbl-audio-btn${audioPlaying ? ' kbl-audio-playing' : ''}`}
            onClick={toggleAudio}
            aria-label={audioPlaying ? 'Stop stemopname' : 'Speel stemopname'}
          >
            {audioPlaying ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <polygon points="5,3 19,12 5,21" />
              </svg>
            )}
          </button>
        )}

        <button className="kbl-ctrl-btn" onClick={handleShare} aria-label="Deel hierdie boek">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="5"  r="3" />
            <circle cx="6"  cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59"  y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51"  x2="8.59"  y2="10.49" />
          </svg>
        </button>
      </div>

      {/* ── Die onderste strook: ONDER die prent, nooit daaroor nie ──
          Dewald, 29 November 2026: die pyltjies het die prent bedek, en die
          "Vir die grootmens"-reël het oor die voorblad se titel gestaan. Albei
          woon nou hier. Die pyltjies bly: 'n ouma met 'n 2-jarige op die skoot
          druk eerder as om te swiep. */}
      <div className="kbl-voet">
        <div className="kbl-voet-ry">
          <button
            className="kbl-arrow"
            onClick={goBack}
            disabled={currentPage === 0}
            aria-label="Vorige bladsy"
          >
            ‹
          </button>
          <span className="kbl-page-indicator">{currentPage + 1} van {totalPages}</span>
          <button
            className={`kbl-arrow${currentPage === totalPages - 1 ? ' kbl-arrow-last' : ''}`}
            onClick={goForward}
            aria-label={currentPage === totalPages - 1 ? 'Klaar' : 'Volgende bladsy'}
          >
            {currentPage === totalPages - 1 ? '✓' : '›'}
          </button>
        </div>
        <div className="kbl-voet-teks">
          {!swiepGesien ? (
            <span className="kbl-swiep">
              <span className="kbl-swiep-hand" aria-hidden="true">👆</span>
              Gly jou vinger na links vir die volgende prent
            </span>
          ) : currentPage === 0 ? (
            <span><b className="kbl-parent-tip-label">Vir die grootmens:</b> Lees die sin. Doen die aksie saam. Herhaal daarna die waarheid.</span>
          ) : null}
        </div>
      </div>

      {/* ── Resume prompt ── */}
      {showResume && (
        <div className="kbl-overlay">
          <div className="kbl-resume-card">
            <div className="kbl-resume-icon">📖</div>
            <h3 className="kbl-resume-title">Welkom terug!</h3>
            <p className="kbl-resume-msg">
              Jy was by bladsy {resumePage + 1} van {totalPages}.<br />
              Wil jy aangaan waar jy opgehou het?
            </p>
            <button className="kbl-btn-primary" onClick={handleResumeContinue}>
              Gaan aan
            </button>
            <button className="kbl-btn-ghost" onClick={handleResumeRestart}>
              Begin weer
            </button>
          </div>
        </div>
      )}

      {/* ── Completion overlay ── */}
      {showCompletion && (
        <div className="kbl-overlay kbl-overlay-dark">
          <div className="kbl-completion-card">
            <div className="kbl-completion-icon">🦁</div>
            <h2 className="kbl-completion-title">Julle het die boek klaar gelees!</h2>
            <p className="kbl-completion-msg">
              Lees dit weer, deel dit met 'n ander ouer, of help ons om nog gratis kinderboeke te maak.
            </p>
            <div className="kbl-completion-actions">
              <button className="kbl-btn-primary" onClick={handleShare}>
                Deel hierdie boek
              </button>
              <button className="kbl-btn-secondary" onClick={handleReadAgain}>
                Lees weer
              </button>
              <button className="kbl-btn-secondary" onClick={() => window.dispatchEvent(new CustomEvent('open-hoop-vennoot'))}>
                💜 Maandelikse Hoopdraer
              </button>
              <button className="kbl-btn-secondary" onClick={handleDonation}>
                🙏 Eenmalige bydrae
              </button>
              <button className="kbl-btn-ghost" onClick={onClose}>
                Terug na kinderboeke
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
