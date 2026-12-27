/* Die weke soos Dewald hulle geskryf het.
 *
 * Dit is nie die lewende data nie — die lewende data staan in Firestore en
 * word deur die admin geredigeer. Hierdie is die BRON: die teks wat Dewald
 * geskryf het, sodat hy dit met een knoppie in die vorm kan laai in plaas van
 * dit oor te tik.
 *
 * ── Week 1 tot 24 is op 16 Augustus 2026 UITGEHAAL ──
 *
 * Dewald skryf die hele program oor. Hulle is nie hier begrawe nie — hulle
 * staan in die geskiedenis by commit d2321d0:
 *
 *     git show d2321d0:src/data/volgJesusWeke.js
 *
 * MOENIE hulle terugplak sonder dat Dewald vra nie. Die punt van die oorskryf
 * is juis dat die ou weergawes weg is.
 *
 * Week 1 self is al 'n paar keer oorgeskryf. Hierdie is die weergawe waarin
 * die troon-vraag die punt word: nie hoeveel plek Jesus in jou lewe het nie,
 * maar wie op die troon sit.
 *
 * Die videoId's is leeg. Hulle word in die admin geplak sodra die video op
 * YouTube is — presies soos Sorg s'n.
 *
 * Elke Skrifverwysing hierin is teen die GAB in public/gab/ gekeur; sien
 * volgJesus.toets.mjs. Die keuses bly Dewald s'n om na te gaan.
 */

