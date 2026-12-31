/* ── VOLG JESUS · 52 dae ──
 *
 * Dewald, 31 Desember 2026: "Die doel is eenvoud: 52 dae om Jesus beter te
 * leer ken en Hom te volg." En: "Slegs leesboodskappe. Geen wallpapers,
 * groepe, stemnotas, skryfkassies of huiswerk nie."
 *
 * Een blad per dag: Dag X van 52, die titel, die Skrif (een tik na die app se
 * eie Bybel — die GAB), die boodskap, die kernlyn, die gebed, en EEN groot
 * knoppie: KLAAR MET DAG. Dan die volgende onvoltooide dag, dadelik.
 *
 * Die teks kom uit /volg-jesus/52.json (gebou uit Dewald se lêer
 * deur skrifte/bou-vj52.mjs, greep vir greep gekeur). Die vordering en die
 * migrasie van die ou 52 weke staan in src/data/volgJesus52*.js.
 *
 * Die ou skerm (VolgJesusLewe.jsx) en sy groepe, chat en stemboodskappe staan
 * nog in die kode en hulle data bly in Firestore — die app maak hulle net nie
 * meer oop nie.
 */
import { merkVolgJesusOopgemaak } from '../data/volgJesus52Skuif'
import { useEffect, useRef, useState, useCallback } from 'react'
import { huidigeDag, naKlaar, DAE, isGeldigeDag } from '../data/volgJesus52'
import { merkKlaar, merkBegin } from '../data/volgJesus52Berging'
import { laaiStaat } from '../data/volgJesus52Laai'
import { tel, tel52 } from '../data/volgJesusTel'
import { leesNooi, veeNooi, leesWeek, veeWeek } from '../data/volgJesusNooi'
import './VolgJesus52.css'

const TYDGRENS_MS = 10000
/* 'n Druk binne hierdie tyd nadat 'n dag oopgegaan het, is die vorige druk
   se vinger — nie 'n besluit nie. Dieselfde les as die Bybelleesplan. */
const RUS_MS = 900

