// node src/data/pdfAflaai.toets.mjs
import { magDruk, aflaaiSleutel, onthouAflaai, kryAflaai, vergeetAflaai, isAfgelaai, direkteWeergawe, bladSleutel, kryBladsy, onthouBladsy, isOntvang } from './pdfAflaai.js'

let goed = 0, sleg = 0
function eis(naam, ja) { if (ja) goed++; else { sleg++; console.log('✗', naam) } }

function berging() {
  const m = new Map()
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m }
}

// ── Wie mag druk ──
const gewoon = { id: 'b1', title: 'Gejaagdheid', pdfUrl: 'https://x/a.pdf' }
const inkleur = { id: 'k1', title: 'Hoppie', soort: 'inkleur', pdfUrl: 'https://x/k.pdf' }
const dae365 = { id: 'd1', title: '365 Dae', pdfUrl: 'https://x/f.pdf', pdfUrlA4: 'https://x/a4.pdf' }
eis('gewone e-boek druk nie', magDruk(gewoon, 'foon') === false)
eis('inkleurboek druk', magDruk(inkleur, 'foon') === true)
eis('inkleur in hoofletters druk', magDruk({ soort: ' INKLEUR ' }, 'foon') === true)
eis('365 foon druk nie', magDruk(dae365, 'foon') === false)
eis('365 A4 druk', magDruk(dae365, 'a4') === true)
eis('geen boek, foon: nee', magDruk(null, 'foon') === false)
eis('geen boek, a4: ja', magDruk(null, 'a4') === true)
eis('vreemde sleutel druk nie', magDruk(gewoon, 'iets') === false)

// ── Sleutels ──
eis('sleutel foon', aflaaiSleutel('b1', 'foon') === 'fb_pdf_b1_foon')
eis('sleutel a4', aflaaiSleutel('b1', 'a4') === 'fb_pdf_b1_a4')
eis('vreemde sleutel word foon', aflaaiSleutel('b1', 'x') === 'fb_pdf_b1_foon')

// ── Onthou ──
{
  const s = berging()
  eis('niks onthou: null', kryAflaai('b1', 'foon', s) === null)
  eis('niks onthou: nie afgelaai', isAfgelaai(gewoon, s) === false)
  onthouAflaai('b1', 'foon', { ok: true, gestoor: true, plek: 'Downloads', path: 'Download/a.pdf', directory: 'EXTERNAL_STORAGE', uri: 'file:///a', ekstra: 'nee' }, s)
  const r = kryAflaai('b1', 'foon', s)
  eis('onthou pad', r && r.path === 'Download/a.pdf' && r.directory === 'EXTERNAL_STORAGE')
  eis('onthou plek', r && r.plek === 'Downloads' && r.gestoor === true)
  eis('net witlys-velde', r && !('ekstra' in r) && !('ok' in r))
  eis('nou afgelaai', isAfgelaai(gewoon, s) === true)
  eis('ander weergawe nie', kryAflaai('b1', 'a4', s) === null)
  vergeetAflaai('b1', 'foon', s)
  eis('vergeet', kryAflaai('b1', 'foon', s) === null && isAfgelaai(gewoon, s) === false)
}
{
  const s = berging()
  onthouAflaai('b1', 'foon', { web: true, self: false }, s)
  eis('blaaier-aflaai sonder pad tel', !!kryAflaai('b1', 'foon', s) && isAfgelaai(gewoon, s))
  s.setItem('fb_pdf_b2_foon', JSON.stringify({ web: false, path: '', directory: '' }))
  eis('app-aflaai sonder pad tel nie', kryAflaai('b2', 'foon', s) === null)
  s.setItem('fb_pdf_b3_foon', '{stukkend')
  eis('stukkende JSON is null', kryAflaai('b3', 'foon', s) === null)
  s.setItem('fb_pdf_b4_foon', '"string"')
  eis('vreemde waarde is null', kryAflaai('b4', 'foon', s) === null)
  eis('geen id', kryAflaai('', 'foon', s) === null && isAfgelaai({ pdfUrl: 'x' }, s) === false)
  onthouAflaai('', 'foon', { web: true }, s)
  eis('geen id onthou niks', !s.m.has('fb_pdf__foon'))
}
{
  const gooi = { getItem() { throw new Error('x') }, setItem() { throw new Error('x') }, removeItem() { throw new Error('x') } }
  let ok = true
  try { onthouAflaai('b1', 'foon', { web: true }, gooi); vergeetAflaai('b1', 'foon', gooi) } catch { ok = false }
  eis('stukkende berging gooi nie', ok && kryAflaai('b1', 'foon', gooi) === null)
}
{
  const s = berging()
  onthouAflaai('b5', 'foon', { web: true }, s)
  eis('boek sonder PDF is nie afgelaai nie', isAfgelaai({ id: 'b5' }, s) === false)
}