export const WEKE = {
  /* ── Week 1, heeltemal oorgeskryf op 18 Augustus 2026 ──
   *
   * Dewald: "Hierdie dokument vervang die vorige Week 1 volledig. Moenie enige
   * ou Week 1-inhoud, ou stemboodskap, YouTube-video of vorige transkripsie
   * met hierdie weergawe meng nie."
   *
   * Die ou weergawe staan in die geskiedenis by commit 60682d3. MOENIE dit
   * terugplak nie.
   *
   * Wat die GEBRUIKER sien, staan nie meer in hierdie plat velde nie — dit is
   * 'n pad van stappe in src/data/volgJesusWeek1.js. Hierdie rekord bly bestaan
   * omdat die admin, die publiseer-hek en die openbare eindpunt daaraan hang:
   * die titel, die skrif, die vyf kontroles en `gepubliseer` loop steeds
   * hierdeur.
   *
   * `videoId` is opsetlik LEEG. Daar is geen video vir hierdie week nie; die
   * hoofboodskap is die stemboodskap, en sy adres word in die admin geplak. */
  1: {
    weeknommer: 1,
    titel: 'Wie sê jý is Jesus?',
    doel:
      'Nie om alles oor Jesus binne een week te verstaan nie, en nie om iemand skuldig genoeg te laat voel om groot beloftes te maak nie. Hierdie week het een doel: kyk weer na Jesus. Lees wat die Evangelies oor Hom sê, kyk eerlik na die beeld wat jy van Hom gevorm het, kyk na wat jou gewone lewe wys oor Wie werklik die laaste sê het — en begin self antwoord.',
    weekKern:
      'Jy kan Jesus se Naam ken, kerk toe gaan en Bybelverse ken — en steeds nog moet ontdek Wie Hy werklik is.',
    /* KORT. Dewald: "Moenie die huidige lang openingsblad gebruik nie ...
       Geen verdere intro." */
    openingskerm:
      'Jy hoef nie hierdie week alles uit te werk nie.\n\n' +
      'Ons begin net by Jesus.\n\n' +
      'Lees wat die Evangelies oor Hom s\u00ea. Luister. Wees eerlik.\n\n' +
      'En kyk waar hierdie vraag jou raak: Wie s\u00ea j\u00fd is Jesus?',
    primereSkrif: 'Matteus 16:13\u201317',
    ondersteunendeSkrif: 'Johannes 1:1\u201318',
    /* Geen video. Die hoofboodskap is die stemboodskap. */
    videoId: '',
    stemboodskapUrl: '',
    kernwaarheid:
      'Jy kan Jesus se Naam ken, kerk toe gaan en Bybelverse ken \u2014 en steeds nog moet ontdek Wie Hy werklik is.',
    eenSin:
      'Jy kan nie die kruis vir jou skuld vat en die troon vir jouself hou nie.',
    privaatRefleksie:
      'As ek heeltemal eerlik is, dink ek meestal aan Jesus as\u2026',
    gehoorsaamheidStap:
      'Kyk hierdie week een keer eerlik na een area van jou lewe \u2014 en vra wat dit wys oor wie werklik die laaste s\u00ea het.',
    gebed:
      'Here Jesus, ek wil U nie net ken uit wat ander mense oor U s\u00ea nie. Ek wil U self beter leer ken. Waar ek U te klein gemaak het, wys my. Waar ek net na U toe kom wanneer ek iets nodig het, leer my om ook by U te bly. Amen.',
    wallpaper: '/beelde/vj-w1-wallpaper.webp',
    moreTeaser:
      'M\u00f4re: ons hou vir \u2019n paar minute op vra wat Jesus vir ons kan doen, en kyk net na Wie Hy is.',
    dag1Titel: 'Wie s\u00ea j\u00fd is Jesus?',
    dag2Titel: 'Kyk self na Jesus',
    dag3Titel: 'Waar raak dit jou lewe?',
    dag4Titel: 'Volg ek Jesus soos Hy werklik is?',
    dag5Titel: 'Wie s\u00ea j\u00fd nou is Jesus?',
    groepVraag1:
      'Waarom is dit makliker om te vertel wat ander mense van Jesus glo as om self te antwoord?',
    groepVraag2:
      'Watter kleiner weergawes van Jesus vorm ons maklik \u2014 Jesus net as probleemoplosser, net as goeie leermeester, of \u2019n Jesus wat altyd met my saamstem?',
    groepVraag3:
      'Wat wys Johannes 1 wat enige t\u00e9 klein beeld van Jesus uitdaag?',
    groepVraag4:
      'Die stemboodskap vra: wie sit op die troon van jou lewe? Hoe kan iemand s\u00ea Jesus is Here, maar steeds in sekere dele van sy lewe self die laaste s\u00ea probeer h\u00ea?',
    fasiliteerderHoofpunt:
      'Jou een taak is om mense te help om na Jesus te kyk. Jy hoef nie elke vraag te kan antwoord of almal te oortuig nie. Wanneer die gesprek afdwaal: "Wat wys die teks vir ons oor Jesus?"',
    fasiliteerderGrens:
      'Die vraag "Wie s\u00ea j\u00fd is Jesus?" is persoonlik, maar dit beteken NIE dat elkeen self besluit Wie Jesus vir hulle is nie. Die Evangelies bepaal die inhoud van die antwoord; ons antwoord op Jesus, ons skep Hom nie. Moenie beweer dat Jesus Caesarea Filippi gekies het om Sy dissipels van openbare opinie te isoleer nie \u2014 Matteus gee nie daardie motief nie. Moenie maak asof Petrus reeds alles van Jesus se lyding en kruis verstaan het nie.',
    pastoraleRisiko: 'medium',
  },

  /* ── Week 2 ──
   *
   * Dewald het dit lyn vir lyn taalversorg en die fasiliteerder-afdeling
   * doelbewus uitgelaat. Daardie twee velde is dus nie meer verplig nie — die
   * fasiliteerder-gids is in elk geval van die skerm af weg. */
  2: {
    weeknommer: 2,
    titel: 'Wanneer versoeking kom',
    doel:
      'Om by Jesus te leer hoe om versoeking te herken, vooraf in die waarheid vas te staan, die uitweg te kies en gehoorsaam te bly.',
    weekKern:
      'Nie elke stem wat met jou praat, verdien dat jy hom glo nie.',
    openingskerm:
      'Jesus is versoek \u2014 maar Hy het nie toegegee nie.\n\n'
      + 'Hierdie week kyk ons hoe versoeking werk, waar dit ons probeer vasvang en hoe Jesus daarop reageer.\n\n'
      + 'Die doel is nie om nooit weer versoek te word nie, maar om te leer hoe om gehoorsaam te bly wanneer versoeking kom.',
    primereSkrif: 'Matteus 4:1\u201311',
    ondersteunendeSkrif: 'Jakobus 1:13\u201316',
    videoId: '',
    stemboodskapUrl: '',
    kernwaarheid:
      'Nie elke stem wat met jou praat, verdien dat jy hom glo nie.',
    eenSin:
      'Die sterkste \u201cnee\u201d vir versoeking begin met \u2019n dieper \u201cja\u201d vir Jesus.',
    privaatRefleksie:
      'Waarmee onderhandel ek steeds, terwyl ek eintlik reeds weet wat gehoorsaamheid aan Jesus van my vra?',
    gehoorsaamheidStap:
      'Bou jou persoonlike plan. WANNEER: wanneer is ek gewoonlik die kwesbaarste? DIE LEUEN: wat probeer die versoeking my laat glo? DIE WAARHEID: wat s\u00ea God se Woord? DIE AKSIE: wat gaan ek onmiddellik doen wanneer die versoeking weer kom? Hou dit eenvoudig genoeg dat jy dit werklik sal gebruik.',
    gebed:
      'Hemelse Vader, dankie dat Jesus vir ons gewys het hoe gehoorsaamheid lyk wanneer versoeking kom. Leer my om nie elke stem te glo wat met my praat nie. Wys my waar ek maklik getrek word. B\u00eare U Woord diep in my hart, sodat ek reeds weet wat waar is wanneer die druk kom. Gee my die nederigheid om die uitweg te neem wanneer ek versoek word. En bo alles: laat my liefde vir Jesus al hoe dieper word. Ek wil nie net beter word om \u201cnee\u201d te s\u00ea nie. Ek wil al hoe dieper \u201cja\u201d s\u00ea vir Jesus. In Jesus se Naam. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'M\u00f4re: ons kyk na die plek waar jy die maklikste getrek word \u2014 en hoekom dit juis daar gebeur.',
    dag1Titel: 'Nie elke stem verdien dat jy dit glo nie',
    dag2Titel: 'Ken jou swak plek',
    dag3Titel: 'Weet vooraf wat waar is',
    dag4Titel: 'Maak afstand',
    dag5Titel: 'Kies wie jy volg',
    groepVraag1:
      'Watter deel van Jesus se reaksie op versoeking in Matteus 4 het jou die meeste getref, en waarom?',
    groepVraag2:
      'Waarom is dit belangrik om jou swak plekke te ken voordat versoeking kom?',
    groepVraag3:
      'Wat is die verskil tussen om bloot teen versoeking te probeer veg en om vooraf \u2019n praktiese uitweg te beplan?',
    groepVraag4:
      'Wat beteken hierdie sin vir jou: \u201cDie sterkste \u2018nee\u2019 vir versoeking begin met \u2019n dieper \u2018ja\u2019 vir Jesus\u201d?',
    fasiliteerderHoofpunt: '',
    fasiliteerderGrens: '',
    pastoraleRisiko: 'medium',
  },

  /* ── Week 3 ──
   *
   * Dewald het die hele week geskryf en gestuur — die dae staan in
   * src/data/volgJesusWeek3.js. Hierdie rekord is net die plat velde vir die
   * publiseer-hek, sodat hy hulle met "↓ Laai die geskrewe teks" in een
   * knoppie in die vorm kan laai in plaas van dit oor te tik. */
  3: {
    weeknommer: 3,
    titel: 'Kom, volg My',
    doel:
      'Om mense te help verstaan dat om Jesus te volg beteken om Sy roepstem te beantwoord, Sy wil bo jou eie te kies, Sy Woord te vertrou, Hom bo Sy gawes te kies en na Hom toe terug te keer wanneer jy misluk.',
    weekKern:
      'Jesus roep jou nie om eers alles reg te kry en Hom dan te volg nie. Hy roep jou om Hom te volg en jou lewe onder Sy leiding te plaas.',
    openingskerm:
      'Jesus roep jou nie net om in Hom te glo nie.\n\n' +
      'Hy roep jou om Hom te volg.\n\n' +
      'Om Jesus te volg beteken dat Hy die rigting van jou lewe bepaal — wanneer dit maklik is, wanneer dit jou iets kos, wanneer jy teleurgesteld is, wanneer dinge goed gaan en selfs wanneer jy misluk.',
    primereSkrif: 'Lukas 9:23',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    kernwaarheid:
      'Jesus roep jou nie om eers alles reg te kry en Hom dan te volg nie. Hy roep jou om Hom te volg en jou lewe onder Sy leiding te plaas.',
    eenSin:
      'Jesus roep jou nie net op die dag waarop jy begin nie. Hy roep jou elke dag weer: “Volg My.”',
    privaatRefleksie:
      'Wat beteken dit op hierdie stadium van my lewe prakties om Jesus te volg?',
    gehoorsaamheidStap:
      'Identifiseer een konkrete area waarin Jesus se Woord reeds vir jou duidelik is, en neem hierdie week die volgende gehoorsame stap.',
    gebed:
      'Here Jesus, ek wil U nie net ken nie; ek wil U volg. Leer my om U te vertrou, U te gehoorsaam, U bo alles te kies en na U toe terug te gaan wanneer ek val. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: ons kyk na wat dit kos om Jesus te volg wanneer Sy wil met joune bots.',
    dag1Titel: 'Kom, volg My',
    dag2Titel: 'Wanneer dit jou iets kos',
    dag3Titel: 'Gee vir Jesus jou leë boot',
    dag4Titel: 'Volg jy Jesus vir Jesus?',
    dag5Titel: 'Wanneer jy misluk, hardloop na Jesus',
    groepVraag1:
      'Wat beteken Jesus se woorde “Volg My” prakties vir jou lewe?',
    groepVraag2:
      'Waar moet Jesus se Woord tans swaarder weeg as jou eie ervaring of teleurstelling?',
    groepVraag3:
      'Hoe kan ons onderskei tussen om Jesus vir Sy seëninge te volg en om Jesus te volg omdat ons Hom liefhet?',
    groepVraag4:
      'Wat leer Petrus se reaksies in Lukas 5 en Johannes 21 jou oor sonde, genade en mislukking?',
    fasiliteerderHoofpunt: '',
    fasiliteerderGrens: '',
    pastoraleRisiko: 'laag',
  },

  /* ── Week 4 ──
   *
   * Dewald het die hele week geskryf en gestuur — die dae staan in
   * src/data/volgJesusWeek4.js. Hierdie rekord is net die plat velde vir die
   * publiseer-hek, sodat hy hulle met "↓ Laai die geskrewe teks" in een
   * knoppie in die vorm kan laai in plaas van dit oor te tik. */
  4: {
    weeknommer: 4,
    titel: 'Laat Jesus dit omkeer',
    doel:
      'Om die gebruiker te help ontdek dat om Jesus te volg nie net beteken dat ons Hom vra om ons te troos en te seën nie. Dit beteken ook dat ons Hom toelaat om te wys wat verkeerd staan, dit te konfronteer en ons lewe terug te bring na wat God bedoel het.',
    weekKern:
      'Om Jesus te volg, beteken dat jy Hom nie net vra om te seën wat reg is nie, maar Hom ook toelaat om om te keer wat verkeerd staan.',
    openingskerm:
      'Ons vra maklik vir Jesus om ons lewe te seën.\n\n'
      + 'Maar wat as iets eers moet verander?\n\n'
      + 'Hierdie week kyk ons na die Jesus wat vrug soek, verkeerde dinge konfronteer en plek maak vir wat God bedoel het.\n\n'
      + 'Om Hom te volg, beteken ook: “Here, U mag omkeer wat verkeerd staan.”',
    primereSkrif: 'Markus 11:11–21',
    ondersteunendeSkrif: 'Hebreërs 10:19–25',
    videoId: '',
    stemboodskapUrl: '',
    kernwaarheid:
      'Om Jesus te volg, beteken dat jy Hom nie net vra om te seën wat reg is nie, maar Hom ook toelaat om om te keer wat verkeerd staan.',
    eenSin:
      'Moenie net vir Jesus vra om alles in jou lewe gemaklik te maak nie. Gee Hom ook toestemming om dit wat verkeerd staan, om te keer.',
    privaatRefleksie:
      'Wat in my lewe hoop ek Jesus sal seën, terwyl ek diep binne weet dit moet eintlik verander?',
    gehoorsaamheidStap:
      'Kies hierdie week een ding wat verkeerd staan en neem een konkrete stap om dit terug te bring onder Jesus se heerskappy. Nie tien dinge nie. Een.',
    gebed:
      'Here Jesus, ek wil U nie net volg wanneer U my troos en seën nie. Gee my die nederigheid om U ook toe te laat om te wys wat verkeerd staan. Keer om wat tussen my en U staan, en laat my lewe die vrug dra wat U soek. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: ons kyk na wat stadig ’n plek ingeneem het wat net God behoort te hê.',
    dag1Titel: 'Nie net blare nie',
    dag2Titel: 'Wat het te groot geword?',
    dag3Titel: 'Wat staan in die pad?',
    dag4Titel: 'Jesus het die tafels omgekeer',
    dag5Titel: 'Wat bly nou anders?',
    groepVraag1:
      'Jesus het reeds die vorige dag na die tempel gekyk voordat Hy teruggekom en opgetree het. Wat leer dit vir jou oor die verskil tussen impulsiewe woede en doelbewuste konfrontasie?',
    groepVraag2:
      'Hoe kan iemand baie godsdienstige “blare” hê, maar min werklike vrug? En hoe kan ons dit in onsself raaksien sonder om ander mense te veroordeel?',
    groepVraag3:
      'Nadat Jesus in die tempel opgetree het, kom gebroke mense na Hom toe. Wat leer dit ons oor waarom Jesus soms dinge uit die pad verwyder?',
    groepVraag4:
      'Wat verander wanneer ’n dissipel ophou bid “Here, seën wat ek doen” en begin bid “Here, wys my wat moet verander”?',
    fasiliteerderHoofpunt: '',
    fasiliteerderGrens: '',
    pastoraleRisiko: 'medium',
  },
  5: {
    weeknommer: 5,
    titel: 'Hoekom doop?',
    doel:
      'Om te verstaan dat doop jou nie red nie, maar dat dit ’n belangrike stap van geloof en gehoorsaamheid aan Jesus is.',
    weekKern:
      'Jesus red. Doop wys: Ek vertrou Hom, ek behoort aan Hom en ek wil Hom volg.',
    openingskerm:
      'Jesus het doop nie as iets onbelangriks behandel nie.\n\n'
      + 'Hierdie week kyk ons na wat doop beteken, wat dit vir ons wys en waarom dit ’n belangrike stap van gehoorsaamheid aan Jesus is.\n\n'
      + 'Die vraag is nie “Is ek goed genoeg?” nie.\n\n'
      + 'Die vraag is: “As Jesus my Here is, wat is my volgende stap?”',
    primereSkrif: 'Matteus 3:13–17',
    ondersteunendeSkrif: 'Matteus 28:18–20',
    videoId: '',
    stemboodskapUrl: '',
    /* HIERDIE WEEK SE HOOFBOODSKAP IS GESKREWE — daar is geen opname nie.
       Sonder hierdie vlaggie sou die publiseer-hek se "geen hoofboodskap"
       die week vir altyd gesper hou. Sien HOOFBOODSKAP_VELDE in volgJesus.js
       en die kop van volgJesusWeek5.js. */
    geskreweBoodskap: true,
    kernwaarheid:
      'Jesus red. Doop wys: Ek vertrou Hom, ek behoort aan Hom en ek wil Hom volg.',
    eenSin:
      'Ek word nie gedoop om God se liefde te verdien nie. Ek reageer in gehoorsaamheid omdat Hy my reeds liefhet.',
    privaatRefleksie:
      'As Jesus werklik my Here is, is daar iets wat my terughou om Hom ook hierin te gehoorsaam?',
    gehoorsaamheidStap:
      'Is jy reeds gedoop: kies een deel van jou lewe waarin jy hierdie week meer doelbewus wil leef soos iemand wat aan Jesus behoort. Is jy nog nie gedoop nie: praat hierdie week met ’n pastoor of kerkleier wat jy vertrou oor jou volgende stap.',
    gebed:
      'Here Jesus, dankie dat ons redding nie iets is wat ons kan verdien nie. Dankie vir die kruis en die opstanding. Help ons om op U genade te reageer met geloof en gehoorsaamheid. Wys elkeen van ons wat ons volgende stap is en gee ons die moed om dit te neem. Laat hierdie waarheid diep in ons harte vasstaan: Ons behoort aan Jesus. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: waar ons redding werkelik vandaan kom — en waarom die water self niemand red nie.',
    dag1Titel: 'Hoekom doop?',
    dag2Titel: 'Jesus red — nie die water nie',
    dag3Titel: 'Wat wys doop vir ons?',
    dag4Titel: 'Geloof begin wys in gehoorsaamheid',
    dag5Titel: 'Wat verhinder my?',
    groepVraag1:
      'Wat het jou hierdie week die meeste gehelp om doop beter te verstaan?',
    groepVraag2:
      'Waarom is dit belangrik om te verstaan dat ons uit genade gered word, maar ook geroep word om Jesus te gehoorsaam?',
    groepVraag3:
      'Wat dink julle wys iemand wanneer hy of sy gedoop word?',
    groepVraag4:
      'Wat sou julle sê vir iemand wat in Jesus glo, maar dink: “Ek is nog nie goed genoeg om gedoop te word nie”?',
    fasiliteerderHoofpunt:
      'Jesus red ons uit genade. Doop is ’n belangrike stap van geloof en gehoorsaamheid vir iemand wat Hom volg.',
    fasiliteerderGrens:
      'Moenie mense druk om onmiddellik gedoop te word nie. Moenie sê die water self red nie. Moenie sê iemand is nie gered bloot omdat hy of sy nog nie gedoop is nie. Moenie sommer vir iemand sê ’n vorige doop tel nie. Moenie die week in ’n stryery oor verskillende kerke se sienings verander nie. Hou die gesprek by Jesus, die evangelie, geloof en gehoorsaamheid.',
    pastoraleRisiko: 'medium',
  },
  /* ── Week 6 ──
   *
   * Die TWEEDE week sonder 'n opname. `videoId` en `stemboodskapUrl` is albei
   * leeg en `geskreweBoodskap` is die vlaggie wat die publiseer-hek oopmaak —
   * presies soos Week 5. Dewald: "WEEK 6 HET GEEN STEMBOODSKAP OF KLANKLÊER
   * NIE... Week 6 moet dieselfde werk as Week 5."
   *
   * Wat die GEBRUIKER sien, staan in src/data/volgJesusWeek6.js. */
  6: {
    weeknommer: 6,
    titel: 'Wat kos dit om Jesus te volg?',
    doel:
      'Om te verstaan dat ons nie redding verdien deur opofferings te maak nie. Redding is genade. Maar wanneer Jesus ons Here is, raak dit die manier waarop ons leef en die keuses wat ons maak.',
    weekKern:
      'Jy ontdek die koste van dissipelskap wanneer Jesus se pad nie meer die maklikste pad is nie.',
    openingskerm:
      'Jesus roep mense om Hom te volg. Hy steek nooit weg dat gehoorsaamheid soms iets kos nie.\n\n'
      + 'Daar kom tye wanneer wat ons wil hê en wat Jesus van ons vra nie dieselfde is nie.\n\n'
      + 'Dan word die vraag persoonlik:\n\n'
      + 'WIE KRY DIE LAASTE SÊ?',
    primereSkrif: 'Lukas 9:23–25',
    ondersteunendeSkrif: 'Lukas 14:25–33',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 se noot: sonder hierdie vlaggie sou die publiseer-hek se
       "geen hoofboodskap" die week vir altyd gesper hou. */
    geskreweBoodskap: true,
    kernwaarheid:
      'Jy ontdek die koste van dissipelskap wanneer Jesus se pad nie meer die maklikste pad is nie.',
    eenSin:
      'Jy ontdek die koste van dissipelskap wanneer Jesus se pad nie meer die maklikste pad is nie.',
    privaatRefleksie:
      'Waar probeer ek nog my eie wil kry, terwyl ek reeds weet wat Jesus van my vra?',
    gehoorsaamheidStap:
      'Kies een ding wat jy hierdie week gaan doen omdat jy Jesus wil gehoorsaam. Dit kan wees: vergewe iemand; vra om verskoning; hou op met iets wat jy weet verkeerd is; stel ’n gesonde grens; wees eerlik oor iets wat jy wegsteek; sê nee vir iets wat jou van Jesus af wegtrek; hou op om iemand se goedkeuring na te jaag; doen iets wat jy reeds weet Jesus van jou vra. Kies een stap en neem dit.',
    gebed:
      'Here Jesus, dankie dat ons U liefde nie hoef te verdien nie. U red ons uit genade. Help ons om U werklik te volg. Wys ons waar ons nog aan ons eie wil vasklou. Gee ons moed wanneer gehoorsaamheid moeilik is. Help ons om niks en niemand die plek te gee wat aan U behoort nie. U kry die laaste sê. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: hoe eerlik Jesus self in Getsemane was — en waarom jou gevoelens nie die laaste sê kry nie.',
    dag1Titel: 'Jesus het nooit gesê dit gaan jou niks kos nie',
    dag2Titel: 'Jou gevoelens kry nie die laaste sê nie',
    dag3Titel: 'Wat hou jy te styf vas?',
    dag4Titel: 'Wanneer mense se goedkeuring jou beheer',
    dag5Titel: 'Na wie toe sal ons gaan?',
    groepVraag1:
      'Wat het jou hierdie week die meeste getref?',
    groepVraag2:
      'Wat is die verskil tussen jouself verloën en jouself haat?',
    groepVraag3:
      'Waarom dink julle het Jesus mense vooraf gevra om die koste te bereken?',
    groepVraag4:
      'Wat beteken Petrus se woorde vir julle: “Here, na wie toe sal ons gaan?”',
    fasiliteerderHoofpunt:
      'Die boodskap van hierdie week is nie dat mense genoeg moet ly of genoeg moet opoffer om goeie Christene te wees nie. Redding is ’n geskenk van God. Maar wanneer Jesus ons Here is, raak dit ons hele lewe: ons keuses, ons verhoudings, ons geld, ons gevoelens, ons gewoontes en ons planne. Jesus roep ons om Hom eerste te stel. Die groot vraag van die week is: WIE KRY DIE LAASTE SÊ?',
    fasiliteerderGrens:
      'Om jouself te verloën beteken nie dat jy jouself moet haat nie. Dit beteken ook nie dat jy nooit mag rus nie; dat jy geen behoeftes mag hê nie; dat jy nooit vir iemand mag nee sê nie; dat jy mishandeling moet verdra nie; dat jy in ’n gevaarlike situasie moet bly nie; of dat iemand anders jou mag beheer nie. Om Jesus te volg beteken dat Hy die laaste sê kry. Nie jou maat nie. Nie jou familie nie. Nie ’n pastoor of groepleier nie. Nie mense se opinies nie. Nie jou eie gevoelens nie. Jesus. Moenie iemand dwing om private dinge in die groep te deel nie.',
    pastoraleRisiko: 'medium',
  },
  7: {
    weeknommer: 7,
    titel: 'Wat soek jy?',
    doel:
      'Om te ontdek dat Jesus jou reeds sien en ken voordat jy Hom soek \u2014 en dat dissipelskap begin wanneer jy nader kom, nie wanneer jy alles verstaan nie.',
    weekKern:
      'Jy hoef nie die hele pad te sien voordat jy die volgende tree neem nie.',
    openingskerm:
      'Jesus begin nie deur vir die eerste dissipels al die antwoorde te gee nie. Hy vra eenvoudig:\n\n'
      + '\u201CWat soek julle?\u201D\n\n'
      + 'Hierdie week gaan ons kyk na wat gebeur wanneer jy nader aan Jesus kom en ontdek dat Hy jou reeds sien, jou ken en jou roep om Hom te volg.\n\n'
      + 'JY HOEF NIE DIE HELE PAD TE SIEN VOORDAT JY DIE VOLGENDE TREE NEEM NIE.',
    primereSkrif: 'Johannes 1:35\u201351',
    ondersteunendeSkrif: 'Markus 1:16\u201320',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 en 6 se noot: sonder hierdie vlaggie sou die publiseer-hek se
       "geen hoofboodskap" die week vir altyd gesper hou. Dewald: "WEEK 7 HET
       GEEN STEMBOODSKAP OF AUDIO NIE." */
    geskreweBoodskap: true,
    kernwaarheid:
      'Jy hoef nie die hele pad te sien voordat jy die volgende tree neem nie.',
    eenSin:
      'Ek hoef nie elke antwoord te h\u00EA voordat ek Jesus volg nie. Ek wil Hom beter leer ken en my volgende tree neem.',
    privaatRefleksie:
      'Wat soek ek eintlik wanneer ek na Jesus toe kom?',
    gehoorsaamheidStap:
      'Neem hierdie week een tree nader aan Jesus. Dit kan wees: maak tyd om stil by Hom te wees; lees \u2019n gedeelte van Johannes se Evangelie; bid eerlik oor wat jou hart werklik soek; hou op om op jou eie sterk genoeg te probeer wees; of nooi iemand om saam met jou meer van Jesus te ontdek. Kies een tree en neem dit.',
    gebed:
      'Vader, dankie dat U my sien en ken. Leer my om U te soek en nie net dit wat U vir my kan gee nie. Help my om naby Jesus te bly, Hom beter te leer ken en Hom te volg. Maak my o\u00EB oop om meer van Jesus te sien. En gebruik my om iemand anders ook nader aan Hom te bring. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'M\u00F4re: die een ding wat Dawid gesoek het \u2014 en waarom dit nie \u2019n lewe sonder probleme was nie.',
    dag1Titel: 'Jy dink jy het Jesus gevind',
    dag2Titel: 'Soek jy God \u2014 of net wat Hy vir jou kan gee?',
    dag3Titel: 'Die geheim is om te bly',
    dag4Titel: 'Jy het nog nie gesien hoe groot Jesus is nie',
    dag5Titel: 'Mense wat Jesus ontmoet, bring ander saam',
    groepVraag1:
      'Waarom dink julle vra Jesus: \u201CWat soek julle?\u201D',
    groepVraag2:
      'Wat is die verskil tussen baie van Jesus weet en werklik naby Hom leef?',
    groepVraag3:
      'Wat het julle hierdie week nuut oor Jesus raakgesien?',
    groepVraag4:
      'Andreas en Filippus het ander mense na Jesus toe gebring. Wie kan jy eenvoudig nooi om saam met jou meer van Jesus te ontdek?',
    fasiliteerderHoofpunt:
      'Week 7 beweeg deur hierdie eenvoudige pad: Wat soek jy? \u2192 Kom nader \u2192 Bly naby Jesus \u2192 Sien Wie Hy werklik is \u2192 Volg Hom \u2192 Bring iemand saam. Die doel is nie bloot dat mense aan die einde meer feite oor Jesus ken nie. Die doel is dat hulle nader aan Jesus leef en Hom volg.',
    fasiliteerderGrens:
      'Moenie iemand se eerlike vrae of twyfel vinnig veroordeel nie. Natanael kom met \u2019n vraag, en Jesus roep hom steeds nader. Moenie mense druk om hulle private antwoorde met die groep te deel nie. Moenie raai wat Natanael onder die vyeboom gedoen of gedink het nie \u2014 die teks s\u00EA net dat Jesus hom daar gesien het. Wanneer Dag 4 bespreek word, hou die Jakob-verbinding eenvoudig: Jesus se woorde oor die oop hemel en die engele laat ons terugdink aan Jakob se droom in Genesis 28. Moenie meer s\u00EA as wat die teks toelaat nie.',
    pastoraleRisiko: 'laag',
  },
  8: {
    weeknommer: 8,
    titel: 'Die Koninkryk van God het naby gekom',
    doel:
      'Om te verstaan dat die Koninkryk van God beteken dat God se heerskappy in Jesus naby gekom het, en dat dit ons hele lewe raak.',
    weekKern:
      'Jesus het nie gekom om jou eie koninkryk beter te bestuur nie. Hy het gekom om jou deel van S\u00FD Koninkryk te maak.',
    openingskerm:
      'Jesus het nie net gekom om mense te help nie.\n\n'
      + 'Hy het gekom as Koning.\n\n'
      + 'En wanneer die Koning kom, verander alles.\n\n'
      + 'Hierdie week kyk ons na wat Jesus bedoel wanneer Hy s\u00EA: \u201CDie Koninkryk van God het naby gekom.\u201D\n\n'
      + 'Dit gaan nie net oor waarheen jy eendag gaan nie. Dit gaan oor Wie nou die Koning is \u2014 en wat gebeur wanneer Sy wil in jou lewe begin regeer.',
    primereSkrif: 'Markus 1:14\u201320',
    ondersteunendeSkrif: 'Markus 10:42\u201345',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5, 6 en 7 se noot: sonder hierdie vlaggie sou die publiseer-hek
       se "geen hoofboodskap" die week vir altyd gesper hou. Dewald: "WEEK 8 HET
       GEEN STEMBOODSKAP OF AUDIO NIE." */
    geskreweBoodskap: true,
    kernwaarheid:
      'Jesus het nie gekom om jou eie koninkryk beter te bestuur nie. Hy het gekom om jou deel van S\u00FD Koninkryk te maak.',
    eenSin:
      'Jesus het nie gekom om jou eie koninkryk beter te bestuur nie. Hy het gekom om jou deel van S\u00FD Koninkryk te maak.',
    privaatRefleksie:
      'Waar wil ek nog h\u00EA Jesus moet my help, maar wil ek nie h\u00EA Hy moet oor daardie deel van my lewe regeer nie?',
    gehoorsaamheidStap:
      'Voltooi hierdie sin en neem die stap: \u201COmdat Jesus my Koning is, gaan ek hierdie week \u2026\u201D Kies een konkrete ding. Dit kan wees: vergewe iemand; gee iets op wat jou van Hom af wegtrek; bring \u2019n besluit eers in gebed na Hom toe; dien iemand sonder dat hulle dit kan terugbetaal; of gehoorsaam iets wat jy reeds weet Hy van jou vra.',
    gebed:
      'Jesus, U is Koning. Dankie dat U nie net gekom het om ons te help nie, maar om ons deel van U Koninkryk te maak. Laat U wil al hoe meer in ons lewe gebeur. Wys ons waar ons nog self die laaste s\u00EA wil h\u00EA. Help ons om U Koninkryk eerste te soek en ander te dien soos U ons gedien het. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'M\u00F4re: wat gebeur waar die Koning werklik kom \u2014 en hoekom Jesus se wonderwerke meer as wonderwerke was.',
    dag1Titel: 'Die Koninkryk van God het naby gekom',
    dag2Titel: 'Waar die Koning kom, begin dinge verander',
    dag3Titel: 'U Koninkryk kom',
    dag4Titel: 'Wanneer jy die skat sien',
    dag5Titel: 'Die Koning wat Sy lewe gegee het',
    groepVraag1:
      'Wat verstaan jy nou anders oor die woorde \u201CKoninkryk van God\u201D?',
    groepVraag2:
      'Waarom dink julle leer Jesus ons om te bid \u201CLaat U Koninkryk kom\u201D?',
    groepVraag3:
      'Wat leer die skat en die p\u00EArel ons oor die waarde van Jesus?',
    groepVraag4:
      'Wat leer Markus 10 ons oor die soort Koning wat Jesus is?',
    fasiliteerderHoofpunt:
      'Die Koninkryk van God beteken meer as net \u2019n plek waar gelowiges eendag sal wees. Jesus kondig aan dat God se heerskappy in Hom naby gekom het. Sy wonderwerke wys iets daarvan. Sy leer wys hoe mense onder God se heerskappy leef. Die kruis wys watter soort Koning Hy is. En Sy opstanding wys dat selfs die dood nie die laaste woord het nie. Die antwoord op die Koninkryk is: bekeer jou, glo, volg Jesus. Maar maak dit duidelik: ons verdien nie God se Koninkryk deur gehoorsaam genoeg te wees nie. Redding is genade. Gehoorsaamheid is ons antwoord daarop.',
    fasiliteerderGrens:
      '\u201CJesus is Koning\u201D beteken nooit dat \u2019n pastoor, groepleier of ander Christen die reg kry om mense te beheer nie. Jesus s\u00EA self: \u201CMaar so moet dit onder julle nie wees nie.\u201D Sy manier van lei is diens. Moenie jou eie mening sommer \u201CGod se wil\u201D noem nie. Waar die Skrif duidelik praat, volg ons dit. Waar die Skrif nie \u2019n spesifieke antwoord gee nie, moet ons nie maak asof God iets ges\u00EA het wat Hy nie ges\u00EA het nie.',
    pastoraleRisiko: 'laag',
  },
  9: {
    weeknommer: 9,
    titel: 'Here, leer ons bid',
    doel:
      'Om te leer dat gebed begin by verhouding, God eerste plaas en ons leer om Hom met ons daaglikse behoeftes, vergifnis en versoeking te vertrou.',
    weekKern:
      'GEBED BEGIN NIE BY ALLES WAT EK VAN GOD WIL H\u00CA NIE. DIT BEGIN BY WIE GOD IS.',
    openingskerm:
      'Gebed is nie \u2019n manier om God te be\u00EFndruk nie.\n\n'
      + 'Dit is nie \u2019n inkopielys nie.\n\n'
      + 'Dit is nie \u2019n poging om God te oortuig om om te gee nie.\n\n'
      + 'Jesus leer ons om te begin met:\n\n'
      + '\u201COns Vader.\u201D\n\n'
      + 'Hierdie week leer ons om weer te bid soos Jesus ons geleer het.',
    primereSkrif: 'Matteus 6:5\u201313',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 8 se noot: sonder hierdie vlaggie sou die publiseer-hek
       se "geen hoofboodskap" die week vir altyd gesper hou. Dewald: "Gebruik
       dieselfde eenvoudige lees-uitleg as Week 8." */
    geskreweBoodskap: true,
    kernwaarheid:
      'GEBED BEGIN NIE BY ALLES WAT EK VAN GOD WIL H\u00CA NIE. DIT BEGIN BY WIE GOD IS.',
    eenSin:
      'Gebed is nie hoe ek God kry om my w\u00EAreld te dien nie. Dit is hoe my hele w\u00EAreld weer onder God kom.',
    privaatRefleksie:
      'Waar probeer ek nog gebed gebruik om God by my plan te kry, in plaas daarvan om my hart aan Sy wil oor te gee?',
    gehoorsaamheidStap:
      'Bid vandag die Onse Vader stadig.\n\nStop n\u00E1 elke sin.\n\nMoenie jaag nie.\n\nLaat elke deel jou hart raak.',
    gebed:
      'Vader, dankie dat U ons sien en weet wat ons nodig het. Leer ons om U eerste te stel. Laat U Koninkryk kom en U wil geskied. Gee ons wat ons vandag nodig het. Vergewe ons, help ons om ander te vergewe en lei ons wanneer versoeking kom. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'M\u00F4re: Ons Vader.',
    dag1Titel: 'Here, leer ons bid',
    dag2Titel: 'Ons Vader',
    dag3Titel: 'Laat U wil geskied',
    dag4Titel: 'Gee ons vandag',
    dag5Titel: 'Vergeef ons \u2014 lei ons',
    groepVraag1:
      'Wat het jou hierdie week die meeste getref oor gebed?',
    groepVraag2:
      'Waarom dink julle begin Jesus met \u201COns Vader\u201D?',
    groepVraag3:
      'Wat verander wanneer ons eers bid: \u201CLaat U wil geskied\u201D voordat ons ons eie behoeftes bring?',
    groepVraag4:
      'Waarom dink julle leer Jesus ons om oor vergifnis \u00E9n versoeking te bid?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Gebed is nie prestasie nie.\n\nDit is verhouding.\n\nJesus leer ons om by Vader te begin en ons hele lewe onder God te bring.\n\nDie Onse Vader wys hierdie volgorde:\n\nGod se Naam.\nGod se Koninkryk.\nGod se wil.\nOns daaglikse brood.\nVergifnis.\nLeiding in versoeking.',
    fasiliteerderGrens:
      'Moenie mense laat voel dat lang of indrukwekkende gebede nodig is om \u201Cgoed\u201D te bid nie.\n\nJesus waarsku juis teen gebed wat gedoen word om mense te be\u00EFndruk.\n\nHou die fokus op eenvoud, eerlikheid, vertroue en God se wil.',
    pastoraleRisiko: 'laag',
  },
  10: {
    weeknommer: 10,
    titel: 'Dieselfde saad. Verskillende grond.',
    doel:
      'Om eerlik te kyk na hoe ons God se Woord ontvang, wat die Woord in ons lewe kan verstik en of dit werklik vrug dra.',
    weekKern:
      'DIT HELP NIE DIE WOORD BEREIK JOU ORE AS JY DIT NOOIT TOELAAT OM WORTEL TE SKIET NIE.',
    openingskerm:
      'Jesus vertel van ’n saaier wat dieselfde saad op verskillende soorte grond saai.\n\n'
      + 'Die saad verander nie.\n\n'
      + 'Maar wat met die saad gebeur, verskil.\n\n'
      + 'Hierdie week vra ons daarom nie net:\n\n'
      + '“Hoor ek God se Woord?”\n\n'
      + 'nie.\n\n'
      + 'Ons vra:\n\n'
      + '“WAT GEBEUR IN MY HART NADAT EK DIT GEHOOR HET?”',
    primereSkrif: 'Markus 4:1–20',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 9 se noot: sonder hierdie vlaggie sou die publiseer-hek
       se "geen hoofboodskap" die week vir altyd gesper hou. Dewald: "Daar is
       GEEN stemnota of klank in Week 10 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'DIT HELP NIE DIE WOORD BEREIK JOU ORE AS JY DIT NOOIT TOELAAT OM WORTEL TE SKIET NIE.',
    eenSin:
      'Die vraag is nie net: “Het ek die Woord gehoor?” nie. Die vraag is: “Wat het ek daarmee gedoen?”',
    privaatRefleksie:
      'Wat neem tans die meeste plek in my hart in — God se Woord of iets wat dit stadig verstik?',
    gehoorsaamheidStap:
      'Kies een ding uit God se Woord wat jy hierdie week doelbewus gaan toepas.\n\nNie tien dinge nie.\n\nEen.',
    gebed:
      'Here, ondersoek ons harte. Wys ons waar ons hard, vlak of vol dorings geword het. Help ons om U Woord te hoor, dit aan te neem, daaraan vas te hou en daarvolgens te leef. Laat ons lewe vrug dra. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Hoe luister jy?',
    dag1Titel: 'Dieselfde saad. Verskillende grond.',
    dag2Titel: 'Hoe luister jy?',
    dag3Titel: 'Wat verstik die Woord?',
    dag4Titel: 'Wortels word getoets',
    dag5Titel: 'Dra vrug',
    groepVraag1:
      'Watter deel van die gelykenis het jou die meeste getref?',
    groepVraag2:
      'Waarom dink julle is die “dorings” soms so moeilik om raak te sien?',
    groepVraag3:
      'Wat is die verskil tussen ’n sterk begin en diep wortels?',
    groepVraag4:
      'Hoe lyk vrug prakties in iemand se gewone lewe?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Die doel van hierdie week is nie om mense in vier vaste geestelike groepe te verdeel nie.\n\nDie gelykenis laat elkeen eerder vra:\n\n“Hoe ontvang ek God se Woord?”\n\nHelp die groep om die vier verskillende reaksies raak te sien:\n\n- ’n harde hart;\n- ’n oppervlakkige reaksie sonder diep wortels;\n- ’n hart waarin ander dinge die Woord verstik;\n- ’n hart wat die Woord ontvang en vrug dra.',
    fasiliteerderGrens:
      'Moenie die indruk skep dat emosie verkeerd is nie.\n\nDie probleem met die klipperige grond was nie dat die persoon die Woord met blydskap ontvang het nie. Jesus sê die probleem was dat daar geen wortel was nie.\n\nMoet ook nie elke bekommernis of finansiële behoefte as sonde beskryf nie.\n\nJesus waarsku dat bekommernisse, die verleiding van rykdom en ander begeertes die Woord kan verstik wanneer hulle al hoe meer plek in die hart inneem.',
    pastoraleRisiko: 'laag',
  },
  11: {
    weeknommer: 11,
    titel: 'Wat is die grootste gebod?',
    doel:
      'Om te verstaan dat liefde vir God nie net iets is wat ons bely nie, maar iets wat sigbaar word in hoe ons mense behandel.',
    weekKern:
      'JOU VERHOUDING MET GOD WORD UITEINDELIK SIGBAAR IN HOE JY MENSE BEHANDEL.',
    openingskerm:
      'Jesus word gevra wat die grootste gebod is.\n\n'
      + 'Sy antwoord bring alles terug na twee dinge:\n\n'
      + 'Liefde vir God.\n\n'
      + 'Liefde vir mense.\n\n'
      + 'Hierdie week kyk ons na hoe daardie liefde prakties sigbaar word.',
    primereSkrif: 'Matteus 22:34–40',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 10 se noot. Dewald: "Daar is GEEN stemnota of audio in
       Week 11 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'JOU VERHOUDING MET GOD WORD UITEINDELIK SIGBAAR IN HOE JY MENSE BEHANDEL.',
    eenSin:
      'Liefde vir God word sigbaar in die manier waarop ek met mense leef.',
    privaatRefleksie:
      'Pas die manier waarop ek mense behandel by wat ek sê ek oor God glo?',
    gehoorsaamheidStap:
      'Kies een persoon en doen hierdie week iets doelbewus wat liefde wys.\n\nNie net ’n goeie voorneme nie.\n\nDoen iets.',
    gebed:
      'Here, leer ons om U met ons hele hart, siel en verstand lief te hê. Laat daardie liefde sigbaar word in hoe ons praat, reageer en mense behandel. Help ons om nie net oor liefde te praat nie, maar dit uit te leef. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Met jou hele hart',
    dag1Titel: 'Wat is die grootste gebod?',
    dag2Titel: 'Met jou hele hart',
    dag3Titel: 'Liefde moet sigbaar word',
    dag4Titel: 'Liefde wanneer dit moeilik is',
    dag5Titel: 'Liefde doen iets',
    groepVraag1:
      'Waarom verbind Jesus liefde vir God so direk aan liefde vir mense?',
    groepVraag2:
      'Waar is dit maklik om liefde te bely, maar moeiliker om dit uit te leef?',
    groepVraag3:
      'Hoe kan pyn beïnvloed hoe ons ander mense behandel?',
    groepVraag4:
      'Wat is een praktiese manier waarop ons hierdie week liefde kan wys?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Hierdie week gaan oor die verbinding wat Jesus maak tussen:\n\nliefde vir God\nen liefde vir mense.\n\nDie kernvraag is:\n\nAs ek sê dat ek God liefhet, hoe word dit sigbaar in hoe ek mense behandel?',
    fasiliteerderGrens:
      'Moenie die week in ’n algemene gesprek oor verhoudings of grense verander nie.\n\nDie fokus bly:\n\nLiefde vir God moet deurwerk in hoe ons met mense leef.',
    pastoraleRisiko: 'laag',
  },
  12: {
    weeknommer: 12,
    titel: 'Jesus sê: Julle moet julle vyande liefhê',
    doel:
      'Om te leer dat Jesus ons roep om nie deur haat, wraak of bitterheid gevorm te word nie, maar selfs vir mense wat ons seergemaak het, te bid.',
    weekKern:
      'JOU VYAND HET JOU DALK SEERGEMAAK. MOENIE HOM OOK TOELAAT OM TE BESLUIT WATTER MENS JY WORD NIE.',
    openingskerm:
      'Jesus gee hierdie week een van Sy moeilikste opdragte:\n\n'
      + 'Julle moet julle vyande liefhê.\n\n'
      + 'Nie omdat wat hulle gedoen het reg was nie, maar omdat hulle sonde nie ook jou hart moet begin vorm nie.',
    primereSkrif: 'Matteus 5:43–48',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 11 se noot. Dewald: "Daar is GEEN stemnota, audio of
       klankspeler in Week 12 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'JOU VYAND HET JOU DALK SEERGEMAAK. MOENIE HOM OOK TOELAAT OM TE BESLUIT WATTER MENS JY WORD NIE.',
    eenSin:
      'Jesus roep my nie om soos my vyand te word nie. Hy roep my om soos my Vader te word.',
    privaatRefleksie:
      'Het iemand wat my seergemaak het nog te veel invloed op my gedagtes, emosies of reaksies?',
    gehoorsaamheidStap:
      'Kies een persoon wat jou seergemaak het.\n\nBid hierdie week doelbewus vir hulle.\n\nNie om die verkeerde goed te praat nie, maar om jou hart aan God oor te gee.',
    gebed:
      'Here, U weet waar ons seergekry het. Help ons om nie deur haat, wraak of bitterheid gevorm te word nie. Gee ons die genade om te bid vir mense wat ons seergemaak het en om nie kwaad met kwaad terug te betaal nie. Maak ons meer soos U. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Bid vir hulle',
    dag1Titel: 'Jesus sê: Julle moet julle vyande liefhê',
    dag2Titel: 'Bid vir hulle',
    dag3Titel: 'Moenie kwaad met kwaad beantwoord nie',
    dag4Titel: 'Kyk na die Vader',
    dag5Titel: 'Jesus vra meer van ons',
    groepVraag1:
      'Waarom dink julle sê Jesus ons moet vir mense bid wat ons vervolg?',
    groepVraag2:
      'Hoe kan iemand anders se verkeerde gedrag begin bepaal wie ons word?',
    groepVraag3:
      'Wat is die verskil tussen liefde vir ’n vyand en om sy gedrag goed te keur?',
    groepVraag4:
      'Wat beteken dit prakties om kwaad met die goeie te oorwin?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Die kern van Week 12 is nie dat mense verkeerde gedrag moet verdra nie.\n\nDie kern is Jesus se opdrag:\n\n“Hê julle vyande lief en bid vir dié wat julle vervolg.”\n\nHelp die groep om te verstaan dat liefde vir ’n vyand nie beteken dat sonde goedgekeur word nie. Dit beteken dat ons weier om haat, wraak of bitterheid toe te laat om ons karakter te vorm.',
    fasiliteerderGrens:
      'Moenie die week in ’n lang bespreking oor grense verander nie.\n\nMoet ook nie druk op mense plaas om onmiddellik weer ’n verhouding aan te knoop met iemand wat hulle ernstig seergemaak het nie.\n\nDie fokus bly:\n\nWat gebeur in my hart, en hoe roep Jesus my om te reageer?',
    /* 'Medium' en nie 'laag' nie: 'n week oor mense wat jou seergemaak het, kan
       mishandeling oopmaak. Dewald se eie BELANGRIK hierbo sê dit reeds aan die
       groepleier. */
    pastoraleRisiko: 'medium',
  },
  13: {
    weeknommer: 13,
    titel: 'Twee huise. Een storm.',
    doel:
      'Om nie net Jesus se woorde te ken nie, maar daarvolgens te leef.',
    weekKern:
      'DIE VERSKIL TUSSEN DIE TWEE HUISE WAS NIE WIE JESUS GEHOOR HET NIE. DIT WAS WIE GEDOEN HET WAT HY SÊ.',
    openingskerm:
      'Jesus eindig die Bergrede met twee mense wat dieselfde woorde hoor.\n\n'
      + 'Albei bou.\n\n'
      + 'Albei kry ’n storm.\n\n'
      + 'Maar net een huis bly staan.\n\n'
      + 'Die groot verskil is eenvoudig:\n\n'
      + 'Die een hoor wat Jesus sê en doen dit.',
    primereSkrif: 'Matteus 7:24–27',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 12 se noot. Dewald: "Daar is GEEN stemnota, audio of
       klankspeler in Week 13 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'DIE VERSKIL TUSSEN DIE TWEE HUISE WAS NIE WIE JESUS GEHOOR HET NIE. DIT WAS WIE GEDOEN HET WAT HY SÊ.',
    eenSin:
      'Die verskil was nie wie Jesus gehoor het nie. Die verskil was wie gedoen het wat Hy sê.',
    privaatRefleksie:
      'Waar hoor ek wat Jesus sê, maar doen ek dit nog nie?',
    gehoorsaamheidStap:
      'Skryf een eenvoudige stap neer.\n\nWat gaan jy doen?\n\nDoen dit.',
    gebed:
      'Vader, help ons om nie net te hoor wat Jesus sê nie, maar dit te doen. Wys ons waar ons op ander dinge vertrou. Leer ons om Jesus te gehoorsaam en ons lewe op Sy woorde te bou. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Hoor én doen',
    dag1Titel: 'Twee huise. Een storm.',
    dag2Titel: 'Hoor én doen',
    dag3Titel: 'Bou jy op sand?',
    dag4Titel: 'Die storm wys waarop jy staan',
    dag5Titel: 'Doen wat Jesus sê',
    groepVraag1:
      'Waarom is dit moontlik om Jesus se woorde te hoor sonder om daarvolgens te leef?',
    groepVraag2:
      'Wat is die verskil tussen om iets te weet en om dit te doen?',
    groepVraag3:
      'Wat kan moeilike tye wys oor waarop ons vertrou?',
    groepVraag4:
      'Wat is een ding wat Jesus jou reeds geleer het wat jy hierdie week kan begin doen?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Die kern van Week 13 is eenvoudig:\n\nAlbei mense hoor Jesus. Die verskil is dat die een doen wat Hy sê en die ander een nie.\n\nMoenie die week net oor die “storms van die lewe” laat gaan nie.\n\nJesus se hoofpunt is hoor en doen.',
    fasiliteerderGrens:
      'Moenie gehoorsaamheid voorstel as iets waarmee ons redding verdien nie.\n\nOns word deur genade gered.\n\nHier gaan dit oor dissipelskap: iemand wat Jesus volg, neem Sy woorde ernstig op en leer om daarvolgens te leef.',
    pastoraleRisiko: 'laag',
  },
  14: {
    weeknommer: 14,
    titel: 'Ek is die Goeie Herder',
    doel:
      'Om Jesus beter te leer ken as die Herder wat ons ken, lei en Sy lewe vir ons gegee het.',
    weekKern:
      'JESUS WIL NIE NET VIR JOU DIE PAD WYS NIE. HY WIL JOU LEI.',
    openingskerm:
      'Jesus beskryf Homself as die Goeie Herder.\n\n'
      + 'Hy ken Sy skape.\n\n'
      + 'Hy gaan voor hulle uit.\n\n'
      + 'Hy loop nie weg wanneer gevaar kom nie.\n\n'
      + 'En Hy lê Sy lewe vir hulle af.',
    primereSkrif: 'Johannes 10:1–18',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 13 se noot. Dewald: "Daar is GEEN stemnota, audio of
       klankspeler in Week 14 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'JESUS WIL NIE NET VIR JOU DIE PAD WYS NIE. HY WIL JOU LEI.',
    eenSin:
      'Jy hoef nie die hele pad te sien nie. Jy moet die Herder volg.',
    privaatRefleksie:
      'Waar probeer ek nog die hele pad self beheer in plaas daarvan om Jesus te volg?',
    gehoorsaamheidStap:
      'Kies een area waarin jy ophou om alles self te probeer beheer.\n\nBid daaroor.\n\nEn volg wat Jesus reeds vir jou duidelik gemaak het.',
    gebed:
      'Vader, dankie dat Jesus die Goeie Herder is. Help ons om Sy stem te leer ken, Hom te vertrou en Hom te volg. Dankie dat Hy nie wegloop wanneer dinge moeilik raak nie en dat Hy Sy lewe vir ons gegee het. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Hy ken jou',
    dag1Titel: 'Ek is die Goeie Herder',
    dag2Titel: 'Hy ken jou',
    dag3Titel: 'Leer Sy stem ken',
    dag4Titel: 'Hy loop nie weg nie',
    dag5Titel: 'Hy het Sy lewe gegee',
    groepVraag1:
      'Wat beteken dit vir jou dat Jesus sê Hy ken Sy skape?',
    groepVraag2:
      'Hoe leer ons Jesus se stem beter ken?',
    groepVraag3:
      'Wat leer die verskil tussen Jesus en die persoon wat wegloop wanneer die wolf kom vir ons?',
    groepVraag4:
      'Waar vind jy dit tans moeilik om Jesus te vertrou en te volg?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Week 14 gaan oor wie Jesus as die Goeie Herder is.\n\nHou die groep by Johannes 10:\n\nHy ken Sy skape.\nHy gaan voor hulle uit.\nHulle ken Sy stem.\nHy loop nie weg wanneer gevaar kom nie.\nHy lê Sy lewe vir hulle af.',
    fasiliteerderGrens:
      'Moenie die gesprek verander in ’n spekulatiewe bespreking oor hoe elke persoon “God se stem hoor” nie.\n\nJesus se woorde en karakter bly die veilige vertrekpunt.\n\nDie doel is dat mense Jesus beter leer ken en Hom vertrou om hulle te lei.',
    pastoraleRisiko: 'laag',
  },
  15: {
    weeknommer: 15,
    titel: 'Die melaatse wat niemand wou aanraak nie',
    doel:
      'Om te sien dat ons met ons gebrokenheid na Jesus toe kan kom, en dat Sy reinheid sterker is as dit wat ons onrein maak.',
    weekKern:
      'DIE PLEK WAAR MENSE VAN JOU WEGSTAAN, IS NIE NOODWENDIG DIE PLEK WAAR JESUS WEGSTAAN NIE.',
    openingskerm:
      '’n Man wat ander mense op ’n afstand moes hou, kom na Jesus toe.\n\n'
      + 'Jesus stuur hom nie weg nie.\n\n'
      + 'Hy raak hom aan.\n\n'
      + 'Hy maak hom rein.\n\n'
      + 'En die man wat buite moes bly, kan weer teruggaan.',
    primereSkrif: 'Markus 1:40–45',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 14 se noot. Dewald: "Daar is GEEN stemnota, audio of
       klankspeler in Week 15 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'DIE PLEK WAAR MENSE VAN JOU WEGSTAAN, IS NIE NOODWENDIG DIE PLEK WAAR JESUS WEGSTAAN NIE.',
    eenSin:
      'Jy hoef nie eers reg te wees voordat jy na Jesus toe kom nie.',
    privaatRefleksie:
      'Is daar iets waarvoor ek skaam is wat maak dat ek van Jesus af wil wegkruip?',
    gehoorsaamheidStap:
      'Bring vandag daardie een ding na Jesus toe wat jy gewoonlik probeer wegsteek.\n\nNoem dit eerlik in gebed.',
    gebed:
      'Vader, dankie dat Jesus nie gebroke mense wegstuur nie. Help ons om eerlik na Hom toe te kom. Dankie dat Sy reinheid sterker is as ons onreinheid en Sy genade groter is as ons skaamte. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Kom soos jy is',
    dag1Titel: 'Die melaatse wat niemand wou aanraak nie',
    dag2Titel: 'Kom soos jy is',
    dag3Titel: 'Jesus raak hom aan',
    dag4Titel: 'Jesus se reinheid wen',
    dag5Titel: 'Die man wat buite was, kan teruggaan',
    groepVraag1:
      'Wat tref jou die meeste van die manier waarop die man na Jesus toe kom?',
    groepVraag2:
      'Waarom dink julle is dit belangrik dat Jesus hom aanraak?',
    groepVraag3:
      'Wat wys hierdie verhaal vir ons oor Jesus se reinheid?',
    groepVraag4:
      'Wat leer die einde van die verhaal vir ons oor die man wat buite was en Jesus wat buite bly?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Week 15 gaan oor wat Jesus doen wanneer ’n mens wat as onrein en afgesonder beskou is, na Hom toe kom.\n\nHou die groep by die beweging van Markus 1:\n\nDie man kom.\nJesus kry hom jammer.\nJesus raak hom aan.\nJesus maak hom rein.\nDie man wat buite was, kan teruggaan.',
    fasiliteerderGrens:
      'Moenie die man se siekte gebruik as ’n eenvoudige beeld vir enige spesifieke sonde of moderne siekte nie.\n\nDie teks gaan eerstens oor hierdie man se werklike toestand en Jesus se reaksie op hom.\n\nDie verandering aan die einde — die man kan teruggaan terwyl Jesus buite bly — is ’n sterk beeld, maar moenie meer daarvan maak as wat Markus self sê nie.',
    pastoraleRisiko: 'laag',
  },
  16: {
    weeknommer: 16,
    titel: 'Hulle breek die dak oop',
    doel:
      'Om te sien dat Jesus die hele mens sien, dat ware geloof tot optrede lei en dat ons soms ander mense nodig het om ons te help dra.',
    weekKern:
      'JESUS SIEN SOMS ’N DIEPER BEHOEFTE AS DIE EEN WAARVOOR JY HOM GEVRA HET.',
    openingskerm:
      'Vier vriende dra ’n verlamde man na Jesus toe.\n\n'
      + 'Die skare keer hulle.\n\n'
      + 'Maar hulle draai nie om nie.\n\n'
      + 'Hulle breek die dak oop en laat hom tot reg voor Jesus afsak.\n\n'
      + 'Jesus sien hulle geloof.\n\n'
      + 'Maar voordat Hy die man laat loop, spreek Hy iets diepers aan:\n\n'
      + '“Jou sondes word vergewe.”',
    primereSkrif: 'Markus 2:1–12',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 15 se noot. Dewald: "Daar is GEEN stemnota, oudio of
       klankspeler in Week 16 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'JESUS SIEN SOMS ’N DIEPER BEHOEFTE AS DIE EEN WAARVOOR JY HOM GEVRA HET.',
    eenSin:
      'Soms het jy mense nodig wat jou help dra wanneer jy nie meer self kan nie.',
    privaatRefleksie:
      'Wat is die probleem in my lewe wat almal kan sien, en wat is dalk die dieper behoefte wat net Jesus sien?',
    gehoorsaamheidStap:
      'Dink aan een persoon wat tans swaarkry.\n\nBid vandag doelbewus vir daardie persoon.\n\nHelp waar jy kan.\n\nMaar onthou:\n\nJy hoef nie hulle probleem op te los nie.\n\nHelp hulle om nader aan Jesus te kom.',
    gebed:
      'Vader, dankie dat Jesus ons hele lewe sien. Help ons om geloof te hê wat tot optrede lei, om mekaar te help dra en om nie net op ons sigbare probleme te fokus nie. Dankie dat Jesus gesag het om sondes te vergewe. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Hulle het hom gedra',
    dag1Titel: 'Hulle breek die dak oop',
    dag2Titel: 'Hulle het hom gedra',
    dag3Titel: 'Toe Jesus hulle geloof sien',
    dag4Titel: 'Jesus sien dieper',
    dag5Titel: 'Vat jou mat en loop',
    groepVraag1:
      'Wat leer die vier vriende jou oor geloof en vriendskap?',
    groepVraag2:
      'Waarom dink jy praat Jesus eerste oor die man se sondes?',
    groepVraag3:
      'Wat wys die genesing vir ons oor Jesus se gesag?',
    groepVraag4:
      'Is dit vir jou makliker om iemand anders te help dra, of om toe te laat dat iemand jou help dra?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Week 16 gaan nie net oor goeie vriende of deursettingsvermoë nie.\n\nDie middelpunt van Markus 2:1–12 is Jesus en Sy gesag.\n\nDie vier vriende bring die man na Jesus.\n\nJesus sien hulle geloof.\n\nHy vergewe die man se sondes.\n\nDaarna genees Hy die man om te wys dat die Seun van die mens gesag het om sondes te vergewe.',
    fasiliteerderGrens:
      'Moenie leer dat die man se verlamming deur sy sonde veroorsaak is nie.\n\nMarkus sê dit nie.\n\nJesus vergewe sy sondes voordat Hy hom genees, maar die teks sê nie dat sy fisiese toestand deur ’n spesifieke sonde veroorsaak is nie.\n\nMoet ook nie die week net oor “goeie vriende” maak nie.\n\nDie vier vriende is belangrik, maar Jesus bly die middelpunt van die verhaal.\n\nDie beweging van die verhaal is eenvoudig:\n\nDie man kan nie self by Jesus uitkom nie.\nVier mense dra hom.\nJesus sien hulle geloof.\nJesus spreek iets diepers aan as die probleem wat almal kon sien.\nJesus vergewe.\nJesus genees.\nJesus wys Sy gesag.',
    pastoraleRisiko: 'laag',
  },
  17: {
    weeknommer: 17,
    titel: 'Gee U nie om dat ons vergaan nie?',
    doel:
      'Om te leer dat geloof nie die werklikheid van die storm ontken nie, dat vrees ons maklik aan Jesus se sorg laat twyfel, en dat Jesus groter is as dit wat ons bang maak.',
    weekKern:
      'GOD SE STILTE KAN SOOS AFWESIGHEID VOEL — MAAR GEVOEL IS NIE ALTYD BEWYS VAN WAARHEID NIE.',
    openingskerm:
      'Die dissipels beland in ’n werklike storm.\n\n'
      + 'Die boot loop vol water.\n\n'
      + 'Jesus slaap.\n\n'
      + 'Hulle raak bang en begin selfs wonder of Hy nog omgee.\n\n'
      + 'Maar wanneer Jesus praat, ontdek hulle iets groter as net ’n stil see:\n\n'
      + 'Die Een wat saam met hulle in die boot is, het gesag oor die storm.',
    primereSkrif: 'Markus 4:35–41',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 16 se noot. Dewald: "Daar is GEEN stemnota, oudio of
       klankspeler in Week 17 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'GOD SE STILTE KAN SOOS AFWESIGHEID VOEL — MAAR GEVOEL IS NIE ALTYD BEWYS VAN WAARHEID NIE.',
    eenSin:
      'Jesus was stil — maar Hy was steeds in die boot.',
    privaatRefleksie:
      'Waar in my lewe verwar ek God se stilte met Sy afwesigheid?',
    gehoorsaamheidStap:
      'Noem vandag jou grootste vrees eerlik voor God.\n\nMoenie net vra:\n\n“Here, wanneer gaan dit verander?”\n\nnie.\n\nVra ook:\n\n“Jesus, wat moet ek in hierdie storm van U onthou?”',
    gebed:
      'Vader, wanneer storms in ons lewe kom, help ons om eerlik te wees oor ons vrees sonder om U karakter volgens ons omstandighede te beoordeel. Herinner ons dat Jesus groter is as dit wat ons bang maak en dat Sy teenwoordigheid nie verdwyn wanneer Hy vir ons stil voel nie. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Die storm is werklik',
    dag1Titel: 'Gee U nie om dat ons vergaan nie?',
    dag2Titel: 'Die storm is werklik',
    dag3Titel: 'Gee U nie om nie?',
    dag4Titel: 'Toe Jesus praat',
    dag5Titel: 'Wie is Hy tog?',
    groepVraag1:
      'Waarom is dit belangrik dat die storm werklik gevaarlik was?',
    groepVraag2:
      'Wat wys die woorde “Gee U nie om nie?” oor wat vrees aan ons denke kan doen?',
    groepVraag3:
      'Wat leer Jesus se optrede ons oor Sy gesag?',
    groepVraag4:
      'Waarom dink jy eindig die verhaal met die vraag: “Wie is Hy tog?”',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Week 17 gaan nie net oor Jesus wat ’n storm stilmaak nie.\n\nDie verhaal beweeg na die vraag:\n\n“Wie is Hy tog?”\n\nDie dissipels ontdek iets nuuts oor Jesus en Sy gesag.\n\nHou die groep by drie eenvoudige waarhede:\n\nDie storm was werklik.\nVrees het hulle aan Jesus se sorg laat twyfel.\nJesus het gewys dat Hy groter is as die storm.',
    fasiliteerderGrens:
      'Moenie leer dat ware geloof beteken ’n Christen sal nooit bang wees nie.\n\nDie dissipels was werklik in gevaar.\n\nMoet ook nie belowe dat Jesus elke storm onmiddellik sal stilmaak nie.\n\nDie punt van die verhaal is nie dat elke gelowige se omstandighede altyd vinnig sal verander nie.\n\nDie fokus is wie Jesus is en die gesag wat Hy in hierdie verhaal openbaar.',
    pastoraleRisiko: 'laag',
  },
  18: {
    weeknommer: 18,
    titel: 'Petrus klim uit die boot',
    doel:
      'Om te leer om Jesus te vertrou wanneer omstandighede onseker voel, ons aandag terug na Hom te bring wanneer vrees oorneem, en eerlik na Hom te roep wanneer ons begin sink.',
    weekKern:
      'WANNEER JY SINK, HOEF JOU GEBED NIE MOOI TE KLINK NIE. ROEP NA JESUS.',
    openingskerm:
      'Petrus sien Jesus op die water.\n\n'
      + 'Jesus sê:\n\n'
      + '“Kom.”\n\n'
      + 'Petrus klim uit.\n\n'
      + 'Hy loop.\n\n'
      + 'Toe raak sy aandag vas by die wind.\n\n'
      + 'Hy begin sink.\n\n'
      + 'En sy gebed word net:\n\n'
      + '“Here, red my!”\n\n'
      + 'Jesus steek dadelik Sy hand uit en gryp hom.',
    primereSkrif: 'Matteus 14:22–33',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 17 se noot. Dewald: "Daar is GEEN stemnota, oudio of
       klankspeler in Week 18 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'WANNEER JY SINK, HOEF JOU GEBED NIE MOOI TE KLINK NIE. ROEP NA JESUS.',
    eenSin:
      'Die storm het nie skielik verander nie. Petrus se fokus het verander.',
    privaatRefleksie:
      'Wat trek tans soveel van my aandag dat ek begin vergeet wie Jesus is?',
    gehoorsaamheidStap:
      'Wanneer vrees vandag begin oorneem, stop vir ’n oomblik.\n\nNoem dit eerlik.\n\nEn bid:\n\n“Here, help my om weer na U te kyk.”',
    gebed:
      'Vader, help ons om ons oë op Jesus te hou wanneer die wind hard waai. Wanneer vrees ons aandag oorneem en ons begin sink, leer ons om eerlik na Hom te roep. Dankie dat Jesus groter is as die storm en dat Hy ons hoor wanneer ons Hom nodig het. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Jesus sê: “Kom”',
    dag1Titel: 'Petrus klim uit die boot',
    dag2Titel: 'Jesus sê: “Kom”',
    dag3Titel: 'Toe hy die wind sien',
    dag4Titel: '“Here, red my!”',
    dag5Titel: '“U is waarlik die Seun van God”',
    groepVraag1:
      'Waarom dink jy het Petrus uit die boot geklim?',
    groepVraag2:
      'Wat het verander toe Petrus na die wind begin kyk?',
    groepVraag3:
      'Wat leer “Here, red my!” ons oor gebed?',
    groepVraag4:
      'Waarom is dit belangrik dat die verhaal eindig met die dissipels wat Jesus aanbid?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Week 18 gaan nie net oor Petrus wat uit die boot klim nie.\n\nDie verhaal wys uiteindelik wie Jesus is.\n\nHou die groep by vier eenvoudige bewegings:\n\nJesus roep.\nPetrus gehoorsaam.\nVrees neem sy aandag oor.\nPetrus roep en Jesus gryp hom.\n\nDie verhaal eindig met:\n\n“U is waarlik die Seun van God.”',
    fasiliteerderGrens:
      'Moenie die boot verander in ’n algemene simbool vir “jou gemaksone” asof dit die hoofpunt van die teks is nie.\n\nDie teks sê dit nie.\n\nMoenie leer dat elke probleem verdwyn as iemand net genoeg geloof het nie.\n\nPetrus se verhaal wys dat geloof en vrees in dieselfde mens kan voorkom, en dat Jesus hom gryp wanneer hy na Hom roep.\n\nDie middelpunt bly Jesus.',
    pastoraleRisiko: 'laag',
  },
  19: {
    weeknommer: 19,
    titel: 'Vyf brode. Twee visse. Duisende mense.',
    doel:
      'Om minder vas te kyk na wat ons kortkom, dit wat ons wel het aan Jesus toe te vertrou, en Hom te vertrou met wat ons self nie kan doen nie.',
    weekKern:
      'MOENIE SO VAS KYK NA WAT JY NIE HET NIE DAT JY NIE MEER SIEN WAT REEDS IN JOU HAND IS NIE.',
    openingskerm:
      'Die behoefte is groot.\n\n'
      + 'Wat hulle het, lyk klein.\n\n'
      + 'Maar Jesus weet reeds wat Hy gaan doen.',
    primereSkrif: 'Johannes 6:1–13',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 18 se noot. Dewald: "Daar is GEEN stemnota, oudio of
       klankspeler in Week 19 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'MOENIE SO VAS KYK NA WAT JY NIE HET NIE DAT JY NIE MEER SIEN WAT REEDS IN JOU HAND IS NIE.',
    eenSin:
      'Jesus het reeds geweet wat Hy gaan doen.',
    privaatRefleksie:
      'Waar fokus ek tans meer op my tekort as op Jesus?',
    gehoorsaamheidStap:
      'Kyk vandag na wat jy reeds het.\n\nBring dit na Jesus toe.\n\nEn vertrou Hom met wat jy nie self kan doen nie.',
    gebed:
      'Vader, help ons om nie so vas te kyk na wat ons kortkom dat ons vergeet wat U reeds gegee het nie. Leer ons om dit wat ons het aan Jesus toe te vertrou en Hom te vertrou met wat ons self nie kan doen nie. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Filippus begin bereken',
    dag1Titel: 'Vyf brode. Twee visse. Duisende mense.',
    dag2Titel: 'Filippus begin bereken',
    dag3Titel: '“Wat is dit vir so baie mense?”',
    dag4Titel: 'Jesus dank God',
    dag5Titel: 'Twaalf mandjies oor',
    groepVraag1:
      'Wat leer Filippus se reaksie jou oor hoe ons na groot probleme kyk?',
    groepVraag2:
      'Wat tref jou van die seuntjie se vyf brode en twee visse?',
    groepVraag3:
      'Wat leer Jesus se dankgebed jou?',
    groepVraag4:
      'Wat wys die twaalf mandjies oorskiet vir jou oor hierdie wonderwerk?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Week 19 gaan nie oor ’n formule om meer geld, tyd of besittings te kry nie.\n\nDie middelpunt is Jesus.\n\nFilippus sien ’n probleem.\n\nAndreas sien iets wat te klein lyk.\n\nJesus weet reeds wat Hy gaan doen.\n\nHy neem die brood, dank God en voed die mense.',
    fasiliteerderGrens:
      'Moenie belowe dat Jesus altyd ons hulpbronne op dieselfde manier sal vermenigvuldig nie.\n\nMoenie sê die brood het spesifiek “in die dissipels se hande” vermenigvuldig nie. Johannes sê dit nie.\n\nHou die groep by wat die teks wel wys:\n\nDie behoefte is groot.\nWat beskikbaar is, lyk klein.\nJesus weet wat Hy gaan doen.\nJesus voorsien.\nDie mense eet genoeg.\nDaar bly twaalf mandjies oor.',
    pastoraleRisiko: 'laag',
  },
  20: {
    weeknommer: 20,
    titel: 'Twaalf jaar en niks het beter geword nie',
    doel:
      'Om Jesus se liefde te vertrou, selfs wanneer ons al lank swaarkry en ons omstandighede nog nie verander het nie.',
    weekKern:
      'VIR JESUS IS JY NIE NET NOG ’N PROBLEEM IN ’N SKARE NIE.',
    openingskerm:
      'Wanneer jy lank swaarkry, kan dit moeilik word om aan te hou hoop. '
      + 'Hierdie week leer ons meer oor Jesus se hart deur die verhaal van ’n vrou wat twaalf jaar lank gely het.',
    primereSkrif: 'Markus 5:25–34',
    ondersteunendeSkrif: '',
    videoId: '',
    stemboodskapUrl: '',
    /* Sien Week 5 tot 19 se noot. Dewald: "Daar is geen stemnota, klankspeler,
       speelknoppie of tydsduur in Week 20 nie." */
    geskreweBoodskap: true,
    kernwaarheid:
      'VIR JESUS IS JY NIE NET NOG ’N PROBLEEM IN ’N SKARE NIE.',
    eenSin:
      'Jou omstandighede bepaal nie hoeveel God jou liefhet nie.',
    privaatRefleksie:
      'Het die dinge waarmee ek al lank sukkel, verander hoe ek oor God se liefde vir my dink?',
    gehoorsaamheidStap:
      'Bring dit waarmee jy sukkel weer in gebed na God toe. Moenie bang wees om ook iemand wat jy vertrou, vir hulp te vra nie.',
    gebed:
      'Vader, U weet waarmee elkeen van ons sukkel en hoe lank ons reeds wag. Gee ons nuwe moed en help ons om U liefde te vertrou, selfs wanneer ons omstandighede moeilik is. Leer ons ook om raak te sien wanneer ander mense ons ondersteuning nodig het. Amen.',
    wallpaper: '',
    wallpaperDag1: '',
    moreTeaser:
      'Môre: Wanneer jy moeg word om te hoop',
    dag1Titel: 'Twaalf jaar en niks het beter geword nie',
    dag2Titel: 'Wanneer jy moeg word om te hoop',
    dag3Titel: 'Wanneer ander antwoorde kry en jy nog wag',
    dag4Titel: 'Jy is steeds God se kind',
    dag5Titel: 'Hou aan om na Jesus toe te kom',
    groepVraag1:
      'Wat tref jou die meeste van die manier waarop Jesus hierdie vrou behandel?',
    groepVraag2:
      'Waarom kan dit moeilik wees om God se liefde te vertrou wanneer ons lank swaarkry?',
    groepVraag3:
      'Wat leer die woord “Dogter” ons oor Jesus se hart?',
    groepVraag4:
      'Hoe kan ons iemand ondersteun wat moedeloos geword het?',
    /* Dewald se "VIR DIE GROEPLEIER": HOOFPUNT, en BELANGRIK. */
    fasiliteerderHoofpunt:
      'Week 20 gaan oor Jesus se hart vir mense wat lank swaarkry.\n\nHelp die groep om die volgende drie waarhede te verstaan:\n\nJesus sien elke mens tussen die skare raak.\nHy neem die vrou se nood ernstig op en behandel haar met liefde en respek.\nHy spreek haar as “Dogter” aan.',
    fasiliteerderGrens:
      'Moenie hierdie verhaal gebruik om mense te leer dat almal wat genoeg geloof het, onmiddellik genees sal word nie.\n\nMoet ook nie mense laat dink dat hulle lank swaarkry omdat hulle nie genoeg geloof het nie.\n\nDie vrou se toestand het haar volgens die wet onrein gemaak. Dit beteken nie dat haar siekte die gevolg van haar eie sonde was nie.\n\nDie doel van hierdie week is dat mense Jesus se hart beter sal leer ken en Sy liefde sal bly vertrou, selfs wanneer hulle nog swaarkry.',
    pastoraleRisiko: 'medium',
  },
}
