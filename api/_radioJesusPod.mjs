/* ── Hoop Radio se JesusPOD-INVOER (Dewald, 29 Desember 2026) ──
 *
 * "Bou die JesusPOD-invoer." Geen hand per album of snit nie.
 *
 * JesusPOD se eie werf lees sy katalogus uit `https://jesuspod.com/data/music.json`
 * (elke album, elke snit, die genre, die taal, die lengte en die MP3 se adres).
 * Die nagtaak lees dieselfde lys elke dag, kies die snitte wat by die stasie pas
 * (`kiesSnitte`, suiwer), en kopieer elke nuwe een EEN keer na ons eie Storage:
 *
 *     audio/jesuspod/<album>/<snit>.mp3
 *
 * Dit is die lisensie se Opsie B ("Self-Hosted Streaming Only"): ons huisves die
 * lêers, die app STROOM hulle net (geen aflaai, geen aflyn-kopie — die
 * diensketter kas niks onder audio/ nie), en elke gasliedjie dra die krediet
 * "Music by JesusPOD.com". Die vennootsleutel word nêrens gebruik nie: die
 * lêers kom van die publieke adresse in die katalogus, en die sleutel sou
 * andersins in elke foon se netwerk-oortjie staan.
 *
 * Elke snit word gemeet (`meetKlank`), en ontdubbel op INHOUD saam met die
 * invoerplek (`hoopRadioInhoud`): JesusPOD se versamelalbums ("Worship on
 * JesusPOD, Volume 1") herhaal snitte uit ander albums, en dieselfde opname
 * speel net een keer. Dieselfde titel + kunstenaar word reeds in die keuse
 * uitgehaal, sodat die versamelalbum nie eers afgelaai word nie.
 *
 * 'n Snit wat misluk, probeer die volgende nag weer (hoogstens drie keer). */
import { createHash } from 'node:crypto'
import { meetKlank } from './_klankMeet.mjs'
import { INHOUD_VERSAMELING } from './_radioInkomend.mjs'
import { ENGELS_STEL, sleutelVan as lysSleutel } from '../src/data/radioEngels.js'

export const KATALOGUS = 'https://jesuspod.com/data/music.json'
export const JP_VERSAMELING = 'hoopRadioJesusPod'         // een dok per snit: status
export const KREDIET = 'Music by JesusPOD.com'
const STAP_MS = 50e3
const MAKS_GROOTTE = 40 * 1024 * 1024
const MAKS_POGINGS = 3

/* JesusPOD se genre → die stasie se styl. Wat nie hier staan nie, speel nie:
   kinders, rap, reggaeton, K-pop, rock, Kersfees, musiekblyspel en die
   Spaanse albums pas nie by Hoop Radio se klank nie (Dewald se afdeling 4:
   aanbidding, kontemporêr, country/akoesties, lof en instrumentaal). */
export const GENRE_STYL = { Worship: 'aanbidding', Country: 'country', Instrumental: 'instrumentaal' }
const TAAL_OK = new Set(['en', 'both'])

const skoon = (t, n) => String(t || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
const slak = s => /^[a-z0-9][a-z0-9-]{0,80}$/.test(String(s || ''))
const sleutelVan = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)|\[.*?\]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

/* Net JesusPOD se eie lêers, oor https. Die gasheer word presies vergelyk. */
export function isJpMp3(url) {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' && u.hostname === 'jp-books.com' && /^\/music\/[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9._-]*\.mp3$/i.test(u.pathname) && !u.search
  } catch { return false }
}
export const pad = (album, snit) => `audio/jesuspod/${album}/${snit}.mp3`

/* Die katalogus → die snitte wat speel. Suiwer. Versamelalbums ("… on
   JesusPOD", kunstenaar JesusPOD) kom LAASTE, sodat 'n snit by sy eie album
   bly; dieselfde titel by dieselfde kunstenaar speel een keer. */
/* `net`: 'n stel `<album>/<snit>`-sleutels — net daardie snitte (31 Des 2026:
   die 50 in radioEngels.js; niks anders kom vanself in nie). `null` = alles. */
export function kiesSnitte(katalogus, net = null) {
  const albums = (katalogus && Array.isArray(katalogus.albums) ? katalogus.albums : [])
    .filter(a => a && slak(a.id) && GENRE_STYL[a.genre] && TAAL_OK.has(a.lang) && a.downloadAllowed !== false && Array.isArray(a.tracks))
  const isVersamel = a => /on-jesuspod/.test(a.id) || String(a.artist || '').trim().toLowerCase() === 'jesuspod'
  albums.sort((a, b) => (isVersamel(a) - isVersamel(b)) || a.id.localeCompare(b.id))
  const gesien = new Set(), uit = []
  for (const a of albums) {
    for (const t of a.tracks) {
      if (!t || !slak(t.id) || !isJpMp3(t.mp3)) continue
      if (net && !net.has(lysSleutel(a.id, t.id))) continue
      const naam = skoon(t.title, 120)
      if (!naam) continue
      const k = sleutelVan(naam) + '|' + (isVersamel(a) ? '' : sleutelVan(a.artist))
      const kTitel = sleutelVan(naam) + '|'
      if (gesien.has(k) || gesien.has(kTitel)) continue
      gesien.add(k); gesien.add(kTitel)
      uit.push({ id: `${a.id}__${t.id}`, album: a.id, albumTitel: skoon(a.title, 120), kunstenaar: skoon(a.artist, 80), titel: naam,
        styl: GENRE_STYL[a.genre], url: t.mp3, duur: Number(t.duration) || 0 })
    }
  }
  return uit
}

