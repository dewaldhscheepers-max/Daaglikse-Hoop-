/* ── BYBELLEESPLAN: DIE HELE BYBEL IN 365 DAE ──
 *
 * Dewald, 31 Desember 2026: *"Druk BYBEL. Druk LEES VERDER. Lees die
 * Skrifgedeelte. Druk KLAAR GELEES. Die volgende aangewese gedeelte maak vanself
 * oop. Wanneer die dag voltooi is, druk KLAAR VIR VANDAG."*
 *
 * Vir 'n leser van 85. Daarom:
 *   · een groot knoppie op 'n slag — LEES VERDER, KLAAR GELEES, KLAAR VIR VANDAG;
 *   · die plek word ONTHOU tot op die vers wat bo-aan die skerm staan, en sy
 *     begin weer een vers vroeër (`OORLAP`), sodat sy weet waar sy is;
 *   · groter letters bly dieselfde vers in sig hou;
 *   · elke merkie kan dadelik ongedaan gemaak word, en 'n dubbeltik merk een.
 *
 * ── Hierdie skerm WYS self die Bybelteks ──
 *
 * Die ou skerm het die app se Bybel oopgemaak, en daardie Bybel se boekmerk
 * (`byb_laaste`) is by elke "Lees" oorskryf. Nou lees die plan sy eie teks uit
 * dieselfde GAB-lêers (`gabVerse`, dieselfde kas), en die Bybel se boekmerk
 * bly die mens s'n. Die erkenning staan onder elke gedeelte, die teks word met
 * geen karakter verander nie, en daar is niks kommersieel op hierdie skerm nie
 * — sien "Die Afrikaanse Bybel" in CLAUDE.md.
 *
 * Daarom sit dit op z-index 255, BO die Bybel se 250: die kaart bo-aan die
 * Bybel maak hierdie skerm oop, en die Bybel bly agter hom staan.
 *
 * ── Niemand verloor iets nie ──
 *
 * Alle besluite staan in `jaarplan.js` (suiwer, met toetse) en alle skrywes in
 * `jaarplanBerging.js` (rugsteun voor die eerste skryf, eerlike mislukking).
 * Wie al iets by die plan het, bly op die oorspronklike rooster.
 */
import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react'
import * as J from '../data/jaarplan'
import { leesRou, toestandUit, skryf, v2Beskikbaar, herstel } from '../data/jaarplanBerging'
import { gabVerse, gabVerwysings, GAB_ERKENNING } from '../data/gab'
import { boekNaam } from '../data/bybelBoeke'
import { sharePlan } from '../shareUtil'
import { haal } from '../data/jaarplanLaai'
import './Bybel365.css'

const OORLAP = 1            // begin een vers voor die laaste een wat sy gesien het
const WELKOM_MS = 8000


const naam = g => J.verwysing(g, boekNaam)
const saDatum = () => {
  try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Johannesburg' }) }
  catch { return new Date().toISOString().slice(0, 10) }
}

