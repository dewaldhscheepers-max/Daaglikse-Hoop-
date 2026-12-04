// node api/_hoopRadioNota.toets.mjs
//
// Vandag se Daaglikse Hoop-boodskap op Hoop Radio (Dewald, 4 Desember 2026):
// watter van 'n nota se velde oor die draad gaan, en sy SA-dag.
import { notaItem } from './hoop-radio.mjs'
import { saDag } from '../src/data/hoopRadio.js'

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d ? JSON.stringify(d) : '') } }
const url = 'https://firebasestorage.googleapis.com/v0/b/x/o/audio%2FHoop_1.mp3?alt=media'
// Die admin skryf publishedAt as die PLAASLIKE datum om 06:00 (SA = 04:00 UTC).
const nota = { id: 'Hoop_1', title: '  Jy is\nnie alleen nie ', audioUrl: url, publishedAt: '2026-12-04T04:00:00Z', radioDuur: 261.7, lengthSeconds: 0, likes: 40, scriptureText: 'privaat?' }
const it = notaItem(nota)

eis('soort daaglikseHoop, eie id', it.soort === 'daaglikseHoop' && it.id === 'dh_Hoop_1')
eis('SA-dag uit publishedAt', it.dag === saDag(Date.parse('2026-12-04T10:00:00Z')))
eis('die titel skoon', it.naam === 'Jy is nie alleen nie')
eis('lengte uit radioDuur, afgerond', it.duur === 262)
eis('WITLYS: net ses velde', JSON.stringify(Object.keys(it).sort()) === '["dag","duur","id","naam","soort","url"]', Object.keys(it))
eis('NIE lengthSeconds nie (die speler s\'n)', notaItem({ ...nota, radioDuur: undefined, lengthSeconds: 200 }).duur === 0)
eis('vreemde adres: nee', notaItem({ ...nota, audioUrl: 'https://boos.net/a.mp3' }) === null)
eis('Storage buite audio/: nee', notaItem({ ...nota, audioUrl: 'https://firebasestorage.googleapis.com/v0/b/x/o/covers%2Fa.jpg' }) === null)
eis('geen datum: nee', notaItem({ ...nota, publishedAt: null }) === null)
eis('geen titel: Daaglikse Hoop', notaItem({ ...nota, title: '' }).naam === 'Daaglikse Hoop')
eis('gemors-lengte: 0', notaItem({ ...nota, radioDuur: 'baie' }).duur === 0 && notaItem({ ...nota, radioDuur: Infinity }).duur === 0)
eis('niks: null', notaItem(null) === null)
// Die nota vir 4 Desember is net 4 Desember s'n, ook om 00:30 en 23:59 SA-tyd.
eis('00:30 SA op die dag', it.dag === saDag(Date.parse('2026-12-03T22:30:00Z')))
eis('23:59 SA op die dag', it.dag === saDag(Date.parse('2026-12-04T21:59:00Z')))
eis('nie die volgende dag nie', it.dag !== saDag(Date.parse('2026-12-04T22:01:00Z')))

console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
