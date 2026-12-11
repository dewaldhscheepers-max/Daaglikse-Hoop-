// node src/data/hoopRadioRooster.toets.mjs
//
// "Een radio vir almal" (Dewald, 3 Desember 2026): elke foon bou dieselfde
// dagrooster en hoor op dieselfde oomblik dieselfde item, op dieselfde sekonde.
import { dagRooster, opLug, naOp, saDag, dagBegin, speelDuur, VALTERUG, keuseByEinde, landing, DRYF_MS, daaglikseHoopVanDag, vandagSeNota, weekGebedeVanDag, skoonInstellings, verdeel } from './hoopRadio.js'

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d ? JSON.stringify(d).slice(0, 300) : '') } }
const u = n => `https://firebasestorage.googleapis.com/v0/b/x/o/audio%2F${n}.mp3`
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
function bou(r, L = 24, K = 13, T = 44) {
  const it = []
  for (let i = 0; i < L; i++) it.push({ id: 'l' + i, soort: 'liedjie', naam: 'L' + i, url: u('l' + i), duur: 150 + Math.floor(r() * 150) })
  for (let i = 0; i < K; i++) it.push({ id: 'k' + i, soort: 'klank', naam: 'K' + i, url: u('k' + i), duur: 3 + Math.floor(r() * 6) })
  for (let i = 0; i < T; i++) it.push({ id: 't' + i, soort: 'tiktok', naam: 'T' + i, url: u('t' + i), duur: 40 + Math.floor(r() * 140) })
  it.push({ id: 'j', soort: 'jingle', naam: 'J', url: u('j'), duur: 12 }, { id: 'i', soort: 'tiktokIntro', naam: 'I', url: u('i'), duur: 4 })
  return it
}
const skommel = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

const r = rng(42)
const items = bou(r)
const ins = { liedjiesTussen: 2 }
const dag = saDag(Date.UTC(2026, 11, 3, 10))

// ── Elke foon dieselfde, ook as die bediener die lys anders orden ──
{
  let selfde = 0, n = 0
  for (let k = 0; k < 400; k++) {
    const t = dagBegin(dag) + Math.floor(r() * 86400e3)
    const a = opLug(items, ins, t)
    const b = opLug(skommel(items, rng(k + 1)), { ...ins }, t)
    n++
    if (a && b && a.item.id === b.item.id && Math.abs(a.offset - b.offset) < 1e-9 && a.index === b.index) selfde++
  }
  eis('400 oomblikke: twee fone (lys in ander volgorde) hoor presies dieselfde, op dieselfde sekonde', selfde === n, { selfde, n })
}

// ── Die rooster is aaneen vanaf middernag ──
{
  const lys = dagRooster(items, ins, dag, dagBegin(dag + 1))
  eis('begin presies om middernag SA-tyd', lys[0].begin === dagBegin(dag))
  eis('geen gaping en geen oorvleueling', lys.every((e, i) => i === 0 || e.begin === lys[i - 1].einde))
  eis('dek die hele dag', lys[lys.length - 1].einde >= dagBegin(dag + 1))
  eis('lengtes kom uit die oplaai', lys.every(e => e.einde - e.begin === speelDuur(e.item) * 1000))
  eis('die dag begin met \'n liedjie, nie die jingle nie', lys[0].item.rol === 'liedjie')
  eis('ná ELKE boodskap die jingle', lys.every((e, i) => e.item.rol !== 'boodskap' || !lys[i + 1] || lys[i + 1].item.rol === 'jingle'))
  eis('die jingle net ná boodskappe', lys.every((e, i) => e.item.rol !== 'jingle' || (i > 0 && lys[i - 1].item.rol === 'boodskap')))
  eis('intro direk voor elke TikTok', lys.every((e, i) => e.item.soort !== 'tiktok' || (lys[i - 1] && lys[i - 1].item.rol === 'intro')))
  // gedurende die hele dag: elke liedjie een keer per sak, nooit twee agter mekaar
  const l = lys.filter(e => e.item.rol === 'liedjie').map(e => e.item.id)
  eis('geen liedjie twee keer agter mekaar oor die hele dag', l.every((id, i) => i === 0 || id !== l[i - 1]))
  let sakke = true; for (let i = 0; i + 24 <= l.length; i += 24) if (new Set(l.slice(i, i + 24)).size !== 24) sakke = false
  eis('elke 24 liedjies is al 24', sakke)
}