/* Die item wat die radio speel — dieselfde vorm as die invoerplek s'n. */
export function jpItem(s, m, url, cid, nou) {
  return { soort: 'gasLiedjie', naam: s.titel, url, duur: Math.max(1, Math.round(m.duurMs / 1000)), duurMs: m.duurMs,
    geskep: new Date(nou).toISOString(), bron: 'jesuspod', inhoud: cid, versameling: 'jesuspod', styl: s.styl, taal: 'en',
    kunstenaar: s.kunstenaar, album: s.albumTitel, krediet: KREDIET }
}

/* ── Een STAP (binne STAP_MS). `{ klaar, bygevoeg, bestaan, uitgesluit, wag, totaal }` ── */
export async function jesuspodStap(ctx) {
  const { db, berg, slot, klok, haal } = ctx
  const nou = klok()
  const st = (await db.leesDok('hoopRadioWerk', 'jesuspod').catch(() => null)) || {}
  const grens = ctx.sinkGrens ? ctx.sinkGrens(nou) : 0
  if (Number(st.geloop) >= grens && !st.besig) return { klaar: true, bygevoeg: 0, totaal: Number(st.totaal) || 0 }

  let kat
  try {
    const r = await haal(KATALOGUS, { headers: { Accept: 'application/json' } })
    if (!r.ok) throw new Error(`die katalogus gee ${r.status}`)
    kat = await r.json()
  } catch (e) {
    // Die musiek wat reeds hier is, speel voort; probeer môre weer.
    await slot.skryf([{ coll: 'hoopRadioWerk', id: 'jesuspod', data: { geloop: nou, besig: false, laasFout: String(e.message || e).slice(0, 160) } }])
    return { klaar: true, bygevoeg: 0, fout: String(e.message || e) }
  }
  const snitte = kiesSnitte(kat, 'jpNet' in ctx ? ctx.jpNet : ENGELS_STEL)
  const status = new Map((await db.lysDokke(JP_VERSAMELING, { grootte: 300, maks: 20000 })).map(d => [d.id, d]))
  const totaal = { bygevoeg: 0, bestaan: 0, uitgesluit: 0, wag: 0 }
  const begin = klok()
  let onderbreek = false
  for (const s of snitte) {
    const ou = status.get(s.id)
    if (ou && ['bygevoeg', 'bestaan', 'uitgesluit'].includes(ou.status)) continue
    if (klok() - begin > STAP_MS) { onderbreek = true; break }
    const p = pad(s.album, s.id.split('__')[1])
    try {
      const r = await haal(s.url)
      if (!r.ok) throw Object.assign(new Error(`JesusPOD gee ${r.status}`), { status: r.status })
      const grepe = Buffer.from(await r.arrayBuffer())
      if (grepe.length > MAKS_GROOTTE) { await merk(s, { status: 'uitgesluit', rede: 'te groot' }); totaal.uitgesluit++; continue }
      const m = meetKlank(grepe)
      if (!m.geldig) { await merk(s, { status: 'uitgesluit', rede: 'nie klank nie: ' + (m.rede || '') }); totaal.uitgesluit++; continue }
      const cid = createHash('sha256').update(grepe).digest('hex')
      const bestaan = await db.leesMetTyd(INHOUD_VERSAMELING, cid)
      if (bestaan) {
        const verw = bestaan.data.verwysings ? JSON.parse(bestaan.data.verwysings) : []
        if (!verw.includes(p)) verw.push(p)
        await slot.skryf([
          { coll: INHOUD_VERSAMELING, id: cid, data: { verwysings: JSON.stringify(verw.slice(-50)) }, tyd: bestaan.tyd },
          { coll: JP_VERSAMELING, id: s.id, data: { status: 'bestaan', inhoud: cid, tyd: klok() } },
        ])
        totaal.bestaan++
        continue
      }
      const op = await berg.opslaan(p, grepe, 'audio/mpeg')
      if (op.md5 && op.md5 !== createHash('md5').update(grepe).digest('base64')) throw new Error('die oplaai klop nie met die grepe nie')
      const itemId = 'jp_' + cid.slice(0, 24)
      await slot.skryf([
        { coll: INHOUD_VERSAMELING, id: cid, data: { item: itemId, verwysings: JSON.stringify([p]), tyd: klok() }, bestaanNie: true },
        { coll: JP_VERSAMELING, id: s.id, data: { status: 'bygevoeg', inhoud: cid, item: itemId, tyd: klok() } },
        { coll: 'hoopRadio', id: itemId, data: jpItem(s, m, op.url, cid, klok()), bestaanNie: true },
      ])
      totaal.bygevoeg++
    } catch (e) {
      if (e && e.slotVerloor) throw e
      const n = (Number(ou && ou.pogings) || 0) + 1
      await merk(s, n >= MAKS_POGINGS ? { status: 'uitgesluit', rede: `het ${n} keer misluk: ` + String(e.message || e).slice(0, 120) }
        : { status: 'wag', pogings: n, rede: String(e.message || e).slice(0, 120) })
      totaal.wag++
    }
  }
  async function merk(s, data) { await slot.skryf([{ coll: JP_VERSAMELING, id: s.id, data: { ...data, tyd: klok() } }]) }

  await slot.skryf([{ coll: 'hoopRadioWerk', id: 'jesuspod', data: {
    besig: onderbreek, ...(onderbreek ? {} : { geloop: nou }), katalogus: String(kat.updated || ''), totaal: snitte.length,
    laas: JSON.stringify({ ...totaal, tyd: nou }), laasFout: '' } }])
  return { klaar: !onderbreek, ...totaal, totaal: snitte.length }
}
