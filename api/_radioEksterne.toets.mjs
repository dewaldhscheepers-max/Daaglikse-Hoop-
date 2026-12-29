// node api/_radioEksterne.toets.mjs
//
// Die eksterne programme se BEDIENER-siklus teen 'n vals Firestore, 'n vals
// internet en 'n vals Storage: sinkroniseer, beplan, kopieer, die slot, die
// goedkoop hek, en dat twee lopies nooit iets twee keer doen nie.
import { werkStap, sinkGrens, epId, skoonRegte, isVerval, planItems, bouPlan, sinkroonBron } from './_radioEksterne.mjs'
import { dagVanDatum } from '../src/data/radioEksterne.js'

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d !== undefined ? JSON.stringify(d).slice(0, 300) : '') } }
const sa = s => Date.parse(s + '+02:00')

function valsDb() {
  const v = {}, tel = { lees: 0, lys: 0, skryf: 0 }
  const kol = n => (v[n] = v[n] || new Map())
  return {
    v, tel,
    async lysDokke(n) { tel.lys++; return [...kol(n).entries()].map(([id, d]) => ({ id, ...d })) },
    async leesDok(n, id) { tel.lees++; const d = kol(n).get(id); return d ? { id, ...d } : null },
    async skryfDok(n, id, data) { tel.skryf++; kol(n).set(id, { ...(kol(n).get(id) || {}), ...data }); return data },
    async veeDok(n, id) { kol(n).delete(id) },
    async skep(n, id, data) { if (kol(n).has(id)) return false; kol(n).set(id, data); return true },
  }
}
const rss = eps => `<rss><channel>${eps.map(e => `<item><title>${e.t}</title><guid>${e.g}</guid><pubDate>${new Date(e.d).toUTCString()}</pubDate><enclosure url="https://cdn.pod.example/${e.g}.mp3" type="audio/mpeg"/><itunes:duration>${e.s}</itunes:duration></item>`).join('')}</channel></rss>`
function valsNet(toevoere) {
  const log = []
  async function haal(url, o = {}) {
    log.push(url)
    const k = (o.headers || {})
    if (toevoere[url]) {
      const t = toevoere[url]
      if (k['If-None-Match'] && k['If-None-Match'] === t.etag) return { ok: false, status: 304, headers: new Map(), text: async () => '' }
      return { ok: true, status: 200, headers: new Map([['etag', t.etag]]), text: async () => t.xml }
    }
    if (url.startsWith('https://cdn.pod.example/')) return { ok: true, status: 200, headers: new Map([['content-type', 'audio/mpeg'], ['content-length', '20000']]), arrayBuffer: async () => new Uint8Array(20000).buffer }
    return { ok: false, status: 404, headers: new Map(), text: async () => '' }
  }
  haal.log = log
  return haal
}
const opgelaai = []
async function opslaan(pad, grepe) { opgelaai.push(pad); return `https://firebasestorage.googleapis.com/v0/b/x/o/${encodeURIComponent(pad)}?alt=media&token=t` }

eis('sinkGrens 03:00 → vandag 02:15', sinkGrens(sa('2027-01-04T03:00:00')) === sa('2027-01-04T02:15:00'))
eis('sinkGrens 01:00 → gister 02:15', sinkGrens(sa('2027-01-04T01:00:00')) === sa('2027-01-03T02:15:00'))
eis('skoonRegte: wagDae perke', skoonRegte({ wagDae: 2 }).wagDae === 90 && skoonRegte({ wagDae: 30 }).wagDae === 30)
eis('skoonRegte: herhaal net true', skoonRegte({ herhaal: 'ja' }).herhaal === false)
eis('isVerval', isVerval({ verval: '2027-01-01' }, sa('2027-01-02T00:00:01')) && !isVerval({ verval: '2027-01-01' }, sa('2027-01-01T23:00:00')))

