// node src/data/hoopRadioMeng.toets.mjs
//
// Die musiekmengsel (Dewald, 29 Desember 2026): "twee van my eie Afrikaanse
// liedjies, dan een van JesusPOD" — en die musiektye. Die eerste eis is die
// belangrikste: met die skakelaar AF is die radio greep vir greep die oue.
import { dagRooster, saDag, musiekTydNou, skoonInstellings, verdeel, mengSiklus, MENGE, weekRooster } from './hoopRadio.js'

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d !== undefined ? JSON.stringify(d).slice(0, 300) : '') } }
const u = n => `https://firebasestorage.googleapis.com/v0/b/x/o/audio%2F${n}.mp3`
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

function bou(seed, { L = 24, G = 30, T = 44, gebede = 6, style = false, gasStyl = false, programme = true } = {}) {
  const r = rng(seed), it = []
  const STY = ['aanbidding', 'kontemporer', 'country', 'opgewek', 'rustig', 'instrumentaal']
  for (let i = 0; i < L; i++) it.push({ id: 'l' + i, soort: 'liedjie', naam: 'L' + i, url: u('l' + i), duur: 150 + Math.floor(r() * 150), ...(style ? { styl: STY[i % 6] } : {}) })
  const rg = rng(seed + 1000)   // 'n EIE generator: die gasmusiek mag nie die ander lengtes skuif nie
  for (let i = 0; i < G; i++) it.push({ id: 'z' + i, soort: 'gasLiedjie', naam: 'Z' + i, url: u('z' + i), duur: 180 + Math.floor(rg() * 120), ...(gasStyl ? { styl: STY[i % 6] } : {}) })
  for (let i = 0; i < 13; i++) it.push({ id: 'k' + i, soort: 'klank', naam: 'K' + i, url: u('k' + i), duur: 4 })
  for (let i = 0; i < T; i++) it.push({ id: 't' + i, soort: 'tiktok', naam: 'T' + i, url: u('t' + i), duur: 60 + Math.floor(r() * 100) })
  for (let i = 0; i < gebede; i++) it.push({ id: 'g' + i, soort: 'gebed', naam: 'G' + i, url: u('g' + i), duur: 90 })
  it.push({ id: 'j', soort: 'jingle', naam: 'J', url: u('j'), duur: 12 }, { id: 'i', soort: 'tiktokIntro', naam: 'I', url: u('i'), duur: 4 }, { id: 'dhi', soort: 'dhIntro', naam: 'DHI', url: u('dhi'), duur: 8 })
  if (programme) {
    for (const s of ['gebedSondag', 'gebedMaandag', 'gebedNaweek', 'gebedMaand']) it.push({ id: s, soort: s, naam: s, url: u(s), duur: 200 })
    for (let i = 0; i < 4; i++) it.push({ id: 'p' + i, soort: 'programdeel', naam: 'P' + i, program: 'Tema A', volgorde: i + 1, url: u('p' + i), duur: 400 })
  }
  return it
}
const dagVan = d => saDag(Date.parse(d + 'T10:00:00Z'))
const met = (it, dag) => it.concat([{ id: 'dh_x', soort: 'daaglikseHoop', naam: 'DH', url: u('dh'), duur: 300, dag }])
const sleutel = lys => lys.map(e => `${e.begin}|${e.item.rol}|${e.item.id}`).join('\n')
const DATUMS = ['2027-01-01', '2027-01-03', '2027-01-04', '2027-01-08', '2027-01-09', '2027-08-01', '2026-12-29']

// ── 1. Skakelaar af (of geen gasmusiek): die ou radio, greep vir greep ──
for (const d of DATUMS) {
  const dag = dagVan(d)
  for (const N of [1, 2, 3, 7]) {
    const ins = { liedjiesTussen: N, programTyd: '15:00' }
    const oud = sleutel(dagRooster(met(bou(5, { G: 0 }), dag), ins, dag))
    eis(`${d} N=${N}: gasmusiek opgelaai, skakelaar AF → dieselfde`, sleutel(dagRooster(met(bou(5), dag), { ...ins, jesusPod: false }, dag)) === oud)
    eis(`${d} N=${N}: skakelaar AAN, geen gasmusiek → dieselfde`, sleutel(dagRooster(met(bou(5, { G: 0 }), dag), { ...ins, jesusPod: true }, dag)) === oud)
    eis(`${d} N=${N}: skakelaar AAN, 'Net my musiek' → dieselfde`, sleutel(dagRooster(met(bou(5), dag), { ...ins, jesusPod: true, musiekMeng: 'eie' }, dag)) === oud)
    eis(`${d} N=${N}: skakelaar AAN, geen eie musiek → geen gasmusiek nie`, !dagRooster(met(bou(5, { L: 0 }), dag), { ...ins, jesusPod: true }, dag).some(e => e.item.soort === 'gasLiedjie'))
  }
}

