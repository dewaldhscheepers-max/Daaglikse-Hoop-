/* Die leesplan se lêers, een keer per sessie gehaal en gedeel tussen die
 * planskerm en die kaart bo-aan die Bybel. Die kaart laai vooruit, sodat
 * "Lees verder" die teks DADELIK oopmaak (Dewald: "Geen verpligte tussenblad
 * nie"). Die lêers is klein en die diensketter hou hulle daarna. */
import { gabVerse } from './gab'

const TYDGRENS_MS = 10000
const kas = {}
const besig = {}

export function haal(pad) {
  if (kas[pad]) return Promise.resolve(kas[pad])
  if (besig[pad]) return besig[pad]
  besig[pad] = Promise.race([
    fetch(pad).then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))),
    new Promise((_, nee) => setTimeout(() => nee(new Error('tydgrens')), TYDGRENS_MS)),
  ]).then(d => { kas[pad] = d; delete besig[pad]; return d }, e => { delete besig[pad]; throw e })
  return besig[pad]
}

/* Haal die rooster, die woorde, die begeleiding en die volgende hoofstuk se
 * teks vooraf. Foute word stil ingesluk: die skerm probeer self weer. */
export function voorlaai(stand) {
  const pad = stand && stand.r === 'v2' ? '/b365/v2.json' : '/bybel365.json'
  haal(pad).catch(() => {})
  haal('/b365/woorde-v1.json').catch(() => {})
  haal('/b365/begeleiding.json').catch(() => {})
  const s = stand && stand.volgende && typeof stand.volgende.s === 'string' ? stand.volgende.s : 'GEN 1'
  const m = s.match(/^([1-3]?[A-Z]{2,3}) (\d+)/)
  if (m) gabVerse(m[1], Number(m[2])).catch(() => {})
}