const BEWYS = { bewys: 'skriftelike toestemming per e-pos, 2 Jan 2027', stoor: true, onbeperk: true }
const nou0 = sa('2027-01-04T03:00:00')                    // Maandag
const eps = Array.from({ length: 12 }, (_, i) => ({ t: 'Ep ' + i, g: 'joy-' + i, d: Date.UTC(2026, 11, i + 1), s: '22:00' }))
const tt = Array.from({ length: 8 }, (_, i) => ({ t: 'TT ' + i, g: 'tt-' + i, d: Date.UTC(2026, 11, i + 1), s: '55:00' }))
const net = valsNet({
  'https://feeds.example/joyce': { etag: 'e1', xml: rss(eps.concat([{ t: 'Trailer for season 2', g: 'joy-tr', d: Date.UTC(2026, 11, 30), s: '1:30' }])) },
  'https://feeds.example/tt': { etag: 'e2', xml: rss(tt) },
})
const db = valsDb()
const ins = { eksterne: true }
const u = n => `https://firebasestorage.googleapis.com/v0/b/x/o/audio%2F${n}.mp3`
const RADIO = []
for (let i = 0; i < 20; i++) RADIO.push({ id: 'l' + i, soort: 'liedjie', naam: 'L' + i, url: u('l' + i), duur: 200 })
for (let i = 0; i < 6; i++) RADIO.push({ id: 'k' + i, soort: 'klank', naam: 'K' + i, url: u('k' + i), duur: 4 })
for (let i = 0; i < 10; i++) RADIO.push({ id: 't' + i, soort: 'tiktok', naam: 'T' + i, url: u('t' + i), duur: 90 })
db.v.hoopRadioBronne = new Map([
  ['joyce15', { aan: true, toevoer: 'https://feeds.example/joyce', regte: JSON.stringify(BEWYS) }],
  ['therapy_theology', { aan: true, toevoer: 'https://feeds.example/tt', regte: JSON.stringify({ ...BEWYS, stoor: false }) }],
  ['encounter', { aan: true, toevoer: 'https://feeds.example/x', regte: JSON.stringify({}) }],          // geen bewys → speel nie
])

