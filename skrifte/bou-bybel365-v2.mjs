/* ── Bou die verbeterde 365-dae-rooster (V2): public/b365/v2.json ──
 *
 * Dewald, 31 Desember 2026: *"Gebruik die bestaande rooster as vertrekpunt.
 * Maak die kleinste verandering wat begrip en volhoubaarheid werklik
 * verbeter."* Dit is presies wat hierdie skrif doen — dit BEGIN by V1
 * (`public/bybel365.json`, wat self nooit verander nie) en maak net vier
 * soorte veranderinge:
 *
 *   1. ELKE DAG KRY 'N NUWE-TESTAMENTIESE GEDEELTE. V1 het op 118 dae geen
 *      NT-hoofstuk nie (elke derde dag vanaf Dag 29). Op so 'n dag lees 'n
 *      mens nou die tweede helfte van gister se NT-hoofstuk (of die eerste
 *      helfte van môre s'n), verdeel by 'n NATUURLIKE paragraaf — elke punt
 *      staan met die hand in `VERDEEL` hieronder, nie by 'n rekenkundige
 *      middel nie. Die NT se volgorde verander dus nie een hoofstuk nie.
 *   2. PSALM 119 word by sy strofes van agt verse verdeel en oor 'n paar dae
 *      versprei (V1 se Dag 138 was ~4 150 woorde).
 *   3. DIE WOORDE WORD GEBALANSEER deur 'n OT-hoofstuk aan die rand van 'n dag
 *      een dag vorentoe of agtertoe te skuif — binne sy eie spoor, dus bly die
 *      volgorde van die teks binne elke boek presies dieselfde.
 *   4. DIE DAG SE VOLGORDE: dieselfde boek langs mekaar, en Openbaring 22 heel
 *      laaste op Dag 365.
 *
 * Die BESKERMDE PARE bly op hul dagnommers (`BESKERM`), en die skrif WEIER om
 * te skryf as een vers ontbreek of twee keer voorkom, as 'n paar breek, of as
 * 'n dag sonder OT of NT is.
 *
 * Loop:  node skrifte/bou-bybel365-v2.mjs   (skryf public/b365/v2.json,
 *        public/b365/woorde-v1.json en docs/bybel365-v2-verslag.md)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { pareVan, sterk } from './_b365Verbande.mjs'

const V1 = JSON.parse(readFileSync(new URL('../public/bybel365.json', import.meta.url)))
const kas = {}
const boek = k => kas[k] || (kas[k] = JSON.parse(readFileSync(new URL(`../public/gab/${k}.json`, import.meta.url))))
const verse = (b, h) => boek(b).hoofstukke[h - 1]
const telW = t => String(t).split(/\s+/).filter(Boolean).length
const woordeVan = (b, h, van = 0, tot = 0) => {
  const v = verse(b, h)
  const a = van ? van - 1 : 0, z = tot || v.length
  let n = 0
  for (let i = a; i < z; i++) n += telW(v[i])
  return n
}
const NT = new Set('MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' '))

/* ── Die beskermde pare. Dag → gedeeltes wat op DAARDIE dag moet bly, met die
   kernverse wat binne die dag se leeswerk moet val. ── */
export const BESKERM = [
  { dag: 14, kern: [['GEN', 14, 18, 20], ['HEB', 7, 1, 3], ['HEB', 7, 23, 25]] },
  { dag: 16, kern: [['LEV', 16, 29, 34], ['HEB', 9, 6, 14], ['HEB', 9, 24, 28]] },
  { dag: 58, kern: [['EXO', 12, 43, 46], ['JHN', 19, 31, 37]] },
  { dag: 230, kern: [['ISA', 53, 4, 6], ['1PE', 2, 21, 25]] },
  { dag: 261, kern: [['JER', 31, 31, 34], ['2CO', 3, 1, 6], ['2CO', 3, 17, 18]] },
]