// ── opLug en naOp ──
{
  for (let k = 0; k < 300; k++) {
    const t = dagBegin(dag) + Math.floor(r() * 86400e3)
    const o = opLug(items, ins, t)
    eis('opLug: die item wat die klok bevat', o && o.begin <= t && t < o.einde, { t, o: o && [o.begin, o.einde] })
    const n = naOp(items, ins, o.dag, o.index)
    eis('naOp: begin presies waar die vorige eindig (of om middernag)', n && (n.begin === o.einde || (n.dag === o.dag + 1 && n.index === 0)), { o: o.einde, n: n && n.begin })
  }
  const laaste = dagRooster(items, ins, dag, dagBegin(dag + 1))
  const n = naOp(items, ins, dag, laaste.length - 1)
  eis('ná die laaste item van die dag kom die volgende dag se eerste', n && n.dag === dag + 1 && n.index === 0 && n.begin === dagBegin(dag + 1))
  const om = opLug(items, ins, dagBegin(dag + 1) + 1000)
  eis('een sekonde ná middernag is die nuwe dag op die lug', om.dag === dag + 1 && om.index === 0)
}

// ── Elke dag 'n ander rooster ──
{
  const a = dagRooster(items, ins, dag, dagBegin(dag) + 3600e3).slice(0, 20).map(e => e.item.id).join()
  const b = dagRooster(items, ins, dag + 1, dagBegin(dag + 1) + 3600e3).slice(0, 20).map(e => e.item.id).join()
  eis('môre klink anders as vandag', a !== b)
}

// ── Nuwe inhoud: die rooster word herbou, nie die ou een uit die geheue nie ──
{
  const t = dagBegin(dag) + 10 * 3600e3
  const voor = opLug(items, ins, t)
  const meer = items.concat([{ id: 'l99', soort: 'liedjie', naam: 'Nuut', url: u('l99'), duur: 200 }])
  const na = opLug(meer, ins, t)
  const lys = dagRooster(meer, ins, dag, dagBegin(dag + 1))
  eis('die nuwe liedjie speel vandag', lys.some(e => e.item.id === 'l99'))
  eis('ander inhoud gee \'n ander rooster', voor.item.id !== na.item.id || voor.index !== na.index || voor.offset !== na.offset)
  const anderDuur = items.map(x => x.id === 'l0' ? { ...x, duur: x.duur + 7 } : x)
  eis('ook \'n ander LENGTE herbou die rooster', JSON.stringify(dagRooster(anderDuur, ins, dag, t).map(e => e.begin)) !== JSON.stringify(dagRooster(items, ins, dag, t).map(e => e.begin)))
}

// ── Ontbrekende lengte: 'n redelike skatting ──
{
  const sonder = bou(rng(3), 5, 3, 4).map(x => ({ ...x, duur: 0 }))
  const lys = dagRooster(sonder, ins, dag, dagBegin(dag) + 3600e3)
  eis('sonder lengte: liedjie = VALTERUG', lys.filter(e => e.item.rol === 'liedjie').every(e => e.einde - e.begin === VALTERUG.liedjie * 1000))
  eis('sonder lengte: klank = VALTERUG', lys.filter(e => e.item.rol === 'klank').every(e => e.einde - e.begin === VALTERUG.klank * 1000))
}

// ── Leeg ──
eis('geen inhoud: niks op die lug, geen fout', opLug([], ins, Date.now()) === null)

