// node api/_radioEksterne.toets.mjs
//
// Hoop Radio se NAGTAAK teen 'n vals Firestore (met updateTime en
// voorwaardes, soos die egte commit), 'n vals Storage en 'n vals internet
// (Apple, 13 toevoere, egte gemete MP3-grepe). Niks hier raak aan die lewende
// projek nie.
//
//   · 31 dae SONDER een besoek: net die cron, 02:15 (met tot 'n uur se speling) en 05:15
//   · die slot: twee werkers gelyk, 'n werker wat sterf, oorname ná verval
//   · 'n onderbreking halfpad: geen halwe plan, die volgende lopie gaan voort
//   · 'n verkeerde RSS-lengte, 404, 'n tydelike netwerkfout, herroepte regte, korrupte klank
//   · die musiek-invoerplek: eerste invoer, duplikate oor albums, 'n latere nuwe uitreiking
//   · die kennisgewing: een per probleem per week
//   · die cron-eindpunt: die geheim, en die ketting
import { nagLopie, Slot, sinkGrens, wagNa, epId, skoonRegte, isVerval, planItems, BRONNE, aandagNodig, stuurKennis } from './_radioEksterne.mjs'
import { processPage, ontleedPad, naamUitLêer, albumNaam, keurOpname } from './_radioInkomend.mjs'
import { commitLyf } from './_radioOpslag.mjs'
import { kiesSnitte, isJpMp3, jesuspodStap, KATALOGUS, JP_VERSAMELING } from './_radioJesusPod.mjs'
import cron, { volgendeSkakel } from './cron/hoop-radio.mjs'
import { BRON, GLEUWE, saDagVan, datumVanDag, dagVanDatum } from '../src/data/radioEksterne.js'
import { dagRooster, musiekEinde } from '../src/data/hoopRadio.js'
import { createHash } from 'node:crypto'

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d !== undefined ? JSON.stringify(d).slice(0, 400) : '') } }
const sa = s => Date.parse(s + '+02:00')

/* ── 'n Egte, meetbare MP3 (MPEG-2 laag III, 8 kbps, 22 050 Hz) ── */
const RAAM = Buffer.from([0xFF, 0xF3, 0x10, 0xC0, ...new Array(22).fill(0)])
const mp3Kas = new Map()
function mp3(sek, { id3 } = {}) {
  const k = sek + JSON.stringify(id3 || {})
  if (mp3Kas.has(k)) return mp3Kas.get(k)
  const n = Math.round(sek / (576 / 22050))
  let b = Buffer.concat(Array(n).fill(RAAM))
  if (id3) {
    const rame = Object.entries(id3).map(([id, t]) => { const lyf = Buffer.concat([Buffer.from([0]), Buffer.from(t, 'latin1')]); const kop = Buffer.alloc(10); kop.write(id, 0, 'latin1'); kop.writeUInt32BE(lyf.length, 4); return Buffer.concat([kop, lyf]) })
    const lyf = Buffer.concat(rame)
    const s = lyf.length, kop = Buffer.from([0x49, 0x44, 0x33, 3, 0, 0, (s >> 21) & 127, (s >> 14) & 127, (s >> 7) & 127, s & 127])
    b = Buffer.concat([kop, lyf, b])
  }
  mp3Kas.set(k, b)
  return b
}

/* ── Vals Firestore: updateTime, voorwaardes, en 'n mikrotaak tussen elke oproep sodat twee werkers kan vleg ── */
function valsDb() {
  const v = {}, tel = { lees: 0, lys: 0, commit: 0, skryf: 0 }
  let tik = 0
  const kol = n => (v[n] = v[n] || new Map())
  const rus = () => new Promise(r => setImmediate(r))
  const db = {
    v, tel, faal: null,
    async lysDokke(n) { tel.lys++; await rus(); return [...kol(n)].map(([id, d]) => ({ id, ...structuredClone(d.data) })) },
    async leesDok(n, id) { tel.lees++; await rus(); const d = kol(n).get(id); return d ? { id, ...structuredClone(d.data) } : null },
    async leesMetTyd(n, id) { tel.lees++; await rus(); const d = kol(n).get(id); return d ? { data: { id, ...structuredClone(d.data) }, tyd: d.tyd } : null },
    async skryfDok(n, id, data) { tel.skryf++; await rus(); const o = kol(n).get(id); kol(n).set(id, { data: { ...(o ? o.data : {}), ...structuredClone(data) }, tyd: 't' + (++tik) }); return data },
    async veeDok(n, id) { kol(n).delete(id) },
    async skep(n, id, data) { if (kol(n).has(id)) return false; kol(n).set(id, { data, tyd: 't' + (++tik) }); return true },
    async commit(skrywes) {
      tel.commit++; await rus()
      if (db.faal && db.faal(skrywes)) { db.faal = null; throw new Error('netwerk val weg (gesimuleer)') }
      for (const w of skrywes) {
        const o = kol(w.coll).get(w.id)
        if (w.tyd && (!o || o.tyd !== w.tyd)) return { ok: false, tye: [] }
        if (w.bestaanNie && o) return { ok: false, tye: [] }
      }
      const tye = skrywes.map(w => { const o = kol(w.coll).get(w.id); const t = 't' + (++tik); kol(w.coll).set(w.id, { data: { ...(o ? o.data : {}), ...structuredClone(w.data) }, tyd: t }); return t })
      return { ok: true, tye }
    },
  }
  return db
}
const dok = (db, n, id) => { const d = db.v[n] && db.v[n].get(id); return d ? d.data : null }

/* ── Vals Storage ── */
function valsBerg() {
  const lêers = new Map()          // pad → { grepe, teken }
  return {
    lêers, oplaaie: 0, verwyder_: 0,
    async opslaan(pad, grepe) { this.oplaaie++; lêers.set(pad, { grepe: Buffer.from(grepe), teken: 'tk' }); return { url: `https://firebasestorage.googleapis.com/v0/b/x/o/${encodeURIComponent(pad)}?alt=media&token=tk`, md5: createHash('md5').update(grepe).digest('base64') } },
    async haal(pad) { const l = lêers.get(pad); if (!l) throw Object.assign(new Error('404'), { status: 404 }); return l.grepe },
    async verwyder(pad) { this.verwyder_++; lêers.delete(pad) },
    async lys(voor, bladsy) {
      const alles = [...lêers.keys()].filter(p => p.startsWith(voor)).sort()
      const by = Number(bladsy || 0)
      return { lêers: alles.slice(by, by + 3).map(p => ({ pad: p, grootte: lêers.get(p).grepe.length, md5: createHash('md5').update(lêers.get(p).grepe).digest('base64'), teken: lêers.get(p).teken || '' })), volgende: by + 3 < alles.length ? String(by + 3) : '' }
    },
    async maakSpeelbaar(pad, teken) { const l = lêers.get(pad); if (!teken) l.teken = 'nuut'; return `https://firebasestorage.googleapis.com/v0/b/x/o/${encodeURIComponent(pad)}?alt=media&token=${l.teken}` },
  }
}

