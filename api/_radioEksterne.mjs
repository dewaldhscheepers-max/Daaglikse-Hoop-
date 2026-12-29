/* ── Hoop Radio se eksterne programme: die BEDIENER se werk ──
 *
 * Die radio moet 'n maand lank sonder die admin aanhou (Dewald, 29 Desember
 * 2026). Hier is die daaglikse siklus, in KLEIN STAPPE:
 *
 *   1. elke bron met toestemming se toevoer een keer per SA-dag ná 02:15 lees
 *      (voorwaardelik: ETag / Last-Modified), die episodes keur en stoor;
 *   2. die plan vir die volgende 31 dae bou en as EEN weergawe publiseer, en
 *      gister se uitsendings aanteken (uit die rooster self — sien `aanteken`);
 *   3. elke episode wat binne drie dae speel en waarvan ons 'n kopie mag hou,
 *      na ons eie Storage kopieer — dieselfde lêer op elke foon, met Range, en
 *      geen advertensie wat per luisteraar anders is nie.
 *
 * ── Waarom stappe en nie 'n cron nie ──
 * Die projek het twee crons, en CLAUDE.md sê waarom daar nie 'n derde kom nie
 * (dit kan op party Vercel-planne die ontplooiing laat misluk). Die werk loop
 * dus in `/api/hoop-radio` se GET, een stap op 'n slag, en net wanneer daar
 * werk IS; die rand bedien intussen die vorige antwoord (stale-while-
 * revalidate), dus wag geen luisteraar daarvoor nie. Die admin se "Doen dit
 * nou" loop dieselfde stappe. Twee werkers tegelyk kan nie: elke stap eis eers
 * 'n SLOT met Firestore se skep-met-'n-naam (409 = iemand anders werk).
 *
 * Misluk iets, bly die laaste geldige plan staan en die radio speel sy eie
 * rondte. Niks hier kan die gewone stasie stilmaak nie. */
import crypto from 'node:crypto'
import { BRONNE, BRON, magSpeel, ontleedToevoer, geskik, beplan, saDagVan, datumVanDag, uitsendingItems } from '../src/data/radioEksterne.js'
import { dagRooster, skoonInstellings, temas, WEEKGEBEDE } from '../src/data/hoopRadio.js'

export const BRON_VERSAMELING = 'hoopRadioBronne'
export const EP_VERSAMELING = 'hoopRadioEpisodes'
export const PLAN_VERSAMELING = 'hoopRadioPlan'     // dokke: huidig, geskiedenis, hand, log
export const SLOT_VERSAMELING = 'hoopRadioWerk'
export const EMMER = 'daaglikse-hoop.firebasestorage.app'
const SINK_UUR = 2 * 60 + 15                          // 02:15 SA-tyd
const KOPIEER_VOORUIT_MS = 3 * 86400e3
const MAKS_EPISODES = 200                             // per bron, die nuutste geskiktes
const MAKS_GROOTTE = 300 * 1024 * 1024
const VAS_MS = 3 * 3600e3                             // 'n inskrywing binne drie uur verander nie meer nie
const SA_MS = 2 * 3600e3

/* Die SA-dag se "sinkroniseer-oomblik": 02:15 vandag (of gister, voor 02:15). */
export function sinkGrens(nou) {
  const dag = saDagVan(nou)
  const vandag = dag * 86400e3 - SA_MS + SINK_UUR * 60e3
  return nou >= vandag ? vandag : vandag - 86400e3
}

export const epId = (bron, guid) => `${bron}_${crypto.createHash('sha1').update(String(guid)).digest('hex').slice(0, 20)}`

