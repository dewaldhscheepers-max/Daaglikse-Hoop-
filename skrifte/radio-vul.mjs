// Hoop Radio: bou die plan NOU oor en meet die volgende agt dae se programme,
// in plaas van om te wag vir die nagtaak van 02:15. Eenmalig, 29 Desember 2026.
//   node skrifte/radio-vul.mjs     (in GitHub Actions, met FIREBASE_SERVICE_ACCOUNT)
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}')
if (!sa.client_email) { console.log('Geen diensrekening nie — niks gedoen nie.'); process.exit(1) }
process.env.FIREBASE_CLIENT_EMAIL = sa.client_email
process.env.FIREBASE_PRIVATE_KEY = sa.private_key
process.env.FIREBASE_PROJECT_ID = sa.project_id || 'daaglikse-hoop'

const { laaiRadio } = await import('../api/hoop-radio.mjs')
const { nagLopie } = await import('../api/_radioEksterne.mjs')
const { db, berg } = await import('../api/_radioOpslag.mjs')

await db.skryfDok('hoopRadioPlan', 'huidig', { vuil: true })   // die nuwe Woensdag-terugval moet in die plan kom
let n = 0, klaar = false
const tel = {}
while (!klaar && n < 60) {
  n++
  const r = await nagLopie({ db, berg, haal: fetch, klok: Date.now, env: {}, ...(await laaiRadio()), laaiItems: laaiRadio, begrotingMs: 240e3, eienaar: 'gh-vul-' + Date.now(), stuurEpos: async () => {} })
  for (const s of r.stappe || []) tel[s.soort] = (tel[s.soort] || 0) + 1
  klaar = r.klaar
  if (r.besig) await new Promise(o => setTimeout(o, 30e3))
}
console.log(`nagtaak: ${n} lopies, klaar=${klaar}, stappe ${JSON.stringify(tel)}`)
await new Promise(o => setTimeout(o, 150e3))   // die rand se kas (2 min)
const g = await (await fetch('https://www.dewaldscheepers.com/api/hoop-radio?x=' + Date.now())).json()
const f = t => new Date(t + 2 * 3600e3).toISOString().slice(0, 16).replace('T', ' ')
const ux = (g.items || []).filter(i => i.soort === 'uitsending').sort((a, b) => a.begin - b.begin)
for (const u of ux.filter(u => u.begin < Date.now() + 8 * 864e5)) console.log(`  ${f(u.begin)}  ${u.titel}`)
console.log(`Live GET: ${ux.length} uitsendings`)
process.exit(klaar ? 0 : 1)
