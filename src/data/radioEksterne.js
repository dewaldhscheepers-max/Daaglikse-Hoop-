/* ── Hoop Radio: die eksterne programme (Dewald, 29 Desember 2026) ──
 *
 * Christelike podcasts en preke op vaste gleuwe (10:30, 18:30 en 21:30, en
 * Sondag se drie preke). Hierdie lêer is SUIWER — geen netwerk, geen klok van
 * binne af nie — en word deur die bediener (beplan, `api/_radioEksterne.mjs`)
 * en die foon (speel, `eksternVanDag` in hoopRadio.js) gedeel.
 *
 * Drie reëls dra die hele ding:
 *
 * · ELKE BRON BEGIN AF. 'n Bron speel eers wanneer Dewald sy toestemming EEN
 *   keer in die admin aangeteken het (`magSpeel`). Dit is die dokument se eie
 *   eis ("rightsDefault": "pending"), en dit is nie 'n formaliteit nie: om 'n
 *   ander bediening se program uit te saai sonder hulle ja, is hulle werk vat.
 * · DIE RADIO SE EIE UITSENDINGS WEN. 'n Eksterne program mag net begin as hy
 *   klaar kan maak VOOR die volgende vaste uitsending (die Daaglikse Hoop, 'n
 *   gebed, 'n tema, die volgende gleuf) en, saans, voor 22:00. Pas niks nie,
 *   val die gleuf weg en die gewone rondte speel — nooit stilte, nooit afkap.
 * · DIE BEDIENER BESLUIT, DIE FOON VOLG. Die plan word een keer gebou en almal
 *   kry dieselfde; die foon kies net, op die werklike oomblik, die eerste keuse
 *   wat pas. Omdat die rooster deterministies is, kies elke foon dieselfde. */

import { inspectBlock } from './radioBlok.js'

/* Maandag is dag 1 en Sondag dag 7 (soos die dokument); JS se getUTCDay is 0 = Sondag. */
/* `sprekers`: wie WERKLIK mag praat. 'n Episode speel net as een van hulle in
   die episode se outeur, titel of beskrywing genoem word (by 'n reeks met een
   gasheer tel die kanaal se outeur ook). `kerk`: 'n preekbron waar 'n gasprediker
   kan oorneem — daar moet die spreker in die EPISODE self staan. Onseker = speel
   nie; die gewone rondte vul die tyd. */
export const BRONNE = [
  { id: 'joyce15', titel: '15 Minutes in the Word – Joyce Meyer', appleId: '152564333', verwysing: 'https://joycemeyer.org/shows/radio', sprekers: ['Joyce Meyer'] },
  { id: 'encounter', titel: 'The Encounter – David Diga Hernandez', appleId: '1302357403', verwysing: 'https://www.davidhernandezministries.com/podcast/', sprekers: ['David Diga Hernandez', 'David Hernandez'] },
  { id: 'equip_empower', titel: 'Equip & Empower – Christine Caine', appleId: '1512546904', verwysing: 'https://www.christinecaine.com/listen', sprekers: ['Christine Caine'] },
  { id: 'talk_it_out', titel: "Joyce Meyer's Talk It Out", appleId: '1470422004', verwysing: 'https://joycemeyer.org/Shows/Talk-it-Out', sprekers: ['Joyce Meyer'] },
  { id: 'therapy_theology', titel: 'Therapy & Theology – Lysa TerKeurst', appleId: '1641587501', verwysing: 'https://proverbs31.org/listen/therapy-and-theology', sprekers: ['Lysa TerKeurst', 'Proverbs 31'] },
  { id: 'back_porch', titel: 'Back Porch Theology – Lisa Harper', appleId: '1603918454', verwysing: 'https://www.lisaharper.org/backporchtheology', sprekers: ['Lisa Harper'] },
  { id: 'lisa_bevere', titel: 'The Lisa Bevere Podcast', appleId: '1746604621', verwysing: 'https://messengerinternational.org/podcasts', sprekers: ['Lisa Bevere'] },
  { id: 'jesus_people', titel: 'Jesus People Podcast – Ryan Miller', appleId: '1768632876', verwysing: 'https://www.thejesuspeoplemovement.org/shows/jesus-people-podcast', sprekers: ['Ryan Miller'] },
  { id: 'girls_gone_bible', titel: 'Girls Gone Bible – Angela Halili & Arielle Reitsma', appleId: '1687349994', verwysing: 'https://www.girlsgonebible.com/', sprekers: ['Angela Halili', 'Arielle Reitsma', 'Girls Gone Bible'] },
  { id: 'daily_hope', titel: "Pastor Rick's Daily Hope – Rick Warren", appleId: '631094342', verwysing: 'https://pastorrick.com/', sprekers: ['Rick Warren', 'Pastor Rick'] },
  { id: 'life_church', titel: 'Craig Groeschel – Life.Church', appleId: '73802266', verwysing: 'https://www.life.church/', sprekers: ['Craig Groeschel'], kerk: true },
  { id: 'lakepointe', titel: 'Josh Howerton – Lakepointe Church', appleId: '1459658332', verwysing: 'https://lakepointe.church/digital/', sprekers: ['Josh Howerton'], kerk: true },
  { id: 'church2819', titel: 'Philip Anthony Mitchell – 2819 Church', appleId: '1788235375', verwysing: 'https://2819church.org/', sprekers: ['Philip Anthony Mitchell', 'Philip Mitchell', 'Pastor Philip'], kerk: true },
  { id: 'transformation', titel: 'Michael Todd – Transformation Church', appleId: '1348831124', verwysing: 'https://transformchurch.us/', sprekers: ['Michael Todd', 'Pastor Mike'], kerk: true },
]
export const BRON = Object.fromEntries(BRONNE.map(b => [b.id, b]))

