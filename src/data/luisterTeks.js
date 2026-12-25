/* ── Oudioboeke: 'n PDF se teks → skoon hoofstukke om voor te lees ──
 *
 * Dewald, 25 Desember 2026: *"Die vorige implementering was 'n mislukking
 * omdat die stem bladsynommers, kopieregkennisgewings en onnodige teks
 * voorgelees het. Dit mag nie weer gebeur nie."* En: *"Moenie die boek
 * verkort, opsom of herskryf nie."*
 *
 * Hierdie lêer is SUIWER: bladsye in, hoofstukke uit. Die PDF word elders
 * gelees (`luisterOnttrek.js`, met pdf.js — in die admin se blaaier of op 'n
 * bediener); hier is net die besluite, sodat elkeen 'n toets het.
 *
 * Die inset is 'n lys bladsye, elk met sy reëls soos die PDF hulle teken:
 *
 *   { breedte, hoogte, reels: [{ teks, x, y, h, w }] }
 *
 * `y` is die reël se BOKANT van bo af gemeet, `h` die lettergrootte en `w`
 * die breedte. Uit die POSISIE kom alles wat 'n plat teks nie weet nie: wat 'n
 * bladsykop of -voet is, waar 'n paragraaf eindig, en wat 'n opskrif is.
 *
 * Twee dinge staan hier bo alles:
 *
 *   1. NIKS word stil weggegooi nie. Elke reël wat uitgaan, word getel en die
 *      eerste paar van elke soort word bewaar (`verwyder`, `voorbeelde`), sodat
 *      Dewald in die admin kan sien WAT uit is voordat hy goedkeur.
 *   2. Waar die verwerking onseker is, sê dit so (`vlae`). 'n Boek met 'n
 *      ernstige vlag word nie aanbeveel vir goedkeuring nie — 'n gebrekkige
 *      oudioboek is erger as een wat 'n dag later kom.
 */

/* ── Een reël se teks gelyk maak ── */
const LIGATURE = { '\uFB00': 'ff', '\uFB01': 'fi', '\uFB02': 'fl', '\uFB03': 'ffi', '\uFB04': 'ffl', '\uFB05': 'st', '\uFB06': 'st' }

export function normaliseer(teks) {
  return String(teks == null ? '' : teks)
    .normalize('NFC')
    .replace(/[\uFB00-\uFB06]/g, l => LIGATURE[l] || l)
    .replace(/\u00AD/g, '')                       // sagte koppelteken
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')   // onsigbare tekens
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000\t]/g, ' ')
    /* Gesper VOOR die spasies saamval: in "D A A G L I K S E  H O O P" is die
       dubbele spasie die grens tussen twee woorde. */
    .replace(/^.*$/s, ontsperReel)
    .replace(/\s+/g, ' ')
    .trim()
}

/* Gesperde HOOFLETTERS ("M A A N D 1 · D A G 1 – 3 1", "M E I") is ontwerp,
   nie woorde nie; die stem sou dit letter vir letter lees. Drie of meer
   enkel-tekens met een spasie tussen hulle word saamgevoeg — met 'n spasie
   waar letters en syfers ontmoet: "MAAND 1", "DAG 1", "MEI". */
function ontsperReel(reel) {
  const uit = reel.replace(/(?:^|(?<= ))(?:[\p{Lu}\p{N}] ){2,}[\p{Lu}\p{N}](?= |$)/gu, ontsper)
  /* Op 'n gesperde reël is "3 1" ook gesper: "DAG 1 – 31". */
  return uit === reel ? reel : uit.replace(/(?:^|(?<= ))(\p{N}) (\p{N})(?= |$)/gu, '$1$2')
}
const GESPER_ETIKET = /^(HOOFSTUK|DEEL|DAG|WEEK|MAAND|LES)(EEN|TWEE|DRIE|VIER|VYF|SES|SEWE|AGT|NEGE|TIEN|ELF|TWAALF)$/
function ontsper(m) {
  const saam = m.replace(/ /g, '')
  /* "D A G E E N" het geen woordgrens nie: "DAG EEN". */
  const e = saam.match(GESPER_ETIKET)
  if (e) return e[1] + ' ' + e[2]
  return saam.replace(/(\p{L})(\p{N})/gu, '$1 $2').replace(/(\p{N})(\p{L})/gu, '$1 $2')
}

export function telWoorde(teks) {
  const m = String(teks || '').match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu)
  return m ? m.length : 0
}

/* ── Die soorte reëls wat uitgaan ──
   Elke soort het 'n naam wat in die admin as gewone Afrikaans verskyn. */
export const SOORTE = {
  bladsynommer: 'Bladsynommers',
  kop:          'Herhalende bladsykoppe en -voete',
  kopiereg:     'Kopiereg- en publikasie-inligting',
  inhoud:       'Inhoudsopgawe',
  skakel:       'Webwerf- en e-posadresse op hulle eie',
  advertensie:  'Advertensies agter in die boek',
  versiering:   'Versierings en simbole',
  titelblad:    'Die titelblad',
}

/* Net 'n bladsynommer: "12", "- 12 -", "Bladsy 12", "bl. 12", "xii". */
const NOMMER = /^[-–—(\[]?\s*(?:(?:bladsy|bl\.?|page|p\.)\s*)?(\d{1,4}|[ivxlc]{1,7})\s*[-–—)\]]?$/i

export function isBladsynommer(teks) { return NOMMER.test(normaliseer(teks)) }

