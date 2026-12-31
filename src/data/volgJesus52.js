/* ── VOLG JESUS · 52 dae: die reëls ──
 *
 * Dewald, 31 Desember 2026: VOLG JESUS word 52 DAE in plaas van 52 weke.
 * "Ou Week 10 word nuwe Dag 10. Voltooide weke word ooreenstemmende voltooide
 * dae. Die migrasie vind plaas wanneer die gebruiker die nuwe weergawe
 * oopmaak. Behou die oorspronklike vorderingsdata."
 *
 * Alles hier is SUIWER: data in, data uit, geen localStorage, geen klok. Die
 * skrywe staan in volgJesus52Berging.js. So kan elke geval in die opdrag as
 * toets loop (volgJesus52.toets.mjs).
 *
 * ── Wat die OU program op 'n foon gestoor het ──
 *
 *   vj_klaar_w<n>   lys dagnommers (1..5) wat in week n klaar is
 *   vj_my_week      die week waar die mens staan; skuif NET vorentoe, en net
 *                   wanneer Dag 5 in die app klaargemaak word
 *   vj_modus        'solo' of 'groep' — die mens het die program BEGIN
 *
 * Die ou kaart se reël (kaartKeuse in volgJesusBegin.js) was: begin by
 * `vj_my_week` en stap vorentoe oor elke week wat VOLLEDIG klaar is. Dit is
 * die ou app se eie, geverifieerde betekenis van "waar is hierdie mens", en
 * die migrasie gebruik presies dit — net met 52 as rand in plaas van die
 * laaste gepubliseerde week.
 *
 * ── Wat die NUWE program stoor ──
 *
 *   vj52_klaar      lys unieke dagnommers (1..52) wat klaar is
 *   vj52_plek       die dag waar die mens hervat
 *   vj52_begin      '1' — die mens het die program begin
 *   vj52_migrasie   die merker; eers geskryf ná die skryf geverifieer is
 *   vj52_rugsteun   die rou ou sleutels, een keer, nooit oorskryf nie
 *
 * Die ou sleutels word NOOIT geskryf of uitgevee nie.
 */

export const DAE = 52
export const MIGRASIE_WEERGAWE = 1
export const OU_DAE_PER_WEEK = 5

const isDag = n => Number.isInteger(n) && n >= 1 && n <= DAE
export const isGeldigeDag = isDag

/* 'n Lys wat uit localStorage kom kan enigiets wees: stringe, duplikate,
   rommel. Gee 'n gesorteerde lys unieke geldige dagnommers. */
export function skoonDae(lys) {
  if (!Array.isArray(lys)) return []
  return [...new Set(lys.map(Number).filter(isDag))].sort((a, b) => a - b)
}

/* Is 'n ou WEEK volledig klaar? Al vyf dae, in enige volgorde. */
export function ouWeekVoltooi(klaarDae) {
  if (!Array.isArray(klaarDae)) return false
  const s = new Set(klaarDae.map(Number))
  for (let d = 1; d <= OU_DAE_PER_WEEK; d++) if (!s.has(d)) return false
  return true
}

/* ── Die ou rekords, gelees ──
 *
 * `lees(sleutel)` gee die rou string of null. Die suiwer helfte kry 'n
 * funksie, nie localStorage nie. */
export function leesOu(lees) {
  const klaarPerWeek = {}
  for (let w = 1; w <= DAE; w++) {
    const rou = lees(`vj_klaar_w${w}`)
    if (rou === null || rou === undefined) continue
    try {
      const v = JSON.parse(rou)
      if (Array.isArray(v)) klaarPerWeek[w] = v
    } catch { /* stukkend: tel as niks, maar die rou string bly in die rugsteun */ }
  }
  const myRou = lees('vj_my_week')
  const my = myRou === null || myRou === undefined ? null : Number(myRou)
  return {
    klaarPerWeek,
    myWeek: isDag(my) ? my : null,
    modus: String(lees('vj_modus') || ''),
  }
}

/* Het hierdie foon ENIGE ou VOLG JESUS-geskiedenis? */
export function hetOuGeskiedenis(ou) {
  if (!ou) return false
  if (ou.modus === 'solo' || ou.modus === 'groep') return true
  if (ou.myWeek !== null && ou.myWeek > 1) return true
  return Object.values(ou.klaarPerWeek || {}).some(v => Array.isArray(v) && v.length > 0)
}

/* Die weke wat VOLLEDIG klaar is → die dae wat klaar is. Week N = Dag N.
   'n Halwe week tel NIE. */
