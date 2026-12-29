/* Die e-boeke as leesplanne.
 *
 * Dewald, 25 Desember 2026: "Ek soek al die eboeke as leesplanne. Onder
 * leesplanne." Die 14 planne wat reeds bestaan het, het elkeen 'n eie skerm
 * (Toksies.jsx, Grense.jsx ...). Hierdie 13 deel EEN skerm,
 * `BoekLeesplan.jsx`, en hierdie lêer is alles wat daardie skerm van 'n plan
 * weet. 'n Nuwe boek-plan is 'n inskrywing hier plus sy lêers onder
 * public/leesplanne/ (sien skrifte/bou-boekplanne.mjs) — geen nuwe skerm nie.
 *
 * Suiwer: geen `window`, geen `localStorage`, geen klok. Die toetse staan in
 * boekPlanne.toets.mjs. */

/* Dae per tekslêer. 365 Dae van Hoop is 786 KB; in stukke van 31 laai 'n
   mens net die maand wat sy lees. Verander dit en die bouskrif moet weer
   loop, want die skerm reken die lêernaam hieruit uit. */
export const DEEL_GROOTTE = 31

/* Die volgorde is die volgorde op die skerm, en dit is die e-boekblad s'n:
   die nuutste boek bo. `skemaKey` is die sleutel in Dewald se bronpakket.
   `boekId` is net vir die oopmaak-teller (/api/kinder-boek-read), wat die
   globale "e-boeke gegee"-getal optel — geen telling per boek of per mens. */
