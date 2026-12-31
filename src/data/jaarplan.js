/* ── Die Bybelleesplan in 365 dae: die reëls vir die nuwe leeservaring ──
 *
 * Dewald, 31 Desember 2026: *"Stel jou voor iemand van 85 maak die app môre-
 * oggend oop. Sy onthou nie haar dagnommer of hoofstuk nie... Sy moet self kan
 * begin, die letters groter maak, ophou as die foon lui en later op die regte
 * plek verder lees."*
 *
 * Hierdie lêer is SUIWER — geen localStorage, geen klok, geen netwerk. Alles
 * kom van buite af in, sodat elke reël sonder 'n blaaier getoets kan word
 * (`jaarplan.toets.mjs`). `bybel365.js` bly die ou leer vir die ou skerm se
 * kaart en word nie aangeraak nie.
 *
 * ── Twee roosters, en NIEMAND word geskuif nie ──
 *
 *   V1 = die oorspronklike rooster (`public/bybel365.json`, greep vir greep
 *        vasgehou deur `bybel365V1Vas.toets.mjs`).
 *   V2 = die verbeterde rooster (`public/b365/v2.json`).
 *
 * Die name V1 en V2 is INTERN. Die leser sien hulle nooit.
 *
 * Wie al ENIGIETS by die plan het — een merkie, 'n opsomming, 'n leesplek, of
 * net die "het begin"-merkie van die leesplanlys — bly op V1 totdat hy self
 * kies. 'n Leesfout is geen bewys dat iemand nuut is nie (`kiesRooster`).
 *
 * ── Die vordering ──
 *
 * 'n Gedeelte se SLEUTEL is 'n blywende Skrifverwysing: "GEN 1" vir 'n hele
 * hoofstuk, "PSA 119:1-8" vir 'n deel. Dit is presies die vorm wat V1 nog
 * altyd in `b365_gelees` geskryf het, dus kan 'n ou weergawe van die app
 * steeds lees wat 'n V1-leser in die nuwe skerm afmerk.
 *
 * 'n Gedeelte is GELEES wanneer al sy verse gedek is — deur 'n hele-hoofstuk-
 * sleutel, of deur dele wat saam die hele reeks dek. 'n Voltooide Psalm 119
 * dek dus elke strofe; een strofe dek net sy eie agt verse.
 *
 * V1 se merkies lê in `b365_gelees`, V2 s'n in `b365_v2_gelees`. Wat gelees is,
 * word uit BEIDE saam bereken. Daarom verloor 'n mens niks as hy van rooster
 * wissel nie, in enige rigting, en niks tel dubbel nie: 'n vers is gelees of
 * nie.
 */

/* ── Die bergingsleutels ── */
export const K = {
  gelees:    'b365_gelees',      // V1 — die oorspronklike sleutel, onveranderd
  geleesV2:  'b365_v2_gelees',   // V2
  stand:     'b365_stand',       // die kaart se opsomming (V1 se vorm, plus velde)
  plek:      'b365_plek',        // waar sy laas gelees het: { r, dag, s, v, t }
  rooster:   'b365_rooster',     // 'v1' | 'v2' — net geskryf wanneer sy self kies of eers merk
  datums:    'b365_datums',      // { v1: { dag: iso }, v2: {...} } — wanneer 'n dag klaar was
  letter:    'b365_letter',      // lettergrootte in px
  rugsteun:  'b365_rugsteun',    // die eerste ongeskonde kopie, voor die nuwe kode iets skryf
  begin:     'rp_counted_b365',  // die leesplanlys se "het begin"-merkie
}

/* Alles wat 'n bestaande leser kan hê. Is enigeen teenwoordig, is sy nie nuut nie. */
export const BESTAANDE_SLEUTELS = [K.gelees, K.geleesV2, K.stand, K.plek, K.rooster, K.datums, K.begin]

export const WOORDE_PER_MINUUT = 180
export const LETTER_VERSTEK = 22
export const LETTER_MIN = 18
export const LETTER_MAKS = 40
export const LETTER_STAP = 3
export const WELKOM_NA_DAE = 3

/* ── Sleutels ── */

