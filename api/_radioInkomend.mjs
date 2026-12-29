/* ── Hoop Radio se MUSIEK-INVOERPLEK (Dewald, 29 Desember 2026) ──
 *
 * Geen oplaai per liedjie, geen stylkeuse, geen bevestig-knoppie nie. Lêers
 * word EEN keer in Storage onder
 *
 *     audio/inkomend/<versameling>/<album>/<lêer>.mp3|m4a
 *
 * gesit (die Firebase-konsole, gsutil, of 'n hele album op een slag). Elke nag
 * loop die nagtaak een bladsy op 'n slag daardeur en registreer wat nuut of
 * verander is:
 *
 *   ontdek     die lêer, sy versameling en sy weergawe (Storage se md5)
 *   identifiseer  sha256(versameling, pad, weergawe) — 'n veranderde lêer is 'n nuwe weergawe
 *   ontdubbel  dieselfde OPNAME (dieselfde inhoud) onder 'n ander naam of in 'n
 *              ander album speel net EEN keer; elke plek word as verwysing bewaar
 *   meet       die lêer self, tot op die millisekonde (`meetKlank`)
 *   merk       die snit se eie ID3-merkers, anders die album se naam, anders die
 *              versameling se instelling → 'n styl (`stylUit`); sekulêre country
 *              word uitgesluit
 *   beskikbaar 'n item in `hoopRadio`, dieselfde as een wat die admin oplaai
 *
 * `audio/` is ook die plek wat die diensketter nooit kas nie, en `isOnsSkakel`
 * aanvaar net skakels daaronder.
 *
 * Die versamelings: `eie` (Dewald se eie Afrikaanse musiek) en `jesuspod`
 * (die gasmusiek, "Music by JesusPOD.com") bestaan vanself. 'n Ander gids
 * wag — die lêers word nie aangeraak nie — totdat hy in `hoopRadioVersamelings`
 * opgestel is, en Dewald kry een e-pos daaroor.
 *
 * `processPage` is Dewald se verwysingskode (afdeling 11), onveranderd in sy
 * logika; die insetfunksies hieronder koppel dit aan Storage en Firestore. */
import { createHash } from 'node:crypto'
import { meetKlank, stylUit } from './_klankMeet.mjs'
import { STYLE } from '../src/data/hoopRadio.js'

export const MUSIEK_VERSAMELING = 'hoopRadioMusiek'      // een dok per lêerweergawe (die sleutel)
export const INHOUD_VERSAMELING = 'hoopRadioInhoud'      // een dok per OPNAME, met al sy verwysings
export const VERSAMELINGS = 'hoopRadioVersamelings'
export const WORTEL = 'audio/inkomend/'
const MAKS_GROOTTE = 60 * 1024 * 1024
const MAKS_POGINGS = 3
const STAP_MS = 50e3

/* Die twee versamelings wat vanself bestaan. */
export const VERSTEK_VERSAMELINGS = {
  eie: { soort: 'liedjie', taal: 'af', krediet: '', aan: true, bewys: 'Dewald se eie musiek' },
  // JesusPOD se lisensie (Platform, App en Radio) is deur Dewald bevestig, 29 Des 2026.
  // Die vennootsleutel self word NIE gebruik nie: die lêers lê in ons eie Storage.
  jesuspod: { soort: 'gasLiedjie', taal: '', krediet: 'Music by JesusPOD.com', aan: true, bewys: 'JesusPOD Platform-, App- en Radio-lisensie (Dewald, 29 Des 2026)' },
}

