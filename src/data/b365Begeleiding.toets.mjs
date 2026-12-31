/* Die daaglikse begeleiding (`public/b365/begeleiding.json`) — gekeur teen
 * die rooster en die EGTE Bybelteks.
 *
 * Dewald: *"As die leser nie die ontdekking met 'n spesifieke vers kan nagaan
 * nie, ondersoek dit weer."* Daarom eis hierdie toets dat elke verwysing in
 * die teks bestaan, en dat elke aanhaling tussen “ en ” woord vir woord in die
 * GAB staan — in een van die dag se hoofstukke of 'n hoofstuk wat genoem word.
 *
 * Loop met:  node src/data/b365Begeleiding.toets.mjs
 */
import { readFileSync } from 'node:fs'
import { gedeeltesVan } from './jaarplan.js'
import { ontleedSkrif } from './skrifVerwysing.js'
import { BOEKE } from './bybelBoeke.js'

let reg = 0, val = 0
function is(naam, kry, wag) {
  if (JSON.stringify(kry) === JSON.stringify(wag)) { reg++; return }
  val++
  console.log(`  VAL  ${naam}\n         kry: ${JSON.stringify(kry)}\n         wag: ${JSON.stringify(wag)}`)
}
const waar = (n, k) => is(n, !!k, true)

const lees = p => JSON.parse(readFileSync(new URL(p, import.meta.url)))
const B = lees('../../public/b365/begeleiding.json')
const V1 = lees('../../public/bybel365.json')
const V2 = lees('../../public/b365/v2.json')
const kas = {}
const boek = k => kas[k] || (kas[k] = lees(`../../public/gab/${k}.json`))
const w = t => String(t || '').split(/\s+/).filter(Boolean).length
const plat = t => String(t).replace(/[’‘]/g, "'").replace(/\s+/g, ' ').toLowerCase()

/* Al die verwysings in 'n stuk teks: "Genesis 4:7", "Matteus 7:25 en 27",
   "Levitikus 6:12–13". Gee [boek, hoofstuk, vers] terug. */
const NAME = [...Object.values(BOEKE), 'Psalm']
  .sort((a, b) => b.length - a.length).map(n => n.replace(/ /g, '\\s')).join('|')
function verwysings(t) {
  const uit = []
  const re = new RegExp(`(${NAME}) (\\d+):(\\d+)(?:[–-](\\d+))?`, 'g')
  let m
  while ((m = re.exec(t))) {
    const s = ontleedSkrif(`${m[1]} ${m[2]}:${m[3]}`)
    uit.push({ teks: m[0], boek: s && s.boek, hoofstuk: Number(m[2]), van: Number(m[3]), tot: Number(m[4] || m[3]) })
  }
  return uit
}
function bestaan(r) {
  try { const v = boek(r.boek).hoofstukke[r.hoofstuk - 1]; return !!v && r.van >= 1 && r.tot <= v.length && r.tot >= r.van } catch { return false }
}

let v2Gelyk = 0
const gebruik = { titel: new Map(), gebed: new Map(), doen: new Map(), kyk: new Map() }