export const BOEK_PLANNE = [
  {
    /* 29 Desember 2026, uit Dewald se pakket (planskema + aanvullings). Daar
       is (nog) geen e-boek met hierdie titel in books.js nie, dus is
       `boekId` net die plan se eie sleutel vir die oopmaak-teller. */
    id: 'radikale-dankbaarheid', skemaKey: 'radikale-dankbaarheid', bron: 'plan', total: 6,
    titel: 'Radikale Dankbaarheid',
    desc: 'Hoe sê jy vir die Here dankie wanneer jou hart stukkend is? Lees wat ek ná my broer se dood en by my ouma se bed oor dankbaarheid geleer het.',
    icon: 'sunrise', tint: '#F8EEE4', stroke: '#B0703A',
    boekId: 'radikale-dankbaarheid',
    /* Die pakket vra die inleiding onder "Voor jy begin", die slot eers
       NÁ voltooiing, en die teks groter (19px) tot die leser self kies. */
    inleidingKop: 'Voor jy begin', slot: 'klaar', grootte: 1,
  },
  {
    id: 'geestesgesondheid', skemaKey: 'geestesgesondheid', bron: 'plan', total: 23,
    titel: 'Jesus en die oorlog om jou geestesgesondheid',
    desc: 'Wat doen jy as jy klaar gebid het, maar jou gedagtes steeds maal? Lees hoe Jesus met mense in nood omgegaan het en probeer elke dag een praktiese stap.',
    icon: 'mind', tint: '#E6F0EE', stroke: '#3F7A72',
    boekId: 'jesus-en-die-oorlog-om-jou-geestesgesondheid-1798438725857',
    /* "Hulp in 'n krisis" bo-aan hierdie dae (Dag 7 indringende gedagtes,
       Dag 19 depressie, Dag 23 selfdoodgedagtes), en altyd op die oorsig. */
    krisisDae: [7, 19, 23],
  },
  {
    id: 'hierdie-is-jou-boodskap', skemaKey: 'hierdie', bron: 'plan', total: 12,
    titel: 'Hierdie is jou boodskap',
    desc: 'Twaalf boodskappe uit die Bybel oor wag, verraad, geloof en die moed om weer te begin.',
    icon: 'dove', tint: '#EAEFF7', stroke: '#4E6A96',
    boekId: 'hierdie-is-jou-boodskap-1796060722137',
  },
  {
    id: '365-dae-van-hoop', skemaKey: 'jaar', bron: 'plan', total: 365,
    titel: '365 Dae van Hoop',
    desc: 'Een oordenking vir elke dag van die jaar. Begin op enige dag — lees ’n vers, dink oor wat dit vir jou beteken en bid saam.',
    icon: 'sunrise', tint: '#F8F1E4', stroke: '#A67C3D',
    boekId: '365-dae-van-hoop-vir-2027-1795506082142',
  },
  {
    id: 'bid-nou', bron: 'gebede', total: 100,
    titel: 'BID NOU',
    desc: '100 kort gebede, een per dag, vir wanneer jou gedagtes raas, jou hart swaar is en jy nie weet wat om vir God te sê nie.',
    icon: 'hands', tint: '#EDE8F8', stroke: '#6B5C9E',
    boekId: 'bid-nou',
  },
  {
    id: 'narsistiese-verhoudings', skemaKey: 'narsistiese', bron: 'plan', total: 25,
    titel: 'Narsistiese Verhoudings',
    desc: 'Lees oor die oomblikke waarop ’n mens jouself begin verloor, en hoe om weer jou eie stem te vind.',
    icon: 'heart', tint: '#F6EBEF', stroke: '#9E5E76',
    boekId: 'narsistiese-verhoudings',
  },
  {
    id: 'wen-die-oorlog', skemaKey: 'oorlog', bron: 'plan', total: 40,
    titel: 'Wen die Oorlog in Jou Gedagtes',
    desc: 'Die boek se 40 dae van denkvernuwing, met die oefeninge en vrae vir jou joernaal.',
    icon: 'mind', tint: '#E8EDF8', stroke: '#4E6A96',
    boekId: 'wen-die-oorlog',
  },
  {
    id: 'narsisme-en-manipulasie', skemaKey: 'narsisme', bron: 'plan', total: 10,
    titel: 'Narsisme en Manipulasie',
    desc: 'Leer hoe om oor skadelike gedrag te praat en ’n veilige grens te stel.',
    icon: 'boundary', tint: '#F3E8F8', stroke: '#7E5A96',
    boekId: 'narsisme-en-manipulasie-1794327009759',
  },
  {
    id: 'wysheid', skemaKey: 'wysheid', bron: 'plan', total: 14,
    titel: 'Wysheid wat jou lewe verander',
    desc: 'Oefen wysheid met jou geld, jou woorde en die besluite wat jy elke dag neem.',
    icon: 'bulb', tint: '#F3EFE6', stroke: '#8A6D3B',
    boekId: 'wysheid-wat-jou-lewe-verander-1793511617998',
  },
  {
    id: 'die-geveg', skemaKey: 'geveg', bron: 'plan', total: 12,
    titel: 'Die Geveg Wat Niemand Sien Nie',
    desc: 'Lees in jou eie tyd oor angs, rou en die dinge waaroor dit soms moeilik is om te praat.',
    icon: 'shield', tint: '#EEF0EC', stroke: '#5F7355',
    boekId: 'die-geveg-wat-niemand-sien-nie-1792416166554',
  },
  {
    id: 'negatiewe-toksiese-gedagtes', skemaKey: 'negatiewe', bron: 'plan', total: 21,
    titel: 'Negatiewe Toksiese Gedagtes',
    desc: 'Begin met drie persoonlike verhale, en werk daarna deur elf sleutels vir die gedagtes wat jou keer op keer terughou.',
    icon: 'mind', tint: '#EDE8F8', stroke: '#6B5C9E',
    boekId: 'negatiewe-toksiese-gedagtes-1792223473915',
  },
  {
    id: 'wanneer-alles-uitmekaar-val', skemaKey: 'alles', bron: 'plan', total: 9,
    titel: 'Wanneer Alles Uitmekaar Val',
    desc: 'Wat doen jy wanneer alles tegelyk verkeerd loop? Vind die volgende tree wat jy vandag kan gee.',
    icon: 'anchor', tint: '#EDEDEF', stroke: '#6A6478',
    boekId: 'wanneer-alles-uitmekaar-val-en-jy-vasgeval-voel-1790863098361',
  },
  {
    id: 'skinderstories', skemaKey: 'skinder', bron: 'plan', total: 8,
    titel: 'Skinderstories',
    desc: 'Wat sê jy as iemand agter jou rug praat? En wat doen jy wanneer jý die storie hoor?',
    icon: 'shield', tint: '#EFEEE9', stroke: '#7A7255',
    boekId: 'skinderstories-1789528369249',
  },
  {
    id: 'gejaagdheid', skemaKey: 'druk', bron: 'plan', total: 8,
    titel: 'Gejaagdheid, Druk en Uitbranding',
    desc: 'Maak weer tyd vir die mense by jou, en leer om sonder skuldgevoel by Jesus te rus.',
    icon: 'leaf', tint: '#E8F1EA', stroke: '#4A7C5E',
    boekId: 'gejaagdheid-druk-en-uitbranding-1788793365814',
  },
  {
    id: 'jesus-se-hart', skemaKey: 'hart', bron: 'plan', total: 5,
    titel: 'Jesus se Hart',
    desc: 'Vyf ontmoetings met Jesus. Kyk hoe Hy reageer wanneer mense met skaamte, skuld of te min na Hom kom.',
    icon: 'heart', tint: '#F8E8EC', stroke: '#9E5E76',
    boekId: 'jesus-se-hart-1780640777588',
  },
  {
    id: 'verander-jou-hart', skemaKey: 'verander', bron: 'plan', total: 5,
    titel: 'Verander Jou Hart',
    desc: 'Vyf dae oor innerlike genesing, vergifnis en liefde wat bly — een hoofstuk per dag.',
    icon: 'heart', tint: '#F3E8F8', stroke: '#8A5E9E',
    boekId: 'verander-jou-hart',
  },
]

