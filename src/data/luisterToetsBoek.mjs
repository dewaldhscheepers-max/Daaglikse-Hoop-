/* 'n Nagemaakte boek vir die oudioboek-toetse — die vorm wat pdf.js gee.
 *
 * Die teks is geskryf vir die toets en is NIE uit 'n boek van Dewald nie. Die
 * uitleg boots 'n gewone A5-e-boek na: 'n titelblad, 'n kopieregblad, 'n
 * inhoudsopgawe, 'n lopende kop met die boek se naam, bladsynommers onderaan,
 * en 'n advertensieblad agterin. */
export const LIGGAAM = 11
const KAR = 6.4            // breedte per karakter by die liggaam se grootte (DejaVu op 11pt, plus speling)
const KOLOM = 470          // die teks se breedte
const BO = 70, ONDER = 730, REEL = 14, PARA_GAPING = 10

const HOOFSTUKKE = [
  { kop: ['Voorwoord'], titel: 'Voorwoord', paras: [
    'Hierdie boek is geskryf vir die mens wat snags wakker lê. Jy is nie alleen nie, en jou gedagtes is nie die laaste woord oor jou lewe nie.',
    'Lees stadig. Lees een hoofstuk op \'n slag, en gee jouself tyd om stil te word voordat jy verder gaan. Die boek kan ook op www.dewaldscheepers.com gelees word, maar die woorde bly dieselfde.',
  ] },
  { kop: ['Hoofstuk 1', 'Die gedagtes in die nag'], titel: 'Hoofstuk 1 — Die gedagtes in die nag', paras: [
    'Dit begin altyd klein. \'n Gedagte oor môre, \'n vraag oor iets wat jy gesê het, \'n vrees wat geen naam het nie. Voor jy weet, is dit twee-uur in die oggend en jou hart klop asof jy gehardloop het.',
    'Die Bybel ken hierdie oomblik. Dawid skryf in Psalm 23:1 dat die Here sy herder is, en hy skryf dit nie as iemand wat nooit bang was nie. Hy het 3 keer op een nag gebid en elke keer weer begin. Wat hy ontdek het, kan jy ook ontdek. Dit sal verander hoe jy na jouself kyk wanneer die nag lank is en die oggend nie wil kom nie, en dit sal jou leer dat rus nie iets is wat jy verdien nie maar iets wat jy ontvang.',
    'Jou gedagtes is nie jy nie. Hulle is besoekers, en jy hoef nie vir elkeen tee te maak nie.',
  ], skeiding: 2, extra: [
    'Ons sal in die volgende hoofstuk kyk na wat Jesus self oor bekommernis gesê het, en waarom Hy dit so eenvoudig gestel het dat \'n kind dit kan verstaan.',
  ], gebed: 'Here, ek gee my gedagtes vir U. Neem hulle vannag en gee my rus. Amen.' },
  { kop: ['Hoofstuk 2', 'Moenie bekommerd wees nie'], titel: 'Hoofstuk 2 — Moenie bekommerd wees nie', paras: [
    'In Matteus 6:25-34 sê Jesus vir sy dissipels dat hulle nie bekommerd moet wees oor wat hulle sal eet of aantrek nie. Hy wys na die voëls en die blomme, en Hy vra \'n eenvoudige vraag: wie van julle kan deur hom te bekommer een uur by sy lewe voeg?',
    'Bekommernis voel soos verantwoordelikheid. Dit voel asof ons iets doen. Maar dit dra niks nie; dit maak net die vrag swaarder vir die een wat dit reeds dra. Die Vader weet wat jy nodig het nog voordat jy dit vra, en Hy is nie moeg vir jou vrae nie.',
    'Probeer vanaand iets klein. Skryf drie dinge neer wat jou pla, en skryf langs elkeen: dit is in U hand.',
  ], gebed: 'Vader, U weet wat ek nodig het. Help my om dit te glo. Amen.' },
  { kop: ['Hoofstuk 3', 'Rus is \'n geskenk'], titel: 'Hoofstuk 3 — Rus is \'n geskenk', paras: [
    'Jesus sê in Matteus 11:28 vir almal wat vermoeid en belas is dat hulle na Hom toe moet kom, en Hy sal hulle rus gee. Let op die woord gee. Rus word nie verdien nie. Dit word ontvang, soos \'n kind wat aan die slaap raak op sy pa se skoot omdat hy weet hy is veilig.',
    'Wanneer jy vannag wakker word, hoef jy nie te veg nie. Sê net sy naam. Hy is reeds daar.',
  ], gebed: 'Here Jesus, ek kom na U toe. Ek is moeg. Gee my u rus. Amen.' },
]

