/* ── Oudioboeke: wie word verwerk, wat mag die publiek sien, wat word getel ──
 *
 * Suiwer besluite, met toetse (`luisterboeke.toets.mjs`). Die bediener
 * (`api/luisterboeke.mjs`) en die admin (`LuisterAdmin.jsx`) roep hierdie
 * funksies; niemand anders besluit oor 'n oudioboek se toestand nie.
 *
 * Die vloei vir een boek:
 *
 *   wag → verwerk → kontrole ──(Dewald: Keur goed)──→ goedgekeur
 *       → genereer → gereed
 *   (enige stap kan misluk word; "Verwerk weer" begin van voor af)
 *
 * Twee reëls staan hier bo alles:
 *
 *   1. 'n HALWE boek gaan nooit na buite nie. `openbaar()` gee 'n boek net as
 *      ELKE hoofstuk 'n klanklêer en 'n lengte het.
 *   2. Klank word net gemaak vir teks wat Dewald GOEDGEKEUR het, en net vir
 *      die PDF wat hy goedgekeur het (`weergawe`). Laai hy 'n nuwe PDF op,
 *      bly die ou oudioboek lewendig totdat die nuwe een gereed is.
 */
import { isEngels } from './engelsBoeke.js'
import { isInkleur } from './inkleurBoeke.js'
import { weergaweVan } from './luisterTeks.js'

export const VERSAMELING = 'luisterboeke'
export const TEKS_VERSAMELING = 'luisterTeks'

export const STATUS = {
  wag:        { naam: 'Wag',                          kleur: 'grys' },
  verwerk:    { naam: 'Word verwerk',                 kleur: 'blou' },
  kontrole:   { naam: 'Kwaliteitskontrole benodig',   kleur: 'oranje' },
  goedgekeur: { naam: 'Goedgekeur · wag vir die stem', kleur: 'groen' },
  genereer:   { naam: 'Klank word gemaak',            kleur: 'blou' },
  gereed:     { naam: 'Gereed',                       kleur: 'groen' },
  misluk:     { naam: 'Misluk',                       kleur: 'rooi' },
}

/* Net ons eie Storage — 'n oop "haal hierdie PDF" is 'n bediener wat enige
   adres op die internet haal. */
export function isOnsPdf(url) {
  try {
    const u = new URL(String(url))
    return u.protocol === 'https:' && u.hostname === 'firebasestorage.googleapis.com' && /\/o\/(?:pdfs|books|boeke)%2F/i.test(u.pathname)
  } catch { return false }
}

export function isOnsKlank(url) {
  try {
    const u = new URL(String(url))
    return u.protocol === 'https:' && u.hostname === 'firebasestorage.googleapis.com' && u.pathname.includes('/o/audio%2Fluisterboeke%2F')
  } catch { return false }
}

/* Watter boeke kom in aanmerking? Elke AFRIKAANSE e-boek met 'n PDF. Nie
   Engelse boeke nie (Dewald: "Geen Engelse boeke nie"), nie inkleurboeke nie
   (daar is niks om voor te lees nie), en nie 'n kinderprenteboek nie. */
export function kanLuisterboekWees(boek) {
  if (!boek || !boek.id) return false
  if (isEngels(boek)) return false
  if (isInkleur(boek)) return false
  if (boek.verwyder || boek.verwyderDeurAdmin) return false
  return isOnsPdf(boek.pdfUrl)
}

/* Voeg die vaste boeke (books.js) en Firestore se `books` saam, soos die
   e-boekblad doen: die Firestore-dokument is die vaste boek se BYVOEGSEL. */
export function boekLys(firestoreBoeke, vasteBoeke = []) {
  const perId = new Map()
  for (const b of vasteBoeke || []) if (b && b.id) perId.set(b.id, { ...b, vas: true })
  for (const b of firestoreBoeke || []) {
    if (!b || !b.id) continue
    perId.set(b.id, { ...(perId.get(b.id) || {}), ...b })
  }
  return [...perId.values()]
}

/* Die PDF se weergawe: die skakel plus wanneer dit opgelaai is. */
export function boekWeergawe(boek) {
  return weergaweVan(`${(boek && boek.pdfUrl) || ''}|${(boek && boek.pdfOpgelaai) || ''}`)
}

