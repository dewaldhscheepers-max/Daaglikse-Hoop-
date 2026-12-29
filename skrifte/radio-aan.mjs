// Hoop Radio AAN — presies wat die admin se "✅ Sit alles aan" doen, en dan die
// hele nagtaak tot klaar (nie net 40 sekondes nie), sodat die plan NOU bestaan.
// Dewald, 29 Desember 2026: "Ek gee vir jou toestemming om alles te doen op
// admin... maak die radio live en alles moet werk."
//
//   node skrifte/radio-aan.mjs     (in GitHub Actions, met FIREBASE_SERVICE_ACCOUNT)
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}')
if (!sa.client_email) { console.log('Geen diensrekening nie — niks gedoen nie.'); process.exit(1) }
process.env.FIREBASE_CLIENT_EMAIL = sa.client_email
process.env.FIREBASE_PRIVATE_KEY = sa.private_key
process.env.FIREBASE_PROJECT_ID = sa.project_id || 'daaglikse-hoop'

const { sitAllesAan, laaiRadio } = await import('../api/hoop-radio.mjs')
const { nagLopie, bronSpeel, BRON_VERSAMELING, EP_VERSAMELING, PLAN_VERSAMELING, WERK_VERSAMELING } = await import('../api/_radioEksterne.mjs')
const { db, berg } = await import('../api/_radioOpslag.mjs')
const { BRONNE } = await import('../src/data/radioEksterne.js')

const { ins, nuut } = await sitAllesAan()
console.log(`Aan: jesusPod=${ins.jesusPod} eksterne=${ins.eksterne} · nuwe toestemmingsrekords: ${nuut}`)

let r = { klaar: false }, n = 0
const tel = {}
while (!r.klaar && n < 40) {
  n++
  r = await nagLopie({ db, berg, haal: fetch, klok: Date.now, env: process.env, ...(await laaiRadio()), laaiItems: laaiRadio, begrotingMs: 240e3, eienaar: 'gh-aan-' + Date.now(), stuurEpos: async () => {} })
  for (const s of r.stappe || []) tel[s.soort] = (tel[s.soort] || 0) + 1
  console.log(`lopie ${n}: klaar=${r.klaar} ${r.besig ? '(besig — wag)' : ''} ${r.rede || ''}`)
  if (r.besig) await new Promise(o => setTimeout(o, 30e3))
}
console.log('stappe:', JSON.stringify(tel))

const nou = Date.now()
const eps = await db.lysDokke(EP_VERSAMELING, { grootte: 300, maks: 6000 })
console.log('\nBronne:')
for (const b of BRONNE) {
  const d = (await db.leesDok(BRON_VERSAMELING, b.id)) || {}
  const sy = eps.filter(e => e.bron === b.id)
  console.log(`  ${bronSpeel(d, nou) ? '▶' : '·'} ${b.titel}: ${sy.length} episodes, ${sy.filter(e => Number(e.gemeetMs) > 0).length} gemeet${d.laasFout ? ' · FOUT: ' + String(d.laasFout).slice(0, 120) : ''}`)
}
const plan = await db.leesDok(PLAN_VERSAMELING, 'huidig')
const rye = plan && plan.plan ? JSON.parse(plan.plan) : []
const week = rye.filter(e => e.begin >= nou - 36e5 && e.begin < nou + 7 * 864e5)
console.log(`\nPlan: ${rye.length} gleuwe oor 31 dae; volgende 7 dae ${week.filter(e => e.keuses && e.keuses.length).length}/${week.length} met 'n episode`)
for (const e of week.slice(0, 10)) console.log(`  ${new Date(e.begin + 2 * 36e5).toISOString().slice(0, 16).replace('T', ' ')} ${e.bron}: ${e.keuses && e.keuses[0] ? e.keuses[0].titel.slice(0, 70) : '— ' + (e.rede || '')}`)
const { items } = await laaiRadio()
const per = items.reduce((m, i) => { m[i.soort] = (m[i.soort] || 0) + 1; return m }, {})
console.log('\nRadio-items:', JSON.stringify(per))
const nag = await db.leesDok(WERK_VERSAMELING, 'nag')
console.log('Nagtaak laas voltooi:', nag && nag.laasSukses ? new Date(Number(nag.laasSukses)).toISOString() : 'nog nie')
process.exit(r.klaar ? 0 : 1)
