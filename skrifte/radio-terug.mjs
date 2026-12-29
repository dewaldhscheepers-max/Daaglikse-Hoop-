// Hoop Radio TERUG ná "Sit alles aan" (29 Desember 2026). Dewald: "Verwyder
// ook die outomatiese verklaring dat toestemming vir alle programme sonder 'n
// einddatum gegee is. Gebruik slegs werklike toestemmingsrekords."
//   · die eksterne programme en die mengsel AF (die radio presies soos voorheen)
//   · elke rekord met die outomatiese bewys word uitgevee en die bron AF
//   · 'n rekord wat Dewald self aangeteken het, word nie aangeraak nie
//   · die plan word herbou (sonder bronne), en die live GET word nagegaan
// Daarna, net LEES: Back Porch Theology se toevoer en een klanklêer.
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}')
if (!sa.client_email) { console.log('Geen diensrekening nie — niks gedoen nie.'); process.exit(1) }
process.env.FIREBASE_CLIENT_EMAIL = sa.client_email
process.env.FIREBASE_PRIVATE_KEY = sa.private_key
process.env.FIREBASE_PROJECT_ID = sa.project_id || 'daaglikse-hoop'

const OUTO = 'Toestemming gegee — Dewald hou die skriftelike rekord'
const { laaiRadio } = await import('../api/hoop-radio.mjs')
const { nagLopie, soekToevoer, BRON_VERSAMELING, PLAN_VERSAMELING } = await import('../api/_radioEksterne.mjs')
const { db, berg } = await import('../api/_radioOpslag.mjs')
const { skryfDok } = await import('../api/_sorgFirestore.mjs')
const { BRONNE, BRON } = await import('../src/data/radioEksterne.js')
const { skoonInstellings } = await import('../src/data/hoopRadio.js')

const ou = (await db.leesDok('hoopRadio', '_instellings')) || {}
await skryfDok('hoopRadio', '_instellings', skoonInstellings({ ...ou, jesusPod: false, eksterne: false }))
console.log('Instellings: jesusPod=af eksterne=af')
let weg = 0, eg = 0
for (const b of BRONNE) {
  const d = (await db.leesDok(BRON_VERSAMELING, b.id)) || {}
  const r = d.regte ? JSON.parse(d.regte) : {}
  if (r.bewys === OUTO) { await skryfDok(BRON_VERSAMELING, b.id, { regte: '{}', aan: false, afgeskakel: false }); weg++ }
  else if (r.bewys) eg++
}
console.log(`Outomatiese rekords uitgevee: ${weg} · egte rekords onaangeraak: ${eg}`)
await db.skryfDok(PLAN_VERSAMELING, 'huidig', { vuil: true })
let l = { klaar: false }, n = 0
while (!l.klaar && n < 10) { n++; l = await nagLopie({ db, berg, haal: fetch, klok: Date.now, env: {}, ...(await laaiRadio()), laaiItems: laaiRadio, begrotingMs: 240e3, eienaar: 'gh-terug-' + Date.now(), stuurEpos: async () => {} }); if (l.besig) await new Promise(o => setTimeout(o, 30e3)) }
const p = await db.leesDok(PLAN_VERSAMELING, 'huidig')
const rye = p && p.plan ? JSON.parse(p.plan) : []
console.log(`Plan herbou: ${rye.filter(e => e.keuses && e.keuses.length).length} gleuwe met 'n episode (moet 0 wees)`)

await new Promise(o => setTimeout(o, 150e3))   // die rand se kas is 2 minute
const g = await (await fetch('https://www.dewaldscheepers.com/api/hoop-radio?x=' + Date.now())).json()
const u = (g.items || []).filter(i => i.soort === 'uitsending').length
console.log(`Live GET: ${u} uitsendings (moet 0 wees), instellings eksterne=${g.instellings && g.instellings.eksterne} jesusPod=${g.instellings && g.instellings.jesusPod}`)

console.log('\n── Back Porch Theology (net lees) ──')
const kyk = async (naam, url, kop = {}) => {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'HoopRadio/1.0 (+https://www.dewaldscheepers.com/radio)', ...kop }, redirect: 'follow' })
    const t = r.headers.get('content-type') || ''
    const lyf = /xml|rss|html|text/.test(t) ? await r.text() : ''
    console.log(`${naam}: ${r.status} ${t.split(';')[0]} · eindadres ${new URL(r.url).host}${new URL(r.url).pathname.slice(0, 60)} · server ${r.headers.get('server') || '?'}`)
    return { r, lyf }
  } catch (e) { console.log(`${naam}: FOUT ${e.message}`); return {} }
}
let apple = null
try { apple = await soekToevoer(fetch, BRON.back_porch.appleId); console.log('Apple se toevoer:', apple.toevoer, '·', apple.naam, '·', apple.uitgewer) } catch (e) { console.log('Apple:', e.message) }
const a = apple ? await kyk('Apple-toevoer', apple.toevoer) : {}
const k = await kyk('K-LOVE-blad', 'https://podcasts.klove.com/podcast?categoryID2=172')
for (const [naam, x] of [['Apple-toevoer', a], ['K-LOVE-blad', k]]) {
  if (!x.lyf) continue
  const items = (x.lyf.match(/<item[\s>]/g) || []).length
  const enc = (x.lyf.match(/<enclosure[^>]*url="([^"]+)"/) || [])[1]
  const rss = [...new Set((x.lyf.match(/https?:\/\/[^"'\s<>]*(?:rss|feed)[^"'\s<>]*/gi) || []))].slice(0, 6)
  console.log(`${naam}: ${items} <item>'s · eerste klanklêer ${enc ? new URL(enc).host : 'geen'} · toevoer-skakels op die blad: ${rss.join(' , ') || 'geen'}`)
  if (enc) await kyk(`${naam} se klanklêer (Range)`, enc.replace(/&amp;/g, '&'), { Range: 'bytes=0-1023' })
}
process.exit(weg >= 0 && u === 0 ? 0 : 1)
