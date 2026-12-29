/* ── Hoop Radio se lys ──
 *
 *   GET  /api/hoop-radio  →  { items: [...], instellings: {...}, programme: [] }
 *        Geen geheim; die rand kas dit twee minute. Elke foon wat inskakel, lees
 *        dit EEN keer en bou self sy volgorde (src/data/hoopRadio.js).
 *
 *   POST /api/hoop-radio  (admin: x-sorg-geheim)
 *        { doen: 'voegBy', items: [{ soort, naam, url, duur?, program?, volgorde? }] }
 *          ('n `programdeel` dra die TEMA se naam in `program` en sy plek in `volgorde`)
 *        { doen: 'verwyder', id }
 *        { doen: 'wysig', id, styl?, naam?, kunstenaar?, album? }  — net 'n liedjie se etikette
 *          (die gasmusiek dra `kunstenaar` en `album` vir die krediet op die skerm)
 *        { doen: 'instellings', liedjiesTussen, jingleElke, programTyd, dhTye, gebedTye }
 *        { doen: 'tellers' }  → die radio se gebruik-getalle (admin)
 *
 *   POST /api/hoop-radio  { doen: 'tel', wat }   — OOP, geen geheim
 *        Tel een gebeurtenis uit `src/data/radioMeet.js` se witlys op
 *        `tellers/hoopRadio` (tien skerwe). Net totale, nooit per mens nie.
 *        In HIERDIE eindpunt en nie 'n nuwe een nie: elke funksie op Vercel
 *        kos iets, en die radio het reeds een.
 *
 *   Die GET stuur ook die laaste drie Daaglikse Hoop-NOTAS saam (soort
 *   'daaglikseHoop', met hulle SA-dag) — sien `haalNotas` hieronder.
 *
 * Dieselfde vorm as `reels-lys.mjs`: die bediener lees en skryf met die
 * diensrekening, dus is die `hoopRadio`-versameling TOE vir kliënte en hoef
 * niks in `firestore.rules` gepubliseer te word nie. Die lêers self lê in
 * Storage onder `audio/` (die admin laai op soos 'n stemnota), en `audio/`
 * word nooit deur die diensketter gekas nie — 'n radio speel in STUKKE
 * (Range), dieselfde les as die stemboodskap-speler.
 *
 * WITLYS na buite: net id, soort, naam, url en duur gaan oor die draad — en vir
 * 'n liedjie sy `styl`, en vir die gasmusiek `kunstenaar` en `album`.
 */
import geheim from './_geheim.js'
import skerwe from './_telSkerwe.js'
import { isMeetGebeurtenis } from '../src/data/radioMeet.js'
import { lysDokke, skryfDok, veeDok, kryToken, uitDok, PROJEK } from './_sorgFirestore.mjs'
import { SOORTE, STYLE, skoonInstellings, saDag } from '../src/data/hoopRadio.js'

const { wieMag } = geheim
const { skerfPad, alleSkerfPaaie, kiesSkerf, telOp: telSkerweOp } = skerwe
const VERSAMELING = 'hoopRadio'
const INSTELLINGS = '_instellings'
const MAKS_PER_KEER = 100

/* Net ons eie Storage-skakels. 'n Oop "voeg 'n url by" is 'n radio wat enige
   adres op die internet speel. */
export function isOnsSkakel(url) {
  try {
    const u = new URL(String(url))
    return u.protocol === 'https:' && u.hostname === 'firebasestorage.googleapis.com' && u.pathname.includes('/o/audio%2F')
  } catch { return false }
}

