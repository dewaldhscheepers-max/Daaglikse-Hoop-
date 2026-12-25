// node api/_luisterboeke.toets.mjs
//
// Die oudioboek-eindpunt deur die EGTE handler, met 'n vals Google agter fetch:
// 'n Firestore in die geheue en die toets-PDF agter 'n Storage-adres. Dit loop
// die hele admin-pad (lys → verwerk → teks → wysig → keur goed → terug) en eis
// die hekke: geen Engelse boek nie, net admin, geen halwe boek na buite nie, en
// 'n telling wat net vir 'n GEREEDE boek tel en nooit 'n veldnaam van buite vat.
import crypto from 'node:crypto'
import { readFileSync } from 'node:fs'

const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 })
process.env.FIREBASE_PRIVATE_KEY = privateKey.export({ type: 'pkcs8', format: 'pem' })
process.env.FIREBASE_CLIENT_EMAIL = 'toets@voorbeeld.local'
process.env.FIREBASE_PROJECT_ID = 'toets-projek'
process.env.SORG_ADMIN_GEHEIM = 'toetsgeheim12345'

const BASIS = 'https://firestore.googleapis.com/v1/projects/toets-projek/databases/(default)/documents'
const PDF_URL = 'https://firebasestorage.googleapis.com/v0/b/toets/o/pdfs%2Frustelose.pdf?alt=media&token=t'
const PDF = readFileSync(new URL('../src/data/toetsdata/luister-toetsboek.pdf', import.meta.url))
const KLANK = n => `https://firebasestorage.googleapis.com/v0/b/toets/o/audio%2Fluisterboeke%2Frustelose_${n}.mp3?alt=media`

/* Firestore in die geheue, in REST-vorm. */
const db = new Map()      // 'versameling/id' → fields
const tellers = {}        // pad → { veld: n }
let pdfHaal = 0
const { naVelde, uitDok } = await import('./_sorgFirestore.mjs')
const sit = (pad, obj) => db.set(pad, naVelde(obj))
const lees = pad => db.has(pad) ? uitDok({ fields: db.get(pad), name: pad }) : null

sit('books/rustelose', { title: 'Rustelose Gedagtes', pdfUrl: PDF_URL, free: true })
sit('books/engels', { title: 'Restless Thoughts', pdfUrl: PDF_URL, taal: 'en' })
sit('books/inkleur', { title: 'Inkleur', pdfUrl: PDF_URL, soort: 'inkleur' })
sit('books/kaal', { title: 'Sonder PDF' })

globalThis.fetch = async (url, o = {}) => {
  url = String(url)
  const metode = o.method || 'GET'
  if (url.startsWith('https://oauth2.googleapis.com/token')) return { ok: true, json: async () => ({ access_token: 'vals' }) }
  if (url === PDF_URL) {
    pdfHaal++
    return { ok: true, status: 200, headers: { get: () => String(PDF.length) }, arrayBuffer: async () => PDF.buffer.slice(PDF.byteOffset, PDF.byteOffset + PDF.length) }
  }
  if (url.endsWith(':commit')) {
    for (const w of JSON.parse(o.body).writes) {
      const pad = w.transform.document.split('/documents/')[1]
      tellers[pad] = tellers[pad] || {}
      for (const ft of w.transform.fieldTransforms) tellers[pad][ft.fieldPath] = (tellers[pad][ft.fieldPath] || 0) + Number(ft.increment.integerValue)
    }
    return { ok: true, json: async () => ({}) }
  }
  if (url.endsWith(':batchGet')) {
    const b = JSON.parse(o.body)
    return { ok: true, json: async () => b.documents.map(d => {
      const v = tellers[d.split('/documents/')[1]]
      return v ? { found: { fields: Object.fromEntries(Object.entries(v).map(([k, n]) => [k, { integerValue: String(n) }])) } } : { missing: d }
    }) }
  }
  if (url.startsWith(BASIS + '/')) {
    const [pad, vraag] = url.slice(BASIS.length + 1).split('?')
    const dele = pad.split('/').map(decodeURIComponent)
    if (dele.length === 1) {          // 'n hele versameling
      const dokke = [...db.entries()].filter(([k]) => k.startsWith(dele[0] + '/')).map(([k, f]) => ({ name: `${BASIS}/${k}`, fields: f }))
      return { ok: true, status: 200, json: async () => ({ documents: dokke }) }
    }
    const sleutel = dele.join('/')
    if (metode === 'GET') return db.has(sleutel) ? { ok: true, status: 200, json: async () => ({ name: sleutel, fields: db.get(sleutel) }) } : { ok: false, status: 404, json: async () => ({}) }
    if (metode === 'DELETE') { db.delete(sleutel); return { ok: true, status: 200, json: async () => ({}) } }
    if (metode === 'PATCH') {
      const masker = new URLSearchParams(vraag).getAll('updateMask.fieldPaths')
      const nuwe = JSON.parse(o.body).fields
      const ou = db.get(sleutel) || {}
      const saam = { ...ou }
      for (const k of masker) { if (k in nuwe) saam[k] = nuwe[k]; else delete saam[k] }
      db.set(sleutel, saam)
      return { ok: true, status: 200, json: async () => ({ name: sleutel, fields: saam }) }
    }
  }
  throw new Error('onverwagte fetch ' + metode + ' ' + url)
}

