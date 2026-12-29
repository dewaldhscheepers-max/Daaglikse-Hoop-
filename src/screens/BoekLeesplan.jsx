/* Een skerm vir al die e-boeke se leesplanne.
 *
 * Die 14 ou planne het elkeen 'n eie skerm (Toksies.jsx, Grense.jsx ...), en
 * hulle is nie aangeraak nie. Hierdie 13 deel hierdie een: wat 'n plan IS,
 * staan in src/data/boekPlanne.js, en die teks onder public/leesplanne/.
 *
 * Dieselfde vorm en klasse as die ander planne (DaeVanVrede.css), sodat 'n
 * mens wat een plan ken, almal ken. Wat bykom, het Dewald se pakket gevra:
 *
 *  - op ENIGE dag begin — elke dag in die lys is 'n knoppie, en 365 Dae van
 *    Hoop het 'n "Vandag se oordenking"-knoppie, maar geen verpligte datum;
 *  - die teks GROTER maak (A− / A+), en die foon onthou dit;
 *  - terug en vorentoe tussen dae, sonder om eers na die lys te gaan;
 *  - die BLADSY waar sy is (`lastDay`) staan apart van die dae wat sy GELEES
 *    het (`completed`). Dag 200 oopmaak merk niks as gelees nie.
 *
 * Die indeks (titels) laai wanneer die plan oopmaak; 'n dag se teks laai in
 * stukke van 31 dae (`deelPad`). Die diensketter hou wat een keer gelaai is
 * (sw.js), dus lees 'n mens 'n dag wat sy al oopgemaak het, ook sonder
 * internet. */
import { useState, useEffect, useRef } from 'react'
import './DaeVanVrede.css'
import './BybelMaklikGemaak.css'
import './BoekLeesplan.css'
import { sharePlan } from '../shareUtil'
import {
  kryPlan, sleutels, deelPad, deelVan, paragrawe, blokke, gebedeAsPlan,
  voortgaanDag, dagVanJaar, GROOTTES, grootteVan,
} from '../data/boekPlanne'
import { ontleedSkrif, skrifOpskrif } from '../data/skrifVerwysing'

/* Die deel-skakel vir 'n dag se gedagte: die installeerpad, soos oral. */
const DEEL_URL = 'https://www.dewaldscheepers.com/go'

const indeksKas = new Map()
const deelKas   = new Map()

async function haalJson(pad) {
  const r = await fetch(pad)
  if (!r.ok) throw new Error(String(r.status))
  return r.json()
}

/* Bid Nou se indeks en teks kom albei uit /gebede.json. */
async function laaiIndeks(plan) {
  if (indeksKas.has(plan.id)) return indeksKas.get(plan.id)
  let indeks
  if (plan.bron === 'gebede') {
    const g = gebedeAsPlan(await haalJson('/gebede.json'))
    indeks = { dae: g.indeks }
    deelKas.set(`${plan.id}:alles`, g.dae)
  } else {
    indeks = await haalJson(`/leesplanne/${plan.id}.json`)
  }
  indeksKas.set(plan.id, indeks)
  return indeks
}

async function laaiDag(plan, dag) {
  if (plan.bron === 'gebede') {
    if (!deelKas.has(`${plan.id}:alles`)) await laaiIndeks(plan)
    return deelKas.get(`${plan.id}:alles`).find(d => d.dag === dag) || null
  }
  const sleutel = `${plan.id}:${deelVan(dag)}`
  if (!deelKas.has(sleutel)) deelKas.set(sleutel, await haalJson(deelPad(plan.id, dag)))
  return deelKas.get(sleutel).find(d => d.dag === dag) || null
}

function lees(sleutel, terug) {
  try { const v = localStorage.getItem(sleutel); return v == null ? terug : JSON.parse(v) } catch { return terug }
}
function skryf(sleutel, waarde) {
  try { localStorage.setItem(sleutel, JSON.stringify(waarde)) } catch { /* privaat modus */ }
  /* Die leesplan-lys staan agter hierdie skerm en moet sy kaart bywerk. */
  window.dispatchEvent(new Event('leesplan-vordering'))
}

/* Vandag volgens SA-tyd, sodat "vandag se oordenking" om middernag skuif. */
function vandagSA() {
  const s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg' }).format(new Date())
  const [j, m, d] = s.split('-').map(Number)
  return { j, m, d }
}

