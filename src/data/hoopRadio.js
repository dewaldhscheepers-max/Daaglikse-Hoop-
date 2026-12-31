/* ── Hoop Radio: wat speel volgende ──
 *
 * Dewald, 3 Desember 2026: *"ek wil hê Hoop Radio op die Daaglikse Hoop-app
 * moet soos 'n radiostasie klink... musiek, kort gebede en boodskappe, met
 * radioklanke wat die oorgange 'n bietjie lewe gee."* Sy volgorde:
 *
 *   Liedjie → radioklank → liedjie → radioklank → TikTok-intro → boodskap
 *           → radioklank → liedjie
 *
 * Daardie volgorde IS die reël hieronder:
 *
 *   · by ELKE oorgang 'n radioklank — liedjie na liedjie, liedjie na boodskap,
 *     boodskap terug na musiek;
 *   · ná `liedjiesTussen` liedjies (verstek 2, in die admin verstelbaar) kom 'n
 *     BOODSKAP: 'n TikTok-boodskap of 'n gebed. Die TikTok-intro speel DIREK
 *     voor elke TikTok-boodskap — nie voor 'n gebed nie;
 *   · die jingle speel in die plek van die klank ná ELKE TikTok-boodskap en ná
 *     vandag se Daaglikse Hoop-boodskap — altyd. Dewald, 4 Desember 2026: *"Na
 *     die Daaglikse hoop boodskap of na enige tiktok boodskap moet die jingle
 *     speel nie die radio klanke nie."* Ná 'n GEBED geld die admin se getal
 *     (`jingleElke`: ná elke soveelste gebed, 0 = nooit). Nooit by inskakel
 *     nie (3 Desember: *"elke keer as jy uit die app gaan, speel dit die
 *     jingle"*). Ná die jingle kom die liedjie DIREK — nooit jingle én klank;
 *   · liedjies, klanke en boodskappe word elkeen APART geskommel, uit 'n "sak":
 *     elke liedjie speel een keer voordat enige liedjie weer speel, en nooit
 *     twee keer agter mekaar nie — oor die naat van die sak heen ook nie.
 *     Dieselfde vir die 13 klanke, sodat 'n mens hulle almal hoor.
 *
 * ── Die PROGRAMME (later) ──
 *
 * *"Ek wil later ook my stemnotareekse as radioprogramme aanbied... op 'n
 * bepaalde middag... Die dele moet in die regte volgorde speel, en wanneer die
 * program klaar is, kan die gewone musiek en boodskappe hervat."* Die plek is
 * hier gemaak: 'n program het 'n BEGINTYD en DELE in volgorde. Sodra sy tyd
 * kom, speel die radio ná die huidige item die program; wie middel-in inskakel,
 * hoor die deel wat volgens die KLOK nou "op die lug" is (en op die regte
 * sekonde as die dele se lengtes bekend is) — soos 'n regte radio. Ná die
 * laaste deel: 'n klank, en die gewone rondte gaan voort.
 *
 * ── Hoekom suiwer ──
 *
 * Elke foon bou sy eie volgorde (dit is nie 'n stroom wat almal gelyk hoor
 * nie — sien die "Hoop Radio: My Lys"-plan). Die toeval kom uit 'n SAAD in die
 * staat, die klok kom van buite af (`nou`), en die funksie raak niks anders
 * nie. Toetse in hoopRadio.toets.mjs.
 */

import { eksternVanDag, eksternKeuse } from './radioEksterne.js'

export const SOORTE = ['liedjie', 'klank', 'tiktok', 'gebed', 'jingle', 'tiktokIntro', 'programdeel', 'dhIntro',
  'gebedSondag', 'gebedMaandag', 'gebedNaweek', 'gebedMaand', 'gasLiedjie']
export const SOORT_NAAM = {
  liedjie: 'Musiek', klank: 'Radioklanke', tiktok: 'TikTok-boodskappe',
  gebed: 'Gebede', jingle: 'Jingle', tiktokIntro: 'Intro voor TikTok-boodskappe',
  programdeel: 'Programme (stemnota-temas)',
  dhIntro: 'Aankondiging voor die Daaglikse Hoop-boodskap',
  gebedSondag: 'Gebed vir die week (Sondag)',
  gebedMaandag: 'Gebed vir die week (Maandag)',
  gebedNaweek: 'Gebed vir die naweek (Vrydag)',
  gebedMaand: 'Gebed vir die maand (die 1ste)',
  gasLiedjie: 'Gasmusiek (JesusPOD)',
}

/* ── Die musiekmengsel (Dewald, 29 Desember 2026) ──
 *
 * *"Speel twee van my eie Afrikaanse liedjies, dan een van JesusPOD."* Die
 * gewone `liedjie` is SY musiek (eie, Afrikaans); `gasLiedjie` is JesusPOD s'n,
 * in 'n EIE sak. Elke liedjie wat op die uitsending begin, skuif die bron een
 * plek in die patroon — onafhanklik van die boodskap-teller. Is die gas-sak leeg
 * of die skakelaar af, speel die radio GREEP VIR GREEP soos voorheen: die toets
 * `hoopRadioMeng.toets.mjs` vergelyk dit met die ou uitset.
 *
 * Die patroon begin elke dag oor by "eie" — die eerste item van die dag is
 * altyd een van Dewald se liedjies. 'n Beurt wat die gas-sak nie kan vul nie,
 * gaan na 'n eie liedjie; dit word NIE later ingehaal nie. */
export const MENGE = {
  eie: null,
  '2:1': ['eie', 'eie', 'gas'],
  '1:1': ['eie', 'gas'],
}
export const MENG_NAAM = { eie: 'Net my musiek', '2:1': '2 van my / 1 JesusPOD', '1:1': '1 van my / 1 JesusPOD' }

/* Die STYL van 'n liedjie, vir die musiektye. 'n Liedjie sonder styl is net
   'n liedjie: hy speel in sy beurt soos altyd. */
export const STYLE = ['aanbidding', 'kontemporer', 'country', 'opgewek', 'rustig', 'instrumentaal']
export const STYL_NAAM = {
  aanbidding: 'Lofprysing en aanbidding', kontemporer: 'Kontemporêr Christelik', country: 'Country / akoesties',
  opgewek: 'Opgewek (lof / gospel)', rustig: 'Rustige aanbidding', instrumentaal: 'Instrumentaal',
}

/* Die musiektye (SA-tyd). Hulle verander net WATTER liedjie uit die beurt se
   sak gekies word — nooit die bron, nooit 'n program, en nooit 'n liedjie wat
   reeds speel nie. `dae`: 0 = Sondag … 6 = Saterdag. 'n Tydperk oor middernag
   (22:00–05:00) hoort by die dag waarop hy BEGIN. */
