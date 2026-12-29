/* ── Meet 'n klanklêer SELF (Hoop Radio, 29 Desember 2026) ──
 *
 * Die RSS se `itunes:duration` is 'n skatting van die uitgewer. 'n Opname wat
 * tien minute langer is as wat aangekondig is, sou oor die volgende gebed of
 * 22:00 loop. Hier word die GELEWERDE lêer gemeet: by MP3 word elke raam se
 * kop gelees en getel (presies, ook by VBR), by M4A/AAC die `mdhd`/`mvhd` se
 * tydskaal en duur. Geen ffprobe nie — dit bestaan nie op Vercel nie; die
 * toetse vergelyk hierdie meting met ffprobe op egte lêers.
 *
 * Integriteit: 'n MP3 is net geldig as die rame AANEEN loop (elke volgende raam
 * begin waar die vorige eindig) en hoogstens 'n klein deel van die lêer gemors
 * is. 'n Afgekapte of beskadigde lêer gee `geldig: false` en speel nooit.
 *
 * Ook die ID3-etikette (titel, kunstenaar, album, genre, taal) vir die
 * musiekinvoer. Suiwer: grepe in, 'n voorwerp uit. */

const BITTEMPO = {
  // [weergawe 1][laag] en [weergawe 2/2.5][laag], kbps
  '1-1': [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
  '1-2': [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
  '1-3': [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
  '2-1': [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
  '2-2': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  '2-3': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
}
const MONSTERTEMPO = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] }

/* Een MP3-raamkop by `i`, of null. */
export function raamKop(b, i) {
  if (i + 4 > b.length || b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) return null
  const vId = (b[i + 1] >> 3) & 3          // 3 = MPEG1, 2 = MPEG2, 0 = MPEG2.5
  const laagId = (b[i + 1] >> 1) & 3       // 3 = I, 2 = II, 1 = III
  if (vId === 1 || laagId === 0) return null
  const laag = 4 - laagId
  const bi = (b[i + 2] >> 4) & 15, si = (b[i + 2] >> 2) & 3, opvul = (b[i + 2] >> 1) & 1
  if (bi === 0 || bi === 15 || si === 3) return null
  const v = vId === 3 ? 1 : 2
  const kbps = BITTEMPO[`${v}-${laag}`][bi]
  const hz = MONSTERTEMPO[vId][si]
  let monsters, lengte
  if (laag === 1) { monsters = 384; lengte = (Math.floor(12 * kbps * 1000 / hz) + opvul) * 4 }
  else {
    monsters = laag === 3 && v === 2 ? 576 : 1152
    lengte = Math.floor((monsters / 8) * kbps * 1000 / hz) + opvul
  }
  if (lengte < 4) return null
  return { lengte, monsters, hz, kbps }
}

function sinksafe(b, i) { return ((b[i] & 0x7f) << 21) | ((b[i + 1] & 0x7f) << 14) | ((b[i + 2] & 0x7f) << 7) | (b[i + 3] & 0x7f) }

function teksRaam(d) {
  if (!d.length) return ''
  const enk = d[0], r = d.subarray(1)
  let t
  if (enk === 1 || enk === 2) {
    let s = r, le = enk === 1 ? true : false
    if (enk === 1 && s.length >= 2) { if (s[0] === 0xfe && s[1] === 0xff) le = false; if ((s[0] === 0xff && s[1] === 0xfe) || (s[0] === 0xfe && s[1] === 0xff)) s = s.subarray(2) }
    const ch = []
    for (let i = 0; i + 1 < s.length; i += 2) ch.push(le ? s[i] | (s[i + 1] << 8) : (s[i] << 8) | s[i + 1])
    t = String.fromCharCode(...ch)
  } else if (enk === 3) t = Buffer.from(r).toString('utf8')
  else t = Buffer.from(r).toString('latin1')
  return t.replace(/\u0000+$/, '').split('\u0000')[0].replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 200)
}

/* ID3v2.3/2.4: titel, kunstenaar, album, genre, taal. Gee { etikette, einde }. */
export function id3(b) {
  const uit = {}
  if (b.length < 10 || b[0] !== 0x49 || b[1] !== 0x44 || b[2] !== 0x33) return { etikette: uit, einde: 0 }
  const weergawe = b[3], vlae = b[5]
  const grootte = sinksafe(b, 6)
  const einde = Math.min(b.length, 10 + grootte + (vlae & 0x10 ? 10 : 0))
  let i = 10
  if (vlae & 0x40) i += weergawe === 4 ? sinksafe(b, 10) : (b.readUInt32BE(10) + 4)
  const NAME = { TIT2: 'titel', TPE1: 'kunstenaar', TALB: 'album', TCON: 'genre', TLAN: 'taal', TPE2: 'albumKunstenaar' }
  while (i + 10 <= einde && weergawe >= 3) {
    const id = String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3])
    if (!/^[A-Z0-9]{4}$/.test(id)) break
    const n = weergawe === 4 ? sinksafe(b, i + 4) : b.readUInt32BE(i + 4)
    if (n <= 0 || i + 10 + n > einde) break
    if (NAME[id]) uit[NAME[id]] = teksRaam(b.subarray(i + 10, i + 10 + n))
    i += 10 + n
  }
  if (uit.genre) uit.genre = uit.genre.replace(/^\((\d+)\)/, '').trim()
  return { etikette: uit, einde }
}

