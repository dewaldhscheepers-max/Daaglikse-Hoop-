/* node src/data/luisterUitspraak.toets.mjs
 *
 * Hoe die stem die teks SÊ: Bybelverwysings, getalle, afkortings, SSML en die
 * koste-skatting. Die woorde van die boek self mag nooit verander nie — net
 * hoe syfers en afkortings uitgeskryf word. */
import { getalWoorde, jaarWoorde, rangWoord, skrifUitgeskryf, getalleUitgeskryf, voorleesTeks, stukkeVirHoofstuk, ssmlVir, ontsnap, kosteVir, karaktersVirBoek, STEMME } from './luisterUitspraak.js'

let goed = 0, sleg = 0
const is = (a, b, naam) => { if (a === b) goed++; else { sleg++; console.log('  ✗', naam || b, '\n     kry:', JSON.stringify(a), '\n     wil:', JSON.stringify(b)) } }
const eis = (ok, naam, x) => { if (ok) goed++; else { sleg++; console.log('  ✗', naam, x === undefined ? '' : JSON.stringify(x).slice(0, 300)) } }

/* Getalle */
const G = { 0: 'nul', 1: 'een', 7: 'sewe', 13: 'dertien', 16: 'sestien', 20: 'twintig', 21: 'een-en-twintig', 25: 'vyf-en-twintig', 34: 'vier-en-dertig',
  99: 'nege-en-negentig', 100: 'honderd', 101: 'honderd en een', 120: 'honderd en twintig', 123: 'honderd drie-en-twintig', 150: 'honderd en vyftig',
  200: 'tweehonderd', 365: 'driehonderd vyf-en-sestig', 1000: 'duisend', 1001: 'duisend en een', 2000: 'tweeduisend', 2020: 'tweeduisend en twintig',
  2026: 'tweeduisend ses-en-twintig', 5000: 'vyfduisend', 1100: 'duisend eenhonderd', 31102: 'een-en-dertigduisend eenhonderd en twee',
  1000000: 'een miljoen' }
for (const [n, w] of Object.entries(G)) is(getalWoorde(+n), w, 'getal ' + n)
is(jaarWoorde(1985), 'negentienhonderd vyf-en-tagtig', 'jaar 1985')
is(jaarWoorde(1900), 'negentienhonderd', 'jaar 1900')
is(jaarWoorde(2026), 'tweeduisend ses-en-twintig', 'jaar 2026')
const R = { 1: 'eerste', 2: 'tweede', 3: 'derde', 4: 'vierde', 7: 'sewende', 8: 'agtste', 9: 'negende', 10: 'tiende', 12: 'twaalfde', 19: 'negentiende', 20: 'twintigste', 21: 'een-en-twintigste', 100: 'honderdste' }
for (const [n, w] of Object.entries(R)) is(rangWoord(+n), w, 'rang ' + n)

/* Bybelverwysings — Dewald se eie voorbeeld eerste. */
is(skrifUitgeskryf('Johannes 3:16'), 'Johannes hoofstuk drie, vers sestien')
is(skrifUitgeskryf('Lees Matteus 6:25-34 vanaand.'), 'Lees Matteus hoofstuk ses, verse vyf-en-twintig tot vier-en-dertig vanaand.')
is(skrifUitgeskryf('Matteus 6:25–34'), 'Matteus hoofstuk ses, verse vyf-en-twintig tot vier-en-dertig', 'aandagstreep')
is(skrifUitgeskryf('Romeine 8:28, 31'), 'Romeine hoofstuk agt, verse agt-en-twintig en een-en-dertig')
is(skrifUitgeskryf('1 Korintiërs 13:4-7'), 'Eerste Korintiërs hoofstuk dertien, verse vier tot sewe')
is(skrifUitgeskryf('1 Kor. 13:4'), 'Eerste Korintiërs hoofstuk dertien, vers vier', 'afkorting word volle naam')
is(skrifUitgeskryf('Joh. 3:16'), 'Johannes hoofstuk drie, vers sestien')
is(skrifUitgeskryf('Psalm 23:1'), 'Psalm drie-en-twintig, vers een')
is(skrifUitgeskryf('Psalm 23'), 'Psalm drie-en-twintig')
is(skrifUitgeskryf('Ps. 91:1-2'), 'Psalm een-en-negentig, verse een tot twee')
is(skrifUitgeskryf('in Jesaja 41:10 staan'), 'in Jesaja hoofstuk een-en-veertig, vers tien staan')
is(skrifUitgeskryf('Filippense 4:6-7, 13'), 'Filippense hoofstuk vier, verse ses tot sewe en dertien')
is(skrifUitgeskryf('Johannes 6:25-7:2'), 'Johannes hoofstuk ses, vers vyf-en-twintig tot hoofstuk sewe, vers twee')
is(skrifUitgeskryf('3 Johannes 1:2'), 'Derde Johannes hoofstuk een, vers twee')
is(skrifUitgeskryf('Openb. 21:4'), 'Openbaring hoofstuk een-en-twintig, vers vier')
is(skrifUitgeskryf('(Jakobus 1:5)'), '(Jakobus hoofstuk een, vers vyf)')
is(skrifUitgeskryf('Rut 1:16'), 'Rut hoofstuk een, vers sestien')
is(skrifUitgeskryf('Esegiël 36:26'), 'Esegiël hoofstuk ses-en-dertig, vers ses-en-twintig', 'deelteken in die skrywer se spelling')
/* Wat NIE 'n verwysing is nie. */
is(skrifUitgeskryf('Op 7:30 het ons gebid.'), 'Op 7:30 het ons gebid.', '"Op" sonder punt is nie Openbaring nie')
is(skrifUitgeskryf('Hoofstuk 3 begin hier.'), 'Hoofstuk 3 begin hier.', 'Hoofstuk is nie \'n boek nie')
is(skrifUitgeskryf('Dag 3: Hy is getrou'), 'Dag 3: Hy is getrou', '"Dag" is nie Daniël nie')
is(skrifUitgeskryf('Mark 2 mense'), 'Mark 2 mense', '"Mark" sonder vers is nie Markus nie')
is(skrifUitgeskryf('Die Jo 3:1 is onduidelik'), 'Die Jo 3:1 is onduidelik', 'dubbelsinnige afkorting word nie geraai nie')
is(skrifUitgeskryf('Johannes het 3 vrae gevra'), 'Johannes hoofstuk 3 vrae gevra'.replace('hoofstuk 3', 'het 3'), 'Johannes die mens')

