# Bybelleesplan in 365 dae — Fase 1-verslag vir goedkeuring

31 Desember 2026. Alles staan op die tak `claude/daaglikse-hoop-pwa-SSew4`. **Niks is op `main` of op die
lewendige app nie.** Fase 2 begin eers wanneer jy week een goedgekeur het.

## 1. Wat die leser nou doen

1. Sy druk **Bybel** (die knoppie is nie geskuif of verander nie).
2. Bo-aan die Bybel staan die leesplan met een groot knoppie: **Begin Dag 1**, of **Lees verder ·
   Genesis 3 · vers 12**.
3. Die teks maak oop. Onder die laaste vers staan **Klaar gelees**, met die volgende gedeelte op die
   tweede reël. Die volgende gedeelte van dieselfde dag maak vanself oop. Bo-aan die leesskerm staan
   **Kleiner letters** en **Groter letters**.
4. Ná die laaste gedeelte: **"Dag 1 is klaar. Jou plek is gestoor."**, die begeleiding vir die dag, en
   **Klaar vir vandag**. Dag 2 begin nie vanself nie; **Begin Dag 2** staan onder **Meer opsies**.

**Meer opsies** (alles opsioneel) bevat:
* *Gaan na 'n ander dag*: 'n kalender met ✓ klaar, ◐ begin, ○ nog nie en 📍 jou plek, met woorde en nie
  net kleure nie;
* *Waar ek was*;
* *Onvoltooide dae*;
* *Merk Dag N as gelees*, vir wie uit haar eie Bybel lees;
* die terugblik;
* *Jou jaar*;
* *Deel die leesplan*.

## 1b. Ná jou terugvoer (dieselfde aand)

* Die swart balk met **Maak ongedaan** is weg. 'n Merkie haal 'n mens nou op die dagblad af met
  **Verwyder merkie**, by elke gedeelte wat gelees is.
* Die welkom-boodskap het geen knoppie meer nie. Dit staan bo die teks, nooit daaroor nie, en gaan ná
  8 sekondes vanself weg. Die teks spring nie wanneer dit weggaan nie (gemeet).
* **Begin Dag 1** en **Lees verder** maak altyd die regte gedeelte dadelik oop, ook van die e-boekblad
  en Leesplanne af. Die dagblad is net daar as jy **Sien die leesplan** of **Terug na Dag N** druk.
  Die plan en die volgende hoofstuk word vooraf gelaai sodra die Bybel oopmaak.
* Daar staan nooit "Jou plek is gestoor" as iets nie gestoor kon word nie.
* Die begeleiding is toegevou op die klaar-skerm.
* Die taal is hersien. Voorbeelde:

  | Was | Nou |
  |---|---|
  | "Ongeveer 10 minute se lees" | "Leestyd: ongeveer 10 minute" |
  | "Volgende · Levitikus 1" | "Volgende: Levitikus 1" |
  | "Onvoltooide dae" | "Dae wat nog oop is" |
  | "Kyk of jy aanlyn is" | "Kyk of jou foon internet het, en probeer weer" |
  | "Om oor te dink" | "Dink hieroor" |

  Die verduidelikings in die begeleiding is in korter, eenvoudiger sinne herskryf. Die Bybelteks en
  elke aanhaling daaruit is nie aangeraak nie; die toets eis dit steeds.
* Ek het ook 'n fout gevind: die leesplek het elke keer wat die plan oopmaak een vers agteruit gekruip.
  Dit is reggemaak en getoets.

 — 50 van 50 metings slaag

| # | Geval | Uitslag |
|---|---|---|
| 1 | Tuisblad → Bybel → **Begin Dag 1**, voltooi die dag, maak weer oop | Twee tikke tot by Genesis 1. Die toast verskyn, "Dag 1 is klaar. Jou plek is gestoor.", Dag 2 begin nie vanself nie, en die kaart sê daarna **Lees verder · Genesis 2**. Ná 'n herlaai maak dit Genesis 2 oop. |
| 2 | Groot letters op Dag 2 | Drie keer groter (22 → 31px): vers 10 bly bo. Die grootte word onthou. By 320px met 40px letters is daar geen sywaartse rol nie. |
| 3 | Stop by Genesis 3:12 | Die plek word gestoor as Dag 3 · Genesis 3 · vers 12. Die kaart sê "Genesis 3 · vers 12", en sy hervat by vers 11, met vers 12 in sig. |
| 4 | Dubbeltik + verwyder + herlaai | 'n Dubbeltik plus 'n derde vinnige tik merk **een** gedeelte. **Verwyder merkie** op die dagblad haal net daardie merkie af, en dit bly so ná die herlaai. |
| 5 | Swak sein en stoor misluk | Ná 10 sekondes: "Ons kon nie die leesplan laai nie" met **Probeer weer**. Dieselfde geld vir 'n hoofstuk sonder sein. As stoor misluk: **"Ons kon jou plek nie stoor nie"** met **Probeer weer**, en die ou data bly ongeskonde. |
| 6 | 14 dae weg | "Welkom terug. 🌻 / Jy het by Dag 23 opgehou. / Jou plek is gestoor." Dag 100 kon bekyk word, met "Terug na Dag 23" in woorde, en 'n kruisverwysing met **Terug na Markus 10**. Die hervatplek én die Bybel se eie boekmerk het onveranderd gebly. Die foon se terug-knoppie stap terug: Dag 100 → Dag 23 → toe. |
| 7 | Voltooi Dag 7 | Die terugblik op die eerste week maak oop. Dag 8 staan gereed met 4 gedeeltes (Genesis 8, Levitikus 8, Matteus 8, Hebreërs 1). |