// ── Programme in die rooster ──
{
  const dele = Array.from({ length: 4 }, (_, i) => ({ id: 'p' + i, soort: 'programdeel', program: 'Seer', volgorde: i + 1, naam: '' + (i + 1), url: u('p' + i), duur: 420 }))
  const met = items.concat(dele)
  const pins = { liedjiesTussen: 2, programTyd: '15:00' }
  const lys = dagRooster(met, pins, dag, dagBegin(dag + 1))
  const p = lys.filter(e => e.item.rol === 'program')
  const vyf = dagBegin(dag) + 15 * 3600e3
  eis('die program speel een keer, al vier dele', p.length === 4, { n: p.length })
  eis('dele in volgorde en aaneen', p.every((e, i) => i === 0 || (e.begin === p[i - 1].einde && e.item.id.endsWith('#' + (Number(p[i - 1].item.id.split('#')[1]) + 1)))))
  eis('dit begin binne een item ná 15:00', p[0].begin >= vyf && p[0].begin - vyf <= 6 * 60e3, { laat: (p[0].begin - vyf) / 1000 })
  // wie om 15:10 inskakel, hoor die program — die deel volgens die klok
  const o = opLug(met, pins, vyf + 10 * 60e3)
  eis('om 15:10 is die program op die lug', o.item.rol === 'program')
  eis('ná die program: \'n klank, dan die gewone rondte', lys[lys.indexOf(p[3]) + 1].item.rol === 'klank')
}


