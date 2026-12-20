/* ── Werk die skenk-blad? ──
 *
 * Dewald, 20 Desember 2026: *"doen sodat ek die meeste moontlike skenkings kan
 * kry"*. Om te weet wat werk (al 12 getuienisse of minder, die 25ste of die
 * 1ste-4de), moet daar getalle wees. Dieselfde reëls as die radio en Reels se
 * tellings:
 *
 * · GLOBALE heelgetalle op `tellers/steun` (tien skerwe), nooit per mens nie.
 *   Geen naam, geen e-pos, geen toestel-id, geen tydstempel per mens.
 * · Die kliënt stuur 'n GEBEURTENIS uit hierdie witlys, nooit 'n veldnaam nie.
 * · 'n Betaling word aan sy BRON gekoppel deur 'n merkie in sessionStorage wat
 *   oorleef tot PayFast terugstuur (dieselfde oortjie), en net een keer getel.
 *
 * Suiwer: geen window, geen fetch. */

export const BRONNE = ['opspringer', 'blad']

export const STEUN_GEBEURE = [
  'opspringerGewys',     // die maandelikse venster het gewys
  'bladOop',             // /support (of die kaart-skakel) is oopgemaak
  'kaartGetuienisse',    // "Lees 'n paar getuienisse →" op 'n kaartjie gedruk
  ...BRONNE.flatMap(b => [`maandeliks_${b}`, `eenmalig_${b}`, `betaal_${b}`]),
]

export function isSteunGebeurtenis(wat) {
  return STEUN_GEBEURE.includes(String(wat || ''))
}

export function isBron(b) {
  return BRONNE.includes(String(b || ''))
}

function heel(n) {
  const g = Math.floor(Number(n))
  return Number.isFinite(g) && g > 0 ? g : 0
}

/* Die tellers → wat die admin wys. Per bron: hoeveel keer gewys, hoeveel op
   'n knoppie gedruk, en hoeveel het werklik betaal (teruggekom van PayFast). */
export function steunSyfers(tellers) {
  const t = tellers && typeof tellers === 'object' ? tellers : {}
  const ry = (bron, gewys) => {
    const m = heel(t[`maandeliks_${bron}`]), e = heel(t[`eenmalig_${bron}`]), b = heel(t[`betaal_${bron}`])
    return { bron, gewys, maandeliks: m, eenmalig: e, betaal: b }
  }
  return {
    opspringer: ry('opspringer', heel(t.opspringerGewys)),
    blad: ry('blad', heel(t.bladOop)),
    kaartGetuienisse: heel(t.kaartGetuienisse),
  }
}
