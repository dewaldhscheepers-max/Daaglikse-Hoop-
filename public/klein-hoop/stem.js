// Tekste en mondbewegings teen 25 rame per sekonde.
const STEM = {
 "hello": [
  "Hallo! Ek is juffrou Mia. Kom ons speel saam!",
  "017db989aba988751000000000017628bee77873236aa988888888999875300000000000037767aaaeffc229cddca8aefebeffeeeeda987530000"
 ],
 "together": [
  "Kry ’n grootmens om saam met jou te speel.",
  "0149befeca8630199445599bcdec3138999887779ec415899aeebdfeb9996129bb951399cffc2168aaaa986410000"
 ],
 "count": [
  "Kom ons tel. Raak aan elke prentjie.",
  "004ab99aaa9deb32dfffddca7410000000000367aefe8124a963019efd9202851146765551003443210000"
 ],
 "n1": [
  "Een.",
  "0147aeffeb7655444320000"
 ],
 "n2": [
  "Twee.",
  "00366befffecb98654310000"
 ],
 "n3": [
  "Drie.",
  "0036dbefdcb976543310000"
 ],
 "n4": [
  "Vier.",
  "00017effec987788632100000"
 ],
 "n5": [
  "Vyf.",
  "000112aeffeb87533110000000000"
 ],
 "give1": [
  "Kies een.",
  "004aeeedaaa962000000017dfffb7655420000"
 ],
 "give2": [
  "Kies twee.",
  "014beedca9973000000001798bdffffdc9520000"
 ],
 "give3": [
  "Kies drie.",
  "0135aefec89a97410000003ccaeffda854330000"
 ],
 "give4": [
  "Kies vier.",
  "014aefeda888851000012336dffea8777862100000"
 ],
 "give5": [
  "Kies vyf.",
  "015beecb977776310002224dffeb87531101100000"
 ],
 "howmany": [
  "Hoeveel is daar altesaam?",
  "01599984338dec845987635dffffeb9612deb415a978a8adddec953211100000"
 ],
 "red": [
  "Wys vir my rooi.",
  "00346cffd987ab639a88aeedb952000003689beffdcb8542100000"
 ],
 "blue": [
  "Wys vir my blou.",
  "0149efeba9799328ba9aefda86420000146cedfedcba965300000"
 ],
 "yellow": [
  "Waar is geel?",
  "00357cfffffedc730004acb97ab930000233367899986543100000"
 ],
 "green": [
  "Waar is groen?",
  "0024aefffffdb8541018a9756762000001247978865543210000"
 ],
 "orange": [
  "Wys vir my oranje.",
  "00358efec97ab428a99aceda76410000002adfeadffc977778642200000"
 ],
 "purple": [
  "Wys vir my pers.",
  "01357effd979a45b99abeda85300000002bfec976456775310000"
 ],
 "circle": [
  "Kry die sirkel.",
  "018ddffcb986322455bba974100159dedfec94117a9755310000"
 ],
 "square": [
  "Kry die vierkant.",
  "015defffeda8754339ddb8322239a9acd83019ee965521220000"
 ],
 "triangle": [
  "Waar is die driehoek?",
  "002347cfffffeb861016987885129a8433586998855664101310000"
 ],
 "rect": [
  "Waar is die reghoek?",
  "00346bfffffeb861015aa778826aaa867aba654347884103310000"
 ],
 "star": [
  "Wys vir my die ster.",
  "0136effdbacb79ca9aefca97620000238a88bddb47eeca98532100000"
 ],
 "again": [
  "Kom ons probeer weer saam.",
  "019efca987414ab999ed3178b84157beeca64479efd9abccdebba665410000"
 ],
 "yes": [
  "Ja, dis die een!",
  "00002348beffffcceecb963016acb8d827cbcdddc96554300000"
 ],
 "turn": [
  "Nou is dit jou beurt.",
  "015aefebbaab922bffe71000001469dddec830145688641001100000"
 ],
 "away": [
  "Nou kan julle verder speel sonder die foon.",
  "016bfffeb6104deb99acaba62113dfffd969c88abb71179bccb9630000148a9bbbbabcd9858a7200037997544310000"
 ],
 "bye": [
  "Dankie dat jy saamgespeel het. Totsiens!",
  "02afffda339a8dea21798baaeeea743469a7249aa76876100000000000000000003ceec4dffefeeeeeedbdca7410000"
 ],
 "ride": [
  "Vroem, vroem! Die kar ry.",
  "014558aceeddca8510000155369cffeeca8630000000000296119efffda9adca987520000"
 ],
 "mycar": [
  "Dis my karretjie! Waarheen ry ons?",
  "018c9869cffec7118efebbb7202466542000000001459eefffea99bbaa979cb9744544432213677641000"
 ],
 "ball": [
  "My bal rol. Rol hom terug!",
  "017cdb538effedbba98bcccb975300000000000000039dffffdceea994019acb7422222100000"
 ],
 "apple": [
  "Ek wil graag ’n appel hê.",
  "02bea2228dfd7565578adefffffe8216ba3ada200018ddcaaa988776520000"
 ],
 "bird": [
  "Kyk! Die voëltjie vlieg hoog.",
  "017effb4013200000000000289533379beffb31488433348bb75431478adfecb8444554310000"
 ],
 "frog": [
  "Die padda spring. Spring jy ook?",
  "017a71003dfeb9cdda8aa9217ceda9875300000000027ba27efecddbabdfeca4158cda630001330000"
 ],
 "pet": [
  "Hoe maak ’n hond?",
  "019dffffddcbaceedeefe9200202addb7567bdedccb875100131000"
 ],
 "cat": [
  "Waar is die kat?",
  "003435dfeeeeeffffffec8537987acb92166200038a7410000010000"
 ],
 "cow": [
  "Wie sê moe?",
  "00346acddeeec9cccabeffffffedcabbaaaaccccba87755320000"
 ],
 "sheep": [
  "Waar kruip die lammetjie weg?",
  "00359efefffffec830157acc9100038ab98779abaaaaaa9a93003674278975443333310000"
 ],
 "duck": [
  "Wie swem op die dam? Kwaak, kwaak!",
  "01567ceec8abaa8adb9a9872001587549aa98666530000000000029effffd8100000000002bdefffc5100120000"
 ],
 "stop": [
  "Die kar ry. En nou... stop!",
  "01793004dfffeba866addcba8410000000002cedbcdcbceeffdca6100000000379974cfed810000"
 ],
 "fast": [
  "Ry eers stadig. Nou ’n bietjie vinniger!",
  "017acfedcba9741027adec88bdd93aeffffffb5786333321000000147acdddbbde73ad7103895102becabb7433565442210000"
 ],
 "home": [
  "Ry met die kar huis toe.",
  "016789dedcccbcdeda6ba30016dfffffdc98769ddca9deea1039aa9765310000"
 ],
 "tree": [
  "Ry tot by die boom.",
  "016779defffffc6102beec40019ddddcb959a963327bcddeca977665530000"
 ],
 "share": [
  "My beurt. Nou is dit jou beurt!",
  "01467cfecbbaa830179bcca975310000000000000268dffefedba827b811367aeffea529eeec9764200000"
 ],
 "happy": [
  "Wys my hoe lyk jy as jy bly is.",
  "0145beedcca89757abbba8410000000017cfeffffec71017ddb987a9898bcb8512addeffffca986446643368acb830000"
 ],
 "sad": [
  "Hoe kan ons ’n maatjie troos?",
  "017cdc4014bed9766899998975268aa98aeffffe710037740002bbaabec853258bda841000"
 ],
 "angry": [
  "Ek is kwaad. Ek haal stadig asem.",
  "0189731278984116dfffeeba8641000000000000019deb21349efdeeb79aa33dffdeec8aec54302beeddda7bbb898654300000"
 ],
 "scared": [
  "Ek is bang. Bly asseblief by my.",
  "02cec6201698bb85334dffeb77765420000000000014beedcba987ad9798786435588520002dfda9877bdb9875420000"
 ],
 "kind": [
  "Mag ek ook saam speel?",
  "016aefe645216dc7100115bded92038cccefeeedbaacda61189acbba86300000"
 ],
 "clap": [
  "Klap jou hande twee keer.",
  "018eeffd300016aeefdddaaed99aaaa9aa610002aa9bcdec8100003678aca987653200000"
 ],
 "jump": [
  "Spring soos ’n paddatjie!",
  "0159b973002cceebbbbbbbcefd89ad821395100002dfd859dda61000014654320000"
 ],
 "arms": [
  "Steek jou arms hoog in die lug!",
  "016ab939efe91017bca514dfea9cedaed887678adffe95433222117aaaa9988877532211000000"
 ],
 "ears": [
  "Raak aan jou ore.",
  "016989adfffffc510214dc9aaaaabb8641001689dedddc8788763210000"
 ],
 "dance": [
  "Dans ’n bietjie. En... staan stil!",
  "018efffeffeca8884269742884001366541000000000002accdeddb8300001479812dfedcbaa99957cdcba830000"
 ],
 "pattern": [
  "Wat kom volgende?",
  "015658ee8410003cfdabc9211129efedcb9555798776676543200000"
 ],
 "big": [
  "Wys vir my die grootste een.",
  "01457effebdd83cecccddccca851000018c834666bdeffc38db23a94369976655310000"
 ],
 "small": [
  "Wys vir my die kleinste een.",
  "01456effdb9a727dadffdbaa8620000016b6102adefdcdedaaa43982146898655420000"
 ],
 "more": [
  "Waar is daar meer?",
  "003445dfffddcca741149c966634dfedddb66899aaa988765421100000"
 ],
 "match": [
  "Watter twee pas bymekaar?",
  "0025dfe92002cdb63000499bedca4002dd9577437b9777741017efecba8531100000"
 ],
 "s10": [
  "’n Blou bal rol weg.",
  "018db5118bbeffffea722adeeffedca998568bcccca8538cc9655433210000"
 ],
 "s11": [
  "Wag, Bal! Die hondjie hardloop agterna.",
  "018efe74425becefffdd96531000000000168987689873126ab978cea5569a6115a82200354455555543200000"
 ],
 "s12": [
  "Die bal lê onder die boom. Wie kry hom eerste?",
  "017db4102dffebabbcddcdddb527cceedc78a954359b86444320000001466db4017cffeeffdb5129dfd87778236531000"
 ],
 "s20": [
  "Kat sit in die rooi kar.",
  "004dfe91000001100000049cedbed301229deeeedb8889efec710049baa9753210000"
 ],
 "s21": [
  "Sy hoor iets. Miaau! Nog ’n kat!",
  "0024578765556adc855653001454310000000023457888aefffffeedba720000004aed53861028eec4000000000"
 ],
 "s22": [
  "Is daar plek vir twee? Wat dink jy?",
  "018dc83dfea30017bed611224a83000176addddffdb510000000000000034449efe61019ba842269bdddb974210000"
 ],
 "s30": [
  "’n Eendjie soek sy mamma.",
  "02ae81018dffec4136deddc9630014adefea8117bb9dddeedddbaacb97520000"
 ],
 "s31": [
  "Hy hoor iets by die dam. Kwaak, kwaak!",
  "0027bcb9766668bba87654213212674442168765432100000000000268aeffe610100000000158cffffe710000000"
 ],
 "s32": [
  "Daar is sy! Hoe voel die eendjie nou?",
  "0244229effffffffdbbcc78dec979ccb97643200000000000001488621016abba889510489975100157889a987643200000"
 ],
 "s40": [
  "’n Voëltjie bou ’n nessie.",
  "017632235beeeed810038dea645dffffdcb9316aaa99888755788654210000"
 ],
 "s41": [
  "Die wind waai sy takkie weg.",
  "015ab95435dfcb8510000000000024beffffeda78a9677510018c610257755aa75421100000"
 ],
 "s42": [
  "Wat kan ons hom gee om sy nes klaar te bou?",
  "00336efe72215dfea35ceeca8abba7554349cbbba74100000002adedcc9cbccbbbbba99ab7100003acdffffea520189559a865420000"
 ],
 "s50": [
  "Padda sien ’n groot groen appel.",
  "02bffeacfffeb730000029ab8abbca6544489aacdea30112469aaccca98613ceee7118ba96420000"
 ],
 "s51": [
  "Hy stoot en hy stoot. Die appel rol!",
  "016985666521368aed4001236788756666313568bc830000000000015653aefd216acbb878beffffedc96420000"
 ],
 "s52": [
  "Waarheen rol hy? Vertel jy die res.",
  "0023336cfffffeab999999679aa9865579876642000000000002ad5117efeb9ababceededb55bdca8789a985446654300000"
 ],
 "b10": [
  "’n Herder mis een van sy skape.",
  "019eea867aeffea7449a962000001469cdeeccdb820038acba972149a97767677513aeec7114752000000"
 ],
 "b11": [
  "Hy soek tot hy die skapie kry.",
  "0028efc97888889dfd401310000000002befe910102cd9998996119effc413851015a9a99754200000"
 ],
 "b12": [
  "Hy dra hom huis toe. Wie kan ons vandag help?",
  "0016acca6438a99cefffffdcccaaa989bba889996136653100000000000000003447a8104ab865689a9669737a99848dffe8435aefffc83000100000"
 ],
 "b20": [
  "Mense bring hulle kinders na Jesus toe.",
  "017abbbcdedddaefd859aceeeeffcde910003adddeddefd86786579ceda85469aaadb9988cca613776410000"
 ],
 "b21": [
  "Jesus sê die kinders mag na Hom toe kom.",
  "00358cee999a98beb99aaa97410000000018da2018db7679a96565467beeb732357befffffeb77426b71039dba7655310000"
 ],
 "b22": [
  "Hy seën hulle. Wie kan jy vandag welkom laat voel?",
  "0038bca64577889bcdedccb9887778631000000000000146bfe614bd87ab76aefffec7213cfedb76cffea52236adffd614abaa99ba5101002676654300000"
 ],
 "b30": [
  "’n Seun het vyf broodjies en twee vissies.",
  "015aaefdccbefeffdbbbba8322213dfed6113449bcdfc41278779951000000017eedc628a9cdcba51026eecca66535677410000"
 ],
 "b31": [
  "Jesus dank God en deel die kos uit.",
  "0148befeaaabca796116effb64132222acc910000000000002bb9aba738cfeffeda6b81015debbb87deb85100000000"
 ],
 "b32": [
  "Almal eet genoeg. Wat kan ons deel?",
  "02cfffeda67efffc51038bdb201127998777653123210000000000001348efb3004ce97537abbaa8676412679975443200000"
 ],
 "b40": [
  "Die wind waai. Die golwe spat oor die boot.",
  "0159a85446dfeb9614656cfedba98763000000002a96767effe97dd899871001aefe61002138dec768a72159bca720000100000"
 ],
 "b41": [
  "Jesus praat met die wind en die water. Alles raak stil.",
  "0148cec767865410028aabefffffb2146988ba74448ed965413315988889a8534bffeb611566520000000000002dfeaaab988688addc711456328bdc975300000"
 ],
 "b42": [
  "Wie help jou wanneer jy bang is?",
  "00357dfc99abeffe9216acdeeedca730000000015cedabcb98657bedcb747dfd9666664333454210000"
 ],
 "b50": [
  "’n Man lê seer langs die pad.",
  "003acdcbbcefffffc99bcc97569a9876bcefdb98abca856733871018b520000"
 ],
 "b51": [
  "’n Samaritaan stop om hom te help.",
  "00498898aed88dd9972002affffe8555687416cd8100000000000028db89cca88527deedefffdb6100100000"
 ],
 "b52": [
  "Hy versorg die man. Hoe kan ons vir iemand sorg?",
  "017efea315a979aa89befffc963018ba97899866543000000000003bfd4018ed86427dec8774376448ccbcefd983003688cecbbba632122110000000"
 ],
 "l1": [
  "Waar is die piesang?",
  "002336beffffffedb765159996445414a910002adb8677767beda532210000"
 ],
 "l2": [
  "Kies die groen appel.",
  "017effeb66777415bda54567bdec755310002bfffa20015ccb9654310000"
 ],
 "l3": [
  "Raak aan die son en dan aan die huis.",
  "001778beffffe710214aeec9778bcc856667acdeec8777641000000038aaa988befd9848eeb99999886558aa9753233333332100000"
 ],
 "l4": [
  "Kies die hond en dan die kat.",
  "004ceec865664104bca88aefeeeca764100000000014bca9987dffe9777788410002aeffb3000000000000"
 ],
 "l5": [
  "Eers die boom, dan die voël en dan die bal.",
  "016aeec65411675348acedccdb8400000000002acb98745322348bbbbbccb93000000018effffdeffffedea314cc9753200000"
 ],
 "hush": [
  "Luister mooi.",
  "01479abeffdc87765119effc99baaaacdccca8765410000"
 ],
 "find": [
  "Kyk mooi. Watter een pas?",
  "003bed813aeedb98642000000017ec35dabcdb302dfd535555520000"
 ],
 "tell": [
  "Wat gebeur op die prentjie?",
  "0149efe611237c83015beeeeefffc974102bea1018c710029bbcdcba87300135543200000"
 ],
 "try": [
  "Wys my hoe jy dit doen.",
  "003557cffffeb666537acffeecca400000000379acdddcdffeda65bc8200003899887665420000"
 ],
 "c1": [
  "Rooi.",
  "018dbbdfffeeeeddddddcba851000"
 ],
 "c2": [
  "Blou.",
  "02adeefffffedcddcbbaa9720000"
 ],
 "c3": [
  "Geel.",
  "011128bcdefffdddddcccbba841000"
 ],
 "c4": [
  "Groen.",
  "003334336decefeeffeeeeeedc930000"
 ],
 "c5": [
  "Oranje.",
  "0159aa976569dffffedeca666555ab997510000"
 ],
 "c6": [
  "Pers.",
  "018deefffeeeefda998545567975410000"
 ],
 "v1": [
  "’n Sirkel.",
  "0036ceed8acdcccbbeffca610018deedddddca510000"
 ],
 "v2": [
  "’n Vierkant.",
  "019b941111124dfccdedca51004dffecccba71000"
 ],
 "v3": [
  "’n Driehoek.",
  "018defc6320016dfdbcffdccbbbba8bddc71001320000"
 ],
 "v4": [
  "’n Reghoek.",
  "019deeeb9989adffffc74554544338bbcca40001310000"
 ],
 "v5": [
  "’n Ster.",
  "02beeabccccb512cfffedccba98756655410000"
 ],
 "a1": [
  "Die hond blaf. Woef, woef!",
  "0149aba9abc941100168aa632222210000015effeb42222221249efe94222100000"
 ],
 "a2": [
  "Die kat sê miaau!",
  "018c610018ee71038aa8dfedb9410000028abaabbcfffeeeeda976530000"
 ],
 "a3": [
  "Die koei sê moe!",
  "0179510005dffffc99888beedb941000000168abcddddccccccbb9520000"
 ],
 "a4": [
  "Die skapie blêr. Mê, mê!",
  "016999b8215de9102bca537cbbbbaac952000015abbbcdeeffffedeebaabcdca40000"
 ],
 "a5": [
  "Die eend swem in die dam.",
  "018b7102adefeec92001157898bceffffeb428bedccb646cccb8655420000"
 ],
 "ones": [
  "Een karretjie.",
  "018dffffecb976520004beecaa961000012565420000"
 ],
 "twos": [
  "Twee karretjies.",
  "016bdfffffedb96300016decaaa7200102577533445410000"
 ],
 "threes": [
  "Drie karretjies.",
  "017eedffffec8300019dddbbb8310002477544455420000"
 ],
 "fours": [
  "Vier karretjies.",
  "00113cfffffdccc9641002addccb951010025754345410000"
 ],
 "fives": [
  "Vyf karretjies.",
  "001224dffffc7422320015bccaa841000146664233444300000"
 ],
 "which": [
  "Watter kleur is dit?",
  "01aefffd8215cfea2018cdcccccddccc92015decbddb93019b96100000000000"
 ],
 "right": [
  "Kom ons kyk saam.",
  "004bfffeeedc8217bcccbb712cffea5115accabddcbba988876300000"
 ],
 "story": [
  "Kom luister na ’n storie.",
  "0039dcbbabceffdbacb627ddabbcefffeedbabbbb825a99999996655675200000"
 ],
 "hear": [
  "Kies ’n prentjie.",
  "0039eecceffdb5102de8102abdcccca610029eddca87410000"
 ],
 "pair": [
  "Kies dieselfde kleur.",
  "0028cdacedba610016bcdfeecefffdca732118c61027a9998888888655410000"
 ],
 "listen": [
  "Luister. Wat hoor jy?",
  "016aeffeccdd812acca765300000002bfd513cefeeaaaacbcbba7510000"
 ],
 "wheredog": [
  "Waar is die hondjie?",
  "0025aeffffeb83018eebbcba61018ccba99bbbb72002677765310000"
 ],
 "move": [
  "Kom ons beweeg saam!",
  "003befffedddc7216bddecd812bec869aaceec8449dedbcdcccccbb99876300000"
 ]
};
