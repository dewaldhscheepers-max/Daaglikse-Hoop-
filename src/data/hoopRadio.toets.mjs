// node src/data/hoopRadio.toets.mjs
import { verdeel, nuweStaat, volgende, skoonInstellings, programNou, programLengte, SOORTE, temas, temaVirDag, programmeVanDag } from './hoopRadio.js'

let goed = 0, sleg = 0
const eis = (n, j) => { if (j) goed++; else { sleg++; console.log('✗', n) } }

const maak = (soort, n) => Array.from({ length: n }, (_, i) => ({ id: `${soort}${i}`, soort, naam: `${soort} ${i}`, url: `https://x/${soort}${i}.mp3` }))
// Dewald se versameling: 24 liedjies, 13 klanke, 44 TikToks, 1 jingle, 1 TikTok-intro
const ALLES = [...maak('liedjie', 24), ...maak('klank', 13), ...maak('tiktok', 44), ...maak('jingle', 1), ...maak('tiktokIntro', 1)]

function speel(items, n, ins = {}, programme = [], nou = 0, saad = 7) {
  const v = verdeel(items)
  let staat = nuweStaat(saad)
  const uit = []
  for (let i = 0; i < n; i++) {
    const r = volgende(staat, v, ins, programme, nou)
    if (!r.item) break
    uit.push(r.item); staat = r.staat
  }
  return uit
}
const rolle = lys => lys.map(x => x.rol)

// ── Die volgorde ──
{
  const s = speel(ALLES, 60)
  eis('begin met \'n liedjie, NIE die jingle nie (3 Des 2026)', s[0].rol === 'liedjie')
  // Dewald: L → K → L → K → intro → boodskap → JINGLE → L (jingle ná elke boodskap)
  eis('Dewald se volgorde presies', rolle(s.slice(0, 8)).join(',') === 'liedjie,klank,liedjie,klank,intro,boodskap,jingle,liedjie')
  eis('intro is die TikTok-intro', s[4].soort === 'tiktokIntro' && s[5].soort === 'tiktok')
  eis('ná ELKE boodskap die jingle (verstek)', s.every((x, i) => x.rol !== 'boodskap' || !s[i + 1] || s[i + 1].rol === 'jingle'))
  // Tussen elke twee "hoof"-items (liedjie/boodskap) staan 'n klank (of die jingle)
  let oorgangSonderKlank = 0
  for (let i = 1; i < s.length; i++) {
    const vorige = s[i - 1].rol, hierdie = s[i].rol
    if ((vorige === 'liedjie' || vorige === 'boodskap') && (hierdie === 'liedjie' || hierdie === 'intro' || hierdie === 'boodskap')) oorgangSonderKlank++
  }
  eis('by ELKE oorgang \'n radioklank', oorgangSonderKlank === 0)
  eis('intro staan ALTYD direk voor \'n TikTok', s.every((x, i) => x.rol !== 'intro' || (s[i + 1] && s[i + 1].soort === 'tiktok')))
}

// ── Elke liedjie een keer voordat een weer speel; nooit twee agter mekaar ──
{
  const s = speel(ALLES, 900)
  const l = s.filter(x => x.rol === 'liedjie').map(x => x.id)
  const eerste24 = new Set(l.slice(0, 24))
  eis('die eerste 24 liedjies is al 24 verskillend', eerste24.size === 24)
  eis('nooit dieselfde liedjie twee keer agter mekaar (oor die sak se naat)', l.every((id, i) => i === 0 || id !== l[i - 1]))
  const k = s.filter(x => x.rol === 'klank').map(x => x.id)
  eis('al 13 klanke voordat een herhaal', new Set(k.slice(0, 13)).size === 13)
  eis('nooit dieselfde klank twee keer agter mekaar', k.every((id, i) => i === 0 || id !== k[i - 1]))
  const b = s.filter(x => x.rol === 'boodskap').map(x => x.id)
  eis('boodskappe herhaal nie voordat almal gespeel het', new Set(b.slice(0, Math.min(44, b.length))).size === Math.min(44, b.length))
}