/* ── Vals internet: Apple, die toevoere, die klanklêers ── */
const bronUrl = (b, g) => `https://cdn.example/${b}/${g}.mp3`
function valsNet() {
  const toevoere = {}, lêers = {}, log = [], fout = {}
  const kop = h => ({ get: k => h[k.toLowerCase()] ?? null })
  async function haal(url, o = {}) {
    log.push((o.method || 'GET') + ' ' + url)
    if (fout[url] && fout[url].n > 0) { fout[url].n--; if (fout[url].soort === 'net') throw new Error('ECONNRESET'); return { ok: false, status: fout[url].soort, headers: kop({}), text: async () => '' } }
    const ap = /itunes\.apple\.com\/lookup\?id=(\d+)/.exec(url)
    if (ap) { const b = BRONNE.find(x => String(x.appleId) === ap[1]); return { ok: true, status: 200, headers: kop({}), json: async () => ({ results: [{ feedUrl: 'https://feeds.example/' + b.id, collectionName: b.titel, artistName: 'x' }] }) } }
    if (toevoere[url]) {
      const t = toevoere[url], h = o.headers || {}
      if (h['If-None-Match'] === t.etag) return { ok: false, status: 304, headers: kop({}) }
      return { ok: true, status: 200, headers: kop({ etag: t.etag }), text: async () => t.xml }
    }
    if (lêers[url]) {
      const g = lêers[url]()
      if (o.method === 'HEAD') return { ok: true, status: 200, headers: kop({ 'content-length': String(g.length), 'content-type': 'audio/mpeg' }) }
      return { ok: true, status: 200, headers: kop({ 'content-type': 'audio/mpeg', 'content-length': String(g.length) }), arrayBuffer: async () => g.buffer.slice(g.byteOffset, g.byteOffset + g.length) }
    }
    return { ok: false, status: 404, headers: kop({}), text: async () => '' }
  }
  Object.assign(haal, { toevoere, lêers, log, fout })
  return haal
}
const rss = (bron, eps) => `<rss><channel><title>${BRON[bron].titel}</title><itunes:author>${BRON[bron].sprekers[0]}</itunes:author><language>en</language>${eps.map(e => `<item><title>${e.t} | ${BRON[bron].sprekers[0]}</title><guid>${e.g}</guid><pubDate>${new Date(e.d).toUTCString()}</pubDate><enclosure url="${bronUrl(bron, e.g)}" type="audio/mpeg" length="0"/><itunes:duration>${e.rss}</itunes:duration><itunes:author>${BRON[bron].sprekers[0]}</itunes:author></item>`).join('')}</channel></rss>`

// ── Klein suiwer stukke ──
{
  eis('sinkGrens 02:30 → vandag 02:00', sinkGrens(sa('2027-01-04T02:30:00')) === sa('2027-01-04T02:00:00'))
  eis('sinkGrens 01:59 → gister 02:00 (die cron kom enige tyd binne die uur)', sinkGrens(sa('2027-01-04T01:59:00')) === sa('2027-01-03T02:00:00'))
  eis('wagNa groei, met \'n plafon', wagNa(1) === 5 * 60e3 && wagNa(2) === 15 * 60e3 && wagNa(3) > wagNa(2) && wagNa(20) === 6 * 3600e3)
  eis('skoonRegte: onbeperk moet uitdruklik waar wees', skoonRegte({ bewys: 'x' }).onbeperk === false && skoonRegte({ bewys: 'x', onbeperk: true }).onbeperk === true)
  eis('skoonRegte: \'n einddatum wen bo onbeperk', skoonRegte({ onbeperk: true, verval: '2027-03-01' }).onbeperk === false)
  eis('isVerval', isVerval({ verval: '2027-01-01' }, sa('2027-01-02T00:00:01')) && !isVerval({ verval: '2027-01-01' }, sa('2027-01-01T23:00:00')))
  eis('isVerval: onbekende einde is nie "verval" nie, maar speel ook nie', isVerval({}, 0) === false)
  eis('ontleedPad', JSON.stringify(ontleedPad('audio/inkomend/jesuspod/joy-in-the-morning/01-x.mp3')) === JSON.stringify({ versameling: 'jesuspod', album: 'joy-in-the-morning', lêer: '01-x.mp3' }))
  eis('ontleedPad weier ..', ontleedPad('audio/inkomend/jesuspod/../x.mp3') === null && ontleedPad('audio/radio_ep_1.mp3') === null && ontleedPad('audio/inkomend/jesuspod/x.wav') === null)
  eis('naamUitLêer', naamUitLêer('03 - New Mercies.mp3') === 'New Mercies' && naamUitLêer('Ek_Sal_Sing.m4a') === 'Ek Sal Sing')
  eis('albumNaam', albumNaam('joy-in-the-morning') === 'Joy in the Morning')
  const k = keurOpname(mp3(180, { id3: { TIT2: 'Vrede', TCON: 'Christian Country', TLAN: 'eng' } }), { pad: 'audio/inkomend/jesuspod/a/1.mp3', versameling: 'jesuspod', album: 'a', lêer: '1.mp3' }, { soort: 'gasLiedjie', krediet: 'Music by JesusPOD.com' })
  eis('keurOpname: ID3 → titel, styl, taal, gemeet', k.verified && k.title === 'Vrede' && k.styl === 'country' && k.taal === 'en' && Math.abs(k.durationMs - 180000) < 30, k)
  const k2 = keurOpname(Buffer.alloc(5000, 7), { pad: 'p', versameling: 'eie', album: '', lêer: 'x.mp3' }, { soort: 'liedjie', taal: 'af' })
  eis('keurOpname: gemors is nie geldig nie', k2.verified === false)
  const k3 = keurOpname(mp3(100), { pad: 'p', versameling: 'jesuspod', album: 'quiet-worship-nights', lêer: '02-rest.mp3' }, { soort: 'gasLiedjie' })
  eis('keurOpname: geen merkers → die ALBUM se naam gee die styl', k3.styl === 'rustig' || k3.styl === 'aanbidding', k3.styl)
  eis('keurOpname: onduidelike taal bly sigbaar', k3.taalOnseker === true)
  const lyf = commitLyf([{ coll: 'a', id: 'b', data: { x: 1, 'vreemd-naam': 2 }, tyd: 'T' }, { coll: 'c', id: 'd', data: { y: 'z' }, bestaanNie: true }])
  eis('commitLyf: voorwaardes en masker', lyf.writes[0].currentDocument.updateTime === 'T' && lyf.writes[1].currentDocument.exists === false && lyf.writes[0].updateMask.fieldPaths.includes('`vreemd-naam`'))
}

