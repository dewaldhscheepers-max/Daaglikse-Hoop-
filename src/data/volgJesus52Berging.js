/* ── VOLG JESUS · 52 dae: wat op die FOON geskryf word ──
 *
 * Die reëls staan in volgJesus52.js (suiwer). Hier is net die skrywe, en elke
 * skryf word TERUGGELEES voordat die skerm sukses wys. Dieselfde les as die
 * Bybelleesplan se jaarplanBerging.js: 'n vol of gesluite berging gooi nie
 * altyd nie, en "Jou plek is gestoor" op 'n foon wat niks gestoor het nie, is
 * die ergste soort leuen.
 *
 * Alle funksies neem 'n `berging` (verstek: localStorage) sodat die toets 'n
 * vals een kan gee — ook een wat weier om te skryf.
 *
 * Die OU sleutels (vj_klaar_w<n>, vj_my_week, vj_modus, vj_plek_w<n>, vj_a_*)
 * word hier NOOIT geskryf of uitgevee nie. 'n Ou weergawe van die app wat nog
 * op 'n foon in die kas sit, kan hulle dus steeds lees en skryf; die volgende
 * oopmaak van die nuwe weergawe versoen dit (sien migreer()).
 */
import { migreer, leesOu, skoonDae, isGeldigeDag, MIGRASIE_WEERGAWE } from './volgJesus52.js'

export const SLEUTEL = {
  klaar: 'vj52_klaar',
  plek: 'vj52_plek',
  begin: 'vj52_begin',
  merker: 'vj52_migrasie',
  rugsteun: 'vj52_rugsteun',
}

function kies(berging) {
  if (berging) return berging
  try { return typeof localStorage !== 'undefined' ? localStorage : null } catch { return null }
}

function lees(b, k) { try { return b.getItem(k) } catch { return null } }

export function leesNuut(berging) {
  const b = kies(berging)
  if (!b) return { klaar: [], plek: null, begin: false, merker: 0 }
  let klaar = []
  try { klaar = skoonDae(JSON.parse(lees(b, SLEUTEL.klaar) || '[]')) } catch { klaar = [] }
  const p = Number(lees(b, SLEUTEL.plek))
  let merker = 0
  try { merker = Number((JSON.parse(lees(b, SLEUTEL.merker) || '{}') || {}).v) || 0 } catch {}
  return {
    klaar,
    plek: isGeldigeDag(p) ? p : null,
    begin: lees(b, SLEUTEL.begin) === '1',
    merker,
    /* Kon ons die lys lees? 'n Stukkende lys word nooit oorskryf nie. */
    stukkend: (() => { try { JSON.parse(lees(b, SLEUTEL.klaar) || '[]'); return false } catch { return true } })(),
  }
}

/* Die rou ou vorderingsleutels, EEN keer, voor die eerste skryf. Bestaan die
   rugsteun reeds, word hy nooit oorskryf nie. */
function rugsteun(b) {
  if (lees(b, SLEUTEL.rugsteun)) return
  const rou = {}
  try {
    for (let i = 0; i < b.length; i++) {
      const k = b.key(i)
      if (/^vj_(klaar_w\d+|plek_w\d+|my_week|modus)$/.test(k)) rou[k] = b.getItem(k)
    }
  } catch {}
  if (!Object.keys(rou).length) return
  try { b.setItem(SLEUTEL.rugsteun, JSON.stringify({ op: new Date().toISOString(), rou })) } catch {}
}

/* Skryf klaar + plek (+ begin), lees terug, en sê of dit werklik gestoor is. */
function skryfStaat(b, staat) {
  const klaarRou = JSON.stringify(skoonDae(staat.klaar))
  try {
    b.setItem(SLEUTEL.klaar, klaarRou)
    if (isGeldigeDag(staat.plek)) b.setItem(SLEUTEL.plek, String(staat.plek))
    if (staat.begin) b.setItem(SLEUTEL.begin, '1')
  } catch { return false }
  return lees(b, SLEUTEL.klaar) === klaarRou &&
    (!isGeldigeDag(staat.plek) || lees(b, SLEUTEL.plek) === String(staat.plek)) &&
    (!staat.begin || lees(b, SLEUTEL.begin) === '1')
}

/* ── Elke oopmaak ──
 *
 * Migreer (die eerste keer) of versoen (elke keer daarna) en gee die staat
 * terug. `gestoor: false` beteken die foon wou nie skryf nie — dan werk die
 * program steeds met die berekende staat, en die volgende oopmaak probeer weer
 * (die merker is dan nog nie geskryf nie). */
export function laai(berging) {
  const b = kies(berging)
  if (!b) return { klaar: [], plek: 1, begin: false, gestoor: false, nuutUitOu: [] }
  const nuut = leesNuut(b)
  const ou = leesOu(k => lees(b, k))
  const uit = migreer(ou, nuut)

  /* Niks verander nie? Dan skryf ons niks — 'n oopmaak is nie 'n skryf nie. */
  const dieselfde = nuut.merker >= MIGRASIE_WEERGAWE &&
    JSON.stringify(nuut.klaar) === JSON.stringify(uit.klaar) &&
    nuut.plek === uit.plek && nuut.begin === uit.begin
  if (dieselfde) return { ...uit, gestoor: true, nuutUitOu: [] }

  /* 'n Stukkende nuwe lys word nie oorskryf nie — hy kan herstel word. */
  if (nuut.stukkend) return { ...uit, gestoor: false }

  rugsteun(b)
  const ok = skryfStaat(b, uit)
  if (ok && nuut.merker < MIGRASIE_WEERGAWE) {
    try { b.setItem(SLEUTEL.merker, JSON.stringify({ v: MIGRASIE_WEERGAWE, op: new Date().toISOString() })) } catch {}
  }
  return { ...uit, gestoor: ok }
}

/* "Klaar met dag". Gee { ok, staat }. Eers ná die teruglees is dit klaar. */
export function merkKlaar(d, volgende, berging) {
  const b = kies(berging)
  if (!b || !isGeldigeDag(d)) return { ok: false }
  const nuut = leesNuut(b)
  if (nuut.stukkend) return { ok: false }
  const klaar = skoonDae([...nuut.klaar, d])
  const staat = { klaar, plek: isGeldigeDag(volgende) ? volgende : (nuut.plek || d), begin: true }
  const ok = skryfStaat(b, staat)
  return { ok, staat }
}

/* BEGIN op die kaart, of die mens maak 'n dag oop. */
export function merkBegin(berging) {
  const b = kies(berging)
  if (!b) return false
  try { b.setItem(SLEUTEL.begin, '1') } catch { return false }
  return lees(b, SLEUTEL.begin) === '1'
}
