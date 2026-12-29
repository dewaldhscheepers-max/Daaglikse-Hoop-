/* Die e-boeke as leesplanne — die reëls, en die EGTE lêers.
 *
 * Die eerste helfte toets die suiwer reëls. Die tweede loop elke lêer onder
 * public/leesplanne/ en die egte public/gebede.json deur: elke plan het al sy
 * dae, in volgorde, met teks, en die enigste opmaak is die krisislyn.
 *
 * Loop met:  node src/data/boekPlanne.toets.mjs
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import {
  BOEK_PLANNE, DEEL_GROOTTE, kryPlan, sleutels, asKaart, deelVan, deelPad,
  skoonTeks, ongeldigeOpmaak, stukke, isKop, paragrawe, sonderTitel,
  gebedeAsPlan, voortgaanDag, dagVanJaar, grootteVan, GROOTTES,
  blokke, verdeelGebed, kursiefStukke,
} from './boekPlanne.js'
import { ontleedSkrif } from './skrifVerwysing.js'

let reg = 0, val = 0
function is(naam, kry, wag) {
  if (JSON.stringify(kry) === JSON.stringify(wag)) { reg++; return }
  val++
  console.log(`  VAL  ${naam}\n         kry: ${JSON.stringify(kry)}\n         wag: ${JSON.stringify(wag)}`)
}
const waar = (n, k) => is(n, !!k, true)

/* ── Die katalogus ── */
is('16 planne', BOEK_PLANNE.length, 16)
is('geen dubbele id', new Set(BOEK_PLANNE.map(p => p.id)).size, 16)
is('Radikale Dankbaarheid staan BO (die nuutste, 29 Des 2026)', BOEK_PLANNE[0].id, 'radikale-dankbaarheid')
is('Geestesgesondheid direk daaronder', BOEK_PLANNE[1].id, 'geestesgesondheid')
is('Radikale Dankbaarheid: 6 dae', kryPlan('radikale-dankbaarheid').total, 6)
is('Radikale Dankbaarheid se kaart', asKaart(kryPlan('radikale-dankbaarheid')).meta, '6 dae · gratis')
is('Radikale Dankbaarheid: Voor jy begin', kryPlan('radikale-dankbaarheid').inleidingKop, 'Voor jy begin')
is('Radikale Dankbaarheid: die slot ná voltooiing', kryPlan('radikale-dankbaarheid').slot, 'klaar')
is('Radikale Dankbaarheid begin op 19px', GROOTTES[grootteVan(kryPlan('radikale-dankbaarheid').grootte)], 19)

