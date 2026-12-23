'use strict';
// Aan elke skermbeurt is daar iets om weg van die foon te doen.
// [opskrif, opdragklank, illustrasie, saam by die huis, let op, maak dit makliker, bou verder]
const TEMAS = [
 ['Tel saam','Raak een keer aan elke karretjie. Kies dan self hoeveel om te parkeer.'],
 ['Kleure','Pas kleure bymekaar, wys die kleur en gee dit ’n naam.'],
 ['Gesels','Luister, wag en bou ’n woord of twee by wat jou kind sê.'],
 ['Vorms','Kyk na die kante en hoeke. Soek dieselfde vorm in die kamer.'],
 ['Diere','Luister na die leidraad. Kies ’n dier en speel sy geluid na.'],
 ['Op pad','Laat die karretjie ry. Neem beurte en speel verder op die vloer.'],
 ['Stories','Luister sin vir sin en laat jou kind help om die storie te vertel.'],
 ['Gevoelens','Maak gesigte, kies woorde vir gevoelens en oefen hoe om te help.'],
 ['Beweeg','Maak plek op die vloer. Speel saam op ’n manier wat vir julle werk.'],
 ['Dink saam','Soek patrone, pas maats bymekaar en vergelyk groepe.'],
 ['Luister','Luister na die opdrag. Raak aan die prente in die regte volgorde.'],
 ['Bybeltyd','Kort Bybelverhale in ons eie woorde, met ’n vraag en ’n gebed.']
];
const NAME=['rooi kar','blou kar','eend','groen appel','hond','kat','koei','skaap','rooi appel','blou bal','piesang','padda','huis','boom','son','voël'];
const TEL=['nul','een','twee','drie','vier','vyf'];
const GETAL=['','ones','twos','threes','fours','fives'];
const KLEUR=['Rooi','Blou','Geel','Groen','Oranje','Pers'];
const PALET=['#eb363b','#1466df','#ffdc10','#25933a','#ff8724','#9540c4'];
const VORMS=['Sirkel','Vierkant','Driehoek','Reghoek','Ster'];
const SKRIF=['Lukas 15:3–7','Markus 10:13–16','Johannes 6:5–13','Markus 4:35–41','Lukas 10:30–37'];
const DIERE=[4,5,6,7,2];
const OPDRAG=[[10],[3],[14,12],[4,5],[13,15,9]];
const TIPE=['tel','kleur','praat','vorm','dier','kar','storie','gevoel','beweeg','dink','luister','bybel'];
const LESSE=[
 TEL.slice(1).map((n,i)=>[
 ['Een karretjie','Twee karretjies','Drie karretjies','Vier karretjies','Vyf karretjies'][i],'count',0,
 ['Sit twee groot speelgoedkarre neer. Hou jou hand oop en vra “Gee my een kar.” Wag. Ry saam daarmee.',
 'Sit drie groot lepels neer. “Ons is twee. Gee vir ons twee lepels.” Sit een by elke plek en tel weer.',
 'Bou drie parkeerplekke met kussings. Parkeer een kar in elke plek. Vra hoeveel daar altesaam is.',
 'Kies vier sokkies uit die wasgoed. Raak een vir een daaraan. Pak hulle verder uitmekaar en tel weer.',
 'Gee vyf groot blokke vir ’n toring. Tel een keer per blok. Haal een af. Wat het verander?'][i],
 'Kyk of jou kind '+n+' '+(i?'dinge':'ding')+' uit ’n groter groep kan gee, selfs sonder woorde.',
 i?'Gebruik eers net '+TEL[i]+' en skuif elke item sodra julle dit tel.':'Hou een speelding op. Sê “Een” en gee dit aan.',
 i===4?'Vra wie meer het as jy twee en jou kind drie het.':'Voeg een by. Tel stadig saam en sê hoeveel daar nou is.'
 ]),
 KLEUR.map((k,i)=>[k,['red','blue','yellow','green','orange','purple'][i],i,
 ['Sit ’n rooi en ’n blou kledingstuk neer. Wys die rooi een. Ruil die plekke en vra vir die rooi een.',
 'Kies saam iets blou. Soek in ’n ander vertrek iets anders wat ook blou is.',
 'Soek iets geel tussen twee ander kleure. Vergelyk dit met die geel van ’n piesang.',
 'Soek twee groen dinge by die venster of buite. Wat is ligter of donkerder?',
 'Vergelyk ’n oranje voorwerp met iets rooi. Sit al die oranje dinge bymekaar.',
 'Gaan op ’n pers skattejag. Teken ’n pers kol as julle niks pers kry nie.'][i],
 'Let apart op of jou kind '+k.toLowerCase()+' uitwys en of jou kind dit self benoem.',
 'Wys een kleur en sê die naam terwyl julle daaraan raak.','Verander die voorwerp en vra weer vir die kleur. Laat jou kind daarna vir jou ’n kleur kies.']),
 [
 ['Vroem, vroem!','ride',0,'Rol ’n kar na jou kind. Wag. As jy “vroem” of “kar” hoor, antwoord “Ja, die kar ry!” Rol dit weer.','Kyk of ’n klank, woord of gebaar ’n tweede beurt uitlok.','Maak net “vroem” en wag met die kar in jou hand.','Voeg ’n plek by. “Die kar ry huis toe.” Laat jou kind die plek kies.'],
 ['My bal rol','ball',9,'Rol ’n sagte bal na mekaar toe. Sê “My bal” en wag. Antwoord op “bal” met “Die bal rol.”','Kyk of jou kind ’n beurt vra met ’n blik, gebaar of woord.','Hou die bal naby en wag vir ’n teken.','Wissel tussen stadig en vinnig. Gee jou kind die kans om te kies.'],
 ['Ek wil graag…','apple',8,'Hou ’n appel en ’n piesang op. Laat jou kind kies. As jy “apple” hoor, sê “Ja, jy wil die appel hê.”','Let op hoe jou kind ’n keuse aan jou wys.','Wys net een voorwerp. Benoem dit en wag.','Ruil rolle. Laat jou kind jou vra wat jy wil hê.'],
 ['Die voël vlieg','bird',15,'Maak vlerke met jou arms. Sê “Die voël vlieg…” en wag. Volg jou kind se beweging.','Kyk of jou kind ’n aksie by ’n woord voeg.','Flap julle arms saam.','Laat die voël hoog, laag en tot by ’n denkbeeldige nes vlieg.'],
 ['Padda spring','frog',11,'Maak ’n padda met jou hand. Laat hom op, onder en langs ’n kussing spring. Vertel waar hy is.','Laat jou kind die volgende plek wys of sê.','Spring met een vinger op jou knie.','Vra waar die padda wegkruip. Laat jou kind vir jou ’n leidraad gee.']
 ],
 VORMS.map((v,i)=>[v,['circle','square','triangle','rect','star'][i],i,
 ['Trek met jou vinger al om ’n ronde bord. Soek nog iets wat rond is.','Voel langs die vier ewe lang kante van ’n vierkantige lappie. Tel die hoeke.','Teken ’n driehoek met jou vinger in die lug. Tel die drie hoeke saam.','Volg die kante van ’n toe boek. Wys die lang en die kort kante.','Teken ’n ster saam. Laat ’n vinger van een punt na die volgende beweeg.'][i],
 'Kan jou kind die vorm uitken wanneer die grootte of kleur verander?','Trek die buitelyn self en nooi jou kind om saam te voel.','Draai die prent of voorwerp. Soek dieselfde vorm op ’n ander plek.']),
 [
 ['Die hond blaf','wheredog',4,'Maak beurte om soos ’n groot hond en ’n klein hondjie te blaf.','Wag vir ’n geluid of beweging terug.','Maak een sagte woef-geluid.','Maak ’n sin oor waar die hond slaap.'],
 ['Miaau!','cat',5,'Maak asof ’n kat rek en dan onder ’n stoel inkruip. Gebruik jou hand vir die kat.','Kyk of jou kind kan wys waar die kat is.','Beweeg jou vingers soos ’n kat se snor.','Laat jou kind die kat ’n nuwe wegkruipplek gee.'],
 ['Op die plaas','cow',6,'Maak ’n kraal met jou arms. Laat ’n denkbeeldige koei uitkom om te wei.','Koppel jou kind die geluid aan die koei?','Sê “koei” en maak die geluid saam.','Maak beurte om plaasdiere uit te beeld en te raai.'],
 ['Soek die lam','sheep',7,'Steek ’n sagte speelding deels agter ’n kussing weg. Laat jou kind dit soek.','Let op hoe jou kind die wegkruipplek beskryf.','Laat die speelding uitsteek.','Ruil rolle en gebruik “agter”, “onder” en “langs”.'],
 ['By die dam','duck',2,'Waggel soos ’n eend en swem met jou arms. Wie swem saam?','Kyk of jou kind ’n beweging, geluid of woord byvoeg.','Wieg net heen en weer.','Maak ’n storie op oor die eend wat sy maat soek.']
 ],
 [
 ['Ry en stop','stop',0,'Speel verkeerslig. Sê “ry” en “stop” terwyl julle ’n karretjie stoot.','Wag jou kind vir die sein?','Wys met jou hand wanneer om te stop.','Jou kind gee die opdragte en jy reageer.'],
 ['Stadig en vinnig','fast',1,'Stoot ’n kar eers stadig en dan vinniger. Trek die woord “staaadig” uit.','Pas die beweging by die woord?','Wys self albei spoedkeuses.','Laat jou kind kies hoe vinnig elke dier beweeg.'],
 ['Huis toe','home',12,'Maak ’n huis van ’n oop kartondoos. Ry die kar tot in die huis.','Let op of die bestemming duidelik is.','Wys eers na die huis.','Ry eers om die kussing en dan huis toe.'],
 ['By die boom','tree',13,'Maak asof jou arm ’n boom is. Parkeer die kar langs jou hand.','Waar sit jou kind die kar?','Wys die boom met jou ander hand.','Parkeer voor, agter of langs die boom.'],
 ['Om die beurt','share',1,'Stuur ’n kar om die beurt oor ’n denkbeeldige brug tussen julle.','Kyk hoe jou kind ’n nuwe beurt begin.','Gee die kar direk aan en wag.','Benoem die bestuurder en kies elke keer ’n ander bestemming.']
 ],
 [
 ['Die bal rol weg','s10',0,'Rol ’n bal onder ’n stoel. Maak beurte om die hond te wees.','Let op of jou kind ’n leidraad in die prent kry.','Wys net die hond of bal.','Wat sou gebeur as die bal in ’n plas beland?'],
 ['Kat kry ’n maat','s20',1,'Maak twee sitplekke op die vloer. Nooi ’n denkbeeldige maat saam.','Hoe nooi jou kind ’n maat om saam te ry?','Wys die twee katte en maak miaau.','Besluit wie stuur en waar julle gaan stop.'],
 ['Waar is Mamma?','s30',2,'Speel eend en eendjie. Roep sag en laat jou kind terugroep.','Is daar ’n geluid, woord of gevoel by die herontmoeting?','Wys die groot en die klein eend.','Laat die eendjie vertel hoe hy sy mamma gekry het.'],
 ['Die nessie','s40',3,'Vou ’n sagte lap soos ’n nes. Maak ’n voëltjie met jou hand en laat dit in die nes gaan sit.','Kyk watter oplossing jou kind uitdink.','Maak ’n nes met albei hande.','Hoe kan julle die nes teen wind beskerm?'],
 ['Padda se appel','s50',4,'Maak asof ’n groot kussing die appel is. Stoot dit saam.','Laat jou kind die einde kies.','Maak ’n stootbeweging en wag.','Vertel die storie van voor af met ’n ander einde.']
 ],
 [
 ['Ek is bly','happy',0,'Glimlag vir mekaar. Vertel van iets wat jou vandag bly gemaak het.','Watter oomblik onthou jou kind?','Glimlag en wag.','Teken ’n bly gesig en vertel ’n storie daaroor.'],
 ['’n Maatjie is hartseer','sad',1,'Speel dat ’n sagte speelding sy maat mis. Bied aan om naby te sit.','Kyk hoe jou kind troos aanbied.','Sê “Ek is hier.”','Vra of die maat ruimte of geselskap wil hê.'],
 ['Ek voel kwaad','angry',2,'Trek saam ’n kwaai gesig. Ontspan julle skouers. Blaas sag soos op warm sop.','Let op of jou kind die gevoel kan wys.','Doen net een rustige uitasem saam.','Oefen die sin “Ek is kwaad. Help my asseblief.”'],
 ['Ek voel bang','scared',3,'Laat ’n teddie vra dat iemand by hom bly. Laat jou kind kies waar teddie veilig voel.','Let op hoe jou kind hulp vra.','Hou ’n bekende speelding naby.','Wie is ’n grootmens by wie jy veilig voel?'],
 ['Mag ek saamspeel?','kind',4,'Oefen om te vra vir ’n beurt met ’n speelding. Gee ook kans vir “later”.','Hoe vra jou kind vir ’n beurt?','Wys met ’n oop hand.','Ruil rolle. Probeer “ná jou” en “nou jy”.']
 ],
 [
 ['Twee klappe','clap',4,'Klap stadig twee keer. Wag vir ’n antwoord. Tik op julle knieë as dit makliker is.','Let op hoeveel klappe terugkom.','Begin met een klap.','Laat jou kind ’n klappatroon maak en boots dit na.'],
 ['Klein paddas','jump',5,'Maak ruimte op ’n gelyke vloer. Spring saam of laat twee vingers oor ’n tafel spring.','Kies jou kind ’n eie manier om te spring?','Gebruik net jou vingers.','Pas die beweging by “klein” en “groot”.'],
 ['Hoog en laag','arms',6,'Reik na ’n denkbeeldige wolk. Laat die hande stadig soos reën afkom.','Koppel die beweging aan hoog en laag.','Steek een hand op.','Ruil die volgorde en laat jou kind jou lei.'],
 ['Waar is my ore?','ears',7,'Raak aan jou eie ore, jou neus of jou knieë. Gee net een opdrag op ’n slag.','Wys jou kind die liggaamsdeel?','Raak aan jou eie oor en sê “oor”.','Gee twee opdragte. “Eers jou neus, dan jou knie.”'],
 ['Dans en vries','dance',8,'Klap ’n ritme vir ’n kort dansie. As jy ophou, raak julle stil. Dit werk ook sittend.','Let op die verandering van beweeg na stil.','Wieg saam op een plek.','Laat jou kind die ritme kies en stop.']
 ],
 [
 ['Wat kom volgende?','pattern',0,'Pak rooi en blou sokkies om die beurt uit, of klap en tik om die beurt.','Voorspel jou kind die volgende item?','Herhaal net twee bewegings saam.','Laat jou kind ’n eie patroon maak.'],
 ['Die grootste','big',8,'Sit twee verskillende groottes bakkies neer. Wys die grootste en gebruik dit vir speelgoed.','Wys jou kind die groter voorwerp?','Kies twee wat baie verskil.','Pak drie van klein na groot.'],
 ['Die kleinste','small',2,'Kies die kleiner van twee lappe om ’n teddie toe te maak. Ruil die lappe om.','Verander die keuse as die plek verander?','Hou die lappe langs mekaar.','Soek iets wat nóg kleiner is.'],
 ['Waar is meer?','more',8,'Maak ’n groepie van een en ’n groepie van drie sokkies. Sit hulle in pare en kyk waar bly iets oor.','Let op of jou kind meer kan wys.','Gebruik een teenoor twee.','Maak die twee groepe ewe groot.'],
 ['Kry die paar','match',5,'Soek ’n paar sokkies in die wasgoed. Laat jou kind die ander sokkie vind.','Kan jou kind twee sokkies kry wat bymekaar pas?','Hou net een paar en een ander sokkie oor.','Sorteer eers al die sokkies en dan al die hemde.']
 ],
 [
 ['Soek die vrug','l1',10,'Vra vir een bekende voorwerp uit twee. Wag voordat jy self wys.','Volg jou kind een opdrag?','Wys die voorwerp en benoem dit.','Gee jou kind ’n beurt om jou iets te laat haal.'],
 ['Die groen appel','l2',3,'Vra vir die groot lepel of die klein lepel. Verander net een beskrywing.','Kyk of die beskrywende woord help kies.','Wys eers die verskil.','Kies iets op grond van twee eienskappe.'],
 ['Son en huis','l3',14,'Sê “Steek jou hand op en raak dan aan jou kop.” Wag rustig.','Let op die volgorde van die twee aksies.','Gee een deel op ’n slag.','Ruil die volgorde om.'],
 ['Hond en kat','l4',4,'Laat jou kind soos ’n hond blaf en dan soos ’n kat miaau. Maak beurte.','Kyk hoe die twee dele bymekaar kom.','Doen die eerste geluid saam.','Laat jou kind twee ander diere kies.'],
 ['Drie opdragte','l5',13,'Pak ’n lap, beker en lepel uit. Raak in dié volgorde daaraan. Probeer eers met twee.','Watter deel onthou julle sonder ekstra hulp?','Begin met een voorwerp.','Laat jou kind besluit wat eerste en laaste kom.']
 ],
 [
 ['Die verlore skapie','b10',0,'Soek saam ’n sagte speelding. Dra dit versigtig terug.','Hoe wys jou kind dat die skapie kosbaar is?','Wys die skapie in die prent.','Vader, dankie dat U my liefhet. Amen.'],
 ['Jesus en die kinders','b20',1,'Maak ’n plekkie langs jou oop. Nooi iemand om by jou te sit.','Wat doen julle om iemand welkom te laat voel?','Waai vir die kinders op die prent.','Vader, dankie dat ek na Jesus toe mag kom. Amen.'],
 ['Kos vir almal','b30',2,'Sit denkbeeldige brood in elke maat se hande. Dank die Here saam vir kos.','Hoe deel jou kind iets met jou?','Hou jou hande soos ’n mandjie.','Vader, dankie vir ons kos. Help ons om te deel. Amen.'],
 ['Die storm word stil','b40',3,'Maak golwe met ’n lap. Laat die lap stadig stil word.','Wie kan julle nader roep as julle bang voel?','Maak net sagte windgeluide saam.','Vader, bly asseblief naby my wanneer ek bang is. Amen.'],
 ['Die goeie Samaritaan','b50',4,'Versorg ’n sagte speelding. Vra waarvoor hy hulp nodig het.','Wat kies julle om vir iemand te doen?','Bied aan om langs die maat te sit.','Vader, help my om raak te sien wie my nodig het. Amen.']
 ]
];