// ── Vandag se Daaglikse Hoop-boodskap, drie keer 'n dag ──
{
  const nota = { id: 'dh_Hoop_1', soort: 'daaglikseHoop', naam: 'Jy is nie alleen nie', url: u('nota'), duur: 260, dag }
  const intro = { id: 'dhi', soort: 'dhIntro', naam: 'Aankondiging', url: u('dhi'), duur: 8 }
  const met = items.concat([nota, intro])
  const lys = dagRooster(met, ins, dag, dagBegin(dag + 1))
  const dh = lys.filter(e => e.item.rol === 'daagliks')
  eis('die boodskap speel drie keer', dh.length === 3, { n: dh.length })
  const tye = [7 * 60, 12 * 60 + 30, 20 * 60].map(m => dagBegin(dag) + m * 60e3)
  eis('elke keer binne een item ná sy tyd (07:00, 12:30, 20:00)', dh.every((e, i) => {
    const a = lys[lys.indexOf(e) - 1]
    return a.item.rol === 'dhIntro' && a.begin >= tye[i] && a.begin - tye[i] <= 6 * 60e3
  }), dh.map((e, i) => (lys[lys.indexOf(e) - 1].begin - tye[i]) / 1000))
  eis('klank → aankondiging → boodskap → JINGLE → liedjie (4 Des: die jingle, nie die klank)', dh.every(e => { const i = lys.indexOf(e); return lys[i - 2].item.rol === 'klank' && lys[i - 1].item.rol === 'dhIntro' && lys[i + 1].item.rol === 'jingle' && lys[i + 2].item.rol === 'liedjie' }))
  eis('nooit jingle én klank agter mekaar nie, die hele dag', lys.every((e, i) => e.item.rol !== 'jingle' || !lys[i + 1] || lys[i + 1].item.rol !== 'klank'))
  eis('die boodskap speel van die begin af, en heeltemal', dh.every(e => !e.item.beginBy && e.einde - e.begin === 260e3))
  eis('die aankondiging dra die boodskap se titel', lys.filter(e => e.item.rol === 'dhIntro').every(e => e.item.naam === 'Jy is nie alleen nie'))
  eis('die aankondiging speel NET voor die boodskap', lys.filter(e => e.item.rol === 'dhIntro').length === 3)
  // Voor 07:00 verander die oplaai NIKS: wie om 06:00 luister, hoor presies dieselfde.
  const voor = dagRooster(items, ins, dag, tye[0]).filter(e => e.einde <= tye[0]).map(e => e.item.id + e.begin).join()
  const na = lys.filter(e => e.einde <= tye[0]).map(e => e.item.id + e.begin).join()
  eis('die nota wat om 06:00 opgelaai word, skud nie die rooster voor 07:00 nie', voor === na)
  // Gister se nota: niks.
  const gister = items.concat([{ ...nota, dag: dag - 1 }, intro])
  eis('gister se nota speel NOOIT onder vandag se naam nie', !dagRooster(gister, ins, dag, dagBegin(dag + 1)).some(e => e.item.rol === 'daagliks'))
  eis('vandagSeNota: net vandag', vandagSeNota(gister, dagBegin(dag) + 3600e3) === null && vandagSeNota(met, dagBegin(dag) + 3600e3).id === 'dh_Hoop_1')
  // Môre se nota (vooruit opgelaai) speel nie vandag nie, maar die van vandag wel.
  const vooruit = met.concat([{ ...nota, id: 'dh_Hoop_2', dag: dag + 1, naam: 'Môre' }])
  eis('môre se nota wag vir môre', dagRooster(vooruit, ins, dag, dagBegin(dag + 1)).filter(e => e.item.rol === 'daagliks').every(e => e.item.naam === 'Jy is nie alleen nie'))
  // Geen aankondiging opgelaai nie: net die boodskap.
  const sonder = items.concat([nota])
  const ls = dagRooster(sonder, ins, dag, dagBegin(dag + 1))
  eis('sonder aankondiging: klank → boodskap', ls.filter(e => e.item.rol === 'daagliks').every(e => ls[ls.indexOf(e) - 1].item.rol === 'klank') && ls.filter(e => e.item.rol === 'daagliks').length === 3)
  // Die admin skakel dit af.
  eis('dhTye leeg: geen boodskap', !dagRooster(met, { ...ins, dhTye: [] }, dag, dagBegin(dag + 1)).some(e => e.item.rol === 'daagliks'))
  // Lengte onbekend: VALTERUG.
  const kaal = items.concat([{ ...nota, duur: 0 }])
  eis('sonder lengte: 5 minute', dagRooster(kaal, ins, dag, dagBegin(dag + 1)).filter(e => e.item.rol === 'daagliks').every(e => e.einde - e.begin === VALTERUG.daagliks * 1000))
  // Twee fone, lys in ander volgorde: dieselfde.
  let selfde = true
  for (let k = 0; k < 100; k++) {
    const t = tye[k % 3] + Math.floor(rng(k + 9)() * 15 * 60e3)
    const a = opLug(met, ins, t), b = opLug(skommel(met, rng(k + 50)), ins, t)
    if (a.item.id !== b.item.id || a.offset !== b.offset) selfde = false
  }
  eis('rondom die boodskap hoor elke foon dieselfde', selfde)
  // Wie om 07:02 inskakel, hoor die boodskap op die regte sekonde.
  const e0 = dh[0]
  const o = opLug(met, ins, e0.begin + 30e3)
  eis('inskakel middel-in: die boodskap, 30s in', o.item.rol === 'daagliks' && Math.abs(o.offset - 30) < 1e-6)
  eis('daaglikseHoopVanDag: drie gleuwe, elk met \'n eie id', new Set(daaglikseHoopVanDag(met, ['07:00', '12:30', '20:00'], tye[0]).map(p => p.id)).size === 3)
}

