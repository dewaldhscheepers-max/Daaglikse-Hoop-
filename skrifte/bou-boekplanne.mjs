#!/usr/bin/env node
/* Bou die e-boeke se leesplanne uit Dewald se bronpakket.
 *
 *   node skrifte/bou-boekplanne.mjs <pad na planskema.json> [ekstra-plan.json | pakket.json | aanvulling.json …]
 *
 * 'n EKSTRA plan is een plan in dieselfde vorm as die pakket s'n
 * ({key, title, days}), gebou uit 'n e-boek se PDF wat nie in die pakket was
 * nie (Verander Jou Hart, 26 Desember 2026). Sy dae mag `koppe` dra: die
 * paragrawe wat opskrifte is, want die PDF se opskrifte is nie in hoofletters
 * nie en `isKop` sou hulle as gewone paragrawe lees.
 *
 * Die pakket (Daaglikse-Hoop-Leesplanne-Claude.zip, 25 Desember 2026) is
 * PRIVAAT en word nie in die kodebasis gesit nie — net wat hierdie skrif
 * daaruit maak. Elke plan word TWEE soorte lêers onder public/leesplanne/:
 *
 *   <plan>.json      die indeks: titels, verwysings en maande, geen teks nie
 *   <plan>-<n>.json  die teks, DEEL_GROOTTE dae per lêer
 *
 * Die lys dae is dus klein (365 Dae van Hoop se indeks is ~55 KB) en 'n mens
 * laai net die maand wat sy lees, nie die hele jaar van 786 KB nie.
 *
 * Die skrif WEIER om te skryf as iets nie klop nie: 'n dag wat ontbreek, 'n
 * dubbele id, 'n leë dag, of enige opmaak behalwe die een belskakel na die
 * krisislyn. Dit is dieselfde hek as skrifte/bou-bybel365.mjs. */

import fs from 'node:fs'
import path from 'node:path'
import { BOEK_PLANNE, DEEL_GROOTTE, STYLE, skoonTeks, ongeldigeOpmaak, verdeelGebed } from '../src/data/boekPlanne.js'
import { ontleedSkrif } from '../src/data/skrifVerwysing.js'

const bron = process.argv[2]
if (!bron) {
  console.error('Gebruik: node skrifte/bou-boekplanne.mjs <planskema.json>')
  process.exit(1)
}

const skema  = JSON.parse(fs.readFileSync(bron, 'utf8'))
/* 'n Ekstra lêer is een van drie dinge: 'n pakket met `plans` (die 23 dae van
   Jesus en die oorlog om jou geestesgesondheid, 28 Desember 2026), een plan
   met `days`, of 'n AANVULLING by 'n plan (`key` + `paragraphStyles`/
   `support`/`introduction`/`closing`) — die uitleg wat nie in die dae staan nie. */
const aanvul = new Map()
for (const ekstra of process.argv.slice(3)) {
  const j = JSON.parse(fs.readFileSync(ekstra, 'utf8').replace(/^\uFEFF/, ''))
  if (Array.isArray(j.plans)) skema.plans.push(...j.plans)
  else if (Array.isArray(j.days)) skema.plans.push(j)
  else if (j.key) aanvul.set(j.key, j)
  else { console.error(`${ekstra}: geen plans, days of key nie`); process.exit(1) }
}
const perKey = new Map(skema.plans.map(p => [p.key, p]))
const TEL_ADRES = /^tel:(\+?\d{6,15})(?:\?.*)?$/
const skoonLys = l => (Array.isArray(l) ? l : []).map(skoonTeks).filter(Boolean)
const uit    = path.resolve('public/leesplanne')
const foute  = []
const lêers  = new Map()