// ── Dewald se verwysing, inbox.mjs ──
export async function processPage(objects, io) {
  const totals = { added: 0, existing: 0, excluded: 0, retry: 0 }
  for (const obj of objects) {
    if (!obj?.source || !obj?.id || !obj?.version) {
      await io.exclude(obj, 'missing-identity')
      totals.excluded++
      continue
    }
    const key = createHash('sha256').update(JSON.stringify([obj.source, obj.id, obj.version])).digest('hex')
    try {
      if (await io.isEligible(obj) !== true) {
        await io.exclude(obj, 'not-eligible')
        totals.excluded++
        continue
      }
      if (await io.ready(key)) {
        totals.existing++
        continue
      }
      const item = await io.inspectAuthorizedObject(obj)
      if (item?.verified !== true || !Number.isSafeInteger(item.durationMs) ||
          item.durationMs <= 0 || !item.contentId || !item.privateRef ||
          !item.title || !item.credit || item.suitable !== true) {
        await io.exclude(obj, 'invalid-or-unverified', key, item)
        totals.excluded++
        continue
      }
      const result = await io.commitOnce({ key, obj, item })
      if (!['added', 'existing', 'excluded'].includes(result)) throw Error('commit')
      totals[result]++
    } catch (e) {
      if (e && e.slotVerloor) throw e
      await io.deferOnce(key, obj, e)
      totals.retry++
    }
  }
  return totals
}

/* `audio/inkomend/jesuspod/joy-in-the-morning/03-new-mercies.mp3` → versameling, album, lêer. */
export function ontleedPad(pad) {
  const p = String(pad || '')
  if (!p.startsWith(WORTEL) || p.includes('..')) return null
  const dele = p.slice(WORTEL.length).split('/').filter(Boolean)
  if (dele.length < 2 || !/^[a-z0-9][a-z0-9_-]{0,40}$/.test(dele[0])) return null
  const lêer = dele[dele.length - 1]
  if (!/\.(mp3|m4a)$/i.test(lêer)) return null
  return { versameling: dele[0], album: dele.length > 2 ? dele.slice(1, -1).join(' / ') : '', lêer }
}