/* ── Die verdeelpunte: dag sonder NT → [boek, hoofstuk, laaste vers van die
   EERSTE deel, kant]. Kant 'v' = die TWEEDE deel kom na hierdie dag (die
   hoofstuk was gister s'n); kant 'n' = die EERSTE deel kom na hierdie dag
   (die hoofstuk is môre s'n). Elke punt is 'n paragraaf- of toneelgrens. ── */
export const VERDEEL = {
  30: ['JHN', 1, 18, 'v'],   33: ['JHN', 3, 21, 'v'],   36: ['JHN', 5, 18, 'v'],
  39: ['JHN', 7, 24, 'v'],   42: ['JHN', 9, 23, 'v'],   45: ['JHN', 11, 27, 'v'],
  48: ['JHN', 13, 20, 'v'],  50: ['JHN', 14, 14, 'v'],  53: ['JHN', 16, 15, 'v'],
  56: ['JHN', 18, 27, 'v'],  57: ['JHN', 19, 16, 'n'],
  62: ['ROM', 1, 17, 'v'],   65: ['ROM', 3, 20, 'v'],   67: ['ROM', 4, 12, 'v'],
  70: ['ROM', 6, 14, 'v'],   73: ['ROM', 8, 17, 'v'],   76: ['ROM', 10, 13, 'v'],
  79: ['ROM', 12, 8, 'v'],   82: ['ROM', 14, 12, 'v'],  85: ['ROM', 16, 16, 'v'],
  87: ['MRK', 1, 20, 'v'],   90: ['MRK', 3, 19, 'v'],   93: ['MRK', 5, 20, 'v'],
  96: ['MRK', 7, 23, 'v'],   99: ['MRK', 9, 29, 'v'],   102: ['MRK', 11, 19, 'v'],
  104: ['MRK', 12, 27, 'v'], 107: ['MRK', 14, 31, 'v'], 110: ['MRK', 16, 8, 'v'],
  113: ['GAL', 2, 10, 'v'],  116: ['GAL', 4, 20, 'v'],  119: ['GAL', 6, 10, 'v'],
  122: ['EPH', 2, 10, 'v'],  124: ['EPH', 3, 13, 'v'],  127: ['EPH', 5, 20, 'v'],
  130: ['ACT', 1, 11, 'n'],  133: ['ACT', 2, 21, 'v'],  136: ['ACT', 4, 22, 'v'],
  139: ['ACT', 6, 7, 'v'],   141: ['ACT', 7, 29, 'v'],  144: ['ACT', 9, 19, 'v'],
  147: ['ACT', 11, 18, 'v'], 150: ['ACT', 13, 25, 'v'], 153: ['ACT', 15, 21, 'v'],
  156: ['ACT', 17, 15, 'v'], 159: ['ACT', 19, 20, 'v'], 161: ['ACT', 20, 16, 'v'],
  164: ['ACT', 22, 21, 'v'], 167: ['ACT', 24, 21, 'v'], 170: ['ACT', 26, 18, 'v'],
  173: ['ACT', 28, 16, 'v'], 176: ['LUK', 2, 21, 'v'],  178: ['LUK', 3, 20, 'v'],
  181: ['LUK', 5, 16, 'v'],  184: ['LUK', 7, 35, 'v'],  187: ['LUK', 9, 36, 'v'],
  190: ['LUK', 11, 28, 'v'], 193: ['LUK', 13, 21, 'v'], 196: ['LUK', 15, 10, 'v'],
  198: ['LUK', 16, 18, 'v'], 201: ['LUK', 18, 17, 'v'], 204: ['LUK', 20, 26, 'v'],
  207: ['LUK', 22, 38, 'v'], 210: ['LUK', 24, 35, 'v'], 213: ['PHP', 2, 11, 'v'],
  216: ['PHP', 4, 9, 'v'],   218: ['COL', 1, 14, 'v'],  221: ['COL', 3, 17, 'v'],
  224: ['2TH', 1, 4, 'v'],   227: ['2TH', 3, 5, 'v'],   229: ['1PE', 1, 12, 'v'],
  233: ['1PE', 4, 11, 'v'],  235: ['1PE', 5, 7, 'v'],   238: ['JAS', 2, 13, 'v'],
  241: ['JAS', 4, 10, 'v'],  244: ['2PE', 1, 11, 'v'],  247: ['2PE', 3, 13, 'v'],
  250: ['1JN', 2, 14, 'v'],  253: ['1JN', 4, 6, 'v'],   255: ['1JN', 5, 12, 'v'],
  258: ['2CO', 1, 11, 'v'],  260: ['2CO', 2, 11, 'v'],  264: ['2CO', 5, 10, 'v'],
  267: ['2CO', 7, 4, 'v'],   270: ['2CO', 9, 5, 'v'],   272: ['2CO', 10, 11, 'v'],
  275: ['2CO', 12, 10, 'v'], 278: ['1CO', 1, 17, 'v'],  281: ['1CO', 3, 9, 'v'],
  284: ['1CO', 5, 8, 'v'],   287: ['1CO', 7, 24, 'v'],  290: ['1CO', 9, 18, 'v'],
  292: ['1CO', 10, 13, 'v'], 295: ['1CO', 12, 11, 'v'], 298: ['1CO', 14, 25, 'v'],
  301: ['1CO', 16, 12, 'v'], 304: ['1TH', 2, 12, 'v'],  307: ['1TH', 4, 12, 'v'],
  309: ['1TH', 5, 11, 'v'],  312: ['1TI', 2, 7, 'v'],   315: ['1TI', 4, 5, 'v'],
  318: ['1TI', 6, 10, 'v'],  321: ['2TI', 2, 13, 'v'],  324: ['2TI', 4, 8, 'v'],
  327: ['TIT', 2, 10, 'v'],  329: ['TIT', 3, 8, 'v'],   332: ['REV', 1, 8, 'n'],
  335: ['REV', 2, 17, 'v'],  338: ['REV', 4, 8, 'v'],   341: ['REV', 6, 8, 'v'],
  344: ['REV', 8, 5, 'v'],   346: ['REV', 9, 12, 'v'],  349: ['REV', 11, 14, 'v'],
  352: ['REV', 13, 10, 'v'], 355: ['REV', 15, 4, 'v'],  358: ['REV', 17, 6, 'v'],
  361: ['REV', 19, 10, 'v'], 364: ['REV', 21, 8, 'v'],
}

