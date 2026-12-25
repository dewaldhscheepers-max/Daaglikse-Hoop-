import DonationCard from '../components/DonationCard'
import './Speel.css'

/* Die hele punt van hierdie blad is om die app in mense se hande te kry.
   Elke speletjie kry dus sy eie deel-knoppie. */
const APP = 'https://www.dewaldscheepers.com/go'

async function deelSpel(spel) {
  const teks = `${spel.titel} — ${spel.beskryf}\n\nGratis in Daaglikse Hoop.`
  try {
    if (navigator.share) { await navigator.share({ title: spel.titel, text: teks, url: APP }); return }
    await navigator.clipboard.writeText(`${teks}\n${APP}`)
    window.dispatchEvent(new CustomEvent('wys-kennis', { detail: 'Geskakel gekopieer' }))
  } catch { /* die speler het gekanselleer; dis nie 'n fout nie */ }
}

// Speletjies wat vrede help bou. Die Verlore Skaap staan boaan (Dewald, 25 Des 2026).
// Om een by te voeg: nog 'n inskrywing hier, en 'n luisteraar in App.jsx.
export const SPELETJIES = [
  /* Dewald, 25 Desember 2026: "Sit dit bo die ander speletjies." Die speletjie
     self woon in public/verlore-skaap/ (sien VerloreSkaap.jsx). */
  {
    id:      'verlore-skaap',
    event:   'open-verlore-skaap',
    titel:   '99+1 · Die Verlore Skaap',
    beskryf: '99 is veilig. Een het weggeraak. Draai die paadjies sodat die herder die verlore skaap kan vind.',
    merk:    'Speel nou',
    tint:    '#E6EFDF',
    stroke:  '#3E6B4F',
    ikoon: (
      <>
        <path d="M9 15.5c-1.7 0-2.8-1.2-2.8-2.6 0-.9.5-1.7 1.2-2.1.1-1.5 1.3-2.6 2.8-2.6.6-.8 1.6-1.3 2.6-1.3s2 .5 2.6 1.3c1.5 0 2.8 1.2 2.8 2.7.8.4 1.3 1.2 1.3 2 0 1.4-1.1 2.6-2.6 2.6Z"/>
        <ellipse cx="4.6" cy="10.6" rx="2.1" ry="1.7"/>
        <path d="M3.3 9.4 2 8.6M10 15.5v3.6M13 15.5v3.6M16 15.5v3.6"/>
      </>
    ),
  },
  /* Dewald, 25 Desember 2026: "Add nou die speletjie onder die skaap
     speletjie." Die speletjie woon in public/bou-jou-paradys/. */
  {
    id:      'bou-jou-paradys',
    event:   'open-bou-jou-paradys',
    titel:   'Bou Jou Paradys',
    beskryf: 'Oes groepe koring, druiwe, olywe, vye en granate, verdien waterdruppels en laat jou eie tuin weer blom.',
    merk:    'Speel nou',
    tint:    '#EEF0D8',
    stroke:  '#5A7A3A',
    ikoon: (
      <>
        <path d="M12 21v-8"/>
        <path d="M12 13c0-3.3-2.4-5.5-6-5.5 0 3.3 2.4 5.5 6 5.5Z"/>
        <path d="M12 11c0-3.6 2.6-6 6.5-6 0 3.6-2.6 6-6.5 6Z"/>
        <path d="M6 21h12"/>
      </>
    ),
  },
  /* Dewald, 25 Desember 2026: "Add die volgende speletjie." Die speletjie woon
     in public/groot-ark/. Nie dieselfde as Bou die Ark nie: hier red 'n mens
     die diere twee-twee. */
  {
    id:      'groot-ark',
    event:   'open-groot-ark',
    titel:   'Die Groot Ark',
    beskryf: 'Help die diere ontsnap, vind hulle maats en bring hulle twee-twee veilig na jou ark.',
    merk:    'Speel nou',
    tint:    '#E2EEF0',
    stroke:  '#2F6470',
    ikoon: (
      <>
        <path d="M12 3v10"/>
        <path d="M12 4l5 7h-5"/>
        <path d="M3 14h18l-2 4.5a2 2 0 0 1-1.8 1.2H6.8A2 2 0 0 1 5 18.5Z"/>
      </>
    ),
  },
  /* Dewald, 25 Desember 2026: "Add die volgende speletjie." Die speletjie woon
     in public/bybel-escape/: vyf kamers, vyftien raaisels, geen tydhouer. */
  {
    id:      'bybel-escape',
    event:   'open-bybel-escape',
    titel:   'Bybel Escape',
    beskryf: 'Verken vyf kamers, vind die leidrade en los die raaisels op om die Boek van Hoop te vind.',
    merk:    'Speel nou',
    tint:    '#F1E7D2',
    stroke:  '#8A6A33',
    ikoon: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2"/>
        <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
        <path d="M12 15v2"/>
      </>
    ),
  },
  /* Dewald, 25 Desember 2026: "Add die volgende speletjie." Die speletjie woon
     in public/verslaan-die-reus/: mik met die slingervel en tref die skilde
     (1 Samuel 17). */
  {
    id:      'verslaan-die-reus',
    event:   'open-verslaan-die-reus',
    titel:   'Verslaan die Reus',
    beskryf: 'Tik, mik en tref die skilde met Dawid se slingervel. Kan jy vandag jou rekord verbeter?',
    merk:    'Speel nou',
    tint:    '#EFE6CF',
    stroke:  '#7A5A2E',
    ikoon: (
      <>
        <path d="M6 20V12"/>
        <path d="M6 12L3 5"/>
        <path d="M6 12l3-7"/>
        <circle cx="16.5" cy="7.5" r="2.5"/>
        <path d="M13 11l-4 1"/>
      </>
    ),
  },
  {
    id:      'vredepad',
    event:   'open-vredepad',
    titel:   'Vredepad',
    beskryf: 'Stap die pad van vrede — versamel blomme, vermy die dorings, en verdien gratis boeke langs die pad.',
    merk:    'Speel nou',
    tint:    '#E8F1EA',
    stroke:  '#4A7C5E',
    ikoon: (
      <>
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
      </>
    ),
  },
  {
    id:      'bou-die-ark',
    event:   'open-bou-die-ark',
    titel:   'Bou die Ark',
    beskryf: 'Laat die planke sak en pak hulle netjies. Elke volle ry bou \'n stuk van die ark.',
    merk:    'Speel nou',
    tint:    '#F3EEE4',
    stroke:  '#9A7340',
    ikoon: (
      <>
        <path d="M3 14h18l-2.2 5.2a2 2 0 0 1-1.84 1.2H7.04a2 2 0 0 1-1.84-1.2Z"/>
        <path d="M5.5 14V9.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2V14"/>
        <path d="M9.5 7.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2.5"/>
      </>
    ),
  },
  {
    id:      'vrugtefees',
    event:   'open-vrugtefees',
    titel:   'Vrugtefees',
    beskryf: 'Pas die vrugte, bou groot kombinasies en kyk hoe ver jou oes kan groei.',
    merk:    'Speel nou',
    tint:    '#F5EDE0',
    stroke:  '#B4762F',
    ikoon: (
      <>
        <path d="M12 21c-4 0-7-3.2-7-7 0-3 2-5.4 4.2-6.2C10.4 7.3 11.2 6.2 12 4.6c.8 1.6 1.6 2.7 2.8 3.2C17 8.6 19 11 19 14c0 3.8-3 7-7 7Z"/>
        <path d="M12 4.6C11 3 9.5 2.4 8 3c.6 1.9 2.2 2.7 4 1.6Z"/>
        <path d="M9 13.5c1.6 1.8 4.4 1.8 6 0"/>
      </>
    ),
  },
]