export function voltooideDaeUitOu(ou) {
  const uit = []
  for (const [w, v] of Object.entries((ou && ou.klaarPerWeek) || {})) {
    if (ouWeekVoltooi(v)) uit.push(Number(w))
  }
  return skoonDae(uit)
}

/* Die ou app se hervatplek — kaartKeuse se reël, met 52 as rand. */
export function ouPlek(ou) {
  let n = ou && isDag(ou.myWeek) ? ou.myWeek : 1
  const klaar = new Set(voltooideDaeUitOu(ou))
  while (n < DAE && klaar.has(n)) n++
  return n
}

/* ── Waar die mens NOU is ──
 *
 * Die plek, tensy daardie dag reeds klaar is; dan die volgende onvoltooide
 * dag VORENTOE, en is daar niks vorentoe nie, die eerste onvoltooide dag van
 * voor af. Is al 52 klaar: null (program voltooi). */
export function huidigeDag(klaar, plek) {
  const k = new Set(skoonDae(klaar))
  if (k.size >= DAE) return null
  const p = isDag(Number(plek)) ? Number(plek) : 1
  if (!k.has(p)) return p
  for (let d = p + 1; d <= DAE; d++) if (!k.has(d)) return d
  for (let d = 1; d < p; d++) if (!k.has(d)) return d
  return null
}

/* Na "Klaar met dag" op dag d: waarheen? Vorentoe eerste, dan wat vroeër
   nog oop is. `terug: true` sê dat die volgende dag VOOR d lê — dan wys die
   skerm "Lees die oorblywende dae" in plaas van om stilweg terug te spring. */
export function naKlaar(klaar, d) {
  const k = new Set(skoonDae(klaar))
  if (k.size >= DAE) return { dag: null, voltooi: true, terug: false }
  for (let x = d + 1; x <= DAE; x++) if (!k.has(x)) return { dag: x, voltooi: false, terug: false }
  for (let x = 1; x <= DAE; x++) if (!k.has(x)) return { dag: x, voltooi: false, terug: true }
  return { dag: null, voltooi: true, terug: false }
}

/* ── Die MIGRASIE ──
 *
 * `nuut` is wat die nuwe program reeds op die foon het (dalk niks). Die
 * uitkoms is ALTYD 'n vereniging: geen nuwe voltooiing gaan ooit weg nie, en
 * geen ou voltooide week word gemis nie. Dit maak dit herhaalveilig: loop dit
 * twee keer of honderd keer, die antwoord is dieselfde.
 *
 * Die plek:
 *   · eerste keer (geen merker): die ou app se plek, ouPlek();
 *   · daarna: die nuwe plek bly — die ou data skuif hom nie weer nie. Kom 'n
 *     ou voltooiing laat aan ('n ou weergawe op die foon), word sy dag klaar
 *     gemerk en huidigeDag() stap self verby hom.
 */
export function migreer(ou, nuut = {}) {
  const ouKlaar = voltooideDaeUitOu(ou)
  const nuutKlaar = skoonDae(nuut.klaar)
  const klaar = skoonDae([...nuutKlaar, ...ouKlaar])
  const reedsGemigreer = Number(nuut.merker) >= MIGRASIE_WEERGAWE

  let plek
  if (reedsGemigreer && isDag(Number(nuut.plek))) plek = Number(nuut.plek)
  else if (isDag(Number(nuut.plek)) && nuutKlaar.length) plek = Number(nuut.plek)
  else plek = ouPlek(ou)

  const begin = nuut.begin === true || klaar.length > 0 || hetOuGeskiedenis(ou)
  return {
    klaar,
    plek,
    begin,
    /* Net vir die telling: watter dae kom uit die OU program en was nog nie
       in die nuwe een nie. Die skerm tel hulle een keer by die bediener. */
    nuutUitOu: ouKlaar.filter(d => !nuutKlaar.includes(d)),
  }
}

/* ── Die kaart ──
 *
 *   { soort: 'begin' }                          BEGIN
 *   { soort: 'voort', dag, klaar }              Dag 10 van 52 · GAAN VOORT
 *   { soort: 'voltooi', klaar: 52 }             Program voltooi · LEES WEER
 */
export function kaartStand({ klaar, plek, begin } = {}) {
  const k = skoonDae(klaar)
  if (k.length >= DAE) return { soort: 'voltooi', klaar: DAE }
  if (!begin && !k.length) return { soort: 'begin', klaar: 0 }
  return { soort: 'voort', dag: huidigeDag(k, plek), klaar: k.length }
}

/* 'n Ou skakel: /go/volg-jesus?week=N — of N is 'n subdag-skakel binne die
   week. Week N = Dag N, altyd. */
export function dagUitWeek(n) {
  const w = Number(n)
  return isDag(w) ? w : null
}
