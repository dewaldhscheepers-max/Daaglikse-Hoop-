/* ── Oudioboeke: hoe die stem die teks moet SÊ ──
 *
 * Die teksverwerker (`luisterTeks.js`) besluit WAT gelees word; hierdie lêer
 * besluit HOE. Dit verander nooit 'n woord se betekenis nie — dit skryf net
 * uit wat 'n mens hardop sou sê:
 *
 *   "Johannes 3:16"    → "Johannes hoofstuk drie, vers sestien"
 *   "Matteus 6:25-34"  → "Matteus hoofstuk ses, verse vyf-en-twintig tot vier-en-dertig"
 *   "1 Kor. 13:4"      → "Eerste Korintiërs hoofstuk dertien, vers vier"
 *   "Psalm 23"         → "Psalm drie-en-twintig"
 *   "bv."              → "byvoorbeeld"
 *   "3de"              → "derde"
 *
 * 'n Stemdiens raai self hoe om "3:16" te lees, en hy raai soos 'n
 * horlosie: "drie sestien". Daarom word die Bybelverwysings HIER uitgeskryf,
 * voordat die teks die stemdiens bereik.
 *
 * Die gewone teks se getalle word ook uitgeskryf, sodat die uitspraak
 * dieselfde is in elke boek en nie afhang van hoe die diens op 'n dag raai
 * nie. 'n Getal wat ons nie seker is van nie (telefoonnommers, lang reekse),
 * bly staan soos dit is.
 *
 * Suiwer: geen netwerk, geen klok. Die toetse is `luisterUitspraak.toets.mjs`.
 */
import { boekKodePresies } from './skrifVerwysing.js'
import { BOEKE } from './bybelBoeke.js'

/* ── Getalle in Afrikaans ── */
const EEN = ['nul', 'een', 'twee', 'drie', 'vier', 'vyf', 'ses', 'sewe', 'agt', 'nege',
  'tien', 'elf', 'twaalf', 'dertien', 'veertien', 'vyftien', 'sestien', 'sewentien', 'agttien', 'negentien']
const TIENE = ['', '', 'twintig', 'dertig', 'veertig', 'vyftig', 'sestig', 'sewentig', 'tagtig', 'negentig']

function onder100(n) {
  if (n < 20) return EEN[n]
  const t = Math.floor(n / 10), e = n % 10
  return e ? `${EEN[e]}-en-${TIENE[t]}` : TIENE[t]
}

function onder1000(n, { eenhonderd = false } = {}) {
  const h = Math.floor(n / 100), r = n % 100
  if (!h) return onder100(r)
  const hon = h === 1 ? (eenhonderd ? 'eenhonderd' : 'honderd') : `${EEN[h]}honderd`
  if (!r) return hon
  /* "honderd en een", "honderd en sestien", "honderd en twintig", maar
     "honderd drie-en-twintig": "en" net voor 'n laaste deel van EEN woord. */
  return (r < 20 || r % 10 === 0) ? `${hon} en ${onder100(r)}` : `${hon} ${onder100(r)}`
}

export function getalWoorde(n) {
  n = Math.floor(Number(n))
  if (!Number.isFinite(n) || n < 0) return String(n)
  if (n < 1000) return onder1000(n)
  if (n < 1000000) {
    const d = Math.floor(n / 1000), r = n % 1000
    const duisend = d === 1 ? 'duisend' : `${onder1000(d)}duisend`
    if (!r) return duisend
    /* "duisend en een", "tweeduisend en twintig", maar "tweeduisend
       ses-en-twintig" en "duisend eenhonderd". */
    if (r < 20 || (r < 100 && r % 10 === 0)) return `${duisend} en ${onder100(r)}`
    return `${duisend} ${onder1000(r, { eenhonderd: true })}`
  }
  if (n < 1000000000) {
    const m = Math.floor(n / 1000000), r = n % 1000000
    const miljoen = `${m === 1 ? 'een' : getalWoorde(m)} miljoen`
    return r ? `${miljoen} ${getalWoorde(r)}` : miljoen
  }
  return String(n)
}