{
  const af = await werkStap(db, net, opslaan, { items: RADIO, insRou: {}, nou: nou0 })
  eis('skakelaar af: niks', af.gedoen === null && af.rede === 'af')
  const stappe = []
  let t = nou0
  for (let i = 0; i < 20; i++) {
    t += 11 * 60e3                                                  // elke stap in 'n nuwe slot-emmer
    const r = await werkStap(db, net, opslaan, { items: RADIO, insRou: ins, nou: t })
    stappe.push(r.gedoen || r.rede)
    if (!r.gedoen) break
  }
  eis('die siklus: sinkroon ×2, plan, kopieë, plan, klaar', stappe[0] === 'sinkroon' && stappe[1] === 'sinkroon' && stappe[2] === 'plan' && stappe.includes('kopie') && stappe[stappe.length - 1] === 'niks te doen', stappe)
  eis('net bronne MET toestemming is gelees', !net.log.includes('https://feeds.example/x'))
  const epDokke = [...db.v.hoopRadioEpisodes.values()]
  eis('die lokprent is nie ingevoer nie', !epDokke.some(e => e.guid === 'joy-tr'))
  eis('12 + 8 episodes', epDokke.length === 20)
  const p = JSON.parse(db.v.hoopRadioPlan.get('huidig').plan)
  eis('die plan: Maandag + Donderdag Joyce en Maandag-aand TT', p.some(e => e.gleuf === '1-am' && e.episode) && p.some(e => e.gleuf === '1-pm' && e.episode) && p.some(e => e.gleuf === '4-am'))
  eis('geen gleuf vir die bron sonder bewys', !p.some(e => e.bron === 'encounter'))
  eis('net bronne met stoorreg word gekopieer', opgelaai.length > 0 && opgelaai.every(x => x.includes('joyce15')))
  eis('net binne drie dae gekopieer', opgelaai.length <= 4 * 2, opgelaai.length)
  const nuweMa = p.find(e => e.gleuf === '1-am' && e.dag === dagVanDatum('2027-01-04'))
  eis('ná die kopie speel ons EIE lêer', nuweMa.episode.url.startsWith('https://firebasestorage.googleapis.com/'), nuweMa.episode.url)
  const tt1 = p.find(e => e.gleuf === '1-pm')
  eis('sonder stoorreg: die uitgewer se lêer', tt1.episode.url.startsWith('https://cdn.pod.example/'))
  const items = await planItems(db)
  eis('openbare items: geen bewys, regte of e-pos', items.length > 0 && !JSON.stringify(items).match(/bewys|regte|stoor|toestemming/))

  // ── Die goedkoop hek: ná "niks te doen" kos 'n GET EEN lesing ──
  const voor = { ...db.tel }
  const r = await werkStap(db, net, opslaan, { items: RADIO, insRou: ins, nou: t + 60e3 })
  eis('goedkoop hek: niks te doen', r.gedoen === null)
  eis('goedkoop hek: een lesing, geen lys, geen skryf', db.tel.lees - voor.lees === 1 && db.tel.lys === voor.lys && db.tel.skryf === voor.skryf, { lees: db.tel.lees - voor.lees, lys: db.tel.lys - voor.lys, skryf: db.tel.skryf - voor.skryf })

  // ── Die slot: twee werkers in dieselfde emmer → net een werk ──
  await db.skryfDok('hoopRadioPlan', 'huidig', { vuil: true })
  const [a, b] = await Promise.all([werkStap(db, net, opslaan, { items: RADIO, insRou: ins, nou: t + 30 * 60e3 }), werkStap(db, net, opslaan, { items: RADIO, insRou: ins, nou: t + 30 * 60e3 + 1000 })])
  eis('slot: presies een werk', [a, b].filter(x => x.gedoen).length === 1 && [a, b].some(x => x.rede === 'iemand anders werk'), [a, b])

  // ── Môre: voorwaardelike lees (304), geen duplikate, en gister aangeteken ──
  const môre = sa('2027-01-05T03:00:00')
  const epsVoor = db.v.hoopRadioEpisodes.size
  let tm = môre
  for (let i = 0; i < 20; i++) { tm += 11 * 60e3; const x = await werkStap(db, net, opslaan, { items: RADIO, insRou: ins, nou: tm }); if (!x.gedoen) break }
  eis('môre: geen nuwe episode-dokumente (304)', db.v.hoopRadioEpisodes.size === epsVoor)
  const gesk = JSON.parse(db.v.hoopRadioPlan.get('geskiedenis').speel)
  eis('môre: Maandag se twee programme is aangeteken', Object.keys(gesk).length === 2, gesk)
  const p2 = JSON.parse(db.v.hoopRadioPlan.get('huidig').plan)
  const gebruik = p2.filter(e => e.episode).map(e => e.episode.guid)
  eis('môre: gister se episodes word nie weer bespreek nie', !gebruik.some(g => g in gesk))
  eis('môre: geen episode twee keer in die vooruitrooster', new Set(gebruik).size === gebruik.length)
  // Twee keer beplan op dieselfde dag: niks word dubbel aangeteken nie.
  await bouPlan(db, { items: RADIO, insRou: ins, nou: tm + 3600e3 })
  eis('dubbele beplanning: die geskiedenis bly dieselfde', JSON.stringify(JSON.parse(db.v.hoopRadioPlan.get('geskiedenis').speel)) === JSON.stringify(gesk))
  const log = db.v.hoopRadioPlan.get('log').rye
  eis('logboek: invoer, kopie, plan en gespeel', ['invoer', 'kopie', 'plan', 'gespeel'].every(s => log.some(r => r.soort === s)))
}

// ── 'n Toevoer wat misluk ──
{
  const db2 = valsDb()
  db2.v.hoopRadioBronne = new Map([['joyce15', { aan: true, toevoer: 'https://feeds.example/stukkend', regte: JSON.stringify(BEWYS) }]])
  const r = await sinkroonBron(db2, valsNet({}), { id: 'joyce15', ...db2.v.hoopRadioBronne.get('joyce15') }, nou0)
  eis('stukkende toevoer: fout aangeteken, niks ingevoer', r.fout === '404' && !db2.v.hoopRadioEpisodes && db2.v.hoopRadioBronne.get('joyce15').laasFout.includes('404'))
  const w = await werkStap(db2, valsNet({}), opslaan, { items: RADIO, insRou: ins, nou: nou0 + 60e3 })
  eis('ná die fout: die plan word steeds gebou (leeg) — die radio speel sy eie rondte', w.gedoen === 'sinkroon' || w.gedoen === 'plan')
}

eis('epId: stabiel en veilig', epId('joyce15', 'a/b?c') === epId('joyce15', 'a/b?c') && /^joyce15_[0-9a-f]{20}$/.test(epId('joyce15', 'x')))

console.log(`\n${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
