(function(root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ParadysGarden = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const projects = Object.freeze([
    {id:'bron',title:'Lewensbron',cost:3,description:'Laat vars water weer uit die rots vloei.',verse:'Johannes 4:14',icon:'💧',x:48,y:67,rx:24,ry:27,chapter:0},
    {id:'wingerd',title:'Eerste wingerd',cost:3,description:'Plant jou eerste rye sappige druiwe.',verse:'Johannes 15:5',icon:'🍇',x:33,y:27,rx:29,ry:21,chapter:0},
    {id:'olywe',title:'Olyfboord',cost:4,description:'Gee die droë helling nuwe lewe.',verse:'Romeine 11:17',icon:'🫒',x:42,y:43,rx:16,ry:25,chapter:1},
    {id:'vye',title:'Vyebome',cost:5,description:'Plant bome met ’n koel, rustige skaduwee.',verse:'Miga 4:4',icon:'🌳',x:90,y:49,rx:18,ry:25,chapter:1},
    {id:'granate',title:'Granaatboord',cost:5,description:'Laat die tuin rooi en groen blom.',verse:'Hooglied 4:13',icon:'🌺',x:65,y:42,rx:15,ry:20,chapter:2},
    {id:'fontein',title:'Vredefontein',cost:6,description:'Herstel die ou fontein in die hart van die tuin.',verse:'Psalm 23:2',icon:'⛲',x:54,y:62,rx:24,ry:23,chapter:2},
    {id:'duiwe',title:'Duifhuis',cost:6,description:'Maak ’n veilige tuiste vir die duiwe.',verse:'Genesis 8:11',icon:'🕊️',x:17,y:37,rx:19,ry:25,chapter:3},
    {id:'blomme',title:'Veldblomme',cost:7,description:'Vul die voetpaadjies met kleur.',verse:'Matteus 6:28–30',icon:'🌻',x:20,y:78,rx:25,ry:24,chapter:3},
    {id:'stroom',title:'Lewensrivier',cost:7,description:'Bring die ou stroompie terug na die vallei.',verse:'Esegiël 47:9',icon:'🌊',x:81,y:31,rx:20,ry:21,chapter:4},
    {id:'mosterd',title:'Mosterdboom',cost:8,description:'Laat iets kleins ’n groot skuilplek word.',verse:'Matteus 13:31–32',icon:'🌿',x:10,y:25,rx:18,ry:40,chapter:4},
    {id:'rusplek',title:'Plek van rus',cost:9,description:'Bou ’n stil hoekie onder die bome.',verse:'Markus 6:31',icon:'🪑',x:72,y:74,rx:28,ry:37,chapter:5},
    {id:'poort',title:'Poort van hoop',cost:10,description:'Maak die laaste ingang na jou voltooide paradys oop.',verse:'Jesaja 35:1',icon:'🏛️',x:80,y:53,rx:31,ry:35,chapter:5}
  ].map(Object.freeze));
  const chapters = Object.freeze([
    'Die eerste tekens van lewe','Die bome skiet wortel','Die tuin begin blom','Lewe keer terug','Die water vloei weer','Die paradys word voltooi'
  ]);
  const validIds = new Set(projects.map(p=>p.id));
  function completed(profile) { return new Set((Array.isArray(profile?.built)?profile.built:[]).filter(id=>validIds.has(id))); }
  function stage(profile) { let n=completed(profile).size; return n===0?0:n<=4?1:n<=9?2:3; }
  function availableProjects(profile) {
    const built=completed(profile), next=projects.find(p=>!built.has(p.id));
    return next?projects.filter(p=>p.chapter===next.chapter&&!built.has(p.id)):[];
  }
  function nextProject(profile) { return availableProjects(profile)[0]||null; }
  function ownWater(profile) {return Math.max(0,Math.floor(Number(profile?.water)||0));}
  function render(container, profile, actions) {
    if (!container) return;
    const built=completed(profile), count=built.size, water=ownWater(profile), pct=Math.round(count/projects.length*100), available=availableProjects(profile);
    const nowStage=stage(profile);
    const last=Array.isArray(profile?.built) ? profile.built.filter(id=>validIds.has(id)).at(-1):null;
    const currentChapter=available.length?available[0].chapter:5;

    const mapLabel=count===0?'Jou grond wag op nuwe lewe':count===12?'Jou paradys leef!':count<5?'Die eerste groen verskyn':count<9?'Die tuin kry nuwe lewe':'Jou paradys blom';
    container.classList.add('gp-root');
    container.innerHTML=`
      <section class="gp-landscape" aria-label="Jou tuin, ${count} van 12 plekke herstel">
        <div class="gp-terrain gp-stage-${nowStage}" aria-hidden="true"></div>
        <div class="gp-landscape-shade" aria-hidden="true"></div>
        <div class="gp-scene-title"><span class="gp-garden-mark" aria-hidden="true">✦</span><span>My paradys</span></div>
        <div class="gp-water" aria-label="${water} waterdruppels beskikbaar"><span aria-hidden="true">💧</span><strong>${water}</strong></div>
        <div class="gp-landscape-label"><strong>${mapLabel}</strong><span>${count===12?'Jy het elke plek herstel.':count===0?'Voltooi ’n legkaart om jou tuin te begin herstel.':count+' van '+projects.length+' plekke herstel'}</span></div>
        <div class="gp-markers">${projects.filter(p=>built.has(p.id)).map(p=>`<span class="gp-marker${last===p.id?' gp-marker-new':''}" style="left:${p.x}%;top:${p.y}%" role="img" aria-label="${p.title} herstel" title="${p.title} herstel"><span>${p.icon}</span></span>`).join('')}</div>
      </section>
      <section class="gp-progress" aria-label="Herstelvordering">
        <div class="gp-progress-head"><span>${count===12?'Paradys voltooi':chapters[currentChapter]}</span><strong>${count}/12</strong></div>
        <div class="gp-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="12" aria-valuenow="${count}" aria-label="Plekke herstel"><div style="width:${pct}%"></div></div>
        <div class="gp-milestones" aria-hidden="true">${Array.from({length:6},(_,i)=>`<span class="${count >= (i+1)*2?'gp-done':i===currentChapter?'gp-current':''}">${count>=(i+1)*2?'✓':i+1}</span>`).join('')}</div>
      </section>
      ${available.length?`
      <section class="gp-projects">
        <div class="gp-projects-heading"><div><h2>${available.length===2?'Kies wat jy herstel':'Volgende herstelplek'}</h2><p>Gebruik die water wat jy met legkaarte verdien.</p></div></div>
        <div class="gp-project-grid">${available.map(p=>{
          const ready=water>=p.cost, lacking=Math.max(0,p.cost-water);
          return `<article class="gp-project-card">
            <div class="gp-project-copy"><span class="gp-project-icon" aria-hidden="true">${p.icon}</span><div><h3>${p.title}</h3><p>${p.description}</p><span class="gp-verse">${p.verse}</span></div></div>
            <button type="button" class="gp-build-button${ready?' gp-ready':''}" ${ready?'data-gp-build="'+p.id+'"':'data-gp-play'} aria-label="${ready?'Herstel '+p.title+' vir '+p.cost+' waterdruppels':'Speel om '+lacking+' waterdruppels vir '+p.title+' te verdien'}"><span>${ready?'Herstel':'Speel vir '+lacking+' meer'}</span><span class="gp-cost" aria-hidden="true">💧 ${p.cost}</span></button>
          </article>`;
        }).join('')}</div>
      </section>`:`
      <section class="gp-finish"><span class="gp-finish-mark" aria-hidden="true">✦</span><h2>Jou paradys is voltooi!</h2><p>Wat eens dor was, het weer begin lewe. Geniet jou tuin en kom speel môre se uitdaging.</p><button type="button" class="gp-build-button gp-ready" data-gp-play>Speel weer</button><span class="gp-verse">Jesaja 35:1</span></section>`}
      ${count>0?`
      <section class="gp-collection"><h2>Jou herstelde plekke <span>${count}</span></h2><div class="gp-collection-grid">${projects.filter(p=>built.has(p.id)).map(p=>`<span class="gp-collection-chip"><span aria-hidden="true">${p.icon}</span>${p.title}<span class="gp-check" aria-label="Voltooi">✓</span></span>`).join('')}</div></section>`:''}
    `;
    container.querySelectorAll('[data-gp-build]').forEach(button=>button.addEventListener('click',()=>{
      const project=available.find(p=>p.id===button.dataset.gpBuild);
      if(project&&water>=project.cost&&typeof actions?.build==='function') actions.build(project.id,project.cost);
    }));
    container.querySelectorAll('[data-gp-play]').forEach(button=>button.addEventListener('click',()=>{if(typeof actions?.play==='function')actions.play();}));
  }
  return Object.freeze({projects,chapters,availableProjects,nextProject,stage,render});
});