// ── Die boodskap en die TEMA op dieselfde tyd: die tema, dan direk die boodskap ──
{
  const nota = { id: 'dh_x', soort: 'daaglikseHoop', naam: 'Hoop', url: u('nota'), duur: 240, dag }
  const dele = Array.from({ length: 4 }, (_, i) => ({ id: 'p' + i, soort: 'programdeel', program: 'Seer', volgorde: i + 1, naam: '' + (i + 1), url: u('p' + i), duur: 420 }))
  for (const [pt, dt, wie] of [['12:30', ['12:30'], 'gelyk'], ['12:25', ['12:30'], 'tema eers'], ['12:30', ['12:25'], 'boodskap eers']]) {
    const lys = dagRooster(items.concat(dele, [nota]), { liedjiesTussen: 2, programTyd: pt, dhTye: dt }, dag, dagBegin(dag + 1))
    const p = lys.filter(e => e.item.rol === 'program'), d = lys.filter(e => e.item.rol === 'daagliks')
    eis(`${wie}: tema al vier dele, boodskap een keer`, p.length === 4 && d.length === 1, { p: p.length, d: d.length })
    if (wie === 'boodskap eers') {
      const t = dagBegin(dag) + (12 * 60 + 30) * 60e3
      eis('boodskap eers: dan begin die tema steeds op sy tyd', lys.indexOf(d[0]) < lys.indexOf(p[0]) && p[0].begin >= t && p[0].begin - t <= 6 * 60e3)
    } else eis(`${wie}: geen gewone item tussen in nie`, (() => {
      const a = lys.indexOf(p[0]), b = lys.indexOf(d[0])
      const [x, y] = a < b ? [lys.indexOf(p[3]), b] : [b, a]
      return lys.slice(x + 1, y).every(e => e.item.rol === 'klank')
    })())
    eis(`${wie}: die tema begin van voor af`, p.every(e => !e.item.beginBy) && p[0].item.id.endsWith('#0'))
  }
}

// ── Spoed: 'n hele dag van nuuts af op 'n stadige foon ──
{
  const vars = bou(rng(77), 30, 15, 50)
  const t0 = Date.now()
  dagRooster(vars, ins, dag + 5, dagBegin(dag + 6))
  const ms = Date.now() - t0
  eis('\'n hele dag se rooster in minder as 400 ms', ms < 400, { ms })
  const t1 = Date.now()
  for (let k = 0; k < 1000; k++) opLug(vars, ins, dagBegin(dag + 5) + k * 60000)
  eis('1000 opLug-vrae daarna in minder as 400 ms (geheue)', Date.now() - t1 < 400, { ms: Date.now() - t1 })
}

// ── By 'n einde: volgende of lewend ──
eis('betyds: volgende', keuseByEinde(1000, 1000) === 'volgende')
eis('effens agter: volgende (geen afgesnyde klanke)', keuseByEinde(1000 + DRYF_MS, 1000) === 'volgende')
eis('ver agter: lewend', keuseByEinde(1000 + DRYF_MS + 1, 1000) === 'lewend')
eis('VOOR die rooster (lêer korter as sy lengte): volgende, nooit dieselfde item weer', keuseByEinde(1000, 1000 + 10 * 60e3) === 'volgende')
eis('geen volgende item: lewend', keuseByEinde(1000, undefined) === 'lewend')