/* Dae wat presies soos V1 bly (behalwe dat die dag se gedeeltes saam gegroepeer word). */
export const VAS_DAE = new Set([1, 2, 3, 4, 5, 6, 7, ...BESKERM.map(p => p.dag)])
/* Hoogstens soveel strofes van Psalm 119 op een dag (6 × 8 = 48 verse). */
const MAKS_STROFES = 6

const sleutel = g => g.van ? `${g.b} ${g.h}:${g.van}-${g.tot}` : `${g.b} ${g.h}`

function bou() {
  const foute = []
  const items = []   // { b, h, van, tot, spoor, dag, v1dag, vas }
  for (const d of V1.dae) {
    for (const [b, h, spoor] of d.l) {
      const sp = NT.has(b) ? 'nt' : spoor === 'verhaal' ? 'verhaal' : 'wysheid'
      if (b === 'PSA' && h === 119) {
        for (let s = 0; s < 22; s++) items.push({ b, h, van: s * 8 + 1, tot: s * 8 + 8, spoor: sp, dag: d.d, v1dag: d.d })
      } else items.push({ b, h, van: 0, tot: 0, spoor: sp, dag: d.d, v1dag: d.d })
    }
  }

  /* 1. Die NT-verdelings. */
  for (const [dagS, [b, h, eind, kant]] of Object.entries(VERDEEL)) {
    const dag = Number(dagS)
    const i = items.findIndex(x => x.b === b && x.h === h && !x.van)
    if (i < 0) { foute.push(`VERDEEL ${dag}: ${b} ${h} nie as hele hoofstuk gevind`); continue }
    const n = verse(b, h).length
    if (eind < 1 || eind >= n) { foute.push(`VERDEEL ${dag}: ${b} ${h}:${eind} buite 1..${n - 1}`); continue }
    const it = items[i]
    const verwag = kant === 'v' ? dag - 1 : dag + 1
    if (it.dag !== verwag) { foute.push(`VERDEEL ${dag}: ${b} ${h} staan op V1-dag ${it.dag}, verwag ${verwag}`); continue }
    const a = { ...it, van: 1, tot: eind }
    const z = { ...it, van: eind + 1, tot: n }
    if (kant === 'v') { z.dag = dag; z.v1dag = dag } else { a.dag = dag; a.v1dag = dag }
    items.splice(i, 1, a, z)
  }

  /* Die beskermde gedeeltes word vasgemaak. */
  for (const p of BESKERM) for (const [b, h, va, ta] of p.kern) {
    for (const it of items) if (it.b === b && it.h === h && (it.van || 1) <= va && (it.tot || 999) >= ta) {
      if (it.dag !== p.dag) foute.push(`beskerm ${b} ${h}:${va} staan op ${it.dag}, nie ${p.dag}`)
      it.vas = true
    }
  }
  const op22 = items.find(x => x.b === 'REV' && x.h === 22); op22.vas = true
  /* Die eerste week en die dae van die beskermde pare bly HEEL soos in V1:
     dieselfde Skrif, dus geld dieselfde begeleiding op albei roosters. */
  for (const it of items) if (VAS_DAE.has(it.v1dag) && it.dag === it.v1dag) it.vas = true
  /* Elke STERK V1-paar (twee of meer kruisverwysings tussen die dag se OT- en
     NT-gedeelte) bly saam op sy V1-dag. Dewald: "Indien 'n nuwe indeling 'n
     sterk verband sou breek, behou die verband en verbeter die leestyd eerder
     op 'n ander plek." */
  for (const d of V1.dae) for (const p of pareVan(d).filter(sterk)) {
    for (const g of [p.ot, p.nt]) for (const it of items) {
      if (it.b === g.b && it.h === g.h && it.v1dag === d.d && it.dag === d.d) { it.vas = true; it.paar = true }
    }
  }

  for (const it of items) it.w = woordeVan(it.b, it.h, it.van, it.tot)
  return { items, foute }
}

