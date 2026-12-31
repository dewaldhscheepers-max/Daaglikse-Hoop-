// node src/data/radioEksterne.toets.mjs
//
// Die eksterne programme (Dewald, 29 Desember 2026): die toevoer-leser, die
// beplanner, en die dokument se aanvaardingsgevalle teen die egte rooster.
import { deelVan, sprekerVan, kanaalUit, geldigTot, BRONNE, GLEUWE, bronVirGleuf, kandidateVirGleuf, magSpeel, ontleedToevoer, geskik, duurUit, klaarVoor, beplan, uitsendingItems, eksternVanDag, eksternKeuse, dagVanDatum, datumVanDag, OORGANG_S } from './radioEksterne.js'
import { dagRooster, saDag, weekRooster } from './hoopRadio.js'

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d !== undefined ? JSON.stringify(d).slice(0, 400) : '') } }
const sa = s => Date.parse(s + '+02:00')
const hm = ms => new Date(ms + 2 * 3600e3).toISOString().slice(11, 19)

// ── Die bronne en gleuwe ──
eis('14 bronne', BRONNE.length === 14 && new Set(BRONNE.map(b => b.id)).size === 14)
eis('21 gleuwe per week (31 Des 2026: + 21:30 Maandag tot Saterdag)', GLEUWE.length === 21)
eis('elke gleuf se bron bestaan', GLEUWE.every(g => g.bronne.every(b => BRONNE.some(x => x.id === b))))
const g7 = GLEUWE.find(g => g.id === '7-pm')
eis('3 Jan 2027: 2819', bronVirGleuf(g7, dagVanDatum('2027-01-03')) === 'church2819')
eis('10 Jan 2027: Transformation', bronVirGleuf(g7, dagVanDatum('2027-01-10')) === 'transformation')
eis('17 Jan 2027: 2819', bronVirGleuf(g7, dagVanDatum('2027-01-17')) === 'church2819')
eis('27 Des 2026 (voor die anker): Transformation', bronVirGleuf(g7, dagVanDatum('2026-12-27')) === 'transformation')
eis('Maandag-oggend: Joyce', bronVirGleuf(GLEUWE[0], dagVanDatum('2027-01-04')) === 'joyce15')

eis('magSpeel: af', !magSpeel({ aan: false, regte: { bewys: 'e-pos 1 Jan' } }))
eis('magSpeel: aan sonder bewys', !magSpeel({ aan: true, regte: {} }))
eis('magSpeel: aan met bewys maar GEEN einddatum → nee (onbekend is nie onbeperk nie)', !magSpeel({ aan: true, regte: { bewys: 'e-pos van Life.Church, 2 Jan 2027' } }))
eis('magSpeel: aan met bewys en uitdruklik onbeperk', magSpeel({ aan: true, regte: { bewys: 'e-pos van Life.Church, 2 Jan 2027', onbeperk: true } }))
eis('magSpeel: aan met bewys en verval-datum', magSpeel({ aan: true, regte: { bewys: 'e-pos van Life.Church, 2 Jan 2027', verval: '2027-12-31' } }))
eis("magSpeel: 'true' is nie aan nie", !magSpeel({ aan: 'true', regte: { bewys: 'xxxx' } }))

