/* Die egte Firestore en Storage vir `_radioEksterne.mjs`. Apart, sodat die
   toetse 'n vals weergawe kan insit en die werker self suiwer bly. */
import crypto from 'node:crypto'
import { lysDokke, leesDok, skryfDok, veeDok, kryToken, naVelde, uitDok, PROJEK } from './_sorgFirestore.mjs'
import { EMMER } from './_radioEksterne.mjs'

const BASIS = `https://firestore.googleapis.com/v1/projects/${PROJEK}/databases/(default)/documents`

/* Skep-met-'n-naam: `true` as ONS dit geskep het, `false` by 'n 409. Dieselfde
   vorm as api/_dagslot.js — die besluit gebeur by Google, nie hier nie. */
async function skep(versameling, id, data) {
  const token = await kryToken()
  const r = await fetch(`${BASIS}/${versameling}?documentId=${encodeURIComponent(id)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: naVelde(data) }),
  })
  if (r.status === 409) return false
  if (!r.ok) throw new Error(`slot: ${r.status}`)
  return true
}

/* Lees 'n dokument MET sy `updateTime` — die slot se voorwaarde. */
async function leesMetTyd(versameling, id) {
  const token = await kryToken()
  const r = await fetch(`${BASIS}/${versameling}/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${token}` } })
  if (r.status === 404) return null
  if (!r.ok) throw new Error(`lees ${r.status}`)
  const dok = await r.json()
  return { data: uitDok(dok), tyd: dok.updateTime }
}

/* EEN atomiese commit: alles of niks. Elke skryf is 'n samesmelting (net die
   velde wat gegee is), met 'n voorwaarde as `tyd` (die dokument mag sedert ons
   dit gelees het nie verander het nie) of `bestaanNie` gegee is.
   Gee { ok, tye } — `ok: false` as 'n voorwaarde nie meer geld nie. */
export function commitLyf(skrywes) {
  return {
    writes: skrywes.map(w => {
      const naam = `projects/${PROJEK}/databases/(default)/documents/${w.coll}/${w.id}`
      const uit = { update: { name: naam, fields: naVelde(w.data) }, updateMask: { fieldPaths: Object.keys(w.data).map(k => /^[A-Za-z_][A-Za-z_0-9]*$/.test(k) ? k : '`' + k + '`') } }
      if (w.tyd) uit.currentDocument = { updateTime: w.tyd }
      else if (w.bestaanNie) uit.currentDocument = { exists: false }
      return uit
    }),
  }
}
async function commit(skrywes) {
  const token = await kryToken()
  const r = await fetch(`${BASIS}:commit`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commitLyf(skrywes)),
  })
  if (r.status === 400 || r.status === 404 || r.status === 409) {
    const d = await r.json().catch(() => ({}))
    const st = (d.error && d.error.status) || ''
    if (st === 'FAILED_PRECONDITION' || st === 'ABORTED' || st === 'NOT_FOUND' || st === 'ALREADY_EXISTS') return { ok: false, tye: [] }
    throw new Error(`commit ${r.status}: ${(d.error && d.error.message) || ''}`.slice(0, 200))
  }
  if (!r.ok) throw new Error(`commit ${r.status}`)
  const d = await r.json()
  return { ok: true, tye: (d.writeResults || []).map(w => w.updateTime || d.commitTime) }
}

export const db = { lysDokke, leesDok, skryfDok, veeDok, skep, leesMetTyd, commit }

/* Storage het 'n EIE token nodig: die Firestore-token se omvang is net datastore. */
let _st = { tot: 0, waarde: null }
async function storageToken() {
  if (_st.waarde && Date.now() < _st.tot) return _st.waarde
  const nou = Math.floor(Date.now() / 1000)
  const kop = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url')
  const eis = Buffer.from(JSON.stringify({
    iss: process.env.FIREBASE_CLIENT_EMAIL, scope: 'https://www.googleapis.com/auth/devstorage.read_write',
    aud: 'https://oauth2.googleapis.com/token', iat: nou, exp: nou + 3600,
  })).toString('base64url')
  const sleutel = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
  if (!sleutel || !process.env.FIREBASE_CLIENT_EMAIL) throw new Error('die diensrekening is nie opgestel nie')
  const teken = crypto.createSign('RSA-SHA256'); teken.update(`${kop}.${eis}`)
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${kop}.${eis}.${teken.sign(sleutel, 'base64url')}`,
  })
  const d = await r.json().catch(() => ({}))
  if (!r.ok || !d.access_token) throw new Error('kon nie by Storage aanmeld nie')
  _st = { waarde: d.access_token, tot: Date.now() + 50 * 60 * 1000 }
  return _st.waarde
}

/* Laai op onder `pad` (altyd onder audio/, dus kas die diensketter dit nooit)
   en gee die aflaai-skakel terug. Die aflaai-teken moet in die objek se eie
   metadata staan, anders gee elke speel 'n 403 — sien api/kinder-upload.js. */