const skoonTeks = (t, n) => String(t || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
const IS_LIED = new Set(['liedjie', 'gasLiedjie'])

/* Die etikette van 'n liedjie: net 'n styl uit die witlys; die gasmusiek ook
   die kunstenaar en die album. Wat leeg is, word leeg gestoor (= afgehaal). */
export function liedEtikette(soort, rou) {
  const uit = {}
  if (!IS_LIED.has(soort) || !rou) return uit
  if ('styl' in rou) uit.styl = STYLE.includes(rou.styl) ? rou.styl : ''
  if (soort === 'gasLiedjie') {
    if ('kunstenaar' in rou) uit.kunstenaar = skoonTeks(rou.kunstenaar, 80)
    if ('album' in rou) uit.album = skoonTeks(rou.album, 80)
  }
  return uit
}

export function skoonItem(rou) {
  if (!rou || typeof rou !== 'object') return null
  const soort = String(rou.soort || '')
  if (!SOORTE.includes(soort)) return null
  if (!isOnsSkakel(rou.url)) return null
  const naam = String(rou.naam || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'Sonder naam'
  const duur = Number(rou.duur)
  const uit = { soort, naam, url: String(rou.url), duur: Number.isFinite(duur) && duur > 0 && duur < 6 * 3600 ? Math.round(duur) : 0 }
  Object.assign(uit, liedEtikette(soort, rou))
  if (soort === 'programdeel') {
    const program = String(rou.program || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)
    if (!program) return null          // 'n deel sonder 'n tema hoort nêrens nie
    const v = Math.round(Number(rou.volgorde))
    uit.program = program
    uit.volgorde = Number.isFinite(v) && v >= 0 && v < 100000 ? v : 0
  }
  return uit
}

function openbaar(d) {
  const o = { id: d.id, soort: d.soort, naam: d.naam || '', url: d.url, duur: Number(d.duur) || 0 }
  if (d.soort === 'programdeel') { o.program = String(d.program || ''); o.volgorde = Number(d.volgorde) || 0 }
  if (IS_LIED.has(d.soort) && STYLE.includes(d.styl)) o.styl = d.styl
  if (d.soort === 'gasLiedjie') {
    if (d.kunstenaar) o.kunstenaar = skoonTeks(d.kunstenaar, 80)
    if (d.album) o.album = skoonTeks(d.album, 80)
  }
  return o
}

/* ── Vandag se Daaglikse Hoop-boodskap (Dewald, 4 Desember 2026) ──
   Die laaste drie notas, as items met soort 'daaglikseHoop' en hulle SA-dag.
   Die FOON kies die een vir vandag (`vandagSeNota`), want "vandag" mag nie in
   die rand se kas vassit nie — en drie, want 'n nota wat vir MÔRE vooruit
   opgelaai is, mag vandag s'n nie verdring nie.

   `radioDuur` is die lengte wat die admin by die oplaai lees. Dit is 'n EIE
   veld en nie `lengthSeconds` nie: die stemboodskap-speler toets 'n vroeë
   `ended` teen daardie getal, en die radio mag nooit aan die speler raak nie.

   Misluk dit, speel die radio net sonder die boodskap — nooit 'n 503 nie. */
export function notaItem(nota) {
  if (!nota || !nota.id || !isOnsSkakel(nota.audioUrl)) return null
  const ms = Date.parse(String(nota.publishedAt || ''))
  if (!Number.isFinite(ms)) return null
  const duur = Number(nota.radioDuur)
  return {
    id: 'dh_' + nota.id, soort: 'daaglikseHoop',
    naam: String(nota.title || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'Daaglikse Hoop',
    url: String(nota.audioUrl),
    duur: Number.isFinite(duur) && duur > 0 && duur < 3 * 3600 ? Math.round(duur) : 0,
    dag: saDag(ms),
  }
}

async function haalNotas() {
  try {
    const token = await kryToken()
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJEK}/databases/(default)/documents/notes?orderBy=publishedAt%20desc&pageSize=3`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!r.ok) throw new Error('status ' + r.status)
    const d = await r.json()
    return (d.documents || [])
      .map(dok => notaItem({ id: String(dok.name || '').split('/').pop(), ...uitDok(dok) }))
      .filter(Boolean)
  } catch (e) {
    console.warn('[hoop-radio] kon die notas nie lees nie:', e.message)
    return []
  }
}

/* ── Die telling (Dewald, 4 Desember 2026) ──
   Dieselfde vorm as `api/reels-tel.mjs`: 'n atomiese `increment` op 'n
   TOEVALLIGE skerf, want 'oop' skryf by elke oopmaak en dit is bursty. */
const TEL_DOK = 'tellers/hoopRadio'
const WORTEL = `projects/${PROJEK}/databases/(default)/documents`

export async function telGebeurtenis(wat, { haal = fetch, token, skerf = Math.random() } = {}) {
  if (!isMeetGebeurtenis(wat)) throw new Error('onbekende gebeurtenis')
  const pad = skerfPad(kiesSkerf(skerf), TEL_DOK)
  const r = await haal(`https://firestore.googleapis.com/v1/${WORTEL}:commit`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: [{ transform: { document: `${WORTEL}/${pad}`, fieldTransforms: [{ fieldPath: wat, increment: { integerValue: '1' } }] } }] }),
  })
  if (!r.ok) throw new Error('commit ' + r.status)
}

async function leesTellers(token) {
  const r = await fetch(`https://firestore.googleapis.com/v1/${WORTEL}:batchGet`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ documents: alleSkerfPaaie(TEL_DOK).map(p => `${WORTEL}/${p}`) }),
  })
  if (!r.ok) throw new Error('batchGet ' + r.status)
  const uit = await r.json()
  return telSkerweOp((Array.isArray(uit) ? uit : []).map(ry => ry && ry.found).filter(Boolean))
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [dokke, notas] = await Promise.all([lysDokke(VERSAMELING, { grootte: 300, maks: 3000 }), haalNotas()])
      const ins = dokke.find(d => d.id === INSTELLINGS) || {}
      const items = dokke
        .filter(d => d.id !== INSTELLINGS && SOORTE.includes(d.soort) && isOnsSkakel(d.url))
        .sort((a, b) => String(a.geskep || '').localeCompare(String(b.geskep || '')))
        .map(openbaar)
        .concat(notas)
      res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=600')
      // Die programme word op die FOON uit die items gebou (programmeVanDag),
      // want "vandag" mag nie twee minute lank in die rand se kas vassit nie.
      return res.status(200).json({ items, instellings: skoonInstellings(ins), programme: [] })
    } catch (e) {
      console.warn('[hoop-radio] kon nie lees nie:', e.message)
      res.setHeader('Cache-Control', 'no-store')
      return res.status(503).json({ fout: 'Kon nie die radio se lys lees nie' })
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ fout: 'Net GET of POST' })
  }
  let b = req.body || {}
  if (typeof b === 'string') { try { b = JSON.parse(b) } catch { b = {} } }

  /* Die enigste OOP pad: 'n foon tel sy eie sessie. `isMeetGebeurtenis` is 'n
     witlys, dus beland nooit 'n string uit die liggaam as 'n veldnaam nie. 'n
     Telling wat misluk, breek niks vir die luisteraar nie. */
  if (b.doen === 'tel') {
    res.setHeader('Cache-Control', 'no-store')
    if (!isMeetGebeurtenis(b.wat)) return res.status(400).json({ fout: 'onbekende gebeurtenis' })
    try {
      await telGebeurtenis(b.wat, { token: await kryToken() })
      return res.status(200).json({ ok: true })
    } catch (e) {
      console.warn('[hoop-radio] kon nie tel nie:', e.message)
      return res.status(500).json({ fout: 'kon nie tel nie' })
    }
  }

  if (wieMag(req) !== 'admin') return res.status(401).json({ fout: 'Nee' })

  res.setHeader('Cache-Control', 'no-store')
  try {
    if (b.doen === 'voegBy') {
      const rou = Array.isArray(b.items) ? b.items.slice(0, MAKS_PER_KEER) : []
      const skoon = rou.map(skoonItem)
      const goed = skoon.filter(Boolean)
      const nou = new Date().toISOString()
      const bygevoeg = []
      for (const it of goed) {
        const id = `${it.soort}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
        await skryfDok(VERSAMELING, id, { ...it, geskep: nou })
        bygevoeg.push({ id, ...it })
      }
      return res.status(200).json({ bygevoeg, geweier: skoon.length - goed.length })
    }
    if (b.doen === 'verwyder') {
      const id = String(b.id || '')
      if (!id || id === INSTELLINGS || /[\/]/.test(id)) return res.status(400).json({ fout: 'Watter item?' })
      await veeDok(VERSAMELING, id)
      return res.status(200).json({ ok: true })
    }
    if (b.doen === 'wysig') {
      const id = String(b.id || '')
      if (!id || id === INSTELLINGS || /[\/]/.test(id)) return res.status(400).json({ fout: 'Watter item?' })
      const dokke = await lysDokke(VERSAMELING, { grootte: 300, maks: 3000 })
      const d = dokke.find(x => x.id === id)
      if (!d) return res.status(404).json({ fout: 'Daardie item bestaan nie meer nie' })
      const veld = liedEtikette(d.soort, b)
      if ('naam' in b) { const n = skoonTeks(b.naam, 120); if (n) veld.naam = n }
      if (!Object.keys(veld).length) return res.status(400).json({ fout: 'Niks om te verander nie' })
      await skryfDok(VERSAMELING, id, veld)
      return res.status(200).json({ item: openbaar({ ...d, ...veld }) })
    }
    if (b.doen === 'instellings') {
      /* Saamgesmelt met wat REEDS gestoor is: 'n ouer admin (of 'n blok wat net
         die tye stuur) mag nooit die gekose musiekmengsel terugstel nie. */
      const dokke = await lysDokke(VERSAMELING, { grootte: 300, maks: 3000 })
      const bestaan = dokke.find(d => d.id === INSTELLINGS) || {}
      const { doen, ...nuut } = b
      const ins = skoonInstellings({ ...bestaan, ...nuut })
      await skryfDok(VERSAMELING, INSTELLINGS, ins)
      return res.status(200).json({ instellings: ins })
    }
    if (b.doen === 'tellers') {
      return res.status(200).json({ tellers: await leesTellers(await kryToken()) })
    }
    if (b.doen === 'lees') {
      // Die admin se eie lys: sonder die rand-kas, sodat 'n oplaai dadelik wys.
      const [dokke, notas] = await Promise.all([lysDokke(VERSAMELING, { grootte: 300, maks: 3000 }), haalNotas()])
      const ins = dokke.find(d => d.id === INSTELLINGS) || {}
      return res.status(200).json({
        items: dokke.filter(d => d.id !== INSTELLINGS).map(openbaar).concat(notas),
        instellings: skoonInstellings(ins),
      })
    }
    return res.status(400).json({ fout: 'Onbekende opdrag' })
  } catch (e) {
    console.warn('[hoop-radio] skryf misluk:', e.message)
    return res.status(500).json({ fout: e.message })
  }
}