// ── Die intro speel ALTYD voor sy boodskap (Dewald, 4 Desember 2026) ──
eis('ná die intro: altyd die boodskap, ook ver agter', keuseByEinde(1000 + 10 * 60e3, 1000, 'intro', 'boodskap') === 'volgende')
eis('ná die DH-aankondiging: altyd die nota', keuseByEinde(1000 + 10 * 60e3, 1000, 'dhIntro', 'daagliks') === 'volgende')
eis('ná die boodskap: altyd die jingle', keuseByEinde(1000 + 10 * 60e3, 1000, 'boodskap', 'jingle') === 'volgende')
eis('ná die jingle, ver agter: lewend (soos voorheen)', keuseByEinde(1000 + 10 * 60e3, 1000, 'jingle', 'liedjie') === 'lewend')
{
  // Inskakel op 2 000 oomblikke: 'n landing is nooit die middel van 'n boodskap nie.
  let slegLand = 0, opIntro = 0
  for (let k = 0; k < 2000; k++) {
    const o = opLug(items, ins, dagBegin(dag) + Math.floor(rng(k + 7)() * 86400e3))
    const l = landing(items, ins, o)
    if (l.e.item.rol === 'boodskap' && l.e.item.soort === 'tiktok') slegLand++
    if (o.item.rol === 'boodskap') { if (l.e.item.rol === 'intro' && !l.lewend && l.e.index === o.index - 1) opIntro++; else slegLand++ }
  }
  eis('2 000 keer inskakel: nooit in die middel van \'n TikTok sonder sy intro nie', slegLand === 0 && opIntro > 0, { slegLand, opIntro })
}
{
  /* 'n Foon wat AGTER raak: elke lêer speel 'n bietjie langer as sy gestoorde
     lengte (buffer, 'n swak lyn). Speel die hele dag soos HoopRadio.jsx dit doen
     en tel elke TikTok wat sonder sy intro gespeel het. */
  function speelDag(nuweReël, rek) {
    let t = dagBegin(dag) + 3600e3
    let o = opLug(items, ins, t), e, lewend
    if (nuweReël) ({ e, lewend } = landing(items, ins, o)); else { e = o; lewend = true }
    let vorige = null, sonder = 0, sonderJingle = 0, tiktoks = 0, nVorige = null
    const einde = dagBegin(dag) + 23 * 3600e3
    while (t < einde) {
      const it = e.item
      if (it.rol === 'boodskap' && it.soort === 'tiktok') { tiktoks++; if (!vorige || vorige.rol !== 'intro') sonder++ }
      if (nVorige && nVorige.rol === 'boodskap' && it.rol !== 'jingle') sonderJingle++
      const reeds = lewend ? Math.max(0, (t - e.begin) / 1000) : 0
      t += Math.max(1, (speelDuur(it) - reeds)) * 1000 * rek
      vorige = it; nVorige = it
      const n = naOp(items, ins, e.dag, e.index)
      const keuse = nuweReël ? keuseByEinde(t, n && n.begin, it.rol, n && n.item.rol) : keuseByEinde(t, n && n.begin)
      if (keuse === 'volgende') { e = n; lewend = false }
      else {
        o = opLug(items, ins, t)
        if (nuweReël) ({ e, lewend } = landing(items, ins, o)); else { e = o; lewend = true }
        vorige = null; nVorige = null   // 'n sprong: wat voor was, is nie gehoor nie
      }
    }
    return { sonder, sonderJingle, tiktoks }
  }
  for (const rek of [1, 1.02, 1.1, 1.3]) {
    const n = speelDag(true, rek)
    eis(`foon ${Math.round((rek - 1) * 100)}% stadiger: elke TikTok kry sy intro`, n.sonder === 0 && n.tiktoks > 20, n)
    eis(`foon ${Math.round((rek - 1) * 100)}% stadiger: elke boodskap kry sy jingle`, n.sonderJingle === 0, n)
  }
  const oud = speelDag(false, 1.1)
  eis('die OU reël het wel intros oorgeslaan (die toets kan die fout sien)', oud.sonder > 0, oud)
}