/* ── Kursief ── */
is('kursief: een woord', kursiefStukke('Die woordjie in maak', [[13, 15]]), [{ teks: 'Die woordjie ' }, { teks: 'in', kursief: true }, { teks: ' maak' }])
is('kursief: twee reekse, uit volgorde', kursiefStukke('ab cd ef', [[6, 8], [0, 2]]).map(x => !!x.kursief), [true, false, true])
is('kursief: geen reekse = gewone stukke', kursiefStukke('teks', []), [{ teks: 'teks' }])
is('kursief: buite die paragraaf word geïgnoreer', kursiefStukke('kort', [[2, 99]]), [{ teks: 'kort' }])
is('kursief: oorvleuel word geïgnoreer', kursiefStukke('abcdef', [[0, 3], [2, 5]]).filter(x => x.kursief).map(x => x.teks), ['abc'])
is('kursief: belskakel bly \'n skakel', kursiefStukke('Bel [0800 567 567](tel:+27800567567) nou', [[37, 40]]).map(x => x.tel || (x.kursief ? 'K:' + x.teks : x.teks)), ['Bel ', 'tel:+27800567567', ' ', 'K:nou'])
is('paragrawe dra kursief na die regte paragraaf', paragrawe('een\n\ntwee drie', null, null, { 1: [[5, 9]] })[1].stukke.find(x => x.kursief)?.teks, 'drie')
is('Geestesgesondheid: 23 dae', kryPlan('geestesgesondheid').total, 23)
is('Geestesgesondheid: krisishulp bo-aan Dag 7, 19 en 23', kryPlan('geestesgesondheid').krisisDae, [7, 19, 23])
is('Geestesgesondheid se kaart', asKaart(kryPlan('geestesgesondheid')).meta, '23 dae · gratis')
is('Die Duiwel is n Leuenaar het GEEN plan nie (Dewald, 26 Des 2026)', BOEK_PLANNE.some(p => /duiwel/.test(p.id + p.boekId)), false)
is('Verander Jou Hart: 5 dae', kryPlan('verander-jou-hart').total, 5)
is('paragrawe: eie koppe', paragrawe('Gewone opskrif\n\nTeks hier.', ['Gewone opskrif']).map(p => p.kop), [true, false])
is('paragrawe: sonder koppe bly soos altyd', paragrawe('Gewone opskrif\n\nTeks hier.').map(p => p.kop), [false, false])
is('kryPlan', kryPlan('jesus-se-hart').total, 5)
is('kryPlan onbekend', kryPlan('bestaan-nie'), null)
is('sleutels', sleutels('x'), { completedKey: 'bp_x_completed', lastDayKey: 'bp_x_lastDay', countKey: 'rp_counted_bp_x' })
const k = asKaart(kryPlan('bid-nou'))
is('kaart se meta', k.meta, '100 dae · gratis')
is('kaart se gebeurtenis', k.event, 'open-boekplan')
is('kaart se id bots nie met die ou planne nie', k.id, 'bp-bid-nou')
/* 'n Bestaande plan se sleutels mag NOOIT hier hergebruik word nie — dit sou
   iemand se vordering in 'n ander plan laat beland. */
const OU_SLEUTELS = ['grense', 'wimotd', 'angsd', 'wat', 'bmg', 'rg', 'dvk', 'snv', 'ld', 'dnln', 'aaw', 'toksies', 'dbs', 'dvv', 'b365']
for (const p of BOEK_PLANNE) {
  const s = sleutels(p.id)
  waar(`${p.id}: eie sleutels`, !OU_SLEUTELS.some(o => s.completedKey === `${o}_completed`))
}
/* Die ou 14 planne staan nie hier nie — hulle het reeds 'n skerm. */
for (const ou of ['toksies', 'grense', 'angs-detox', 'rustelose-gedagtes', '7-leuens', 'dinge-verander', 'as-alles-wegval'])
  is(`${ou} is nie weer bygevoeg nie`, kryPlan(ou), null)

/* ── Die dele ── */
is('dag 1 in deel 1', deelVan(1), 1)
is('dag 31 in deel 1', deelVan(DEEL_GROOTTE), 1)
is('dag 32 in deel 2', deelVan(DEEL_GROOTTE + 1), 2)
is('dag 365 in deel 12', deelVan(365), 12)
is('pad', deelPad('wen-die-oorlog', 40), '/leesplanne/wen-die-oorlog-2.json')

/* ── Die teks ── */
is('belskakel se navraag weg', skoonTeks('bel [0800 567 567](tel:+27800567567?oai_link_source=x).'), 'bel [0800 567 567](tel:+27800567567).')
is('crlf', skoonTeks('a\r\n\r\n\r\nb'), 'a\n\nb')
is('null', skoonTeks(null), '')
is('belskakel is toegelaat', ongeldigeOpmaak('bel [0800 567 567](tel:+27800567567?x=1)'), null)
is('html word gevang', ongeldigeOpmaak('hallo <b>daar</b>'), '<b>')
is('ander skakel word gevang', ongeldigeOpmaak('[kliek](https://boos.net)'), '[kliek](https://boos.net)')
is('javascript', ongeldigeOpmaak('javascript:alert(1)'), 'javascript:')
is('stukke', stukke('Bel [0800 567 567](tel:+27800567567) nou.'), [
  { teks: 'Bel ' }, { teks: '0800 567 567', tel: 'tel:+27800567567' }, { teks: ' nou.' },
])
is('stukke sonder skakel', stukke('net teks'), [{ teks: 'net teks' }])
/* 'n Skakel na iets anders as tel: word NOOIT 'n skakel nie — net teks. */
is('https bly teks', stukke('[x](https://a.b)'), [{ teks: '[x](https://a.b)' }])