export function sleutelVan(g) {
  if (!g) return ''
  const basis = `${g.boek} ${g.hoofstuk}`
  return g.van ? `${basis}:${g.van}-${g.tot || g.van}` : basis
}

export function ontleedSleutel(s) {
  const m = String(s || '').trim().match(/^([1-3]?[A-Z]{2,3}) (\d+)(?::(\d+)-(\d+))?$/)
  if (!m) return null
  const g = { boek: m[1], hoofstuk: Number(m[2]), van: 0, tot: 0 }
  if (m[3]) { g.van = Number(m[3]); g.tot = Number(m[4]); if (g.tot < g.van || g.van < 1) return null }
  return g
}

/* ── Die rooster se dae as gewone voorwerpe ──
 *
 * V1 se lêer is `[boek, hoofstuk, spoor]`; V2 s'n `[boek, hoofstuk, van, tot,
 * woorde]` met van = 0 vir 'n hele hoofstuk. Die skerm ken net die uitkoms. */
export function gedeeltesVan(plan, n, woordeKaart = null) {
  const dag = plan && Array.isArray(plan.dae) ? plan.dae[Number(n) - 1] : null
  if (!dag || dag.d !== Number(n) || !Array.isArray(dag.l)) return []
  return dag.l.map(r => {
    const v1 = typeof r[2] === 'string' || r.length < 3
    const g = { boek: r[0], hoofstuk: Number(r[1]), van: v1 ? 0 : Number(r[2]) || 0, tot: v1 ? 0 : Number(r[3]) || 0 }
    g.sleutel = sleutelVan(g)
    g.woorde = v1 ? Number(woordeKaart && woordeKaart[g.sleutel]) || 0 : Number(r[4]) || 0
    return g
  })
}

export function totaalDae(plan) {
  return (plan && Array.isArray(plan.dae)) ? plan.dae.length : 0
}

/* ── Watter verse dek 'n stel sleutels? ──
 *
 * `verse` sê hoeveel verse 'n hoofstuk het ("PSA 119" → 176). Dit is net nodig
 * vir hoofstukke wat in dele gelees word; 'n hele-hoofstuk-sleutel dek altyd. */
function reekseVir(stel, boek, hoofstuk) {
  const uit = []
  const voor = `${boek} ${hoofstuk}:`
  for (const s of stel) {
    if (typeof s !== 'string' || !s.startsWith(voor)) continue
    const g = ontleedSleutel(s)
    if (g) uit.push([g.van, g.tot])
  }
  return uit.sort((a, b) => a[0] - b[0])
}

function gedek(reekse, van, tot) {
  let tot_ = van - 1
  for (const [a, b] of reekse) {
    if (a > tot_ + 1) break
    if (b > tot_) tot_ = b
    if (tot_ >= tot) return true
  }
  return tot_ >= tot
}

export function isGelees(g, stel, verse = {}) {
  if (!g) return false
  const s = stel instanceof Set ? stel : new Set(stel || [])
  if (s.has(`${g.boek} ${g.hoofstuk}`)) return true
  const reekse = reekseVir(s, g.boek, g.hoofstuk)
  if (!reekse.length) return false
  if (g.van) return gedek(reekse, g.van, g.tot)
  const n = Number(verse && verse[`${g.boek} ${g.hoofstuk}`]) || 0
  return n > 0 && gedek(reekse, 1, n)
}

/* Die twee lyste saam: wat gelees IS, ongeag op watter rooster. */
export function saam(v1, v2) {
  const s = new Set()
  for (const x of Array.isArray(v1) ? v1 : []) if (typeof x === 'string') s.add(x)
  for (const x of Array.isArray(v2) ? v2 : []) if (typeof x === 'string') s.add(x)
  return s
}

/* ── Die dag ── */

export function dagStatus(gedeeltes, stel, verse, plek = null) {
  return gedeeltes.map(g => {
    const gelees = isGelees(g, stel, verse)
    const halfpad = !gelees && plek && plek.s === g.sleutel && Number(plek.v) > (g.van || 1) ? Number(plek.v) : 0
    // "Reeds begin": 'n deel van die gedeelte is gemerk, maar ons weet nie die
    // presiese vers nie. Dan noem die skerm nooit 'n vers wat ons raai nie.
    const s = stel instanceof Set ? stel : new Set(stel || [])
    const van = g.van || 1, tot = g.tot || Infinity
    const begin = !gelees && !halfpad && reekseVir(s, g.boek, g.hoofstuk).some(([a, b]) => a <= tot && b >= van)
    return { ...g, gelees, halfpad, begin }
  })
}