for (const [n, d] of Object.entries(B.dae)) {
  console.log(`\n── Dag ${n}: ${d.titel} ──`)
  const v1 = gedeeltesVan(V1, n).map(g => g.sleutel)
  is('die begeleiding hoort by V1 se Dag ' + n, d.skrif, v1)
  /* V2 kry dieselfde teks net waar sy dag DIESELFDE Skrif het
     (`begeleidingVir`); 'n ander dag kry niks. Dit word net getel. */
  if (JSON.stringify(gedeeltesVan(V2, n).map(g => g.sleutel)) === JSON.stringify(v1)) v2Gelyk++

  for (const k of ['titel', 'kyk', 'doen', 'gebed']) waar(`${k} bestaan`, String(d[k] || '').trim().length > 5)
  /* Dewald, 1 Januarie 2027: titel, een besonderheid, "Hoekom lees ons dit
     saam?", een toepassing, 'n kort gebed. GEEN ekstra vrae en antwoorde nie;
     "Help my verstaan" net waar 'n gedeelte dit werklik nodig het. */
  waar('geen "Dink hieroor"-vraag en antwoord nie', !('vraag' in d) && !('antwoord' in d))
  waar(`"Help my verstaan" hoogstens twee, elkeen 'n vraag (${(d.help || []).length})`,
    (d.help || []).length <= 2 && (d.help || []).every(h => /\?(\s*\(.*\))?$/.test(h.kop.trim()) && w(h.teks) <= 70))
  waar('verband het teks', d.verband && d.verband.teks && ['saam', 'nader'].includes(d.verband.soort))
  waar('gebed begin met "Vader"', /^Vader,/.test(d.gebed))
  waar('gebed eindig met "In Jesus se Naam. Amen."', d.gebed.endsWith('In Jesus se Naam. Amen.'))
  const kern = w(d.kyk) + w(d.verband.teks) + w(d.doen) + w(d.gebed)
  /* Dewald, 1 Januarie 2027: "tot ongeveer 200 woorde indien die inhoud dit
     regverdig. Moenie uitstekende Bybelse leringe verloor bloot om die
     woordtelling te verminder nie." */
  waar(`kern-begeleiding ongeveer 100–210 woorde (${kern})`, kern >= 100 && kern <= 210)
  waar('“Kyk hiervoor” is EEN sin', (d.kyk.match(/[.?!](\s|$)/g) || []).length <= 2)
  waar('geen naam van Dewald onder versinde verhale', !/Dewald/.test(JSON.stringify(d)))

  for (const [k, m] of Object.entries(gebruik)) {
    const s = plat(d[k])
    if (m.has(s)) is(`${k} herhaal Dag ${m.get(s)}`, true, false)
    m.set(s, n)
  }

  // Elke verwysing bestaan; elke aanhaling staan in die teks.
  const velde = [d.kyk, d.verband.teks, d.doen, ...(d.help || []).map(h => h.teks)]
  for (const t of velde) {
    for (const r of verwysings(t)) waar(`verwysing bestaan: ${r.teks}`, r.boek && bestaan(r))
    const hoofstukke = new Set([...d.skrif.map(s => s.split(':')[0]), ...verwysings(t).map(r => `${r.boek} ${r.hoofstuk}`)])
    const bron = plat([...hoofstukke].map(h => { const [b, c] = h.split(' '); try { return boek(b).hoofstukke[c - 1].join(' ') } catch { return '' } }).join(' '))
    for (const q of t.matchAll(/“([^”]+)”/g)) {
      for (const stuk of q[1].split('…').map(s => s.trim()).filter(s => s.length >= 6)) {
        waar(`aanhaling in die GAB: “${stuk.slice(0, 50)}”`, bron.includes(plat(stuk)))
      }
    }
  }
}

console.log('\n── Die hele jaar ──')
for (let n = 1; n <= V1.dae.length; n++) waar(`Dag ${n} het begeleiding`, !!B.dae[String(n)])
is('net 365 dae', Object.keys(B.dae).length, V1.dae.length)
console.log(`  (V2 deel ${v2Gelyk} dae se Skrif met V1, en kry daar dieselfde teks)`)

console.log('\n── Boekinleidings by die eerste ontmoeting ──')
is('al 66 boeke het ’n inleiding', Object.keys(B.boeke).sort(), Object.keys(BOEKE).sort())
for (const [b, i] of Object.entries(B.boeke)) {
  waar(`inleiding vir ${b}: naam, 50–130 woorde, kyk (${w(i.teks)})`, i.naam === BOEKE[b] && w(i.teks) >= 50 && w(i.teks) <= 130 && w(i.kyk) >= 4)
  for (const t of [i.teks, i.kyk]) for (const r of verwysings(t)) waar(`${b}-inleiding se verwysing bestaan: ${r.teks}`, r.boek && bestaan(r))
}

console.log('\n── Die terugblikke ──')
const weke = Math.floor(V1.dae.length / 7)
is('een terugblik vir elke week', Object.keys(B.terugblik).map(Number).sort((a, b) => a - b), Array.from({ length: weke }, (_, i) => i + 1))
const titels = new Set()
for (const [wk, t] of Object.entries(B.terugblik)) {
  waar(`week ${wk}: titel, ontdekking en vraag`, t.titel && t.ontdekking && /\?$/.test(t.vraag.trim()))
  waar(`week ${wk}: kort (${w(t.ontdekking) + w(t.vraag)} woorde)`, w(t.ontdekking) + w(t.vraag) <= 110)
  waar(`week ${wk}: titel uniek`, !titels.has(t.titel)); titels.add(t.titel)
  const dae = Array.from({ length: 7 }, (_, i) => B.dae[String((wk - 1) * 7 + i + 1)]).filter(Boolean)
  const hst = new Set(dae.flatMap(d => d.skrif.map(s => s.split(':')[0])))
  for (const r of verwysings(t.ontdekking)) {
    waar(`week ${wk} se verwysing bestaan: ${r.teks}`, bestaan(r))
    waar(`week ${wk} praat net oor sy eie dae: ${r.teks}`, hst.has(`${r.boek} ${r.hoofstuk}`))
  }
  const bron = plat([...hst].map(h => { const [b, c] = h.split(' '); return boek(b).hoofstukke[c - 1].join(' ') }).join(' '))
  for (const q of t.ontdekking.matchAll(/“([^”]+)”/g)) for (const stuk of q[1].split('…').map(s => s.trim()).filter(s => s.length >= 6))
    waar(`week ${wk} se aanhaling in die GAB: “${stuk.slice(0, 50)}”`, bron.includes(plat(stuk)))
}

console.log(`\n${reg} reg, ${val} vals\n`)
process.exit(val ? 1 : 0)
