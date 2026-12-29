/* ── Hoop Radio se NAGTAAK (Dewald, 29 Desember 2026) ──
 *
 * Die radio moet 'n maand en langer sonder Dewald werk, ook met NUL besoeke.
 * Hier is die bediener se hele siklus. Dit word deur 'n cron begin
 * (`api/cron/hoop-radio.mjs`, ±02:15 SA-tyd, en 'n herstel-lopie om ±05:15),
 * nooit deur 'n luisteraar se GET of die admin nie.
 *
 * Elke lopie doen KLEIN STAPPE, een op 'n slag, tot daar niks oor is nie of
 * die tydbegroting op is — dan roep die eindpunt homself weer aan (`ketting`).
 * Elke stap is idempotent: herhaal hom, en daar verander niks.
 *
 *   registreer  die 13 bronne bestaan een keer (nuwe bronne begin AF);
 *   toevoer     'n bron met toestemming maar sonder adres kry dit van Apple;
 *   sinkroon    elke bron se toevoer een keer per nag (ETag / Last-Modified),
 *               met toenemende wagtye ná 'n fout;
 *   inkomend    die musiek-invoerplek in Storage, een bladsy op 'n slag
 *               (`_radioInkomend.mjs`);
 *   meet        elke episode wat binne agt dae speel, word afgelaai en SELF
 *               gemeet (`_klankMeet.mjs`); met stoorreg ook gekopieer en
 *               teruggelees (md5);
 *   kyk         kort voor uitsending: is die uitgewer se lêer nog dieselfde?
 *   plan        die rollende 31-dae-rooster, as EEN weergawe gepubliseer,
 *               saam met gister se aantekeninge en statistiek;
 *   opruim      ou kopieë wat nie meer nodig is nie;
 *   klaar       die laaste sukses aangeteken, en hoogstens EEN e-pos as
 *               Dewald iets moet doen.
 *
 * ── Die slot ──
 * `hoopRadioWerk/slot` dra 'n eienaar en 'n tyd. Elke betekenisvolle skryf
 * gaan in DIESELFDE Firestore-commit as 'n hernuwing van die slot, met die
 * slot se `updateTime` as voorwaarde: het 'n ander werker intussen oorgeneem
 * (die slot het verval), misluk die hele commit en niks word half geskryf nie.
 * Hou 'n werker op, verval sy slot en die volgende neem oor.
 *
 * Misluk iets, bly die laaste geldige plan staan en die radio speel sy eie
 * rondte. Niks hier kan die gewone stasie stilmaak nie. */
import crypto from 'node:crypto'
import { BRONNE, BRON, magSpeel, ontleedToevoer, kanaalUit, geskik, beplan, saDagVan, datumVanDag, uitsendingItems, geldigTot } from '../src/data/radioEksterne.js'
import { dagRooster, skoonInstellings, temas, WEEKGEBEDE, dagOorgang } from '../src/data/hoopRadio.js'
import { meetKlank } from './_klankMeet.mjs'
import { inkomendStap } from './_radioInkomend.mjs'
import { jesuspodStap } from './_radioJesusPod.mjs'
export { BRONNE }

export const BRON_VERSAMELING = 'hoopRadioBronne'
export const EP_VERSAMELING = 'hoopRadioEpisodes'
export const PLAN_VERSAMELING = 'hoopRadioPlan'     // dokke: huidig, geskiedenis, hand, log
export const WERK_VERSAMELING = 'hoopRadioWerk'     // dokke: slot, nag, kennis, inkomend
export const STAT_VERSAMELING = 'hoopRadioStatistiek'
export const EMMER = 'daaglikse-hoop.firebasestorage.app'
const SINK_UUR = 2 * 60                               // 02:00 SA: die cron mag enige tyd in die 02:00-uur kom
/* Agt dae: die weekrooster wys sewe dae, en net GEMETE opnames verskyn daar (Dewald, 29 Des 2026: "waar is die aand programme"). */
const KOPIEER_VOORUIT_MS = 8 * 86400e3
const KYK_VOORUIT_MS = 26 * 3600e3
const MAKS_EPISODES = 200
const MAKS_GROOTTE = 300 * 1024 * 1024
const VAS_MS = 3 * 3600e3
const SA_MS = 2 * 3600e3
const SLOT_MS = 150e3
const MAKS_POGINGS = 6
const KENNIS_HERHAAL_MS = 7 * 86400e3

/* Die SA-dag se nagtaak-oomblik: 02:00 vandag (of gister, voor 02:00). */
export function sinkGrens(nou) {
  const dag = saDagVan(nou)
  const vandag = dag * 86400e3 - SA_MS + SINK_UUR * 60e3
  return nou >= vandag ? vandag : vandag - 86400e3
}
/* Toenemende wagtye: 5 min, 15, 45, 2¼ u, … tot 6 uur. */
export const wagNa = pogings => Math.min(6 * 3600e3, 5 * 60e3 * Math.pow(3, Math.max(0, pogings - 1)))

export const epId = (bron, guid) => `${bron}_${crypto.createHash('sha1').update(String(guid)).digest('hex').slice(0, 20)}`

/* Die regte soos die admin dit stoor, skoongemaak. 'n Onbekende einddatum is
   nooit onbeperk nie: `onbeperk` moet uitdruklik waar wees. */