/* Getalle in lopende teks */
is(getalleUitgeskryf('Hy het 3 keer gebid.'), 'Hy het drie keer gebid.')
is(getalleUitgeskryf('Op die 3de dag'), 'Op die derde dag')
is(getalleUitgeskryf('Jesus het 5 000 mense gevoed.'), 'Jesus het vyfduisend mense gevoed.')
is(getalleUitgeskryf('in 1985 en in 2026'), 'in negentienhonderd vyf-en-tagtig en in tweeduisend ses-en-twintig')
is(getalleUitgeskryf('1500 mense'), 'duisend vyfhonderd mense', 'nie as jaar sonder konteks nie')
is(getalleUitgeskryf('Dit kos R50.'), 'Dit kos vyftig rand.')
is(getalleUitgeskryf('Dit kos R1 200,50.'), 'Dit kos duisend tweehonderd rand vyftig.')
is(getalleUitgeskryf('50% van mense'), 'vyftig persent van mense')
is(getalleUitgeskryf('om 7:30 en om 6:00'), 'om sewe-dertig en om ses-uur')
is(getalleUitgeskryf('2,5 kilometer'), 'twee komma vyf kilometer')
is(getalleUitgeskryf('Bel 0821234567'), 'Bel nul agt twee, een twee drie, vier vyf ses sewe', 'telefoonnommer syfer vir syfer, in groepe')
is(getalleUitgeskryf('Bel 082 123 4567'), 'Bel nul agt twee, een twee drie, vier vyf ses sewe', 'telefoonnommer met spasies hou sy groepe')

/* Alles saam */
is(voorleesTeks('Lees bv. Joh. 3:16 & Ps 23 vir 7 dae.'), 'Lees byvoorbeeld Johannes hoofstuk drie, vers sestien en Psalm drie-en-twintig vir sewe dae.')
is(voorleesTeks('d.w.s. ens.'), 'dit wil sê ensovoorts')
is(voorleesTeks('Ds. Smit en dr. Botha'), 'dominee Smit en dokter Botha')
is(voorleesTeks('Die woorde bly presies dieselfde.'), 'Die woorde bly presies dieselfde.', 'gewone teks onaangeraak')

/* SSML */
is(ontsnap(`A & B <c> "d" 'e'`), 'A &amp; B &lt;c&gt; &quot;d&quot; &apos;e&apos;')
const hoofstuk = { titel: 'Hoofstuk 1. Die nag', paragrawe: [{ teks: 'Eerste paragraaf A&B <meer>.' }, { kop: true, teks: 'Gebed' }, { teks: 'Here, help my. Amen.' }] }
const stukke = stukkeVirHoofstuk(hoofstuk)
eis(stukke.length === 1 && stukke[0][0].soort === 'titel' && stukke[0][2].soort === 'kop', 'een stuk, titel eerste, kop behou', stukke)
const ssml = ssmlVir(stukke[0], { stem: 'af-ZA-WillemNeural' })
eis(ssml.startsWith('<speak version="1.0"') && ssml.includes('xml:lang="af-ZA"') && ssml.includes('<voice name="af-ZA-WillemNeural">'), 'SSML-kop', ssml.slice(0, 200))
eis(ssml.includes('Eerste paragraaf A&amp;B &lt;meer&gt;.') && !/&(?!amp;|lt;|gt;|quot;|apos;)/.test(ssml), 'ontsnap in SSML')
eis(ssml.includes('Hoofstuk een. Die nag'), 'titel uitgeskryf', ssml)
let gegooi = false; try { ssmlVir(stukke[0], { stem: 'en-US-JennyNeural' }) } catch { gegooi = true }
eis(gegooi, 'net die twee Afrikaanse stemme — nooit \'n Engelse stem nie')
eis(Object.keys(STEMME).every(k => k.startsWith('af-ZA-')), 'stemlys is net af-ZA')