for (const plan of BOEK_PLANNE) {
  if (plan.bron !== 'plan') continue
  const p = perKey.get(plan.skemaKey)
  if (!p) { foute.push(`${plan.id}: '${plan.skemaKey}' nie in die pakket nie`); continue }

  const dae = [...p.days].sort((a, b) => a.day - b.day)
  if (dae.length !== plan.total) foute.push(`${plan.id}: ${dae.length} dae, verwag ${plan.total}`)
  const ids = new Set()
  dae.forEach((d, i) => {
    if (d.day !== i + 1) foute.push(`${plan.id}: dag ${i + 1} ontbreek (kry ${d.day})`)
    if (!d.id || ids.has(d.id)) foute.push(`${plan.id}: id '${d.id}' ontbreek of dubbel`)
    ids.add(d.id)
    if (!skoonTeks(d.body)) foute.push(`${plan.id} dag ${d.day}: leë teks`)
    if (!String(d.title || '').trim()) foute.push(`${plan.id} dag ${d.day}: geen titel`)
    const paras = new Set(skoonTeks(d.body).split(/\n{2,}/).map(x => x.trim()))
    for (const k of d.koppe || []) if (!paras.has(k)) foute.push(`${plan.id} dag ${d.day}: kop '${k}' is nie 'n paragraaf nie`)
    for (const veld of ['body', 'question', 'prayer']) {
      const sleg = ongeldigeOpmaak(d[veld])
      if (sleg) foute.push(`${plan.id} dag ${d.day} ${veld}: opmaak ${sleg}`)
    }
  })

  const a = aanvul.get(plan.skemaKey) || null
  let ekstraIndeks = {}
  if (a) {
    const stye = a.paragraphStyles || {}
    for (const id of Object.keys(stye)) if (!ids.has(id)) foute.push(`${plan.id}: styl vir onbekende dag '${id}'`)
    dae.forEach(d => {
      const n = skoonTeks(d.body).split(/\n{2,}/).length
      for (const [i, st] of Object.entries(stye[d.id] || {})) {
        if (!STYLE.includes(st)) foute.push(`${plan.id} dag ${d.day}: onbekende styl '${st}'`)
        if (!(Number(i) >= 0 && Number(i) < n)) foute.push(`${plan.id} dag ${d.day}: styl op paragraaf ${i}, maar daar is ${n}`)
      }
      /* Radikale Dankbaarheid (29 Desember 2026) dra die gebed se opskrif per
         dag in `prayerHeadings`; dan is die gebed EEN stuk en daar is geen
         los reël BID SAAM nie. */
      if (a.prayerHeadings) {
        if (!String(a.prayerHeadings[d.id] || '').trim()) foute.push(`${plan.id} dag ${d.day}: geen gebedsopskrif`)
      } else if (!verdeelGebed(d.prayer).bidSaam) {
        foute.push(`${plan.id} dag ${d.day}: geen los reël BID SAAM in die gebed nie`)
      }
      /* Kursief: { paragraaf: [{start, end}] }, begin ingesluit, einde nie.
         Die posisies is op die RU paragraaf getel; die skerm tel op die
         skoongemaakte een — hulle moet dieselfde woord gee. */
      const rou = String(d.body).replace(/\r\n?/g, '\n').split(/\n{2,}/)
      const skoon = skoonTeks(d.body).split(/\n{2,}/).map(x => x.trim())
      for (const [i, lys] of Object.entries(a.inlineEmphasis?.[d.id] || {})) {
        for (const r of lys) {
          const w = skoon[i]?.slice(r.start, r.end)
          if (!(r.end > r.start) || !w || w !== rou[i]?.slice(r.start, r.end) || /^\s|\s$/.test(w)) {
            foute.push(`${plan.id} dag ${d.day}: kursief ${r.start}–${r.end} in paragraaf ${i} klop nie ('${w}')`)
          }
        }
      }
      for (const r of a.readings?.[d.id] || []) {
        if (!ontleedSkrif(r.ref)) foute.push(`${plan.id} dag ${d.day}: verwysing '${r.ref}' ontleed nie`)
      }
      if (a.shareText && !skoonTeks(a.shareText[d.id])) foute.push(`${plan.id} dag ${d.day}: geen deelsin`)
    })
    const k = a.support || null
    const tel = k && String(k.href || '').match(TEL_ADRES)
    if (k && !tel) foute.push(`${plan.id}: krisislyn se skakel is nie 'n tel:-adres nie`)
    for (const t of [...(a.introduction || []), ...(a.closing || []), a.attribution, k?.message, k?.label, k?.phone,
                     ...Object.values(a.shareText || {}), ...Object.values(a.prayerHeadings || {})]) {
      const sleg = ongeldigeOpmaak(t)
      if (sleg) foute.push(`${plan.id} aanvulling: opmaak ${sleg}`)
    }
    ekstraIndeks = {
      ...(a.subtitle ? { subtitel: skoonTeks(a.subtitle) } : {}),
      ...(a.author ? { skrywer: skoonTeks(a.author) } : {}),
      ...(p.method ? { metode: skoonTeks(p.method) } : {}),
      ...(skoonLys(a.introduction).length ? { inleiding: skoonLys(a.introduction) } : {}),
      ...(skoonLys(a.closing).length ? { slot: skoonLys(a.closing) } : {}),
      ...(a.attribution ? { erkenning: skoonTeks(a.attribution) } : {}),
      ...(tel ? { krisis: { boodskap: skoonTeks(k.message), etiket: skoonTeks(k.label), nommer: skoonTeks(k.phone), tel: `tel:${tel[1]}` } } : {}),
    }
  }

  const indeks = {
    id:     plan.id,
    titel:  p.title,
    ...ekstraIndeks,
    totaal: dae.length,
    deel:   DEEL_GROOTTE,
    dae:    dae.map(d => ({
      dag:   d.day,
      id:    d.id,
      titel: d.title.trim(),
      ...(d.ref     ? { ref: d.ref.trim() } : {}),
      ...(d.month   ? { maand: d.month } : {}),
      ...(d.theme   ? { tema: d.theme } : {}),
      ...(d.minutes ? { min: d.minutes } : {}),
    })),
  }
  lêers.set(`${plan.id}.json`, indeks)

  for (let n = 1; (n - 1) * DEEL_GROOTTE < dae.length; n++) {
    const stuk = dae.slice((n - 1) * DEEL_GROOTTE, n * DEEL_GROOTTE).map(d => ({
      dag:    d.day,
      id:     d.id,
      inhoud: skoonTeks(d.body),
      ...(skoonTeks(d.question) ? { vraag: skoonTeks(d.question) } : {}),
      ...(a?.prayerHeadings ? { gebed: skoonTeks(d.prayer), gebedKop: skoonTeks(a.prayerHeadings[d.id]) }
        : a ? (({ gebed, bidSaam }) => ({ gebed, bidSaam }))(verdeelGebed(d.prayer))
            : skoonTeks(d.prayer) ? { gebed: skoonTeks(d.prayer) } : {}),
      ...(Object.keys(a?.inlineEmphasis?.[d.id] || {}).length
        ? { kursief: Object.fromEntries(Object.entries(a.inlineEmphasis[d.id]).map(([i, l]) => [i, l.map(r => [r.start, r.end])])) } : {}),
      /* Die app se EIE Bybel maak die verwysing oop (die GAB) — nie die
         bible.com-skakels uit die pakket nie; sien CLAUDE.md "Die Afrikaanse
         Bybel". */
      ...(a?.readings?.[d.id]?.length ? { lees: a.readings[d.id].map(r => skoonTeks(r.ref)) } : {}),
      ...(skoonTeks(a?.shareText?.[d.id]) ? { deel: skoonTeks(a.shareText[d.id]) } : {}),
      ...(d.koppe?.length       ? { koppe: d.koppe } : {}),
      ...(a?.paragraphStyles?.[d.id] ? { stye: a.paragraphStyles[d.id] } : {}),
    }))
    lêers.set(`${plan.id}-${n}.json`, stuk)
  }
}

if (foute.length) {
  console.error(`Nie geskryf nie — ${foute.length} fout(e):\n  ` + foute.join('\n  '))
  process.exit(1)
}

fs.mkdirSync(uit, { recursive: true })
for (const naam of fs.readdirSync(uit)) fs.unlinkSync(path.join(uit, naam))
let grepe = 0
for (const [naam, data] of lêers) {
  const s = JSON.stringify(data)
  grepe += Buffer.byteLength(s)
  fs.writeFileSync(path.join(uit, naam), s)
}
console.log(`${lêers.size} lêers, ${Math.round(grepe / 1024)} KB, in ${uit}`)
