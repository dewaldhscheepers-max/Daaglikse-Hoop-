/* ── Die weeklikse e-pos se opmaak ──
 *
 * Dewald, 1 Desember 2026, met sy Desember-gebed: *"I want all of the headings
 * to be bold. I really want this one to be special. How will I do that?"*
 *
 * Die admin se boodskapkassie is GEWONE TEKS, en dit moet so bly: 'n mens wat
 * op 'n foon tik, gaan nie HTML of merkers leer nie. Die opmaak kom dus uit wat
 * hy reeds doen:
 *
 *   · 'n OPSKRIF is 'n paragraaf van EEN reël wat in HOOFLETTERS geskryf is
 *     ("KOM ONS BID", "🔥 NUWE REEKS HET VANDAG BEGIN!"). Dit word vet en
 *     groter; die heel eerste een is die e-pos se titel, in die middel en pers;
 *   · 'n paragraaf wat net 'n SKAKEL is ("🌐 www.dewaldscheepers.com/go") word 'n
 *     knoppie — 'n kaal adres in 'n e-pos is fynskrif, 'n knoppie word gedruk;
 *   · 'n skakel binne 'n sin word klikbaar;
 *   · **so** maak enige woorde vet, vir as hy dit ooit self wil kies.
 *
 * Die teks word ONTSNAP voordat enigiets bygevoeg word: wat hy tik, kan nooit
 * per ongeluk HTML word nie (dit kon voorheen — die teks het rou in die e-pos
 * beland).
 *
 * EEN plek vir die hele e-pos: `send-bulk-email.js` en `process-email-queue.js`
 * (wat 'n groot lys oor dae klaarmaak) bou albei met `bouEposHtml`, en die admin
 * se voorskou ook. Twee kopieë van die sjabloon was al daar; die dag wanneer
 * een verander, lyk dag twee se e-pos anders as dag een s'n.
 *
 * SUIWER: teks in, HTML uit. Toetse in eposOpmaak.toets.mjs. */

export function ontsnap(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/* Is hierdie paragraaf 'n opskrif? Een reël, nie te lank nie, en elke letter
   wat daarin staan, is 'n hoofletter (emoji en leestekens tel nie). */
export function isOpskrif(paragraaf) {
  const s = String(paragraaf || '').trim()
  if (!s || s.includes('\n') || s.length > 140) return false
  const letters = s.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '')
  return letters.length >= 3 && letters === letters.toUpperCase()
}

