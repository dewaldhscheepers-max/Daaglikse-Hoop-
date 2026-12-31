# Daaglikse Hoop

'n Afrikaanse Christelike PWA. Vite + React 18 + Firebase, ontplooi op Vercel
vanaf `main`.

Hierdie lêer is vir wie ook al volgende hieraan werk. Dit is nie 'n
inhoudsopgawe nie — dit is die goed wat 'n mens nie uit die kode aflei nie,
meestal omdat dit uit foute gekom het.

---

## Bou en toets

```
npm run dev              # ontwikkel
npm run build            # bou (en die diensketter)
npm run preview          # bekyk die gebouide weergawe
```

Toetse loop met plain `node` — daar is geen toetsraamwerk nie.

```
node src/game/vrugtefees/enjin.toets.mjs      # match-3-enjin, 133 toetse
node src/game/vrugtefees/oes.toets.mjs        # oes-lopie + herspeel, 252 toetse
node src/game/vrugtefees/ranglys.toets.mjs    # bediener se keuring, 58 toetse
node src/game/vrugtefees/vlakke.toets.mjs     # keur al 90 fases se moeilikheid
node api/_sorg-videos.toets.mjs               # Sorg se video-logika, YouTube OF TikTok, 31 toetse
node src/data/sorgVideos.toets.mjs            # die geplakte video-lys, 17 toetse
node src/data/sorgOnderwerpe.toets.mjs        # raai die onderwerp uit 'n titel, 23 toetse
node src/data/sorgSaai.toets.mjs              # die eerste reaksies en opmerkings, 63 toetse
node src/data/sorgNooi.toets.mjs              # "nooi iemand om te antwoord", 28 toetse
node api/_sorgOutoPlaas.toets.mjs             # plasings gaan DADELIK op, behalwe krisis, 34
node src/data/sorg.toets.mjs                  # Sorg se indiening en krisisvloei, 88 toetse
node src/data/sorgTyd.toets.mjs               # "3 u" in plaas van "19 Augustus", 50 toetse
node src/data/sorgVeilig.toets.mjs            # KRISIS gaan OP, ONVEILIG nie, 153 toetse
node src/data/sorgProfiel.toets.mjs           # wie praat, en wie nie Dewald mag wees nie, 116
node src/data/sorgModereer.toets.mjs          # een rapport verwyder NIKS, 89 toetse
node src/data/sorgGebedVraag.toets.mjs        # klink dit soos 'n gebedsversoek? Krisis nooit Bid Saam toe, 34
node src/data/sorgSkakels.toets.mjs           # elke skerm se eie skakel + UTM, 82 toetse
node src/data/sorgMeet.toets.mjs              # wat gemeet word en wat NOOIT, 124 toetse
node src/data/sorgKennis.toets.mjs            # die terugkeerkring se besluit, 92 toetse
node src/data/sorgMigrasie.toets.mjs          # die eenmalige lopie se besluit, 79 toetse
node api/_sorgMigreer.toets.mjs               # en die draad: geen duplikaat, 53 toetse
node src/data/sorgSaamDra.toets.mjs           # die pad terug na 'n gesprek, 42 toetse
node src/data/sorgSaamDra.toets.mjs           # die pad terug na 'n gesprek, 42 toetse
node api/_sorgFirestore.toets.mjs             # blaai deur al die bladsye, 41 toetse
node api/_kennisgewings.toets.mjs             # die oggend-kennisgewing, 74 toetse
node src/data/volgJesus.toets.mjs             # VOLG JESUS se hekke + elke vers teen die GAB, 78 toetse
node src/data/volgJesusWeek1.toets.mjs        # Week 1 se pad: niks herhaal, 58 toetse
node src/data/volgJesusWeek2.toets.mjs        # Week 2 se pad, teen dieselfde perke, 69 toetse
node src/data/volgJesusWeek3.toets.mjs        # Week 3 se pad, teen dieselfde perke, 84 toetse
node src/data/volgJesusWeek4.toets.mjs        # Week 4 se pad, en die stem dra Dag 4 alleen, 111
node src/data/volgJesusWeek5.toets.mjs        # Week 5 se pad — GEEN opname, n GESKREWE boodskap, 131
node src/data/volgJesusWeek6.toets.mjs        # Week 6 se pad — ook geen opname, 138 toetse
node src/data/volgJesusWeek7.toets.mjs        # Week 7 se pad, 179 toetse
node src/data/volgJesusWeek8.toets.mjs        # Week 8 se pad (die weergawe van 29 Sep), 177 toetse
node src/data/volgJesusWeek9.toets.mjs        # Week 9 "Here, leer ons bid" — geen terugblik, 181 toetse
node src/data/volgJesusWeek10.toets.mjs       # Week 10 "Dieselfde saad" — Dag 1 se gebed IN die boodskap, 213
node src/data/volgJesusWeek11.toets.mjs       # Week 11 "Wat is die grootste gebod?" — een tikfout reggemaak, 206
node src/data/volgJesusWeek12.toets.mjs       # Week 12 "Julle moet julle vyande liefhê" — Dewald se aanhalings, nie die GAB s'n, 205
node src/data/volgJesusWeek13.toets.mjs       # Week 13 "Twee huise. Een storm." — die STAP is die skryfkassie, 193
node src/data/volgJesusWeek14.toets.mjs       # Week 14 "Ek is die Goeie Herder" — KYK TERUG is die skryfkassie, 196
node src/data/volgJesusWeek15.toets.mjs       # Week 15 "Die melaatse wat niemand wou aanraak nie" — "Ek wil. Word rein." is Dewald s'n, 197
node src/data/volgJesusWeek16.toets.mjs       # Week 16 "Hulle breek die dak oop" — GAB-bewoording in LEES EERS, Dag 1 bly Dewald s'n, 211
node src/data/volgJesusWeek17.toets.mjs       # Week 17 "Gee U nie om dat ons vergaan nie?" — Dag 5 se "Wie is Hy tog" is Dewald s'n, nie die GAB s'n, 214
node src/data/volgJesusWeek18.toets.mjs       # Week 18 "Petrus klim uit die boot" — "Here, red my!" en "U is waarlik die Seun van God" is Dewald s'n, 206
node src/data/volgJesusWeek19.toets.mjs       # Week 19 "Vyf brode. Twee visse. Duisende mense." — Dag 1 woord vir woord, Dewald se aanhalings nie die GAB s'n, 206
node src/data/volgJesusWeek20.toets.mjs       # Week 20 "Twaalf jaar en niks het beter geword nie" — KYK TERUG WYS Dag 1 se antwoord (geen skryfkassie op Dag 5), 207
node src/data/volgJesus52.toets.mjs           # VOLG JESUS · 52 dae: weke → dae, migrasie twee keer = een keer, ná KLAAR, 279 toetse
node src/data/volgJesus52Inhoud.toets.mjs     # die 52 dae teen Dewald se lêer, woord vir woord + elke vers teen die GAB, 497 toetse
node src/data/volgJesus52Skuif.toets.mjs      # "VOLG JESUS is nou onder Leesplanne": een keer, net wie aktief is, 18 toetse
node src/data/volgJesusHerskryf.toets.mjs     # 'n herskrewe week se OU dag-merkies, 26 toetse
node src/data/volgJesusOpenbaar.toets.mjs     # wat die publiek mag sien, 76 toetse
node api/_volgJesusOpenbaar.toets.mjs         # die openbare eindpunt se hek, 50 toetse
node src/data/volgJesusGroep.toets.mjs        # groepe: kodes, name, boodskappe, 100 toetse
node src/data/volgJesusNooi.toets.mjs         # die uitnodigingskakel, 56 toetse
node src/data/prentPad.toets.mjs              # waar 'n prent gehaal word om te deel, 11 toetse
node src/data/volgJesusSkoon.toets.mjs        # wat "begin oor" mag uitvee, 17 toetse
node src/data/volgJesusBeginOor.toets.mjs     # en in WATTER volgorde, 19 toetse
node src/data/eboekTotale.toets.mjs           # die twee getalle bo-aan die e-boekblad, 29 toetse
node src/data/engelsBoeke.toets.mjs           # watter boeke is Engels (/english), 20 toetse
node src/data/eboekPopup.toets.mjs            # watter e-boek die opspringer wys — nooit 'n Engelse een, 34
node src/data/engelseBoekeOpenbaar.toets.mjs  # wat van n Engelse boek oor die draad gaan, 5 toetse
node api/_eposEngels.toets.mjs                # Engelse e-posse + APARTE lys + die A4-weergawe + 'n vals ITN + inkleurboek R45, vals Firestore, 80
node api/_skenkDankie.toets.mjs               # die dankie ná 'n skenking: EEN e-pos, twee paaie, 17
node api/_payfast.toets.mjs                   # PayFast teken op die BEDIENER + die ITN-kontrole, 44 toetse
node src/data/volgJesusBegin.toets.mjs        # WATTER week die kaart wys, en of hy WAG, 56 toetse
node src/data/tydMetGod.toets.mjs             # Vandag se Tyd met God se reels + "klaar" hoort aan die NOTA, 107 toetse
node src/data/tydMetGodBerging.toets.mjs      # wat op die FOON beland, en oorleef, 20
node src/data/tmgPopup.toets.mjs              # die opspringer NA die vloei, 23 toetse
node src/data/skrifVerwysing.toets.mjs        # "Matteus 6:25-34" -> 'n plek in die Bybel, 61
node src/data/bybel365.toets.mjs              # die 365-dae-plan, teen die egte GAB, 85 toetse
node src/data/bybel365V1Vas.toets.mjs         # die OORSPRONKLIKE rooster greep vir greep vasgehou, 18 toetse
node src/data/jaarplan.toets.mjs              # die leesplan se reëls: lees verder, plek, ongedaan, wie is nuut, "Reeds begin", 108 toetse
node src/data/jaarplanBerging.toets.mjs       # rugsteun voor die eerste skryf, stukkende data, eerlike mislukking, 25 toetse
node src/data/bybel365V2.toets.mjs            # die nuwe rooster vers vir vers + die beskermde pare, 51 toetse
node src/data/jaarplanOpdatering.toets.mjs    # opdatering EN terugrol: die ou app en die nuwe op een berging, halwe hoofstukke bly, 28 toetse
node src/data/boekPlanne.toets.mjs            # die e-boeke as leesplanne: elke lêer, elke dag, Bid Nou se 100 gebede, 4262 toetse
node src/data/reekse.toets.mjs                # een reeks mag nie twee word nie + Luister se groepe en tellings + REEKS: … · DEEL n, 78 toetse
node src/data/hoopSkakel.toets.mjs            # die gedeelde skakel /hoop/<id>, 44 toetse
node src/data/kinderBoekSkakel.toets.mjs      # die kinderboek se deelskakel (ook die ou /go/-vorm), 17 toetse
node src/data/vjChatPrent.toets.mjs           # watter adres agter die groepchat mag staan, 23 toetse
node api/_vjGroep.toets.mjs                   # die groep-eindpunt, met inbraakpogings + laat weer toe, 87 toetse
node src/data/volgJesusTel.toets.mjs          # een keer per toestel, 27 toetse
node api/_volgJesusTelVelde.toets.mjs         # watter tellers n oop POST mag optel (ook die 52 dae), 44 toetse
node api/_telSkerwe.toets.mjs                 # die tellers oor tien dokumente, 42 toetse
node api/_volgJesusTellingSkerwe.toets.mjs    # en die draad daarheen, vals Firestore, 19 toetse
node src/data/vjChatOnderwerp.toets.mjs       # waaroor die groepchat praat, 93 toetse
node api/_volgJesusBerging.toets.mjs          # hoe 'n week gestoor word, 42 toetse
node src/data/volgJesusMylpale.toets.mjs      # die mylpale + wat die kerk mag sien, 42 toetse
node api/_volgJesusVersoek.toets.mjs          # "kontak my" — net vier velde oorleef, 53 toetse
node src/data/kennisgewingVra.toets.mjs       # wie gevra word en wanneer, 23 toetse
node src/data/kennisgewingStaat.toets.mjs     # kry hierdie foon werklik iets, 24 toetse
node api/_toetsStuur.toets.mjs                # die toetsboodskap se besluite, 32 toetse
node src/data/installeerPad.toets.mjs         # wie kan installeer, en hoe + geen kennisgewing-neul in n Android-blaaier, 105
node src/data/inheemsBrug.toets.mjs           # die Android-app se Deel/Stoor/window.open + klank met die skerm af, 61
node src/data/installTelling.toets.mjs        # die installasie-telling se afronding, 15 toetse
node src/data/gebedDeel.toets.mjs             # "Bid vir my" se hekke en woorde, 55 toetse
node src/data/gebedDubbel.toets.mjs           # een druk is EEN versoek + duplikate op die muur, 16 toetse
node src/data/kinderBoekeWys.toets.mjs        # watter kinderboeke wys, en in watter volgorde
node src/data/inkleurBoeke.toets.mjs          # die kinder-inkleurboeke + titels in sinskas, 19 toetse
node src/data/pdfAflaai.toets.mjs             # Druk net vir A4 + Maak oop (ook ou boeke) + waar sy laaste gelees het, 55 toetse
node src/data/eboekeVolgorde.toets.mjs        # nuwe e-boeke staan bo, 28 toetse
node api/_eposStuur.toets.mjs                 # een slegte adres mag nie 99 mense kos nie, 72 toetse
node api/_eposAfmeld.toets.mjs                # die afmeld-knoppie: skakel, blad, stuur, 54 toetse
node src/data/eposOpmaak.toets.mjs            # die weeklikse e-pos: HOOFLETTERS = vet opskrif, skakel = knoppie, 37 toetse
node api/_adminSlot.toets.mjs                 # die admin-geheim, en wie mag uitvee, 20 toetse
node api/_boekAflaaie.toets.mjs               # aflaaie PER boek + /api/top-boeke se hertelling, vals Firestore, 18
node src/data/eboekGroepe.toets.mjs           # e-boekblad: 2 nuutste, 5 mees gewild, die res — elke boek een keer, 19
node api/_kinderOplaai.toets.mjs              # die kinderboek-oplaai se aflaai-teken, 12 toetse
node api/_ouPrente.toets.mjs                  # VOLG JESUS se vorige prente: witlys + net LEES, 21 toetse
node api/_wallpaper.toets.mjs                 # die wallpaper-proxy se hekke, 34 toetse
node api/_telSorg.toets.mjs                   # die Sorg-trechter se drie getalle, 29 toetse
node src/data/kasBesluit.toets.mjs            # wat die diensketter mag kas, 71 toetse
node src/data/herlaaiBesluit.toets.mjs        # wanneer 'n nuwe weergawe mag land — nooit by 'n EERSTE installasie, 22
node src/data/klankAflaai.toets.mjs           # die ⬇ by elke nota in die admin: lêernaam uit die titel, 12 toetse
node src/data/youtubeId.toets.mjs             # die video-skakel wat geplak word, 39 toetse
node src/data/videoBron.toets.mjs             # Bid Saam se videogebed: YouTube OF TikTok, 18 toetse
node src/data/tiktokId.toets.mjs              # die TikTok-skakel wat geplak word, 101 toetse
node src/data/tiktokKlank.toets.mjs           # die boodskappe na hulle speler + 'n dooie video, 77
node src/data/reelsPlak.toets.mjs             # 124 skakels AANMEKAAR geplak, 52 toetse
node src/data/reelsOpenbaar.toets.mjs         # wat van n clip oor die draad gaan, 53 toetse
node src/data/reels.toets.mjs                 # die voer se reels + die skommeling + die tale, 323
node src/data/reelsStres.toets.mjs            # die voer se WAARBORGE oor 920 ewekansige voere, 4183 toetse
node api/_reelsSkakel.toets.mjs               # die kort-skakel-oplosser + inbraakpogings, 35
node api/_reelsTel.toets.mjs                  # die voer se tellings, vals Firestore, 86
node src/data/reelsMeet.toets.mjs             # word die voer gekyk — die drempels, 53
node src/data/reelsWenk.toets.mjs             # "gly jou vinger boontoe", 16 toetse
node api/_reelsVoegBy.toets.mjs               # die klomp-oplosser, vals TikTok + Firestore, 47
node src/data/reelsGebed.toets.mjs            # die gebedskaart in die voer, 34 toetse
node src/data/reelsVerwyder.toets.mjs         # wat n mens mag inplak om n clip uit te haal, 33
node api/_reelsVerwyder.toets.mjs             # en die verwydering self, vals Firestore, 35
node src/data/hoopRadio.toets.mjs             # Hoop Radio se volgorde: klank by elke oorgang, intro voor TikTok + jingle ná elke TikTok + een stemnota-tema per dag, 82 toetse
node src/data/hoopRadioStres.toets.mjs        # die radio se WAARBORGE oor 3 000+ ewekansige radio's, ~2,2 miljoen kontroles
node src/data/hoopRadioRooster.toets.mjs      # een radio vir almal: elke foon dieselfde item op dieselfde sekonde + vandag se Daaglikse Hoop 3x 'n dag + die intro nooit oorgeslaan + die gebed vir die week/naweek/maand, 702 toetse
node api/_hoopRadioNota.toets.mjs             # watter van 'n nota se velde na die radio gaan, en sy SA-dag, 15 toetse
node src/data/hoopRadioMeng.toets.mjs         # die musiekmengsel: AF = greep vir greep die ou radio, 2:1 deur programme heen, musiektye + die weekrooster, 667 toetse
node src/data/radioEksterne.toets.mjs         # die eksterne programme: toevoer, beplanner, Sondagaand, 18:30 klaar voor 20:00, 21:30 kort (15-25 min) klaar voor 22:00, 1 Aug 2027, Woensdag se terugval, Daily Hope, 482 toetse
node src/data/radioEngels.toets.mjs           # die Engelse musiek: net die 50 JesusPOD-liedjies, die res gestoor maar uit die rotasie, 14 toetse
node api/_radioEksterne.toets.mjs             # die NAGTAAK: 31 dae sonder besoeke, middernag as een tydlyn, die slot, onderbrekings, stukkende bronne, die invoerplek, die cron, JesusPOD se katalogus (net die 50), agt dae vooruit, 130 toetse
node --test src/data/radioBlok.toets.mjs      # Dewald se blok-wag: die hele blok met oorgange voor die beskermde tyd, 12 toetse
node api/_hoopRadioEtikette.toets.mjs         # 'n liedjie se styl en die gasmusiek se krediet oor die draad, 12 toetse
node src/data/radioMeet.toets.mjs             # die radio se telling: net totale, elke drempel een keer, 19 toetse
node api/_hoopRadioTel.toets.mjs              # en die draad: witlys, skerwe, die getalle net vir die admin, vals Google, 20
node src/data/steunInhoud.toets.mjs            # /support + die maandelikse opspringer: die 12 getuienisse, geen bedrae, die deelvoorskou, 16 toetse
node src/data/steunMeet.toets.mjs              # die skenk-blad se telling: witlys, per bron, nooit negatief, 10 toetse
node src/data/skenkStatus.toets.mjs            # wie reeds gee + die skedule (25ste-maandeinde, 1ste-4de), 66 toetse
node src/data/noodDeel.toets.mjs              # die nood-deel van 14 Des 2026 (WhatsApp af): net daardie dag, een keer per foon, nooit n ou boodskap, 25 toetse — AF sedert die middag
node src/game/verloreSkaap/engine.toets.cjs   # 99+1 Die Verlore Skaap se enjin: 1 400 vlakke, draai, roete, wenke (uit die ZIP)
node src/game/bouJouParadys/engine.toets.cjs  # Bou Jou Paradys se oes-enjin: 546 legkaarte met wenk-oplossings, 12 316 skuiwe (uit die ZIP)
node src/game/bouJouParadys/garden.toets.cjs  # en sy tuin: 12 projekte, 6 hoofstukke, 73 waterdruppels (uit die ZIP)
node src/game/grootArk/engine.toets.cjs       # Die Groot Ark se reddings-enjin: 540 borde, 601 roetes, wagplek en ongedaan maak (uit die ZIP)
node src/game/grootArk/collection.toets.cjs   # en sy versameling: 8 spesies, mylpale, 251 profiele (uit die ZIP)
node src/game/bybelEscape/engine.toets.cjs    # Bybel Escape se enjin: 15 raaisels, 120 volle lopies, stoor en herstel (uit die ZIP)
node src/game/verslaanDieReus/engine.toets.cjs # Verslaan die Reus se enjin: 250 avonture, 110 daaglikse borde, 1 665 skote (uit die ZIP)
```

Blaaiertoetse loop met Playwright teen Chromium op
`/opt/pw-browsers/chromium`, met `args: ['--no-proxy-server']`. Moenie
`playwright install` loop nie.

---

## Die drie speletjies

| Speletjie | Waar | Toestand |
|---|---|---|
| **Vredepad** | `src/screens/Vredepad*` | Klaar. **Moenie aan raak nie.** |
| **Bou die Ark** | `src/screens/BouDieArk.jsx` | Klaar. 37 diere, wêreldwye ranglys. |
| **Vrugtefees** | `src/screens/Vrugtefees.jsx` | Klaar. Sien `docs/vrugtefees-implementation.md`. |

Elke speletjie maak oop met `window.dispatchEvent(new CustomEvent('open-x'))`
en 'n luisteraar in `App.jsx`.

---

## Reels vir hierdie kodebasis

**Moenie aan `Luister.jsx` se navigasie raak nie** (BidSaam, BidNou,
Vredepad). Dit werk, en dit is al 'n paar keer gebreek deur "verbeterings".

**Moenie aan die lewende Firebase-projek raak sonder om eers te vra nie.**
Nie lees nie en nie skryf nie. Die reels in `firestore.rules` mag gelees en
verander word; die data self nie.

**Moenie Vredepad of 'n bestaande speletjie se data terugstel nie.**

**Verifieer voordat jy stoot.** Bou dit, loop die toetse, en kyk werklik na 'n
skermkiekie. Meer as een keer in hierdie kodebasis se geskiedenis is iets
gestoot wat nooit gewerk het nie.

---

## Android, Chrome, en gekleurde strepe

Die duurste fout in hierdie projek se geskiedenis. Bou die Ark het op een
spesifieke Android-foon gekleurde strepe oor die bord gewys — rou GPU-geheue.
Dit het dae gekos om te vind, want dit gebeur nie op 'n rekenaar nie.

Die oorsaak was `transform: scale(0.94)` op `:active`. Dit maak en breek 'n
saamgestelde laag by elke druk, en op daardie SVE het die nuwe laag ongeïnisia-
liseerde geheue gewys.

Vier reels geld sedertdien oral waar daar 'n `<canvas>` is:

1. `getContext('2d', { willReadFrequently: true })` — dit laat Chrome kies om
   die doek op die SVE te hou in plaas van 'n eie GPU-laag.
2. **Geen `border-radius` op 'n doek nie.** Dit dwing 'n maskerlaag. Teken die
   afronding binne die doek.
3. **Geen `transform` of `opacity` op `:active` nie.** Verander net kleur.
4. **Die doek se buffer kom net uit sy BREEDTE, nooit uit sy hoogte nie.** Op
   Android skuif Chrome se adresbalk in en uit; elke skryf na `canvas.width`
   maak die doek skoon, en dan flikker dit heeltyd.

Verwant: gebruik `100svh`, nie `100dvh` nie. `dvh` verander saam met die
adresbalk. `inset: 0` word teen die *groot* uitkyk gemeet.

**Die reels geld vir die HELE app, nie net die speletjies nie.** Die strepe
het in Vrugtefees teruggekom nadat albei speletjies self skoon was, en die
oorsake het buite hulle gele:

* `.app` in `index.css` was `100dvh`. Die hele omhulsel is by elke raam van
  die adresbalk se animasie hervorm, en die omhulsel dra elke skerm.
* `.nav-bybel:active` het nog `transform: scale(0.93)` gehad — presies die
  Ark se oorspronklike oorsaak, in die globale nav wat onder elke skerm sit.
* `.bottom-nav` was met `transform: translateX(-50%)` gesentreer, wat dit vir
  altyd 'n eie saamgestelde laag maak. Sentreer met marges.

**'n Volskerm `<img>` is die grootste tekstuur in die app** en Chrome gee dit
maklik sy eie laag. Vrugtefees se geskilderde tuin was so 'n `<img>`; die
strepe het gelyk soos 'n horisontaal gesmeerde foto, wat is wat 'n mens sien
as 'n beeldtekstuur met die verkeerde stride gelees word. Dit is nou 'n
CSS-`background-image` op 'n ONDEURSIGTIGE houer: dit word in die ouer se
laag geverf, en 'n ongeverfde teel wys die agtergrondkleur in plaas van
gemors.

Daar is nog `transform: scale()` op `:active` in Luister, BidSaam, BidNou,
Bybel, Vredepad en ander. Hulle is nog nie aangeraak nie omdat daardie
skerms nie die fout gewys het nie — maar as strepe daar opduik, kyk eerste
daarna.

---

## 'n Eerste besoek herlaai NIE

Dewald, 15 Oktober 2026: *"op die browser... na die eerste 2/3 sekondes spring
die app soos wanneer jy iets update... So die popup wat sê instaleer die app
verdwyn."* Op 'n eerste besoek installeer die diensketter, `skipWaiting()`,
`clients.claim()` — en `controllerchange` en `SW_UPDATED` het albei gelees as
"nuwe weergawe", dus het die app (en die ketter self) die bladsy herlaai. Daar
was niks nuuts nie, en die installasie-uitklap het verdwyn op juis die besoek
waar 'n vreemdeling besluit.

Twee hekke, een aan elke kant (`herlaaiBesluit.js`): `isEersteAktivering()` in
`sw.js` — geen vorige SPOEL in `dh-spoel` nie, dan stuur die ketter niks en
herlaai niemand nie; en `isEgteWissel()` in App.jsx — het die bladsy sonder 'n
beheerder begin, is die EERSTE oorname net die installasie. Elke egte nuwe
weergawe word steeds afgedwing. Blaaiertoets: `kykEersteBesoek.mjs` (egte
diensketter; meet 'n `window`-merker, nie `framenavigated` nie — dit vuur ook
by `replaceState`). Dit val op die ou kode.

## Die wit skerm

'n Geïnstalleerde PWA laai sy HTML uit die diensketter se vooraf-kas. Word
daar 'n paar keer op een dag ontplooi, kan daardie ou HTML na
`/assets/index-OUHASH.js` wys — 'n lêer wat nie meer op die bediener is nie.
Die skrip gee 'n 404, React begin nooit, en die mens sien 'n **wit skerm**.
Toemaak help nie; dieselfde ou HTML kom weer uit die kas.

Daar is 'n vangnet **inlyn in `index.html` se kop**. Dit moet daar bly en dit
moet ES5 bly: dit is die enigste kode wat nog loop wanneer die bundel nie
laai nie. Ná agt sekondes kyk dit of React iets in `#root` gesit het; is dit
leeg, skryf dit elke diensketter af, vee elke kas uit en herlaai een keer.
Slaag dit nie, wag dit ses uur en wys intussen woorde en 'n knoppie — nooit
'n leë wit skerm nie.

Toets dit met `kykWitSkerm.mjs` in die scratchpad: dit gee die bundel 'n 404
en eis dat die app homself regmaak, dat dit nie in 'n lus beland nie, en dat
'n **gesonde** app nooit geraak word nie.

---

## Die stemboodskap-speler

Dit is die app. Alles anders is by. Twee reels geld hier bo alles:

**Moenie klank in die diensketter kas nie.** Dit was 'n `CacheFirst` op alles
by `firebasestorage.googleapis.com`, en dit het die speler stukkend gemaak op
'n manier wat maande lank onsigbaar gebly het. 'n `<audio>` vra nooit 'n leer
in een stuk nie — dit stuur 'n `Range`-kop en vra grepe. 'n Kas antwoord op
die URL en weet niks van Ranges nie, en dan kry die speler die verkeerde
liggaam met die verkeerde status. Erger: `CacheFirst` met 30 dae beteken die
stukkende inskrywing kom **more weer**. Die klag was presies dit — *"die
stemboodskap speel nou al vir 3 dae nie deur tot die einde nie."*

Die besluit staan op een plek en is suiwer: `magKas()` in
`src/data/kasBesluit.js`. Prente uit Storage word gekas; klank nooit. Drie
hekke hou klank uit, want een is te min: `request.destination`, die vouer
(`audio/`, wat elke oplaai in hierdie app gebruik), en die uitbreiding.
Moenie daardie voorwaarde in `sw.js` inlyn herskryf nie.

**'n PDF is dieselfde fout, en dit is later gevind.** Op 7 September 2026:
*"why does it keep saying can't open PDF file... i did re upload the pdf
because i think maybe first pdf was faulty."* Die PDF was nie stukkend nie —
die KAS was. `magKas()` het net na KLANK gevra, dus is 'n PDF uit Storage
gekas, `CacheFirst`, dertig dae. En Android haal 'n PDF presies soos klank:
Chrome se aflaaier en die ingeboude leser vra STUKKE met 'n `Range`-kop.

Die EERSTE aflaai werk (kas-mis, die 206 gaan deur en word nie gekas nie).
Elke een daarna kom uit die kas as 'n volledige 200 waar 'n stuk gevra is, en
die leer op die skyf is stukkend. Daarom help 'n nuwe oplaai nie: die fout sit
op die FOON. `isAflaai()` hou nou PDF's, epubs en die `pdfs/`-vouer uit die
kas; net PRENTE bly oor. `kykPdfKas.mjs` in die scratchpad haal 'n egte PDF
drie keer met Range-koppe deur 'n egte diensketter en meet die INHOUD van elke
stuk — nie net die status nie.

Verander jy iets aan wat gekas word, **verhoog `SPOEL` in `src/sw.js`**. Dit
is die enigste hefboom wat 'n foon bereik wat ons nie kan raak nie; sonder dit
bly 'n stukkende kas vir altyd op daardie toestel staan.

**'n Speler wat lieg is erger as een wat stukkend is.** Hier was net
`timeupdate`, `ended` en `loadedmetadata` — geen `error`. Gaan die pyplyn
dood, bly `playing` waar, wys die knoppie 'n pouse-ikoon, vries die balkie, en
niks probeer ooit weer nie. Die enigste pad uit was om die skerm te verlaat en
terug te kom. Vandaar "ek moet in en uit gaan".

### Die klank van 'n bestaande nota VERVANG

Dewald, 14 Oktober 2026: *"i made a mistake in my voicenote... There is no
place to edit it and delete old one and just replace it with new voicenote in
admin."* Uitvee en oor maak kos die likes, die wallpaper, die vers en elke
gedeelde `/hoop/<id>`-skakel. Die 🎙 ↻-knoppie by elke nota (`vervangKlank` in
`Admin.jsx`) hou die NOTA en skryf net `audioUrl` en `lengthSeconds: 0`, met
`merge`:

* **'n Eie lêernaam** (`audio/<id>_v<tyd>.<ext>`), nooit 'n oorskrywing nie —
  dieselfde les as die nota-wallpaper: dieselfde naam is dieselfde skakel, en
  elke kas hou die oue.
* **`lengthSeconds: 0`**, want die speler toets 'n vroeë `ended` teen daardie
  getal. Bly die ou lengte staan en die nuwe opname is korter, "herstel" die
  speler 'n klank wat net klaar is.
* **'n Gebladmerkte nota is 'n KOPIE** (`savedNoteData`, met die ou
  `audioUrl`). `savedList` in Luister.jsx laat die vars nota se velde wen,
  anders hoor wie dit gestoor het, die foutiewe opname.

Blaaiertoets: `kykKlankVervang.mjs` (vals `firebase/storage` in `vals/`).

**⬇ laai 'n nota se klank AF** (Dewald, 28 Desember 2026: om ou reeks-opnames
te redigeer en terug te sit). Die lêer kry die nota se datum en TITEL as naam
(`klankNaam` in `src/data/klankAflaai.js`) en die uitbreiding uit die
Storage-pad. In die app laai die foon self na Downloads (`laaiPdfAf`); in 'n
blaaier word dit as blob gehaal. Mag die blaaier nie (Storage se CORS), kom
daar 'n SKAKEL onder die nota — nie `window.open` nie, want ná die mislukte
haal blokkeer die blaaier 'n nuwe venster. Die redigeerde lêer gaan terug met
🎙 ↻, nie met 🗑 en 'n nuwe nota nie. Blaaiertoets: `kykKlankAflaai.mjs`.

### Die speelbalkie onderaan

Die pers balkie wat opkom wanneer 'n mens 'n OUER nota speel (vandag se een
speel in die hero self). Twee dinge daaraan kom van Dewald se foon af, 12
September 2026: *"die onderste play bar se play knoppie moet links op die pers
wys... nie onder die bybel versteek. en maak seker as die voicenote klaar gespeel
het dat dit dadelik verdwyn."*

**Die speelknoppie staan LINKS, en dit is nie 'n smaakkeuse nie.** Hy het REGS
gestaan, en die sweefende BYBEL-knoppie hang presies daar oor die balkie. Dit is
woord vir woord dieselfde fout as die Deel-knoppie in Reels: **daardie knoppie
hang oor ELKE skerm in hierdie app, en hy is die eerste ding om te onthou wanneer
iets in 'n onderste hoek beland.**

Erger: daar was 'n LINKER-opvulling van 68px om hom te mis, met 'n hele
berekening daarby oor waar hy op 10% van die nav se breedte staan. Daardie
berekening was VEROUDERD — hy staan nou `right: 10px`. Die opvulling het dus niks
gemis nie en die knoppie regs in sy pad gestoot. Die opvulling is omgeruil: links
dun, en 90px regs om die Bybel-knoppie vry te hou (die nav is 480px op sy
breedste en die balkie 456, albei gesentreer, en die knoppie is sowat 85px wyd —
sy linkerkant val dus sowat 83px binne die balkie, dieselfde op 'n 412px-foon as
op 'n breë skerm).

**Die balkie verdwyn sodra die nota klaar is.** Hy het bly staan — gepouseer, op
nul — en dan is dit 'n balk wat vir niks in die pad staan en soos 'n haper lyk.
Die hele besluit is `playing || elapsed > 0` by die render, en dit het geen nuwe
toestand nodig nie: `klaar()` stel albei terug, dus verdwyn die balkie op
dieselfde oomblik. 'n Mens wat MIDDEL-IN gepouseer het, hou sy balkie — `elapsed`
is dan bo nul, en dit is juis die mens wat hom nodig het.

Blaaiertoets: `kykMiniSpeler.mjs`. Dit meet die twee dinge wat geen eenheidstoets
kan sien nie — `elementFromPoint` op die knoppie se middel (die enigste eerlike
toets vir "is hy bereikbaar"), en of die balkie werklik verdwyn nadat 'n EGTE
lêer klaar gespeel het. Dit bedien 'n stil WAV van twee sekondes, want `ended`
moet werklik vuur.

`Luister.jsx` moet dus altyd:

* op `error` dadelik herstel, by dieselfde sekonde;
* op `stalled`/`waiting` 'n waghond loop — maar **nie** herlaai as die buffer
  nog groei nie, anders straf ons iemand op 'n swak lyn;
* 'n `ended` wat te vroeg kom teen die nota se `lengthSeconds` toets, en
  PRESIES een keer weer probeer (verkeerde data mag nooit 'n lus word);
* nooit herstel terwyl die mens gepouseer het nie — sien `speelRef`;
* ná vier mislukte pogings ophou en dit vir die mens **se**;
* `duration` keur met `Number.isFinite` voor dit erens beland. NaN en Infinity
  het albei in `lengthSeconds` beland en die balkie vir altyd stukkend gemaak.

Met `preload="auto"` kan die leer misluk **voor** die mens ooit tik. Dan sit
daar 'n `MediaError`, `play()` doen niks, en `canplay` vuur nooit. Laai eers
weer as `audio.error` gestel is — anders is die eerste tik 'n dooie tik.

Twee toetse in die scratchpad: `kykKlank.mjs` (begin dit met EEN tik) en
`kykKlankHard.mjs` (die verbinding val, die stroom hang, dit is werklik
stukkend, die leer is afgekap, spring verby die einde, en die knoppie mag
nooit lieg nie). Loop albei voor jy aan die speler raak. Meet die APP, nie die
bediener nie: Chromium hergebruik sy eie buffer by `load()`, ook met
`Cache-Control: no-store`, dus is 'n bedienerteller 'n vals maatstaf.

---

## Firestore se `getDocs` het geen tydgrens nie

Dit het Luister twee keer stilweg gebreek, en albei kere lyk dieselfde vir
die mens: *"dit sê Besig om boodskappe te laai en dan is daar niks."*

**Dit kan vir altyd hang.** Wanneer Android die oortjie opskort, sterf die
SDK se verbinding, en op 'n slegte terugkeer los die belofte nie op EN
verwerp dit nie. Enige `if (besigRef.current) return`-slot bly dan vir altyd
toe, en elke latere probeerslag — ook die een by `visibilitychange` wat juis
moes red — loop teen die hek vas. Die app kan homself nie herstel nie.
Wikkel dit dus in 'n `Promise.race` met 'n tydgrens en laat die slot in 'n
`finally` los.

**Dit kan 'n OU antwoord gee — en dan sien niemand vandag se wallpaper nie.**
Dewald, 6 November 2026: *"Todays wallpaper doesn't show. If a person is in the
app.... they need to go out of app and in again."* Hy laai die nota en voeg die
wallpaper LATER by (`merge` op dieselfde dokument). Twee gate het dit gekeer:
die `limit(1)`-luisteraar het net na die nota se ID gekyk (dieselfde ID = niks
nuuts), en ná 'n opgeskorte oortjie het `getDocs` uit die SDK se ou kas
geantwoord, wat gestoor is en die kas se klok teruggestel het. Nou: die
luisteraar smelt 'n VERANDERDE nuutste nota in (net 'n bediener-antwoord),
`fetchNotes` gebruik `getDocsFromServer`, en terugkom probeer een keer weer ná
6s en ook by `online`. Blaaiertoets: `kykWallpaperVars.mjs` (vals Firestore in
die scratchpad se `wp/`) — dit val op die ou kode.

**Dit kan 'n halwe antwoord gee.** Is die SDK vanlyn, bedien `getDocs` uit sy
eie kas, en daardie kas hou net wat die SDK al gesien het. Met 'n
`limit(1)`-luisteraar iewers is die antwoord soms EEN dokument. Skryf dit
sonder om te kyk na die skerm en na localStorage, en twintig notas is met een
vervang — wat 'n herlaai oorleef. **Aanvaar nooit 'n antwoord wat kleiner is
as wat jy reeds het nie.**

---

## Die Afrikaanse Bybel

Die Bybelgenootskap van SA het skriftelik geweier dat hul teks (1953, 1983,
2020) in hierdie app kom, en oorweeg die soort versoek glad nie. Die app
gebruik dus die **Getroue Afrikaanse Bybel** — 'n onafhanklike 2026-vertaling
uit die King James, wat self onder CC BY-NC-ND 4.0 beskikbaar gestel word.

Drie dinge mag nooit uitval nie: die **erkenning** onderaan elke hoofstuk, die
teks **onveranderd** (moenie eens 'n drukfout regmaak nie — dit is 'n
afgeleide werk), en **niks kommersieel** op 'n skerm waar die teks wys.
Daarom is die `Steun`-blok van `Bybel.jsx` af weg. Moet dit nie terugsit nie.

Die teks sit nie in die kode nie — dit is 66 lêers onder `public/gab/`
(31 102 verse, 4,3 MB), gehaal deur die **GAB**-werkstroom
(`skrifte/haal-gab.mjs`). Is hulle nie daar nie, verskyn die GAB eenvoudig nie
in die vertalinglys nie en is die app presies soos hy was.

Dit is 'n **konsep** — die vertaling word nog hersien. Die etiket wys op die
erkenning en op die "Oor hierdie vertaling"-blad. Moenie dit afhaal nie.

Twee dinge maak hierdie Bybel anders as die res: **309 310 kruisverwysings**
(TSK + OpenBible.info, CC BY 4.0 — daardie erkenning mag ook nie uitval nie) en
**soek deur die hele teks, aflyn**. Albei is so gebou dat gewone lees hulle
nooit laai nie.

**'n Sprong na 'n vers mag NOOIT op 'n tydhouer staatmaak nie.** `springNa` het
`setTimeout(..., 400)` gedoen en dan die vers in die bladsy gesoek. Die eerste
keer moet die hoofstuk oor die netwerk kom en die verse word eers daarna
omhul — ná 400ms bestaan die vers nog nie, `if (el)` doen stilweg niks, en 'n
mens bly by vers 1. Die tweede keer is dit gekas en dan werk dit, wat dit soos
'n spook laat lyk. Die sprong hoort in die effek wat die verse omhul, want dit
loop wanneer hulle werklik daar is. `doelRef` — nie `doel` — hou die "bo-toe by
'n nuwe hoofstuk"-effek terug; met die toestand in sy afhanklikhede rol hy die
bladsy terug op die oomblik dat die sprong klaar is.

'n VOLG JESUS-gedeelte dra 'n BEGIN- en 'n EINDvers (`vers`, `versTot`), en die
verse tussenin word gemerk. Die teks self word met geen karakter verander nie
en die erkenning bly — dit is 'n klas op verse wat reeds bestaan.

Volledig in `docs/afrikaanse-bybel.md`. Lees dit voor jy aan die Bybel raak.

---

## Die hele Bybel in 365 dae

### Die Bybelleesplan se nuwe leeservaring (31 Desember 2026 — WAG op Dewald se goedkeuring)

Dewald se opdrag (*Claude-Opdrag-Bybel-in-365-Dae.txt*): *"Stel jou voor iemand
van 85 maak die app môre-oggend oop... Druk BYBEL. Druk LEES VERDER. Lees die
Skrifgedeelte. Druk KLAAR GELEES."* En bo alles: *"LUISTER NOU BLY PRESIES SOOS
DIT IS"* en *"NIEMAND MAG HULLE VORDERING VERLOOR NIE."* Fase 1 staan op die tak
en is NIE op `main` nie; dit wag op Dewald se goedkeuring om te publiseer.

* **Die plan wys nou SELF die GAB-teks** (`gabVerse` in gab.js, dieselfde lêer en
  kas as die Bybel). Die ou skerm het `open-bybel` gestuur, en dit het die Bybel
  se boekmerk (`byb_laaste`) by elke "Lees" oorskryf. Die Bybel se boekmerk heet
  nou **"My Bybelboekmerk"** en die plan het sy eie plek. Erkenning onder elke
  gedeelte en by elke kruisverwysing; geen karakter van die teks verander nie.
  Net die GAB — 'n leser wat 'n Engelse vertaling in die Bybel gekies het, lees
  die plan steeds in die GAB.
* **z-index 255**, BO die Bybel (250). **In die Bybel is daar GEEN kaart nie**
  — net 'n stil knoppie "365-dae-leesplan" regs in die kop (`.byb-plan`, net op
  die boeke-aansig). Dewald, 1 Januarie 2027: *"mense gebruik hierdie Bybel ook
  Sondae in die kerk. Hulle moet onmiddellik toegang tot hulle Bybelboeke,
  soekfunksie en boekmerk hê."* Die knoppie maak die plan op vandag se DAGBLAD
  oop (`doen: 'dag'`); toemaak sit haar terug in die Bybel. Moenie 'n kaart,
  welkom of banier in die Bybel terugsit nie. In `oorlegLae` staan `showBybel365` NOU ná `showBybel`, en die foon se
  terug-knoppie stap binne die plan (`b365TerugRef`: leser → dag → hervatdag →
  toe). `detail.doen === 'verder'` gaan reguit na die teks — die twee tikke.
* **Twee roosters, en niemand word geskuif nie.** V1 = `public/bybel365.json`,
  greep vir greep vasgehou (`bybel365V1Vas.toets.mjs`). V2 = `public/b365/v2.json`
  (`skrifte/bou-bybel365-v2.mjs`, verslag in `docs/bybel365-v2-verslag.md`). V2
  is AF (`V2_AAN = false` in `jaarplanBerging.js`); net `b365_voorskou = 'v2'` op
  'n toestel sit dit aan, en dan net vir 'n leser by wie ONS MET SEKERHEID NIKS
  vind nie (`kiesRooster`). V1-merkies gaan steeds na `b365_gelees` in dieselfde
  vorm ("GEN 1"), V2 s'n na `b365_v2_gelees`; gelees word uit albei saam bereken.
* **Alle besluite in `src/data/jaarplan.js`** (suiwer), **alle skrywes in
  `src/data/jaarplanBerging.js`**: 'n rugsteun van die rou stringe voor die
  eerste skryf (`b365_rugsteun`, nooit oorskryf nie), 'n stukkende lys word nooit
  oorskryf nie, en 'n skryf sê of dit geslaag het — dan wys die skerm "Ons kon
  jou plek nie stoor nie" met **Probeer weer**.
* **Die leesplek** (`b365_plek`: `{r, dag, s, v, t}`) is die vers wat bo-aan die
  skerm staan, 600ms ná die rol; sy hervat een vers vroeër (`OORLAP`). 'n ANDER
  dag bekyk of 'n kruisverwysing lees, verander dit nie. Groter letters hou
  dieselfde vers bo (`b365_letter`, 22px verstek, reëlhoogte 1,6).
* **Klaar gelees** het 'n slot en ignoreer 'n druk binne 900ms nadat 'n gedeelte
  oopgegaan het (Psalm 117 is twee verse: die volgende knoppie kan onder die
  vinger land).
* **Eenvoudiger vir ouer mense** (Dewald, dieselfde aand): GEEN balk oor die
  teks nie — die "Maak ongedaan"-toast is weg; 'n merkie word op die DAGBLAD
  afgehaal met **Verwyder merkie**. Die welkom staan op die plan se DAGBLAD bo
  **Lees verder** — nooit in die gewone Bybel en nooit by die teks nie, sonder 'n
  knoppie, en dit val weg sodra sy 'n gedeelte oopmaak. Op die dagblad staan die groot
  groen knoppie BO die lys gedeeltes. 'n Los `0` het op die klaar-skerm gestaan
  (`{week && …}` met week 0): `kykGevalle.mjs` eis nou dat daar geen is nie. **Begin Dag 1 / Lees verder maak
  ALTYD die teks oop**. **Die drie ingange — die kaart op die e-boekblad, die
  kaart onder Leesplanne en die knoppie in die Bybel — maak die DAGBLAD oop**
  (`doen: 'dag'`, Dewald, 31 Desember 2026: *"moet dit nie die bybel dadelik
  wys nie"*). Die kop-knoppie laai die plan en
  die volgende hoofstuk vooraf by `pointerdown` (`jaarplanLaai.js`) — niks vir
  wie hom nooit druk nie. Kan iets nie gestoor word nie,
  sê niks op die skerm "Jou plek is gestoor" nie (`kanNieStoor`).
* **'n Programmatiese rol stoor nooit 'n plek nie** (`eieRol`). Die hervat-sprong
  sit vers 11 bo vir 'n plek by vers 12; sou daardie rol tel, kruip elke oopmaak
  sonder lees een vers agteruit. `kykGevalle.mjs` maak drie keer oop en toe en
  eis vers 12.
* **GEEN begeleiding nie** (Dewald, 31 Desember 2026, finaal): *"Die leser moet
  die werklike Bybel lees."* Geen boekinleidings, opskrifte, "Kyk hiervoor",
  verbande, toepassings, gebede, "Help my verstaan" of terugblikke nie — ook nie
  op Dag 1–7 nie. `begeleiding.json`, sy toets en die Word-dokument is uitgevee.
  Die dagblad is net "Dag n van 365", die leestyd, die groot groen knoppie en die
  gedeeltes; die klaar-skerm net "Dag n is klaar. Jou plek is gestoor." en
  **Klaar vir vandag**. Moenie dit terugsit nie. Die waarde lê in die ROOSTER.
* **Die lys sê "Jy is by vers 9"** (die werklike vers uit `b365_plek`), en
  **"Reeds begin"** (`begin` in `dagStatus`) as 'n deel gemerk is maar ons die
  vers nie weet nie — nooit 'n geraaide vers nie. Die halfvol sirkel is CSS
  (`.b365-half`); die lettertipe se ◐ was te klein. Die Bybel se soekveld sê
  net "Soek ’n woord of vers" — die ou voorbeeld is op 320px afgesny.
* **Die Skrifverbande** (OT en NT op een dag) is 'n interne lys
  (`docs/bybel365-verbande.md`, uit die kruisverwysings); V2 hou elke paar met
  twee of meer kruisverwysings op een dag. Albei roosters dek al 31 102 verse
  presies een keer.
* **SPOEL 28**: `/bybel365.json` en `/b365/` is in die leesplanne-kas
  (StaleWhileRevalidate) sodat die plan sonder internet oopmaak.
* Blaaiertoetse in die scratchpad: `kykGevalle.mjs` (Dewald se gevalle: al 365
  dagblaaie sonder ekstra inhoud, 320px met 31px letters, 130% stelselletters, Dag 365), `kykLuister.mjs` (Luister voor/ná — pixel-identies) en
  `kykBestaande.mjs` (bestaande lesers bly op V1, met 'n rugsteun).

Die paragrawe hieronder beskryf die OU skerm (tot 31 Desember 2026). Wat oor die
vordering per hoofstuk, die eerste onvoltooide dag en `b365_stand` gesê word,
geld steeds.

Die ou skerm was die enigste leesplan wat die APP se Bybel oopgemaak het, op
z-index 239 sodat die Bybel bo hom kon oopmaak.

**Vordering is per HOOFSTUK, nie per dag nie.** 'n Mens lees twee van die drie,
haar foon lui, en sy kom vanaand terug. Tel ons per dag, is daardie twee weg en
sy begin oor — die vinnigste manier om iemand op dag drie te verloor.
`b365_gelees` in localStorage is die waarheid; alles anders word daaruit
afgelei.

**Die huidige dag is die EERSTE onvoltooide dag, nooit 'n datum nie.** 'n Plan
wat aan die kalender vasgemaak is, straf wie 'n naweek mis: sy maak die app oop
en is "vier dae agter", en dan hou sy op. Hier skuif die dag wanneer SY
klaarmaak. Dit is 365 dae se LEES, nie 365 kalenderdae nie.

**Die kaart op die leesplan-lys lees 'n APARTE opsomming** (`b365_stand`:
`{dag, hoofstukke, dae}`), en dit is nie gerief nie. Om die dag te weet moet 'n
mens die plan hê, en die plan is 'n 29 KB-aflaai — te veel om te haal net om 'n
kaart te teken wat dalk nooit gedruk word nie. Die skerm skryf dit by ELKE
verandering, op een plek (`stel()`). Twee skrywers hier en die kaart dryf van
die plan af weg.

`readProgress` in `LeesplanneLys.jsx` het 'n eie tak hiervoor. Die verstek-tak
doen `parseInt` op 'n lys DAE; op 'n lys hoofstukke gee dit `NaN` en die kaart
sou vir altyd "Begin die plan" gesê het vir iemand wat op dag 47 is. Dieselfde
rede vir `klaarDae`: elke ander plan lei die balkie se getal uit
`completed.length` af, en daardie lys bestaan hier nie.

**Die plan word GEHAAL, nie gebundel nie.** `public/bybel365.json`, 29 KB,
gebou deur `skrifte/bou-bybel365.mjs` uit Dewald se bronpakket. `globPatterns`
in `vite.config.js` sluit JSON uit, dus laai wie die plan nooit oopmaak nie,
hom ook nooit af — dieselfde besluit as die GAB se 66 boeke. Sedert SPOEL 28
staan hy wel in die leesplanne-kas (StaleWhileRevalidate), so 'n regstelling
land by die volgende oopmaak sonder dat SPOEL hoef te beweeg.

Die bouskrif **weier om te skryf** as een verwysing nie ontleed nie of as een
GAB-hoofstuk ongedek bly. `bybel365.toets.mjs` doen dieselfde keuring weer teen
die egte `public/gab/`: al 1 189 hoofstukke word presies een keer gelees, en
geen dag noem 'n hoofstuk wat nie bestaan nie. 'n Verwysing wat nie bestaan nie,
is 'n knoppie wat niks doen nie.

**Elke dag lees uit DRIE kante tegelyk** — die verhaal, die wysheid en profete,
en Jesus. Dit is die enigste ding wat hierdie plan van "lees van voor af"
onderskei, en dit is waarom niemand negentig dae lank net Levitikus kry nie.

### Die kaart op die e-boekblad

*(Sedert 31 Desember 2026 staan hierdie kaart OOK bo-aan Leesplanne, direk
onder VOLG JESUS — Dewald: "Die kaart in die leesplanne lyk lelik" en "Dit moet
nogsteeds onder eboeke wees en onder lees planne". Die gewone lys-kaart vir die
365 dae val daar weg (`PLANS.filter`); die inskrywing bly vir die vordering.)*

Dewald, 9 September 2026, met sy eie kunswerk aangeheg: *"sit ook die lees die
Bybel in 365 dae op die e-boekblad net onderkant volg Jesus se kaart... en dan
kan jy net self skryf bo op hierdie kaart elke dag, soos dag 1 van dit, dag 2
van dit, dag 3 van dit."*

`Bybel365Kaart.jsx` staan in `Meer.jsx` direk onder `VolgJesusKaart`. Dieselfde
vorm as daardie kaart (16:9, dieselfde afronding, dieselfde goue pil) en
dieselfde woorde — BEGIN HIER / GAAN VOORT — want twee kaarte wat amper eenders
lyk, lees soos 'n fout. **Anders as VOLG JESUS s'n wys hierdie kaart altyd**:
daar is niks om te publiseer nie.

**Die prent dra sy eie woorde, en dit maak hom anders as VOLG JESUS s'n.**
Daardie kunswerk dra doelbewus GEEN teks nie, sodat die knoppie "Week 17 van 52"
kan word. Hierdie een het "LEES DIE HELE BYBEL IN 365 DAE" ingebak, dus lê die
sluier **net oor die onderste strook** en die enigste woorde wat ons byvoeg —
"DAG n VAN 365" — staan heel onder. 'n Sluier oor die hele kaart sou Dewald se
eie opskrif dof maak, en dit is dieselfde les as die wallpaper agter Tyd met God
se klaar-skerm: moenie twee stelle woorde oor mekaar laat veg nie.

Die reël is ALTYD dieselfde vorm; net die knoppie weet waar 'n mens staan
(`kaartStand()` in `bybel365.js`, suiwer, met toetse). 'n Mens wat nog nooit
begin het nie sien "DAG 1 VAN 365 · BEGIN HIER" — dit is waar hy staan, en die
kaart lieg dus nie.

**Die kaart luister na 'n sein.** Die e-boekblad bly agter die plan STAAN, en
`storage` vuur nie in dieselfde oortjie nie — dieselfde probleem as die hart op
Luister. `stel()` in `Bybel365.jsx` waai `b365-stand`, en sonder daardie reël
wys die kaart nog gister se dag wanneer 'n mens uit die plan klim.

Die prent is `public/beelde/bybel-365.webp` (85 KB), 'n
CSS-`background-image` op 'n ONDEURSIGTIGE houer in die prent se eie gemiddelde
kleur — nooit 'n `<img>` nie. Sien VolgJesusKnoppie.jsx se kop vir die volle
rede; dit is waar die gekleurde strepe op Android vandaan gekom het.

Blaaiertoetse: `kykB365.mjs` (die plan self) en `kykB365Kaart.mjs` (die kaart:
staan hy DIREK onder VOLG JESUS s'n, maak hy die plan oop, en weet hy van die
nuwe dag wanneer 'n mens terugkom). Meet die kaart binne `.meer` — Luister bly
agter die e-boekblad gemonteer en dra sy EIE VOLG JESUS-kaart, en 'n toets wat
`document.querySelector('.vjk')` gebruik, meet die verkeerde een.

`kykB365.mjs` meet die een ding wat geen eenheidstoets kan sien: watter element
werklik BO-OP is nadat die LEES-knoppie gedruk is. Die opspringers word eers
weggeklik — sonder dit slaag daardie toets om die verkeerde rede.

---

## Die e-boeke as leesplanne

Dewald, 25 Desember 2026, met 'n bronpakket (*Daaglikse-Hoop-Leesplanne-
Claude.zip*): *"Ek soek al die eboeke as leesplanne. Onder leesplanne."* Daar
het 14 planne bestaan (13 boeke + die Bybel in 365 dae); 14 het bygekom —
die pakket se 12 plus Bid Nou, en Verander Jou Hart (26 Desember 2026, uit
sy PDF gebou met Dewald se toestemming). Die
pakket self is PRIVAAT en staan nie in die kodebasis nie — net wat
`skrifte/bou-boekplanne.mjs` daaruit maak.

* **EEN skerm vir al 13**, `BoekLeesplan.jsx`, met `src/data/boekPlanne.js` as
  die katalogus (suiwer, met toetse). 'n Nuwe boek-plan is 'n inskrywing daar
  plus sy lêers — geen nuwe skerm nie. Die 14 ou planne en hulle skerms is NIE
  aangeraak nie. Die kaarte staan direk onder die Bybel in 365 dae
  (`...BOEK_PLANNE.map(asKaart)` in LeesplanneLys.jsx), en `open-boekplan`
  dra die plan se id in `detail`.
* **Die teks laai in stukke van 31 dae** (`public/leesplanne/<plan>.json` is
  net die indeks; `<plan>-<n>.json` die teks). 365 Dae van Hoop is 786 KB; 'n
  mens laai net die maand wat sy lees. Die diensketter hou wat gelaai is
  (`StaleWhileRevalidate`, kas `leesplanne`), dus lees 'n dag wat al oop was,
  ook vanlyn. JSON is nie vooraf gekas nie.
* **BID NOU lees `public/gebede.json`** — dieselfde lêer as die Bid Nou-skerm.
  'n Tweede kopie sou wegdryf. Elke gebed begin met sy titel; `sonderTitel`
  haal dit af, ook waar die titel `'` en die teks `’` dra (gebed 61).
* **Die bladsy en die gelese dae is twee dinge**: `bp_<plan>_lastDay` (waar sy
  laas was) en `bp_<plan>_completed` (wat sy gemerk het). Op enige dag begin
  merk niks. 365 Dae van Hoop het 'n "Vandag se oordenking"-knoppie
  (`dagVanJaar`, SA-tyd) maar geen verpligte begindatum. A−/A+ onthou
  `bp_lettergrootte`. Die lys hoor `leesplan-vordering` en werk sy kaarte by.
* **Die enigste opmaak in die dae is die krisislyn** `[0800 567 567](tel:…)`.
  Die bouskrif sny die vreemde navraag agter die nommer af en WEIER om te skryf
  as daar enige ander opmaak is; die skerm maak 'n `<a href="tel:">` daarvan,
  nooit HTML nie.
* **Nog nie Dewald se eie woorde nagegaan nie:** die twee narsisme-planne is
  NUUT geskryf uit sy boeke (nie sy teks nie), 'n paar kort gebede in
  Skinderstories en Wysheid is bygeskryf, en party Skrifverwysings is as
  leeshulp gekies.
* **Verander Jou Hart kom uit sy PDF**, nie uit die pakket nie: een hoofstuk
  per dag (5). `pdftotext -bbox-layout` gee die paragrawe as blokke; die
  bouskrif neem die plan as 'n EKSTRA lêer
  (`node skrifte/bou-boekplanne.mjs <planskema.json> <verander_plan.json>`).
  Sy opskrifte is in gewone kas, dus dra elke dag `koppe` (die paragrawe wat
  opskrifte is) en `paragrawe(teks, koppe)` merk hulle. Die PDF se
  privaat-Unicode-kolpunte is `•` geword. Die bouskrif weier 'n kop wat nie
  presies 'n paragraaf is nie.
* **Die Duiwel is 'n Leuenaar is UIT die app** (Dewald, 26 Desember 2026:
  *"Moenie die duiwel is 'n leuenaar se plan opsit nie... Haal daai eboek
  sommer heeltemal uit"*). Geen plan nie, en `UITGEHAAL` in `books.js` hou
  hom van die e-boekblad, die "nuwe e-boek"-opspringer en die admin af. Net
  die inskrywing skrap is NIE genoeg nie: sy Firestore-dokument bestaan nog en
  sou as 'n nuwe opgelaaide boek terugkom. Die dokument, die PDF en Vredepad
  se beloningslys (moenie aan raak nie) is nie aangeraak nie.

* **Jesus en die oorlog om jou geestesgesondheid** (28 Desember 2026, 'n
  tweede pakket, *Daaglikse-Hoop-Leesplan-23-Dae-Claude.zip*, ook PRIVAAT):
  23 dae, BO-AAN die boek-planne. Die pakket dra 'n AANVULLING
  (`aanvullings.json`) wat die bouskrif as ekstra lêer neem — die volle bou is
  nou `node skrifte/bou-boekplanne.mjs <eerste planskema> <verander_plan.json>
  <23-dae planskema> <aanvullings.json>`; die skrif vee die gids skoon, dus
  moet AL die bronne saam. Met 'n aanvulling dra elke dag `stye` (per
  paragraaf: heading/quote/emphasis/urgent/helpline — dan word NIKS met
  `isKop` geraai nie) en die gebed in twee (`gebed` = "My gebed vir jou",
  `bidSaam` = "Bid saam", gesny by die los reël BID SAAM); die indeks dra
  "Vir jou", "Ná die 23 dae" (op Dag 23), die Skriferkenning en die
  krisislyn. "Hulp in 'n krisis" staan op die oorsig en bo-aan Dag 7, 19 en
  23 (`krisisDae`), en Dag 23 se `urgent` + `helpline` is EEN noodblok binne
  die dagstuk. Die erkenning is die 1983-vertaling se — Dewald moet besluit
  of dit saam met die GAB-besluit hierbo pas. Blaaiertoets: `kykGees.mjs`.

* **Radikale Dankbaarheid** (29 Desember 2026, 'n derde pakket as TEKS —
  planskema + aanvullings, PRIVAAT; in die scratchpad se `rd/`): 6 dae, BO-AAN
  die boek-planne. Die volle bou is nou die vier bronne hierbo plus
  `<rd planskema.json> <rd aanvullings.json>`. Die aanvulling bring vier nuwe
  dinge: `prayerHeadings` (die gebed is EEN stuk met 'n opskrif per dag,
  `gebedKop` — geen BID SAAM-verdeling), `inlineEmphasis` (kursief, `kursief`
  per paragraaf, `kursiefStukke`; die bouskrif weier 'n reeks wat nie op die
  skoon en die rou paragraaf dieselfde woord gee nie), `readings` (`lees`:
  knoppies wat die app se EIE Bybel oopmaak — die GAB — nie die pakket se
  bible.com-skakels nie) en `shareText` (`deel`: "Deel hierdie gedagte", met
  die skrywer, reeks, dag en `/go`). Die katalogus dra `inleidingKop: 'Voor jy
  begin'`, `slot: 'klaar'` (die slot eers op die klaar-skerm en die oorsig ná
  voltooiing, nie op Dag 6 nie) en `grootte: 1` (19px tot sy self kies).
  **Die leesplanne sit nou op z-index 239** (`.dvv-overlay.bp`), en
  `boekPlan`/`showBybel365` staan ONDER `showBybel` in `oorlegLae` — anders
  maak die Bybel agter die plan oop en maak 'n terug-druk die PLAN toe. Geen
  e-boek met hierdie titel in books.js nie, dus is die plan ongekoppel
  (`boekId` is sy eie sleutel). Die erkenning noem die 1933/1953- en
  1983-vertalings van die Bybelgenootskap — Dewald moet besluit. Blaaiertoets:
  `kykRadikale.mjs`.

Blaaiertoets: `kykBoekPlanne.mjs` (54 metings: die lys, Dag 1/middel/laaste,
groot teks, merk en hervat, die slotskerm, Bid Nou op 320px, die belskakel,
vanlyn met die egte diensketter, en die ou planne met hulle vordering).

## VOLG JESUS · 52 dae (lewendig sedert 31 Desember 2026)

Dewald: *"Die doel is eenvoud: 52 dae om Jesus beter te leer ken en Hom te
volg."* Een leesboodskap per dag. Geen stemboodskappe, wallpapers, groepe,
groepchat, skryfkassies of huiswerk nie. Die 52-WEKE-program hieronder is die
geskiedenis; sy kode en sy Firestore-data staan nog (niks uitgevee nie), maar
die app maak dit nie meer oop nie.

* **Die inhoud** is Dewald se finale lêer, woord vir woord:
  `skrifte/bron/volg-jesus-52-dae.md` → `node skrifte/bou-vj52.mjs` →
  `public/volg-jesus/52.json` (`ontleedBron` in `volgJesus52Bron.js`; die skrif
  WEIER om te skryf by enige afwyking). NIE onder `/leesplanne/` nie — die
  boekplanne se bouskrif vee daardie gids skoon. SPOEL 29 sit `/volg-jesus/` in
  die leesplanne-kas, dus lees 'n dag wat een keer oop was ook vanlyn.
  `volgJesus52Inhoud.toets.mjs` bou die JSON terug na die md en eis elke vers in
  die GAB. Moenie 'n woord verander nie; aanhalings wat nie presies die GAB se
  bewoording is nie, is aan Dewald gerapporteer en hy het besluit om hulle te
  los soos hulle is (31 Desember 2026).
* **Die skerm** `VolgJesus52.jsx` (z 240, onder die Bybel), die kaart
  `VolgJesus52Kaart.jsx` BO-AAN Leesplanne, met die Bybel in 365 dae se
  prent-kaart direk daaronder (die 365-kaart staan OOK nog op die e-boekblad).
* **Die ander Leesplanne-kaarte** (Dewald: *"maak die Leesplanne-kaarte
  mooier... sonder baie data"*): GEEN prente nie — 'n kleurvlak bo uit die plan
  se eie `stroke` (CSS-gradiënt, die donker kant in JS bereken, nie
  `color-mix()` nie) met die ikoon, die plan se NAAM en "5 DAE"/"✓ VOLTOOI" op
  die vlak self (Dewald, 1 Januarie 2027: geen BESIG-etiket, minder oop spasie),
  'n groot watermerk-ikoon, dan twee reëls beskrywing (`line-clamp`), 'n balk by
  wie besig is, en EEN knoppie (*Begin die plan* / *Gaan voort · Dag 3 van 5* /
  *Lees weer*) met stoor/deel (44px, stil grys) langs hom. Op ≤359px sê die
  knoppie net *Gaan voort* — die balk wys die dag. 'n Dun lyntjie om elke kaart. HOOFLETTER-titels wys in sinskas (`kaartTitel`, net die skerm).
  Wat sy besig is, staan bo onder "Jy is besig"; die res in die ou volgorde. Die
  kaart is 'n `div`, nie 'n `button` nie — die stoor-knoppies was knoppies BINNE
  'n knoppie. `.lpl-card` dra `flex: 0 0 auto`: met `overflow: hidden` in die
  flex-kolom krimp hy andersins tot 0. Op ≤359px staan die 365-kaart se reël en
  knoppie onder mekaar ONDER (dit het oor die prent se opskrif gestaan).
* **"VOLG JESUS is nou onder Leesplanne."** op die e-boekblad wys EEN keer
  (`vj52_skuif_gesien`), net vir wie die 52 dae nog nie oopgemaak het nie
  (`vj52_oopgemaak`), en net vir wie dit die afgelope VIER WEKE gedoen het
  (Dewald, 31 Desember 2026). Die ou program het geen tyd gestoor nie, dus
  geld die datum waarop die jongste week waaraan sy gewerk het in die app
  gekom het (`WEEK_DATUM` in `volgJesus52Skuif.js`): die vroegste moontlike
  laaste aktiwiteit. Wie lankal opgehou het, sien dit nooit; wie onlangs 'n
  OU week gedoen het, mis dit — die veilige kant.
* **Vordering** (suiwer `volgJesus52.js`, skrywes `volgJesus52Berging.js`):
  `vj52_klaar` (dae), `vj52_plek`, `vj52_begin`, `vj52_migrasie`,
  `vj52_rugsteun` (die rou ou sleutels, een keer, nooit oorskryf). Die OU
  sleutels (`vj_klaar_w<n>`, `vj_my_week`, …) word NOOIT geskryf nie. Elke
  voltooide ou week = daardie dag; ou Week 10 = Dag 10. Die versoening loop by
  ELKE oopmaak (vereniging, idempotent), sodat 'n ou weergawe wat later nog 'n
  week merk, ook inkom. 'n Stukkende nuwe lys word nooit oorskryf nie, en 'n
  skryf wat nie teruggelees kan word nie, sê dit op die skerm.
* **Ná KLAAR MET DAG**: die volgende onvoltooide dag VORENTOE; is daar niks
  vorentoe maar wel vroeër, "Lees die oorblywende dae"; "Program voltooi" net
  by 52 van 52. Herlees (ALLE DAE, ou week-skakels) verander niks.
* **Ou skakels** (`/go/volg-jesus`, `?week=N`, groep-uitnodigings) maak die
  program oop; `?week=N` wys Dag N sonder om vordering te skuif. Die
  `open-volg-jesus`-oopmaakeffek loop EEN keer (`gekies`) — in StrictMode het
  die tweede lopie die skakel reeds uitgevee gevind.
* **Tellers**: `d52begin`, `d52dag<n>`, `d52klaarDae`, `d52voltooi`,
  `d52gemigreer` (`toenames` in `_volgJesusTelVelde.js`); 'n gemigreerde dag
  tel as voltooi maar nie as 'n nuwe begin nie. Die ou weekgetalle bly as
  geskiedenis. **Daar is GEEN VOLG JESUS-oortjie in die admin nie** (Dewald, 31
  Desember 2026: *"Haal volg jesus uit admin ook uit"*). Die getalle staan steeds
  op `tellers/volgJesus` en `GET /api/volg-jesus-telling` (admin-geheim) gee hulle.
  Die ou `VolgJesusAdmin.jsx` en sy eindpunte staan nog in die kode, onbereikbaar.
* **Firebase is net GELEES** (`skrifte/vj-rugsteun.mjs`, werkvloei
  `vj-rugsteun.yml`: tellings en vingerafdrukke, geen privaat data in die log).
* Blaaiertoetse in die scratchpad (`vj52/`): `kykVj52.mjs` (72 metings: nuwe
  gebruiker, die eenmalige reël, Week 10, ou skakels, die Bybel, al 52 dae, oorblywende dae, stoor
  misluk, 320/390/130%) en `kykAflyn.mjs` (egte diensketter, vanlyn).

## VOLG JESUS is lewendig terwyl dit groei

Die program was admin-alleen, en `api/volg-jesus-week.js` se opskrif het gesê
waarom: *"'n eindpunt wat 'net die gepubliseerdes' wys, is presies hoe 'n
halwe program per ongeluk lewendig gaan."*

Dewald laai nou **een week per dag** en die program moet intussen lewe. Die
vrees bly geldig; die antwoord het verander.

**Die publiek lees deur `api/volg-jesus-openbaar.mjs`**, wat geen geheim dra
nie. Twee hekke, albei in `src/data/volgJesusOpenbaar.js`:

* `gepubliseer === true`, en daardie veld staan **apart** in Firestore — dit
  kom nie uit die week se JSON nie, dus kan 'n week wat nog geskryf word dit
  nie per ongeluk aanskakel nie. `'true'`, `1` en `'ja'` tel nie;
* 'n **witlys**, nie 'n swartlys nie. Die week wat uit Firestore kom, word
  nooit deurgestuur nie — daar word 'n nuwe voorwerp gebou. Voeg iemand more
  'n veld by, kom dit eers uit wanneer dit hier bygesit word. Die
  fasiliteerdermateriaal, die groepvrae en die hersieningsnotas gaan dus nie
  oor die draad nie, en dit is nie "die skerm wys dit nie" nie — dit is die
  netwerk-oortjie.

**Die "Week N+1 kom binnekort"-boodskap word nooit getik nie.** `binnekort()`
lei sy nommer af uit wat gepubliseer is. Publiseer hy Week 2, skuif die sin
homself agter Week 2 en praat van Week 3. Daar is niks om te onthou om by te
werk nie, en dus niks wat kan agterbly nie.

**Die program loop AANEENLOPEND vanaf week 1.** Word week 9 per ongeluk voor
week 2 gepubliseer, spring die app nie daarheen nie — sien `tot()`. 'n Mens
wat by week 2 vasval sonder om te weet hoekom, is erger as 'n week wat 'n dag
later wys.

**Die kaart wys nie as niks gepubliseer is nie.** 'n Knoppie wat op 'n leë
skerm uitkom, is erger as geen knoppie nie. Die hele besluit staan in
`src/components/VolgJesusKaart.jsx`.

**Die kaart het DRIE gesigte, nie twee nie**, en die derde het gekom uit 'n
skermkiekie van 10 September 2026: *"week 4 klaar maar kaart wys nog week 4."*
Die kaart het "WEEK 4 VAN 52 — GAAN VOORT" gewys aan iemand wat Week 4 klaar
gehad het.

`kaartKeuse()` in `volgJesusBegin.js` is nou die hele besluit, suiwer en met
toetse. Twee dinge wat dit moes regmaak:

* **`vj_my_week` is nie die waarheid nie.** Daardie teller skuif net wanneer
  Dag 5 IN DIE APP klaargemaak word. Bly hy agter — 'n ou weergawe, 'n foon wat
  halfpad toegemaak het — dan wys die kaart vir altyd 'n week wat die mens klaar
  het. Die merkies per week (`vj_klaar_w<n>`) is die waarheid, en die kaart loop
  nou VORENTOE deur elke week wat werklik voltooi is. Dit stel homself reg.
* **Is hy by die laaste gepubliseerde week en het hy dit klaar, is daar niks om
  "voort te gaan" met nie.** Die kaart sê dan wat waar is — *"WEEK 5 KOM
  BINNEKORT · Jy het Week 4 klaargemaak"* — en die knoppie word "SIEN DIT WEER".
  Hy bly 'n knoppie: sy antwoorde, die groepsessie en die wallpapers is almal
  nog daarbinne.

Blaaiertoets: `kykVjKaart.mjs` loop al drie gevalle en LEES wat werklik op die
kaart staan. 'n Eenheidstoets kan dit nie sien nie — die vorige weergawe se
toetse was almal groen terwyl die kaart gelieg het.

### Die kaart staan NET op die e-boekblad

*(Sedert die 52 dae staan VOLG JESUS onder Leesplanne — sien hierbo.)*

Sy het onder die speler op Luister gestaan. Op 10 September 2026 is sy weg —
Dewald: *"I want to remove it from the Luister Now page. It should only be on
the e-books page."* Die struktuur is nou skoon: **Luister Nou is
stemboodskappe; E-boeke is boeke en langer programme.** Moenie haar op Luister
terugsit nie.

**Die skuif het 'n boodskap gekos, en daardie boodskap is nou weg.**
`src/data/volgJesusSkuif.js` het een keer vir wie die program reeds begin het,
gesê waar VOLG JESUS nou woon ("VOLG JESUS HET GESKUIF · Jou vordering is
veilig"). Dit was reg toe die kaart pas geskuif het: die mens wat gister by
Dag 3 was, het die knoppie gemis en gedink haar vordering is weg.

Dewald, 16 Oktober 2026, met 'n skermkiekie daarvan: *"Remove this popup it
should never show again."* Die skuif was teen daardie tyd vyf weke oud. Alles
is uit — die opspringer, die besluit, die toets, en die hek wat die
installasie-uitklap daarvoor laat wag het. Die `vj_skuif_gesien`-merkie wat op
party fone staan, is onskadelik; niks lees dit meer nie.

`VolgJesusLewe.css` sit op `z-index: 240`, **onder** die Bybel se 250. Die
LEES-kaart stuur 'n mens na die app se Bybel, en 'n Bybel wat agter hierdie
skerm oopmaak, is 'n knoppie wat niks doen nie.

### Die tellers

Vier heelgetalle plus een veld per week op `tellers/volgJesus`. Geen naam,
geen e-pos, geen toestel-id, geen tydstempel per mens.

**Hulle staan oor TIEN dokumente** (`api/_telSkerwe.js`). Firestore hou sowat
een skryf per sekonde op EEN dokument vol, en die oggendkennisgewing gaan na
duisende fone tegelyk — 'n groot deel maak binne minute oop. Op een dokument
stamp die skrywes teen mekaar, party misluk, en die getal wat oorbly is te
laag. Die mens sien niks daarvan nie; net die admin en die e-boekblad lieg.

Skerf 0 **is** die ou dokument, `tellers/volgJesus`. Verander daardie naam en
elke getal wat vandag bestaan, verdwyn. Elke leser moet almal optel — dit is
`api/volg-jesus-telling.js` se GET **en** `kryDoen()` in
`api/volg-jesus-openbaar.mjs`, wat die e-boekblad se R280-per-mens dra.

Die POST is **oop** (dieselfde as `tel-toestemming`), en daarom stuur die
kliënt **nooit 'n veldnaam** nie — hy stuur 'n gebeurtenis en 'n weeknommer,
en `api/_volgJesusTelVelde.js` maak die name. Wie 'n `fieldPath` mag kies, mag
enige veld op daardie dokument skryf. Die GET is toe.

Elke **toestel** tel homself een keer per ding (`src/data/volgJesusTel.js`,
'n merkie in localStorage wat geskryf word **voor** ons stuur — anders tel 'n
swak lyn elke mislukte versoek weer). Dieselfde mens op twee fone tel twee
keer; 'n herinstallasie tel weer. Die getal is eerder 'n bietjie te laag as te
hoog, en dit is die regte kant om op te fouteer.

### Week 1 is EEN BLAD PER DAG, nie plat velde nie

Op 18 Augustus 2026 het Dewald Week 1 twee keer oorgeskryf. Die tweede keer was
'n reguit oordeel oor my werk: *"Die probleem met die huidige implementasie is
dat VOLG JESUS soos 'n kursus begin voel: lees → klik → lees → klik → luister →
klik → skryf → klik. VOLG JESUS MAG NOOIT SOOS HUISWERK VOEL NIE."*

Hy was reg. Ek het "een stap op 'n slag" gelees as BAIE KLEIN SKERMS en agt
skermpies per dag gebou. Wat hy bedoel het, was MIN INHOUD:

    MAAK OOP → SIEN EEN DING → DOEN EEN DING → ANTWOORD EEN DING → KLAAR.

'n Dag is nou **een blad** met 'n paar blokke en **een knoppie** onderaan
(`blokkeVirDag` in `src/data/volgJesusWeek1.js`, geteken deur
`VolgJesusStap.jsx`). Die perke staan in `volgJesusWeek1.toets.mjs` omdat hulle
die soort ding is wat terugsluip sodra iemand "net nog een kaart" byvoeg:
hoogstens vyf blokke per dag, hoogstens twee private antwoorde per dag, geen
teksblok van meer as drie paragrawe nie, en geen Skrifgedeelte twee dae na
mekaar nie.

Dewald se eie toets voor enige nuwe teks: **"Sal die gebruiker iets verloor as
ons hierdie verwyder?"** Is die antwoord nee — verwyder dit.

`VolgJesusLewe.jsx` kies: week 1 → die bladskerm, alles anders → die ou
`VolgJesusWeek.jsx`. Die admin, die publiseer-hek en die openbare eindpunt loop
steeds deur die plat rekord; net wat die GEBRUIKER sien, het verander.

**Daar is geen video vir Week 1 nie.** Die hoofboodskap is 'n STEMBOODSKAP wat
in die app speel (`Stemboodskap.jsx`), met die transkripsie **by verstek
toegevou**. Dit word in die admin OPGELAAI (`StemOplaai.jsx`), nie as 'n adres
geplak nie — 'n adres bestaan nie voordat die lêer êrens is nie, en 'n veld vir
'n ding wat niemand kan maak, is geen veld nie. Dieselfde geld vir die **twee
wallpapers** per week (`PrentOplaai.jsx`): een sluit Dag 1 af, een sluit die
week af, en albei bly.

**Elke antwoord bly op die foon.** `vj_a_w<week>_<id>` in localStorage, en dit
stoor vanself terwyl 'n mens tik — geen STOOR-knoppie, want dit is nog 'n klik
en 'n mens wat vergeet druk, verloor sy woorde.

**Die belangrikste oomblik is die terugblik.** Op Dag 5 wys die app die mens sy
WERKLIKE Dag 1-woorde terug. Is daar niks gestoor nie, verdwyn daardie blok —
nooit `undefined`, nooit 'n leë aanhaling.

`kykWeek1.mjs` in die scratchpad loop die hele week deur en tel die KLIKKE:
elke dag moet met een druk klaar wees.

### Om 'n WEEK by te voeg

Dewald skryf die week en stuur dit; die inhoud staan in KODE, nie in die admin
nie. 'n Dag is 'n RY BLOKKE (`lees`, `stem`, `teks`, `groot`, `vraag`, `kies`,
`gebed`, `terugblik`, `wallpaper`, `groepbrug`) en 'n admin wat dit kan bou, is
'n bladsybouer — 'n projek op sy eie. Wat hy WEL self doen, is die drie dinge
wat hy moet kan oplaai: die stemboodskap, die twee wallpapers, en die vyf
kontroles.

Vyf plekke verander, en nie een mag agterbly nie:

1. `src/data/volgJesusWeek<N>.js` — die dae, die opening, die reis, die
   deelsin, die transkripsie, die groepsessie.
2. `src/data/volgJesusDae.js` — die REGISTER. Sonder hierdie inskrywing val die
   week terug op die ou huiswerk-skerm; sien die kop van daardie lêer.
3. `src/data/volgJesusWeke.js` — die plat rekord vir die publiseer-hek en die
   admin se "↓ Laai die geskrewe teks".
4. `WEEK<N-1>_VOLGENDE` — die BRUG. Dit is `null` solank die volgende week nie
   bestaan nie, en dan eindig die vorige week op 'n doodloopstraat. Week 3 het
   'n dag lank so gestaan.
5. Die toetse wat op "die volgende week bestaan nog nie" staan. Dit is meer as
   een: `volgJesusWeek<N-1>.toets.mjs`, `vjChatOnderwerp.toets.mjs` **en**
   `volgJesusWeek<N-2>.toets.mjs` — elke week se toets het sy eie
   `hetDae(N+1) === false`, en hulle skuif almal saam.

Plus twee wat maklik agterbly:

* die nuwe week se verse by `volgJesus.toets.mjs` se VERWYSINGS-lys, sodat elke
  hoofstuk en vers teen die GAB gekeur word;
* die vorige week se blaaierlopie, wat dalk aanvaar het daar is nog GEEN
  volgende-week-kaart nie.

**Die hoofboodskap se dag dra GEEN teksblok nie.** Die perk is vyf blokke, en
lees + stem + teks + groot + vraag + gebed is ses. Die geskrewe weergawe is in
albei gevalle waar dit tot dusver gebeur het (Week 3 se Dag 3, Week 4 se Dag 4)
'n verkorting van presies wat die opname voluit dra — dit word dus gehoor in
plaas van gelees. Die GROOT lyn bly staan; dit is die week se eie sin.

Dieselfde geld vir 'n week wat sy boodskap LAAT LEES — sien hieronder.

### 'n Week SONDER 'n stemboodskap

Week 5 is die eerste een. Dewald: *"Week 5 het geen stemboodskap nie. Dag 1 se
hoofboodskap is die lang leesstuk."*

Dit het twee dinge gekos, en albei sou die week stilweg doodgemaak het:

**Die skerm kon 'n geskrewe hoofboodskap nie WYS nie.** Die transkripsie leef
binne die speler-blok; geen speler, geen teks. Daar is nou 'n `boodskap`-blok
wat op presies dieselfde plek in die dag staan as waar `stem` in Week 1 tot 4
staan. Dit is OOP, nie toegevou soos die transkripsie nie: 'n mens LUISTER na
'n opname en soek die teks net soms, maar hier IS die teks die boodskap, en 'n
hoofboodskap agter 'n knoppie is een wat niemand lees nie.

Daardie blok is van die 180 woorde vrygestel, en dit is nie 'n gaatjie nie —
dit dra presies wat die opname elke ander week dra. Die dag dra dan ook geen
gewone teksblok nie.

**En die week kon nie PUBLISEER nie.** `HOOFBOODSKAP_VELDE` het net `videoId`
en `stemboodskapUrl` geken. Dit is woord vir woord dieselfde fout as toe die
hek `videoId` geëis het van 'n week met 'n stemboodskap: 'n hek wat vra vir 'n
ding wat daardie week doelbewus nie het nie.

`geskreweBoodskap` is 'n derde vorm. Dit is 'n VLAGGIE en nie 'n adres nie,
want die geskrewe boodskap leef in KODE — die hek kan dus nie self sien of dit
daar is nie, en 'n mens moet dit sê. Dit is die punt: dit bly 'n bewuste daad,
soos 'n oplaai. `false` tel nie (`String(false)` is nie leeg nie en sou stilweg
deur die hek geglip het), en daar is 'n merkie in die admin langs die
stemoplaai — anders is dit weer 'n hek waarby 'n mens nie kan uitkom nie.

**Die klaar-skerm praat oor die week wat pas klaar is.** Dit was vir ELKE week
Week 1 s'n — "JY HET BEGIN KYK", hardgekodeer in `VolgJesusStap.jsx` — sodat
iemand wat Week 4 klaargemaak het, Week 1 se slot gelees het. 'n Week kan nou
`WEEK<N>_KLAAR` saambring; bring hy niks, staan Week 1 s'n steeds daar en die
eerste drie weke lyk presies soos altyd.

**Elke vers word teen die GAB gekeur** in `volgJesus.toets.mjs` se
VERWYSINGS-lys. `ontleedVerwysing` sê net of die VORM reg is; daardie lus vra
of die hoofstuk en die verse werklik bestaan. Sit 'n nuwe week se verse daar
by. Dit vervang nie Dewald se eie nagaan nie.

**Week 6 is die tweede so 'n week**, en dit was die maklike een — die vorm het
reeds bestaan. Wat WEL geskuif het, is die 180-woord-perk op 'n teksblok.

Daardie getal is gekalibreer toe elke week 'n opname gehad het: die opname het
die onderrig gedra en die blokke op die skerm was kort. Sonder 'n opname staan
die hele week se onderrig geskrewe — ook op Dag 2 tot 5, nie net in die een
`boodskap`-blok nie. Dewald se opdrag was uitdruklik (*"MOENIE ENIGE WOORDE
VERANDER NIE"*, *"moenie dit verkort nie"*), dus was die keuse tussen sy woorde
sny en die getal skuif.

`volgJesusWeek6.toets.mjs` se `MAKS_TEKS = 210` is daardie keuse, as EEN sigbare
konstante met die rede langsaan — nie 'n getal wat stilweg in 'n lus verander
het nie. Die reël self (*'n dag mag nie soos huiswerk voel nie*) word steeds
gedra deur die twee perke wat NIE beweeg het nie: hoogstens vyf inhoudsblokke
per dag en hoogstens twee private antwoorde per dag.

Twee plekke waar Dewald se uitleg twee skryfkassies gehad het (Week 6 se Dag 3
se "VOLTOOI DIE SIN" en Dag 4/5 se "OPVOLG") is EEN vraagblok wat albei vra. Sy
woorde staan albei daar, in sy volgorde; die dag sou andersins ses blokke hê.

**Week 8 is op 11 Oktober 2026 herskryf en DIESELFDE MIDDAG teruggedraai.**
Dewald het die week 'n tweede keer geskryf sonder om te onthou dat hy dit op 29
September reeds gestuur het (dieselfde titel), en die nuwe weergawe het die oue
vervang. Toe hy dit sien: *"Ek sweer ek het nog nie week 8 voorheen opgelaai
nie"* — en sy keuse was om die weergawe van 29 September terug te sit. Die
herskrewe teks staan in die geskiedenis (commit 7351f93) as hy dit ooit wil hê.

Twee lesse daaruit, vir die volgende keer:

* **Kyk eers of die week reeds bestaan** voordat 'n nuwe week se teks iets
  vervang, en sê dit vir Dewald. `git log -- src/data/volgJesusWeek<N>.js`.
* **'n Herskrywing se OU dag-merkies lieg.** Die skerm het "4 van 5 dae gedoen"
  gesê by dae wat hy nog nooit gesien het nie: `vj_klaar_w<n>` ken net 'n
  DAGNOMMER. `src/data/volgJesusHerskryf.js` (in `main.jsx`, VOOR die eerste
  render) vee dit een keer per foon uit — tensy daar 'n antwoord op 'n NUWE
  vraag is. Die `HERSKRYF`-tabel is nou LEEG, want die ou week se merkies is
  weer egte vordering. Kom daar weer 'n herskrywing, kry daardie week 'n
  inskrywing met NUWE vraag-id's en 'n merk wat nooit gebruik is nie (nie
  `'2026-10-11'` nie — party fone dra dit reeds). Blaaiertoets:
  `kykHerskryf.mjs`.

**'n "Onbekende week" in 'n toets is Week 99, nie die volgende week nie.**
Week 1 tot 6 se toetse het `weekOpening(9)` en `blokkeVir(9, 1)` gebruik as
"'n week wat nie bestaan nie", en die dag wat Week 9 bygekom het, het al vyf
geval terwyl die app heeltemal reg was. Die "volgende week bestaan nog
nie"-toetse (`hetDae(N+1) === false`) skuif wel saam — dit is hulle werk.

**Die brug se GETAL het twee name.** Week 1 tot 5 se `WEEK<N>_VOLGENDE` dra
`nommer`, Week 6 en later `week`. `VolgJesusStap.jsx` het net `nommer` gelees,
dus het die "volgende week"-kaart van Week 6 tot Week 11 net "WEEK" sonder 'n
getal gewys — 27 Oktober 2026 gevind toe Week 12 se blaaierlopie
(`kykWeek12.mjs`) die kaart se kop gelees het. Die kaart lees nou albei; 'n
nuwe week se brug gebruik steeds `week`, soos die toetse eis.

`.vs-klaar-lyf` dra nou `white-space: pre-line` soos elke ander teksblok. Die
week se slot het sedert Week 5 paragrawe gehad wat in een blok saamgeloop het;
Week 8 se herskrywing het kort reëls gehad en het dit sigbaar gemaak.

**"↓ Laai die geskrewe teks" maak die wallpaper-skakels LEEG** (`LEEG(n)`, en
die plat rekord dra `wallpaper: ''`). Die prente self is nooit weg nie:
PrentOplaai gee elke oplaai 'n eie naam (`covers/vj-w<n>-dag1-<tyd>`,
`covers/vj-w<n>-week-<tyd>` — die SLEUTEL, nie die veldnaam nie) en niks vee
'n lêer in Storage uit nie. Elke wallpaper-blok in die admin het nou
"↺ Soek vorige prente vir hierdie plek" (`api/vj-ou-prente.js`, admin-alleen,
`devstorage.read_only`, voorvoegsel uit 'n witlys gebou), en een druk sit 'n
vorige prent terug. Dewald, 11 Oktober 2026: *"Het jy nie die ou wallpapers
nie."* — die Storage-lys is van buite af toe (403), dus moes die bediener dit
doen. Blaaiertoets: `kykOuPrente.mjs`.

Blaaiertoetse: `kykWeek4.mjs`, `kykWeek5.mjs` en `kykWeek6.mjs` in die
scratchpad loop die hele week deur teen 'n onderskepte
`/api/volg-jesus-openbaar`, en tel die KLIKKE — tien tot elf vir vyf dae. Week 5
en Week 6 s'n gee doelbewus 'n LEË `stemboodskapUrl`, presies soos die bediener
sal, en eis dat daar nêrens 'n speler is nie. Week 6 s'n eis boonop dat daar
GEEN "volgende week"-kaart is nie — Week 7 bestaan nog nie, en 'n kaart wat 'n
week belowe wat nie bestaan nie, is 'n knoppie wat niks doen nie.

### Groepe en die groepchat

Volledig in `docs/volg-jesus-groepe.md`. Lees dit voor jy aan `vjGroepe` raak.

Die drie dinge wat 'n mens nie uit die kode aflei nie:

**Die chat werk NIE soos Sorg nie.** Elke `sorg_*`-versameling is toe en elke
plasing word deur 'n MENS goedgekeur. Dit werk vir 'n muur; 'n gesprek kan nie
wag vir goedkeuring nie, en 'n bediener-eindpunt wat gepols word, is ses
duisend fone maal 'n funksie-aanroep. Die chat gebruik Firestore se
`onSnapshot` DIREK vanaf die kliënt.

**Die sekuriteit staan dus in `firestore.rules`, nie in die UI nie.** 'n Lid se
dokumentnaam IS sy uid, dus is "is jy 'n lid" een goedkoop `exists()` wat nie
vervals kan word nie. 'n Boodskap se `uid` moet `request.auth.uid` wees — dit
is die reël wat keer dat iemand namens die fasiliteerder praat. Lidmaatskap
word NOOIT deur 'n kliënt geskryf nie; dit loop deur `api/vj-groep.mjs`, want
'n kliënt wat groepe op 'n kode kan soek, kan die hele kode-ruimte deurloop.

**Private antwoorde is nie "toe" nie — hulle bestaan nie op 'n bediener nie.**
Hulle lê in localStorage op die foon. Dit is sterker as wat §43 vra, want daar
is niks om te beskerm nie.

Twee dinge om te onthou wanneer iets nie werk nie:

* die reëls moet ONTPLOOI wees (`firebase deploy --only firestore:rules`).
  Sonder dit weier Firestore alles en die chat bly stil;
* die kliënt se identiteit is 'n ANONIEME Firebase-uid. Dit is geverifieer (die
  bediener keur die ID-token), maar dit hoort aan die installasie. Wie by 'n
  groep aansluit, kan sy rekening koppel — `linkWithCredential` hou dieselfde
  uid — en dit is die enigste manier waarop 'n groep 'n herinstallasie
  oorleef. Dit is nooit 'n muur nie: misluk dit, werk die groep steeds.

**Verwyder is 'n VERBANNING; die toets-knoppie verban niemand nie.** Dewald,
21 November 2026: *"My vrou sê sy is uit die groep gegooi en kan nie weer join
nie."* `verwyder` sit `status: 'verwyder'` en `sluitaan` weier so iemand vir
altyd — en die enigste pad daarheen was die admin se "Toets dit soos 'n vreemde
mens", wat ELKE ander lid van sy groepe so uitgehaal het. Nou stuur daardie
knoppie `verban: false` (status `weg`, kan weer aansluit), en die admin het
"Iemand uit jou groep verwyder?" met **Laat weer toe** (`doen: 'laatToe'`,
fasiliteerder-alleen, `verwyder` → `weg`). Wie uit die CHAT gehaal is
(`chatAf`), bly uit ná uitgaan en weer aansluit — dit was 'n omweg — en dieselfde paneel sit so iemand met **Sit terug in die chat** terug (`doen: 'chat', aan: true`). Blaaiertoets:
`kykLaatToe.mjs` (vals Firestore se `window.__LEDE`, en 'n nagebootste anonieme
aanmelding).

**"Geen groupchat" sonder dat iemand uitgehaal is.** Dewald, dieselfde dag:
*"Daar is geen groupchat nou by haar nie"* — en die admin het niemand as
uitgehaal gewys nie. Twee gate in `VolgJesusLewe.jsx`: 'n mislukte `myne`-navraag
het 'n groeplid stil na die keuseskerm gestuur (nou: een keer weer probeer, dan
"Ons kon nie jou groep laai nie" met **Probeer weer**), en wie "alleen" gekies
het — of wie se uid nuut is (die Play-app, 'n nuwe foon) — het geen pad na 'n
groep gehad nie behalwe 'n uitnodigingskakel (nou: "Doen jy dit saam met 'n
groep? Sluit aan met die kode" onder die week). 'n Nuwe uid is 'n nuwe lid; die
kode is die pad terug. Blaaiertoets: `kykGroepWeg.mjs`.

Blaaiertoetse: `kykChat.mjs` (TWEE oortjies met twee uids — die enigste eerlike
toets vir 'n chat) en `kykGroepBegin.mjs` (die pad wat 'n nuwe mens vandag
loop).

### Die Publiseer-knoppie

Die openbare eindpunt filter op `gepubliseer === true` — en 'n dag lank was
daar **niks in die admin wat daardie veld kon aanskakel nie**. Alles anders
het gewerk, die hele lewende pad was in 'n blaaier deurgeloop, en die kaart
het steeds nie gewys nie. Die toetse het die pad NÁ die hek gemeet en nooit
gevra of 'n mens by die hek kan uitkom nie.

Die knoppie staan nou direk onder die vyf kontroles (`stelPublikasie` in
`VolgJesusAdmin.jsx`) en is gesper totdat `magPubliseer` groen is. Afhaal het
geen hek nie: is 'n week verkeerd, moet dit dadelik af kan kom.
`kykPubliseer.mjs` druk dit en kyk of `gepubliseer: true` werklik by die
bediener aankom.

Blaaiertoetse in die scratchpad: `kykVjLewe.mjs` (die hele lewende pad, met
die boodskap wat skuif wanneer week 2 publiseer), `kykPubliseer.mjs` en
`kykTellers.mjs`.

---

## Vandag se Tyd met God

Die daaglikse ritueel op Luister, onder vandag se boodskap:

    LUISTER -> LEES DIE WOORD -> VAT DIT SAAM -> DRA IEMAND -> WAT LE OP JOU
    HART -> KLAAR

Dewald, 1 September 2026: *"een aksie, een databron, oral dieselfde
resultaat."*

**Dit skep NIKS.** Geen versameling, geen nuwe soort plasing, geen tweede
telling. Elke aksie loop na presies dieselfde plek as die knoppie wat reeds
daarvoor bestaan: die stemboodskap is die nota (met dieselfde
`Stemboodskap.jsx`), die Skrifgedeelte maak die app se eie Bybel oop, "ek het
vir hulle gebid" verhoog dieselfde `prayedCount` deur dieselfde
`/api/gebed-deel`, en 'n versoek beland op die Bid Saam-muur deur dieselfde
`magDeel()`-keuring. Dit is 'n LAAG bo wat bestaan, nie 'n mini-app binne die
app nie. Word dit ooit sy eie data, is die hele punt weg.

**Bid Saam en Dra Mekaar is nie dieselfde muur nie.** Die vloei gebruik Bid
Saam (`prayers`, direk vanaf die kliënt). Dra Mekaar is `sorg_*`, deur
bediener-eindpunte, met krisiskeuring — 'n storie oor selfmoordgedagtes moet
deur 'n mens gaan en kan nooit 'n een-tik-stap wees nie.

Daar was 'n Dra Mekaar-REEL onderaan die klaar-skerm ("Is wat jy dra swaarder
as een dag?"). Dewald het dit op 5 September 2026 laat verwyder. Dit was 'n
uitgang uit 'n stil oomblik, en die knoppie staan reeds in die onderste nav —
die skerm het niks verloor nie. Moet dit nie terugsit nie.

**'n Skerm sonder inhoud BESTAAN nie.** Geen Skrifverwysing op vandag se nota
-> geen "Lees die Woord". Geen wallpaper -> geen "Vat dit saam". Dan is die
vloei vier skerms in plaas van ses, en niks verduidelik homself nie. Sien
`bouStappe()`.

**"Dra iemand" staan VOOR "wat le op jou hart", en dit is die belangrikste
besluit hierin.** 'n Nuwe mens het op dag 1 nog niks om te vra nie, maar kan
altyd iemand dra. En so het elke mens wat op die muur plaas, eers iemand
anders s'n gelees — dit is wat keer dat die muur net nood word.

**Die dankie kom NA die daad.** Die eerste ontwerp het die dankie-kaart saam
met die versoek op die skerm gehad. Die beloning voor die daad maak die daad
niks werd nie.

**Nooit geld op 'n dag wat iemand iets in die gebedskassie getik het nie.**
Nie donasie nie, nie e-boek nie — ook nie een wat gewag het nie. Iemand wat
pas geskryf het dat sy huwelik in stukke le, is nie die mens vir 'n R50-vraag
drie skerms later nie. Dit is dieselfde les as die geldknoppie wat tussen die
stories op Dra Mekaar uitgehaal is. `slotVraag()` en `magVraGeld()` dwing dit
af, en `App.jsx` merk die dag as gevra.

**Die opsomming lieg nooit.** Dit vink net af wat werklik gebeur het. "Jy het
jou hart voor God gebring" onder iemand wat niks getik het nie, maak die hele
skerm 'n leuen.

**Die popups word TERUGGEHOU terwyl die vloei oop is** — dieselfde meganisme
as die een wat hulle terughou terwyl klank speel (`pendingPopup`). Wat DAARNA
met hulle gebeur, staan in `src/data/tmgPopup.js` (`naTydMetGod`), suiwer en
met toetse:

* **Klaar gemaak → die opspringer gaan DEUR**, presies soos wanneer 'n nota
  klaar gespeel het.
* **Halfpad uitgeklim → niks**, en die dag word NIE gemerk nie. 'n Popup op
  pad uit is 'n straf; môre is daar weer 'n kans.
* **Woorde in die gebedskassie getik → niks, en die dag is klaar gevra.** Dit
  is die een reël wat nie skuif nie.

Dit was anders: klaarmaak het die dag as GEVRA gemerk, want "die vloei se eie
vraag IS die dag s'n". Dit klink reg en die gevolg was stil en duur — Tyd met
God is die DAAGLIKSE ritueel, dus het wie dit elke dag doen, NOOIT weer 'n nuwe
e-boek of 'n donasievraag gesien nie. Die trouste mense in die app was presies
dié wat niks meer gewys is nie. Dewald, 11 September 2026: *"As hulle al die
skerms op daai kaart klaargemaak het moet daai selfde popups wys... en maak
seker dat die nuwe e-boeke nog wys en die donasie popups."*

**Die kennisgewing-vraag staan ook terug.** Sy het 2,5s ná die blad oopmaak
gekom en bo-op die vloei gaan staan — 'n blaaiertoets het dit gevang. Dit is
duurder as dit lyk: 'n mens word HOOGSTENS DRIE KEER in sy leeftyd gevra, en 'n
vraag wat weggedruk word omdat sy in die pad staan, brand een van daardie drie.
`vraKennisgewingsDalk()` gee nou `false` terwyl die vloei oop is, klank speel,
of 'n gedeelde HOOP-skakel oop is. Sy word nie uitgestel nie — sy word net nie
NOU gevra nie, en `merkGevra` loop eers wanneer sy werklik gewys is.

Blaaiertoets: `kykTmgPopup.mjs` maak die vloei oop, wag totdat die
opspringer-bestuurder gevuur het, en meet al vyf gevalle — die e-boek, die
donasie (met 'n VASTE klok, sodat die skenk-venster nie van die werklike datum
afhang nie), die mens wat getik het, die mens wat halfpad uitklim, en die
kennisgewing-vraag.

**Twee dinge in daardie lopie het stilweg gelieg**, en albei is die soort fout
wat 'n blaaiertoets nutteloos maak sonder dat iemand dit sien:

* dit het `.tmg-klaar-reel` gebruik om te sien of die vloei klaar is. Daardie
  klas het aan die KAART op Luister behoort — die dun reël wat die kaart vervang
  het wanneer die dag klaar was — en toe Dewald gevra het dat die kaart NIE
  verdwyn nie, is hy weg. Drie metings het van toe af geval terwyl die gedrag
  heeltemal reg was. Die merker is nou `.tmg-slot`, die klaar-skerm se EIE
  wortel. **Meet die ding self, nie 'n newe-effek op 'n ander skerm nie.**
* die laaste blok moet die vloei oopmaak VOORDAT die kennisgewing-vraag se
  2,5s-tydhouer vuur — en die opstel het self 2 500ms gewag. Die wedloop was
  klaar verloor: die vraag het bo-op die kaart gestaan en die klik daarop is
  onderskep. Die opstel se wag is nou 'n parameter, en daardie blok gebruik
  600ms.

**Wie net die speelknoppie op Luister druk, sien geen verandering nie.**
Daardie pad is nie aangeraak nie.

### Die vorm: EEN tema, en die son breek deur

Die eerste weergawe was ses keer dieselfde sjabloon. Die tweede het per skerm
van GROND verwissel: nag, dan room, dan die wallpaper. Dewald, 2 September
2026: *"I actually don't like that all of the screens are different colors...
I like this charcoal color theme."*

Hy was reg. Drie gronde in een vloei lees soos drie verskillende apps.

Nou is daar EEN grond — houtskool met warm goud — en die beweging kom uit die
LIG. Skerm 1 is 'n dun gloed heel bo; met elke skerm breek die son verder
deur; op die klaar-skerm het hy gewen. Die enigste ding wat skuif, is
`--lig` op `.tmg[data-lig]`, en die vlak kom uit die STAP se plek — 'n dag
sonder wallpaper het vier skerms en die lig moet steeds vol uitkom.

**Die gloed is 'n `radial-gradient`, nie 'n `filter: blur()` nie.** Dit verf
in die ouer se laag en maak geen saamgestelde laag nie. Dit is ook hoekom die
wallpaper NIE meer agter die klaar-skerm staan nie: Dewald se wallpapers dra
groot woorde ("JOU DAAGLIKSE HOOP IS GEREED") en daardie letters het deur elke
sluier geskyn en met die teks bo-op geveg. Een houtskool werk met elke prent
wat hy ooit gaan oplaai, want daar is nie een agter nie.

**Geen emoji nie — met EEN uitsondering, en dit is Dewald se keuse.** Daar
was ❤️ en 🙏 op die twee belangrikste oomblikke. 'n Emoji is die FOON se
lettertipe: dit lyk anders op elke toestel en dit is niemand se ontwerp nie.
Die merke word geteken (`TekenDagbreek`, `TekenMens`, `TekenMense`,
`TekenMerk`, `TekenBoek`, `TekenHart`, `TekenAf`) en erf almal `currentColor`.

`TekenHande` is die uitsondering. Die geteken de weergawe was twee hande wat 'n
vlam dra, en op 8 September 2026 het Dewald gesien wat dit werklik wys: *"die
icon lyk soos ek wys vir hulle middelvinger... nee sies. die moet eerder
bidhandjies wees."* Hy was reg.

Ek het ses ander weergawes geteken en na almal gekyk. Nie een lees soos hande
nie: twee simmetriese druppels wat by 'n middellyn ontmoet, word 'n BLAAR of 'n
pen-punt, en kantelings, duime en moue het dit net besiger gemaak. Dewald:
*"gebruik net die emoji."* Dit is nou 🙏🏻, met `.tmg-emoji` wat sy grootte uit
`font-size` kry — 'n `<span>` meet nie soos 'n SVG nie, en 'n vaste breedte sou
die glief plat druk.

Die prys is bekend en aanvaar: dit lyk op elke foon anders. Dit is beter as 'n
merk wat op EEN manier lyk en daardie manier is verkeerd. **Moenie dit
terugdraai na 'n geteken de merk nie.** Blaaiertoets: `kykHande.mjs`.

**Die vordering-balk is nie die ou stap-teller nie.** Daar was 'n "STAP 3 VAN
5" wat van tyd met God 'n vorm gemaak het. Nou is dit dun segmente en 'n klein
byskrif ("2 van 5 · Lees die Woord"), en dit verdwyn HEELTEMAL op die
klaar-skerm — die dag is dan klaar, en 'n teller daar sou van 'n dankie 'n
vorm maak.

**Die enigste animasie is 'n verskyn-vervaag van 320ms**, EEN keer per skerm,
nooit op `:active` nie. Duik daar ooit gekleurde strepe in hierdie vloei op,
is `animation: tmg-in` in `TydMetGod.css` die eerste plek om te kyk — haal dit
uit en die skerm werk presies soos hy is.

### Die "Volgende"-balk: een reël vir die hele vloei

Dewald, 30 Oktober 2026: *"die knoppies onder wat moet sê Gaan verder moet
uitstaan teenoor die res... elke blad duidelik wees gaan verder."* Dit was op
elke skerm 'n ander ding — op skerm 2 was die GOUE pil "Maak in die Bybel oop",
dus het dit soos die volgende stap gelees, en op skerm 5 was daar geen
"verder" nie.

**Die SOLIEDE goue balk heel onder is altyd die pad vorentoe, en niks anders op
skerms 1–5 is solied goud nie.** Aksies op die skerm self (Bybel, stoor, ek het
gebid, bid vir nog iemand) dra `.tmg-knop-rand` — 'n goue rand. Die balk
(`Volgende` in TydMetGod.jsx) word deur 'n PORTAAL in `.tmg-voet` gesit, BUITE
die rol-lyf, sodat hy op elke skerm op presies dieselfde plek staan terwyl elke
skerm sy eie woorde en aksie hou. Op die klaar-skerm is die voet leeg en
`:empty` laat hom verdwyn. Geen `backdrop-filter` op die voet nie — die lyf rol
daaragter.

* Skerm 5: woorde in die kassie → die balk sê **"Deel my gebedsversoek"**; leeg
  → **"Volgende"**, en dit merk NIKS (die opsomming sê eers "jou hart voor God
  gebring" wanneer hy "Ek hou dit vandag tussen my en God" druk).
* Skerm 4: "Nie vandag nie" is die balk, en ook hy merk niks.
* Skerm 1: wanneer die boodskap klaar gespeel het (`opKlaar` op
  `Stemboodskap.jsx`), gloei die balk twee keer — 'n `box-shadow`-animasie,
  nooit `transform` of `opacity` nie.

Blaaiertoets: `kykVolgende.mjs` (een balk per skerm, dieselfde y op al vyf,
`elementFromPoint` op sy middel, geen ander soliede goue knoppie, die gloed, en
skerm 5 se twee gesigte).

**"Daar is meer hieronder"** — Dewald, dieselfde dag: *"What if they dont know
to scroll."* 'n Klein goue pyltjie met 'n vervaging onder in die lyf
(`.tmg-meer`), maar NET wanneer daar meer as 48px onder die rand lê: die app
meet dit by elke skerm, elke rol en elke grootteverandering (`ResizeObserver`),
dus sien niemand op 'n groot foon hom nie. Hy verdwyn sodra sy self rol en kom
nie op daardie skerm terug nie; 'n tik rol vir haar af. Die wip loop op `top`,
drie keer. In die praktyk is dit die klaar-skerm op 'n klein foon. Sonder 'n
voet (klaar-skerm) dra die lyf weer sy onderste veilige rand — `:has()`.
Blaaiertoets: `kykMeer.mjs`.

**Die dakkie op ê, ô, î, û, â kom uit EB Garamond.** Elke Cormorant-familie
teken die kappie hoog en spits, los bo die letter — "lê" lees op 'n foon soos
"l^e". `index.css` het 'n `@font-face 'Dakkie'` met 'n `unicode-range` van net
daardie tien letters en `size-adjust: 92%`, en `--font-serif` begin daarmee.
Die res van elke woord bly Cormorant. Die lêer laai eers wanneer 'n blad werklik
'n dakkie-letter wys.

### "Hy het sy hart gebring" is NIE "hy het getik" nie

Twee velde wat maklik EEN veld lyk, en hulle was dit ook — 'n fout wat amper
gestuur is:

* **`hart`** — hy het sy hart voor God gebring. Dit geld OOK wanneer hy sê
  "ek hou dit tussen my en God". Dit voed die kwitansie.
* **`getik`** — hy het WOORDE in die kassie geskryf. Dit is die enigste ding
  wat die geldvraag afskakel.

Toe hulle een veld was, het elke pad deur skerm 5 dit gemerk — ook 'n mens wat
niks getik het nie. Die twee klein skenk-knoppies op die klaar-skerm sou dus
NOOIT gewys het nie, nie een dag nie. Die geldvraag word deur WOORDE gekeer,
want dit is die woorde wat sê dat iemand swaarkry.

### Een vraag aan die einde, en die geld staan KLEIN

Die klaar-skerm het drie gesigte gehad. Die derde was 'n VOLSKERM-geldvraag —
*"Help my om dit gratis te hou"* met 'n groot goue knoppie — op die 2de, 3de
en van die 25ste af.

Dit is weg, en Dewald se eie woorde is die rede: die skenk-knoppies moet *"nie
soos harde donation CTA's voel nie — net 'n sagte uitnodiging heel onder."* 'n
Volskerm-vraag MET 'n goue knoppie is 'n harde CTA. Erger: sy het die klein ry
verdring, want twee geldvrae op een skerm mag nooit — op presies daardie dae
kon die klein ry dus glad nie wys nie.

`slotVraag()` gee nou net twee antwoorde: **'deel'** (elke dag) en
**'dankie'** (wie reeds hierdie maand gee, word bedank en nooit gevra nie).
Die klaar-skerm het dus elke dag dieselfde gesig.

Die geld staan heel onder, in `wysKleinSteun()`:

    As vandag se boodskap jou gehelp het en jy my wil help om meer mense
    met hoop te bereik:

    [ Eenmalige skenking ]   [ Maandelikse skenking ]

Ná die deel-vraag, ná Dra Mekaar, geskei deur 'n haarlyn. Twee sagte blokkies
met 'n haarlyn en goue teks — geen goue pil nie, want die deel-knoppie bly die
enigste ding op die skerm wat soos 'n knoppie skree. Die toets meet dit: 38px
teen 53px.

Drie hekke, en al drie kom uit 'n fout wat hierdie app al gemaak het:

* nooit op 'n dag wat hy **WOORDE** in die gebedskassie getik het nie;
* nooit vir 'n mens wat die app pas gekry het nie (`daeOop < 2`);
* nooit vir iemand wat reeds gee nie — hy sien 'n dankie.

Die skenk-VENSTER (`getSkenkWindow`) speel geen rol meer in die vloei nie. Dit
bly waar dit is vir die opspringer.

### Die dag begin VYFUUR, nie middernag nie

Dewald, 2 September 2026: *"ek sien dis al reg van middernag al het ek nog nie
die nuwe boodskap opgelaai nie."*

Hy was reg. Om middernag het die vloei teruggestel en die kaart het "Jou tyd
met God is gereed" gese terwyl die nuutste nota nog GISTER s'n was — 'n mens
wat toe begin, het gister se boodskap gekry met vandag se etiket daarop.

`DAG_BEGIN_UUR = 5` in `tydMetGod.js`. Vyf, want dit is die laaste uur wat
albei kante red: ná die nag, en VOOR die 06:30-kennisgewing. Dewald het 07:30
gevra, maar dan sou elkeen wat die kennisgewing druk 'n uur lank GISTER se
toestand sien — wie gister klaargemaak het, sou "Jy het vandag tyd met God
gemaak" lees terwyl hy nog nie begin het nie. Die toetse hou vas dat die getal
tussen middernag en 06:00 bly.

Die klok word teruggeskuif en dan word die datum gelees, sodat maandeinde,
jaareinde en skrikkeljaar vanself reg loop.

**"Klaar" hoort aan die BOODSKAP, nie aan die datum nie.** Dewald, 24
November 2026, skermkiekie om 04:36: *"When i upload a new voicenote before
6:30 it still says on luister nou 'Jy het vandag tyd met God gemaak'."* Voor
05:00 is dit volgens `dagSleutel` nog GISTER, en gister was klaar. Nou onthou
`merkKlaar` die nota (`klaarNota`) en `isKlaarVir()` vergelyk daarmee; 'n NUWE
nota maak die vloei se vordering skoon (`rolNota`, ook binne een dag-sleutel),
die maand se tellings bly. Dit herstel ook die ander kant: tussen 05:00 en die
oplaai het die kaart "begin" gesê vir gister se boodskap. 'n Ou staat sonder
`klaarNota` val terug op die datum, MAAR is die nota vir 'n later dag as
`klaarOp` (`notaDag()`: `publishedAt`, anders die id se `_<ms>`), is dit nie
klaar nie — sonder dit het Dewald se eie foon die fout om 04:43 nog een keer
gewys. Dieselfde vir HALFPAD: `rolNota` maak 'n ou staat se vordering skoon as die
nota vir 'n later dag as `staat.dag` is (04:47: *"Jou tyd met God wag nog · Jy
is halfpad"* vir 'n boodskap wat hy nog nie oopgemaak het nie).

Die hele vordering hoort nou aan die nota: `rolDag` los `stap` uit wanneer
`vloeiNota` gestel is (halfpad met die nuwe nota om 04:50 bly "wag nog" ná
05:00), en `merkKlaar` tel 'n ANDER nota binne dieselfde dag-sleutel as 'n dag.
Die admin se datumveld vir 'n nuwe nota is die PLAASLIKE datum
(`plaaslikeDatum()`); `toISOString()` het tussen 00:00 en 02:00 gister gegee. Blaaiertoets: `kykTmgNuweNota.mjs` (klok vas op 04:36).

### Die kaart op Luister

Dewald: *"the button on home doesn't look beautiful enough... it should look
beautiful and premium so they click it"*, en later *"I don't like it to just be
plain black."*

Die kaart het 'n GETEKENDE sonsopkoms gedra (`TydMetGodSon.jsx`), en die rede
was goed: 'n paar honderd grepe in die bondel in plaas van 'n aflaai, op die
blad waar die oggendkennisgewing duisende fone laat land.

Op 11 September 2026 het Dewald sy eie foto gestuur met een oordeel: *"the card
you used is too dark."* Hy was reg — die sluier was 94% houtskool tot by 68%
van die kaart, en die hele ding het soos 'n swart blok gelyk. Die prent is nou
`public/beelde/tyd-met-god.webp` (36 KB), en daardie 36 KB is die moeite werd.

**Dit is 'n `background-image` op 'n ONDEURSIGTIGE houer, nooit 'n `<img>`
nie.** 'n Groot `<img>` is die grootste tekstuur op 'n blad en Chrome gee dit
maklik sy eie saamgestelde laag; dit is presies waar die gekleurde strepe op
Android vandaan gekom het. Die grondkleur is die prent se eie linkerkant, sodat
'n teel wat nog nie geverf is nie soos die prent lyk en nie soos 'n gat nie.

**Die sluier lê net oor die LINKERkant, en hy is lig.** Die prent se eie
linkerkant is reeds donker; die sluier hoef net genoeg te doen om die woorde te
dra. Die prent dra geen woorde nie, dus kan dit nooit met die teks veg soos die
wallpaper op die klaar-skerm gedoen het.

**Die blink goue raam is CSS, nie in die prent ingebak nie.** Dewald het dit
self om sy prent gesit — *"ek het juis di blink border om die prent laat sit dat
dit uitstaan"* — en ek het dit die eerste keer afgesny. Dit staan nou as 'n
`border` plus 'n `box-shadow`-gloed, en dít is 'n besluit: die kaart se HOOGTE
wissel met sy teks (die vers is twee reëls of geen), en 'n ingeboude raam sou
saam uitrek — die boonste en onderste lyn dikker as die sye, en wasig op 'n
foon met 3x pixels. Die gloed is 'n `box-shadow` en nie 'n `filter` nie: dit
word in die ouer se laag geverf.

**Die kaart verdwyn NIE wanneer die dag klaar is nie.** Dit was 'n dun reël wat
die kaart vervang het; Dewald: *"don't make this card disappear. Just tell them
Jy het vandag tyd met God gemaak / doen dit weer."* Dieselfde kaart bly dus
staan, net stiller: die sin, en 'n stil "doen dit weer". Daar is GEEN goue pil
op daardie toestand nie — 'n knoppie wat 'n mens uitnooi om iets te doen wat hy
klaar gedoen het, maak van 'n gewoonte 'n eis.

### Die res van die reels

* **Geen stap-teller.** Daar was 'n "STAP 3 VAN 5". 'n Vorderingsbalk maak van
  tyd met God 'n vorm om te voltooi.
* **Die kop tree terug na skerm 1**, en daar is geen onderste nav binne die
  vloei nie — dit sou vyf uitgange uit 'n stil oomblik wees.
* **z-index 238**: BO die blad, ONDER die Bybel se 250. VolgJesusLewe het
  presies hier geval en sy LEES-knoppie het niks gedoen nie.
* **Die wallpaper word nooit gesny nie.** Dit was 'n `background-size: cover`
  in 'n 9:16-houer en 'n prent van 'n ander vorm is aan albei kante afgesny —
  'n mens kon nie sien wat hy stoor nie. Nou 'n `<img>` met `object-fit:
  contain` in 'n ONDEURSIGTIGE houer.
* **Die vloei lees Firestore EEN keer** (`getDocs`, `limit(25)`), nooit 'n
  `onSnapshot` nie. Om 06:30 maak duisende fone binne minute oop; 'n lewendige
  luisteraar per mens is presies hoe die kwota verlede week opgeraak het. Dit
  verf eers uit `cachedPrayers` en aanvaar nooit 'n antwoord kleiner as wat
  dit reeds het nie.
* **`prayedFor` is dieselfde sleutel as die muur s'n.** Wie op die muur reeds
  vir 'n versoek gebid het, word hier nie weer getel nie.
* **'n Gebed op die MUUR tel in dieselfde getal.** "Hierdie maand het jy vir 5
  mense gebid" het net getel wat BINNE die vloei gebeur het. Wie op Bid Saam
  vir tien mense gebid het en die vloei se een stap oorgeslaan het, het 'n nul
  gesien — en dan lieg die reel oor die enigste ding wat hy die maand gedoen
  het. `togglePrayed` in `BidSaam.jsx` roep nou `merkGebidNou()`. Dit kan nie
  DUBBEL tel nie, en dit is nie toeval nie: albei paaie skryf `prayedFor` en
  albei weier 'n versoek wat reeds daarin staan, dus tel elke versoek presies
  een keer — op watter skerm dit ook al gebeur het.
* **`leesStaat` se `catch` gaan DEUR `rolDag`.** `leegStaat()` het 'n lee `dag`
  en `maand`; word dit teruggeskryf, wis die volgende lees dit weer uit, want
  die dag verskil. 'n Gebed op die muur — op 'n foon met stukkende berging, of
  by die heel eerste skryf — was dus weg voor die klaar-skerm dit kon wys.
  `tydMetGodBerging.toets.mjs` hou dit vas.
* **Die hart is EEN hart.** Skerm 1 se ❤️ en die hero se ❤️ skryf dieselfde
  `likedNotes` en dieselfde `likes/<id>`, deur `src/data/notaLike.js`. Dit
  waai 'n `nota-gelike`-sein sodat die hero — wat agter die oorleg sit —
  dadelik volmaak; `storage` vuur nie in dieselfde oortjie nie. `like()` gee
  die NUWE telling terug en albei skerms stel die getal ABSOLUUT daaruit: tel
  'n skerm plaaslik op EN luister na die sein, wys die hart 2 waar die berging
  1 se. 'n Hart kan nie afgehaal word nie.
* **Elke skerm het 'n egte pad verby.** Op "dra iemand" was die ENIGSTE
  knoppie "ek het vir hulle gebid" — iemand wat nie wil of kan nie, moes of
  lieg of die vloei toemaak. Nou staan "Nie vandag nie" daaronder.
* **Die dag word as GEVRA gemerk sodra die klaar-skerm wys**, nie wanneer 'n
  mens die skenk-knoppie druk nie. Anders het wie die vraag gesien en
  verbygegaan het, die teruggehoue popup alsnog gekry — twee vrae op een dag.
* **Die foon se terug-knoppie stap BINNE die vloei** en maak eers toe by skerm
  1 (`terugRef` in App.jsx). Op die klaar-skerm is daar geen terug nie: die
  dag is getel.
* **`getDocs` kry 'n tydgrens van 10s.** Sonder dit bly "Een oomblik..." vir
  altyd staan wanneer Android die oortjie opgeskort het.
* **`addDoc` het OOK geen tydgrens nie** (`SKRYF_TYDGRENS`, 10s). Die belofte
  los eers op wanneer die BEDIENER die skryf bevestig; op 'n swak lyn het "Deel
  my gebedsversoek" vir altyd "Besig…" gestaan. Ná 10s gaan sy voort en die
  skerm sê *"Jou verbinding is stadig…"* — die SDK stuur die skryf self sodra
  die lyn terug is, dus word dit NIE weer gestuur nie ('n tweede `addDoc` is 'n
  tweede versoek op die muur). Bid Saam se eie vorm het nog dieselfde gat.
* **Die foon se terug-knoppie binne die vloei sit sy geskiedenis-inskrywing
  TERUG.** `tmgTerugOfSluit` gee `'bly'` as die vloei net 'n stap teruggegaan
  het; `opTerug` in App.jsx stoot dan 'n nuwe inskrywing. Sonder dit het die
  blaaier by elke stap terug een inskrywing geëet en die TWEEDE druk die mens
  uit die app gegooi (30 Oktober 2026, gevind deur `kykTmgOudit.mjs`).
* **`stel()` skryf BUITE `setStaat` se opdatering** (deur `staatRef`). Die
  skryf waai `tmg-verander`, die kaart op Luister werk daarop sy toestand by,
  en binne 'n opdatering is dit "Cannot update a component while rendering a
  different component".
* **Die skenk-ry op die klaar-skerm staan ALTYD**, ook op 'n dag wat sy getik
  het — Dewald se besluit, sien die kommentaar by `.tmg-steun` in
  TydMetGod.jsx. Die drie hekke hieronder by "Een vraag aan die einde" beskryf
  'n ouer weergawe; die OPSPRINGER (`magVraGeld`, `naTydMetGod`) hou wel die
  reël "nooit geld op 'n dag wat iemand getik het".

Volle deurloop: `kykTmgOudit.mjs` (die dev-bediener met
`node_modules/.toets/vite.toets.config.mjs` op 5175 — vals `addDoc` vir
`prayers`; `optimizeDeps.exclude` is nodig, anders bundel Vite die egte
Firestore en die vals een word nooit geroep nie). 68 metings oor sewe gevalle:
die volle dag, die terug-knoppie, 'n kaal nota, krisis, 'n swak lyn, 'n leë
muur en 'n klein foon.

### Die gedeelde skakel

Die knoppie aan die einde stuur `/hoop/<nota-id>`, nie die tuisblad nie. Die
woorde daarby maak 'n belofte — *"ek het vandag hierdie geluister en aan jou
gedink"* — en "hierdie" is 'n SPESIFIEKE boodskap. 'n Skakel na die tuisblad
maak daardie sin 'n leuen, en dan word hy nooit weer gestuur nie.

Die ontvanger land op `HoopOntvang.jsx` en hoor die boodskap DADELIK in haar
blaaier. **Geen installasiemuur voor die ervaring nie.** Die vraag oor more
kom eers nadat sy begin luister het, en gaan dan deur `/go` — die bestaande
installeerpad wat elke blaaier ken.

**Die skakel dra geen sender-id nie.** Nie 'n naam, nie 'n merker, niks wat
twee mense aan mekaar koppel nie. Dit se WAT gedeel is, nooit deur wie nie.

**Is die nota weg, wys ons vandag s'n** met 'n eerlike sinnetjie. 'n
Doodloopstraat is die ergste ding wat daardie skerm kan wees — dit is 'n
vreemdeling se eerste en dalk enigste oomblik met hierdie app.

Elke opspringer word teruggehou terwyl daardie skerm oop is: die installasie-
uitklap, die donasie en die e-boek. Dit is dieselfde uitstel as die een vir 'n
gedeelde Bid Nou- of Sorg-skakel, en om dieselfde rede.

Gemeet word EEN ding, op `tellers/hoopDeel`: `gedeel` en `oopgemaak`. Geen
naam, geen toestel-id, en NIE watter nota gedeel is nie — 'n telling per nota
is die eerste tree na "watter boodskap het Sarel gedeel", en hierdie app moet
daardie vraag nie kan beantwoord nie. Blaaiertoets: `kykHoop.mjs`.

### Die Skrifverwysing

Skerm 2 hang aan `note.scripture` — die veld wat reeds in die admin bestaan
("Skrifverwysing", met "Skrifteks" daaronder).

**Van 162 notas het TWEE een gehad.** Dewald het gedink die veld werk nie; dit
het gewerk, dit was net 12px teen 82% deursigtigheid sonder skaduwee op die
hero-foto. Vul hy dit nie in nie, verdwyn skerm 2 stilweg — en dan is die
vloei net 'n mooier speelknoppie.

Drie goed het dit reggemaak, en al drie kom uit dieselfde oggend:

**Die vers staan op die KAART op Luister.** Hy was net BINNE die vloei, dus
moes 'n mens eers 'n knoppie druk om te sien waaroor vandag gaan. Nou dra die
kaart die verwysing en die vers self, met 'n dun goue lyn links en die teks by
twee reels afgesny — die kaart is 'n uitnodiging, nie die skerm waar 'n mens
LEES nie. Die vers loop oor die son se rand, vandaar die `text-shadow`: dit is
teks en nie 'n laag nie, dus raak dit nie aan die Android-reels nie.

**Die skerm bestaan sodra daar 'n VERS is** (`hetWoord`), nie eers wanneer ons
die verwysing kan ONTLEED nie. Dit was `kanOopmaak(n.scripture)`, en dit was
stil verkeerd: tik hy 'n boek wat ons nie ken nie, of vul hy net die TEKS in
sonder 'n verwysing, dan was die vers heeltemal weg en die vloei 'n skerm
korter sonder dat iets se hoekom. Die VERS is die inhoud; die Bybel-knoppie is
die ekstra, en die knoppie hang aan `skrif` — kan ons nie oopmaak nie, staan
die vers steeds daar sonder 'n knoppie wat niks sou doen nie.

**Die vers kan by 'n nota gevoeg word wat REEDS lewendig is.** `handleSave` in
die admin skep 'n nota en eis 'n oudiolêer; word die Skrifverwysing by die
oplaai vergeet — en dit gebeur, want dit is die veld ONDER die knoppie wat 'n
mens die nodigste het — was daar geen manier om hom by te sit nie. Die
📖-knoppie langs elke nota vou 'n vorm oop en skryf net daardie velde met
`merge`, presies soos die wallpaper. Dit vee ook `cachedNotesTime` uit, anders
sien hy sy eie nuwe vers eers wanneer die kas verval.

**Dieselfde vorm dra die REEKS**, en om 'n rede wat altyd terugwerkend is: 'n
reeks begin wanneer die TWEEDE boodskap daaroor kom, en dan moet die eerste een
ook onder daardie naam staan. Sonder hierdie veld sou 'n mens die ou nota moes
uitvee en die oudio weer oplaai.

**Twee spellings van een reeks is 'n stil fout.** "Gejaagdheid, druk en
uitbranding" en "GEJAAGDHEID, DRUK EN UITBRANDING" is vir Firestore twee
reekse, en dan staan een boodskap alleen onder 'n naam wat amper reg is —
niemand sien dit nie. `src/data/reekse.js` is suiwer en doen twee dinge:
`reekseUit()` voed 'n `datalist` by ALBEI plekke waar 'n reeks getik word, en
`stelReeksGelyk()` loop VOOR die skryf, sodat 'n naam wat net in kas of spasies
verskil, by die bestaande een aansluit. Dit is nie gerief nie — dit is die hek.

**Op Luister groepeer 'n reeks op sy SLEUTEL, en "📚 Sien die hele reeks"
haal die res.** Dewald, 2 Desember 2026: *"As ek dalk more i ander boodskap doen
wat pas by 'n ander reeks wat ek voorheen gedoen het... sal daai boodskap onder
daai reeks val? Want ek het al voor heen na maande dit gedoen en dit het gelyk
of dit nie groepeer onder dieselfde reeks nie."* Die NAAM was reg (die admin
laai al die notas en `stelReeksGelyk` vang die spelling); die LYS was die gat.
Luister wys net die nuutste 20, dus het 'n nuwe boodskap in 'n reeks van maande
gelede alleen onder daardie naam gestaan. `groepeerPerReeks` (reekse.js) groepeer
nou op `reeksSleutel` — ook ou notas met 'n ander kas/spasies — en 'n reeks wat
met 'n ander afgewissel word, bly EEN groep. Die knoppie haal die hele
versameling met dieselfde een-keer-haal as die soek (`fetchAllForSearch`) en wys
`notasVanReeks`, sonder vandag s'n (die speler bo).

**Die knoppie staan NET waar daar meer is.** Die eerste weergawe het hom by
elke reeks gesit, en by die meeste het 'n druk niks verander nie — Dewald: *"dis
dom nou as jy sien die hele reeks klik en daars niks meer nie wys daar niks
nie."* Nou haal Luister die telling per reeks (`api/reeks-tellings.mjs`,
`telReekse`, rand-kas tien minute; die foon onthou dit in `reeksTellingsKas`), en
die knoppie sê **"📚 Sien al 6 boodskappe in hierdie reeks"** net as
`aantalInLys` meer is as wat in die groep staan. Weet ons die getal nie
(bediener af, geen kas), is daar GEEN knoppie. Blaaiertoets:
`kykReeks.mjs` (vals `firebase/firestore` + `../firebase` deur
`node_modules/.toets/reeks.config.mjs`).

**"REEKS: … · DEEL 6" en die titel sonder sy ou nommer.** Dewald, 19 Desember
2026: *"Reeks naam plus die deel... en die dag en deel voor titels verwyder"*,
en *"as ek een delete dan skyf die ander een net af."* Die deelnommer word
NÊRENS gestoor nie: dit is die nota se plek in sy reeks, oudste eerste op
`publishedAt` (`deelOrde`/`deelVan` in reekse.js). `/api/reeks-tellings` stuur
`orde` (net id's) saam; is die hele versameling gelaai, tel Luister self. Weet
ons die plek nie (die rand se kas is ouer as 'n nuwe nota), staan net "REEKS:"
— nooit 'n verkeerde nommer. `sonderDeelVoorvoegsel` haal net 'n NOMMER AAN DIE
BEGIN weg ("DAG 8 -", "Deel 3.", "DAG 16 en 17 -"); "Elke Dag" en "deel van"
bly. Die titels in Firestore is NIE aangeraak nie — net die skerm (hero, kaarte,
speelbalkie, sluitskerm). Blaaiertoets: `kykReeksDeel.mjs`.

`Bybel.jsx` se eie `ontleedVerwysing` kan NIE 'n reeks lees nie. Gee 'n mens
hom "Matteus 6:25-34", kry hy `null` en die knoppie doen niks. Daarom staan
`src/data/skrifVerwysing.js` apart: dit lees reekse, aandagstrepe, afkortings
en al 66 boeke, en dit weier om te RAAI — "Jo" pas op vyf boeke en gee dus
niks, want om die eerste te kies is hoe 'n mens iemand na die verkeerde boek
stuur en dit nooit agterkom nie.

Blaaiertoetse: `kykVers.mjs` (die vers op die kaart en op die skerm, oor al
drie gevalle) en `kykTmg.mjs`, wat die hele vloei deurloop, saai
`cachedNotes` en `cachedPrayers` (die houer kan nie by Firestore uitkom nie),
en tel die KLIKKE — die hele dag moet met sowat tien druk klaar wees.

---

## Reels

'n Volskerm vertikale voer. Dewald wou dit hê omdat mense van hierdie ouderdom
rol, en omdat dit al die Afrikaanse predikers op een plek kan sit.

**Dit bestaan vir die SKAKEL wat uitgaan, nie vir die tyd in die app nie.** Tyd
in die app is nie groei nie — dit is dieselfde mense wat langer bly. Elke
gedeelde clip is een vreemdeling wat binne twee sekondes 'n boodskap sien sonder
'n muur voor haar; dieselfde masjien as `/bid/<id>` en `/hoop/<id>`. Daarom meet
`tellers/reels` **gedeel** en **oopgemaak**, en nooit KYKTYD nie: die dag wanneer
'n mens kyktyd begin tel, begin hy 'n voer optimeer vir die verkeerde ding.

Sedert 15 September 2026 tel dit ook `oop` en 'n paar kyk-DREMPELS — Dewald moes
kan sien of die blad werk. Dit breek nie die reël nie: dit is GLOBALE getalle,
nooit per clip en nooit per mens, dus kan niks daarmee gerangskik of
geoptimeer word nie. Sien "Word die voer werklik gekyk?" hieronder.

**Daar is nou ook 'n telling PER CLIP, en dit was eers verbied.** Hier het
gestaan: *"NIE watter clip nie — 'n telling per clip is die eerste tree na
'watter video het Sarel gedeel'."* Dewald het gevra dat die mees gedeelde clips
voorkeur kry by nuwe kykers, en dan moet daardie getal bestaan.

Ek het my eie reël nagegaan en hy was te breed gestel. Wat daardie vraag
moontlik maak, is 'n telling per clip **plus 'n mens of 'n tyd daarby**. 'n Kaal
heelgetal op die clip sê net "hierdie een is 400 keer gestuur" en kan aan
niemand gekoppel word nie — dieselfde vorm as `likes/<id>` per nota en
`prayedCount` per gebed, wat albei lankal in hierdie app staan. Die grens bly
dus waar hy was, net skerper gestel: **'n aggregaat per clip mag; enigiets per
MENS nooit.** Geen naam, geen e-pos, geen toestel-id, geen IP, geen tydstempel
per mens.

Die clip se `gedeel` tel **een keer per toestel** (`eersteDeelVan()` in
Reels.jsx, 'n merkie wat VOOR die stuur geskryf word — dieselfde les as
`volgJesusTel.js`). Dit is die nuttiger getal: stuur een mens dieselfde clip aan
vyf vriendinne, is dit steeds een mens wat gesê het "hierdie een is goed". Die
TOTAAL op `tellers/reels` tel wél elke druk, want dit meet aktiwiteit. Albei
gaan in EEN commit. En `oopgemaak` word NOOIT per clip getel nie — dít sou begin
lyk soos 'n profiel van wat rondgestuur word.

**Reels het Speel se oortjie gevat; daar bly vyf.** Dewald, 12 September 2026:
*"Ek wil nie 'n sesde oortjie byvoeg nie... Speel skuif na binne die E-boeke-blad
as 'n aparte Speletjies-afdeling. Ek wil Reels nie hoog op Luister sit nie,
omdat Luister spesifiek vir die Daaglikse Hoop-stemboodskappe moet bly."* Hy was
reg, en ek was verkeerd — ek het aangeneem dit is 'n sesde oortjie en met "ses
knyp op 'n klein foon" geantwoord op 'n vraag wat niemand gevra het nie.

**Die speletjies sit agter EEN kaart, direk bo die e-boeklys.** Dewald:
*"die eboeke is die hoof ding nie die speletjies nie. dis by saak... net bokant
al die eboeke."* Die kaart (`#speletjies` in `Meer.jsx`) maak
`<Speel onClose={...} />` as 'n oorleg oop — dieselfde vorm as LeesplanneLys en
KinderBibloteek. Die drie teëls kom uit `SPELETJIES` in Speel.jsx, dus dieselfde
ikone en kleure as die speletjies self; 'n kaart met sy eie versinde ikone dryf
weg die dag wanneer 'n speletjie bykom. Binne die oorleg val die `DonationCard`
weg — die e-boekblad waarvandaan 'n mens kom, dra reeds een, en twee skenkkaarte
op een pad lees soos 'n tolhek.

**Die kaart lyk soos die ANDER kaarte, en dit was 'n omkeer wat 'n skermkiekie
nodig gehad het.** Die eerste weergawe was klein en stil — 'n dun wassing, een
ry, geen knoppie — presies soos *"klein kaart baie mooi"* gelees het. Toe stuur
Dewald 'n kiekie: *"speletjies se kaart moet soos die ander kaarte lyk.. met
kleur en knopie wat sê, sien al die speletjies."*

Hy was reg, en die les is nie "hy het van plan verander" nie. Op 'n regte foon
staan daardie kaart TUSSEN die Kinderboeke-kaart en die Leesplanne-kaart, albei
vol kleur met 'n wit knoppie. Die stil weergawe het nie soos 'n beskeie kaart
gelyk nie — dit het gelyk soos een wat nog nie klaar is nie. **Een vorm wat van
al sy maats verskil, lees soos 'n fout, nie soos 'n keuse.** Dieselfde vorm as
`.lp-promo` dus (`.speel-promo` in `Meer.css`): kleur, serif-titel, en 'n
volbreedte wit knoppie wat sê wat hy doen.

"Bysaak" lê steeds waar dit hoort — in EEN kaart in plaas van 'n uitgestalde lys,
en in die PLEK (onder die ander twee, direk bo die boeke) — nie in 'n kaart wat
kleiner is as sy maats.

Die kleur is GROEN. Kinderboeke is warm en Leesplanne is pers; 'n derde kaart in
een van daardie kleure lees soos 'n herhaling. Groen is ook Vredepad se eie
kleur. Die KAART se CSS woon in `Meer.css` (dit is 'n kaart op die e-boekblad)
en die TEËLS in `Speel.css` (hulle kom uit `SPELETJIES`).

Die blaaierlopie meet nou die vorm en nie die grootte nie: 'n kleurgradiënt, 'n
volbreedte-knoppie wat *"SIEN AL DIE SPELETJIES"* sê, 'n hoogte naby die
Leesplanne-kaart s'n, en 'n kleur wat van hom VERSKIL.

**Die kennisgewing-toets staan heel onder, en stil.** Dewald: *"dit lyk stupid.
dit pas nie... sit dit eder onderaan."* Dit is diagnosties, nie inhoud nie, en
met die gewone groot serif-kop tussen die gratis boeke het dit soos 'n
foutboodskap gelees op 'n blad wat oor geskenke gaan. `.meer-onderaan` maak dit
'n voetnoot. Dit is nie versteek nie: wie dit nodig het, soek dit, en dit is die
enigste skerm waar 'n mens tot heel onder rol.

**Die skuif het 'n boodskap gekos, en daardie boodskap is nou weg.**
`src/data/speelSkuif.js` het een keer vir wie al gespeel het gesê waar die
speletjies nou is — dieselfde patroon as die "VOLG JESUS het geskuif"-boodskap,
en dit was reg toe die oortjie pas geskuif het.

Dewald, 1 Oktober 2026: *"Verwyder die speletjies het geskyf popup heeltemal
af."* Hy is reg: die skuif was teen daardie tyd drie weke oud, elke mens wat ooit
'n speletjie oopgemaak het, het die boodskap lankal gesien, en wat oorbly is 'n
opspringer wat 'n ou verandering aankondig.

Die les bly staan vir die VOLGENDE keer dat iets skuif. 'n Skuif-boodskap is
tydelik van aard: bou hom, en vee hom uit sodra die skuif oud is. Albei is
intussen weg — VOLG JESUS s'n op 16 Oktober 2026, om dieselfde rede.

**Die aktiewe clip se speler EN die volgende een is gemonteer — nooit drie.**
Dewald: *"die volgende video laai telank.... dit moet basies dadelik wys as ek
opswipe."* Net die aktiewe een was gemonteer, dus het die volgende van NULS begin
laai op die oomblik dat hy geswiep het: die raam, hulle speler se JS, die omslag,
alles.

**Die vooruit-raam se adres moet PRESIES dieselfde wees as wanneer hy aktief is.**
Dit was `autoplay=0` op die vooruit-een, en dit het die laai-tyd **langer**
gemaak. Dewald: *"dit vat nou nog langer om te laai.... dit wys nou eers i play
button en dan laai dit. die volgende video."*

Hy het die twee simptome presies beskryf, en albei kom uit daardie een param:

* met `autoplay=0` wys TikTok se speler sy omslag **met 'n SPEEL-KNOPPIE** — dit
  is wat hy gesien het;
* en wanneer die clip aktief word, verander die adres na `autoplay=1`. **'n Nuwe
  adres is 'n nuwe bladsy**, dus herlaai die raam van nuuts af. Die vooruit-laai
  het dus niks gespaar nie en 'n ekstra stap bygesit.

Die reël wat hieruit kom: **verander een karakter van die adres en die hele wins
is weg.** By TIKTOK is dit haalbaar omdat hulle adres geen klank dra nie — die
klank loop deur die boodskap-kanaal — en al 124 clips is TikTok s'n. By YouTube
sit die klank IN die adres (`mute=`), dus is die vooruit-een `mute=1` en 'n
hoorbare aktiewe een herlaai een keer; dit is een saai-clip en nie die pad wat
saak maak nie.

Die vooruit-raam speel dus, en twee boodskappe hou hom in toom
(`wagBoodskappe()`):

* **`mute`** — verpligtend. Twee klanke tegelyk is 'n stukkende app. Dit is in
  elk geval 'n gordel-en-kruisbande: hulle speler begin ALTYD gedemp, wat juis
  is waarom `unMute` bestaan;
* **`pause`** — dit spaar data. Word dit geïgnoreer, speel hy stil aan en die
  enigste koste is data. **Dit is waarom die ontwerp veilig is**: geen enkele
  onbewysde werkwoord kan iets breek.

En die aktiewe raam kry **`seekTo 0`** (`beginBoodskappe()`), want die
vooruit-een kon stil aangespeel het en dan is hy halfpad wanneer sy daar aankom.
`seekTo` is die werkwoord wat WOORD VIR WOORD in hulle dokumentasie se voorbeeld
staan. Dit loop **presies een keer** — die klank-boodskappe is onskadelik om te
herhaal, maar 'n `seekTo 0` op 'n herhaal-tydhouer sou die video TERUGSPOEL
terwyl sy kyk, en dit sou soos 'n haper lyk wat niemand ooit sou verklaar nie.

By ons eie lêers is daar niks van hierdie nodig: `autoPlay={false}` met
`preload="auto"`, en `play()` wanneer hy aktief word.

EEN vooruit, nooit twee. Die oorspronklike reël staan nog en dit is nie 'n
optimalisasie nie, dit is die datarekening: drie ingebedde spelers langs mekaar
laai drie videos. Een vooruit is die prys vir 'n voer wat nie hakkel nie; twee is
'n rekening.

Dit doen ook steeds die werk van 'n pouse-knoppie — swiep sy VERBY 'n clip, word
sy speler afgehaal en die klank hou op. Die einde-blad dra `data-reel="-1"` en
dít is hoekom niks agter hom hoorbaar is nie; sonder daardie een attribuut bly
`aktief` op die laaste clip staan en speel hy voort agter 'n toe skerm. Die
blaaierlopie het dit gevang, en hy meet nou dat **geen** speler `autoplay=0` dra
en dat presies EEN hoorbaar is.

By ons eie lêers is die wins die grootste: `autoPlay` op 'n element wat al
gemonteer is, doen niks (dit geld net by die eerste laai), dus roep 'n effek
`play()` wanneer hy aktief word. Geen herlaai, geen adres wat verander, geen
boodskap aan 'n ander party, net `play()` op 'n lêer wat reeds gebuffer is — die
soort "dadelik" wat 'n mens net kry as jy die speler besit. Dit is die sterkste
argument vir `bron: 'eie'` wat daar is.

**Die klank is AAN sodra die blaaier dit toelaat.** Dewald: *"hoekom hou jy nie
die klank aan nie... hoekom moet mens dit aansit."* Dit is nie 'n keuse nie: 'n
blaaier weier om klank te speel voordat die mens iets aangeraak het, en speel ons
hardop voordat dit gebeur, speel die video **glad nie** — dan is daar nie klank
nie EN nie 'n video nie.

Maar sy het meestal wél al aangeraak: sy het die Reels-oortjie gedruk om hier te
kom. `navigator.userActivation.hasBeenActive` sê dit, en dan begin die klank aan
— geen tik, geen wenk. Die enigste geval wat nog stil begin, is 'n vreemdeling op
'n gedeelde skakel; daar maak die eerste **swiep** dit oop (`pointerdown`, nie
`click` nie — 'n swiep is nie 'n klik nie).

Dit geld net waar ONS die speler besit: YouTube en ons eie lêers.

**Binne TikTok se iframe is die klank hulle s'n en ons kan dit nie raak nie.**
Hier het `volume_control=1` gestaan met 'n wenk wat daarheen wys. TikTok ignoreer
daardie param; op 'n regte foon was daar **geen** klankknoppie, en die wenk het
'n mens laat soek na iets wat nie bestaan nie. Albei is weg. **Moenie weer 'n
speler-param byvoeg wat nie hier getoets kan word nie** — TikTok is in hierdie
houer geblokkeer (`www.tiktok.com` gee 'n 403 op die CONNECT, ook vir hulle
`embed.js`, dus kan hulle protokol nie eens GELEES word nie), en elke raaiskoot
kom op Dewald se foon uit.

**Maar hulle speler HET 'n kanaal, en my eerste poging het dit verkeerd
gebruik.** Dewald het vier keer gevra (*"we need sound!!!!!!!!!!!!"*), en die
antwoord was nie "dit kan nie" nie — dit was dat die BOODSKAP verkeerd was.

Dit het dit gestuur:

```js
raam.contentWindow.postMessage(JSON.stringify({ type: 'unMute' }), '…')
```

Dit is op twee maniere verkeerd, en elkeen alleen is genoeg om die boodskap in
die niet te laat verdwyn:

1. dit is 'n **STRING**. Hulle speler verwag 'n voorwerp en lees `data.type`; op
   'n string is dit `undefined`;
2. dit dra nie **`'x-tiktok-player': true`** nie. Dít is die merker waarmee hulle
    'n boodskap van hulle eie uitken, en sonder hom word dit weggegooi voordat
   iets na die tipe kyk.

Die gedokumenteerde vorm (TikTok se "Embed Player"-blad) is:

```js
interface EmbeddedPlayerMessage<T> { 'x-tiktok-player': boolean; value: T; type: string }
```

Dit staan nou in `src/data/tiktokKlank.js`, suiwer en met toetse. Wat NOG 'n
aanname bly, is die presiese SPELLING van die werkwoord — hulle blad is in
hierdie houer geblokkeer, dus kon net die vorm en 'n voorbeeld gekry word.
Daarom word 'n paar spellings gestuur (`unMute`, `unmute`, `mute: false`,
`setVolume: 1`). Dit is nie skrootskoot nie: 'n tipe wat hulle nie ken nie, word
stilweg geïgnoreer, en die alternatief is een spelling raai en weer op sy foon
uitkom.

Dit word DRIE keer gestuur, want "wanneer is hulle speler gereed" is nie iets
wat ons kan sien nie: by die raam se `load`, by hulle EERSTE boodskap aan ons
(die enigste eerlike "gereed"), en een keer op 'n tydhouer.

**Die VOLUME se skaal was die volgende fout, en dit het soos 'n halwe sukses
gelyk.** Dewald: *"dis baie sag... daar is klank as ek ingaan."* Die ontdemping
het gewerk; die boodskap DAARNA het dit op **een persent** gesit. 'n `<video>` se
`volume` loop van 0 tot 1, maar baie spelers stel hulle API op 0 tot 100 — soos
'n mens dit aan 'n mens sou wys — en `setVolume: 1` is dan 1%.

Albei skale word nou gestuur, en die ORDE is die hele truuk: **eers `1`, dan
`100`.** Is die skaal 0-100, land die tweede een op vol. Is dit 0-1, kap 'n
speler wat afkap dit terug na 1 (steeds vol), en een wat NIE afkap nie, gooi 'n
fout by `volume = 100` en laat die vorige waarde staan — wat 1 is, dus steeds
vol. Andersom om is albei gevalle verkeerd. **Moet nooit hierdie twee omruil
nie.**

**Die knoppie moet die WAARHEID sê, en `stil` is by TikTok nie die waarheid nie.**
Dewald: *"ek moet die knoppie inhou voor dit werk."* Die knoppie het `stil`
gelees, en `stil` is `false` sodra sy die oortjie gedruk het — wat by YouTube en
by ons eie lêers korrek is, want daar stel ONS die klank. TikTok se speler begin
egter ALTYD gedemp. Die knoppie het dus "Stil" gewys (met ander woorde "druk om
af te sit") terwyl dit reeds stil was: haar eerste druk het niks verander en net
die TWEEDE het klank gegee. Dit voel presies soos 'n knoppie wat 'n mens moet
inhou.

`tiktokStil` is nou 'n APARTE toestand wat by `true` begin, want dit is wat hulle
speler werklik doen. Een druk, en die etiket lieg nie. En die opdrag word op 'n
kort ry tydhouers herhaal (200, 600, 1200, 2000ms): 'n speler wat op daardie
oomblik laai, gooi die boodskap weg, en dan lyk een druk soos 'n druk wat niks
doen. Vier tydhouers en nie 'n interval nie — 'n interval wat iemand vergeet
skoon te maak, is 'n voer wat vir altyd boodskappe stuur.

**En die klank-knoppie hang aan 'n ANTWOORD.** `kanaal` word net waar wanneer
hulle speler werklik met ons gepraat het, en die knoppie bestaan net dan. Dit is
die les van `volume_control=1` omgedraai: daardie wenk het na 'n vermoë gewys wat
nie bestaan het nie, en 'n knoppie wat aan 'n ontvangde antwoord hang, kan nie so
lieg nie. Antwoord hulle speler nooit, is daar geen knoppie — presies soos
vandag.

`isTiktokBoodskap()` toets die **OORSPRONG** en nie net die merker nie. Sonder
daardie helfte kon enige raam op die bladsy die knoppie laat opkom deur net
daardie sleutel te stuur. Die gasheer word met 'n suffiks getoets, nooit met
`includes` — dieselfde reël as die kort-skakel-oplosser.

**Die raam word NIE herbou wanneer die klank skuif nie.** Die `key` dra `stil`
vir YouTube, want daar sit die klank in die adres. TikTok se adres dra geen
mute-param nie, dus sou 'n herbou niks aan die klank verander en alles kos: die
video begin van voor af en word weer afgelaai.

Wat hierdie hele pad nie verander nie: die app se kant was altyd reg
(`allow="autoplay; …"` delegeer die aanraking, en `stil` is `false` sodra sy
geraak het). En **die enigste pad met 'n waarborg bly om die lêer te besit** —
sien `bron: 'eie'` hieronder.

Blaaiertoets: `kykReels.mjs` sit 'n STOMP agter `www.tiktok.com` wat presies
hulle hek naboots — dit antwoord NET op 'n voorwerp met die merker — en lees dan
uit die raam watter tipes werklik AANGEKOM het. 'n Eenheidstoets kan die vorm
keur; net 'n blaaier kan vra of die boodskap oor 'n oorsprong-grens kom en of die
antwoord terugkom. Daar is 'n tweede blok wat 'n VREEMDE raam met dieselfde
sleutel stuur en eis dat die knoppie nie verskyn nie.

**TikTok se rail vat mense UIT die app, en dit word toegemaak.** Dewald: *"die
like comment share dit vat die gebruiker uit my app na tiktok so jy moet dit
versteek deur my eie deel knopie bo oor te sit."* Hy is reg — dit is die
teenoorgestelde van waarvoor die voer bestaan.

Die eerste weergawe was 'n ONDEURSIGTIGE STROOK (`.reel-skerm`) oor die hele
regterkant. Dit het gewerk en dit was lelik, en Dewald het dit binne 'n uur op sy
foon gesien: *"verwyder die swart streep dis lelik en sit net my deel icon groot
oor dit. die bybel is klaar oor een icon"*, en toe *"haal al daai kak stepe
uit... dis lelik."*

Hy was reg, en die les is breër as hierdie een strook: **'n band oor 'n video
word die ding wat 'n mens sien.** Dit is dieselfde fout as die sluier wat die
Tyd met God-kaart 'n swart blok gemaak het.

Die **RAIL self** doen nou die werk. Dit was eers twee los ronde skywe, en
Dewald het op 'n regte foon gesien wat daarmee verkeerd is: *"maak seker my icons
deel en klank bedek tiktok se ikons mooi. skyf dit reg."* Op sy skermkiekie loop
hulle hartjie met sy telling (204) TUSSEN die twee skywe deur, en die 6 onder
hulle deel-ikoon loer onder Deel uit.

**Twee los skywe laat GATE, en hulle rail loop presies deur die gate.**
`.reel-rail` is nou EEN deurlopende, ondeursigtige kapsule om albei knoppies —
geen gat nie, en dit lyk soos 'n rail wat iemand ontwerp het in plaas van twee
kolle. Die ikone staan reguit op die kapsule; 'n ring binne 'n kapsule lyk besig.

Dit is nie die ou strook nie: daardie een was 'n band van 34% tot onder oor die
HELE regterkant, en hierdie een is presies so groot as die twee knoppies.

Vier dinge daaraan is met opset:

* **ONDEURSIGTIG** (`#0D0C0D`). 'n Halwe sluier het hulle telling steeds laat
  deurskyn, en "dek" beteken dek;
* **`right: 2px`** en nie 8px nie — hulle rail sit nader aan die rand as ons s'n,
  en die tellings (breër as die ikone) het regs uitgeloer;
* **geen `backdrop-filter`** nie. Dit maak 'n saamgestelde laag oor 'n bewegende
  video, en dit is presies waar die gekleurde strepe op Android vandaan kom;
* **geen `transform` op `:active`** nie — net kleur. Dieselfde reël as oral.

Hulle hartjie bly wel sigbaar waar die kapsule NIE is nie, en dit is die prys.
Dit is 'n beter prys as 'n band oor elke video.

`kykReels.mjs` meet twee dinge wat geen eenheidstoets kan sien: dat die kapsule
DEURLOPEND van die boonste knoppie tot die onderste loop (`elementFromPoint` in
die gaping tussen hulle — dit is waar die 204 was), en die AFWESIGHEID van 'n
band: geen `.reel-skerm`, en geen kind van 'n clip wat wyer as 40px en **hoër as
260px** is met 'n ondeursigtige grond. Die kapsule self mag, en daar is 'n meting
dat hy nooit bo 240px groei nie.

**En by 'n TikTok-clip wys ons nie ons eie maker-lyn nie.** Hulle speler teken
die handvatsel self; op 'n regte foon het dit twee keer gestaan.

**Die egte oplossing vir albei hierdie dinge is `bron: 'eie'`.** Lê die video in
ons eie Storage, is dit 'n gewone `<video>`: ons besit die klank, daar is geen
vreemde rail om toe te maak nie, en niks lek na 'n ander app nie. TikTok se
speler is 'n lener se huis, en ons pas net die meubels aan.

Daardie pad was tot dusver 'n **stille leuen**: `bron: 'eie'` het sy `bronId` in
'n `<iframe>` gesit. 'n mp4 in 'n iframe is die BLAAIER se eie leser — dit loop
nie, dit begin nie vanself nie, en die klank is nie ons s'n nie. Dit is presies
dieselfde probleem as TikTok se speler, met ons eie lêer. Dit is nou 'n regte
`<video>` met `muted={stil}`, `autoPlay`, `loop` en `playsInline` (sonder die
laaste vat iOS die video volskerm oor en die voer is verby), en `object-fit:
cover` op 'n ONDEURSIGTIGE grond. Daar IS die klank ons s'n — geen raaiskoot,
geen ander party. Wat nog kort, is 'n manier om 'n lêer op te laai.

**Die installasievraag kom NÁ die tweede swiep** (`magVraInstalleer()`). Sy het
op 'n skakel gedruk om iets te SIEN; vra ons voordat sy iets gesien het, is die
antwoord nee en sy kom nie terug nie. Ná twee swiepe het sy self besluit om aan
te hou — dít is die mens wat ja sê.

**Maar die mens op 'n GEDEELDE skakel is 'n ander mens.** Dewald, 12 September
2026: *"wanneer iemand die video share en hulle kyk moet die popup opkom so 3
sekondes voor die video eindig...... nie na hul paar videos gekyk het nie... of
as hul op scroll die eerste keer moet popup dadelik wys."*

Hy is reg, en die twee gevalle is werklik verskillend. 'n Mens IN die app rol
deur 'n voer; 'n vreemdeling op 'n skakel het op ÉÉN ding gedruk om ÉÉN video te
sien, en sy gaan nie noodwendig 'n tweede en 'n derde kyk nie. Wag ons vir drie
clips, is sy weg en die hele skakel was verniet.

Vir haar is daar dus twee oomblikke, en die EERSTE wat kom, wen:

* **haar eerste swiep** (`SWIEPE_VOOR_VRA_GEDEEL = 1`) — dan het sy meer gevra
  as die een video wat belowe is;
* **drie sekondes voor die video eindig** (`vraByEinde()`,
  `SEKONDES_VOOR_EINDE = 3`). Sy het gekry wat belowe is en sy is nog daar. Die
  getal is klein met opset: vra vroeër en jy onderbreek juis die ding waarvoor sy
  gekom het; vra ná die einde en die video het klaar weer begin (`loop=1`).

**Om die tyd te weet, word niks geraai.** `tydUitBoodskap()` in `tiktokKlank.js`
**SOEK** die twee getalle in hulle gebeurtenisse — enige sleutel wat soos 'n
posisie lees, teen enige wat soos 'n lengte lees. Ek ken hulle veldname nie
(hulle blad is geblokkeer), en 'n geraaide veldnaam is presies wat
`volume_control=1` was. Kry dit nie albei getalle nie, gee dit `null` en hierdie
pad doen NIKS. Die keuring is streng, want 'n verkeerde paar getalle sou die
vraag op die verkeerde oomblik laat opkom — en 'n mens word hoogstens DRIE KEER
in sy leeftyd gevra: albei moet eindige getalle wees, die lengte bo nul en onder
twintig minute (die hek teen millisekondes en tydstempels), en die posisie nie
verby die lengte nie.

**Praat hulle speler nooit oor tyd nie, bly `WAG_TERUGVAL` (30s) in
`Reels.jsx`.** Dít is 'n GUESS en dit staan as een getal wat 'n mens kan
verander: 'n prediker se clip loop sowat 'n halfminuut tot 'n minuut, en teen
dertig het sy of klaar gekyk of besluit om aan te hou. Sonder daardie terugval
sou 'n mens wat land, kyk en NOOIT swiep nie, glad nie gevra word nie — en dit is
juis die pad wat die app moet laat groei.

**'n Mens IN die app word NIE by elke video se einde gevra nie** — dit sou van
die voer 'n tolhek maak. Die hele einde-pad hang aan `deepId`. Daar is 'n
blaaierblok wat dit afdwing.

**Erkenning is 'n HEK, nie 'n versiering nie.** `magWys()` is 'n witlys en 'n
clip sonder 'n `naam` wys glad nie. 'n Ander bediening se clip kry ook GEEN brug
terug na ons eie bladsye nie — dit sou lyk of ons hul werk gebruik om onsself te
bemark, en dan is dit die laaste clip wat hulle ons gee.

**Die voer HOU AAN, en dit was nie altyd so nie.** Dit het GEEINDIG met 'n
klaar-skerm, want "'n voer sonder 'n einde is een waarvan 'n mens skuldig
opstaan". Dewald het dit gesien en dit was 'n reguit oordeel: *"nee man fok haal
dit af... dis onvriendelik... wys alles wat daar is om te wys... dit moet aangaan
en as hulle alles gekyk het kan jy daai sit. maar dit moet verkieslik nooit stop
nie."*

Hy was reg, en die fout was groter as die beginsel: met 'n handjievol clips het
daardie skerm ná DRIE swiepe gekom. 'n Voer wat 'n mens uitgooi voordat hy
behoorlik begin het, is nie beskeie nie — dit is 'n deur wat in jou gesig
toegaan.

Elke **pas** is 'n nuwe skommeling, en `Reels.jsx` sit die volgende pas by sodra
'n mens binne vier items van die onderkant kom.

**Daar is presies EEN kaart tussen die clips, en dit is 'n GEBEDSKAART** — een
keer per dag, ná die 5de clip; sien hieronder. 'n MYLPAAL is daar nie. Hier het
'n "JY HET ALLES GESIEN"-mylpaal gestaan — met 'n deel-knoppie, en 'n reël wat sê dat die voer
aangaan. Dewald, 14 September 2026, met 'n skermkiekie daarvan: *"verwyder die
skerm."*

Hy is reg, en die kaart het nooit sy eie bestaan verdien nie. Kyk na sy
geskiedenis: dit het BEGIN as 'n klaar-skerm wat die voer doodgemaak het (*"nee
man fok haal dit af"*), is toe 'n "mylpaal" waaraan 'n mens verby swiep, en toe
'n mylpaal wat net wys as daar iets ongesien WAS. Elke regstelling het hom
kleiner gemaak, en dit was die aanduiding: **'n voer wat AANHOU, het nie 'n
mylpaal nodig nie.** Die kaart onderbreek presies die ding wat hy beweer om te
vier, en die deel-knoppie staan in elk geval langs ELKE clip.

Twee dinge het saam met hom uitgegaan, en albei moes:

* **`MAKS_PASSE_VOOR_ALLES`**, die perk op die aantal passe. Die kaart was die
  enigste ding wat daardie perk gelig het; laat hom staan sonder die kaart, en
  die voer loop ná twee rondtes dood — presies wat Dewald nooit wou hê nie. Die
  reël self is nie weg nie, dit is nou die **VORM van die lys**: `bouVoer` bou
  rondtes, en 'n clip kry sy tweede kyk eers in rondte 1, wat eers bestaan
  wanneer rondte 0 (alles ongesien) op is;
* **`reels_alles_gesien`**, die vlaggie. Dit is net by die mylpaal gestel, en
  niks lees dit meer nie — "nuut" hang aan `reels_gesien` (die lys self).

**Die volgorde is TOEVALLIG, en dit kom uit 'n SAAD.** Dewald: *"die nuwe videos
moet random bo speel.. nie in volgorde soos ek dit paste nie. want anders speel
almal van dieselfde persoon na mekaar."* Vier reëls maak dit, en drie van hulle
het bygekom nadat hy dit op 'n regte foon gesien het:

* **die POST-ID is die tyd, nie `datum` nie** (`tydVan()`). 'n TikTok-post-id is
  'n Snowflake — die tyd sit in die nommer. `datum` is die INVOERTYD, en die
  invoer loop in happe van 24, dus kry vier-en-twintig clips presies dieselfde
  "nuutste" tydstempel. Was een maker se clips laat in die plaklys, het hulle die
  hele boonste blok gevul;
* **die boonste blok is die nuutste van ELKE maker**, nie die nuutste vyf
  (`nuutsteVanElkeMaker()`). Dit was die erger helfte: het een mens die vyf
  nuutste videos gepos, was die hele bokant syne;
* **die res word EWEREDIG per maker versprei** (`versprei()`). Elke maker kry 'n
  steek eweredig aan sy aandeel: 60 uit 124 kom elke tweede keer, 30 elke
  vierde. Die een met die MEESTE clips wys dus die meeste — wat is wat 'n mens
  verwag;
* **en geen twee clips van dieselfde mens volg op mekaar nie** (`ontklont()`),
  as laaste veiligheidsnet.

Al vier loop **per TAAL**, en die tale word daarna ingevleg — sien "Die Engelse
clips word INGEVLEG" hieronder.

Dewald se woorde: *"teveel van Johandre Potgieter se videos wys bo. elke 2de 3de
video is van hom... daar is meer videos van my maar syne wys meer.... soo dit
skommel nie die urls gi3d genoeg nie."* Hy was reg, en `ontklont` alleen was die
fout: dit keer net wat LANGS mekaar staan, en met 'n derde van die clips van een
mens gee dit presies "elke tweede of derde".

**Sy sien NOOIT dieselfde video weer terwyl daar een is wat sy nog nie gesien
het nie.** Dewald, 12 September 2026: *"as ek uit die app gaan en weer terug gaan
wys dit dieselfde videos alweer. die kyker mag dit net 2 keer sien as hulle deur
al die videos gegaan het en nuwe videos altyd eerste.... bo. moet nooit video 2
keer wys as daar ander videos is wat hul nog nie gekyk het nie."*

Hier het `reels_laaste` gestaan — die PLEK waar sy opgehou het, 'n indeks in die
ry. **Dit kon nooit werk nie**, en dit is die les: die ry word by elke oopmaak
met 'n NUWE saad herskommel, dus is 'n plek in daardie ry niks. Sy het dieselfde
clips weer bo gekry terwyl daar clips was wat sy nog nooit gesien het nie.

Die waarheid is nie 'n plek nie, dit is 'n LYS: `reels_gesien` in localStorage,
`{ id: telling }`. Daaruit volg alles wat hy gevra het, sonder 'n enkele ekstra
reël:

* die voer bou **RONDTES** (`huidigeRondte()`). Rondte 0 is elke clip met
  telling 0, rondte 1 elke clip met telling 1, en so aan. 'n Clip kan dus nooit
  'n tweede keer wys terwyl daar een is wat sy nog nie gesien het nie — dit is
  nie 'n toets wat ons doen nie, dit is die VORM van die lys;
* **"hoogstens twee keer"** kom gratis saam: rondte 1 — 'n clip se tweede kyk —
  bestaan eers wanneer rondte 0 op is;
* en 'n **NUWE clip** wat hy vandag inplak, het telling 0 en staan dus in die
  eerste rondte — bo, saam met die ander wat sy nog nie gesien het nie. Dit is
  sy *"nuwe videos altyd eerste.... bo"*, en dit kos niks ekstra.

"Gaan voort waar sy opgehou het" is nie weg nie — dit is BETER gedoen. Die
rondtes gee haar die clips wat sy nog nie gesien het nie, en dit is presies wat
voortgaan beteken.

Twee dinge daaraan wat 'n mens nie uit die kode aflei nie:

* **Die tellings word EEN KEER gelees, by die eerste render** (`gesienRefLys`).
  Bou die voer op die LEWENDE tellings, herbou hy by elke clip en herskommel
  onder haar vingers — presies wat die saad moes keer. Die egte tellings skuif in
  localStorage soos sy kyk, en die VOLGENDE oopmaak lees hulle;
* **'n plek word presies EEN keer getel** (`getelPlekRef`). Die blaaierlopie het
  dit gevang: een clip het op telling 2 gestaan ná een enkele kyk, want die
  waarnemer vuur meer as een keer vir dieselfde plek (die rol kom tot rus, en die
  waarnemer word oorgebou elke keer as 'n pas bygesit word). Dit is nie 'n
  skoonheidsfout nie: 'n clip op 2 val uit die eerste rondte en sy sien hom
  NOOIT. Die PLEK en nie die id nie — dieselfde clip kan wettig twee keer in een
  voer staan (rondte 0 en rondte 1), en dan is dit twee kyke.

**'n Clip wat NET was, mag nie weer boaan die volgende rondte staan nie.**
Dewald, 14 September 2026, nadat hy EEN nuwe skakel ingesit het: *"toe ek op
reels gaan toe kyk ek daai video en toe ek opscroll toe wys hy weer."*

'n Nuwe clip het telling 0, dus is hy die **enigste** een in rondte 0 — hy staan
alleen eerste, en dit is reg. Maar dan begin rondte 1, en omdat hy die nuutste
post-id het, staan hy weer heel bo daardie rondte. Een clip gekyk, een keer
geswiep, en daar is hy weer.

Die ou wag het net gevra of hy PRESIES eerste in die nuwe pas staan en hom dan
een plek geskuif. Dit is te min: op plek twee of drie voel dit nog steeds soos 'n
herhaling.

`spasieer()` is nou die reël, suiwer en met toetse: enige clip wat in die laaste
**agt** items voorgekom het, mag nie in die eerste agt plekke van die volgende
rondte staan nie. Twee dinge daaraan is met opset:

* die ruil kies sy maat met sorg — 'n blinde ruil kan 'n KLONT maak (twee clips
  van dieselfde mens langs mekaar), dus word elke kandidaat getoets en die eerste
  een gevat wat by ALBEI kante pas. Pas nie een nie, val dit terug: 'n herhaling
  verder weg is erger as twee clips van dieselfde mens langs mekaar;
* die spasie word afgekap teen die lys se eie lengte — met drie clips kan 'n mens
  nie agt plekke spasieer nie, en dan sou die reël 'n lus wees wat niks doen nie.

Gemeet oor 60 sade met 124 clips en 123 reeds gesien: die naaste herhaling is
**nege plekke** uitmekaar, en daar is **nul** naam-klonte.

**Nooit dieselfde clip twee keer DIREK agter mekaar nie** (`sonderHerhaling()`,
die laaste stap van `bouVoer`). Dewald, 15 Oktober 2026, met 'n gedeelde skakel:
*"Die video onder reels wys drie keer na mekaar."* Elke pas is 'n rondte van die
hele lys; bevat die lys net EEN clip (die bediener stadig of af en nog geen kas
nie — dan is net die saai of net die gedeelde clip daar), is elke pas daardie een
clip, en hy het drie, vyf keer onder mekaar gestaan. 'n Toets het dit selfs
GEËIS (`'een clip' … 3`). Een clip is nou een item. Die passe-byvoeging in
Reels.jsx het 'n hek (`laasGroeiRef`): groei die lys nie meer nie, word daar nie
weer bygevoeg nie — anders herbou die waarnemer vir altyd op dieselfde clip.
Blaaiertoets: `kykReelDeep.mjs` (bediener dadelik, stadig, af; geen herhaling
langs mekaar, geen herbou-lus, en die volle voer groei steeds).

**'n Clip wat PAS INGESIT is, staan bo-aan — vir drie dae** (`isVars()`,
`vlegVars()`). Dewald, 17 Oktober 2026: *"I pasted these in reels.... but after
5 times i went in and out it still hasn't played them."* Hulle WAS in. Maar 'n
nuwe clip staan in rondte 0 saam met ELKE ander clip wat hy nog nie gekyk het
nie — honderde — en "nuut bo-aan" het die TikTok-POSDATUM beteken. 'n Ou video
wat vandag ingeplak word, is volgens daardie klok nie nuut nie.

Nou kry 'n clip wie se `datum` (die INVOERTYD; die bediener skryf dit net by 'n
NUWE clip) binne `VARS_DAE` = 3 dae is, voorkeur — maar net op sy EERSTE kyk
(`bouVoer` stuur net clips met telling 0), om die BEURT met die ander (plak hy
30 in, is die bokant nie 30 agter mekaar nie), PER TAAL (die Engelse bly
ingevleg en is die eerste Engelse clips), en vir 'n VREEMDELING eers ná die
bewese clips. Die klok kom van buite (`nou`, een keer per oopmaak gelees in
Reels.jsx), dus bly reels.js suiwer; sonder `nou` is die voer greep vir greep
soos voorheen (die strestoets eis dit). Die tale se naat-reël kan selde vier
nuwes langs mekaar laat land (hoogstens 2% van voere, nooit vyf). Blaaiertoets:
`kykReelsVars.mjs`.

**Die voer se waarborge word met 'n STRESTOETS gekeur, nie net met
uitgesoekte gevalle nie** (`reelsStres.toets.mjs`). Dewald, 15 Oktober 2026:
*"maak seker... dat die algoritme 100% reg werk en betroubaar is."* Die eerste
lopie oor 4000 ewekansige voere het vyf egte foute gevind terwyl al 298
eenheidstoetse groen was:

* een clip drie, vyf keer onder mekaar (234 uit 4000 — sien hierbo);
* 'n klein lys het een clip UITGEHONGER: hy is by die naat uitgehaal maar as
  gewys getel, en het elke rondte verder agter geraak;
* die naat tussen twee passe het twee van een maker langs mekaar gesit, want
  `spasieer` het plek 0 se buurman nie geken nie;
* 'n ruil het twee Engelse clips langs mekaar gesit;
* **dieselfde clips in 'n ander VOLGORDE het 'n ander voer gegee** — 200 uit
  200, en die EERSTE video in 191. Die skerm wys eers die kas en dan die vars
  lys; verskil hulle net in volgorde, het die video onder haar vingers
  gespring. `vasteOrde()` sorteer nou op id en gooi duplikate uit.

Die spasie tussen herhalings is nou die reël self en nie 'n venster nie
(`spasieerAfstand()`): elke clip minstens agt plekke weg van waar hy LAAS was.
Albei vensters wat eers probeer is, het geval — 'n klein een (6 plekke
uitmekaar) en 'n groot een (die onlangses vul die agterste plekke en twee
Engelse word saamgedruk). 'n Rondte van EEN clip wat pas gewys is, word met die
volgende saamgevoeg, soos die taal-muur.

Op 'n realistiese voer (200-260 clips, 10-30 makers, tot 20% Engels, elke soort
geskiedenis): nul herhalings binne agt plekke, nul clips meer as een kyk voor
die res, nul Engelse langs mekaar, 0,001% maker-klonte. Waar die toets nog
"klonte" meld, is dit 'n lys waar een maker amper die helfte het, of waar 45%
Engels is — dan is 'n perfekte orde nie haalbaar nie.

**Die skerm** (blaaiertoets `kykReelsVoer.mjs`): die vars lys word NIE
ingeskuif as sy reeds verby die eerste clip is nie (dit word gestoor vir
volgende keer — behalwe as die gedeelde clip net in die vars lys is); 'n kyk
word aan PLEK én clip gekoppel; en die SAAI-plekhouer tel nooit as 'n kyk nie
(`saaiRef`), anders lieg die admin se "het oopgemaak, niks gekyk".

**'n NUWE kyker kry die MEES GEDEELDE clips bo, nie die nuutste nie.** Dewald:
*"die wat die meeste ge deel is kry voorkeer by nuwe kykers."* Dit is nie
dieselfde vraag nie: 'n mens wat die app ken, kom terug om te sien wat NUUT is,
maar 'n vreemdeling het nog geen rede om te bly nie, en die eerlikste ding wat
ons vir haar kan wys, is wat ander mense goed genoeg gevind het om te STUUR.

Net die **bewese** clips staan in daardie blok. Dit was eers 'n vaste vyf, en
dan is dit met clips opgevul wat nog nooit gedeel is nie — presies die
teenoorgestelde van wat gevra is. Is daar nog niks gedeel nie, val dit terug op
die nuutste bo: daar is dan niks om voorkeur aan te gee.

"Nuut" beteken **sy het nog NIKS gesien nie** — `reels_gesien` is leeg. Dit het
op `reels_alles_gesien` gehang, en dit was te breed: iemand wat honderd clips gesien het maar
nie almal nie, het die "mees gedeeldes bo"-orde gekry terwyl sy juis wou sien wat
NUUT is. Dit word EEN keer per oopmaak gelees — verander dit midde-in 'n sessie,
herskommel die voer onder haar vingers.

Die saad is nie 'n toets-gerief nie. Die voer word HERBOU elke keer as 'n pas
bykom; met 'n saad bly wat sy reeds gesien het presies dieselfde en kom daar net
iets by, en met `Math.random()` sou die voer onder haar vingers herskommel.

`ontklont()` bou die lys OP en ruil nie. Die eerste weergawe het een keer
deurgeloop en elke klont met 'n later item geruil — dit lyk reg en dit is dit
nie: 'n ruil maak 'n nuwe klont verder aan, en teen die einde is daar niks om mee
te ruil nie. En die dringendheids-toets moes `(t * 2) - 1 >= n` wees en nie
`t > ceil(n / 2)` nie: 'n mens met `t` clips oor en `n` plekke oor het `2t - 1`
plekke nodig, en een te laag beteken die laaste twee van daardie mens beland
langs mekaar. Met 20 clips en 6 makers is dit nou **nul klonte oor 300 sade**.

**Die kort skakel word deur die BEDIENER oopgemaak.** Dewald plak wat sy foon hom
gee, en dit is `https://vt.tiktok.com/ZSqa9Knhv/` — 'n aanwyser wat die ID nie
dra nie. `api/reels-skakel.mjs` volg hom. Dit is 'n eindpunt wat 'n ADRES gaan
haal, dus die gevaarlike soort: dit is admin-alleen, dit aanvaar net TikTok se
kort gashere, en dit keur **elke sprong** weer (`redirect: 'manual'`, hoogstens
vier). `redirect: 'follow'` sou daardie hele keuring oorslaan. Die gasheer word
met 'n suffiks getoets en nooit met `includes` — "tiktok.com.boos.net" bevat
"tiktok.com".

Die clips kom uit Firestore (`reels`, EEN `getDocs` met 'n tydgrens, nooit 'n
`onSnapshot`), met `REELS_SAAI` in die kode daaronder sodat die oortjie nooit
leeg is nie. Dit aanvaar nooit 'n antwoord kleiner as wat dit reeds het nie —
dieselfde les as Luister s'n.

**Die voer lees deur 'n BEDIENER-eindpunt, en dit is 'n les wat duur was.**

Dit was 'n `getDocs(collection(db, 'reels'))` vanaf die kliënt. Firestore weier
waar geen reël pas nie, dus het die voer stil die saai gewys en 'n `allow read`
moes eers in `firestore.rules` kom **en gepubliseer word**. Toe kon dit nie
gebeur nie: Dewald was op 'n foon, en die Firebase-konsole se reëls-redigeerder
is op 'n foon onbruikbaar (die "Develop and Test"-knoppie is 'n
emulator-inligtingsvenster, nie die redigeerder nie). Ek kan dit ook nie van die
kodebasis af doen nie — geen CLI, geen aanmelding, geen diensrekening-sleutel.

Die regte antwoord was nie om hom deur die konsole te sleep nie. Dit is om die
lees te skuif: `api/reels-lys.mjs` lees met die diensrekening, wat die reëls
omseil. Drie dinge het daarmee beter geword:

* **niks hoef gepubliseer te word nie.** `reels` is nou albei kante toe in
  `firestore.rules`, wat presies is wat Firestore by verstek doen;
* die **witlys** kom gratis saam (`src/data/reelsOpenbaar.js`) — dieselfde vorm
  as `volgJesusOpenbaar.js`. Voeg iemand môre 'n interne nota by 'n clip, kom dit
  nie oor die draad nie;
* **een lees vir die hele wêreld** in plaas van een per foon, want die rand kas
  dit vyf minute.

Die reël bly: *'n funksie wat van 'n mens vra om 'n sekuriteitsreël te publiseer
voordat sy kan werk, het 'n handrem op.*

Die kliënt **aanvaar nooit 'n leë antwoord** nie. 'n Eindpunt wat `{ klips: [] }`
gee omdat Firestore net nie opgekom het nie, mag nie twintig clips in
`cachedReels` met nul vervang nie — daardie skryf oorleef 'n herlaai. Dieselfde
les as Luister se `getDocs`.

**En moenie die konsole se datum vertrou om te weet wat lewendig is nie.** Die
weergawe-lys het "19 Aug 2026" as die laaste publikasie gewys, en
`firestore.rules` is op 20 Augustus geskep — ek het daaruit afgelei dat die
VOLG JESUS-groepreëls nooit ontplooi is nie en vir Dewald gesê die groepchat is
drie weke lank stil stukkend. **Dit was verkeerd.** Toe hy die lewende teks
gekopieer en gestuur het, was `vjGroepe` wel daar.

**`magChat()` is die enigste ding in `firestore.rules` wat nog 'n publikasie
kort**, en dit is 'n egte gaatjie: die "verwyder iemand uit die groepchat"-
knoppie werk in die app, maar sonder daardie reël steek net die SKERM die gesprek
weg en wie uitgehaal is, kan dit steeds met die SDK lees. Dit blokkeer niks nie,
maar dit bly onwaar totdat iemand dit publiseer.

Sien die kop van `firestore.rules` vir die volle vergelyking van 12 September
2026.

**Die vreemdeling op 'n gedeelde skakel word GLAD NIE gevra nie** — nie oor geld
nie, en nie oor installasie in die eerste drie sekondes nie. `if (reelId) return`
in App.jsx se installasie-effek is die belangrikste van die vier sulke hekke
(gebed, sorg, hoop, reels), want dit is die pad wat die app moet laat groei. En
`reelDeepRef` laat die donasie-opspringer VAL in plaas van wag: sy het nog niks
van hierdie plek ontvang.

**Is die belowede clip weg, sê die app dit.** `klipWeg` in Reels.jsx. Sy het 'n
boodskap gekry wat 'n belofte maak; wys ons stilweg 'n ander clip, is die eerste
ding wat hierdie app aan 'n vreemdeling doen, om te lieg. Dieselfde besluit as
HoopOntvang.jsx s'n: wys wél iets, maar sê dit.

**Die oplosser het 'n BEGROTING.** Vier spronge maal agt sekondes is
twee-en-dertig, en 'n Vercel-funksie sterf by tien — dieselfde fout as die
oggendkennisgewing se `for`-lus. Agt sekondes vir die HELE ketting, en
`maxDuration: 20` in `vercel.json` as vangnet.

Blaaiertoets: `kykReels.mjs` in die scratchpad (115 metings). Dit meet die ding wat geen
eenheidstoets kan sien nie: die sweefende **BYBEL**-knoppie hang oor elke skerm
in hierdie app en het die Deel-knoppie letterlik doodgedruk —
`elementFromPoint` op die middel van Deel het `BUTTON.nav-bybel` gegee. Die
knoppie was daar, hy was sigbaar, en hy was onbereikbaar.

### "Gly jou vinger boontoe"

Dewald, 16 September 2026: *"Wys op die eerste Reel vir die gebruiker hierdie
boodskap: Gly jou vinger boontoe om die volgende video te sien. wys hulle
hoe."*

Dit is die een ding wat 'n voer as vanselfsprekend aanvaar en wat dit nie is.
Wie TikTok gebruik, weet dit sonder om te dink; die mens vir wie hierdie app
gebou is, het dalk nog nooit 'n vertikale voer gesien nie. Sy sien EEN video,
dit loop klaar, dit begin weer — en sy gaan weg, want sy dink dis al.

Die reëls staan in `src/data/reelsWenk.js`, suiwer en met toetse. Die woorde is
Dewald se sin, woord vir woord.

**Drie hekke, en die derde is die belangrikste.** Hy wys net op die EERSTE clip;
hy wys net vir wie nog NIKS gekyk het nie (dieselfde `nuut`-toets as die voer se
orde); en hy kom **nooit weer** sodra sy een keer geswiep het. Sonder die tweede
hek sou elke bestaande kyker môre 'n beginnerswenk kry oor iets wat sy 'n week
laas gedoen het.

**`geswiep` moet ook BINNE 'n sessie skuif.** Die eerste weergawe het die vlaggie
net by die mount gelees, "sodat die wenk verdwyn omdat sy by clip twee is en nie
omdat 'n vlaggie geskryf is nie". Dit klink versigtig en dit was verkeerd: rol sy
weer boontoe na clip een, is die beginnerswenk terug — vir iemand wat pas gewys
het sy weet hoe. `geswiepRef` skuif nou saam met die skryf. Dit is veilig omdat
daardie effek eers loop wanneer sy REEDS geswiep het.

**Die beweging loop op `top`, NOOIT op `transform`.** Dit is die Android-les,
hier skerper as gewoonlik: 'n `transform`- of `opacity`-animasie word op die GPU
gedoen en maak 'n SAAMGESTELDE LAAG — en hierdie een sou oor 'n BEWEGENDE VIDEO
lê, presies waar `backdrop-filter` se gekleurde strepe vandaan gekom het. `top`
op 'n klein SVG kos 'n uitleg per raam en niks meer. Die pil self staan stil en
word met MARGES gesentreer, nooit met `translateX(-50%)`.

**Hy vang niks.** `pointer-events: none` — 'n wenk wat die gebaar blokkeer wat hy
leer, is die ergste soort. Die blaaierlopie meet dit met `elementFromPoint`.

**En hy raak nie aan die rail nie.** Die eerste weergawe was 280px breed en die
Deel-rail (`right: 2px`, 70px wyd) het oor sy hoek gelê. Hy is nou 248px. Wat in
'n onderste hoek beland, word gemeet en nie geraai nie — dieselfde les as die
speelbalkie en die BYBEL-knoppie; daar is 'n meting wat dit vashou.

Nooit twee wenke oor een video nie: "Tik vir klank" staan in die middel van
dieselfde skerm en gaan self ná 'n paar sekondes weg. Hierdie een kom eers
daarna.

### Word die voer werklik gekyk?

Dewald, 15 September 2026: *"i want to make sure this page is actually working.
so i need you to count how many people click on reels and how many videos each
person watched."*

Dit was op TWEE maniere stukkend, en die tweede is die een wat 'n mens maklik
mis: `tellers/reels` het `gedeel` en `oopgemaak` aangeteken sedert dag een — en
`api/reels-tel.mjs` was **POST-alleen**. Daar was geen GET nie en die admin het
niks gewys nie. Hy het 210 clips ingesit sonder om ooit een getal te sien.

**Dit word NIE per mens gestoor nie, en dit is nie 'n halwe antwoord nie.** 'n
Lys van driehonderd mense se kyke beantwoord sy vraag nie — hy sou dit nooit
lees nie. Wat hy wil weet, is of die blad WERK, en daardie vraag word presies
beantwoord deur 'n VERSPREIDING. Die app se grens bly ook heel: 'n aggregaat
mag; enigiets per MENS nooit.

**DREMPELS, nie 'n totaal aan die einde nie.** Die voor-die-hand-liggende
ontwerp is om by die einde van 'n sessie te sê "sy het 7 gekyk". Dit werk nie op
'n foon nie: daar is geen betroubare einde. `beforeunload` vuur nie op iOS
wanneer 'n mens die app wegvee nie, en `visibilitychange` vuur ook wanneer sy 'n
oproep antwoord. Daardie ontwerp verloor stil 'n deel van sy tellings, en **'n
teller wat stil verloor, is erger as geen teller nie — hy lyk soos 'n feit.**

`DREMPELS = [1, 3, 5, 10, 25]` in `src/data/reelsMeet.js`. Elke drempel word
getel op die OOMBLIK dat sy hom oorsteek; maak sy die app middel-in toe, is
alles wat sy wel gekyk het, reeds getel. Die tellers is KUMULATIEF (`bereik5` is
"minstens vyf"), en die verspreiding kom daaruit deur af te trek — altyd
konsekwent, want 'n sessie wat drie gekyk het, het een gekyk.

**Die eenheid is 'n SESSIE, nie 'n mens nie.** Een oopmaak van die voer.
Dieselfde mens wat drie keer 'n dag kom kyk, is drie sessies. Dit is die
eerlike eenheid en die enigste een wat sonder 'n identiteit bestaan.

**`oop` is die noemer.** Sonder dit sê "180 het gekyk" niks — 'n mens weet nie of
dit uit 200 of uit 2 000 is nie. En die ry wat die meeste sê, is *"het
oopgemaak, niks gekyk"*: 'n groot getal daar beteken die voer laai te stadig of
die eerste clip speel nie.

**Die skrywes loop oor SKERWE.** `gedeel` en `oopgemaak` was skaars genoeg om
een dokument te oorleef; `oop` en die drempels is nie — hulle skryf by elke
oopmaak en is bursty. `api/_telSkerwe.js` se `skerfPad()` en `alleSkerfPaaie()`
neem nou 'n BASIS (verstek bly `tellers/volgJesus`, dus verander geen bestaande
oproep nie). Skerf 0 IS die ou dokument, dus gaan geen getal wat vandag bestaan
verlore nie.

**Die POST bly oop; die GET is TOE.** 'n Gewone foon moet kan tel — dieselfde as
`tel-toestemming` — maar wie die getalle mag SIEN, is 'n ander vraag. Dieselfde
vorm as `api/volg-jesus-telling.js`.

Die getalle word op 'n KNOPPIE gehaal en nie by elke oopmaak van die admin nie:
dit is tien dokument-lesings, en niemand kom hierheen om getalle te sien wanneer
hy skakels kom insit nie.

Blaaiertoetse: `kykReels.mjs` se laaste blok meet die een ding wat geen
eenheidstoets kan sien — dat elke drempel **presies een keer** gestuur word, ook
nadat 'n mens heen en weer gerol het. Die waarnemer vuur meer as een keer per
plek, en presies daardie fout het `reels_gesien` al op 2 laat staan ná een enkele
kyk. `kykReelsAdmin.mjs` meet dat die getalle werklik op die skerm kom en dat
daar nooit 'n negatiewe getal is nie.

Een val om te onthou: die kykgetal-blok deel die `ra-invoer`-vorm maar is nie 'n
invoer nie, dus dra die walk se keuses `:not(.ra-meet)`. Dit is woord vir woord
dieselfde val as `ra-weg-soek` — 'n gedeelde klas wat 'n indeks-keuse gryp.

### Die Engelse clips word INGEVLEG, nie agteraan gesit nie

Dewald, 15 September 2026, met 34 nuwe skakels: *"voeg dit net tussen die videos
wat reeds op die reel page is... voeg dit tussen in."* En die rede: *"dis Engelse
videos en ek wil dit graag meng tussen die Afrikaanse videos ander gaan alles
Engelse wees na mekaar."*

Sy vrees was reg, en dit sou nie deur toeval gebeur het nie — dit sou
**struktureel** gebeur het. 'n Nuwe clip het telling 0 en staan dus alleen in
rondte 0; word 34 op een dag ingesit, is rondte 0 vier-en-dertig Engelse clips
agtermekaar. `ontklont()` keer dit nie: dit ken net die MAKER se naam, en dit is
vier-en-dertig verskillende makers.

**Die verstek is Afrikaans, en dit is nie luiheid nie.** Elke clip wat vandag
bestaan, dra geen `taal`-veld nie. `taalVan()` lees 'n ontbrekende veld as `af`,
dus bly die hele bestaande voer presies soos hy is en hoef geen ou dokument ooit
aangeraak te word nie. Dit is 'n WITLYS (`TALE`): 'n taal wat ons nie ken nie,
tel as Afrikaans eerder as om 'n eie groep te word wat niemand ooit gaan sien
nie. Dieselfde hek staan op die eindpunt — 'n string uit die liggaam beland
nooit reguit in Firestore nie.

**Die vleg gebeur PER TAAL, en dan word die groepe ingevleg.** `eenPas()` doen
al die bestaande werk (nuutstes bo, makers versprei, klonte uit) apart vir elke
taal, en `mengTale()` sit die resultate eweredig deurmekaar — dieselfde
steek-rekening as `versprei()`. 34 uit 250 kom dus elke sewende keer.

Die volgorde is nie omkeerbaar nie: vleg 'n mens eers en ontklont dan, breek die
ontklonting die vleg; ontklont 'n mens oor albei tale heen, breek dit die
steke. Per taal, dan vleg.

**Die skuif is 'n HALWE steek en nie toevallig nie.** `versprei()` skuif
toevallig sodat nie elke maker se eerste clip bo-aan opstapel nie; hier is die
teenoorgestelde nodig, want 'n toevallige skuif kan twee groepe se plekke laat
saamval en dan staan twee Engelse clips langs mekaar — presies wat dit moes
keer. 'n Halwe steek sit elke groep in die MIDDEL van sy eie gleuf. Twee ewe
groot groepe val wel saam, en dan wen die sortering se stabiliteit: groot,
klein, groot, klein — om die beurt, wat is wat 'n mens wil hê.

**Die NAAT tussen twee tale het 'n eie reël nodig** (`oorTaalNaat()`). Dit klink
onmoontlik — 'n maker is mos een kanaal in een taal — en dit is dit nie:
dieselfde handvatsel kan 'n Afrikaanse én 'n Engelse clip pos, en dan gaan die
een deur die gewone knoppie en die ander deur die Engelse een. `ontklont()` loop
per taal en sien daardie paar nooit. Die regstelling ruil BINNE dieselfde taal —
dít is die truuk, want dan skuif die vleg-patroon nie een haar nie. Sy soek
vorentoe én agtertoe: die klont kan die minderheid se LAASTE clip wees, en dan
is daar niks ná hom om mee te ruil nie. Daardie een geval het op saad 3
oorgebly totdat die agtertoe-soek bygekom het.

**'n Rondte sonder een Afrikaanse clip is nie 'n rondte nie — dit is 'n MUUR.**
Vir iemand wat elke Afrikaanse clip reeds gesien het, is rondte 0 net die 34
nuwe Engelse clips, en dan kan `mengTale()` niks doen nie: daar is niks om mee
te meng. So 'n rondte word met die VOLGENDE een saamgevoeg en die hele ding
gemeng.

Dit kos **niks**: daardie volgende rondte sou in elk geval onmiddellik daarna
gekom het, want die voer bou drie passe vooruit. Al wat verander, is die
VOLGORDE — nie wat sy sien nie, net wanneer. Sy kry steeds al 34.

Die hek is eng met opset (`isTaalMuur()`): dit toets nie "almal dieselfde taal"
nie, maar "niemand in die app se eie taal nie". Hierdie is 'n Afrikaanse app, dus
is 'n rondte van net Afrikaanse clips die NORMALE toestand en word nooit
aangeraak nie. Is die hele versameling Afrikaans — soos dit was voordat die
knoppie gedruk is — gebeur hier niks.

Gemeet oor 40 sade met 210 Afrikaanse en 34 Engelse clips: **nooit twee Engelse
langs mekaar nie**, ook nie vir die mens wat alles gesien het nie, en **nul**
maker-klonte. Die eerste Engelse clip kom binne die eerste tien.

**Die knoppie in die admin is 'n derde knoppie en nie die plakkassie nie**, want
die TAAL moet saam. Plak 'n mens hulle in die gewone kassie, kom hulle in as
Afrikaans en die hele vleg bestaan nie. Hy dra ook sy eie kleur: dit is die een
knoppie op daardie blad wat 'n ander soort clip inskryf.

Die taal gaan by **elke hap** saam. Die bediener hou niks tussen happe vas nie —
'n hap is 'n versoek — en val dit by hap twee weg, is tien clips Engels en die
res Afrikaans, en niemand sou dit ooit sien nie. Die blaaierlopie meet daardie
een ding.

### Die gebedskaart in die voer

Die enigste kaart tussen die clips. Dewald se eie ontwerp, 14 September 2026:
*"dont code. what about this.. Los die e-boeks uit."*

Sy eerste voorstel was drie soorte kaart (gebed, gratis e-boek, stemboodskap)
elke agt clips. Dit is ses vrae in een sessie, en dit is 'n tolhek. Hy het dit
self afgeskaal tot **een kaart, een keer per dag, ná die 5de clip** — en
daardie vereenvoudiging het twee van die drie besware vanself opgelos.

**Dit skep NIKS.** Dieselfde besluit as Vandag se Tyd met God s'n. Die knoppie
maak die BESTAANDE gebedsvorm op Bid Saam oop, tot IN die kassie
(`bidsaam_fokus`, dieselfde vlag wat `SorgVorm.jsx` al gebruik), en die twee
klein skakels onder maak die BESTAANDE skenk-vorms oop (`open-donation`,
`open-hoop-vennoot`). Geen tweede gebedsmuur, geen tweede betaalpad.

**Daar is GEEN tikkassie op die kaart nie**, en dit is nie 'n vereenvoudiging
nie. 'n Vrye teksblok wat direk op die muur land, gaan verby die krisis-keuring
wat die egte vorm reeds doen — en 'n sleutelbord in 'n snap-voer veg in elk
geval met die voer.

**Net die KNOPPIE navigeer.** Dewald se eie regstelling: *"net as ek op deel
gebedsversoek kliek."* Hy is reg, en dit is die belangrikste besluit hierin: 'n
volskerm-tikteiken in 'n swiep-voer vuur op SWIEP-bedoeling — sy trek op, haar
vinger lig 'n oomblik, en sy is op 'n ander skerm. Dan voel die kaart soos 'n
strik en die volgende keer swiep sy vinniger daaroor.

**Die vreemdeling op 'n gedeelde skakel sien hom nie.** Sy word reeds gevra om
te installeer (`SWIEPE_VOOR_VRA_GEDEEL`), en twee volskerm-vrae op een besoek is
die tolhek wat hierdie app oral elders vermy.

**Die ondersteuner-reël is die een plek waar hierdie kaart teen 'n bestaande
reël druk.** Dewald: *"word Daaglikse Hoop ondersteuner moet bietjie groter."*
Op die KAART is dit reg en dit is so gedoen (13px teen Tyd met God se 12,5px,
en die goue pil bly die enigste ding wat skree). Maar dit mag nie saam met haar
deur die knoppie gaan nie:

> Nooit geld op 'n dag wat iemand iets in die gebedskassie getik het nie...
> Iemand wat pas geskryf het dat sy huwelik in stukke lê, is nie die mens vir 'n
> R50-vraag drie skerms later nie.

Daarom twee hekke, albei in `src/data/reelsGebed.js`:

* druk sy **DEEL MY GEBEDSVERSOEK**, word `lastPopupDate` op vandag gestel —
  dieselfde sleutel as App.jsx s'n, want "vandag is klaar gevra" moet EEN ding
  beteken. Daar kom vandag geen opspringer meer nie;
* en is die dag **reeds** gevra (sy het vanoggend deur Tyd met God gegaan en
  daar getik), val die ondersteuner-reël van die kaart af weg. Die UITNODIGING
  om te bid bly staan — dit is nie 'n geldvraag nie.

**Die dag word gemerk wanneer die kaart GESIEN is**, nie wanneer die voer gebou
word nie. Anders verloor 'n mens wat ná drie clips uitklim haar kaart vir vandag
sonder om hom ooit te sien.

**Die besluit word EEN keer per oopmaak gelees** (`gebedRef`, `steunRef`) —
dieselfde rede as `nuutRef` s'n. Die voer word herbou elke keer as 'n pas bykom;
'n besluit wat by elke herbou weer gelees word, sou die kaart onder haar vingers
laat verdwyn op die oomblik dat sy hom bereik.

**Die grond is 'n `linear-gradient` op 'n ONDEURSIGTIGE kleur** — nag bo,
dagbreek onder. Geen `<img>`, geen `filter: blur()`, geen `backdrop-filter`: 'n
saamgestelde laag oor 'n bewegende voer is presies waar die gekleurde strepe op
Android vandaan kom. Die 🙏 is dieselfde uitsondering as `TekenHande` op Tyd met
God, en om dieselfde rede.

Blaaiertoets: `kykReels.mjs` se laaste drie blokke. Hulle meet wat geen
eenheidstoets kan sien — dat 'n tik op die KAART niks doen nie, dat die knoppie
werklik op Bid Saam land met `document.activeElement` in die teksblok, en dat
die ondersteuner-reël verdwyn op 'n dag wat reeds gevra is.

### Skakels inplak

Dewald, 12 September 2026: *"hier is die eerste klomp videos add hulle
solank."* — **124 kort skakels, aanmekaar geplak**, sonder 'n enkele spasie:

    https://vt.tiktok.com/ZSqmNv24S/https://vt.tiktok.com/ZSqmN3j62/https://…

Dit is hoe 'n foon dit gee wanneer 'n mens die een ná die ander deel. 'n
Splitser wat op `\n` of `,` staatmaak, kry EEN string van 5 000 karakters en
gooi al 124 weg. `splitsSkakels()` in `src/data/reelsPlak.js` **soek** dus die
skakels in plaas daarvan om te splits, en dieselfde funksie loop in die admin EN
op die bediener — twee splitsers en die admin wys 124 waar die bediener 1 sien.

`gelykeSkakel()` opgradeer `http://` na `https://` met opset: TikTok bedien niks
oor http nie, dus is dit 'n mens se kopie van 'n egte skakel, en om dit te weier
sou beteken dat een skakel uit 124 stilweg wegval. Die gasheer moet steeds
tiktok.com wees. Die ENKEL-eindpunt is strenger en weier http reguit — daar plak
'n mens een skakel en 'n duidelike "nee" is beter as 'n stille regmaak.

**Die oplos gebeur in HAPPE** (`api/reels-voeg-by.mjs`, `MAKS_PER_HAP = 24`, agt
gelyk). Elke kort skakel moet oopgemaak word en dit is 'n netwerk-versoek;
124 daarvan in een funksie is die oggendkennisgewing se fout, weer. Die bediener
gee die RES terug en die admin stuur dit weer — en die admin hou op sodra die
bediener nie meer vorder nie, anders is dit 'n lus wat 124 keer dieselfde hap
stuur.

**Die maker se handvatsel kom uit die OPGELOSTE adres** en word die clip se
naam. Dit is waarom die oplosser die volle adres teruggee en nie net die id nie:
`https://www.tiktok.com/@iemand/video/<id>` dra albei. Kry ons die handvatsel
nie, word die clip **nie geskryf nie** en dit word as 'n mislukking gerapporteer
— erkenning is 'n hek, en 'n naamlose clip sou in elk geval nooit wys nie.

**Die skryf is 'n `update` met 'n `updateMask`.** 'n Clip wat al bestaan, hou sy
`gedeel`-telling; sonder die masker sou 'n tweede lopie elke telling op nul sit
en die "mees gedeelde bo"-rangorde was stil weg. Die `datum` word net by 'n NUWE
clip geskryf, anders keer 'n herhaalde lopie die hele voer se orde om.

Die 124 skakels self staan in `src/data/reelsInvoer.js` met 'n knoppie in die
admin, want hy het hulle EEN keer gestuur en moet dit nie weer doen nie. Op 13
September het 'n TWEEDE klomp van 86 gekom (`REELS_INVOER_2`), met sy eie
knoppie, om dieselfde rede.

**Dewald se vraag daarby was die belangrike deel:** *"don't add it if it is
already on the Reel page, because I think more than half of these links we
already added."*

Dit gebeur reeds, en dit is die moeite werd om te verstaan HOEKOM dit nie op die
skakel kan gebeur nie. **'n Kort skakel is nie die video se ID nie.** TikTok gee
'n NUWE kort skakel elke keer as 'n mens deel, dus kan dieselfde video in albei
lyste staan onder twee heeltemal verskillende skakels. Van sy 86 stem nie EEN
ooreen met een van die eerste 124 nie — en dit sê presies niks oor hoeveel van
hulle dieselfde videos is.

Die ontdubbeling gebeur dus NA die oplos, teen die post-ID:

* `bestaanAl()` vra Firestore in EEN `batchGet` watter van die opgeloste id's al
  bestaan;
* 'n clip wat al daar is, gaan in `oorgeslaan` en word **nie** as nuut getel nie;
* hy word wel BYGEWERK (die maker se naam kan verander het) maar **sonder
  `datum`** — sy `gedeel`-telling en sy plek in die voer bly presies soos hulle
  was. Sonder daardie een uitsluiting sou 'n herhaalde lopie die hele voer se
  orde omkeer;
* en twee VERSKILLENDE kort skakels wat op dieselfde video uitkom, word binne
  een hap ook ontdubbel (`perId`).

Albei gevalle word getoets in `api/_reelsVoegBy.toets.mjs` ("'n Clip wat AL
bestaan" en "Dieselfde VIDEO onder twee kort skakels").

Die admin se verslag wys **Nuut** en **Was al daar** langs mekaar. Dit is die
getal wat sy vraag beantwoord, en dit is die enigste een wat waar kan wees. Dit
is dus veilig om enige klomp weer te druk.

Blaaiertoets: `kykReelsAdmin.mjs` gebruik sy EGTE plaksel.

**Twee keer insit kan nooit 'n duplikaat maak nie**, en die admin sê dit nou.
Dewald, 14 September 2026: *"ek het skakel ingesit.... en toe weet ek nie of dit
in is nie toe sit ek dit weer in."* Die dokument se naam IS die video se id, dus
is 'n tweede lopie 'n `update` op dieselfde dokument.

Wat hom laat twyfel het, was 'n REËL WAT GELIEG HET: *"die voer haal sy clips een
keer per oopmaak en hou hulle ses uur lank."* Die voer haal ELKE oopmaak vars;
die ses uur geld net vir wat hy WYS terwyl dit laai. Wat hom wel 'n paar minute
kan ophou, is die bediener se vyf-minuut-kas, en dít staan nou daar.

En hy kan dit self nagaan: die kassie onderaan heet nou **"Kyk of 'n clip in is —
of haal hom uit"**. `Soek die clip` vee niks; dit sê net of die clip in die voer
is en wie se clip dit is. Daardie vermoë was al die hele tyd daar — net die
opskrif het dit weggesteek.

### Een clip UITHAAL

Dewald, 14 September 2026, met 'n skermkiekie van *"Video currently
unavailable"* in die voer: *"how to remove only this one that isn't playing how
will i know what link it is."*

Albei helftes van daardie sin was 'n egte gat. 'n Clip kan enige dag doodgaan
sonder dat ons dit weet — die maker vee hom uit, maak hom privaat, of TikTok
haal hom af — en die app het net 'n knoppie gehad wat 210 skakels INSIT.

**Die tweede helfte is die interessante een: hoe weet hy WATTER een dit is?**
Elke clip in die voer is vir hom anoniem, en TikTok se foutblad wys nie eens die
maker se naam nie. Daar is dus niks op die skerm om mee te soek.

Maar daar IS 'n knoppie wat die clip se identiteit gee, en hy staan reeds langs
hom: **Deel**. Daardie skakel is `…/reels/<id>`, en `<id>` is presies die
dokumentnaam in Firestore. Een tik, plak dit in die admin, en die app weet
presies watter clip hy bedoel.

**Daar kom dus GEEN admin-kontrole in die voer nie.** Die voer is die publieke
skerm; 'n knoppie daar is 'n nuwe oppervlak met nuwe maniere om verkeerd te
loop, en die Deel-knoppie doen die werk reeds.

`src/data/reelsVerwyder.js` is suiwer en aanvaar vier vorms — ons deel-skakel,
'n kaal id, TikTok se volle adres, en TikTok se KORT skakel. Die eerste drie dra
die id in die string; die vierde nie, en dié word deur die BEDIENER oopgemaak
met dieselfde `volgSkakel()` as die invoerder.

**Die GASHEER maak nie saak nie, die ID wel.** Hy plak dalk die lewende adres of
'n Vercel-voorskou. Maar `geldigeId()` alleen was te los — dit laat `123` deur,
en die toets het 'n vreemde webwerf se `/reels/123` gevang. Elke clip in `reels`
is 'n TikTok-post-id, dus moet 'n id wat uit net syfers bestaan, LANK genoeg wees
om een te kan wees (`bruikbareId()`).

**Dit is TWEE stappe, en dit is nie oorversigtigheid nie.** Sonder `verwyder`
kyk `api/reels-verwyder.mjs` net en gee terug WIE die clip is; die admin wys
daardie naam, en die rooi knoppie kom eers daarna. Die enigste ding wat 'n mens
van die skerm af in die hand het, is 'n id van negentien syfers — 'n mens kan dit
nie lees en nie nagaan nie. Vee ons dadelik uit, is die eerste keer dat hy die
maker se naam sien, NÁ die clip weg is.

Drie dinge daaraan:

* **admin-alleen** (`wieMag`). 'n Oop verwyder-eindpunt is die hele voer;
* **'n clip wat nie bestaan nie, is nie 'n fout nie** — hy is reeds weg, en dit
  word so gesê;
* **dit is omkeerbaar.** Plak die skakel weer in die invoer-kassie en die clip
  kom terug. Wat NIE terugkom nie, is sy `gedeel`-telling, en die skerm sê dit
  voordat 'n mens druk. Daar is ook geen lêer in Storage nie — 'n clip is 'n paar
  velde wat na TikTok wys, dus is die dokument ALLES. Dit is anders as 'n e-boek,
  waar die PDF bly staan.

Die soek-knoppie dra 'n EIE klas (`ra-weg-soek`) en nie net `ra-invoer-knop`
nie: die twee invoer-knoppies deel daardie klas, en 'n toets wat `.last()`
gebruik het, het dadelik hierdie een gegryp. Die blaaierlopie het dit binne een
lopie uitgewys.

Blaaiertoets: `kykReelsAdmin.mjs` loop albei stappe — dit meet dat die eerste
druk NIE vee nie, dat die maker se naam op die skerm kom, dat die deel-telling
se waarskuwing daar is, en dat gemors geen rooi knoppie oplewer nie.

Wat NOG nie bestaan nie: 'n manier om Dewald se eie woorde by 'n clip te sit
(die voer werk sonder dit), en 'n tapbare makerprofiel.

## Sorg & Ondersteuning dra mekaar — Dewald is nie die enjin nie

Die blad het "Pastorale Sorg" geheet en presies gedoen wat die naam sê. Bo-aan
het 'n kaart met Dewald se GESIG gestaan — *"Waarmee kan ek jou help?"* en *"Ek
lees die boodskappe en antwoord van hulle persoonlik"* — en in die admin het
elke oopmaak begroet met **"17 plasings wag nog op jou antwoord."**

Dewald, 23 Augustus 2026: *"die Pastorale Sorg-blad maak my ongelooflik moeg.
ek het net teveel om te doen. en kan nie almal antw nie."*

Die stelsel het 'n plasing as ONBEANTWOORD getel totdat HY hom beantwoord het —
nie totdat iemand gehelp het nie. Daardie getal kon net groei. Dit was 'n
skuldmasjien met sy naam op.

Drie dinge het verander, en hulle hang saam:

* **Die admin tel nie meer sy skuld nie.** `rangMuur()` sorteer op wat die
  GEMEENSKAP nog nie gedra het nie (`saam === 0`), en die reël bo-aan praat oor
  die gemeenskap. Of hy geantwoord het, verander die volgorde glad nie.
* **Die gesig en die belofte is weg.** Twee ingange in hul plek: 🤝 vra en
  🌱 gee. Sonder die tweede is die muur honderd persent krisis — en 'n muur
  van net krisis word nie gedeel nie, dus groei die blad nie.
* **`SorgDeelSteun` het BINNE die antwoord-blok gestaan.** Deel het dus net
  verskyn op 'n plasing wat Dewald reeds beantwoord het: geen antwoord, geen
  deel, geen nuwe mens. Die hele groei van die blad was aan een mens se arbeid
  vasgeknoop. Dit staan nou onder ELKE plasing.

**'n Plasing gaan DADELIK op die muur.** Dit het gewag totdat Dewald dit met
die hand gelees, 'n opskrif geskryf en 'n knoppie gedruk het — die blad kon
nooit vinniger loop as een mens se aande nie. Dewald: *"ek wil nie alles
heeltyd na gaan nie die gemeenskap moet mekaar dra… mense moet kan report."*

Dit werk nou soos die VOLG JESUS-groepchat: niks wag vooraf nie, en die
gemeenskap wys wat moet gaan. **Een uitsondering, en dit mag nooit verval nie:
KRISIS.** Selfmoord, selfbesering, geweld, mishandeling — daardie plasings land
in die Gevaar-hopie en 'n MENS kyk daarna. 'n Storie oor selfmoordgedagtes wat
outomaties openbaar gaan, is die enigste geval waar hierdie verandering skade
kan doen. `api/_sorgOutoPlaas.toets.mjs` sit 'n vals Firestore agter die
eindpunt en dwing dit af.

Val die muur-skryf om, is die boodskap **nie verlore** nie — hy lê in
`sorg_inkomend` met status `nuut` en Dewald kan hom self plaas. Daarom is dit
'n `try` wat die indiening nooit laat misluk nie.

Elke plasing dra 'n **Rapporteer**-knoppie. Een rapport per toestel, met
dieselfde merkie-truuk as saamstaan. Die plasing verdwyn NIE vanself nie —
'n outomatiese verwydering is 'n knoppie waarmee enigiemand iemand anders se
seer kan uitvee. Dit gaan bo in die admin, met 'n rooi reël.

**Die vorm vra vir RAAD, nie vir gebed nie.** Dewald, 14 Oktober 2026: *"almal
deel gebede daar... Hulle moet gebede op Bid Saam plaas nie op Dra Mekaar
nie"*, en *"dit moet baie korter wees."* "Ek luister. Vertel my net wat gebeur
het" het soos 'n plek gelees om enige nood uit te stort — en vir hierdie gehoor
is 'n nood 'n gebedsversoek. Die vorm heet nou **Dra Mekaar**, dra Dewald se eie
kort teks (raad en bemoediging van mense wat deur dieselfde gegaan het), en
"Soek jy net gebed? → Bid Saam" staan BO die kassie: die mense wat hier aankom,
kom juis met 'n gebedsversoek, en hulle moet die afrit sien voordat hulle tik.
Die noodbalk en die krisisband bly — dit is die veiligheidsnet, nie inligting
nie. Blaaiertoets: `kykDraMekaar.mjs`.

**Eers kies, dan tik.** Dewald, 21 Oktober 2026: *"Mense hou steeds aan om op
dra mekaar gebeds versoeke te plaas."* Die afrit "Soek jy net gebed?" het BO die
kassie gestaan en mense het verby hom getik: vir hierdie gehoor is 'n kassie
onder 'n Christelike opskrif 'n plek vir gebed. Die vorm begin nou met
*"Waarmee kan ons jou help?"* en twee kaarte, en GEEN kassie nie — "Ek wil hê
mense moet vir my bid" gaan reguit Bid Saam toe, en net "Ek soek raad of
bemoediging" wys die kassie.

Daaragter staan 'n tweede hek (`src/data/sorgGebedVraag.js`): klink die woorde
by "Deel my boodskap" soos 'n VERSOEK om gebed ("bid vir my", "julle gebede"),
vra die vorm EEN keer of dit eerder Bid Saam toe moet gaan, met die woorde
saam. "Nee, ek soek raad" plaas dit hier. Twee reëls daaraan:

* die patrone vra na 'n VERSOEK, nie na die woord "bid" nie — "ek bid elke
  aand, wat het julle gehelp?" is 'n raadsvraag en gaan reguit deur;
* **KRISIS gaan nooit Bid Saam toe nie** (`magVoorstel`). Bid Saam se muur is
  direk vanaf die kliënt; 'n storie oor selfmoordgedagtes moet hier deur 'n
  mens gaan.

Die eerste reaksie-knoppie was "🙏 Ek bid saam" en het die blad laat sê "hier
word gebid". Dit is nou **"🤝 Ek het dit ook beleef"**. Die sleutel `bid` leef
in `OU_REAKSIES`: geen knoppie meer nie, maar sy bestaande tellings wys nog
onder hulle eie naam, en die bediener aanvaar hom nog van ou weergawes. **Moenie
'n sleutel herbenoem nie** — die tellings in Firestore staan onder die sleutel.
Blaaiertoets: `kykDraMekaarKeuse.mjs`.

**Dieselfde gebedsversoek drie keer op Bid Saam was die app, nie die mens nie.**
Dewald, 24 November 2026: *"Why do some people post 3 of the same prayer request
... Are they trying to force prayer?"* "Plaas my gebedsversoek" het geen
"Besig…" gehad nie; `addDoc` los eers op wanneer die BEDIENER bevestig, dus het
op 'n swak lyn sigbaar niks gebeur nie en die mens het weer gedruk — elke druk
het in die SDK se tou gewag en almal het later geland. Nou (`gebedDubbel.js`):
'n slot en "Besig…", 'n tydgrens van 10s ("Jou verbinding is stadig… jy hoef dit
nie weer te stuur nie"; die skryf word NIE herhaal nie), dieselfde woorde binne
tien minute van dieselfde foon word nie weer gestuur nie (`bidsaam_laaste`, VOOR
die skryf), en die muur wys bestaande duplikate binne 24 uur as EEN
(`sonderDuplikate`, die een met die meeste gebede bly; die data word nie
aangeraak nie). Die getuienis-knoppie het dieselfde slot. Blaaiertoets:
`kykGebedDubbel.mjs` (vals Firestore: `__ADD_HANG`, `__GEBEDE_LYS`).

**Die sprong na Bid Saam se kassie moet BLY staan.** Dewald, dieselfde dag: die
knoppie het by die videogebed geland, nie by die kassie nie. Die videogebed
(`satVid`) staan BO die kassie en kom eers uit Firestore NÁ die sprong, dus
druk hy die kassie 'n skerm af. `BidSaam.jsx` hou die kassie nou vier sekondes
lank in die middel (`ResizeObserver` op die blad) en los sodra sy self raak of
rol. Blaaiertoets: `kykBidSaamSprong.mjs` — dit val op die ou kode.

**"Deel my boodskap" is NOOIT `disabled` nie.** Dewald, dieselfde dag: *"Die
deel my boodskap knoppie werk nie."* Die kassie was te kort, en dit was BUITE
die skerm — hy het net 'n dooie grys knoppie gesien. Nou lyk die knoppie dof
(`sv-stuur-wag`) maar 'n druk SÊ wat kort (`sv-watkort`) en rol na die kassie.
Ook geen `aria-disabled` nie: 'n knoppie wat iets doen, is nie gesper nie.
Blaaiertoets: `kykDeelKnop.mjs`.

**Getuienisse word in die admin weggesteek, nooit uitgevee nie** (🕊️
Getuienisse, `AdminGetuienisse.jsx`). Dewald, 1 November 2026: *"Delete die 2
uit die getuienis afdeling... dis gebede nie getuienisse nie."* `firestore.rules`
verbied `delete` op `testimonies` en dit bly so; die knoppie skryf `reported:
true` + `verwyderDeurAdmin: true`, en Bid Saam filter reeds op `!t.reported`.
"Skuif na Bid Saam" sit die woorde eers op die gebedsmuur (`magDeel()`, dieselfde
keuring as die muur se vorm) — wie om gebed gevra het, kry dit steeds.
Blaaiertoets: `kykGetuienisAdmin.mjs` (vals `getDocs`/`updateDoc` in
`node_modules/.toets/valsFirestore.js`).

**Die videogebed op Bid Saam kan ook 'n TikTok wees.** Dewald, 26 Oktober
2026: YouTube het 'n video se klank op 'n vals kopiereg-eis afgesit. Die admin se
veld (📹-oortjie) neem nou 'n YouTube- OF TikTok-skakel (`src/data/videoBron.js`);
'n kort `vt.tiktok.com`-skakel word deur `api/reels-skakel.mjs` oopgemaak voordat
iets gestoor word. `config/saturdayVideo` kry 'n `bron`-veld, en GEEN veld is
YouTube, dus wys elke ou video soos altyd. Die TikTok-speler begin gedemp, en die
kaart stuur dieselfde ontdemp-boodskappe as Reels (`tiktokKlank.js`). Blaaiertoets:
`kykVideoGebed.mjs`, met 'n vals Firestore in `node_modules/.toets/`.

**Die voorskou is TikTok se EIE speler, nie 'n prent nie.** Ons het eers
TikTok se oEmbed-prent gehaal (deur die bediener en vanaf die foon) en 'n
oplaai-veld gebou — op Dewald se foon het geen prent gewys nie, en hy wil nie
prente oplaai nie: *"Bestudeer die reels blad... maak seker die preview wys."*
Nou staan TikTok se speler DADELIK op die kaart met `autoplay=0`, en dan teken
hulle self die omslag met 'n speelknoppie — dieselfde speler wat elke dag in
Reels werk. Die druk op hulle speelknoppie gebeur BINNE hulle raam; ons sien dit
net as die venster se `blur` (die raam kry fokus), en dan gaan die ontdemp-
boodskappe op 'n begrensde ry tydhouers. Moenie terug na 'n eie duimnael vir
TikTok nie; YouTube hou sy `i.ytimg.com`-duimnael.

**Dra Mekaar se video's kan ook TikTok's wees, op dieselfde manier.** Dewald,
26 Oktober 2026: *"Bou dieselfde vir die Dra mekaar blad se videos."*
`api/sorg-videos.mjs` se `bronVan()` herken 'n TikTok EERSTE ('n kaal TikTok-ID
is 19 syfers en `haalVideoId` sou dit as YouTube aanvaar het) en volg 'n kort
skakel met `volgSkakel()`; die video kry `bron: 'tiktok'` en is altyd regop.
`SorgVideo.jsx` wys TikTok se speler DADELIK (`autoplay=0`, `loading="lazy"`),
240px breed in die middel soos Bid Saam se kaart — 'n volbreedte 9:16 wat
altyd oop staan, sou elke video 'n hele skerm hoog maak. YouTube bly die
kaartjie wat by 'n tik oopvou. Die klank-logika staan EEN keer, in
`src/components/useTiktokKlank.js`, vir albei blaaie; elke raam reageer net op
sy eie fokus en sy eie boodskappe. Blaaiertoets: `kykSorgTiktok.mjs`.

**'n TikTok wat by TikTok weg is, verdwyn van Dra Mekaar.** Dewald, 16 November
2026: *"Player authentication failed"* op 'n video. Twee van die ses TikToks was
by TikTok self uitgevee of privaat (hulle item-API: `nil_core_data`); die ID's
was reg. Hulle speler stuur dan `onError`/`onPlayerError`, en `isTiktokFout()`
(`tiktokKlank.js`) laat `SorgVideo` die kaart wegsteek. Die dokument bly in
Firestore — haal hom in die admin uit of plak die nuwe skakel. Blaaiertoets:
`kykDooieTiktok.mjs`.

**Wat op die skerm staan, moet waar bly.** Twee sinne het gelieg op die oomblik
dat dit ontplooi het: *"Niks kom outomaties op hierdie muur nie"* en *"Ná
goedkeuring sal dit verskyn"*. 'n Blad wat oor sy eie moderasie lieg, is erger
as een sonder 'n nota. Die klaar-skerm sê nou die waarheid vir albei gevalle,
en `kykSorg.mjs` dwing af dat daardie ou woorde nooit terugkom nie.

**`nooiOmTeAntwoord()` is nie dieselfde ding as Deel nie.** Deel sê "kyk
hierna", na almal. Nooi sê "JY het iets om te sê vir hierdie mens", na een
mens. Die tweede is die een wat mense laat kom, want dit is nie 'n advertensie
nie. `sorgNooi.toets.mjs` dwing af dat daardie woorde NOOIT "laai die app af"
word nie.

Sy antwoord bly presies soos dit was — die stemgreep, die teks, die
"waarop antwoord jy"-titel. Net die BETEKENIS het verander: dit is 'n
toevoeging, nie die voltooiing nie.

**Die opmerking-kassie is TWEE keer te laag geraam**, albei kere omdat ek 'n
kort bemoediging veronderstel het waar Dewald 'n pastorale antwoord skryf.
200 was 'n sin; toe 2 000, en op 7 September 2026 het 'n antwoord met twee
Skrifgedeeltes daarin oorgeloop — die teller het op "2000 / 2000" gaan staan
met sy woorde halfpad. Dit is nou **5 000** (`MAKS_WOORD` in
`src/data/sorgSaamstaan.js`), sowat 800 woorde.

Daardie een getal dra ALBEI kante: die vorm keer daarby, en die bediener kap
daarby af — `api/sorg-saamstaan.mjs` het geen eie perk nie en loop deur
`woordStatus` → `skoonWoord`. Sit nooit 'n tweede getal langs hierdie een nie;
dan is daar 'n vorm wat 5 000 toelaat en 'n bediener wat by 2 000 afkap, en
niemand sien dit nie.

Die VRA-vorm (`SorgVorm.jsx`, `MAKS_LENGTE = 4000`) is 'n ander kassie en 'n
ander getal. Dit is nie aangeraak nie.

Wat NIE mag terugkom nie: 'n geldknoppie tussen die stories. "Stuur vir Dewald
'n dankie" het onder elke antwoord gestaan; noudat die ry onder ELKE plasing
sit, ook onder 'n rou storie, lees dit soos 'n tolhek voor iemand se seer. Die
versoek staan heel onder in dieselfde `DonationCard` as oral elders.

## Die Engelse e-boekblad (/english)

Dewald, 9–10 Oktober 2026: 'n aparte Engelse ingang wat hy met Engelssprekendes
kan deel sonder dat hulle eers deur die Afrikaanse app hoef te gaan. Volledig in
`src/screens/EngelseBoeke.jsx`.

**Dit skep NIKS — dieselfde besluit as Tyd met God s'n.** Die Engelse boeke
leef in dieselfde `books`-versameling; hulle dra net 'n `taal`-veld. Die teller
is dieselfde `stats/ebooks_given` en dieselfde `eboekTotale()`-som as die
Afrikaanse blad, en 'n Engelse READ loop deur dieselfde
`/api/free-book-download`, wat die teller optel. **Daar is GEEN aparte Engelse
teller nie** — die twee getalle bo-aan /english is woord vir woord die som van
die Afrikaanse blad. Moet dit nooit 'n eie telling gee nie.

**Die verstek is Afrikaans** (`isEngels()` in `src/data/engelsBoeke.js`, suiwer
+ toetse). 'n Ontbrekende `taal`-veld lees as Afrikaans, dus bly elke bestaande
boek presies waar hy is. Die Afrikaanse lys in `Meer.jsx` sluit Engelse boeke
UIT (`verdeelPerTaal`), anders wys 'n boek op twee blaaie. Die admin merk 'n
boek met die "🌍 Engelse boek"-merkie by die oplaai, of die TWEE taalknoppies
(🇿🇦 Afr | 🌍 English) per opgelaaide boek. **Nooit weer een wissel-knoppie nie:**
dit het die HUIDIGE taal gewys en by 'n druk omgeruil, Dewald het "🌍 Engels" op
'n Engelse boek gedruk om seker te maak, en die boek het van /english verdwyn. 'n
Etiket wat 'n toestand sê, lees soos 'n bevel. Die gekose taal is vol met ✓ en
doen niks as 'n mens hom weer druk. Blaaiertoets: `kykAdminTaal.mjs` (vals
`firebase/firestore` via 'n Vite-alias in `vals/`).

**Die "nuwe e-boek"-opspringer op die app wys NOOIT 'n Engelse boek nie.**
Dewald, 15 Oktober 2026: *"die Engelse boeke moet nie op app dit wys nie."*
`kanWys()` in `src/data/eboekPopup.js` gebruik dieselfde `isEngels()` as die
e-boekblad, en dit is die enigste hek: `kiesBoek()` is die enigste pad na die
opspringer.

**`/english` is 'n volskerm-oorname** (soos HoopOntvang), met 'n DEELBARE adres.
Anders as /boek en /hoop word die pad NIE uitgevee nie — 'n herlaai moet die
mens op die blad hou. Die kaart op die e-boekblad waai `open-engels`; App.jsx
stoot die pad `/english` by, en `popstate` maak die oorname toe. Die "Go to the
app"-knoppies gaan na `/go`; die DEEL-knoppies na `/english`.

**Die Engelse boeke laai deur 'n gekasde eindpunt, nie net Firestore nie.**
Dewald: *"Why does the browser take so long to load the english ebooks?"* Die
Afrikaanse blad voel vinnig omdat sy boeke se name in `books.js` staan; die
Engelse een het NIKS gehad om te wys voordat Firestore se `onSnapshot` sy
verbinding opgebou het — op 'n foon, veral in Facebook se ingeboude blaaier,
etlike sekondes, terwyl die blad *"New English books are on the way"* gelieg
het. Nou drie bronne, vinnigste eerste: die foon se kas (`engelseBoekeKas`),
`api/engelse-boeke.mjs` (een GET, witlys in `engelseBoekeOpenbaar.js`, die
rand kas dit 5 min — dieselfde vorm as `reels-lys`), en dan die lewendige
luisteraar. 'n Leë SDK-kas-antwoord word nooit aanvaar nie, en tot een bron
antwoord sê die blad "Loading the books…". Blaaiertoets: `kykEngelsSpoed.mjs`
(Firestore geblokkeer: boeke binne ~0,8s).

**Die TELLER kom saam met die boeke.** Dewald, die volgende oomblik: *"Now the
counter takes longer."* Die boeke was vinnig, die teller het nog op Firestore
se `stats/ebooks_given` en die ongekasde `campaign-count` gewag. Die eindpunt
stuur nou `teller` en `campagne` saam (dieselfde dokumente, net heelgetalle).
Drie reëls hou dit eerlik: 'n leë SDK-kas-antwoord is nie nul nie; faal die
eindpunt, val die blad dadelik terug soos altyd; en net 'n EGTE getal
(`tellerEg`) mag die foon se gekasde getal oorskryf of op die skerm vervang —
anders wis 'n swak lyn 'n goeie getal uit. Blaaiertoets: `kykTellerSpoed.mjs`
(Firestore geblokkeer, campaign-count 6s stadig: teller binne ~0,7s).

**Niemand word eers gevra om die app te installeer voordat hy 'n boek kry nie**
— nie op /english nie en nie op die Afrikaanse e-boekblad nie. `FreeBookModal`
begin altyd by die e-posvorm (`skipInstall = true`). Eers Engels (*"Moenie vir
hulle vra om eers app te install nie"*), toe Afrikaans (*"everyone can download
it. Only remove that popup... i still need them to give their email... dont
change anything else"*). Die e-posvorm en alles daarna is onveranderd. Albei Deel-knoppies (op die boek en ná die aflaai) deel
`https://www.dewaldscheepers.com/english`, nie `/go` nie. Blaaiertoets:
`kykEngelsAflaai.mjs`.

**Dieselfde `DonationCard` en `FreeBookModal`, met 'n `taal`-prop.** Geen tweede
donasie- of e-posstelsel nie. 'n Kort persoonlike boodskap van Dewald met sy
foto (`public/beelde/dewald-en.webp`) staan VOOR die donasie-kaart — 'n gesig
voor enige vraag.

**Ná 'n skenking bly 'n "Skenk weer"/"Donate again"** op die
dankie-kaart (`DonationCard.jsx`, die `gewer`-gesig). Dewald: *"Nadat ek geskenk
het moet daar steeds 'n eenmalige donate knoppie wees."* Dit is 'n onderstreepte
VOLLE knoppie, ewe groot as die vennoot-knoppie. Die eerste weergawe was 'n
onderstreepte skakel, en Dewald: *"Daai is nie i knoppie nie."* Dit was die
TWEEDE keer dieselfde les (sien "Gee eenmalig" in DonationCard.css): vir hierdie
gehoor lees 'n skakel soos fynskrif. Blaaiertoets: `kykSkenkWeer.mjs`.

### Die Engelse e-posse en die APARTE lys

Dewald: *"aparte plek in admin vir engelse eposte... as iemand aflaai kry hul
die epos in engels... die boodskap nadat hulle geskenk het moet ook engels
wees. Weerwens die afrikaans werk reg — moet niks daar verander nie."*

* **'n Engelse boek** (`taal: 'en'` op die boek) → `free-book-download.js` stuur
  die Engelse e-pos en skryf die adres na **`emailListEn`**, nooit na
  `emailList` nie. Die teller en die ontdubbeling bly gedeel.
* **'n Skenking vanaf /english** dra `custom_str3 = 'en'` (en `&lang=en` op die
  terugkeer-adres, sien `src/utils/payfast.js`). `payfast-itn.js` stuur dan die
  Engelse dankie/welkom en skryf na `emailListEn`. App.jsx wys die Engelse
  dankie-opspringer en maak /english weer oop.
* **Die dankie-e-pos ná 'n skenking het TWEE paaie en een slot**
  (`api/_skenkDankie.js`). PayFast se ITN stuur dit, EN die app self wanneer
  die mens terugkom en die dankie-opspringer wys (`api/skenk-dankie.js`, uit
  App.jsx se `payment=success`). Dewald: *"Sodra hulle terug kom... en die
  thankyou message wys... kan die epos mos ook gestuur word."* Die ITN is die
  pad wat stil kan misluk; die terugkeer sien ons. `skenk_dankie/<e-pos>_<tipe>`
  keer 'n tweede e-pos binne 30 minute — nie 'n dag nie, want "Skenk weer"
  bestaan. Die eindpunt is oop; die ergste wat dit kan doen, is een vaste
  dankie per adres per 30 minute. Blaaiertoets: `kykTerugDankie.mjs`.
* **PayFast se `notify_url` is die blad se EIE adres** (`itnUrl()` in
  `src/utils/payfast.js`). Dit was vas `https://dewaldscheepers.com/...` — sonder
  www — terwyl die werf op www loop. 'n Aanstuur volg PayFast nie: die betaling
  slaag, PayFast stuur sy eie e-posse, en ons bediener hoor NOOIT daarvan nie.
  Daarom het GEEN dankie-e-pos uitgegaan nie, in albei tale, terwyl die gratis
  e-boek-e-pos (relatief geroep) gewerk het. Moet die adres nooit weer vas tik
  nie. Blaaiertoets: `kykNotify.mjs` vang die vorm wat na PayFast gaan.
* **Ná 'n skenking in die Play-app beland die mens soms in die BLAAIER.** Hy
  keur goed in sy bank se app; die app wys die dankie, maar die bank se app
  maak sy eie terugkeer-skakel in die verstek-blaaier oop (Dewald, 27 November
  2026). Ons kan dit nie keer nie. In 'n Android-blaaier dra die dankie dus
  **"Terug na die app"** (`appIntentUrl()` in `installeerPad.js`: 'n intent met
  ons pakket, terugval Google Play). Dit is NIE 'n dubbele skenking nie, en die
  dankie-e-pos gaan steeds net een keer uit.
* **`payfast-itn.js` doen sy werk VOOR hy antwoord.** Dit het eers
  `res.send('OK')` gedoen en DAARNA die dankie-e-pos gestuur — en Vercel vries
  'n funksie sodra die antwoord uit is. Die e-pos het dus soms nooit uitgegaan
  nie (Dewald, ná 'n Engelse skenking: *"I did not receive... an email to say
  thank you"*), vir albei tale. Nou: werk eers, dan 200, met `TYDGRENS_MS` (8s)
  sodat PayFast nooit so lank wag dat hy weer probeer en 'n tweede dankie
  uitlok nie. 'n Eenmalige skenking skryf nou ook 'n rekord na `skenkings/`
  (`emailSent`, `resendResponse`), soos `purchases/` dit vir 'n aankoop doen.
  Toets: `kykItnVolgorde.cjs` in die scratchpad — die ou kode druip daarop.
* **Waarom 'n aparte versameling en nie 'n merkie nie:** die Afrikaanse
  nuusbrief (`send-bulk-email`, die werkry) lees net `emailList`. Apart, kan 'n
  Engelse mens NOOIT per ongeluk 'n Afrikaanse blas kry nie — niemand hoef te
  onthou om te filter nie.
* Al die Engelse woorde staan in **`api/_eposEngels.js`**; die Afrikaanse e-posse
  is NIE aangeraak nie. Sonder `taal`/`custom_str3` is elke pad woord vir woord
  die ou een — `_eposEngels.toets.mjs` sit 'n vals Firestore + Resend agter die
  egte eindpunte en eis dit vir albei tale.
* **Die e-pos se skenk-knoppies** gaan na `/english?give=monthly` en
  `/english?give=once` — die Engelse eweknie van die Afrikaanse
  `/go/support`: die Engelse skenk-venster gaan DADELIK oop, nie bo-aan 'n blad
  waar 'n mens self moet soek nie. Die bedoeling gaan deur sessionStorage
  (`en_gee`), om dieselfde rede as `steun_versoek`.
* **Op /english kom GEEN Afrikaanse opspringer nie** (`engelsOopRef`): die
  installasie-uitklap, die e-boek-/donasie-opspringer en die kennisgewing-vraag.
  Hulle sit onsigbaar agter die blad (z-index 2000)
  en verbruik intussen die dag — die kennisgewing-vraag selfs een van die drie
  keer in 'n leeftyd. Blaaiertoets: `kykEngelsOudit.mjs`, wat ook eis dat `/` en
  `/go/support` presies soos altyd werk.
* **Admin → 🌍 English** wys die Engelse lys (`api/epos-engels.js`,
  admin-alleen) en laai dit af as CSV. 'n Nuusbrief AAN die Engelse lys stuur
  bestaan nog nie — die stuur-knoppie in ✉️ E-pos ken net die Afrikaanse lys.

### Geen LUISTER nie — en hoekom

Daar was 'n ▶ LISTEN-knoppie: die bediener het die PDF se teks uitgehaal
(`pdf-parse`) en die blaaier se `speechSynthesis` het dit voorgelees. Dewald,
10 Oktober 2026, nadat hy dit gehoor het: *"Just remove the audio versions it
isnt right. Just keep the ebooks."*

Alles is uit — die knoppie, die speler, die eindpunt, die admin se
teks-knoppies en die PDF-biblioteek. Die `luisterTeks`/`luisterStatus`-velde wat
op party boeke in Firestore staan, is onskadelik en niks lees hulle nie; die
lewende data is nie aangeraak nie.

Die les vir as dit ooit terugkom: **die blaaier se stem is die FOON se stem.**
Dit verskil per toestel, die geslag kan nie gekies word nie (Chrome op Android
wys dikwels net een stem), en dit klink soos 'n masjien. Die enigste weergawe
wat sou werk, is 'n EGTE opname per boek (of een keer deur 'n AI-stemdiens
gemaak), wat dan speel soos die stemboodskappe.

## Hoop Radio (/radio)

Dewald, 3 Desember 2026: *"Speel 'n kort radioklank by elke oorgang... Meng my
TikTok-boodskappe en gebede tussen die musiek in... laat my later kan verander
hoeveel liedjies tussen boodskappe speel."* Die volgorde is syne:

    Liedjie → klank → liedjie → klank → TikTok-intro → boodskap → klank → liedjie

* **Een radio vir almal: almal hoor op dieselfde oomblik dieselfde ding.**
  Dewald, 3 Desember 2026: *"maak dat hierdie radio presies op elke app of
  blaaier dieselfde ding speel"*. Elke foon bou dieselfde DAGROOSTER
  (`dagRooster`, `opLug`, `naOp` in `src/data/hoopRadio.js`): die saad is die
  SA-DATUM, die inhoud word gesorteer (die bediener se volgorde maak nie saak
  nie), die lengtes kom van die oplaai (`duur`; ontbreek een, `VALTERUG`), en
  die rooster loop aaneen vanaf middernag SA-tyd. Wie inskakel, terugkom of ná
  'n pouse weer druk, val in by wat NOU op die lug is, op die regte sekonde. By
  'n einde speel die speler die VOLGENDE item van voor af (`keuseByEinde`) en
  spring net na die lewende uitsending as hy meer as `DRYF_MS` (30s) AGTER is —
  is hy VÓÓR (die lêer was korter as sy lengte), speel hy net die volgende, want
  "die lewende uitsending" sou dieselfde item weer wees. 'n Sprong in 'n lêer
  **Die intro word nooit oorgeslaan nie** (Dewald, 4 Desember 2026: *"die intro
  voor die boodskappe speel nie altyd nie"*). 'n Sprong na die lewende
  uitsending het die middel van 'n TikTok gegee — die intro is sekondes, die
  boodskap minute — dus het wie inskakel of agter geraak het, die boodskap
  sonder sy intro gehoor. Nou land 'n sprong op 'n boodskap by sy INTRO, van
  voor af (`landing`), en `keuseByEinde` spring nooit ná 'n intro of tussen 'n
  boodskap en sy jingle nie. Blaaiertoets: `kykRadioIntro.mjs` (val op die ou
  kode).
  gebeur net as `seekable` dit toelaat, hoogstens drie pogings — 'n lus het
  eers 'n lêer eindeloos van voor af laat begin. Blaaiertoets: `kykRadioSaam.mjs`
  (twee fone, die tweede met die lys in 'n ander volgorde: dieselfde item binne
  0,1s; ook ná toemaak-en-oopmaak en ná 'n pouse). `volgende()` bou die rooster
  item vir item, suiwer (saad in die staat, klok van buite) met toetse. Liedjies, klanke en boodskappe kom elk uit 'n eie
  geskommelde SAK: alles een keer voor iets weer speel, nooit twee keer agter
  mekaar nie, ook nie oor die naat van die sak nie.
* **Vandag se Daaglikse Hoop-boodskap speel drie keer 'n dag** (Dewald, 4
  Desember 2026), op `dhTye` (verstek 07:00, 12:30, 20:00; die admin se ☀️-blok,
  'n leë gleuf speel nie): klank → die aankondiging (`dhIntro`, een lêer in die
  admin) → die nota → JINGLE → musiek. Die GET stuur die laaste DRIE notas as
  items met soort `daaglikseHoop` en hulle SA-dag (`notaItem`, witlys); die foon
  kies net die een VIR VANDAG (`vandagSeNota`) — is hy om 07:00 nog nie op nie,
  word daardie keer oorgeslaan, nooit gister s'n onder vandag se naam nie, en 'n
  nota wat vir môre vooruit opgelaai is, wag vir môre. Dit loop deur die
  program-pad (`daaglikseHoopVanDag`): `venster` 90 min, dus wag hy vir 'n tema
  wat op die lug is en speel direk daarna; 'n oplaai om 06:00 verander niks aan
  die rooster VOOR 07:00 nie. **Die lengte is `radioDuur`, nie `lengthSeconds`
  nie**: die admin lees dit by die oplaai en by ↻-vervang (`lengteVan` in
  `src/utils/klankLengte.js`). `lengthSeconds` bly 0 — die stemboodskap-speler
  toets 'n vroeë `ended` daarteen, en die radio mag nooit aan die speler raak
  nie. Sonder `radioDuur` skat die radio 5 minute. "Data spaar" raak nie aan 'n
  nota se lêer nie. Programme (temas en die boodskap) begin nou altyd van die
  EERSTE sekonde (`vanVoor`) — die rooster het die begin van 'n tema afgesny met
  soveel as wat die vorige liedjie oor sy tyd geloop het. Blaaiertoetse:
  `kykRadioDh.mjs` (op die lug, later, gister se nota, die admin) en
  `kykNotaDuur.mjs` (die admin met 'n vals Firebase deur
  `node_modules/.toets/nota.config.mjs`: `radioDuur` geskryf, `lengthSeconds` 0).
* **Die gebed vir die week, die naweek en die maand** (Dewald, 11 Desember
  2026): vier soorte, elkeen EEN lêer wat 'n nuwe oplaai vervang —
  `gebedSondag` (elke Sondag), `gebedMaandag` (elke Maandag), `gebedNaweek`
  (elke Vrydag) en `gebedMaand` (die 1ste). Elkeen speel drie keer op sy dag op
  `gebedTye` (verstek 09:00, 15:00, 18:00 — weg van die Daaglikse Hoop se tye;
  die admin se 🙏-blok), deur dieselfde program-pad as die Daaglikse Hoop
  (`weekGebedeVanDag`): klank → die gebed → jingle, met 'n venster van 90 min.
  Hulle is NOOIT in die gewone gebed-rondte nie. Val die 1ste op 'n Sondag,
  Maandag of Vrydag, speel die maand s'n eerste en die week s'n direk daarna.
  Daarvoor moes `volgende()` se tou-skoonmaak reggemaak word: 'n program wat
  reeds in die tou staan (saam met sy slot-jingle) speel nou klaar; voorheen het
  die jingle die tou soos musiek laat lyk en die tweede program het die eerste
  uitgevee — ook die Daaglikse Hoop as 'n tema op dieselfde tyd val.
  Blaaiertoets: `kykRadioGebed.mjs` (`page.clock` op elke dag, en die admin).
* **Die jingle** speel in die plek van die klank ná ELKE TikTok-boodskap en ná
  vandag se Daaglikse Hoop — altyd (Dewald, 4 Desember 2026: *"Na die Daaglikse
  hoop boodskap of na enige tiktok boodskap moet die jingle speel nie die radio
  klanke nie"*). Ná 'n GEBED geld `jingleElke`, wat nou net GEBEDE tel (verstek
  1; 0 = nooit). Ná die jingle kom die volgende item DIREK — nooit jingle én
  klank (`naJingle`, wat aan die laaste GESPEELDE item hang). Kom 'n program op
  die lug net ná 'n TikTok, speel die jingle steeds eers. **Nooit by inskakel
  nie** — Dewald: *"elke keer as jy uit die app gaan, speel dit die jingle"*. **Die intro**
  speel net voor 'n TikTok-boodskap, nie voor 'n gebed nie.
* **Programme: een stemnota-TEMA per dag.** Dewald sny sy stemnotas in stukke
  en stel 'n tema van sowat 'n halfuur saam (*"one day you play this, one day
  you play that theme"*). 'n Tema is al die `programdeel`-items met dieselfde
  `program`-naam, in `volgorde` (die admin neem dit uit die LÊERNAME, numeries:
  10 kom ná 9; 'n latere oplaai by dieselfde tema sit agteraan). Elke dag om
  `programTyd` (SA-tyd, admin) speel EEN tema; die keuse hang net aan die DATUM
  (`temaVirDag`), dus hoor elke foon dieselfde tema op dieselfde dag. Die temas
  loop in 'n geskommelde siklus: elkeen een keer voor enige weer speel, nooit
  twee dae agter mekaar nie. `programmeVanDag` bou dit op die FOON — "vandag" mag
  nie in die rand se kas vassit nie, dus stuur die eindpunt nog `programme: []`.
  Wie middel-in inskakel, hoor die deel wat volgens die KLOK op die lug is, op
  die regte sekonde (die lengtes word by die oplaai gelees). Kom die tyd terwyl
  iemand luister, word die res van die tou gelos: die huidige item speel klaar,
  'n klank, en dan die program. Ná die laaste deel gaan die gewone rondte voort.
  Die radio-skerm wys dit in drie reëls: klein "VOLGENDE PROGRAM" (of "NOU OP
  DIE LUG"), die TEMA as die grootste reël — die onderwerp laat 'n mens besluit
  om in te skakel — en "Vandag om 15:00" daaronder.
  Bo "Sien die weekrooster" staan **vandag se programme** (`.hr-vandag`, Dewald,
  29 Desember 2026): die HELE dag uit dieselfde `weekRooster`, een reël elk met
  net die program se naam, en wat verby is, dof (`.hr-vandag-verby`, net kleur).
  Dit was hoogstens drie — Dewald, 30 Desember: *"Dit wys nie vandag se hele
  program nie"*. Is vandag s'n verby, môre s'n.
  Dit vervang die ou "speel weer om"- en "Volgende:"-reëls.
* **Die lys** is `api/hoop-radio.mjs`: GET is oop en rand-gekas (2 min), POST is
  admin (`voegBy`, `verwyder`, `instellings`, `lees`). Die `hoopRadio`-versameling
  word net deur die diensrekening gelees en geskryf, dus hoef niks in
  `firestore.rules` gepubliseer te word nie. Net ons eie Storage-skakels onder
  `audio/` word aanvaar (`isOnsSkakel`) — 'n oop "voeg 'n url by" is 'n radio
  wat enige adres speel.
* **Die lêers lê onder `audio/`** (`audio/radio_<soort>_<tyd>_<naam>.<ext>`),
  dus kas die diensketter hulle nooit nie — 'n radio speel in Range-stukke,
  dieselfde les as die stemboodskap-speler.
* **Admin → 📻 Radio** (`RadioAdmin.jsx`): een blok per soort, baie lêers op
  een slag, lengte gelees by die oplaai, elke tien lêers reeds gestoor. 'n Nuwe
  jingle of intro VERVANG die oue.
* **Die speler** (`HoopRadio.jsx`) het TWEE `<audio>`-elemente. Dewald, 3
  Desember 2026: in die blaaier het die radio met die skerm af gestop sodra 'n
  liedjie klaar was — elke einde was 'n NUWE aflaai op die oomblik dat die foon
  stil is en die netwerk smoor. Nou laai die volgende item reeds in die ander
  element terwyl die huidige speel (`berei`), en by die einde begin hy dadelik,
  gebuffer en naatloos. By die einde word die keuse weer met die werklike klok
  gemaak; verskil dit (bv. 'n program het begin), word die regte item vars
  gelaai. iOS kry 'n stil klankie in die tweede element by die eerste tik
  (`ontsluit`), want iOS laat 'n element net speel as hy een keer binne 'n tik
  begin het. Die Android-brug volg albei elemente. Blaaiertoets:
  `kykRadioAgter.mjs` (die netwerk val ná die eerste item weg; die tweede speel
  steeds). Geen "volgende"-knoppie nie.
* **Die lys word elke tien minute weer gehaal** (en wanneer die skerm ná vyf
  minute terugkom). Gevind in die oudit van 4 Desember 2026: dit is net by
  oopmaak gehaal, dus het 'n foon wat van 06:00 af luister, nooit van die
  boodskap van 06:30 gehoor nie, om 07:00 musiek gespeel terwyl almal die
  Daaglikse Hoop hoor, en die res van die dag uit pas gebly. Verander die lys
  middel-in, wys die foon se plek dalk na 'n ander item: `speelVolgende` kyk of
  die rooster by daardie plek nog dieselfde URL het, en anders gaan hy na die
  lewende uitsending; die vooruit-element word net gebruik as sy URL klop
  (anders speel 'n ou lêer onder 'n nuwe titel). Blaaiertoets: `kykRadioVars.mjs`
  (`page.clock`).
* **"Terug" terwyl die radio SPEEL, steek hom net weg** (Dewald, 4 Desember
  2026: *"as jy op terug klik hou die radio op met speel"* — hy wil hê dit moet
  aanhou). App hou `HoopRadio` gemonteer met `sigbaar={false}` (`radioWeg`); die
  `.hr` is `display:none` (dit stop nie 'n `<audio>` nie) en 'n balkie
  (`.hr-balk`) staan op Luister se speelbalkie se plek: pouse/speel LINKS, 'n
  tik op die middel maak die radio weer oop, ✕ maak toe; 90px regs vry vir die
  BYBEL-knoppie. Die foon se terug-knoppie doen dieselfde (`onPop` kyk na
  `radioSpeelRef`). Speel hy NIE, gaan "Terug" toe soos altyd. **Ander klank
  maak die agtergrond-radio TOE**: 'n `play` op enige ander `<audio>`/`<video>`
  in die bladsy (vang-fase op `document` — `play` borrel nie), en die Reels-
  oortjie (TikTok se klank is in 'n raam wat ons nie kan hoor nie). Op die
  radio-skerm self wen die radio en die ander klank word gepouseer. By toemaak
  waai die radio `hoop-radio-toe` en Luister se mediasessie-effek loop weer
  (`radioToeTik`) — anders het die stemboodskap wat die radio laat stop het,
  geen sluitskerm-knoppies nie. Die opspringers word net deur die SIGBARE radio
  teruggehou. Blaaiertoets: `kykRadioAgtergrond.mjs`.
* **Die radio besit die sluitskerm** (`window.__hoopRadioOop`). Luister bly
  agter die radio gemonteer en sy mediasessie-effek het die radio se hanteerders
  oorskryf en `playbackState = 'paused'` gestel terwyl die radio speel — op die
  foon 'n speelknoppie. Luister se effek slaan oor solank die radio oop is.
* **Skerm terug = voortgaan.** Het die stelsel die klank stilgemaak terwyl die
  mens nooit gepouseer het nie (`speelRef`), speel die radio by
  `visibilitychange` vanself voort. Self gepouseer bly gepouseer.
* **`/radio?debug=1`** wys 'n logboek van die laaste 40 gebeure (einde, speel,
  pouse, foute, `play geweier: <naam>`, skerm weg/terug). Dit is vir 'n
  skermkiekie van Dewald se foon — die stop gebeur net op 'n foon. Blaaiertoets:
  `kykRadioHerstel.mjs`.
* **Die foon ONTHOU elke radio-lêer** (`FOON_KAS` in `RadioAdmin.jsx`:
  `Cache-Control: public, max-age=31536000, immutable` by die oplaai). Sonder
  dit gee Storage `private, max-age=0` en laai elke luisteraar dieselfde liedjie
  by elke speel weer af — die radio se koste IS die data. Veilig omdat elke
  oplaai 'n eie naam het. Dit is die blaaier se HTTP-kas, wat Range reg hanteer;
  die diensketter kas steeds nooit klank nie. "Laat ou lêers ook op die foon
  bly" in die admin sit dieselfde kopstuk op lêers van voor 3 Desember
  (`updateMetadata`).
  'n Lêer wat nie laai nie, word oorgeslaan; ná vyf agter mekaar sê die skerm
  dit en hou op — geen stille lus nie. Geen opspringer terwyl die radio oop is
  nie (`radioOopRef`, dieselfde hekke as /english).
* **Die agtergrond is Dewald se eie prent** (`public/beelde/hoop-radio.webp`,
  23 KB: die ateljee met die kruis en die mikrofoon) as 'n CSS-`background-image`
  op 'n ondeursigtige houer, nooit 'n `<img>` nie. Die mikrofoon vul die boonste
  derde, dus BEGIN die woorde ONDER hom (`padding-top: 31svh`, `flex-start`) en
  groei af. Met `flex-end` het elke reël wat by kom (wat speel, die kunstenaar,
  vandag se programme) die titel op tot oor die mikrofoon gedruk.
* **Die skenk-kaart staan direk ONDER die speler** (`.hr-steun`, Dewald se
  ontwerp van 4 Desember 2026): *"Help ons om hoop uit te saai"* met EEN goue
  knoppie, **♡ Ondersteun Hoop Radio**; 'n druk vou die twee keuses oop
  (Eenmalige / Maandelikse skenking), soos oral in die app, en hulle maak die
  BESTAANDE vorms oop (`open-donation`, `open-hoop-vennoot`, z-index 10000 — bo
  die radio se 2000). Die musiek speel deur terwyl die venster oop is. **Die
  speler vul die skerm** (`.hr-speler`, `min-height: calc(100svh - 104px)`) en
  die kaart se bokant loer onder uit — langs mekaar op een skerm het die kaart
  die titel tot oor die mikrofoon gedruk. Blaaiertoets: `kykRadioSkenk.mjs`
  (meet die titel teen die mikrofoon en dat die kaart uitloer). **'n Goue
  pyltjie** (`.hr-meer`, Dewald: *"die donasie kaart is ver onder"*) sit in die
  gaping tussen die speler en die kaart — nie bo-oor die kaart nie, daar het hy
  die hartjie bedek. Net as daar meer as 48px onder lê; weg sodra sy rol, en nie
  weer op daardie oopmaak nie; 'n tik rol tot by die skenk-knoppie. Die wip loop
  op `bottom`. Blaaiertoets: `kykRadioMeer.mjs`.
* **"NUUT · PROEFLOPIE"** staan bo die titel en op die kaart, en onderaan *"Ons
  bou nog aan Hoop Radio. Meer musiek kom binnekort."* Dewald, 4 Desember 2026:
  die radio gaan lewendig terwyl hy nog musiek maak. Haal dit af wanneer hy sê
  die radio is klaar.
* **Die kaart staan op LUISTER, direk onder Tyd met God** (`HoopRadioKaart.jsx`,
  een reël in Luister.jsx). Dewald: *"Nee op luister nou maak dit meer sin"* —
  die radio speel sy stemboodskap. Sy ontwerp is in CSS GETEKEN, nie as prent
  ingesit nie: die prent het die tye ingebak. Die tye kom uit die radio se eie
  kas op die foon (`hoopRadioKas`) — geen ekstra versoek op Luister nie — anders
  die verstek. Blaaiertoets: `kykRadioKaart.mjs`.
* **Die telling** (`src/data/radioMeet.js`, `POST /api/hoop-radio
  { doen: 'tel' }` — oop; `{ doen: 'tellers' }` — admin): `oop`, `speel` (een
  keer per sessie) en `luister5/15/60` op `tellers/hoopRadio` oor tien skerwe.
  Dieselfde reëls as Reels se drempels: net totale, die eenheid is 'n sessie,
  'n drempel word getel op die oomblik dat hy oorgesteek word, en "geluister" is
  tyd wat die klank werklik SPEEL (`timeupdate`, 'n gaping van meer as 15s tel
  nie). In die BESTAANDE eindpunt, nie 'n nuwe een nie. 'n Ref-hek hou 'oop' by
  een (StrictMode loop effekte in dev twee keer). Admin → 📻 Radio → "📊 Word
  die radio gebruik?" haal dit op 'n knoppie. Blaaiertoets: `kykRadioTel.mjs`.

### Die musiekmengsel en die eksterne programme (29 Desember 2026)

Dewald se opdrag (*Hoop-Radio-Claude-Implementering.md*, PRIVAAT — dit dra die
JesusPOD-vennootsleutel en hoort nooit in die kodebasis nie): die radio moet 'n
maand lank sonder die admin loop. **Albei uitbreidings is by verstek AF, en AF
is greep vir greep die ou radio** — `hoopRadioMeng.toets.mjs` en
`radioEksterne.toets.mjs` vergelyk dit. Verander niks aan die ou paaie sonder
daardie twee toetse nie.

* **Die mengsel** (`jesusPod`, `musiekMeng` in die instellings): die gasmusiek
  is `gasLiedjie`, 'n EIE sak. `musiekPos` tel liedjies wat begin, apart van die
  boodskap-teller, en begin elke dag oor by "eie". Val 'n liedjie uit die tou
  ('n program kom op die lug), kry hy sy plek in die patroon en die sak terug
  (`gee` in `volgende`) — maar net met die mengsel aan. Geen gas-liedjies, geen
  eie liedjies, of af → presies die oue.
* **Die musiektye** (`MUSIEKTYE`, vas in die kode) kies net binne die beurt se
  sak eerste die regte `styl`; 'n liedjie sonder styl is net 'n liedjie, en
  sonder style trek dit niks ekstra uit die toeval nie. 'n Liedjie word gekies
  wanneer sy blok gebou word — die een om 22:00 kan dus voor 22:00 gekies wees.
* **Die JesusPOD-lêers lê in ONS Storage** (admin-oplaai, soos die liedjies).
  `JESUSPOD_PARTNER_KEY` word NIE gebruik nie: 'n vennootskakel met die sleutel
  daarin sou op elke foon se netwerk-oortjie staan. Die krediet "Music by
  JesusPOD.com" (die lisensie vra dit) staan in die weekrooster en onderaan die
  blad — NIE meer by die speler nie (Dewald, 29 Desember 2026: *"Haal die sin uit
  wat sê music by jesus pod"*). Haal dit nie heeltemal af nie sonder om JesusPOD
  se lisensie te herlees.
* **Die eksterne programme** (`src/data/radioEksterne.js`, suiwer):
  14 bronne, 15 gleuwe. **Pastor Rick se Daily Hope** (29 Desember 2026, Dewald:
  *"Wissel maar die podcast so met mekaar"*) wissel Maandag en Donderdag 10:30 met
  Joyce Meyer (elke week een keer elk) en is die `terugval` van ELKE weeksdag-gleuf:
  het die gewone bron niks, speel Daily Hope eerder as niks. **'n Bron speel eers wanneer sy toestemming in die admin
  aangeteken is** (`magSpeel`); die eindpunt weier "aan" daarsonder. Die plan
  (31 dae) word op die BEDIENER gebou en as items met soort `uitsending` in die
  GET gestuur; die foon kies op die werklike oomblik die eerste keuse wat nog
  klaarmaak voor `klaarVoor` (die volgende vaste uitsending, saans 22:00).
  Hulle staan LAASTE in die programlys: by gelyke tyd wen die radio se eie.
  'n Boodskap wat verskuldig was, speel ná die program; een wie se intro reeds
  gespeel het, speel eers klaar.
* **Die NAGTAAK** (29 Desember 2026, v3 van Dewald se opdrag): die radio moet
  'n maand sonder die admin EN sonder een luisteraar werk. `api/cron/hoop-radio.mjs`
  loop `15 0 * * *` (02:15 SA, op Hobby enige tyd in daardie uur) en `15 3 * * *`
  (05:15, die herstel — Vercel probeer 'n mislukte cron nie weer nie). Net
  CRON_SECRET of die admin-geheim. Die GET doen GEEN werk meer nie. Die stappe
  (`nagLopie` in `api/_radioEksterne.mjs`, elkeen idempotent): registreer → toevoer
  (Apple) → sinkroon (ETag, wagtye ná 'n fout) → die invoerplek → meet (laai af,
  `meetKlank`; met stoorreg kopieer + lees terug + md5) → kyk (kort voor uitsending:
  dieselfde lêer?) → plan (EEN commit: plan + geskiedenis + statistiek) → opruim →
  klaar. Is die begroting (230s) op, roep die eindpunt HOMSELF (`?ketting=n`, ≤30).
* **Die slot** (`Slot`): `hoopRadioWerk/slot`, 150s, en ELKE skryf gaan in dieselfde
  Firestore-commit as die slot se hernuwing met sy `updateTime` as voorwaarde
  (`db.commit` in `_radioOpslag.mjs`). 'n Werker wat sy slot verloor het, kan dus
  niks half skryf nie. Moenie 'n skryf buite `slot.skryf` byvoeg nie.
* **Net GEMETE opnames speel.** Die werklike toets op GitHub (`radio-werklik.yml`)
  het die RSS-lengte by drie van die dertien bronne verkeerd gevind — Therapy and
  Theology 280s te kort. `uitsendingItems` laat 'n keuse met `gemeet: false` nie
  oor die draad nie. `_klankMeet.mjs` stem tot op die millisekonde met ffprobe.
* **Middernag is een tydlyn.** Die bediener publiseer per dag 'n `musiekBegin`-item
  `{dag, pos, begin}`: die dag begin waar gister se laaste item EINDIG (nie op
  middernag nie) en die 2:1-patroon waar gister s'n gestop het. Vandag s'n stoor die
  nagtaak; môre s'n bereken die GET uit vandag se rooster soos dit nou is
  (`oorgange`). `opLug` kyk ná middernag na gister se laaste item. Sonder die item
  (albei skakelaars af) is dit die ou radio, greep vir greep.
* **Die musiek-invoerplek**: Storage `audio/inkomend/<versameling>/<album>/<lêer>`
  (`_radioInkomend.mjs`, met Dewald se `processPage`). `eie` (Afrikaans, liedjie) en
  `jesuspod` (gasLiedjie, krediet) bestaan vanself; 'n ander gids wag tot hy in
  `hoopRadioVersamelings` opgestel is. Ontdubbel op INHOUD (sha256) met 'n verwysing
  per album in `hoopRadioInhoud`. Geen zip nie — sit die uitgepakte lêers daar.
* **Geen "Sit alles aan" nie** (29 Desember 2026, dieselfde dag gebou en
  uitgehaal). Dit het vir al 13 bronne "toestemming gegee, geen einddatum"
  aangeteken — 'n verklaring wat nie bestaan het nie. Dewald: *"Gebruik slegs
  werklike toestemmingsrekords."* JesusPOD se lisensie dek net JesusPOD.
  Dit is uitgevee. Teken nooit toestemming namens hom aan nie. Dieselfde middag
  het hy SELF verklaar: *"Ek het toestemming vir alles vir altyd. So sit alles in
  en sit dit live."* Dit is die rekord by al 13 (in sy woorde, onbeperk, met
  stoorreg), deur `skrifte/radio-regte.mjs`.
* **JesusPOD kom VANSELF in** (`api/_radioJesusPod.mjs`, stap `jesuspod` in die
  nagtaak, net met die mengsel aan). Die nagtaak lees elke dag JesusPOD se eie
  katalogus (`https://jesuspod.com/data/music.json` — elke album, snit, genre,
  taal en MP3), kies Worship, Country en Instrumental in Engels (`GENRE_STYL`;
  kinders, rap, reggaeton, K-pop, rock, Kersfees en Spaans pas nie), en kopieer
  elke NUWE snit een keer na `audio/jesuspod/<album>/<snit>.mp3`. Dit is die
  lisensie se Opsie B (self gehuisves, net stroom); die vennootsleutel word
  nêrens gebruik nie. Versamelalbums kom laaste, dus speel 'n snit by sy eie
  album, en die inhoud word saam met die invoerplek ontdubbel. Net
  `jp-books.com/music/…mp3`, presies die gasheer. Die eerste vul het op GitHub
  geloop (`skrifte/radio-jesuspod.mjs`).
* **Back Porch Theology** se toevoer (K-LOVE, `podcasts.klove.com`, die adres
  wat Apple gee) antwoord ons bediener met 'n 403 van CloudFront — die TOEVOER,
  nie 'n klanklêer nie. Die gleuf (Woensdag 20:30) bly; tot K-LOVE ons deurlaat,
  speel **Jesus People en Girls Gone Bible om die beurt** daar (Dewald se keuse:
  `terugval` op die gleuf, `kandidateVirGleuf`). Kry Back Porch weer episodes,
  wen hy vanself. Net daardie gleuf het 'n terugval.
* **Toestemming** speel net met `onbeperk: true` of 'n einddatum — 'n onbekende
  einde is NOOIT onbeperk nie. `HOOP_RADIO_REGTE` (privaat, Vercel) kan die rekords
  een keer invoer. 'n Bron wat Dewald self afskakel (`afgeskakel`) bly af; een met
  geldige regte en 'n toevoer gaan vanself aan.
* **Die onafhanklike wag**: `radio-wag.yml` vra elke oggend `GET
  /api/hoop-radio?gesondheid=1` (net 'n tydstempel). Ouer as 30 uur → die werkvloei
  druip en GitHub e-pos die eienaar. Probleme wat Dewald moet oplos, kry hoogstens
  een e-pos per week elk (`aandagNodig`, Resend na info@).
* `radio-infra.yml` toets die egte Storage en Firestore op 'n toetspad — NET met die
  hand en net met Dewald se toestemming (dit raak die lewende projek).
* **Gespeel word UIT DIE ROOSTER aangeteken** (`bouPlan`): die bediener bou
  gister se dagrooster en sien presies wat elke foon gehoor het.
* `hoopRadioBronne`, `hoopRadioEpisodes`, `hoopRadioPlan`, `hoopRadioWerk` het
  geen reël in `firestore.rules` nie — toe vir kliënte, net die diensrekening.
* Wat NIE hier getoets kon word nie: die egte toevoere (Apple en die podcast-
  gashere is in hierdie houer geblokkeer) en 'n egte Storage-oplaai.
  `itunes:duration` is die lengte — dit word nie uit die lêer gemeet nie.
* **Die aandrooster van 31 Desember 2026** (Dewald): weeksdae 07:00 DH, 10:30
  oggendpodcast, 12:30 DH, **18:30 hoofpodcast** (was 20:30; `maks` 75, dus klaar
  voor die DH van 20:00), 20:00 DH, **21:30 kort aandpodcast** (Maandag tot
  Saterdag, `AAND` in radioEksterne.js: 15–25 min, klaar voor 22:00), en ná 22:00
  die musiektye se rustige aanbidding. Die 21:30-gleuf kies self uit Daily Hope en
  Joyce (terugval ook The Encounter): `min: 15` en `tema` (gebed, vrede, genesing,
  geestesgesondheid, bemoediging — 'n titel-regex) sorteer die keuses, en
  `maks: 25` + `klaarVoor` maak oorloop onmoontlik. Sondag is NIE aangeraak nie.
  'n Vasgepende plan-inskrywing wie se tyd nie meer die gleuf s'n is nie, word
  oorbeplan (`beplan`). Ook reggemaak: 'n program wat op die lug kom terwyl 'n
  TikTok se intro pas gespeel het, laat die boodskap eers klaar speel
  (`volgende`) — die intro het andersins sonder sy boodskap gestaan.
* **Die Engelse musiek is NET die 50** in `src/data/radioEngels.js` (Dewald, 31
  Desember 2026: *"Geen ander Engelse musiek mag vir eers in die aktiewe rotasie
  wees nie"*). `isAktief` in `laaiRadio` laat net daardie gasliedjies (sleutel
  `<album>/<snit>` uit die Storage-pad) en Dewald se Afrikaanse liedjies deur —
  sy twee Engelse eie liedjies (`EIE_ENGELS_AF`) ook nie. Niks is uitgevee nie:
  die dokumente en lêers bly, en 'n reël in die lys skakel 'n liedjie weer aan.
  Die nagtaak se JesusPOD-invoer kopieer net snitte uit die lys
  (`kiesSnitte(kat, ENGELS_STEL)`); niks nuuts kom vanself in nie. Die 2:1-patroon
  is onveranderd. `skrifte/radio-engels50.mjs` (werkvloei `radio-engels50.yml`)
  het die ontbrekende ingevoer en al 50 nagegaan.
* **Die nagtaak meet AGT dae vooruit** (`KOPIEER_VOORUIT_MS`), want die weekrooster
  wys sewe dae en net gemete opnames verskyn daar. Met drie dae was die aande ná
  Donderdag leeg (Dewald, 29 Desember 2026: *"Waar is die aand programme"*).

Blaaiertoets: `kykRadioMeng.mjs` (die harnas `node_modules/.toets/radioHarnas.html`
mount `RadioAdmin` sonder die res van die admin).

**Die algoritme word met 'n STRESTOETS gekeur** (`hoopRadioStres.toets.mjs`).
Dewald, 3 Desember 2026: *"Maak seker die algoritmes werk 100% reg. Ek soek geen
geen geen foute nie."* Meer as 3 000 ewekansige radio's (0–30 liedjies, 0–15
klanke, 0–50 TikToks, 0–10 gebede, met of sonder jingle/intro, elke instelling)
plus die randgevalle, en elke reël word by elke item gekeur: nooit 'n leë item,
'n oorgang tussen inhoud, die intro DIREK voor elke TikTok en nooit voor 'n
gebed, presies N liedjies voor 'n boodskap, die jingle net waar hy hoort, elke
sak volledig voor 'n herhaling en nooit twee keer agter mekaar, 'n uitgeveede
item nooit weer, en die programme. **Die eerste liedjie** word oor 4 800 fone
gemeet wat ms, sekondes, minute of ure uitmekaar inskakel: al 24 kom eerste,
elkeen tussen 140 en 270 keer. Die toets is self gekeur: vier opsetlike foute
(boodskap een liedjie te laat, sak-naat, intro voor gebed, almal dieselfde saad)
laat hom almal val. Die eerste ding wat 'n mens hoor, is altyd die JINGLE — dit
is ontwerp, nie 'n vaste eerste liedjie nie.

Blaaiertoetse: `kykRadio.mjs` (vals eindpunt, stil WAV's; lees die volgorde wat
werklik gespeel het, pouse, terug, leeg, stukkend, en die `/radio`-pad) en
`kykRadioProgram.mjs` (tema op die lug, later vandag, geen tyd, en die admin se
tema-blok en tydveld).

## /support en die maandelikse opspringer: Dewald se verhaal met 12 getuienisse

Dewald, 20 Desember 2026: al twaalf getuienisse in die opspringer EN op
/support, *"ons wil mense regtig motiveer om meer te skenk"*, en *"Alles moet
maklik werk sodat oumense nie vashaak nie."*

* **Een bron, een komponent:** `src/data/steunInhoud.js` (Dewald se teks woord
  vir woord — moenie dit verander nie) en `SteunVerhaal.jsx` (`modus`
  'opspringer' of 'blad'). `Steun.jsx` is nou net die blad-omhulsel.
* **Die twee knoppies staan BO**, voor die getuienisse; "Maak toe ✕" sit in 'n
  sticky kop; sodra die knoppies van die skerm af is, verskyn 'n swewende
  "Skenk nou ↑" wat net terug rol (kies niks). "SKENK NOU ↑" onderaan doen
  dieselfde. Groot (18px+), donker, linksbelyn, ligte grond.
* **Die opspringer sit op z-index 9000**, ONDER die bydraevorms (10000): 'n
  knoppie merk die siklus se kans as gebruik (`merkSkenkVraGesien`) maar laat
  die opspringer oop, sodat wie die vorm toemaak, terug is waar sy was.
* **Die SKEDULE: die 25ste tot maandeinde, en weer die 1ste tot die 4de**
  (`vensterVir`, `SIKLUS_EINDE = 4`). Dewald: *"sodat ek die meeste moontlike
  skenkings kan kry."* Die 25ste is salarisdag; die 1ste-4de is wanneer baie
  van hierdie ouer gehoor hulle staatspensioen kry (was net die 2de/3de). Die
  22ste-24ste bly stil (voor die salaris) en die 5de-7de ook (die geld is op).
  Twee kanse per siklus bly — wie op die 25ste toemaak, kry die 1ste-4de nog
  een.
* **Geen opspringer oor /support nie** (`wysSteunRef`).
* **/support#getuienisse** spring reguit na die getuienisse; die
  sessionStorage-vlag `steun_versoek` dra `'getuienisse'` oor 'n herlaai heen.
  Die kaartjies se "Lees 'n paar getuienisse →" (`DonationCard`, net Afrikaans)
  waai `open-steun` en maak dieselfde blad BO-OOR die skerm oop; die foon se
  terug-knoppie maak toe en die skerm agter is op dieselfde plek.
* **Die deelvoorskou:** `/support` gaan deur `api/steun-voorskou.js`, wat die
  egte index.html haal en og-etikette insit ("Help my om Daaglikse Hoop gratis
  te hou", `notification-image.jpg`). Misluk dit: 302 na `/?support=1`.
* **Toestemming:** net getuienisse waarvan die skrywer ja gesê het vir openbare
  fondsinsameling. Haal 'n inskrywing uit `GETUIENISSE` en dit verdwyn op albei
  plekke.

* **Die telling** (`src/data/steunMeet.js`, `api/steun-tel.mjs`,
  `tellers/steun` oor tien skerwe): `opspringerGewys`, `bladOop`,
  `kaartGetuienisse`, en per bron (`opspringer`/`blad`) `maandeliks_`,
  `eenmalig_` en `betaal_`. Net totale. 'n Betaling kry sy bron uit
  `sessionStorage.steun_bron` (geskryf by die knoppie, gelees en uitgevee by
  PayFast se suksesvolle terugkeer). Admin → 🕊️ Getuienisse → "📊 Werk die
  skenk-blad?" (`SteunSyfers.jsx`), op 'n knoppie.

Blaaiertoets: `kykSteun.mjs` (45 metings: /support, #getuienisse, herlaai, die
kaart-skakel en terug, die opspringer op 26 Des / 1 Jan / 4 Jan wel, 5 Jan / 23 Des / 15 Des nie, die telling, die vorm
bo-oor en terug, 320px en vergrote teks).

## Die nood-deel van 14 Desember 2026

WhatsApp en Facebook was af, en Dewald se boodskap kom gewoonlik deur WhatsApp
by mense uit. Sy versoek: *"'n popup net vandag op die app... dat mense die app
per sms deel."* `NoodDeel.jsx` + `src/data/noodDeel.js` (suiwer, met toetse):

* wys NET op die datums in `NOOD_DAE` (SA-tyd), EEN keer per foon
  (`noodDeel_<datum>`), ná 2,5s, en wag terwyl klank speel, Tyd met God, die
  radio, /english of 'n gedeelde skakel oop is;
* "DEEL PER SMS" is 'n `sms:`-skakel (`sms:&body=` op iPhone, `sms:?body=` op
  Android) met vandag se boodskap se `/hoop/<id>` (`kiesNota`: die nuutste in
  `cachedNotes`, maar net uit die laaste 48 uur — 'n foon wat dae laas oop was,
  onthou 'n OU boodskap — anders `/go`), VARS gelees by die druk self; plus "Kopieer die skakel" en, waar die foon dit kan, "Deel op 'n
  ander manier";
* dit merk die dag as GEVRA (`lastPopupDate`) en die installasie-uitklap wag
  totdat dit toe is — nooit twee vrae tegelyk nie.

Dieselfde middag het WhatsApp weer gewerk (*"Haal die popup af"*): `NOOD_DAE`
is nou LEEG en die opspringer wys nêrens. Kom daar weer so 'n dag, sit die
datum by `NOOD_DAE`. Blaaiertoets: `kykNoodDeel.mjs` (`page.clock`).

## Die afmeld-knoppie onder die weeklikse e-pos

Dewald, 3 November 2026: *"it needs to work 1000000%."* Elke e-pos uit
✉️ E-pos (`send-bulk-email`, `process-email-queue`) kry onderaan 'n
**eie** afmeld-skakel per ontvanger, plus die `List-Unsubscribe`-koppe vir
Gmail se eie knoppie. Alles in `api/_eposAfmeld.js` en `api/afmeld.js`.

* **Die skakel is GETEKEN** (HMAC, sleutel afgelei van CRON_SECRET). Sonder
  dit kon enigiemand enige adres afmeld. Word CRON_SECRET ooit geroteer,
  werk OU skakels nie meer nie — die blad sê dan om info@ te e-pos.
* **'n GET meld NIEMAND af nie**, net 'n blad met een knoppie. E-posfilters
  (Outlook Safe Links, regeringsfilters) maak elke skakel oop; 'n skakel wat
  by oopmaak afmeld, meld mense af wat nooit gedruk het nie. Die afmelding is
  'n POST — ook Gmail se een-klik (RFC 8058).
* **Die blok staan in `stuurBondel`**, soos `_eposGeblok.js`, en `afgemeld`
  is VERPLIGTEND: 'n nuwe stuur-pad wat die lys vergeet, gooi en stuur niks.
  Kan `haalAfgemeld` nie lees nie, stuur die eindpunt NIKS (500). 'n Week se
  e-pos wat 'n dag later gaan, is beter as een aan 'n afgemelde mens.
* `afgemeld/<sha256 van die adres>` — die adres self word nie gestoor nie.
  `firestore.rules` het geen reël daarvoor nie, dus is dit toe vir kliënte.
* Die transaksie-e-posse (gratis boek, skenk-dankie) dra dit nie; hulle is
  nie die nuusbrief nie.

## Die weeklikse e-pos se opmaak

Dewald, 1 Desember 2026, met sy Desember-gebed: *"I want all of the headings to
be bold. I really want this one to be special."* Die boodskapkassie in
✉️ E-pos bly GEWONE TEKS — hy tik op 'n foon — en die opmaak kom uit wat hy
reeds doen (`src/data/eposOpmaak.js`, suiwer, met toetse):

* 'n paragraaf van EEN reël in **HOOFLETTERS** is 'n vet opskrif (`isOpskrif`);
  is dit die heel eerste paragraaf, is dit die e-pos se titel (pers, middel);
* 'n paragraaf met NET 'n skakel ("🌐 www.dewaldscheepers.com/go") word 'n
  knoppie, en 'n skakel in 'n sin word klikbaar;
* `**so**` maak woorde vet;
* die teks word ONTSNAP. Voorheen het dit rou in die HTML beland;
* **'n FOTO** (Dewald, 20 Desember 2026, vir die Hennie-brief): die admin se
  **📷 Voeg 'n foto by** verklein die prent op die foon (1200px, JPEG 85%), laai
  dit op na `covers/epos_<tyd>.jpg` (eie naam, jaar-kas) en sit 'n reël
  `FOTO: <url>` waar die wyser laas in die kassie was (anders ná die titel). Die
  reël direk daaronder in dieselfde paragraaf is die ONDERSKRIF.
  `fotoParagraaf()` aanvaar NET ons eie Storage-emmer — 'n vreemde adres in 'n
  e-pos aan duisende is 'n deur vir 'n spoorpixel. Blaaiertoets:
  `kykEposFoto.mjs` (vals Firebase deur `node_modules/.toets/nota.config.mjs`).

Die sjabloon staan EEN keer: `send-bulk-email.js` en `process-email-queue.js`
(CommonJS) laai dit met 'n dinamiese `import()`, en die admin se **👁 Wys hoe
die e-pos gaan lyk** bou die voorskou met dieselfde funksie. Daar was twee
kopieë van die sjabloon; die dag wat een verander, lyk dag twee van 'n groot
lys anders as dag een.

## Die e-boekblad in drie groepe: nuut, mees gewild, die res

Dewald, 20 November 2026: *"die 2 nuutste boeke bo... dan 5 mees afgelaaide
boeke ooit... en dan al die ander... die app moet dit altyd outomaties doen"*,
en *"die top 5 moet my mees famous boeke wees"* — dus ALLE TYD, nie 30 dae
nie. Net die Afrikaanse blad; /english is nie aangeraak nie.

* **Die reëls** staan in `src/data/eboekGroepe.js` (suiwer, met toetse): die
  2 boeke met die jongste `boekTyd`, dan die 5 met die meeste aflaaie uit die
  res, dan alles anders in die ou orde. Geen boek twee keer nie — is 'n nuwe
  boek ook gewild, skuif die volgende op. 'n Vaste boek (books.js) is nooit
  "nuut" nie. Rustelose Gedagtes is ingesluit; sy vaste NUUT-baadjie wys net
  in die Nuut-groep.
* **Die tellings** is `freeDownloads` per `bookId` (een per e-pos per boek),
  gestoor in `berekening/topBoeke` — 'n versameling SONDER reël, dus toe vir
  kliënte. NIE `stats/` nie: dit is oop vir skryf, en enigiemand kon die blad
  herrangskik. Die blad lees dit deur `api/top-boeke.js` (oop, rand-kas 'n uur).
* **Geen cron nie**, met opset: 'n derde cron kan op party Vercel-planne die
  ontplooiing laat misluk. `top-boeke` tel self weer as die lys ouer as 24 uur
  is; die admin se "📊 Mees afgelaai" (📚 Boeke) skryf dieselfde dokument.
* Kom die tellings nie, is daar geen gewild-groep nie en die blad lyk soos
  voorheen. 'n Leë antwoord vervang nooit die foon se kas (`topBoekeKas`) nie.

Blaaiertoets: `kykBoekGroepe.mjs` (dev-bediener met die vals Firestore —
`window.__BOEKE` voer die `books`-versameling).

## E-boeke: 'n boek skrap

Daar was net 'n skrap-knoppie vir NOTAS. 'n Boek wat verkeerd opgelaai is, kon
nie weg nie — Dewald, 7 September 2026: *"delete net die eboek GEJAAGDHEID,
DRUK EN UITBRANDING. dit werk nie. ek sal vanvooraf oplaai."*

Die knoppie geld **net vir 'n boek wat hy self bygevoeg het**, en dit is die
belangrike helfte. Die vaste boeke staan in `src/data/books.js`; hul
Firestore-dokument is net hul BYVOEGSEL — die PDF en die cover. Skrap 'n mens
daardie dokument, verdwyn die boek nie: hy kom KAAL terug, sonder sy PDF. Dit
is erger as om niks te doen nie, en daarom kry 'n vaste boek glad nie die
knoppie nie (`staticIds.has(book.id)`).

Die leer in Storage bly staan, met opset: die app lees die DOKUMENT, 'n
weesleer kos niks, en 'n nuwe oplaai kry in elk geval 'n nuwe pad — `id` dra 'n
tydstempel.

Blaaiertoets: `kykBoekSkrap.mjs` in die scratchpad maak die admin oop en eis
dat 'n vaste boek presies drie knoppies het en NIE 'n 🗑 nie.

**'n Boek se NAAM verander** (✏️ Naam, `stoorBoekNaam` in Admin.jsx). Dewald,
23 November 2026: *"Verander die eboek se naam"* — daar was net skrap en weer
oplaai, wat die aflaai-tellings by die ou id los. Dit skryf net `title` met
`merge`; die id, PDF, cover en tellings bly. Net vir 'n boek wat hy self
bygevoeg het, om dieselfde rede as die 🗑. Die kassie staan op sy eie
volbreedte-lyn ONDER die boek — langs die knoppies was hy onleesbaar smal en het
die knoppies oor "Kanselleer" gelê. Blaaiertoets: `kykBoekNaam.mjs`
(`window.__BOEK_SKRYF` in die vals Firestore).

## Een boek, twee weergawes: foon en A4

Dewald, 24 November 2026, met *365 Dae van Hoop (2027)* in twee PDF's (foon,
1 325 bladsye; A4 om te druk, 584): *"I will add a A4 book as well... so how do
we do that."* EEN boek, nie twee kaarte nie — twee kaarte lees soos 'n duplikaat
en verdeel die aflaaie, sodat die boek stadiger in "Mees gewild" klim.

* **`pdfUrlA4`** op die boek se dokument, langs `pdfUrl`. Die admin se
  **↑ A4-PDF** (`triggerPdfUpload(book, 'a4')`) laai dit op met 'n EIE naam
  (`pdfs/<id>_a4_<tyd>.pdf`) en skryf net daardie veld met `merge`.
* **`FreeBookModal`** wys dan TWEE knoppies (📱 Lees op my foon · 🖨️ A4 om te
  druk); die kaart se "Laai af" vir wie dit reeds het, maak daardie keuse oop in
  plaas van reguit na een lêer te gaan. `free-book-download.js` stuur albei
  skakels in die e-pos (ook Engels, `boekEpos({ pdfUrlA4 })`) en `pdfUrlA4` in
  die antwoord. Die teller en die ontdubbeling tel die BOEK een keer.
* **Sonder `pdfUrlA4` is alles soos altyd** — die toetse eis die enkel "Laai af".

Blaaiertoets: `kykA4Boek.mjs` (vals Firestore se `window.__BOEKE`).

## Die kinderboekblad: Inkleurboeke en Lees saam

Dewald, 29 November 2026. Twee afdelings op `KinderBibloteek.jsx`, met 'n kort,
helder kop ("Vir klein kinders"):

* **Inkleurboeke** is gewone e-boeke met `soort: 'inkleur'`
  (`src/data/inkleurBoeke.js`). Dieselfde admin-oplaai — bo-aan die 🧒
  Kinders-oortjie (titel, dan 🖼 Cover en ↑ PDF), of die 🖍️-merkie en die
  📚/🖍️-knoppies in 📚 Boeke; die PDF- en cover-insette staan daarom BUITE die
  oortjies in Admin.jsx, dieselfde `FreeBookModal` (e-pos, dan "🖍️ Laai af
  en druk (A4)"), dieselfde teller — en elke inkleurboek tel **R45**
  (`INKLEUR_WAARDE` in `api/free-book-download.js`, ook vir een wat met die ou
  verstek van 50 bygevoeg is). Hulle wys NOOIT op die e-boekblad of in die
  "nuwe e-boek"-opspringer nie. Die lys kom uit Meer.jsx se eie
  `books`-luisteraar, as 'n prop.
* **Lees saam** is die bestaande prenteboeke. **'n Voorblad word nooit gesny
  nie**: geen vaste raam, die prent staan op sy eie hoogte (dit was 3:4 met
  `object-fit: cover`, en bo en onder het weggeval).
* Die titels wys in gewone sinskas (`sinskas()`), name bly name; die data word
  nie aangeraak nie.
* **Die leser se knoppies staan ONDER die prent** in 'n soliede strook, nooit
  daaroor nie, saam met die "Vir die grootmens"-reël (wat oor die voorblad se
  titel gestaan het) en 'n eenmalige "Gly jou vinger na links"-wenk
  (`kb_swiep_gesien`; die handjie wip op `left`, nooit `transform` nie).

## Speel saam met Mia (/klein-hoop/)

Dewald, 23 Desember 2026: *"Bou dit so."* 'n Kinderspeletjie (61 speletjies in
12 temas, ook Bybeltyd) wat BUITE hierdie kodebasis gebou is en as 'n ZIP
gekom het. Dit staan onder `public/klein-hoop/` as 'n eie blad met eie CSS en
JS, en `KleinHoopMia.jsx` wys dit in 'n RAAM van dieselfde oorsprong — die
speletjie se CSS en die app s'n raak nooit aan mekaar nie.

* **Die kaart** staan bo-aan "Vir klein kinders" (`.kb-mia` in
  `KinderBibloteek.jsx`) en waai `open-klein-hoop`; App.jsx maak die venster
  oop, dieselfde vorm as die ander speletjies. Die kaart se prent is 'n klein
  kopie (`public/beelde/mia-kaart.webp`, 15 KB).
* **Die 6 MB laai eers ná die druk.** `klein-hoop/**` staan in `globIgnores`;
  klank word in elk geval nooit gekas nie. Die raam bestaan net solank die
  venster oop is — toemaak stop die klank. Die speletjie stoor NIKS op die foon
  nie en stuur niks na buite nie; hou dit so. Die ZIP se `privaat/`-gids
  (profiele in localStorage) hoort NIE in die app nie.
* **Terug-knoppie:** `miaTerug()` vra die speletjie eers om self terug te gaan
  (`kleinHoopTerug()`); net op sy tuisblad maak die venster toe (`'bly'` in
  `oorlegLae`). Geen opspringer terwyl dit oop is nie (`miaOopRef`). z-index
  9600: bo die kinderblad en die BYBEL-knoppie, onder die skenk-vorms.
* **Vier Android-reëls is in die speletjie se eie lêers reggemaak** — kyk hier
  eerste as dit ooit opgedateer word: geen `transform` op `:active` nie, die nav
  met marges gesentreer, Mia swaai nie meer (dit was 'n transform-animasie oor
  die mond se `<canvas>`), en die mond se `getContext` kry `willReadFrequently`.
* **Mia se pad — die kind doen ALLES self** (Dewald, dieselfde dag: *"Die kind
  moet alles self kan doen... Niks vir die ouer"*). Die speletjie begin op 'n
  tuisblad met net Mia, een groot **Speel**-knoppie en 'n slot. Die speletjies
  kom in 'n vaste volgorde (`PAD` in `speel.js`, 41 — Gesels en Gevoelens vra 'n
  grootmens, en Stories en Bybeltyd is net luister: *"Die kinders wil nie wag
  nie hul moet iets hê om te druk"*, 25 Desember 2026). Mia sê elke opdrag vanself en weer as die kind stil is
  (`wag()`, tot ses keer); wat gedruk moet word, gloei (`.wys`, 'n
  `box-shadow`). Reg → die volgende kom vanself (`klaarGepraat()`); twee keer
  verkeerd → Mia wys self en gaan verder. Die foon onthou EEN getal
  (`kleinHoop.pad`) en gaan môre daar voort; ná die laaste begin dit weer by
  die eerste. **Geen tydsperk** — *"Hulle moet self stop."*
* **Die slot hou die kind IN die speletjie** — *"sodat die kind nie speel op die
  ouers se foon en soos whatsapps stuur"*. Die enigste uitgang is die slot plus
  'n som (`hek()`); die foon se terug-knoppie wys ook net die som, want
  `kleinHoopTerug()` gee in Mia se pad nooit `false` nie. Daar is geen "Terug"-
  balk bo die raam nie. Die ou ouer-skerms (temas, dagplan, wenke) staan nog in
  die kode maar is onbereikbaar. Die huis-knoppie en die app-wisselaar van
  Android self kan 'n webblad NIE keer nie — daarvoor is Android se
  "Vaspen"/App pinning.
* **Die stem is 'n rekenaarstem** (129 MP3's). Dewald het geluister en dit so
  aanvaar. Die Bybeltyd-woorde is nie syne nie — hy moet hulle nagaan.

Blaaiertoetse: `kykMia.mjs` (kaart, geen vooraflaai, oopmaak, BYBEL-knoppie
bedek, slot + som maak toe), `kykMiaKlank.mjs` (die stem speel binne die raam
en stop by toemaak), `kykMiaPad.mjs` (vanself verder, onthou, twee keer
verkeerd, stilte, die terug-knoppie kom nooit uit nie) en `kykMiaHelePad.mjs`
(al 41 speletjies deur, met stil MP3's, sonder om vas te sit).

## Speletjies uit 'n ZIP: Die Verlore Skaap, Bou Jou Paradys, Die Groot Ark, Bybel Escape en Verslaan die Reus

Dewald, 25 Desember 2026, twee ZIP's op een dag: *"Add die speletjie. Sit dit
bo die ander speletjies"* (**99+1 · Die Verlore Skaap**, `public/verlore-skaap/`,
draai die paadjies sodat die herder die skaap kry, Lukas 15) en *"Add nou die
speletjie onder die skaap speletjie"* (**Bou Jou Paradys**,
`public/bou-jou-paradys/`, oes groepe gewasse, verdien water, herstel 12
plekke in 'n tuin), en daarna *"Add die volgende speletjie"* (**Die Groot
Ark**, `public/groot-ark/`, red die diere twee-twee — NIE dieselfde as Bou die
Ark nie), en **Bybel Escape** (`public/bybel-escape/`, vyf kamers met vyftien
raaisels, geen tydhouer), en **Verslaan die Reus** (`public/verslaan-die-reus/`,
mik met die slingervel en tref die skilde, 1 Samuel 17). Al vyf is BUITE hierdie kodebasis gebou, en elkeen is 'n eie
blad in 'n raam van dieselfde oorsprong deur EEN komponent, `SpeletjieRaam.jsx`
(met 'n "Terug"-balk), soos Mia. Hulle staan eerste tot vyfde in
`SPELETJIES` (`open-verlore-skaap`, `open-bou-jou-paradys`, `open-groot-ark`,
`open-bybel-escape`, `open-verslaan-die-reus`), en al vyf gidse staan in `globIgnores`. 'n Volgende ZIP-speletjie volg dieselfde vyf stappe: bron na
`public/<naam>/`, die Android-reëls, die toetse na `src/game/<naam>/` (as
gewone skrip gelaai via `vm` — die projek is `"type": "module"`), 'n inskrywing
in `SPELETJIES`, en 'n `SpeletjieRaam` in App.jsx met 'n laag in `oorlegLae`.

Met vyf speletjies gaan die teëls op die e-boekblad se speletjies-kaart op 'n
smal foon (≤420px) ONDER die teks staan; langs die titel het hulle die teks in
'n smal kolom gedruk.

* Die ZIP het 'n EEN-lêer `index.html` met alles as base64 (941 KB). Ons bedien
  eerder die BRON (`game.html` → `index.html`, met `assets/` en `engine.js` as
  gewone lêers) — die blaaier kas elke lêer apart.
* **Die musiek-kode het `startsWith('data:')` getoets**; met 'n lêer sou die
  musiek nooit speel nie. Dit toets nou net of daar 'n `src` is.
* **Android-reëls in die speletjie se eie lêer reggemaak:** `100svh` in plaas
  van `100dvh`; geen `background-attachment: fixed`; geen `border-radius` op die
  padblokkies se `<canvas>`; `willReadFrequently`; geen `transform` op
  `:active` nie (net kleur); en op Android draai 'n blokkie SONDER die
  transform-animasie op sy canvas (`ANDROID` in `index.html`) — op ander toestelle
  bly die animasie.
* Vordering: `dh-sheep-v1` in localStorage (dieselfde oorsprong as die app).
* **Gaan voort waar die speler was** (Dewald, 26 Desember 2026: *"Al die nuwe
  speletjies moet onthou waar die speler laaste was. Moet nou elke keer oor
  begin"*). Elke skuif is altyd gestoor, maar in Paradys, Groot Ark en die Reus
  het die vlak eers by "Volgende" geskuif. Wie ná 'n wen toegemaak het, kry
  weer die OU vlak met sy wen-paneel, en dit voel soos oorbegin. Nou skuif
  'n gewonne vlak by die volgende oopmaak dadelik verder. Die beloning is
  reeds by die wen betaal, dus word niks dubbel getel nie. Die modus
  (daagliks, net as vandag s'n nog oop is) en die skerm (tuin/My Ark) word as
  `waar` in die profiel onthou. Die skaap het `data.mode`. Die blok staan net
  voor elke speletjie se eerste `load()`. Bybel Escape gaan reeds voort by die
  eerste onvoltooide kamer. Blaaiertoets: `kykOnthou.mjs` (val op die ou kode).
  Die daaglikse uitdaging volg Africa/Johannesburg.
* **Bou Jou Paradys** het dieselfde behandeling gekry (die bron, `garden.css`
  en `garden.js` as lêers; die musiek-toets op `data:` reggemaak), plus: geen
  `backdrop-filter` op die wen-paneel nie (net 'n donkerder grond), die toast
  met marges gesentreer, geen transform op `:active` nie, en op Android
  (`html.android`, gestel in `index.html`) geen transform/opacity-animasies op
  die teëls, die "+5"-syfers, die nuwe tuinmerker of die tuinprent nie. 'n Oes
  wys dan 'n kort helderte en die bord teken net oor. Vordering:
  `dh-paradys-v1`. 'n Beloning word net een keer per vlak/dag betaal — die
  blaaierlopie herlaai die raam en eis dit.
* **Die Groot Ark** net so (`collection.css` en `collection.js` as lêers; die
  musiek reggemaak; geen `backdrop-filter` op die wen-paneel; toast met marges;
  geen transform op `:active`), en op Android verdwyn 'n dier net (die vlieg-
  animasie is weg), die paar flits net in KLEUR (`pairFlashKleur`, sonder
  `scale`), en die skud en die "'n Paar gered!"-teks val weg. **Deel** stuur
  die app se `/go`-skakel, soos die ander speletjies (Speel.jsx) — die ZIP het
  `location.href` gestuur, en in die raam is dit die kaal speletjie-blad.
  Vordering: `dh-groot-ark-v1`.
* **Bybel Escape** net so (`puzzle-ui.css` en `puzzle-ui.js` as lêers; die
  musiek reggemaak; Deel na `/go`), plus: die kamer-, kaart- en eindprente was
  `<img>`'e en is nou CSS-agtergronde op die houers self (`#scene`, `.map-card`,
  `#endImage`) — 'n geslote kamer op die kaart word met 'n donker sluier
  gedemp, nie met `filter` nie; die merkers (`.hotspot`) en hulle etikette word
  met MARGES gesentreer, nie met `translate(-50%)` nie; geen `backdrop-filter`
  (ook nie op die dialoë se `::backdrop`) nie; en op Android draai die rimpel
  om die merker (scale/opacity) nie. Vordering: `dh-bybel-escape-v1` en
  `dh-bybel-escape-sound-v1`. Die kamer-tekste ("Geïnspireer deur Daniël 6")
  kom uit die ZIP — Dewald moet hulle nagaan.
* **Verslaan die Reus** net so (`engine.js` en `arena.js` as lêers; die musiek
  reggemaak; Deel na `/go`), plus: die doek kry `willReadFrequently` en sy
  buffer se hoogte kom uit die BREEDTE (`w*H/W` in `arena.js`); geen
  `backdrop-filter` op die etiket of die dialoog se `::backdrop`; geen transform
  op `:active` (net kleur); die toast met marges; en op Android knip die
  speelveld se raam nie (`overflow: visible`, byna reguit hoeke), want 'n
  afgeronde knip om 'n doek is 'n maskerlaag. Vordering: `dh-verslaan-reus-v1`.

Toetse: die enjin-toetse hierbo (uit die ZIP's), en die blaaierlopies
`kykSkaap.mjs` (36 metings op 390px en 'n Android-320px: heel bo, niks vooraf
gelaai, vlak 1 met sterre, vordering ná toemaak, musiek stop, daagliks, terug)
en `kykParadys.mjs` (34 metings: direk onder die skaap, vlak 1 met water, geen
tweede betaling ná herlaai, 'n projek gebou en die koste afgetrek, vordering
ná toemaak, musiek stop, daagliks, terug) en `kykGrootArk.mjs` (34 metings:
derde in die lys, ongedaan maak, vlak 1 met die diere in die ark, geen dubbele
beloning ná herlaai, My Ark, Vlak 2, vordering ná toemaak, musiek stop,
daagliks, terug) en `kykEscape.mjs` (48 metings: vierde in die lys, die prent
'n CSS-agtergrond, die merker op sy plek sonder transform, 'n verkeerde
antwoord en 'n wenk, vordering ná herlaai, al 15 raaisels en 5 kamers, Deel na
/go, die kaart en die joernaal, musiek stop, oorbegin gekanselleer, terug) en `kykReus.mjs` (vyfde in die
lys, die doek se buffer uit sy breedte, Mik-hulp en Skiet! tref, vlak 1 gewen,
vordering ná herlaai, Deel na /go, Vandag, musiek stop, terug).

## Ranglyste

Albei speletjies se ranglyste loop deur 'n Vercel-funksie met die
diensrekening. Kliënte kan **nie** direk aan die versamelings raak nie —
`firestore.rules` verbied dit. Die uid kom altyd uit 'n geverifieerde Firebase
ID-token (`eis.sub`), nooit uit die versoek se liggaam nie.

Die twee ranglyste verskil in hoe streng hulle is, en dit is die moeite werd om
te verstaan:

* **`api/ark-ranglys.js`** *raai*. Dit kan net vra of 'n lopie fisies moontlik
  lyk. 'n Heuristiek; iemand wat mooi lieg, kom deur. Tetris se toestand is te
  groot om oor te speel.
* **`api/vrugtefees-ranglys.mjs`** *raai nie*. Die kliënt stuur die saad en sy
  lys skuiwe — **geen puntetelling** — en die bediener speel die lopie oor met
  `src/game/vrugtefees/oes.js`, dieselfde lêer wat die skerm gebruik, en tel
  self.

Die tweede werk net omdat `oes.js` en die enjin **suiwer en deterministies**
is: geen `window`, geen `Date.now()`, geen `Math.random()`. As dit ooit
verander, dryf kliënt en bediener uitmekaar en dan word **eerlike** spelers
verwerp. Daar is toetse wat dit vashou; moenie hulle omseil nie.

`api/*.js` is CommonJS (`api/package.json` sê so). `api/*.mjs` is ESM en kan
uit `src/` invoer.

---

## Wie kan die app op sy foon sit, en hoe

Die hele webwerf bestaan om op 'n foon te beland. Elke besoeker moet 'n pad
he wat WERK op sy foon — en 'n knoppie wat niks doen nie is erger as stilte.

Die besluit staan op **een plek**: `kiesPad()` in `src/data/installeerPad.js`.
Dit is suiwer (user-agent in, 'n string uit) en gee een van sewe paaie:
`geinstalleer`, `prompt`, `chrome`, `safari`, `ios`, `stappe`, `rekenaar`.

Die duur lesse wat daarin vassit:

* **Samsung Internet word Chrome toe gestuur, ook al KAN dit installeer.**
  Dit vuur wel `beforeinstallprompt`, maar dan loop die app op Samsung se
  enjin en dit is presies waar die oggendkennisgewing verdwyn. Een tik meer,
  maar dit werk.
* **Op 'n iPhone kan net Safari dit doen.** Chrome, Firefox en Edge op 'n
  iPhone is Safari se enjin sonder daardie een vermoe. Hulle het die
  Deel-stappe gekry en die "Voeg by tuisskerm"-item was eenvoudig nie daar
  nie. Nou kry hulle die adres na die knipbord toe — 'n mens kan 'n iPhone
  nie na Safari dwing nie, iOS het niks soos Android se intent nie.
* **Facebook, Instagram, TikTok se ingeboude blaaiers kan glad niks.** Daar
  IS geen drie kolletjies nie. Chrome toe.
* **Elke skakel Chrome toe gaan na `/go`, nooit na `/` nie.** Dit was die
  fout wat installasie maande lank stukkend gehou het: Chrome het oopgemaak
  op die APP, waar daar geen installeerknoppie is nie, en die mens se enigste
  pad was daarna die spyskaart.
* **Maar sedert 15 Oktober 2026 is die TUISBLAD die bestemming in Chrome.**
  Die app HET nou 'n installeerknoppie: die uitklap ná 3s en die balk op
  Luister, met Chrome se een-tik-venster. Dewald: *"Go moet hulle na Chrome
  toe vat, dis die doel van go... en dan installeer hulle die app by
  www.dewaldscheepers.com met die popup."* `go.html` se "Maak oop in Chrome"
  maak dus `https://www.dewaldscheepers.com/` in Chrome oop, en wie `/go` IN
  Chrome oopmaak (`kiesPad` → `stappe`/`prompt`), gaan dadelik daarheen —
  die tweede blad met 'n knoppie was een tik meer. Die app se eie
  Chrome-skakels (`installIntentUrl` in App.jsx) wys nog na `/go`, en dit
  werk: /go stuur Chrome deur. iPhone en die ingeboude blaaiers bly op /go.
  Blaaiertoets: `kykGo.mjs` (die hele pad tot by "Sit op my foon").

`public/go.html` kan nie invoer nie (dit moet sonder die bundel werk) en dra
'n kopie tussen `KIESPAD-BEGIN` en `KIESPAD-EINDE`.
`installeerPad.toets.mjs` voer ALBEI uit en eis dieselfde antwoord oor elke
blaaier. Moenie die merkers wegvat nie.

`oudit.mjs` in die scratchpad loop elke blaaier teen `/` en `/go` en val om
as enigiemand niks kry nie.

**Die installasie-uitklap** (App.jsx, 3s ná oopmaak, een keer per dag) het
drie gate gehad, 15 Oktober 2026:

* nadat Chrome se eie venster beantwoord is, het die uitklap bly staan as 'n
  kaart met net "Later" — `handleInstallCta` maak hom nou toe;
* op 'n REKENAAR sonder Chrome se venster (`kiesPad` → `rekenaar`) het hy
  gewys met niks om te druk nie. Hy wys nou nie; kom die venster later, loop
  die effek weer;
* speel klank op die derde sekonde, is hy vir die dag opgegee. Hy probeer nou
  elke 3s vir sowat 'n minuut, en die dag word eers gemerk wanneer hy WYS.

Blaaiertoets: `kykInstalleer.mjs` (egte diensketter, elke pad per blaaier, en
dat hy ná 12s nog staan — die herlaai van 'n eerste besoek het hom weggevee).

## Die Android-app is LEWENDIG op Google Play (sedert 11 November 2026)

Weergawe 107 (2.0.7, Capacitor) staan op produksie, 100% uitgerol. Wat
daarmee saam verander het:

* **`/go` stuur Android na Google Play** (`PLAY_LEWE = true` in
  `public/go.html`), in elke blaaier — ook Samsung Internet en Facebook s'n.
  iPhone kry steeds die tuisskerm-stappe. Blaaiertoets: `kykSkakels.mjs`.
* **Elke deelskakel gaan na `https://www.dewaldscheepers.com`**, nie die kaal
  domein nie. Die kaal domein stuur deur na www, en Android kan die app nie aan
  'n domein koppel wat deurstuur nie (Play Console: "13 deep links may be
  failing"). Ou skakels met die kaal domein werk steeds — net in die blaaier.
  Die kennisgewings (`api/send-notifications.js`) is NIE aangeraak nie.
  Vredepad s'n ook nie (moenie aan raak nie).
* **Die kinderboek se deelskakel is `/boeke/kinders/<id>`**
  (`src/data/kinderBoekSkakel.js`). Dit was `/go/boeke/kinders/<id>` en het
  op die tuisblad geland sonder om die boek oop te maak. Die ou vorm word
  steeds gelees. `/boeke` val onder die manifest se `/boek`-voorvoegsel, dus
  maak dit in die app oop sonder 'n nuwe bou.
* **Elke installeervraag op Android stuur na Google Play** (`installeerVoorkeur`
  in `installeerPad.js`, `PLAY_LEWE` + `PLAY_URL`): die uitklap ná 3s, die balk
  op Luister, die Reels-vraag ná 'n swiep, ná 'n gebed en ná Dra Mekaar. Dit was
  die blaaier se eie venster — die WEBweergawe — ook vir 'n vreemdeling op 'n
  gedeelde skakel. `kiesPad` self het NIE verander nie (go.html dra 'n kopie);
  go.html se `PLAY_LEWE` moet met die module s'n stem, en die toets eis dit.
  iPhone bly soos altyd. Blaaiertoets: `kykPlayInstalleer.mjs`.
* Die app se ondertekensleutel in Play ("App signing key certificate") moet in
  `public/.well-known/assetlinks.json` staan, anders maak skakels in Chrome oop.

Wat hieronder staan, is die geskiedenis van hoe ons hier gekom het.

### Die ou toestand: Daaglikse Hoop was web/PWA

**Daar is GEEN lewende Google Play-app nie.** 'n Capacitor-steier lê in
`android/`, maar dit is **nooit voltooi of na Google Play ontplooi nie** — die
werk het juis by die kennisgewings vasgehaak. Moenie 'n toekomstige
argitektuurbesluit op 'n inheemse Android-app baseer nie: dit bestaan nie.

Wat vandag lewe, is die **web/PWA** — in Chrome, Samsung Internet, Safari, en
'n PWA wat 'n mens op die tuisskerm sit. iPhone én Android is almal web. Daar
is dus **geen inheemse toestel-id** nie (die foon se identiteit is die anonieme
Firebase-uid plus localStorage, wat by 'n herinstallasie of 'n ander blaaier
verdwyn).

Wat die onvoltooide steier in `android/` bedoel het om te doen — en wat 'n mens
moet verstaan as dit ooit weer opgetel word:

* **Dit sou 'n TWA wees** — 'n houer wat die lewende webwerf in die foon se
  verstek-blaaier oopmaak. Op 'n Samsung is dit Samsung Internet, en dan besit
  Samsung alles wat saak maak: die kennisgewing is syne om oor te handig (hy
  doen dit nie), en dit is presies waar dit misluk het.
* **`isInheems` in `src/data/inheemseKennisgewings.js`** was die beplande
  skakelaar om te keer dat push twee keer registreer. Dit is kode wat bestaan
  vir 'n app wat nooit gelewe het nie.
* **Die web en die PWA is die waarheid.** iPhone, PWA-installasies en gewone
  webbesoekers loop soos altyd; die FCM-token gaan na die
  `fcm_tokens`-versameling.

Die `.aab` kan in elk geval **nie hier gebou word nie** — `dl.google.com` is
deur die uitgangsbeleid geblokkeer. As die Android-pad ooit hervat word, gebeur
dit in Android Studio, en die kennisgewing-probleem is die eerste ding om op te
los. Agtergrond in `docs/android-app.md`.

**15 Oktober 2026: die kode-kant is klaar; net die bou en oplaai bly oor.**
Dewald het dit weer opgetel. Twee foute is reggemaak wat die Capacitor-app
sou gebreek het: `isInApp` het die app nie herken nie (opspringers verkeerd —
presies wat hy in die TWA gesien het), en PayFast se POST sou na die blaaier
gestuur word. Die stappe vir die rekenaar staan in `docs/android-app.md`
("stap vir stap"). Tot die app in produksie is, bly die web die waarheid.

Daarna 'n tweede, volledige oudit teen Capacitor se EIE bronkode, en nog
ses dinge gevind: die app het onder die statusbalk geteken, die ikone sou
wit word in donker modus, Deel en Stoor het niks gedoen nie (geen
`navigator.share`, geen aflaai-hanteerder in 'n WebView), die terug-knoppie
was dood op die tuisblad, die mikrofoon-toestemming het ontbreek, en
`webDir: dist` sou 220 MB in die app gesit het (Google Play se perk is
200). Alles staan in `docs/android-app.md`, met die lys van wat NIE hier
getoets kan word nie. **`src/data/inheemsBrug.js` doen niks in 'n blaaier
nie** — moenie daaraan verander sonder om `kykInheemsBrug.mjs` te loop nie.

**'n PDF in die app gaan NIE meer na die blaaier nie** (29 November 2026,
Dewald: *"Al die boeke vat my na a browser toe"*, toe *"Hoekom nie net soos al die
ander programme dit onder downloads stoor?"* en *"As ek op oopmaak kliek hoekom
maak dit nie oop nie hoekom wys dit ek kan dit share op whatsapp"*). Dit was so
sedert die app bestaan — 'n Storage-skakel is 'n ander werf en Capacitor gee dit
aan die blaaier. Nou, in die app:

* **aflaai** (`laaiPdfAf()` in `inheemsBrug.js`): `Filesystem.downloadFile` na
  die foon se **Downloads** (`ExternalStorage` + `Download/`), anders Documents,
  dan die kas;
* die knoppie word *"✅ Gestoor op jou foon in Downloads"* met **📖 Maak oop**.
  "Maak oop" wys die boek in die app se EIE leser
  (`src/components/PdfLeser.jsx`, pdf.js, lui gelaai en NIE vooraf gekas nie —
  `globIgnores`); 'n app kan nie 'n ander app reguit met 'n lêer oopmaak sonder
  'n nuwe weergawe op Google Play nie;
* **🖨️ Druk net vir A4** (`magDruk` in `src/data/pdfAflaai.js`): 'n inkleurboek
  en 'n boek se A4-weergawe (365 Dae). Dewald: *"Die gewone eboeke is nie a4
  nie... Dis gemaak om op foon te lees. Net die a4 moet druk."* 'n Gewone e-boek,
  die foonweergawe van 365 Dae en Dra Mekaar se "Lees ook" kry GEEN Druk nie —
  nie in die venster nie en nie in die leser nie. In die app is Druk die foon se
  deel-venster ('Print' staan daar); in 'n blaaier maak dit die PDF in die
  blaaier oop;
* **'n Afgelaaide boek sê "📖 Maak oop", nooit weer "Laai af" nie.** Dewald: *"as
  hul dit klaar afgelaai het moet daar nie weer staan aflaai nie net maak oop."*
  Die foon onthou dit (`fb_pdf_<boek>_<foon|a4>`, `onthouAflaai`), en die kaart
  op die e-boekblad, /english en die kinderblad lees dit (`isAfgelaai`). **Die
  kaart maak ALTYD eers die venster oop, nooit reguit die leser nie** — daar
  staan "📖 Maak oop" EN "📥 Laai weer af" ('n egte knoppie met 'n rand, nie 'n
  skakel nie). Dewald: *"wat gebeur as hulle hul download verloor."* 'n Weergawe
  wat die kaart reguit oopgemaak het, het dit een dag lank gedoen en is
  uitgehaal. In die app hou die merkie die lêer se PAD en `bestaanLeer`
  (Filesystem.stat) kyk of hy nog daar is; misluk "Maak oop" tog, vergeet die
  venster die aflaai en sê *"Die boek is nie meer op jou foon nie. Laai dit weer
  af."* (die knoppie sê dan **📥 Laai weer af**). In 'n blaaier kan ons nie sien
  of die lêer weg is nie — daarom staan "Laai weer af" altyd daar;
* **'n OU boek sê ook "📖 Maak oop"** (`isOntvang`: die ou `fb_claimed_<id>`
  van die e-posvorm, OF 'n aflaai-merkie). Dewald: *"die ou boeke wat hul reeds
  afgelaai het moet ook sê maak oop."* Daardie boeke het van voor die foon
  onthou het wat afgelaai is; die venster (`ouBoek`) se knoppie sê dan "Maak
  oop" en `maakOopNuut` laai in die app stil na Downloads en maak dadelik oop,
  in 'n blaaier maak dit net oop (of die <a> doen sy ou werk sonder CORS);
* **Die leser maak oop waar sy laaste gelees het** — elke boek, elke weergawe
  apart (`fb_blad_<boek>_<foon|a4>`, `kryBladsy`/`onthouBladsy`). Dewald:
  *"maak oop waar hulle laaste gelees het"*. Bo-aan staan ses sekondes lank
  *"Jy was by bladsy 47"* met **Begin voor**. Die KNOPPIES sê net **"📖 Maak
  oop"** — Dewald: *"Die boeke hoef nie te sê lees verder nie"*; 'n "Lees
  verder · bl. 12" het een dag lank op die kaarte gestaan. Die huidige
  bladsy kom uit die ROL-posisie (`bladsyBo`, 'n binêre soek), nie uit die
  teken-waarnemer nie — dié vuur 600px vooruit. Niks word geskryf voordat die
  sprong klaar is nie (`herstel`), anders oorskryf "bladsy 1" die plek by die
  oopmaak. Net op die foon: ons weet nie wie wat lees nie. Blaaiertoets:
  `kykBladsy.mjs`;
* **ook in 'n gewone blaaier** (`src/data/pdfBlaaier.js`): die bladsy haal die
  PDF, die blaaier stoor dit in Downloads (`<a download>` op 'n blob), en "Maak
  oop" wys dieselfde PdfLeser. Dit hang aan Storage se CORS, dus word dit eers
  GETOETS (`kanSelfHaal`) voordat iemand druk — 'n venster wat ná 'n mislukte
  haal oopmaak, blokkeer die blaaier. Mag ons nie, doen die skakel sy ou werk
  (die PDF in die blaaier oopmaak) en tel dit steeds as afgelaai. `haalPdf` gee
  altyd 'n KOPIE: pdf.js vat die grepe na sy werker en die tweede "Maak oop" sou
  leeg wees;
* dit loop deur FreeBookModal (gewone, A4, inkleur, Engels), die e-boekblad,
  /english en die kinderblad (wat almal die venster oopmaak), en Dra Mekaar se
  "Lees ook" (`usePdfInApp`, net in die app). Misluk die aflaai, maak die skakel
  oop soos altyd. Geen nuwe app-weergawe nodig nie. Blaaiertoets:
  `kykPdfKnoppies.mjs` (app met vals Capacitor via Vite-aliasse in
  `node_modules/.toets/pdf.config.mjs`, en blaaier met en sonder CORS).

**Sonder internet wys die app sy EIE blad** (`server.errorPath` →
`android-web/index.html`). Google Play het 106 op 2 November 2026 geweier omdat
die toetser die app sonder internet oopgemaak en die WebView se grys
"Webpage not available" gekry het — geen knoppie, "unresponsive UI". Die blad
het "Probeer weer", laai vanself by `online`, en herlaai NOOIT op 'n tydhouer
nie (sonder internet 'n flikker-lus). Die bou keur dit. **Vliegtuigmodus op 'n
regte foon voor elke oplaai.** Volledig in `docs/android-app.md`, "Sonder
internet"; blaaiertoets `kykAflyn.mjs`.

**Die stemboodskap met die skerm af** (20 Oktober 2026, build 105 op 'n regte
foon: *"screen eventually goes black after few sec it stops playing"*). Android
vries 'n app sonder 'n voorgronddiens; Chrome het een, die WebView nie. Die
diens kom van `@capgo/capacitor-media-session` (VASGEPEN op 8.0.31), en die
brug skakel hom aan uit die klank-ELEMENT se gebeure — nooit uit
`mediaSession.playbackState` nie, want Luister skryf 'paused' by oopmaak.
`FOREGROUND_SERVICE_MEDIA_PLAYBACK` moet in ONS manifest staan; die inprop s'n
het hom nie, en sonder hom val die app om by die eerste speel. Die diens stop
eers 5s ná 'n einde: weer begin uit die agtergrond verbied Android 12+. Volle
rede in `docs/android-app.md`; blaaiertoets `kykKlankAgter.mjs`.

## Kennisgewings

Ses duisend fone hang hieraan. Dit is die ding wat die app laat groei, en dit
is al twee keer stil gebreek.

**Die oggend-kennisgewing loop om 06:30 SA-tyd** as 'n Vercel-cron in
`vercel.json` — `"30 4 * * *"`, want Vercel loop op UTC en SA is UTC+2 sonder
somertyd. Vroeer is dit deur 'n diens BUITE die projek afgeskop; niemand weet
meer watter een nie, en toe die geheim verander het, was daar niemand om dit
te gaan verander nie. Hou dit binne.

**Die boodskap** is nie in die kode nie: die opskrif is die titel van die
nuutste `notes`-dokument en die teks is *"Jou Daaglikse Hoop vir vandag is
gereed. Tik om te luister."* Verander die kode dus nie om 'n boodskap te
verander nie — laai 'n nota.

**Die dag-slot.** `api/_dagslot.js` skep `kennisgewing_dae/<SA-datum>` met
Firestore se skep-met-'n-naam, wat 'n **409** gee as die naam bestaan. Dit is
'n atomiese eis, nie 'n lees-dan-skryf nie: vuur twee dinge gelyktydig, wen
presies een. Dit is die enigste ding wat keer dat ses duisend mense twee
kennisgewings kry as daardie ou buite-diens ooit weer opduik.

'n Mens in die admin gaan **altyd** deur — die slot geld net vir die
outomatiese lopie. Daarom gee `wieMag()` in `_geheim.js` terug WIE ingekom
het: `'admin'` (die wagwoord in `x-sorg-geheim`) of `'cron'` (CRON_SECRET).
Enigiets wat met CRON_SECRET inkom, tel as die oggendlopie, ook al val die
`?outo=1` weg.

**Val dit om voor die eerste boodskap uit is, word die dag teruggegee** en 'n
tweede probeerslag is skoon. Val dit halfpad om, bly die slot staan — die
helfte wat reeds gekry het, moet dit nie weer kry nie.

**Die droëloop.** `POST /api/send-notifications?kyk=1` gaan die hele pad na —
diensrekening, albei lyste, die opskrif, of vanoggend s'n geloop het — en
stuur vir **niemand**. Dit is die knoppie "🔍 Gaan die opstelling na" in die
admin. Gebruik dit; die enigste ander manier om te toets is om ses duisend
mense iets te stuur.

**Waarom dit die vorige keer gebreek het** en wat 'n mens dus nie moet
terugdraai nie:

* Die stuur was 'n `for`-lus met 'n `await` in — een token op 'n slag, sowat
  'n vyfde sekonde elk. Met geen `maxDuration` het Vercel hom na tien
  sekondes doodgemaak, en die admin het "Failed to fetch" gewys. Die kode het
  nie verander nie; die LYS het gegroei. Nou 50 gelyk, en `maxDuration: 300`.
* `webpush.setVapidDetails(..., '')` op module-vlak **gooi by invoer**. Sonder
  `VAPID_PRIVATE_KEY` het die HELE eindpunt 'n 500 gegee en niemand het iets
  gekry nie — terwyl FCM, waarmee elke Android- en Chrome-foon werk, glad nie
  VAPID nodig het nie. Dit is nou lui; 'n ontbrekende sleutel raak net Firefox.
* 'n Dooie Samsung-intekening is by ELKE stuur weer geprobeer, want `dooies`
  het die FCM-token gehou en `isDood` het die volle endpoint opgesoek. Sien
  `sleutelVir()`.

`api/_kennisgewings.toets.mjs` sit 'n vals Google agter die funksie en toets al
hierdie dinge met 6000 tokens. Loop dit voor jy aan kennisgewings raak.

### "Kennisgewings af" — die merkie regs bo op Luister

Daar is mense wat die app op hulle foon het en al maande niks kry nie. Hulle
weet dit nie — hulle dink die app is stil. Ons het **geen kanaal** na daardie
foon nie; die enigste oomblik waarop ons iets kan doen, is wanneer hulle die
app oopmaak.

Daarom is dit nie 'n uitklap nie. 'n Uitklap kom een keer en gaan weg. Dit is
'n klein merkie wat ELKE KEER daar is totdat dit reg is, en dan verdwyn dit.

**`Notification.permission === 'granted'` is NIE genoeg nie.** Dewald en sy
vrou het albei "Toelaat" gedruk, die stelsel het "Managed by Daaglikse Hoop"
gewys, FCM het die boodskap aanvaar — en niks het verskyn nie. Toestemming se
net dat 'n mens ja gese het.

`kennisgewingStaat()` in `src/data/kennisgewingStaat.js` is suiwer en gee ses
state. Die onsuiwer helfte — wat die blaaier en die foon vertel — staan in
`kennisgewingLees.js`.

* **`herstel`** is die duurste geval: toestemming is daar, die intekening is
  weg. Dit gebeur by 'n herinstallasie. Sonder hierdie staat lyk daardie foon
  gesond en bly hy vir altyd stil.
* **`geblokkeer` vra NOOIT weer nie.** Die stelsel gee dadelik `denied`
  sonder om iets te wys, en dan het ons 'n knoppie wat niks doen. Die stappe
  is die enigste pad terug. Daar is 'n toets wat dit oor elke kombinasie
  afdwing.
* **`installeer-eers`** is die iPhone: Apple gee web push NET aan 'n webapp
  wat op die TUISSKERM staan. In Safari self kom die vraag glad nie op nie.

**Die toetsboodskap is die enigste eerlike bewys.** Daar is geen "is hierdie
token lewendig"-navraag by Google nie — 'n mens leer dit eers wanneer 'n
stuur `UNREGISTERED` teruggee. `POST /api/toets-kennisgewing` stuur EEN egte
boodskap met presies dieselfde vorm as die oggend s'n, en vee die dokument
uit as die token dood is. Dit staan in `Meer` omdat die mense wat dit die
nodigste het, geen merkie sien nie: by hulle is alles reg en die token is by
FCM dood.

Die eindpunt dra geen geheim nie — dit word deur die app self geroep. Die hek
is dat die token reeds in `fcm_tokens` moet staan, en die woorde staan vas in
die kode. 'n 429 of 'n 503 mag NOOIT 'n token uitvee nie; dit se niks oor die
foon nie.

**'n Android-BLAAIER kry geen kennisgewing-vraag, merkie of "af"-reël nie**
(`isAndroidBlaaier` in `installeerPad.js`). Dewald, 27 November 2026: hy kry
die oggendboodskap in die Play-app, en Samsung Internet het "Jy kry nie die
oggendboodskap nie" gesê — waar vir die blaaier, vals vir die mens. Op Android
hoort kennisgewings by die app. En in die app vra `huidigeToestemming()` NIKS
solank Android se antwoord nog nie daar is nie (dit was `|| 'default'`, en dan
is wie lankal ja gesê het "nou en dan" weer gevra).

### Wie gevra word, en hoe

Die reels staan in `src/data/kennisgewingVra.js` en is suiwer — die tyd kom
altyd van buite af.

**Vra NÁ 'n nota klaar gespeel het**, nooit op 'n tydhouer ná die app oopmaak
nie. Hier het 'n balkie gestaan wat drie sekondes ná ELKE oopmaak gewys het,
sonder enige geheue, en dit het teen homself gewerk: iemand druk dit weg, dit
kom môre weer, en op 'n dag druk hy die BLAAIER se "Block" om daarvan ontslae
te raak. Daardie besluit is **permanent** — `requestPermission()` gee van toe
af dadelik `denied` sonder om iets te wys. Ons het mense met 'n balkie in 'n
hoek gejaag waaruit die app hulle nie kan haal nie.

Nou: hoogstens **drie keer in 'n leeftyd**, minstens **sewe dae** uitmekaar.

**Samsung Internet.** `App.jsx` het `if (isSamsungBrowser) return` gehad —
Samsung-gebruikers is nooit gevra nie. Die bewys was dat
`webPushSubscriptions` presies EEN inskrywing gehad het. Samsung doen nie
Firebase se `getToken()` nie maar wel die gewone `pushManager`, en sy eindpunt
is Google s'n, wat beteken die bediener stuur dit deur FCM. Sien
`subscribeSamsung()` in `src/firebase.js`. **Dit kan nie hier getoets word
nie** — daar is geen egte pushdiens in 'n houer nie. Toets dit op 'n regte
Samsung-foon.

**Wie geblokkeer het, kry `KennisgewingAf`** — 'n stil reël met die stappe vir
sy blaaier. Dit is die enigste pad terug wat bestaan. Die stappe verskil
werklik per blaaier; Facebook se ingeboude blaaier kan dit glad nie doen nie
en die enigste eerlike antwoord daar is "maak dit in 'n regte blaaier oop".

**Moenie installasies van tokens aftrek om te raai hoeveel mense bereik word
nie.** Die installasie-teller tel toestelle wat OOIT geïnstalleer het; die
token-versameling is opgeblaas omdat 'n token gereeld verander en die ou
dokument nooit uitgevee word nie. Daardie aftreksom lyk soos 'n feit en is
dit nie. `api/tel-toestemming.js` tel die ding self: drie heelgetalle op
`tellers/toestemming`, geen naam en geen toestel-id.

---

## Geheime

Daar is **geen geheim in die app se kode** nie. Wat in `src/` staan, ship in
'n openbare JavaScript-lêer wat enigiemand kan oopmaak.

Hierdie projek het daardie fout vyf keer gemaak: `ADMIN_PIN = '2025'`,
`?pin=2025` op ses eindpunte, `?secret=DaaglikseHoop2025Cron` op die stuur-aan-
almal en op die e-poswerkry, dieselfde string as 'n TERUGVAL in twee lêers wat
aflaaiskakels teken, en weer in `vercel.json` se cron-pad. Elke keer het dit
soos 'n slot gelyk.

Twee paaie in, en albei se waarde bestaan **net op Vercel**:

| Wie | Hoe |
|---|---|
| 'n mens | `SORG_ADMIN_GEHEIM` in 'n `x-sorg-geheim`-kopstuk (minstens 12 karakters) |
| 'n cron | `CRON_SECRET`, wat Vercel self as `Authorization: Bearer …` stuur |

Die vergelyking staan **een keer**, in `api/_geheim.js` (`wieMag`,
`magAdminDing`, `tekenSleutel`), deur `timingSafeEqual`. 'n Geheim wat op
sewe plekke vergelyk word, is 'n geheim wat op ses plekke agterbly wanneer dit
verander.

**Die SESDE keer was PayFast se passphrase**, in `src/utils/payfast.js`, saam
met die merchant key — die handtekening is in die blaaier bereken. PayFast het
Dewald op 27 November 2026 gevra om albei te vervang. Nou teken die BEDIENER
(`/api/payfast-teken`, `api/_payfast.js`) met `PAYFAST_PASSPHRASE` en
`PAYFAST_MERCHANT_KEY` uit Vercel; die app stuur net die betaling se velde, en
die vorm word in PayFast se eie veldvolgorde gebou. Ontbreek die twee
veranderlikes, gee die eindpunt 503 en die app sê eerlik "Ons kon nie nou na
PayFast gaan nie" — nooit 'n stille knoppie nie. En `payfast-itn.js` doen nou
NIKS met 'n boodskap wat nie van PayFast kom nie (`isEgteItn`: die handtekening,
anders PayFast se eie `/eng/query/validate`); daarvoor kon enigiemand 'n vals
"COMPLETE" stuur. `_payfast.toets.mjs` eis dat die ou waardes nooit weer in die
kliënt staan nie. Blaaiertoets: `kykPayfastTeken.mjs`.

Moet **nooit** 'n geheim in `vercel.json` se cron-pad sit nie. Vercel stuur sy
crons se geheim self in 'n kopstuk, en 'n geheim in daardie lêer breek stil
die dag wanneer die veranderlike geroteer word.

Gaan dit na na elke bou:

```
grep -c DaaglikseHoop2025Cron dist/assets/*.js     # moet 0 wees
```

---

## Twee foute wat oor en oor gebeur

**Karakterreekse in 'n regex.** `[ -<>&"]` lyk soos "hierdie vier karakters"
maar is 'n reeks van spasie (0x20) tot `<` (0x3C) — dit verwerp syfers en
spasies. Skryf beheerkarakters uit as `[\u0000-\u001f\u007f...]`.

**Skryfgereedskap wat `\u`-ontsnappings as rou grepe skryf.** As 'n lêer skielik
"binary file matches" is, is daar 'n NUL-greep in. Kontroleer met:

```
python3 -c "d=open('pad','rb').read(); print(sorted({b for b in d if b<9 or (10<b<32 and b!=13) or b==127}))"
```

Skryf sulke lêers met python eerder as met 'n redigeerder.

---

## Taal

Alles wat 'n mens sien, is Afrikaans. Kode, veranderlikes, kommentaar en
commit-boodskappe is ook Afrikaans — dit is konsekwent deur die hele kodebasis
en moet so bly.

Bybelverse moet deur Dewald teen sy Bybel nagegaan word. Moenie aanvaar 'n
Afrikaanse vers is korrek nie.