/* 1999 → "negentienhonderd nege-en-negentig"; 2026 → "tweeduisend ses-en-twintig". */
export function jaarWoorde(n) {
  if (n >= 1100 && n < 2000) {
    const h = Math.floor(n / 100), r = n % 100
    return r ? `${onder100(h)}honderd ${onder100(r)}` : `${onder100(h)}honderd`
  }
  return getalWoorde(n)
}

export function rangWoord(n) {
  n = Math.floor(Number(n))
  if (n === 1) return 'eerste'
  if (n === 3) return 'derde'
  if (n === 8) return 'agtste'
  if (n === 7) return 'sewende'
  if (n === 9) return 'negende'
  if (n < 20) return `${EEN[n]}de`
  const r = n % 100
  if (n > 100 && r > 0 && r < 20) {
    /* 101ste → "honderd-en-eerste" */
    return `${getalWoorde(n - r)}-en-${rangWoord(r)}`
  }
  return `${getalWoorde(n)}ste`
}

/* ── Bybelverwysings ── */
const VOORVOEGSEL = { '1': 'Eerste', '2': 'Tweede', '3': 'Derde' }

/* Die boeknaam soos dit gesê word. 'n Afkorting ("Joh.") word die volle naam;
   'n uitgeskrewe naam bly in die SKRYWER se spelling. */
function boekGesê(geskryf, kode) {
  const naamVol = BOEKE[kode] || geskryf
  const m = naamVol.match(/^([123])\s+(.+)$/)
  const volUit = m ? `${VOORVOEGSEL[m[1]]} ${m[2]}` : naamVol
  const skoon = geskryf.replace(/\.$/, '').trim()
  const geskrewe = skoon.match(/^([123]|I{1,3})\.?\s*(.+)$/)
  /* Is die geskrewe woord die volle naam (los van kas en die voorvoegsel)? */
  const sonder = (geskrewe ? geskrewe[2] : skoon).toLowerCase()
  const volSonder = (m ? m[2] : naamVol).toLowerCase()
  if (sonder === volSonder || sonder === volSonder.replace(/[ëï]/g, c => (c === 'ë' ? 'e' : 'i'))) {
    const nr = geskrewe ? ({ I: '1', II: '2', III: '3' }[geskrewe[1]] || geskrewe[1]) : null
    const naam = geskrewe ? geskrewe[2] : skoon
    if (kode === 'PSA') return 'Psalm'
    return nr ? `${VOORVOEGSEL[nr]} ${naam}` : naam
  }
  if (kode === 'PSA') return 'Psalm'
  return volUit
}

function verseGesê(deel) {
  /* "16" · "25-34" · "28, 31" · "1-3, 5" */
  const stukke = deel.split(/\s*,\s*/).filter(Boolean)
  const woorde = stukke.map(s => {
    const r = s.split(/\s*[-–—]\s*/)
    return r.length === 2 ? `${getalWoorde(+r[0])} tot ${getalWoorde(+r[1])}` : getalWoorde(+r[0])
  })
  const meer = stukke.length > 1 || /[-–—]/.test(deel)
  const lys = woorde.length > 1 ? woorde.slice(0, -1).join(', ') + ' en ' + woorde[woorde.length - 1] : woorde[0]
  return `${meer ? 'verse' : 'vers'} ${lys}`
}

/* Die boek: 'n opsionele 1/2/3 of I/II/III, 'n woord met 'n hoofletter (met
   'n opsionele punt), dan die hoofstuk. */
const VERWYSING = /(?<![\p{L}\d])((?:[123]|I{1,3})\.?\s?)?(\p{Lu}[\p{L}]{1,15}\.?)\s+(\d{1,3})(?:\s?:\s?(\d{1,3}(?:\s?[-–—]\s?\d{1,3}(?::\d{1,3})?)?(?:\s?,\s?\d{1,3}(?:\s?[-–—]\s?\d{1,3})?)*))?(?![\d:])/gu

