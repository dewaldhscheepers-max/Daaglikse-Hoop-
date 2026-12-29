// Hoop Radio: die EERSTE JesusPOD-invoer (die hele geskikte katalogus) in een
// lopie, in plaas van oor 'n paar nagte. Daarna doen die nagtaak dit self.
//   node skrifte/radio-jesuspod.mjs     (in GitHub Actions, met FIREBASE_SERVICE_ACCOUNT)
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}')
if (!sa.client_email) { console.log('Geen diensrekening nie — niks gedoen nie.'); process.exit(1) }
process.env.FIREBASE_CLIENT_EMAIL = sa.client_email
process.env.FIREBASE_PRIVATE_KEY = sa.private_key
process.env.FIREBASE_PROJECT_ID = sa.project_id || 'daaglikse-hoop'

const { laaiRadio } = await import('../api/hoop-radio.mjs')
const { nagLopie, WERK_VERSAMELING } = await import('../api/_radioEksterne.mjs')
const { db, berg } = await import('../api/_radioOpslag.mjs')

await db.skryfDok(WERK_VERSAMELING, 'jesuspod', { geloop: 0, besig: true })   // vandag weer, al het die nagtaak reeds geloop
let n = 0, klaar = false
const tel = {}
while (!klaar && n < 80) {
  n++
  const r = await nagLopie({ db, berg, haal: fetch, klok: Date.now, env: {}, ...(await laaiRadio()), laaiItems: laaiRadio, begrotingMs: 240e3, eienaar: 'gh-jp-' + Date.now(), stuurEpos: async () => {} })
  for (const s of r.stappe || []) { tel[s.soort] = (tel[s.soort] || 0) + 1; if (s.soort === 'jesuspod') console.log(`  jesuspod: +${s.bygevoeg || 0} nuut, ${s.bestaan || 0} reeds daar, ${s.uitgesluit || 0} afgekeur, ${s.wag || 0} wag · ${s.totaal || 0} in die keuse${s.fout ? ' · ' + s.fout : ''}`) }
  klaar = r.klaar
  if (r.besig) await new Promise(o => setTimeout(o, 30e3))
}
console.log(`nagtaak: ${n} lopies, klaar=${klaar}, stappe ${JSON.stringify(tel)}`)
const { items, insRou } = await laaiRadio()
const gas = items.filter(i => i.soort === 'gasLiedjie')
const per = gas.reduce((m, i) => { m[i.styl || '?'] = (m[i.styl || '?'] || 0) + 1; return m }, {})
console.log(`JesusPOD-liedjies op die radio: ${gas.length} (${Math.round(gas.reduce((s, i) => s + i.duur, 0) / 3600)} uur) · style ${JSON.stringify(per)} · eie liedjies ${items.filter(i => i.soort === 'liedjie').length} · mengsel ${insRou.musiekMeng} jesusPod=${insRou.jesusPod}`)
const st = await db.leesDok(WERK_VERSAMELING, 'jesuspod')
console.log('jesuspod-stand:', JSON.stringify({ katalogus: st.katalogus, totaal: st.totaal, laas: st.laas, laasFout: st.laasFout }))
await new Promise(o => setTimeout(o, 150e3))
const g = await (await fetch('https://www.dewaldscheepers.com/api/hoop-radio?x=' + Date.now())).json()
const gi = (g.items || []).filter(i => i.soort === 'gasLiedjie')
console.log(`Live GET: ${gi.length} JesusPOD-liedjies, almal met krediet: ${gi.every(i => i.krediet === 'Music by JesusPOD.com')} · ${(g.items || []).filter(i => i.soort === 'uitsending').length} uitsendings`)
const t = gi[0] && await fetch(gi[0].url, { headers: { Range: 'bytes=0-1023' } })
console.log('Een gasliedjie se skakel:', t ? t.status : 'geen')
process.exit(klaar && gas.length > 0 ? 0 : 1)
