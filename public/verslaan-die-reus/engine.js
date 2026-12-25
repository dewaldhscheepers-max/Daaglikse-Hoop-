/* VERSLAAN DIE REUS — original, non-graphic wooden shield skill game.
   Physics is analytic within small simulation steps; collision is swept.
   Campaign generation verifies a winning sequence before publishing a board. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ReusEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const WORLD = Object.freeze({
    width:960, height:540, groundY:480, launch:Object.freeze({x:112,y:411}),
    gravity:470, projectileRadius:10, minVx:180, maxVx:760,
    minVy:-650, maxVy:110, pullFactor:6.8, maxPull:112
  });
  const H=1/120, EPS=1e-9, MAX_FLIGHT=5.5;
  const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  const num=(x,fallback=0)=>Number.isFinite(Number(x))?Number(x):fallback;
  const levelNumber=x=>clamp(Math.floor(num(x,1)),1,1000000);
  function hash(s){
    let h=2166136261>>>0;
    const str=String(s);
    for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}
    return h>>>0;
  }
  function random(seed){
    let t=hash(seed);
    return ()=>{t=(t+0x6D2B79F5)|0;let r=Math.imul(t^(t>>>15),1|t);r^=r+Math.imul(r^(r>>>7),61|r);return ((r^(r>>>14))>>>0)/4294967296;}
  }
  function dateKey(){
    const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit',day:'2-digit'});
    const parts=Object.fromEntries(fmt.formatToParts(new Date()).map(x=>[x.type,x.value]));
    return parts.year+'-'+parts.month+'-'+parts.day;
  }
  function validDate(key){return /^\d{4}-\d{2}-\d{2}$/.test(String(key));}
  function velocityForPull(dx,dy) {
    if(dx&&typeof dx==='object'){dy=dx.dy;dx=dx.dx;}
    return {
      vx:clamp(num(dx)*WORLD.pullFactor,WORLD.minVx,WORLD.maxVx),
      vy:clamp(num(dy)*WORLD.pullFactor,WORLD.minVy,WORLD.maxVy)
    };
  }
  function velocityForAim(x,y){
    if(x&&typeof x==='object'){y=x.y;x=x.x;}
    // Point-aim accessibility alternative; calculate a simple arc through the chosen point.
    const vx=640, t=Math.max(0.09,(num(x,600)-WORLD.launch.x)/vx);
    const vy=(num(y,350)-WORLD.launch.y-0.5*WORLD.gravity*t*t)/t;
    return {vx,vy:clamp(vy,WORLD.minVy,WORLD.maxVy)};
  }
  function targetPosition(t,time=0){
    const motion=t.motion;
    if (!motion) return {x:t.x,y:t.y};
    return {x:t.x,y:t.y+motion.amp*Math.sin(2*Math.PI*num(time)/motion.period+motion.phase)};
  }
  function parseVelocity(vx,vy){
    if(vx&&typeof vx==='object'){vy=vx.vy;vx=vx.vx}
    if(!Number.isFinite(vx)||!Number.isFinite(vy)||vx<WORLD.minVx-EPS||vx>WORLD.maxVx+EPS||vy<WORLD.minVy-EPS||vy>WORLD.maxVy+EPS)return null;
    return {vx:clamp(vx,WORLD.minVx,WORLD.maxVx),vy:clamp(vy,WORLD.minVy,WORLD.maxVy)}
  }
  // Intersection time of relative swept segment with a circle, [0,1] or Infinity.
  function sweptCircle(x0,y0,x1,y1,r){
    let dx=x1-x0,dy=y1-y0,c=x0*x0+y0*y0-r*r;
    if(c<=0)return 0;
    const a=dx*dx+dy*dy;
    if(a<EPS)return Infinity;
    const b=2*(x0*dx+y0*dy),d=b*b-4*a*c;
    if(d<0)return Infinity;
    const t=(-b-Math.sqrt(d))/(2*a);
    return t>=-EPS&&t<=1+EPS?clamp(t,0,1):Infinity
  }
  // Slab intersection with a rectangle expanded by projectile radius.
  function sweptRect(x0,y0,x1,y1,r,rect){
    let low=0,high=1;
    const axes=[[x0,x1-x0,rect.x-r,rect.x+rect.w+r],[y0,y1-y0,rect.y-r,rect.y+rect.h+r]];
    for(const [p,v,min,max] of axes){
      if(Math.abs(v)<EPS){if(p<min||p>max)return Infinity;continue}
      let a=(min-p)/v,b=(max-p)/v;
      if(a>b)[a,b]=[b,a];
      low=Math.max(low,a);high=Math.min(high,b);
      if(low>high)return Infinity;
    }
    return low>=0&&low<=1?low:Infinity;
  }
  function advanceProjectile(state,p,dt,time){
    const next={x:p.x+p.vx*dt,y:p.y+p.vy*dt+0.5*WORLD.gravity*dt*dt,vx:p.vx,vy:p.vy+WORLD.gravity*dt,t:p.t+dt};
    const radius=WORLD.projectileRadius;
    let fraction=Infinity, kind=null, target=null;
    const impact=(f,k,t=null)=>{if(f<fraction){fraction=f;kind=k;target=t;}};
    for(const rect of state.obstacles)impact(sweptRect(p.x,p.y,next.x,next.y,radius,rect),'obstacle',rect);
    const ground= WORLD.groundY-radius;
    if(next.y>=ground&&next.y>p.y)impact(clamp((ground-p.y)/(next.y-p.y),0,1),'ground');
    for(const t of state.targets){
      if(t.hit)continue;
      const a=targetPosition(t,time),b=targetPosition(t,time+dt);
      impact(sweptCircle(p.x-a.x,p.y-a.y,next.x-b.x,next.y-b.y,t.r+radius),'target',t)
    }
    if(next.x>WORLD.width+80)impact(clamp((WORLD.width+80-p.x)/(next.x-p.x),0,1),'bounds');
    if(next.y<-300||next.t>=MAX_FLIGHT)impact(1,'bounds');
    if(kind){
      return {projectile:{x:p.x+(next.x-p.x)*fraction,y:p.y+(next.y-p.y)*fraction,vx:p.vx,vy:p.vy+WORLD.gravity*dt*fraction,t:p.t+dt*fraction},kind,target,timeDelta:dt*fraction}
    }
    return {projectile:next,kind:null,target:null,timeDelta:dt}
  }
  function initialProjectile(vx,vy){return {x:WORLD.launch.x,y:WORLD.launch.y,vx,vy,t:0}}
  function simulateShot(state,v,collect=false){
    let p=initialProjectile(v.vx,v.vy),time=state.time;
    const points=collect?[{x:p.x,y:p.y}]:null;
    let report=null,i=0;
    while(p.t<MAX_FLIGHT&&i++<800){
      const a=advanceProjectile(state,p,H,time);p=a.projectile;time+=a.timeDelta;
      if(collect&&(a.kind||i%5===0))points.push({x:p.x,y:p.y});
      if(a.kind){report={kind:a.kind,target:a.target,p,time};break}
    }
    return {...(report||{kind:'bounds',target:null,p,time}),points}
  }
  function preview(state,vx,vy){
    const v=parseVelocity(vx,vy);
    if(!v)return [];
    return simulateShot(state,v,true).points;
  }
  function shoot(state,vx,vy){
    const v=parseVelocity(vx,vy);
    if(!state||state.status!=='aiming'||state.shots>=state.maxShots||!v)return {state,accepted:false};
    return {accepted:true,state:{...state,status:'flying',shots:state.shots+1,shotsLeft:state.maxShots-state.shots-1,projectile:initialProjectile(v.vx,v.vy),events:[],lastHit:null,lastImpact:null}}
  }
  function finishShot(state,p,time,report){
    let targets=state.targets,score=state.score,lastHit=null,event;
    const serial=(state.eventSeq||0)+1;
    if(report.kind==='target'&&report.target){
      const hit=report.target,where=targetPosition(hit,time);
      targets=targets.map(t=>t.id===hit.id?{...t,hit:true}:t);
      score+=100+(hit.motion?50:0);
      lastHit={id:hit.id,x:where.x,y:where.y,r:hit.r};
      event={id:serial,type:'hit',targetId:hit.id,x:where.x,y:where.y,r:hit.r,score};
    }else event={id:serial,type:'miss',x:p.x,y:p.y,reason:report.kind};
    const won=targets.every(t=>t.hit),lost=!won&&state.shots>=state.maxShots;
    const status=won?'won':lost?'lost':'aiming';
    const events=[event];
    if(won)events.push({id:serial+1,type:'won'});
    else if(lost)events.push({id:serial+1,type:'lost'});
    return {...state,time,targets,score,projectile:null,status,lastHit,lastImpact:{x:p.x,y:p.y,kind:report.kind},events,eventSeq:serial+(won||lost?1:0)}
  }
  function step(state,dt){
    if(!state||state.status!=='flying'||!state.projectile)return state;
    if(!Number.isFinite(dt)||dt<=0)return state;
    let remain=clamp(dt,0,0.25),time=state.time,p=state.projectile;
    while(remain>EPS){
      const delta=Math.min(H,remain),report=advanceProjectile(state,p,delta,time);
      p=report.projectile;time+=report.timeDelta;
      if(report.kind)return finishShot(state,p,time,report);
      remain-=delta;
    }
    return {...state,projectile:p,time,events:[]};
  }
  function hint(state){
    if(!state||state.status!=='aiming'||state.shots>=state.maxShots)return null;
    // Seek ballistics through each shield's predicted centre. Validate collisions
    // against the same swept simulation used in gameplay; a hit on ANY remaining
    // target advances the level.
    const alive=state.targets.filter(t=>!t.hit).sort((a,b)=>a.x-b.x);
    const speeds=[640,720,570,490,420,370,320,270,230,760,180];
    let best=null;
    for(const t of alive){
      for(const vx of speeds){
        const flight=(t.x-WORLD.launch.x)/vx;
        const at=targetPosition(t,state.time+flight);
        const exact=(at.y-WORLD.launch.y-0.5*WORLD.gravity*flight*flight)/flight;
        for(const off of [0,-20,20,-45,45,-75,75]){
          const vy=exact+off;
          if(vy<WORLD.minVy||vy>WORLD.maxVy)continue;
          const report=simulateShot(state,{vx,vy},false);
          if(report.kind==='target'){
            const candidate={vx,vy,dx:vx/WORLD.pullFactor,dy:vy/WORLD.pullFactor,targetId:report.target.id,x:report.p.x,y:report.p.y};
            if(report.target.id===t.id)return candidate;
            best=best||candidate;
          }
        }
      }
      if(best)return best;
    }
    return best;
  }
  function stars(state){
    if(state.status!=='won')return 0;
    const misses=state.shots-state.targets.length;
    return misses<=0?3:misses===1?2:1;
  }
  function makeBoard(level,seed,attempt){
    const rand=random(seed+'|'+attempt),range=(a,b)=>a+rand()*(b-a),daily=String(seed).startsWith('daily:');
    let targets=[],obstacles=[];
    const make=(x,y,r,index,moving=false)=>{
      const motion=moving?{amp:range(22,40),period:range(2.2,3.7),phase:range(0,2*Math.PI)}:null;
      return {id:'shield-'+(index+1),x,y,r,hit:false,motion};
    };
    if(!daily&&level===1)targets=[make(598,353,52,0)];
    else if(!daily&&level===2)targets=[make(520,302,45,0),make(775,370,45,1)];
    else{
      const count=level<=3?2:level<=7?3:level<=14?4:5;
      const minX=430,maxX=878;
      const r=clamp(45-Math.floor(level/5),32,43);
      for(let i=0;i<count;i++){
        const x=minX+(maxX-minX)*i/(count-1)+range(-15,15);
        const y=range(Math.max(135,225-level*2.8),393);
        const moving=level>=6&&((i+level)%3===0||daily&&i===count-1);
        targets.push(make(x,clamp(y,135,moving?380:410),r+range(-1.6,2),i,moving));
      }
      // Obstacles are low wooden/stone training walls. At least one elevated
      // trajectory must clear them, verified using the complete solver below.
      if(level>=4)obstacles.push({id:'wall-a',x:288+range(-24,20),y:level>=10?range(280,340):range(345,392),w:range(32,60),h:0,material:level%2?'wood':'stone'});
      if(level>=16&&attempt===0)obstacles.push({id:'wall-b',x:600+range(-15,12),y:range(390,435),w:26,h:0,material:'wood'});
      obstacles=obstacles.map(o=>({...o,h:WORLD.groundY-o.y}));
    }
    return {targets,obstacles};
  }
  function initial(level,seed,mode,date,board){
    const maxShots=Math.min(7,Math.max(5,board.targets.length+2));
    return {version:VERSION,level,mode,seed,date:date||null,status:'aiming',targets:board.targets,obstacles:board.obstacles,shots:0,maxShots,shotsLeft:maxShots,score:0,projectile:null,time:0,lastHit:null,lastImpact:null,events:[],eventSeq:0};
  }
  function verified(state) {
    let s=state;
    for(let i=0;i<s.targets.length;i++){
      const v=hint(s);if(!v)return false;
      const shot=shoot(s,v);if(!shot.accepted)return false;
      const report=simulateShot(s,v,false);
      if(report.kind!=='target')return false;
      s=finishShot(shot.state,report.p,report.time,report);
    }
    return s.status==='won'&&s.shots<=s.maxShots;
  }
  function createLevel(level=1,seed=null){
    level=levelNumber(level);
    const actual=seed==null?'campaign:'+level:String(seed),daily=actual.startsWith('daily:'),mode=daily?'daily':'campaign',date=daily?actual.slice(6):null;
    for(let tryNo=0;tryNo<5;tryNo++){
      const board=makeBoard(level,actual,tryNo);
      const s=initial(level,actual,mode,date,board);
      if(verified(s))return s;
    }
    // Deterministic safe fallback: broad open field without a blocking wall.
    const board=makeBoard(level,actual,5);
    board.obstacles=[];
    const fallback=initial(level,actual,mode,date,board);
    if(verified(fallback))return fallback;
    const safe=board.targets.map((t,i)=>({...t,x:440+i*100,y:210+(i%2)*100,motion:null,r:42}));
    return initial(level,actual,mode,date,{targets:safe,obstacles:[]})
  }
  function createDaily(date=dateKey()){
    if(!validDate(date))date=dateKey();
    const level=8+hash(date)%5;
    return createLevel(level,'daily:'+date);
  }
  function restart(state){
    if(!state)return createLevel();
    return state.mode==='daily'?createDaily(state.date):createLevel(state.level,state.seed)
  }
  function hydrate(raw){
    if(typeof raw==='string'){try{raw=JSON.parse(raw)}catch(_){return createLevel()}}
    if(!raw||typeof raw!=='object'||raw.version!==VERSION)return createLevel();
    const fresh=raw.mode==='daily'&&validDate(raw.date)?createDaily(raw.date):createLevel(raw.level,raw.seed);
    const hits=Array.isArray(raw.targets)?new Set(raw.targets.filter(t=>t&&t.hit===true).map(t=>String(t.id))):new Set();
    const targets=fresh.targets.map(t=>({...t,hit:hits.has(String(t.id))}));
    const count=targets.filter(t=>t.hit).length;
    const shots=clamp(Math.max(count,Math.floor(num(raw.shots,0))),0,fresh.maxShots);
    const score=targets.reduce((sum,t)=>sum+(t.hit?(t.motion?150:100):0),0);
    const time=clamp(num(raw.time,0),0,60);
    let status=targets.every(t=>t.hit)?'won':shots>=fresh.maxShots?'lost':'aiming';
    let projectile=null;
    if(raw.status==='flying'&&!targets.every(t=>t.hit)&&raw.projectile&&shots>0){
      const p=raw.projectile;
      if([p.x,p.y,p.vx,p.vy,p.t].every(Number.isFinite)&&p.x>=0&&p.x<=WORLD.width+80&&p.y>=-320&&p.y<=WORLD.groundY&&p.vx>=WORLD.minVx&&p.vx<=WORLD.maxVx&&p.t>=0&&p.t<MAX_FLIGHT){
        projectile={x:p.x,y:p.y,vx:p.vx,vy:p.vy,t:p.t};status='flying';
      }
    }
    return {...fresh,targets,shots,shotsLeft:fresh.maxShots-shots,score,time,status,projectile,eventSeq:clamp(Math.floor(num(raw.eventSeq)),0,100000)}
  }
  function summary(state){
    return {hit:state.targets.filter(t=>t.hit).length,total:state.targets.length,shots:state.shots,shotsLeft:state.shotsLeft,maxShots:state.maxShots,score:state.score,stars:stars(state),status:state.status,level:state.level,mode:state.mode,date:state.date};
  }
  return Object.freeze({VERSION,WORLD,createLevel,createDaily,hydrate,restart,velocityForPull,velocityForAim,targetPosition,preview,shoot,step,hint,stars,summary,dateKey});
});