/* Twee-letter-afkortings wat ook gewone woorde is. "Op 7:30" is 'n tyd. */
const TE_KORT = new Set(['op', 'ef', 'dan', 'job', 'mal', 'hand', 'sag', 'jak', 'rig', 'fil', 'kol', 'mat', 'mark', 'luk', 'rom', 'gal', 'heb', 'jes', 'jer', 'hos', 'num', 'lev', 'gen', 'eks', 'spr', 'pred'])

export function skrifUitgeskryf(teks) {
  /* Met die hand deur die teks, nie met .replace() nie: in "Maar 2 Korintiërs
     10:5" pas "Maar 2" eers op die patroon. Dit is nie 'n boek nie, en dan moet
     die soek by die "2" weer begin — anders is "2 Korintiërs" reeds verby. */
  const bron = String(teks)
  const re = new RegExp(VERWYSING.source, 'gu')
  let uit = '', laaste = 0, m
  while ((m = re.exec(bron))) {
    const vervang = verwysingGesê(...m)
    if (vervang === null) {
      /* Nie 'n verwysing nie: probeer weer by die eerste syfer ná die boek. */
      const syfer = m[0].search(/\s\d/)
      re.lastIndex = m.index + (syfer > 0 ? syfer + 1 : 1)
      continue
    }
    uit += bron.slice(laaste, m.index) + vervang
    laaste = m.index + m[0].length
  }
  return uit + bron.slice(laaste)
}

function verwysingGesê(heel, nr, boek, hoofstuk, verse) {
  {
    const geskryf = `${nr ? nr.trim() + ' ' : ''}${boek}`
    const kode = boekKodePresies(geskryf.replace(/\.$/, ''))
    if (!kode) return null
    const woord = boek.replace(/\.$/, '').toLowerCase()
    /* 'n Afkorting wat ook 'n gewone woord kan wees, moet 'n punt dra of
       deur 'n vers gevolg word — en "Op" moet 'n punt dra. */
    if (TE_KORT.has(woord) && woord.length <= 4 && BOEKE[kode].toLowerCase() !== woord) {
      if (woord === 'op' && !boek.endsWith('.')) return null
      if (!verse && !boek.endsWith('.')) return null
    }
    const naam = boekGesê(geskryf, kode)
    const h = +hoofstuk
    if (!h) return null
    const isPsalm = kode === 'PSA'
    if (!verse) return isPsalm ? `${naam} ${getalWoorde(h)}` : `${naam} hoofstuk ${getalWoorde(h)}`
    /* Oor twee hoofstukke: "6:25-7:2". */
    const oor = verse.match(/^(\d{1,3})\s?[-–—]\s?(\d{1,3}):(\d{1,3})$/)
    if (oor) {
      return `${naam} ${isPsalm ? '' : 'hoofstuk '}${getalWoorde(h)}, vers ${getalWoorde(+oor[1])} tot ${isPsalm ? 'Psalm' : 'hoofstuk'} ${getalWoorde(+oor[2])}, vers ${getalWoorde(+oor[3])}`
    }
    return `${naam} ${isPsalm ? '' : 'hoofstuk '}${getalWoorde(h)}, ${verseGesê(verse)}`
  }
}

