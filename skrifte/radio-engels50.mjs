// Hoop Radio, 31 Desember 2026 (Dewald): die Engelse musiek word net die 50
// JesusPOD-liedjies in src/data/radioEngels.js, en die aandpodcast skuif na
// 18:30 met 'n kort een om 21:30. Hierdie skrif:
//   1. haal die liedjies uit die 50 wat nog nie in ons Storage is nie (en net hulle);
//   2. GAAN AL 50 NA: lêer daar, Range-versoek 206, die klank meet geldig en die
//      lengte klop met die item s'n;
//   3. bou die plan oor met die nuwe gleuwe (vuil) en wys die volgende sewe dae.
//   node skrifte/radio-engels50.mjs     (in GitHub Actions, met FIREBASE_SERVICE_ACCOUNT)
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}')
if (!sa.client_email) { console.log('Geen diensrekening nie — niks gedoen nie.'); process.exit(1) }
process.env.FIREBASE_CLIENT_EMAIL = sa.client_email
process.env.FIREBASE_PRIVATE_KEY = sa.private_key
process.env.FIREBASE_PROJECT_ID = sa.project_id || 'daaglikse-hoop'

const { laaiRadio } = await import('../api/hoop-radio.mjs')
const { nagLopie } = await import('../api/_radioEksterne.mjs')
const { db, berg } = await import('../api/_radioOpslag.mjs')
const { kiesSnitte, KATALOGUS, JP_VERSAMELING } = await import('../api/_radioJesusPod.mjs')
const { meetKlank } = await import('../api/_klankMeet.mjs')
const { ENGELS_50, ENGELS_STEL, sleutelVan, sleutelUitUrl, isAktief } = await import('../src/data/radioEngels.js')

const probleme = []

// ── 1. Die katalogus en die invoer ──
const kat = await (await fetch(KATALOGUS, { headers: { Accept: 'application/json' } })).json()
const snitte = kiesSnitte(kat, ENGELS_STEL)
const inKat = new Set(snitte.map(s => sleutelVan(s.album, s.id.split('__')[1])))
for (const k of ENGELS_50) if (!inKat.has(k)) probleme.push(`${k}: nie in JesusPOD se katalogus nie`)
console.log(`Katalogus: ${snitte.length} van die 50 gevind`)

const status = new Map()
for (const s of snitte) status.set(s.id, await db.leesDok(JP_VERSAMELING, s.id).catch(() => null))
let oor = 0
for (const s of snitte) {
  const st = status.get(s.id)
  if (st && ['bygevoeg', 'bestaan'].includes(st.status)) continue
  console.log(`  weer probeer: ${s.id} (${st ? st.status + ' · ' + (st.rede || '') : 'nog nooit'})`)
  if (st) await db.veeDok(JP_VERSAMELING, s.id)
  oor++
}
await db.skryfDok('hoopRadioWerk', 'jesuspod', { geloop: 0, besig: false })
await db.skryfDok('hoopRadioPlan', 'huidig', { vuil: true })   // die nuwe gleuwe (18:30, 21:30)
console.log(`${oor} liedjies om in te voer`)

let n = 0, klaar = false
const tel = {}
while (!klaar && n < 60) {
  n++
  const r = await nagLopie({ db, berg, haal: fetch, klok: Date.now, env: {}, ...(await laaiRadio()), laaiItems: laaiRadio, begrotingMs: 240e3, eienaar: 'gh-engels-' + Date.now(), stuurEpos: async () => {} })
  for (const s of r.stappe || []) { tel[s.soort] = (tel[s.soort] || 0) + 1; if (s.soort === 'jesuspod') console.log('  jesuspod:', JSON.stringify(s)) }
  klaar = r.klaar
  if (r.besig) await new Promise(o => setTimeout(o, 30e3))
}
console.log(`nagtaak: ${n} lopies, klaar=${klaar}, stappe ${JSON.stringify(tel)}`)
if (!klaar) probleme.push('die nagtaak het nie klaargemaak nie')