export function kryPlan(id) {
  return BOEK_PLANNE.find(p => p.id === id) || null
}

/* Die sleutels in localStorage. Dieselfde VORM as elke ander plan
   (`<x>_completed`, `<x>_lastDay`), sodat LeesplanneLys.jsx se
   `readProgress` hulle sonder 'n eie tak lees. Die `bp_`-voorvoegsel kan met
   geen bestaande plan bots nie. */
export function sleutels(id) {
  return {
    completedKey: `bp_${id}_completed`,
    lastDayKey:   `bp_${id}_lastDay`,
    countKey:     `rp_counted_bp_${id}`,
  }
}

/* As 'n kaart vir LeesplanneLys.jsx se PLANS-lys. */
export function asKaart(p) {
  return {
    id:     `bp-${p.id}`,
    planId: p.id,
    ...sleutels(p.id),
    bookId: p.boekId,
    event:  'open-boekplan',
    icon:   p.icon,
    tint:   p.tint,
    stroke: p.stroke,
    title:  p.titel,
    desc:   p.desc,
    meta:   `${p.total} dae · gratis`,
    total:  p.total,
  }
}

export function deelVan(dag) {
  return Math.ceil(dag / DEEL_GROOTTE)
}

export function deelPad(id, dag) {
  return `/leesplanne/${id}-${deelVan(dag)}.json`
}

/* ── Teks ──
 *
 * Die ENIGSTE opmaak in die dae is die krisislyn as 'n Markdown-skakel:
 * `[0800 567 567](tel:+27800567567?...)`. Die bron het 'n vreemde navraag
 * agter die nommer gehad; dit word hier afgesny. Enigiets anders wat soos
 * opmaak lyk, laat die bouskrif weier — die skerm wys teks, nooit HTML. */
const TEL = /\[([^\]\n]{1,40})\]\((tel:\+?\d{6,15})(?:\?[^)\s]*)?\)/g

export function skoonTeks(t) {
  if (t == null) return ''
  return String(t)
    .replace(/\r\n?/g, '\n')
    .replace(TEL, (_, s, tel) => `[${s}](${tel})`)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/* Gee die eerste stuk opmaak wat NIE die toegelate belskakel is nie, of null. */
export function ongeldigeOpmaak(t) {
  if (!t) return null
  const sonderTel = String(t).replace(TEL, '')
  const m = sonderTel.match(/<\/?[a-z][^>]*>|\[[^\]\n]*\]\([^)]*\)|javascript:/i)
  return m ? m[0] : null
}