// ── Die toevoer ──
eis('duur 1:02:03', duurUit('1:02:03') === 3723)
eis('duur 25:30', duurUit('25:30') === 1530)
eis('duur 1800', duurUit('1800') === 1800)
eis('duur gemors', duurUit('lank') === 0)
const XML = `<?xml version="1.0"?><rss><channel><title>Toets</title>
<item><title><![CDATA[Faith & Fear: Part 1]]></title><guid isPermaLink="false">abc-1</guid><pubDate>Mon, 04 Jan 2027 08:00:00 GMT</pubDate>
<enclosure url="https://cdn.example.org/a1.mp3?x=1&amp;y=2" length="12345" type="audio/mpeg"/><itunes:duration>24:10</itunes:duration><itunes:author>Joyce Meyer</itunes:author></item>
<item><title>Trailer: Season 3</title><guid>abc-2</guid><enclosure url="https://cdn.example.org/t.mp3" type="audio/mpeg"/><itunes:duration>90</itunes:duration><itunes:episodeType>trailer</itunes:episodeType></item>
<item><title>Video only</title><guid>abc-3</guid><enclosure url='https://cdn.example.org/v.mp4' type='video/mp4'/><itunes:duration>1200</itunes:duration></item>
<item><title>Join our fundraiser &#8211; give today</title><guid>abc-4</guid><enclosure url="https://cdn.example.org/f.mp3" type="audio/mpeg"/><itunes:duration>1500</itunes:duration></item>
<item><title>Geen lengte</title><guid>abc-5</guid><enclosure url="https://cdn.example.org/n.mp3" type="audio/mpeg"/></item>
</channel></rss>`
const eps = ontleedToevoer(XML)
eis('vyf items', eps.length === 5)
eis('CDATA en &amp;', eps[0].titel === 'Faith & Fear: Part 1' && eps[0].url === 'https://cdn.example.org/a1.mp3?x=1&y=2', eps[0])
eis('guid, datum, duur, spreker', eps[0].guid === 'abc-1' && eps[0].datum === Date.UTC(2027, 0, 4, 8) && eps[0].duur === 1450 && eps[0].spreker === 'Joyce Meyer')
eis('enkel aanhalingstekens', eps[2].url === 'https://cdn.example.org/v.mp4' && eps[2].tipe === 'video/mp4')
eis('&#8211;', eps[3].titel.includes('–'))
eis('geskik: gewone episode', geskik(eps[0]).ja)
eis('nie: trailer', !geskik(eps[1]).ja)
eis('nie: video', !geskik(eps[2]).ja)
eis('nie: fondsinsameling', !geskik(eps[3]).ja)
eis('nie: lengte onbekend', !geskik(eps[4]).ja)
eis('nie: http', !geskik({ ...eps[0], url: 'http://x/a.mp3' }).ja)

// ── Die beskermde tye ──
const BESK = { dhTye: ['07:00', '12:30', '20:00'], gebedTye: ['09:00', '15:00', '18:00'], hetGebed: wd => [0, 1, 5].includes(wd) }
const dMa = dagVanDatum('2027-01-04'), dSo = dagVanDatum('2027-01-03')
const k = (id, dag, b = BESK) => hm(klaarVoor(GLEUWE.find(g => g.id === id), dag, b))
eis('Maandag 10:30 → klaar voor 12:30', k('1-am', dMa) === '12:30:00')
eis('Maandag 18:30 → klaar voor 20:00 (die Daaglikse Hoop)', k('1-pm', dMa) === '20:00:00')
eis('Maandag 21:30 → klaar voor 22:00', k('1-aand', dMa) === '22:00:00')
eis('Sondag 10:30 → 12:30', k('7-am', dSo) === '12:30:00')
eis('Sondag 16:00 → 18:00 (die gebed)', k('7-aft', dSo) === '18:00:00')
eis('Sondag 20:00 → 22:00', k('7-pm', dSo) === '22:00:00')
eis('met \'n tema om 11:00 → 11:00', k('1-am', dMa, { ...BESK, programTyd: '11:00', hetTema: true }) === '11:00:00')
eis('tema sonder temas → geen grens nie', k('1-am', dMa, { ...BESK, programTyd: '11:00', hetTema: false }) === '12:30:00')

