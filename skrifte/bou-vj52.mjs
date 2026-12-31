// Bou VOLG JESUS se 52 dae uit Dewald se finale inhoudslêer.
//
//   node skrifte/bou-vj52.mjs
//
// Bron:  skrifte/bron/volg-jesus-52-dae.md  (Dewald, 31 Desember 2026, woord vir woord)
// Uit:   public/volg-jesus/52.json
//
// Geen woord word verander nie. Die enigste "opmaak" in die bron is `**…**`
// om die KERNLYN en om "Skrif:", en die skrif WEIER om te skryf as daar enige
// ander opmaak is, as 'n dag nie presies een kernlyn het nie, as die laaste
// paragraaf nie 'n gebed is wat op "Amen." eindig nie, of as die dae nie
// presies 1..52 in volgorde is nie. 'n Halwe lêer wat stilweg skryf, is hoe
// 'n boodskap afgekap by 'n mens uitkom.
//
// Die JSON lê in sy EIE gids, /volg-jesus/ — nie onder /leesplanne/ nie: die
// boekplanne se bouskrif vee daardie gids skoon. Die diensketter hou hom in
// die leesplanne-kas (StaleWhileRevalidate, SPOEL 29): wat een keer oop was,
// lees ook sonder internet.
import { readFileSync, writeFileSync } from 'node:fs'
import { ontleedBron } from '../src/data/volgJesus52Bron.js'

const BRON = new URL('./bron/volg-jesus-52-dae.md', import.meta.url)
const UIT = new URL('../public/volg-jesus/52.json', import.meta.url)

const md = readFileSync(BRON, 'utf8')
const { dae, foute } = ontleedBron(md)
if (foute.length) {
  console.error('WEIER om te skryf:\n  ' + foute.join('\n  '))
  process.exit(1)
}
writeFileSync(UIT, JSON.stringify({ weergawe: 1, dae }, null, 0) + '\n')
console.log(`Geskryf: ${dae.length} dae, ${Math.round(readFileSync(UIT).length / 1024)} KB`)
