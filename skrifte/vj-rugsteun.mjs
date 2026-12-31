// VOLG JESUS se bestaande data: LEESALLEEN gekeur en vasgelê.
//
//   node skrifte/vj-rugsteun.mjs      (in GitHub Actions, met FIREBASE_SERVICE_ACCOUNT)
//
// Dewald, 31 Desember 2026: "Ek gee toestemming vir beperkte, leesalleen-
// toegang tot die lewendige Firebase om die nodige bestaande VOLG JESUS-data
// veilig te rugsteun en te verifieer. Moenie produksiedata verander of uitvee
// nie."
//
// ── Wat hierdie skrif NIE kan doen nie ──
//
// Storage se teken het die LEES-ALLEEN-bestek (`devstorage.read_only`): Google
// self weier daar elke skryf. Firestore HET geen lees-alleen-bestek nie (die
// eerste lopie met `cloud-platform.read-only` het 'n 403 gekry), dus is die
// waarborg daar die KODE: net GET-versoeke, plus `:listCollectionIds` — 'n POST
// wat net name lees. Geen `:commit`, `PATCH` of `DELETE` staan in hierdie lêer.
//
// ── Waarom niks privaats in die uitvoer staan nie ──
//
// Die kodebasis is OPENBAAR, en dus is 'n werkvloei se log dit ook. Geen naam,
// geen boodskap, geen uid, geen groepkode, geen Storage-teken kom hier uit nie.
// Die uitvoer is GETALLE en 'n VINGERAFDRUK (sha256) per versameling: dieselfde
// afdruk later beteken dat nie een greep verander het nie.
//
// Die data self word nie gekopieer nie. Die nuwe program skryf NIKS na enige
// van hierdie versamelings nie en vee niks uit nie; die data BLY in Firestore,
// en dit is die rugsteun. 'n Volle kopie buite Firestore kan Dewald self maak
// met die Firebase-konsole se uitvoer (Firestore → Import/Export).
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}')
if (!sa.client_email) { console.log('Geen diensrekening nie — niks gedoen nie.'); process.exit(1) }
const { createSign, createHash } = await import('node:crypto')

const PROJEK = sa.project_id || 'daaglikse-hoop'
const WORTEL = `projects/${PROJEK}/databases/(default)/documents`
async function teken(bestek) {
  const nou = Math.floor(Date.now() / 1000)
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url')
  const kop = b64({ alg: 'RS256', typ: 'JWT' })
  const eis = b64({ iss: sa.client_email, scope: bestek, aud: 'https://oauth2.googleapis.com/token', iat: nou, exp: nou + 3600 })
  const s = createSign('RSA-SHA256'); s.update(`${kop}.${eis}`)
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${kop}.${eis}.${s.sign(sa.private_key, 'base64url')}` }),
  })
  const j = await r.json()
  if (!j.access_token) throw new Error('geen teken: ' + r.status)
  return j.access_token
}
const T = await teken('https://www.googleapis.com/auth/datastore')
const TS = await teken('https://www.googleapis.com/auth/devstorage.read_only')
const kry = async url => {
  const r = await fetch(url, { headers: { Authorization: `Bearer ${T}` } })
  if (!r.ok) throw new Error(`GET ${r.status}`)
  return r.json()
}

/* Firestore se :listCollectionIds is 'n POST, maar dit is 'n LEES. Die
   lees-alleen-teken sou 'n skryf in elk geval weier. */
async function subversamelings(dokPad) {
  const r = await fetch(`https://firestore.googleapis.com/v1/${WORTEL}/${dokPad}:listCollectionIds`, {
    method: 'POST', headers: { Authorization: `Bearer ${T}`, 'Content-Type': 'application/json' }, body: '{}',
  })
  if (!r.ok) throw new Error(`listCollectionIds ${r.status}`)
  return (await r.json()).collectionIds || []
}

async function alleDokke(pad) {
  const uit = []
  let blad = ''
  do {
    const j = await kry(`https://firestore.googleapis.com/v1/${WORTEL}/${pad}?pageSize=300${blad ? '&pageToken=' + blad : ''}`)
    for (const d of j.documents || []) uit.push(d)
    blad = j.nextPageToken || ''
  } while (blad)
  return uit
}

/* 'n Kanonieke vorm: velde gesorteer, sodat dieselfde data altyd dieselfde
   afdruk gee. updateTime tel mee — verander iets, verander die afdruk. */
const kanon = v => Array.isArray(v) ? v.map(kanon)
  : (v && typeof v === 'object') ? Object.keys(v).sort().reduce((o, k) => (o[k] = kanon(v[k]), o), {}) : v
