/* Modular HUD: independent local preferences, never part of a run/profile save. */
(() => {
  'use strict';
  const key='olc-hud-v1', root=$('hud');
  const definitions=[['vitals','Leben & Panzerung','.tac-vitals'],['weapon','Waffe','#weaponHUD'],['skills','Fähigkeiten','#hudSkills'],['dash','Ausweichen','.tac-dash'],['map','Minimap','.tac-map'],['mission','Aufgaben','.tac-mission'],['radio','Funk','#radio']];
  const copy=v=>JSON.parse(JSON.stringify(v));
  const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
  function clean(raw){
    const out={desktop:{},touch:{}};
    for(const device of ['desktop','touch'])for(const [id] of definitions){
      const q=raw?.[device]?.[id];
      if(!q||![q.x,q.y,q.scale,q.opacity,q.width].every(Number.isFinite))continue;
      out[device][id]={x:limit(q.x,0,1),y:limit(q.y,0,1),scale:limit(q.scale,.5,1.6),opacity:limit(q.opacity,.2,1),width:limit(q.width,.03,.9),visible:q.visible!==false};
    }
    return out;
  }
  let saved;try{saved=clean(JSON.parse(localStorage.getItem(key)))}catch{saved=clean(null)}
  let draft=null, editor=null, selected='weapon', editingDevice=null, returnTo=null;
  const modules=definitions.map(([id,label,selector])=>{
    const node=document.querySelector(selector),home=document.createComment('HUD '+id),wrapper=document.createElement('div');
    node.before(home);wrapper.className='hud-custom-piece';wrapper.dataset.hudModule=id;
    return {id,label,node,home,wrapper,handle:null};
  });
  const device=()=>document.body.classList.contains('touch-device')?'touch':'desktop';
  const profile=()=> (draft||saved)[editingDevice||device()];
  function detach(m){if(m.node.parentElement!==m.wrapper){root.appendChild(m.wrapper);m.wrapper.appendChild(m.node);m.node.classList.add('hud-detached')}}
  function restore(m){if(m.node.parentElement===m.wrapper){m.home.after(m.node);m.node.classList.remove('hud-detached');m.wrapper.remove()}}
  function position(m,q){
    const box=root.getBoundingClientRect();if(!box.width||!box.height)return;
    m.wrapper.style.width=(box.width*q.width)+'px';m.wrapper.style.transform='scale('+q.scale+')';
    // Clamp the rendered rectangle; preserve the preferred position across resizes.
    const height=m.node.getBoundingClientRect().height;
    m.wrapper.style.left=Math.max(0,Math.min(box.width*q.x,box.width-box.width*q.width*q.scale))+'px';
    m.wrapper.style.top=Math.max(0,Math.min(box.height*q.y,box.height-height))+'px';
    m.wrapper.style.opacity=q.opacity;m.wrapper.hidden=!q.visible;
  }
  function apply(){
    for(const m of modules){const q=profile()[m.id];if(q){detach(m);position(m,q)}else restore(m)}
    if(editor)bounds();
  }
  function capture(m){
    const r=m.node.getBoundingClientRect(),b=root.getBoundingClientRect();
    return {x:limit((r.left-b.left)/b.width,0,1),y:limit((r.top-b.top)/b.height,0,1),width:limit(r.width/b.width,.03,.9),scale:1,opacity:1,visible:true};
  }
  function bounds(){
    const b=root.getBoundingClientRect();
    for(const m of modules){if(!m.handle)continue;const r=m.node.getBoundingClientRect();
      Object.assign(m.handle.style,{left:(r.left-b.left)+'px',top:(r.top-b.top)+'px',width:Math.max(30,r.width)+'px',height:Math.max(24,r.height)+'px'});
      m.handle.setAttribute('aria-pressed',String(m.id===selected));
    }
  }
  function fields(){
    const m=modules.find(m=>m.id===selected),q=profile()[selected]||capture(m);
    $('hudModule').value=selected;
    for(const [id,value] of [['hudX',Math.round(q.x*100)],['hudY',Math.round(q.y*100)],['hudScale',Math.round(q.scale*100)],['hudOpacity',Math.round(q.opacity*100)]]){
      $(id).value=value;$(id+'Value').textContent=value+'%';
    }
    $('hudVisible').checked=q.visible;bounds();
  }
  function select(id){selected=id;fields()}
  function edit(change){const m=modules.find(m=>m.id===selected);profile()[selected]??=capture(m);Object.assign(profile()[selected],change);apply();fields()}
  function close(commit){
    if(commit){try{localStorage.setItem(key,JSON.stringify(draft));saved=copy(draft)}catch{$('hudEditorStatus').textContent='Speichern fehlgeschlagen. Bitte erneut versuchen oder abbrechen.';return}}
    for(const m of modules){m.handle?.remove();m.handle=null}
    editor.remove();editor=null;draft=null;editingDevice=null;
    document.body.classList.remove('hud-editing');clearRadio();apply();const back=returnTo;returnTo=null;back();
  }
  function open(back){
    if(editor)return;
    clearInputs();mode='pause';editingDevice=device();draft=copy(saved);returnTo=back;
    // The game is frozen, while real HUD content and a sample transmission remain visible.
    const old=mode;mode='play';tacticalHUD(performance.now()+1000);mode=old;
    document.body.classList.add('hud-editing');
    $('radio').innerHTML=codecMarkup('SEVI','radioText');$('radioText').textContent='Hier Einsatzleitung. Sichere den nächsten Abschnitt.';
    editor=document.createElement('section');editor.id='hudEditor';editor.setAttribute('aria-label','HUD anpassen');
    editor.innerHTML='<button class="hud-editor-toggle" id="hudEditorToggle">REGLER AUSBLENDEN</button><div class="hud-editor-controls"><h2>HUD anpassen · '+(editingDevice==='touch'?'Smartphone':'Desktop')+'</h2><p>Bereich anklicken und ziehen oder die Regler verwenden. Das Spiel ist pausiert.</p><label for="hudModule">Bereich</label><select id="hudModule">'+modules.map(m=>'<option value="'+m.id+'">'+m.label+'</option>').join('')+'</select>'+[['hudX','Links → rechts',0,100],['hudY','Oben → unten',0,100],['hudScale','Grösse',50,160],['hudOpacity','Deckkraft',20,100]].map(([id,label,min,max])=>'<label>'+label+' <output id="'+id+'Value"></output><input id="'+id+'" aria-label="'+label+'" type="range" min="'+min+'" max="'+max+'"></label>').join('')+'<label>Anzeigen <input type="checkbox" id="hudVisible"></label><div class="hud-editor-actions"><button id="hudResetOne">BEREICH ZURÜCKSETZEN</button><button id="hudResetAll">ALLES ZURÜCKSETZEN</button></div><p>Layouts für PC und Smartphone werden getrennt auf diesem Gerät gespeichert.</p><p role="status" id="hudEditorStatus" class="hud-editor-status"></p><div class="hud-editor-actions"><button id="hudCancel">ABBRECHEN</button><button id="hudSave" class="hud-editor-primary">SPEICHERN</button></div></div>';
    document.body.appendChild(editor);
    for(const m of modules){
      const h=document.createElement('button');h.type='button';h.className='hud-edit-handle';h.innerHTML='<span>'+m.label+'</span>';h.setAttribute('aria-label',m.label+' verschieben');root.appendChild(h);m.handle=h;
      h.onclick=()=>select(m.id);
      h.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();select(m.id);const start={x:e.clientX,y:e.clientY,q:copy(profile()[m.id]||capture(m))},b=root.getBoundingClientRect();h.setPointerCapture(e.pointerId);
        h.onpointermove=ev=>{if(ev.pointerId!==e.pointerId)return;edit({x:limit(start.q.x+(ev.clientX-start.x)/b.width,0,1),y:limit(start.q.y+(ev.clientY-start.y)/b.height,0,1)})};
        h.onpointerup=h.onpointercancel=h.onlostpointercapture=()=>{h.onpointermove=null};
      };
    }
    $('hudModule').onchange=e=>select(e.target.value);
    for(const [id,prop] of [['hudX','x'],['hudY','y'],['hudScale','scale'],['hudOpacity','opacity']])$(id).oninput=e=>edit({[prop]:Number(e.target.value)/100});
    $('hudVisible').onchange=e=>edit({visible:e.target.checked});
    $('hudResetOne').onclick=()=>{delete profile()[selected];apply();fields()};
    $('hudResetAll').onclick=()=>{draft[editingDevice]={};apply();fields()};
    $('hudSave').onclick=()=>close(true);$('hudCancel').onclick=()=>close(false);
    $('hudEditorToggle').onclick=()=>{const collapsed=editor.classList.toggle('hud-editor-collapsed');$('hudEditorToggle').textContent=collapsed?'REGLER EINBLENDEN':'REGLER AUSBLENDEN'};
    apply();fields();$('hudModule').focus();requestAnimationFrame(bounds);
  }
  const originalSettings=settingsMenu;
  settingsMenu=function(back){originalSettings(back);const button=document.createElement('button');button.id='customizeHUD';button.textContent='HUD ANPASSEN';button.onclick=()=>open(()=>settingsMenu(back));($('box').querySelector('.mobile-footer')||$('box').querySelector('.footerui')).prepend(button)};
  const originalPlacement=placeWeaponHUD;
  placeWeaponHUD=function(touch){if(editor)return;for(const m of modules)restore(m);originalPlacement(touch);apply()};
  // Capture prevents game/menu hotkeys from acting while the layout editor is open.
  window.addEventListener('keydown',e=>{if(!editor)return;if(e.key==='Escape'){e.preventDefault();close(false)}e.stopImmediatePropagation()},{capture:true});
  window.addEventListener('resize',()=>{apply();if(editor)fields()});
  if(typeof ResizeObserver!=='undefined'){
    const observer=new ResizeObserver(()=>{for(const m of modules){const q=profile()[m.id];if(q)position(m,q)}if(editor)bounds()});
    for(const m of modules)observer.observe(m.node);
  }
  window.OLCHud={open,clean,apply,isEditing:()=>!!editor};apply();
})();