// ── Die beplanner ──
const regte = { bewys: 'skriftelike toestemming, 2 Jan 2027', herhaal: false, onbeperk: true }
function bou(n, { duur = () => 1260, vanaf = Date.UTC(2026, 0, 1) } = {}) {
  return Array.from({ length: n }, (_, i) => ({ guid: 'g' + i, titel: 'Episode ' + i, spreker: 'S', duur: duur(i), url: `https://cdn.example.org/${i}.mp3`, datum: vanaf + i * 86400e3 }))
}
const alleAan = (n = 40, o = {}) => Object.fromEntries(BRONNE.map(b => [b.id, { aan: true, regte, episodes: bou(n, o) }]))
const van = dagVanDatum('2027-01-01')
{
  eis('almal af: geen plan nie', beplan({ bronne: Object.fromEntries(BRONNE.map(b => [b.id, { aan: false, regte, episodes: bou(5) }])), van, beskerm: BESK }).length === 0)
  const een = { joyce15: { aan: true, regte, episodes: bou(60) } }
  const p = beplan({ bronne: een, van, beskerm: BESK })
  const pe = p.filter(e => e.episode && /-am$/.test(e.gleuf))
  eis('net Joyce: Maandag en Donderdag 10:30, 31 dae', pe.length === 8 && pe.every(e => e.bron === 'joyce15' && ['1-am', '4-am'].includes(e.gleuf)), pe.length)
  eis('Joyce speel ook om 21:30 (sy eie week of as terugval)', p.some(e => e.episode && /-aand$/.test(e.gleuf)))
  eis('nooit om 18:30 nie (nie haar gleuf nie)', !p.some(e => /-pm$/.test(e.gleuf)))
  eis('nuutste eerste', p.filter(e => e.episode)[0].episode.guid === 'g59')
  const lank = beplan({ bronne: { joyce15: { aan: true, regte, episodes: bou(20, { duur: () => 1500 }) } }, van, beskerm: BESK })
  eis('25 min pas nie om 21:30 nie (klaar voor 22:00): daardie gleuwe bly leeg', lank.filter(e => /-aand$/.test(e.gleuf)).every(e => !e.episode))
  const plan = beplan({ bronne: alleAan(), van, beskerm: BESK })
  eis('al 21 gleuwe per week (31 dae ≈ 93)', plan.length >= 90 && plan.length <= 96, plan.length)
  const gebruik = plan.filter(e => e.episode).map(e => e.bron + e.episode.guid)
  eis('geen episode twee keer in die vooruitrooster', new Set(gebruik).size === gebruik.length)
  eis('elke keuse pas in sy gleuf', plan.every(e => !e.episode || (e.episode.duur + OORGANG_S <= GLEUWE.find(g => g.id === e.gleuf).maks * 60 && e.begin + (e.episode.duur + OORGANG_S) * 1000 <= e.klaarVoor)))
  {
    // 21:30: 15–25 minute en die tema eerste; nooit oor 22:00 nie.
    const titels = ['Market update', 'Finding peace in the storm', 'Short word', 'Praying through anxiety', 'Sports talk', 'Healing a broken heart']
    const duur = [20 * 60, 22 * 60, 8 * 60, 18 * 60, 24 * 60, 30 * 60]
    const eps = Array.from({ length: 30 }, (_, i) => ({ guid: 'a' + i, titel: titels[i % 6] + ' ' + i, spreker: 'S', duur: duur[i % 6], url: `https://cdn.example.org/a${i}.mp3`, datum: Date.UTC(2026, 0, 1) + i * 864e5 }))
    const pa = beplan({ bronne: { daily_hope: { aan: true, regte, episodes: eps } }, van, beskerm: BESK }).filter(e => /-aand$/.test(e.gleuf) && e.episode)
    eis('21:30: gespeel', pa.length >= 10, pa.length)
    eis('21:30: altyd klaar voor 22:00 en hoogstens 25 minute', pa.every(e => e.episode.duur <= 25 * 60 && e.begin + (e.episode.duur + OORGANG_S) * 1000 <= e.klaarVoor && hm(e.klaarVoor) === '22:00:00'))
    eis('21:30: die eerste keuses is 15–25 min en oor die tema (vrede, gebed, genesing)', pa.slice(0, 3).every(e => e.episode.duur >= 15 * 60 && /peace|Praying|Healing/.test(e.episode.titel)), pa.slice(0, 3).map(e => e.episode.titel))
    eis('21:30: die 30-minute-episode word nooit gekies nie', !pa.some(e => e.episode.duur > 25 * 60))
  }
  const kort = beplan({ bronne: { joyce15: { aan: true, regte, episodes: bou(20, { duur: i => (i % 2 ? 50 * 60 : 20 * 60) }) } }, van, beskerm: BESK })
  eis('Joyce se oggend (40 min): die 50-minute-episodes word nooit gekies nie', kort.filter(e => /-am$/.test(e.gleuf)).every(e => !e.episode || e.episode.duur === 1200) && kort.some(e => e.episode))
  // Uitgeput, geen herhaling → die gleuf staan oop (die gewone rondte speel).
  const min = beplan({ bronne: { joyce15: { aan: true, regte, episodes: bou(3) } }, van, beskerm: BESK })
  eis('uitgeput: 3 gespeel, die res oop', min.filter(e => e.episode).length === 3 && min.filter(e => !e.episode && /-am$/.test(e.gleuf)).every(e => e.rede.includes('geen herhaling')))
  // Met herhaling: eers ná die wagtyd, die een wat die langste laas gespeel het.
  const gesk = { g0: van - 200, g1: van - 100, g2: van - 10 }
  const her = beplan({ bronne: { joyce15: { aan: true, regte: { ...regte, herhaal: true }, episodes: bou(3, { duur: () => 1800 }) } }, van, beskerm: BESK, geskiedenis: gesk })
  const reeks = her.filter(e => e.episode).map(e => e.episode.guid)
  eis('herhaling (3 episodes, te min vir 90 dae): g0, g1 (ná 90 dae) dan g2 — en die siklus begin vanself weer', reeks.slice(0, 6).join() === 'g0,g1,g2,g0,g1,g2', reeks)
  eis('herhaling: nooit binne 7 dae nie', her.filter(e => e.episode).every((e, i, l) => !l.slice(0, i).some(x => x.episode.guid === e.episode.guid && e.dag - x.dag < 7)))
  eis('herhaling: elke 10:30-gleuf gevul (30 min pas nie om 21:30 nie)', her.filter(e => /-am$/.test(e.gleuf)).every(e => e.episode) && her.filter(e => /-aand$/.test(e.gleuf)).every(e => !e.episode))
  // ── Dewald se siklus: 100 episodes, twee jaar, die plan elke dag oorgebou soos die bediener doen ──
  {
    const honderd = bou(100, { duur: () => 1800 })   // 30 min: net die 10:30-gleuf
    const gs = {}
    let laasPlan = []
    const speel = []
    for (let d = van; d < van + 730; d++) {
      const vas = laasPlan.filter(e => e.dag === d)
      const p = beplan({ bronne: { joyce15: { aan: true, regte: { ...regte, herhaal: true }, episodes: honderd } }, van: d, dae: 31, beskerm: BESK, geskiedenis: gs, vas })
      for (const e of p.filter(e => e.dag === d && e.episode)) { gs[e.episode.guid] = d; speel.push({ d, g: e.episode.guid }) }
      laasPlan = p
    }
    const eerste100 = speel.slice(0, 100).map(x => x.g)
    eis('siklus: die eerste 100 uitsendings is al 100 episodes, elkeen een keer', new Set(eerste100).size === 100)
    eis('siklus: nuutste eerste', speel[0].g === 'g99')
    const laaste = new Map(); let binne90 = 0
    for (const x of speel) { if (laaste.has(x.g) && x.d - laaste.get(x.g) < 90) binne90++; laaste.set(x.g, x.d) }
    eis('siklus: met 100 episodes herhaal niks binne 90 dae nie (twee jaar lank)', binne90 === 0, binne90)
    eis('siklus: ná die laaste episode begin dit vanself weer (geen gat nie)', speel.length >= 200, speel.length)
  }
  // ── Reeksdele in volgorde ──
  {
    const dele = [3, 1, 2].map((n, i) => ({ guid: 'r' + n, titel: `Vrees oorwin – Part ${n}`, spreker: 'Joyce Meyer', duur: 1200, url: 'https://x.example/r' + n + '.mp3', datum: Date.UTC(2026, 11, 20 + n) }))
    const p = beplan({ bronne: { joyce15: { aan: true, regte, episodes: dele } }, van, beskerm: BESK }).filter(e => e.episode).map(e => e.episode.guid)
    eis('reeks: deel 1, 2, 3 in volgorde (al is deel 3 die nuutste)', p.join() === 'r1,r2,r3', p)
    eis('deelVan', JSON.stringify(deelVan('Faith Over Fear (Pt. 2)')) === '{"reeks":"faith over fear","deel":2}' && deelVan('Joy in the morning') === null && deelVan('Walking in Love, Part 3').deel === 3)
  }
  // Handkeuses
  const s0 = `${datumVanDag(van + 3)}@1-am`             // 4 Jan 2027 is 'n Maandag
  const h = beplan({ bronne: { joyce15: { aan: true, regte, episodes: bou(20) } }, van, beskerm: BESK, hand: { [s0]: { guid: 'g3' } } })
  eis('vasgepen: g3 op 4 Jan', h.find(e => e.sleutel === s0).episode.guid === 'g3' && h.find(e => e.sleutel === s0).vasgepen)
  const o = beplan({ bronne: { joyce15: { aan: true, regte, episodes: bou(20) } }, van, beskerm: BESK, hand: { [s0]: { oorslaan: true } } })
  eis('oorgeslaan: geen episode, met rede', o.find(e => e.sleutel === s0).episode === null)
  eis('oorgeslaan: niks gaan na die foon nie', !uitsendingItems(o).some(i => i.id === 'ux_' + s0))
  const vas = [{ ...h.find(e => e.sleutel === s0) }]
  const weer = beplan({ bronne: { joyce15: { aan: true, regte, episodes: bou(20) } }, van, beskerm: BESK, vas })
  eis('vas: \'n bevestigde inskrywing verander nie', weer.find(e => e.sleutel === s0).episode.guid === 'g3')
  eis('vas: die res gebruik g3 nie weer nie', weer.filter(e => e.episode && e.episode.guid === 'g3').length === 1)
  eis('deterministies', JSON.stringify(beplan({ bronne: alleAan(), van, beskerm: BESK })) === JSON.stringify(plan))
  // Die openbare items dra geen regte, bewys of rede nie.
  const ui = uitsendingItems(plan)
  eis('openbare items: geen regte of bewys', !JSON.stringify(ui).match(/bewys|regte|toestemming|rede/))
}

