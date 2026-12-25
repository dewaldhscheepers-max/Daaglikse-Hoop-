/* ── Oudioboeke: 'n PDF → bladsye met reëls en hulle POSISIES ──
 *
 * pdf.js gee 'n bladsy se teks as los stukkies ("items"), elk met sy eie
 * plek. Hier word hulle tot REËLS saamgevoeg, van bo na onder, met elke
 * reël se plek, grootte en breedte — die vorm wat `skoonBoek()` in
 * `luisterTeks.js` verwag. Die plek is alles: sonder dit weet niemand wat 'n
 * bladsykop is nie, en dit is hoe 'n stem die bladsynommers begin lees.
 *
 * Die pdf.js-module word INGEGEE, nie ingevoer nie, sodat dieselfde kode in
 * die admin se blaaier (`pdfjs-dist`, lui gelaai) en op 'n bediener
 * (`pdfjs-dist/legacy/build/pdf.mjs`) loop. Die eenheidstoets lees 'n egte
 * PDF (`luisterOnttrek.toets.mjs`).
 */

/* Die stukkies van een bladsy → reëls. Suiwer, sodat dit sonder pdf.js
   getoets kan word. `hoogte` en `y0` kom uit die bladsy se `view`. */
export function reelsUitItems(items, { hoogte = 842, y0 = 0 } = {}) {
  const stukkies = []
  for (const it of items || []) {
    if (!it || typeof it.str !== 'string' || !it.transform) continue
    const [a, b, c, d, e, f] = it.transform
    /* Gedraaide teks (op die rug van 'n boek, 'n watermerk) word nie gelees nie. */
    if (Math.abs(b) > 0.01 || Math.abs(c) > 0.01) continue
    const grootte = Math.abs(d) || Math.abs(a) || it.height || 10
    if (!it.str.trim() && !it.hasEOL) { stukkies.push({ str: it.str, x: e, basis: f, grootte, w: it.width || 0, spasie: true }); continue }
    stukkies.push({ str: it.str, x: e, basis: f, grootte, w: it.width || 0 })
  }

  /* Groepeer op die basislyn. Van bo na onder (pdf se y loop van onder). */
  stukkies.sort((p, q) => q.basis - p.basis || p.x - q.x)
  const reels = []
  for (const s of stukkies) {
    const r = reels.find(r => Math.abs(r.basis - s.basis) < Math.min(r.grootte, s.grootte) * 0.45)
    if (r) { r.stukke.push(s); r.grootte = Math.max(r.grootte, s.spasie ? 0 : s.grootte) }
    else if (!s.spasie) reels.push({ basis: s.basis, grootte: s.grootte, stukke: [s] })
  }

  return reels
    .map(r => {
      const st = r.stukke.sort((p, q) => p.x - q.x)
      let teks = ''
      let einde = null
      let links = Infinity, regs = -Infinity
      /* Die grootte van die reël is die grootte van die MEESTE karakters —
         een groot beginletter maak nie die hele reël 'n opskrif nie. */
      const tel = new Map()
      for (const s of st) {
        if (!s.spasie) {
          links = Math.min(links, s.x); regs = Math.max(regs, s.x + s.w)
          const k = Math.round(s.grootte * 2) / 2
          tel.set(k, (tel.get(k) || 0) + s.str.length)
        }
        if (einde !== null && teks && !/\s$/.test(teks) && !/^\s/.test(s.str)) {
          const gaping = s.x - einde
          if (gaping > s.grootte * 0.18) teks += ' '
        }
        teks += s.str
        einde = s.x + s.w
      }
      let h = r.grootte, meeste = -1
      for (const [k, n] of tel) if (n > meeste) { meeste = n; h = k }
      return {
        teks: teks.replace(/\s+/g, ' ').trim(),
        x: Math.round(links * 10) / 10,
        y: Math.round((hoogte - (r.basis - y0) - h) * 10) / 10,
        h,
        w: Math.round((regs - links) * 10) / 10,
      }
    })
    .filter(r => r.teks)
    .sort((p, q) => p.y - q.y || p.x - q.x)
}

/* Die hele PDF. `pdfjs` is die module; `data` die grepe. */
export async function bladsyeUitPdf(pdfjs, data, { opVordering, maksBladsye = 3000 } = {}) {
  const taak = pdfjs.getDocument({ data, isEvalSupported: false, disableFontFace: true, useSystemFonts: false, verbosity: 0 })
  const pdf = await taak.promise
  const bladsye = []
  try {
    const n = Math.min(pdf.numPages, maksBladsye)
    for (let i = 1; i <= n; i++) {
      const bladsy = await pdf.getPage(i)
      const [vx0, vy0, vx1, vy1] = bladsy.view
      const inhoud = await bladsy.getTextContent()
      bladsye.push({ breedte: vx1 - vx0, hoogte: vy1 - vy0, reels: reelsUitItems(inhoud.items, { hoogte: vy1 - vy0, y0: vy0 }) })
      bladsy.cleanup()
      if (opVordering) opVordering(i, n)
    }
    return { bladsye, bladsyTotaal: pdf.numPages }
  } finally {
    try { await pdf.destroy() } catch {}
  }
}