// ── 2. Die patroon oor die HELE dag, deur elke program heen ──
const bronne = lys => lys.filter(e => e.item.rol === 'liedjie').map(e => (e.item.soort === 'gasLiedjie' ? 'G' : 'E'))
for (const meng of ['2:1', '1:1']) {
  const pat = MENGE[meng].map(b => (b === 'gas' ? 'G' : 'E'))
  for (const d of DATUMS) {
    const dag = dagVan(d)
    for (let N = 1; N <= 10; N++) {
      const lys = dagRooster(met(bou(11 + N), dag), { liedjiesTussen: N, programTyd: '15:00', jesusPod: true, musiekMeng: meng }, dag)
      const b = bronne(lys)
      const fout = b.findIndex((x, i) => x !== pat[i % pat.length])
      eis(`${meng} ${d} N=${N}: elke liedjie volg die patroon, ook ná programme`, fout < 0, { fout, stuk: b.slice(Math.max(0, fout - 4), fout + 4).join('') })
      if (meng === '2:1') {
        const twaalf = b.slice(0, 12)
        eis(`2:1 ${d} N=${N}: 12 liedjies = 8 eie + 4 gas`, twaalf.filter(x => x === 'E').length === 8 && twaalf.filter(x => x === 'G').length === 4)
      }
      // Die eerste item van die dag is een van Dewald se eie liedjies.
      eis(`${meng} ${d} N=${N}: die dag begin met 'n eie liedjie`, lys[0].item.soort === 'liedjie')
      // Boodskappe volg hulle EIE teller: presies N liedjies tussen gewone boodskappe.
      let tel = 0, reg = true
      for (const e of lys) {
        if (e.item.rol === 'liedjie') tel++
        else if (e.item.rol === 'boodskap') { if (tel !== N) reg = false; tel = 0 }
        else if (['program', 'daagliks', 'weekgebed'].includes(e.item.rol)) tel = 0
      }
      eis(`${meng} ${d} N=${N}: boodskap ná presies N liedjies`, reg)
    }
  }
}

// Dewald se eie voorbeeld, N = 2: My1 My2 B JP1 My3 B My4 JP2 B
{
  const dag = dagVan('2027-01-06')
  const lys = dagRooster(bou(3, { programme: false }), { liedjiesTussen: 2, jesusPod: true, dhTye: [] }, dag)
  const reeks = lys.filter(e => ['liedjie', 'boodskap'].includes(e.item.rol)).slice(0, 9).map(e => e.item.rol === 'boodskap' ? 'B' : (e.item.soort === 'gasLiedjie' ? 'G' : 'E')).join(' ')
  eis('N=2: E E B G E B E G B', reeks === 'E E B G E B E G B', reeks)
  const lys3 = dagRooster(bou(3, { programme: false }), { liedjiesTussen: 3, jesusPod: true, dhTye: [] }, dag)
  const r3 = lys3.filter(e => ['liedjie', 'boodskap'].includes(e.item.rol)).slice(0, 8).map(e => e.item.rol === 'boodskap' ? 'B' : (e.item.soort === 'gasLiedjie' ? 'G' : 'E')).join(' ')
  eis('N=3: E E G B E E G B', r3 === 'E E G B E E G B', r3)
}