/* Groot hoofstuk: stukke op paragraafgrense, geen woord verlore. */
const lang = { titel: 'Lank', paragrawe: Array.from({ length: 60 }, (_, i) => ({ teks: `Paragraaf ${['een','twee','drie'][i % 3]} met 'n klomp woorde wat die stuk vul en vul. `.repeat(4).trim() })) }
const ls = stukkeVirHoofstuk(lang, { maks: 1500 })
eis(ls.length > 3 && ls.every(s => s.reduce((n, i) => n + i.teks.length, 0) <= 1500), 'stukke onder die perk', ls.map(s => s.reduce((n, i) => n + i.teks.length, 0)))
eis(ls.flat().filter(i => i.soort === 'para').length === 60, 'elke paragraaf presies een keer')
const reus = { titel: 'Reus', paragrawe: [{ teks: 'Dit is een sin wat lank is. '.repeat(300).trim() }] }
const rs = stukkeVirHoofstuk(reus, { maks: 2000 })
const terug = rs.flat().filter(i => i.soort === 'para').map(i => i.teks).join(' ')
eis(rs.length > 2 && terug === voorleesTeks(reus.paragrawe[0].teks), 'reuse-paragraaf op sinne verdeel sonder verlies')

/* Koste */
const k = kosteVir(1_000_000, { dollarPerMiljoen: 16, randPerDollar: 18.5 })
is(k.dollar, 16, 'koste $'); is(k.rand, 296, 'koste R')
is(kosteVir(400_000, { gratisOor: 500_000 }).rand, 0, 'binne die gratis vlak')
eis(karaktersVirBoek([hoofstuk]) > 30, 'karakters vir die boek')

/* Uit Rustelose Gedagtes self, 25 Desember 2026 — die egte boek het dit gewys. */
is(voorleesTeks('Maar 2 Korintiërs 10:5 sê:'), 'Maar Tweede Korintiërs hoofstuk tien, vers vyf sê:', '"Maar" voor die nommer breek nie die verwysing nie')
is(voorleesTeks('Die 1953-vertaling sê dit so.'), 'Die negentienhonderd drie-en-vyftig-vertaling sê dit so.', '1953 is \'n jaar')
is(voorleesTeks('— Spreuke 23:7 (1953-vertaling)'), '— Spreuke hoofstuk drie-en-twintig, vers sewe (negentienhonderd drie-en-vyftig-vertaling)', 'vers en jaar saam')
is(voorleesTeks('Sleutel 1: Praat met Iemand'), 'Sleutel een: Praat met Iemand', 'getal voor \'n dubbelpunt')
is(voorleesTeks('Bel die hulplyn: 0800 567 567.'), 'Bel die hulplyn: nul agt nul nul, vyf ses sewe, vyf ses sewe.', 'telefoonnommer syfer vir syfer')
is(voorleesTeks('stuur dit na 063 699 8098.'), 'stuur dit na nul ses drie, ses nege nege, agt nul nege agt.', 'selfoonnommer')
is(voorleesTeks('In 2022 het die kanker gekom.'), 'In tweeduisend twee-en-twintig het die kanker gekom.', '2022')
is(voorleesTeks('Op 7:30 is ek wakker.'), 'Op 7:30 is ek wakker.', '"Op 7:30" bly steeds nie Openbaring nie')
is(voorleesTeks('Jakobus 5:16 en 1 Petrus 5:7'), 'Jakobus hoofstuk vyf, vers sestien en Eerste Petrus hoofstuk vyf, vers sewe', 'twee verwysings')

is(voorleesTeks('Polisie (SAPD): 10111'), 'Polisie (SAPD): een nul een een een', 'hulplyn syfer vir syfer')
is(voorleesTeks('Childline: 116'), 'Childline: een een ses', 'kort hulplyn')
is(voorleesTeks('Daar was 116 mense.'), 'Daar was honderd en sestien mense.', 'maar 116 mense bly \'n getal')

console.log(`\nluisterUitspraak: ${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