// ── Hoeveel liedjies tussen boodskappe ──
for (const n of [1, 2, 3, 5]) {
  const s = speel(ALLES, 200, { liedjiesTussen: n })
  // tel liedjies tussen boodskappe
  const gapings = []; let tel = 0
  for (const x of s) { if (x.rol === 'liedjie') tel++; if (x.rol === 'boodskap') { gapings.push(tel); tel = 0 } }
  eis(`liedjiesTussen=${n}: altyd ${n} liedjies voor elke boodskap`, gapings.length > 3 && gapings.every(g => g === n))
}

// ── Die jingle ──
// Dewald, 4 Desember 2026: ná ELKE TikTok-boodskap die jingle, nooit die klank;
// ná 'n gebed die admin se getal (elke soveelste gebed, 0 = nooit).
{
  const s = speel(ALLES, 300, { liedjiesTussen: 2, jingleElke: 3 })
  const tt = s.map((x, i) => [x, i]).filter(([x]) => x.soort === 'tiktok')
  eis('ná elke TikTok die jingle, ook met jingleElke=3', tt.length > 5 && tt.every(([, i]) => !s[i + 1] || s[i + 1].rol === 'jingle'))
  eis('nooit by inskakel', s[0].rol !== 'jingle')
  eis('die jingle vervang die klank: daarna DIREK \'n liedjie', s.every((x, i) => x.rol !== 'jingle' || !s[i + 1] || s[i + 1].rol === 'liedjie'))
  const s0 = speel(ALLES, 300, { jingleElke: 0 })
  eis('jingleElke=0 raak TikToks NIE: steeds die jingle', s0.filter(x => x.soort === 'tiktok').length === s0.filter(x => x.rol === 'jingle').length || s0[s0.length - 1].soort === 'tiktok')
}
{
  const gb = [...maak('liedjie', 6), ...maak('klank', 4), ...maak('gebed', 6), ...maak('jingle', 1)]
  const s = speel(gb, 400, { liedjiesTussen: 1, jingleElke: 3 })
  const g = s.map((x, i) => [x, i]).filter(([x]) => x.soort === 'gebed')
  const met = g.filter(([, i]) => s[i + 1] && s[i + 1].rol === 'jingle').length
  eis('gebede: jingle net ná elke 3de gebed', g.length > 9 && g.every(([, i], k) => !s[i + 1] || (s[i + 1].rol === 'jingle') === ((k + 1) % 3 === 0)), { met, g: g.length })
  const s0 = speel(gb, 200, { liedjiesTussen: 1, jingleElke: 0 })
  eis('gebede: jingleElke=0 → nooit', !s0.some(x => x.rol === 'jingle'))
}

// ── 'n Program wat op die lug kom net ná 'n TikTok: die jingle speel steeds, dan DIREK die program ──
{
  const v = verdeel(ALLES)
  const p0 = { id: 'P@1', titel: 'Seer', begin: 1000, vanVoor: true, dele: [{ url: 'https://firebasestorage.googleapis.com/v0/b/x/o/audio%2Fp.mp3', naam: '1', duur: 60 }] }
  let st = nuweStaat(5), uit = [], tt = -1
  for (let k = 0; k < 400 && tt < 0; k++) { const r = volgende(st, v, {}, [], 0); st = r.staat; uit.push(r.item); if (r.item.soort === 'tiktok') tt = k }
  const na = []
  for (let k = 0; k < 3; k++) { const r = volgende(st, v, {}, [p0], 5000); st = r.staat; na.push(r.item.rol) }
  eis('TikTok → jingle → program (die jingle val nie weg nie, geen klank tussenin)', tt >= 0 && na.join() === 'jingle,program,klank', na)
}

// ── Gebede: geen TikTok-intro nie ──
{
  const items = [...maak('liedjie', 5), ...maak('klank', 3), ...maak('gebed', 4), ...maak('tiktokIntro', 1)]
  const s = speel(items, 80)
  eis('gebed sonder intro', s.filter(x => x.rol === 'intro').length === 0 && s.some(x => x.soort === 'gebed'))
  eis('geen jingle = begin met \'n liedjie', s[0].rol === 'liedjie')
  const gemeng = speel([...items, ...maak('tiktok', 4)], 200)
  eis('TikToks EN gebede meng saam', gemeng.some(x => x.soort === 'gebed') && gemeng.some(x => x.soort === 'tiktok'))
  eis('intro net voor TikToks, nooit voor gebede', gemeng.every((x, i) => x.rol !== 'intro' || gemeng[i + 1].soort === 'tiktok'))
}

