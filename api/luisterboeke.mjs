/* ── Oudioboeke ──
 *
 *   GET  /api/luisterboeke  →  { boeke: [...] }
 *        Net GEREEDE oudioboeke, deur 'n witlys (`openbaar` in
 *        src/data/luisterboeke.js). Geen geheim; die rand kas dit vyf minute.
 *        Is daar nog niks gereed nie, is die lys leeg en die app wys GEEN kaart.
 *
 *   POST { doen: 'tel', boek }   — OOP, geen geheim
 *        Een luister (ná vyf minute, een keer per toestel per boek — die FOON
 *        hou daardie merkie). Net totale op `tellers/luisterboeke` oor tien
 *        skerwe: `luister` oor alles en `boek_<id>` per boek. APART van die
 *        e-boekteller: Dewald, 25 Desember 2026 — *"Moenie dieselfde
 *        boekwaardes dubbel tel nie."*
 *
 *   POST (admin: x-sorg-geheim)
 *        { doen: 'lys' }                   → elke Afrikaanse e-boek + sy toestand
 *        { doen: 'verwerk', id }           → haal die PDF, maak die teks skoon
 *        { doen: 'teks', id, nr }          → een hoofstuk se skoon teks
 *        { doen: 'wysig', id, nr, paragrawe } → Dewald maak 'n hoofstuk reg
 *        { doen: 'keurGoed', id, stem, tog } → die teks is reg; maak die klank
 *        { doen: 'terug', id }             → nog nie; terug na kontrole
 *        { doen: 'hermaak', id, nr }       → maak net een hoofstuk se klank oor
 *        { doen: 'tellers' }               → die luister-getalle
 *
 * Die KLANK word nie hier gemaak nie. 'n Boek is vier, vyf uur klank, en 'n
 * Vercel-funksie sterf ná vyf minute. Dit gebeur in 'n GitHub-werkstroom wat
 * net GOEDGEKEURDE teks lees (`skrifte/luisterboeke-maak.mjs`).
 *
 * Die `luisterboeke`- en `luisterTeks`-versamelings word net deur die
 * diensrekening gelees en geskryf — toe vir kliënte, niks om te publiseer nie.
 */
import geheim from './_geheim.js'
import skerwe from './_telSkerwe.js'
import { lysDokke, leesDok, skryfDok, veeDok, kryToken, PROJEK } from './_sorgFirestore.mjs'
import { BOOKS } from '../src/data/books.js'
import { skoonBoek, karaktersIn, telWoorde, normaliseer } from '../src/data/luisterTeks.js'
import { karaktersVirBoek, STEMME } from '../src/data/luisterUitspraak.js'
import { bladsyeUitPdf } from '../src/data/luisterOnttrek.js'
import {
  VERSAMELING, TEKS_VERSAMELING, boekLys, adminLys, kanLuisterboekWees, boekWeergawe,
  magKeurGoed, openbaar, telVeldVir,
} from '../src/data/luisterboeke.js'

const { wieMag } = geheim
const { skerfPad, alleSkerfPaaie, kiesSkerf, telOp } = skerwe
const TEL_DOK = 'tellers/luisterboeke'
const WORTEL = `projects/${PROJEK}/databases/(default)/documents`
const MAKS_PDF = 80 * 1024 * 1024

/* pdf.js word eers gelaai wanneer 'n boek verwerk word — 'n GET of 'n telling
   betaal nie daarvoor nie. Die werker word STATIES ingevoer (in die funksie se
   eie lêer), sodat Vercel se lêer-opspoorder hom saampak. */
let pdfjsBelofte = null
function kryPdfjs() {
  if (!pdfjsBelofte) {
    pdfjsBelofte = (async () => {
      const werker = await import('pdfjs-dist/legacy/build/pdf.worker.mjs')
      globalThis.pdfjsWorker = werker
      return import('pdfjs-dist/legacy/build/pdf.mjs')
    })()
  }
  return pdfjsBelofte
}

const tekstId = (id, nr) => `${id}__${nr}`
const geldigeId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(id)