export function dagKlaar(gedeeltes, stel, verse) {
  return gedeeltes.length > 0 && gedeeltes.every(g => isGelees(g, stel, verse))
}

export function huidigeDag(plan, stel, verse, woorde) {
  const n = totaalDae(plan)
  for (let d = 1; d <= n; d++) if (!dagKlaar(gedeeltesVan(plan, d, woorde), stel, verse)) return d
  return n || 1
}

export function klaarDae(plan, stel, verse) {
  let k = 0
  const n = totaalDae(plan)
  for (let d = 1; d <= n; d++) if (dagKlaar(gedeeltesVan(plan, d), stel, verse)) k++
  return k
}

export function allesKlaar(plan, stel, verse) {
  const n = totaalDae(plan)
  return n > 0 && klaarDae(plan, stel, verse) === n
}

/* Die volgende onvoltooide gedeelte van dieselfde dag, NA die een by `na`
 * (indeks). Het sy Matteus 1 eerste gelees, bly Genesis 1 en Levitikus 1 oop
 * en die eerste daarvan is volgende. Gee -1 as die dag klaar is. */
export function volgendeIndeks(gedeeltes, stel, verse, na = -1) {
  const n = gedeeltes.length
  for (let i = 1; i <= n; i++) {
    const j = (na + i + n) % n
    if (!isGelees(gedeeltes[j], stel, verse)) return j
  }
  return -1
}

/* ── LEES VERDER: waarheen gaan die een knoppie? ──
 *
 * 1. Is daar 'n betroubare leesplek op HIERDIE rooster en is daardie gedeelte
 *    nog nie gelees nie, gaan dit soontoe, op die vers.
 * 2. Anders die eerste onvoltooide gedeelte van die eerste onvoltooide dag.
 *
 * `begin` sê of dit "Begin Dag 1" is: niks gelees nie en geen leesplek nie. */
export function leesVerder(plan, stel, verse, plek, rooster, woorde) {
  const n = totaalDae(plan)
  if (!n) return null
  const geenIets = !plek && ![...stel].length
  if (plek && plek.r === rooster && Number(plek.dag) >= 1 && Number(plek.dag) <= n) {
    const gs = gedeeltesVan(plan, plek.dag, woorde)
    const i = gs.findIndex(g => g.sleutel === plek.s)
    if (i >= 0 && !isGelees(gs[i], stel, verse)) {
      const v = Number(plek.v) || 0
      return { dag: Number(plek.dag), indeks: i, gedeelte: gs[i], vers: v > (gs[i].van || 1) ? v : 0, begin: false, aantal: gs.length }
    }
  }
  const dag = huidigeDag(plan, stel, verse, woorde)
  const gs = gedeeltesVan(plan, dag, woorde)
  let i = volgendeIndeks(gs, stel, verse)
  if (i < 0) i = 0
  return { dag, indeks: i, gedeelte: gs[i], vers: 0, begin: geenIets, aantal: gs.length }
}

/* ── Merk en ontmerk ── */

export function voegBy(lys, sleutel) {
  const a = Array.isArray(lys) ? lys.filter(x => typeof x === 'string') : []
  return a.includes(sleutel) ? a : [...a, sleutel]
}

/* Haal 'n gedeelte se merkie af — ook wanneer dit deur 'n GROTER sleutel gedek
 * is (sy het die hele Psalm 119 gemerk en haal nou net strofe 3 af). Die res
 * van daardie hoofstuk bly gelees: dit word as dele teruggesit op die rooster
 * waarop sy nou lees. Haal sy 'n hele hoofstuk af, verdwyn ook die dele.
 *
 * Gee { v1, v2 } terug, albei NUWE lyste. */