// ── Dewald se eie inbox.test.mjs, teen ons processPage ──
{
  const a = { source: 'local', id: 'A', version: '1' }
  const mock = () => {
    const saved = new Set(), content = new Set(), deferred = new Set()
    return { saved, content, deferred, isEligible: async o => o.allow !== false, ready: async k => saved.has(k), exclude: async () => {}, deferOnce: async k => deferred.add(k),
      inspectAuthorizedObject: async o => ({ verified: true, suitable: true, privateRef: o.id, durationMs: 1234, credit: 'Test', title: 'Test', contentId: o.content || o.id }),
      commitOnce: async ({ key, item }) => { const r = saved.has(key) || content.has(item.contentId) ? 'existing' : 'added'; saved.add(key); content.add(item.contentId); return r } }
  }
  let io = mock()
  await Promise.all([processPage([a], io), processPage([a], io)])
  eis('inbox: herhaal en parallel', (await processPage([a], io)).existing === 1 && io.content.size === 1)
  io = mock(); eis('inbox: dubbel onder ander naam', (await processPage([a, { ...a, id: 'B', content: 'A' }], io)).added === 1)
  io = mock(); eis('inbox: geen regte of weergawe', (await processPage([{ ...a, allow: false }, { ...a, version: '' }], io)).excluded === 2 && io.content.size === 0)
  io = mock(); const ins = io.inspectAuthorizedObject
  io.inspectAuthorizedObject = async o => { if (o.id === 'A') throw Error('temporary'); return ins(o) }
  eis('inbox: een fout keer nie ander nie', JSON.stringify(await processPage([a, { ...a, id: 'B' }], io)) === JSON.stringify({ added: 1, existing: 0, excluded: 0, retry: 1 }) && io.deferred.size === 1)
  io.inspectAuthorizedObject = ins
  eis('inbox: die uitgestelde een slaag later', (await processPage([a], io)).added === 1 && io.content.size === 2)
  io = mock(); io.inspectAuthorizedObject = async () => ({ verified: true, durationMs: 0 })
  eis('inbox: onbekende duur', (await processPage([a], io)).excluded === 1)
}

// ── Die slot ──
{
  const db = valsDb(); let t = 1000
  const klok = () => t
  const A = new Slot(db, 'A', klok), B = new Slot(db, 'B', klok)
  eis('slot: A kry hom', await A.neem())
  eis('slot: B nie terwyl A hom hou nie', !(await B.neem()))
  await A.skryf([{ coll: 'x', id: '1', data: { v: 1 } }])
  t += 151e3
  eis('slot: ná verval neem B oor', await B.neem())
  let gegooi = false
  try { await A.skryf([{ coll: 'x', id: '1', data: { v: 2 } }]) } catch (e) { gegooi = e.slotVerloor === true }
  eis('slot: A se skryf ná oorname misluk heeltemal', gegooi && dok(db, 'x', '1').v === 1)
  await B.los()
  eis('slot: los → enigiemand mag', await A.neem())
}

// ── Die 31 dae ──
const SIMULASIE = { begin: '2027-01-04', dae: 31 }
const EPS = {}
const DUUR = { joyce15: [14, 15, 13, 16], encounter: [20, 18, 25, 22], equip_empower: [28, 30, 25, 33], talk_it_out: [50, 55, 45], therapy_theology: [50, 45, 52], back_porch: [40], lisa_bevere: [55, 50, 60], jesus_people: [45, 48, 52], girls_gone_bible: [58, 62, 55], life_church: [40, 45, 50], lakepointe: [38, 42, 47], church2819: [48, 52], transformation: [55, 50], daily_hope: [15, 26, 22] }
const net = valsNet()
for (const b of BRONNE) {
  EPS[b.id] = Array.from({ length: 24 }, (_, i) => {
    const min = DUUR[b.id][i % DUUR[b.id].length]
    return { t: `${b.titel} ${i}`, g: `${b.id}-${i}`, d: Date.UTC(2026, 6, 1) + i * 7 * 864e5, min, rss: `${min}:00` }
  })
  // Therapy & Theology se nuutste episode: RSS sê 50 minute, die LÊER is 95.
  if (b.id === 'therapy_theology') { EPS[b.id][23].rss = '50:00'; EPS[b.id][23].min = 95 }
  net.toevoere['https://feeds.example/' + b.id] = { etag: 'e-' + b.id, xml: rss(b.id, EPS[b.id]) }
  for (const e of EPS[b.id]) net.lêers[bronUrl(b.id, e.g)] = () => mp3(e.min * 60 + 0.5)
}
// Lisa Bevere se nuutste lêer is stukkend.
net.lêers[bronUrl('lisa_bevere', 'lisa_bevere-23')] = () => Buffer.alloc(40000, 3)
// Back Porch se toevoer gee 'n 403 (soos die egte Apple-adres vandag).
net.fout['https://feeds.example/back_porch'] = { n: 1e9, soort: 403 }
// The Encounter se toevoer: twee tydelike netwerkfoute.
net.fout['https://feeds.example/encounter'] = { n: 2, soort: 'net' }

const regteVir = id => ({ bewys: 'Skriftelike toestemming, e-pos van 2 Jan 2027', datum: '2027-01-02', onbeperk: true, herhaal: true, stoor: !['equip_empower', 'life_church'].includes(id) })
const env = { HOOP_RADIO_REGTE: JSON.stringify(Object.fromEntries(BRONNE.map(b => [b.id, regteVir(b.id)]))) }   // GEEN vennootsleutel nie: die lisensie staan by die versameling self