export const egteHoofstukke = HOOFSTUKKE.map(h => h.titel)

/* Breek 'n paragraaf in reëls soos 'n uitleg-program dit sou doen. Een woord
   word met 'n koppelteken afgebreek (die "ver-ander"-geval). */
function reelsVan(teks) {
  const woorde = teks.split(' ')
  const maks = Math.floor(KOLOM / KAR)
  const uit = []
  let reel = ''
  for (let i = 0; i < woorde.length; i++) {
    const w = woorde[i]
    if (w === 'verander' && teks.includes('Dit sal verander hoe')) {
      /* Dwing 'n afbreking hier — sit "ver-" aan die einde van 'n reël. */
      uit.push((reel ? reel + ' ' : '') + 'ver-'); reel = 'ander'
      continue
    }
    const probeer = reel ? reel + ' ' + w : w
    if (probeer.length > maks && reel) { uit.push(reel); reel = w }
    else reel = probeer
  }
  if (reel) uit.push(reel)
  return uit
}

export function maakBoek() {
  const bladsye = []
  const egteParagrawe = []
  let bladsy = null, y = 0
  const nuweBladsy = () => {
    bladsy = { breedte: 600, hoogte: 800, reels: [] }
    bladsye.push(bladsy)
    y = BO
  }
  const sluitBladsy = (metKop = true) => {
    if (!bladsy) return
    const nr = bladsye.length          // die gedrukte bladsynommer
    if (metKop) bladsy.reels.unshift({ teks: 'Rustelose Gedagtes', x: 250, y: 30, h: 8, w: 90 })
    bladsy.reels.push({ teks: String(nr), x: 296, y: 765, h: 9, w: 10 })
  }
  const reel = (teks, h = LIGGAAM, x = 60) => {
    if (y + REEL > ONDER) { sluitBladsy(); nuweBladsy() }
    bladsy.reels.push({ teks, x, y, h, w: Math.min(KOLOM, teks.length * KAR * (h / LIGGAAM)) })
    y += h === LIGGAAM ? REEL : h * 1.4
  }
  /* Uitgevul, soos 'n boek: elke reël behalwe die laaste vul die kolom. */
  const paragraaf = teks => {
    egteParagrawe.push(teks)
    const rr = reelsVan(teks)
    rr.forEach((r, i) => { reel(r); if (i < rr.length - 1) bladsy.reels[bladsy.reels.length - 1].w = KOLOM })
    y += PARA_GAPING
  }

  /* Titelblad */
  bladsye.push({ breedte: 600, hoogte: 800, reels: [
    { teks: 'Rustelose Gedagtes', x: 150, y: 250, h: 28, w: 300 },
    { teks: 'Verander jou denke. Verander jou lewe.', x: 170, y: 300, h: 14, w: 260 },
    { teks: 'Dewald Scheepers', x: 240, y: 600, h: 12, w: 110 },
  ] })
  /* Kopieregblad */
  bladsye.push({ breedte: 600, hoogte: 800, reels: [
    { teks: '© 2026 Dewald Scheepers', x: 60, y: 500, h: 9, w: 120 },
    { teks: 'Alle regte voorbehou. Geen gedeelte van hierdie boek mag sonder', x: 60, y: 514, h: 9, w: 300 },
    { teks: 'skriftelike toestemming gereproduseer word nie.', x: 60, y: 528, h: 9, w: 220 },
    { teks: 'ISBN 978-0-620-12345-6', x: 60, y: 550, h: 9, w: 120 },
    { teks: 'Uitgegee deur Daaglikse Hoop, Pretoria', x: 60, y: 564, h: 9, w: 190 },
    { teks: 'Omslagontwerp: Daaglikse Hoop', x: 60, y: 578, h: 9, w: 150 },
  ] })
  /* Inhoudsopgawe */
  bladsye.push({ breedte: 600, hoogte: 800, reels: [
    { teks: 'Inhoud', x: 60, y: 80, h: 20, w: 80 },
    { teks: 'Voorwoord ........................ 4', x: 60, y: 130, h: LIGGAAM, w: 400 },
    { teks: 'Hoofstuk 1 Die gedagtes in die nag ........ 5', x: 60, y: 150, h: LIGGAAM, w: 400 },
    { teks: 'Hoofstuk 2 Moenie bekommerd wees nie ........ 7', x: 60, y: 170, h: LIGGAAM, w: 400 },
    { teks: 'Hoofstuk 3 Rus is \'n geskenk ........ 9', x: 60, y: 190, h: LIGGAAM, w: 400 },
    { teks: 'Oor die skrywer ........ 11', x: 60, y: 210, h: LIGGAAM, w: 400 },
  ] })

  /* Die liggaam — elke hoofstuk op 'n nuwe bladsy, en die teks rek oor
     genoeg bladsye dat koppe en nommers herhaal. */
  for (const h of HOOFSTUKKE) {
    if (bladsy) sluitBladsy()
    nuweBladsy()
    for (const k of h.kop) { bladsy.reels.push({ teks: k, x: 60, y, h: 20, w: k.length * 10 }); y += 30 }
    y += 10
    for (const p of h.paras) paragraaf(p)
    if (h.skeiding) {
      reel('* * *', LIGGAAM, 280); y += PARA_GAPING
      for (const p of h.extra) paragraaf(p)
    }
    /* Vul tot die hoofstuk 'n paar bladsye lank is. */
    for (let i = 0; i < 9; i++) paragraaf(`Dit is die ${['eerste', 'tweede', 'derde', 'vierde', 'vyfde', 'sesde', 'sewende', 'agtste', 'negende'][i]} gedagte in hierdie deel. Die Here is naby aan elkeen wat Hom aanroep, en Hy hoor die stil gebed net so goed soos die harde een. Wanneer jy nie weet wat om te sê nie, is sy naam genoeg. Hy ken jou hart en Hy is nie haastig nie.`)
    if (h.gebed) {
      reel('Gebed', 13); y += 6
      paragraaf(h.gebed)
    }
  }
  sluitBladsy()

  /* Advertensies en 'n los webwerf agterin. */
  nuweBladsy()
  bladsy.reels.push(
    { teks: 'Besoek ons by www.dewaldscheepers.com/go vir meer gratis e-boeke.', x: 60, y: 100, h: LIGGAAM, w: 360 },
    { teks: 'Volg ons op Facebook en YouTube.', x: 60, y: 120, h: LIGGAAM, w: 180 },
    { teks: 'www.dewaldscheepers.com', x: 60, y: 140, h: LIGGAAM, w: 130 },
  )
  sluitBladsy(false)

  const gemors = ['ISBN', '978-0-620', '©', 'Alle regte voorbehou', 'Uitgegee deur', 'Omslagontwerp', '........', 'Inhoud\n',
    'Besoek ons by', 'Volg ons op Facebook', '* * *', 'Rustelose Gedagtes\n', 'ver-', 'Verander jou denke']
  return { bladsye, egteParagrawe, egteHoofstukke, gemors }
}