Ook gemeet: elke knoppie is minstens 48 × 48, die hoofknoppie is 64px, en daar was geen bladsyfoute nie.

## 3. Luister nou: voor en ná

Die skermkiekies van Luister nou by 390px en 320px is **pixel vir pixel identies** voor en ná. Die
Bybel-knoppie staan op presies dieselfde plek (x 291, y 679, 89 × 34). As 'n stemboodskap speel en
die Bybel oop- en toegemaak word, speel dit steeds. 'n Gepouseerde boodskap bly gepouseer.

**Al die lêers wat verander het:**
* `src/screens/Bybel365.jsx` en `.css`: die planskerm, herskryf.
* `src/screens/Bybel.jsx`: die kaart bo-aan, en "Gaan voort waar jy was" heet nou **My Bybelboekmerk**.
* `src/App.jsx`: die plan maak boaan die Bybel oop, en die foon se terug-knoppie stap binne die plan.
* `src/data/gab.js`: `gabVerse`, wat dieselfde lêers en kas as die Bybel gebruik.
* `src/sw.js`: die plan werk ook sonder internet (SPOEL 28).

Die volgende is nuut: die knoppie in die Bybel se kop, `jaarplan.js`, `jaarplanBerging.js`, `public/b365/`, die bouskrifte
en die toetse. Geen ander skerm is aangeraak nie.

## 4. Bestaande lesers

* Wie al **enigiets** het (een merkie, 'n opsomming, 'n leesplek, of net die merkie "het begin"), bly op
  die oorspronklike rooster. Dit geld ook wanneer die nuwe rooster aangeskakel is. 'n Leesfout of leë
  data tel nooit as "nuut" nie.
* Die merkies word in presies dieselfde vorm geskryf as voorheen ("GEN 1"). 'n Ou weergawe van die app
  lees dit dus steeds.
* Voor die eerste skryf word 'n **rugsteun** van die rou data gemaak (`b365_rugsteun`). Dit word nooit
  oorskryf nie. 'n Stukkende lys word nooit oorskryf nie.
* Getoets: 'n leser halfpad deur Dag 1 sien Genesis 1 ✓, en sy lys is greep vir greep dieselfde. 'n Leser
  op Dag 150 bly op die oorspronklike rooster.
  * Die toets het een egte fout gevang. 'n Leser sonder 'n opsomming op die foon sou op die kaart
    "Begin Dag 1" gesien het. Dit is reggemaak: die kaart sê nou "Lees verder · Waar jy laas was".
* **Terugrol:** draai die commits op die tak terug. Die oorspronklike rooster en die sleutel `b365_gelees`
  is nooit van vorm verander nie, dus werk die ou skerm dadelik weer met almal se vordering.

## 5. Die roosters (volledig in `docs/bybel365-v2-verslag.md`)

| | Kortste dag | Mediaan | Langste | Binne 25% van die gemiddeld |
|---|---|---|---|---|
| Oorspronklik | 484 woorde | 2 196 | 4 586 | 62% |
| Nuwe indeling (konsep) | 1 457 | 2 193 | 3 645 | **91%** |

* Al 31 102 verse word presies een keer gelees: 66 boeke, 1 189 hoofstukke.
* Elke dag het die Ou én die Nuwe Testament. In die oorspronklike rooster het 118 dae geen Nuwe
  Testament gehad nie. Die nuwe rooster verdeel daarvoor NT-hoofstukke by paragrawe.
* Psalm 119 word volgens sy strofes oor vier dae versprei.
* 2 Korintiërs bly voor 1 Korintiërs, met 2 Korintiërs se begin op Dag 257. 2 Tessalonisense bly voor
  1 Tessalonisense. Die jaar eindig met Openbaring 22.