const { default: handler, skoonParagrawe } = await import('./luisterboeke.mjs')

let goed = 0, sleg = 0
const eis = (n, j, d) => { if (j) goed++; else { sleg++; console.log('✗', n, d !== undefined ? JSON.stringify(d).slice(0, 400) : '') } }
async function roep(body, { admin = true, metode = 'POST' } = {}) {
  const res = { kode: 0, data: null, koppe: {}, status(k) { this.kode = k; return this }, json(d) { this.data = d; return this }, setHeader(k, v) { this.koppe[k] = v } }
  await handler({ method: metode, body, headers: admin ? { 'x-sorg-geheim': 'toetsgeheim12345' } : {} }, res)
  return res
}

/* Net admin. */
eis('lys sonder geheim: 401', (await roep({ doen: 'lys' }, { admin: false })).kode === 401)
eis('verwerk sonder geheim: 401', (await roep({ doen: 'verwerk', id: 'rustelose' }, { admin: false })).kode === 401)

/* Die lys: net die Afrikaanse boek met 'n PDF. */
{
  const r = await roep({ doen: 'lys' })
  const ids = r.data.boeke.map(b => b.id)
  eis('lys: die vaste boeke sonder PDF en die Engelse/inkleur-boek staan nie daar nie', r.kode === 200 && ids.includes('rustelose') && !ids.includes('engels') && !ids.includes('inkleur') && !ids.includes('kaal'), ids)
  eis('lys: status wag', r.data.boeke.find(b => b.id === 'rustelose').status === 'wag')
}

/* 'n Engelse boek word geweier, ook as iemand sy id stuur. */
eis('Engelse boek: geweier', (await roep({ doen: 'verwerk', id: 'engels' })).kode === 404)
eis('vreemde id: 400', (await roep({ doen: 'verwerk', id: '../books/x' })).kode === 400)

/* Verwerk. */
{
  const r = await roep({ doen: 'verwerk', id: 'rustelose' })
  const rek = r.data.rekord
  eis('verwerk: kontrole', r.kode === 200 && rek && rek.status === 'kontrole', r.data)
  eis('verwerk: vier hoofstukke met titels', rek.hoofstukke.length === 4 && rek.hoofstukke[1].titel === 'Hoofstuk 1 — Die gedagtes in die nag', rek.hoofstukke)
  eis('verwerk: wat uitgehaal is, word gestoor', rek.verwyder.kopiereg > 0 && rek.voorbeelde.kopiereg.length > 0)
  eis('verwerk: karakters vir die koste', rek.karakters > 3000, rek.karakters)
  eis('verwerk: die teks per hoofstuk in luisterTeks', db.has('luisterTeks/rustelose__1') && db.has('luisterTeks/rustelose__4') && !db.has('luisterTeks/rustelose__5'))
  eis('verwerk: die PDF een keer gehaal', pdfHaal === 1, pdfHaal)
}