function meetMp3(b) {
  let { etikette, einde: i } = id3(b)
  const eindeLeer = b.length - (b.length >= 128 && b.toString('latin1', b.length - 128, b.length - 125) === 'TAG' ? 128 : 0)
  // Soek die eerste raam wat deur TWEE opeenvolgende rame bevestig word.
  let begin = -1
  for (let j = i; j < Math.min(eindeLeer - 4, i + 65536); j++) {
    const k = raamKop(b, j)
    if (k && raamKop(b, j + k.lengte)) { begin = j; break }
  }
  if (begin < 0) return { geldig: false, rede: 'geen MP3-rame nie', etikette }
  let j = begin, monsters = 0, rame = 0, hz = 0, gemors = 0, eerste = true, verwag = 0
  while (j + 4 <= eindeLeer) {
    const k = raamKop(b, j)
    if (!k) {
      // Een greep gemors verder: probeer weer sinkroniseer (hoogstens 'n paar KB).
      gemors++; j++
      if (gemors > Math.max(4096, (eindeLeer - begin) * 0.01)) return { geldig: false, rede: 'beskadigde rame', etikette }
      continue
    }
    if (j + k.lengte > eindeLeer + 1) break                // die laaste raam is afgekap
    if (eerste) {
      eerste = false
      // 'n Xing/Info/VBRI-raam dra geen klank nie.
      const s = b.toString('latin1', j + 4, Math.min(j + 4 + 40, eindeLeer))
      const xi = Math.max(s.indexOf('Xing'), s.indexOf('Info'))
      if (xi >= 0) {
        // Die kop sê hoeveel rame daar MOET wees: 'n afgekapte lêer word hier gevang.
        const p = j + 4 + xi
        if (b.readUInt32BE(p + 4) & 1) verwag = b.readUInt32BE(p + 8)
        j += k.lengte; continue
      }
      if (/VBRI/.test(s)) { j += k.lengte; continue }
    }
    monsters += k.monsters; hz = k.hz; rame++; j += k.lengte
  }
  const oor = eindeLeer - j
  if (rame < 10 || !hz) return { geldig: false, rede: 'te min rame', etikette }
  if (oor > 4096) return { geldig: false, rede: 'die lêer is afgekap of beskadig', etikette }
  if (verwag && rame < verwag * 0.995) return { geldig: false, rede: `afgekap: ${rame} van ${verwag} rame`, etikette }
  return { geldig: true, formaat: 'mp3', duurMs: Math.round(monsters / hz * 1000), rame, etikette }
}

/* MP4/M4A: soek moov → mvhd (of die klankspoor se mdhd). */
function meetMp4(b) {
  const kas = (van, tot, naam) => {
    let i = van
    while (i + 8 <= tot) {
      let n = b.readUInt32BE(i); const t = b.toString('latin1', i + 4, i + 8)
      let kop = 8
      if (n === 1) { n = Number(b.readBigUInt64BE(i + 8)); kop = 16 } else if (n === 0) n = tot - i
      if (n < kop || i + n > tot) return null
      if (t === naam) return { van: i + kop, tot: i + n }
      i += n
    }
    return null
  }
  const moov = kas(0, b.length, 'moov')
  if (!moov) return { geldig: false, rede: "geen 'moov' nie (afgekap?)", etikette: {} }
  const mvhd = kas(moov.van, moov.tot, 'mvhd')
  if (!mvhd) return { geldig: false, rede: "geen 'mvhd' nie", etikette: {} }
  const v = b[mvhd.van]
  const skaal = v === 1 ? b.readUInt32BE(mvhd.van + 20) : b.readUInt32BE(mvhd.van + 12)
  const duur = v === 1 ? Number(b.readBigUInt64BE(mvhd.van + 24)) : b.readUInt32BE(mvhd.van + 16)
  if (!skaal || !duur) return { geldig: false, rede: 'geen duur nie', etikette: {} }
  if (!kas(0, b.length, 'mdat')) return { geldig: false, rede: "geen 'mdat' nie", etikette: {} }
  return { geldig: true, formaat: 'm4a', duurMs: Math.round(duur / skaal * 1000), etikette: {} }
}

/* Die hoofroete. Gee { geldig, duurMs?, formaat?, rede?, etikette }. */
export function meetKlank(grepe) {
  const b = Buffer.isBuffer(grepe) ? grepe : Buffer.from(grepe)
  if (b.length < 1024) return { geldig: false, rede: 'te klein', etikette: {} }
  if (b.toString('latin1', 4, 8) === 'ftyp') return meetMp4(b)
  return meetMp3(b)
}

/* Genre/album → die radio se styl. Leeg as dit nie duidelik is nie (dan kies
   die versameling se merker). Sekulêre country word nie aanvaar nie: country
   tel net as daar 'n Christelike merker by is, of die versameling Christelik is. */
export function stylUit(teks, christelik = false) {
  const t = String(teks || '').toLowerCase()
  if (!t) return ''
  if (/instrument|piano|soaking|ambient/.test(t)) return 'instrumentaal'
  if (/rustig|calm|quiet|soft|acoustic worship|lullab|meditat/.test(t)) return 'rustig'
  if (/country|bluegrass|americana|acoustic|akoesties/.test(t)) return (christelik || /christ|gospel|worship|faith|praise/.test(t)) ? 'country' : ''
  if (/worship|aanbidding|lofprysing/.test(t)) return 'aanbidding'
  if (/praise|gospel|upbeat|opgewek|celebrat|rock/.test(t)) return 'opgewek'
  if (/contemporary|ccm|christian pop|pop|kontempor/.test(t)) return 'kontemporer'
  return ''
}