// ── 2. Gaan al 50 na ──
const alle = (await db.lysDokke('hoopRadio', { grootte: 300, maks: 6000 })).filter(d => d.soort === 'gasLiedjie')
const perSleutel = new Map(alle.map(d => [sleutelUitUrl(d.url), d]))
const perId = new Map(alle.map(d => [d.id, d]))
let reg = 0
for (const s of snitte) {
  const k = sleutelVan(s.album, s.id.split('__')[1])
  let d = perSleutel.get(k)
  if (!d) {
    // Dieselfde opname as 'n ander snit (ontdubbel op inhoud): wys watter item dit dra.
    const st = await db.leesDok(JP_VERSAMELING, s.id).catch(() => null)
    const inh = st && st.inhoud ? await db.leesDok('hoopRadioInhoud', st.inhoud).catch(() => null) : null
    const ander = inh && perId.get(inh.item)
    probleme.push(`${k}: nie in ons Storage nie (${st ? st.status + ' · ' + (st.rede || '') : 'geen status'})${ander ? ' — dieselfde opname as ' + sleutelUitUrl(ander.url) : ''}`)
    continue
  }
  try {
    const rr = await fetch(d.url, { headers: { Range: 'bytes=0-1023' } })
    if (rr.status !== 206) throw new Error(`Range gee ${rr.status}`)
    await rr.arrayBuffer()
    const r = await fetch(d.url)
    if (!r.ok) throw new Error(`lêer gee ${r.status}`)
    const m = meetKlank(Buffer.from(await r.arrayBuffer()))
    if (!m.geldig) throw new Error('nie geldige klank nie: ' + (m.rede || ''))
    if (Math.abs(m.duurMs / 1000 - Number(d.duur)) > 2) throw new Error(`lengte ${Math.round(m.duurMs / 1000)}s teen die item se ${d.duur}s`)
    if (!isAktief(d)) throw new Error('die filter herken hom nie')
    reg++
    console.log(`  ✓ ${String(reg).padStart(2)} ${d.naam} (${Math.floor(d.duur / 60)}:${String(d.duur % 60).padStart(2, '0')}) — ${d.kunstenaar || ''}`)
  } catch (e) { probleme.push(`${k} (${d.naam}): ${e.message}`) }
}
const aktief = alle.filter(isAktief).length
console.log(`\nNagegaan: ${reg} van 50 speel reg. Aktiewe Engelse liedjies ná die filter: ${aktief} (van ${alle.length} gestoor — die res bly gestoor, net nie in die rotasie nie).`)
if (aktief !== reg) probleme.push(`die filter laat ${aktief} deur, maar ${reg} is nagegaan`)

// ── 3. Die plan ──
const plan = await db.leesDok('hoopRadioPlan', 'huidig')
const items = plan && plan.plan ? JSON.parse(plan.plan) : []
const f = t => new Date(t + 2 * 3600e3).toISOString().slice(0, 16).replace('T', ' ')
const sewe = items.filter(e => e.episode && e.begin < Date.now() + 7 * 864e5 && e.begin > Date.now() - 864e5).sort((a, b) => a.begin - b.begin)
for (const e of sewe) {
  const min = Math.round(e.episode.duur / 60)
  const klaarHM = f(e.klaarVoor).slice(11)
  console.log(`  ${f(e.begin)}  ${e.gleuf.padEnd(7)} ${min} min (klaar voor ${klaarHM})  ${e.bron}: ${String(e.episode.titel || '').slice(0, 60)}`)
  if (e.begin + (e.episode.duur + 30) * 1000 > e.klaarVoor) probleme.push(`${f(e.begin)} ${e.gleuf}: loop oor sy gleuf`)
}
if (!sewe.some(e => /-aand$/.test(e.gleuf))) probleme.push('geen 21:30-podcast in die volgende sewe dae nie')

console.log(probleme.length ? `\nPROBLEME (${probleme.length}):\n  ` + probleme.join('\n  ') : '\nGeen probleme nie.')
process.exit(probleme.length ? 1 : 0)