/* Pastor Rick se Daily Hope (Dewald, 29 Desember 2026: "Wissel maar die podcast
   so met mekaar"): Maandag en Donderdag 10:30 wissel hy met Joyce Meyer — elke
   week een keer elk — en hy is die TERUGVAL van elke weeksdag-gleuf: het die
   gewone bron niks (toevoer af, niks gemeet), speel Daily Hope eerder as niks. */
/* Die rooster van 31 Desember 2026 (Dewald): die HOOFPODCAST skuif van 20:30 na
   18:30 (klaar voor die Daaglikse Hoop om 20:00), en Maandag tot Saterdag kom 'n
   KORT AANDPODCAST om 21:30 by — 15 tot 25 minute, oor gebed, vrede, genesing,
   geestesgesondheid en bemoediging, en altyd klaar voor 22:00. Sondagaand bly
   soos dit was: die preek ná 20:00 mag tot 22:00 loop.
   `min`: die voorkeur-ondergrens in minute — korter speel net as niks langer pas.
   `tema`: episodes wie se titel hierby pas, kom eerste. */
const TEMA_AAND = /pray|prayer|peace|anxi|worry|fear|heal|hurt|pain|grief|depress|mental|stress|rest|hope|encourag|comfort|lonel|overwhelm|trust|faith|strength|burnout|weary|joy/i
const AAND = { tyd: '21:30', laaste: '21:38', maks: 25, min: 15, tema: TEMA_AAND, bronne: ['daily_hope', 'joyce15'], terugval: ['joyce15', 'daily_hope', 'encounter'] }
export const GLEUWE = [
  { id: '1-am', dag: 1, tyd: '10:30', laaste: '11:15', maks: 40, bronne: ['joyce15', 'daily_hope'], terugval: ['daily_hope', 'joyce15'] },
  { id: '1-pm', dag: 1, tyd: '18:30', laaste: '18:45', maks: 75, bronne: ['therapy_theology'], terugval: ['daily_hope'] },
  { id: '1-aand', dag: 1, ...AAND },
  { id: '2-am', dag: 2, tyd: '10:30', laaste: '11:15', maks: 40, bronne: ['encounter'], terugval: ['daily_hope'] },
  { id: '2-pm', dag: 2, tyd: '18:30', laaste: '18:45', maks: 75, bronne: ['talk_it_out'], terugval: ['daily_hope'] },
  { id: '2-aand', dag: 2, ...AAND },
  { id: '3-am', dag: 3, tyd: '10:30', laaste: '11:15', maks: 40, bronne: ['equip_empower'], terugval: ['daily_hope'] },
  /* Woensdagaand: Back Porch. Het hy niks (K-LOVE se toevoer weier ons, Des 2026),
     speel Jesus People of Girls Gone Bible om die beurt — Dewald se keuse. */
  { id: '3-pm', dag: 3, tyd: '18:30', laaste: '18:45', maks: 75, bronne: ['back_porch'], terugval: ['jesus_people', 'girls_gone_bible', 'daily_hope'] },
  { id: '3-aand', dag: 3, ...AAND },
  { id: '4-am', dag: 4, tyd: '10:30', laaste: '11:15', maks: 40, bronne: ['daily_hope', 'joyce15'], terugval: ['joyce15', 'daily_hope'] },
  { id: '4-pm', dag: 4, tyd: '18:30', laaste: '18:45', maks: 75, bronne: ['lisa_bevere'], terugval: ['daily_hope'] },
  { id: '4-aand', dag: 4, ...AAND },
  { id: '5-am', dag: 5, tyd: '10:30', laaste: '11:15', maks: 40, bronne: ['encounter'], terugval: ['daily_hope'] },
  { id: '5-pm', dag: 5, tyd: '18:30', laaste: '18:45', maks: 75, bronne: ['jesus_people'], terugval: ['daily_hope'] },
  { id: '5-aand', dag: 5, ...AAND },
  { id: '6-am', dag: 6, tyd: '10:30', laaste: '11:15', maks: 40, bronne: ['equip_empower'], terugval: ['daily_hope'] },
  { id: '6-pm', dag: 6, tyd: '18:30', laaste: '18:45', maks: 75, bronne: ['girls_gone_bible'], terugval: ['daily_hope'] },
  { id: '6-aand', dag: 6, ...AAND },
  { id: '7-am', dag: 7, tyd: '10:30', laaste: '11:15', maks: 70, bronne: ['life_church'] },
  { id: '7-aft', dag: 7, tyd: '16:00', laaste: '16:45', maks: 70, bronne: ['lakepointe'] },
  /* Sondagaand: ná Dewald se eie 20:00-boodskap (die Daaglikse Hoop speel eerste,
     want sy programme staan voor in die lys), en net as dit teen 20:30 kan begin. */
  { id: '7-pm', dag: 7, tyd: '20:00', laaste: '20:30', maks: 75, bronne: ['church2819', 'transformation'], naDaagliks: true },
]