export default function Bybel365({ onClose, opdrag = null, terugRef = null }) {
  /* ── Die toestand op die foon, EEN keer gelees ── */
  const begin = useMemo(() => {
    const r = leesRou()
    return { ...toestandUit(r), rou: r.rou, v2: v2Beskikbaar(r.rou), r: J.kiesRooster(r.rou, r.fout, v2Beskikbaar(r.rou)) }
  }, [])
  const [v1, setV1] = useState(begin.v1)
  const [v2, setV2] = useState(begin.v2)
  const [plek, setPlek] = useState(begin.plek)
  const [datums, setDatums] = useState(begin.datums)
  const [letter, setLetter] = useState(begin.letter)
  const [rooster, setRooster] = useState(begin.r)
  const [stukkend, setStukkend] = useState(begin.stukkend)
  const [nie, setNie] = useState(null)              // 'n skryf wat misluk het: { veranderinge }
  const [aansig, setAansig] = useState({ soort: 'laai' })
  const [data, setData] = useState(null)            // { plan, ander, woorde, verse, beg }
  const [laaiFout, setLaaiFout] = useState(false)
  const [poging, setPoging] = useState(0)
  /* Die welkom word bereken uit die plek SOOS DIT BY OOPMAAK WAS, voor 'n
     enkele skryf sy tyd verander. */
  const welkomTyd = useRef(begin.plek)
  const [welkomWeg, setWelkomWeg] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setWelkomWeg(true), WELKOM_MS)
    return () => clearTimeout(t)
  }, [])

  /* ── Laai die rooster(s), die woorde en die begeleiding ── */
  useEffect(() => {
    let lewendig = true
    setLaaiFout(false)
    const pad = r => (r === 'v2' ? '/b365/v2.json' : '/bybel365.json')
    const ander = rooster === 'v2' ? 'v1' : 'v2'
    Promise.all([
      haal(pad(rooster)),
      haal('/b365/woorde-v1.json'),
      haal('/b365/begeleiding.json').catch(() => null),
      begin.v2 ? haal(pad(ander)).catch(() => null) : Promise.resolve(null),
    ]).then(([plan, wv1, beg, anderPlan]) => {
      if (!lewendig) return
      const v2Plan = rooster === 'v2' ? plan : anderPlan
      const verse = { ...(wv1 && wv1.verse), ...(v2Plan && v2Plan.verse) }
      setData({ plan, ander: anderPlan, woorde: wv1 ? wv1.woorde : {}, verse, beg })
    }).catch(() => { if (lewendig) setLaaiFout(true) })
    return () => { lewendig = false }
  }, [rooster, poging, begin.v2])

  const stel = useMemo(() => J.saam(v1, v2), [v1, v2])

  /* ── Een plek waar geskryf word ── */
  const skryfNou = useCallback((veranderinge) => {
    const reg = skryf(veranderinge, { stukkend })
    if (reg) {
      setNie(null)
      window.dispatchEvent(new CustomEvent('b365-stand'))
      window.dispatchEvent(new CustomEvent('leesplan-vordering'))
    } else {
      setNie(o => ({ ...(o || {}), ...veranderinge }))
    }
    return reg
  }, [stukkend])

  const standVir = useCallback((nv1, nv2, nplek) => {
    if (!data) return null
    const s = J.saam(nv1, nv2)
    const st = J.standVir({ plan: data.plan, stel: s, verse: data.verse, plek: nplek, rooster, woorde: data.woorde })
    if (st.volgende) {
      const g = J.ontleedSleutel(st.volgende.s)
      st.naam = g ? naam(g) : ''
    }
    return st
  }, [data, rooster])

  /* ── Waar gaan "Lees verder"? ── */
  const lv = useMemo(() => (data ? J.leesVerder(data.plan, stel, data.verse, plek, rooster, data.woorde) : null), [data, stel, plek, rooster])
  const hervatDag = lv ? lv.dag : 1

  /* Die eerste aansig sodra die plan daar is. */
  useEffect(() => {
    if (!data || aansig.soort !== 'laai') return
    /* Begin Dag 1 / Lees verder maak die TEKS oop, van waar ook al. Net
       "Sien die leesplan" (`doen: 'dag'`) wys die dagblad. */
    if (!(opdrag && opdrag.doen === 'dag') && lv && lv.gedeelte) {
      setAansig({ soort: 'lees', dag: lv.dag, indeks: lv.indeks, vers: lv.vers, welkom: true })
    } else {
      setAansig({ soort: 'dag', dag: hervatDag })
    }
  }, [data])   // eslint-disable-line react-hooks/exhaustive-deps

  /* Die kaart in die Bybel moet die opsomming hê, ook vir 'n leser wat net
     oopmaak en niks merk nie (sy het 'n ou opsomming sonder `volgende`). */
  const standGeskryf = useRef(false)
  useEffect(() => {
    if (!data || standGeskryf.current) return
    standGeskryf.current = true
    const bestaan = J.leesVoorwerp(begin.rou[J.K.stand])
    const st = standVir(v1, v2, plek)
    if (!st) return
    const nuut = JSON.stringify(st)
    if (!bestaan || JSON.stringify(bestaan) !== nuut) {
      if (J.isNuut(begin.rou, begin.leesFout)) return     // 'n nuwe leser skryf eers iets wanneer sy iets doen
      skryf({ [J.K.stand]: st }, { stukkend })
      window.dispatchEvent(new CustomEvent('b365-stand'))
    }
  }, [data])   // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Merk 'n gedeelte as gelees ── */
  const merkSleutels = useCallback((sleutels, dag, { volgende } = {}) => {
    let n1 = v1, n2 = v2
    for (const s of sleutels) {
      if (rooster === 'v2') n2 = J.voegBy(n2, s)
      else n1 = J.voegBy(n1, s)
    }
    const s = J.saam(n1, n2)
    const gs = J.gedeeltesVan(data.plan, dag, data.woorde)
    const klaar = J.dagKlaar(gs, s, data.verse)
    let nd = datums
    if (klaar) nd = J.metDatum(datums, rooster, dag, saDatum())
    const np = volgende
      ? { r: rooster, dag, s: volgende.sleutel, v: 0, t: Date.now() }
      : { r: rooster, dag, s: sleutels[sleutels.length - 1], v: 0, t: Date.now() }
    const st = standVir(n1, n2, np)
    const ver = { [J.K.plek]: np, [J.K.stand]: st }
    if (n1 !== v1) ver[J.K.gelees] = n1
    if (n2 !== v2) ver[J.K.geleesV2] = n2
    if (klaar) ver[J.K.datums] = nd
    if (rooster === 'v2' && !begin.rou[J.K.rooster]) ver[J.K.rooster] = 'v2'
    setV1(n1); setV2(n2); setPlek(np); setDatums(nd)
    skryfNou(ver)
    return { klaar, stel: s }
  }, [v1, v2, datums, rooster, data, standVir, skryfNou, begin.rou])

  /* ── 'n Merkie verwyder (op die dagblad, nooit 'n balk oor die teks nie) ──
     Dewald: *"Verwyder die swart balk met Maak ongedaan... Behou die vermoë om
     'n merkie op die dagblad te verwyder."* Ook 'n merkie wat deur 'n groter
     sleutel gedek is, gaan af — sien haalAf. */
  const verwyderMerkie = useCallback((g, dag) => {
    const lyste = J.haalAf({ v1, v2 }, g, data.verse, rooster)
    const np = { r: rooster, dag, s: g.sleutel, v: 0, t: Date.now() }
    const st = standVir(lyste.v1, lyste.v2, np)
    setV1(lyste.v1); setV2(lyste.v2); setPlek(np)
    skryfNou({ [J.K.gelees]: lyste.v1, [J.K.geleesV2]: lyste.v2, [J.K.plek]: np, [J.K.stand]: st })
  }, [v1, v2, data, rooster, standVir, skryfNou])

  /* ── Die leesplek, terwyl sy lees ── */
  const stoorPlek = useCallback((dag, sleutel, vers) => {
    if (dag !== hervatDag) return            // 'n ander dag bekyk verander nie die hervatplek nie
    const np = { r: rooster, dag, s: sleutel, v: vers, t: Date.now() }
    setPlek(np)
    skryfNou({ [J.K.plek]: np, [J.K.stand]: standVir(v1, v2, np) })
  }, [hervatDag, rooster, skryfNou, standVir, v1, v2])

  const stelLetter = useCallback(rigting => {
    setLetter(l => {
      const n = J.letterNa(l, rigting)
      skryf({ [J.K.letter]: String(n) })
      return n
    })
  }, [])

  /* ── Die foon se terug-knoppie stap BINNE die plan ── */
  const terug = useCallback(() => {
    const a = aansig
    if (a.soort === 'kyk') { setAansig(a.vanAansig); return true }
    if (a.soort === 'lees' || a.soort === 'meer' || a.soort === 'klaar' || a.soort === 'terugblik') {
      if (a.soort === 'klaar') return false
      setAansig({ soort: 'dag', dag: a.dag || hervatDag }); return true
    }
    if (a.soort === 'kalender' || a.soort === 'onvoltooi') { setAansig({ soort: 'meer', dag: a.dag }); return true }
    if (a.soort === 'dag' && a.dag !== hervatDag) { setAansig({ soort: 'dag', dag: hervatDag }); return true }
    return false
  }, [aansig, hervatDag])
  useEffect(() => { if (terugRef) terugRef.current = terug }, [terug, terugRef])
  /* 'n Dubbeltik kan teks blou kies; dit mag nie na die volgende skerm saamkom nie. */
  useEffect(() => { try { window.getSelection().removeAllRanges() } catch { /* ou blaaier */ } }, [aansig])

  /* ── Teken ── */
  if (laaiFout) {
    return (
      <Raam onClose={onClose}>
        <div className="b365-sentrum">
          <p className="b365-boodskap">Die leesplan wil nie oopmaak nie. Kyk of jou foon internet het, en probeer weer.</p>
          <button className="b365-hoof" onClick={() => setPoging(p => p + 1)}>Probeer weer</button>
        </div>
      </Raam>
    )
  }
  if (!data || aansig.soort === 'laai') {
    return <Raam onClose={onClose}><div className="b365-sentrum"><p className="b365-boodskap">Een oomblik…</p></div></Raam>
  }

  const totaal = J.totaalDae(data.plan)
  /* Nooit twee teenstrydige boodskappe nie: kon iets nie gestoor word nie, sê
     die welkom nie "Jou plek is gestoor" nie. */
  const kanNieStoor = !!(nie || stukkend.v1 || stukkend.v2)
  const welkomRou = !welkomWeg ? J.welkom({
    plek: welkomTyd.current, nou: Date.now(), dag: hervatDag,
    dagBegin: !!(lv && (lv.vers > 0 || J.gedeeltesVan(data.plan, hervatDag, data.woorde).some(g => J.isGelees(g, stel, data.verse)))),
  }) : null
  const welkom = welkomRou && kanNieStoor
    ? { reels: welkomRou.reels.filter(r => !/gestoor/.test(r)) }
    : welkomRou

  const gemeen = {
    data, stel, rooster, plek, hervatDag, lv, totaal, letter, welkom, verwyderMerkie,
    gaan: setAansig, onClose,
  }

  const foutBalk = kanNieStoor && (
    <div className="b365-foutbalk" role="alert">
      <span>Ons kon jou plek nie stoor nie.</span>
      <button onClick={() => {
        if (stukkend.v1 || stukkend.v2) {
          if (herstel()) {
            const t = toestandUit(leesRou())
            setStukkend(t.stukkend)
            setV1(J.leesLys(JSON.stringify([...t.v1, ...v1])).lys.filter((x, i, a) => a.indexOf(x) === i))
            setV2(J.leesLys(JSON.stringify([...t.v2, ...v2])).lys.filter((x, i, a) => a.indexOf(x) === i))
          }
          return
        }
        skryfNou(nie)
      }}>Probeer weer</button>
    </div>
  )


  let lyf
  if (aansig.soort === 'lees') {
    lyf = <Leser key={`${aansig.dag}-${aansig.indeks}`} {...gemeen} aansig={aansig}
                 merk={merkSleutels} stoorPlek={stoorPlek} stelLetter={stelLetter} />
  } else if (aansig.soort === 'kyk') {
    lyf = <Kykie aansig={aansig} letter={letter} gaan={setAansig} />
  } else if (aansig.soort === 'klaar') {
    lyf = <Klaar {...gemeen} dag={aansig.dag} nie={kanNieStoor} />
  } else if (aansig.soort === 'meer') {
    lyf = <Meer {...gemeen} dag={aansig.dag} merk={merkSleutels} v2Oop={begin.v2}
                datums={datums} wissel={r => {
                  skryf({ [J.K.rooster]: r }, { stukkend })
                  setRooster(r); setAansig({ soort: 'laai' })
                }} />
  } else if (aansig.soort === 'kalender') {
    lyf = <Kalender {...gemeen} dag={aansig.dag} />
  } else if (aansig.soort === 'onvoltooi') {
    lyf = <Onvoltooi {...gemeen} dag={aansig.dag} />
  } else if (aansig.soort === 'terugblik') {
    lyf = <Terugblik {...gemeen} week={aansig.week} dag={aansig.dag} />
  } else {
    lyf = <Dag {...gemeen} dag={aansig.dag} />
  }

  const kopTerug = aansig.soort === 'dag' && aansig.dag === hervatDag ? null
    : aansig.soort === 'kyk' ? null
    : aansig.soort === 'klaar' ? null
    : { teks: aansig.soort === 'kalender' || aansig.soort === 'onvoltooi' ? 'Terug' : `Terug na Dag ${aansig.soort === 'dag' ? hervatDag : aansig.dag}`, doen: terug }

  return (
    <Raam onClose={onClose} terug={kopTerug} aansig={aansig.soort}>
      {foutBalk}
      {lyf}
    </Raam>
  )
}