waar('kop: GEBED', isKop('Gebed'))
waar('kop: HOOFLETTERS', isKop('1. MOENIE SPEEL MET DIT WAT JOU HART BESOEDEL NIE'))
waar('kop met ’n', isKop('HOE OM ’n GRENS TE STEL'))
waar('kop: Dink hieroor:', isKop('Dink hieroor:'))
is('nie kop: sin', isKop('Hy is getrou.'), false)
is('nie kop: gewone kort reël', isKop('Ek is bang'), false)
is('nie kop: AMEN.', isKop('AMEN.'), false)
is('nie kop: twee reëls', isKop('EEN\nTWEE'), false)
is('paragrawe', paragrawe('Gebed\n\nHere, help my.').map(p => p.kop), [true, false])

/* ── Stye en die gebed in twee (Geestesgesondheid) ── */
{
  const pp = paragrawe('Opskrif\n\nAanhaling\n\nKern\n\nDRINGEND\n\nLyn [0800 567 567](tel:+27800567567)\n\nGEWOON IN HOOFLETTERS',
    null, { 0: 'heading', 1: 'quote', 2: 'emphasis', 3: 'urgent', 4: 'helpline', 9: 'quote' })
  is('stye: styl per paragraaf', pp.map(p => p.styl), ['heading', 'quote', 'emphasis', 'urgent', 'helpline', null])
  is('stye: net heading is kop — niks word geraai nie', pp.map(p => p.kop), [true, false, false, false, false, false])
  const b = blokke(pp)
  is('blokke: urgent + helpline is EEN noodblok', b.map(x => x.soort), ['para', 'para', 'para', 'nood', 'para'])
  is('blokke: die noodblok dra die belskakel', b[3].dele[1].stukke[1].tel, 'tel:+27800567567')
  is('stye: onbekende styl is gewone teks', paragrawe('a', null, { 0: 'boos' })[0].styl, null)
  is('verdeelGebed', verdeelGebed('Vader, ek bid vir jou.\n\nAmen.\n\nBID SAAM\n\nVader, help my.'),
    { gebed: 'Vader, ek bid vir jou.\n\nAmen.', bidSaam: 'Vader, help my.' })
  is('verdeelGebed sonder BID SAAM', verdeelGebed('Vader.'), { gebed: 'Vader.', bidSaam: '' })
}

/* ── BID NOU ── */
is('titel af', sonderTitel('Ek is bang', 'Ek is bang Hemelse Vader'), 'Hemelse Vader')
is('punt voor titel', sonderTitel('Ek bid vir ’n deurbraak', '. Ek bid vir ’n deurbraak Hemelse Vader'), 'Hemelse Vader')
is('geen titel', sonderTitel('X', 'Hemelse Vader'), 'Hemelse Vader')
is('ander aksent in die titel', sonderTitel("Ek bid vir 'n deurbraak", '. Ek bid vir ’n deurbraak Hemelse Vader'), 'Hemelse Vader')
const klein = gebedeAsPlan([{ id: 2, title: 'B', text: 'B twee' }, { id: 1, title: 'A', text: 'A een' }])
is('gebede in volgorde', klein.indeks.map(d => d.dag), [1, 2])
is('gebed se teks', klein.dae[0].gebed, 'een')
is('stabiele id', klein.dae[1].id, 'bid-nou-002')