/* Niks na buite voordat dit GEREED is. */
{
  const r = await roep(null, { metode: 'GET', admin: false })
  eis('GET: leeg terwyl dit in kontrole is', r.kode === 200 && r.data.boeke.length === 0, r.data)
  eis('GET: die rand kas dit', /s-maxage=300/.test(r.koppe['Cache-Control']))
}

/* Lees en wysig een hoofstuk. */
{
  const r = await roep({ doen: 'teks', id: 'rustelose', nr: 2 })
  eis('teks: hoofstuk 2', r.kode === 200 && r.data.hoofstuk.paragrawe.length > 5, r.data)
  const p = r.data.hoofstuk.paragrawe
  const nuwe = [...p.slice(0, 2), { teks: 'Dewald se eie reggemaakte sin.' }, ...p.slice(2)]
  const w = await roep({ doen: 'wysig', id: 'rustelose', nr: 2, paragrawe: nuwe })
  eis('wysig: gestoor', w.kode === 200 && w.data.rekord.gewysig && w.data.rekord.hoofstukke[1].gewysig)
  const t = await roep({ doen: 'teks', id: 'rustelose', nr: 2 })
  eis('wysig: die nuwe teks kom terug', t.data.hoofstuk.paragrawe.some(x => x.teks === 'Dewald se eie reggemaakte sin.'))
  eis('wysig: gemors geweier', (await roep({ doen: 'wysig', id: 'rustelose', nr: 2, paragrawe: 'x' })).kode === 400)
  eis('wysig: onbekende hoofstuk', (await roep({ doen: 'wysig', id: 'rustelose', nr: 99, paragrawe: nuwe })).kode === 400)
}
eis('skoonParagrawe: beheerkarakters en lee paragrawe uit', JSON.stringify(skoonParagrawe([{ teks: 'a\u0000b' }, { teks: '  ' }, { teks: 'K', kop: true }, { teks: 'x', kop: 'ja' }])) === JSON.stringify([{ teks: 'a b' }, { teks: 'K', kop: true }, { teks: 'x' }]))

/* Keur goed. */
eis('keurGoed: sonder stem', (await roep({ doen: 'keurGoed', id: 'rustelose' })).kode === 400)
eis('keurGoed: Engelse stem geweier', (await roep({ doen: 'keurGoed', id: 'rustelose', stem: 'en-US-JennyNeural' })).kode === 400)
{
  const r = await roep({ doen: 'keurGoed', id: 'rustelose', stem: 'af-ZA-AdriNeural' })
  eis('keurGoed: goedgekeur', r.kode === 200 && lees('luisterboeke/rustelose').status === 'goedgekeur' && lees('luisterboeke/rustelose').stem === 'af-ZA-AdriNeural', r.data)
  eis('keurGoed: nie twee keer nie', (await roep({ doen: 'keurGoed', id: 'rustelose', stem: 'af-ZA-AdriNeural' })).kode === 409)
  const t = await roep({ doen: 'terug', id: 'rustelose' })
  eis('terug: weer in kontrole', t.kode === 200 && lees('luisterboeke/rustelose').status === 'kontrole')
}

/* Die telling: net vir 'n GEREEDE boek. */
eis('tel: nie-gereede boek → 404', (await roep({ doen: 'tel', boek: 'rustelose' }, { admin: false })).kode === 404)
eis('tel: vreemde id → 400', (await roep({ doen: 'tel', boek: 'a.b' }, { admin: false })).kode === 400)
eis('tel: geen skryf tot dusver', Object.keys(tellers).length === 0, tellers)

