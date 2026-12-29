/* ── Hoop Radio in die admin ──
 *
 * Dewald se "DH Radio"-vouer op sy foon: Musiek (24), Radio klanke (13),
 * TikTok boodskappe (44), een Jingle en een "Speel voor TikTok boodskap".
 * Hierdie oortjie is daardie vouers: een blok per soort, en elke blok neem
 * BAIE lêers op een slag — niemand gaan 44 boodskappe een vir een oplaai nie.
 *
 * · Die lêers gaan na Storage onder `audio/` (plat naam, soos 'n stemnota),
 *   en `audio/` word nooit deur die diensketter gekas nie;
 * · elke lêer se LENGTE word hier gelees (`loadedmetadata`) en saam gestoor —
 *   die programme se "wie middel-in inskakel"-reël het dit later nodig;
 * · die lys self skryf die BEDIENER (`/api/hoop-radio`), met die admin-geheim;
 * · 'n nuwe jingle of intro VERVANG die oue: daar is net een van elk.
 *
 * Wat hy hier kan stel: hoeveel liedjies tussen boodskappe, ná elke
 * hoeveelste boodskap die jingle speel, en hoe laat die dag se PROGRAM speel.
 * Die volgorde self is src/data/hoopRadio.js.
 *
 * ── Programme ──
 * Dewald se stemnotas, in stukke gesny en as 'n TEMA van sowat 'n halfuur
 * saamgestel ("mense wat jou seermaak"). Een tema per dag, om die vaste tyd.
 * Die dele speel in die volgorde van hulle LÊERNAME (1, 2, 3 … — numeries, dus
 * kom 10 ná 9), en 'n tweede oplaai by dieselfde tema sit agteraan. */
import { useEffect, useRef, useState } from 'react'
import { storage } from '../firebase'
import { ref, uploadBytesResumable, getDownloadURL, updateMetadata } from 'firebase/storage'
import { SOORT_NAAM, skoonInstellings, temas, programmeVanDag, vandagSeNota, MENG_NAAM, STYLE, STYL_NAAM, MUSIEKTYE, dagRooster, saDag, mengSiklus, verdeel } from '../data/hoopRadio'
import { lengteVan } from '../utils/klankLengte'
import { radioSyfers } from '../data/radioMeet'
import RadioEksterneAdmin from './RadioEksterneAdmin'
import './RadioAdmin.css'

/* Die foon mag elke radio-lêer self ONTHOU (Dewald, 3 Desember 2026: die
   radio se koste is die data). Sonder hierdie kopstuk gee Storage
   "private, max-age=0" en laai die foon dieselfde liedjie elke keer weer van
   Google af. Dit is VEILIG om dit vir altyd te kas: elke oplaai het 'n eie naam
   (radio_<soort>_<tyd>_…), dus verander 'n lêer nooit onder dieselfde adres nie.
   Dit is die BLAAIER se eie HTTP-kas, wat Range-versoeke reg hanteer — nie die
   diensketter nie, wat klank nooit mag kas nie (CLAUDE.md, die stemboodskap). */
const FOON_KAS = 'public, max-age=31536000, immutable'