/* 3. Die balans. Een spoor op 'n slag word OPTIMAAL oor die 365 dae verdeel
   (dinamiese programmering), terwyl die ander twee spore vas staan. Die
   volgorde binne die spoor bly altyd dieselfde — net die GRENSE tussen dae
   skuif. Die koste is hoe ver 'n dag buite die band val, plus 'n klein prys
   vir elke dag wat 'n gedeelte van sy V1-dag af wegskuif (die kleinste
   verandering). Drie rondtes oor die drie spore. */
function balanseer(items, DAE) {
  const totaal = items.reduce((a, x) => a + x.w, 0)
  const gem = totaal / DAE
  const band = Number(process.env.BAND || 0.2) * gem
  const straf = w => { const d = Math.abs(w - gem); return d <= band ? 0 : (d - band) ** 2 }
  const LAMBDA = Number(process.env.LAMBDA || 4000), MAKS = 5, K = 26
  const spore = ['nt', 'verhaal', 'wysheid']
  let rondes = 0
  for (let rondte = 0; rondte < 4; rondte++) for (const s of spore) {
    rondes++
    const st = items.filter(x => x.spoor === s)
    const anderW = new Array(DAE + 1).fill(0), anderOT = new Array(DAE + 1).fill(0), anderTel = new Array(DAE + 1).fill(0)
    const ps119 = new Set()
    for (const x of items) if (x.spoor !== s) {
      anderW[x.dag] += x.w; if (x.spoor !== 'nt') anderOT[x.dag]++
      // Psalm 119 se strofes op een dag is EEN gedeelte op die skerm
      if (x.b === 'PSA' && x.h === 119) { if (ps119.has(x.dag)) continue; ps119.add(x.dag) }
      anderTel[x.dag]++
    }
    const m = st.length
    const INF = 1e300
    const f = Array.from({ length: DAE + 1 }, () => new Float64Array(m + 1).fill(INF))
    const kies = Array.from({ length: DAE + 1 }, () => new Int16Array(m + 1))
    f[0][0] = 0
    for (let d = 1; d <= DAE; d++) {
      const moet = s === 'nt' || anderOT[d] === 0
      for (let i = 0; i <= m; i++) {
        let beste = INF, bk = -1
        let w = 0, verskuif = 0, gedeeltes = 0, strofes = 0, ok = true
        for (let k = 0; k <= K && k <= i; k++) {
          if (k > 0) {
            const x = st[i - k]
            if (x.vas && x.dag !== d) { ok = false }
            // 'n Vaste dag kry niks by nie
            if (VAS_DAE.has(d) && !(x.vas && x.dag === d)) { ok = false }
            if (!ok) break
            w += x.w; verskuif += Math.abs(d - x.v1dag)
            if (x.b === 'PSA' && x.h === 119 && ++strofes > MAKS_STROFES) break
            const nb = st[i - k + 1]
            const saamMet = k > 1 && x.b === 'PSA' && x.h === 119 && nb && nb.b === 'PSA' && nb.h === 119
            if (!saamMet) gedeeltes++
          }
          if (k === 0 && moet) continue
          if (anderTel[d] + gedeeltes > MAKS) break
          const vorige = f[d - 1][i - k]
          if (vorige >= INF) continue
          const c = vorige + straf(anderW[d] + w) + LAMBDA * verskuif
          if (c < beste) { beste = c; bk = k }
        }
        // 'n Vasgemaakte item wat op 'n LATER dag hoort, mag nie al geplaas wees nie
        f[d][i] = beste; kies[d][i] = bk
      }
    }
    if (f[DAE][m] >= INF) throw new Error(`geen geldige verdeling vir spoor ${s}`)
    let i = m
    for (let d = DAE; d >= 1; d--) {
      const k = kies[d][i]
      for (let j = i - k; j < i; j++) st[j].dag = d
      i -= k
    }
  }
  return { gem, rondes }
}