// ── 3. Elke sak apart: alles een keer voor 'n herhaling, nooit twee agter mekaar ──
for (const [L, G] of [[24, 30], [5, 3], [2, 1], [1, 4], [40, 2]]) {
  const dag = dagVan('2027-01-05')
  const lys = dagRooster(bou(9, { L, G }), { liedjiesTussen: 2, jesusPod: true }, dag)
  for (const [soort, n] of [['liedjie', L], ['gasLiedjie', G]]) {
    const ids = lys.filter(e => e.item.rol === 'liedjie' && e.item.soort === soort).map(e => e.item.id)
    let ok = true, agter = false
    for (let i = 0; i + n <= ids.length; i += n) if (new Set(ids.slice(i, i + n)).size !== n) ok = false
    for (let i = 1; i < ids.length; i++) if (n > 1 && ids[i] === ids[i - 1]) agter = true
    eis(`L=${L} G=${G} ${soort}: elke sak volledig voor 'n herhaling`, ok)
    eis(`L=${L} G=${G} ${soort}: nooit twee keer agter mekaar`, !agter)
  }
  // Twee fone, die lys in 'n ander volgorde: dieselfde rooster.
  const om = bou(9, { L, G }).reverse()
  eis(`L=${L} G=${G}: elke foon dieselfde`, sleutel(dagRooster(om, { liedjiesTussen: 2, jesusPod: true }, dag)) === sleutel(lys))
}

// ── 4. Die musiektye ──
const sa = s => Date.parse(s + '+02:00')
const titel = s => (musiekTydNou(sa(s)) || {}).titel || null
eis('Vrydag 15:00 → country', titel('2027-01-08T15:00:00') === 'Christian Country')
eis('Vrydag 17:59 → country', titel('2027-01-08T17:59:00') === 'Christian Country')
eis('Vrydag 18:00 → niks', titel('2027-01-08T18:00:00') === null)
eis('Donderdag 15:30 → niks', titel('2027-01-07T15:30:00') === null)
eis('Saterdag 08:00 → kontemporêr', titel('2027-01-09T08:00:00') === 'Kontemporêr Christelik')
eis('Saterdag 10:30 → niks', titel('2027-01-09T10:30:00') === null)
eis('Sondag 07:00 → aanbidding', titel('2027-01-10T07:00:00') === 'Lofprysing en aanbidding')
eis('Sondag 06:59 → rustig (van Saterdagaand)', titel('2027-01-10T04:59:00') === 'Rustige aanbidding')
eis('Sondag 05:00 → niks', titel('2027-01-10T05:00:00') === null)
eis('Dinsdag 22:00 → rustig', titel('2027-01-05T22:00:00') === 'Rustige aanbidding')
eis('Woensdag 02:00 → rustig (oor middernag)', titel('2027-01-06T02:00:00') === 'Rustige aanbidding')
eis('Dinsdag 21:59 → niks', titel('2027-01-05T21:59:00') === null)

{
  // Met style op die liedjies: in die venster kom die regte styl eerste, maar
  // die BRON-patroon bly en elke sak bly volledig.
  const dag = dagVan('2027-01-08') // Vrydag
  const lys = dagRooster(bou(21, { style: true, gasStyl: true, programme: false }), { liedjiesTussen: 2, jesusPod: true, dhTye: [] }, dag)
  const liedjies = lys.filter(e => e.item.rol === 'liedjie')
  const van = (a, b) => liedjies.filter(e => e.begin >= sa('2027-01-08T' + a) && e.begin < sa('2027-01-08T' + b))
  const country = van('15:00:00', '18:00:00')
  // 4 van 24 eie en 5 van 30 gas is country; sodra hulle op is, speel die res.
  const eerste = country.slice(0, 6)
  eis('Vrydag 15:00: die eerste liedjies in die venster is country', eerste.filter(e => e.item.styl === 'country').length >= 5, eerste.map(e => e.item.styl))
  const nag = van('22:10:00', '23:59:59').slice(0, 4)   // die liedjie om 22:00 is dalk voor 22:00 gekies
  eis('ná 22:00: rustig/instrumentaal eerste', nag.every(e => ['rustig', 'instrumentaal'].includes(e.item.styl)), nag.map(e => e.item.styl))
  const b = bronne(lys)
  eis('style breek nie die 2:1-patroon nie', b.every((x, i) => x === ['E', 'E', 'G'][i % 3]))
  for (const soort of ['liedjie', 'gasLiedjie']) {
    const n = soort === 'liedjie' ? 24 : 30
    const ids = liedjies.filter(e => e.item.soort === soort).map(e => e.item.id)
    let ok = true
    for (let i = 0; i + n <= ids.length; i += n) if (new Set(ids.slice(i, i + n)).size !== n) ok = false
    eis(`style: ${soort} se sak bly volledig voor 'n herhaling`, ok)
    eis(`style: ${soort} nooit twee keer agter mekaar`, ids.every((id, i) => i === 0 || id !== ids[i - 1]))
  }
  // Buite 'n venster: 'n liedjie se styl verander niks aan sy beurt nie.
  const sonder = dagRooster(bou(21, { style: false, gasStyl: false, programme: false }), { liedjiesTussen: 2, jesusPod: true, dhTye: [] }, dagVan('2027-01-07'))
  const metS = dagRooster(bou(21, { style: true, gasStyl: true, programme: false }), { liedjiesTussen: 2, jesusPod: true, dhTye: [] }, dagVan('2027-01-07'))
  // Tot 05:00 is dit nog Woensdagnag se rustige tyd — daar MOET dit verskil.
  const n5 = sa('2027-01-07T05:00:00')
  eis('Donderdag voor 05:00: die nag se style geld', sleutel(sonder.filter(e => e.begin < n5)) !== sleutel(metS.filter(e => e.begin < n5)))
  const g = e => `${e.item.rol}|${e.item.soort}`
  eis('Donderdag: style skuif nooit die bron of die rol nie', sonder.map(g).join() === metS.map(g).join())
}