export const MUSIEKTYE = [
  { dae: [5], van: '15:00', tot: '18:00', titel: 'Christian Country', style: ['country'] },
  { dae: [6], van: '08:00', tot: '10:30', titel: 'Kontemporêr Christelik', style: ['kontemporer', 'opgewek'] },
  { dae: [0], van: '07:00', tot: '10:30', titel: 'Lofprysing en aanbidding', style: ['aanbidding', 'opgewek'] },
  { dae: [0, 1, 2, 3, 4, 5, 6], van: '22:00', tot: '05:00', titel: 'Rustige aanbidding', style: ['rustig', 'instrumentaal'] },
]

const SA_MS_M = 2 * 3600 * 1000
const minVan = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m }
/* Watter musiektyd geld op `nou`? Gee die inskrywing of null. */
export function musiekTydNou(nou) {
  const d = new Date(nou + SA_MS_M)
  const wd = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes()
  for (const t of MUSIEKTYE) {
    const van = minVan(t.van), tot = minVan(t.tot)
    if (van < tot) { if (t.dae.includes(wd) && m >= van && m < tot) return t }
    else if ((t.dae.includes(wd) && m >= van) || (t.dae.includes((wd + 6) % 7) && m < tot)) return t
  }
  return null
}
/* `programTyd` is "HH:MM" in SA-tyd, of '' = geen program nie. */
/* `dhTye`: wanneer vandag se Daaglikse Hoop-boodskap op die radio speel
   (Dewald, 4 Desember 2026). Oggend op pad werk toe, etenstyd, die aand. */
/* `gebedTye`: wanneer die gebed vir die week / naweek / maand speel op die dag
   wat hy hoort (Dewald, 11 Desember 2026). Weg van die Daaglikse Hoop se tye. */
/* `jesusPod` is die hoofskakelaar vir die gasmusiek (by verstek AF: die radio
   is dan presies soos hy was); `musiekMeng` die verhouding wanneer hy aan is. */
/* `eksterne`: die hoofskakelaar vir die eksterne programme (radioEksterne.js),
   ook by verstek AF. */
export const VERSTEK = { liedjiesTussen: 2, jingleElke: 1, programTyd: '', dhTye: ['07:00', '12:30', '20:00'], gebedTye: ['09:00', '15:00', '18:00'], jesusPod: false, musiekMeng: '2:1', eksterne: false }
const MAKS_DH_TYE = 6

/* Die admin se twee getalle, altyd binne perke. */
export function skoonInstellings(i) {
  const heel = (v, min, max, vs) => {
    const n = Math.round(Number(v))
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : vs
  }
  const o = i && typeof i === 'object' ? i : {}
  const tyd = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(o.programTyd || '').trim())
  /* Geen lys gestoor nie (elke radio van voor 4 Desember) → die verstek. 'n
     LEË lys is 'n keuse: dan speel die boodskap nie op die radio nie. */
  const tye = (lys, vs) => Array.isArray(lys)
    ? [...new Set(lys.map(t => String(t || '').trim()).filter(t => /^([01]\d|2[0-3]):([0-5]\d)$/.test(t)))].sort().slice(0, MAKS_DH_TYE)
    : vs.slice()
  const dhTye = tye(o.dhTye, VERSTEK.dhTye)
  const gebedTye = tye(o.gebedTye, VERSTEK.gebedTye)
  return {
    liedjiesTussen: heel(o.liedjiesTussen, 1, 10, VERSTEK.liedjiesTussen),
    jingleElke: heel(o.jingleElke, 0, 20, VERSTEK.jingleElke),
    programTyd: tyd ? `${tyd[1]}:${tyd[2]}` : '',
    dhTye,
    gebedTye,
    jesusPod: o.jesusPod === true,
    musiekMeng: Object.prototype.hasOwnProperty.call(MENGE, o.musiekMeng) ? o.musiekMeng : VERSTEK.musiekMeng,
    eksterne: o.eksterne === true,
  }
}

/* Die patroon wat NOU geld, of null (= die ou radio, net eie musiek). */
export function mengSiklus(ins, v) {
  if (!ins || !ins.jesusPod || !v || !v.gas || !v.gas.length || !v.liedjie.length) return null
  return MENGE[ins.musiekMeng] || null
}

/* Die lys van die bediener → per soort. Net items met 'n url tel. */
export function verdeel(items) {
  const uit = { liedjie: [], liedjieAf: [], gas: [], klank: [], boodskap: [], jingle: null, tiktokIntro: null, perId: {}, musiekBegin: {} }
  for (const it of Array.isArray(items) ? items : []) {
    // Die bediener se beginplek vir die musiekpatroon (oor die daggrens heen).
    // en die oomblik waarop die DAG begin: waar gister se laaste item eindig, nie middernag nie.
    if (it && it.soort === 'musiekBegin' && Number.isInteger(it.dag)) {
      const b = Number(it.begin), m = it.dag * 86400000 - 7200000
      uit.musiekBegin[it.dag] = { pos: Number.isInteger(it.pos) && it.pos >= 0 ? it.pos % 1e6 : 0, begin: Number.isFinite(b) && b >= m && b < m + 3 * 3600000 ? b : m }
      continue
    }
    if (!it || !it.id || !it.url || !SOORTE.includes(it.soort) || it.soort === 'programdeel') continue
    uit.perId[it.id] = it
    if (it.soort === 'liedjie') { uit.liedjie.push(it.id); if (it.taal !== 'en') uit.liedjieAf.push(it.id) }
    else if (it.soort === 'gasLiedjie') uit.gas.push(it.id)
    else if (it.soort === 'klank') uit.klank.push(it.id)
    else if (it.soort === 'tiktok' || it.soort === 'gebed') uit.boodskap.push(it.id)
    else if (!uit[it.soort] || it.id < uit[it.soort]) uit[it.soort] = it.id
  }
  /* Die VOLGORDE waarin die bediener die items stuur, mag nooit saak maak nie:
     elke foon moet presies dieselfde rooster bou (sien "Een radio vir almal"). */
  uit.liedjie.sort(); uit.liedjieAf.sort(); uit.gas.sort(); uit.klank.sort(); uit.boodskap.sort()
  return uit
}

/* ── Die toeval: 'n klein, vaste generator (mulberry32) met sy staat IN die
   radio se staat, sodat dieselfde saad dieselfde volgorde gee. ── */