async function alleBoeke() {
  const fs = await lysDokke('books', { grootte: 300, maks: 3000 })
  return boekLys(fs, BOOKS)
}

/* ── Een boek verwerk ── */
export async function verwerkBoek(boek, { haal = fetch, pdfjs = null } = {}) {
  const r = await haal(boek.pdfUrl)
  if (!r.ok) throw new Error(`Kon die PDF nie haal nie (${r.status})`)
  const lengte = Number(r.headers && r.headers.get && r.headers.get('content-length'))
  if (lengte > MAKS_PDF) throw new Error('Die PDF is te groot')
  const grepe = new Uint8Array(await r.arrayBuffer())
  const { bladsye, bladsyTotaal } = await bladsyeUitPdf(pdfjs || await kryPdfjs(), grepe)
  const skoon = skoonBoek(bladsye, { titel: boek.title || '' })
  return { ...skoon, bladsyTotaal }
}

function opsomming(h) {
  return { nr: h.nr, titel: h.titel, woorde: h.woorde, karakters: karaktersIn([h]) }
}

/* Die paragrawe wat Dewald in die admin regmaak. Streng: teks, en 'n kop. */
export function skoonParagrawe(rou) {
  if (!Array.isArray(rou) || rou.length > 3000) return null
  const uit = []
  for (const p of rou) {
    if (!p || typeof p !== 'object') return null
    const teks = normaliseer(String(p.teks || '').replace(/[\u0000-\u001f\u007f]/g, ' ')).slice(0, 30000)
    if (!teks) continue
    uit.push(p.kop === true ? { teks, kop: true } : { teks })
  }
  return uit
}

async function telLuister(boekId, token, skerf = Math.random()) {
  const veld = telVeldVir(boekId)
  const pad = skerfPad(kiesSkerf(skerf), TEL_DOK)
  const r = await fetch(`https://firestore.googleapis.com/v1/${WORTEL}:commit`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: [{ transform: { document: `${WORTEL}/${pad}`, fieldTransforms: [
      { fieldPath: 'luister', increment: { integerValue: '1' } },
      { fieldPath: veld, increment: { integerValue: '1' } },
    ] } }] }),
  })
  if (!r.ok) throw new Error('commit ' + r.status)
}

