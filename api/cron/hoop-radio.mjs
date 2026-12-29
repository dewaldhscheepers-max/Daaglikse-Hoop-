/* ── Hoop Radio se NAGTAAK, deur die cron (Dewald, 29 Desember 2026) ──
 *
 * vercel.json roep dit twee keer per nag:
 *   15 0 * * *  (02:15 SA)  die gewone lopie
 *   15 3 * * *  (05:15 SA)  'n herstel-lopie: is alles reeds klaar, kos dit
 *                           een slot-lees en een stap-keuse; was die eerste een
 *                           onderbreek, gaan dit voort waar hy gestop het.
 * Vercel probeer 'n mislukte cron NIE weer nie, dus is die tweede lopie die
 * herprobeerslag, en elke bron dra sy eie toenemende wagtyd.
 *
 * Net CRON_SECRET (Vercel stuur dit self as `Authorization: Bearer …`) of die
 * admin se geheim mag dit begin. Daar is geen ander deur in nie.
 *
 * Is die werk nie binne die begroting klaar nie, roep die eindpunt HOMSELF
 * weer aan (`?ketting=n`, hoogstens 30 skakels) en antwoord. Elke skakel neem
 * die slot oor sodra die vorige een los is; misluk 'n skakel, gaan die
 * herstel-lopie voort, en die laaste geldige plan bly intussen speel. */
import geheim from '../_geheim.js'
import { nagLopie } from '../_radioEksterne.mjs'
import { db, berg } from '../_radioOpslag.mjs'
import { laaiRadio } from '../hoop-radio.mjs'

const MAKS_KETTING = 30
const BEGROTING_MS = 230e3

async function stuurEpos({ onderwerp, teks }) {
  if (!process.env.RESEND_API_KEY) return
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: 'Hoop Radio <noreply@dewaldscheepers.com>', to: ['info@dewaldscheepers.com'], subject: onderwerp, text: teks }),
  })
  if (!r.ok) throw new Error(`Resend ${r.status}`)
}

export function volgendeSkakel(req, ketting) {
  const gasheer = process.env.VERCEL_PROJECT_PRODUCTION_URL || (req.headers && req.headers.host) || ''
  if (!/^[a-z0-9.-]+$/i.test(gasheer)) return null
  return `https://${gasheer}/api/cron/hoop-radio?ketting=${ketting}`
}

export default async function handler(req, res, deps = {}) {
  res.setHeader('Cache-Control', 'no-store')
  const wie = geheim.wieMag(req)
  if (wie !== 'cron' && wie !== 'admin') return res.status(401).json({ fout: 'Nee' })
  const ketting = Math.max(0, Math.min(MAKS_KETTING, Number(req.query && req.query.ketting) || 0))
  let r
  try {
    r = await nagLopie({
      db: deps.db || db, berg: deps.berg || berg, haal: deps.haal || fetch, klok: deps.klok || Date.now, env: process.env,
      ...(await (deps.laaiRadio || laaiRadio)()), laaiItems: deps.laaiRadio || laaiRadio,
      begrotingMs: deps.begrotingMs || BEGROTING_MS, stuurEpos: deps.stuurEpos || stuurEpos,
    })
  } catch (e) {
    console.warn('[cron/hoop-radio]', e.message)
    return res.status(500).json({ fout: e.message })
  }
  let volgende = null
  if (r.werkOor && ketting < MAKS_KETTING) {
    volgende = volgendeSkakel(req, ketting + 1)
    if (volgende) {
      // Vuur en vergeet: die volgende skakel loop in sy eie funksie.
      const stop = new AbortController()
      const t = setTimeout(() => stop.abort(), 4000)
      try {
        await (deps.haal || fetch)(volgende, { headers: { Authorization: `Bearer ${process.env.CRON_SECRET || ''}` }, redirect: 'manual', signal: stop.signal })
      } catch { /* 'n afgebreekte wag is die bedoeling */ }
      clearTimeout(t)
    }
  }
  return res.status(200).json({ klaar: r.klaar, stappe: r.stappe.length, rede: r.rede || '', ketting, volgende: !!volgende, soorte: r.stappe.map(s => s.soort) })
}
