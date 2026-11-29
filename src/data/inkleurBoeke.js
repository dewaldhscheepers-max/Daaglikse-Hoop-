/* ────────────────────────────────────────────────────────────
   Inkleurboeke — en die titels onder die kinderboeke in gewone sinskas.

   Dewald, 29 November 2026, met die eerste vier "Hoppie se Bybel-avonture":
   *"ek wil inkleurboeke oplaai in pdf formaat. Moet soos gewone eboek werk wat
   ek oplaai."* Hulle staan op die KINDERBOEKBLAD onder "Inkleurboeke".

   ── Dit skep NIKS ──

   'n Inkleurboek IS 'n e-boek: dieselfde `books`-versameling, dieselfde
   admin-oplaai (cover + PDF), dieselfde `FreeBookModal` met die e-posvorm,
   dieselfde `/api/free-book-download`, dieselfde teller. Hy dra net
   `soort: 'inkleur'`, en dit bepaal WAAR hy wys:

     · op die kinderboekblad, onder "Inkleurboeke";
     · NOOIT op die gewone e-boekblad nie (Meer.jsx sluit hom uit), en nooit in
       die "nuwe e-boek"-opspringer nie (eboekPopup.js) — 'n 2–5-jarige se
       inkleurboek is nie 'n grootmens se nuwe e-boek nie.

   'n Ontbrekende `soort` is 'n gewone e-boek, dus verander geen bestaande boek.
   Dieselfde besluit as `taal` in engelsBoeke.js.

   SUIWER: boeke in, 'n antwoord uit.
   ──────────────────────────────────────────────────────────── */

export function isInkleur(boek) {
  if (!boek || typeof boek !== 'object') return false
  return String(boek.soort || '').toLowerCase().trim() === 'inkleur'
}

/* Wanneer is 'n boek opgelaai? `createdAt`, anders die id se `-<ms>`. */
function tydVan(id, d) {
  const t = Date.parse(d && d.createdAt)
  if (Number.isFinite(t)) return t
  const m = /-(\d{12,})$/.exec(String(id || ''))
  return m ? Number(m[1]) : 0
}

/* Die inkleurboeke uit die `books`-versameling se { id: data }, NUUTSTE BO.
   Net boeke met 'n titel; 'n boek sonder PDF wys wel (die modal sê eerlik
   "kom binnekort"), net soos op die e-boekblad. */
export function inkleurBoekeUit(oorskrywings) {
  return Object.entries(oorskrywings || {})
    .filter(([, d]) => isInkleur(d) && d && String(d.title || '').trim())
    .map(([id, d]) => ({ id, emoji: '🖍️', color: '#FFF4D6', ...d }))
    .sort((a, b) => tydVan(b.id, b) - tydVan(a.id, a))
}

/* ── Gewone sinskas ──
 *
 * Dewald: *"Die titels onder die prente lees swaar. Gebruik gewone sinskas…
 * 'Waar is die verlore lammetjie?'"* 'n Titel wat in HOOFLETTERS of In Elke
 * Woord Se Hoofletter ingetik is, word op die skerm sinskas; die DATA bly soos
 * dit is. Name bly name — "Jesus", "God", "Hoppie" — want "Wow! jesus is
 * gebore!" sou 'n fout wees wat niemand bedoel het nie. */
const NAME = [
  'Jesus', 'God', 'Here', 'Heer', 'Gees', 'Vader', 'Bybel', 'Hoppie',
  'Noag', 'Moses', 'Dawid', 'Daniël', 'Daniel', 'Maria', 'Josef', 'Abraham',
  'Jona', 'Simson', 'Goliat', 'Egipte', 'Farao', 'Betlehem', 'Josua',
  'Gideon', 'Rut', 'Ester', 'Elia', 'Petrus', 'Paulus', 'Saggeus', 'Ark', 'Leeu',
]
const NAAM_PER_KLEIN = new Map(NAME.map(n => [n.toLowerCase(), n]))

export function sinskas(titel) {
  const s = String(titel || '').trim().replace(/\s+/g, ' ')
  if (!s) return ''
  const letters = s.replace(/[^A-Za-zÀ-ÿ]/g, '')
  const allesHoof = letters.length > 1 && letters === letters.toUpperCase()
  const woorde = s.split(' ')
  const elkeWoordHoof = woorde.length > 1 &&
    woorde.filter(w => /[A-Za-zÀ-ÿ]/.test(w)).every(w => /^[^A-Za-zÀ-ÿ]*[A-ZÀ-Þ]/.test(w))
  if (!allesHoof && !elkeWoordHoof) return s

  let nuweSin = true
  return woorde.map(w => {
    const kaal = w.toLowerCase().replace(/[^a-zà-ÿ]/g, '')
    let uit = w.toLowerCase()
    const naam = NAAM_PER_KLEIN.get(kaal)
    if (naam) uit = uit.replace(kaal, naam)
    if (nuweSin) uit = uit.replace(/[A-Za-zÀ-ÿ]/, c => c.toUpperCase())
    nuweSin = /[.!?]$/.test(w)
    return uit
  }).join(' ')
}