/* Een paragraaf in stukke: gewone teks en belskakels. React ontsnap die
   teks self; 'n skakel kry net 'n `tel:`-adres wat ons self gekeur het. */
export function stukke(para) {
  const uit = []
  let by = 0
  for (const m of para.matchAll(TEL)) {
    if (m.index > by) uit.push({ teks: para.slice(by, m.index) })
    uit.push({ teks: m[1], tel: m[2] })
    by = m.index + m[0].length
  }
  if (by < para.length) uit.push({ teks: para.slice(by) })
  return uit
}

/* Woorde wat in die boeke as 'n eie reël 'n afdeling begin. */
const KOPPE = /^(gebed|vraag|vrae|dink hieroor|refleksie|toepassing|oefening|joernaal|vandag se gebed|vandag se vraag|slotgedagte|ter oorweging)\s*:?$/i

export function isKop(para) {
  const p = para.trim()
  if (!p || p.length > 90 || p.includes('\n')) return false
  if (KOPPE.test(p)) return true
  const letters = p.replace(/['’]n\b/g, '').replace(/[^A-Za-zÀ-ÿ]/g, '')
  return letters.length >= 3 && letters === letters.toUpperCase() && !/[.!?]$/.test(p.replace(/[”"’']$/, ''))
}

/* `koppe`: paragrawe wat die dag self as opskrifte merk (Verander Jou Hart se
   opskrifte is in gewone kas, dus kan `isKop` hulle nie raai nie).

   `stye`: { <paragraafnommer vanaf 0>: 'heading' | 'quote' | 'emphasis' |
   'urgent' | 'helpline' } — Jesus en die oorlog om jou geestesgesondheid
   (28 Desember 2026) merk elke paragraaf self. Dra 'n dag `stye`, word NIKS
   geraai nie: 'n paragraaf sonder 'n styl is gewone teks. */
export const STYLE = ['heading', 'quote', 'emphasis', 'urgent', 'helpline']

export function paragrawe(teks, koppe, stye, kursief) {
  const eie = new Set(Array.isArray(koppe) ? koppe : [])
  const metStye = stye && typeof stye === 'object'
  return skoonTeks(teks)
    .split(/\n{2,}/)
    .map(p => p.trim())
    .filter(Boolean)
    .map((p, i) => {
      const st = kursiefStukke(p, kursief?.[i])
      if (metStye) {
        const styl = STYLE.includes(stye[i]) ? stye[i] : null
        return { kop: styl === 'heading', styl, stukke: st }
      }
      return { kop: eie.has(p) || isKop(p), stukke: st }
    })
}

/* Kursiewe woorde in 'n paragraaf: [[begin, einde], …], begin ingesluit en
   einde nie (Radikale Dankbaarheid se `inlineEmphasis`). Die dele tussenin
   gaan steeds deur `stukke`, sodat 'n belskakel 'n skakel bly. 'n Reeks wat
   buite die paragraaf val of oorvleuel, word geïgnoreer — nooit 'n halwe
   woord skuins nie. */
export function kursiefStukke(p, reekse) {
  const lys = (Array.isArray(reekse) ? reekse : [])
    .filter(r => Array.isArray(r) && Number.isInteger(r[0]) && Number.isInteger(r[1]) && r[0] >= 0 && r[1] > r[0] && r[1] <= p.length)
    .sort((a, b) => a[0] - b[0])
  if (!lys.length) return stukke(p)
  const uit = []
  let by = 0
  for (const [b, e] of lys) {
    if (b < by) continue
    if (b > by) uit.push(...stukke(p.slice(by, b)))
    uit.push({ teks: p.slice(b, e), kursief: true })
    by = e
  }
  if (by < p.length) uit.push(...stukke(p.slice(by)))
  return uit
}

/* Die krisisblok in 'n dag: 'urgent' + 'helpline' wat langs mekaar staan,
   word EEN blok. Gee 'n lys van { soort: 'para', p } | { soort: 'nood', dele }. */
export function blokke(paras) {
  const uit = []
  for (const p of paras) {
    const nood = p.styl === 'urgent' || p.styl === 'helpline'
    const laaste = uit[uit.length - 1]
    if (nood && laaste?.soort === 'nood') laaste.dele.push(p)
    else uit.push(nood ? { soort: 'nood', dele: [p] } : { soort: 'para', p })
  }
  return uit
}

/* 'n Gebed met 'n los reël "BID SAAM": die eerste deel is Dewald se gebed vir
   die leser, die res die woorde waarmee die leser self kan begin. */
export function verdeelGebed(t) {
  const s = skoonTeks(t)
  const m = s.split(/\n{2,}BID SAAM\n{2,}/)
  if (m.length !== 2) return { gebed: s, bidSaam: '' }
  return { gebed: m[0].trim(), bidSaam: m[1].trim() }
}

/* ── BID NOU ──
 *
 * Die 100 gebede staan reeds in die app (public/gebede.json, die Bid
 * Nou-skerm). Die plan lees DIESELFDE lêer: 'n tweede kopie sou wegdryf die
 * dag wanneer een gebed reggemaak word. Elke gebed se teks begin met sy eie
 * titel (die PDF se opskrif) — Bid Nou se `stripTitle` haal dit af, en hier
 * ook. Een (61) het 'n punt voor die titel gehad, en sy titel 'n gewone
   aksent (') waar die teks ’ dra. */
const gelyk = t => String(t).replace(/[’‘`]/g, "'")
export function sonderTitel(titel, teks) {
  const t = String(teks || '').replace(/^\s*[.·•-]\s*/, '')
  return gelyk(t).startsWith(gelyk(titel)) ? t.slice(titel.length).trimStart() : t
}

export function gebedeAsPlan(gebede) {
  const lys = [...(gebede || [])].sort((a, b) => a.id - b.id)
  return {
    indeks: lys.map(g => ({ dag: g.id, id: `bid-nou-${String(g.id).padStart(3, '0')}`, titel: g.title })),
    dae:    lys.map(g => ({ dag: g.id, id: `bid-nou-${String(g.id).padStart(3, '0')}`, gebed: skoonTeks(sonderTitel(g.title, g.text)) })),
  }
}

/* ── Waar 'n mens staan ── */

/* "Gaan voort" wys die dag wat sy laas OOPGEMAAK het, behalwe as sy dit klaar
   gemerk het — dan die eerste onvoltooide dag daarna. Die BLADSY waar sy is
   (`lastDay`) en die dae wat GELEES is (`completed`) is twee dinge: 'n mens
   kan dag 200 oopmaak sonder dat dae 1 tot 199 gelees is. */
export function voortgaanDag(lastDay, completed, total) {
  const klaar = new Set(completed || [])
  if (!lastDay) return null
  if (!klaar.has(lastDay)) return lastDay
  for (let d = lastDay + 1; d <= total; d++) if (!klaar.has(d)) return d
  for (let d = 1; d < lastDay; d++) if (!klaar.has(d)) return d
  return null
}

/* 365 Dae van Hoop: watter oordenking hoort by vandag? Dag 1 is 1 Januarie.
   Daar is GEEN verpligte begindatum nie — dit is net 'n knoppie. 29 Februarie
   kry 28 Februarie s'n, en die res van 'n skrikkeljaar skuif nie. Die
   datum kom van buite af (SA-tyd word deur die skerm gelees). */
export function dagVanJaar(jaar, maand, dag) {
  const tot = Date.UTC(jaar, maand - 1, dag) - Date.UTC(jaar, 0, 1)
  let n = Math.round(tot / 86400000) + 1
  const skrikkel = (jaar % 4 === 0 && jaar % 100 !== 0) || jaar % 400 === 0
  if (skrikkel && maand > 2) n -= 1
  if (skrikkel && maand === 2 && dag === 29) n = 59
  return Math.min(365, Math.max(1, n))
}

/* Die lettergrootte van die lees-teks: drie trappies, en 'n foon onthou dit. */
export const GROOTTES = [16, 19, 22]
export function grootteVan(v) {
  const i = parseInt(v, 10)
  return Number.isInteger(i) && i >= 0 && i < GROOTTES.length ? i : 0
}