const BLOKKE = [
  { soort: 'liedjie', wenk: 'Die liedjies. Hulle word geskommel; elkeen speel een keer voor enige weer speel.', baie: true },
  { soort: 'gasLiedjie', wenk: 'Die JesusPOD-liedjies (net uit jou gelisensieerde albums). Hulle lê in die app se eie Storage, in \'n EIE sak, en speel net as die musiekmengsel hierbo aan is. "Music by JesusPOD.com" wys vanself op die skerm wanneer een speel.', baie: true },
  { soort: 'klank', wenk: 'Die kort radioklanke wat by elke oorgang speel.', baie: true },
  { soort: 'tiktok', wenk: 'Die TikTok-boodskappe. Die intro hieronder speel direk voor elkeen.', baie: true },
  { soort: 'gebed', wenk: 'Kort gebede. Hulle speel tussen die boodskappe in, sonder die TikTok-intro.', baie: true },
  { soort: 'tiktokIntro', wenk: 'Een lêer wat voor elke TikTok-boodskap speel. \'n Nuwe een vervang die oue.', baie: false },
  { soort: 'jingle', wenk: 'Speel ná elke TikTok-boodskap en ná vandag se Daaglikse Hoop, in die plek van die radioklank — nooit by inskakel nie. Ná gebede volgens die getal hierbo. \'n Nuwe een vervang die oue.', baie: false },
  { soort: 'dhIntro', wenk: 'Een kort opname wat DIREK voor vandag se Daaglikse Hoop-boodskap speel, bv. "Dit is tyd vir vandag se Daaglikse Hoop." \'n Nuwe een vervang die oue.', baie: false },
  /* Dewald, 11 Desember 2026: die gebede vir die week, die naweek en die maand.
     Elkeen speel op sy eie dag op die gebed-tye; sien weekGebedeVanDag. */
  { soort: 'gebedSondag', wenk: 'Speel elke SONDAG op die gebed-tye. Hy speel elke Sondag totdat jy \'n nuwe een oplaai — \'n nuwe een vervang die oue.', baie: false },
  { soort: 'gebedMaandag', wenk: 'Speel elke MAANDAG op die gebed-tye. \'n Nuwe een vervang die oue.', baie: false },
  { soort: 'gebedNaweek', wenk: 'Speel elke VRYDAG op die gebed-tye. \'n Nuwe een vervang die oue.', baie: false },
  { soort: 'gebedMaand', wenk: 'Speel op die 1STE van elke maand op die gebed-tye. Val die 1ste op \'n Sondag, Maandag of Vrydag, speel hierdie een eerste en die week se gebed direk daarna. \'n Nuwe een vervang die oue.', baie: false },
]

const GEBED_SOORTE = [
  ['gebedSondag', 'Sondag'], ['gebedMaandag', 'Maandag'], ['gebedNaweek', 'Vrydag'], ['gebedMaand', 'Die 1ste van die maand'],
]

