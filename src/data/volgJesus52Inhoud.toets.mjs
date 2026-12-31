/* VOLG JESUS · 52 dae — die inhoud teen Dewald se finale lêer.
 *
 *   node src/data/volgJesus52Inhoud.toets.mjs
 *
 * Die JSON wat die app lees, word TERUG in die bron se vorm gebou en greep
 * vir greep teen skrifte/bron/volg-jesus-52-dae.md gekeur. Geen woord kan dus
 * afgekap, herskryf of verskuif wees sonder dat dit hier val nie. Elke
 * Skrifverwysing word teen die egte GAB in public/gab/ gekeur. */
import { readFileSync, existsSync } from 'node:fs'
import { ontleedBron, gedeeltesUit } from './volgJesus52Bron.js'

let goed = 0, sleg = 0
const eis = (naam, ja, info) => { if (ja) goed++; else { sleg++; console.log('✗', naam, info === undefined ? '' : JSON.stringify(info).slice(0, 300)) } }

const md = readFileSync(new URL('../../skrifte/bron/volg-jesus-52-dae.md', import.meta.url), 'utf8')
const json = JSON.parse(readFileSync(new URL('../../public/volg-jesus/52.json', import.meta.url), 'utf8'))
const dae = json.dae

eis('presies 52 dae', dae.length === 52)
eis('dagnommers 1..52, uniek, in volgorde', dae.every((d, i) => d.dag === i + 1) && new Set(dae.map(d => d.dag)).size === 52)
eis('die bouskrif se ontleding is DIESELFDE as die gestoorde JSON',
  JSON.stringify(ontleedBron(md).dae) === JSON.stringify(dae))
eis('die bron self ontleed sonder foute', ontleedBron(md).foute.length === 0, ontleedBron(md).foute)

/* Bou die bron terug uit die JSON. */
const terug = '# VOLG JESUS — 52 DAE\n\n' + dae.map(d =>
  `## DAG ${d.dag} — ${d.titel}\n\n**Skrif:** ${d.skrif}\n\n` +
  d.paragrawe.map(p => p.soort === 'kern' ? `**${p.teks}**` : p.teks).join('\n\n')
).join('\n\n---\n\n') + '\n'
eis('die JSON gee die bron GREEP VIR GREEP terug', terug === md,
  (() => { for (let i = 0; i < Math.max(terug.length, md.length); i++) if (terug[i] !== md[i]) return { by: i, bron: md.slice(i - 40, i + 40), json: terug.slice(i - 40, i + 40) }; return null })())

/* Woordtelling per dag teen die bron se eie stuk. */
const stukke = md.split(/\n(?=## )/).slice(1)
let woordeBron = 0, woordeJson = 0
dae.forEach((d, i) => {
  const wb = stukke[i].replace(/\*\*Skrif:\*\*/, '').replace(/\*\*/g, '').replace(/^## DAG \d+ — /, '').replace(/---\s*$/, '').split(/\s+/).filter(Boolean).length
  const wj = [d.titel, d.skrif, ...d.paragrawe.map(p => p.teks)].join(' ').split(/\s+/).filter(Boolean).length
  woordeBron += wb; woordeJson += wj
  eis(`Dag ${d.dag}: ${wj} woorde, dieselfde as die bron`, wb === wj, { wb, wj })
  eis(`Dag ${d.dag}: presies een kernlyn`, d.paragrawe.filter(p => p.soort === 'kern').length === 1)
  eis(`Dag ${d.dag}: eindig met 'n gebed ("Amen.")`, d.paragrawe.at(-1).soort === 'gebed' && d.paragrawe.at(-1).teks.endsWith('Amen.'))
  eis(`Dag ${d.dag}: 'n titel`, d.titel.length > 3)
  eis(`Dag ${d.dag}: elke gedeelte ontleed`, d.gedeeltes.length === gedeeltesUit(d.skrif).length && d.gedeeltes.length >= 1)
  /* Niks van die ou program nie. */
  const rou = JSON.stringify(d)
  eis(`Dag ${d.dag}: geen stem, wallpaper, groep of vraag`,
    !/stemboodskap|wallpaper|groep(?!e van)|"vraag"|antwoord"|"audio|\.mp3|\.webp/i.test(Object.keys(d).join(' ') + rou.replace(/"teks":"[^"]*"/g, '')))
})
console.log(`  woorde: bron ${woordeBron}, app ${woordeJson}`)

/* Afrikaanse karakters bly ongeskonde. */
for (const c of ['ê', 'ë', 'é', 'ô', 'û', 'ï', '’', '“', '”', '—', '–', '…']) {
  /* Die "—" in "## DAG n — TITEL" en die lêer se kop is struktuur, nie teks. */
  const inBron = md.replace(/^#+ (VOLG JESUS|DAG \d+) — /gm, '').split(c).length - 1
  const inJson = dae.map(d => [d.titel, d.skrif, ...d.paragrawe.map(p => p.teks)].join(' ')).join(' ').split(c).length - 1
  eis(`karakter ${c}: ${inBron} keer, dieselfde in die app`, inBron === inJson && inBron > 0 || (inBron === 0 && inJson === 0), { inBron, inJson })
}

/* Elke gedeelte bestaan in die GAB. */
const gab = {}
for (const d of dae) for (const g of d.gedeeltes) {
  const p = new URL(`../../public/gab/${g.boek}.json`, import.meta.url)
  if (!existsSync(p)) { eis(`Dag ${d.dag}: GAB-lêer ${g.boek}`, false); continue }
  gab[g.boek] = gab[g.boek] || JSON.parse(readFileSync(p, 'utf8')).hoofstukke
  const hs = gab[g.boek][g.hoofstuk - 1]
  eis(`Dag ${d.dag}: ${g.verwysing} — hoofstuk bestaan`, Array.isArray(hs))
  if (!hs) continue
  eis(`Dag ${d.dag}: ${g.verwysing} — vers ${g.vers} bestaan`, g.vers >= 1 && g.vers <= hs.length)
  if (g.versTot !== null) eis(`Dag ${d.dag}: ${g.verwysing} — eindvers ${g.versTot} bestaan`, g.versTot > g.vers && g.versTot <= hs.length)
  else eis(`Dag ${d.dag}: ${g.verwysing} — een vers`, /:\d+$/.test(g.verwysing))
}

console.log(`${goed} toetse geslaag${sleg ? `, ${sleg} GEFAAL` : ''}`)
if (sleg) process.exit(1)