const SKAKEL = /((?:https?:\/\/|www\.)[^\s<]+[^\s<.,!?;:)'"’”])/g

function href(adres) {
  return /^https?:\/\//i.test(adres) ? adres : 'https://' + adres
}

/* Is hierdie paragraaf NET 'n skakel (met dalk 'n emoji voor)? Gee die adres. */
export function skakelAlleen(paragraaf) {
  const s = String(paragraaf || '').trim()
  if (s.includes('\n')) return null
  const m = /^([^\sA-Za-z0-9]{0,6})\s*((?:https?:\/\/|www\.)\S+?)[.!]?$/.exec(s)
  return m ? { ikoon: m[1], adres: m[2] } : null
}

/* Een reël teks: ontsnap, dan **vet** en skakels. */
function reel(teks) {
  let h = ontsnap(teks)
  h = h.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
  /* `a` is reeds ontsnap (&amp;), dus is dit veilig as 'n attribuut. */
  h = h.replace(SKAKEL, a => `<a href="${href(a)}" style="color:#5C4E8E;font-weight:700;">${a}</a>`)
  return h
}

const P = 'color:#555;line-height:1.8;margin:0 0 16px;'

/* ── 'n FOTO in die e-pos (Dewald, 20 Desember 2026) ──
 *
 * Die admin se "📷 Voeg 'n foto by" laai die prent na ons eie Storage en sit 'n
 * reël in die boodskap:
 *
 *     FOTO: https://firebasestorage.googleapis.com/v0/b/daaglikse-hoop…
 *     Ek en Hennie                      ← (opsioneel) die onderskrif
 *
 * Net ONS eie Storage-emmer word aanvaar. 'n Willekeurige adres in 'n e-pos aan
 * duisende mense is 'n deur vir iemand anders se prent (of 'n spoorpixel). */
const ONS_PRENT = /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/daaglikse-hoop\.firebasestorage\.app\/o\/[^\s"'<>]+$/

export function fotoParagraaf(paragraaf) {
  const reels = String(paragraaf || '').trim().split('\n').map(r => r.trim())
  const m = /^(?:📷\s*)?FOTO:\s*(\S+)$/i.exec(reels[0] || '')
  if (!m || !ONS_PRENT.test(m[1])) return null
  return { url: m[1], onderskrif: reels.slice(1).filter(Boolean).join(' ') }
}

/* Die reël wat die admin invoeg. */
export function fotoReel(url) {
  return `FOTO: ${url}`
}

export function paragraweHtml(body) {
  const stukke = String(body || '').trim().split(/\n\s*\n+/).map(s => s.trim()).filter(Boolean)
  let eersteOpskrif = true
  return stukke.map((p, i) => {
    const foto = fotoParagraaf(p)
    if (foto) {
      const alt = ontsnap(foto.onderskrif || 'Foto')
      return `<img src="${ontsnap(foto.url)}" alt="${alt}" width="552" style="display:block;width:100%;max-width:552px;height:auto;border:0;border-radius:10px;margin:0 auto ${foto.onderskrif ? '8px' : '20px'};">`
        + (foto.onderskrif ? `<p style="color:#777;font-size:14px;font-style:italic;text-align:center;line-height:1.5;margin:0 0 20px;">${reel(foto.onderskrif)}</p>` : '')
    }
    if (isOpskrif(p)) {
      const titel = eersteOpskrif && i === 0
      eersteOpskrif = false
      return titel
        ? `<h2 style="color:#5C4E8E;font-family:Georgia,serif;font-size:22px;line-height:1.35;font-weight:700;text-align:center;margin:0 0 24px;">${reel(p)}</h2>`
        : `<h3 style="color:#2d2d2d;font-family:Georgia,serif;font-size:17px;line-height:1.4;font-weight:700;letter-spacing:0.02em;margin:30px 0 12px;">${reel(p)}</h3>`
    }
    const sk = skakelAlleen(p)
    if (sk) {
      const etiket = ontsnap(sk.adres.replace(/^https?:\/\//i, ''))
      return `<a href="${ontsnap(href(sk.adres))}" style="display:block;background:#5C4E8E;color:white;text-decoration:none;border-radius:10px;padding:14px 12px;font-size:15px;font-weight:700;text-align:center;font-family:Georgia,serif;margin:0 0 20px;">${sk.ikoon ? ontsnap(sk.ikoon) + ' ' : ''}${etiket}</a>`
    }
    return `<p style="${P}">${p.split('\n').map(reel).join('<br>')}</p>`
  }).join('')
}

/* Die hele e-pos — woord vir woord die sjabloon wat in send-bulk-email.js en
   process-email-queue.js gestaan het, met net die paragrawe nou opgemaak. */
export function bouEposHtml(body) {
  return `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;color:#2d2d2d;">
      <div style="background:#5C4E8E;padding:32px 24px;text-align:center;border-radius:12px 12px 0 0;">
        <h1 style="color:white;margin:0;font-size:28px;">Daaglikse Hoop</h1>
        <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">met Dewald Scheepers</p>
      </div>
      <div style="padding:32px 24px;background:white;border-radius:0 0 12px 12px;border:1px solid #e8e4f0;">
        ${paragraweHtml(body)}
        <hr style="border:none;border-top:1px solid #e8e4f0;margin:28px 0 24px;">
        <p style="font-size:15px;font-weight:700;color:#2d2d2d;margin:0 0 18px;text-align:center;">Indien jy die bediening wil ondersteun:</p>
        <a href="https://www.dewaldscheepers.com/go/support" style="display:block;background:#5C4E8E;color:white;text-decoration:none;border-radius:10px;padding:15px 12px;font-size:14px;font-weight:700;text-align:center;font-family:Georgia,serif;letter-spacing:0.03em;margin-bottom:10px;">
          &#9829; HELP DRA DIE HOOP
        </a>
        <a href="https://www.dewaldscheepers.com/go" style="display:block;background:#f5f3ff;color:#5C4E8E;text-decoration:none;border-radius:10px;padding:14px 12px;font-size:14px;font-weight:700;text-align:center;font-family:Georgia,serif;letter-spacing:0.03em;border:1px solid #ddd6f5;margin-bottom:24px;">
          &#128241; MAAK DAAGLIKSE HOOP OOP
        </a>
        <hr style="border:none;border-top:1px solid #e8e4f0;margin:0 0 20px;">
        <p style="color:#888;font-size:13px;line-height:1.6;">
          Daaglikse Hoop &middot;
          <a href="mailto:info@dewaldscheepers.com" style="color:#5C4E8E;">info@dewaldscheepers.com</a>
        </p>
      </div>
    </div>
  `
}