const KOPIEREG = /©|\(c\)\s*\d{4}|\bkopiereg|\bcopyright|alle regte voorbehou|all rights reserved|\bisbn\b|gedruk (?:deur|in)\b|printed in|uitgegee deur|uitgewer[s]?\s*:|eerste (?:uitgawe|druk)|\bdruk(?:ker|kers)?\s*:|bandontwerp|omslagontwerp|uitleg en ontwerp|tipografie|verveelvoudig|gereproduseer|reproduced|elektroniese of meganiese/i
const KOPIEREG_STERK = /©|\bisbn\b|\(c\)\s*\d{4}|alle regte voorbehou|all rights reserved/i

export function isKopiereg(teks) { return KOPIEREG.test(teks) }

/* 'n Inhoudsopgawe-reël eindig met 'n bladsynommer, dikwels ná puntjies. */
const INHOUD_REEL = /\S.{1,}?(?:\.{2,}|…+|\s)\s*\d{1,4}$/
const INHOUD_KOP = /^(?:inhoud|inhoudsopgawe|contents|table of contents)$/i

/* Op sy eie: 'n adres, 'n e-pos, 'n @handvatsel. In 'n sin bly dit staan. */
const SKAKEL = /^(?:(?:https?:\/\/|www\.)\S+|\S+@\S+\.\S+|@[\w.]{3,}|[\w-]+(?:\.[\w-]+)*\.(?:com|co\.za|org(?:\.za)?|net|za|africa)(?:\/\S*)?)$/i

/* Net STERK aanduidings van 'n advertensie. "Hy stuur boodskappe na duisende
   mense op WhatsApp" is 'n sin oor die skrywer, nie 'n advertensie nie — 'n
   platform se NAAM alleen tel dus nie. En dit word op PARAGRAAF-vlak getoets:
   een reël uit die middel van 'n sin uithaal, breek die sin. */
/* 'n Hulplyn ("Polisie (SAPD): 10111", "GBV-bevelsentrum", "Lifeline") is
   NIE 'n advertensie nie — dit bly, al het dit 'n nommer. */
const HULPLYN = /\b(?:polisie|sapd|childline|lifeline|sadag|gbv|hulplyn|noodlyn|krisislyn|ambulans|10111|10177)\b/i
const ADVERTENSIE = /\b(?:besoek|volg)\s+(?:ons|my)\b|\bbesoek\b.{0,40}\b(?:www|\.com|\.co\.za)|\bwww\.|laai .{0,40}\baf\b|\bbestel\b|aanlyn winkel|gratis e-?boek|teken in vir|stuur die woord|(?:whatsapp|sms) die woord|\b0\d{2}[\s-]?\d{3}[\s-]?\d{4}\b/i

/* Geen letter en geen syfer nie: * * *, ❖, ~~~, ———. */
export function isVersiering(teks) {
  const t = normaliseer(teks)
  return t.length > 0 && !/[\p{L}\p{N}]/u.test(t)
}

/* Woorde wat 'n hoofstuk begin, op 'n eie reël. */
/* Net as die reël met die woord en die getal BEGIN en dan eindig, of 'n
   skeidingsteken volg ("Dag 3: Hy is getrou"). "Dag 3 het ons gestap." aan
   die einde van 'n paragraaf is nie 'n opskrif nie. */