// ── Die gebede vir die week, die naweek en die maand (Dewald, 11 Desember 2026) ──
{
  const G = items.concat([
    { id: 'gebedSondag_a', soort: 'gebedSondag', naam: 'sondag.mp3', url: u('gs'), duur: 150 },
    { id: 'gebedMaandag_a', soort: 'gebedMaandag', naam: 'maandag.mp3', url: u('gm'), duur: 160 },
    { id: 'gebedNaweek_a', soort: 'gebedNaweek', naam: 'naweek.mp3', url: u('gn'), duur: 170 },
    { id: 'gebedMaand_a', soort: 'gebedMaand', naam: 'maand.mp3', url: u('gma'), duur: 140 },
  ])
  const insG = { liedjiesTussen: 2, dhTye: [] }
  eis('verstek-tye: 09:00, 15:00, 18:00', JSON.stringify(skoonInstellings({}).gebedTye) === '["09:00","15:00","18:00"]')
  eis('n leë lys is af', skoonInstellings({ gebedTye: [] }).gebedTye.length === 0)
  eis('rommel-tye val uit', JSON.stringify(skoonInstellings({ gebedTye: ['25:00', '9:00', '18:00', '18:00'] }).gebedTye) === '["18:00"]')
  const v = verdeel(G)
  eis('die gebede is NIE in die gewone boodskap-rondte nie', !v.boodskap.some(id => /^gebed[A-Z]/.test(id)), v.boodskap)
  const saDagVan = (j, m, d) => saDag(Date.UTC(j, m - 1, d, 10))
  const gespeel = (dag) => dagRooster(G, insG, dag, dagBegin(dag + 1)).filter(e => e.item.rol === 'weekgebed')
  const url = e => e.item.url
  const geval = (naam, j, m, d, wag) => {
    const dag = saDagVan(j, m, d)
    const g = gespeel(dag)
    eis(`${naam}: ${wag.length} gebede`, g.length === wag.length, g.map(e => [e.item.naam, new Date(e.begin + 2 * 3600e3).toISOString().slice(11, 16)]))
    eis(`${naam}: die regte gebede in die regte orde`, JSON.stringify(g.map(url)) === JSON.stringify(wag.map(x => u(x))), g.map(url))
    return { dag, g }
  }
  const so = geval('Sondag 13 Des', 2026, 12, 13, ['gs', 'gs', 'gs'])
  geval('Maandag 14 Des', 2026, 12, 14, ['gm', 'gm', 'gm'])
  geval('Dinsdag 15 Des', 2026, 12, 15, [])
  geval('Vrydag 11 Des', 2026, 12, 11, ['gn', 'gn', 'gn'])
  geval('Dinsdag 1 Des (net die maand)', 2026, 12, 1, ['gma', 'gma', 'gma'])
  geval('Vrydag 1 Jan 2027 (maand, dan naweek)', 2027, 1, 1, ['gma', 'gn', 'gma', 'gn', 'gma', 'gn'])
  geval('Maandag 1 Feb 2027 (maand, dan week)', 2027, 2, 1, ['gma', 'gm', 'gma', 'gm', 'gma', 'gm'])
  // Elke gebed speel naby sy tyd (binne die venster), met 'n klank voor en die jingle ná.
  const lys = dagRooster(G, insG, so.dag, dagBegin(so.dag + 1))
  so.g = lys.filter(e => e.item.rol === 'weekgebed')
  const tye = [9, 15, 18].map(h => dagBegin(so.dag) + h * 3600e3)
  so.g.forEach((e, i) => {
    eis(`Sondag gebed ${i + 1}: begin binne 'n halfuur ná ${[9, 15, 18][i]}:00`, e.begin >= tye[i] && e.begin - tye[i] < 30 * 60e3, (e.begin - tye[i]) / 60e3)
    const k = lys.indexOf(e)
    eis(`Sondag gebed ${i + 1}: ná hom die jingle`, lys[k + 1] && lys[k + 1].item.rol === 'jingle', lys[k + 1] && lys[k + 1].item.rol)
    eis(`Sondag gebed ${i + 1}: voor hom 'n oorgang`, lys[k - 1] && ['klank', 'jingle'].includes(lys[k - 1].item.rol), lys[k - 1] && lys[k - 1].item.rol)
  })
  eis('die titel', so.g[0].item.naam === 'Gebed vir die week')
  // 'n Nuwe oplaai VERVANG: die nuutste id wen.
  const nuwer = G.concat([{ id: 'gebedSondag_b', soort: 'gebedSondag', naam: 'nuut.mp3', url: u('gs2'), duur: 150 }])
  eis('die nuutste Sondag-gebed wen', weekGebedeVanDag(nuwer, ['09:00'], dagBegin(so.dag) + 3600e3)[0].dele[0].url === u('gs2'))
  // Met die Daaglikse Hoop op dieselfde tyd: albei speel.
  const metDh = dagRooster(G.concat([{ id: 'dh_x', soort: 'daaglikseHoop', naam: 'DH', url: u('dh'), duur: 200, dag: so.dag }]), { liedjiesTussen: 2, dhTye: ['09:00'] }, so.dag, dagBegin(so.dag + 1))
  const om9 = metDh.filter(e => e.begin >= tye[0] && e.begin < tye[0] + 3600e3 && ['daagliks', 'weekgebed'].includes(e.item.rol)).map(e => e.item.rol)
  eis('DH en die gebed op dieselfde tyd: albei speel, die een ná die ander', om9.includes('daagliks') && om9.includes('weekgebed'), om9)
}

console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
