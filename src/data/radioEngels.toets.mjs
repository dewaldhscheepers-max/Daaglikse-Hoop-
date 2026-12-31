// Hoop Radio se Engelse musiek: net die 50 (Dewald, 31 Des 2026).
//   node src/data/radioEngels.toets.mjs
import { ENGELS_50, ENGELS_STEL, EIE_ENGELS_AF, sleutelUitUrl, sleutelVan, isAktief } from './radioEngels.js'
let goed = 0, sleg = 0
const eis = (n, v, x) => { if (v) { goed++; console.log('✓ ' + n) } else { sleg++; console.log('✗ ' + n, x === undefined ? '' : JSON.stringify(x)) } }

eis('presies 50, elkeen een keer', ENGELS_50.length === 50 && ENGELS_STEL.size === 50)
eis('30 aanbidding + 20 country, in Dewald se volgorde', ENGELS_50[0] === 'all-hail-the-king/all-hail-the-king' && ENGELS_50[29] === 'worship-on-jesuspod-vol-2/here-is-my-heart' && ENGELS_50[30] === 'heaven-on-a-dirt-road/grace-aint-going-out-of-style' && ENGELS_50[49] === 'the-altars-still-open/mama-never-quit-praying')
eis('elke sleutel is album/snit, sonder nommer', ENGELS_50.every(k => /^[a-z0-9-]+\/[a-z][a-z0-9-]*$/.test(k)))
const u = p => `https://firebasestorage.googleapis.com/v0/b/daaglikse-hoop.firebasestorage.app/o/${encodeURIComponent(p)}?alt=media&token=x`
eis('sleutel uit die Storage-adres', sleutelUitUrl(u('audio/jesuspod/all-hail-the-king/01-all-hail-the-king.mp3')) === 'all-hail-the-king/all-hail-the-king')
eis('sleutel: 09- word afgehaal, die res bly', sleutelUitUrl(u('audio/jesuspod/all-hail-the-king/09-worthy-of-it-all.mp3')) === 'all-hail-the-king/worthy-of-it-all')
eis('sleutel: net die jesuspod-gids', sleutelUitUrl(u('audio/inkomend/jesuspod/all-hail-the-king/01-all-hail-the-king.mp3')) === '' && sleutelUitUrl(u('audio/radio_liedjie_1_x.mp3')) === '' && sleutelUitUrl('nie \'n adres') === '')
eis('sleutelVan', sleutelVan('wanted-by-grace', '01-wanted-by-grace') === 'wanted-by-grace/wanted-by-grace')
const gas = (p, id = 'jp_x') => ({ id, soort: 'gasLiedjie', url: u(p) })
eis('een van die 50 speel', isAktief(gas('audio/jesuspod/wanted-by-grace/03-nailed-to-that-cross.mp3')))
eis('\'n ander snit uit dieselfde album speel NIE', !isAktief(gas('audio/jesuspod/wanted-by-grace/02-something-else.mp3')))
eis('\'n ander album speel NIE', !isAktief(gas('audio/jesuspod/a-hymn-for-the-thaw/01-the-ground-wont-give.mp3')))
eis('\'n gasliedjie uit die invoerplek speel NIE (nie in die lys nie)', !isAktief(gas('audio/inkomend/jesuspod/x/01-y.mp3')))
eis('Dewald se Afrikaanse liedjies speel', isAktief({ id: 'liedjie_abc', soort: 'liedjie', url: u('audio/radio_liedjie_1_Bly_U_My_God.mp3') }))
eis('sy twee Engelse liedjies speel nie', [...EIE_ENGELS_AF].every(id => !isAktief({ id, soort: 'liedjie', url: u('audio/x.mp3') })) && EIE_ENGELS_AF.size === 2)
eis('alles anders (TikTok, gebed, klank, jingle, uitsending) bly', ['tiktok', 'gebed', 'klank', 'jingle', 'tiktokIntro', 'daaglikseHoop', 'uitsending', 'programdeel'].every(soort => isAktief({ id: 'x', soort, url: u('audio/x.mp3') })))
console.log(`\n${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