/* ── Waar 'n mens staan ── */
is('nog nie begin', voortgaanDag(null, [], 10), null)
is('laas oop, nie klaar', voortgaanDag(4, [1, 2, 3], 10), 4)
is('laas oop en klaar', voortgaanDag(4, [1, 2, 3, 4], 10), 5)
is('spring oor wat klaar is', voortgaanDag(4, [4, 5, 6], 10), 7)
is('aan die einde: terug na een wat oorgebly het', voortgaanDag(10, [2, 3, 4, 5, 6, 7, 8, 9, 10], 10), 1)
is('alles klaar', voortgaanDag(3, [1, 2, 3], 3), null)
/* Dag 200 oopmaak beteken NIE dat dae 1-199 gelees is nie. */
is('begin op enige dag', voortgaanDag(200, [], 365), 200)

is('1 Januarie', dagVanJaar(2027, 1, 1), 1)
is('25 Desember 2026', dagVanJaar(2026, 12, 25), 359)
is('31 Desember', dagVanJaar(2027, 12, 31), 365)
is('1 Maart 2027', dagVanJaar(2027, 3, 1), 60)
is('29 Feb 2028 kry 28 Feb s\'n', dagVanJaar(2028, 2, 29), 59)
is('1 Maart 2028 skuif nie', dagVanJaar(2028, 3, 1), 60)
is('31 Des 2028', dagVanJaar(2028, 12, 31), 365)

is('grootte verstek', grootteVan(null), 0)
is('grootte 2', grootteVan('2'), 2)
is('grootte te groot', grootteVan('9'), 0)
is('drie trappies', GROOTTES.length, 3)