/* 4. Die dag se gedeeltes, saamgevoeg en in volgorde. */
function dae(items, DAE) {
  const uit = []
  const orde = { verhaal: 0, wysheid: 1, nt: 2 }
  for (let d = 1; d <= DAE; d++) {
    const rou = items.filter(x => x.dag === d)
    // Binne 'n spoor staan dieselfde boek langs mekaar (Matteus 10, Matteus 11, dan Hebreërs 3)
    const eerste = new Map()
    rou.forEach((x, i) => { const k = x.spoor + x.b; if (!eerste.has(k)) eerste.set(k, i) })
    const lys = rou.map((x, i) => [x, i]).sort((a, b) =>
      orde[a[0].spoor] - orde[b[0].spoor] || eerste.get(a[0].spoor + a[0].b) - eerste.get(b[0].spoor + b[0].b) || a[1] - b[1]
    ).map(([x]) => x)
    const saam = []
    for (const x of lys) {
      const l = saam[saam.length - 1]
      if (l && l.b === x.b && l.h === x.h && l.van && x.van === l.tot + 1) { l.tot = x.tot; l.w += x.w; continue }
      saam.push({ ...x })
    }
    // 'n Deel wat die hele hoofstuk dek, is die hoofstuk
    for (const g of saam) if (g.van === 1 && g.tot === verse(g.b, g.h).length) { g.van = 0; g.tot = 0 }
    uit.push({ d, l: saam.map(g => [g.b, g.h, g.van, g.tot, g.w]) })
  }
  return uit
}