function trek(staat) {
  let t = (staat.rng = (staat.rng + 0x6D2B79F5) | 0)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

function skommel(staat, lys) {
  const a = lys.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(trek(staat) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/* Die volgende uit 'n sak. Leeg → nuwe skommeling, en die eerste van die nuwe
   sak is nooit die een wat pas gespeel het nie (as daar 'n ander is). */
function uitSak(staat, soort, ids) {
  if (!ids.length) return null
  let sak = (staat.sakke[soort] || []).filter(id => ids.includes(id))
  if (!sak.length) {
    sak = skommel(staat, ids)
    const laaste = staat.laaste[soort]
    if (sak.length > 1 && sak[0] === laaste) {
      const j = 1 + Math.floor(trek(staat) * (sak.length - 1))
      ;[sak[0], sak[j]] = [sak[j], sak[0]]
    }
  }
  const id = sak.shift()
  staat.sakke[soort] = sak
  staat.laaste[soort] = id
  return id
}

/* Soos `uitSak`, maar binne die sak eerste 'n liedjie met een van die `style`.
   Het GEEN liedjie in die lys so 'n styl nie, is dit presies `uitSak` — geen
   ekstra trekking, dus bly die radio sonder style greep vir greep dieselfde. */
function uitSakMetStyl(staat, soort, ids, style, perId) {
  const pas = id => style.includes(perId[id] && perId[id].styl)
  if (!style || !style.length || !ids.some(pas)) return uitSak(staat, soort, ids)
  let sak = (staat.sakke[soort] || []).filter(id => ids.includes(id))
  if (!sak.length) sak = skommel(staat, ids)
  const laaste = staat.laaste[soort]
  let i = sak.findIndex(id => pas(id) && id !== laaste)
  if (i < 0) i = sak.findIndex(id => id !== laaste)
  if (i < 0) i = 0
  const [id] = sak.splice(i, 1)
  staat.sakke[soort] = sak
  staat.laaste[soort] = id
  return id
}

export function nuweStaat(saad = 1) {
  return {
    rng: (Number(saad) | 0) || 1,
    begin: false,
    tou: [],
    sakke: {},
    laaste: {},
    sedertBoodskap: 0,
    boodskappe: 0,
    gebede: 0,
    naJingle: false,
    programGespeel: {},
    musiekPos: 0,
  }
}

/* ── Programme ── */

/* Die totale lengte van 'n program in sekondes, of 0 as dit nie bekend is
   nie. `duurMinute` op die program wen as die dele se lengtes ontbreek. */
export function programLengte(p) {
  const dele = (p && Array.isArray(p.dele)) ? p.dele : []
  const som = dele.reduce((s, d) => s + (Number(d && d.duur) > 0 ? Number(d.duur) : NaN), 0)
  if (dele.length && Number.isFinite(som)) return som
  const m = Number(p && p.duurMinute)
  return m > 0 ? m * 60 : 0
}

const STANDAARD_VENSTER = 3 * 3600   // 'n program met geen bekende lengte nie

/* Is daar NOU 'n program op die lug? Gee { program, deel, sekonde } — die
   deel en die sekonde daarin wat volgens die klok nou speel — of null. */
export function programNou(programme, nou, gespeel = null) {
  for (const p of Array.isArray(programme) ? programme : []) {
    if (!p || !p.id || !Array.isArray(p.dele) || !p.dele.length) continue
    if (gespeel && gespeel[p.id]) continue
    /* 'n Eksterne program begin net binne sy venster EN net as 'n keuse nog
       klaarmaak voor die volgende vaste uitsending; anders val hy weg. */
    if (p.ekstern) {
      const k = eksternKeuse(p, nou)
      if (!k) continue
      return { program: { ...p, dele: [k] }, deel: 0, sekonde: 0 }
    }
    const begin = Number(p.begin)
    if (!Number.isFinite(begin) || !Number.isFinite(nou) || nou < begin) continue
    /* `venster`: hoe lank ná sy tyd 'n program nog mag BEGIN. Die Daaglikse
       Hoop-boodskap wag so vir 'n tema wat op daardie oomblik op die lug is,
       en speel direk daarna in plaas van om te verval. */
    const lengte = Math.max(programLengte(p) || STANDAARD_VENSTER, Number(p.venster) || 0)
    const verby = (nou - begin) / 1000
    if (verby >= lengte) continue
    /* Ken ons elke deel se lengte, vind die deel wat nou speel; anders deel 1. */
    let deel = 0, sekonde = 0
    if (p.dele.every(d => Number(d && d.duur) > 0)) {
      let rest = verby
      while (deel < p.dele.length - 1 && rest >= Number(p.dele[deel].duur)) {
        rest -= Number(p.dele[deel].duur); deel++
      }
      sekonde = Math.max(0, Math.floor(rest))
    }
    return { program: p, deel, sekonde }
  }
  return null
}

/* ── Die stemnota-temas: een per dag ──
 *
 * Dewald, 3 Desember 2026: *"Maybe it's about hurting people who hurt you. Then
 * I will cut the 3-minute voice notes out and make it like half an hour thing...
 * One day you play this, one day you play that theme."*
 *
 * 'n TEMA is al die `programdeel`-items met dieselfde `program`-naam, in
 * `volgorde`. Elke dag om `programTyd` (SA-tyd, UTC+2 sonder somertyd) speel EEN
 * tema. Die keuse hang net aan die DATUM, dus hoor elke foon dieselfde tema op
 * dieselfde dag — soos 'n regte radio. Die temas gaan in 'n geskommelde SIKLUS:
 * elkeen een keer voor enige weer speel, en nooit twee dae agter mekaar nie (ook
 * nie oor die naat van twee siklusse nie). Kom daar 'n nuwe tema by, skuif die
 * siklus — dit is reg so. */
const SA_MS = 2 * 3600 * 1000
const DAG_MS = 24 * 3600 * 1000

export function temas(items) {
  const per = {}
  for (const it of Array.isArray(items) ? items : []) {
    if (!it || it.soort !== 'programdeel' || !it.url) continue
    const naam = String(it.program || '').trim()
    if (!naam) continue
    ;(per[naam] = per[naam] || []).push(it)
  }
  return Object.keys(per).sort().map(naam => ({
    naam,
    dele: per[naam].slice().sort((a, b) => (Number(a.volgorde) || 0) - (Number(b.volgorde) || 0) || String(a.naam).localeCompare(String(b.naam))),
  }))
}

function siklus(n, k) {
  const st = { rng: (k * 2654435761 + 97) | 0 || 1 }
  return skommel(st, Array.from({ length: n }, (_, i) => i))
}

/* Watter tema op SA-dag `dag` (dae sedert 1970) speel: 'n indeks, of -1. */
export function temaVirDag(n, dag) {
  if (!(n > 0)) return -1
  if (n === 1) return 0
  /* By twee wissel hulle net af. (By drie en meer raak die ruil hieronder net
     plek 0 en 1, dus bly elke siklus se LAASTE een dieselfde en die naat-toets
     teen die vorige siklus klop.) */
  if (n === 2) return ((dag % 2) + 2) % 2
  const k = Math.floor(dag / n), i = ((dag % n) + n) % n
  const s = siklus(n, k)
  const vorige = siklus(n, k - 1)
  if (s[0] === vorige[n - 1]) [s[0], s[1]] = [s[1], s[0]]
  return s[i]
}

/* Vandag se program (en gister s'n as hy oor middernag loop), in die vorm wat
   `programNou` ken. */
export function programmeVanDag(items, programTyd, nou) {
  const lys = temas(items)
  const m = /^(\d\d):(\d\d)$/.exec(String(programTyd || ''))
  if (!lys.length || !m || !Number.isFinite(nou)) return []
  const dagNou = Math.floor((nou + SA_MS) / DAG_MS)
  const uit = []
  for (const dag of [dagNou - 1, dagNou]) {
    const t = lys[temaVirDag(lys.length, dag)]
    const begin = dag * DAG_MS - SA_MS + (Number(m[1]) * 60 + Number(m[2])) * 60000
    uit.push({ id: `${t.naam}@${dag}`, titel: t.naam, begin, vanVoor: true, dele: t.dele.map(d => ({ url: d.url, naam: d.naam, duur: Number(d.duur) || 0 })) })
  }
  return uit
}

/* ── Die volgende item ──
 *
 * `inhoud` is `verdeel(items)`; `instellings` gaan deur `skoonInstellings`;
 * `programme` is 'n lys (mag leeg wees); `nou` is millisekondes. Gee
 * { item, staat } — die staat is 'n NUWE voorwerp — of { item: null } as daar
 * niks is om te speel nie.
 *
 * Elke item het `rol`: 'liedjie' | 'klank' | 'intro' | 'boodskap' | 'jingle' |
 * 'program', en 'n program-deel ook `beginBy` (sekondes) vir wie middel-in
 * inskakel. */
export function volgende(staatIn, inhoud, instellingsIn = {}, programme = [], nou = 0) {
  const staat = JSON.parse(JSON.stringify(staatIn || nuweStaat()))
  const ins = skoonInstellings(instellingsIn)
  const v = inhoud || verdeel([])
  const item = (id, rol, ekstra) => (id && v.perId[id] ? { ...v.perId[id], rol, ...ekstra } : null)

  const siklus = mengSiklus(ins, v)
  /* Liedjies wat uit die tou val (uitgevee, of 'n program kom op die lug), het
     nooit begin nie: hulle gee hulle plek in die patroon en in hulle sak terug.
     "Ná die preek bly die gasliedjie die volgende liedjie." Net met die mengsel
     aan — sonder dit bly die ou radio greep vir greep soos hy was. */
  const gee = (weg, altyd = false) => {
    if (!siklus && !altyd) return
    for (const t of weg.slice().reverse()) {
      if (t.rol !== 'liedjie' || (!Number.isFinite(t.musiekPos) && !altyd)) continue
      if (Number.isFinite(t.musiekPos)) staat.musiekPos = Math.min(staat.musiekPos || 0, t.musiekPos)
      const soort = t.soort === 'gasLiedjie' ? 'gas' : 'liedjie'
      if (v.perId[t.id]) staat.sakke[soort] = [t.id].concat((staat.sakke[soort] || []).filter(x => x !== t.id))
    }
  }

  // Items wat intussen uitgevee is, val uit die tou.
  { const voor = staat.tou || []; staat.tou = voor.filter(t => BESKERM.has(t.rol) || v.perId[t.id]); gee(voor.filter(t => !staat.tou.includes(t))) }

  const klank = () => item(uitSak(staat, 'klank', v.klank), 'klank')
  const liedjie = () => {
    const voorkeur = (musiekTydNou(nou) || {}).style
    if (!siklus) return item(uitSakMetStyl(staat, 'liedjie', v.liedjie, voorkeur, v.perId), 'liedjie')
    const pos = staat.musiekPos || 0
    staat.musiekPos = pos + 1
    if (siklus[pos % siklus.length] === 'gas') {
      const id = uitSakMetStyl(staat, 'gas', v.gas, voorkeur, v.perId)
      if (id) return item(id, 'liedjie', { musiekPos: pos })
    }
    // OWN_AF: my eie AFRIKAANSE liedjies (is daar geen nie, enige eie liedjie).
    const eie = v.liedjieAf.length ? v.liedjieAf : v.liedjie
    return item(uitSakMetStyl(staat, 'liedjie', eie, voorkeur, v.perId), 'liedjie', siklus ? { musiekPos: pos } : undefined)
  }

  /* 'n Program wat op die lug kom, wag nie vir die res van die tou nie: die
     item wat nou speel, speel klaar, en dan begin die program. */
  const opLug = programNou(programme, nou, staat.programGespeel)
  /* 'n Jingle wat reeds voor in die tou staan (die TikTok het pas klaar
     gespeel), speel steeds: hy hoort by daardie boodskap. */
  /* Maar 'n PROGRAM wat reeds in die tou staat (die Daaglikse Hoop, 'n gebed, 'n
     tema — saam met sy slot-jingle) speel klaar: dan wag die tweede program.
     Sonder dit het twee programme op dieselfde tyd die eerste uitgevee, want
     sy jingle het die tou laat lyk asof daar net musiek in was. */
  if (opLug && staat.tou.length && !staat.tou.some(t => BESKERM.has(t.rol))) {
    const voor = staat.tou
    if (opLug.program.ekstern) {
      /* 'n Eksterne program neem niks van die radio se eie af nie: 'n boodskap
         wie se intro reeds gespeel het, speel klaar (met sy jingle), en 'n
         boodskap wat nog nie begin het nie, kry ná die program sy beurt. */
      let hou = []
      if (voor[0].rol === 'boodskap') hou = voor[1] && voor[1].rol === 'jingle' ? [voor[0], voor[1]] : [voor[0]]
      else if (voor[0].rol === 'jingle') hou = [voor[0]]
      staat.tou = hou
      const weg = voor.filter(t => !hou.includes(t))
      for (const t of weg) {
        if (t.rol !== 'boodskap' || !v.perId[t.id]) continue
        staat.sakke.boodskap = [t.id].concat((staat.sakke.boodskap || []).filter(x => x !== t.id))
        staat.boodskappe = Math.max(0, (staat.boodskappe || 0) - 1)
        if (t.soort === 'gebed') staat.gebede = Math.max(0, (staat.gebede || 0) - 1)
        staat.sedertBoodskap = Math.max(staat.sedertBoodskap || 0, ins.liedjiesTussen)
      }
      gee(weg, true)
      if (hou.length) {
        // Die boodskap speel eers klaar; die program kom by die volgende roep.
        const volg = staat.tou.shift()
        staat.naJingle = volg.rol === 'jingle'
        return { item: volg, staat }
      }
    } else if (voor[0].rol === 'boodskap') {
      /* Die INTRO het reeds gespeel: die boodskap speel klaar (met sy jingle),
         dan die program. Sonder dit het die Daaglikse Hoop 'n intro sonder sy
         boodskap gelaat — "die intro word nooit oorgeslaan nie" geld ook
         andersom (31 Des 2026, gevind toe die aandpodcast na 18:30 skuif). */
      staat.tou = voor[1] && voor[1].rol === 'jingle' ? [voor[0], voor[1]] : [voor[0]]
      gee(voor.filter(t => !staat.tou.includes(t)))
      const volg = staat.tou.shift()
      staat.naJingle = false
      return { item: volg, staat }
    } else {
      staat.tou = voor[0].rol === 'jingle' ? [voor[0]] : []
      gee(voor.filter(t => !staat.tou.includes(t)))
    }
  }

  if (!staat.tou.length) {
    const seg = []
    const op = opLug
    if (op) {
      // 'n Program begin (of is aan die gang): ná 'n klank, die dele in volgorde.
      // `vanVoor`: altyd van die eerste deel af, van die eerste sekonde — die
      // rooster is vir almal dieselfde, dus hoef niks afgesny te word nie.
      staat.programGespeel[op.program.id] = true
      if (staat.begin) seg.push(klank())
      const vanaf = op.program.vanVoor ? 0 : op.deel
      op.program.dele.slice(vanaf).forEach((d, i) => {
        if (d && d.url) seg.push({ id: `${op.program.id}#${vanaf + i}`, soort: 'program', naam: d.naam || op.program.titel || 'Program', url: d.url, duur: d.duur || 0, rol: d.rol || 'program', program: op.program.titel || '', beginBy: (i === 0 && !op.program.vanVoor) ? op.sekonde : 0, ...(d.spreker ? { spreker: d.spreker } : {}), ...(d.krediet ? { krediet: d.krediet } : {}) })
      })
      // Vandag se Daaglikse Hoop eindig op die jingle (4 Desember 2026).
      if (op.program.slotJingle && v.jingle) seg.push(item(v.jingle, 'jingle'))
      staat.begin = true
      // 'n Eksterne program raak nie aan die boodskap-teller nie: wat verskuldig was, bly verskuldig.
      if (!op.program.ekstern) staat.sedertBoodskap = 0
    } else if (!staat.begin) {
      // Die dag se eerste item: 'n liedjie (of 'n boodskap as daar geen musiek is nie).
      staat.begin = true
      const l = liedjie()
      if (l) { seg.push(l); staat.sedertBoodskap = 1 }
      else seg.push(...boodskapBlok(staat, v, item))
    } else if (v.boodskap.length && (staat.sedertBoodskap >= ins.liedjiesTussen || !v.liedjie.length) && !(v.liedjie.length && !eenheidPas(staat, v, ins, item, nou))) {
      seg.push(klank())
      const blok = boodskapBlok(staat, v, item)
      seg.push(...blok)
      staat.boodskappe += 1
      const b = blok[blok.length - 1]
      const isGebed = b && b.soort === 'gebed'
      if (isGebed) staat.gebede = (staat.gebede || 0) + 1
      const jingleNou = !!v.jingle && !!b && (!isGebed || (ins.jingleElke > 0 && staat.gebede % ins.jingleElke === 0))
      if (v.liedjie.length) {
        seg.push(jingleNou ? item(v.jingle, 'jingle') : klank())
        seg.push(liedjie())
        staat.sedertBoodskap = 1
      }
    } else if (v.liedjie.length) {
      seg.push(klank())
      seg.push(liedjie())
      staat.sedertBoodskap += 1
    }
    let nuut = seg.filter(Boolean)
    /* Ná die jingle kom die volgende ding DIREK: 'n jingle gevolg deur 'n
       radioklank is twee oorgange agter mekaar. */
    if (staat.naJingle && nuut.length > 1 && nuut[0].rol === 'klank') nuut = nuut.slice(1)
    staat.tou = nuut
  }

  const volg = staat.tou.shift() || null
  if (volg) staat.naJingle = volg.rol === 'jingle'
  return { item: volg, staat }
}

/* Items wat in die tou mag bly wanneer 'n program op die lug kom: hulle IS 'n
   program, en 'n tweede program wag dus netjies tot die eerste klaar is. */
const BESKERM = new Set(['program', 'daagliks', 'dhIntro', 'weekgebed', 'ekstern'])

/* ── Vandag se Daaglikse Hoop-boodskap op die radio ──
 *
 * Dewald, 4 Desember 2026: *"What if we play the Daaglikse Hoop boodskap that i
 * uploaded the morning on the hoop radio."* Drie keer 'n dag op vaste tye
 * (`dhTye`), soos die nuus op 'n regte radio: klank → aankondiging (`dhIntro`)
 * → die boodskap → JINGLE → musiek.
 *
 * · NET as die nota VIR VANDAG is (`dag`, die SA-dag uit `publishedAt`). Is hy
 *   om 07:00 nog nie op nie, word daardie keer oorgeslaan — nooit gister se
 *   boodskap onder vandag se naam nie (dieselfde les as Tyd met God).
 * · Speel 'n tema op daardie oomblik, wag die boodskap (`venster`) en speel
 *   direk daarna.
 * · Die bediener stuur die laaste paar notas as items met soort
 *   'daaglikseHoop'; `verdeel` ken daardie soort nie en los hulle uit die
 *   gewone rondte. */
const DH_VENSTER = 90 * 60

export function vandagSeNota(items, nou) {
  const dag = Math.floor((nou + SA_MS) / DAG_MS)
  let beste = null
  for (const it of Array.isArray(items) ? items : []) {
    if (!it || it.soort !== 'daaglikseHoop' || !it.url || Number(it.dag) !== dag) continue
    if (!beste || String(it.id) > String(beste.id)) beste = it
  }
  return beste
}

export function daaglikseHoopVanDag(items, dhTye, nou) {
  if (!Number.isFinite(nou)) return []
  const nota = vandagSeNota(items, nou)
  if (!nota) return []
  const dag = Math.floor((nou + SA_MS) / DAG_MS)
  let intro = null
  for (const it of Array.isArray(items) ? items : []) {
    if (it && it.soort === 'dhIntro' && it.url && (!intro || String(it.id) < String(intro.id))) intro = it
  }
  const titel = String(nota.naam || '') || 'Daaglikse Hoop'
  const dele = []
  if (intro) dele.push({ url: intro.url, naam: titel, duur: Number(intro.duur) || 0, rol: 'dhIntro' })
  dele.push({ url: nota.url, naam: titel, duur: Number(nota.duur) || 0, rol: 'daagliks' })
  const uit = []
  for (const t of Array.isArray(dhTye) ? dhTye : []) {
    const m = /^(\d\d):(\d\d)$/.exec(String(t))
    if (!m) continue
    const begin = dag * DAG_MS - SA_MS + (Number(m[1]) * 60 + Number(m[2])) * 60000
    uit.push({ id: `dh@${dag}@${t}`, titel, begin, venster: DH_VENSTER, vanVoor: true, slotJingle: true, dele })
  }
  return uit
}

/* ── Die gebede vir die week, die naweek en die maand ──
 *
 * Dewald, 11 Desember 2026: 'n gebed vir die week wat op SONDAG speel, nog een
 * op MAANDAG, 'n gebed vir die naweek op VRYDAG, en 'n gebed vir die maand op
 * die 1STE. Elkeen speel drie keer op sy dag, op `gebedTye`, deur dieselfde
 * program-pad as die Daaglikse Hoop: klank → die gebed → jingle, met 'n
 * `venster` sodat hy wag vir 'n tema of boodskap wat op daardie oomblik op die
 * lug is.
 *
 * Elke soort is EEN lêer wat 'n nuwe oplaai vervang. Hy speel elke week (of
 * elke maand) op sy dag totdat Dewald 'n nuwe een oplaai.
 *
 * Val die 1ste op 'n Sondag, Maandag of Vrydag, speel albei: die maand se
 * gebed eerste, dan die week s'n (twee programme op dieselfde tyd; die tweede
 * wag in sy venster). */
export const WEEKGEBEDE = [
  { soort: 'gebedMaand', titel: 'Gebed vir die maand', is: (wd, md) => md === 1 },
  { soort: 'gebedSondag', titel: 'Gebed vir die week', is: wd => wd === 0 },
  { soort: 'gebedMaandag', titel: 'Gebed vir die week', is: wd => wd === 1 },
  { soort: 'gebedNaweek', titel: 'Gebed vir die naweek', is: wd => wd === 5 },
]

export function weekGebedeVanDag(items, gebedTye, nou) {
  if (!Number.isFinite(nou)) return []
  const dag = Math.floor((nou + SA_MS) / DAG_MS)
  const weekdag = ((dag + 4) % 7 + 7) % 7          // 1 Januarie 1970 was 'n Donderdag; 0 = Sondag
  const maanddag = new Date(dag * DAG_MS).getUTCDate()
  const uit = []
  for (const g of WEEKGEBEDE) {
    if (!g.is(weekdag, maanddag)) continue
    let lêer = null
    for (const it of Array.isArray(items) ? items : []) {
      if (it && it.soort === g.soort && it.url && (!lêer || String(it.id) > String(lêer.id))) lêer = it
    }
    if (!lêer) continue
    for (const t of Array.isArray(gebedTye) ? gebedTye : []) {
      const m = /^(\d\d):(\d\d)$/.exec(String(t))
      if (!m) continue
      const begin = dag * DAG_MS - SA_MS + (Number(m[1]) * 60 + Number(m[2])) * 60000
      uit.push({
        id: `gw@${g.soort}@${dag}@${t}`, titel: g.titel, begin, venster: DH_VENSTER, vanVoor: true, slotJingle: true,
        dele: [{ url: lêer.url, naam: g.titel, duur: Number(lêer.duur) || 0, rol: 'weekgebed' }],
      })
    }
  }
  return uit
}

/* ── Die daggrens (Opvolg, 29 Desember 2026) ──
 *
 * Klank → intro → boodskap → jingle is EEN eenheid. Die dag se rooster loop tot
 * middernag, en die nuwe dag begin vars met 'n liedjie: 'n eenheid wat nie voor
 * middernag klaarmaak nie, sou 'n los intro (of 'n boodskap sonder sy jingle)
 * op die grens laat — afgesny deur die nuwe dag. Pas hy nie, begin hy NIE: die
 * boodskap bly in sy sak en die teller bly verskuldig, en 'n liedjie vul die
 * tyd. Die proef word op 'n KOPIE van die staat gedoen, dus trek dit niks uit
 * die sakke as dit nie pas nie. Sonder 'n klok (`nou` 0, die ou eenheidstoetse)
 * of sonder liedjies verander niks. */
function eenheidPas(staat, v, ins, item, nou) {
  if (!(nou > 0)) return true
  const middernag = dagBegin(saDag(nou) + 1)
  const proef = JSON.parse(JSON.stringify(staat))
  const sek = it => (it ? speelDuur(it) : 0)
  const kl = v.klank.length ? Math.max(...v.klank.map(id => sek({ ...v.perId[id], rol: 'klank' }))) : 0
  const blok = boodskapBlok(proef, v, item)
  const b = blok[blok.length - 1]
  if (!b) return true
  const gebede = (proef.gebede || 0) + (b.soort === 'gebed' ? 1 : 0)
  const jingle = !!v.jingle && (b.soort !== 'gebed' || (ins.jingleElke > 0 && gebede % ins.jingleElke === 0))
  const slot = jingle ? sek(item(v.jingle, 'jingle')) : kl
  const totaal = kl + blok.reduce((t, x) => t + sek(x), 0) + slot
  return nou + totaal * 1000 <= middernag
}

function boodskapBlok(staat, v, item) {
  const id = uitSak(staat, 'boodskap', v.boodskap)
  const b = item(id, 'boodskap')
  if (!b) return []
  return b.soort === 'tiktok' ? [item(v.tiktokIntro, 'intro'), b] : [b]
}

/* ── Een radio vir almal: die DAGROOSTER ──
 *
 * Dewald, 3 Desember 2026: *"maak dat hierdie radio presies op elke app of
 * blaaier dieselfde ding speel"*. Elke foon bou dus dieselfde rooster vir die
 * dag — dieselfde saad (die DATUM), dieselfde inhoud (gesorteer), dieselfde
 * lengtes — vanaf middernag SA-tyd, en kyk dan op die klok waar die radio NOU
 * is. Wie inskakel, val in op die item wat op die lug is, op die regte sekonde;
 * wie uit die app gaan en terugkom, is weer by die lewende uitsending, nie by
 * 'n jingle nie.
 *
 * Die lengtes kom van die oplaai (`duur`); ontbreek een, gebruik ons 'n
 * redelike skatting (`VALTERUG`). Die speler volg die rooster se VOLGORDE en
 * spring net terug na die klok as hy meer as 'n halfminuut weggedryf het —
 * anders sou elke oorgang die begin van 'n klank of intro afsny. */
const SA_MS2 = 2 * 3600 * 1000
const DAG_MS2 = 24 * 3600 * 1000
export const VALTERUG = { liedjie: 210, boodskap: 120, klank: 5, intro: 5, jingle: 10, program: 300, daagliks: 300, dhIntro: 10, weekgebed: 180, ekstern: 1800 }
export const DRYF_MS = 30000

export function saDag(nou) { return Math.floor((nou + SA_MS2) / DAG_MS2) }
export function dagBegin(dag) { return dag * DAG_MS2 - SA_MS2 }

/* Hoe lank hierdie item op die lug is, in sekondes. */
export function speelDuur(it) {
  const d = Number(it && it.duur)
  const basis = d > 0 ? d : (VALTERUG[it && it.rol] || 60)
  return Math.max(1, basis - (Number(it && it.beginBy) || 0))
}

function dagSaad(dag) {
  let h = Math.imul(dag | 0, 2654435761) ^ 0x5bd1e995
  h = Math.imul(h ^ (h >>> 15), 2246822519)
  h ^= h >>> 13
  return (h | 0) || 1
}

function handtekening(v, ins, programme) {
  return [v.liedjie.join(','), v.klank.join(','), v.boodskap.join(','), v.jingle || '', v.tiktokIntro || '',
    ins.liedjiesTussen, ins.jingleElke, ins.jesusPod ? ins.musiekMeng : 'af', v.gas.join(','), v.liedjieAf.join(','), JSON.stringify(v.musiekBegin),
    (programme || []).map(p => p.id + ':' + p.begin + (p.ekstern ? `-${p.laaste}-${p.klaarVoor}` : '') + ':' + p.dele.map(d => d.url + '@' + d.duur).join(';')).join('|'),
    Object.keys(v.perId).sort().map(id => id + '@' + (Number(v.perId[id].duur) || 0) + (v.perId[id].styl ? '~' + v.perId[id].styl : '')).join(',')].join('#')
}

const GEHEUE = new Map()
const MAKS_GEHEUE = 6

/* Die dag se rooster tot (minstens) `tot`: [{ item, begin, einde }], aaneen vanaf
   middernag. `items` is die bediener se lys (vir die programme). Suiwer: dieselfde
   insette gee op elke foon dieselfde rooster; die geheue is net spoed. */
export function dagRooster(items, instellingsIn, dag, tot) {
  const v = verdeel(items)
  const ins = skoonInstellings(instellingsIn)
  const begin0 = dagBegin(dag), einde0 = begin0 + DAG_MS2
  const programme = programmeVanDag(items, ins.programTyd, begin0 + DAG_MS2 / 2)
    .concat(daaglikseHoopVanDag(items, ins.dhTye, begin0 + DAG_MS2 / 2))
    .concat(weekGebedeVanDag(items, ins.gebedTye, begin0 + DAG_MS2 / 2))
    // Die eksterne programme staan LAASTE: by gelyke tyd wen die radio se eie.
    .concat(ins.eksterne ? eksternVanDag(items, dag) : [])
  const sleutel = dag + '§' + handtekening(v, ins, programme)
  let g = GEHEUE.get(sleutel)
  if (!g) {
    const mb = v.musiekBegin[dag]
    // Met die bediener se oorgang begin die dag waar gister se laaste item eindig, en
    // die musiekpatroon waar gister s'n gestop het. Sonder dit: middernag, soos altyd.
    g = { staat: nuweStaat(dagSaad(dag)), t: mb ? mb.begin : begin0, lys: [], klaar: false }
    if (mb && mengSiklus(ins, v)) g.staat.musiekPos = mb.pos
    GEHEUE.set(sleutel, g)
    if (GEHEUE.size > MAKS_GEHEUE) GEHEUE.delete(GEHEUE.keys().next().value)
  }
  const doel = Math.min(Number.isFinite(tot) ? tot : einde0, einde0)
  while (!g.klaar && g.t <= doel) {
    const r = volgende(g.staat, v, ins, programme, g.t)
    if (!r.item) { g.klaar = true; break }
    g.staat = r.staat
    const einde = g.t + speelDuur(r.item) * 1000
    g.lys.push({ item: r.item, begin: g.t, einde })
    g.t = einde
    if (g.t >= einde0) g.klaar = true
  }
  return g.lys
}

/* Die OORGANG na môre: waar hierdie dag se laaste item eindig, en waar die
   musiekpatroon dan staan. Die bediener publiseer dit as môre se begin. */
export function dagOorgang(items, instellingsIn, dag) {
  const lys = dagRooster(items, instellingsIn, dag)
  const ins = skoonInstellings(instellingsIn)
  const v = verdeel(items)
  const m = dagBegin(dag + 1)
  const laas = lys.length ? lys[lys.length - 1].einde : m
  let pos = v.musiekBegin[dag] ? v.musiekBegin[dag].pos : 0
  if (mengSiklus(ins, v)) for (const e of lys) if (Number.isFinite(e.item.musiekPos)) pos = e.item.musiekPos + 1
  return { pos, begin: Math.max(m, Math.min(laas, m + 3 * 3600000 - 1)) }
}
export const musiekEinde = (items, ins, dag) => dagOorgang(items, ins, dag).pos

/* Wat is NOU op die lug? { dag, index, item, begin, einde, offset (s) } of null. */
export function opLug(items, instellings, nou) {
  const dag = saDag(nou)
  const lys = dagRooster(items, instellings, dag, nou)
  if (!lys.length) return null
  // Ná middernag, maar gister se laaste item speel nog: dít is op die lug.
  if (nou < lys[0].begin) {
    const gister = dagRooster(items, instellings, dag - 1)
    const e = gister[gister.length - 1]
    if (e && e.einde > nou) return { dag: dag - 1, index: gister.length - 1, item: e.item, begin: e.begin, einde: e.einde, offset: Math.max(0, (nou - e.begin) / 1000) }
  }
  let lo = 0, hi = lys.length - 1
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lys[mid].begin <= nou) lo = mid; else hi = mid - 1 }
  const e = lys[lo]
  return { dag, index: lo, item: e.item, begin: e.begin, einde: e.einde, offset: Math.max(0, (nou - e.begin) / 1000) }
}

/* Die item NÁ (dag, index) in die rooster — oor middernag heen na die volgende dag. */
export function naOp(items, instellings, dag, index) {
  const lys = dagRooster(items, instellings, dag, dagBegin(dag + 1))
  const e = lys[index + 1]
  if (e && e.begin < dagBegin(dag + 1)) return { dag, index: index + 1, item: e.item, begin: e.begin, einde: e.einde }
  const m = dagRooster(items, instellings, dag + 1, dagBegin(dag + 1))
  if (!m.length) return null
  return { dag: dag + 1, index: 0, item: m[0].item, begin: m[0].begin, einde: m[0].einde }
}

/* By 'n einde: speel die VOLGENDE item in die rooster, of spring na die lewende
   uitsending? Net as die foon AGTER is (meer as DRYF_MS) spring hy; is hy VÓÓR
   die rooster — die lêer was korter as sy gestoorde lengte — speel hy net die
   volgende item. Anders sou hy na "die lewende uitsending" spring, wat nog
   steeds die item is wat pas klaar gespeel het, en dit oor en oor speel. */
export function keuseByEinde(nou, volgendeBegin, rolKlaar, rolVolgende) {
  if (!Number.isFinite(volgendeBegin)) return 'lewend'
  /* Dewald, 4 Desember 2026: *"die intro voor die boodskappe speel nie altyd
     nie."* 'n Intro en sy boodskap is EEN ding, en die jingle hoort by die
     boodskap wat pas klaar is: daar word nooit tussen hulle weggespring nie. */
  if (rolKlaar === 'intro' || rolKlaar === 'dhIntro') return 'volgende'
  if (rolVolgende === 'jingle' && (rolKlaar === 'boodskap' || rolKlaar === 'daagliks')) return 'volgende'
  return nou - volgendeBegin > DRYF_MS ? 'lewend' : 'volgende'
}

/* Waar 'n sprong na die lewende uitsending LAND. Is wat nou op die lug is 'n
   boodskap met 'n intro direk voor hom, begin die foon by die INTRO, van voor
   af — anders hoor wie inskakel of agter geraak het die boodskap sonder sy
   intro (en dit was die gewone geval: die intro is vyf sekondes, die boodskap
   minute). Gee { e, lewend }. */
export function landing(items, instellings, o) {
  if (!o || !o.item) return { e: o, lewend: true }
  const voor = { boodskap: 'intro', daagliks: 'dhIntro' }[o.item.rol]
  if (!voor || o.index < 1) return { e: o, lewend: true }
  const lys = dagRooster(items, instellings, o.dag, o.begin)
  const p = lys[o.index - 1]
  if (!p || p.item.rol !== voor) return { e: o, lewend: true }
  return { e: { dag: o.dag, index: o.index - 1, item: p.item, begin: p.begin, einde: p.einde }, lewend: false }
}

/* ── Die WEEKROOSTER vir die luisteraar (Dewald, 29 Desember 2026) ──
 *
 * Sewe dae van vandag af: die vaste uitsendings (vandag se Daaglikse Hoop, die
 * gebede vir die week/naweek/maand, die dag se tema) en die musiektye. Dit is
 * uit DIESELFDE reëls as die rooster gebou, dus kan dit nie van die radio af
 * wegdryf nie. Twee eerlike reëls:
 *
 * · die Daaglikse Hoop wys VANDAG net as die boodskap reeds daar is — anders
 *   sou die skerm 'n uitsending belowe wat nie gaan speel nie. Op 'n latere dag
 *   staan hy as "Daaglikse Hoop", want Dewald laai elke dag;
 * · 'n gebed wys net as sy lêer opgelaai is, en 'n tema net as daar 'n tyd is.
 *
 * Gee [{ dag, weekdag, datum: 'JJJJ-MM-DD', rye: [{ tyd, tot?, titel, soort }] }]
 * met soort 'program' of 'musiek'. Suiwer; die klok kom van buite. */
const WEEKDAG_NAAM = ['Sondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrydag', 'Saterdag']
export { WEEKDAG_NAAM }
export function weekRooster(items, instellingsIn, nou, dae = 7) {
  const ins = skoonInstellings(instellingsIn)
  const dag0 = Math.floor((nou + SA_MS) / DAG_MS)
  const uit = []
  for (let d = dag0; d < dag0 + dae; d++) {
    const middag = d * DAG_MS - SA_MS + 12 * 3600e3
    const weekdag = ((d + 4) % 7 + 7) % 7
    const rye = []
    const nota = vandagSeNota(items, middag)
    if (d > dag0 || nota) {
      for (const t of ins.dhTye) rye.push({ tyd: t, titel: d === dag0 && nota ? `Vandag se Daaglikse Hoop · ${nota.naam}` : 'Daaglikse Hoop-boodskap', soort: 'program' })
    }
    const gebede = weekGebedeVanDag(items, ins.gebedTye, middag)
    for (const g of gebede) rye.push({ tyd: g.id.split('@')[3], titel: g.titel, soort: 'program' })
    const tema = programmeVanDag(items, ins.programTyd, middag)[1]
    if (tema) rye.push({ tyd: ins.programTyd, titel: `Tema · ${tema.titel}`, soort: 'program' })
    if (ins.eksterne) {
      for (const p of eksternVanDag(items, d)) {
        const hm = new Date(p.begin + 2 * 3600e3).toISOString().slice(11, 16)
        const eerste = p.dele[0]
        const naDh = (items || []).find(x => x && x.id === p.id && x.naDaagliks) && ins.dhTye.includes(hm) && (d > dag0 || nota)
        rye.push({ tyd: hm, titel: `${p.titel}${eerste && eerste.naam ? ' · ' + eerste.naam : ''}`, soort: 'program', ekstern: true, ...(naDh ? { label: `Ná die ${hm}-boodskap` } : {}) })
      }
    }
    for (const m of MUSIEKTYE) if (m.dae.includes(weekdag)) rye.push({ tyd: m.van, tot: m.tot, titel: m.titel, soort: 'musiek' })
    rye.sort((a, b) => a.tyd.localeCompare(b.tyd) || (a.soort === b.soort ? 0 : a.soort === 'program' ? -1 : 1))   // stabiel: die maand se gebed bly voor die week s'n
    const dt = new Date(d * DAG_MS)
    uit.push({ dag: d, weekdag, datum: dt.toISOString().slice(0, 10), rye })
  }
  return uit
}