const MAANDE = ['Januarie', 'Februarie', 'Maart', 'April', 'Mei', 'Junie', 'Julie', 'Augustus', 'September', 'Oktober', 'November', 'Desember']

const KLAS = { heading: 'bp-kop', quote: 'bp-aanhaling', emphasis: 'bp-kern' }

function Stukke({ p }) {
  return p.stukke.map((s, j) => s.tel
    ? <a key={j} className="bp-tel" href={s.tel}>{s.teks}</a>
    : s.kursief ? <em key={j}>{s.teks}</em>
    : <span key={j}>{s.teks}</span>)
}

/* `stye` (net Jesus en die oorlog om jou geestesgesondheid) merk opskrifte,
   aanhalings en kernsinne; 'urgent' + 'helpline' word een noodblok. */
function Teks({ teks, grootte, koppe, stye, kursief }) {
  return blokke(paragrawe(teks, koppe, stye, kursief)).map((b, i) => {
    if (b.soort === 'nood') return (
      <div key={i} className="bp-nood" role="note">
        {b.dele.map((p, j) => <p key={j} style={{ fontSize: grootte }}><Stukke p={p} /></p>)}
      </div>
    )
    const p = b.p
    const klas = p.kop ? 'bp-kop' : KLAS[p.styl]
    return (
      <p key={i} className={klas} style={p.kop ? undefined : { fontSize: grootte }}>
        <Stukke p={p} />
      </p>
    )
  })
}

/* Hulp in 'n krisis. Die nommer staan as TEKS, ook waar 'n toestel nie kan
   bel nie, en die skakel is 'n gewone tel:-adres wat die bouskrif gekeur het. */
function Krisis({ k, kort }) {
  if (!k) return null
  return (
    <div className={`bp-krisis${kort ? ' bp-krisis-kort' : ''}`} role="note">
      <div className="bp-krisis-kop">Hulp in ’n krisis</div>
      {!kort && <p>{k.boodskap}</p>}
      <p>{k.etiket}: <a className="bp-tel" href={k.tel}>{k.nommer}</a></p>
    </div>
  )
}

function Lys({ lyne, grootte }) {
  return lyne.map((t, i) => <p key={i} style={grootte ? { fontSize: grootte } : undefined}>{t}</p>)
}

const Pyl = ({ links }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
    <polyline points={links ? '15 18 9 12 15 6' : '9 18 15 12 9 6'} />
  </svg>
)

const DeelIkoon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
    <polyline points="16 6 12 2 8 6"/>
    <line x1="12" y1="2" x2="12" y2="15"/>
  </svg>
)