// ── Teen die egte rooster ──
const u = n => `https://firebasestorage.googleapis.com/v0/b/x/o/audio%2F${n}.mp3`
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
function radio(seed, { G = 20 } = {}) {
  const r = rng(seed), it = []
  for (let i = 0; i < 24; i++) it.push({ id: 'l' + i, soort: 'liedjie', naam: 'L' + i, url: u('l' + i), duur: 150 + Math.floor(r() * 150) })
  const rg = rng(seed + 9)
  for (let i = 0; i < G; i++) it.push({ id: 'z' + i, soort: 'gasLiedjie', naam: 'Z' + i, url: u('z' + i), duur: 180 + Math.floor(rg() * 100) })
  for (let i = 0; i < 13; i++) it.push({ id: 'k' + i, soort: 'klank', naam: 'K' + i, url: u('k' + i), duur: 4 })
  for (let i = 0; i < 44; i++) it.push({ id: 't' + i, soort: 'tiktok', naam: 'T' + i, url: u('t' + i), duur: 60 + Math.floor(r() * 100) })
  for (let i = 0; i < 6; i++) it.push({ id: 'g' + i, soort: 'gebed', naam: 'G' + i, url: u('g' + i), duur: 90 })
  it.push({ id: 'j', soort: 'jingle', naam: 'J', url: u('j'), duur: 12 }, { id: 'i', soort: 'tiktokIntro', naam: 'I', url: u('i'), duur: 4 }, { id: 'dhi', soort: 'dhIntro', naam: 'DHI', url: u('dhi'), duur: 8 })
  for (const s of ['gebedSondag', 'gebedMaandag', 'gebedNaweek', 'gebedMaand']) it.push({ id: s, soort: s, naam: s, url: u(s), duur: 200 })
  return it
}
const sleutel = lys => lys.map(e => `${e.begin}|${e.item.rol}|${e.item.id}`).join('\n')
const planItems = (dag0, dae = 8, o = {}) => uitsendingItems(beplan({ bronne: alleAan(40, o), van: dag0, dae, beskerm: BESK }))
const nota = (dag, duur = 300) => ({ id: 'dh_' + dag, soort: 'daaglikseHoop', naam: 'DH', url: u('dh' + dag), duur, dag })

