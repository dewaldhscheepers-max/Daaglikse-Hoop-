/* ── Watter gedeeltes op dieselfde dag verwys werklik na mekaar? ──
 *
 * Dewald: *"Onderskei tussen 'n gedokumenteerde besluit, 'n duidelike
 * Skrifverband en 'n moontlike tematiese ooreenkoms. Moenie die skrywer se
 * oorspronklike bedoeling raai en dit as 'n feit aanbied nie."*
 *
 * Die oorspronklike plan het geen notas oor HOEKOM gedeeltes saam staan nie
 * (die bronpakket se enigste veld daarvoor is die spoor). Hierdie skrif raai
 * dus nie — dit TEL. Vir elke dag soek dit in die kruisverwysings wat reeds in
 * die app is (Treasury of Scripture Knowledge + OpenBible.info, `public/gab/x`)
 * of 'n vers in die dag se NT-gedeelte na die dag se OT-gedeelte verwys, of
 * andersom. Wat dit vind, is 'n KANDIDAAT vir 'n egte verband, met die verse
 * daarby, sodat 'n mens dit kan nagaan.
 *
 * Dit skryf `docs/bybel365-verbande.md` en sê ook watter V1-pare V2 op
 * verskillende dae sit.
 *
 * Loop:  node skrifte/b365-verbande.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { NT, BESKERMDE_DAE, pareVan, sterk } from './_b365Verbande.mjs'

const lees = p => JSON.parse(readFileSync(new URL(p, import.meta.url)))
const V1 = lees('../public/bybel365.json')
const V2 = lees('../public/b365/v2.json')
const naam = g => `${g.b} ${g.h}${g.van ? `:${g.van}-${g.tot}` : ''}`
const dagVanV2 = g => V2.dae.findIndex(d => d.l.some(r => r[0] === g.b && r[1] === g.h)) + 1

const v1Pare = V1.dae.map(d => ({ d: d.d, pare: pareVan(d) }))
const v2Pare = V2.dae.map(d => ({ d: d.d, pare: pareVan(d) }))

let md = `# Skrifverbande op dieselfde dag — die interne lys

Gegenereer deur \`skrifte/b365-verbande.mjs\`. ’n **Kandidaat** is ’n plek waar die kruisverwysings
(TSK + OpenBible.info, CC BY 4.0) ’n vers in die dag se NT-gedeelte aan die dag se OT-gedeelte koppel.
Dit is nie self ’n bewys van die oorspronklike skrywer se bedoeling nie — die oorspronklike plan dra geen
notas daaroor nie. Die vyf beskermde pare kom uit Dewald se opdrag en is met die hand nagegaan.

Aard van die verband:
* **beskerm** — Dewald se lys; bly op sy dag in albei roosters (toetse in \`bybel365V2.toets.mjs\`).
* **sterk** — twee of meer kruisverwysings tussen die gedeeltes.
* **swak** — een kruisverwysing; dikwels ’n woord of beeld, nie ’n argument nie.

## Opsomming

* V1: ${v1Pare.filter(d => d.pare.length).length} dae met ten minste een kandidaat, ${v1Pare.filter(d => d.pare.some(sterk)).length} met ’n sterk een.
* V2: ${v2Pare.filter(d => d.pare.length).length} dae met ten minste een kandidaat, ${v2Pare.filter(d => d.pare.some(sterk)).length} met ’n sterk een.

## Sterk V1-pare wat V2 op verskillende dae sit

`
const gebreek = []
for (const { d, pare } of v1Pare) for (const p of pare.filter(sterk)) {
  const a = V2.dae.findIndex(dd => dd.l.some(r => r[0] === p.ot.b && r[1] === p.ot.h)) + 1
  const bDae = V2.dae.map((dd, i) => dd.l.some(r => r[0] === p.nt.b && r[1] === p.nt.h) ? i + 1 : 0).filter(Boolean)
  if (!bDae.includes(a)) gebreek.push({ d, p, a, bDae })
}
md += gebreek.length ? gebreek.map(({ d, p, a, bDae }) =>
  `* V1 Dag ${d}: ${naam(p.ot)} + ${naam(p.nt)} (${p.s.length} skakels) → V2 Dag ${a} en Dag ${bDae.join('/')}. Voorbeeld: ${p.s[0]}`).join('\n')
  : '* Geen.'
md += `\n\n## Elke dag in V1\n\n| Dag | Paar | Aard | Skakels (eerste drie) |\n|---|---|---|---|\n`
for (const { d, pare } of v1Pare) for (const p of pare) {
  const aard = BESKERMDE_DAE.has(d) ? 'beskerm' : sterk(p) ? 'sterk' : 'swak'
  md += `| ${d} | ${naam(p.ot)} + ${naam(p.nt)} | ${aard} | ${p.s.slice(0, 3).join('; ')} |\n`
}
writeFileSync(new URL('../docs/bybel365-verbande.md', import.meta.url), md)
console.log('V1 dae met kandidate:', v1Pare.filter(d => d.pare.length).length, ' sterk:', v1Pare.filter(d => d.pare.some(sterk)).length)
console.log('V2 dae met kandidate:', v2Pare.filter(d => d.pare.length).length, ' sterk:', v2Pare.filter(d => d.pare.some(sterk)).length)
console.log('sterk V1-pare wat V2 skei:', gebreek.length)
for (const g of gebreek.slice(0, 40)) console.log(' ', g.d, naam(g.p.ot), '+', naam(g.p.nt), g.p.s.length, '→', g.a, g.bDae.join('/'))
for (const d of BESKERMDE_DAE) console.log('beskerm', d, v1Pare[d - 1].pare.map(p => `${naam(p.ot)}+${naam(p.nt)}:${p.s.length}`).join(' '))
