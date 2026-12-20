/* ── /support se deelvoorskou ──
 *
 * Dewald, 20 Desember 2026: /support word op Facebook en WhatsApp gedeel, en
 * die voorskou moet die gewone Daaglikse Hoop-prent dra met die titel "Help
 * my om Daaglikse Hoop gratis te hou".
 *
 * Die app is 'n enkelblad (index.html sonder eie og-etikette), en Facebook se
 * skraper loop nie JavaScript nie. Dus haal hierdie funksie die EGTE
 * index.html van dieselfde werf en sit die og-etikette in sy kop. Die app laai
 * daarna presies soos altyd en App.jsx herken die /support-pad.
 *
 * Misluk die haal, stuur ons na /?support=1 — dieselfde blad, net sonder die
 * voorskou. Nooit 'n leë blad nie. */
const TITEL = 'Help my om Daaglikse Hoop gratis te hou'
const BESKRYWING = 'Stemboodskappe, gebede, e-boeke en die Daaglikse Hoop-app bly gratis. Lees wat dit vir mense beteken.'
const PRENT = 'https://www.dewaldscheepers.com/notification-image.jpg'
const ADRES = 'https://www.dewaldscheepers.com/support'

function ontsnap(t) {
  return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function metEtikette(html) {
  const etikette = [
    `<meta property="og:type" content="website">`,
    `<meta property="og:url" content="${ADRES}">`,
    `<meta property="og:title" content="${ontsnap(TITEL)}">`,
    `<meta property="og:description" content="${ontsnap(BESKRYWING)}">`,
    `<meta property="og:image" content="${PRENT}">`,
    `<meta property="og:image:width" content="800">`,
    `<meta property="og:image:height" content="400">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join('\n    ')
  return html.includes('</head>') ? html.replace('</head>', `    ${etikette}\n  </head>`) : null
}

module.exports = async function handler(req, res) {
  try {
    const gasheer = req.headers['x-forwarded-host'] || req.headers.host || 'www.dewaldscheepers.com'
    const r = await fetch(`https://${gasheer}/index.html`, { headers: { 'cache-control': 'no-cache' } })
    if (!r.ok) throw new Error('index ' + r.status)
    const html = metEtikette(await r.text())
    if (!html) throw new Error('geen </head>')
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    /* Kort: die HTML wys na die nuutste bundel, en 'n ou kopie wys na een wat
       weg is (die wit skerm — sien CLAUDE.md). */
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, must-revalidate')
    return res.status(200).send(html)
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Location', '/?support=1')
    return res.status(302).end()
  }
}

module.exports.metEtikette = metEtikette