/* ── Die keuring. Val enigeen, skryf ons NIKS. ── */
function keur(plan) {
  const foute = []
  const gedek = new Map()
  for (const d of plan.dae) {
    if (!d.l.some(r => NT.has(r[0]))) foute.push(`Dag ${d.d} het geen NT nie`)
    if (!d.l.some(r => !NT.has(r[0]))) foute.push(`Dag ${d.d} het geen OT nie`)
    if (!d.l.length) foute.push(`Dag ${d.d} is leeg`)
    for (const [b, h, van, tot] of d.l) {
      const v = verse(b, h)
      if (!v) { foute.push(`Dag ${d.d}: ${b} ${h} bestaan nie`); continue }
      const a = van || 1, z = tot || v.length
      if (a < 1 || z > v.length || z < a) foute.push(`Dag ${d.d}: ${b} ${h}:${a}-${z} buite die hoofstuk (${v.length})`)
      for (let i = a; i <= z; i++) {
        const k = `${b} ${h}:${i}`
        if (!String(v[i - 1] || '').trim()) foute.push(`${k} is leeg in die GAB`)
        gedek.set(k, (gedek.get(k) || 0) + 1)
      }
    }
  }
  const indeks = JSON.parse(readFileSync(new URL('../public/gab/indeks.json', import.meta.url)))
  let totVerse = 0
  for (const b of indeks.boeke) boek(b).hoofstukke.forEach((v, hi) => v.forEach((_, vi) => {
    totVerse++
    const n = gedek.get(`${b} ${hi + 1}:${vi + 1}`) || 0
    if (n !== 1) foute.push(`${b} ${hi + 1}:${vi + 1} word ${n} keer gelees`)
  }))
  for (const p of BESKERM) for (const [b, h, va, ta] of p.kern) {
    const dag = plan.dae[p.dag - 1]
    const ok = dag.l.some(([bb, hh, van, tot]) => bb === b && hh === h && (van || 1) <= va && (tot || 999) >= ta)
    if (!ok) foute.push(`Beskermde paar gebreek: ${b} ${h}:${va}-${ta} nie op Dag ${p.dag} nie`)
  }
  const laaste = plan.dae[364].l.at(-1)
  if (!(laaste[0] === 'REV' && laaste[1] === 22)) foute.push('Die jaar eindig nie met Openbaring 22 nie')
  // binne elke boek bly die volgorde
  const laasteVers = {}
  for (const d of plan.dae) for (const [b, h, van] of d.l) {
    const pos = h * 1000 + (van || 1)
    if (laasteVers[b] && pos < laasteVers[b]) foute.push(`${b} se volgorde breek op Dag ${d.d}`)
    laasteVers[b] = pos
  }
  return { foute, totVerse }
}

function syfers(w) {
  const s = [...w].sort((a, b) => a - b)
  const gem = w.reduce((a, b) => a + b, 0) / w.length
  return { gem: Math.round(gem), min: s[0], med: s[Math.floor(s.length / 2)], maks: s.at(-1),
    binne25: w.filter(x => Math.abs(x - gem) <= gem * 0.25).length }
}

const { items, foute: bouFoute } = bou()
if (bouFoute.length) { console.error(bouFoute.join('\n')); process.exit(1) }
const { gem, rondes } = balanseer(items, 365)
const plan = { weergawe: 'v2-konsep-2026-12-31', titel: 'DIE HELE BYBEL IN 365 DAE', dae: dae(items, 365) }
const verseKaart = {}
for (const d of plan.dae) for (const [b, h, van] of d.l) if (van) verseKaart[`${b} ${h}`] = verse(b, h).length
plan.verse = verseKaart
plan.totaalDae = 365
const { foute, totVerse } = keur(plan)
if (foute.length) { console.error(`${foute.length} fout(e):\n` + foute.slice(0, 30).join('\n')); process.exit(1) }

/* V1 se woorde per hoofstuk, vir 'n eerlike leestyd op die ou rooster. */
const woordeV1 = {}
for (const d of V1.dae) for (const [b, h] of d.l) woordeV1[`${b} ${h}`] = woordeVan(b, h)

