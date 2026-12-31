import { readFileSync, writeFileSync } from 'node:fs'
const R = new URL('../', import.meta.url).pathname
const J = await import(R + 'src/data/jaarplan.js')
const { boekNaam } = await import(R + 'src/data/bybelBoeke.js')
const lees = p => JSON.parse(readFileSync(R + p))
const beg = lees('public/b365/begeleiding.json')
const V1 = lees('public/bybel365.json'), V2 = lees('public/b365/v2.json')
const W = lees('public/b365/woorde-v1.json')
const naam = g => J.verwysing(g, boekNaam)
const uit = { weergawe: beg.weergawe, boeke: beg.boeke, terugblik: beg.terugblik, dae: [] }
for (let d = 1; d <= 7; d++) {
  const b = beg.dae[String(d)]
  const gs = J.gedeeltesVan(V1, d, W.woorde)
  const woorde = gs.reduce((a, g) => a + (g.woorde || 0), 0)
  const v2 = J.gedeeltesVan(V2, d).map(g => g.sleutel)
  uit.dae.push({ dag: d, ...b,
    gedeeltes: gs.map(g => ({ naam: naam(g), afd: J.afdelingVan(g.boek), boek: g.boek, h: g.hoofstuk })),
    leestyd: woorde ? `Leestyd: ${J.leestyd(woorde).toLowerCase()}` : '',
    kop: b.verband && b.verband.soort === 'nader' ? "Kyk 'n bietjie nader" : 'Hoekom lees ons dit saam?',
    opV2: JSON.stringify(v2) === JSON.stringify(b.skrif), v2: v2 })
}
// waar die inleidings wys: die eerste dag waarop die boek se hoofstuk 1 gelees word
uit.inleidingDag = Object.fromEntries(Object.keys(beg.boeke).map(k => [k, V1.dae.findIndex(d => d.l.some(r => r[0] === k)) + 1]))
writeFileSync(process.argv[2], JSON.stringify(uit, null, 1))
