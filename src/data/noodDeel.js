/* ────────────────────────────────────────────────────────────
   Die nood-deel van 14 Desember 2026

   Dewald, 14 Desember 2026, toe WhatsApp en Facebook af was: *"Mense luister
   gewoonlik my boodskappe op whatsapp... nou werk whatsapp nie. Dalk moet ons
   'n popup net vandag op die app doen dat mense dalk die app per sms deel."*

   Suiwer: die klok en die berging kom van buite af. Die opspringer wys NET op
   die dae in `NOOD_DAE` (SA-tyd), EEN keer per foon. Is die dag verby, doen
   hierdie lêer niks meer nie — daar is niks om te onthou om af te skakel nie.

   Dieselfde middag het WhatsApp weer gewerk en Dewald het gevra: *"Haal die
   popup af whatsapp werk weer."* `NOOD_DAE` is dus LEEG; die kode bly vir die
   volgende keer — sit net die datum terug.
   ──────────────────────────────────────────────────────────── */

export const NOOD_DAE = []

const SA_MS = 2 * 3600 * 1000

/* Die SA-datum (UTC+2, geen somertyd) as 'YYYY-MM-DD'. */
export function saDatum(nou) {
  return new Date(nou + SA_MS).toISOString().slice(0, 10)
}

export function gesienSleutel(datum) { return 'noodDeel_' + datum }

/* Mag die opspringer NOU wys? `gesien`: of hierdie foon hom vandag al gesien
   het. `besig`: iets anders is oop (klank, 'n gedeelde skakel, /english, die
   radio, Tyd met God) — dan wag hy. */
export function magWys({ nou, gesien, besig, dae = NOOD_DAE }) {
  if (!Number.isFinite(nou)) return false
  if (!dae.includes(saDatum(nou))) return false
  if (gesien) return false
  if (besig) return false
  return true
}

/* Die skakel: vandag se boodskap self (/hoop/<id>) — die ontvanger luister
   dadelik in haar blaaier, sonder om iets te installeer. Ken ons die nota nie,
   die installeerpad. */
export function deelSkakel(notaId, basis = 'https://www.dewaldscheepers.com') {
  const s = String(notaId || '').trim()
  if (s && s.length < 300 && !s.includes('/') && !/[\u0000-\u001f\u007f]/.test(s)) {
    return `${basis}/hoop/${encodeURIComponent(s)}`
  }
  return `${basis}/go`
}

/* Wanneer is 'n nota opgelaai? `publishedAt` (Firestore-tydstempel, string of
   getal), anders die id se `_<13 syfers>`. 0 as ons nie weet nie. */
export function notaMs(nota) {
  const n = nota || {}
  const p = n.publishedAt
  let ms = 0
  if (p && typeof p === 'object' && Number.isFinite(Number(p.seconds))) ms = Number(p.seconds) * 1000
  else if (typeof p === 'string' || typeof p === 'number') ms = new Date(p).getTime()
  if (!Number.isFinite(ms) || ms <= 0) {
    const m = String(n.id || '').match(/_(\d{13})$/)
    ms = m ? Number(m[1]) : 0
  }
  return Number.isFinite(ms) && ms > 0 ? ms : 0
}

/* Die nota om te deel: die NUUTSTE, maar net as hy uit die laaste 48 uur kom.
   'n Foon wat die app dae laas oopgemaak het, onthou 'n ou boodskap; dié mag
   nooit as "vandag se boodskap" uitgaan nie — dan eerder /go. */
const VARS_MS = 48 * 3600 * 1000
export function kiesNota(notas, nou) {
  if (!Array.isArray(notas) || !Number.isFinite(nou)) return ''
  let beste = null, besteMs = 0
  for (const n of notas) {
    const ms = notaMs(n)
    if (n && n.id && ms > besteMs) { beste = n; besteMs = ms }
  }
  if (!beste || nou - besteMs > VARS_MS || besteMs - nou > VARS_MS) return ''
  return String(beste.id)
}

export function deelTeks(skakel) {
  return 'WhatsApp ondervind probleme.\n'
    + 'Jy kan steeds gratis na vandag se Daaglikse Hoop-boodskap hier luister:\n'
    + skakel
}

/* Die SMS-adres. iPhone wil `sms:&body=`, Android `sms:?body=`. */
export function smsAdres(teks, ua = '') {
  const lyf = encodeURIComponent(teks)
  return /iPhone|iPad|iPod/i.test(ua) ? `sms:&body=${lyf}` : `sms:?body=${lyf}`
}