const db = valsDb(), berg = valsBerg()
const u = n => `https://firebasestorage.googleapis.com/v0/b/x/o/audio%2F${n}.mp3`
const EIE = []
for (let i = 0; i < 30; i++) EIE.push({ id: 'l' + i, soort: 'liedjie', naam: 'L' + i, url: u('l' + i), duur: 200 + i })
for (let i = 0; i < 6; i++) EIE.push({ id: 'k' + i, soort: 'klank', naam: 'K' + i, url: u('k' + i), duur: 4 })
for (let i = 0; i < 12; i++) EIE.push({ id: 't' + i, soort: 'tiktok', naam: 'T' + i, url: u('t' + i), duur: 90 })
EIE.push({ id: 'j', soort: 'jingle', naam: 'J', url: u('j'), duur: 6 }, { id: 'in', soort: 'tiktokIntro', naam: 'I', url: u('in'), duur: 5 })
db.v.hoopRadio = new Map([['_instellings', { data: { eksterne: true, jesusPod: true, musiekMeng: '2:1' }, tyd: 't0' }]])
async function laaiRadio() {
  const r = [...db.v.hoopRadio].filter(([id]) => id !== '_instellings').map(([id, d]) => ({ id, ...d.data }))
  return { items: EIE.concat(r), insRou: dok(db, 'hoopRadio', '_instellings') }
}
// Die invoerplek: 5 JesusPOD-snitte, een daarvan OOK in 'n tweede album, 3 eie, en 'n onbekende gids.
const JP = ['01-new-mercies', '02-he-is-faithful', '03-morning-song', '04-grace-again', '05-still']
JP.forEach((n, i) => berg.lêers.set(`audio/inkomend/jesuspod/joy-in-the-morning/${n}.mp3`, { grepe: mp3(150 + i * 10, { id3: { TIT2: n.slice(3), TCON: i % 2 ? 'Contemporary Christian' : 'Worship' } }), teken: '' }))
berg.lêers.set('audio/inkomend/jesuspod/best-of/07-new-mercies.mp3', { grepe: mp3(150, { id3: { TIT2: 'new-mercies', TCON: 'Worship' } }), teken: '' })
for (let i = 0; i < 3; i++) berg.lêers.set(`audio/inkomend/eie/my-album/0${i}-lied.mp3`, { grepe: mp3(190 + i), teken: 't' })
berg.lêers.set('audio/inkomend/vreemd/x/1.mp3', { grepe: mp3(120), teken: '' })

const e_posse = []
const stuurEpos = async m => { e_posse.push(m) }
let t = 0
const klok = () => t
const opsomming = { lopies: 0, skakels: 0, maksSkakels: 0, stappe: {} }
async function nag(om, { begroting = 25e3 } = {}) {
  // 'n Lopie plus die ketting (elke skakel 'n nuwe "funksie").
  t = om
  let skakels = 0, r
  do {
    r = await nagLopie({ db, berg, haal: net, klok, env, ...(await laaiRadio()), laaiItems: laaiRadio, begrotingMs: begroting, stuurEpos, eienaar: 'w' + t })
    for (const s of r.stappe) opsomming.stappe[s.soort] = (opsomming.stappe[s.soort] || 0) + 1
    // Elke stap kos tyd; die klok loop.
    t += r.stappe.length * 4e3 + 1000
    skakels++
  } while (r.werkOor && skakels < 30)
  opsomming.lopies++; opsomming.skakels += skakels; opsomming.maksSkakels = Math.max(opsomming.maksSkakels, skakels)
  return { r, skakels }
}

const begin = dagVanDatum(SIMULASIE.begin)
const uitsendings = [], gespeeldGuid = new Map(), oortredings = [], patroonFout = []
let herroep = null, middernagOor = 0
const middernag = []
const radioPerDag = {}
for (let d = 0; d < SIMULASIE.dae; d++) {
  const dag = begin + d
  const datum = datumVanDag(dag)
  // Dag 10: 'n nuwe JesusPOD-album. Dag 15: Transformation se toestemming word herroep.
  if (d === 10) ['01-hope-rising', '02-carry-me'].forEach((n, i) => berg.lêers.set(`audio/inkomend/jesuspod/hope-rising/${n}.mp3`, { grepe: mp3(170 + i), teken: '' }))
  if (d === 15) {
    herroep = dag
    const b = dok(db, 'hoopRadioBronne', 'transformation')
    db.v.hoopRadioBronne.get('transformation').data.regte = JSON.stringify({ ...JSON.parse(b.regte), onbeperk: false, verval: datumVanDag(dag - 1) })
  }
  // 02:15 met tot 'n uur se speling (Hobby), dan die herstel om 05:15.
  const speling = ((d * 7919) % 55) * 60e3
  const eerste = await nag(sa(datum + 'T02:15:00') + speling)
  await nag(sa(datum + 'T05:15:00'))
  if (d === 0) eis('dag 1: die eerste nag het die hele siklus voltooi', eerste.r.klaar === true || dok(db, 'hoopRadioWerk', 'nag').dag === dag, eerste.r.rede)
  const nagDok = dok(db, 'hoopRadioWerk', 'nag')
  eis(`${datum}: die nagtaak het vandag voltooi`, nagDok && nagDok.dag === dag, nagDok)

  // Wat 'n foon vandag sou kry: die radio + die plan (GET se vorm), net bronne wat nou mag.
  const { items, insRou } = await laaiRadio()
  const nou = sa(datum + 'T06:00:00')
  const bronDokke = new Map([...db.v.hoopRadioBronne].map(([id, x]) => [id, x.data]))
  const { bronSpeel } = await import('./_radioEksterne.mjs')
  const plan = await planItems(db, nou, b => bronSpeel(bronDokke.get(b), nou), items, insRou)
  const lys = dagRooster(items.concat(plan), insRou, dag)
  radioPerDag[dag] = { items: items.concat(plan), insRou, lys }
  const eps = new Map([...db.v.hoopRadioEpisodes].map(([id, x]) => [id, x.data]))
  const perUrl = new Map([...eps.values()].map(e => [e.url || e.bronUrl, e]))
  for (const p of plan.filter(i => i.soort === 'uitsending' && i.dag === dag)) {
    const gespeel = lys.filter(e => e.item.rol === 'ekstern' && String(e.item.id).startsWith(p.id + '#'))
    for (const e of gespeel) {
      const ep = perUrl.get(e.item.url)
      uitsendings.push({ dag, gleuf: p.gleuf, bron: ep && ep.bron, guid: ep && ep.guid, einde: e.einde, klaarVoor: p.klaarVoor, url: e.item.url })
      if (e.einde > p.klaarVoor + 1) oortredings.push({ datum, gleuf: p.gleuf, oor: (e.einde - p.klaarVoor) / 1000 })
      if (!ep || !(Number(ep.gemeetMs) > 0)) oortredings.push({ datum, ongemeet: e.item.url })
      else if (Math.abs(e.item.duur * 1000 - ep.gemeetMs) > 1) oortredings.push({ datum, verkeerdeDuur: e.item.duur, gemeet: ep.gemeetMs })
    }
  }
  // Middernag as EEN tydlyn: 'n foon se GET om 23:50, vandag en môre se rooster.
  {
    const laat = sa(datum + 'T23:50:00')
    const g = items.concat(await planItems(db, laat, b => bronSpeel(bronDokke.get(b), laat), items, insRou))
    const a = dagRooster(g, insRou, dag), m = dagRooster(g, insRou, dag + 1)
    const mn = (dag + 1) * 864e5 - 2 * 36e5, laas = a[a.length - 1]
    if (m[0].begin !== laas.einde) middernag.push({ datum, gaping: (m[0].begin - laas.einde) / 1000 })
    if (m[0].item.rol !== 'liedjie') middernag.push({ datum, eerste: m[0].item.rol })
    const oor = a.filter(e => e.einde > mn && ['intro', 'boodskap', 'ekstern', 'daagliks', 'dhIntro'].includes(e.item.rol))
    if (oor.length) middernag.push({ datum, losOorMiddernag: oor.map(e => e.item.rol) })
    const { opLug } = await import('../src/data/hoopRadio.js')
    if (laas.einde > mn + 1000) { const o = opLug(g, insRou, mn + 500); if (!o || o.item.url !== laas.item.url) middernag.push({ datum, opLug: o && o.item.rol }) }
    middernagOor += laas.einde > mn ? 1 : 0
  }
  // Die musiekpatroon: OWN, OWN, JESUSPOD — oor die daggrens heen.
  for (const e of lys) if (e.item.rol === 'liedjie' && Number.isFinite(e.item.musiekPos)) {
    const gas = e.item.soort === 'gasLiedjie'
    if (gas !== (e.item.musiekPos % 3 === 2)) patroonFout.push({ datum, pos: e.item.musiekPos, soort: e.item.soort })
  }
}

