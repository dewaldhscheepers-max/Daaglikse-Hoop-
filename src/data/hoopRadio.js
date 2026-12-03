/* ── Hoop Radio: wat speel volgende ──
 *
 * Dewald, 3 Desember 2026: *"ek wil hê Hoop Radio op die Daaglikse Hoop-app
 * moet soos 'n radiostasie klink... musiek, kort gebede en boodskappe, met
 * radioklanke wat die oorgange 'n bietjie lewe gee."* Sy volgorde:
 *
 *   Liedjie → radioklank → liedjie → radioklank → TikTok-intro → boodskap
 *           → radioklank → liedjie
 *
 * Daardie volgorde IS die reël hieronder:
 *
 *   · by ELKE oorgang 'n radioklank — liedjie na liedjie, liedjie na boodskap,
 *     boodskap terug na musiek;
 *   · ná `liedjiesTussen` liedjies (verstek 2, in die admin verstelbaar) kom 'n
 *     BOODSKAP: 'n TikTok-boodskap of 'n gebed. Die TikTok-intro speel DIREK
 *     voor elke TikTok-boodskap — nie voor 'n gebed nie;
 *   · die jingle speel wanneer iemand inskakel, en elke `jingleElke`-de
 *     boodskap in die plek van die klank ná die boodskap (0 = net by inskakel);
 *   · liedjies, klanke en boodskappe word elkeen APART geskommel, uit 'n "sak":
 *     elke liedjie speel een keer voordat enige liedjie weer speel, en nooit
 *     twee keer agter mekaar nie — oor die naat van die sak heen ook nie.
 *     Dieselfde vir die 13 klanke, sodat 'n mens hulle almal hoor.
 *
 * ── Die PROGRAMME (later) ──
 *
 * *"Ek wil later ook my stemnotareekse as radioprogramme aanbied... op 'n
 * bepaalde middag... Die dele moet in die regte volgorde speel, en wanneer die
 * program klaar is, kan die gewone musiek en boodskappe hervat."* Die plek is
 * hier gemaak: 'n program het 'n BEGINTYD en DELE in volgorde. Sodra sy tyd
 * kom, speel die radio ná die huidige item die program; wie middel-in inskakel,
 * hoor die deel wat volgens die KLOK nou "op die lug" is (en op die regte
 * sekonde as die dele se lengtes bekend is) — soos 'n regte radio. Ná die
 * laaste deel: 'n klank, en die gewone rondte gaan voort.
 *
 * ── Hoekom suiwer ──
 *
 * Elke foon bou sy eie volgorde (dit is nie 'n stroom wat almal gelyk hoor
 * nie — sien die "Hoop Radio: My Lys"-plan). Die toeval kom uit 'n SAAD in die
 * staat, die klok kom van buite af (`nou`), en die funksie raak niks anders
 * nie. Toetse in hoopRadio.toets.mjs.
 */

export const SOORTE = ['liedjie', 'klank', 'tiktok', 'gebed', 'jingle', 'tiktokIntro']
export const SOORT_NAAM = {
  liedjie: 'Musiek', klank: 'Radioklanke', tiktok: 'TikTok-boodskappe',
  gebed: 'Gebede', jingle: 'Jingle', tiktokIntro: 'Intro voor TikTok-boodskappe',
}
export const VERSTEK = { liedjiesTussen: 2, jingleElke: 3 }

/* Die admin se twee getalle, altyd binne perke. */
export function skoonInstellings(i) {
  const heel = (v, min, max, vs) => {
    const n = Math.round(Number(v))
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : vs
  }
  const o = i && typeof i === 'object' ? i : {}
  return {
    liedjiesTussen: heel(o.liedjiesTussen, 1, 10, VERSTEK.liedjiesTussen),
    jingleElke: heel(o.jingleElke, 0, 20, VERSTEK.jingleElke),
  }
}

/* Die lys van die bediener → per soort. Net items met 'n url tel. */
export function verdeel(items) {
  const uit = { liedjie: [], klank: [], boodskap: [], jingle: null, tiktokIntro: null, perId: {} }
  for (const it of Array.isArray(items) ? items : []) {
    if (!it || !it.id || !it.url || !SOORTE.includes(it.soort)) continue
    uit.perId[it.id] = it
    if (it.soort === 'liedjie') uit.liedjie.push(it.id)
    else if (it.soort === 'klank') uit.klank.push(it.id)
    else if (it.soort === 'tiktok' || it.soort === 'gebed') uit.boodskap.push(it.id)
    else if (!uit[it.soort]) uit[it.soort] = it.id
  }
  return uit
}

/* ── Die toeval: 'n klein, vaste generator (mulberry32) met sy staat IN die
   radio se staat, sodat dieselfde saad dieselfde volgorde gee. ── */
