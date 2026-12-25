/* ── 🎧 Oudioboeke in die admin ──
 *
 * Dewald, 25 Desember 2026: *"Ek keur elke boek se skoongemaakte teks goed
 * voordat klank gegenereer word. Maak hierdie proses so eenvoudig moontlik."*
 *
 * Een kaart per Afrikaanse e-boek, met wat AANDAG nodig het bo-aan. Elke kaart
 * het EEN groot knoppie vir die volgende stap:
 *
 *   Wag          → "Lees die PDF"     (die bediener maak die teks skoon)
 *   Kontrole     → lees die teks, maak dalk reg, kies die stem → "Keur goed"
 *   Goedgekeur   → wag vir die stem (die werkstroom maak die klank)
 *   Gereed       → luister, en maak een hoofstuk oor as iets nie reg klink nie
 *
 * Niks hier maak KLANK nie en niks kos geld nie. Die koste-skatting is net 'n
 * skatting; die werklike prys word bevestig voordat iets in grootmaat gemaak
 * word.
 */
import { useEffect, useMemo, useState } from 'react'
import { STATUS, KOSTE_AANNAME } from '../data/luisterboeke'
import { SOORTE } from '../data/luisterTeks'
import { STEMME, kosteVir, minuteVir } from '../data/luisterUitspraak'
import './LuisterAdmin.css'

const rand = n => 'R' + Math.round(n).toLocaleString('af-ZA')
const getal = n => Number(n || 0).toLocaleString('af-ZA')
function tyd(min) {
  if (min < 60) return `${min} min`
  const u = Math.floor(min / 60), m = min % 60
  return m ? `${u} u ${m} min` : `${u} u`
}

/* Die teks in die skryfkassie: paragrawe met 'n leë reël tussen, en 'n kop
   begin met "# ". So eenvoudig as wat dit kan wees op 'n foon. */