/* Sondag 3 Januarie 2027: 2819 is aan die beurt; elke volle week daarna wissel dit. */
export const ROTASIE_ANKER = '2027-01-03'
export const AAND_GRENS = '22:00'
/* Die marge om 'n program: die radioklank voor hom, en 'n bietjie speling. */
export const OORGANG_S = 30
export const WAG_DAE_VERSTEK = 90
/* Is daar te min episodes vir 90 dae, mag 'n herhaling vroeër kom — maar nooit
   binne 'n week nie (Dewald: "mits daar genoeg episodes is"). */
export const MIN_HERHAAL_DAE = 7

const SA_MS = 2 * 3600 * 1000
const DAG_MS = 24 * 3600 * 1000
export const minVan = t => { const m = /^(\d\d):(\d\d)$/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN }
export const saDagVan = ms => Math.floor((ms + SA_MS) / DAG_MS)
export const dagVanDatum = datum => saDagVan(Date.parse(String(datum) + 'T12:00:00+02:00'))
export const datumVanDag = dag => new Date(dag * DAG_MS).toISOString().slice(0, 10)
export const weekdagVan = dag => ((dag + 4) % 7 + 7) % 7         // 0 = Sondag
const tydMs = (dag, hm) => dag * DAG_MS - SA_MS + minVan(hm) * 60000

/* Watter bron speel in hierdie gleuf op hierdie dag? (Maandag/Donderdag-oggend en Sondagaand wissel.) */
export function bronVirGleuf(gleuf, dag, anker = ROTASIE_ANKER) {
  if (!gleuf || !gleuf.bronne.length) return null
  if (gleuf.bronne.length === 1) return gleuf.bronne[0]
  const weke = Math.floor((dag - dagVanDatum(anker)) / 7)
  const i = ((weke % gleuf.bronne.length) + gleuf.bronne.length) % gleuf.bronne.length
  return gleuf.bronne[i]
}