function trek(staat) {
  let t = (staat.rng = (staat.rng + 0x6D2B79F5) | 0)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

function skommel(staat, lys) {
  const a = lys.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(trek(staat) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/* Die volgende uit 'n sak. Leeg → nuwe skommeling, en die eerste van die nuwe
   sak is nooit die een wat pas gespeel het nie (as daar 'n ander is). */
function uitSak(staat, soort, ids) {
  if (!ids.length) return null
  let sak = (staat.sakke[soort] || []).filter(id => ids.includes(id))
  if (!sak.length) {
    sak = skommel(staat, ids)
    const laaste = staat.laaste[soort]
    if (sak.length > 1 && sak[0] === laaste) {
      const j = 1 + Math.floor(trek(staat) * (sak.length - 1))
      ;[sak[0], sak[j]] = [sak[j], sak[0]]
    }
  }
  const id = sak.shift()
  staat.sakke[soort] = sak
  staat.laaste[soort] = id
  return id
}

export function nuweStaat(saad = 1) {
  return {
    rng: (Number(saad) | 0) || 1,
    begin: false,
    tou: [],
    sakke: {},
    laaste: {},
    sedertBoodskap: 0,
    boodskappe: 0,
    programGespeel: {},
  }
}

/* ── Programme ── */

/* Die totale lengte van 'n program in sekondes, of 0 as dit nie bekend is
   nie. `duurMinute` op die program wen as die dele se lengtes ontbreek. */
export function programLengte(p) {
  const dele = (p && Array.isArray(p.dele)) ? p.dele : []
  const som = dele.reduce((s, d) => s + (Number(d && d.duur) > 0 ? Number(d.duur) : NaN), 0)
  if (dele.length && Number.isFinite(som)) return som
  const m = Number(p && p.duurMinute)
  return m > 0 ? m * 60 : 0
}

const STANDAARD_VENSTER = 3 * 3600   // 'n program met geen bekende lengte nie

/* Is daar NOU 'n program op die lug? Gee { program, deel, sekonde } — die
   deel en die sekonde daarin wat volgens die klok nou speel — of null. */
export function programNou(programme, nou) {
  for (const p of Array.isArray(programme) ? programme : []) {
    if (!p || !p.id || !Array.isArray(p.dele) || !p.dele.length) continue
    const begin = Number(p.begin)
    if (!Number.isFinite(begin) || !Number.isFinite(nou) || nou < begin) continue
    const lengte = programLengte(p) || STANDAARD_VENSTER
    const verby = (nou - begin) / 1000
    if (verby >= lengte) continue
    /* Ken ons elke deel se lengte, vind die deel wat nou speel; anders deel 1. */
    let deel = 0, sekonde = 0
    if (p.dele.every(d => Number(d && d.duur) > 0)) {
      let rest = verby
      while (deel < p.dele.length - 1 && rest >= Number(p.dele[deel].duur)) {
        rest -= Number(p.dele[deel].duur); deel++
      }
      sekonde = Math.max(0, Math.floor(rest))
    }
    return { program: p, deel, sekonde }
  }
  return null
}

/* ── Die volgende item ──
 *
 * `inhoud` is `verdeel(items)`; `instellings` gaan deur `skoonInstellings`;
 * `programme` is 'n lys (mag leeg wees); `nou` is millisekondes. Gee
 * { item, staat } — die staat is 'n NUWE voorwerp — of { item: null } as daar
 * niks is om te speel nie.
 *
 * Elke item het `rol`: 'liedjie' | 'klank' | 'intro' | 'boodskap' | 'jingle' |
 * 'program', en 'n program-deel ook `beginBy` (sekondes) vir wie middel-in
 * inskakel. */
export function volgende(staatIn, inhoud, instellingsIn = {}, programme = [], nou = 0) {
  const staat = JSON.parse(JSON.stringify(staatIn || nuweStaat()))
  const ins = skoonInstellings(instellingsIn)
  const v = inhoud || verdeel([])
  const item = (id, rol, ekstra) => (id && v.perId[id] ? { ...v.perId[id], rol, ...ekstra } : null)

  // Items wat intussen uitgevee is, val uit die tou.
  staat.tou = (staat.tou || []).filter(t => t.rol === 'program' || v.perId[t.id])

  const klank = () => item(uitSak(staat, 'klank', v.klank), 'klank')
  const liedjie = () => item(uitSak(staat, 'liedjie', v.liedjie), 'liedjie')

  if (!staat.tou.length) {
    const seg = []
    const op = programNou(programme, nou)
    if (op && !staat.programGespeel[op.program.id]) {
      // 'n Program begin (of is aan die gang): ná 'n klank, die dele in volgorde.
      staat.programGespeel[op.program.id] = true
      if (staat.begin) seg.push(klank())
      op.program.dele.slice(op.deel).forEach((d, i) => {
        if (d && d.url) seg.push({ id: `${op.program.id}#${op.deel + i}`, soort: 'program', naam: d.naam || op.program.titel || 'Program', url: d.url, duur: d.duur || 0, rol: 'program', program: op.program.titel || '', beginBy: i === 0 ? op.sekonde : 0 })
      })
      staat.begin = true
      staat.sedertBoodskap = 0
    } else if (!staat.begin) {
      // Inskakel: die jingle, dan 'n liedjie (of 'n boodskap as daar geen musiek is nie).
      staat.begin = true
      seg.push(item(v.jingle, 'jingle'))
      const l = liedjie()
      if (l) { seg.push(l); staat.sedertBoodskap = 1 }
      else seg.push(...boodskapBlok(staat, v, item))
    } else if (v.boodskap.length && (staat.sedertBoodskap >= ins.liedjiesTussen || !v.liedjie.length)) {
      seg.push(klank())
      seg.push(...boodskapBlok(staat, v, item))
      staat.boodskappe += 1
      const jingleNou = ins.jingleElke > 0 && v.jingle && staat.boodskappe % ins.jingleElke === 0
      if (v.liedjie.length) {
        seg.push(jingleNou ? item(v.jingle, 'jingle') : klank())
        seg.push(liedjie())
        staat.sedertBoodskap = 1
      }
    } else if (v.liedjie.length) {
      seg.push(klank())
      seg.push(liedjie())
      staat.sedertBoodskap += 1
    }
    staat.tou = seg.filter(Boolean)
  }

  const volg = staat.tou.shift() || null
  return { item: volg, staat }
}

function boodskapBlok(staat, v, item) {
  const id = uitSak(staat, 'boodskap', v.boodskap)
  const b = item(id, 'boodskap')
  if (!b) return []
  return b.soort === 'tiktok' ? [item(v.tiktokIntro, 'intro'), b] : [b]
}
