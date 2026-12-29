// node api/_hoopRadioEtikette.toets.mjs
//
// Die gasmusiek (JesusPOD) en 'n liedjie se styl: wat die eindpunt aanvaar, en
// dat niks anders as die witlys deur kom nie.
import { skoonItem, liedEtikette } from './hoop-radio.mjs'

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d !== undefined ? JSON.stringify(d) : '') } }
const url = 'https://firebasestorage.googleapis.com/v0/b/x/o/audio%2Fradio_gasLiedjie_1_a.mp3'

const g = skoonItem({ soort: 'gasLiedjie', naam: 'Way Maker', url, duur: 240, styl: 'aanbidding', kunstenaar: '  Iemand\u0000 ', album: 'Album 1', geheim: 'x', sleutel: 'jp' })
eis('gasliedjie aanvaar', g && g.soort === 'gasLiedjie' && g.duur === 240)
eis('styl uit die witlys', g.styl === 'aanbidding')
eis('kunstenaar skoongemaak', g.kunstenaar === 'Iemand')
eis('album bly', g.album === 'Album 1')
eis('vreemde velde val weg', !('geheim' in g) && !('sleutel' in g))
eis('onbekende styl → leeg', skoonItem({ soort: 'liedjie', naam: 'a', url, styl: 'heavy metal' }).styl === '')
eis('eie liedjie kry geen kunstenaar-veld nie', !('kunstenaar' in skoonItem({ soort: 'liedjie', naam: 'a', url, kunstenaar: 'x' })))
eis('\'n klank kry geen styl nie', !('styl' in skoonItem({ soort: 'klank', naam: 'a', url, styl: 'rustig' })))
eis('vreemde adres geweier', skoonItem({ soort: 'gasLiedjie', naam: 'a', url: 'https://jp-books.com/partner/x/a.mp3' }) === null)
eis('liedEtikette: net wat gestuur is', JSON.stringify(liedEtikette('liedjie', { styl: 'rustig' })) === '{"styl":"rustig"}')
eis('liedEtikette: niks vir \'n gebed', JSON.stringify(liedEtikette('gebed', { styl: 'rustig' })) === '{}')
eis('liedEtikette: leë styl haal af', liedEtikette('gasLiedjie', { styl: '' }).styl === '')

console.log(`\n${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