/* Die bronne wat 'n gleuf probeer, in volgorde: eers sy eie (bronVirGleuf), dan
   sy terugval — ook om die beurt per week, sodat nie een vir altyd die gat vul nie. */
export function kandidateVirGleuf(gleuf, dag, anker = ROTASIE_ANKER) {
  const eerste = bronVirGleuf(gleuf, dag, anker)
  const t = (gleuf && gleuf.terugval) || []
  if (!t.length) return eerste ? [eerste] : []
  const weke = Math.floor((dag - dagVanDatum(anker)) / 7)
  const i = ((weke % t.length) + t.length) % t.length
  return [eerste, ...t.slice(i), ...t.slice(0, i)].filter((b, j, a) => b && a.indexOf(b) === j)
}

/* Mag 'n bron speel? Net as die skakelaar aan is EN die toestemming aangeteken
   is. 'n Skakelaar sonder toestemming is 'n fout in die data, nie 'n ja nie. */
export function magSpeel(bron) {
  if (!(bron && bron.aan === true && bron.regte && String(bron.regte.bewys || '').trim().length >= 3)) return false
  // 'n Onbekende einddatum is NOOIT onbeperk nie: óf 'n verval-datum, óf uitdruklik "geen einddatum".
  return bron.regte.onbeperk === true || /^\d{4}-\d{2}-\d{2}$/.test(String(bron.regte.verval || ''))
}

/* Tot wanneer die toestemming geld (ms), of null vir uitdruklik onbeperk. */
export function geldigTot(regte) {
  if (!regte) return 0
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(regte.verval || ''))) return Date.parse(regte.verval + 'T23:59:59.999+02:00')
  return regte.onbeperk === true ? null : 0
}

/* ── Die toevoer (RSS) ──
 * Geen XML-biblioteek nie: 'n podcast-toevoer is 'n plat lys <item>'s, en ons
 * lees net die paar velde wat saak maak. */