/* Reels het Speel se oortjie gevat, en die speletjies woon nou agter EEN stil
   kaart op die e-boekblad.
 *
 * Dewald, 12 September 2026: *"die eboeke is die hoof ding nie die speletjies
 * nie. dis by saak. dit moet gladnie soos hoof goed lyk."*
 *
 * `onClose` maak hierdie skerm 'n oorleg — dieselfde vorm as LeesplanneLys en
 * KinderBibloteek, sodat dit voel soos die res van die app. Sonder `onClose`
 * bly dit die gewone skerm wat dit altyd was.
 *
 * Die DonationCard val binne die oorleg weg: die e-boekblad waarvandaan 'n mens
 * kom, dra reeds een, en twee skenkkaarte op een pad lees soos 'n tolhek. */
export default function Speel({ onClose }) {
  const oorleg = typeof onClose === 'function'

  function open(spel) {
    /* Maak die oorleg toe voor die speletjie oopgaan — anders staan hierdie
       blad agter 'n volskerm-speletjie en wag die mens se terug-knoppie op 'n
       skerm wat sy nie meer wou hê nie. */
    if (oorleg) onClose()
    window.dispatchEvent(new CustomEvent(spel.event))
  }

  const lyf = (
    <>
      <div className="speel-body">
        {SPELETJIES.map(spel => (
          /* Die kaart was een groot <button>. 'n Deel-knoppie kan nie binne
             'n knoppie sit nie, dus is die kaart nou 'n houer met twee
             knoppies langs mekaar. */
          <div key={spel.id} className="speel-kaart">
            <button className="speel-kaart-hoof" onClick={() => open(spel)}>
              <div className="speel-teel" style={{ background: spel.tint }}>
                <svg viewBox="0 0 24 24" fill="none" stroke={spel.stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  {spel.ikoon}
                </svg>
              </div>
              <div className="speel-info">
                <span className="speel-kaart-titel">{spel.titel}</span>
                <span className="speel-kaart-beskryf">{spel.beskryf}</span>
                <span className="speel-kaart-merk">{spel.merk} →</span>
              </div>
            </button>
            <button
              className="speel-deel"
              onClick={() => deelSpel(spel)}
              aria-label={`Deel ${spel.titel}`}
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                <line x1="8.6" y1="10.5" x2="15.4" y2="6.5" /><line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
              </svg>
              <span>Deel</span>
            </button>
          </div>
        ))}

        <p className="speel-binnekort">Meer speletjies is op pad.</p>

        {!oorleg && <DonationCard />}
      </div>
    </>
  )

  if (!oorleg) {
    return (
      <div className="speel">
        <div className="screen-header speel-header">
          <h1 className="speel-title">Speel</h1>
          <p className="speel-sub">
            Speletjies wat jou help om te ontspan en vrede te vind. Almal gratis.
          </p>
        </div>
        {lyf}
      </div>
    )
  }

  return (
    <div className="speel-oorleg">
      <div className="speel-oorleg-binne">
        <div className="speel-oorleg-kop">
          <button className="speel-terug" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Terug
          </button>
          <h1 className="speel-oorleg-titel">Speletjies</h1>
          <p className="speel-oorleg-sub">Almal gratis. Niks om af te laai nie.</p>
        </div>
        <div className="speel-oorleg-lyf">
          {lyf}
        </div>
      </div>
    </div>
  )
}