export default function BoekLeesplan({ planId, onClose }) {
  const plan = kryPlan(planId)
  const s    = sleutels(planId)
  const [indeks, setIndeks]       = useState(() => indeksKas.get(planId) || null)
  const [laaiFout, setLaaiFout]   = useState(false)
  const [view, setView]           = useState('lys')
  const [dagNr, setDagNr]         = useState(null)
  const [dag, setDag]             = useState(null)
  const [dagFout, setDagFout]     = useState(false)
  const [completed, setCompleted] = useState(() => lees(s.completedKey, []))
  const [lastDay, setLastDay]     = useState(() => parseInt(lees(s.lastDayKey, 0), 10) || null)
  const [grootte, setGrootte]     = useState(() => grootteVan(lees('bp_lettergrootte', plan?.grootte ?? 0)))
  const [poging, setPoging]       = useState(0)
  const bodyRef = useRef(null)

  useEffect(() => {
    if (!plan || indeks) return
    let lewe = true
    setLaaiFout(false)
    laaiIndeks(plan).then(i => { if (lewe) setIndeks(i) }).catch(() => { if (lewe) setLaaiFout(true) })
    return () => { lewe = false }
  }, [planId, poging])

  useEffect(() => {
    if (view !== 'dag' || !dagNr || !plan) return
    let lewe = true
    setDag(null); setDagFout(false)
    laaiDag(plan, dagNr).then(d => { if (lewe) { setDag(d); if (!d) setDagFout(true) } })
      .catch(() => { if (lewe) setDagFout(true) })
    return () => { lewe = false }
  }, [view, dagNr, poging])

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0
  }, [view, dagNr])

  if (!plan) return null
  const total = plan.total
  const voort = voortgaanDag(lastDay, completed, total)
  const allesKlaar = completed.length >= total

  function openDag(n) {
    if (!localStorage.getItem(s.countKey)) {
      try { localStorage.setItem(s.countKey, '1') } catch {}
      fetch('/api/kinder-boek-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: plan.boekId }),
      }).catch(() => {})
    }
    setDagNr(n)
    setLastDay(n)
    skryf(s.lastDayKey, n)
    setView('dag')
  }

  function merkGelees() {
    if (completed.includes(dagNr)) return
    const next = [...completed, dagNr].sort((a, b) => a - b)
    setCompleted(next)
    skryf(s.completedKey, next)
    if (next.length >= total) setView('klaar')
  }

  function verander(stap) {
    const g = Math.max(0, Math.min(GROOTTES.length - 1, grootte + stap))
    setGrootte(g)
    skryf('bp_lettergrootte', g)
  }

  function deel() {
    sharePlan(plan.titel, `${plan.titel} — ${total} dae\n\nLees dit gratis op Daaglikse Hoop:`)
  }

  /* Die dag se eie gedagte (`deel`), met die skrywer, die reeks en die dag. */
  function deelGedagte() {
    const t = indeks?.dae?.[dagNr - 1]?.titel
    const wie = indeks?.skrywer ? `— ${indeks.skrywer}, ` : ''
    sharePlan(plan.titel,
      `“${dag.deel}”\n\n${wie}${plan.titel} · Dag ${dagNr}${t ? `: ${t}` : ''}\n\nLees die hele leesplan gratis op Daaglikse Hoop:`,
      DEEL_URL)
  }

  /* Die app se EIE Bybel (die GAB), bo-op hierdie skerm — sien BoekLeesplan.css. */
  function leesInBybel(ref) {
    const sk = ontleedSkrif(ref)
    if (!sk) return
    window.dispatchEvent(new CustomEvent('open-bybel', {
      detail: { boek: sk.boek, hoofstuk: sk.hoofstuk, vers: sk.vers, versTot: sk.versTot },
    }))
  }

  const kop = (titel, terug) => (
    <div className="dvv-header">
      <button className="dvv-back" onClick={terug}><Pyl links />Terug</button>
      <span className="dvv-header-title">{titel}</span>
      <button className="dvv-header-share" onClick={deel} aria-label="Deel"><DeelIkoon /></button>
      <button className="dvv-header-close" onClick={onClose} aria-label="Maak toe">✕</button>
    </div>
  )

  /* ── Die lys ── */
  if (view === 'lys') {
    const dae = indeks?.dae || []
    const metMaande = dae.some(d => d.maand)
    const groepe = []
    for (const d of dae) {
      const naam = metMaande ? d.maand : null
      if (!groepe.length || groepe[groepe.length - 1].naam !== naam) groepe.push({ naam, dae: [] })
      groepe[groepe.length - 1].dae.push(d)
    }
    const v = metMaande ? vandagSA() : null
    const vandag = v ? dagVanJaar(v.j, v.m, v.d) : null

    return (
      <div className="dvv-overlay bp">
        <div className="dvv-screen">
          {kop(plan.titel, onClose)}
          <div className="dvv-list-body" ref={bodyRef}>
            <div className="bmg-intro">
              {indeks?.subtitel && <div className="bp-subtitel">{indeks.subtitel}</div>}
              {plan.slot === 'klaar' && indeks?.skrywer && <div className="bp-skrywer">deur {indeks.skrywer}</div>}
              <div className="bmg-intro-sub">{plan.desc}</div>
              <div className="dvv-opening-progress">
                <div className="dvv-progress-bar">
                  <div className="dvv-progress-fill" style={{ width: `${(completed.length / total) * 100}%` }} />
                </div>
                <span className="dvv-progress-label">{completed.length} van {total} dae gelees</span>
              </div>
            </div>

            {voort && (
              <button className="dvv-continue-card" onClick={() => openDag(voort)}>
                Gaan voort by Dag {voort} →
              </button>
            )}
            {!voort && !lastDay && (
              <button className="dvv-continue-card" onClick={() => openDag(1)}>
                Begin by Dag 1 →
              </button>
            )}
            {vandag && (
              <button className="bp-vandag" onClick={() => openDag(vandag)}>
                Vandag se oordenking · {v.d} {MAANDE[v.m - 1]} (Dag {vandag})
              </button>
            )}
            {allesKlaar && (
              <div className="bp-klaar-reel">Jy het al {total} dae gelees. Kies enige dag om weer te lees.</div>
            )}

            {allesKlaar && plan.slot === 'klaar' && indeks?.slot && (
              <section className="dvv-section bp-slot">
                <h3 className="dvv-section-title">Ná die {total} dae</h3>
                <div className="dvv-section-body bp-teks"><Lys lyne={indeks.slot} /></div>
              </section>
            )}
            {indeks?.inleiding && (
              <section className="dvv-section bp-vir-jou">
                <h3 className="dvv-section-title">{plan.inleidingKop || 'Vir jou'}</h3>
                <div className="dvv-section-body bp-teks"><Lys lyne={indeks.inleiding} /></div>
              </section>
            )}
            <Krisis k={indeks?.krisis} />

            {laaiFout ? (
              <div className="bp-fout">
                <p>Ons kon nie die plan laai nie. Kyk of jy internet het.</p>
                <button className="dvv-secondary-btn" onClick={() => setPoging(p => p + 1)}>Probeer weer</button>
              </div>
            ) : !indeks ? (
              <div className="bp-laai">Die dae word gelaai…</div>
            ) : groepe.map((g, gi) => (
              <div key={gi} className="dvv-sleutel-group">
                {g.naam && <div className="dvv-sleutel-label">{g.naam}</div>}
                {g.dae.map(d => {
                  const done = completed.includes(d.dag)
                  return (
                    <button key={d.dag} className={`dvv-dag-row${done ? ' dvv-dag-done' : ''}`} onClick={() => openDag(d.dag)}>
                      <div className={`dvv-dag-num${done ? ' dvv-dag-num-done' : ''}`}>{done ? '✓' : d.dag}</div>
                      <div className="dvv-dag-info">
                        <span className="dvv-dag-title">Dag {d.dag}: {d.titel}</span>
                        {d.ref && <span className="dvv-dag-ref bp-ref-klein">{d.ref}</span>}
                      </div>
                      <span className="bp-pyl"><Pyl /></span>
                    </button>
                  )
                })}
              </div>
            ))}
            {indeks?.erkenning && <p className="bp-erkenning">{indeks.erkenning}</p>}
            <div style={{ height: 32 }} />
          </div>
        </div>
      </div>
    )
  }

  /* ── Een dag ── */
  if (view === 'dag') {
    const i    = indeks?.dae?.[dagNr - 1]
    const done = completed.includes(dagNr)
    const px   = GROOTTES[grootte]
    return (
      <div className="dvv-overlay bp">
        <div className="dvv-screen">
          {kop(`Dag ${dagNr} van ${total}`, () => setView('lys'))}
          <div className="dvv-day-body" ref={bodyRef}>
            <div className="bp-grootte" role="group" aria-label="Teksgrootte">
              <button onClick={() => verander(-1)} disabled={grootte === 0} aria-label="Kleiner teks">A−</button>
              <button onClick={() => verander(1)} disabled={grootte === GROOTTES.length - 1} aria-label="Groter teks">A+</button>
            </div>

            <div className="bmg-day-header">
              {i?.maand && <div className="bp-maand">{i.maand}{i.tema ? ` · ${i.tema}` : ''}</div>}
              <h2 className="bmg-day-title">{i?.titel}</h2>
              {i?.ref && !dag?.lees && <div className="bmg-lees-badge">📖 {i.ref}</div>}
            </div>

            {dag?.lees && (
              <div className="bp-lees" role="group" aria-label="Lees in die Bybel">
                {dag.lees.map(ref => (
                  <button key={ref} className="bp-lees-knop" onClick={() => leesInBybel(ref)}>📖 {skrifOpskrif(ref)}</button>
                ))}
              </div>
            )}

            {plan.krisisDae?.includes(dagNr) && <Krisis k={indeks?.krisis} kort />}

            {dagFout ? (
              <div className="bp-fout">
                <p>Ons kon nie hierdie dag laai nie. Kyk of jy internet het.</p>
                <button className="dvv-secondary-btn" onClick={() => setPoging(p => p + 1)}>Probeer weer</button>
              </div>
            ) : !dag ? (
              <div className="bp-laai">Een oomblik…</div>
            ) : (
              <>
                {dag.inhoud && (
                  <section className="dvv-section">
                    <div className="dvv-section-body bp-teks"><Teks teks={dag.inhoud} grootte={px} koppe={dag.koppe} stye={dag.stye} kursief={dag.kursief} /></div>
                  </section>
                )}
                {dag.vraag && (
                  <section className="dvv-section dvv-joernaal">
                    <h3 className="dvv-section-title">Dink hieroor</h3>
                    <div className="dvv-section-body bp-teks"><Teks teks={dag.vraag} grootte={px} /></div>
                  </section>
                )}
                {dag.gebed && (
                  <section className={`dvv-section${dag.inhoud ? ' dvv-gebed' : ''}`}>
                    {dag.inhoud && <h3 className="dvv-section-title">{dag.gebedKop || (dag.bidSaam ? 'My gebed vir jou' : 'Gebed')}</h3>}
                    <div className="dvv-section-body bp-teks bp-gebed"><Teks teks={dag.gebed} grootte={px} /></div>
                  </section>
                )}
                {dag.bidSaam && (
                  <section className="dvv-section dvv-gebed bp-bid-saam">
                    <h3 className="dvv-section-title">Bid saam</h3>
                    <div className="dvv-section-body bp-teks bp-gebed"><Teks teks={dag.bidSaam} grootte={px} /></div>
                  </section>
                )}
                {dag.deel && (
                  <section className="dvv-section bp-deel">
                    <h3 className="dvv-section-title">Deel hierdie gedagte</h3>
                    <p className="bp-deel-sin" style={{ fontSize: px }}>“{dag.deel}”</p>
                    <button className="dvv-secondary-btn bp-deel-knop" onClick={deelGedagte}><DeelIkoon /> Deel met iemand</button>
                  </section>
                )}
                {dagNr === total && indeks?.slot && plan.slot !== 'klaar' && (
                  <section className="dvv-section bp-slot">
                    <h3 className="dvv-section-title">Ná die {total} dae</h3>
                    <div className="dvv-section-body bp-teks"><Lys lyne={indeks.slot} grootte={px} /></div>
                  </section>
                )}

                <button className={`dvv-primary-btn dvv-done-btn${done ? ' bp-gedoen' : ''}`} onClick={merkGelees} disabled={done}>
                  {done ? '✓ Gelees' : '✓ Ek het hierdie dag gelees'}
                </button>
              </>
            )}

            <div className="bp-stap">
              <button className="dvv-secondary-btn" disabled={dagNr <= 1} onClick={() => openDag(dagNr - 1)}>← Dag {Math.max(1, dagNr - 1)}</button>
              <button className="dvv-secondary-btn" disabled={dagNr >= total} onClick={() => openDag(dagNr + 1)}>Dag {Math.min(total, dagNr + 1)} →</button>
            </div>
            <button className="bp-na-lys" onClick={() => setView('lys')}>Sien al die dae</button>
            {indeks?.erkenning && <p className="bp-erkenning">{indeks.erkenning}</p>}
            <div style={{ height: 32 }} />
          </div>
        </div>
      </div>
    )
  }

  /* ── Klaar ── */
  return (
    <div className="dvv-overlay bp">
      <div className="dvv-screen" ref={bodyRef}>
        <button className="dvv-overlay-close" onClick={onClose} aria-label="Maak toe">✕</button>
        <div className="dvv-closing">
          <div className="dvv-closing-icon">🕊️</div>
          <h1 className="dvv-closing-title">Jy het al {total} dae gelees</h1>
          {plan.slot === 'klaar' && indeks?.slot
            ? <div className="bp-slot-klaar"><Lys lyne={indeks.slot} /></div>
            : <p className="dvv-closing-body">{plan.titel} — dag vir dag, tot by die einde. Mag wat jy gelees het, in jou bly werk.</p>}
          <button className="dvv-primary-btn" onClick={deel}>Deel die plan met iemand</button>
          <button className="dvv-secondary-btn" onClick={() => setView('lys')}>Gaan terug na die daglys</button>
        </div>
      </div>
    </div>
  )
}
