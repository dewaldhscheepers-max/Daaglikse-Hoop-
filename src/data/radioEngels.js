/* ── Hoop Radio se ENGELSE musiek: net hierdie 50 (Dewald, 31 Desember 2026) ──
 *
 * "Vervang die huidige Engelse musiekrotasie op Hoop Radio met uitsluitlik die
 * 50 JesusPOD-liedjies hieronder... Geen ander Engelse musiek mag vir eers in
 * die aktiewe rotasie wees nie."
 *
 * Die ander Engelse liedjies word NIE uitgevee nie: hulle dokumente en lêers
 * bly in Firestore en Storage, en die GET (`laaiRadio`) laat hulle net nie oor
 * die draad nie. Haal 'n reël hier uit of sit een by, en die rotasie volg — niks
 * anders hoef te verander nie. Die nagtaak se JesusPOD-invoer kopieer ook net
 * snitte uit hierdie lys; niks nuuts kom vanself in nie.
 *
 * Suiwer: die bediener (GET, nagtaak) en die toetse lees dieselfde lys.
 *
 * 'n Sleutel is `<album>/<snit>` soos op jesuspod.com/music/<album>/<snit>; die
 * lêer in ons Storage is audio/jesuspod/<album>/<nn>-<snit>.mp3. */
export const ENGELS_50 = [
  // Aanbidding (1–30)
  'all-hail-the-king/all-hail-the-king',
  'all-hail-the-king/the-victory-is-yours',
  'all-hail-the-king/worthy-of-it-all',
  'by-quiet-waters/my-help-comes-from-you',
  'by-quiet-waters/light-in-the-dark',
  'joy-in-the-morning/joy-in-the-morning',
  'joy-in-the-morning/your-peace-stays',
  'keep-my-heart-near/look-what-mercy-brought-me-through',
  'keep-my-heart-near/let-the-weary-come',
  'keep-my-heart-near/even-here-you-shepherd-me',
  'the-glory-goes-to-you/the-battle-ends-in-praise',
  'the-glory-goes-to-you/through-on-dry-ground',
  'every-breath-is-yours-live/every-breath-is-yours-live',
  'every-breath-is-yours-live/when-i-have-no-song',
  'light-in-the-house/when-my-strength-is-gone',
  'light-in-the-house/my-heart-is-safe-with-you',
  'you-carried-me-home/you-carried-me-home',
  'you-carried-me-home/come-to-the-water',
  'wake-the-morning/love-that-found-me',
  'as-for-me-and-my-house-live/as-for-me-and-my-house',
  'let-the-fire-fall/jesus-above-everything',
  'let-the-fire-fall/the-grave-has-no-claim',
  'the-spirit-of-the-lord-live/where-your-spirit-is',
  'the-room-sings-back/the-grave-is-not-the-end',
  'your-people-sing-again/my-hope-is-in-christ',
  'all-this-praise-is-yours/jesus-stay-at-the-center',
  'all-this-praise-is-yours/love-came-looking',
  'worship-on-jesuspod-vol-2/faithful-through-it-all',
  'worship-on-jesuspod-vol-2/still-you-are-good',
  'worship-on-jesuspod-vol-2/here-is-my-heart',
  // Christelike country (31–50)
  'heaven-on-a-dirt-road/grace-aint-going-out-of-style',
  'raise-the-roof-praise-the-lord/mercy-came-running',
  'heaven-on-a-dirt-road/a-little-more-like-jesus',
  'raise-the-roof-praise-the-lord/jesus-knows-my-name',
  'roots-before-rain/still-good-in-the-waiting',
  'heaven-on-a-dirt-road/paid-in-full',
  'old-school-country-gospel-volume-1/one-more-day-of-grace',
  'heaven-on-a-dirt-road/when-the-rain-wont-come',
  'roots-before-rain/hold-to-what-he-said',
  'raise-the-roof-praise-the-lord/joy-is-coming-down-the-mountain',
  'wanted-by-grace/forgive-like-ive-been-forgiven',
  'the-altars-still-open/jesus-im-coming-home',
  'raise-the-roof-praise-the-lord/the-blood-still-speaks',
  'what-the-water-left-behind/same-river-new-song',
  'wanted-by-grace/wanted-by-grace',
  'wanted-by-grace/nailed-to-that-cross',
  'two-steps-past-midnight/lord-of-the-morning',
  'a-hymn-for-the-thaw/theres-breath-in-these-bones',
  'old-school-country-gospel-volume-1/the-kitchen-floor-prayer',
  'the-altars-still-open/mama-never-quit-praying',
]
export const ENGELS_STEL = new Set(ENGELS_50)

/* Dewald se EIE liedjies met Engelse woorde. Hulle speel in die Afrikaanse
   gleuwe, dus sou "geen ander Engelse musiek" sonder hierdie lys nie waar
   wees nie. Hulle bly gestoor; haal 'n id hier uit en hy speel weer. */
export const EIE_ENGELS_AF = new Set([
  'liedjie_mx7iowrt_5chcx4',   // Tears in the Parking Lot
  'liedjie_mx7iowws_5hmhdb',   // The Cross Still Speaks
])

/* `<album>/<snit>` uit 'n JesusPOD-snit se album-id en snit-id ("05-naam"). */
export const sleutelVan = (album, snit) => `${album}/${String(snit || '').replace(/^\d+-/, '')}`

/* Die sleutel uit ons Storage-adres (audio/jesuspod/<album>/<nn>-<snit>.mp3),
   anders ''. Net die gids `jesuspod/` tel. */
export function sleutelUitUrl(url) {
  let pad = ''
  try { pad = decodeURIComponent(new URL(String(url)).pathname) } catch { return '' }
  const m = /\/audio\/jesuspod\/([a-z0-9][a-z0-9-]*)\/([a-z0-9][a-z0-9._-]*)\.mp3$/i.exec(pad)
  return m ? sleutelVan(m[1], m[2]) : ''
}

/* Mag hierdie liedjie in die rotasie wees? Enige ander soort item: ja. */
export function isAktief(item) {
  if (!item) return false
  if (item.soort === 'gasLiedjie') return ENGELS_STEL.has(sleutelUitUrl(item.url))
  if (item.soort === 'liedjie') return !EIE_ENGELS_AF.has(item.id)
  return true
}