/* Die regte soos die admin dit stoor, skoongemaak. */
export function skoonRegte(r) {
  const o = r && typeof r === 'object' ? r : {}
  const t = (x, n) => String(x || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
  const wag = Math.round(Number(o.wagDae))
  return {
    bewys: t(o.bewys, 400),           // bv. "E-pos van Life.Church, 2 Jan 2027" — nooit die e-pos self nie
    datum: /^\d{4}-\d{2}-\d{2}$/.test(String(o.datum || '')) ? o.datum : '',
    verval: /^\d{4}-\d{2}-\d{2}$/.test(String(o.verval || '')) ? o.verval : '',
    omvang: t(o.omvang, 300),
    krediet: t(o.krediet, 200),
    herhaal: o.herhaal === true,
    stoor: o.stoor === true,
    wagDae: Number.isFinite(wag) && wag >= 7 && wag <= 3650 ? wag : 90,
  }
}

/* Is die toestemming verval? (Dan speel die bron nie, en die admin sê dit.) */
export function isVerval(regte, nou) {
  return !!(regte && regte.verval && Date.parse(regte.verval + 'T23:59:59+02:00') < nou)
}

/* Watter vaste uitsendings beskerm 'n gleuf (sien klaarVoor)? */
export function beskermVan(items, ins) {
  const het = soort => (items || []).some(i => i && i.soort === soort && i.url)
  return {
    dhTye: ins.dhTye, gebedTye: ins.gebedTye, programTyd: ins.programTyd,
    hetTema: temas(items).length > 0,
    hetGebed: (wd, md) => WEEKGEBEDE.some(g => g.is(wd, md) && het(g.soort)),
  }
}

/* ── Een slot per tien minute. ── */
export async function eisSlot(db, nou) {
  const emmer = new Date(nou + SA_MS).toISOString().slice(0, 15).replace(/[-:T]/g, '')   // JJJJMMDDHHm
  return db.skep(SLOT_VERSAMELING, 'w' + emmer, { geskep: new Date(nou).toISOString() })
}

async function logboek(db, rye) {
  if (!rye.length) return
  const ou = (await db.leesDok(PLAN_VERSAMELING, 'log').catch(() => null)) || {}
  const lys = (Array.isArray(ou.rye) ? ou.rye : []).concat(rye.map(r => ({ tyd: new Date().toISOString(), ...r }))).slice(-150)
  await db.skryfDok(PLAN_VERSAMELING, 'log', { rye: lys })
}

/* ── Stap 1: een bron se toevoer ── */
export async function sinkroonBron(db, haal, bron, nou) {
  const id = bron.id
  if (!bron.toevoer) {
    await db.skryfDok(BRON_VERSAMELING, id, { laasSinkroon: nou, laasFout: 'geen toevoer-adres nie' })
    return { bron: id, fout: 'geen toevoer' }
  }
  const koppe = { 'User-Agent': 'HoopRadio/1.0 (+https://www.dewaldscheepers.com)', Accept: 'application/rss+xml, application/xml, text/xml' }
  if (bron.etag) koppe['If-None-Match'] = bron.etag
  if (bron.laasGewysig) koppe['If-Modified-Since'] = bron.laasGewysig
  let r
  try { r = await haal(bron.toevoer, { headers: koppe, redirect: 'follow' }) } catch (e) {
    await db.skryfDok(BRON_VERSAMELING, id, { laasSinkroon: nou, laasFout: 'netwerk: ' + e.message })
    return { bron: id, fout: e.message }
  }
  if (r.status === 304) {
    await db.skryfDok(BRON_VERSAMELING, id, { laasSinkroon: nou, laasFout: '' })
    return { bron: id, onveranderd: true }
  }
  if (!r.ok) {
    await db.skryfDok(BRON_VERSAMELING, id, { laasSinkroon: nou, laasFout: `toevoer gee ${r.status}` })
    return { bron: id, fout: String(r.status) }
  }
  const eps = ontleedToevoer(await r.text())
  const bestaan = new Map((await db.lysDokke(EP_VERSAMELING, { grootte: 300, maks: 6000 })).filter(e => e.bron === id).map(e => [e.guid, e]))
  const goed = [], afgekeur = {}
  const gesienUrl = new Set()
  for (const ep of eps.sort((a, b) => b.datum - a.datum)) {
    const k = geskik(ep)
    // Dieselfde opname onder 'n ander guid (dieselfde lêer) tel net een keer.
    const lêer = String(ep.url).split('?')[0]
    if (k.ja && gesienUrl.has(lêer)) { afgekeur.duplikaat = (afgekeur.duplikaat || 0) + 1; continue }
    if (!k.ja) { afgekeur[k.rede] = (afgekeur[k.rede] || 0) + 1; continue }
    gesienUrl.add(lêer)
    if (goed.length < MAKS_EPISODES) goed.push(ep)
  }
  let nuut = 0
  for (const ep of goed) {
    const ou = bestaan.get(ep.guid)
    const veld = { bron: id, guid: ep.guid, titel: ep.titel, spreker: ep.spreker || '', datum: ep.datum, duur: ep.duur, bronUrl: ep.url }
    if (ou) {
      // 'n VERVANGDE opname (ander lêer of lengte) se kopie is nie meer geldig nie.
      if (ou.bronUrl !== ep.url || Number(ou.duur) !== ep.duur) { veld.url = ''; veld.status = 'vervang' }
      if (['titel', 'spreker', 'datum', 'duur', 'bronUrl'].every(k => ou[k] === veld[k])) continue
    } else { veld.url = ''; veld.status = 'nuut'; nuut++ }
    await db.skryfDok(EP_VERSAMELING, epId(id, ep.guid), veld)
  }
  await db.skryfDok(BRON_VERSAMELING, id, {
    laasSinkroon: nou, laasFout: '', etag: r.headers.get('etag') || '', laasGewysig: r.headers.get('last-modified') || '',
    episodes: goed.length, afgekeur: JSON.stringify(afgekeur),
  })
  return { bron: id, episodes: goed.length, nuut, afgekeur }
}

/* ── Stap 2: die plan ──
 * `aanteken`: elke dag wat verby is sedert die vorige plan, word UIT DIE
 * ROOSTER SELF aangeteken — wat werklik gespeel het, wat weggeval het en
 * waarom. Omdat elke foon dieselfde rooster bou, is dit presies wat elke
 * luisteraar gehoor het; geen foon hoef iets terug te rapporteer nie. */
export async function bouPlan(db, { items, insRou, nou }) {
  const ins = skoonInstellings(insRou)
  const bronDokke = new Map((await db.lysDokke(BRON_VERSAMELING)).map(d => [d.id, d]))
  const eps = await db.lysDokke(EP_VERSAMELING, { grootte: 300, maks: 6000 })
  const vorige = (await db.leesDok(PLAN_VERSAMELING, 'huidig').catch(() => null)) || {}
  const gesk = (await db.leesDok(PLAN_VERSAMELING, 'geskiedenis').catch(() => null)) || {}
  const hand = (await db.leesDok(PLAN_VERSAMELING, 'hand').catch(() => null)) || {}
  const geskiedenis = gesk.speel ? JSON.parse(gesk.speel) : {}
  const vandag = saDagVan(nou)
  const log = []

  // ── Aanteken: dae van die vorige plan wat nou verby is ──
  const vorigePlan = vorige.plan ? JSON.parse(vorige.plan) : []
  let tot = Number(gesk.aangetekenTot) || 0
  for (let dag = Math.max(tot, vandag - 7); dag < vandag; dag++) {
    const dié = vorigePlan.filter(e => e.dag === dag && e.episode)
    if (!dié.length) continue
    const lys = dagRooster(items.concat(uitsendingItems(dié)), insRou, dag)
    for (const e of dié) {
      const gespeel = lys.find(x => x.item.rol === 'ekstern' && String(x.item.id).startsWith('ux_' + e.sleutel + '#'))
      const k = gespeel && e.keuses.find(c => c.url === gespeel.item.url)
      if (k) { geskiedenis[k.guid] = dag; log.push({ soort: 'gespeel', sleutel: e.sleutel, titel: k.titel }) }
      else log.push({ soort: 'oorgeslaan', sleutel: e.sleutel, rede: 'het nie betyds gepas nie (die vorige item of \'n vaste uitsending het die tyd gevat)' })
    }
  }
  tot = Math.max(tot, vandag)

  const bronne = {}
  for (const b of BRONNE) {
    const d = bronDokke.get(b.id) || {}
    const regte = skoonRegte(d.regte ? JSON.parse(d.regte) : {})
    const aan = d.aan === true && !isVerval(regte, nou)
    const sy = eps.filter(e => e.bron === b.id && e.duur > 60).map(e => ({
      guid: e.guid, titel: e.titel, spreker: e.spreker || '', duur: Number(e.duur), datum: Number(e.datum) || 0,
      // Met stoorreg speel ons eie kopie; sonder dit (of tot die kopie klaar is) die uitgewer se lêer.
      url: (regte.stoor && e.url) ? e.url : e.bronUrl,
    }))
    bronne[b.id] = { aan, regte, episodes: sy }
  }
  const vas = vorigePlan.filter(e => e.begin >= vandag * 86400e3 - SA_MS && e.begin < nou + VAS_MS)
  const plan = beplan({
    bronne, van: vandag, dae: 31, geskiedenis, vas,
    hand: hand.keuses ? JSON.parse(hand.keuses) : {},
    beskerm: beskermVan(items, ins),
  })
  const oop = plan.filter(e => !e.episode)
  await db.skryfDok(PLAN_VERSAMELING, 'huidig', {
    plan: JSON.stringify(plan), gemaak: nou, weergawe: (Number(vorige.weergawe) || 0) + 1,
    gleuwe: plan.length, oop: oop.length, vuil: false, volgendeWerk: 0,
  })
  await db.skryfDok(PLAN_VERSAMELING, 'geskiedenis', { speel: JSON.stringify(geskiedenis), aangetekenTot: tot })
  log.push({ soort: 'plan', weergawe: (Number(vorige.weergawe) || 0) + 1, gleuwe: plan.length, oop: oop.length })
  await logboek(db, log)
  return { plan, log }
}

/* ── Stap 3: kopieer een episode na ons Storage ── */
export async function kopieer(db, haal, opslaan, ep) {
  const r = await haal(ep.bronUrl, { redirect: 'follow' })
  if (!r.ok) throw new Error(`lêer gee ${r.status}`)
  const tipe = (r.headers.get('content-type') || 'audio/mpeg').split(';')[0].trim()
  if (!/^audio\//.test(tipe) && tipe !== 'application/octet-stream') throw new Error(`nie klank nie (${tipe})`)
  const grootte = Number(r.headers.get('content-length')) || 0
  if (grootte > MAKS_GROOTTE) throw new Error('te groot')
  const grepe = Buffer.from(await r.arrayBuffer())
  if (grepe.length > MAKS_GROOTTE || grepe.length < 10000) throw new Error('verkeerde grootte')
  const ext = /\.m4a(\?|$)/i.test(ep.bronUrl) || tipe === 'audio/mp4' || tipe === 'audio/x-m4a' ? 'm4a' : 'mp3'
  const pad = `audio/radio_ep_${ep.id}.${ext}`
  const url = await opslaan(pad, grepe, tipe === 'application/octet-stream' ? 'audio/mpeg' : tipe)
  await db.skryfDok(EP_VERSAMELING, ep.id, { url, status: 'gekopieer', grootte: grepe.length })
  return url
}

/* ── Een stap van die siklus ──
 * Gee { gedoen: '…' } of { gedoen: null } as daar niks te doen was nie. */
export async function werkStap(db, haal, opslaan, { items, insRou, nou = Date.now(), dwing = false } = {}) {
  const ins = skoonInstellings(insRou)
  if (!ins.eksterne && !dwing) return { gedoen: null, rede: 'af' }
  const grens = sinkGrens(nou)
  const plan = (await db.leesDok(PLAN_VERSAMELING, 'huidig').catch(() => null)) || {}
  /* Die GOEDKOOP hek: EEN lesing. Is die plan van vandag, skoon, en is die
     volgende kyk nog nie verskuldig nie, is daar niks te doen. Sonder dit sou
     elke GET al die episodes lees — duisende lesings per uur vir niks. */
  if (!dwing && Number(plan.gemaak) >= grens && plan.vuil !== true && Number(plan.volgendeWerk) > nou) return { gedoen: null, rede: 'niks te doen' }
  const bronDokke = new Map((await db.lysDokke(BRON_VERSAMELING)).map(d => [d.id, d]))
  const regteVan = d => skoonRegte(d && d.regte ? JSON.parse(d.regte) : {})
  const aktief = BRONNE.map(b => ({ ...b, ...(bronDokke.get(b.id) || {}) }))
    .filter(b => magSpeel({ aan: b.aan, regte: regteVan(b) }) && !isVerval(regteVan(b), nou))

  const sink = aktief.filter(b => !(Number(b.laasSinkroon) >= grens)).sort((a, b) => (Number(a.laasSinkroon) || 0) - (Number(b.laasSinkroon) || 0))[0]
  const planNodig = !(Number(plan.gemaak) >= grens) || plan.vuil === true
  const kopie = await (async () => {
    if (!plan.plan) return null
    const eps = new Map((await db.lysDokke(EP_VERSAMELING, { grootte: 300, maks: 6000 })).map(e => [e.bron + '|' + e.guid, e]))
    for (const e of JSON.parse(plan.plan)) {
      if (!e.episode || e.begin > nou + KOPIEER_VOORUIT_MS || e.begin + 3 * 3600e3 < nou) continue
      if (!regteVan(bronDokke.get(e.bron)).stoor) continue
      for (const k of e.keuses) {
        const ep = eps.get(e.bron + '|' + k.guid)
        if (ep && !ep.url && ep.status !== 'fout') return ep
      }
    }
    return null
  })()
  if (!sink && !planNodig && !kopie) {
    // Kyk weer oor 'n uur (dan kom nuwe episodes binne die kopieer-venster), of by die volgende 02:15.
    if (plan.plan) await db.skryfDok(PLAN_VERSAMELING, 'huidig', { volgendeWerk: Math.min(nou + 3600e3, grens + 86400e3) })
    return { gedoen: null, rede: 'niks te doen' }
  }

  if (!(await eisSlot(db, nou))) return { gedoen: null, rede: 'iemand anders werk' }

  if (sink) {
    const r = await sinkroonBron(db, haal, sink, nou)
    if (r.fout) await logboek(db, [{ soort: 'fout', bron: sink.id, rede: r.fout }])
    else if (r.nuut) await logboek(db, [{ soort: 'invoer', bron: sink.id, nuut: r.nuut, episodes: r.episodes }])
    if (r.nuut) await db.skryfDok(PLAN_VERSAMELING, 'huidig', { vuil: true })
    return { gedoen: 'sinkroon', ...r }
  }
  if (planNodig) {
    const r = await bouPlan(db, { items, insRou, nou })
    return { gedoen: 'plan', gleuwe: r.plan.length }
  }
  try {
    await kopieer(db, haal, opslaan, kopie)
    await db.skryfDok(PLAN_VERSAMELING, 'huidig', { vuil: true })
    await logboek(db, [{ soort: 'kopie', bron: kopie.bron, titel: kopie.titel }])
    return { gedoen: 'kopie', id: kopie.id }
  } catch (e) {
    await db.skryfDok(EP_VERSAMELING, kopie.id, { status: 'fout', fout: e.message })
    await logboek(db, [{ soort: 'fout', bron: kopie.bron, rede: `kopie: ${e.message}`, titel: kopie.titel }])
    return { gedoen: 'kopie', fout: e.message }
  }
}

/* Die gepubliseerde plan as items vir die foon. Leeg as daar niks is nie. */
export async function planItems(db) {
  try {
    const p = await db.leesDok(PLAN_VERSAMELING, 'huidig')
    return p && p.plan ? uitsendingItems(JSON.parse(p.plan)) : []
  } catch { return [] }
}

/* Die toevoer-adres van 'n reeks, uit Apple se openbare soektog. Apple se ID
   IDENTIFISEER net die reeks — die toestemming kom van die bediening self. */
export async function soekToevoer(haal, appleId) {
  if (!/^\d{3,15}$/.test(String(appleId || ''))) throw new Error('geen Apple-ID nie')
  const r = await haal(`https://itunes.apple.com/lookup?id=${appleId}&entity=podcast`)
  if (!r.ok) throw new Error(`Apple gee ${r.status}`)
  const d = await r.json()
  const u = d && d.results && d.results[0] && d.results[0].feedUrl
  if (!u || !/^https?:\/\//.test(u)) throw new Error('Apple het geen toevoer vir hierdie reeks nie')
  return u.replace(/^http:/, 'https:')
}

export { BRON, datumVanDag }