/* ── Afkortings ── */
const AFKORTINGS = [
  [/\bbv\./gi, 'byvoorbeeld'],
  [/\bd\.w\.s\./gi, 'dit wil sê'],
  [/\bm\.a\.w\./gi, 'met ander woorde'],
  [/\bo\.a\./gi, 'onder andere'],
  [/\bens\./gi, 'ensovoorts'],
  [/\bvgl\./gi, 'vergelyk'],
  [/\bmnr\./gi, 'meneer'],
  [/\bmev\./gi, 'mevrou'],
  [/\bmej\./gi, 'mejuffrou'],
  [/\bds\./gi, 'dominee'],
  [/\bdr\./gi, 'dokter'],
  [/\bprof\./gi, 'professor'],
  [/\bnr\.\s?(?=\d)/gi, 'nommer '],
  [/\bbl\.\s?(?=\d)/gi, 'bladsy '],
  [/\bv\.C\./g, 'voor Christus'],
  [/\bn\.C\./g, 'na Christus'],
  [/\s&\s/g, ' en '],
]

/* ── Getalle in lopende teks ── */
const MAANDE = 'Januarie|Februarie|Maart|April|Mei|Junie|Julie|Augustus|September|Oktober|November|Desember'
const JAAR_VOOR = new RegExp(`(?:\\b(?:in|sedert|teen|van|tot|jaar|somer|winter|lente|herfs)|\\b(?:${MAANDE}))\\s+$`, 'i')

/* 'n Nommer met spasies hou sy eie groepe; sonder spasies soos 'n mens dit
   sê: 082 123 4567, 0800 567 567. */
function groepe(nommer) {
  const dele = nommer.split(/[ \u00A0-]+/)
  if (dele.length > 1) return dele
  const n = dele[0]
  if (n.startsWith('0800') || n.startsWith('0860') || n.startsWith('0861')) return [n.slice(0, 4), n.slice(4, 7), n.slice(7)].filter(Boolean)
  return [n.slice(0, 3), n.slice(3, 6), n.slice(6)].filter(Boolean)
}

const TELEFOON_VOOR = /\b(?:bel|skakel|sms|whatsapp|hulplyn|noodlyn|krisislyn|helpline|lifeline|childline|polisie|sapd|sadag|ambulans|tel|selfoon|nommer)\b[^.!?\n]{0,25}$/i