let inhoudKas = null
export function laaiInhoud() {
  if (inhoudKas) return inhoudKas
  inhoudKas = Promise.race([
    fetch('/volg-jesus/52.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json() }),
    new Promise((_, nee) => setTimeout(() => nee(new Error('tydgrens')), TYDGRENS_MS)),
  ]).then(j => {
    if (!j || !Array.isArray(j.dae) || j.dae.length !== DAE) throw new Error('vorm')
    return j.dae
  }).catch(e => { inhoudKas = null; throw e })
  return inhoudKas
}

/* Laat die kaart op Leesplanne weet: `storage` vuur nie in dieselfde oortjie. */
function waai() {
  try { window.dispatchEvent(new CustomEvent('vj52-stand')) } catch {}
}

function maakBybelOop(g) {
  try {
    window.dispatchEvent(new CustomEvent('open-bybel', {
      detail: { boek: g.boek, hoofstuk: g.hoofstuk, vers: g.vers || null, versTot: g.versTot || g.vers || null },
    }))
  } catch {}
}

export default function VolgJesus52({ onClose, opdrag, terugRef }) {
  const [dae, setDae] = useState(null)
  const [fout, setFout] = useState(false)
  const [staat, setStaat] = useState(() => laaiStaat())
  /* aansig: 'dag' | 'alle' | 'oorblywend' | 'voltooi' */
  const [aansig, setAansig] = useState('dag')
  const [oop, setOop] = useState(null)          /* die dag op die skerm */
  const [net, setNet] = useState(null)          /* "Dag n is gestoor" */
  const [stoorFout, setStoorFout] = useState(false)
  const besig = useRef(false)
  const oopTyd = useRef(0)
  const blad = useRef(null)
  /* Die oopmaak-besluit loop EEN keer. In StrictMode loop 'n effek twee keer,
     en die tweede keer is die ou week-skakel (sessionStorage) reeds gelees en
     uitgevee — dan land die mens by sy eie dag in plaas van die skakel s'n. */
  const gekies = useRef(false)

  const huidig = huidigeDag(staat.klaar, staat.plek)
  const klaarStel = new Set(staat.klaar)

  /* Die inhoud. */
  const haal = useCallback(() => {
    setFout(false)
    laaiInhoud().then(setDae).catch(() => setFout(true))
  }, [])
  useEffect(() => { haal() }, [haal])

  /* Die eerste oopmaak: waarheen? */
  useEffect(() => {
    if (gekies.current) return
    gekies.current = true
    /* Sy het die program op sy nuwe plek gevind: die e-boekblad hoef haar
       nie meer te sê waar dit is nie. */
    merkVolgJesusOopgemaak()
    tel('oop')
    const doen = opdrag && opdrag.doen
    /* 'n Ou week-skakel (/go/volg-jesus?week=N) of 'n uitnodiging. Die
       uitnodiging se groep bestaan nie meer in die program nie; die mens
       land net by sy eie dag. */
    const w = leesWeek(); veeWeek()
    if (leesNooi()) veeNooi()
    const dagUitSkakel = (opdrag && isGeldigeDag(Number(opdrag.dag))) ? Number(opdrag.dag) : (w > 0 ? w : null)

    if (doen === 'begin' && !staat.begin) {
      merkBegin()
      tel52('d52begin')
      tel('doen')
      const s = laaiStaat(); setStaat(s); waai()
    }
    if (dagUitSkakel) { setOop(dagUitSkakel); setAansig('dag') }
    else if (doen === 'alle') setAansig('alle')
    else if (huidig === null) setAansig('voltooi')
    else { setOop(huidig); setAansig('dag') }
    oopTyd.current = Date.now()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* Elke nuwe blad begin bo. */
  useEffect(() => {
    if (blad.current) blad.current.scrollTop = 0
    oopTyd.current = Date.now()
  }, [oop, aansig])

  function wysDag(d) { setNet(null); setStoorFout(false); setOop(d); setAansig('dag') }

  /* Die foon se terug-knoppie stap BINNE die program: 'n herleesdag of die
     lys → die mens se eie dag; eers daar maak dit toe. */
  useEffect(() => {
    if (!terugRef) return
    terugRef.current = () => {
      if (aansig === 'dag' && oop !== huidig && huidig !== null) { wysDag(huidig); return true }
      if (aansig !== 'dag' && huidig !== null) { wysDag(huidig); return true }
      return false
    }
    return () => { if (terugRef) terugRef.current = null }
  })

  function klaarMetDag() {
    if (besig.current) return
    if (Date.now() - oopTyd.current < RUS_MS) return
    const d = oop
    if (!isGeldigeDag(d) || klaarStel.has(d)) return
    besig.current = true
    try {
      const nuweKlaar = [...staat.klaar, d]
      const isHuidig = d === huidig
      const n = naKlaar(nuweKlaar, d)
      /* 'n Ander dag as die mens se eie (uit ALLE DAE) skuif nie sy plek nie,
         tensy sy plek nou klaar is. */
      const volgende = isHuidig ? n.dag : huidigeDag(nuweKlaar, staat.plek)
      const r = merkKlaar(d, volgende || d)
      if (!r.ok) { setStoorFout(true); return }
      /* Wie nooit BEGIN gedruk het nie (hy het deur 'n ou skakel gekom) en geen
         ou vordering het nie, begin NOU. */
      if (!staat.begin) { tel52('d52begin'); tel('doen') }
      tel52('d52dag', d)
      const s = laaiStaat()
      setStaat(s); waai()
      setStoorFout(false)
      const nu = huidigeDag(s.klaar, s.plek)
      if (nu === null) { tel52('d52voltooi'); setAansig('voltooi'); return }
      setNet(d)
      if (isHuidig && n.terug) { setAansig('oorblywend'); return }
      setOop(nu); setAansig('dag')
    } finally {
      besig.current = false
    }
  }

  /* ── Wat wys ── */
  let binne
  if (fout) {
    binne = (
      <div className="vj52-stil">
        <p>Ons kon nie VOLG JESUS laai nie. Kyk of jy aanlyn is.</p>
        <button className="vj52-knop" onClick={haal}>Probeer weer</button>
      </div>
    )
  } else if (!dae) {
    binne = <div className="vj52-stil"><p>Een oomblik…</p></div>
  } else if (aansig === 'alle') {
    binne = (
      <div className="vj52-alle">
        <h2 className="vj52-alle-kop">Alle dae</h2>
        <p className="vj52-alle-fyn">{staat.klaar.length} van {DAE} dae klaar</p>
        <ol className="vj52-lys">
          {dae.map(d => {
            const klaar = klaarStel.has(d.dag)
            const hier = d.dag === huidig
            return (
              <li key={d.dag}>
                <button className={`vj52-ry${hier ? ' hier' : ''}`} onClick={() => wysDag(d.dag)}>
                  <span className={`vj52-ry-merk${klaar ? ' klaar' : ''}`} aria-hidden="true">{klaar ? '✓' : d.dag}</span>
                  <span className="vj52-ry-teks">
                    <span className="vj52-ry-dag">Dag {d.dag}{klaar ? ' · klaar' : hier ? ' · jy is hier' : ''}</span>
                    <span className="vj52-ry-titel">{d.titel}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    )
  } else if (aansig === 'voltooi') {
    binne = (
      <div className="vj52-stil vj52-voltooi">
        <div className="vj52-voltooi-merk" aria-hidden="true">✓</div>
        <h2>Program voltooi</h2>
        <p>Jy het al 52 dae van VOLG JESUS gelees.</p>
        <button className="vj52-knop" onClick={() => setAansig('alle')}>Lees die dae weer</button>
      </div>
    )
  } else if (aansig === 'oorblywend') {
    const oorbly = DAE - staat.klaar.length
    binne = (
      <div className="vj52-stil">
        {net && <p className="vj52-net">✓ Dag {net} is gestoor.</p>}
        <h2>Daar is nog {oorbly} {oorbly === 1 ? 'dag' : 'dae'} oop</h2>
        <p>Jy het tot by Dag 52 gelees. Lees nou die dae wat jy nog nie klaar het nie.</p>
        <button className="vj52-knop" onClick={() => wysDag(huidig)}>Lees die oorblywende dae</button>
      </div>
    )
  } else {
    const d = dae[(oop || 1) - 1]
    const klaar = klaarStel.has(d.dag)
    binne = (
      <article className="vj52-dag">
        {net && <p className="vj52-net">✓ Dag {net} is gestoor.</p>}
        <div className="vj52-bo">
          <span className="vj52-dagnr">Dag {d.dag} van {DAE}</span>
          <span className="vj52-vord">{staat.klaar.length} van {DAE} klaar</span>
        </div>
        <h1 className="vj52-titel">{d.titel}</h1>

        <div className="vj52-skrif">
          {d.gedeeltes.map(g => (
            <button key={g.verwysing} className="vj52-bybel" onClick={() => maakBybelOop(g)}>
              <span className="vj52-bybel-ref">{g.verwysing}</span>
              <span className="vj52-bybel-doen">Lees in die Bybel ›</span>
            </button>
          ))}
        </div>

        <div className="vj52-lyf">
          {d.paragrawe.map((p, i) => (
            <p key={i} className={p.soort === 'kern' ? 'vj52-kern' : p.soort === 'gebed' ? 'vj52-gebed' : undefined}>
              {p.teks}
            </p>
          ))}
        </div>

        {stoorFout && (
          <div className="vj52-fout" role="alert">
            Ons kon nie jou vordering op hierdie foon stoor nie. Probeer weer.
          </div>
        )}

        {klaar ? (
          <div className="vj52-klaar-al">
            <p>✓ Jy het Dag {d.dag} klaar.</p>
            {huidig !== null && huidig !== d.dag && (
              <button className="vj52-knop" onClick={() => wysDag(huidig)}>Gaan na Dag {huidig}</button>
            )}
          </div>
        ) : (
          <button className="vj52-klaarknop" onClick={klaarMetDag}>
            {stoorFout ? 'PROBEER WEER' : 'KLAAR MET DAG'}
          </button>
        )}
      </article>
    )
  }

  return (
    <div className="vj52">
      <div className="vj52-balk">
        <button className="vj52-toe" onClick={onClose} aria-label="Maak toe">✕</button>
        <span className="vj52-naam">VOLG JESUS</span>
        {dae && aansig !== 'alle' && (
          <button className="vj52-allebtn" onClick={() => setAansig('alle')}>ALLE DAE</button>
        )}
        {dae && aansig === 'alle' && huidig !== null && (
          <button className="vj52-allebtn" onClick={() => wysDag(huidig)}>DAG {huidig}</button>
        )}
      </div>
      <div className="vj52-blad" ref={blad}>{binne}</div>
    </div>
  )
}
