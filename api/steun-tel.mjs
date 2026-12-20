/* ── Die skenk-blad se telling ──
 *
 *   POST /api/steun-tel { doen: 'tel', wat }   — OOP, geen geheim. `wat` uit
 *        die witlys in src/data/steunMeet.js; nooit 'n veldnaam uit die liggaam.
 *   POST /api/steun-tel { doen: 'tellers' }    — admin: die getalle.
 *
 * Dieselfde vorm as die radio se telling (api/hoop-radio.mjs): 'n atomiese
 * `increment` op 'n TOEVALLIGE skerf van `tellers/steun`. Net totale. */
import geheim from './_geheim.js'
import skerwe from './_telSkerwe.js'
import { kryToken, PROJEK } from './_sorgFirestore.mjs'
import { isSteunGebeurtenis } from '../src/data/steunMeet.js'

const { wieMag } = geheim
const { skerfPad, alleSkerfPaaie, kiesSkerf, telOp } = skerwe
const TEL_DOK = 'tellers/steun'
const WORTEL = `projects/${PROJEK}/databases/(default)/documents`

export async function telGebeurtenis(wat, { haal = fetch, token, skerf = Math.random() } = {}) {
  if (!isSteunGebeurtenis(wat)) throw new Error('onbekende gebeurtenis')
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
  return telOp((Array.isArray(uit) ? uit : []).map(ry => ry && ry.found).filter(Boolean))
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ fout: 'Net POST' })
  }
  let b = req.body || {}
  if (typeof b === 'string') { try { b = JSON.parse(b) } catch { b = {} } }

  if (b.doen === 'tel') {
    if (!isSteunGebeurtenis(b.wat)) return res.status(400).json({ fout: 'onbekende gebeurtenis' })
    try {
      await telGebeurtenis(b.wat, { token: await kryToken() })
      return res.status(200).json({ ok: true })
    } catch (e) {
      console.warn('[steun-tel] kon nie tel nie:', e.message)
      return res.status(500).json({ fout: 'kon nie tel nie' })
    }
  }

  if (wieMag(req) !== 'admin') return res.status(401).json({ fout: 'Nee' })
  if (b.doen === 'tellers') {
    try { return res.status(200).json({ tellers: await leesTellers(await kryToken()) }) }
    catch (e) { return res.status(500).json({ fout: e.message }) }
  }
  return res.status(400).json({ fout: 'Onbekende opdrag' })
}
