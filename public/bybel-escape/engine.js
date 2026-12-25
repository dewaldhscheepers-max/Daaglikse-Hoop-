/* Die Groot Ontsnapping — original, fictional Biblical-inspired escape rooms.
   All clues are self-contained. No factual Bible knowledge or typing required. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EscapeEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const opt = (id,label,icon) => ({id,label,icon});
  const symbols = {
    water:opt('water','Water','💧'), leaf:opt('leaf','Blaar','🌿'), paw:opt('paw','Pootspoor','🐾'), sun:opt('sun','Son','☀️'),
    moon:opt('moon','Maan','🌙'), star:opt('star','Ster','⭐'), cup:opt('cup','Beker','🏺'), wheat:opt('wheat','Koring','🌾'),
    bread:opt('bread','Brood','🍞'), lamp:opt('lamp','Lamp','🪔'), key:opt('key','Sleutel','🗝️'), bird:opt('bird','Duif','🕊️'),
    stone:opt('stone','Klip','🪨'), crown:opt('crown','Kroon','👑'), feather:opt('feather','Veer','🪶'),
    scroll:opt('scroll','Boekrol','📜'), fish:opt('fish','Vis','🐟'), lotus:opt('lotus','Lotus','🪷'),
    gate:opt('gate','Hek','🚪'), shield:opt('shield','Skild','🛡️'), tree:opt('tree','Boom','🌳'), house:opt('house','Huis','🏠'), eye:opt('eye','Oog','👁️')
  };
  const numbers = [1,2,3,4,5,6].map(x=>opt(String(x),String(x),String(x)));
  const rowNames=['Bo','Middel','Onder'], colNames=['links','middel','regs'];
  const cells=Array.from({length:9},(_,i)=>opt(String(i+1),rowNames[Math.floor(i/3)]+' '+colNames[i%3], '◆'));
  function order(title,instruction,ids,solution,hint,explanation){
    return {type:'order',title,instruction,options:ids.map(x=>symbols[x]),length:solution.length,solution,hint,explanation};
  }
  function combo(title,instruction,options,solution,hint,explanation){
    return {type:'combo',title,instruction,options,length:solution.length,solution,hint,explanation};
  }
  function pattern(title,instruction,solution,hint,explanation){
    return {type:'pattern',title,instruction,options:cells.map(x=>({...x})),size:3,length:solution.length,solution,hint,explanation};
  }
  const reward=(name,icon)=>({name,icon});
  const rooms=[
    {
      id:'leeukuil',name:'Die Leeukuil',subtitle:'Die eerste lig',icon:'🦁',artifact:reward('Klip van vertroue','🪨'),
      verse:'Daniël 6',intro:'Jy ontdek ’n stil grot met ou tekens op die mure. ’n Verseëlde gang lei na die eerste deel van die Boek van Hoop. Soek die leidrade en maak die gang oop.',
      complete:'Die klipgang is oop! Jy het die Klip van Vertroue gevind. Onthou: die verhaal van Daniël herinner ons om op God te vertrou.',
      objects:[
        {id:'tafel',name:'Gekerfde kliptafel',icon:'🪨',x:52,y:41,
         description:'Drie tekens is in die kliptafel gekerf. ’n Ry knoppies wag onder die inskripsie.',
         clue:'Lees die inskripsie: “Water kom eerste. Daarna groei die blaar. Laaste kom die dier se pootspoor.”',
         puzzle:order('Die drie tekens','Tik die tekens in dieselfde volgorde as die inskripsie.',['paw','sun','water','leaf'],['water','leaf','paw'],'Begin by wat die plant nodig het om te groei.','Die water kom eerste, die blaar tweede en die pootspoor laaste.'),
         reward:reward('Kruiksleutel','🗝️')},
        {id:'kruike',name:'Verborge boekrol',icon:'📜',x:21,y:62,
         description:'Die sleutel maak die klein rolhouer oop. Drie groepe merke op die boekrol gee jou die kode.',
         clue:'Van links na regs: die eerste groep het 2 merke, die tweede het 4, die derde het 1.',
         puzzle:combo('Die rol se kode','Stel die drie syfers van links na regs volgens die merke.',numbers,['2','4','1'],'Tel elke groep se merke, van links na regs.','Twee, vier, een maak die houer oop.'),
         reward:reward('Klipteël','🧩')},
        {id:'deur',name:'Verseëlde klipdeur',icon:'🚪',x:81,y:44,
         description:'Die klipteël pas in die middel van ’n deur met nege beweegbare blokkies.',
         clue:'Die tekening wys ’n ligstraal van die boonste linkerhoek, deur die middelste blokkie, na die onderste regterhoek.',
         puzzle:pattern('Die ligstraal','Kies die 3 blokkies op die ligstraal.',['1','5','9'],'Begin bo links en beweeg skuins af na regs.','Die drie blokkies lê op dieselfde skuins lyn.'),
         reward:reward('Klip van vertroue','🪨')}
      ]
    },
    {
      id:'josef',name:'Josef se Gevangenis',subtitle:'Die droomrol',icon:'📜',artifact:reward('Rol van hoop','📜'),
      verse:'Genesis 40–41',intro:'In ’n ou gevangeniskamer ontdek jy die tekens van ’n onbekende wag. Hy het ’n boekrol weggesteek agter drie slimmighede. Vind die rol.',
      complete:'Die rol is bevry! Josef se verhaal herinner ons dat daar, selfs in moeilike omstandighede, hoop kan wees.',
      objects:[
        {id:'mandjie',name:'Wag se boekrol',icon:'📜',x:49,y:64,
         description:'Op die houttafel lê ’n boekrol met vier simbole.',
         clue:'Die wag se nota lui: “Ek het eers koring gemaal, toe brood gebak en laaste uit my beker gedrink.”',
         puzzle:order('Die ete-tekens','Rangskik die drie tekens in die volgorde van die wag se ete.',['bread','cup','wheat','fish'],['wheat','bread','cup'],'Wat kom voor die brood? Kyk weer na die nota.','Koring, brood en dan die beker is die volgorde.'),
         reward:reward('Houtpen','🪵')},
        {id:'tralies',name:'Venster met tralies',icon:'🪟',x:24,y:24,
         description:'Die houtpen lig ’n geheime paneel onder die venster oop. Nege luike wys die wag se patroon.',
         clue:'“Maak die vier hoekluike oop. Laat al die ander luike toe.”',
         puzzle:pattern('Die vier hoekluike','Tik net die vier hoeke van die paneel.',['1','3','7','9'],'Een hoek links en een regs, bo én onder.','Al vier hoeke is gekies; die middel en rande bly toe.'),
         reward:reward('Wag se merk','🔖')},
        {id:'kis',name:'Die traliehek',icon:'🚪',x:87,y:43,
         description:'Die wag se merk pas by die traliehek se slot met drie simbole.',
         clue:'Op die merk staan: “Die maan waak wanneer die son sak. Die sterre verskyn ná die maan. Die son keer terug wanneer die nag verby is.”',
         puzzle:combo('Die nag se slot','Kies die drie tekens: begin by die maan, volg die nota, eindig met die dag.',[symbols.star,symbols.sun,symbols.moon,symbols.lamp,symbols.bird],['moon','star','sun'],'Die laaste teken is die begin van die nuwe dag.','Maan, ster en son voltooi die nag se reis.'),
         reward:reward('Rol van hoop','📜')}
      ]
    },
    {
      id:'jerigo',name:'Die Hek van Jerigo',subtitle:'Die geheime paadjie',icon:'🏰',artifact:reward('Seël van moed','🛡️'),
      verse:'Josua 6',intro:'Buite die ou stadsmuur lê ’n vergete wagkamer. Jy is op soek na ’n argiefseël. Volg die kaart en ontsluit die klein hek.',
      complete:'Die geheime argief is oop. Jy het die Seël van Moed gevind. Die verhaal van Jerigo wys na vertroue en gehoorsaamheid.',
      objects:[
        {id:'kaart',name:'Ou stadskaart',icon:'🗺️',x:21,y:72,
         description:'Die kaart het vier landmerke en ’n boodskap oor die veilige paadjie.',
         clue:'“Begin by die boom. Loop dan na die huis. Gaan langs die put (water) verby. Eindig by die hek.”',
         puzzle:order('Die wag se paadjie','Volg die vier landmerke in die kaart se volgorde.',['gate','water','house','tree','stone'],['tree','house','water','gate'],'Die boom is jou vertrekpunt en die hek is jou eindpunt.','Boom, huis, water en hek is die pad.'),
         reward:reward('Koperwysers','🧭')},
        {id:'paneel',name:'Mosaïekvloer',icon:'🔷',x:57,y:75,
         description:'Die koperwysers onthul ’n verborge patroon van teëls in die mosaïekvloer.',
         clue:'Die vyf klippe vorm ’n plus-teken: een in die middel, met een direk bo, onder, links en regs daarvan.',
         puzzle:pattern('Die kruisende paadjies','Kies die vyf klippe wat die plus-teken maak.',['2','4','5','6','8'],'Moenie die vier hoeke raak nie.','Die middel en die vier aangrensende klippe vorm die patroon.'),
         reward:reward('Hekplaat','🔩')},
        {id:'stadshek',name:'Klein stadshek',icon:'🚪',x:87,y:44,
         description:'Die hekplaat pas in ’n vier-syfer-slot. ’n Nota gee reëls vir die kode.',
         clue:'“Die eerste getal is 2. Die tweede is dubbel die eerste. Die derde is een minder as die tweede. Die laaste is dieselfde as die eerste.”',
         puzzle:combo('Die hekkode','Stel die vier syfers in volgens die reëls op die nota.',numbers,['2','4','3','2'],'Verdubbel 2 om die tweede syfer te kry. Die laaste herhaal die eerste.','Twee, vier, drie, twee is die enigste kode wat aan die reëls voldoen.'),
         reward:reward('Seël van moed','🛡️')}
      ]
    },
    {
      id:'egipte',name:'Die Egiptiese Paleis',subtitle:'Die goue argief',icon:'🏺',artifact:reward('Veer van wysheid','🪶'),
      verse:'Genesis 41',intro:'In ’n rustige paleisvertrek is ’n argiefkis met ’n stuk van die Boek van Hoop. ’n Ou skrifgeleerde het drie raaisels gelos om dit te beskerm.',
      complete:'Die argiefkis is oop. Die Veer van Wysheid herinner ons aan Josef se wysheid in die paleis.',
      objects:[
        {id:'papirus',name:'Papirus op die tafel',icon:'📜',x:52,y:62,
         description:'Vier goue tekens is op die papirus geteken, maar die volgorde is versteek in ’n kort raaisel.',
         clue:'“Die lotus kom voor die vis. Die vis staan tussen die lotus en die son. Die veer kom ná die son.”',
         puzzle:order('Die vier goue tekens','Rangskik die simbole sodat al drie leidrade waar is.',['sun','feather','fish','lotus','eye'],['lotus','fish','sun','feather'],'Begin met die lotus. Die veer is laaste.','Lotus, vis, son, veer voldoen aan al die reëls.'),
         reward:reward('Goue pennetjie','📍')},
        {id:'vloer',name:'Versierde vloerteëls',icon:'🔷',x:73,y:75,
         description:'Die goue pennetjie onthul ’n aantekening oor vier spesiale vloerteëls.',
         clue:'“Lig die drie teëls in die boonste ry. Lig daarna ook die middelste teël direk onder hulle.”',
         puzzle:pattern('Die goue T','Kies die vier teëls in die voorgeskrewe patroon.',['1','2','3','5'],'Dit lyk soos ’n hoofletter T met ’n kort steel.','Die hele boonste ry en die middel van die tweede ry vorm die T.'),
         reward:reward('Argiefseël','🔖')},
        {id:'gouekis',name:'Die argiefkis',icon:'🧰',x:14,y:67,
         description:'Die argiefseël aktiveer ’n slot met vier simbole en ’n woordprent.',
         clue:'“Heel eerste kom die oog. Dan twee identiese sontekens langs mekaar. Laaste kom die veer.”',
         puzzle:combo('Die vier-simbool-slot','Kies die simbole volgens die woordprent. Jy mag ’n simbool meer as een keer kies.',[symbols.eye,symbols.sun,symbols.feather,symbols.star,symbols.moon],['eye','sun','sun','feather'],'Die middelste twee tekens is dieselfde.','Oog, son, son, veer maak die kis oop.'),
         reward:reward('Veer van wysheid','🪶')}
      ]
    },
    {
      id:'salomo',name:'Salomo se Geheime Kamer',subtitle:'Die Boek van Hoop',icon:'👑',artifact:reward('Kroon van wysheid','👑'),
      verse:'1 Konings 3',intro:'Die laaste vertrek bevat ’n pragtige goue argiefdeur. Die vier vorige vondste pas in die voetstuk, maar drie raaisels beskerm die finale boek.',
      complete:'Jy het die Boek van Hoop oopgemaak! Salomo se verhaal herinner ons om wysheid te soek en met liefde te leef.',
      objects:[
        {id:'voetstuk',name:'Gekerfde voetstuk',icon:'🗝️',x:62,y:65,
         description:'Die vier tekens op die voetstuk herinner jou aan die eerste vier kamers. ’n Vyfde teken is net ’n afleiding.',
         clue:'“Begin met die klip uit die grot. Dan die boekrol uit die gevangenis. Daarna die teken van moed uit Jerigo, en laaste die veer uit die paleis.”',
         puzzle:order('Die reis se volgorde','Rangskik die vier tekens van jou vorige kamers. Gebruik die skild as die Seël van Moed.',['scroll','feather','stone','shield','crown'],['stone','scroll','shield','feather'],'Die klip was eerste. Die veer kom uit die vierde kamer.','Klip, boekrol, skild en veer onthou die volgorde van jou reis.'),
         reward:reward('Silwerknop','🔘')},
        {id:'lampmuur',name:'Boekrol met lampies',icon:'🪔',x:21,y:68,
         description:'Die silwerknop maak die boekrolhouer oop. Daar is ’n skets met nege lampies; kies die lampies wat die roete beskryf.',
         clue:'“Begin bo links. Kies die hele linker kolom. Kies daarna die hele onderste ry.” Onthou: die onderste linkerhoek tel net een keer.',
         puzzle:pattern('Die L van lig','Steek die vyf lampies op die L-vormige roete aan.',['1','4','7','8','9'],'Drie links en drie onder deel dieselfde hoek.','Die linker kolom en onderste ry deel een hoek: vyf lampies.'),
         reward:reward('Boeksleutel','🗝️')},
        {id:'boekkis',name:'Goue argiefdeur',icon:'🚪',x:88,y:38,
         description:'Die boeksleutel maak ’n laaste simboolslot oop. Die boek wag agter die goue deur.',
         clue:'“Die lamp kom eerste. Die sleutel staan direk ná die lamp. Die boekrol kom ná die sleutel. Die kroon is laaste.”',
         puzzle:order('Die laaste vier tekens','Rangskik die vier tekens van die finale inskripsie.',['crown','scroll','lamp','key','bird'],['lamp','key','scroll','crown'],'Begin met die lamp, en laat die kroon heel laaste.','Lamp, sleutel, boekrol, kroon: die Boek van Hoop is oop.'),
         reward:reward('Kroon van wysheid','👑')}
      ]
    }
  ];
  // Freeze the authored data to avoid accidental state/content mutation.
  function deepFreeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.freeze(x);Object.values(x).forEach(deepFreeze)}return x;}
  deepFreeze(rooms);
  const emptyObject=()=>({inspected:false,solved:false,hints:0,attempts:0});
  const freshRoom=room=>({objects:room.objects.map(emptyObject)});
  function createState(){return {version:VERSION,currentRoom:0,rooms:rooms.map(freshRoom)};}
  const validRoom=r=>Number.isInteger(r)&&r>=0&&r<rooms.length;
  const validObject=(r,o)=>validRoom(r)&&Number.isInteger(o)&&o>=0&&o<rooms[r].objects.length;
  function completeRoom(state,r){return validRoom(r)&&state.rooms[r].objects.every(x=>x.solved);}
  function gameComplete(state){return rooms.every((_,r)=>completeRoom(state,r));}
  function recomputeCurrent(state){
    const first=state.rooms.findIndex((_,i)=>!completeRoom(state,i));
    state.currentRoom=first<0?rooms.length-1:first;
    return state;
  }
  function hydrate(raw){
    const clean=createState();
    if(!raw||raw.version!==VERSION||!Array.isArray(raw.rooms))return clean;
    // Only preserve a valid prefix of solved objects, and progress on the one currently open object.
    let open=true;
    for(let r=0;r<rooms.length;r++){
      for(let o=0;o<rooms[r].objects.length;o++){
        const saved=raw.rooms?.[r]?.objects?.[o];
        if(open&&saved&&typeof saved==='object'){
          const solved=saved.solved===true;
          const counter=v=>Number.isFinite(v)?Math.min(1000000,Math.max(0,Math.floor(v))):0;
          clean.rooms[r].objects[o]={inspected:saved.inspected===true||solved,solved,hints:counter(saved.hints),attempts:counter(saved.attempts)};
          if(!solved)open=false;
        } else if(open) open=false;
      }
    }
    return recomputeCurrent(clean);
  }
  function isUnlocked(state,r,o){
    if(!validRoom(r))return false;
    for(let i=0;i<r;i++)if(!completeRoom(state,i))return false;
    if(o===undefined||o===null)return true;
    if(!validObject(r,o))return false;
    for(let i=0;i<o;i++)if(!state.rooms[r].objects[i].solved)return false;
    return true;
  }
  function status(state,r,o){
    if(!validObject(r,o))return {unlocked:false,...emptyObject()};
    return {unlocked:isUnlocked(state,r,o),...state.rooms[r].objects[o]};
  }
  function edit(state,r,o,patch){
    const updated={...state,rooms:state.rooms.map((x,i)=>i!==r?x:({...x,objects:x.objects.map((obj,j)=>j!==o?obj:({...obj,...patch}))}))};
    return recomputeCurrent(updated);
  }
  function inspect(state,r,o){
    if(!isUnlocked(state,r,o)||!validObject(r,o))return state;
    if(state.rooms[r].objects[o].inspected)return state;
    return edit(state,r,o,{inspected:true});
  }
  function check(puzzle,answer){
    if(!Array.isArray(answer)||answer.length!==puzzle.length)return false;
    const values=answer.map(String),allowed=new Set(puzzle.options.map(x=>x.id));
    if(values.some(x=>!allowed.has(x)))return false;
    if(puzzle.type==='pattern') {
      if(new Set(values).size!==values.length)return false;
      return puzzle.solution.every(x=>values.includes(x));
    }
    return values.every((x,i)=>x===puzzle.solution[i]);
  }
  function attempt(state,r,o,answer){
    const result=(next,correct,reason)=>({state:next,correct,reason,roomComplete:completeRoom(next,r),gameComplete:gameComplete(next)});
    if(!validObject(r,o)||!isUnlocked(state,r,o))return result(state,false,'locked');
    const s=state.rooms[r].objects[o];
    if(s.solved)return result(state,true,'already');
    if(!s.inspected)return result(state,false,'inspect');
    const puzzle=rooms[r].objects[o].puzzle;
    const correct=check(puzzle,answer);
    const next=edit(state,r,o,{attempts:s.attempts+1,solved:correct});
    return result(next,correct,correct?'solved':'incorrect');
  }
  function hint(state,r,o){
    if(!validObject(r,o)||!isUnlocked(state,r,o))return {state,text:'Voltooi eers die vorige raaisel.'};
    const s=state.rooms[r].objects[o],p=rooms[r].objects[o].puzzle;
    if(s.solved)return {state,text:p.explanation};
    const next=edit(state,r,o,{hints:s.hints+1,inspected:true});
    if(s.hints===0)return {state:next,text:p.hint};
    const labels=p.solution.map(id=>p.options.find(x=>x.id===id).label);
    return {state:next,text:(p.type==='pattern'?'Kies hierdie blokkies: ':'Die volgorde is: ')+labels.join(p.type==='pattern'?', ':' → ')+'.'};
  }
  // Reset this room and all later rooms. Previous completed rooms are preserved.
  function resetRoom(state,r){
    if(!validRoom(r)||!isUnlocked(state,r))return state;
    return recomputeCurrent({...state,rooms:state.rooms.map((x,i)=>i<r?x:freshRoom(rooms[i]))});
  }
  function summary(state){
    const s=state.rooms.flatMap(x=>x.objects);
    const completedRooms=rooms.reduce((n,_,i)=>n+(completeRoom(state,i)?1:0),0);
    return {completedRooms,totalRooms:rooms.length,solvedPuzzles:s.filter(x=>x.solved).length,totalPuzzles:rooms.reduce((n,r)=>n+r.objects.length,0),
      cluesFound:s.filter(x=>x.inspected).length,hints:s.reduce((n,x)=>n+x.hints,0),attempts:s.reduce((n,x)=>n+x.attempts,0),gameComplete:gameComplete(state),currentRoom:state.currentRoom,
      artifacts:rooms.filter((_,i)=>completeRoom(state,i)).map(r=>r.artifact)};
  }
  return {VERSION,rooms,createState,hydrate,inspect,attempt,hint,resetRoom,isUnlocked,summary,status,check,completeRoom,gameComplete};
});