const naKassie = paragrawe => paragrawe.map(p => (p.kop ? '# ' : '') + p.teks).join('\n\n')
const uitKassie = teks => String(teks).split(/\n\s*\n/).map(s => s.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean)
  .map(s => /^#\s+/.test(s) ? { teks: s.replace(/^#\s+/, ''), kop: true } : { teks: s })

export default function LuisterAdmin({ geheim }) {
  const [boeke, setBoeke] = useState(null)
  const [fout, setFout] = useState('')
  const [besig, setBesig] = useState('')          // boek-id wat verwerk word
  const [oop, setOop] = useState('')              // boek-id wat oopgevou is
  const [tellers, setTellers] = useState(null)

  async function pos(liggaam) {
    const r = await fetch('/api/luisterboeke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim || '' },
      body: JSON.stringify(liggaam),
    })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) { const e = new Error(d.fout || `Fout ${r.status}`); e.data = d; throw e }
    return d
  }

  async function laai() {
    setFout('')
    try { setBoeke((await pos({ doen: 'lys' })).boeke) }
    catch (e) { setFout(e.message) }
  }
  useEffect(() => { laai() }, [])   // eslint-disable-line react-hooks/exhaustive-deps

  function vervang(id, rekord) {
    setBoeke(lys => lys.map(b => b.id === id ? { ...b, status: rekord.status, nuwePdf: false, rekord } : b))
  }

  async function verwerk(id) {
    setBesig(id); setFout('')
    try {
      const d = await pos({ doen: 'verwerk', id })
      if (d.rekord) { vervang(id, d.rekord); setOop(id) }
      else await laai()
    } catch (e) { setFout(e.message) }
    setBesig('')
  }

  const opsom = useMemo(() => {
    if (!boeke) return null
    let karakters = 0, bekend = 0
    for (const b of boeke) if (b.rekord && b.rekord.karakters) { karakters += b.rekord.karakters; bekend++ }
    const perBoek = bekend ? karakters / bekend : 0
    const geskat = karakters + perBoek * (boeke.length - bekend)
    const tel = s => boeke.filter(b => b.status === s).length
    return { totaal: boeke.length, bekend, geskat, kontrole: tel('kontrole'), gereed: tel('gereed'), wag: tel('wag'), misluk: tel('misluk') }
  }, [boeke])

  return (
    <div className="lba">
      <div className="lba-kop">
        <h2>🎧 Oudioboeke</h2>
        <p>Elke Afrikaanse e-boek word 'n oudioboek. <b>Jy keur die teks goed</b> voordat die stem iets lees — niks word gemaak sonder jou nie.</p>
        <ol className="lba-stappe">
          <li><b>Lees die PDF.</b> Die app haal die teks uit en vee bladsynommers, kopiereg en ander gemors uit.</li>
          <li><b>Kyk na die teks.</b> Tik op 'n hoofstuk om dit te lees. Maak reg wat verkeerd is.</li>
          <li><b>Keur goed.</b> Dan maak die stem die klank, en die boek verskyn in die app.</li>
        </ol>
      </div>

      {opsom && (
        <div className="lba-som">
          <div><b>{opsom.totaal}</b><span>boeke</span></div>
          <div><b>{opsom.kontrole}</b><span>wag vir jou</span></div>
          <div><b>{opsom.gereed}</b><span>gereed</span></div>
        </div>
      )}
      {opsom && opsom.bekend > 0 && (() => {
        const k = kosteVir(opsom.geskat, KOSTE_AANNAME)
        return (
          <p className="lba-koste">
            Al {opsom.totaal} boeke saam: sowat <b>{tyd(minuteVir(opsom.geskat))}</b> klank, en sowat <b>{rand(k.rand)}</b> om een keer te maak
            {opsom.bekend < opsom.totaal ? ` (geskat uit die ${opsom.bekend} wat al gelees is)` : ''}.
            <small> Aanname: ${KOSTE_AANNAME.dollarPerMiljoen} per miljoen karakters en R{KOSTE_AANNAME.randPerDollar.toFixed(2).replace('.', ',')} per dollar. Die werklike prys word bevestig voordat iets gemaak word.</small>
          </p>
        )
      })()}

      {fout && <p className="lba-fout">{fout}</p>}
      {!boeke && !fout && <p className="lba-wenk">Laai die boeke…</p>}
      {boeke && boeke.length === 0 && <p className="lba-wenk">Daar is nog geen Afrikaanse e-boek met 'n PDF nie.</p>}

      <ul className="lba-lys">
        {(boeke || []).map(b => (
          <BoekKaart key={b.id} boek={b} oop={oop === b.id} besig={besig === b.id} enigeBesig={!!besig}
            onOop={() => setOop(oop === b.id ? '' : b.id)} onVerwerk={() => verwerk(b.id)}
            pos={pos} onRekord={r => vervang(b.id, r)} />
        ))}
      </ul>

      <section className="lba-tel">
        <h3>📊 Hoeveel keer is geluister?</h3>
        <p className="lba-wenk">Een luister is een foon wat 'n boek vyf minute lank gespeel het — een keer per boek. Dit is <b>apart</b> van die e-boek-aflaaie en word nie by daardie teller getel nie.</p>
        <button className="lba-tweede" onClick={async () => { try { setTellers((await pos({ doen: 'tellers' })).tellers) } catch (e) { setTellers({ fout: e.message }) } }}>
          {tellers ? '↻ Haal weer' : 'Wys die getalle'}
        </button>
        {tellers && tellers.fout && <p className="lba-fout">{tellers.fout}</p>}
        {tellers && !tellers.fout && (
          <ul className="lba-tellys">
            <li><span>Altesaam</span><b>{getal(tellers.luister)}</b></li>
            {(boeke || []).filter(b => tellers['boek_' + b.id.replace(/-/g, '_')]).map(b => (
              <li key={b.id}><span>{b.titel}</span><b>{getal(tellers['boek_' + b.id.replace(/-/g, '_')])}</b></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function StatusPil({ status }) {
  const s = STATUS[status] || STATUS.wag
  return <span className={`lba-pil lba-${s.kleur}`}>{s.naam}</span>
}

function BoekKaart({ boek, oop, besig, enigeBesig, onOop, onVerwerk, pos, onRekord }) {
  const r = boek.rekord
  const status = boek.status
  const koste = r && r.karakters ? kosteVir(r.karakters, KOSTE_AANNAME) : null
  return (
    <li className={`lba-boek ${oop ? 'oop' : ''}`} data-boek={boek.id}>
      <button className="lba-boek-kop" onClick={onOop} aria-expanded={oop}>
        <span className="lba-titel">{boek.titel}</span>
        <StatusPil status={besig ? 'verwerk' : status} />
      </button>
      <div className="lba-reel">
        {r && r.hoofstukke && r.hoofstukke.length > 0 && <span>{r.hoofstukke.length} hoofstukke · {getal(r.woorde && r.woorde.behou)} woorde{koste ? ` · ${tyd(minuteVir(r.karakters))} · sowat ${rand(koste.rand)}` : ''}</span>}
        {boek.betaal && <span className="lba-betaal">Betaalde boek</span>}
        {boek.nuwePdf && <span className="lba-nuut">Nuwe PDF opgelaai</span>}
      </div>

      {besig && <p className="lba-besig">Besig om die PDF te lees en skoon te maak… 'n Groot boek kan 'n minuut of twee vat. Moenie die blad toemaak nie.</p>}

      {!besig && (status === 'wag' || status === 'misluk' || boek.nuwePdf) && (
        <div className="lba-aksie">
          {status === 'misluk' && r && r.fout && <p className="lba-fout">{r.fout}</p>}
          <button className="lba-hoof" disabled={enigeBesig} onClick={onVerwerk}>
            {status === 'misluk' ? '↻ Probeer weer' : boek.nuwePdf ? '📄 Lees die nuwe PDF' : '📄 Lees die PDF'}
          </button>
        </div>
      )}

      {oop && r && !besig && ['kontrole', 'goedgekeur', 'genereer', 'gereed'].includes(status) && (
        <Kontrole boek={boek} pos={pos} onRekord={onRekord} onVerwerk={onVerwerk} enigeBesig={enigeBesig} />
      )}
      {!oop && status === 'kontrole' && !besig && (
        <div className="lba-aksie"><button className="lba-hoof" onClick={onOop}>👀 Kyk na die teks</button></div>
      )}
    </li>
  )
}

function Kontrole({ boek, pos, onRekord, onVerwerk, enigeBesig }) {
  const r = boek.rekord
  const [hoofstuk, setHoofstuk] = useState(null)    // { nr, titel, paragrawe }
  const [laaiNr, setLaaiNr] = useState(0)
  const [wysig, setWysig] = useState(null)          // teks in die kassie
  const [stem, setStem] = useState(r.stem || '')
  const [tog, setTog] = useState(false)
  const [fout, setFout] = useState('')
  const [stoor, setStoor] = useState(false)
  const [wysUit, setWysUit] = useState(false)

  async function maakOop(nr) {
    if (hoofstuk && hoofstuk.nr === nr) { setHoofstuk(null); setWysig(null); return }
    setLaaiNr(nr); setFout(''); setWysig(null)
    try { setHoofstuk((await pos({ doen: 'teks', id: boek.id, nr })).hoofstuk) }
    catch (e) { setFout(e.message) }
    setLaaiNr(0)
  }

  async function stoorWysig() {
    const paragrawe = uitKassie(wysig)
    if (!paragrawe.length) { setFout('Die hoofstuk kan nie leeg wees nie.'); return }
    setStoor(true); setFout('')
    try {
      const d = await pos({ doen: 'wysig', id: boek.id, nr: hoofstuk.nr, paragrawe })
      onRekord(d.rekord)
      setHoofstuk({ ...hoofstuk, paragrawe }); setWysig(null)
    } catch (e) { setFout(e.message) }
    setStoor(false)
  }

  async function keurGoed() {
    setStoor(true); setFout('')
    try { onRekord((await pos({ doen: 'keurGoed', id: boek.id, stem, tog })).rekord) }
    catch (e) { setFout(e.message) }
    setStoor(false)
  }
  async function eenvoudig(doen, ekstra = {}) {
    setStoor(true); setFout('')
    try { onRekord((await pos({ doen, id: boek.id, ...ekstra })).rekord) }
    catch (e) { setFout(e.message) }
    setStoor(false)
  }

  const uitgehaal = Object.entries(r.verwyder || {}).filter(([, n]) => n > 0)
  const vlae = r.vlae || []
  const koste = kosteVir(r.karakters || 0, KOSTE_AANNAME)

  return (
    <div className="lba-kontrole">
      <div className="lba-feite">
        <div><b>{r.behouPersent ? String(r.behouPersent).replace('.', ',') : 0}%</b><span>van die woorde behou</span></div>
        <div><b>{(r.hoofstukke || []).length}</b><span>hoofstukke</span></div>
        <div><b>{tyd(minuteVir(r.karakters || 0))}</b><span>klank (geskat)</span></div>
      </div>

      {vlae.length > 0 && (
        <ul className="lba-vlae">
          {vlae.map((v, i) => <li key={i} className={v.erns ? 'erns' : ''}>{v.erns ? '⛔ ' : '⚠️ '}{v.boodskap}</li>)}
        </ul>
      )}

      {uitgehaal.length > 0 && (
        <div className="lba-uit">
          <button className="lba-skakel" onClick={() => setWysUit(!wysUit)} aria-expanded={wysUit}>
            {wysUit ? '▾' : '▸'} Wat is uitgehaal ({uitgehaal.reduce((s, [, n]) => s + n, 0)} reëls)
          </button>
          {wysUit && (
            <ul>
              {uitgehaal.map(([k, n]) => (
                <li key={k}><b>{SOORTE[k] || k}</b> · {n}
                  {(r.voorbeelde && r.voorbeelde[k] || []).length > 0 && <div className="lba-vb">{r.voorbeelde[k].slice(0, 4).map((v, i) => <q key={i}>{v}</q>)}</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <h4 className="lba-h4">Die hoofstukke — tik om te lees</h4>
      <ol className="lba-hoofstukke">
        {(r.hoofstukke || []).map(h => (
          <li key={h.nr} className={hoofstuk && hoofstuk.nr === h.nr ? 'oop' : ''}>
            <button className="lba-hs" onClick={() => maakOop(h.nr)} aria-expanded={!!(hoofstuk && hoofstuk.nr === h.nr)}>
              <span className="lba-hs-nr">{h.nr}</span>
              <span className="lba-hs-titel">{h.titel}{h.gewysig ? ' ✏️' : ''}{h.hermaak ? ' ↻' : ''}</span>
              <span className="lba-hs-woorde">{laaiNr === h.nr ? '…' : `${getal(h.woorde)} w`}</span>
            </button>
            {h.url && <audio className="lba-klank" controls preload="none" src={h.url} />}
            {hoofstuk && hoofstuk.nr === h.nr && (
              <div className="lba-lees">
                {wysig === null ? (
                  <>
                    <div className="lba-teks">
                      {hoofstuk.paragrawe.map((p, i) => p.kop ? <h5 key={i}>{p.teks}</h5> : <p key={i}>{p.teks}</p>)}
                    </div>
                    {(boek.status === 'kontrole' || boek.status === 'gereed') && (
                      <div className="lba-rye">
                        <button className="lba-tweede" onClick={() => setWysig(naKassie(hoofstuk.paragrawe))}>✏️ Maak reg</button>
                        {boek.status === 'gereed' && <button className="lba-tweede" disabled={stoor || h.hermaak} onClick={() => eenvoudig('hermaak', { nr: h.nr })}>{h.hermaak ? 'Word oorgemaak' : '↻ Maak die klank oor'}</button>}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <p className="lba-wenk">Los 'n leë reël tussen paragrawe. 'n Reël wat met <b>#</b> begin, is 'n opskrif. Moenie iets byskryf wat nie in die boek is nie.</p>
                    <textarea className="lba-kassie" value={wysig} onChange={e => setWysig(e.target.value)} rows={14} />
                    <div className="lba-rye">
                      <button className="lba-hoof" disabled={stoor} onClick={stoorWysig}>{stoor ? 'Besig…' : '💾 Stoor die hoofstuk'}</button>
                      <button className="lba-tweede" disabled={stoor} onClick={() => setWysig(null)}>Kanselleer</button>
                    </div>
                  </>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>

      {fout && <p className="lba-fout">{fout}</p>}

      {boek.status === 'kontrole' && (
        <div className="lba-goedkeur">
          <h4 className="lba-h4">Watter stem?</h4>
          <div className="lba-stemme" role="radiogroup">
            {Object.entries(STEMME).map(([k, s]) => (
              <label key={k} className={`lba-stem ${stem === k ? 'gekies' : ''}`}>
                <input type="radio" name={`stem-${boek.id}`} value={k} checked={stem === k} onChange={() => setStem(k)} />
                <b>{s.naam}</b><span>{s.beskrywing}</span>
              </label>
            ))}
          </div>
          <p className="lba-wenk">Die stemvoorbeelde kom sodra die Azure-sleutel daar is. Jy hoor eers albei voordat enige boek gemaak word.</p>
          {r.ernstig && (
            <label className="lba-tog">
              <input type="checkbox" checked={tog} onChange={e => setTog(e.target.checked)} />
              Ek het die waarskuwing hierbo gelees en die teks nagegaan.
            </label>
          )}
          <button className="lba-hoof lba-groen" disabled={stoor || !stem || (r.ernstig && !tog)} onClick={keurGoed}>
            ✓ Die teks is reg — keur goed
          </button>
          <p className="lba-wenk lba-middel">Die stem lees presies hierdie teks. Sowat {rand(koste.rand)} vir hierdie boek.</p>
        </div>
      )}

      {boek.status === 'goedgekeur' && (
        <div className="lba-goedkeur">
          <p className="lba-goed">✓ Goedgekeur met {STEMME[r.stem] ? STEMME[r.stem].naam : r.stem}. Die klank word gemaak sodra die stem-werkstroom loop.</p>
          <button className="lba-tweede" disabled={stoor} onClick={() => eenvoudig('terug')}>↩ Nog nie — ek wil weer kyk</button>
        </div>
      )}

      {['kontrole', 'gereed', 'misluk'].includes(boek.status) && (
        <button className="lba-skakel lba-weer" disabled={enigeBesig} onClick={onVerwerk}>↻ Lees die PDF van voor af</button>
      )}
    </div>
  )
}