export async function opslaan(pad, grepe, tipe) {
  if (!/^audio\/radio_ep_[A-Za-z0-9_]+\.(mp3|m4a)$/.test(pad)) throw new Error('verkeerde pad')
  return (await laaiOp(pad, grepe, tipe)).url
}
async function laaiOp(pad, grepe, tipe) {
  const token = await storageToken()
  const afTeken = crypto.randomUUID()
  const grens = 'grens-' + crypto.randomBytes(12).toString('hex')
  const meta = { name: pad, contentType: tipe, cacheControl: 'public, max-age=31536000, immutable', metadata: { firebaseStorageDownloadTokens: afTeken } }
  const lyf = Buffer.concat([
    Buffer.from(`--${grens}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${grens}\r\nContent-Type: ${tipe}\r\n\r\n`),
    grepe, Buffer.from(`\r\n--${grens}--`),
  ])
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${EMMER}/o?uploadType=multipart`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': `multipart/related; boundary=${grens}` }, body: lyf,
  })
  if (!r.ok) throw new Error(`Storage gee ${r.status}`)
  const o = await r.json().catch(() => ({}))
  return { url: aflaaiUrl(pad, afTeken), md5: o.md5Hash || '' }
}

export const aflaaiUrl = (pad, teken) => `https://firebasestorage.googleapis.com/v0/b/${EMMER}/o/${encodeURIComponent(pad)}?alt=media&token=${teken}`
const OBJ = pad => `https://storage.googleapis.com/storage/v1/b/${EMMER}/o/${encodeURIComponent(pad)}`
const magPad = pad => /^audio\/(radio_ep_[A-Za-z0-9_]+\.(mp3|m4a)|inkomend\/.+|jesuspod\/.+)$/.test(String(pad || '')) && !String(pad).includes('..')

/* Die Storage wat die nagtaak gebruik. Net onder audio/ — die diensketter kas
   daar nooit iets nie — en net die eie kopieë of die invoerplek. */
export const berg = {
  async opslaan(pad, grepe, tipe) {
    if (!/^audio\/(radio_ep_[A-Za-z0-9_]+\.(mp3|m4a)|jesuspod\/[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9._-]*\.mp3)$/.test(pad) || pad.includes('..')) throw new Error('verkeerde pad')
    return laaiOp(pad, grepe, tipe)
  },
  async haal(pad) {
    if (!magPad(pad)) throw new Error('verkeerde pad')
    const r = await fetch(OBJ(pad) + '?alt=media', { headers: { Authorization: `Bearer ${await storageToken()}` } })
    if (!r.ok) throw Object.assign(new Error(`Storage gee ${r.status}`), { status: r.status })
    return Buffer.from(await r.arrayBuffer())
  },
  async verwyder(pad) {
    if (!/^audio\/radio_ep_[A-Za-z0-9_]+\.(mp3|m4a)$/.test(pad)) throw new Error('verkeerde pad')
    const r = await fetch(OBJ(pad), { method: 'DELETE', headers: { Authorization: `Bearer ${await storageToken()}` } })
    if (!r.ok && r.status !== 404) throw new Error(`Storage gee ${r.status}`)
  },
  /* Een bladsy van die invoerplek (hoogstens 100 lêers). */
  async lys(voorvoegsel, bladsy = '') {
    if (!/^audio\/inkomend\//.test(voorvoegsel)) throw new Error('verkeerde pad')
    const q = new URLSearchParams({ prefix: voorvoegsel, maxResults: '100', fields: 'items(name,size,md5Hash,contentType,metadata,generation),nextPageToken' })
    if (bladsy) q.set('pageToken', bladsy)
    const r = await fetch(`https://storage.googleapis.com/storage/v1/b/${EMMER}/o?${q}`, { headers: { Authorization: `Bearer ${await storageToken()}` } })
    if (!r.ok) throw new Error(`Storage-lys gee ${r.status}`)
    const d = await r.json()
    return { lêers: (d.items || []).map(o => ({ pad: o.name, grootte: Number(o.size) || 0, md5: o.md5Hash || '', tipe: o.contentType || '', teken: ((o.metadata || {}).firebaseStorageDownloadTokens || '').split(',')[0] })), volgende: d.nextPageToken || '' }
  },
  /* 'n Lêer wat deur die konsole of gsutil gelaai is, het dalk geen aflaai-teken
     nie. Gee hom een (en die jaar-kas), en gee die skakel terug. */
  async maakSpeelbaar(pad, teken) {
    if (!/^audio\/inkomend\//.test(pad)) throw new Error('verkeerde pad')
    let t = teken
    if (!t) {
      t = crypto.randomUUID()
      const r = await fetch(OBJ(pad), { method: 'PATCH', headers: { Authorization: `Bearer ${await storageToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ cacheControl: 'public, max-age=31536000, immutable', metadata: { firebaseStorageDownloadTokens: t } }) })
      if (!r.ok) throw new Error(`Storage gee ${r.status}`)
    }
    return aflaaiUrl(pad, t)
  },
}