export function getalleUitgeskryf(teks) {
  let s = String(teks)
  /* Telefoonnommers syfer vir syfer, in hulle groepe: "0800 567 567" →
     "nul agt nul nul, vyf ses sewe, vyf ses sewe". "Agthonderd" sou 'n mens
     nie kan skakel nie. */
  s = s.replace(/(?<![\d,.])0\d{2,3}(?:[ \u00A0-]?\d{3}){1,2}[ \u00A0-]?\d{1,4}(?![\d,])/g, nommer =>
    groepe(nommer).map(g => g.split('').map(c => EEN[+c]).join(' ')).join(', '))
  /* Rande: "R50", "R1 200" → "vyftig rand". */
  s = s.replace(/\bR\s?(\d{1,3}(?:[ \u00A0]\d{3})*|\d+)(?:,(\d{2}))?\b/g, (_, r, c) => {
    const rand = getalWoorde(+r.replace(/\s/g, ''))
    return c && +c ? `${rand} rand ${getalWoorde(+c)}` : `${rand} rand`
  })
  /* Persent: "50%" → "vyftig persent". */
  s = s.replace(/(\d+(?:,\d+)?)\s?%/g, (_, g) => `${g} persent`)
  /* Rangtelwoorde: "3de", "1ste", "21ste". */
  s = s.replace(/\b(\d{1,3})(ste|de)\b/g, (heel, g) => rangWoord(+g))
  /* Tyd ná "om": "om 7:30" → "om sewe-dertig", "om 7:00" → "om sewe-uur". */
  s = s.replace(/\bom (\d{1,2})[:h](\d{2})\b/g, (heel, u, m) => {
    if (+u > 23 || +m > 59) return heel
    return +m ? `om ${getalWoorde(+u)}-${getalWoorde(+m)}` : `om ${getalWoorde(+u)}-uur`
  })
  /* Desimale: "2,5" → "twee komma vyf". */
  s = s.replace(/(?<![\d,])(\d{1,6}),(\d{1,3})(?![\d,])/g, (_, a, b) => `${getalWoorde(+a)} komma ${b.split('').map(c => EEN[+c]).join(' ')}`)
  /* Heelgetalle met spasies as duisendtal-skeiding: "5 000", "10 000". */
  /* Begin die eerste groep met 'n nul ("082 123 4567"), is dit 'n
     telefoonnommer en nie 'n getal nie. */
  s = s.replace(/(?<![\d,.:])(\d{1,3}(?:[ \u00A0]\d{3})+)(?![\d,.:]|\s\d)/g, (heel, g) => g.startsWith('0') ? heel : getalWoorde(+g.replace(/\s/g, '')))
  /* Gewone heelgetalle tot ses syfers. Langer (telefoonnommers, reekse) bly
     staan: om hulle verkeerd te groepeer is erger as om hulle te laat. */
  /* 'n Dubbelpunt ná die getal is reg ("Sleutel 1: Praat met Iemand"); net
     "1:5" (vers, tyd) word gelos. */
  s = s.replace(/(?<![\d,:/\p{L}])(?<!\d\.)(\d{1,6})(?![\d,/\p{L}])(?!:\d)(?!\.\d)/gu, (heel, g, plek, alles) => {
    const n = +g
    if (g.length > 1 && g.startsWith('0')) return heel
    /* 'n Kort nommer by 'n hulplyn of 'n "bel": "Polisie (SAPD): 10111",
       "Childline: 116", "SMS 31393" — syfer vir syfer, soos 'n mens dit skakel. */
    if (g.length >= 3 && TELEFOON_VOOR.test(alles.slice(Math.max(0, plek - 40), plek))) return g.split('').map(c => EEN[+c]).join(' ')
    /* Deel van 'n telefoonnommer wat met spasies geskryf is. */
    if (/\b0\d{1,3}\s(?:\d+\s)*$/.test(alles.slice(Math.max(0, plek - 14), plek))) return heel
    /* "Die 1953-vertaling", "(1953)", "in 1953." is 'n jaar; "1500 mense" is
       'n hoeveelheid — 'n woord direk daarna maak dit 'n getal. */
    const na = alles.slice(plek + g.length, plek + g.length + 2)
    if (n >= 1100 && n < 2000 && g.length === 4 && !/^\s\p{L}/u.test(na)) return jaarWoorde(n)
    if (n >= 1100 && n < 2100 && g.length === 4 && JAAR_VOOR.test(alles.slice(Math.max(0, plek - 20), plek))) return jaarWoorde(n)
    if (n >= 2000 && n < 2100 && g.length === 4) return jaarWoorde(n)
    return getalWoorde(n)
  })
  return s
}

/* ── Alles saam: een paragraaf se teks soos die stem dit moet lees ── */
export function voorleesTeks(teks) {
  let s = String(teks || '')
  s = skrifUitgeskryf(s)
  for (const [p, v] of AFKORTINGS) s = s.replace(p, v)
  s = getalleUitgeskryf(s)
  return s.replace(/\s+/g, ' ').trim()
}

/* ── SSML ──
 *
 * Elke hoofstuk word in STUKKE gestuur: Azure se gewone eindpunt maak
 * hoogstens tien minute klank per versoek. 'n Stuk eindig altyd op 'n
 * paragraafgrens (of, vir 'n reuse-paragraaf, op 'n sin), sodat die naat
 * tussen twee stukke 'n gewone pouse is. Die stukke se MP3's word daarna
 * aanmekaar gesit tot EEN lêer per hoofstuk. */
export const STEMME = {
  'af-ZA-AdriNeural':   { naam: 'Adri',   beskrywing: 'Vrouestem' },
  'af-ZA-WillemNeural': { naam: 'Willem', beskrywing: 'Manstem' },
}