eis('31 dae: geen enkele GET of besoek was nodig nie (net die cron)', opsomming.lopies === 62)
eis('31 dae: elke nag het binne die ketting se perk klaargemaak', opsomming.maksSkakels < 30, opsomming)
eis('31 dae: daar was eksterne uitsendings', uitsendings.length >= 40, uitsendings.length)
eis('31 dae: GEEN uitsending het oor sy beskermde tyd geloop nie, GEEN ongemete opname nie', oortredings.length === 0, oortredings.slice(0, 5))
eis('31 dae: die musiekpatroon OWN·OWN·JESUSPOD hou oor elke grens', patroonFout.length === 0, patroonFout.slice(0, 5))
eis('middernag: die nuwe dag begin PRESIES waar gister se laaste item eindig, met \'n liedjie, en niks se boodskap/intro/program loop oor nie', middernag.length === 0, middernag.slice(0, 5))
eis('middernag: die oorgang is werklik getoets (\'n item het oor middernag geloop)', middernagOor >= 20, middernagOor)
{
  // Oor middernag: môre se eerste patroon-liedjie volg presies op vandag se laaste.
  let goedOor = 0, slegOor = []
  for (let d = 1; d < SIMULASIE.dae; d++) {
    const gister = radioPerDag[begin + d - 1], vandag = radioPerDag[begin + d]
    const laas = gister.lys.filter(e => e.begin < (begin + d) * 864e5 - 2 * 36e5 && Number.isFinite(e.item.musiekPos)).pop()
    const eerste = vandag.lys.find(e => Number.isFinite(e.item.musiekPos) && e.begin >= (begin + d) * 864e5 - 2 * 36e5)
    if (laas && eerste && eerste.item.musiekPos === laas.item.musiekPos + 1) goedOor++; else slegOor.push({ d, laas: laas && laas.item.musiekPos, eerste: eerste && eerste.item.musiekPos })
  }
  eis('middernag: die patroon se plek loop oor elke daggrens (30 van 30)', goedOor === 30, slegOor.slice(0, 4))
}
{
  const gas = uitsendings.length, perBron = {}
  for (const x of uitsendings) perBron[x.bron] = (perBron[x.bron] || 0) + 1
  eis('Back Porch (403) speel nooit, die res wel', !perBron.back_porch && Object.keys(perBron).length >= 10, perBron)
  const t95 = uitsendings.find(x => x.guid === 'therapy_theology-23')
  eis('verkeerde RSS-lengte (50 teen werklik 95 min): die opname speel NOOIT', !t95)
  const ep95 = dok(db, 'hoopRadioEpisodes', epId('therapy_theology', 'therapy_theology-23'))
  eis('verkeerde RSS-lengte: die werklike lengte is gemeet en die verskil aangeteken', ep95 && Math.abs(ep95.gemeetMs - 95 * 60e3) < 2000 && ep95.rssVerskil > 2500, ep95)
  eis('korrupte lêer: gemerk en nooit gespeel', dok(db, 'hoopRadioEpisodes', epId('lisa_bevere', 'lisa_bevere-23')).status === 'korrup' && !uitsendings.some(x => x.guid === 'lisa_bevere-23'))
  eis('herroepte toestemming: Transformation speel nie meer ná die herroeping nie', !uitsendings.some(x => x.bron === 'transformation' && x.dag >= herroep), uitsendings.filter(x => x.bron === 'transformation').map(x => datumVanDag(x.dag)))
  eis('herroepte toestemming: sy kopieë is opgeruim', ![...berg.lêers.keys()].some(p => p.includes('transformation')))
  const stoor = uitsendings.filter(x => !['equip_empower', 'life_church'].includes(x.bron))
  eis('met stoorreg: elke uitsending speel uit ONS Storage', stoor.every(x => /firebasestorage/.test(x.url)), stoor.filter(x => !/firebasestorage/.test(x.url)).slice(0, 2))
  eis('sonder stoorreg: direk van die uitgewer, gemeet', uitsendings.filter(x => ['equip_empower', 'life_church'].includes(x.bron)).every(x => /cdn\.example/.test(x.url)))
  const kopieë = [...berg.lêers.keys()].filter(p => p.startsWith('audio/radio_ep_'))
  const nouL = t, planL = JSON.parse(dok(db, 'hoopRadioPlan', 'huidig').plan)
  const nodig = new Set(planL.filter(e => e.begin >= nouL - 864e5 && e.begin <= nouL + 8 * 864e5).flatMap(e => e.keuses.map(k => 'audio/radio_ep_' + epId(e.bron, k.guid))))
  const oorbodig = kopieë.filter(p => !nodig.has(p.replace(/\.(mp3|m4a)$/, '')))
  eis('opruim: net die kopieë van die volgende agt dae bly oor', oorbodig.length === 0 && berg.verwyder_ > 20, { oorbodig: oorbodig.length, kopieë: kopieë.length, verwyder: berg.verwyder_ })
  // Geen herhaling binne 90 dae (24 episodes per bron, hoogstens 9 beurte in 31 dae).
  const laas = new Map(); let herhaal = 0
  for (const x of uitsendings) { if (laas.has(x.guid) && x.dag - laas.get(x.guid) < 90) herhaal++; laas.set(x.guid, x.dag) }
  eis('geen episode herhaal binne 90 dae nie', herhaal === 0, herhaal)
  eis('nuwe episodes eerste: elke bron se eerste uitsending is sy nuutste geskikte', ['joyce15', 'talk_it_out', 'jesus_people'].every(b => { const x = uitsendings.find(y => y.bron === b); return x && x.guid === `${b}-23` }))
  eis('Sondagaand: elke 7-pm-uitsending eindig voor 22:00', uitsendings.filter(x => x.gleuf === '7-pm').every(x => x.einde <= x.klaarVoor))
}
{
  const enc = dok(db, 'hoopRadioBronne', 'encounter')
  eis('tydelike netwerkfout: The Encounter het herstel en speel', enc.laasFout === '' && enc.pogings === 0 && uitsendings.some(x => x.bron === 'encounter'), enc)
  const bp = dok(db, 'hoopRadioBronne', 'back_porch')
  eis('403: Back Porch se pogings en wagtyd groei, die fout is aangeteken', bp.pogings >= 3 && /403/.test(bp.laasFout) && bp.volgendePoging > 0, bp)
  const oorBp = e_posse.filter(m => /Back Porch/.test(m.teks))
  eis('kennisgewing: Back Porch EEN keer per week, nie elke nag nie', oorBp.length >= 3 && oorBp.length <= 5, oorBp.length)
  eis('kennisgewing: die onbekende gids word gemeld', e_posse.some(m => /"vreemd"/.test(m.teks)))
  eis('kennisgewing: geen herstelde ding word gemeld nie (The Encounter)', !e_posse.some(m => /Encounter/.test(m.teks)))
  eis('kennisgewing: geen sleutel of privaat skakel in enige e-pos nie', !e_posse.some(m => /toets-net-hier|token=|audio%2F/.test(JSON.stringify(m))))
}
{
  const gas = [...db.v.hoopRadio].filter(([, d]) => d.data.soort === 'gasLiedjie')
  eis('invoer: 5 JesusPOD-snitte EEN keer (die duplikaat in "best-of" nie) + 2 nuwe', gas.length === 7, gas.map(([, d]) => d.data.naam))
  const nm = [...db.v.hoopRadioInhoud.values()].find(d => JSON.parse(d.data.verwysings).length === 2)
  eis('invoer: die duplikaat se tweede album is as VERWYSING bewaar', !!nm && JSON.parse(nm.data.verwysings).some(p => p.includes('best-of')))
  const nuut = gas.filter(([, d]) => /hope/i.test(d.data.album || ''))
  eis('invoer: die nuwe uitreiking (dag 10) is vanself bygevoeg', nuut.length === 2)
  eis('invoer: krediet, styl en gemete duur', gas.every(([, d]) => d.data.krediet === 'Music by JesusPOD.com' && d.data.duurMs > 0) && gas.some(([, d]) => d.data.styl === 'aanbidding') && gas.some(([, d]) => d.data.styl === 'kontemporer'))
  const eie = [...db.v.hoopRadio].filter(([, d]) => d.data.bron === 'inkomend' && d.data.soort === 'liedjie')
  eis('invoer: die eie versameling is Afrikaans', eie.length === 3 && eie.every(([, d]) => d.data.taal === 'af'))
  eis('invoer: die onbekende gids is NIE aangeraak nie', ![...db.v.hoopRadio.values()].some(d => /vreemd/.test(d.data.url || '')))
  eis('invoer: lêers sonder aflaai-teken het een gekry', berg.lêers.get('audio/inkomend/jesuspod/best-of/07-new-mercies.mp3').teken === 'nuut' && berg.lêers.get('audio/inkomend/jesuspod/joy-in-the-morning/02-he-is-faithful.mp3').teken === 'nuut')
  eis('invoer: niks word elke nag weer afgelaai nie', (opsomming.stappe.inkomend || 0) < 31 * 8, opsomming.stappe.inkomend)
}
{
  const stat = db.v.hoopRadioStatistiek ? [...db.v.hoopRadioStatistiek.values()].map(x => x.data) : []
  eis('statistiek: elke verbygegane dag is uit die rooster aangeteken', stat.length >= 29, stat.length)
  eis('statistiek: eie en gas, in getal en minute, en Afrikaans teen Engels', stat.some(s => s.gas > 0 && s.gasS > 0) && stat.every(s => s.eie > 0 && s.afS > 0) && stat.some(s => s.enS > 0))
  const hist = JSON.parse(dok(db, 'hoopRadioPlan', 'geskiedenis').speel)
  eis('geskiedenis: elke uitsending is een keer as gespeel aangeteken', Object.keys(hist).length >= uitsendings.filter(x => x.dag < begin + SIMULASIE.dae - 1).length * 0.95, [Object.keys(hist).length, uitsendings.length])
}
{
  // Goedkoop: 'n tweede lopie op 'n dag wat klaar is, kos net 'n handvol lesings.
  const voor = { ...db.tel }
  await nag(t + 3600e3)
  eis('goedkoop: \'n lopie op \'n klaar dag doen niks duurs nie', db.tel.commit - voor.commit <= 3 && net.log.length >= 0, { commit: db.tel.commit - voor.commit })
}

