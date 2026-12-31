/* ── Admin → VOLG JESUS · 52 dae ──
 *
 * Dewald, 31 Desember 2026: "Wys die nuwe 52-dae-program met Dag 1 tot 52 …
 * Verwyder die vereistes vir die oplaai van 'n wallpaper, stemboodskap,
 * groepinhoud of vyf afsonderlike dae."
 *
 * Daar is niks om op te laai nie: die 52 dae staan in die kode
 * (public/volg-jesus/52.json, gebou uit sy finale lêer) en gaan as
 * EEN vrystelling lewendig wanneer hy die publikasie goedkeur.
 *
 * Die getalle is TOESTELLE, nie mense nie — die program het geen rekeninge
 * nie. Dieselfde mens op twee fone tel twee keer; 'n herinstallasie tel weer.
 *
 * Die ou 52-weke-admin (weke, publiseer, groepe, versoeke) staan heel onder as
 * 'n ARGIEF. Sy data is nie aangeraak nie.
 */
import { useCallback, useEffect, useState } from 'react'
import VolgJesusAdmin from './VolgJesusAdmin'
import './VolgJesus52Admin.css'

const DAE = 52

export default function VolgJesus52Admin({ geheim = '' }) {
  const [dae, setDae] = useState(null)
  const [tellers, setTellers] = useState(null)
  const [besig, setBesig] = useState(false)
  const [argief, setArgief] = useState(false)

  useEffect(() => {
    fetch('/volg-jesus/52.json').then(r => r.json())
      .then(j => setDae(Array.isArray(j && j.dae) ? j.dae : []))
      .catch(() => setDae([]))
  }, [])

  const haal = useCallback(async () => {
    setBesig(true)
    try {
      const r = await fetch('/api/volg-jesus-telling', { headers: { 'x-sorg-geheim': geheim } })
      const j = await r.json()
      setTellers(j && j.tellers ? j.tellers : {})
    } catch { setTellers({}) }
    finally { setBesig(false) }
  }, [geheim])

  const t = k => Number((tellers || {})[k]) || 0
  const maks = Math.max(1, ...Array.from({ length: DAE }, (_, i) => t(`d52dag${i + 1}`)))

  return (
    <div className="vj52a">
      <h2 className="vj52a-kop">VOLG JESUS · 52 dae</h2>
      <p className="vj52a-fyn">
        Een leesboodskap per dag. Geen stemboodskappe, wallpapers of groepe nie, en
        niks om op te laai nie: die 52 dae kom uit jou finale lêer en gaan saam
        lewendig.
      </p>

      <section className="vj52a-blok">
        <div className="vj52a-blokkop">
          <h3>📊 Hoeveel gebruik dit?</h3>
          <button className="vj52a-knop" onClick={haal} disabled={besig}>
            {besig ? 'Besig…' : tellers ? 'Haal weer' : 'Haal die getalle'}
          </button>
        </div>
        {tellers && (
          <>
            <div className="vj52a-syfers">
              <div><b>{t('d52begin')}</b><span>toestelle het die 52 dae nuut begin</span></div>
              <div><b>{t('d52gemigreer')}</b><span>toestelle se ou weke het dae geword</span></div>
              <div><b>{t('d52klaarDae')}</b><span>voltooide dae (elke dag een keer per toestel)</span></div>
              <div><b>{t('d52voltooi')}</b><span>toestelle het al 52 dae klaar</span></div>
            </div>
            <p className="vj52a-fyn">
              Toestelle, nie mense nie: dieselfde mens op twee fone tel twee keer.
            </p>
            <h4 className="vj52a-subkop">Voltooiings per dag</h4>
            <ol className="vj52a-balke">
              {Array.from({ length: DAE }, (_, i) => i + 1).map(d => (
                <li key={d}>
                  <span className="vj52a-bdag">{d}</span>
                  <span className="vj52a-bbaan"><span style={{ width: `${(t(`d52dag${d}`) / maks) * 100}%` }} /></span>
                  <span className="vj52a-bgetal">{t(`d52dag${d}`)}</span>
                </li>
              ))}
            </ol>
            <details className="vj52a-geskiedenis">
              <summary>Die ou 52 weke (geskiedenis, nie meer opgetel nie)</summary>
              <p>Begin (alleen of in 'n groep): <b>{t('doen')}</b> · Weke klaar: <b>{t('weekKlaar')}</b> · Kaart oopgemaak: <b>{t('oop')}</b></p>
              <p className="vj52a-fyn">
                {Array.from({ length: DAE }, (_, i) => i + 1).filter(w => t(`w${w}begin`) || t(`w${w}klaar`))
                  .map(w => `Week ${w}: ${t(`w${w}klaar`)} klaar`).join(' · ') || 'Geen.'}
              </p>
            </details>
          </>
        )}
      </section>

      <section className="vj52a-blok">
        <h3>Die 52 dae</h3>
        {!dae ? <p className="vj52a-fyn">Laai…</p> : (
          <ol className="vj52a-dae">
            {dae.map(d => (
              <li key={d.dag}>
                <button className="vj52a-dag" onClick={() => window.dispatchEvent(new CustomEvent('open-volg-jesus', { detail: { dag: d.dag } }))}>
                  <span className="vj52a-dnr">Dag {d.dag}</span>
                  <span className="vj52a-dtitel">{d.titel}</span>
                  <span className="vj52a-dskrif">{d.skrif}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
        <p className="vj52a-fyn">Tik 'n dag om dit te sien soos 'n gebruiker dit sien. Dit verander nie jou eie vordering nie.</p>
      </section>

      <details className="vj52a-blok" open={argief} onToggle={e => setArgief(e.currentTarget.open)}>
        <summary>Argief: die ou 52-weke-admin</summary>
        {argief && <VolgJesusAdmin geheim={geheim} />}
      </details>
    </div>
  )
}