// ── Randgevalle ──
{
  eis('niks opgelaai: niks speel', speel([], 5).length === 0)
  eis('net liedjies, geen klanke: liedjies speel steeds', speel(maak('liedjie', 3), 10).length === 10 && speel(maak('liedjie', 3), 10).every(x => x.rol === 'liedjie'))
  const netBoodskap = speel([...maak('tiktok', 3), ...maak('klank', 2)], 12)
  eis('net boodskappe, geen musiek: boodskappe met klanke tussenin', netBoodskap.length === 12 && netBoodskap.filter(x => x.rol === 'boodskap').length >= 5)
  eis('een liedjie: speel aanhou', speel(maak('liedjie', 1), 5).length === 5)
  const vreemd = speel([{ id: 'a', soort: 'iets', url: 'x' }, { id: 'b', soort: 'liedjie' }, ...maak('liedjie', 2)], 4)
  eis('vreemde soort of sonder url word geïgnoreer', vreemd.every(x => x.id !== 'a' && x.id !== 'b'))
  // dieselfde saad, dieselfde volgorde; ander saad, ander volgorde
  eis('vaste saad = vaste volgorde', speel(ALLES, 40, {}, [], 0, 5).map(x => x.id).join() === speel(ALLES, 40, {}, [], 0, 5).map(x => x.id).join())
  eis('ander saad = ander volgorde', speel(ALLES, 40, {}, [], 0, 5).map(x => x.id).join() !== speel(ALLES, 40, {}, [], 0, 6).map(x => x.id).join())
  // 'n item wat intussen uitgevee is, val uit
  const v = verdeel(ALLES); let st = nuweStaat(3)
  let r = volgende(st, v); r = volgende(r.staat, v)
  const sonder = verdeel(ALLES.filter(x => !r.staat.tou.some(t => t.id === x.id)))
  const r2 = volgende(r.staat, sonder)
  eis('uitgeveede item speel nie', !r2.item || !!sonder.perId[r2.item.id])
  eis('volgende verander nie die ou staat nie', JSON.stringify(st) === JSON.stringify(nuweStaat(3)))
}

// ── Instellings ──
eis('verstek', JSON.stringify(skoonInstellings()) === JSON.stringify({ liedjiesTussen: 2, jingleElke: 1, programTyd: '', dhTye: ['07:00', '12:30', '20:00'], gebedTye: ['09:00', '15:00', '18:00'], jesusPod: false, musiekMeng: '2:1', eksterne: false }))
eis('afgekap', JSON.stringify(skoonInstellings({ liedjiesTussen: 99, jingleElke: -4 })) === JSON.stringify({ liedjiesTussen: 10, jingleElke: 0, programTyd: '', dhTye: ['07:00', '12:30', '20:00'], gebedTye: ['09:00', '15:00', '18:00'], jesusPod: false, musiekMeng: '2:1', eksterne: false }))
eis('gemors = verstek', skoonInstellings({ liedjiesTussen: 'baie' }).liedjiesTussen === 2)
eis('dertien soorte (die vier gebede vir die week, naweek en maand, en die gasmusiek)', SOORTE.length === 13 && SOORTE.includes('gasLiedjie') && SOORTE.includes('programdeel') && SOORTE.includes('dhIntro') && ['gebedSondag', 'gebedMaandag', 'gebedNaweek', 'gebedMaand'].every(s => SOORTE.includes(s)))
eis('dhTye: gesorteer, uniek, gemors uit', JSON.stringify(skoonInstellings({ dhTye: ['20:00', '07:00', '07:00', '25:00', 'nee', ''] }).dhTye) === '["07:00","20:00"]')
eis('dhTye: leë lys is \'n keuse (af)', skoonInstellings({ dhTye: [] }).dhTye.length === 0)
eis('dhTye: hoogstens ses', skoonInstellings({ dhTye: ['01:00','02:00','03:00','04:00','05:00','06:00','07:00','08:00'] }).dhTye.length === 6)

