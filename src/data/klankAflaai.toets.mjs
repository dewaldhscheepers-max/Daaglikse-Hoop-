import { klankNaam, uitbreidingVan } from './klankAflaai.js'

let goed = 0, sleg = 0
function eis(naam, w) { if (w) goed++; else { sleg++; console.log('✗', naam) } }

const fb = n => `https://firebasestorage.googleapis.com/v0/b/x.appspot.com/o/audio%2F${n}?alt=media&token=abc`

eis('m4a uit die pad', uitbreidingVan(fb('note_1_v17.m4a')) === 'm4a')
eis('mp3', uitbreidingVan(fb('a.MP3')) === 'mp3')
eis('onbekend -> mp3', uitbreidingVan(fb('a.exe')) === 'mp3')
eis('geen -> mp3', uitbreidingVan(fb('a')) === 'mp3')
eis('gemors -> mp3', uitbreidingVan('nie ’n url') === 'mp3')
eis('leeg -> mp3', uitbreidingVan('') === 'mp3')

const sek = Date.UTC(2026, 2, 13, 23, 30) / 1000   // 01:30 SA op die 14de
eis('datum in SA-tyd + titel', klankNaam({ title: 'Gejaagdheid — deel 2', publishedAt: { seconds: sek }, audioUrl: fb('x.m4a') }) === '2026-03-14 Gejaagdheid deel 2.m4a')
eis('dakkie weg', klankNaam({ title: 'Wat lê op jou hart?', audioUrl: fb('x.mp3') }) === 'Wat le op jou hart.mp3')
eis('geen skuinsstreep', !klankNaam({ title: '../../etc/passwd', audioUrl: fb('x.mp3') }).includes('/'))
eis('leë nota', klankNaam({}) === 'stemboodskap.mp3')
eis('null', klankNaam(null) === 'stemboodskap.mp3')
eis('lang titel kort', klankNaam({ title: 'a'.repeat(300) }).length <= 80)

console.log(`${goed} slaag, ${sleg} druip`)
if (sleg) process.exit(1)
