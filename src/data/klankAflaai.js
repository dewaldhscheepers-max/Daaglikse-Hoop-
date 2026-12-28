/* ── 'n Stemboodskap uit die admin AFLAAI ──
 *
 * Dewald, 28 Desember 2026: *"Can i get a download button in admin for my
 * voicenotes... i want to download some of the oldest series voicenotes and
 * edit them and reupload."*
 *
 * Suiwer: net die lêernaam. Die naam kom uit die nota se TITEL (die Storage-
 * naam is 'n id met 'n tydstempel en sê hom niks), en die uitbreiding uit die
 * Storage-pad — 'n m4a wat as .mp3 stoor, maak party redigeerders nie oop nie.
 * Die datum staan voor, sodat 'n reeks in die Downloads-vouer in volgorde lê. */

const BEKENDE = ['mp3', 'm4a', 'aac', 'wav', 'ogg', 'opus', 'webm', 'mp4']

/* Die uitbreiding uit 'n Firebase-aflaaiskakel: …/o/audio%2Fxyz_v1.m4a?alt=media */
export function uitbreidingVan(url) {
  let pad = String(url || '')
  try { pad = decodeURIComponent(new URL(pad).pathname) } catch { pad = pad.split('?')[0] }
  const m = /\.([A-Za-z0-9]{2,5})$/.exec(pad)
  const ext = m ? m[1].toLowerCase() : ''
  return BEKENDE.includes(ext) ? ext : 'mp3'
}

/* "2026-03-14 Gejaagdheid deel 2.m4a" — veilig vir elke foon se skyf. */
export function klankNaam(note) {
  const n = note || {}
  const s = n.publishedAt && typeof n.publishedAt.seconds === 'number' ? n.publishedAt.seconds : 0
  let datum = ''
  if (s > 0) {
    const d = new Date(s * 1000 + 2 * 3600 * 1000)       // SA-tyd, UTC+2
    datum = d.toISOString().slice(0, 10)
  }
  const titel = String(n.title || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')    // ê -> e
    .replace(/[^A-Za-z0-9 _-]+/g, ' ')
    .replace(/\s+/g, ' ').trim().slice(0, 70)
  const kern = [datum, titel].filter(Boolean).join(' ') || 'stemboodskap'
  return `${kern}.${uitbreidingVan(n.audioUrl)}`
}
