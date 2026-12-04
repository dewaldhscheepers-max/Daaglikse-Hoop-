/* ── Word Hoop Radio gebruik? ──
 *
 * Dewald, 4 Desember 2026: *"'n eenvoudige telling, net soos by Reels. Hoeveel
 * keer is die radio oopgemaak, hoeveel het op speel gedruk, en hoeveel het
 * langer as 5, 15 en 60 minute geluister."*
 *
 * Dieselfde vorm as `reelsMeet.js`, om dieselfde redes:
 *
 * · GLOBALE heelgetalle, nooit per mens nie. Geen naam, geen toestel-id, geen
 *   tydstempel per mens — net totale op `tellers/hoopRadio` (oor tien skerwe).
 * · Die eenheid is 'n SESSIE: een oopmaak van die radio-skerm.
 * · DREMPELS, nie 'n totaal aan die einde nie. 'n Foon het geen betroubare
 *   "einde" nie (die app word weggevee, die skerm gaan af); 'n drempel word
 *   getel op die OOMBLIK dat hy oorgesteek word, dus gaan niks stil verlore
 *   nie. Die tellers is KUMULATIEF: `luister15` is "minstens 15 minute".
 * · Die kliënt stuur 'n GEBEURTENIS uit hierdie witlys, nooit 'n veldnaam nie.
 *
 * "Geluister" is tyd wat die klank werklik SPEEL — nie tyd wat die skerm oop
 * is nie. Gepouseer, aan die laai of gestop tel nie. */

export const DREMPELS_MIN = [5, 15, 60]
export const OOP = 'oop'
export const SPEEL = 'speel'
export const MEET_GEBEURE = [OOP, SPEEL, ...DREMPELS_MIN.map(m => `luister${m}`)]

export function isMeetGebeurtenis(wat) {
  return MEET_GEBEURE.includes(String(wat || ''))
}

/* Watter drempels word oorgesteek as die sessie se luistertyd van `voorMs` na
   `naMs` gaan? Elke drempel kom presies EEN keer uit 'n sessie, want die tyd
   groei net. Gemors gee niks. */
export function drempelsOor(voorMs, naMs) {
  const v = Number(voorMs), n = Number(naMs)
  if (!Number.isFinite(v) || !Number.isFinite(n) || n <= v) return []
  return DREMPELS_MIN.filter(m => v < m * 60000 && n >= m * 60000).map(m => `luister${m}`)
}

/* Hoeveel van 'n tik se tyd tel. Die klok tussen twee `timeupdate`s; is die
   gaping groot (die foon het geslaap, die tab was gevries), tel daardie gaping
   NIE — dit is eerder te min as te veel, die regte kant om op te fouteer. */
export const MAKS_TIK_MS = 15000
export function tikTyd(vorigeMs, nouMs) {
  const v = Number(vorigeMs), n = Number(nouMs)
  if (!Number.isFinite(v) || !Number.isFinite(n) || v <= 0) return 0
  const d = n - v
  return d > 0 && d <= MAKS_TIK_MS ? d : 0
}

function heel(n) {
  const g = Math.floor(Number(n))
  return Number.isFinite(g) && g > 0 ? g : 0
}

/* Kumulatiewe tellers → die rye wat die admin wys. Afgekap teen nul: 'n skryf
   wat misluk het, kan 'n drempel laat ontbreek, en "-3 sessies" is 'n skerm
   wat niemand weer vertrou nie. */
export function radioSyfers(tellers) {
  const t = tellers && typeof tellers === 'object' ? tellers : {}
  const oop = heel(t.oop), speel = heel(t.speel)
  const l = m => heel(t[`luister${m}`])
  return {
    oop,
    speel,
    rye: [
      { merk: 'niks', woorde: 'Oopgemaak, nooit gespeel nie', aantal: Math.max(0, oop - speel) },
      { merk: 'kort', woorde: 'Gespeel, minder as 5 minute', aantal: Math.max(0, speel - l(5)) },
      { merk: 'l5', woorde: '5 tot 15 minute', aantal: Math.max(0, l(5) - l(15)) },
      { merk: 'l15', woorde: '15 tot 60 minute', aantal: Math.max(0, l(15) - l(60)) },
      { merk: 'l60', woorde: 'Langer as \'n uur', aantal: l(60) },
    ],
  }
}