const ENTITEITE = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
export function ontsnap(t) {
  return String(t || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '' }
      return ENTITEITE[e.toLowerCase()] ?? m
    })
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ').trim()
}
const veld = (blok, naam) => { const m = new RegExp(`<${naam}(?:\\s[^>]*)?>([\\s\\S]*?)</${naam}>`, 'i').exec(blok); return m ? ontsnap(m[1]) : '' }
const kenmerk = (tag, naam) => { const m = new RegExp(`\\s${naam}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag); return m ? ontsnap(m[2] ?? m[3]) : '' }

/* "1:02:03", "62:03", "3723" → sekondes; anders 0. */
export function duurUit(t) {
  const s = String(t || '').trim()
  if (/^\d+(\.\d+)?$/.test(s)) return Math.round(Number(s))
  const m = /^(?:(\d+):)?(\d{1,2}):(\d{1,2})$/.exec(s)
  if (!m) return 0
  return (Number(m[1] || 0) * 3600) + Number(m[2]) * 60 + Number(m[3])
}

export function ontleedToevoer(xml) {
  const uit = []
  const teks = String(xml || '')
  const re = /<item[\s>][\s\S]*?<\/item>/gi
  let m
  while ((m = re.exec(teks)) && uit.length < 2000) {
    const blok = m[0]
    const enc = /<enclosure\b[^>]*>/i.exec(blok)
    const url = enc ? kenmerk(enc[0], 'url') : ''
    const tipe = enc ? kenmerk(enc[0], 'type') : ''
    const titel = veld(blok, 'title').slice(0, 200)
    const guid = (veld(blok, 'guid') || url || titel).slice(0, 300)
    const datum = Date.parse(veld(blok, 'pubDate'))
    uit.push({
      guid, titel, url, tipe,
      grootte: enc ? Number(kenmerk(enc[0], 'length')) || 0 : 0,
      datum: Number.isFinite(datum) ? datum : 0,
      duur: duurUit(veld(blok, 'itunes:duration')),
      soort: veld(blok, 'itunes:episodeType').toLowerCase() || 'full',
      spreker: veld(blok, 'itunes:author').slice(0, 120),
      beskrywing: (veld(blok, 'itunes:summary') || veld(blok, 'description')).slice(0, 600),
      seisoen: Number(veld(blok, 'itunes:season')) || 0,
      nommer: Number(veld(blok, 'itunes:episode')) || 0,
      eksplisiet: /^(yes|true|explicit)$/i.test(veld(blok, 'itunes:explicit')),
    })
  }
  return uit
}

/* Die kanaal se eie titel, outeur en taal (vóór die eerste <item>). */
export function kanaalUit(xml) {
  const t = String(xml || '')
  const kop = t.slice(0, Math.max(0, t.search(/<item[\s>]/i)) || t.length)
  return { titel: veld(kop, 'title').slice(0, 200), outeur: veld(kop, 'itunes:author').slice(0, 200), taal: veld(kop, 'language').slice(0, 20).toLowerCase() }
}

/* Wie praat in hierdie episode? Die eerste goedgekeurde spreker wat genoem word,
   of '' as dit nie seker is nie. */
export function sprekerVan(ep, bron, kanaal = {}) {
  if (!bron || !Array.isArray(bron.sprekers)) return ''
  const plat = x => String(x || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  const hier = plat([ep.spreker, ep.titel, ep.beskrywing].join(' \u0001 '))
  const k = plat(kanaal.outeur)
  for (const n of bron.sprekers) {
    const p = plat(n)
    if (hier.includes(p)) return n
    if (!bron.kerk && !plat(ep.spreker) && k.includes(p)) return n
  }
  return ''
}

/* "Deel 2", "Part 3", "Pt. 2", "(2 of 4)" → { reeks, deel } of null. */
export function deelVan(titel) {
  const t = String(titel || '')
  const m = /^(.*?)[\s\-–—:|(]*\b(?:part|pt\.?|deel|episode|ep\.?)\s*(\d{1,2})\b/i.exec(t) || /^(.*?)\s*\((\d{1,2})\s*(?:of|van)\s*\d{1,2}\)/i.exec(t)
  if (!m) return null
  const reeks = m[1].replace(/[\s\-–—:|(]+$/, '').trim().toLowerCase()
  const deel = Number(m[2])
  return reeks.length >= 3 && deel >= 1 ? { reeks, deel } : null
}

/* Wat NOOIT op die lug kom nie, ongeag die bron: lokprente, bonus- en
   fondsinsamelingsitems, en dinge wat 'n skerm of 'n datum nodig het. Dit is
   'n eerlike filter en nie 'n teologiese oordeel nie — daardie oordeel is die
   toestemming en die bron se eie redaksie. */
const SLEG = /\b(trailer|teaser|promo|preview|sneak peek|coming soon|bonus|fundrais\w*|giveaway|donat\w+|sponsor\w*|ticket\w*|register now|registration|live stream|livestream|watch (?:the|on)|video (?:only|version)|announcement|q\s?&\s?a|tour dates?|conference|this (?:sunday|weekend) only|(?:join|see) us (?:at|this)|merch\w*|on sale|black friday|seed (?:offering|gift)|sow (?:a|your) seed|hundredfold|financial breakthrough guaranteed|guaranteed healing|stop (?:taking )?(?:your )?medication|don'?t need (?:a )?(?:therapist|counsel\w*|doctor))\b/i
/* `bron` (opsioneel): die bron se register-inskrywing plus { regte, goedgekeur }.
   Dan moet die werklike spreker ook seker wees, of die episode goedgekeur. */
export function geskik(ep, bron = null, kanaal = {}) {
  if (!ep || !ep.guid || !/^https:\/\//i.test(ep.url || '')) return { ja: false, rede: 'geen https-klanklêer' }
  if (ep.tipe && !/^audio\//i.test(ep.tipe)) return { ja: false, rede: `nie klank nie (${ep.tipe})` }
  if (!ep.tipe && !/\.(mp3|m4a|aac)(\?|$)/i.test(ep.url)) return { ja: false, rede: 'nie klank nie' }
  if (ep.soort === 'trailer' || ep.soort === 'bonus') return { ja: false, rede: ep.soort }
  if (!(ep.duur > 60)) return { ja: false, rede: 'lengte onbekend' }
  if (ep.eksplisiet) return { ja: false, rede: 'gemerk as eksplisiet' }
  if (SLEG.test(ep.titel || '') || SLEG.test(String(ep.beskrywing || '').slice(0, 300))) return { ja: false, rede: 'lokprent, geleentheid, fondsinsameling of riskante belofte' }
  if (bron) {
    const keuring = bron.regte && bron.regte.keuring === 'lys' ? 'lys' : 'spreker'
    const lys = new Set(Array.isArray(bron.goedgekeur) ? bron.goedgekeur : [])
    if (keuring === 'lys') return lys.has(ep.guid) ? { ja: true, rede: '', spreker: sprekerVan(ep, bron, kanaal) } : { ja: false, rede: 'nie in die goedgekeurde versameling nie' }
    const sp = sprekerVan(ep, bron, kanaal)
    if (!sp && !lys.has(ep.guid)) return { ja: false, rede: 'spreker onseker (gasspreker?)' }
    return { ja: true, rede: '', spreker: sp }
  }
  return { ja: true, rede: '' }
}

/* ── Die beskermde tye ──
 * Wanneer moet 'n program in hierdie gleuf KLAAR wees? Die eerste vaste
 * uitsending NÁ die gleuf se tyd (die Daaglikse Hoop, 'n gebed op 'n gebedsdag,
 * die tema, 'n ander gleuf daardie dag), saans 22:00, en altyd middernag. */
export function klaarVoor(gleuf, dag, { dhTye = [], gebedTye = [], programTyd = '', hetGebed = () => false, hetTema = false } = {}) {
  const t = minVan(gleuf.tyd)
  const kandidate = []
  for (const x of dhTye) kandidate.push(minVan(x))
  const wd = weekdagVan(dag)
  const md = new Date(dag * DAG_MS).getUTCDate()
  if (hetGebed(wd, md)) for (const x of gebedTye) kandidate.push(minVan(x))
  if (hetTema && programTyd) kandidate.push(minVan(programTyd))
  for (const g of GLEUWE) if (g.dag % 7 === wd && g.id !== gleuf.id) kandidate.push(minVan(g.tyd))
  if (t >= 18 * 60) kandidate.push(minVan(AAND_GRENS))
  kandidate.push(24 * 60)
  const volgende = Math.min(...kandidate.filter(k => Number.isFinite(k) && k > t))
  return tydMs(dag, `${String(Math.floor(volgende / 60)).padStart(2, '0')}:${String(volgende % 60).padStart(2, '0')}`)
}

/* ── Die plan ──
 * `bronne`: { id: { aan, regte, episodes: [...] } } (die episodes reeds deur
 * `geskik` gekeur en met `url` — ons eie kopie of, sonder stoorreg, die uitgewer s'n).
 * `geskiedenis`: { guid: laaste SA-dag gespeel }. `hand`: { sleutel: { guid } |
 * { oorslaan: true } }. `vas`: inskrywings van die vorige plan wat nie meer mag
 * verander nie (begin binne die volgende paar uur). Gee die plan, gesorteer. */
export function beplan({ bronne = {}, van, dae = 31, geskiedenis = {}, hand = {}, vas = [], beskerm = {}, anker = ROTASIE_ANKER } = {}) {
  const plan = []
  /* 'n Vasgepende inskrywing hou net as sy tyd nog die gleuf s'n is — skuif die
     gleuf (20:30 → 18:30, 31 Des 2026), word hy oorbeplan. */
  const gleufTyd = new Map(GLEUWE.map(g => [g.id, g.tyd]))
  vas = (vas || []).filter(e => gleufTyd.has(e.gleuf) && e.begin === tydMs(e.dag, gleufTyd.get(e.gleuf)))
  const vasPer = new Map(vas.map(e => [e.sleutel, e]))
  /* `laas`: die laaste dag wat 'n episode gespeel het OF in hierdie plan
     bespreek is — dit maak die herhaling 'n SIKLUS: wat pas gespeel het, staan
     agteraan, en die een wat die langste nie gespeel het nie, kom eerste. */
  const laas = new Map()
  for (const [guid, dag] of Object.entries(geskiedenis || {})) laas.set(guid, Number(dag))
  for (const e of vas) if (e.episode) laas.set(e.episode.guid, Math.max(laas.get(e.episode.guid) ?? -Infinity, e.dag))
  for (let dag = van; dag < van + dae; dag++) {
    const wd = weekdagVan(dag)
    for (const gleuf of GLEUWE.filter(g => g.dag % 7 === wd)) {
      const sleutel = `${datumVanDag(dag)}@${gleuf.id}`
      if (vasPer.has(sleutel)) { plan.push(vasPer.get(sleutel)); continue }
      let leeg = null, gevind = false
      for (const bronId of kandidateVirGleuf(gleuf, dag, anker)) {
      const bron = bronne[bronId]
      if (!magSpeel(bron)) continue                                // af of sonder toestemming: probeer die volgende
      const begin = tydMs(dag, gleuf.tyd)
      const laaste = tydMs(dag, gleuf.laaste)
      const tot = geldigTot(bron.regte)
      // Die toestemming moet die HELE uitsending dek.
      const klaar = tot === null ? klaarVoor(gleuf, dag, beskerm) : Math.min(klaarVoor(gleuf, dag, beskerm), tot)
      if (klaar <= begin) break
      const ruimte = Math.min(gleuf.maks * 60, (klaar - begin) / 1000) - OORGANG_S
      const basis = { sleutel, dag, gleuf: gleuf.id, bron: bronId, titel: BRON[bronId].titel, begin, laaste, klaarVoor: klaar, naDaagliks: !!gleuf.naDaagliks,
        krediet: String((bron.regte && bron.regte.krediet) || '').slice(0, 200) }
      const h = hand[sleutel]
      if (h && h.oorslaan) { leeg = { ...basis, episode: null, keuses: [], rede: 'oorgeslaan deur die admin' }; break }
      const alle = (bron.episodes || []).filter(e => e && e.url && e.duur > 60)
      const eps = alle.filter(e => e.duur <= ruimte)
      /* Reeksdele in volgorde: deel n mag eers speel ná deel n-1. */
      const reeksDele = new Map()
      for (const e of alle) { const d = deelVan(e.titel); if (d) reeksDele.set(d.reeks + '#' + d.deel, e.guid) }
      const magNou = e => { const d = deelVan(e.titel); if (!d || d.deel === 1) return true; const vorige = reeksDele.get(d.reeks + '#' + (d.deel - 1)); return !vorige || laas.has(vorige) }
      const volgDeel = e => { const d = deelVan(e.titel); if (!d || d.deel === 1) return false; const vorige = reeksDele.get(d.reeks + '#' + (d.deel - 1)); return !!vorige && laas.has(vorige) }
      const wag = Number(bron.regte && bron.regte.wagDae) > 0 ? Number(bron.regte.wagDae) : WAG_DAE_VERSTEK
      const herhaal = !!(bron.regte && bron.regte.herhaal === true)
      const ouderdom = e => dag - laas.get(e.guid)
      /* Die gleuf se voorkeur (die 21:30-aandpodcast): lank genoeg eerste, dan die tema. */
      const voorkeur = e => (gleuf.min && e.duur >= gleuf.min * 60 ? 2 : 0) + (gleuf.tema && gleuf.tema.test(String(e.titel || '')) ? 1 : 0)
      let keuse = null
      if (h && h.guid) keuse = eps.find(e => e.guid === h.guid) || null
      if (!keuse) {
        // 1. Nog nooit gespeel nie: 'n begonne reeks se volgende deel, dan die nuutste.
        const nuut = eps.filter(e => !laas.has(e.guid) && magNou(e))
          .sort((a, b) => (volgDeel(b) - volgDeel(a)) || (voorkeur(b) - voorkeur(a)) || b.datum - a.datum || (a.guid < b.guid ? -1 : 1))
        keuse = nuut[0] || null
      }
      if (!keuse && herhaal) {
        // 2. Alles gespeel: die siklus begin vanself weer — die langste-ongespeelde eerste.
        const ou = eps.filter(e => laas.has(e.guid) && ouderdom(e) >= MIN_HERHAAL_DAE)
          .sort((a, b) => (ouderdom(b) >= wag) - (ouderdom(a) >= wag) || (voorkeur(b) - voorkeur(a)) || laas.get(a.guid) - laas.get(b.guid) || (a.guid < b.guid ? -1 : 1))
        keuse = ou[0] || null
      }
      if (!keuse) { leeg = leeg || { ...basis, episode: null, keuses: [], rede: eps.length ? (herhaal ? 'alles het onlangs gespeel' : 'alles reeds gespeel (geen herhaling toegelaat nie)') : 'geen episode wat pas nie' }; continue }
      /* Korter terugvalle uit dieselfde bron, as die gleuf laat begin. */
      const korter = eps.filter(e => e.guid !== keuse.guid && e.duur < keuse.duur && magNou(e) && (!laas.has(e.guid) || (herhaal && ouderdom(e) >= wag)))
        .sort((a, b) => b.duur - a.duur || (a.guid < b.guid ? -1 : 1)).slice(0, 3)
      laas.set(keuse.guid, dag)
      const vorm = e => ({ guid: e.guid, titel: e.titel, spreker: e.spreker || '', duur: e.duur, url: e.url, ...(e.gemeet === false ? { gemeet: false } : {}) })
      plan.push({ ...basis, episode: vorm(keuse), keuses: [keuse, ...korter].map(vorm), vasgepen: !!(h && h.guid && h.guid === keuse.guid), herhaling: geskiedenis[keuse.guid] !== undefined || undefined })
      gevind = true
      break
      }
      if (!gevind && leeg) plan.push(leeg)
    }
  }
  return plan.sort((a, b) => a.begin - b.begin)
}

/* Die plan as items vir die GET (soort 'uitsending'): net wat 'n foon nodig het
   om te speel en te wys — geen regte, geen bewys, geen e-pos. */
export function uitsendingItems(plan) {
  return (Array.isArray(plan) ? plan : []).filter(e => e && e.episode && e.keuses && e.keuses.length).map(e => ({
    id: 'ux_' + e.sleutel, soort: 'uitsending', dag: e.dag, gleuf: e.gleuf, titel: e.titel,
    begin: e.begin, laaste: e.laaste, klaarVoor: e.klaarVoor, naDaagliks: e.naDaagliks || false, krediet: e.krediet || '',
    // Net GEMETE opnames gaan na die foon: 'n RSS-skatting is nie genoeg om 'n gebed of 22:00 te beskerm nie.
    keuses: e.keuses.filter(k => k.gemeet !== false).map(k => ({ titel: k.titel, spreker: k.spreker || '', duur: k.duur, url: k.url })),
  })).filter(e => e.keuses.length)
}

/* Die foon: vandag se eksterne programme as programme vir die rooster. */
export function eksternVanDag(items, dag) {
  const uit = []
  /* Die blok is radioklank + episode: die marge is minstens OORGANG_S, en
     langer as die radio se langste klank langer is. */
  const klanke = (Array.isArray(items) ? items : []).filter(i => i && i.soort === 'klank').map(i => Number(i.duur) || 0)
  const oorgang = Math.max(OORGANG_S, ...klanke)
  for (const it of Array.isArray(items) ? items : []) {
    if (!it || it.soort !== 'uitsending' || Number(it.dag) !== dag || !Array.isArray(it.keuses) || !it.keuses.length) continue
    const begin = Number(it.begin), laaste = Number(it.laaste), klaar = Number(it.klaarVoor)
    if (![begin, laaste, klaar].every(Number.isFinite)) continue
    const keuses = it.keuses.filter(k => k && /^https:\/\//.test(String(k.url || '')) && Number(k.duur) > 0)
      .map(k => ({ url: String(k.url), duur: Number(k.duur), naam: String(k.titel || it.titel || 'Program'), spreker: String(k.spreker || ''), krediet: String(it.krediet || ''), rol: 'ekstern' }))
    if (!keuses.length) continue
    uit.push({ id: String(it.id), titel: String(it.titel || 'Program'), begin, laaste, klaarVoor: klaar, ekstern: true, vanVoor: true, oorgang, dele: keuses })
  }
  return uit.sort((a, b) => a.begin - b.begin)
}

/* Mag hierdie eksterne program NOU begin, en met watter keuse? */
export function eksternKeuse(p, nou) {
  if (!p || !p.ekstern || nou < p.begin || nou > p.laaste) return null
  const oorgang = Math.round((Number(p.oorgang) || OORGANG_S) * 1000)
  return p.dele.find(k => inspectBlock({ now: Math.round(nou), stop: p.klaarVoor, parts: [{ durationMs: oorgang, verified: true }, { durationMs: Math.round(Number(k.duur) * 1000), verified: true }] }).ok) || null
}