// ── Programme ──
{
  const begin = Date.parse('2026-12-10T14:00:00Z')
  const prog = { id: 'p1', titel: 'Wanneer mense jou seermaak', begin, dele: [
    { naam: 'Deel 1', url: 'https://x/d1.mp3', duur: 600 },
    { naam: 'Deel 2', url: 'https://x/d2.mp3', duur: 600 },
    { naam: 'Deel 3', url: 'https://x/d3.mp3', duur: 600 },
  ] }
  eis('lengte = som van dele', programLengte(prog) === 1800)
  eis('voor die tyd: geen program', programNou([prog], begin - 1000) === null)
  eis('ná die einde: geen program', programNou([prog], begin + 1800 * 1000) === null)
  const m = programNou([prog], begin + 700 * 1000)
  eis('middel-in: deel 2 op sekonde 100', m && m.deel === 1 && m.sekonde === 100)
  const onbekend = { ...prog, dele: prog.dele.map(d => ({ ...d, duur: 0 })) }
  eis('lengtes onbekend: begin by deel 1', programNou([onbekend], begin + 700 * 1000).deel === 0)
  eis('program sonder dele: niks', programNou([{ id: 'x', begin, dele: [] }], begin) === null)

  // Inskakel middel-in: die program eerste, op die regte deel en sekonde, dan die gewone rondte
  const s = speel(ALLES, 12, {}, [prog], begin + 700 * 1000)
  eis('inskakel tydens program: deel 2 eerste', s[0].rol === 'program' && s[0].naam === 'Deel 2' && s[0].beginBy === 100)
  eis('dan deel 3 in volgorde', s[1].rol === 'program' && s[1].naam === 'Deel 3' && s[1].beginBy === 0)
  eis('ná die program: klank, dan musiek', s[2].rol === 'klank' && s[3].rol === 'liedjie')
  eis('die program speel net een keer', s.filter(x => x.rol === 'program').length === 2)

  // Al aan die luister wanneer die program begin: klaar met die huidige item, klank, dan al die dele
  const v = verdeel(ALLES); let st = nuweStaat(9); const uit = []
  for (let i = 0; i < 3; i++) { const r = volgende(st, v, {}, [prog], begin - 60000); uit.push(r.item); st = r.staat }
  // die tou leegmaak tot by die volgende segment
  while (st.tou.length) { const r = volgende(st, v, {}, [prog], begin - 60000); uit.push(r.item); st = r.staat }
  const daarna = []
  for (let i = 0; i < 6; i++) { const r = volgende(st, v, {}, [prog], begin + 5000); daarna.push(r.item); st = r.staat }
  eis('program begin: klank, dan deel 1, 2, 3 in volgorde', daarna[0].rol === 'klank' && daarna.slice(1, 4).map(x => x.naam).join() === 'Deel 1,Deel 2,Deel 3')
  eis('dan hervat die gewone rondte', daarna[4].rol === 'klank' && daarna[5].rol === 'liedjie')
}