/* ── Die raam: kop en lyf ── */
function Raam({ onClose, terug = null, aansig = '', children }) {
  return (
    <div className="b365" data-aansig={aansig}>
      <div className="b365-kop">
        {terug
          ? <button className="b365-terug" onClick={terug.doen}><span aria-hidden="true">‹</span> {terug.teks}</button>
          : <span className="b365-titel">BYBELLEESPLAN</span>}
        <button className="b365-x" onClick={onClose} aria-label="Maak die leesplan toe">✕</button>
      </div>
      {children}
    </div>
  )
}

/* ── Die dagblad ── */
function Dag({ data, stel, plek, hervatDag, lv, totaal, welkom, gaan, dag, onClose, verwyderMerkie }) {
  const gs = J.dagStatus(J.gedeeltesVan(data.plan, dag, data.woorde), stel, data.verse, plek && plek.r && plek.dag === dag ? plek : null)
  const beg = begeleidingVir(data, dag)
  const woorde = gs.reduce((a, g) => a + (g.woorde || 0), 0)
  const klaar = gs.length > 0 && gs.every(g => g.gelees)
  const isHervat = dag === hervatDag
  const lyfRef = useRef(null)
  useEffect(() => { if (lyfRef.current) lyfRef.current.scrollTop = 0 }, [dag])

  let knop
  if (klaar) {
    knop = isHervat
      ? <button className="b365-hoof" onClick={onClose}>Klaar vir vandag</button>
      : <button className="b365-hoof" onClick={() => gaan({ soort: 'dag', dag: hervatDag })}>Terug na Dag {hervatDag}</button>
  } else {
    let i = -1, v = 0
    if (isHervat && lv) { i = lv.indeks; v = lv.vers }
    else i = J.volgendeIndeks(gs, stel, data.verse)
    const g = gs[i]
    const begin = isHervat && lv && lv.begin
    knop = (
      <button className="b365-hoof" onClick={() => gaan({ soort: 'lees', dag, indeks: i, vers: v })}>
        <span className="b365-hoof-1">{begin ? `Begin Dag ${dag}` : isHervat ? 'Lees verder' : `Lees Dag ${dag}`}</span>
        {g && <span className="b365-hoof-2">{naam(g)}{v > 0 ? `, by vers ${v}` : ''}</span>}
      </button>
    )
  }

  return (
    <div className="b365-lyf" ref={lyfRef}>
      <div className="b365-blad">
        {welkom && isHervat && (
          <div className="b365-welkom" role="status">
            {welkom.reels.map((r, k) => <p key={k}>{r}</p>)}
          </div>
        )}
        <p className="b365-dagnr">Dag {dag} <span>van {totaal}</span></p>
        {beg && beg.titel && <h1 className="b365-dagtitel">{beg.titel}</h1>}
        {woorde > 0 && <p className="b365-leestyd">Leestyd: {J.leestyd(woorde).toLowerCase()}</p>}
        {beg && beg.kyk && (
          <p className="b365-kyk"><b>Kyk hiervoor:</b> {beg.kyk}</p>
        )}

        <ul className="b365-lys">
          {gs.map((g, i) => (
            <li key={g.sleutel}>
              <button className={`b365-ry${g.gelees ? ' gelees' : ''}`} onClick={() => gaan({ soort: 'lees', dag, indeks: i, vers: g.halfpad })}>
                <span className="b365-ry-naam">{naam(g)}</span>
                <span className="b365-ry-afd">{J.afdelingVan(g.boek)}</span>
                <span className="b365-ry-stand">
                  {g.gelees ? <><span aria-hidden="true">✓ </span>Gelees</>
                    : g.halfpad ? <><span aria-hidden="true">◐ </span>Halfpad, by vers {g.halfpad}</>
                    : <><span aria-hidden="true">○ </span>Nog nie gelees nie</>}
                </span>
              </button>
              {g.gelees && (
                <button className="b365-verwyder" onClick={() => verwyderMerkie(g, dag)}
                        aria-label={`Verwyder die merkie by ${naam(g)}`}>
                  Verwyder merkie
                </button>
              )}
            </li>
          ))}
        </ul>

        {knop}

        <button className="b365-meer" onClick={() => gaan({ soort: 'meer', dag })}>Meer opsies</button>

        {beg && <Begeleiding beg={beg} />}
      </div>
    </div>
  )
}

