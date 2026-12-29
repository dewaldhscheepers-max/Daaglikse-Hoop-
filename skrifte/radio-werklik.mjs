// Die WERKLIKE toets van Hoop Radio se bronne, op 'n GitHub-bediener (daar is
// die internet oop; in die ontwikkelhouer is Apple en die podcast-gashere
// geblokkeer). Dit lees net: Apple se openbare soektog, elke toevoer, en EEN
// episode per bron wat gemeet word (met ons eie ontleder EN ffprobe) en dan
// weggegooi. Niks word gestoor of gestuur nie, en geen sleutel word gebruik nie.
import { BRONNE, ontleedToevoer, kanaalUit, geskik, sprekerVan } from '../src/data/radioEksterne.js'
import { meetKlank } from '../api/_klankMeet.mjs'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'

const UA = { 'User-Agent': 'HoopRadio/1.0 (+https://www.dewaldscheepers.com)' }
const opsomming = []
for (const b of BRONNE) {
  const r = { bron: b.id }
  try {
    const a = await (await fetch(`https://itunes.apple.com/lookup?id=${b.appleId}&entity=podcast`, { headers: UA })).json()
    const p = a.results && a.results[0]
    r.apple = p ? `${p.collectionName} — ${p.artistName}` : 'nie gevind nie'
    r.toevoer = p && p.feedUrl
    if (!r.toevoer) throw new Error('geen toevoer')
    const t0 = Date.now()
    const f = await fetch(r.toevoer, { headers: UA })
    r.toevoerStatus = f.status
    r.etag = !!f.headers.get('etag'); r.laasGewysig = !!f.headers.get('last-modified')
    const xml = await f.text()
    const kanaal = kanaalUit(xml)
    const eps = ontleedToevoer(xml)
    r.kanaal = kanaal
    r.episodes = eps.length
    const keur = eps.map(e => ({ e, k: geskik(e, b, kanaal) }))
    r.geskik = keur.filter(x => x.k.ja).length
    r.redes = keur.filter(x => !x.k.ja).reduce((m, x) => (m[x.k.rede] = (m[x.k.rede] || 0) + 1, m), {})
    r.voorbeeldeGeskik = keur.filter(x => x.k.ja).slice(0, 3).map(x => `${x.e.titel} [${x.k.spreker}] ${x.e.duur}s`)
    r.voorbeeldeAfgekeur = keur.filter(x => !x.k.ja).slice(0, 3).map(x => `${x.e.titel} — ${x.k.rede}`)
    // Voorwaardelike lees: kom 'n 304 terug?
    if (r.etag || r.laasGewysig) {
      const k = {}; if (f.headers.get('etag')) k['If-None-Match'] = f.headers.get('etag'); if (f.headers.get('last-modified')) k['If-Modified-Since'] = f.headers.get('last-modified')
      r.voorwaardelik = (await fetch(r.toevoer, { headers: { ...UA, ...k } })).status
    }
    // Meet die nuutste GESKIKTE episode (gooi dit dadelik weg).
    const kies = keur.find(x => x.k.ja && x.e.duur < 90 * 60)
    if (kies) {
      const e = kies.e
      const l = await fetch(e.url, { headers: UA, redirect: 'follow' })
      const grepe = Buffer.from(await l.arrayBuffer())
      fs.writeFileSync('/tmp/ep', grepe)
      const m = meetKlank(grepe)
      let ff = ''; try { ff = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', '/tmp/ep']).toString().trim() } catch (er) { ff = 'fout' }
      r.meting = { titel: e.titel, rss: e.duur, ons: m.geldig ? m.duurMs / 1000 : `ongeldig: ${m.rede}`, ffprobe: Number(ff) || ff, grepe: grepe.length, tipe: l.headers.get('content-type'), aangekondig: e.grootte, bediener: new URL(l.url).hostname, sekondes: (Date.now() - t0) / 1000 }
      // Kry 'n TWEEDE aflaai dieselfde grepe? (Stabiel = elke luisteraar hoor dieselfde.)
      const l2 = await fetch(e.url, { headers: UA, redirect: 'follow' })
      const g2 = Buffer.from(await l2.arrayBuffer())
      r.meting.stabiel = g2.length === grepe.length && g2.equals(grepe)
      r.meting.tweedeGrootte = g2.length
    }
  } catch (e) { r.fout = String(e.message || e) }
  console.log(JSON.stringify(r, null, 1))
  opsomming.push(r)
}
console.log('\n=== OPSOMMING ===')
for (const r of opsomming) console.log([r.bron.padEnd(18), r.fout ? 'FOUT ' + r.fout : `${r.geskik}/${r.episodes} geskik`, r.meting ? `rss ${r.meting.rss}s ons ${r.meting.ons}s ffprobe ${r.meting.ffprobe}s stabiel=${r.meting.stabiel}` : 'geen meting', `304=${r.voorwaardelik}`].join(' | '))

// JesusPOD se openbare blaaie (geen sleutel nie): net die teks, vir die invoer se ontwerp.
console.log('\n=== JESUSPOD ===')
for (const u of ['https://jesuspod.com/licensing', 'https://jesuspod.com/licensing/guide', 'https://jesuspod.com/licensing/help', 'https://jesuspod.com/music']) {
  try {
    const r = await fetch(u, { headers: UA })
    const h = await r.text()
    const teks = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<a\s[^>]*href="([^"]*)"[^>]*>/gi, ' [$1] ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
    console.log(`\n--- ${u} (${r.status}) ---\n${teks.slice(0, 12000)}`)
  } catch (e) { console.log(`--- ${u}: ${e.message}`) }
}