mkdirSync(new URL('../public/b365/', import.meta.url), { recursive: true })
writeFileSync(new URL('../public/b365/v2.json', import.meta.url), JSON.stringify(plan))
writeFileSync(new URL('../public/b365/woorde-v1.json', import.meta.url), JSON.stringify({ verse: { 'PSA 119': 176 }, woorde: woordeV1 }))

/* ── Die verslag ── */
const v1W = V1.dae.map(d => d.l.reduce((a, [b, h]) => a + woordeV1[`${b} ${h}`], 0))
const v2W = plan.dae.map(d => d.l.reduce((a, r) => a + r[4], 0))
const s1 = syfers(v1W), s2 = syfers(v2W)
const geskuif = items.filter(x => x.dag !== x.v1dag)
const lyn = (n, s) => `| ${n} | ${s.min} | ${s.med} | ${s.maks} | ${s.gem} | ${s.binne25} (${Math.round(s.binne25 / 3.65)}%) |`
const naam = g => `${g.b} ${g.h}${g.van ? `:${g.van}-${g.tot}` : ''}`
const uitsonderings = plan.dae.filter((d, i) => Math.abs(v2W[i] - s2.gem) > s2.gem * 0.25)
const md = `# Die 365-dae-rooster: V1 (oorspronklik) teen V2 (konsep)

Gebou deur \`skrifte/bou-bybel365-v2.mjs\` op 31 Desember 2026. V1 is NIE verander nie.
Woorde is getel in die werklike GAB-teks; leestyd teen ${180} woorde per minuut.

## Hoeveel lees 'n mens per dag (woorde)

| Rooster | Kortste | Mediaan | Langste | Gemiddeld | Binne 25% van gemiddeld |
|---|---|---|---|---|---|
${lyn('V1', s1)}
${lyn('V2', s2)}

V1 Dag 136: ${v1W[135]} woorde, V1 Dag 138: ${v1W[137]} woorde.
V2 Dag 136: ${v2W[135]}, V2 Dag 138: ${v2W[137]}.

## Wat gekeur is

* ${totVerse} verse in die GAB; elkeen word presies EEN keer gelees.
* Elke dag het 'n Ou- en 'n Nuwe-Testamentiese gedeelte.
* Die volgorde binne elke boek is ongeskonde (2 Korintiërs bly voor 1 Korintiërs, 2 Tessalonisense voor 1 Tessalonisense).
* Die beskermde pare staan op hul dae: ${BESKERM.map(p => `Dag ${p.dag}`).join(', ')}.
* Die jaar eindig met Openbaring 22.

## NT-verdelings (${Object.keys(VERDEEL).length})

Elke punt is met die hand by 'n paragraaf- of toneelgrens gekies. Lys: \`VERDEEL\` in die bouskrif.

## OT-hoofstukke wat 'n dag geskuif het (${geskuif.filter(x => x.spoor !== 'nt').length}) en NT-dele (${geskuif.filter(x => x.spoor === 'nt').length})

${geskuif.map(x => `* ${naam(x)}: V1-dag ${x.v1dag} → V2-dag ${x.dag}`).join('\n')}

## Dae buite 25% (${uitsonderings.length})

${uitsonderings.map(d => `* Dag ${d.d}: ${v2W[d.d - 1]} woorde — ${d.l.map(r => `${r[0]} ${r[1]}${r[2] ? `:${r[2]}-${r[3]}` : ''}`).join(', ')}`).join('\n')}
`
mkdirSync(new URL('../docs/', import.meta.url), { recursive: true })
writeFileSync(new URL('../docs/bybel365-v2-verslag.md', import.meta.url), md)

console.log('GEKEUR EN GESKRYF  (rondes:', rondes, ')')
console.log('V1', s1)
console.log('V2', s2)
console.log('geskuif:', geskuif.length, ' buite 25%:', uitsonderings.length)
