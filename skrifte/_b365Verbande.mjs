/* Gedeelde logika: watter gedeeltes op een dag verwys na mekaar volgens die
   kruisverwysings in public/gab/x (TSK + OpenBible.info). Gebruik deur
   b365-verbande.mjs (die verslag) en bou-bybel365-v2.mjs (wat sterk pare vasmaak). */
import { readFileSync, existsSync } from 'node:fs'
const lees = p => JSON.parse(readFileSync(new URL(p, import.meta.url)))
export const NT = new Set('MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' '))
const xkas = {}
const x = b => {
  if (xkas[b] !== undefined) return xkas[b]
  const u = new URL(`../public/gab/x/${b}.json`, import.meta.url)
  return (xkas[b] = existsSync(u) ? lees(`../public/gab/x/${b}.json`).verwysings : null)
}
const gkas = {}
const vc = (b, h) => (gkas[b] || (gkas[b] = lees(`../public/gab/${b}.json`))).hoofstukke[h - 1].length

export const BESKERMDE_DAE = new Set([14, 16, 58, 230, 261])

/* Al die skakels van gedeelte A na gedeelte B (albei rigtings). */
export function skakels(a, b) {
  const uit = []
  for (const [van, na] of [[a, b], [b, a]]) {
    const xs = x(van.b)
    if (!xs) continue
    const hs = xs[String(van.h)] || {}
    const v0 = van.van || 1, v9 = van.tot || vc(van.b, van.h)
    for (let v = v0; v <= v9; v++) for (const [k, h, vv, tot] of hs[String(v)] || []) {
      if (k !== na.b || h !== na.h) continue
      const n0 = na.van || 1, n9 = na.tot || vc(na.b, na.h)
      if ((tot || vv) < n0 || vv > n9) continue
      uit.push(`${van.b} ${van.h}:${v} → ${k} ${h}:${vv}${tot ? '-' + tot : ''}`)
    }
  }
  return [...new Set(uit)]
}

export function pareVan(dag) {
  const gs = dag.l.map(r => typeof r[2] === 'string' || r.length < 3
    ? { b: r[0], h: r[1], van: 0, tot: 0 } : { b: r[0], h: r[1], van: r[2], tot: r[3] })
  const ot = gs.filter(g => !NT.has(g.b)), nt = gs.filter(g => NT.has(g.b))
  const uit = []
  for (const o of ot) for (const n of nt) {
    const s = skakels(o, n)
    if (s.length) uit.push({ ot: o, nt: n, s })
  }
  return uit
}

export const sterk = p => p.s.length >= 2