{
  // Skakelaar AF: die plan is daar, maar die rooster is greep vir greep die oue.
  for (const d of ['2027-01-03', '2027-01-04', '2027-08-01']) {
    const dag = dagVanDatum(d)
    const basis = radio(3).concat([nota(dag)])
    const ins = { liedjiesTussen: 2 }
    eis(`${d}: eksterne AF → dieselfde rooster`, sleutel(dagRooster(basis.concat(planItems(dag)), ins, dag)) === sleutel(dagRooster(basis, ins, dag)))
  }
}

function ekstern(lys) { return lys.filter(e => e.item.rol === 'ekstern') }
for (const d of ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-03', '2027-08-01']) {
  const dag = dagVanDatum(d)
  for (const N of [1, 2, 3, 6]) {
    const items = radio(N + dag % 7).concat([nota(dag)], planItems(dag))
    const lys = dagRooster(items, { liedjiesTussen: N, eksterne: true, jesusPod: true }, dag)
    const ex = ekstern(lys)
    const gl = GLEUWE.filter(g => g.dag % 7 === new Date(dag * 864e5).getUTCDay())
    eis(`${d} N=${N}: elke gleuf het gespeel (genoeg episodes, gewone dag)`, ex.length === gl.length, { ex: ex.map(e => hm(e.begin)), gl: gl.map(g => g.tyd) })
    for (const e of ex) {
      const p = items.find(x => x.soort === 'uitsending' && e.item.id.startsWith(x.id + '#'))
      eis(`${d} N=${N} ${hm(e.begin)}: begin binne sy venster`, p && e.begin >= p.begin && e.begin <= p.laaste + 6000, p && [hm(p.begin), hm(p.laaste)])
      eis(`${d} N=${N} ${hm(e.begin)}: klaar voor die volgende vaste uitsending`, p && e.einde <= p.klaarVoor)
    }
    // Niks oorvleuel nie, en die radio se eie programme is heel.
    eis(`${d} N=${N}: aaneen, geen gat`, lys.every((e, i) => i === 0 || e.begin === lys[i - 1].einde))
    const dh = lys.filter(e => e.item.rol === 'daagliks')
    eis(`${d} N=${N}: die Daaglikse Hoop speel drie keer`, dh.length === 3)
    // Geen TikTok-intro wat nie deur sy boodskap gevolg word nie.
    eis(`${d} N=${N}: elke intro direk voor sy boodskap`, lys.every((e, i) => e.item.rol !== 'intro' || !lys[i + 1] || lys[i + 1].item.rol === 'boodskap'))   // die laaste item van die dag is die daggrens (ou gedrag)
    // Die 2:1-patroon loop ongebroke deur die programme.
    const b = lys.filter(e => e.item.rol === 'liedjie').map(e => (e.item.soort === 'gasLiedjie' ? 'G' : 'E'))
    eis(`${d} N=${N}: 2:1 deur die programme heen`, b.every((x, i) => x === ['E', 'E', 'G'][i % 3]))
    // 'n Boodskap wat verskuldig was toe die program begin, speel direk daarna.
    let reg = true
    for (let i = 0; i < lys.length; i++) {
      if (lys[i].item.rol !== 'ekstern') continue
      let tel = 0, j = i - 1
      while (j >= 0 && !['boodskap', 'program', 'daagliks', 'weekgebed', 'ekstern'].includes(lys[j].item.rol)) { if (lys[j].item.rol === 'liedjie') tel++; j-- }
      if (tel >= N) { const na = lys.slice(i + 1).find(e => ['liedjie', 'boodskap'].includes(e.item.rol)); if (!na || na.item.rol !== 'boodskap') reg = false }
    }
    eis(`${d} N=${N}: 'n verskuldigde boodskap kry ná die program sy beurt`, reg)
  }
}