const HOOFSTUK_WOORD = /^(?:hoofstuk|deel|dag|week|les|afdeling|chapter)\s+(?:\d{1,4}|[ivxlc]{1,7}|een|twee|drie|vier|vyf|ses|sewe|agt|nege|tien|elf|twaalf|dertien|veertien|vyftien|sestien|sewentien|agttien|negentien|twintig)(?:\s*$|\s*[:.\-–—]\s*\S.*$)/i
/* Koppe wat 'n HOOFSTUK kan begin (as hulle in 'n groter letter staan). */
const BEKENDE_HOOFSTUK = /^(?:voorwoord|inleiding|opdrag|woord vooraf|aan die leser|slotwoord|nawoord|epiloog|proloog|ten slotte|dankbetuigings?|erkennings?|oor die (?:skrywer|outeur)|slotgedagtes?|(?:'n |’n )?laaste woord)$/i
/* Koppe BINNE 'n hoofstuk: 'n gebed, 'n vraag om oor na te dink. */
const BEKENDE_KOPPE = /^(?:voorwoord|inleiding|opdrag|woord vooraf|aan die leser|slotwoord|nawoord|epiloog|proloog|ten slotte|dankbetuigings?|erkennings?|oor die (?:skrywer|outeur)|gebed|slotgebed|bid saam|dink hieroor na|vrae om oor na te dink|toepassing|om te onthou)$/i

function mediaan(getalle) {
  const a = getalle.filter(n => Number.isFinite(n) && n > 0).sort((x, y) => x - y)
  if (!a.length) return 0
  const m = Math.floor(a.length / 2)
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2
}

/* Die liggaam se lettergrootte: die mediaan per KARAKTER, nie per reël nie —
   een kort reël in 'n groot letter mag nie soveel tel soos 'n paragraaf nie. */
function liggaamGrootte(bladsye) {
  const tel = new Map()
  for (const b of bladsye) for (const r of b.reels) {
    const h = Math.round((r.h || 0) * 2) / 2
    if (h > 0) tel.set(h, (tel.get(h) || 0) + r.teks.length)
  }
  let beste = 0, meeste = -1
  for (const [h, n] of tel) if (n > meeste) { meeste = n; beste = h }
  return beste || 10
}

/* Die sleutel van 'n reël vir "herhaal dit op baie bladsye?" */
function kopSleutel(teks) { return normaliseer(teks).toLowerCase().replace(/\d+/g, '#').replace(/[^\p{L}#]+/gu, ' ').trim() }

/* Is hierdie reël aan die rand van die bladsy? Een van die eerste of laaste
   twee, in die regte helfte, EN in die kantlyn (die boonste of onderste 10%)
   of met 'n gaping van die teks geskei. Sonder die laaste helfte is elke reël
   op 'n kort bladsy "aan die rand", en 'n formule wat op elke bladsy herhaal
   ("Lees: Psalm 23") sou as 'n lopende kop uitgaan. */
function randIndekse(reels, hoogte) {
  const n = reels.length
  const s = new Set()
  const H = hoogte || 800
  const gaping = (a, b) => Math.abs((b && b.y) - (a && a.y))
  for (let i = 0; i < Math.min(2, n); i++) {
    const r = reels[i]
    if (r.y > H / 2) continue
    const volgende = reels[i + 1]
    if (r.y < H * 0.1 || (volgende && gaping(r, volgende) > 2.2 * Math.max(r.h || 10, 8))) s.add(i)
  }
  for (let i = Math.max(0, n - 2); i < n; i++) {
    const r = reels[i]
    if (r.y < H / 2) continue
    const vorige = reels[i - 1]
    if (r.y > H * 0.9 || (vorige && gaping(vorige, r) > 2.2 * Math.max(vorige.h || 10, 8))) s.add(i)
  }
  return s
}

/* ── Die hoofwerk ── */
export function skoonBoek(bladsyeIn, { titel = '' } = {}) {
  const bladsye = (Array.isArray(bladsyeIn) ? bladsyeIn : []).map((b, bi) => ({
    nr: bi,
    breedte: Number(b && b.breedte) || 600,
    hoogte: Number(b && b.hoogte) || 800,
    reels: ((b && b.reels) || [])
      .map(r => ({ teks: normaliseer(r && r.teks), x: Number(r && r.x) || 0, y: Number(r && r.y) || 0, h: Number(r && r.h) || 0, w: Number(r && r.w) || 0 }))
      .filter(r => r.teks),
  }))

  const verwyder = Object.fromEntries(Object.keys(SOORTE).map(k => [k, 0]))
  const voorbeelde = Object.fromEntries(Object.keys(SOORTE).map(k => [k, []]))
  const vlae = []
  let woordeOorspronklik = 0
  for (const b of bladsye) for (const r of b.reels) woordeOorspronklik += telWoorde(r.teks)

  const uit = (r, soort) => {
    r.weg = soort
    verwyder[soort]++
    if (voorbeelde[soort].length < 6 && !voorbeelde[soort].includes(r.teks)) voorbeelde[soort].push(r.teks)
  }

  const liggaam = liggaamGrootte(bladsye)
  const n = bladsye.length

  /* 1. Herhalende koppe en voete. 'n Sleutel wat op drie of meer bladsye aan
     die RAND staan, is 'n lopende kop. Met 'n syfer daarin ("Hoofstuk 3 · 47")
     moet die getal saam met die BLADSY loop — anders is dit "Dag 12", 'n egte
     opskrif wat net toevallig op elke bladsy bo staan. En 'n kop in 'n GROTER
     letter as die liggaam is 'n opskrif, nie 'n lopende kop nie. */
  const randTel = new Map()
  for (const b of bladsye) {
    const rand = randIndekse(b.reels, b.hoogte)
    const gesien = new Set()
    b.reels.forEach((r, i) => {
      if (!rand.has(i) || isBladsynommer(r.teks)) return
      const s = kopSleutel(r.teks)
      if (!s || gesien.has(s)) return
      gesien.add(s)
      const getal = (r.teks.match(/\d+/) || [])[0]
      if (!randTel.has(s)) { randTel.set(s, []); randTel.get(s).teks = r.teks }
      randTel.get(s).push({ bladsy: b.nr, getal: getal == null ? null : Number(getal), h: r.h })
    })
  }
  /* Hoe dikwels staan elke sleutel OP 'N BLADSY, waar ook al? 'n Lopende kop
     staan (amper) altyd aan die rand. "Vandag se gebed" staan ook bo-aan 'n
     bladsy wanneer die vorige dag se teks net daar eindig — maar meestal in
     die middel, en dan is dit 'n opskrif in die boek, nie 'n kop nie. */
  const alleTel = new Map()
  for (const b of bladsye) {
    const gesien = new Set()
    for (const r of b.reels) {
      const s = kopSleutel(r.teks)
      if (!s || gesien.has(s)) continue
      gesien.add(s)
      alleTel.set(s, (alleTel.get(s) || 0) + 1)
    }
  }
  const lopend = new Set()
  for (const [s, voorkom] of randTel) {
    if (voorkom.length < 3) continue
    if (voorkom.length / (alleTel.get(s) || 1) < 0.8) continue
    /* 'n Lopende kop is nooit 'n SIN nie ("Here, U sien my hart." aan die
       einde van elke gebed in BID NOU), en nooit 'n bekende opskrif nie
       ("GEBED" wat elke keer bo-aan 'n bladsy begin). */
    const voorbeeld = voorkom.teks || ''
    if (/[.!?]["”’]?$/.test(voorbeeld) && telWoorde(voorbeeld) >= 3) continue
    if (BEKENDE_KOPPE.test(voorbeeld) || HOOFSTUK_WOORD.test(voorbeeld)) continue
    if (mediaan(voorkom.map(v => v.h)) > liggaam * 1.15) continue
    const metGetal = voorkom.filter(v => v.getal != null)
    if (metGetal.length) {
      /* Die getal moet saam met die bladsy loop: getal − bladsy byna konstant. */
      const verskil = metGetal.map(v => v.getal - v.bladsy)
      const m = mediaan(verskil.map(v => v + 100000)) - 100000
      const pas = verskil.filter(v => Math.abs(v - m) <= 1).length
      if (pas / metGetal.length < 0.8) continue
    }
    lopend.add(s)
  }

  for (const b of bladsye) {
    const rand = randIndekse(b.reels, b.hoogte)
    b.reels.forEach((r, i) => {
      if (!rand.has(i)) return
      if (isBladsynommer(r.teks)) return uit(r, 'bladsynommer')
      if (lopend.has(kopSleutel(r.teks))) return uit(r, 'kop')
    })
  }

  /* 2. Die kopieregblad (voor of agter in die boek) en losse sterk merke. */
  b_lus: for (const b of bladsye) {
    const voorOfAgter = b.nr < 8 || b.nr >= n - 4
    const lewendig = b.reels.filter(r => !r.weg)
    const treffers = lewendig.filter(r => isKopiereg(r.teks))
    if (voorOfAgter && treffers.length >= 2) {
      for (const r of lewendig) uit(r, 'kopiereg')
      continue b_lus
    }
    for (const r of lewendig) {
      if (voorOfAgter ? isKopiereg(r.teks) : KOPIEREG_STERK.test(r.teks)) uit(r, 'kopiereg')
    }
  }

  /* 3. Die inhoudsopgawe: voorin, met 'n kop of met baie reëls wat op 'n
     bladsynommer eindig. Opeenvolgende bladsye wat ook so lyk, gaan saam. */
  let inInhoud = false
  for (const b of bladsye) {
    if (b.nr > Math.max(12, n * 0.15)) break
    const lewendig = b.reels.filter(r => !r.weg)
    if (!lewendig.length) continue
    const kop = lewendig.slice(0, 3).some(r => INHOUD_KOP.test(r.teks))
    const nommerReels = lewendig.filter(r => INHOUD_REEL.test(r.teks) && telWoorde(r.teks) >= 2)
    /* Met puntjies is dit 'n inhoudsopgawe; sonder puntjies moet die
       bladsynommers ook OPLOOP, anders is dit net 'n lys wat op getalle eindig. */
    const puntjies = nommerReels.filter(r => /(?:\.{2,}|…)\s*\d{1,4}$/.test(r.teks)).length
    const getalle = nommerReels.map(r => Number(r.teks.match(/(\d{1,4})$/)[1]))
    const oploop = getalle.every((g, i) => i === 0 || g >= getalle[i - 1])
    const lyk = nommerReels.length >= 4 && nommerReels.length / lewendig.length >= 0.4 && (puntjies >= nommerReels.length / 2 || oploop)
    /* Die tweede bladsy van 'n inhoudsopgawe wat net NOMMER ("14. Jy raak
       moeg…"), sonder bladsynommers. */
    const genommer = lewendig.filter(r => /^\d{1,3}[.)]\s+\S/.test(r.teks) || /^(?:hoofstuk|dag|deel|week)\s+\d{1,3}\b/i.test(r.teks)).length
    const klein = mediaan(lewendig.map(r => r.h)) < liggaam * 0.9
    const lykGenommer = (genommer >= 4 && genommer / lewendig.length >= 0.4) || (genommer >= 3 && klein && genommer / lewendig.length >= 0.25)
    if (kop || (inInhoud && (lyk || lykGenommer)) || (lyk && nommerReels.length / lewendig.length >= 0.6 && puntjies >= nommerReels.length / 2)) {
      inInhoud = true
      for (const r of lewendig) uit(r, 'inhoud')
    } else inInhoud = false
  }

  /* 4. Die titelblad: die boek se titel alleen bo-aan een van die eerste
     bladsye, met amper niks anders nie. */
  if (titel) {
    const t = kopSleutel(titel)
    for (const b of bladsye.slice(0, 4)) {
      const lewendig = b.reels.filter(r => !r.weg)
      const woorde = lewendig.reduce((s, r) => s + telWoorde(r.teks), 0)
      /* Die titel self kan reeds as 'n "lopende kop" uit wees — dit is
         dieselfde woorde as die kop bo elke bladsy. */
      const opBladsy = kopSleutel(b.reels.map(r => r.teks).join(' '))
      const het = b.reels.some(r => kopSleutel(r.teks) === t) || (' ' + opBladsy + ' ').includes(' ' + t + ' ')
      if (het && woorde <= telWoorde(titel) + 25) {
        for (const r of lewendig) uit(r, 'titelblad')
      }
    }
  }

  /* 5. Adresse op hulle eie, advertensies agterin, en versierings. */
  for (const b of bladsye) {
    for (const r of b.reels) {
      if (r.weg) continue
      if (SKAKEL.test(r.teks)) uit(r, 'skakel')
      else if (isVersiering(r.teks)) { uit(r, 'versiering'); r.breuk = true }
    }
  }

  /* 6. Opskrifte. Groter as die liggaam, of "Hoofstuk 3", of 'n bekende kop
     ("Voorwoord") op 'n eie kort reël. */
  /* Party boeke se opskrifte is KLEINER as die teks: Rustelose Gedagtes se
     "Hoofstuk 1", "Vandag se gebed" en "Joernaalvrae" is 12 punt teen 'n
     liggaam van 19, gesentreer. Dan is die titel daaronder net effens groter
     (21). Die toets is dus nie "groter" nie, maar: kort, gesentreer, in 'n
     ANDER grootte as die teks, en nie 'n sin nie. */
  const linkerRand = mediaan(bladsye.flatMap(b => b.reels.filter(r => !r.weg).map(r => r.x))) || 0
  /* 'n Grootte wat op baie reëls staan, is 'n TEKS-grootte, nie 'n opskrif
     nie: Angs Detox se inleidende paragrawe is 18 punt teen 'n liggaam van
     16, op 'n kwart van die reëls. */
  const grootteTel = new Map()
  let reelTotaal = 0
  for (const b of bladsye) for (const r of b.reels) if (!r.weg) { const k = Math.round(r.h * 2) / 2; grootteTel.set(k, (grootteTel.get(k) || 0) + 1); reelTotaal++ }
  const isSeldsaam = h => {
    const k = Math.round(h * 2) / 2
    const n = (grootteTel.get(k) || 0) + (grootteTel.get(k - 0.5) || 0) + (grootteTel.get(k + 0.5) || 0)
    return n / Math.max(1, reelTotaal) < 0.08
  }
  const isOpskrif = (r, b, naKop, bo, volgende, gapingBo) => {
    const t = r.teks
    if (t.length > 90 || telWoorde(t) === 0) return false
    if (r.h >= liggaam * 1.25) return true
    /* Links, net effens groter ("Dinge wat jou hele lewe kan verander": 21,5
       teen 18), op twee reëls: bo-aan die bladsy, direk ná 'n opskrif, of met
       'n gaping daarbo. 'n Beklemtoonde sin in die middel van 'n paragraaf is
       nie so nie. */
    if (r.h >= liggaam * 1.12 && telWoorde(t) <= 14 && !/[.,;]$/.test(t) &&
        (naKop || ((bo || gapingBo > Math.max(r.h, liggaam) * 1.6) && isSeldsaam(r.h)))) return true
    /* Binne 'n aanhaling wat in 'n opskrif begin het, in dieselfde letter:
       die aanhaling loop voort, ook ná 'n punt. */
    if (naKop) {
      const laaste = blokke[blokke.length - 1].dele.slice(-1)[0]
      if (oopAanhaling(laaste.teks) && Math.abs(laaste.h - r.h) <= 1.5) return true
      /* 'n Lang titel se laaste woorde op 'n eie reël: "…Die Saad van" /
         "die Vesting". Dieselfde letter, 'n klein letter vooraan, kort. */
      if (/^[\p{Ll}]/u.test(t) && telWoorde(t) <= 8 && !/[.!?]\s/.test(t) && Math.abs(laaste.h - r.h) <= 1.5 && !/[.!?;]$/.test(laaste.teks)) return true
    }
    /* Die eerste reël van 'n lang titel vul die breedte; direk ná 'n opskrif
       is "in die middel" dus genoeg. */
    const gesentreer = r.w > 0 && Math.abs(r.x + r.w / 2 - b.breedte / 2) < b.breedte * 0.06 && (r.x >= linkerRand + liggaam * 0.8 || naKop || bo)
    const anderGrootte = r.h > 0 && (r.h <= liggaam * 0.85 || r.h >= liggaam * 1.05)
    if (gesentreer && anderGrootte && t.length <= 70 && telWoorde(t) <= 12 &&
        /* Binne 'n titel mag 'n reël op 'n komma eindig — die titel loop om
           ("Wanneer Vrede 'n Besluit is," / "Nie 'n Gevoel Nie"). */
        !(naKop ? /[.;!?]$/ : /[.,;!?]$/).test(t) && !/^[—–-]/.test(t) && !/\d:\d/.test(t)) return true
    /* "Week twee: sewe boodskappe voor" / "negeuur. Week ses: …" is 'n SIN wat
       toevallig met 'n etiket begin: dieselfde letter as die teks, en die
       volgende reël loop met 'n klein letter voort, as 'n LANG reël. 'n Kort
       omloop ("Hoofstuk 5: Wanneer jou liggaam" / "ook breek") is die titel. */
    if (t.length <= 60 && (HOOFSTUK_WOORD.test(t) || BEKENDE_KOPPE.test(t)) && !/[,;]$/.test(t) && telWoorde(t) <= 9) {
      const soosTeks = Math.abs((r.h || liggaam) - liggaam) <= liggaam * 0.05
      if (soosTeks && volgende && /^[\p{Ll}]/u.test(volgende.teks) && (telWoorde(volgende.teks) >= 6 || /[.!?]\s/.test(volgende.teks))) return false
      return true
    }
    return false
  }

  /* 7. Reëls → paragrawe, oor bladsye heen. */
  const breedtes = []
  for (const b of bladsye) for (const r of b.reels) if (!r.weg && Math.abs(r.h - liggaam) <= liggaam * 0.15 && r.w > 0) breedtes.push(r.w)
  const tipieseBreedte = mediaan(breedtes) || 0

  const blokke = []            // { soort: 'kop'|'para', teks, h }
  let para = null
  const sluitPara = () => { if (para && para.teks.trim()) blokke.push(para); para = null }
  const eindigSin = t => /[.!?:;"”’»)]$/.test(t)

  let laasteVanBladsy = null
  for (const b of bladsye) {
    let vorige = null
    let eerste = true
    for (let ri = 0; ri < b.reels.length; ri++) {
      const r = b.reels[ri]
      if (r.weg) { if (r.breuk) sluitPara(); continue }
      const volgende = b.reels.slice(ri + 1).find(x => !x.weg)
      const gapingBo = vorige ? r.y - vorige.y : Infinity
      const bo = eerste
      eerste = false
      const voor = blokke[blokke.length - 1]
      /* Direk ná 'n opskrif — en NABY. 'n Titel se reëls staan styf; ná die
         titel kom 'n gaping, en wat daarna kom ("Skrif:", die eerste sin) is
         nie meer die titel nie. */
      const kaal = voor && voor.soort === 'kop' && voor.dele && isKaalEtiket(voor.dele[voor.dele.length - 1].teks)
      const naKop = !para && voor && voor.soort === 'kop' && voor.oop && voor.bladsy === b.nr &&
        gapingBo <= Math.max(r.h || 0, (vorige && vorige.h) || 0, liggaam) * (kaal ? 6 : 2.5)
      if (isOpskrif(r, b, naKop, bo, volgende, gapingBo)) {
        sluitPara()
        const laaste = blokke[blokke.length - 1]
        /* "Hoofstuk 1" en "Die Nag Wat Nooit Ophou" en "Nie" op drie reëls is
           EEN opskrif met twee DELE: 'n reël in dieselfde grootte wat nie op 'n
           leesteken eindig nie, loop net om. */
        if (naKop && laaste && laaste.soort === 'kop') {
          const d = laaste.dele[laaste.dele.length - 1]
          const omloop = Math.abs(d.h - r.h) <= 1.5 && (oopAanhaling(d.teks) || !/[.!?;]$/.test(d.teks)) && ((!isEtiket(d.teks) && !isEtiket(r.teks)) || /^\p{Ll}/u.test(r.teks))
          if (omloop) d.teks = las(d.teks, r.teks)
          else laaste.dele.push({ teks: r.teks, h: r.h })
          laaste.h = Math.max(laaste.h || 0, r.h || 0)
          laaste.teks = kopTeks(laaste.dele)
        } else blokke.push({ soort: 'kop', teks: r.teks, dele: [{ teks: r.teks, h: r.h }], h: r.h, bladsy: b.nr, bo, oop: true })
        vorige = r
        continue
      }
      const laasteBlok = blokke[blokke.length - 1]
      if (laasteBlok && laasteBlok.soort === 'kop') laasteBlok.oop = false

      let nuwe = !para
      if (para && vorige) {
        const gaping = r.y - vorige.y
        const reelHoogte = Math.max(vorige.h || liggaam, r.h || liggaam)
        if (gaping > reelHoogte * 1.75) nuwe = true
        else if (eindigSin(para.teks) && tipieseBreedte && vorige.w && vorige.w < tipieseBreedte * 0.8) nuwe = true
        else if (eindigSin(para.teks) && r.x > linkerRand + liggaam * 1.2) nuwe = true
        else if (Math.abs((r.h || liggaam) - (vorige.h || liggaam)) > liggaam * 0.2) nuwe = true
      } else if (para && !vorige) {
        /* Eerste reël van 'n nuwe bladsy: die sin loop deur as die vorige
           paragraaf nie klaar was nie, of as hierdie een klein begin. */
        /* Uitgevul: 'n vol reël is presies die kolom se breedte. Net dan loop
           die paragraaf beslis oor die bladsy. */
        const vol = laasteVanBladsy && tipieseBreedte && laasteVanBladsy.w >= tipieseBreedte * 0.99
        nuwe = eindigSin(para.teks) && !/^[\p{Ll}]/u.test(r.teks) && !vol
      }
      if (nuwe) { sluitPara(); para = { soort: 'para', teks: r.teks, bladsy: b.nr } }
      else para.teks = las(para.teks, r.teks)
      vorige = r
      laasteVanBladsy = r
    }
  }
  sluitPara()

  /* 7b. Advertensies agterin, op PARAGRAAF-vlak. 'n Opskrif agterin wat net
     advertensies dra ("Stap verder saam"), gaan saam uit. */
  const agterBegin = n > 10 ? n - 5 : Infinity
  for (const blok of blokke) {
    if (blok.bladsy >= agterBegin && ADVERTENSIE.test(blok.teks) && !HULPLYN.test(blok.teks)) {
      blok.weg = true
      verwyder.advertensie++
      if (voorbeelde.advertensie.length < 6) voorbeelde.advertensie.push(blok.teks.length > 90 ? blok.teks.slice(0, 88) + '…' : blok.teks)
    }
  }
  for (let i = blokke.length - 1; i >= 0; i--) {
    const k = blokke[i]
    if (k.soort !== 'kop' || k.bladsy < agterBegin) continue
    let j = i + 1
    while (j < blokke.length && blokke[j].soort === 'para' && blokke[j].weg) j++
    const naBlokke = j > i + 1
    if (naBlokke && (j === blokke.length || blokke[j].soort === 'kop')) {
      k.weg = true
      verwyder.advertensie++
      if (voorbeelde.advertensie.length < 6) voorbeelde.advertensie.push(k.teks)
    }
  }
  for (let i = blokke.length - 1; i >= 0; i--) if (blokke[i].weg) blokke.splice(i, 1)

  /* 8. Blokke → hoofstukke. Die HOOFSTUK-opskrifte is die grootste vlak wat
     meer as een keer voorkom, plus enige "Hoofstuk n"/"Dag n". Kleiner
     opskrifte bly binne die hoofstuk as 'n kop met 'n pouse. */
  /* Die hoofstukvlak: die GROOTSTE opskrifgrootte wat meer as een keer
     voorkom. Een groot opskrif (die boek se titel binne die boek) maak nie
     van elke ander opskrif 'n onderafdeling nie. */
  const koppe = blokke.filter(b => b.soort === 'kop')
  const vlakke = new Map()
  for (const k of koppe) { const v = Math.round((k.h || 0) * 2) / 2; vlakke.set(v, (vlakke.get(v) || 0) + 1) }
  const hoofstukVlak = Math.max(0, ...[...vlakke].filter(([v, n]) => n >= 2 && v >= liggaam * 1.1).map(([v]) => v))
  /* Het die boek "Hoofstuk n"-titels, bepaal HULLE grootte wat 'n hoofstuk is:
     "Vier dinge wat jy moet doen…" in 22 punt onder "HOOFSTUK 1 —" in 24 is 'n
     onderafdeling, nie 'n eie hoofstuk nie. */
  const etiketH = koppe.filter(k => (k.dele || []).some(d => HOOFSTUK_WOORD.test(d.teks))).map(k => k.h || 0)
  const drempel = etiketH.length >= 3 ? mediaan(etiketH) * 0.95 : hoofstukVlak * 0.9
  const isHoofstukKop = k => {
    const dele = (k.dele || [{ teks: k.teks }]).map(d => d.teks)
    if (dele.some(d => HOOFSTUK_WOORD.test(d))) return true
    /* "Voorwoord" in 'n klein letter bo-aan 'n bladsy is 'n hoofstuk; in die
       middel van 'n bladsy is dit dalk net 'n verwysing. */
    if (dele.some(d => BEKENDE_HOOFSTUK.test(d)) && (k.h >= liggaam * 1.15 || k.bo)) return true
    return !!(k.h && hoofstukVlak && k.h >= drempel)
  }

  let hoofstukke = []
  let huidige = null
  for (const blok of blokke) {
    if (blok.soort === 'kop' && isHoofstukKop(blok)) {
      /* 'n Aanhaling hoort nie in 'n titel nie. Rustelose Gedagtes se Dag 3
         het die dag se vers in die etiket se klein letter bo-aan die bladsy:
         "Sleutel 2: Bewaak Jou Hart "Wees veral versigtig…". Die vers word die
         hoofstuk se eerste paragraaf. */
      const aanhalings = []
      const dele = (blok.dele || [{ teks: blok.teks }]).map(d => {
        const m = d.teks.match(/^(.*?\S)\s+(["“„].{8,})$/)
        if (m && telWoorde(m[1]) >= 2) { aanhalings.push(m[2]); return { ...d, teks: m[1] } }
        return d
      })
      huidige = { titel: skoonTitel(kopTeks(dele)), paragrawe: aanhalings.map(t => ({ teks: t })) }
      hoofstukke.push(huidige)
      continue
    }
    if (!huidige) { huidige = { titel: titel ? skoonTitel(titel) : 'Inleiding', paragrawe: [], voor: true }; hoofstukke.push(huidige) }
    if (blok.soort === 'kop') huidige.paragrawe.push({ kop: true, teks: skoonTitel(blok.teks) })
    else huidige.paragrawe.push({ teks: blok.teks })
  }

  /* 'n "Inleiding" van 'n paar woorde voor die eerste hoofstuk is gewoonlik
     die boek se naam of 'n opdrag-reël; dit gaan by die eerste hoofstuk in
     eerder as om 'n eie snit van vyf sekondes te wees. */
  /* Met die boek se titel bly dit 'n eie snit: "Rustelose Gedagtes", en dan
     die opdrag ("Vir Nadia — en vir my kinders.") — so begin 'n oudioboek. */
  if (!titel && hoofstukke.length > 1 && hoofstukke[0].voor && woordeIn(hoofstukke[0]) < 30) {
    hoofstukke[1].paragrawe = [...hoofstukke[0].paragrawe, ...hoofstukke[1].paragrawe]
    hoofstukke.shift()
  }
  /* 'n Hoofstuk wat net 'n opskrif is (geen inhoud), gaan op in die volgende. */
  /* 'n DEEL-blad ("Deel Een — Wanneer Jou Kop Jou Gevangenis Word") bly 'n
     eie kort snit, soos in elke oudioboek. Enigiets anders sonder inhoud gaan
     as 'n opskrif in die volgende hoofstuk in. */
  hoofstukke = hoofstukke.filter((h, i, al) => {
    if (h.paragrawe.length || i === al.length - 1 || isDeel(h.titel)) return true
    al[i + 1].paragrawe.unshift({ kop: true, teks: h.titel })
    return false
  })

  const woordeTotaal = hoofstukke.reduce((s, h) => s + woordeIn(h) + telWoorde(h.titel), 0)

  /* Geen hoofstukke gevind nie: verdeel in dele van sowat 2 500 woorde by 'n
     paragraafgrens, sodat 'n mens kan aanhou waar sy was. */
  if (hoofstukke.length <= 1 && woordeTotaal > 4000) {
    const alles = hoofstukke.flatMap(h => h.paragrawe)
    hoofstukke = []
    let deel = null
    for (const p of alles) {
      if (!deel || woordeIn(deel) >= 2500) { deel = { titel: `Deel ${hoofstukke.length + 1}`, paragrawe: [] }; hoofstukke.push(deel) }
      deel.paragrawe.push(p)
    }
    vlae.push({ soort: 'geen-hoofstukke', erns: false, boodskap: `Geen hoofstukke gevind nie. Die boek is in ${hoofstukke.length} dele van sowat 2 500 woorde verdeel.` })
  }

  hoofstukke = hoofstukke.map((h, i) => ({
    nr: i + 1,
    titel: h.titel,
    paragrawe: h.paragrawe,
    woorde: woordeIn(h),
  }))

  /* 9. Die vlae: waar die verwerking onseker is. */
  const behou = hoofstukke.reduce((s, h) => s + h.woorde + telWoorde(h.titel), 0)
  if (woordeOorspronklik < 300) {
    vlae.push({ soort: 'geen-teks', erns: true, boodskap: 'Die PDF het amper geen teks nie. Dit is dalk \'n geskandeerde boek (net prente van bladsye). Dit kan nie so voorgelees word nie.' })
  }
  const wegWoorde = woordeOorspronklik - behou
  const persentWeg = woordeOorspronklik ? wegWoorde / woordeOorspronklik : 0
  if (woordeOorspronklik >= 300 && persentWeg > 0.12) {
    vlae.push({ soort: 'baie-verwyder', erns: true, boodskap: `${Math.round(persentWeg * 100)}% van die woorde is uitgehaal. Dit is meer as wat 'n mens verwag — kyk na "Wat is uitgehaal" voordat jy goedkeur.` })
  }
  const alleTeks = hoofstukke.map(h => h.titel + ' ' + h.paragrawe.map(p => p.teks).join(' ')).join(' ')
  const vreemd = (alleTeks.match(/[\uFFFD\uE000-\uF8FF]/g) || []).length
  if (alleTeks.length && vreemd / alleTeks.length > 0.002) {
    vlae.push({ soort: 'vreemde-tekens', erns: true, boodskap: 'Die teks het vreemde tekens in. Die PDF se lettertipe kon nie reg gelees word nie, en die stem sal gemors lees.' })
  }
  for (const h of hoofstukke) {
    const eerste = h.paragrawe.find(p => !p.kop)
    if (eerste && /^[\p{Ll}]/u.test(eerste.teks)) {
      vlae.push({ soort: 'klein-letter', erns: false, hoofstuk: h.nr, boodskap: `Hoofstuk ${h.nr} ("${kort(h.titel)}") begin met 'n klein letter. Dalk ontbreek die begin.` })
    }
    if (h.woorde < 40 && hoofstukke.length > 1 && !isDeel(h.titel) && !(h.nr === 1 && titel && h.titel === skoonTitel(titel))) {
      vlae.push({ soort: 'kort-hoofstuk', erns: false, hoofstuk: h.nr, boodskap: `Hoofstuk ${h.nr} ("${kort(h.titel)}") het net ${h.woorde} woorde. Is dit reg?` })
    }
    if (h.woorde > 15000) {
      vlae.push({ soort: 'lang-hoofstuk', erns: false, hoofstuk: h.nr, boodskap: `Hoofstuk ${h.nr} ("${kort(h.titel)}") het ${h.woorde.toLocaleString('af-ZA')} woorde. Dalk is twee hoofstukke saamgevoeg.` })
    }
  }

  return {
    hoofstukke,
    verwyder,
    voorbeelde,
    vlae,
    woorde: { oorspronklik: woordeOorspronklik, behou },
    behouPersent: woordeOorspronklik ? Math.round((behou / woordeOorspronklik) * 1000) / 10 : 0,
    karakters: karaktersIn(hoofstukke),
    ernstig: vlae.some(v => v.erns),
  }
}

/* Twee reëls aanmekaar. "ver-" + "ander" is "verander"; "Noord-" + "Kaap"
   bly "Noord-Kaap"; "e-" + "boek" bly "e-boek". */
export function las(a, b) {
  const m = a.match(/([\p{L}]+)-$/u)
  if (m && !/--$/.test(a)) {
    if (/^[\p{Ll}]/u.test(b) && m[1].length > 2) return a.slice(0, -1) + b
    return a + b
  }
  return a + ' ' + b
}

/* "HOOFSTUK 3. DIE STORM" → "Hoofstuk 3. Die storm"? Nee: die titel word
   NIE herskryf nie. Net spasies en 'n slotpunt word reggemaak — die stem lees
   hoofletters in elk geval gewoon. */
export function skoonTitel(t) { return normaliseer(t).replace(/[.:\s]+$/, '') }

/* Die etiket van 'n opskrif: "Hoofstuk 4", "Dag 1", "Deel Een", "Voorwoord". */
function isEtiket(t) { return HOOFSTUK_WOORD.test(t) || BEKENDE_HOOFSTUK.test(t) }
/* Is 'n aanhaling oopgemaak en nog nie toegemaak nie? */
function oopAanhaling(t) {
  const s = String(t || '')
  const reguit = (s.match(/"/g) || []).length
  return reguit % 2 === 1 || (s.match(/“/g) || []).length > (s.match(/”/g) || []).length
}
/* "Hoofstuk 4", "DAG 1", "SLOTWOORD" alleen: die titel kom nog, al staan dit
   'n entjie laer. */
function isKaalEtiket(t) { return isEtiket(t) && telWoorde(t) <= 3 }
function isDeel(t) { return /^(?:deel|part)\s/i.test(String(t || '')) }
/* Die dele van 'n opskrif word EEN titel, met die etiket voor:
   "Sleutel 1: Praat met Iemand" + "Dag 1" → "Dag 1 — Sleutel 1: Praat met Iemand". */
function kopTeks(dele) {
  const t = dele.map(d => d.teks)
  const i = t.findIndex(isEtiket)
  const orde = i > 0 ? [t[i], ...t.filter((_, j) => j !== i)] : t
  /* "ANGS:" + "WANNEER JY ALLES PROBEER BEHEER" is een sin, nie twee dele nie. */
  return orde.reduce((s, d, j) => (j === 0 ? d : s + (/:$/.test(s) ? ' ' : ' — ') + d), '')
}

function woordeIn(h) { return h.paragrawe.reduce((s, p) => s + telWoorde(p.teks), 0) }
function kort(t) { const s = String(t || ''); return s.length > 40 ? s.slice(0, 38) + '…' : s }

/* Die karakters wat die stemdiens sal lees — die getal waarop die koste
   bereken word. */
export function karaktersIn(hoofstukke) {
  return (hoofstukke || []).reduce((s, h) => s + String(h.titel || '').length + 2 + (h.paragrawe || []).reduce((t, p) => t + String(p.teks || '').length + 1, 0), 0)
}

/* ── Vir die admin: is die verwerking deur, en wat is die regte status? ── */
export const STATUSSE = {
  wag:        'Wag vir verwerking',
  verwerk:    'Word verwerk',
  kontrole:   'Kwaliteitskontrole benodig',
  goedgekeur: 'Goedgekeur — wag vir die stem',
  genereer:   'Klank word gemaak',
  gereed:     'Gereed',
  misluk:     'Misluk',
}

/* 'n Weergawe-sleutel vir 'n PDF: dieselfde adres is dieselfde boek. Laai
   Dewald 'n nuwe PDF op (nuwe naam in Storage), is dit 'n nuwe weergawe en
   word die boek weer verwerk — nooit twee keer vir dieselfde PDF nie. */
export function weergaweVan(pdfUrl) {
  const s = String(pdfUrl || '')
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return (h >>> 0).toString(36)
}
