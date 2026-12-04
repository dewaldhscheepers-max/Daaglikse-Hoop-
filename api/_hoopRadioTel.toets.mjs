// node api/_hoopRadioTel.toets.mjs
//
// Hoop Radio se telling deur die EGTE eindpunt, met 'n vals Google agter fetch:
// net witlys-gebeurtenisse, net totale, die GET van die getalle net vir die admin.
import crypto from 'node:crypto'

const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 })
process.env.FIREBASE_PRIVATE_KEY = privateKey.export({ type: 'pkcs8', format: 'pem' })
process.env.FIREBASE_CLIENT_EMAIL = 'toets@voorbeeld.local'
process.env.FIREBASE_PROJECT_ID = 'toets-projek'
process.env.SORG_ADMIN_GEHEIM = 'toetsgeheim12345'

const skrywes = []
let skryfFout = false
const skerwe = {}   // pad → { veld: n }
globalThis.fetch = async (url, o = {}) => {
  url = String(url)
  if (url.startsWith('https://oauth2.googleapis.com/token')) return { ok: true, json: async () => ({ access_token: 'vals' }) }
  if (url.endsWith(':commit')) {
    if (skryfFout) return { ok: false, status: 503, json: async () => ({}) }
    const b = JSON.parse(o.body)
    for (const w of b.writes) {
      const pad = w.transform.document.split('/documents/')[1]
      for (const ft of w.transform.fieldTransforms) {
        skrywes.push({ pad, veld: ft.fieldPath, n: ft.increment.integerValue })
        skerwe[pad] = skerwe[pad] || {}
        skerwe[pad][ft.fieldPath] = (skerwe[pad][ft.fieldPath] || 0) + Number(ft.increment.integerValue)
      }
    }
    return { ok: true, json: async () => ({}) }
  }
  if (url.endsWith(':batchGet')) {
    const b = JSON.parse(o.body)
    return { ok: true, json: async () => b.documents.map(d => {
      const pad = d.split('/documents/')[1]
      const v = skerwe[pad]
      return v ? { found: { fields: Object.fromEntries(Object.entries(v).map(([k, n]) => [k, { integerValue: String(n) }])) } } : { missing: d }
    }) }
  }
  throw new Error('onverwagte fetch ' + url)
}

const { default: handler } = await import('./hoop-radio.mjs')

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d !== undefined ? JSON.stringify(d) : '') } }
async function roep(body, koppe = {}) {
  const res = { kode: 0, data: null, koppe: {}, status(k) { this.kode = k; return this }, json(d) { this.data = d; return this }, setHeader(k, v) { this.koppe[k] = v } }
  await handler({ method: 'POST', body, headers: koppe }, res)
  return res
}

{
  const r = await roep({ doen: 'tel', wat: 'oop' })
  eis('oop: 200 sonder geheim', r.kode === 200, r)
  eis('oop: een skryf op tellers/hoopRadio (of \'n skerf daarvan)', skrywes.length === 1 && /^tellers\/hoopRadio(_s\d)?$/.test(skrywes[0].pad) && skrywes[0].veld === 'oop', skrywes)
}
for (const wat of ['speel', 'luister5', 'luister15', 'luister60']) {
  const r = await roep({ doen: 'tel', wat })
  eis(`${wat}: getel`, r.kode === 200 && skrywes[skrywes.length - 1].veld === wat)
}
for (const wat of ['__proto__', 'constructor', 'luister30', 'naam', '', null, { a: 1 }, 'oop.x']) {
  const voor = skrywes.length
  const r = await roep({ doen: 'tel', wat })
  eis(`vreemd ${JSON.stringify(wat)}: 400, niks geskryf`, r.kode === 400 && skrywes.length === voor)
}
{
  const r = await roep(JSON.stringify({ doen: 'tel', wat: 'speel' }))
  eis('liggaam as string: werk ook', r.kode === 200)
}
{
  skryfFout = true
  const r = await roep({ doen: 'tel', wat: 'oop' })
  eis('Firestore af: 500, geen ontploffing', r.kode === 500)
  skryfFout = false
}
// Tien sessies wat oopmaak versprei oor skerwe, en die admin tel hulle almal op.
for (let i = 0; i < 40; i++) await roep({ doen: 'tel', wat: 'oop' })
eis('skrywes land op meer as een skerf', new Set(skrywes.filter(s => s.veld === 'oop').map(s => s.pad)).size > 1)
{
  const r = await roep({ doen: 'tellers' })
  eis('tellers sonder geheim: 401', r.kode === 401)
  const g = await roep({ doen: 'tellers' }, { 'x-sorg-geheim': 'toetsgeheim12345' })
  eis('tellers met geheim: al die skerwe opgetel', g.kode === 200 && g.data.tellers.oop === 41 && g.data.tellers.speel === 2 && g.data.tellers.luister60 === 1, g.data)
}
{
  const r = await roep({ doen: 'instellings', liedjiesTussen: 3 })
  eis('die admin-paaie bly toe', r.kode === 401)
}

console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