// ── Sondagaand (die dokument se gevalle) ──
{
  const dag = dagVanDatum('2027-01-10')
  const ins = { liedjiesTussen: 2, eksterne: true }
  const mk = dh => {
    const items = radio(5).concat(dh ? [nota(dag, dh)] : [], planItems(dag))
    return ekstern(dagRooster(items, ins, dag)).find(e => hm(e.begin) >= '19:59')
  }
  const kort = mk(300)            // boodskap ~5 min → die preek begin ná die 20:00-blok
  eis('Sondag: die preek begin ná die 20:00-blok', kort && hm(kort.begin) > '20:00:00' && hm(kort.begin) < '20:20:00', kort && hm(kort.begin))
  const lank = mk(40 * 60)        // die 20:00-blok loop verby 20:30 → geen preek
  eis('Sondag: 20:00-blok verby 20:30 → die preek val weg', !lank)
  const sonder = mk(0)
  eis('Sondag sonder dagboodskap: die preek begin om 20:00 (ná die huidige item)', sonder && hm(sonder.begin) < '20:10:00', sonder && hm(sonder.begin))
  eis('Sondag: die preek eindig teen 22:00', [kort, sonder].every(e => !e || hm(e.einde) <= '22:00:00'))
}
// 20:45 + 'n volle blok = presies 22:00.
{
  const p = { ekstern: true, begin: sa('2027-01-04T20:30:00'), laaste: sa('2027-01-04T20:45:00'), klaarVoor: sa('2027-01-04T22:00:00'), dele: [{ url: 'https://x/a.mp3', duur: 75 * 60 - OORGANG_S }] }
  eis('20:45 met 74,5 min: pas, eindig om 22:00', !!eksternKeuse(p, sa('2027-01-04T20:45:00')))
  eis('20:45:01: te laat', !eksternKeuse(p, sa('2027-01-04T20:45:01')))
  eis('20:29: te vroeg', !eksternKeuse(p, sa('2027-01-04T20:29:00')))
  const p2 = { ...p, dele: [{ url: 'https://x/a.mp3', duur: 4480 }, { url: 'https://x/b.mp3', duur: 40 * 60 }] }
  eis('laat begin: die korter keuse', eksternKeuse(p2, sa('2027-01-04T20:45:00')).url.endsWith('b.mp3'))
}
// 'n Tema om 11:00: die oggendprogram moet daarvoor klaar wees.
{
  const dag = dagVanDatum('2027-01-04')
  const items = radio(2).concat([nota(dag)], uitsendingItems(beplan({ bronne: alleAan(40, { duur: i => [20, 26, 35][i % 3] * 60 }), van: dag, dae: 1, beskerm: { ...BESK, programTyd: '11:00', hetTema: true } })))
  for (let i = 0; i < 3; i++) items.push({ id: 'p' + i, soort: 'programdeel', naam: 'P' + i, program: 'Tema', volgorde: i + 1, url: u('p' + i), duur: 600 })
  const lys = dagRooster(items, { liedjiesTussen: 2, eksterne: true, programTyd: '11:00' }, dag)
  const ex = ekstern(lys).find(e => hm(e.begin) < '12:00')
  const tema = lys.find(e => e.item.rol === 'program' && e.item.program === 'Tema')
  eis('tema om 11:00: die oggendprogram eindig voor die tema begin', !ex || ex.einde <= tema.begin, ex && [hm(ex.begin), hm(ex.einde), hm(tema.begin)])
}
// 1 Augustus 2027, 'n Sondag: ses vaste gebede, die maand s'n eerste.
{
  const dag = dagVanDatum('2027-08-01')
  const lys = dagRooster(radio(4).concat([nota(dag)], planItems(dag)), { liedjiesTussen: 2, eksterne: true }, dag)
  const gb = lys.filter(e => e.item.rol === 'weekgebed').map(e => e.item.url.includes('gebedMaand') ? 'M' : 'S')
  eis('1 Aug: ses gebede, M voor S by elke tyd', gb.join('') === 'MSMSMS', gb.join(''))
  eis('1 Aug: al drie Sondag-preke speel', ekstern(lys).length === 3)
}
// Die weekrooster wys die programme, en Sondagaand as "Ná die 20:00-boodskap".
{
  const nou = sa('2027-01-04T08:00:00')
  const d0 = saDag(nou)
  const items = radio(1).concat(planItems(d0, 7))
  const w = weekRooster(items, { eksterne: true }, nou)
  eis('weekrooster: Maandag se drie programme (10:30, 18:30, 21:30)', w[0].rye.filter(r => r.ekstern).map(r => r.tyd).join() === '10:30,18:30,21:30', w[0].rye.filter(r => r.ekstern).map(r => r.tyd))
  const son = w.find(d => d.weekdag === 0)
  eis('weekrooster: Sondag se laaste preek ná die 20:00-boodskap', son.rye.some(r => r.ekstern && r.label === 'Ná die 20:00-boodskap'), son.rye.filter(r => r.ekstern))
  eis('weekrooster: skakelaar af → geen programme', !weekRooster(items, {}, nou).some(d => d.rye.some(r => r.ekstern)))
}