function naamVan(lêer) {
  return String(lêer.name || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ').trim()
}

function minute(s) {
  const n = Math.round(Number(s) || 0)
  return n ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : ''
}

export default function RadioAdmin({ geheim }) {
  const [items, setItems] = useState(null)
  const [ins, setIns] = useState(skoonInstellings())
  const [fout, setFout] = useState('')
  const [besig, setBesig] = useState(null)       // { soort, klaar, totaal, pers }
  const [insBesig, setInsBesig] = useState(false)
  const [insStoor, setInsStoor] = useState('')
  const insette = useRef({})
  const [tema, setTema] = useState('')
  /* Die gebruik-getalle word op 'n KNOPPIE gehaal, nie by elke oopmaak nie —
     dit is tien dokument-lesings (dieselfde besluit as Reels se getalle). */
  const [syfers, setSyfers] = useState(null)
  const [syferBesig, setSyferBesig] = useState(false)
  async function haalSyfers() {
    setSyferBesig(true)
    try { const d = await pos({ doen: 'tellers' }); setSyfers(radioSyfers(d.tellers)) }
    catch (e) { setSyfers({ fout: e.message }) }
    setSyferBesig(false)
  }

  async function pos(liggaam) {
    const r = await fetch('/api/hoop-radio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-sorg-geheim': geheim || '' },
      body: JSON.stringify(liggaam),
    })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(d.fout || `Fout ${r.status}`)
    return d
  }

  async function laai() {
    try {
      const d = await pos({ doen: 'lees' })
      setItems(d.items || [])
      setIns(skoonInstellings(d.instellings))
      setFout('')
    } catch (e) { setFout('Kon nie die radio se lys lees nie: ' + e.message) }
  }
  useEffect(() => { laai() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  /* Die gasmusiek se kunstenaar en album, saam met die oplaai gestoor. */
  const [gasKop, setGasKop] = useState({ kunstenaar: '', album: '' })

  async function stelStyl(it, styl) {
    try { await pos({ doen: 'wysig', id: it.id, styl }); setItems(l => l.map(x => (x.id === it.id ? { ...x, styl: styl || undefined } : x))) }
    catch (e) { setFout('Kon nie die styl stoor nie: ' + e.message) }
  }

  /* Die mengsel se getalle: wat die rooster die volgende 7 en 28 dae SAL speel,
     met die lys soos hy nou is. Op 'n knoppie — dit bou elke dag se rooster. */
  const [meng, setMeng] = useState(null)
  function telMeng() {
    const vandag = saDag(Date.now())
    const tel = dae => {
      const t = { eie: 0, gas: 0, eieS: 0, gasS: 0 }
      for (let d = vandag; d < vandag + dae; d++) {
        for (const e of dagRooster(items, ins, d)) {
          if (e.item.rol !== 'liedjie') continue
          const k = e.item.soort === 'gasLiedjie' ? 'gas' : 'eie'
          t[k]++; t[k + 'S'] += (e.einde - e.begin) / 1000
        }
      }
      return t
    }
    setMeng({ w: tel(7), m: tel(28) })
  }

  async function laaiOp(soort, lêers, program) {
    const lys = Array.from(lêers || []).filter(f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|opus)$/i.test(f.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
    if (!lys.length) { setFout('Kies klanklêers (mp3, m4a, wav).'); return }
    if (soort === 'programdeel' && !program) { setFout('Tik eers die tema se naam.'); return }
    const reeds = soort === 'programdeel' ? (items || []).filter(i => i.soort === 'programdeel' && i.program === program) : []
    let volgorde = reeds.reduce((m, i) => Math.max(m, Number(i.volgorde) || 0), 0)
    const blok = BLOKKE.find(b => b.soort === soort)
    const enkel = blok ? !blok.baie : false
    const werk = enkel ? lys.slice(0, 1) : lys
    setFout('')
    const oud = enkel ? (items || []).filter(i => i.soort === soort) : []
    const nuut = []
    const misluk = []
    for (let i = 0; i < werk.length; i++) {
      const f = werk[i]
      setBesig({ soort, klaar: i, totaal: werk.length, pers: 0 })
      try {
        const duur = await lengteVan(f)
        const ext = (f.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3'
        const veilig = naamVan(f).replace(/[^a-zA-Z0-9]/g, '_').slice(0, 40) || 'klank'
        const sRef = ref(storage, `audio/radio_${soort}_${Date.now()}_${veilig}.${ext}`)
        const url = await new Promise((reg, verkeerd) => {
          const t = uploadBytesResumable(sRef, f, { contentType: f.type || 'audio/mpeg', cacheControl: FOON_KAS })
          t.on('state_changed',
            s => setBesig({ soort, klaar: i, totaal: werk.length, pers: Math.round(s.bytesTransferred / s.totalBytes * 100) }),
            verkeerd,
            async () => { try { reg(await getDownloadURL(t.snapshot.ref)) } catch (e) { verkeerd(e) } })
        })
        const it = { soort, naam: naamVan(f) || 'Sonder naam', url, duur }
        if (soort === 'gasLiedjie') { it.kunstenaar = gasKop.kunstenaar; it.album = gasKop.album }
        if (soort === 'programdeel') { it.program = program; it.volgorde = ++volgorde }
        nuut.push(it)
        // Elke 10 lêers skryf ons reeds: val die blad halfpad toe, is die
        // werk tot dusver nie weg nie.
        if (nuut.length >= 10) { await pos({ doen: 'voegBy', items: nuut.splice(0) }) }
      } catch (e) { misluk.push(f.name) }
    }
    try {
      if (nuut.length) await pos({ doen: 'voegBy', items: nuut })
      for (const o of oud) await pos({ doen: 'verwyder', id: o.id })
    } catch (e) { setFout('Die lys kon nie gestoor word nie: ' + e.message) }
    setBesig(null)
    if (misluk.length) setFout(`${misluk.length} lêer(s) kon nie oplaai nie: ${misluk.slice(0, 5).join(', ')}${misluk.length > 5 ? '…' : ''}`)
    if (insette.current[soort]) insette.current[soort].value = ''
    laai()
  }

  async function verwyderTema(naam, dele) {
    if (!window.confirm(`Haal die hele tema "${naam}" uit (${dele.length} dele)?`)) return
    try { for (const d of dele) await pos({ doen: 'verwyder', id: d.id }); laai() } catch (e) { setFout(e.message) }
  }

  async function verwyder(it) {
    if (!window.confirm(`Haal "${it.naam}" uit die radio?`)) return
    try { await pos({ doen: 'verwyder', id: it.id }); laai() } catch (e) { setFout(e.message) }
  }

  /* Lêers wat opgelaai is voordat FOON_KAS bestaan het, kry dit hier. Elke
     lêer is een metadata-skryf; misluk een, gaan die res voort. */
  const [kasBesig, setKasBesig] = useState('')
  async function stelOuKas() {
    // Net die radio se EIE lêers — nooit Luister se stemboodskappe nie.
    const lys = (items || []).filter(i => i.soort !== 'daaglikseHoop')
    if (!lys.length) return
    let goed = 0, sleg = 0
    for (let i = 0; i < lys.length; i++) {
      setKasBesig(`Besig: ${i + 1} van ${lys.length}`)
      try { await updateMetadata(ref(storage, lys[i].url), { cacheControl: FOON_KAS }); goed++ } catch { sleg++ }
    }
    setKasBesig(sleg ? `✅ ${goed} reg · ${sleg} kon nie` : `✅ Al ${goed} lêers bly nou op die foon`)
  }

  async function stoorIns() {
    setInsBesig(true); setInsStoor('')
    try {
      const d = await pos({ doen: 'instellings', ...ins })
      setIns(skoonInstellings(d.instellings)); setInsStoor('✅ Gestoor. Fone kry dit binne \'n paar minute.')
    } catch (e) { setInsStoor('Kon nie stoor nie: ' + e.message) }
    setInsBesig(false)
  }

  return (
    <div className="rda">
      <div className="admin-section">
        <div className="admin-section-title">📻 Hoop Radio</div>
        <p className="rda-wenk">Liedjie → radioklank → liedjie → radioklank → TikTok-intro → boodskap → jingle → liedjie. Drie keer 'n dag speel vandag se Daaglikse Hoop-boodskap. Almal hoor op dieselfde oomblik dieselfde ding, soos 'n regte radio.</p>
        <button className="rda-oop" onClick={() => window.dispatchEvent(new CustomEvent('open-hoop-radio'))}>▶ Maak die radio oop</button>
      </div>

      <div className="admin-section rda-meet">
        <div className="admin-section-title">📊 Word die radio gebruik?</div>
        <p className="rda-wenk">Net totale — geen name, geen fone. Een "keer" is een oopmaak van die radio. "Geluister" is tyd wat die klank werklik speel, nie tyd wat die skerm oop is nie.</p>
        <button className="rda-stoor rda-meetknop" onClick={haalSyfers} disabled={syferBesig}>{syferBesig ? 'Besig…' : (syfers ? '↻ Haal weer' : 'Wys die getalle')}</button>
        {syfers && syfers.fout && <p className="rda-fout">Kon nie die getalle haal nie: {syfers.fout}</p>}
        {syfers && !syfers.fout && (
          <>
            <div className="rda-syfers">
              <div><b>{syfers.oop}</b><span>keer oopgemaak</span></div>
              <div><b>{syfers.speel}</b><span>op speel gedruk</span></div>
            </div>
            <ul className="rda-lys rda-meetlys">
              {syfers.rye.map(ry => (
                <li key={ry.merk}><span className="rda-naam">{ry.woorde}</span><span className="rda-duur"><b>{ry.aantal}</b></span></li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="admin-section">
        <div className="admin-section-title">Hoe die radio speel</div>
        <label className="rda-getal">
          <span>Liedjies tussen boodskappe</span>
          <input type="number" min="1" max="10" value={ins.liedjiesTussen}
            onChange={e => setIns(v => ({ ...v, liedjiesTussen: e.target.value }))} />
        </label>
        <label className="rda-getal">
          <span>Jingle ná elke … gebede <small>(1 = ná elke gebed, 0 = nooit). Ná elke TikTok-boodskap en vandag se Daaglikse Hoop speel die jingle altyd.</small></span>
          <input type="number" min="0" max="20" value={ins.jingleElke}
            onChange={e => setIns(v => ({ ...v, jingleElke: e.target.value }))} />
        </label>
        <label className="rda-getal">
          <span>Program speel elke dag om <small>(SA-tyd; leeg = geen program)</small></span>
          <input type="time" value={ins.programTyd || ''} className="rda-tyd"
            onChange={e => setIns(v => ({ ...v, programTyd: e.target.value }))} />
        </label>
        <button className="rda-stoor rda-insstoor" onClick={stoorIns} disabled={insBesig}>{insBesig ? 'Besig…' : 'Stoor'}</button>
        {insStoor && <p className="rda-wenk">{insStoor}</p>}
      </div>

      {items && (() => {
        /* ── Die musiekmengsel (Dewald, 29 Desember 2026) ──
           Een hoofskakelaar en drie keuses. Af = die radio presies soos hy was. */
        const eie = items.filter(i => i.soort === 'liedjie').length
        const gas = items.filter(i => i.soort === 'gasLiedjie').length
        const aktief = !!mengSiklus(ins, verdeel(items))
        const sonderStyl = items.filter(i => (i.soort === 'liedjie' || i.soort === 'gasLiedjie') && !i.styl).length
        const m = s => `${Math.round(s / 60)} min`
        return (
          <div className="admin-section rda-blok" data-soort="meng">
            <div className="admin-section-title">🎶 Musiekmengsel</div>
            <p className="rda-wenk">Jou eie Afrikaanse liedjies ({eie}) en die JesusPOD-gasmusiek ({gas}). Die boodskappe, gebede en programme verander nie — net watter liedjie in 'n liedjie-beurt speel. Liedjies tussen boodskappe bly <b>{ins.liedjiesTussen}</b>.</p>
            <label className="rda-skakel">
              <input type="checkbox" checked={!!ins.jesusPod} onChange={e => setIns(v => ({ ...v, jesusPod: e.target.checked }))} />
              <span>JesusPOD-musiek aan</span>
            </label>
            <div className="rda-keuses" role="radiogroup" aria-label="Die verhouding">
              {Object.keys(MENG_NAAM).map(k => (
                <label key={k} className={`rda-keuse ${ins.musiekMeng === k ? 'gekies' : ''}`}>
                  <input type="radio" name="rda-meng" checked={ins.musiekMeng === k} onChange={() => setIns(v => ({ ...v, musiekMeng: k }))} />
                  {MENG_NAAM[k]}
                </label>
              ))}
            </div>
            <p className="rda-wenk" data-meng={aktief ? 'aan' : 'af'}>{aktief
              ? `Aan: ${MENG_NAAM[ins.musiekMeng]}. Die dag begin altyd met een van jou liedjies.`
              : (ins.jesusPod && !gas ? 'Aan, maar daar is nog geen JesusPOD-liedjies nie — die radio speel net jou musiek. Laai hulle heel onder op.' : 'Af — die radio speel net jou musiek, presies soos voorheen.')}</p>
            <button className="rda-stoor rda-mengstoor" onClick={stoorIns} disabled={insBesig}>{insBesig ? 'Besig…' : 'Stoor'}</button>
            {insStoor && <p className="rda-wenk">{insStoor}</p>}
            <p className="rda-wenk"><b>Musiektye</b> (SA-tyd) — dan kies die radio eerste liedjies met daardie styl, binne die beurt se bron: {MUSIEKTYE.map(t => `${t.titel} (${t.dae.length === 7 ? 'elke aand' : ['So', 'Ma', 'Di', 'Wo', 'Do', 'Vr', 'Sa'][t.dae[0]]} ${t.van}–${t.tot})`).join(' · ')}. Gee elke liedjie hieronder 'n styl.{sonderStyl ? ` ${sonderStyl} liedjie(s) het nog geen styl nie.` : ''}</p>
            <button className="rda-stoor rda-meetknop rda-mengtel" onClick={telMeng}>{meng ? '↻ Tel weer' : 'Wys die verhouding'}</button>
            {meng && (
              <ul className="rda-lys rda-meetlys rda-mengsyfers">
                <li><span className="rda-naam">Volgende 7 dae: jou liedjies</span><span className="rda-duur"><b>{meng.w.eie}</b> · {m(meng.w.eieS)}</span></li>
                <li><span className="rda-naam">Volgende 7 dae: JesusPOD</span><span className="rda-duur"><b>{meng.w.gas}</b> · {m(meng.w.gasS)}</span></li>
                <li><span className="rda-naam">Volgende 28 dae: jou liedjies</span><span className="rda-duur"><b>{meng.m.eie}</b> · {m(meng.m.eieS)}</span></li>
                <li><span className="rda-naam">Volgende 28 dae: JesusPOD</span><span className="rda-duur"><b>{meng.m.gas}</b> · {m(meng.m.gasS)}</span></li>
              </ul>
            )}
            {meng && <p className="rda-wenk">Uit die rooster self, met die lys en instellings soos hulle nou is (gestoor of nie).</p>}
          </div>
        )
      })()}

      {items && <RadioEksterneAdmin pos={pos} ins={ins} setIns={setIns} stoorIns={stoorIns} insBesig={insBesig} />}

      {items && (() => {
        /* Vandag se Daaglikse Hoop-boodskap (Dewald, 4 Desember 2026). Die
           boodskap self kom uit Luister se notas — hier word net die TYE
           gekies. Drie gleuwe; 'n leë gleuf speel nie. */
        const nota = vandagSeNota(items, Date.now())
        const gleuwe = [0, 1, 2].map(i => (ins.dhTye || [])[i] || '')
        const stel = (i, t) => setIns(v => { const g = [0, 1, 2].map(k => (v.dhTye || [])[k] || ''); g[i] = t; return { ...v, dhTye: g } })
        const aan = gleuwe.filter(Boolean)
        const intro = items.some(i => i.soort === 'dhIntro')
        return (
          <div className="admin-section rda-blok" data-soort="dh">
            <div className="admin-section-title">☀️ Vandag se Daaglikse Hoop op die radio</div>
            <p className="rda-wenk">Die boodskap wat jy elke oggend op Luister oplaai, speel op hierdie tye: radioklank → die aankondiging → die boodskap → jingle → musiek. Net die boodskap VIR VANDAG — is hy nog nie op nie, word daardie keer oorgeslaan. Speel 'n tema op daardie tyd, kom die boodskap direk daarna.</p>
            {nota
              ? <p className="rda-vandag" data-dh="ja">Vandag: <b>{nota.naam}</b>{nota.duur ? ` · ${minute(nota.duur)}` : ''}</p>
              : <p className="rda-wenk" data-dh="nee"><b>Nog geen boodskap vir vandag nie.</b> Sodra jy een op Luister oplaai, speel hy op die tye hieronder.</p>}
            {nota && !nota.duur && <p className="rda-wenk">Die radio ken hierdie boodskap se lengte nie (hy is opgelaai voor die radio dit gelees het) en skat 5 minute. Môre se boodskap se lengte word by die oplaai gelees.</p>}
            <div className="rda-dhtye">
              {gleuwe.map((t, i) => (
                <input key={i} type="time" value={t} className="rda-dhtyd" aria-label={`Tyd ${i + 1}`}
                  onChange={e => stel(i, e.target.value)} />
              ))}
            </div>
            <p className="rda-wenk">{aan.length ? `${aan.length} keer per dag (SA-tyd). Maak 'n tyd leeg om hom af te skakel.` : 'Af — die boodskap speel nie op die radio nie.'}</p>
            <button className="rda-stoor rda-dhstoor" onClick={stoorIns} disabled={insBesig}>{insBesig ? 'Besig…' : 'Stoor die tye'}</button>
            {insStoor && <p className="rda-wenk">{insStoor}</p>}
            {!intro && <p className="rda-wenk">Die aankondiging laai jy heel onder op ("{SOORT_NAAM.dhIntro}"). Sonder een speel net die boodskap.</p>}
          </div>
        )
      })()}

      {items && (() => {
        /* Die gebede vir die week, die naweek en die maand (Dewald, 11 Desember
           2026). Hier net die TYE en wat reeds opgelaai is; die lêers self laai
           hy in die vier blokke heel onder op. */
        const gleuwe = [0, 1, 2].map(i => (ins.gebedTye || [])[i] || '')
        const stel = (i, t) => setIns(v => { const g = [0, 1, 2].map(k => (v.gebedTye || [])[k] || ''); g[i] = t; return { ...v, gebedTye: g } })
        const aan = gleuwe.filter(Boolean)
        return (
          <div className="admin-section rda-blok" data-soort="gebede">
            <div className="admin-section-title">🙏 Gebed vir die week, die naweek en die maand</div>
            <p className="rda-wenk">Elke gebed speel op sy eie dag op hierdie tye: radioklank → die gebed → jingle → musiek. Speel iets anders op daardie oomblik (die Daaglikse Hoop of 'n tema), kom die gebed direk daarna.</p>
            <ul className="rda-gebede">
              {GEBED_SOORTE.map(([soort, dag]) => {
                const het = items.find(i => i.soort === soort)
                return <li key={soort} data-gebed={soort}><b>{dag}:</b> {het ? `${het.naam}${het.duur ? ` · ${minute(het.duur)}` : ''}` : 'nog niks opgelaai nie'}</li>
              })}
            </ul>
            <div className="rda-dhtye">
              {gleuwe.map((t, i) => (
                <input key={i} type="time" value={t} className="rda-gebedtyd" aria-label={`Gebed-tyd ${i + 1}`}
                  onChange={e => stel(i, e.target.value)} />
              ))}
            </div>
            <p className="rda-wenk">{aan.length ? `${aan.length} keer op die dag (SA-tyd). Maak 'n tyd leeg om hom af te skakel.` : 'Af — die gebede speel nie op die radio nie.'}</p>
            <button className="rda-stoor rda-gebedstoor" onClick={stoorIns} disabled={insBesig}>{insBesig ? 'Besig…' : 'Stoor die tye'}</button>
            <p className="rda-wenk">Laai die gebede heel onder op, in die vier blokke wat met "Gebed vir die" begin.</p>
          </div>
        )
      })()}

      {items && items.length > 0 && (
        <div className="admin-section">
          <div className="admin-section-title">Data spaar</div>
          <p className="rda-wenk">Nuwe lêers bly vanself op die luisteraar se foon, sodat 'n liedjie net die eerste keer afgelaai word. Het jy lêers opgelaai voor 3 Desember? Druk een keer hier, dan kry hulle dit ook.</p>
          <button className="rda-stoor" onClick={stelOuKas} disabled={!!kasBesig && kasBesig.startsWith('Besig')}>Laat ou lêers ook op die foon bly</button>
          {kasBesig && <p className="rda-wenk">{kasBesig}</p>}
        </div>
      )}

      {fout && <p className="rda-fout">{fout}</p>}
      {items === null && !fout && <p className="rda-wenk">Besig om te laai…</p>}

      {items && BLOKKE.map(b => {
        const hier = items.filter(i => i.soort === b.soort)
        const dié = besig && besig.soort === b.soort
        return (
          <div className="admin-section rda-blok" key={b.soort} data-soort={b.soort}>
            <div className="admin-section-title">{SOORT_NAAM[b.soort]} <span className="rda-tel">{hier.length}</span></div>
            <p className="rda-wenk">{b.wenk}</p>
            {b.soort === 'gasLiedjie' && (
              <div className="rda-gaskop">
                <input placeholder="Kunstenaar (vir die krediet)" value={gasKop.kunstenaar} onChange={e => setGasKop(v => ({ ...v, kunstenaar: e.target.value }))} disabled={!!besig} />
                <input placeholder="Album" value={gasKop.album} onChange={e => setGasKop(v => ({ ...v, album: e.target.value }))} disabled={!!besig} />
              </div>
            )}
            <label className={`rda-kies ${besig ? 'gesper' : ''}`}>
              {b.baie ? '↑ Kies lêers (een of baie)' : (hier.length ? '↻ Vervang' : '↑ Kies die lêer')}
              <input type="file" accept="audio/*" multiple={b.baie} disabled={!!besig}
                ref={el => { insette.current[b.soort] = el }}
                onChange={e => laaiOp(b.soort, e.target.files)} />
            </label>
            {dié && (
              <p className="rda-vordering">Laai op: {besig.klaar + 1} van {besig.totaal} · {besig.pers}%</p>
            )}
            {hier.length > 0 && (
              <ul className="rda-lys">
                {hier.map(it => (
                  <li key={it.id}>
                    <span className="rda-naam">{it.naam}{it.kunstenaar ? <small> · {it.kunstenaar}{it.album ? ` · ${it.album}` : ''}</small> : null}</span>
                    {(b.soort === 'liedjie' || b.soort === 'gasLiedjie') && (
                      <select className={`rda-styl ${it.styl ? '' : 'leeg'}`} value={it.styl || ''} onChange={e => stelStyl(it, e.target.value)} aria-label={`Styl van ${it.naam}`}>
                        <option value="">Styl?</option>
                        {STYLE.map(st => <option key={st} value={st}>{STYL_NAAM[st]}</option>)}
                      </select>
                    )}
                    <span className="rda-duur">{minute(it.duur)}</span>
                    <button className="rda-weg" onClick={() => verwyder(it)} aria-label={`Haal ${it.naam} uit`}>🗑</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      })}

      {items && (() => {
        const lys = temas(items)
        const vandag = programmeVanDag(items, ins.programTyd, Date.now())[1]
        const dié = besig && besig.soort === 'programdeel'
        return (
          <div className="admin-section rda-blok" data-soort="programdeel">
            <div className="admin-section-title">🎙️ Programme (stemnota-temas) <span className="rda-tel">{lys.length}</span></div>
            <p className="rda-wenk">Een tema per dag, om die tyd hierbo. Gee die lêers name wat met 'n nommer begin (1, 2, 3 …) — so weet die radio die volgorde. Laai jy later nog dele by dieselfde tema op, kom hulle agteraan.</p>
            {vandag && <p className="rda-vandag">Vandag om {ins.programTyd}: <b>{vandag.titel}</b></p>}
            {!ins.programTyd && lys.length > 0 && <p className="rda-wenk"><b>Nog geen tyd gekies nie</b> — die temas speel eers wanneer jy hierbo 'n tyd stoor.</p>}
            <input className="rda-tema" list="rda-temas" placeholder="Die tema se naam, bv. Mense wat jou seermaak"
              value={tema} onChange={e => setTema(e.target.value)} disabled={!!besig} />
            <datalist id="rda-temas">{lys.map(t => <option key={t.naam} value={t.naam} />)}</datalist>
            <label className={`rda-kies ${besig || !tema.trim() ? 'gesper' : ''}`}>
              ↑ Kies die dele (een of baie)
              <input type="file" accept="audio/*" multiple disabled={!!besig || !tema.trim()}
                ref={el => { insette.current.programdeel = el }}
                onChange={e => laaiOp('programdeel', e.target.files, tema.replace(/\s+/g, ' ').trim())} />
            </label>
            {dié && <p className="rda-vordering">Laai op: {besig.klaar + 1} van {besig.totaal} · {besig.pers}%</p>}
            {lys.map(t => {
              const lengte = t.dele.reduce((s, d) => s + (Number(d.duur) || 0), 0)
              return (
                <div className="rda-temablok" key={t.naam}>
                  <div className="rda-temakop">
                    <span className="rda-naam"><b>{t.naam}</b> · {t.dele.length} dele{lengte ? ` · ${minute(lengte)}` : ''}</span>
                    <button className="rda-weg" onClick={() => verwyderTema(t.naam, t.dele)} aria-label={`Haal tema ${t.naam} uit`}>🗑</button>
                  </div>
                  <ul className="rda-lys">
                    {t.dele.map((d, i) => (
                      <li key={d.id}>
                        <span className="rda-duur">{i + 1}.</span>
                        <span className="rda-naam">{d.naam}</span>
                        <span className="rda-duur">{minute(d.duur)}</span>
                        <button className="rda-weg" onClick={() => verwyder(d)} aria-label={`Haal ${d.naam} uit`}>🗑</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        )
      })()}
    </div>
  )
}
