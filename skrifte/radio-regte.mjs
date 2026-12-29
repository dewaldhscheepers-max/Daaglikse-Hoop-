// Hoop Radio: Dewald se EIE toestemmingsverklaring aangeteken, en lewendig.
// Dewald, 29 Desember 2026, woord vir woord: "Ek het toestemming vir alles
// vir altyd. So sit alles in en sit dit live."
// Dit is 'n rekord IN SY WOORDE — nie 'n aanname nie. Wat hy self in die admin
// aangeteken het, word nie oorskryf nie.
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}')
if (!sa.client_email) { console.log('Geen diensrekening nie — niks gedoen nie.'); process.exit(1) }
process.env.FIREBASE_CLIENT_EMAIL = sa.client_email
process.env.FIREBASE_PRIVATE_KEY = sa.private_key
process.env.FIREBASE_PROJECT_ID = sa.project_id || 'daaglikse-hoop'

const BEWYS = 'Dewald, 29 Des 2026: "Ek het toestemming vir alles vir altyd. So sit alles in en sit dit live."'
const { laaiRadio } = await import('../api/hoop-radio.mjs')
const { nagLopie, bronSpeel, skoonRegte, BRON_VERSAMELING, EP_VERSAMELING, PLAN_VERSAMELING, WERK_VERSAMELING } = await import('../api/_radioEksterne.mjs')
const { db, berg } = await import('../api/_radioOpslag.mjs')
const { skryfDok } = await import('../api/_sorgFirestore.mjs')
const { BRONNE } = await import('../src/data/radioEksterne.js')
const { skoonInstellings } = await import('../src/data/hoopRadio.js')

const ou = (await db.leesDok('hoopRadio', '_instellings')) || {}
await skryfDok('hoopRadio', '_instellings', skoonInstellings({ ...ou, jesusPod: true, eksterne: true }))
let nuut = 0
for (const b of BRONNE) {
  const d = (await db.leesDok(BRON_VERSAMELING, b.id)) || {}
  const r = d.regte ? JSON.parse(d.regte) : {}
  const veld = { aan: true, afgeskakel: false }
  if (!r.bewys) { veld.regte = JSON.stringify(skoonRegte({ bewys: BEWYS, datum: '2026-12-29', onbeperk: true, herhaal: true, stoor: true, outo: true })); nuut++ }
  await skryfDok(BRON_VERSAMELING, b.id, veld)
}
console.log(`Aan: mengsel + eksterne · rekords in Dewald se woorde: ${nuut}`)
await db.skryfDok(PLAN_VERSAMELING, 'huidig', { vuil: true })

let l = { klaar: false }, n = 0; const tel = {}
while (!l.klaar && n < 40) {
  n++
  l = await nagLopie({ db, berg, haal: fetch, klok: Date.now, env: {}, ...(await laaiRadio()), laaiItems: laaiRadio, begrotingMs: 240e3, eienaar: 'gh-regte-' + Date.now(), stuurEpos: async () => {} })
  for (const s of l.stappe || []) tel[s.soort] = (tel[s.soort] || 0) + 1
  if (l.besig) await new Promise(o => setTimeout(o, 30e3))
}
console.log(`nagtaak: ${n} lopies, klaar=${l.klaar}, stappe ${JSON.stringify(tel)}`)

const nou = Date.now()
const eps = await db.lysDokke(EP_VERSAMELING, { grootte: 300, maks: 6000 })
for (const b of BRONNE) {
  const d = (await db.leesDok(BRON_VERSAMELING, b.id)) || {}
  const sy = eps.filter(e => e.bron === b.id)
  console.log(`  ${bronSpeel(d, nou) ? '▶' : '·'} ${b.titel}: ${sy.length} episodes, ${sy.filter(e => Number(e.gemeetMs) > 0).length} gemeet, ${sy.filter(e => e.url).length} gekopieer${d.laasFout ? ' · ' + String(d.laasFout).slice(0, 100) : ''}`)
}
const p = await db.leesDok(PLAN_VERSAMELING, 'huidig')
const rye = p && p.plan ? JSON.parse(p.plan) : []
const week = rye.filter(e => e.begin >= nou - 36e5 && e.begin < nou + 7 * 864e5)
console.log(`Plan: ${rye.length} gleuwe; volgende 7 dae ${week.filter(e => e.keuses && e.keuses.length).length}/${week.length} met 'n episode`)
for (const e of week) console.log(`  ${new Date(e.begin + 72e5).toISOString().slice(0, 16).replace('T', ' ')} ${e.bron}: ${e.keuses && e.keuses[0] ? e.keuses[0].titel.slice(0, 60) : '— ' + (e.rede || '') + ' (musiek speel voort)'}`)
await new Promise(o => setTimeout(o, 150e3))
const g = await (await fetch('https://www.dewaldscheepers.com/api/hoop-radio?x=' + Date.now())).json()
console.log(`Live GET: ${(g.items || []).filter(i => i.soort === 'uitsending').length} uitsendings · ${(g.items || []).filter(i => i.soort === 'gasLiedjie').length} JesusPOD-liedjies · eksterne=${g.instellings.eksterne} jesusPod=${g.instellings.jesusPod}`)
const h = await (await fetch('https://www.dewaldscheepers.com/api/hoop-radio?gesondheid=1')).json()
console.log('Gesondheid:', JSON.stringify(h))
process.exit(l.klaar ? 0 : 1)