/* ── Woensdagaand se terugval (Back Porch weg → Jesus People / Girls Gone Bible) ── */
{
  const g3 = GLEUWE.find(g => g.id === '3-pm')
  const w1 = dagVanDatum('2027-01-06'), w2 = dagVanDatum('2027-01-13')
  eis('terugval: Back Porch eerste', kandidateVirGleuf(g3, w1)[0] === 'back_porch')
  const a = kandidateVirGleuf(g3, w1)[1], b = kandidateVirGleuf(g3, w2)[1]
  eis('terugval: om die beurt per week', a !== b && ['jesus_people', 'girls_gone_bible'].includes(a) && ['jesus_people', 'girls_gone_bible'].includes(b), [a, b])
  const ma = GLEUWE.find(g => g.id === '1-am'), dO = GLEUWE.find(g => g.id === '4-am')
  const elkeWeek = [0, 1, 2, 3].map(w => [bronVirGleuf(ma, dagVanDatum('2027-01-04') + 7 * w), bronVirGleuf(dO, dagVanDatum('2027-01-07') + 7 * w)].sort().join())
  eis('Daily Hope: Maandag en Donderdag wissel met Joyce, elke week een keer elk', elkeWeek.every(x => x === 'daily_hope,joyce15'), elkeWeek)
  eis('Daily Hope: terugval van elke weeksdag-gleuf', GLEUWE.filter(g => g.dag < 7).every(g => kandidateVirGleuf(g, dagVanDatum('2027-01-04')).includes('daily_hope')))
  eis('terugval: Vrydagaand eers Jesus People, dan Daily Hope', kandidateVirGleuf(GLEUWE.find(g => g.id === '5-pm'), w1).join() === 'jesus_people,daily_hope')
  const sonder = alleAan(); sonder.back_porch = { aan: true, regte, episodes: [] }
  const plan = beplan({ bronne: sonder, van: w1, dae: 14, beskerm: BESK })
  const wo = plan.filter(e => e.gleuf === '3-pm')
  eis('terugval: elke Woensdag speel iets', wo.length === 2 && wo.every(e => e.episode), wo.map(e => e.bron))
  eis('terugval: die twee om die beurt', wo[0].bron !== wo[1].bron, wo.map(e => e.bron))
  eis('terugval: titel is die terugval se eie', wo.every(e => e.titel === BRONNE.find(x => x.id === e.bron).titel))
  const guids = plan.filter(e => e.episode).map(e => e.bron + e.episode.guid)
  eis('terugval: geen episode twee keer in die plan', new Set(guids).size === guids.length)
  const afBp = alleAan(); afBp.back_porch = { aan: false, regte, episodes: bou(5) }
  eis('terugval: ook as Back Porch AF is', beplan({ bronne: afBp, van: w1, dae: 1, beskerm: BESK }).some(e => e.gleuf === '3-pm' && e.episode && e.bron !== 'back_porch'))
  const met = alleAan()
  eis('terugval: Back Porch met episodes wen', beplan({ bronne: met, van: w1, dae: 14, beskerm: BESK }).filter(e => e.gleuf === '3-pm').every(e => e.bron === 'back_porch'))
  const niks = { back_porch: { aan: true, regte, episodes: [] } }
  const leeg = beplan({ bronne: niks, van: w1, dae: 1, beskerm: BESK }).filter(e => e.gleuf === '3-pm')
  eis('terugval: niks oral → een leë inskrywing met rede', leeg.length === 1 && !leeg[0].episode && leeg[0].bron === 'back_porch', leeg)
  eis('terugval: oorgeslaan bly oorgeslaan', beplan({ bronne: sonder, van: w1, dae: 1, beskerm: BESK, hand: { [`2027-01-06@3-pm`]: { oorslaan: true } } }).filter(e => e.gleuf === '3-pm').every(e => !e.episode))
}

console.log(`\n${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