/* Die werkstroom het klaar gemaak — dan is die boek GEREED. */
{
  const rek = lees('luisterboeke/rustelose')
  sit('luisterboeke/rustelose', { ...rek, status: 'gereed', hoofstukke: rek.hoofstukke.map(h => ({ ...h, url: KLANK(h.nr), duur: 300 + h.nr })) })
  const r = await roep(null, { metode: 'GET', admin: false })
  const boek = r.data.boeke[0]
  eis('GET: die gereede boek', r.data.boeke.length === 1 && boek.id === 'rustelose' && boek.hoofstukke.length === 4 && boek.duur === 1210, r.data)
  eis('GET: geen interne velde', !('vlae' in boek) && !('voorbeelde' in boek) && !('pdfUrl' in boek) && !JSON.stringify(boek).includes('paragrawe'), Object.keys(boek))

  const t = await roep({ doen: 'tel', boek: 'rustelose' }, { admin: false })
  eis('tel: 200', t.kode === 200, t.data)
  const alles = Object.values(tellers).reduce((s, v) => ({ luister: (s.luister || 0) + (v.luister || 0), b: (s.b || 0) + (v.boek_rustelose || 0) }), {})
  eis('tel: luister + per boek, op tellers/luisterboeke', alles.luister === 1 && alles.b === 1 && Object.keys(tellers).every(p => /^tellers\/luisterboeke(_s\d)?$/.test(p)), tellers)
  eis('tel: NIE op die e-boekteller nie', !Object.keys(tellers).some(p => p.includes('ebooks') || p.includes('stats')))
  const tl = await roep({ doen: 'tellers' })
  eis('tellers: admin sien die getal', tl.data.tellers.luister === 1 && tl.data.tellers.boek_rustelose === 1, tl.data)
  eis('tellers: nie sonder geheim nie', (await roep({ doen: 'tellers' }, { admin: false })).kode === 401)

  /* 'n Hoofstuk oor maak. */
  const h = await roep({ doen: 'hermaak', id: 'rustelose', nr: 3 })
  eis('hermaak: net hoofstuk 3 gemerk', h.kode === 200 && lees('luisterboeke/rustelose').hoofstukke.filter(x => x.hermaak).map(x => x.nr).join() === '3')

  /* 'n NUWE PDF: die boek word weer verwerk, maar die ou klank bly lewendig. */
  sit('books/rustelose', { title: 'Rustelose Gedagtes', pdfUrl: PDF_URL, free: true, pdfOpgelaai: 12345 })
  const v = await roep({ doen: 'verwerk', id: 'rustelose' })
  eis('nuwe PDF: in kontrole, met die ou klank in lewendig', v.data.rekord.status === 'kontrole' && v.data.rekord.lewendig && v.data.rekord.lewendig.hoofstukke[0].url === KLANK(1), v.data.rekord.lewendig)
  const g = await roep(null, { metode: 'GET', admin: false })
  eis('nuwe PDF: die ou oudioboek speel nog', g.data.boeke.length === 1 && g.data.boeke[0].hoofstukke[0].url === KLANK(1), g.data)
  const l = await roep({ doen: 'lys' })
  eis('nuwe PDF: lys sê nie meer nuwePdf nie (weergawe nou bygewerk)', !l.data.boeke.find(b => b.id === 'rustelose').nuwePdf)
}

/* 'n Stukkende PDF: misluk, nooit gereed nie. */
{
  sit('books/stukkend', { title: 'Stukkend', pdfUrl: 'https://firebasestorage.googleapis.com/v0/b/toets/o/pdfs%2Fstukkend.pdf?alt=media' })
  const ouFetch = globalThis.fetch
  globalThis.fetch = async (u, o) => String(u).includes('stukkend.pdf') ? { ok: true, status: 200, headers: { get: () => '10' }, arrayBuffer: async () => new TextEncoder().encode('nie n pdf').buffer } : ouFetch(u, o)
  const r = await roep({ doen: 'verwerk', id: 'stukkend' })
  globalThis.fetch = ouFetch
  eis('stukkende PDF: misluk met \'n rede', r.data.status === 'misluk' && lees('luisterboeke/stukkend').status === 'misluk' && lees('luisterboeke/stukkend').fout, r.data)
}

console.log(`\n_luisterboeke: ${goed} goed, ${sleg} sleg`)
process.exit(sleg ? 1 : 0)
