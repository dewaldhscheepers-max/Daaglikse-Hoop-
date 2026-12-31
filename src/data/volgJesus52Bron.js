/* ── VOLG JESUS · 52 dae: Dewald se inhoudslêer, ontleed ──
 *
 * Suiwer: 'n string in, `{ dae, foute }` uit. Die bouskrif (skrifte/
 * bou-vj52.mjs) en die toets (volgJesus52.toets.mjs) gebruik albei hierdie
 * funksie, sodat die toets presies dieselfde ontleding teen die bron keur as
 * wat die app kry.
 *
 * Die vorm van elke dag in die bron:
 *
 *     ## DAG n — TITEL
 *
 *     **Skrif:** Matteus 16:13–17
 *
 *     paragraaf …
 *
 *     **DIE KERNLYN IN HOOFLETTERS.**
 *
 *     toepassing …
 *
 *     gebed … Amen.
 *
 *     ---
 *
 * Elke paragraaf se TEKS word onveranderd oorgedra. Net die `**` om die
 * kernlyn val weg, en die kernlyn kry die soort 'kern'. Die laaste paragraaf
 * is die gebed ('gebed'). Daar word NIKS bygevoeg nie — geen opskrif, geen
 * "Gebed:", geen vraag.
 */
import { ontleedSkrif } from './skrifVerwysing.js'

export const AANTAL_DAE = 52

/* "Lukas 9:23–25; Lukas 14:25–33" en "Markus 1:35–39 · Lukas 5:15–16" is
   TWEE gedeeltes. Elkeen kry sy eie knoppie na die Bybel. */
export function gedeeltesUit(skrif) {
  return String(skrif || '').split(/\s*[;·]\s*/).map(s => s.trim()).filter(Boolean)
}

export function ontleedBron(md) {
  const foute = []
  const dae = []
  const teks = String(md || '').replace(/\r\n?/g, '\n')
  const stukke = teks.split(/\n(?=## )/)
  if (!/^# VOLG JESUS/.test(stukke[0] || '')) foute.push('die lêer begin nie met "# VOLG JESUS"')

  for (const stuk of stukke.slice(1)) {
    const reëls = stuk.split('\n')
    const kop = reëls[0].match(/^## DAG (\d+) — (.+)$/)
    if (!kop) { foute.push(`onbekende opskrif: ${reëls[0].slice(0, 60)}`); continue }
    const dag = Number(kop[1])
    const titel = kop[2].trim()

    const blokke = reëls.slice(1).join('\n').split(/\n{2,}/).map(b => b.trim())
      .filter(b => b && b !== '---')

    const skrifBlok = blokke.shift() || ''
    const sm = skrifBlok.match(/^\*\*Skrif:\*\* (.+)$/)
    if (!sm) { foute.push(`Dag ${dag}: geen "**Skrif:**"-reël`); continue }
    const skrif = sm[1].trim()

    const gedeeltes = gedeeltesUit(skrif).map(g => {
      const s = ontleedSkrif(g)
      if (!s) foute.push(`Dag ${dag}: kan nie "${g}" lees nie`)
      return s ? { verwysing: g, boek: s.boek, hoofstuk: s.hoofstuk, vers: s.vers, versTot: s.versTot } : null
    }).filter(Boolean)

    const paragrawe = blokke.map(b => {
      const k = b.match(/^\*\*([^*]+)\*\*$/)
      if (k) return { soort: 'kern', teks: k[1] }
      if (b.includes('*') || /^#|^>|^- |\[|\]\(/.test(b)) foute.push(`Dag ${dag}: onbekende opmaak in "${b.slice(0, 50)}"`)
      if (b.includes('\n')) foute.push(`Dag ${dag}: 'n paragraaf met 'n reëlbreuk: "${b.slice(0, 50)}"`)
      return { soort: 'p', teks: b }
    })

    const kerns = paragrawe.filter(p => p.soort === 'kern').length
    if (kerns !== 1) foute.push(`Dag ${dag}: ${kerns} kernlyne (moet presies een wees)`)
    const laaste = paragrawe[paragrawe.length - 1]
    if (!laaste || laaste.soort !== 'p' || !/Amen\.$/.test(laaste.teks)) foute.push(`Dag ${dag}: die laaste paragraaf is nie 'n gebed nie`)
    else laaste.soort = 'gebed'

    dae.push({ dag, titel, skrif, gedeeltes, paragrawe })
  }

  if (dae.length !== AANTAL_DAE) foute.push(`${dae.length} dae, nie ${AANTAL_DAE} nie`)
  dae.forEach((d, i) => { if (d.dag !== i + 1) foute.push(`plek ${i + 1} dra Dag ${d.dag}`) })
  return { dae, foute }
}