export function haalAf({ v1 = [], v2 = [] }, g, verse = {}, rooster = 'v1') {
  const n = Number(verse[`${g.boek} ${g.hoofstuk}`]) || 0
  const van = g.van || 1
  const tot = g.van ? g.tot : (n || Infinity)
  const res = []
  const skoon = lys => (Array.isArray(lys) ? lys : []).filter(s => {
    const h = ontleedSleutel(s)
    if (!h || h.boek !== g.boek || h.hoofstuk !== g.hoofstuk) return true
    const a = h.van || 1
    const b = h.van ? h.tot : (n || Infinity)
    if (b < van || a > tot) return true                  // raak nie
    if (a < van) res.push([a, van - 1])
    if (b > tot && Number.isFinite(b)) res.push([tot + 1, b])
    return false
  })
  const uit = { v1: skoon(v1), v2: skoon(v2) }
  const doel = rooster === 'v2' ? 'v2' : 'v1'
  for (const [a, b] of res) uit[doel] = voegBy(uit[doel], `${g.boek} ${g.hoofstuk}:${a}-${b}`)
  return uit
}

/* ── Wie is nuut? ──
 *
 * `rou` is wat die toestel gee: sleutel → string of null. `leesFout` is waar as
 * localStorage self gegooi het. NET iemand by wie ons met sekerheid NIKS vind
 * nie, is nuut. 'n Fout, 'n leë-maar-bestaande lys ('[]'), 'n opsomming, 'n
 * leesplek of die "het begin"-merkie — almal bly op V1. */
export function isNuut(rou, leesFout = false) {
  if (leesFout || !rou || typeof rou !== 'object') return false
  return BESTAANDE_SLEUTELS.every(k => rou[k] === null || rou[k] === undefined)
}

export function kiesRooster(rou, leesFout = false, v2Beskikbaar = false) {
  const gekies = rou && rou[K.rooster]
  if (gekies === 'v1') return 'v1'
  if (gekies === 'v2') return v2Beskikbaar ? 'v2' : 'v1'
  return v2Beskikbaar && isNuut(rou, leesFout) ? 'v2' : 'v1'
}

/* Lees 'n lys veilig. `stukkend` is waar as daar IETS staan wat nie 'n lys is
 * nie — dan mag niemand daaroor skryf voordat dit eers bewaar is nie. */
export function leesLys(teks) {
  if (teks === null || teks === undefined) return { lys: [], stukkend: false }
  try {
    const v = JSON.parse(teks)
    if (Array.isArray(v)) return { lys: v.filter(x => typeof x === 'string'), stukkend: false }
  } catch { /* val deur */ }
  return { lys: [], stukkend: true }
}

export function leesVoorwerp(teks) {
  if (!teks) return null
  try { const v = JSON.parse(teks); return v && typeof v === 'object' && !Array.isArray(v) ? v : null } catch { return null }
}

/* ── Die rugsteun ──
 *
 * Die EERSTE keer dat die nuwe kode iets wil skryf, maak dit 'n kopie van
 * alles wat daar was, presies soos dit was (die rou stringe). Dit word nooit
 * oorskryf nie: 'n latere kopie sou 'n stukkende toestand kon vaslê.
 *
 * Herstel VOEG BY en vee nooit uit nie — 'n ou kopie mag nooit nuwer werk
 * uitwis nie. Dit word net gebruik as die lewende lys stukkend is. */
export function maakRugsteun(rou, nou) {
  const data = {}
  for (const k of [...BESTAANDE_SLEUTELS, K.letter]) if (rou && rou[k] !== null && rou[k] !== undefined) data[k] = rou[k]
  return { weergawe: 1, tyd: Number(nou) || 0, data }
}

export function herstelLys(huidig, rugsteun, sleutel = K.gelees) {
  const ou = rugsteun && rugsteun.data ? leesLys(rugsteun.data[sleutel]).lys : []
  let uit = Array.isArray(huidig) ? [...huidig] : []
  for (const s of ou) uit = voegBy(uit, s)
  return uit
}

/* ── Die kaart in die Bybel ──
 *
 * Die kaart moet sonder die plan kan teken (die plan is 'n aflaai). Die skerm
 * skryf dus by elke verandering die volgende verwysing in die opsomming. Bly
 * dit weg (ou opsomming), wys die kaart die dag en "Lees verder" — die plan
 * laai agter die skerm en vul die verwysing in. */