async function leesTellers(token) {
  const r = await fetch(`https://firestore.googleapis.com/v1/${WORTEL}:batchGet`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ documents: alleSkerfPaaie(TEL_DOK).map(p => `${WORTEL}/${p}`) }),
  })
  if (!r.ok) throw new Error('batchGet ' + r.status)
  const uit = await r.json()
  return telOp((Array.isArray(uit) ? uit : []).map(ry => ry && ry.found).filter(Boolean))
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const rekords = await lysDokke(VERSAMELING, { grootte: 300, maks: 1000 })
      const boeke = rekords.map(openbaar).filter(Boolean).sort((a, b) => a.titel.localeCompare(b.titel, 'af'))
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=900')
      return res.status(200).json({ boeke })
    } catch (e) {
      console.warn('[luisterboeke] kon nie lees nie:', e.message)
      res.setHeader('Cache-Control', 'no-store')
      return res.status(503).json({ fout: 'Kon nie die oudioboeke lees nie' })
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ fout: 'Net GET of POST' })
  }
  let b = req.body || {}
  if (typeof b === 'string') { try { b = JSON.parse(b) } catch { b = {} } }
  res.setHeader('Cache-Control', 'no-store')

  /* Die enigste OOP pad. Die boek moet 'n GEREEDE oudioboek wees wat die
     bediener self lees — anders kan enigiemand velde op die teller maak. */
  if (b.doen === 'tel') {
    if (!geldigeId(b.boek)) return res.status(400).json({ fout: 'Watter boek?' })
    try {
      const rek = await leesDok(VERSAMELING, b.boek)
      if (!openbaar(rek)) return res.status(404).json({ fout: 'Geen oudioboek nie' })
      await telLuister(b.boek, await kryToken())
      return res.status(200).json({ ok: true })
    } catch (e) {
      console.warn('[luisterboeke] kon nie tel nie:', e.message)
      return res.status(500).json({ fout: 'kon nie tel nie' })
    }
  }

  if (wieMag(req) !== 'admin') return res.status(401).json({ fout: 'Nee' })

  try {
    if (b.doen === 'lys') {
      const [boeke, rekords] = await Promise.all([alleBoeke(), lysDokke(VERSAMELING, { grootte: 300, maks: 1000 })])
      return res.status(200).json({ boeke: adminLys(boeke, rekords) })
    }

    if (b.doen === 'tellers') {
      return res.status(200).json({ tellers: await leesTellers(await kryToken()) })
    }

    if (!geldigeId(b.id)) return res.status(400).json({ fout: 'Watter boek?' })
    const id = b.id

    if (b.doen === 'verwerk') {
      const boek = (await alleBoeke()).find(x => x.id === id)
      if (!boek || !kanLuisterboekWees(boek)) return res.status(404).json({ fout: 'Hierdie boek kan nie \'n oudioboek word nie (Engels, inkleur, of geen PDF).' })
      const ou = await leesDok(VERSAMELING, id)
      if (ou && ou.status === 'genereer') return res.status(409).json({ fout: 'Die klank word nou gemaak. Wag tot dit klaar is.' })
      /* Die ou klank bly lewendig terwyl die nuwe PDF nagegaan word. */
      const lewendig = ou && ou.status === 'gereed' ? { stem: ou.stem, hoofstukke: ou.hoofstukke } : (ou && ou.lewendig) || null
      const weergawe = boekWeergawe(boek)
      await skryfDok(VERSAMELING, id, { id, titel: boek.title || id, status: 'verwerk', weergawe, begin: new Date().toISOString() }, { velde: ['id', 'titel', 'status', 'weergawe', 'begin'] })
      let uit
      try {
        uit = await verwerkBoek(boek)
      } catch (e) {
        await skryfDok(VERSAMELING, id, { status: 'misluk', fout: String(e.message || e).slice(0, 300) }, { velde: ['status', 'fout'] })
        return res.status(200).json({ status: 'misluk', fout: String(e.message || e) })
      }
      for (const h of uit.hoofstukke) {
        await skryfDok(TEKS_VERSAMELING, tekstId(id, h.nr), { boekId: id, weergawe, nr: h.nr, titel: h.titel, paragrawe: h.paragrawe })
      }
      /* Hoofstukke van 'n vorige verwerking wat nou nie meer bestaan nie. */
      const ouTotaal = (ou && ou.hoofstukke && ou.hoofstukke.length) || 0
      for (let nr = uit.hoofstukke.length + 1; nr <= ouTotaal; nr++) await veeDok(TEKS_VERSAMELING, tekstId(id, nr))

      const rekord = {
        id, titel: boek.title || id, pdfUrl: boek.pdfUrl, weergawe,
        status: uit.hoofstukke.length ? 'kontrole' : 'misluk',
        fout: uit.hoofstukke.length ? '' : 'Geen teks gevind nie.',
        bladsye: uit.bladsyTotaal,
        hoofstukke: uit.hoofstukke.map(opsomming),
        woorde: uit.woorde, behouPersent: uit.behouPersent,
        karakters: karaktersVirBoek(uit.hoofstukke),
        verwyder: uit.verwyder, voorbeelde: uit.voorbeelde, vlae: uit.vlae, ernstig: uit.ernstig,
        gewysig: false, verwerkOp: new Date().toISOString(),
        stem: (ou && ou.stem) || '', lewendig,
      }
      await skryfDok(VERSAMELING, id, rekord)
      return res.status(200).json({ rekord })
    }

    const rek = await leesDok(VERSAMELING, id)
    if (!rek) return res.status(404).json({ fout: 'Die boek is nog nie verwerk nie.' })

    if (b.doen === 'teks') {
      const nr = Math.round(Number(b.nr))
      const t = await leesDok(TEKS_VERSAMELING, tekstId(id, nr))
      if (!t || t.weergawe !== rek.weergawe) return res.status(404).json({ fout: 'Hoofstuk nie gevind nie.' })
      return res.status(200).json({ hoofstuk: { nr: t.nr, titel: t.titel, paragrawe: t.paragrawe || [] } })
    }

    if (b.doen === 'wysig') {
      if (!['kontrole', 'gereed'].includes(rek.status)) return res.status(409).json({ fout: 'Die teks kan nou nie verander word nie.' })
      const nr = Math.round(Number(b.nr))
      const i = (rek.hoofstukke || []).findIndex(h => h.nr === nr)
      const paragrawe = skoonParagrawe(b.paragrawe)
      if (i < 0 || !paragrawe || !paragrawe.length) return res.status(400).json({ fout: 'Ongeldige hoofstuk.' })
      const titel = normaliseer(b.titel || rek.hoofstukke[i].titel).slice(0, 160) || rek.hoofstukke[i].titel
      await skryfDok(TEKS_VERSAMELING, tekstId(id, nr), { boekId: id, weergawe: rek.weergawe, nr, titel, paragrawe })
      const hoofstukke = rek.hoofstukke.slice()
      const woorde = paragrawe.reduce((s, p) => s + telWoorde(p.teks), 0)
      hoofstukke[i] = { ...hoofstukke[i], titel, woorde, karakters: karaktersIn([{ titel, paragrawe }]), gewysig: true, ...(rek.status === 'gereed' ? { hermaak: true } : {}) }
      const karakters = hoofstukke.reduce((s, h) => s + (h.karakters || 0), 0)
      await skryfDok(VERSAMELING, id, { hoofstukke, gewysig: true, karakters }, { velde: ['hoofstukke', 'gewysig', 'karakters'] })
      return res.status(200).json({ rekord: { ...rek, hoofstukke, gewysig: true, karakters } })
    }

    if (b.doen === 'keurGoed') {
      const kan = magKeurGoed(rek, { tog: b.tog === true })
      if (!kan.mag) return res.status(409).json({ fout: kan.rede, ernstig: !!kan.ernstig })
      const stem = String(b.stem || rek.stem || '')
      if (!STEMME[stem]) return res.status(400).json({ fout: 'Kies eers die stem.' })
      const velde = { status: 'goedgekeur', stem, goedgekeurOp: new Date().toISOString(), goedgekeurWeergawe: rek.weergawe }
      await skryfDok(VERSAMELING, id, velde, { velde: Object.keys(velde) })
      return res.status(200).json({ rekord: { ...rek, ...velde } })
    }

    if (b.doen === 'terug') {
      if (rek.status !== 'goedgekeur') return res.status(409).json({ fout: 'Net \'n goedgekeurde boek wat nog wag, kan terug.' })
      await skryfDok(VERSAMELING, id, { status: 'kontrole' }, { velde: ['status'] })
      return res.status(200).json({ rekord: { ...rek, status: 'kontrole' } })
    }

    if (b.doen === 'hermaak') {
      if (rek.status !== 'gereed') return res.status(409).json({ fout: 'Net \'n gereede boek se hoofstuk kan oorgemaak word.' })
      const nr = Math.round(Number(b.nr))
      const hoofstukke = (rek.hoofstukke || []).map(h => h.nr === nr ? { ...h, hermaak: true } : h)
      if (!hoofstukke.some(h => h.nr === nr)) return res.status(400).json({ fout: 'Watter hoofstuk?' })
      await skryfDok(VERSAMELING, id, { hoofstukke }, { velde: ['hoofstukke'] })
      return res.status(200).json({ rekord: { ...rek, hoofstukke } })
    }

    return res.status(400).json({ fout: 'Onbekende opdrag' })
  } catch (e) {
    console.warn('[luisterboeke]', e.message)
    return res.status(500).json({ fout: 'Iets het misgegaan: ' + String(e.message || e).slice(0, 200) })
  }
}
