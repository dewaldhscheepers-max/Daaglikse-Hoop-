/* ── Hoop Radio se eksterne programme in die admin (29 Desember 2026) ──
 *
 * Een keer opstel, daarna loop dit self. Per bron: die toevoer, die
 * TOESTEMMING (een keer aangeteken — sonder dit kan die bron nie aangeskakel
 * word nie) en 'n skakelaar. Daaronder die volgende 31 dae se plan, waar 'n
 * gleuf oorgeslaan of 'n ander episode vasgepen kan word, en die logboek.
 *
 * Niks hier is nodig vir die radio om te werk nie: die bediener sinkroniseer,
 * beplan en kopieer self (api/_radioEksterne.mjs). Die getalle word op 'n
 * KNOPPIE gehaal — dit lees al die episodes. */
import { useState } from 'react'
import { WEEKDAG_NAAM } from '../data/hoopRadio'

const STATUS = b => (b.verval ? ['Toestemming verval', 'sleg'] : b.speel ? ['Speel', 'goed'] : b.aan ? ['Wag op toestemming', 'wag'] : ['Af', 'af'])
const minute = s => `${Math.round((Number(s) || 0) / 60)} min`
const hm = ms => new Date(ms + 2 * 3600e3).toISOString().slice(11, 16)
const datum = ms => ms ? new Date(ms + 2 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : 'nog nooit'

function Bron({ b, pos, herlaai }) {
  const [oop, setOop] = useState(false)
  const [regte, setRegte] = useState(b.regte)
  const [toevoer, setToevoer] = useState(b.toevoer)
  const [boodskap, setBoodskap] = useState('')
  const [besig, setBesig] = useState(false)
  const [s, klas] = STATUS(b)
  async function doen(liggaam, sukses) {
    setBesig(true); setBoodskap('')
    try { const d = await pos(liggaam); setBoodskap(sukses(d)); herlaai() } catch (e) { setBoodskap('⚠️ ' + e.message) }
    setBesig(false)
  }
  const stel = (k, v) => setRegte(r => ({ ...r, [k]: v }))
  const afgekeur = Object.entries(b.afgekeur || {}).map(([k, v]) => `${v} × ${k}`).join(', ')
  return (
    <div className="rde-bron" data-bron={b.id}>
      <button className="rde-bronkop" onClick={() => setOop(o => !o)} aria-expanded={oop}>
        <span className="rde-brontitel">{b.titel}</span>
        <span className={`rde-status ${klas}`}>{s}</span>
      </button>
      <p className="rde-klein">{b.episodes} episodes{b.gekopieer ? ` · ${b.gekopieer} gekopieer` : ''} · laas gelees {datum(b.laasSinkroon)}{b.laasFout ? ` · ⚠️ ${b.laasFout}` : ''}</p>
      {oop && (
        <div className="rde-bronlyf">
          <label className="rde-veld"><span>Toevoer (RSS)</span>
            <input value={toevoer} onChange={e => setToevoer(e.target.value)} placeholder="https://…" />
          </label>
          <div className="rde-ry">
            <button className="rda-stoor" disabled={besig} onClick={() => doen({ doen: 'stelBron', id: b.id, toevoer }, () => '✅ Toevoer gestoor')}>Stoor die toevoer</button>
            <button className="rda-stoor rde-tweede" disabled={besig} onClick={() => doen({ doen: 'soekToevoer', id: b.id }, d => { setToevoer(d.toevoer); return '✅ Gevind: ' + d.toevoer })}>Soek via Apple</button>
          </div>
          <p className="rde-klein">Reeks op Apple: {b.appleId} · <a href={b.verwysing} target="_blank" rel="noopener noreferrer">{b.verwysing}</a></p>

          <div className="rde-regte">
            <b>Toestemming</b> <small>— een keer. Sonder dit kan die bron nie aangeskakel word nie.</small>
            <label className="rde-veld"><span>Wie het toestemming gegee, en hoe?</span>
              <input value={regte.bewys} onChange={e => stel('bewys', e.target.value)} placeholder="bv. E-pos van Life.Church se span, 2 Jan 2027" />
            </label>
            <div className="rde-ry">
              <label className="rde-veld"><span>Datum</span><input type="date" value={regte.datum} onChange={e => stel('datum', e.target.value)} /></label>
              <label className="rde-veld"><span>Verval</span><input type="date" value={regte.verval} onChange={e => setRegte(r => ({ ...r, verval: e.target.value, onbeperk: e.target.value ? false : r.onbeperk }))} /></label>
            </div>
            <label className="rde-veld"><span>Omvang (reeks, sprekers, platform)</span><input value={regte.omvang} onChange={e => stel('omvang', e.target.value)} placeholder="bv. die hele reeks, net klank, op Hoop Radio" /></label>
            <label className="rde-veld"><span>Krediet wat moet wys</span><input value={regte.krediet} onChange={e => stel('krediet', e.target.value)} placeholder="bv. Used with permission of Life.Church" /></label>
            <label className="rde-merk"><input type="checkbox" checked={!!regte.onbeperk} disabled={!!regte.verval} onChange={e => stel('onbeperk', e.target.checked)} /> Die toestemming het skriftelik GEEN einddatum nie <small>(sonder 'n einddatum of hierdie merkie speel die bron nie)</small></label>
            <label className="rde-veld"><span>Watter episodes</span>
              <select value={regte.keuring || 'spreker'} onChange={e => stel('keuring', e.target.value)}>
                <option value="spreker">Elke episode met die genoemde spreker (die gassprekers val uit)</option>
                <option value="lys">Net episodes wat ek een vir een goedkeur</option>
              </select>
            </label>
            <label className="rde-merk"><input type="checkbox" checked={regte.stoor} onChange={e => stel('stoor', e.target.checked)} /> Ons mag 'n kopie op ons eie bediener hou <small>(beter: almal hoor dieselfde lêer)</small></label>
            <label className="rde-merk"><input type="checkbox" checked={regte.herhaal} onChange={e => stel('herhaal', e.target.checked)} /> Herhaling toegelaat, ná <input className="rde-getal" type="number" min="7" max="3650" value={regte.wagDae} onChange={e => stel('wagDae', e.target.value)} /> dae</label>
            <button className="rda-stoor" disabled={besig} onClick={() => doen({ doen: 'stelBron', id: b.id, regte }, () => '✅ Toestemming aangeteken')}>Stoor die toestemming</button>
          </div>

          <label className="rda-skakel rde-skakel">
            <input type="checkbox" checked={b.aan} disabled={besig} onChange={e => doen({ doen: 'stelBron', id: b.id, aan: e.target.checked }, () => (e.target.checked ? '✅ Aan — die bediener lees die toevoer by die volgende stap' : '✅ Af'))} />
            <span>Hierdie bron speel op Hoop Radio</span>
          </label>
          {afgekeur && <p className="rde-klein">Nie ingevoer nie: {afgekeur}</p>}
          {boodskap && <p className="rda-wenk">{boodskap}</p>}
        </div>
      )}
    </div>
  )
}

const mm = s => (Number(s) > 0 ? Math.round(Number(s) / 60) : 0)
/* Wat die nagtaak laas gedoen het, die musiek-invoerplek, en wat WERKLIK
   uitgesaai is (uit die rooster self, nie 'n voorspelling nie). */
function NagStand({ data }) {
  const nag = data.nag || {}, ink = data.inkomend || {}
  const ouderdom = nag.laasSukses ? (Date.now() - nag.laasSukses) / 36e5 : null
  const som = n => {
    const s = (data.statistiek || []).slice(-n)
    const t = k => s.reduce((a, x) => a + (Number(x[k]) || 0), 0)
    return { dae: s.length, eie: t('eie'), eieS: t('eieS'), gas: t('gas'), gasS: t('gasS'), afS: t('afS'), enS: t('enS'), oorgeslaan: t('oorgeslaan'), herhalings: t('herhalings') }
  }
  const sewe = som(7), agt = som(28)
  const weke = []
  const st = data.statistiek || []
  for (let i = Math.max(0, st.length - 28); i < st.length; i += 7) weke.push(st.slice(i, i + 7))
  return (
    <div className="rde-nag" data-toets="nagstand">
      <h4 className="rde-kop">Die nagtaak</h4>
      <p className={'rde-klein ' + (ouderdom !== null && ouderdom < 30 ? 'goed' : 'sleg')}>
        {nag.laasSukses ? `Laas voltooi ${datum(nag.laasSukses)} (${Math.round(ouderdom)} uur gelede)` : 'Het nog nooit voltooi nie'} · loop elke nag om ±02:15, en weer om 05:15 as iets onderbreek is.
      </p>
      <p className="rde-klein">Musiek-invoerplek (Storage: <code>audio/inkomend/eie/…</code> en <code>audio/inkomend/jesuspod/…</code>): {ink.laas ? (() => { const l = JSON.parse(ink.laas); return `laaste stap: ${l.added} nuut, ${l.existing} reeds daar, ${l.excluded} uitgesluit, ${l.retry} wag` })() : 'nog nie gelees nie'}
        {ink.onbekend && JSON.parse(ink.onbekend).length ? ` · ⚠️ onbekende gids: ${JSON.parse(ink.onbekend).join(', ')}` : ''}{ink.gasUitgeput ? ' · ⚠️ geen gasliedjies nie' : ''}</p>
      {st.length > 0 && (
        <table className="rde-tabel">
          <thead><tr><th></th><th>7 dae</th><th>28 dae</th></tr></thead>
          <tbody>
            <tr><td>My liedjies</td><td>{sewe.eie} · {mm(sewe.eieS)} min</td><td>{agt.eie} · {mm(agt.eieS)} min</td></tr>
            <tr><td>JesusPOD</td><td>{sewe.gas} · {mm(sewe.gasS)} min</td><td>{agt.gas} · {mm(agt.gasS)} min</td></tr>
            <tr><td>Afrikaans gepraat</td><td>{mm(sewe.afS)} min</td><td>{mm(agt.afS)} min</td></tr>
            <tr><td>Engels gepraat</td><td>{mm(sewe.enS)} min</td><td>{mm(agt.enS)} min</td></tr>
            <tr><td>Programme oorgeslaan</td><td>{sewe.oorgeslaan}</td><td>{agt.oorgeslaan}</td></tr>
            <tr><td>Herhalings</td><td>{sewe.herhalings}</td><td>{agt.herhalings}</td></tr>
          </tbody>
        </table>
      )}
      {weke.length > 1 && <p className="rde-klein">Vier weke: {weke.map((w, i) => { const g = w.reduce((a, x) => a + x.gas, 0), e = w.reduce((a, x) => a + x.eie, 0); return `week ${i + 1}: ${e} eie / ${g} JesusPOD` }).join(' · ')}</p>}
    </div>
  )
}

export default function RadioEksterneAdmin({ pos, ins, setIns, stoorIns, insBesig }) {
  const [data, setData] = useState(null)
  const [fout, setFout] = useState('')
  const [werk, setWerk] = useState('')
  const [kies, setKies] = useState(null)          // { sleutel, bron, episodes }
  async function laai() {
    try { setData(await pos({ doen: 'eksterne' })); setFout('') } catch (e) { setFout(e.message) }
  }
  async function doenWerk() {
    setWerk('Besig… (tot 45 sekondes)')
    try {
      const d = await pos({ doen: 'werk' })
      const t = (d.stappe || []).reduce((m, s) => { m[s.soort] = (m[s.soort] || 0) + 1; return m }, {})
      const lys = Object.entries(t).map(([k, v]) => `${k} ×${v}`).join(', ')
      setWerk(d.besig ? '⏳ Die nagtaak werk reeds — probeer oor twee minute weer.' : (d.klaar ? '✅ Klaar' : '⏳ Nog werk oor (die nagtaak gaan self voort)') + (lys ? ' · ' + lys : ''))
      laai()
    } catch (e) { setWerk('⚠️ ' + e.message) }
  }
  async function almalAan() {
    if (!window.confirm('Sit die JesusPOD-musiek en al 13 eksterne programme aan? Bronne sonder \'n rekord word aangeteken as "toestemming gegee — jy hou die rekord", sonder einddatum. Jy kan enige bron later self afskakel.')) return
    setWerk('Besig…')
    try {
      const d = await pos({ doen: 'almalAan' })
      setIns(v => ({ ...v, jesusPod: true, eksterne: true }))
      setWerk(`✅ Alles is aan (${d.nuweRekords} nuwe rekords). Die nagtaak het begin: binne 'n paar minute is die plan gebou — druk dan "↻ Haal weer".`)
      laai()
    } catch (e) { setWerk('⚠️ ' + e.message) }
  }
  async function hand(sleutel, liggaam) {
    try { await pos({ doen: 'hand', sleutel, ...liggaam }); setKies(null); setWerk('Gestoor — druk "Doen dit nou" om die plan dadelik te herbou, of wag vir die volgende stap.'); laai() } catch (e) { setFout(e.message) }
  }
  async function kiesAnder(e) {
    try { const d = await pos({ doen: 'episodes', bron: e.bron }); setKies({ sleutel: e.sleutel, bron: e.bron, episodes: d.episodes }) } catch (er) { setFout(er.message) }
  }

  const dae = []
  if (data) {
    for (const e of data.plan) {
      let d = dae.find(x => x.dag === e.dag)
      if (!d) { d = { dag: e.dag, rye: [] }; dae.push(d) }
      d.rye.push(e)
    }
  }
  const aandag = data ? [
    ...data.bronne.filter(b => b.verval).map(b => `${b.titel}: die toestemming het verval.`),
    ...data.bronne.filter(b => b.speel && b.laasFout).map(b => `${b.titel}: ${b.laasFout}`),
    ...data.bronne.filter(b => b.speel && !b.episodes && b.laasSinkroon).map(b => `${b.titel}: geen geskikte episodes nie.`),
    ...data.bronne.filter(b => b.speel && b.regte.verval && !b.verval && Date.parse(b.regte.verval) - Date.now() < 30 * 864e5).map(b => `${b.titel}: die toestemming verval op ${b.regte.verval}.`),
  ] : []

  return (
    <div className="admin-section rda-blok rde" data-soort="eksterne">
      <div className="admin-section-title">📡 Eksterne programme</div>
      <p className="rda-wenk">Die 13 podcasts en preke op 10:30 en 20:30 (en Sondag se drie preke). Elke bron speel eers wanneer jy sy toestemming hieronder aangeteken en hom aangeskakel het. Daarna lees die bediener self elke dag die nuwe episodes, beplan die volgende 31 dae en kopieer wat binnekort speel — ook as die admin 'n maand lank toe is. Jou eie uitsendings wen altyd: 'n program begin net as hy voor die volgende een klaarmaak, en saans voor 22:00.</p>
      <button className="rda-stoor rde-almal" onClick={almalAan}>✅ Sit alles aan</button>
      {werk && !data && <p className="rda-wenk">{werk}</p>}
      <label className="rda-skakel">
        <input type="checkbox" checked={!!ins.eksterne} onChange={e => setIns(v => ({ ...v, eksterne: e.target.checked }))} />
        <span>Eksterne programme aan (hoofskakelaar)</span>
      </label>
      <button className="rda-stoor" onClick={stoorIns} disabled={insBesig}>{insBesig ? 'Besig…' : 'Stoor'}</button>
      <p className="rda-wenk">{ins.eksterne ? 'Aan. Af = die radio presies soos hy was; niks word uitgevee nie.' : 'Af — die radio speel net sy eie inhoud. Jy kan die bronne solank opstel.'}</p>

      {!data && <button className="rda-stoor rda-meetknop rde-laai" onClick={laai}>Wys die bronne en die plan</button>}
      {fout && <p className="rda-fout">{fout}</p>}
      {data && (
        <>
          {aandag.length > 0 && <div className="rde-aandag"><b>Aandag nodig</b><ul>{aandag.map((a, i) => <li key={i}>{a}</li>)}</ul></div>}
          <NagStand data={data} />
          <div className="rde-ry">
            <button className="rda-stoor rde-werk" onClick={doenWerk}>Doen dit nou <small>(net vir diagnose)</small></button>
            <button className="rda-stoor rde-tweede" onClick={laai}>↻ Haal weer</button>
          </div>
          {werk && <p className="rda-wenk">{werk}</p>}
          <div className="rde-bronne">{data.bronne.map(b => <Bron key={b.id + (b.laasSinkroon || 0) + String(b.aan)} b={b} pos={pos} herlaai={laai} />)}</div>

          <h4 className="rde-kop">Die volgende 31 dae {data.weergawe ? <small>· weergawe {data.weergawe}, gebou {datum(data.gemaak)}</small> : null}</h4>
          {!dae.length && <p className="rda-wenk">Nog geen plan nie. Skakel 'n bron met toestemming aan en druk "Doen dit nou".</p>}
          {dae.map(d => (
            <div className="rde-dag" key={d.dag}>
              <b>{WEEKDAG_NAAM[((d.dag + 4) % 7 + 7) % 7]} {new Date(d.dag * 864e5).toISOString().slice(0, 10)}</b>
              <ul className="rda-lys">
                {d.rye.map(e => (
                  <li key={e.sleutel} data-gleuf={e.sleutel}>
                    <span className="rda-duur">{hm(e.begin)}</span>
                    <span className="rda-naam">{e.titel}<br /><small>{e.episode ? `${e.episode.titel} · ${minute(e.episode.duur)}${e.vasgepen ? ' · 📌' : ''}` : `— oop: ${e.rede || 'geen episode'} (die gewone rondte speel)`}</small></span>
                    {data.hand[e.sleutel]
                      ? <button className="rde-knop" onClick={() => hand(e.sleutel, { los: true })}>Los</button>
                      : <>
                          <button className="rde-knop" onClick={() => kiesAnder(e)}>Ander</button>
                          <button className="rde-knop" onClick={() => hand(e.sleutel, { oorslaan: true })}>Slaan oor</button>
                        </>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {kies && (
            <div className="rde-kies">
              <b>Kies 'n episode vir {kies.sleutel}</b>
              <ul className="rda-lys">
                {kies.episodes.map(ep => (
                  <li key={ep.guid}><span className="rda-naam">{ep.titel}<br /><small>{minute(ep.duur)} · {ep.datum ? new Date(ep.datum).toISOString().slice(0, 10) : ''}</small></span>
                    <button className="rde-knop" onClick={() => hand(kies.sleutel, { guid: ep.guid })}>📌 Hierdie een</button></li>
                ))}
              </ul>
              <button className="rde-knop" onClick={() => setKies(null)}>Kanselleer</button>
            </div>
          )}

          <h4 className="rde-kop">Logboek</h4>
          <ul className="rda-lys rde-log">
            {data.log.map((r, i) => (
              <li key={i}><span className="rda-duur">{String(r.tyd || '').slice(5, 16).replace('T', ' ')}</span>
                <span className="rda-naam">{r.soort}{r.bron ? ` · ${r.bron}` : ''}{r.titel ? ` · ${r.titel}` : ''}{r.rede ? ` · ${r.rede}` : ''}{r.nuut ? ` · ${r.nuut} nuut` : ''}{r.gleuwe ? ` · ${r.gleuwe} gleuwe (${r.oop} oop)` : ''}</span></li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