/* Die begeleiding hoort by 'n dag se SKRIF, nie by 'n dagnommer nie: 'n dag
   op die ander rooster met dieselfde gedeeltes kry dieselfde teks, en een met
   ander gedeeltes kry niks. */
function begeleidingVir(data, dag) {
  const b = data.beg && data.beg.dae && data.beg.dae[String(dag)]
  if (!b) return null
  const sk = J.gedeeltesVan(data.plan, dag).map(g => g.sleutel)
  return JSON.stringify(sk) === JSON.stringify(b.skrif) ? b : null
}

function Begeleiding({ beg, oop = false }) {
  const [wys, setWys] = useState(oop)
  const [antw, setAntw] = useState(false)
  const v = beg.verband
  return (
    <section className="b365-beg">
      <button className="b365-beg-kop" aria-expanded={wys} onClick={() => setWys(w => !w)}>
        <span>{v && v.soort === 'nader' ? "Kyk 'n bietjie nader" : 'Hoekom lees ons dit saam?'}</span>
        <span aria-hidden="true">{wys ? '−' : '+'}</span>
      </button>
      {wys && (
        <div className="b365-beg-lyf">
          {v && v.teks.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
          {beg.vraag && <>
            <h3>Dink hieroor</h3>
            <p>{beg.vraag}</p>
            {beg.antwoord && (antw
              ? <p className="b365-antw">{beg.antwoord}</p>
              : <button className="b365-stil" onClick={() => setAntw(true)}>Wys die antwoord</button>)}
          </>}
          {beg.doen && <><h3>Doen dit vandag</h3><p>{beg.doen}</p></>}
          {beg.gebed && <><h3>Gebed</h3><p className="b365-gebed">{beg.gebed}</p></>}
          {Array.isArray(beg.help) && beg.help.length > 0 && <Help help={beg.help} />}
        </div>
      )}
    </section>
  )
}

function Help({ help }) {
  const [oop, setOop] = useState(-1)
  return (
    <div className="b365-help">
      <h3>Help my verstaan</h3>
      {help.map((h, i) => (
        <div key={i}>
          <button className="b365-help-kop" aria-expanded={oop === i} onClick={() => setOop(o => (o === i ? -1 : i))}>
            {h.kop}<span aria-hidden="true">{oop === i ? '−' : '+'}</span>
          </button>
          {oop === i && <p>{h.teks}</p>}
        </div>
      ))}
    </div>
  )
}

/* ── Die leser ── */
function Leser({ data, stel, hervatDag, aansig, letter, welkom, merk, stoorPlek, stelLetter, gaan }) {
  const { dag, indeks } = aansig
  const gs = J.gedeeltesVan(data.plan, dag, data.woorde)
  const g = gs[indeks]
  const [verse, setVerse] = useState(null)
  const [fout, setFout] = useState(false)
  const [poging, setPoging] = useState(0)
  const [intro, setIntro] = useState(false)
  const [blad, setBlad] = useState(null)          // { vers, lys }
  const lyfRef = useRef(null)
  const besig = useRef(false)
  const geland = useRef(Date.now())
  const anker = useRef(null)
  const gesprong = useRef(false)
  const plekTyd = useRef(null)
  /* Waar ONS die lyf laas heen gerol het. 'n Rol-gebeurtenis op presies daardie
     plek is nie die leser nie — anders stoor die hervat-sprong (een vers
     vroeër) self 'n nuwe plek, en elke oopmaak kruip sy een vers agteruit. */
  const eieRol = useRef(-1)
  const rolNa = y => { const l = lyfRef.current; if (!l) return; l.scrollTop = y; eieRol.current = l.scrollTop }

  /* Die welkom staan BO die teks (nooit daaroor nie) en gaan vanself weg. Wanneer
     dit weggaan, skuif die rol-lyf met presies sy hoogte, sodat die vers wat sy
     lees nie een pixel spring nie. */
  const wysWelkom = !!(aansig.welkom && welkom && dag === hervatDag)
  const welkomRef = useRef(null)
  const welkomHoogte = useRef(0)
  useLayoutEffect(() => {
    if (wysWelkom) { welkomHoogte.current = welkomRef.current ? welkomRef.current.offsetHeight : 0; return }
    const h = welkomHoogte.current
    welkomHoogte.current = 0
    if (h && lyfRef.current) rolNa(Math.max(0, lyfRef.current.scrollTop - h))
  }, [wysWelkom])

  useEffect(() => {
    let lewendig = true
    setFout(false)
    gabVerse(g.boek, g.hoofstuk)
      .then(v => { if (lewendig) setVerse(v) })
      .catch(() => { if (lewendig) setFout(true) })
    return () => { lewendig = false }
  }, [g.boek, g.hoofstuk, poging])

  const van = g.van || 1
  const tot = verse ? (g.van ? Math.min(g.tot, verse.length) : verse.length) : 0

  /* Die sprong hoort in die effek wat ná die verse se render loop — nooit op
     'n tydhouer nie (sien "'n Sprong na 'n vers" in CLAUDE.md). */
  useLayoutEffect(() => {
    if (!verse || gesprong.current || !lyfRef.current) return
    gesprong.current = true
    const lyf = lyfRef.current
    if (aansig.einde) { rolNa(lyf.scrollHeight); return }
    const doel = aansig.vers > van ? Math.max(van, aansig.vers - OORLAP) : 0
    if (!doel) { rolNa(0); return }
    const el = lyf.querySelector(`[data-v="${doel}"]`)
    if (el) rolNa(el.offsetTop - 8)
  }, [verse])   // eslint-disable-line react-hooks/exhaustive-deps

  /* Watter vers staan bo-aan? */
  const boVers = useCallback(() => {
    const lyf = lyfRef.current
    if (!lyf) return 0
    const els = lyf.querySelectorAll('[data-v]')
    for (const el of els) if (el.offsetTop + el.offsetHeight > lyf.scrollTop + 4) return Number(el.dataset.v)
    return 0
  }, [])

  const opRol = useCallback(() => {
    const l = lyfRef.current
    if (l && Math.abs(l.scrollTop - eieRol.current) < 2) return
    eieRol.current = -1
    clearTimeout(plekTyd.current)
    plekTyd.current = setTimeout(() => {
      const v = boVers()
      if (v) stoorPlek(dag, g.sleutel, v)
    }, 600)
  }, [boVers, stoorPlek, dag, g.sleutel])
  useEffect(() => () => clearTimeout(plekTyd.current), [])

  /* Groter letters: dieselfde vers bly bo. */
  function letters(r) {
    const lyf = lyfRef.current
    const v = boVers()
    if (lyf && v) {
      const el = lyf.querySelector(`[data-v="${v}"]`)
      anker.current = { v, d: el ? el.offsetTop - lyf.scrollTop : 0 }
    }
    stelLetter(r)
  }
  useLayoutEffect(() => {
    const lyf = lyfRef.current
    const a = anker.current
    if (!lyf || !a) return
    anker.current = null
    const el = lyf.querySelector(`[data-v="${a.v}"]`)
    if (el) rolNa(el.offsetTop - a.d)
  }, [letter])

  const gelees = J.isGelees(g, stel, data.verse)
  const ni = J.volgendeIndeks(gs, J.saam([...stel, g.sleutel], []), data.verse, indeks)
  const volgende = ni >= 0 ? gs[ni] : null

  function klaarGelees() {
    /* 'n Dubbeltik merk EEN gedeelte: die slot, en geen druk binne 'n sekonde
       nadat hierdie gedeelte oopgegaan het nie (Psalm 117 is twee verse — die
       volgende knoppie kan presies onder die vinger land). */
    if (besig.current || Date.now() - geland.current < 900) return
    besig.current = true
    try { window.getSelection().removeAllRanges() } catch { /* ou blaaier */ }
    const { klaar } = merk([g.sleutel], dag, { volgende })
    if (klaar) gaan({ soort: 'klaar', dag })
    else if (volgende) gaan({ soort: 'lees', dag, indeks: ni, vers: 0 })
    else gaan({ soort: 'dag', dag })
  }

  const inleiding = data.beg && data.beg.boeke && g.hoofstuk === 1 && van === 1 ? data.beg.boeke[g.boek] : null
  const isEersteKeer = inleiding && J.gedeeltesVan(data.plan, dag).some(x => x.boek === g.boek && x.hoofstuk === 1) &&
    data.plan.dae.findIndex(d => d.l.some(r => r[0] === g.boek)) + 1 === dag

  async function tikVers(n) {
    const lys = await gabVerwysings(g.boek, g.hoofstuk, n)
    setBlad({ vers: n, lys: lys.slice(0, 12) })
  }

  return (
    <>
      <div className="b365-letters">
        <button onClick={() => letters(-1)} disabled={letter <= J.LETTER_MIN}><span aria-hidden="true">A−</span> Kleiner letters</button>
        <button onClick={() => letters(1)} disabled={letter >= J.LETTER_MAKS}><span aria-hidden="true">A+</span> Groter letters</button>
      </div>
      {/* Die welkom staan BUITE die rol-lyf: sy hervat dalk by vers 9, en 'n
          welkom bo-aan die teks sou dan buite sig wees. */}
      {wysWelkom && (
        <div className="b365-welkom b365-welkom-bo" role="status" ref={welkomRef}>
          {welkom.reels.map((r, k) => <p key={k}>{r}</p>)}
        </div>
      )}
      <div className="b365-lyf b365-leeslyf" ref={lyfRef} onScroll={opRol}>
        <div className="b365-blad">
          <p className="b365-leeskop">Dag {dag} · gedeelte {indeks + 1} van {gs.length}{gelees ? ' · ✓ gelees' : ''}</p>
          <h1 className="b365-leestitel">{naam(g)}</h1>
          <p className="b365-ry-afd">{J.afdelingVan(g.boek)}</p>

          {isEersteKeer && (
            <section className="b365-beg b365-intro">
              <button className="b365-beg-kop" aria-expanded={intro} onClick={() => setIntro(i => !i)}>
                <span>Oor die boek {inleiding.naam}</span><span aria-hidden="true">{intro ? '−' : '+'}</span>
              </button>
              {intro && <div className="b365-beg-lyf"><p>{inleiding.teks}</p>{inleiding.kyk && <p><b>Kyk hiervoor:</b> {inleiding.kyk}</p>}</div>}
            </section>
          )}

          {fout && (
            <div className="b365-sentrum">
              <p className="b365-boodskap">Hierdie gedeelte wil nie oopmaak nie. Kyk of jou foon internet het, en probeer weer.</p>
              <button className="b365-hoof" onClick={() => setPoging(p => p + 1)}>Probeer weer</button>
            </div>
          )}
          {!verse && !fout && <p className="b365-boodskap">Een oomblik…</p>}

          {verse && (
            <div className="b365-teks" style={{ fontSize: `${letter}px` }}>
              {verse.slice(van - 1, tot).map((t, i) => {
                const n = van + i
                return (
                  <p key={n} data-v={n} className="b365-vers" onClick={() => tikVers(n)}>
                    <sup>{n}</sup>{t}
                  </p>
                )
              })}
            </div>
          )}

          {verse && (
            <>
              <button className="b365-hoof b365-klaarknop" onClick={klaarGelees}>
                <span className="b365-hoof-1">Klaar gelees</span>
                <span className="b365-hoof-2">{volgende ? `Volgende: ${naam(volgende)}` : `Dit voltooi Dag ${dag}`}</span>
              </button>
              <p className="b365-erkenning">
                {GAB_ERKENNING.naam} · konsep · &copy; {GAB_ERKENNING.kopiereg}<br />
                {GAB_ERKENNING.lisensie} · onveranderd weergegee<br />
                <a href={GAB_ERKENNING.bron} target="_blank" rel="noreferrer">{GAB_ERKENNING.bron.replace('https://', '')}</a>
              </p>
            </>
          )}
        </div>
      </div>

      {blad && (
        <div className="b365-blad-agter" onClick={() => setBlad(null)}>
          <div className="b365-vel" onClick={e => e.stopPropagation()} role="dialog" aria-label={`${naam(g)}:${blad.vers}`}>
            <p className="b365-vel-kop">{boekNaam(g.boek)} {g.hoofstuk}:{blad.vers}</p>
            {blad.lys.length === 0
              ? <p className="b365-boodskap">Daar is geen verwante verse by hierdie vers nie.</p>
              : <>
                <p className="b365-vel-sub">Verse wat hiermee saamhang. Tik op een om dit te lees.</p>
                <div className="b365-vel-lys">
                  {blad.lys.map(([k, h, v, t]) => (
                    <button key={`${k}${h}${v}${t}`} onClick={() => { const bo = boVers(); setBlad(null); gaan({ soort: 'kyk', boek: k, hoofstuk: h, van: v, tot: t || v, terugNaam: naam(g), vanAansig: { ...aansig, vers: bo ? bo + OORLAP : 0, einde: false, welkom: false } }) }}>
                      {boekNaam(k)} {h}:{v}{t ? `–${t}` : ''}
                    </button>
                  ))}
                </div>
              </>}
            <button className="b365-hoof" onClick={() => setBlad(null)}>Maak toe</button>
          </div>
        </div>
      )}
    </>
  )
}

/* ── 'n Kruisverwysing: kyk, en kom terug ── */
function Kykie({ aansig, letter, gaan }) {
  const [verse, setVerse] = useState(null)
  const [fout, setFout] = useState(false)
  useEffect(() => {
    gabVerse(aansig.boek, aansig.hoofstuk).then(setVerse).catch(() => setFout(true))
  }, [aansig.boek, aansig.hoofstuk])
  const van = aansig.van, tot = Math.max(aansig.van, aansig.tot || aansig.van)
  return (
    <div className="b365-lyf">
      <div className="b365-blad">
        <p className="b365-leeskop">Verwante vers</p>
        <h1 className="b365-leestitel">{boekNaam(aansig.boek)} {aansig.hoofstuk}:{van}{tot > van ? `–${tot}` : ''}</h1>
        {fout && <p className="b365-boodskap">Hierdie vers wil nie oopmaak nie. Kyk of jou foon internet het.</p>}
        {verse && (
          <div className="b365-teks" style={{ fontSize: `${letter}px` }}>
            {verse.slice(van - 1, tot).map((t, i) => <p key={i} className="b365-vers"><sup>{van + i}</sup>{t}</p>)}
          </div>
        )}
        <button className="b365-hoof" onClick={() => gaan(aansig.vanAansig)}>Terug na {aansig.terugNaam}</button>
        <p className="b365-erkenning">
          {GAB_ERKENNING.naam} · konsep · &copy; {GAB_ERKENNING.kopiereg}<br />
          {GAB_ERKENNING.lisensie} · onveranderd weergegee
        </p>
      </div>
    </div>
  )
}

/* ── Die dag is klaar ── */
function Klaar({ data, stel, dag, totaal, gaan, onClose, nie }) {
  const beg = begeleidingVir(data, dag)
  const klaarDae = J.klaarDae(data.plan, stel, data.verse)
  const week = J.terugblikWeek(klaarDae)
  const terugblik = week && data.beg && data.beg.terugblik && data.beg.terugblik[String(week)]
  return (
    <div className="b365-lyf">
      <div className="b365-blad">
        <div className="b365-klaar">
          <p className="b365-klaar-kop">Dag {dag} is klaar.</p>
          {!nie && <p className="b365-klaar-sub">Jou plek is gestoor.</p>}
        </div>
        {beg && <Begeleiding beg={beg} />}
        {terugblik && (
          <button className="b365-ry" onClick={() => gaan({ soort: 'terugblik', week, dag })}>
            <span className="b365-ry-naam">{terugblik.titel}</span>
            <span className="b365-ry-stand">Kyk terug na die week</span>
          </button>
        )}
        <button className="b365-hoof" onClick={onClose}>Klaar vir vandag</button>
        <button className="b365-meer" onClick={() => gaan({ soort: 'meer', dag })}>Meer opsies</button>
        {dag >= totaal && J.allesKlaar(data.plan, stel, data.verse) && (
          <p className="b365-klaar-sub">Jy het die hele Bybel gelees.</p>
        )}
      </div>
    </div>
  )
}

function Terugblik({ data, week, dag, gaan }) {
  const t = data.beg && data.beg.terugblik && data.beg.terugblik[String(week)]
  if (!t) return null
  return (
    <div className="b365-lyf">
      <div className="b365-blad">
        <h1 className="b365-dagtitel">{t.titel}</h1>
        <p className="b365-para">{t.ontdekking}</p>
        <h3 className="b365-h3">Dink hieroor</h3>
        <p className="b365-para">{t.vraag}</p>
        <button className="b365-hoof" onClick={() => gaan({ soort: 'klaar', dag })}>Terug</button>
      </div>
    </div>
  )
}

/* ── Meer opsies ── */
function Meer({ data, stel, rooster, dag, hervatDag, totaal, gaan, merk, v2Oop, wissel }) {
  const gs = J.gedeeltesVan(data.plan, dag, data.woorde)
  const klaar = J.dagKlaar(gs, stel, data.verse)
  const klaarDae = J.klaarDae(data.plan, stel, data.verse)
  let hoofstukke = 0
  for (let d = 1; d <= totaal; d++) for (const g of J.gedeeltesVan(data.plan, d)) if (!g.van && J.isGelees(g, stel, data.verse)) hoofstukke++
  const weke = []
  for (let w = 1; w * 7 <= klaarDae; w++) if (data.beg && data.beg.terugblik && data.beg.terugblik[String(w)]) weke.push(w)
  const [wys, setWys] = useState(false)

  const anderPlan = data.ander
  let anderDag = null
  if (anderPlan) anderDag = J.leesVerder(anderPlan, stel, data.verse, null, rooster === 'v2' ? 'v1' : 'v2', data.woorde)

  return (
    <div className="b365-lyf">
      <div className="b365-blad">
        <h1 className="b365-dagtitel">Meer opsies</h1>
        <div className="b365-opsies">
          <button onClick={() => gaan({ soort: 'kalender', dag })}><span aria-hidden="true">📅 </span>Gaan na 'n ander dag</button>
          {dag !== hervatDag && <button onClick={() => gaan({ soort: 'dag', dag: hervatDag })}><span aria-hidden="true">📍 </span>Terug na my plek (Dag {hervatDag})</button>}
          <button onClick={() => gaan({ soort: 'onvoltooi', dag })}><span aria-hidden="true">○ </span>Dae wat nog oop is</button>
          {!klaar && (
            <button onClick={() => {
              const oop = gs.filter(g => !J.isGelees(g, stel, data.verse)).map(g => g.sleutel)
              merk(oop, dag)
              gaan({ soort: 'dag', dag })
            }}><span aria-hidden="true">✓ </span>Merk Dag {dag} as gelees<small>As jy uit jou eie Bybel gelees het</small></button>
          )}
          {klaar && dag < totaal && (
            <button onClick={() => gaan({ soort: 'dag', dag: dag + 1 })}><span aria-hidden="true">▶ </span>Begin Dag {dag + 1}</button>
          )}
          {weke.map(w => (
            <button key={w} onClick={() => gaan({ soort: 'terugblik', week: w, dag })}><span aria-hidden="true">🌻 </span>Terugblik op week {w}</button>
          ))}
          <button onClick={() => sharePlan('Bybelleesplan: die hele Bybel in 365 dae',
            'Ek lees die hele Bybel in 365 dae saam met Daaglikse Hoop. Kom lees saam?')}>
            <span aria-hidden="true">↗ </span>Deel die leesplan
          </button>
        </div>

        <h3 className="b365-h3">Jou jaar</h3>
        <p className="b365-para">Jy het al {klaarDae} van die {totaal} dae gelees, en {hoofstukke} van die 1 189 hoofstukke.</p>

        {v2Oop && anderPlan && (
          <section className="b365-beg">
            <button className="b365-beg-kop" aria-expanded={wys} onClick={() => setWys(w => !w)}>
              <span>{rooster === 'v1' ? 'Die nuwe indeling' : 'Die oorspronklike indeling'}</span>
              <span aria-hidden="true">{wys ? '−' : '+'}</span>
            </button>
            {wys && (
              <div className="b365-beg-lyf">
                <p>{rooster === 'v1'
                  ? "Die nuwe indeling gee elke dag 'n stuk uit die Ou én die Nuwe Testament, met dae wat nader aan mekaar se lengte is."
                  : 'Die oorspronklike indeling lees elke hoofstuk heel, uit drie kante van die Bybel.'}</p>
                <p>Alles wat jy reeds gelees het, bly gelees. {anderDag ? `Jy sal by Dag ${anderDag.dag} voortgaan.` : ''} Jy kan altyd terugkeer.</p>
                <button className="b365-hoof" onClick={() => wissel(rooster === 'v1' ? 'v2' : 'v1')}>
                  {rooster === 'v1' ? 'Gebruik die nuwe indeling' : 'Gaan terug na die oorspronklike indeling'}
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

/* ── Die kalender: simbole EN woorde, nooit net kleur nie ── */
function Kalender({ data, stel, plek, hervatDag, totaal, gaan }) {
  const lyfRef = useRef(null)
  useLayoutEffect(() => {
    const el = lyfRef.current && lyfRef.current.querySelector(`[data-dag="${hervatDag}"]`)
    if (el) lyfRef.current.scrollTop = Math.max(0, el.offsetTop - 120)
  }, [hervatDag])
  const blokke = []
  for (let b = 0; b * 30 < totaal; b++) {
    const dae = []
    for (let d = b * 30 + 1; d <= Math.min(totaal, b * 30 + 30); d++) {
      const gs = J.gedeeltesVan(data.plan, d)
      const gel = gs.filter(g => J.isGelees(g, stel, data.verse)).length
      const s = gel === gs.length ? 'klaar' : gel > 0 || (plek && plek.dag === d && plek.v > 0) ? 'half' : 'oop'
      dae.push({ d, s })
    }
    blokke.push({ van: b * 30 + 1, tot: Math.min(totaal, b * 30 + 30), dae })
  }
  return (
    <div className="b365-lyf" ref={lyfRef}>
      <div className="b365-blad">
        <h1 className="b365-dagtitel">Gaan na 'n ander dag</h1>
        <p className="b365-legende"><span>✓ klaar</span><span>◐ begin</span><span>○ nog nie gelees</span><span>📍 jou plek</span></p>
        {blokke.map(b => (
          <div key={b.van}>
            <h3 className="b365-h3">Dag {b.van}–{b.tot}</h3>
            <div className="b365-rooster">
              {b.dae.map(({ d, s }) => (
                <button key={d} data-dag={d} className={`b365-dagknop ${s}${d === hervatDag ? ' hier' : ''}`}
                        aria-label={`Dag ${d}, ${s === 'klaar' ? 'klaar' : s === 'half' ? 'begin' : 'nog nie gelees nie'}${d === hervatDag ? ', jou plek' : ''}`}
                        onClick={() => gaan({ soort: 'dag', dag: d })}>
                  <span>{d}</span>
                  <small aria-hidden="true">{d === hervatDag ? '📍' : s === 'klaar' ? '✓' : s === 'half' ? '◐' : '○'}</small>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Onvoltooi({ data, stel, hervatDag, totaal, gaan }) {
  /* Net dae tot by die verste dag waar sy al iets gelees het: die toekoms is
     nie "onvoltooid" nie, dit is net nog nie daar nie. */
  let verste = hervatDag
  for (let d = totaal; d > hervatDag; d--) {
    if (J.gedeeltesVan(data.plan, d).some(g => J.isGelees(g, stel, data.verse))) { verste = d; break }
  }
  const dae = []
  for (let d = 1; d <= verste; d++) {
    const gs = J.gedeeltesVan(data.plan, d)
    if (!J.dagKlaar(gs, stel, data.verse)) dae.push({ d, oop: gs.filter(g => !J.isGelees(g, stel, data.verse)) })
  }
  return (
    <div className="b365-lyf">
      <div className="b365-blad">
        <h1 className="b365-dagtitel">Dae wat nog oop is</h1>
        {dae.length === 0 && <p className="b365-para">Jy het geen dae oorgeslaan nie.</p>}
        {dae.map(({ d, oop }) => (
          <button key={d} className="b365-ry" onClick={() => gaan({ soort: 'dag', dag: d })}>
            <span className="b365-ry-naam">Dag {d}{d === hervatDag ? ' · jou plek' : ''}</span>
            <span className="b365-ry-stand">Nog oop: {oop.map(naam).join(', ')}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