// ── 5. Die instellings ──
eis('verstek: af, 2:1', skoonInstellings({}).jesusPod === false && skoonInstellings({}).musiekMeng === '2:1')
eis("'true' tel nie as aan nie", skoonInstellings({ jesusPod: 'true' }).jesusPod === false)
eis('onbekende verhouding → 2:1', skoonInstellings({ musiekMeng: '5:1' }).musiekMeng === '2:1')
eis('1:1 bly', skoonInstellings({ musiekMeng: '1:1' }).musiekMeng === '1:1')
eis('liedjiesTussen word nie geraak nie', skoonInstellings({ liedjiesTussen: 4, jesusPod: true }).liedjiesTussen === 4)
eis('mengSiklus af sonder gasmusiek', mengSiklus(skoonInstellings({ jesusPod: true }), verdeel(bou(1, { G: 0 }))) === null)

// ── 6. Die weekrooster ──
{
  const nou = Date.parse('2027-07-29T08:00:00+02:00')   // 'n Donderdag; 1 Augustus is 'n Sondag
  const it = bou(4)
  const sonder = weekRooster(it, { programTyd: '15:00' }, nou)
  eis('sewe dae, van vandag af', sonder.length === 7 && sonder[0].datum === '2027-07-29' && sonder[0].weekdag === 4)
  eis('vandag sonder boodskap: geen Daaglikse Hoop belowe nie', !sonder[0].rye.some(r => r.titel.includes('Daaglikse Hoop')))
  eis('môre: drie keer Daaglikse Hoop', sonder[1].rye.filter(r => r.titel.includes('Daaglikse Hoop')).length === 3)
  const metNota = weekRooster(met(it, saDag(nou)), { programTyd: '15:00' }, nou)
  eis('vandag met boodskap: drie keer, met sy naam', metNota[0].rye.filter(r => r.titel === 'Vandag se Daaglikse Hoop · DH').length === 3)
  const vry = sonder[1]
  eis('Vrydag: naweekgebed drie keer + country', vry.rye.filter(r => r.titel === 'Gebed vir die naweek').length === 3 && vry.rye.some(r => r.titel === 'Christian Country' && r.soort === 'musiek'))
  eis('Vrydag 15:00: die gebed staan voor die musiektyd', vry.rye.findIndex(r => r.titel === 'Gebed vir die naweek' && r.tyd === '15:00') < vry.rye.findIndex(r => r.titel === 'Christian Country'))
  const son = sonder[3]
  eis('1 Augustus (Sondag): ses vaste gebede, maand eerste', son.datum === '2027-08-01' && son.rye.filter(r => r.titel.startsWith('Gebed vir die')).length === 6
    && son.rye.filter(r => r.tyd === '09:00').map(r => r.titel).join('|') === 'Gebed vir die maand|Gebed vir die week')
  eis('elke dag het die tema om 15:00', sonder.every(d => d.rye.some(r => r.tyd === '15:00' && r.titel.startsWith('Tema · '))))
  eis('geen tema-tyd: geen tema', !weekRooster(it, {}, nou).some(d => d.rye.some(r => r.titel.startsWith('Tema'))))
  eis('elke dag het die nag se rustige tyd', sonder.every(d => d.rye.some(r => r.tyd === '22:00' && r.soort === 'musiek')))
  eis('rye in tydsorde', sonder.every(d => d.rye.every((r, i) => i === 0 || d.rye[i - 1].tyd <= r.tyd)))
}

console.log(`\n${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
