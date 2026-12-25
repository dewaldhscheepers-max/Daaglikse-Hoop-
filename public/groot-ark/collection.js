/* Die Groot Ark: local-only collection and milestone presentation. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ArkCollection = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const species = Object.freeze([
    {id:0,name:'Leeu',singular:'leeu',plural:'leeus',emoji:'🦁',habitat:'Leeukamp',note:'Dapper en majestueus.'},
    {id:1,name:'Olifant',singular:'olifant',plural:'olifante',emoji:'🐘',habitat:'Olifantkamp',note:'Groot en saggeaard.'},
    {id:2,name:'Kameelperd',singular:'kameelperd',plural:'kameelperde',emoji:'🦒',habitat:'Hoë dek',note:'Die langste aan boord.'},
    {id:3,name:'Sebra',singular:'sebra',plural:'sebras',emoji:'🦓',habitat:'Graskamp',note:'Elke streeppatroon is uniek.'},
    {id:4,name:'Renoster',singular:'renoster',plural:'renosters',emoji:'🦏',habitat:'Rotskamp',note:'Sterk en besonders.'},
    {id:5,name:'Seekoei',singular:'seekoei',plural:'seekoeie',emoji:'🦛',habitat:'Waterkamp',note:'Lief vir koel water.'},
    {id:6,name:'Skaap',singular:'skaap',plural:'skape',emoji:'🐑',habitat:'Skaapkraal',note:'Sag en rustig.'},
    {id:7,name:'Duif',singular:'duif',plural:'duiwe',emoji:'🕊️',habitat:'Voëldek',note:'’n Teken van ’n nuwe begin.'}
  ].map(Object.freeze));

  const milestones = Object.freeze([
    {goal:0,name:'Die groot begin',icon:'⚓',detail:'Die ark wag vir sy eerste diere.'},
    {goal:2,name:'Eerste paar',icon:'🌿',detail:'Die eerste veilige tuiste is gereed.'},
    {goal:8,name:'Onderste dek',icon:'🪵',detail:'Meer ruimte vir jou groeiende dierefamilie.'},
    {goal:16,name:'Watervoorsiening',icon:'💧',detail:'Jou diere het vars water.'},
    {goal:24,name:'Kosvoorraad',icon:'🌾',detail:'Die ark se voorraadkamers is gereed.'},
    {goal:40,name:'Boonste dek',icon:'☀️',detail:'Meer lig en lug vir jou diere.'},
    {goal:64,name:'Volle ark',icon:'🚢',detail:'Jou ark het plek vir ’n groot dierefamilie.'},
    {goal:100,name:'’n Ark van hoop',icon:'🌈',detail:'Jy het 100 diere veilig gebring!'}
  ].map(Object.freeze));

  function normalizeCounts(profile) {
    const source = profile && Array.isArray(profile.rescued) ? profile.rescued : [];
    return species.map((_,i) => {
      const n = Number(source[i]);
      return Number.isFinite(n) && n > 0 ? Math.min(1e9, Math.floor(n)) : 0;
    });
  }

  function summary(profile) {
    const counts = normalizeCounts(profile);
    const total = counts.reduce((s,n)=>s+n,0);
    const unique = counts.filter(n=>n>0).length;
    const pairs = counts.reduce((s,n)=>s+Math.floor(n/2),0);
    const pairedSpecies = counts.filter(n=>n>=2).length;
    const unlockedMilestones = milestones.filter(m=>total>=m.goal);
    const currentMilestone = unlockedMilestones[unlockedMilestones.length-1];
    const nextMilestone = milestones.find(m=>m.goal>total) || null;
    const progress = nextMilestone
      ? Math.min(100, Math.max(0, Math.round(100 * (total-currentMilestone.goal)/(nextMilestone.goal-currentMilestone.goal))))
      : 100;
    return {counts,unique,total,pairs,pairedSpecies,unlockedMilestones,currentMilestone,nextMilestone,progress};
  }

  function render(container, profile, actions) {
    if (!container) return;
    actions=actions||{};
    const s=summary(profile);
    const wins=Number(profile?.wins);
    const completed=Number.isFinite(wins)&&wins>0?Math.min(1e9,Math.floor(wins)):0;
    container.classList.add('ark-collection');
    const next=s.nextMilestone;
    const current=s.currentMilestone;
    const pairText=s.pairs===1?'paar':'pare';
    const speciesText=s.unique===1?'spesie':'spesies';
    const heroArt = s.total ? ' ac-has-animals':' ac-empty-ark';
    const stage=Math.min(4, Math.floor(s.unlockedMilestones.length/2));
    const note = s.total<2 ? 'Bring die eerste twee diere veilig na jou ark.' : s.unique<species.length ? 'Elke nuwe spesie kry ’n eie plekkie aan boord.' : 'Al agt dierefamilies is nou aan boord!';
    container.innerHTML = `
      <section class="ac-hero${heroArt}" data-ark-stage="${stage}" aria-label="Jou persoonlike ark">
        <div class="ac-hero-image" aria-hidden="true"></div>
        <div class="ac-hero-fade" aria-hidden="true"></div>
        <div class="ac-hero-content">
          <span class="ac-chapter"><span aria-hidden="true">${current.icon}</span> ${current.name}</span>
          <h2>${s.total?'My ark leef!':'My ark wag'}</h2>
          <p>${note}</p>
          <div class="ac-hero-stats">
            <div><strong>${s.total}</strong><span>diere gered</span></div>
            <div><strong>${s.unique}<small>/8</small></strong><span>${speciesText}</span></div>
            <div><strong>${s.pairs}</strong><span>${pairText} gered</span></div>
          </div>
        </div>
      </section>
      <div class="ac-main-layout">
        <section class="ac-animals" aria-labelledby="ac-animals-title">
          <div class="ac-section-head"><div><h2 id="ac-animals-title">Diere aan boord</h2><p>Red twee van elke spesie om hulle paar te voltooi.</p></div><span class="ac-count-chip">${s.pairedSpecies}/8 pare</span></div>
          <div class="ac-animal-grid">${species.map(a => {
            const n=s.counts[a.id];
            const status=n===0?'Nog nie gered nie':n===1?'1 van 2 gered':Math.floor(n/2)+' '+(Math.floor(n/2)===1?'paar':'pare')+' veilig';
            const countText=n===1?'1 dier':n+' diere';
            return `<article class="ac-animal-card ${n===0?'ac-locked':n===1?'ac-single':'ac-paired'}" aria-label="${a.name}: ${status}">
              <div class="ac-animal-display" style="--ac-sprite:var(--animal-${a.id}, none)">
                <div class="ac-animal-img" aria-hidden="true"></div>
                ${n>=2?'<span class="ac-complete" aria-label="Paar voltooi">✓</span>':''}
                <span class="ac-count">${n===0?'Nog nie':countText}</span>
              </div>
              <div class="ac-animal-copy">
                <h3>${a.name}</h3>
                <div class="ac-pair-dots" aria-hidden="true"><span class="${n>=1?'ac-filled':''}"></span><span class="${n>=2?'ac-filled':''}"></span><span class="ac-pair-status">${status}</span></div>
              </div>
            </article>`;
          }).join('')}</div>
        </section>
        <aside class="ac-aside">
          <section class="ac-next">
            <div class="ac-section-head"><div><h2>${next?'Volgende nuwe mylpaal':'Al die mylpale voltooi!'}</h2><p>${next?'Hou aan om diere te red.':'Jou ark kan steeds groei.'}</p></div></div>
            ${next?`<div class="ac-next-feature"><span class="ac-next-icon" aria-hidden="true">${next.icon}</span><div><h3>${next.name}</h3><p>${next.detail}</p></div></div><div class="ac-progress-label"><span>${s.total} van ${next.goal} diere</span><strong>${next.goal-s.total} oor</strong></div><div class="ac-progress-track" role="progressbar" aria-label="Vordering na ${next.name}" aria-valuenow="${s.total}" aria-valuemin="0" aria-valuemax="${next.goal}"><span style="width:${Math.min(100,100*s.total/next.goal)}%"></span></div>`:
            `<div class="ac-next-feature ac-finished"><span class="ac-next-icon" aria-hidden="true">🌈</span><div><h3>’n Ark van hoop</h3><p>Jy het meer as genoeg plek vir nog diere.</p></div></div>`}
            <div class="ac-action-row">
              ${typeof actions.play==='function'?'<button type="button" class="ac-cta" data-ac-action="play">Red nog diere</button>':''}
              ${typeof actions.share==='function'?'<button type="button" class="ac-share" data-ac-action="share" aria-label="Deel my ark">Deel my ark</button>':''}
            </div>
          </section>
          <section class="ac-milestones" aria-labelledby="ac-milestones-title">
            <h2 id="ac-milestones-title">Jou mylpale</h2>
            <ol>${milestones.slice(1).map(m => {
              const unlocked=s.total>=m.goal;
              return `<li class="${unlocked?'ac-achieved':''}"><div class="ac-milestone-icon" aria-hidden="true">${m.icon}</div><div><strong>${m.name}</strong><span>${unlocked?'Voltooi!':m.goal+' diere'}</span></div><span class="ac-milestone-check" aria-label="${unlocked?'Voltooi':'Nog nie voltooi nie'}">${unlocked?'✓':'○'}</span></li>`;
            }).join('')}</ol>
          </section>
          <blockquote class="ac-gratitude"><span aria-hidden="true">❋</span><div><strong>Elke skepsel is kosbaar.</strong><p>Die verhaal van die ark herinner ons aan God se sorg vir sy skepping. <cite>Genesis 6–9</cite></p></div></blockquote>
          <div class="ac-footer-stat">${completed} ${completed===1?'reddingsmissie':'reddingsmissies'} voltooi</div>
        </aside>
      </div>`;
    const play=container.querySelector('[data-ac-action="play"]');
    const share=container.querySelector('[data-ac-action="share"]');
    if(play)play.addEventListener('click',()=>actions.play());
    if(share)share.addEventListener('click',()=>actions.share(s));
  }
  return Object.freeze({ species,milestones,normalizeCounts,summary,render });
});