const afdruk = dokke => createHash('sha256')
  .update(JSON.stringify(dokke.map(d => ({ n: d.name.split('/documents/')[1], f: kanon(d.fields || {}), u: d.updateTime }))
    .sort((a, b) => a.n < b.n ? -1 : 1))).digest('hex').slice(0, 16)

const verslag = []
async function keur(pad, diep) {
  const dokke = await alleDokke(pad)
  verslag.push({ pad: pad.replace(/\/[^/]+\//g, '/*/'), dokumente: dokke.length, afdruk: afdruk(dokke) })
  if (!diep) return dokke
  const somme = {}
  for (const d of dokke) {
    const dp = d.name.split('/documents/')[1]
    for (const sub of await subversamelings(dp)) {
      const kinders = await alleDokke(`${dp}/${sub}`)
      const s = somme[sub] || (somme[sub] = { dokumente: 0, dele: [] })
      s.dokumente += kinders.length
      s.dele.push(...kinders)
      for (const k of kinders) {
        const kp = k.name.split('/documents/')[1]
        for (const sub2 of await subversamelings(kp)) {
          const kk = await alleDokke(`${kp}/${sub2}`)
          const s2 = somme[`${sub}/${sub2}`] || (somme[`${sub}/${sub2}`] = { dokumente: 0, dele: [] })
          s2.dokumente += kk.length
          s2.dele.push(...kk)
        }
      }
    }
  }
  for (const [n, s] of Object.entries(somme)) verslag.push({ pad: `${pad}/*/${n}`, dokumente: s.dokumente, afdruk: afdruk(s.dele) })
  return dokke
}

const weke = await keur('volgJesusWeke', false)
await keur('volgJesusVersoeke', false)
await keur('vjGroepe', true)
await keur('vjGebruikers', false)
await keur('vjPogings', false)

/* Die tellers: hulle IS totale, dus mag hulle uit. */
const tellers = {}
for (let i = 0; i < 10; i++) {
  const id = i === 0 ? 'volgJesus' : `volgJesus_s${i}`
  try {
    const d = await kry(`https://firestore.googleapis.com/v1/${WORTEL}/tellers/${id}`)
    for (const [k, v] of Object.entries(d.fields || {})) tellers[k] = (tellers[k] || 0) + Number(v.integerValue || 0)
  } catch {}
}

/* Die weke: watter is gepubliseer, en BESTAAN elke week se stemboodskap nog in
   Storage? Die adres self (met sy teken) word nie gedruk nie. */
const wekeOpsom = []
for (const d of weke) {
  const f = d.fields || {}
  const n = Number((f.weeknommer && f.weeknommer.integerValue) || d.name.split('/').pop().replace(/\D/g, ''))
  /* Die week staan as JSON-string in `data` (api/_volgJesusBerging.js). */
  let wk = {}
  try { wk = JSON.parse((f.data && f.data.stringValue) || '{}') } catch {}
  const url = String(wk.stemboodskapUrl || '')
  let opname = url ? 'onbekend' : 'geen'
  const m = url.match(/\/o\/([^?]+)/)
  if (m) {
    const r = await fetch(`https://storage.googleapis.com/storage/v1/b/${PROJEK}.firebasestorage.app/o/${m[1]}`, { headers: { Authorization: `Bearer ${TS}` } })
      .catch(() => null)
    const r2 = (!r || !r.ok) ? await fetch(`https://storage.googleapis.com/storage/v1/b/${PROJEK}.appspot.com/o/${m[1]}`, { headers: { Authorization: `Bearer ${TS}` } }).catch(() => null) : r
    opname = r2 && r2.ok ? `bestaan (${Math.round(Number((await r2.json()).size || 0) / 1024)} KB)` : `NIE GEVIND NIE (${r2 ? r2.status : 'fout'})`
  }
  wekeOpsom.push({ week: n, gepubliseer: !!(f.gepubliseer && f.gepubliseer.booleanValue), opname })
}
wekeOpsom.sort((a, b) => a.week - b.week)

console.log('── VOLG JESUS: leesalleen-keuring', new Date().toISOString(), '──')
for (const v of verslag) console.log(`${v.pad.padEnd(34)} ${String(v.dokumente).padStart(6)} dokumente   afdruk ${v.afdruk}`)
console.log('\n── Weke in Firestore ──')
for (const w of wekeOpsom) console.log(`Week ${String(w.week).padStart(2)}  ${w.gepubliseer ? 'GEPUBLISEER' : 'nie gepub. '}  stemboodskap: ${w.opname}`)
console.log('\n── Tellers (totale oor al die skerwe) ──')
for (const k of Object.keys(tellers).sort()) console.log(`${k.padEnd(14)} ${tellers[k]}`)
console.log('\nNiks is geskryf of uitgevee nie (net lees-versoeke).')