* Die beskermde pare staan op hul dae in **albei** roosters:

  | Dag | Pare |
  |---|---|
  | 14 | Gen 14 + Heb 7 |
  | 16 | Lev 16 + Heb 9 |
  | 58 | Eks 12 + Joh 19:17–42 |
  | 230 | Jes 53 + 1 Pet 2 |
  | 261 | Jer 31 + 2 Kor 3 |

* Die **interne lys van Skrifverbande** (`docs/bybel365-verbande.md`) is uit die app se eie
  kruisverwysings getel. Dit is nie geraai nie: 81 dae in die oorspronklike rooster het 'n kandidaat,
  33 daarvan 'n sterk een. Die nuwe indeling hou elkeen van daardie 33 op een dag. Die oorspronklike
  plan dra geen notas oor sy bedoeling nie, dus is dit "kandidate" en nie die skrywer se besluite nie.
* Die 33 dae buite 25% is meestal Dag 8–27, waar Matteus en Hebreërs albei in die oorspronklike
  rooster loop, en die vasgemaakte beskermde dae. Die kortste is 'n Psalm-dag (Dag 66, 1 457 woorde).
* Die nuwe indeling is **af** op die lewendige app. Om dit as voorskou te sien vir 'n nuwe leser:
  `localStorage.setItem('b365_voorskou','v2')`.

## 6. Die begeleiding vir Dag 1–7

Elke dag het:
* 'n titel;
* **Kyk hiervoor** (een sin);
* **Hoekom lees ons dit saam?** (of **Kyk 'n bietjie nader** op Dag 6, waar daar geen egte verband
  is nie);
* een vraag met 'n antwoord wat net verskyn as sy daarvoor vra;
* **Doen dit vandag**;
* 'n gebed van *Vader… In Jesus se Naam. Amen.*;
* **Help my verstaan** vir die moeilike dele.

Daarby is daar inleidings vir Genesis, Levitikus en Matteus, en die terugblik op week 1.

* Die kerninhoud is 167–191 woorde per dag. Dit is effens bo jou 170. Ek het dit al ingekort, en
  wil liewer hê jy sê waar.
* 'n Toets eis dat **elke Skrifverwysing bestaan en elke aanhaling woord vir woord in die GAB staan**.
  Dit het drie van my eie aanhalings gevang, en hulle is reggemaak.
* Daar is geen persoonlike verhale nie, en niks onder jou naam nie.
* **Gaan asseblief elke vers en elke bewering self na.** Die verbande is getoets dat hulle in die teks
  staan, maar die teologiese oordeel is joune.

## 6b. Laaste verfynings van Fase 1 (31 Desember 2026, middag)

* Die soekveld sê "Soek ’n woord of vers" en pas heel op 320px.
* Die lys sê "Jy is by vers 9", of "Reeds begin" as die presiese vers onbekend is.
* Die terugblik se slotvraag staan sonder die opskrif "Dink hieroor"; daar is nêrens meer 'n
  daaglikse vraag-en-antwoord nie.
* Dag 1–7 en die Levitikus-inleiding herskryf volgens Dewald se opdrag: nuwe titels vir Dag 1 en 5,
  Levitikus 1:4 op Dag 1, Herodes se woorde teenoor die wyse manne se daad op Dag 2, die duiwel wat
  Psalm 91 aanhaal op Dag 4, Henog en die treurendes op Dag 5 sonder 'n gedwonge verband, die
  werklike vuur op Dag 6, en Genesis 7:5 saam met Matteus 7:24 op Dag 7. Matteus 1:21 lui in die
  GAB "verlos", nie "red" nie — die aanhaling volg die GAB.
* "Help my verstaan": 8 vrae (Dag 1: 2, Dag 2: 1, Dag 3: 2, Dag 4: 1, Dag 5: 1, Dag 6: 1, Dag 7: 0).
  Die vorige verslag het verkeerdelik 7 gesê; die dokument tel dit nou self.

## 7. Vergelyking met ander planne

Ek kon nie die openbare bladsye van The Bible Recap, BibleProject, Bible in One Year (Gumbel) of
RealFaith (Driscoll) lees nie. Hierdie omgewing se netwerk blokkeer daardie werwe. Ek gee dus geen
vergelyking wat ek nie kon nagaan nie. As jy die vier domeine in die omgewing toelaat, doen ek dit.

## 8. Besluite wat by jou lê

1. Keur jy week een se teks en die vloei goed?
2. Moet die nuwe indeling vir **nuwe** lesers aangaan wanneer dit lewendig gaan, of wil jy eers die
   hele jaar se indeling hersien? Bestaande lesers bly in elk geval op die oorspronklike rooster.
3. Die plan lees altyd die GAB, ook as iemand in die Bybel 'n Engelse vertaling gekies het. Is dit reg?
4. Die woordtelling van die begeleiding (sien punt 6).