export function skoonRegte(r) {
  const o = r && typeof r === 'object' ? r : {}
  const t = (x, n) => String(x || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
  const wag = Math.round(Number(o.wagDae))
  const d = x => (/^\d{4}-\d{2}-\d{2}$/.test(String(x || '')) ? x : '')
  return {
    bewys: t(o.bewys, 400), datum: d(o.datum), verval: d(o.verval), onbeperk: o.onbeperk === true && !d(o.verval),
    omvang: t(o.omvang, 300), platform: t(o.platform, 120), gebied: t(o.gebied, 120), krediet: t(o.krediet, 200),
    herhaal: o.herhaal === true, stoor: o.stoor === true, outo: o.outo !== false,
    keuring: o.keuring === 'lys' ? 'lys' : 'spreker',
    wagDae: Number.isFinite(wag) && wag >= 7 && wag <= 3650 ? wag : 90,
  }
}
/* Is 'n BEKENDE einddatum verby? ('n Onbekende einde speel ook nie — sien
   `magSpeel` — maar dit is "geen toestemming", nie "verval" nie.) */
export function isVerval(regte, nou) {
  const tot = geldigTot(regte)
  return !!(regte && regte.verval) && tot !== null && !(tot > nou)
}
const leesRegte = d => skoonRegte(d && d.regte ? (typeof d.regte === 'string' ? JSON.parse(d.regte) : d.regte) : {})
/* Speel hierdie bron NOU? Aan, met bewys en 'n bekende venster wat nog geld. */
export const bronSpeel = (d, nou) => { const regte = leesRegte(d); return magSpeel({ aan: d && d.aan === true, regte }) && !isVerval(regte, nou) }

export function beskermVan(items, ins) {
  const het = soort => (items || []).some(i => i && i.soort === soort && i.url)
  return {
    dhTye: ins.dhTye, gebedTye: ins.gebedTye, programTyd: ins.programTyd,
    hetTema: temas(items).length > 0,
    hetGebed: (wd, md) => WEEKGEBEDE.some(g => g.is(wd, md) && het(g.soort)),
  }
}

/* ── Die slot ── */
export class SlotVerloor extends Error { constructor(m) { super(m); this.slotVerloor = true } }
export class Slot {
  constructor(db, eienaar, klok) { this.db = db; this.eienaar = eienaar; this.klok = klok; this.tyd = null }
  async neem() {
    const nou = this.klok()
    const r = await this.db.leesMetTyd(WERK_VERSAMELING, 'slot')
    if (r && r.data && r.data.eienaar !== this.eienaar && Number(r.data.tot) > nou) return false
    const s = await this.db.commit([{ coll: WERK_VERSAMELING, id: 'slot', data: { eienaar: this.eienaar, tot: nou + SLOT_MS }, ...(r ? { tyd: r.tyd } : { bestaanNie: true }) }])
    if (!s.ok) return false
    this.tyd = s.tye[0]
    return true
  }
  /* Skryf ALLES of niks, en net solank ons nog die slot besit. */
  async skryf(skrywes = []) {
    const s = await this.db.commit([{ coll: WERK_VERSAMELING, id: 'slot', data: { eienaar: this.eienaar, tot: this.klok() + SLOT_MS }, tyd: this.tyd }, ...skrywes])
    if (!s.ok) throw new SlotVerloor('die slot is aan iemand anders')
    this.tyd = s.tye[0]
  }
  async los() { try { await this.db.commit([{ coll: WERK_VERSAMELING, id: 'slot', data: { eienaar: '', tot: 0 }, tyd: this.tyd }]) } catch { /* verval vanself */ } }
}

async function logboek(db, rye) {
  if (!rye.length) return
  const ou = (await db.leesDok(PLAN_VERSAMELING, 'log').catch(() => null)) || {}
  const lys = (Array.isArray(ou.rye) ? ou.rye : []).concat(rye.map(r => ({ tyd: new Date().toISOString(), ...r }))).slice(-200)
  await db.skryfDok(PLAN_VERSAMELING, 'log', { rye: lys })
}

/* Skryf in bondels: Firestore laat 500 skrywes per commit toe. */
async function inBondels(slot, skrywes) {
  for (let i = 0; i < skrywes.length; i += 300) await slot.skryf(skrywes.slice(i, i + 300))
}

/* ── registreer: die 13 bronne, een keer; nuwe bronne AF ──
 * `HOOP_RADIO_REGTE` (privaat, op Vercel) kan bestaande toestemmingsrekords een
 * keer invoer: { "<bron>": { bewys, datum, verval|onbeperk, … } }. Dit oorskryf
 * nooit 'n rekord wat reeds bestaan nie. 'n Bron wat Dewald self afgeskakel het
 * (`afgeskakel`), bly af; een met geldige toestemming en 'n toevoer gaan
 * vanself aan. */
export async function registreer(ctx) {
  const { db, slot } = ctx
  const bestaan = new Map((await db.lysDokke(BRON_VERSAMELING)).map(d => [d.id, d]))
  let privaat = {}
  try { privaat = JSON.parse(ctx.env.HOOP_RADIO_REGTE || '{}') || {} } catch { privaat = {} }
  const skrywes = []
  for (const b of BRONNE) {
    const d = bestaan.get(b.id)
    if (!d) {
      const veld = { titel: b.titel, appleId: b.appleId, aan: false, afgeskakel: false, status: 'nuut' }
      if (privaat[b.id]) { veld.regte = JSON.stringify(skoonRegte(privaat[b.id])); veld.regteBron = 'privaat konfigurasie' }
      skrywes.push({ coll: BRON_VERSAMELING, id: b.id, data: veld })
      continue
    }
    const veld = {}
    if (!d.regte && privaat[b.id]) { veld.regte = JSON.stringify(skoonRegte(privaat[b.id])); veld.regteBron = 'privaat konfigurasie' }
    const regte = leesRegte({ regte: veld.regte || d.regte })
    const geldig = magSpeel({ aan: true, regte }) && !isVerval(regte, ctx.klok()) && regte.outo
    if (d.afgeskakel !== true && geldig && d.toevoer && d.aan !== true) { veld.aan = true; veld.status = 'aktief' }
    if (d.aan === true && !geldig) { veld.aan = false; veld.status = isVerval(regte, ctx.klok()) ? 'verval' : 'geen toestemming' }
    if (Object.keys(veld).length) skrywes.push({ coll: BRON_VERSAMELING, id: b.id, data: veld })
    if ('aan' in veld) skrywes.push({ coll: PLAN_VERSAMELING, id: 'huidig', data: { vuil: true } })
  }
  if (skrywes.length) await slot.skryf(skrywes)
  return skrywes.length
}

/* Die toevoer-adres van 'n reeks, uit Apple se openbare soektog. Apple se ID
   IDENTIFISEER net die reeks — die toestemming kom van die bediening self. */
export async function soekToevoer(haal, appleId) {
  if (!/^\d{3,15}$/.test(String(appleId || ''))) throw new Error('geen Apple-ID nie')
  const r = await haal(`https://itunes.apple.com/lookup?id=${appleId}&entity=podcast`, { redirect: 'follow' })
  if (!r.ok) throw new Error(`Apple gee ${r.status}`)
  const d = await r.json()
  const p = d && d.results && d.results[0]
  if (!p || !/^https?:\/\//.test(p.feedUrl || '')) throw new Error('Apple het geen toevoer vir hierdie reeks nie')
  return { toevoer: p.feedUrl.replace(/^http:/, 'https:'), naam: String(p.collectionName || '').slice(0, 200), uitgewer: String(p.artistName || '').slice(0, 200) }
}

/* ── sinkroon: een bron se toevoer ── */
export async function sinkroonBron(ctx, bron) {
  const { db, haal, slot } = ctx
  const nou = ctx.klok()
  const id = bron.id
  const koppe = { 'User-Agent': 'HoopRadio/1.0 (+https://www.dewaldscheepers.com)', Accept: 'application/rss+xml, application/xml, text/xml' }
  if (bron.etag) koppe['If-None-Match'] = bron.etag
  if (bron.laasGewysig) koppe['If-Modified-Since'] = bron.laasGewysig
  const misluk = async rede => {
    const p = (Number(bron.pogings) || 0) + 1
    await slot.skryf([{ coll: BRON_VERSAMELING, id, data: { laasFout: rede, pogings: p, volgendePoging: nou + wagNa(p), sindsFout: Number(bron.sindsFout) || nou } }])
    return { bron: id, fout: rede, pogings: p }
  }
  let r
  try { r = await haal(bron.toevoer, { headers: koppe, redirect: 'follow' }) } catch (e) { return misluk('netwerk: ' + e.message) }
  const reg = { laasSinkroon: nou, laasFout: '', pogings: 0, volgendePoging: 0, sindsFout: 0 }
  if (r.status === 304) { await slot.skryf([{ coll: BRON_VERSAMELING, id, data: reg }]); return { bron: id, onveranderd: true } }
  if (!r.ok) return misluk(`toevoer gee ${r.status}`)
  let xml
  try { xml = await r.text() } catch (e) { return misluk('kon nie lees nie: ' + e.message) }
  const eps = ontleedToevoer(xml)
  if (!eps.length) return misluk('die toevoer het geen episodes nie')
  const kanaal = kanaalUit(xml)
  const goedgekeur = Array.isArray(bron.goedgekeur) ? bron.goedgekeur : (bron.goedgekeur ? JSON.parse(bron.goedgekeur) : [])
  const keurBron = { ...BRON[id], regte: leesRegte(bron), goedgekeur }
  const bestaan = ctx.episodes()
  const goed = [], afgekeur = {}
  const gesienUrl = new Set()
  for (const ep of eps.sort((a, b) => b.datum - a.datum)) {
    const k = geskik(ep, keurBron, kanaal)
    const lêer = String(ep.url).split('?')[0]
    if (k.ja && gesienUrl.has(lêer)) { afgekeur.duplikaat = (afgekeur.duplikaat || 0) + 1; continue }
    if (!k.ja) { afgekeur[k.rede] = (afgekeur[k.rede] || 0) + 1; continue }
    gesienUrl.add(lêer)
    if (goed.length < MAKS_EPISODES) goed.push({ ...ep, spreker: k.spreker || ep.spreker })
  }
  const skrywes = []
  let nuut = 0
  for (const ep of goed) {
    const eid = epId(id, ep.guid)
    const ou = bestaan.get(eid)
    const veld = { bron: id, guid: ep.guid, titel: ep.titel, spreker: ep.spreker || '', datum: ep.datum, duur: ep.duur, bronUrl: ep.url, aangekondig: ep.grootte || 0, taal: kanaal.taal || '', seisoen: ep.seisoen || 0, nommer: ep.nommer || 0, besluit: 'geskik' }
    if (ou) {
      // 'n VERVANGDE opname word weer gemeet (en beoordeel) voor dit speel.
      if (ou.bronUrl !== ep.url) Object.assign(veld, { url: '', gemeetMs: 0, weergawe: '', status: 'vervang', pogings: 0 })
      if (Object.keys(veld).every(k => ou[k] === veld[k])) continue
    } else { Object.assign(veld, { url: '', gemeetMs: 0, status: 'nuut', pogings: 0 }); nuut++ }
    skrywes.push({ coll: EP_VERSAMELING, id: eid, data: veld })
    ctx.werkEpisode(eid, veld)
  }
  skrywes.push({ coll: BRON_VERSAMELING, id, data: { ...reg, etag: r.headers.get('etag') || '', laasGewysig: r.headers.get('last-modified') || '', episodes: goed.length, afgekeur: JSON.stringify(afgekeur), kanaal: JSON.stringify(kanaal) } })
  if (nuut) skrywes.push({ coll: PLAN_VERSAMELING, id: 'huidig', data: { vuil: true } })
  await inBondels(slot, skrywes)
  return { bron: id, episodes: goed.length, nuut, afgekeur }
}

/* ── meet: laai af, meet self, (kopieer,) lees terug ── */
async function haalGrepe(haal, url) {
  const r = await haal(url, { redirect: 'follow', headers: { 'User-Agent': 'HoopRadio/1.0 (+https://www.dewaldscheepers.com)' } })
  if (!r.ok) { const e = new Error(`lêer gee ${r.status}`); e.status = r.status; throw e }
  const tipe = (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
  if (tipe && !/^audio\//.test(tipe) && tipe !== 'application/octet-stream' && tipe !== 'binary/octet-stream') throw Object.assign(new Error(`nie klank nie (${tipe})`), { permanent: true })
  const lengte = Number(r.headers.get('content-length')) || 0
  if (lengte > MAKS_GROOTTE) throw Object.assign(new Error('te groot'), { permanent: true })
  const grepe = Buffer.from(await r.arrayBuffer())
  if (lengte && grepe.length < lengte) throw new Error(`afgekap: ${grepe.length} van ${lengte} grepe`)
  return { grepe, tipe, lengte: grepe.length }
}

export async function meetEpisode(ctx, ep) {
  const { slot, berg, haal } = ctx
  const nou = ctx.klok()
  const regte = leesRegte(ctx.bronDok(ep.bron))
  let veld
  try {
    const { grepe, tipe } = await haalGrepe(haal, ep.bronUrl)
    const m = meetKlank(grepe)
    if (!m.geldig) veld = { status: 'korrup', fout: m.rede, gemeetMs: 0, pogings: 0 }
    else {
      const weergawe = crypto.createHash('sha256').update(grepe).digest('hex')
      veld = { status: 'gemeet', gemeetMs: m.duurMs, weergawe, gemeetGrootte: grepe.length, formaat: m.formaat, fout: '', pogings: 0, volgendePoging: 0, laasKyk: nou }
      if (ep.duur && Math.abs(m.duurMs / 1000 - ep.duur) > 60) veld.rssVerskil = Math.round(m.duurMs / 1000 - ep.duur)
      if (regte.stoor) {
        const ext = m.formaat === 'm4a' ? 'm4a' : 'mp3'
        const pad = `audio/radio_ep_${ep.id}.${ext}`
        const op = await berg.opslaan(pad, grepe, m.formaat === 'm4a' ? 'audio/mp4' : (tipe && tipe.startsWith('audio/') ? tipe : 'audio/mpeg'))
        const md5 = crypto.createHash('md5').update(grepe).digest('base64')
        if (op.md5 && op.md5 !== md5) throw new Error('die kopie se md5 klop nie')
        // Lees die kopie terug en meet weer: net 'n kopie wat werklik speel, tel.
        const terug = await berg.haal(pad)
        const m2 = meetKlank(terug)
        if (!m2.geldig || m2.duurMs !== m.duurMs) throw new Error('die teruggeleesde kopie meet anders')
        Object.assign(veld, { url: op.url, pad, status: 'gekopieer' })
      }
    }
  } catch (e) {
    const p = (Number(ep.pogings) || 0) + 1
    // 404/410 of 'n permanente fout: onttrek; anders later weer probeer.
    const weg = e.permanent || e.status === 404 || e.status === 410 || p >= MAKS_POGINGS
    veld = weg ? { status: e.status === 404 || e.status === 410 ? 'weg' : 'fout', fout: e.message, pogings: p, volgendePoging: 0 } : { status: 'wag', fout: e.message, pogings: p, volgendePoging: nou + wagNa(p) }
  }
  await slot.skryf([{ coll: EP_VERSAMELING, id: ep.id, data: veld }, { coll: PLAN_VERSAMELING, id: 'huidig', data: { vuil: true } }])
  ctx.werkEpisode(ep.id, veld)
  return { id: ep.id, ...veld }
}

/* ── kyk: kort voor uitsending, is die uitgewer se lêer nog dieselfde? ── */
export async function kykEpisode(ctx, ep) {
  const { slot, haal } = ctx
  const nou = ctx.klok()
  let veld = { laasKyk: nou }
  try {
    const r = await haal(ep.bronUrl, { method: 'HEAD', redirect: 'follow', headers: { 'User-Agent': 'HoopRadio/1.0 (+https://www.dewaldscheepers.com)' } })
    if (r.status === 404 || r.status === 410) veld = { ...veld, status: 'weg', fout: `lêer gee ${r.status}` }
    else if (r.ok) {
      const n = Number(r.headers.get('content-length')) || 0
      // Ander grootte = 'n ander opname (of dinamiese advertensies): meet weer.
      if (n && ep.gemeetGrootte && n !== ep.gemeetGrootte) veld = { ...veld, gemeetMs: 0, status: 'verander', fout: 'die uitgewer se lêer het verander' }
    }
  } catch { /* tydelik: die vorige meting bly; die volgende kyk probeer weer */ }
  const skrywes = [{ coll: EP_VERSAMELING, id: ep.id, data: veld }]
  if (veld.status) skrywes.push({ coll: PLAN_VERSAMELING, id: 'huidig', data: { vuil: true } })
  await slot.skryf(skrywes)
  ctx.werkEpisode(ep.id, veld)
  return { id: ep.id, ...veld }
}

/* Mag hierdie episode NOU in die plan? Gemeet, nie korrup/weg nie, en — sonder
   'n eie kopie — met 'n stabiele lêer by die uitgewer. */
export function speelbaar(ep, regte) {
  if (!ep || ['korrup', 'weg', 'fout'].includes(ep.status)) return null
  const gemeet = Number(ep.gemeetMs) > 0
  const url = regte.stoor && ep.url ? ep.url : ep.bronUrl
  return { guid: ep.guid, titel: ep.titel, spreker: ep.spreker || '', datum: Number(ep.datum) || 0, url,
    duur: gemeet ? ep.gemeetMs / 1000 : Number(ep.duur), gemeet }
}

/* ── plan: die rollende 31 dae, gister se aantekeninge en statistiek ──
 * `aanteken`: elke dag wat verby is, word UIT DIE ROOSTER SELF aangeteken —
 * omdat elke foon dieselfde rooster bou, is dit presies wat elke luisteraar
 * gehoor het. Gister word net EEN keer aangeteken (`aangetekenTot`), dus kan
 * 'n herhaalde beplanning niks dubbel tel nie. */
export function dagStatistiek(lys, plan) {
  const s = { eie: 0, eieS: 0, gas: 0, gasS: 0, afS: 0, enS: 0, programme: 0, oorgeslaan: 0, herhalings: 0 }
  const sek = e => Math.round((e.einde - e.begin) / 1000)
  for (const e of lys) {
    const it = e.item
    if (it.rol === 'liedjie') { if (it.soort === 'gasLiedjie') { s.gas++; s.gasS += sek(e) } else { s.eie++; s.eieS += sek(e) } }
    else if (it.rol === 'ekstern') { s.enS += sek(e); s.programme++ }
    else if (['boodskap', 'intro', 'daagliks', 'dhIntro', 'weekgebed', 'program'].includes(it.rol)) s.afS += sek(e)
  }
  for (const e of plan) {
    const gespeel = lys.some(x => x.item.rol === 'ekstern' && String(x.item.id).startsWith('ux_' + e.sleutel + '#'))
    if (!gespeel) s.oorgeslaan++
    else if (e.herhaling) s.herhalings++
  }
  return s
}

export async function bouPlan(ctx) {
  const { db, slot, items, insRou } = ctx
  const nou = ctx.klok()
  const ins = skoonInstellings(insRou)
  const vorige = (await db.leesDok(PLAN_VERSAMELING, 'huidig').catch(() => null)) || {}
  const gesk = (await db.leesDok(PLAN_VERSAMELING, 'geskiedenis').catch(() => null)) || {}
  const hand = (await db.leesDok(PLAN_VERSAMELING, 'hand').catch(() => null)) || {}
  const geskiedenis = gesk.speel ? JSON.parse(gesk.speel) : {}
  const vandag = saDagVan(nou)
  const log = [], stats = []
  const vorigePlan = vorige.plan ? JSON.parse(vorige.plan) : []
  const musiekBegin = vorige.musiekBegin ? JSON.parse(vorige.musiekBegin) : {}
  const mb = dag => (musiekBegin[dag] ? [mbItem(dag, musiekBegin[dag])] : [])

  let tot = Number(gesk.aangetekenTot) || 0
  for (let dag = Math.max(tot, vandag - 7); dag < vandag; dag++) {
    const dié = vorigePlan.filter(e => e.dag === dag && e.episode)
    const lys = dagRooster(items.concat(uitsendingItems(dié), mb(dag)), insRou, dag)
    for (const e of dié) {
      const gespeel = lys.find(x => x.item.rol === 'ekstern' && String(x.item.id).startsWith('ux_' + e.sleutel + '#'))
      const k = gespeel && e.keuses.find(c => c.url === gespeel.item.url)
      if (k) { geskiedenis[k.guid] = dag; log.push({ soort: 'gespeel', sleutel: e.sleutel, titel: k.titel }) }
      else log.push({ soort: 'oorgeslaan', sleutel: e.sleutel, rede: 'het nie betyds gepas nie (die vorige item of \'n vaste uitsending het die tyd gevat)' })
    }
    stats.push({ coll: STAT_VERSAMELING, id: datumVanDag(dag), data: { dag, ...dagStatistiek(lys, dié), bron: 'rooster' } })
  }
  tot = Math.max(tot, vandag)

  const bronne = {}
  const alleEps = [...ctx.episodes().values()]
  for (const b of BRONNE) {
    const d = ctx.bronDok(b.id) || {}
    const regte = leesRegte(d)
    bronne[b.id] = {
      aan: bronSpeel(d, nou), regte,
      episodes: alleEps.filter(e => e.bron === b.id).map(e => speelbaar(e, regte)).filter(e => e && e.duur > 60 && e.url),
    }
  }
  const vas = vorigePlan.filter(e => e.begin >= vandag * 86400e3 - SA_MS && e.begin < nou + VAS_MS && bronSpeel(ctx.bronDok(e.bron), nou))
  const plan = beplan({ bronne, van: vandag, dae: 31, geskiedenis, vas, hand: hand.keuses ? JSON.parse(hand.keuses) : {}, beskerm: beskermVan(items, ins) })

  // Die oorgang na vandag (die begin en die musiekpatroon se plek), uit gister se
  // WERKLIKE rooster. Môre s'n bereken die GET eers ná middernag (`oorgange`), want
  // vandag se rooster verander nog wanneer die dag se boodskap opgelaai word.
  if (!musiekBegin[vandag] && musiekBegin[vandag - 1]) {
    const gister = items.concat(uitsendingItems(vorigePlan.filter(e => e.dag === vandag - 1)), mb(vandag - 1))
    musiekBegin[vandag] = dagOorgang(gister, insRou, vandag - 1)
  }
  if (!musiekBegin[vandag]) musiekBegin[vandag] = { pos: 0, begin: vandag * 86400e3 - SA_MS }
  for (const k of Object.keys(musiekBegin)) if (Number(k) < vandag - 8) delete musiekBegin[k]

  const oop = plan.filter(e => !e.episode)
  const weergawe = (Number(vorige.weergawe) || 0) + 1
  log.push({ soort: 'plan', weergawe, gleuwe: plan.length, oop: oop.length })
  // EEN weergawe: die plan, die geskiedenis en die statistiek in dieselfde commit.
  await slot.skryf([
    { coll: PLAN_VERSAMELING, id: 'huidig', data: { plan: JSON.stringify(plan), gemaak: nou, weergawe, gleuwe: plan.length, oop: oop.length, vuil: false, musiekBegin: JSON.stringify(musiekBegin) } },
    { coll: PLAN_VERSAMELING, id: 'geskiedenis', data: { speel: JSON.stringify(geskiedenis), aangetekenTot: tot } },
    ...stats,
  ])
  await logboek(db, log)
  return { plan, weergawe }
}

/* ── opruim: 'n kopie wat nie meer nodig is nie ── */
export async function ruimOp(ctx, ep) {
  await ctx.berg.verwyder(ep.pad)
  const veld = { url: '', pad: '', status: 'opgeruim' }
  // Die plan mag nie na 'n uitgeveede kopie wys nie: hy word herbou.
  const verwys = ctx.planTeks && ep.url && ctx.planTeks().includes(ep.url)
  await ctx.slot.skryf([{ coll: EP_VERSAMELING, id: ep.id, data: veld }, ...(verwys ? [{ coll: PLAN_VERSAMELING, id: 'huidig', data: { vuil: true } }] : [])])
  ctx.werkEpisode(ep.id, veld)
  return { id: ep.id }
}

/* ── Wat moet Dewald doen? Net uitsonderings, elkeen hoogstens weekliks. ── */
export function aandagNodig({ bronne, nou, nag, inkomend }) {
  const uit = []
  for (const b of bronne) {
    const regte = leesRegte(b)
    const tot = geldigTot(regte)
    if (b.aan === true && tot && tot - nou < 14 * 86400e3 && tot > nou) uit.push({ sleutel: `verval-${b.id}-${regte.verval}`, teks: `${BRON[b.id]?.titel || b.id}: die toestemming verval op ${regte.verval}. Hernu dit of laat dit verval.` })
    if (b.aan === true && Number(b.sindsFout) && nou - Number(b.sindsFout) > 48 * 3600e3) uit.push({ sleutel: `fout-${b.id}`, teks: `${BRON[b.id]?.titel || b.id}: die toevoer werk al meer as twee dae nie (${b.laasFout || 'onbekende fout'}). Die ander bronne en die gewone rondte speel voort.` })
  }
  if (nag && Number(nag.laasSukses) && nou - Number(nag.laasSukses) > 30 * 3600e3) uit.push({ sleutel: `nag-${datumVanDag(saDagVan(nou))}`, teks: 'Die radio se nagtaak het meer as 30 uur nie voltooi nie. Die radio speel steeds met die laaste geldige rooster.' })
  for (const v of (inkomend && inkomend.onbekend) || []) uit.push({ sleutel: `versameling-${v}`, teks: `Die musiek-invoerplek het 'n gids "${v}" wat nog nie opgestel is nie. Daardie lêers wag; die res speel.` })
  if (inkomend && inkomend.gasUitgeput) uit.push({ sleutel: 'gas-leeg', teks: 'Die JesusPOD-musiekmengsel is aan, maar daar is geen gasliedjies nie. Die radio speel intussen net jou eie musiek.' })
  return uit
}

export async function stuurKennis(ctx, probleme) {
  if (!probleme.length || !ctx.stuurEpos) return 0
  const nou = ctx.klok()
  const ou = (await ctx.db.leesDok(WERK_VERSAMELING, 'kennis').catch(() => null)) || {}
  const gestuur = ou.gestuur ? JSON.parse(ou.gestuur) : {}
  const nuut = probleme.filter(p => !(nou - (gestuur[p.sleutel] || 0) < KENNIS_HERHAAL_MS))
  if (!nuut.length) return 0
  await ctx.stuurEpos({
    onderwerp: `Hoop Radio: ${nuut.length === 1 ? 'een ding' : nuut.length + ' dinge'} vra jou aandag`,
    teks: ['Die radio speel. Net dit het jou nodig:', '', ...nuut.map(p => '• ' + p.teks), '', 'Admin → 📻 Radio → 📡 Eksterne programme wys die besonderhede.'].join('\n'),
  })
  for (const p of nuut) gestuur[p.sleutel] = nou
  for (const k of Object.keys(gestuur)) if (nou - gestuur[k] > 60 * 86400e3) delete gestuur[k]
  await ctx.db.skryfDok(WERK_VERSAMELING, 'kennis', { gestuur: JSON.stringify(gestuur) })
  return nuut.length
}

/* ── Die volgende stap: die prioriteit is die ORDE hieronder. ── */
function volgendeStap(ctx, toestand) {
  const nou = ctx.klok()
  const grens = sinkGrens(nou)
  const bronne = BRONNE.map(b => ({ ...b, ...(ctx.bronDok(b.id) || {}), id: b.id }))
  const geldig = b => { const r = leesRegte(b); return magSpeel({ aan: true, regte: r }) && !isVerval(r, nou) }
  const t = bronne.find(b => b.afgeskakel !== true && geldig(b) && !b.toevoer && !(Number(b.toevoerGesoek) >= grens))
  if (t) return { soort: 'toevoer', bron: t }
  const sink = bronne.filter(b => b.aan === true && geldig(b) && b.toevoer && !(Number(b.laasSinkroon) >= grens) && !(Number(b.volgendePoging) > nou))
    .sort((a, b) => (Number(a.laasSinkroon) || 0) - (Number(b.laasSinkroon) || 0))[0]
  if (sink) return { soort: 'sinkroon', bron: sink }
  if (!toestand.inkomendKlaar) return { soort: 'inkomend' }
  if (!toestand.jesuspodKlaar && skoonInstellings(ctx.insRou).jesusPod === true && ctx.jesuspod !== false) return { soort: 'jesuspod' }
  const plan = toestand.plan
  const naby = plan ? JSON.parse(plan.plan || '[]').filter(e => e.episode && e.begin <= nou + KOPIEER_VOORUIT_MS && e.begin + 3 * 3600e3 >= nou) : []
  for (const e of naby) {
    for (const k of e.keuses) {
      const ep = ctx.episodes().get(epId(e.bron, k.guid))
      if (!ep || !bronSpeel(ctx.bronDok(e.bron), nou)) continue
      if (['korrup', 'weg', 'fout'].includes(ep.status) || Number(ep.volgendePoging) > nou) continue
      // Meet wat nog nie gemeet is nie; met stoorreg, kopieer ook wat nog geen eie kopie het nie.
      const kopie = leesRegte(ctx.bronDok(e.bron)).stoor && !ep.url
      if (!(Number(ep.gemeetMs) > 0) || kopie) return { soort: 'meet', ep: { id: epId(e.bron, k.guid), ...ep } }
    }
  }
  for (const e of naby) {
    if (e.begin > nou + KYK_VOORUIT_MS) continue
    const ep = ctx.episodes().get(epId(e.bron, e.episode.guid))
    if (ep && Number(ep.gemeetMs) > 0 && !ep.url && !(Number(ep.laasKyk) > nou - 12 * 3600e3)) return { soort: 'kyk', ep: { id: epId(e.bron, e.episode.guid), ...ep } }
  }
  if (!plan || !(Number(plan.gemaak) >= grens) || plan.vuil === true) return { soort: 'plan' }
  // Opruim: 'n kopie wat nie binne die venster (gister tot agt dae vooruit) nodig is nie,
  // of wie se bron hom nie meer mag hou nie (die plan sluit so 'n bron reeds uit).
  const inPlan = new Set(JSON.parse(plan.plan || '[]').filter(e => e.begin >= nou - 86400e3 && e.begin <= nou + KOPIEER_VOORUIT_MS && bronSpeel(ctx.bronDok(e.bron), nou) && leesRegte(ctx.bronDok(e.bron)).stoor).flatMap(e => (e.keuses || []).map(k => epId(e.bron, k.guid))))
  for (const [id, ep] of ctx.episodes()) {
    if (!ep.pad || inPlan.has(id)) continue
    return { soort: 'opruim', ep: { id, ...ep } }
  }
  return null
}

/* ── Een LOPIE: stappe tot klaar of tot die begroting op is ──
 * ctx: { db, berg, haal, klok, env, items, insRou, eienaar, begrotingMs, stuurEpos }
 * Gee { klaar, stappe, rede }. `klaar: false` met werk oor → die eindpunt roep homself weer. */
export async function nagLopie(o) {
  const ctx = { env: {}, sinkGrens, ...o }
  const begin = ctx.klok()
  const slot = new Slot(ctx.db, ctx.eienaar || crypto.randomUUID(), ctx.klok)
  ctx.slot = slot
  if (!(await slot.neem())) return { klaar: false, stappe: [], rede: 'iemand anders werk', besig: true }
  const stappe = []
  try {
    // Een keer per lopie gelees, daarna in die geheue bygehou.
    let bronDokke = new Map((await ctx.db.lysDokke(BRON_VERSAMELING)).map(d => [d.id, d]))
    const epDokke = new Map((await ctx.db.lysDokke(EP_VERSAMELING, { grootte: 300, maks: 6000 })).map(d => [d.id, d]))
    ctx.bronDok = id => bronDokke.get(id)
    ctx.episodes = () => epDokke
    ctx.werkEpisode = (id, veld) => epDokke.set(id, { ...(epDokke.get(id) || {}), ...veld })
    if (await registreer(ctx)) bronDokke = new Map((await ctx.db.lysDokke(BRON_VERSAMELING)).map(d => [d.id, d]))
    const toestand = { inkomendKlaar: false, plan: await ctx.db.leesDok(PLAN_VERSAMELING, 'huidig').catch(() => null) }
    ctx.planTeks = () => (toestand.plan && toestand.plan.plan) || ''
    const herlaaiBron = async id => { const d = await ctx.db.leesDok(BRON_VERSAMELING, id); if (d) bronDokke.set(id, { id, ...d }) }
    while (ctx.klok() - begin < (ctx.begrotingMs || 240e3)) {
      const st = volgendeStap(ctx, toestand)
      if (!st) {
        const nag = (await ctx.db.leesDok(WERK_VERSAMELING, 'nag').catch(() => null)) || {}
        await slot.skryf([{ coll: WERK_VERSAMELING, id: 'nag', data: { laasSukses: ctx.klok(), dag: saDagVan(ctx.klok()), stappe: stappe.length, vorigeSukses: Number(nag.laasSukses) || 0 } }])
        const probleme = aandagNodig({ bronne: [...bronDokke.values()], nou: ctx.klok(), nag: null, inkomend: toestand.inkomend })
        try { await stuurKennis(ctx, probleme) } catch (e) { stappe.push({ soort: 'kennis', fout: e.message }) }
        return { klaar: true, stappe }
      }
      let r
      if (st.soort === 'toevoer') {
        let veld
        try { const t = await soekToevoer(ctx.haal, st.bron.appleId); veld = { toevoer: t.toevoer, toevoerNaam: t.naam, toevoerUitgewer: t.uitgewer, toevoerGesoek: ctx.klok() } } catch (e) { veld = { toevoerGesoek: ctx.klok(), laasFout: 'toevoer: ' + e.message } }
        await slot.skryf([{ coll: BRON_VERSAMELING, id: st.bron.id, data: veld }])
        await herlaaiBron(st.bron.id); r = { soort: 'toevoer', bron: st.bron.id, ...veld }
        if (veld.toevoer && (await registreer(ctx))) await herlaaiBron(st.bron.id)
      } else if (st.soort === 'sinkroon') {
        r = { soort: 'sinkroon', ...(await sinkroonBron(ctx, st.bron)) }
        await herlaaiBron(st.bron.id)
        if (r.fout) await logboek(ctx.db, [{ soort: 'fout', bron: st.bron.id, rede: r.fout }])
        else if (r.nuut) await logboek(ctx.db, [{ soort: 'invoer', bron: st.bron.id, nuut: r.nuut, episodes: r.episodes }])
      } else if (st.soort === 'inkomend') {
        const i = await inkomendStap(ctx)
        r = { soort: 'inkomend', ...i }
        if (i.klaar) { toestand.inkomendKlaar = true; toestand.inkomend = { ...i, gasUitgeput: i.gasUitgeput && skoonInstellings(ctx.insRou).jesusPod === true } }
        if (i.bygevoeg) {
          await logboek(ctx.db, [{ soort: 'musiek', nuut: i.bygevoeg, oorgeslaan: i.bestaan, afgekeur: i.uitgesluit }])
          // Nuwe liedjies speel ook in die plan wat vannag gemaak word.
          if (ctx.laaiItems) { const n = await ctx.laaiItems(); ctx.items = n.items; ctx.insRou = n.insRou }
          await slot.skryf([{ coll: PLAN_VERSAMELING, id: 'huidig', data: { vuil: true } }])
        }
      } else if (st.soort === 'jesuspod') {
        const j = await jesuspodStap(ctx)
        r = { soort: 'jesuspod', ...j }
        if (j.klaar) toestand.jesuspodKlaar = true
        if (j.bygevoeg) {
          await logboek(ctx.db, [{ soort: 'musiek', bron: 'jesuspod', nuut: j.bygevoeg, oorgeslaan: j.bestaan, afgekeur: j.uitgesluit }])
          if (ctx.laaiItems) { const n = await ctx.laaiItems(); ctx.items = n.items; ctx.insRou = n.insRou }
          await slot.skryf([{ coll: PLAN_VERSAMELING, id: 'huidig', data: { vuil: true } }])
        }
      } else if (st.soort === 'meet') {
        r = { soort: 'meet', ...(await meetEpisode(ctx, st.ep)) }
        if (['korrup', 'weg', 'fout'].includes(r.status)) await logboek(ctx.db, [{ soort: 'fout', bron: st.ep.bron, titel: st.ep.titel, rede: `${r.status}: ${r.fout}` }])
      } else if (st.soort === 'kyk') {
        r = { soort: 'kyk', ...(await kykEpisode(ctx, st.ep)) }
      } else if (st.soort === 'plan') {
        const p = await bouPlan(ctx)
        toestand.plan = await ctx.db.leesDok(PLAN_VERSAMELING, 'huidig')
        r = { soort: 'plan', weergawe: p.weergawe, gleuwe: p.plan.length }
      } else if (st.soort === 'opruim') {
        r = { soort: 'opruim', ...(await ruimOp(ctx, st.ep)) }
      }
      if (st.soort !== 'plan' && st.soort !== 'inkomend' && st.soort !== 'jesuspod') toestand.plan = await ctx.db.leesDok(PLAN_VERSAMELING, 'huidig').catch(() => toestand.plan)
      stappe.push(r)
    }
    return { klaar: false, stappe, rede: 'begroting op', werkOor: true }
  } catch (e) {
    if (e instanceof SlotVerloor) return { klaar: false, stappe, rede: 'slot verloor' }
    throw e
  } finally {
    await slot.los()
  }
}

export const mbItem = (dag, o) => ({ id: 'mb_' + dag, soort: 'musiekBegin', dag, pos: Number(o.pos) || 0, ...(Number.isFinite(o.begin) ? { begin: o.begin } : {}) })

/* Die oorgange vir gister, vandag en MÔRE as items. Gister en vandag kom uit die
   nagtaak se gestoorde waardes (of, voor die nagtaak vannag geloop het, uit gister
   s'n bereken); môre s'n uit vandag se rooster soos dit NOU is. `items` moet die
   hele GET wees (ook die plan), sodat elke foon dieselfde rooster bou. */
export function oorgange(items, insRou, gestoor, dag) {
  const g = {}
  if (gestoor[dag - 1]) g[dag - 1] = gestoor[dag - 1]
  if (gestoor[dag]) g[dag] = gestoor[dag]
  else if (g[dag - 1]) g[dag] = dagOorgang(items.concat(mbItem(dag - 1, g[dag - 1])), insRou, dag - 1)
  g[dag + 1] = dagOorgang(items.concat(g[dag] ? [mbItem(dag, g[dag])] : []), insRou, dag)
  return Object.entries(g).map(([d, o]) => mbItem(Number(d), o))
}

/* Die gepubliseerde plan as items vir die foon, plus die oorgange
   (`metOorgange`: die res van die GET se items). Leeg as daar niks is nie. */
export async function planItems(db, nou = Date.now(), magBron = () => true, metOorgange = null, insRou = {}) {
  try {
    const p = await db.leesDok(PLAN_VERSAMELING, 'huidig')
    if (!p || !p.plan) return []
    const uit = uitsendingItems(JSON.parse(p.plan).filter(e => e.klaarVoor > nou - 2 * 86400e3 && magBron(e.bron)))
    if (metOorgange) uit.push(...oorgange(metOorgange.concat(uit), insRou, p.musiekBegin ? JSON.parse(p.musiekBegin) : {}, saDagVan(nou)))
    return uit
  } catch { return [] }
}

export { BRON, datumVanDag, leesRegte }