// ── Die kaart se direkte "Maak oop" ──
{
  const s = berging()
  eis('niks afgelaai: geen direk', direkteWeergawe(gewoon, s) === null)
  onthouAflaai('b1', 'foon', { web: true }, s)
  eis('gewone boek afgelaai: direk foon', direkteWeergawe(gewoon, s) === 'foon')
  onthouAflaai('d1', 'foon', { web: true }, s)
  eis('365 net foon afgelaai: venster (A4 kan nog)', direkteWeergawe(dae365, s) === null)
  eis('365 is wel afgelaai', isAfgelaai(dae365, s) === true)
  onthouAflaai('d1', 'a4', { web: true }, s)
  eis('365 albei: venster kies', direkteWeergawe(dae365, s) === null)
  vergeetAflaai('d1', 'foon', s)
  eis('365 net A4: venster (foon kan nog)', direkteWeergawe(dae365, s) === null)
  eis('365 net A4 tel as afgelaai', isAfgelaai(dae365, s) === true)
  onthouAflaai('a1', 'a4', { web: true }, s)
  eis('net A4-boek: direk a4', direkteWeergawe({ id: 'a1', pdfUrlA4: 'x' }, s) === 'a4')
  onthouAflaai('k1', 'foon', { web: true }, s)
  eis('inkleur afgelaai: direk', direkteWeergawe(inkleur, s) === 'foon')
  eis('geen boek', direkteWeergawe(null, s) === null)
}

// ── Waar sy laaste gelees het ──
{
  const s = berging()
  eis('bladsleutel foon', bladSleutel('b1', 'foon') === 'fb_blad_b1_foon')
  eis('bladsleutel a4', bladSleutel('b1', 'a4') === 'fb_blad_b1_a4')
  eis('niks gelees: bladsy 1', kryBladsy('b1', 'foon', s) === 1)
  onthouBladsy('b1', 'foon', 47, s)
  eis('onthou 47', kryBladsy('b1', 'foon', s) === 47)
  eis('ander weergawe eie bladsy', kryBladsy('b1', 'a4', s) === 1)
  onthouBladsy('b1', 'a4', 12.7, s)
  eis('breuk word heel', kryBladsy('b1', 'a4', s) === 12)
  onthouBladsy('b1', 'foon', 0, s); onthouBladsy('b1', 'foon', -3, s); onthouBladsy('b1', 'foon', 'x', s); onthouBladsy('b1', 'foon', NaN, s)
  eis('gemors oorskryf nie', kryBladsy('b1', 'foon', s) === 47)
  s.setItem('fb_blad_b9_foon', 'stukkend')
  eis('stukkende waarde is 1', kryBladsy('b9', 'foon', s) === 1)
  s.setItem('fb_blad_b9_foon', '0')
  eis('nul is 1', kryBladsy('b9', 'foon', s) === 1)
  s.setItem('fb_blad_b9_foon', '999999999')
  eis('absurd groot is 1', kryBladsy('b9', 'foon', s) === 1)
  eis('geen id is 1', kryBladsy('', 'foon', s) === 1)
  const gooi = { getItem() { throw new Error('x') }, setItem() { throw new Error('x') } }
  let ok = true
  try { onthouBladsy('b1', 'foon', 5, gooi) } catch { ok = false }
  eis('stukkende berging', ok && kryBladsy('b1', 'foon', gooi) === 1)
}

// ── Ou boeke: reeds gekry = Maak oop ──
{
  const s = berging()
  eis('nooit gekry nie', isOntvang(gewoon, s) === false)
  s.setItem('fb_claimed_b1', '1')
  eis('ou merkie (e-pos gegee) = ontvang', isOntvang(gewoon, s) === true)
  eis('ou merkie maar geen PDF = nee', isOntvang({ id: 'b1' }, s) === false)
  const s2 = berging()
  onthouAflaai('b1', 'foon', { web: true }, s2)
  eis('nuwe aflaai-merkie alleen = ontvang', isOntvang(gewoon, s2) === true)
  s.setItem('fb_claimed_b2', 'nee')
  eis('vreemde waarde = nee', isOntvang({ id: 'b2', pdfUrl: 'x' }, s) === false)
  eis('geen boek', isOntvang(null, s) === false)
}

console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