// ── Twee werkers tegelyk, en 'n werker wat halfpad sterf ──
{
  const db2 = valsDb(), berg2 = valsBerg(), net2 = valsNet()
  Object.assign(net2.toevoere, net.toevoere); Object.assign(net2.lêers, net.lêers)
  db2.v.hoopRadio = new Map([['_instellings', { data: { eksterne: true }, tyd: 't0' }]])
  let t2 = sa('2027-03-01T02:20:00')
  const k2 = () => t2
  const ctx = e => ({ db: db2, berg: berg2, haal: net2, klok: k2, env, items: EIE, insRou: { eksterne: true }, begrotingMs: 30e3, eienaar: e })
  // Die plan-commit val om terwyl twee werkers gelyk begin.
  db2.faal = w => w.some(x => x.coll === 'hoopRadioPlan' && x.id === 'huidig' && 'plan' in x.data)
  const [a, b] = await Promise.allSettled([nagLopie(ctx('A')), nagLopie(ctx('B'))])
  const besigeen = [a, b].filter(r => r.status === 'fulfilled' && r.value.besig).length
  eis('twee werkers gelyk: presies een werk, die ander sien die slot', besigeen === 1, [a, b].map(r => r.status + ' ' + (r.value ? r.value.rede : r.reason.message)))
  eis('onderbreking: die werker se plan-commit het omgeval', [a, b].some(r => r.status === 'rejected'))
  const naPlan = dok(db2, 'hoopRadioPlan', 'huidig')
  eis('onderbreking: GEEN halwe plan — daar is nog geen plan nie', !naPlan || !naPlan.plan)
  eis('onderbreking: die geskiedenis is ook nie half geskryf nie', !dok(db2, 'hoopRadioPlan', 'geskiedenis'))
  eis('onderbreking: die slot is in "finally" losgelaat', !(Number((dok(db2, 'hoopRadioWerk', 'slot') || {}).tot) > t2))
  // 'n Werker sterf met die slot in sy hand.
  await new Slot(db2, 'dood', k2).neem()
  const besig = await nagLopie(ctx('D'))
  eis('\'n dooie werker se slot keer eers', besig.besig === true)
  t2 += 151e3
  let r, n = 0
  do { r = await nagLopie(ctx('D')); t2 += 30e3; n++ } while (!r.klaar && n < 30)
  eis('ná verval neem die volgende oor en voltooi', r.klaar === true && dok(db2, 'hoopRadioPlan', 'huidig').plan, r.rede)
  const ids = [...db2.v.hoopRadioEpisodes.keys()]
  eis('geen duplikaat-episodes ná al die onderbrekings nie', new Set(ids).size === ids.length && ids.length <= BRONNE.length * 24)
}

