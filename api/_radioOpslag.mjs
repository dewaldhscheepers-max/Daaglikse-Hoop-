/* Die egte Firestore en Storage vir `_radioEksterne.mjs`. Apart, sodat die
   toetse 'n vals weergawe kan insit en die werker self suiwer bly. */
import crypto from 'node:crypto'
import { lysDokke, leesDok, skryfDok, veeDok, kryToken, naVelde, PROJEK } from './_sorgFirestore.mjs'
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

export const db = { lysDokke, leesDok, skryfDok, veeDok, skep }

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
  return `https://firebasestorage.googleapis.com/v0/b/${EMMER}/o/${encodeURIComponent(pad)}?alt=media&token=${afTeken}`
}
