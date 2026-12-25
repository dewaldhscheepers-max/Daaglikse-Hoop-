/* Die Groot Ontsnapping — accessible, independent interaction renderer. */
(function(root,factory){
  'use strict';
  var api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.EscapePuzzle=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';

  function node(tag,cls,text){
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!=null)n.textContent=String(text);
    return n;
  }
  function button(cls,text,handler){
    const b=node('button',cls,text);
    b.type='button'; if(handler)b.addEventListener('click',handler);
    return b;
  }
  function render(container,obj,status,actions){
    if(!container||!obj||!obj.puzzle)return;
    status=status||{};actions=actions||{};
    const p=obj.puzzle;
    const type=p.type||'order';
    const options=Array.isArray(p.options)?p.options.map(o=>({...o,id:String(o.id)})):[];
    const optionById=new Map(options.map(o=>[o.id,o]));
    const length=Math.max(1,Math.floor(Number(p.length)||1));
    const isPattern=type==='pattern', isCombo=type==='combo';
    let selected=[], solved=!!status.solved, busy=false, lastResult=null;
    let hintCount=Math.max(0,Number(status.hints)||0);
    container.replaceChildren();
    const panel=node('section','ep-root');
    panel.setAttribute('aria-label',p.title||obj.name||'Raaisel');
    container.append(panel);
    const header=node('div','ep-header');
    const mark=node('div','ep-obj-icon',obj.icon||'◆');
    mark.setAttribute('aria-hidden','true');
    const headerText=node('div','ep-heading');
    const label=node('div','ep-kicker',solved?'VOLTOOI':'ONDERSOEK');
    const title=node('h2','ep-object-name',obj.name||'Raaisel');
    headerText.append(label,title);
    const close=button('ep-close','×',()=>{if(!busy&&typeof actions.close==='function')actions.close()});
    close.setAttribute('aria-label','Maak toe');
    header.append(mark,headerText,close);
    panel.append(header);

    if(obj.description){
      panel.append(node('p','ep-description',obj.description));
    }
    const clue=node('div','ep-clue');
    const clueHead=node('div','ep-clue-head');
    const clueMark=node('span','ep-clue-icon','✦');
    clueMark.setAttribute('aria-hidden','true');
    clueHead.append(clueMark,node('strong','ep-clue-title','Jou leidraad'));
    clue.append(clueHead,node('p','ep-clue-text',obj.clue||'Kyk goed na die voorwerp.'));
    panel.append(clue);

    const interaction=node('div','ep-interaction');
    panel.append(interaction);
    const rule=node('div','ep-rule');
    const puzzleType=node('span','ep-type-label',isPattern?'Kies die regte blokkies':isCombo?'Bou die kode':'Plaas in volgorde');
    const puzzleTitle=node('h3','ep-puzzle-title',p.title||'Los die raaisel op');
    rule.append(puzzleType,puzzleTitle,node('p','ep-instruction',p.instruction||'Tik die regte keuses.'));
    interaction.append(rule);
    const preview=node('div','ep-preview');
    const previewLabel=node('div','ep-preview-label');
    const previewName=node('strong','',isPattern?'Gekies':isCombo?'Jou kode':'Jou volgorde');
    const count=node('span','ep-count','0 / '+length);
    count.setAttribute('aria-live','polite');
    previewLabel.append(previewName,count);
    preview.append(previewLabel);

    const slots=node('div','ep-slots');
    if(isPattern) {
      slots.classList.add('ep-slots-pattern');
      slots.setAttribute('aria-label','Gekose prentjies');
    }else{
      slots.style.setProperty('--ep-slots',String(length));
      slots.setAttribute('aria-label',isCombo?'Kodegleuwe':'Volgordegleuwe');
    }
    preview.append(slots); interaction.append(preview);

    const grid=node('div','ep-options '+(isPattern?'ep-grid-pattern':isCombo?'ep-grid-combo':'ep-grid-order'));
    grid.setAttribute('role','group');
    grid.setAttribute('aria-label',isPattern?'Kies blokkies':'Kies simbole');
    if(isPattern){
      const size=Math.max(2,Math.min(6,Math.floor(Number(p.size)||Math.ceil(Math.sqrt(options.length)))));
      grid.style.setProperty('--ep-grid',String(size));
    }
    const buttons=new Map();
    const flash=node('p','ep-feedback','');
    flash.setAttribute('role','status');flash.setAttribute('aria-live','polite');

    function choiceIcon(o,small){
      const icon=node('span',small?'ep-slot-symbol':'ep-option-symbol',o?.icon||o?.label||'◆');
      icon.setAttribute('aria-hidden','true');return icon;
    }
    function setFlash(text,bad=false){
      flash.textContent=text||'';
      flash.classList.toggle('ep-feedback-bad',!!bad);
      flash.hidden=!text;
    }
    function choose(id){
      if(busy||solved||status.unlocked===false)return;
      if(isPattern){
        const i=selected.indexOf(id);
        if(i>=0)selected.splice(i,1);
        else if(selected.length<length)selected.push(id);
        else{setFlash('Jy het reeds '+length+' blokkies gekies. Tik een om dit te verander.');return}
      }else{
        if(selected.length>=length){
          setFlash('Jou '+(isCombo?'kode':'volgorde')+' is vol. Gebruik Een terug of Maak skoon.');return;
        }
        if(!isCombo&&selected.includes(id))return;
        selected.push(id);
      }
      setFlash('');
      updateSelection();
    }
    options.forEach(o=>{
      const b=button('ep-option','',()=>choose(o.id));
      b.dataset.optionId=o.id;
      b.setAttribute('aria-label',String(o.label||o.id));
      if(isPattern||!isCombo)b.setAttribute('aria-pressed','false');
      else b.setAttribute('aria-describedby','');
      const graphic=choiceIcon(o,false);
      b.append(graphic);
      if(String(o.label||o.id)!==String(o.icon||o.label||o.id)){
        b.append(node('span','ep-option-label',o.label||o.id));
      }else if(isPattern){
        b.append(node('span','ep-option-label',o.label||o.id));
      }else{
        b.classList.add('ep-option-single');
      }
      const chosenOrder=node('span','ep-option-order','');
      chosenOrder.hidden=true; chosenOrder.setAttribute('aria-hidden','true');
      b.append(chosenOrder);
      b._order=chosenOrder;
      buttons.set(o.id,b);grid.append(b);
    });
    interaction.append(grid);
    const edit=node('div','ep-edit-row');
    const undo=button('ep-secondary ep-undo','↶ Een terug',()=>{if(!solved&&!busy&&selected.length){selected.pop();setFlash('');updateSelection()}});
    const clear=button('ep-secondary ep-clear','Maak skoon',()=>{if(!solved&&!busy){selected=[];setFlash('');updateSelection()}});
    edit.append(undo,clear);interaction.append(edit);

    const hintBox=node('div','ep-hint');
    hintBox.hidden=true;hintBox.setAttribute('role','status');
    const hintHeading=node('strong','ep-hint-head','💡 Wenk');
    const hintText=node('p','ep-hint-text','');
    hintBox.append(hintHeading,hintText);interaction.append(hintBox);
    if(hintCount>0&&p.hint){
      hintText.textContent=p.hint;
      hintBox.hidden=false;
    }

    const actionsRow=node('div','ep-action-row');
    const hintButton=button('ep-hint-btn','💡 Kry ’n wenk',runHint);
    const submitButton=button('ep-submit','Kontroleer',submit);
    submitButton.setAttribute('aria-label','Kontroleer antwoord');
    actionsRow.append(hintButton,submitButton);interaction.append(flash,actionsRow);
    const success=node('div','ep-success');success.hidden=true;
    interaction.append(success);
    function showHint(result){
      const text=typeof result==='string'?result:(result&&result.text)||p.hint||'Lees jou leidraad weer.';
      hintCount++;
      hintText.textContent=text;hintBox.hidden=false;
      hintButton.textContent=hintCount>0?'💡 Nog ’n wenk':'💡 Kry ’n wenk';
    }
    function runHint(){
      if(busy||solved||status.unlocked===false)return;
      try{
        const result=typeof actions.hint==='function'?actions.hint():p.hint;
        if(result&&typeof result.then==='function'){
          busy=true;updateSelection();
          result.then(showHint).catch(()=>setFlash('Die wenk kon nie oopmaak nie. Probeer weer.',true)).finally(()=>{busy=false;updateSelection()});
        }else showHint(result);
      }catch(error){setFlash('Die wenk kon nie oopmaak nie. Probeer weer.',true)}
    }
    function makeSuccess(result){
      solved=true;lastResult=result||lastResult;
      label.textContent='VOLTOOI';
      label.classList.add('ep-done-label');
      rule.hidden=true;
      preview.hidden=true;grid.hidden=true;edit.hidden=true;hintBox.hidden=true;actionsRow.hidden=true;flash.hidden=true;
      success.hidden=false;
      success.replaceChildren();
      const rewardMark=node('div','ep-success-mark','✓');
      rewardMark.setAttribute('aria-hidden','true');
      success.append(rewardMark,node('h3','ep-success-title','Pragtig! Raaisel opgelos!'));
      if(p.explanation)success.append(node('p','ep-success-explanation',p.explanation));
      if(obj.reward){
        const reward=node('div','ep-reward');
        const rewardIcon=node('span','ep-reward-icon',obj.reward.icon||'✦');
        rewardIcon.setAttribute('aria-hidden','true');
        const rewardText=node('div','ep-reward-text');
        rewardText.append(node('span','ep-reward-label','Jou beloning'),node('strong','ep-reward-name',obj.reward.name||'Voorwerp gevind'));
        reward.append(rewardIcon,rewardText);
        success.append(reward);
      }
      const complete=lastResult&&lastResult.gameComplete, room=lastResult&&lastResult.roomComplete;
      const next=button('ep-submit ep-next',complete?'Voltooi die avontuur':room?'Na die volgende kamer':'Gaan verder',()=>{
        if(typeof actions.next==='function')actions.next(lastResult);
        else if(typeof actions.close==='function')actions.close();
      });
      success.append(next);
      success.setAttribute('role','status');
      success.setAttribute('aria-live','polite');
    }
    function dealWithResult(result){
      busy=false;
      if(result&&(result.correct===true||result.success===true)){
        makeSuccess(result);
      }else{
        setFlash('Nog nie heeltemal reg nie. Lees die leidraad en probeer weer!',true);
        updateSelection();
      }
    }
    function submit(){
      if(busy||solved||status.unlocked===false||selected.length!==length)return;
      setFlash('');
      let result;
      try{
        if(typeof actions.submit!=='function'){
          setFlash('Hierdie raaisel is tans nie beskikbaar nie.',true);return;
        }
        busy=true;updateSelection();
        result=actions.submit(selected.slice());
        if(result&&typeof result.then==='function'){
          result.then(dealWithResult).catch(()=>{busy=false;setFlash('Iets het verkeerd geloop. Probeer weer.',true);updateSelection()});
        }else dealWithResult(result);
      }catch(error){
        busy=false;setFlash('Iets het verkeerd geloop. Probeer weer.',true);updateSelection();
      }
    }
    function updateSelection(){
      count.textContent=selected.length+' / '+length;
      slots.replaceChildren();
      if(isPattern){
        if(selected.length===0)slots.append(node('span','ep-preview-placeholder','Tik ’n blokkie in die rooster.'));
        selected.forEach(id=>{
          const o=optionById.get(id), chip=node('span','ep-pattern-chip',o?.label||id);
          slots.append(chip);
        });
      }else{
        for(let j=0;j<length;j++){
          const id=selected[j],o=optionById.get(id);
          const slot=node('div','ep-slot'+(o?' ep-slot-filled':''));
          if(o){
            slot.append(choiceIcon(o,true));
            if(String(o.label||o.id)!==String(o.icon||o.label||o.id))slot.append(node('span','ep-slot-name',o.label||o.id));
            slot.setAttribute('aria-label','Posisie '+(j+1)+': '+(o.label||o.id));
          }else{
            slot.textContent=String(j+1);
            slot.setAttribute('aria-label','Leë posisie '+(j+1));
          }
          slots.append(slot);
        }
      }
      buttons.forEach((b,id)=>{
        const ix=selected.indexOf(id), active=ix>=0, occurrences=selected.filter(v=>v===id).length;
        b.classList.toggle('ep-option-selected',active);
        b.disabled=solved||busy||status.unlocked===false||(!isPattern&&!isCombo&&active);
        if(isPattern||!isCombo)b.setAttribute('aria-pressed',String(active));
        b._order.hidden=!active;
        b._order.textContent=isPattern?'✓':isCombo?String(occurrences):String(ix+1);
      });
      undo.disabled=busy||solved||!selected.length||status.unlocked===false;
      clear.disabled=undo.disabled;
      hintButton.disabled=busy||solved||status.unlocked===false;
      close.disabled=busy;
      submitButton.disabled=busy||solved||selected.length!==length||status.unlocked===false;
      submitButton.textContent=busy?'Besig…':'Kontroleer';
    }

    if(status.unlocked===false){
      rule.hidden=true;preview.hidden=true;grid.hidden=true;edit.hidden=true;actionsRow.hidden=true;hintBox.hidden=true;
      setFlash('Voltooi eers die vorige raaisel om hierdie voorwerp oop te maak.');
    }else if(solved){
      makeSuccess(null);
    }else{
      updateSelection();setFlash('');
    }
    return panel;
  }
  return {render};
});