export function standVir({ plan, stel, verse, plek, rooster, woorde }) {
  const lv = leesVerder(plan, stel, verse, plek, rooster, woorde)
  const dae = klaarDae(plan, stel, verse)
  const totaal = totaalDae(plan)
  let hoofstukke = 0
  for (const s of stel) if (/^[1-3]?[A-Z]{2,3} \d+$/.test(s)) hoofstukke++
  return {
    dag: lv ? lv.dag : 1,
    hoofstukke,
    dae,
    totaal,
    klaar: totaal > 0 && dae === totaal,
    begin: lv ? lv.begin : true,
    volgende: lv && lv.gedeelte ? { s: lv.gedeelte.sleutel, v: lv.vers || 0 } : null,
    r: rooster,
  }
}

/* ── Name en woorde op die skerm ── */

const AFDELINGS = [
  ['Die Wet', 'GEN EXO LEV NUM DEU'],
  ['Die geskiedenis', 'JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST'],
  ['Psalms en wysheid', 'JOB PSA PRO ECC SNG'],
  ['Die profete', 'ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL'],
  ['Die Evangelies', 'MAT MRK LUK JHN'],
  ['Die eerste kerk', 'ACT'],
  ['Die briewe', 'ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD'],
  ['Openbaring', 'REV'],
]
const AFD = new Map()
for (const [naam, boeke] of AFDELINGS) for (const b of boeke.split(' ')) AFD.set(b, naam)

export function afdelingVan(boek) { return AFD.get(boek) || '' }

export const NT_BOEKE = new Set('MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' '))

/* "Levitikus 1", "Psalm 119:1-8". `naam` is die app se eie boeknaamtabel. */
export function verwysing(g, naam = b => b) {
  if (!g) return ''
  const boek = g.boek === 'PSA' ? 'Psalm' : naam(g.boek)
  return g.van ? `${boek} ${g.hoofstuk}:${g.van}–${g.tot}` : `${boek} ${g.hoofstuk}`
}

/* Eerlike leestyd uit die werklike teks. Nooit 'n vaste belofte nie. */
export function leestyd(woorde) {
  const w = Number(woorde) || 0
  if (w <= 0) return ''
  const m = Math.max(1, Math.round(w / WOORDE_PER_MINUUT))
  return m === 1 ? 'Ongeveer 1 minuut' : `Ongeveer ${m} minute`
}

/* ── Welkom terug ──
 *
 * Net as sy ten minste WELKOM_NA_DAE weg was, en net uit 'n BEVESTIGDE plek.
 * Geen agterstand, geen reeks wat verlore is, geen skuld. */
export function welkom({ plek, nou, dag, dagBegin, vorigeKlaar }) {
  const t = Number(plek && plek.t) || 0
  if (!t || !nou || nou - t < WELKOM_NA_DAE * 864e5) return null
  if (dagBegin) return { reels: ['Welkom terug. 🌻', `Jy het by Dag ${dag} opgehou.`, 'Jou plek is gestoor.'] }
  if (vorigeKlaar) return { reels: ['Welkom terug. 🌻', `Dag ${dag} is vir jou gereed.`] }
  return { reels: ['Welkom terug. 🌻', `Dag ${dag} is vir jou gereed.`] }
}

/* ── Lettergrootte ── */
export function letterNa(huidig, rigting) {
  const h = Number(huidig) || LETTER_VERSTEK
  return Math.max(LETTER_MIN, Math.min(LETTER_MAKS, h + rigting * LETTER_STAP))
}

/* ── Die terugblik ná elke sewe voltooide dae ── */
export function terugblikWeek(klaar) {
  const k = Number(klaar) || 0
  return k > 0 && k % 7 === 0 ? k / 7 : 0
}

/* ── Datums ──
 * Wanneer 'n dag klaar raak, onthou ons die datum — op sy eie rooster, apart.
 * 'n Dag wat later weer oopgaan, hou sy eerste datum (dit is geskiedenis). */
export function metDatum(datums, rooster, dag, iso) {
  const d = datums && typeof datums === 'object' ? datums : {}
  const r = { ...(d[rooster] || {}) }
  if (!r[dag]) r[dag] = iso
  return { ...d, [rooster]: r }
}