export function ontsnap(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

const MAKS_STUK = 4500      // karakters teks per versoek (~7 minute klank)

function sinne(teks) {
  return String(teks).match(/[^.!?…]+(?:[.!?…]+["”’»)]*|$)\s*/g) || [teks]
}

/* Gee 'n lys stukke terug; elke stuk is 'n lys { soort: 'titel'|'kop'|'para', teks }. */
export function stukkeVirHoofstuk(hoofstuk, { maks = MAKS_STUK } = {}) {
  const items = [{ soort: 'titel', teks: voorleesTeks(hoofstuk.titel) }]
  for (const p of hoofstuk.paragrawe || []) {
    const t = voorleesTeks(p.teks)
    if (!t) continue
    if (p.kop) { items.push({ soort: 'kop', teks: t }); continue }
    if (t.length <= maks) { items.push({ soort: 'para', teks: t }); continue }
    /* 'n Reuse-paragraaf: op sinne verdeel, en die stukke dra GEEN
       paragraaf-pouse tussen hulle nie. */
    let huidig = ''
    for (const s of sinne(t)) {
      if (huidig && (huidig + s).length > maks) { items.push({ soort: 'para', teks: huidig.trim(), deel: true }); huidig = '' }
      huidig += s
    }
    if (huidig.trim()) items.push({ soort: 'para', teks: huidig.trim() })
  }
  const stukke = []
  let stuk = [], lengte = 0
  for (const it of items) {
    if (stuk.length && lengte + it.teks.length > maks) { stukke.push(stuk); stuk = []; lengte = 0 }
    stuk.push(it); lengte += it.teks.length
  }
  if (stuk.length) stukke.push(stuk)
  return stukke
}

const POUSE = { titel: '1200ms', kop: '800ms', para: '650ms' }

export function ssmlVir(stuk, { stem = 'af-ZA-AdriNeural', tempo = '-4%' } = {}) {
  if (!STEMME[stem]) throw new Error('onbekende stem: ' + stem)
  const lyf = stuk.map(it => {
    const t = ontsnap(it.teks)
    if (it.soort === 'titel') return `<p>${t}</p><break time="${POUSE.titel}"/>`
    if (it.soort === 'kop') return `<break time="300ms"/><p>${t}</p><break time="${POUSE.kop}"/>`
    return it.deel ? t + ' ' : `<p>${t}</p><break time="${POUSE.para}"/>`
  }).join('')
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="af-ZA"><voice name="${stem}"><prosody rate="${tempo}">${lyf}</prosody></voice></speak>`
}

/* Die karakters wat Azure gaan tel — die teks, nie die SSML-etikette nie. */
export function karaktersVirBoek(hoofstukke) {
  let n = 0
  for (const h of hoofstukke || []) for (const stuk of stukkeVirHoofstuk(h)) for (const it of stuk) n += it.teks.length
  return n
}

/* ── Koste ──
 *
 * Azure se neurale stemme word per miljoen karakters gevra. Die PRYS en die
 * WISSELKOERS is insette, nie vaste getalle nie: albei verander, en Dewald moet
 * die werklike getal vir sy streek bevestig voordat iets gemaak word. Die
 * eerste 500 000 karakters elke maand is gratis (F0-vlak) — sit `gratisOor` op
 * 0 vir 'n betaalde (S0) hulpbron. */
export function kosteVir(karakters, { dollarPerMiljoen = 16, randPerDollar = 18.5, gratisOor = 0 } = {}) {
  const betaal = Math.max(0, karakters - gratisOor)
  const dollar = (betaal / 1e6) * dollarPerMiljoen
  return { karakters, betaalKarakters: betaal, dollar: Math.round(dollar * 100) / 100, rand: Math.round(dollar * randPerDollar * 100) / 100 }
}

/* Sowat 15 karakters per sekonde vir 'n Afrikaanse neurale stem teen 'n
   effens stadiger tempo — net 'n skatting vir die admin. */
export function minuteVir(karakters) { return Math.round(karakters / 15 / 60) }
