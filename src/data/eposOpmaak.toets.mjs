// node src/data/eposOpmaak.toets.mjs
import { isOpskrif, skakelAlleen, paragraweHtml, bouEposHtml, ontsnap, fotoParagraaf, fotoReel } from './eposOpmaak.js'

let goed = 0, sleg = 0
const eis = (n, j) => { if (j) goed++; else { sleg++; console.log('✗', n) } }

// ── Wat is 'n opskrif ──
eis('KOM ONS BID', isOpskrif('KOM ONS BID'))
eis("’N SPESIALE GEBED", isOpskrif('’N SPESIALE GEBED VIR JOU MAAND VAN DESEMBER'))
eis('emoji voor', isOpskrif('🔥 NUWE REEKS HET VANDAG BEGIN!'))
eis('met ’n en syfers', isOpskrif('🎨 GRATIS BYBELBOEKE VIR DIE KLEINGOED!'))
eis('lang hoofletter-slot', isOpskrif('DIE JAAR SE TYD RAAK MIN, MAAR GOD SE KRAG RAAK NIE OP NIE. MOENIE MOED OPGEE NIE!'))
eis('gewone sin is nie', !isOpskrif('Goeiedag,'))
eis('Amen. is nie', !isOpskrif('Amen.'))
eis('Vader, is nie', !isOpskrif('Vader,'))
eis('twee reëls is nie', !isOpskrif('DEWALD\nDAAGLIKSE HOOP'))
eis('te kort (OK) is nie', !isOpskrif('OK'))
eis('net emoji is nie', !isOpskrif('🔥🔥'))
eis('skakel is nie', !isOpskrif('🌐 www.dewaldscheepers.com/go'))
eis('gemengde kas is nie', !isOpskrif('Jou denke. Jou emosies.'))
eis('te lank is nie', !isOpskrif('A'.repeat(141)))
eis('ê in hoofletters', isOpskrif('HOOP VIR DIE WÊRELD'))

// ── Skakel alleen ──
eis('emoji + www', JSON.stringify(skakelAlleen('🌐 www.dewaldscheepers.com/go')) === JSON.stringify({ ikoon: '🌐', adres: 'www.dewaldscheepers.com/go' }))
eis('hart + support', skakelAlleen('❤️ www.dewaldscheepers.com/support')?.adres === 'www.dewaldscheepers.com/support')
eis('kaal https', skakelAlleen('https://x.co/a')?.adres === 'https://x.co/a')
eis('sin met skakel is nie', skakelAlleen('Kyk by www.x.co vir meer') === null)
eis('twee reëls is nie', skakelAlleen('Dewald\nwww.x.co') === null)

// ── Die HTML ──
const h = paragraweHtml('TITEL HIER\n\nGoeiedag,\n\nKOM ONS BID\n\nVader,\nek bid.\n\n🌐 www.dewaldscheepers.com/go\n\nLees by www.x.co/a vandag.\n\n**vet** woord')
eis('eerste opskrif is die titel (h2, middel)', /^<h2[^>]*text-align:center[^>]*>TITEL HIER<\/h2>/.test(h))
eis('ander opskrif is h3 vet', /<h3[^>]*font-weight:700[^>]*>KOM ONS BID<\/h3>/.test(h))
eis('net een h2', (h.match(/<h2/g) || []).length === 1)
eis('gewone paragraaf', h.includes('>Goeiedag,</p>'))
eis('reëlbreuk bly', h.includes('Vader,<br>ek bid.'))
eis('skakel-paragraaf is knoppie', /<a href="https:\/\/www\.dewaldscheepers\.com\/go" style="display:block;background:#5C4E8E[^"]*">🌐 www\.dewaldscheepers\.com\/go<\/a>/.test(h))
eis('skakel in sin klikbaar, punt nie deel nie', h.includes('<a href="https://www.x.co/a" style="color:#5C4E8E;font-weight:700;">www.x.co/a</a> vandag.'))
eis('**vet**', h.includes('<strong>vet</strong> woord'))
const g = paragraweHtml('Gewone eerste reël\n\nNOU ’N OPSKRIF')
eis('opskrif wat nie eerste is nie, is h3', !g.includes('<h2') && g.includes('<h3'))

// ── Veiligheid ──
const v = paragraweHtml('<script>alert(1)</script> & "x"\n\n<b>VET</b>')
eis('geen rou HTML nie', !v.includes('<script>') && !v.includes('<b>'))
eis('ontsnap', v.includes('&lt;script&gt;') && v.includes('&amp;') && v.includes('&quot;x&quot;'))
eis('ontsnap self', ontsnap('<a href="x">') === '&lt;a href=&quot;x&quot;&gt;')
eis('skakel met & bly geldig', paragraweHtml('Sien www.x.co/a?b=1&c=2 nou').includes('href="https://www.x.co/a?b=1&amp;c=2"'))
eis('javascript: is nie skakel', !paragraweHtml('javascript:alert(1)').includes('<a'))

// ── Die hele e-pos ──
const e = bouEposHtml('HALLO\n\nTeks')
eis('kop + voet bly', e.includes('Daaglikse Hoop</h1>') && e.includes('HELP DRA DIE HOOP') && e.includes('info@dewaldscheepers.com'))
eis('leë boodskap gooi nie', typeof paragraweHtml('') === 'string' && paragraweHtml('') === '')
eis('ekstra leë reëls', (paragraweHtml('A b\n\n\n\nC d').match(/<p/g) || []).length === 2)

// ── Die foto (20 Des 2026) ──
const U = 'https://firebasestorage.googleapis.com/v0/b/daaglikse-hoop.firebasestorage.app/o/covers%2Fepos-1.jpg?alt=media&token=abc'
eis('foto-reel herken', fotoParagraaf(fotoReel(U)).url === U)
eis('met onderskrif', fotoParagraaf('FOTO: ' + U + '\nEk en Hennie').onderskrif === 'Ek en Hennie')
eis('📷 voor mag', !!fotoParagraaf('📷 FOTO: ' + U))
eis('klein letters mag', !!fotoParagraaf('foto: ' + U))
eis('vreemde werf: nie n foto nie', fotoParagraaf('FOTO: https://boos.net/x.jpg') === null)
eis('ander emmer: nie', fotoParagraaf('FOTO: https://firebasestorage.googleapis.com/v0/b/iemand-anders.appspot.com/o/x.jpg') === null)
eis('http: nie', fotoParagraaf('FOTO: ' + U.replace('https', 'http')) === null)
eis('aanhalingsteken breek nie uit', fotoParagraaf('FOTO: ' + U + '"onerror="x') === null)
const hf = paragraweHtml('KOM ONS BID\n\nFOTO: ' + U + '\nEk <en> Hennie\n\nTeks')
eis('img in die e-pos', hf.includes('<img src="' + U.replace('&', '&amp;') + '"'))
eis('onderskrif ontsnap', hf.includes('Ek &lt;en&gt; Hennie') && !hf.includes('<en>'))
eis('foto is nie n knoppie nie', !hf.includes('display:block;background:#5C4E8E') || !hf.includes(U + '" style="display:block;background'))
eis('titel bly titel', hf.startsWith('<h2'))
eis('sonder onderskrif: geen leë p', !paragraweHtml('FOTO: ' + U).includes('font-style:italic'))
eis('die hele e-pos dra die foto', bouEposHtml('FOTO: ' + U).includes('<img'))

console.log(`${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
