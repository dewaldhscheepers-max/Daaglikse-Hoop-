/* ── Die leesplan bo-aan die Bybel ──
 *
 * Dewald se twee tikke: BYBEL, dan LEES VERDER (of BEGIN DAG 1). Hierdie kaart
 * is die tweede tik. Dit teken SINCHROON uit die klein opsomming op die foon
 * (`b365_stand`) — geen aflaai, geen "laai…", en die boeke daaronder spring nie.
 *
 * Die kaart skryf NIKS. Die plan skryf die opsomming self by elke verandering
 * en waai `b365-stand`; die kaart luister daarna, want die Bybel bly agter die
 * plan oop en `storage` vuur nie in dieselfde oortjie nie.
 */
import { useEffect, useState } from 'react'
import { voorlaai } from '../data/jaarplanLaai'
import { welkom as welkomVir } from '../data/jaarplan'
import './BybelPlanKaart.css'

/* Gee { stand, bestaande }. `bestaande` is waar as daar ENIGIETS van die plan
   op die foon is — dan sê die kaart nooit "Begin Dag 1" nie, ook nie as die
   opsomming self ontbreek of stukkend is nie. Kan die berging nie gelees word
   nie, is dit ook nie "nuut" nie. */
function leesStand() {
  let stand = null, bestaande = false, plek = null
  try {
    for (const k of ['b365_gelees', 'b365_v2_gelees', 'b365_plek', 'b365_stand', 'rp_counted_b365']) {
      const w = localStorage.getItem(k)
      if (w !== null && w !== '[]') bestaande = true
    }
    const v = JSON.parse(localStorage.getItem('b365_stand') || 'null')
    stand = v && typeof v === 'object' && Number(v.dag) >= 1 ? v : null
    const pl = JSON.parse(localStorage.getItem('b365_plek') || 'null')
    plek = pl && typeof pl === 'object' ? pl : null
  } catch { bestaande = true }
  return { stand, bestaande, plek }
}

export default function BybelPlanKaart() {
  const [{ stand, bestaande, plek }, setStand] = useState(leesStand)
  /* Die welkom staan HIER, bo die knoppie — in die Bybel, nooit oor die teks
     nie (Dewald, 1 Januarie 2027). Dit word bereken uit die plek soos dit by
     oopmaak was; wanneer sy weer lees, skuif die plek se tyd en die welkom val
     vanself weg. */
  const [nou] = useState(() => Date.now())
  /* 'n Bestaande leser se plan en volgende hoofstuk word vooraf gehaal sodra
     die Bybel oopmaak; 'n nuwe leser s'n sodra sy die knoppie aanraak. */
  useEffect(() => { if (bestaande) voorlaai(stand) }, [])   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const op = () => setStand(leesStand())
    window.addEventListener('b365-stand', op)
    window.addEventListener('storage', op)
    return () => { window.removeEventListener('b365-stand', op); window.removeEventListener('storage', op) }
  }, [])

  const dag = Math.max(1, Number(stand && stand.dag) || 1)
  const totaal = Number(stand && stand.totaal) || 365
  /* Sonder 'n opsomming weet die kaart nie die dag nie (die plan is 'n aflaai);
     dan wys hy geen dagnommer nie eerder as 'n verkeerde een. */
  const onbekend = !stand && bestaande
  const begin = !bestaande || (stand && stand.begin === true)
  const klaar = !!(stand && stand.klaar)
  /* Sonder 'n opsomming is die plek se dag die beste wat ons weet. */
  const welkomDag = stand ? dag : Number(plek && plek.dag) || 0
  const welkom = bestaande && !klaar && welkomDag
    ? welkomVir({ plek, nou, dag: welkomDag, dagBegin: !!(plek && Number(plek.dag) === welkomDag) })
    : null
  const oop = doen => window.dispatchEvent(new CustomEvent('open-bybel-365', { detail: { doen, van: 'bybel' } }))

  return (
    <section className="bpk" aria-label="Bybelleesplan">
      <p className="bpk-kop">BYBELLEESPLAN{onbekend ? '' : <> · <b>DAG {dag}</b> VAN {totaal}</>}</p>
      {welkom && (
        <div className="bpk-welkom" role="status">
          {welkom.reels.map((r, i) => <p key={i}>{r}</p>)}
        </div>
      )}
      {klaar ? (
        <button className="bpk-knop" onClick={() => oop('dag')}>
          <span className="bpk-1">Jy het die hele Bybel gelees</span>
          <span className="bpk-2">Sien die plan</span>
        </button>
      ) : (
        <button className="bpk-knop" onPointerDown={() => voorlaai(stand)} onClick={() => oop('verder')}>
          <span className="bpk-1">{begin ? `Begin Dag ${dag}` : 'Lees verder'}</span>
          <span className="bpk-2">{stand && stand.naam ? `${stand.naam}${stand.volgende && stand.volgende.v > 1 ? ` · vers ${stand.volgende.v}` : ''}` : begin ? 'Die hele Bybel in 365 dae' : onbekend ? 'Waar jy laas was' : `Dag ${dag}`}</span>
        </button>
      )}
      <button className="bpk-plan" onClick={() => oop('dag')}>Sien die leesplan</button>
    </section>
  )
}
