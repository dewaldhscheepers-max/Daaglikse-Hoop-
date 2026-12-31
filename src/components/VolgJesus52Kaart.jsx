/* ── Die VOLG JESUS-kaart onder Leesplanne ──
 *
 * Dewald, 31 Desember 2026: "Verwyder die VOLG JESUS-kaart van die hoof-e-
 * boekblad en plaas dit onder Leesplanne. Behou bestaande skakels en
 * vordering."
 *
 * Dieselfde kunswerk en dieselfde vorm as die ou kaart (VolgJesusKnoppie.css)
 * — wie hom ken, herken hom. Die woorde is nuut:
 *
 *   nuwe mens       52 dae om Jesus te leer ken en Hom te volg.   BEGIN
 *   besig           Dag 10 van 52                                  GAAN VOORT
 *   al 52 klaar     Program voltooi                                LEES WEER
 *
 * Die kaart en die leesblad lees DIESELFDE staat (laaiStaat → volgJesus52
 * Berging). GAAN VOORT maak die dag self oop — geen oorsig tussenin.
 */
import { useEffect, useState } from 'react'
import { kaartStand } from '../data/volgJesus52'
import { laaiStaat } from '../data/volgJesus52Laai'
import './VolgJesusKnoppie.css'

export default function VolgJesus52Kaart() {
  const [stand, setStand] = useState(() => kaartStand(laaiStaat()))

  useEffect(() => {
    const op = () => setStand(kaartStand(laaiStaat()))
    window.addEventListener('vj52-stand', op)
    return () => window.removeEventListener('vj52-stand', op)
  }, [])

  const doen = stand.soort === 'begin' ? 'begin' : stand.soort === 'voltooi' ? 'alle' : 'voort'
  const oop = () => window.dispatchEvent(new CustomEvent('open-volg-jesus', { detail: { doen } }))

  return (
    <button className="vjk vjk52" onClick={oop}>
      <span className="vjk-sluier" />
      <span className="vjk-binne">
        <span className="vjk-titel">VOLG JESUS</span>
        <span className="vjk-streep" />
        <span className="vjk-week">52 dae om Jesus te leer ken en Hom te volg.</span>
        {stand.soort === 'voort' && <span className="vjk-sub">Dag {stand.dag} van 52</span>}
        {stand.soort === 'voltooi' && <span className="vjk-sub">Program voltooi</span>}
        <span className="vjk-knop">
          {stand.soort === 'begin' ? 'BEGIN' : stand.soort === 'voltooi' ? 'LEES WEER' : 'GAAN VOORT'}
          {' '}<span aria-hidden="true">›</span>
        </span>
      </span>
    </button>
  )
}