// ── Die cron-eindpunt ──
{
  process.env.CRON_SECRET = 'toets-cron-geheim-1234'
  const antw = () => { const r = { kode: 0, lyf: null, koppe: {} }; return Object.assign(r, { status(k) { r.kode = k; return r }, json(l) { r.lyf = l; return r }, setHeader(k, v) { r.koppe[k] = v } }) }
  let r = antw()
  await cron({ headers: {}, query: {} }, r)
  eis('cron: sonder die geheim → 401', r.kode === 401)
  r = antw()
  await cron({ headers: { authorization: 'Bearer verkeerd' }, query: {} }, r)
  eis('cron: verkeerde geheim → 401', r.kode === 401)
  const db3 = valsDb(), net3 = valsNet(); Object.assign(net3.toevoere, net.toevoere); Object.assign(net3.lêers, net.lêers)
  const geroep = []
  const haal3 = async (url, o = {}) => { if (url.includes('/api/cron/hoop-radio')) { geroep.push({ url, auth: o.headers && o.headers.Authorization }); return { ok: true, status: 200 } } return net3(url, o) }
  let t3 = sa('2027-03-01T02:20:00')
  r = antw()
  await cron({ headers: { authorization: 'Bearer toets-cron-geheim-1234', host: 'www.dewaldscheepers.com' }, query: {} }, r, { db: db3, berg: valsBerg(), haal: haal3, klok: () => (t3 += 3e3), laaiRadio: async () => ({ items: EIE, insRou: { eksterne: true } }), begrotingMs: 20e3, stuurEpos: async () => {} })
  eis('cron: met die geheim → 200 en werk gedoen', r.kode === 200 && r.lyf.stappe > 0, r.lyf)
  eis('cron: werk oor → die volgende skakel is geroep, met die geheim in die kopstuk', r.lyf.volgende === true && geroep.length === 1 && geroep[0].url === 'https://www.dewaldscheepers.com/api/cron/hoop-radio?ketting=1' && geroep[0].auth === 'Bearer toets-cron-geheim-1234', geroep)
  eis('cron: geen geheim in die antwoord nie', !JSON.stringify(r.lyf).includes('toets-cron-geheim'))
  eis('cron: die ketting stop by 30', volgendeSkakel({ headers: { host: 'a.b' } }, 31).endsWith('ketting=31'))
  r = antw()
  await cron({ headers: { authorization: 'Bearer toets-cron-geheim-1234', host: 'x' }, query: { ketting: '30' } }, r, { db: db3, berg: valsBerg(), haal: haal3, klok: () => (t3 += 3e3), laaiRadio: async () => ({ items: EIE, insRou: { eksterne: true } }), begrotingMs: 5e3, stuurEpos: async () => {} })
  eis('cron: by skakel 30 word niks meer geroep nie', geroep.length === 1 && r.lyf.volgende === false)
  eis('cron: \'n vreemde gasheer word nie geroep nie', volgendeSkakel({ headers: { host: 'boos.net/x?y' } }, 1) === null)
}

// ── aandagNodig: net wat Dewald moet doen ──
{
  const nou = sa('2027-02-01T03:00:00')
  const p = aandagNodig({ nou, bronne: [
    { id: 'joyce15', aan: true, regte: JSON.stringify({ bewys: 'x', verval: '2027-02-10' }) },
    { id: 'encounter', aan: true, regte: JSON.stringify({ bewys: 'x', onbeperk: true }), sindsFout: nou - 3600e3, laasFout: 'netwerk' },
    { id: 'lakepointe', aan: true, regte: JSON.stringify({ bewys: 'x', onbeperk: true }), sindsFout: nou - 50 * 3600e3, laasFout: 'toevoer gee 410' },
  ] })
  eis('aandag: \'n toestemming wat binnekort verval', p.some(x => /joyce15|15 Minutes/.test(x.teks) && /verval/.test(x.teks)))
  eis('aandag: \'n fout van een uur is nog nie Dewald se probleem nie', !p.some(x => /Encounter/.test(x.teks)))
  eis('aandag: twee dae se fout wel', p.some(x => /Lakepointe/.test(x.teks) && /410/.test(x.teks)))
}