/* ── Die EGTE lêers ── */
const DIR = new URL('../../public/leesplanne/', import.meta.url)
if (!existsSync(DIR)) {
  val++; console.log('  VAL  public/leesplanne/ bestaan nie — loop skrifte/bou-boekplanne.mjs')
} else {
  const lêers = new Set(readdirSync(DIR))
  const verwag = new Set()
  for (const p of BOEK_PLANNE.filter(p => p.bron === 'plan')) {
    const naam = `${p.id}.json`
    verwag.add(naam)
    if (!lêers.has(naam)) { val++; console.log(`  VAL  ${naam} ontbreek`); continue }
    const indeks = JSON.parse(readFileSync(new URL(naam, DIR), 'utf8'))
    is(`${p.id}: totaal`, indeks.totaal, p.total)
    is(`${p.id}: dae 1..N`, indeks.dae.map(d => d.dag), Array.from({ length: p.total }, (_, i) => i + 1))
    is(`${p.id}: deelgrootte`, indeks.deel, DEEL_GROOTTE)
    waar(`${p.id}: elke dag 'n titel`, indeks.dae.every(d => d.titel && d.titel.trim()))
    waar(`${p.id}: die indeks dra geen teks`, indeks.dae.every(d => !('inhoud' in d)))
    const ids = new Set()
    for (let n = 1; n <= deelVan(p.total); n++) {
      const dn = `${p.id}-${n}.json`
      verwag.add(dn)
      if (!lêers.has(dn)) { val++; console.log(`  VAL  ${dn} ontbreek`); continue }
      const dae = JSON.parse(readFileSync(new URL(dn, DIR), 'utf8'))
      const eerste = (n - 1) * DEEL_GROOTTE + 1
      is(`${dn}: begin by ${eerste}`, dae[0].dag, eerste)
      for (const d of dae) {
        is(`${dn} dag ${d.dag}: in die regte deel`, deelVan(d.dag), n)
        waar(`${p.id} dag ${d.dag}: teks`, d.inhoud && d.inhoud.length > 40)
        is(`${p.id} dag ${d.dag}: id stem met indeks`, d.id, indeks.dae[d.dag - 1].id)
        ids.add(d.id)
        for (const veld of ['inhoud', 'vraag', 'gebed'])
          is(`${p.id} dag ${d.dag} ${veld}: geen vreemde opmaak`, ongeldigeOpmaak(d[veld]), null)
        waar(`${p.id} dag ${d.dag}: geen navraag agter die belskakel`, !/\(tel:[^)]*\?/.test(d.inhoud))
        if (d.koppe) {
          const pp = paragrawe(d.inhoud, d.koppe)
          for (const k of d.koppe)
            waar(`${p.id} dag ${d.dag}: kop '${k.slice(0, 30)}' is 'n opskrif`, pp.some(x => x.kop && x.stukke.map(s => s.teks).join('') === k))
          waar(`${p.id} dag ${d.dag}: geen PDF-glief (privaat Unicode)`, !/[\uf000-\uf8ff]/.test(d.inhoud))
        }
      }
    }
    is(`${p.id}: unieke dag-id's`, ids.size, p.total)
  }
  /* Geestesgesondheid: die uitleg uit die pakket se aanvullings. */
  {
    const ix = JSON.parse(readFileSync(new URL('geestesgesondheid.json', DIR), 'utf8'))
    const dae = JSON.parse(readFileSync(new URL('geestesgesondheid-1.json', DIR), 'utf8'))
    is('GG: krisislyn se nommer', ix.krisis?.nommer, '0800 567 567')
    is('GG: krisislyn se skakel (sonder navraag)', ix.krisis?.tel, 'tel:+27800567567')
    waar('GG: krisisboodskap', /seermaak/.test(ix.krisis?.boodskap || ''))
    is('GG: Vir jou — 5 paragrawe', ix.inleiding?.length, 5)
    is('GG: Ná die 23 dae eindig op “Vader.”', ix.slot?.at(-1), '“Vader.”')
    waar('GG: Skriferkenning', /1983/.test(ix.erkenning || ''))
    is('GG: dag-id\'s', dae.map(d => d.id), Array.from({ length: 23 }, (_, i) => `geestesgesondheid-${String(i + 1).padStart(3, '0')}`))
    waar('GG: elke dag het My gebed vir jou EN Bid saam', dae.every(d => d.gebed && d.bidSaam && !/BID SAAM/.test(d.gebed + d.bidSaam)))
    waar('GG: elke dag het stye', dae.every(d => d.stye && Object.keys(d.stye).length))
    waar('GG: elke dag het Dink hieroor', dae.every(d => d.vraag))
    waar('GG: elke styl val op \'n bestaande paragraaf', dae.every(d => Object.keys(d.stye).every(i => +i < d.inhoud.split(/\n{2,}/).length)))
    const d23 = blokke(paragrawe(dae[22].inhoud, null, dae[22].stye))
    const nood = d23.filter(x => x.soort === 'nood')
    is('GG Dag 23: een noodblok binne die dagstuk', nood.length, 1)
    is('GG Dag 23: die noodblok bel 0800 567 567', nood[0]?.dele.flatMap(p => p.stukke).find(s => s.tel)?.teks, '0800 567 567')
    is('GG: geen ander dag het \'n belskakel nie', dae.filter(d => /\(tel:/.test(d.inhoud)).map(d => d.dag), [23])
  }

  /* Radikale Dankbaarheid: die uitleg uit Dewald se aanvullings. */
  {
    const ix = JSON.parse(readFileSync(new URL('radikale-dankbaarheid.json', DIR), 'utf8'))
    const dae = JSON.parse(readFileSync(new URL('radikale-dankbaarheid-1.json', DIR), 'utf8'))
    is('RD: subtitel', ix.subtitel, 'Ses dae met God')
    is('RD: skrywer', ix.skrywer, 'Dewald Scheepers')
    is('RD: Voor jy begin — 2 paragrawe', ix.inleiding?.length, 2)
    is('RD: die slot — 4 paragrawe', ix.slot?.length, 4)
    waar('RD: Skriferkenning bly', /Bybelgenootskap/.test(ix.erkenning || ''))
    is('RD: dag-id\'s', dae.map(d => d.id), Array.from({ length: 6 }, (_, i) => `radikale-dankbaarheid-${String(i + 1).padStart(3, '0')}`))
    is('RD: gebedsopskrifte', dae.map(d => d.gebedKop), ['Ek bid vir jou', 'Bid saam', 'Bid saam', 'Bid saam', 'Bid saam', 'Bid saam'])
    waar('RD: een slotgebed per dag, nie verdeel nie', dae.every(d => d.gebed && !d.bidSaam))
    waar('RD: elke dag het Dink hieroor', dae.every(d => d.vraag))
    waar('RD: elke dag het \'n deelsin', dae.every(d => d.deel && d.deel.length < 200))
    waar('RD: elke dag het stye', dae.every(d => d.stye && Object.keys(d.stye).length))
    is('RD: Dag 2 lees ook Kolossense 2:7', dae[1].lees, ['Habakuk 1:2–3', 'Habakuk 3:17–18', 'Kolossense 2:7'])
    waar('RD: elke verwysing maak die Bybel oop', dae.every(d => d.lees?.length && d.lees.every(r => ontleedSkrif(r))))
    waar('RD: geen bible.com-skakel in die lêers nie', !JSON.stringify([ix, dae]).includes('bible.com'))
    const kurs = (n, i) => paragrawe(dae[n].inhoud, null, dae[n].stye, dae[n].kursief)[i].stukke.filter(x => x.kursief).map(x => x.teks)
    is('RD Dag 1: kursief "in"', kurs(0, 7), ['in'])
    is('RD Dag 1: kursief "vir" en "in"', kurs(0, 8), ['vir', 'in'])
    is('RD Dag 2: kursief "nogtans"', kurs(1, 11), ['nogtans'])
    is('RD Dag 6: kursief "in"', kurs(5, 13), ['in'])
    waar('RD: enkel reëlbreuke bly in die teks', dae.some(d => /[^\n]\n[^\n]/.test(d.inhoud)))
    is('RD Dag 1: 16 paragrawe', paragrawe(dae[0].inhoud).length, 16)
  }

  const ekstra = [...lêers].filter(n => !verwag.has(n))
  is('geen vreemde lêers in public/leesplanne/', ekstra, [])
}

/* BID NOU lees die app se eie gebede — al 100, uniek, in volgorde. */
const gebede = JSON.parse(readFileSync(new URL('../../public/gebede.json', import.meta.url), 'utf8'))
const bid = gebedeAsPlan(gebede)
is('BID NOU: 100 dae', bid.dae.length, 100)
is('BID NOU: 1..100', bid.indeks.map(d => d.dag), Array.from({ length: 100 }, (_, i) => i + 1))
is('BID NOU: unieke titels', new Set(bid.indeks.map(d => d.titel)).size, 100)
is('BID NOU: unieke gebede', new Set(bid.dae.map(d => d.gebed)).size, 100)
const gl = t => t.replace(/[’‘`]/g, "'")
waar('BID NOU: geen gebed begin met sy titel nie', bid.dae.every((d, i) => !gl(d.gebed).startsWith(gl(bid.indeks[i].titel))))
waar('BID NOU: elke gebed begin met "Hemelse Vader", "Vader" of "Here"', bid.dae.every(d => /^(Hemelse Vader|Vader|Here|Liewe|Jesus|God|Heilige)/.test(d.gebed)) || console.log(bid.dae.filter(d => !/^(Hemelse Vader|Vader|Here|Liewe|Jesus|God|Heilige)/.test(d.gebed)).map(d => d.dag + ': ' + d.gebed.slice(0, 40))))
waar('BID NOU: geen gebed begin met \'n punt nie', bid.dae.every(d => !/^[.\s]/.test(d.gebed)))
is('BID NOU: totaal in die katalogus', kryPlan('bid-nou').total, bid.dae.length)

console.log(`\n${reg} reg, ${val} vals`)
process.exit(val ? 1 : 0)