/* Elke boek met sy oudioboek se toestand, vir die admin. */
export function adminLys(boeke, rekords) {
  const perId = new Map((rekords || []).map(r => [r.id, r]))
  return (boeke || []).filter(kanLuisterboekWees).map(b => {
    const r = perId.get(b.id) || null
    const weergawe = boekWeergawe(b)
    return {
      id: b.id,
      titel: b.title || (r && r.titel) || b.id,
      betaal: b.free === false || Number(b.price) > 0,
      status: r ? r.status : 'wag',
      nuwePdf: !!(r && r.weergawe && r.weergawe !== weergawe),
      rekord: r,
    }
  }).sort((p, q) => volgordeVan(p.status) - volgordeVan(q.status) || String(p.titel).localeCompare(String(q.titel), 'af'))
}

/* Wat aandag nodig het, staan bo. */
const VOLGORDE = ['kontrole', 'misluk', 'verwerk', 'genereer', 'wag', 'goedgekeur', 'gereed']
function volgordeVan(s) { const i = VOLGORDE.indexOf(s); return i < 0 ? 99 : i }

/* Mag Dewald dit nou goedkeur? Net 'n verwerkte boek, en een met 'n ernstige
   vlag net as hy uitdruklik sê hy het gekyk. */
export function magKeurGoed(rekord, { tog = false } = {}) {
  if (!rekord || rekord.status !== 'kontrole') return { mag: false, rede: 'Die boek is nie gereed vir goedkeuring nie.' }
  if (!rekord.hoofstukke || !rekord.hoofstukke.length) return { mag: false, rede: 'Daar is geen hoofstukke nie.' }
  if (rekord.ernstig && !tog) return { mag: false, rede: 'Daar is \'n ernstige waarskuwing. Kyk eers na die teks.', ernstig: true }
  return { mag: true }
}

/* ── Na buite: net GEREEDE boeke, en net 'n witlys velde ── */
export function openbaar(rekord) {
  if (!rekord) return null
  if (rekord.status !== 'gereed' && !(rekord.lewendig && rekord.lewendig.hoofstukke)) return null
  /* Laai Dewald 'n nuwe PDF op, word die boek weer verwerk — maar die ou
     klank (`lewendig`) bly speel totdat die nuwe een gereed is. */
  const bron = rekord.status === 'gereed' ? rekord : rekord.lewendig
  const hoofstukke = (bron.hoofstukke || []).map(h => ({
    nr: Math.round(Number(h.nr)) || 0,
    titel: String(h.titel || '').slice(0, 160),
    url: h.url,
    duur: Math.round(Number(h.duur)) || 0,
  }))
  if (!hoofstukke.length) return null
  if (!hoofstukke.every(h => h.nr > 0 && isOnsKlank(h.url) && h.duur > 0)) return null
  return {
    id: String(rekord.id),
    titel: String(rekord.titel || '').slice(0, 160),
    stem: String(bron.stem || ''),
    duur: hoofstukke.reduce((s, h) => s + h.duur, 0),
    hoofstukke,
  }
}

/* ── Die luister-telling ──
 *
 * APART van die e-boekteller (Dewald: "Hou die aantal e-boeke wat afgelaai is
 * en die aantal oudioboeke waarna geluister is apart"). Een keer per TOESTEL
 * per BOEK, ná vyf minute se egte luister — 'n druk op speel is nog nie
 * luister nie. Net totale: `luister` oor alles, en een veld per boek. Die
 * kliënt kies NOOIT 'n veldnaam nie: die bediener bou dit uit 'n boek-id wat
 * hy self as 'n gereede oudioboek gelees het. */
export const LUISTER_DREMPEL_S = 5 * 60

export function telVeldVir(boekId) {
  const id = String(boekId || '')
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) return null
  return `boek_${id.replace(/-/g, '_')}`
}

export function moetTel({ gespeelS, reedsGetel }) {
  return !reedsGetel && Number(gespeelS) >= LUISTER_DREMPEL_S
}

/* Die koste wat die admin wys. Die getalle is INSETTE — Dewald bevestig die
   werklike prys vir sy Azure-streek voordat iets in grootmaat gemaak word. */
export const KOSTE_AANNAME = { dollarPerMiljoen: 16, randPerDollar: 18.5 }
