// Hoop Radio se WERKLIKE infrastruktuur, op 'n AFGESONDERDE toetspad.
//
//   node skrifte/radio-infra.mjs        (in GitHub Actions, met FIREBASE_SERVICE_ACCOUNT)
//
// Raak NET aan:
//   · Firestore: die versameling `hoopRadioToets` (bestaan nie in die app nie)
//   · Storage:   `audio/radio_ep_toets_<tyd>.mp3` — en vee dit uit
// Die radio se eie versamelings en lêers word nie gelees of geskryf nie.
//
// Bewys: die slot se voorwaardes op die egte commit-API, 'n Storage-skryf,
// terug-lees, md5, meting, 'n Range-versoek (206) op die aflaai-skakel, en
// die opruim (404 daarna).
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}')
if (!sa.client_email) { console.log('Geen diensrekening nie — niks gedoen nie.'); process.exit(1) }
process.env.FIREBASE_CLIENT_EMAIL = sa.client_email
process.env.FIREBASE_PRIVATE_KEY = sa.private_key
process.env.FIREBASE_PROJECT_ID = sa.project_id || 'daaglikse-hoop'

const { db, berg } = await import('../api/_radioOpslag.mjs')
const { Slot } = await import('../api/_radioEksterne.mjs')
const { meetKlank } = await import('../api/_klankMeet.mjs')
const { createHash } = await import('node:crypto')

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) { goed++; console.log('✓', n) } else { sleg++; console.log('✗', n, d === undefined ? '' : JSON.stringify(d).slice(0, 300)) } }
const T = 'hoopRadioToets'

// ── Firestore: die slot op die egte commit ──
// `Slot` skryf na hoopRadioWerk/slot; vir die toets word die versameling omgeruil.
const toetsDb = { ...db, leesMetTyd: (c, id) => db.leesMetTyd(c === 'hoopRadioWerk' ? T : c, id), commit: s => db.commit(s.map(w => ({ ...w, coll: w.coll === 'hoopRadioWerk' ? T : w.coll }))) }
let t = Date.now()
const A = new Slot(toetsDb, 'A-' + t, () => t), B = new Slot(toetsDb, 'B-' + t, () => t)
eis('Firestore: A neem die slot', await A.neem())
eis('Firestore: B kry hom nie', !(await B.neem()))
await A.skryf([{ coll: T, id: 'data', data: { waarde: 1 } }])
t += 151e3
eis('Firestore: ná verval neem B oor', await B.neem())
let verloor = false
try { await A.skryf([{ coll: T, id: 'data', data: { waarde: 2 } }]) } catch (e) { verloor = !!e.slotVerloor }
eis('Firestore: A se skryf ná oorname misluk (updateTime-voorwaarde)', verloor && (await db.leesDok(T, 'data')).waarde === 1)
const dubbel = await db.commit([{ coll: T, id: 'eenmalig', data: { x: 1 }, bestaanNie: true }])
const tweede = await db.commit([{ coll: T, id: 'eenmalig', data: { x: 2 }, bestaanNie: true }])
eis('Firestore: "bestaan nie" — die tweede skep word geweier', dubbel.ok && !tweede.ok && (await db.leesDok(T, 'eenmalig')).x === 1)
await B.los()
for (const id of ['slot', 'data', 'eenmalig']) await db.veeDok(T, id)
eis('Firestore: opgeruim', !(await db.leesDok(T, 'data')))

// ── Storage ──
const raam = Buffer.from([0xFF, 0xF3, 0x10, 0xC0, ...new Array(22).fill(0)])
const grepe = Buffer.concat(Array(Math.round(30 / (576 / 22050))).fill(raam))
const pad = `audio/radio_ep_toets_${Date.now()}.mp3`
const op = await berg.opslaan(pad, grepe, 'audio/mpeg')
eis('Storage: opgelaai, md5 klop', op.md5 === createHash('md5').update(grepe).digest('base64'), op.md5)
const terug = await berg.haal(pad)
eis('Storage: teruggelees, greep vir greep', Buffer.compare(terug, grepe) === 0)
const m = meetKlank(terug)
eis('Storage: die kopie meet 30 s', m.geldig && Math.abs(m.duurMs - 30000) < 30, m)
const r = await fetch(op.url, { headers: { Range: 'bytes=0-99' } })
eis('Storage: die aflaai-skakel antwoord op Range met 206 en 100 grepe', r.status === 206 && (await r.arrayBuffer()).byteLength === 100, r.status)
eis('Storage: die jaar-kas staan op die lêer', /max-age=31536000/.test(r.headers.get('cache-control') || ''), r.headers.get('cache-control'))
await berg.verwyder(pad)
let weg = false
try { await berg.haal(pad) } catch (e) { weg = e.status === 404 }
eis('Storage: opgeruim (404)', weg)

console.log(`\n${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
