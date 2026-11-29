/* ────────────────────────────────────────────────────────────
   "Terwyl jy wag" — die blok wat iemand kry ná hy geskryf het.

   Een video as daar een is, drie stemnotas, en een gratis e-boek. In
   daardie volgorde, en met opset:

   · Die video is die naaste ding aan 'n antwoord.
   · Die stemnotas is Dewald se eie stem. Vir iemand wat pas sy hart
     neergesit het, is dit die sterkste ding in die hele app — en dit is
     klaar daar, honderde van hulle.
   · Die e-boek staan laaste en klein. Iemand wat pas geskryf het dat hy nie
     meer wil lewe nie, moet nie 'n boekrak in die gesig kry nie.

   Die stemnotas speel HIER, met 'n gewone speler. Ons stuur hom nie na
   Luister toe nie: hy is besig met iets, en 'n mens wat weggestuur word,
   kom nie terug nie.

   DIT LOOP OP EEN PLEK: die skerm direk na 'n indiening. Dit was 'n rukkie
   ook op die muur, en Dewald het dit reguit gestop — die muur is sy
   antwoorde, nie 'n plek waar die res van die app ingedra word nie. Dit is
   "terwyl jy wag", en 'n mens wag net nadat hy geskryf het.

   Geen prys, nooit. Net gratis boeke kom hier.
   ──────────────────────────────────────────────────────────── */

import { useState, useEffect } from 'react'
import { haalNotas, notasVir, haalBoeke, boekMetPdf } from '../data/sorgWag'
import { hoopVir } from '../data/sorgVideos'
import SorgVideo from './SorgVideo'
import './SorgWag.css'
import { usePdfInApp } from './usePdfInApp'

export default function SorgWag({ onderwerp = 'ander', videoData = null }) {
  /* In die Android-app: Downloads + die app se eie leser, nie die blaaier nie. */
  const pdf = usePdfInApp()
  const [notas, setNotas] = useState(null)
  const [boeke, setBoeke] = useState(null)

  useEffect(() => {
    let lewendig = true
    haalNotas().then(n => { if (lewendig) setNotas(n) })
    haalBoeke().then(b => { if (lewendig) setBoeke(b) })
    return () => { lewendig = false }
  }, [])

  const hoop = videoData ? hoopVir(onderwerp, videoData) : null
  const video = hoop && hoop.video
  const gekies = notasVir(onderwerp, notas || [], 3)
  const boek = boekMetPdf(onderwerp, boeke)

  /* Niks om te wys nie — dan wys ons niks. 'n Leë kop met 'n belofte is
     erger as stilte. */
  if (!video && !gekies.length && !boek) return null

  return (
    <div className="sw">
      <p className="sw-kop">Terwyl jy wag</p>

      {video && <SorgVideo video={video} />}

      {gekies.length > 0 && (
        <div className="sw-notas">
          <p className="sw-onder-kop">Luister na Dewald</p>
          {gekies.map(n => (
            <div key={n.id} className="sw-nota">
              <p className="sw-nota-titel">{n.title}</p>
              {n.scripture && <p className="sw-nota-vers">{n.scripture}</p>}
              {/* "metadata", nie "none" nie. Met "none" weet die blaaier nie hoe
                  lank die opname is nie en die speler wys 0:00 / 0:00 — dit lyk
                  stukkend en 'n mens druk dit nie. Dieselfde fout as op die
                  antwoord se speler. */}
              <audio className="sw-speler" controls preload="metadata" src={n.audioUrl}>
                Jou blaaier kan nie hierdie opname speel nie.
              </audio>
            </div>
          ))}
        </div>
      )}

      {/* ── Die e-boek ──

          Dit maak die boek HIER oop, net soos die stemnotas hier speel.
          Voorheen het dit die mens na die boekeblad gestuur; Dewald het dit
          gestop en hy is reg. Iemand wat pas sy hart neergesit het en dan na
          'n boekrak gestuur word, kom nie terug nie.

          Geen e-posvorm, geen "kry gratis"-stap. Die boek is gratis; hy druk
          en hy het dit. */}
      {boek && (
        <div className="sw-boek-blok">
          <p className="sw-onder-kop">Lees ook</p>
          <a
            className="sw-boek"
            href={boek.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => pdf.opKlik(e, boek.pdfUrl, boek.title, boek.id)}
          >
            <span className="sw-boek-ikoon" aria-hidden="true">{boek.emoji || '📖'}</span>
            <span className="sw-boek-teks">
              <span className="sw-boek-titel">{boek.title}</span>
              <span className="sw-boek-fyn">{pdf.besig ? 'Besig…' : 'Maak oop en laai af — gratis'}</span>
            </span>
          </a>
        </div>
      )}
      {pdf.element}
    </div>
  )
}