// ── JesusPOD se invoer: die katalogus → ons eie Storage, een keer per snit ──
{
  const jp = (a, t) => `https://jp-books.com/music/${a}/${t}.mp3`
  const alb = (id, genre, lang, artist, tracks) => ({ id, title: id.replace(/-/g, ' '), artist, genre, lang, downloadAllowed: true, tracks: tracks.map(([tid, title, duration]) => ({ id: tid, title, duration, mp3: jp(id, tid) })) })
  const kat = { updated: '2026-12-25', albums: [
    alb('worship-on-jesuspod-vol-1', 'Worship', 'en', 'JesusPOD', [['01-holy', 'Holy', 30], ['02-nuut', 'Net hier', 31]]),
    alb('holy-night', 'Worship', 'en', 'Grace Band', [['01-holy', 'Holy', 30], ['02-worthy', 'Worthy', 32]]),
    alb('dust-road', 'Country', 'en', 'Lone Pine', [['01-road', 'Gravel Road', 33]]),
    alb('quiet', 'Instrumental', 'both', 'Strings', [['01-still', 'Still', 34]]),
    alb('bars', 'Rap & Hip-Hop', 'en', 'MC', [['01-x', 'X', 30]]),
    alb('ninos', 'Kids', 'en', 'K', [['01-y', 'Y', 30]]),
    alb('alabanza', 'Spanish Worship', 'es', 'S', [['01-z', 'Z', 30]]),
    alb('boos', 'Worship', 'en', 'B', [['01-a', 'A', 30]]),
  ] }
  kat.albums[7].tracks[0].mp3 = 'https://jp-books.com.boos.net/music/boos/01-a.mp3'
  const k = kiesSnitte(kat)
  eis('jesuspod: net Worship, Country en Instrumental (en/both); rap, kinders en Spaans uit', k.every(x => ['holy-night', 'dust-road', 'quiet', 'worship-on-jesuspod-vol-1'].includes(x.album)), k.map(x => x.album))
  eis('jesuspod: \'n snit in die versamelalbum EN sy eie album speel by sy EIE album', k.filter(x => x.titel === 'Holy').length === 1 && k.find(x => x.titel === 'Holy').album === 'holy-night')
  eis('jesuspod: die versamelalbum se eie nuwe snit kom wel in', k.some(x => x.titel === 'Net hier'))
  eis('jesuspod: style uit die genre', k.find(x => x.album === 'dust-road').styl === 'country' && k.find(x => x.album === 'quiet').styl === 'instrumentaal' && k.find(x => x.album === 'holy-night').styl === 'aanbidding')
  eis('jesuspod: net jp-books.com/music/…mp3, presies die gasheer', isJpMp3(jp('a', 'b')) && !isJpMp3('https://jp-books.com.boos.net/music/a/b.mp3') && !isJpMp3('http://jp-books.com/music/a/b.mp3') && !isJpMp3('https://jp-books.com/partner/SLEUTEL/a/b.mp3') && !isJpMp3('https://jp-books.com/music/a/b.mp3?x=1') && !k.some(x => x.album === 'boos'))

  // 31 Des 2026: net die snitte in die lys (radioEngels.js) — 'n album se ander snitte, en ander albums, kom nie in nie.
  const kNet = kiesSnitte(kat, new Set(['holy-night/worthy', 'quiet/still']))
  eis('jesuspod: met \'n lys net daardie snitte (die nommer voor die naam tel nie)', kNet.map(x => x.id).join() === 'holy-night__02-worthy,quiet__01-still', kNet.map(x => x.id))
  const dbn = valsDb()
  let tn = sa('2027-01-04T02:20:00'); const sn = new Slot(dbn, 'jpn', () => tn); await sn.neem()
  const jn = await jesuspodStap({ db: dbn, berg: valsBerg(), haal: async url => url === KATALOGUS ? { ok: true, status: 200, json: async () => structuredClone(kat) } : { ok: false, status: 404 }, klok: () => (tn += 500), sinkGrens, slot: sn })
  eis('jesuspod: sonder `jpNet` geld die 50 — niks uit hierdie katalogus kom vanself in nie', jn.totaal === 0 && jn.bygevoeg === 0, jn)

  const dbj = valsDb(), bj = valsBerg()
  const grepe = { 'holy-night/01-holy': mp3(30), 'holy-night/02-worthy': mp3(32), 'dust-road/01-road': mp3(33), 'quiet/01-still': mp3(34), 'worship-on-jesuspod-vol-1/02-nuut': mp3(32) }   // "Net hier" is dieselfde OPNAME as Worthy
  const versoeke = []
  let katAf = false, eenKeerStukkend = 'dust-road/01-road'
  const haalj = async url => {
    versoeke.push(url)
    if (url === KATALOGUS) return katAf ? { ok: false, status: 503 } : { ok: true, status: 200, json: async () => structuredClone(kat) }
    const m = /^https:\/\/jp-books\.com\/music\/(.+)\.mp3$/.exec(url)
    if (m && m[1] === eenKeerStukkend) { eenKeerStukkend = ''; throw new Error('ECONNRESET') }
    if (m && grepe[m[1]]) { const b = grepe[m[1]]; return { ok: true, status: 200, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) } }
    return { ok: false, status: 404 }
  }
  let tj = sa('2027-01-04T02:20:00')
  const ctxj = () => { const s = new Slot(dbj, 'jp' + tj, () => tj); return { s, ctx: { db: dbj, berg: bj, haal: haalj, klok: () => (tj += 500), sinkGrens, slot: s, jpNet: null } } }
  let { s, ctx } = ctxj(); await s.neem()
  let j = await jesuspodStap(ctx)
  const items = () => [...(dbj.v.hoopRadio || new Map())].map(([id, d]) => ({ id, ...d.data })).filter(i => i.soort === 'gasLiedjie')
  eis('jesuspod: eerste lopie — 3 bygevoeg, 1 dieselfde opname, 1 netwerkfout wag', j.klaar && j.bygevoeg === 3 && j.bestaan === 1 && j.wag === 1, j)
  const it = items()
  eis('jesuspod: elke gasliedjie in ONS Storage onder audio/jesuspod/, met die krediet, die styl en die gemete lengte', it.length === 3 && it.every(i => /audio%2Fjesuspod%2F/.test(i.url) && i.krediet === 'Music by JesusPOD.com' && i.styl && i.taal === 'en' && i.duurMs > 29000 && i.kunstenaar), it)
  eis('jesuspod: geen jp-books-adres in \'n item nie', !JSON.stringify(it).includes('jp-books'))
  j = await jesuspodStap(ctx)
  eis('jesuspod: dieselfde nag weer → niks', j.klaar && j.bygevoeg === 0 && versoeke.filter(u => u === KATALOGUS).length === 1)
  tj = sa('2027-01-05T02:20:00'); ({ s, ctx } = ctxj()); await s.neem()
  const voor = versoeke.length
  j = await jesuspodStap(ctx)
  eis('jesuspod: die volgende nag — net die mislukte snit word weer gehaal, en kom in', j.bygevoeg === 1 && items().length === 4 && versoeke.slice(voor).filter(u => u !== KATALOGUS).length === 1, { j, nuut: versoeke.slice(voor) })
  kat.albums[2].tracks.push({ id: '02-new', title: 'New Release', duration: 31, mp3: jp('dust-road', '02-new') }); grepe['dust-road/02-new'] = mp3(31.5)
  tj = sa('2027-01-06T02:20:00'); ({ s, ctx } = ctxj()); await s.neem()
  j = await jesuspodStap(ctx)
  eis('jesuspod: \'n nuwe uitreiking in die katalogus kom vanself in', j.bygevoeg === 1 && items().some(i => i.naam === 'New Release'))
  katAf = true; tj = sa('2027-01-07T02:20:00'); ({ s, ctx } = ctxj()); await s.neem()
  j = await jesuspodStap(ctx)
  eis('jesuspod: die katalogus af → die musiek wat reeds hier is, bly; geen fout wat die nag stop nie', j.klaar && items().length === 5 && /503/.test(j.fout || ''))
}

console.log(`${goed} goed, ${sleg} sleg`)
console.log('stappe oor 31 dae:', JSON.stringify(opsomming))
process.exit(sleg ? 1 : 0)