// ── Die stemnota-temas ──
eis('programTyd 15:00', skoonInstellings({ programTyd: '15:00' }).programTyd === '15:00')
eis('programTyd met spasies', skoonInstellings({ programTyd: ' 07:05 ' }).programTyd === '07:05')
eis('programTyd gemors = af', skoonInstellings({ programTyd: '25:00' }).programTyd === '' && skoonInstellings({ programTyd: '3pm' }).programTyd === '')
{
  const u = n => `https://firebasestorage.googleapis.com/v0/b/x/o/audio%2F${n}.mp3`
  const deel = (id, program, volgorde, duur = 180) => ({ id, soort: 'programdeel', program, volgorde, naam: id, url: u(id), duur })
  const items = [
    deel('s3', 'Seer', 3), deel('s1', 'Seer', 1), deel('s2', 'Seer', 2),
    deel('v1', 'Vrede', 1), deel('h1', 'Hoop', 1), deel('h2', 'Hoop', 2),
    { id: 'l1', soort: 'liedjie', naam: 'L', url: u('l1') },
    { id: 'k1', soort: 'klank', naam: 'K', url: u('k1') },
    deel('leeg', '', 1),
  ]
  const t = temas(items)
  eis('drie temas', t.length === 3)
  eis('dele in volgorde', t.find(x => x.naam === 'Seer').dele.map(d => d.id).join() === 's1,s2,s3')
  eis('naamlose deel tel nie', !t.some(x => x.dele.some(d => d.id === 'leeg')))
  eis('programdeel is nie musiek nie', !verdeel(items).liedjie.includes('s1') && !verdeel(items).boodskap.includes('s1') && !('programdeel' in verdeel(items)))
  // elke tema een keer per siklus, nooit twee dae agter mekaar
  for (const n of [2, 3, 5, 8]) {
    let ok = true, opeen = false
    for (let k = 0; k < 40; k++) {
      const s = new Set(); for (let i = 0; i < n; i++) s.add(temaVirDag(n, k * n + i))
      if (s.size !== n) ok = false
    }
    for (let d = 1; d < 400; d++) if (temaVirDag(n, d) === temaVirDag(n, d - 1)) opeen = true
    eis(`n=${n}: elke tema een keer per siklus`, ok)
    eis(`n=${n}: nooit twee dae dieselfde`, !opeen)
  }
  eis('een tema: elke dag', temaVirDag(1, 9) === 0 && temaVirDag(0, 9) === -1)
  // 3 Des 2026 15:05 SA = 13:05 UTC (die langste tema is 3 × 180s = 9 min)
  const nou = Date.UTC(2026, 11, 3, 13, 5)
  const pr = programmeVanDag(items, '15:00', nou)
  eis('gister en vandag', pr.length === 2)
  const vandag = pr[1]
  eis('begin om 15:00 SA', new Date(vandag.begin).toISOString() === '2026-12-03T13:00:00.000Z')
  const op = programNou(pr, nou)
  eis('op die lug om 15:05', op && op.program.id === vandag.id)
  eis('5 min in: die tweede deel, op sekonde 120', op && op.deel === 1 && op.sekonde === 120)
  eis('ná die laaste deel is dit verby', programNou(pr, Date.UTC(2026, 11, 3, 13, 30)) === null)
  eis('geen tyd = geen program', programmeVanDag(items, '', nou).length === 0)
  eis('geen temas = geen program', programmeVanDag([], '15:00', nou).length === 0)
  eis('voor 15:00 nie op die lug nie', programNou(programmeVanDag(items, '15:00', Date.UTC(2026, 11, 3, 12, 50)), Date.UTC(2026, 11, 3, 12, 50)) === null)
  eis('ander foon, selfde dag, selfde tema', programmeVanDag(items, '15:00', nou + 3600e3)[1].titel === vandag.titel)
  // die tou word gelos wanneer die program begin
  const v = verdeel(items.concat([{ id: 't1', soort: 'tiktok', naam: 'T', url: u('t1') }, { id: 'i', soort: 'tiktokIntro', naam: 'I', url: u('i') }]))
  let st = nuweStaat(5), r
  const voor = Date.UTC(2026, 11, 3, 12, 59)
  for (let i = 0; i < 4; i++) { r = volgende(st, v, { liedjiesTussen: 1 }, programmeVanDag(items, '15:00', voor), voor); st = r.staat }
  eis('daar wag nog items in die tou', st.tou.length > 0)
  const by = Date.UTC(2026, 11, 3, 13, 0, 30)
  r = volgende(st, v, { liedjiesTussen: 1 }, programmeVanDag(items, '15:00', by), by)
  eis('program begin dadelik ná die huidige item (klank eers)', r.item.rol === 'klank')
  r = volgende(r.staat, v, { liedjiesTussen: 1 }, programmeVanDag(items, '15:00', by), by)
  eis('dan die eerste deel', r.item.rol === 'program' && r.item.program === vandag.titel)
}

console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