/* "03 - New Mercies (feat. X).mp3" → "New Mercies (feat. X)"; "joy-in-the-morning" → "Joy in the Morning". */
export function naamUitLêer(lêer) {
  return String(lêer).replace(/\.(mp3|m4a)$/i, '').replace(/^\s*\d{1,3}\s*[-_. ]+\s*/, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim()
}
export function albumNaam(slak) {
  const klein = new Set(['in', 'the', 'of', 'and', 'a', 'an', 'to', 'for', 'on', 'van', 'die', 'en', 'in'])
  return String(slak || '').split(/[-_]+/).filter(Boolean).map((w, i) => (i && klein.has(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' ')
}
const TALE = { afr: 'af', af: 'af', afrikaans: 'af', eng: 'en', en: 'en', english: 'en' }
const skoon = (t, n) => String(t || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)

/* Een opname: gemeet, gemerk, en geskik of nie. Suiwer (die grepe kom van buite). */
export function keurOpname(grepe, { pad, versameling, album, lêer }, inst) {
  const m = meetKlank(grepe)
  if (!m.geldig) return { verified: false, rede: m.rede }
  const e = m.etikette || {}
  const albumTeks = skoon(e.album, 80) || albumNaam(album)
  const titel = skoon(e.titel, 120) || naamUitLêer(lêer)
  // Die snit se eie genre eerste; daarna die album se naam; dan die versameling.
  let styl = STYLE.includes(inst.styl) ? inst.styl : ''
  let sekulêr = false
  if (!styl) {
    for (const bron of [e.genre, albumTeks, titel]) {
      const s = stylUit(bron, true)
      if (s) { styl = s; break }
    }
  }
  if (e.genre && /country/i.test(e.genre) && !stylUit(e.genre, false) && /secular|sekul|top 40|honky/i.test(e.genre)) sekulêr = true
  const taalTag = TALE[String(e.taal || '').toLowerCase()] || ''
  const taal = inst.taal || taalTag
  return {
    verified: true, suitable: !sekulêr, rede: sekulêr ? 'sekulêre country' : '',
    durationMs: m.duurMs, formaat: m.formaat,
    contentId: createHash('sha256').update(grepe).digest('hex'),
    privateRef: pad, title: titel || 'Sonder naam',
    credit: inst.soort === 'gasLiedjie' ? (inst.krediet || 'Music by JesusPOD.com') : 'Dewald Scheepers',
    kunstenaar: skoon(e.kunstenaar || e.albumKunstenaar, 80), album: albumTeks, styl, taal, taalOnseker: !taal,
    versameling,
  }
}

/* Die item wat die radio speel. Dieselfde velde as 'n admin-oplaai. */
export function itemVan(item, inst, url, nou) {
  const uit = { soort: inst.soort, naam: item.title, url, duur: Math.max(1, Math.round(item.durationMs / 1000)), duurMs: item.durationMs,
    geskep: new Date(nou).toISOString(), bron: 'inkomend', inhoud: item.contentId, versameling: item.versameling }
  if (item.styl) uit.styl = item.styl
  if (item.taal) uit.taal = item.taal
  if (item.taalOnseker) uit.taalOnseker = true
  if (inst.soort === 'gasLiedjie') { if (item.kunstenaar) uit.kunstenaar = item.kunstenaar; if (item.album) uit.album = item.album; uit.krediet = item.credit }
  return uit
}

/* ── Een STAP: een bladsy (of die res van een), binne STAP_MS ── */
export async function inkomendStap(ctx) {
  const { db, berg, slot, klok } = ctx
  const nou = klok()
  const st = (await db.leesDok('hoopRadioWerk', 'inkomend').catch(() => null)) || {}
  const grens = ctx.sinkGrens ? ctx.sinkGrens(nou) : 0
  if (Number(st.geloop) >= grens && !st.bladsy && !Number(st.by)) return { klaar: true, bygevoeg: 0, onbekend: st.onbekend ? JSON.parse(st.onbekend) : [], gasUitgeput: st.gasUitgeput === true }

  // Die versamelings: die verstekke, met wat in Firestore staan daaroor.
  const opgestel = Object.fromEntries((await db.lysDokke(VERSAMELINGS)).map(d => [d.id, d]))
  const inst = id => {
    const v = { ...(VERSTEK_VERSAMELINGS[id] || {}), ...(opgestel[id] || {}) }
    if (!v.soort) return null
    if (id === 'jesuspod' && !v.bewys && ctx.env && ctx.env.JESUSPOD_PARTNER_KEY) v.bewys = 'JesusPOD Platform-, App- en Radio-lisensie'
    return ['liedjie', 'gasLiedjie'].includes(v.soort) ? v : null
  }
  const alles = await db.lysDokke(MUSIEK_VERSAMELING, { grootte: 300, maks: 20000 })
  const bekende = new Set(alles.filter(d => d.status !== 'wag').map(d => d.id))
  const wagtend = new Map(alles.filter(d => d.status === 'wag').map(d => [d.id, d]))

  const { lêers, volgende } = await berg.lys(WORTEL, st.bladsy || '')
  const vanaf = Math.max(0, Number(st.by) || 0)
  const onbekend = new Set(st.onbekend && st.bladsy ? JSON.parse(st.onbekend) : [])
  const totaal = { added: 0, existing: 0, excluded: 0, retry: 0 }
  let by = vanaf, onderbreek = false
  const begin = klok()

  const io = {
    isEligible: async o => {
      const v = inst(o.source)
      if (!v) { onbekend.add(o.source); return false }
      return v.aan !== false && !!v.bewys
    },
    ready: async k => bekende.has(k),
    exclude: async (o, rede, key, item) => {
      // Net 'n lêer wat werklik gekeur is, word onthou; 'n onopgestelde versameling probeer weer.
      if (!key) return
      await slot.skryf([{ coll: MUSIEK_VERSAMELING, id: key, data: { status: 'uitgesluit', rede: (item && item.rede) || rede, pad: o.id, tyd: klok() } }])
      bekende.add(key)
    },
    deferOnce: async (key, o, e) => {
      const p = (Number((wagtend.get(key) || {}).pogings) || 0) + 1
      const data = p >= MAKS_POGINGS ? { status: 'uitgesluit', rede: 'het ' + p + ' keer misluk: ' + String((e && e.message) || e).slice(0, 120), pad: o.id }
        : { status: 'wag', pogings: p, rede: String((e && e.message) || e).slice(0, 120), pad: o.id }
      await slot.skryf([{ coll: MUSIEK_VERSAMELING, id: key, data: { ...data, tyd: klok() } }])
      if (p >= MAKS_POGINGS) bekende.add(key); else wagtend.set(key, data)
    },
    inspectAuthorizedObject: async o => {
      if (o.grootte > MAKS_GROOTTE) return { verified: false, rede: 'te groot' }
      const grepe = await berg.haal(o.id)
      if (o.md5 && createHash('md5').update(grepe).digest('base64') !== o.md5) throw new Error('die afgelaaide grepe klop nie met Storage se md5 nie')
      const r = keurOpname(grepe, { pad: o.id, ...o.pad }, inst(o.source))
      return r
    },
    commitOnce: async ({ key, obj, item }) => {
      const v = inst(obj.source)
      const cid = item.contentId
      const bestaan = await db.leesMetTyd(INHOUD_VERSAMELING, cid)
      if (bestaan) {
        // Dieselfde opname in 'n ander album: net 'n verwysing by.
        const verw = bestaan.data.verwysings ? JSON.parse(bestaan.data.verwysings) : []
        if (!verw.includes(obj.id)) verw.push(obj.id)
        await slot.skryf([
          { coll: INHOUD_VERSAMELING, id: cid, data: { verwysings: JSON.stringify(verw.slice(-50)) }, tyd: bestaan.tyd },
          { coll: MUSIEK_VERSAMELING, id: key, data: { status: 'bestaan', inhoud: cid, pad: obj.id, tyd: klok() }, bestaanNie: true },
        ])
        bekende.add(key)
        return 'existing'
      }
      const url = await berg.maakSpeelbaar(obj.id, obj.teken)
      const itemId = 'ink_' + cid.slice(0, 24)
      await slot.skryf([
        { coll: INHOUD_VERSAMELING, id: cid, data: { item: itemId, verwysings: JSON.stringify([obj.id]), tyd: klok() }, bestaanNie: true },
        { coll: MUSIEK_VERSAMELING, id: key, data: { status: 'bygevoeg', inhoud: cid, pad: obj.id, tyd: klok() }, bestaanNie: true },
        { coll: 'hoopRadio', id: itemId, data: itemVan(item, v, url, klok()), bestaanNie: true },
      ])
      bekende.add(key)
      return 'added'
    },
  }

  for (let i = vanaf; i < lêers.length; i++) {
    if (klok() - begin > STAP_MS) { onderbreek = true; break }
    const l = lêers[i]
    const pad = ontleedPad(l.pad)
    by = i + 1
    if (!pad) continue
    const r = await processPage([{ source: pad.versameling, id: l.pad, version: l.md5, md5: l.md5, grootte: l.grootte, teken: l.teken, pad }], io)
    for (const k of Object.keys(totaal)) totaal[k] += r[k]
  }

  const toestand = {}
  if (onderbreek) Object.assign(toestand, { bladsy: st.bladsy || '', by })
  else if (volgende) Object.assign(toestand, { bladsy: volgende, by: 0 })
  else Object.assign(toestand, { bladsy: '', by: 0, geloop: nou })
  toestand.onbekend = JSON.stringify([...onbekend].filter(v => !VERSTEK_VERSAMELINGS[v] || !inst(v)).slice(0, 20))
  const klaar = !onderbreek && !volgende
  if (klaar) {
    const items = await db.lysDokke('hoopRadio', { grootte: 300, maks: 6000 })
    toestand.gasUitgeput = !items.some(d => d.soort === 'gasLiedjie')
  }
  toestand.laas = JSON.stringify({ ...totaal, tyd: nou })
  await slot.skryf([{ coll: 'hoopRadioWerk', id: 'inkomend', data: toestand }])
  return { klaar, bygevoeg: totaal.added, bestaan: totaal.existing, uitgesluit: totaal.excluded, wag: totaal.retry, onbekend: JSON.parse(toestand.onbekend), gasUitgeput: toestand.gasUitgeput === true }
}
