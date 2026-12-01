const { magAdminDing } = require('./_geheim.js')
const crypto = require('crypto')
const { haalEnOntleed } = require('./_eposLys')
const { stuurBondel } = require('./_eposStuur')
const { haalAfgemeld } = require('./_eposAfmeld')

async function getAccessToken() {
  const now    = Math.floor(Date.now() / 1000)
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url')
  const claim  = Buffer.from(JSON.stringify({
    iss: process.env.FIREBASE_CLIENT_EMAIL,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now, exp: now + 3600,
  })).toString('base64url')
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
  const sign = crypto.createSign('RSA-SHA256')
  sign.update(`${header}.${claim}`)
  const sig = sign.sign(privateKey, 'base64url')
  const jwt = `${header}.${claim}.${sig}`
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${jwt}`,
  })
  const data = await r.json()
  if (!data.access_token) throw new Error('No token')
  return data.access_token
}

async function fsWrite(projectId, token, path, fields) {
  await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${path}`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
    }
  )
}

async function runQuery(projectId, token, structuredQuery) {
  const r = await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ structuredQuery }),
    }
  )
  if (!r.ok) return []
  return r.json()
}

async function getAllEmails(projectId, token) {
  const emails = []
  let pageToken = ''
  do {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/emailList?pageSize=300${pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : ''}`
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    if (!r.ok) break
    const data = await r.json()
    if (data.documents) {
      for (const doc of data.documents) {
        const email = doc.fields?.email?.stringValue
        if (email) emails.push(email.toLowerCase().trim())
      }
    }
    pageToken = data.nextPageToken || ''
  } while (pageToken)
  return [...new Set(emails)]
}

async function getActiveCampaign(projectId, token) {
  const results = await runQuery(projectId, token, {
    from: [{ collectionId: 'emailCampaigns' }],
    where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'active' } } },
    limit: 1,
  })
  const doc = results.find(r => r.document)?.document
  if (!doc) return null
  const f  = doc.fields || {}
  return {
    id:            doc.name.split('/').pop(),
    subject:       f.subject?.stringValue || '',
    sentCount:     parseInt(f.sentCount?.integerValue || 0),
    total:         parseInt(f.total?.integerValue || 0),
    pendingEmails: (f.pendingEmails?.arrayValue?.values || []).map(v => v.stringValue).filter(Boolean),
  }
}

/* Die sjabloon en die opmaak (vet opskrifte, skakels as knoppies) staan EEN
   keer, in src/data/eposOpmaak.js — ook vir die admin se voorskou. Hierdie
   lêer is CommonJS, dus 'n dinamiese invoer. */
async function buildHtml(body) {
  const { bouEposHtml } = await import('../src/data/eposOpmaak.js')
  return bouEposHtml(body)
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Not Allowed')
  /* Hierdie eindpunt stuur e-pos aan Dewald se HELE inskrywerslys. Die slot
     was `pin !== '2025'`, en daardie string het in die openbare bondel
     gestaan — dieselfde fout as die ou `?secret=` op die kennisgewings.
     Enigiemand wat die leer oopgemaak het, kon in sy naam aan almal skryf. */
  if (!magAdminDing(req)) return res.status(403).send('Forbidden')
  const { subject, body } = req.body || {}
  if (!subject?.trim() || !body?.trim()) return res.status(400).json({ error: 'Onderwerp en boodskap is verpligtend' })

  const projectId = process.env.FIREBASE_PROJECT_ID || 'daaglikse-hoop'
  let token
  try { token = await getAccessToken() } catch (e) {
    return res.status(500).json({ error: 'Auth misluk: ' + e.message })
  }

  const existing = await getActiveCampaign(projectId, token)
  if (existing) return res.status(400).json({ error: 'Aktiewe kampanje loop reeds', campaign: existing })

  const lys = await haalEnOntleed(projectId, token)
  const emails = lys.adresse
  if (emails.length === 0) return res.status(400).json({ error: 'Geen inskrywers nie. Voer eers die lys in.' })

  /* Wie op die afmeld-knoppie gedruk het. Kan dit nie gelees word nie,
     stuur ons NIKS — sien _eposAfmeld.js. */
  let afgemeld
  try { afgemeld = await haalAfgemeld(projectId, token) } catch (e) {
    return res.status(500).json({ error: e.message })
  }
  const html = await buildHtml(body)
  let sentCount = 0
  let failedCount = 0
  const mislukteBondels = []

  /* Die bondel-lus sit nou in _eposStuur.js. Weier Resend 'n bondel, word
     daardie honderd een vir een oorgestuur in plaas van almal saam afgeskryf
     -- sien die nota daar. */
  const slegteAdresse = []
  for (let i = 0; i < emails.length; i += 100) {
    const uitslag = await stuurBondel({
      sleutel:    process.env.RESEND_API_KEY,
      adresse:    emails.slice(i, i + 100),
      van:        'Daaglikse Hoop <info@dewaldscheepers.com>',
      antwoordNa: 'info@dewaldscheepers.com',
      onderwerp:  subject.trim(),
      html,
      afgemeld,
    })
    sentCount   += uitslag.gestuur
    failedCount += uitslag.misluk
    for (const s of uitslag.slegtes) {
      slegteAdresse.push(s)
      if (mislukteBondels.length < 20) mislukteBondels.push(`${s.adres}: ${s.rede}`)
    }
  }

  const campaignId = `campaign_${Date.now()}`
  await fsWrite(projectId, token, `emailCampaigns/${campaignId}`, {
    subject:       { stringValue: subject.trim() },
    body:          { stringValue: body.trim() },
    status:        { stringValue: 'completed' },
    total:         { integerValue: String(emails.length) },
    sentCount:     { integerValue: String(sentCount) },
    failedCount:   { integerValue: String(failedCount) },
    lysTotaal:     { integerValue: String(lys.totaal) },
    lysUitgesluit: { integerValue: String(lys.uitgesluit) },
    pendingEmails: { arrayValue: { values: [] } },
    /* Wie geweier is, en waarom -- anders is 'n mislukking net 'n getal. */
    slegteAdresse: { arrayValue: { values: slegteAdresse.slice(0, 200).map(s => ({ stringValue: `${s.adres} — ${s.rede}` })) } },
    createdAt:     { timestampValue: new Date().toISOString() },
    completedAt:   { timestampValue: new Date().toISOString() },
  })

  return res.json({
    ok:        true,
    campaignId,
    total:     emails.length,
    sentCount,
    failedCount,
    slegteAdresse: slegteAdresse.slice(0, 50),
    remaining: 0,
    // Waar die verskil tussen die rou lys en die gestuurde lys vandaan kom.
    lys: {
      totaal:     lys.totaal,
      aktief:     lys.aktief,
      uitgesluit: lys.uitgesluit,
      duplikate:  lys.duplikate,
      ongeldig:   lys.ongeldig,
      sonderVeld: lys.sonderVeld,
    },
    foute: mislukteBondels.slice(0, 5),
  })
}
