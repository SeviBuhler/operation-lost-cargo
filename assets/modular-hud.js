/* Independent HUD preferences. Legacy free placements remain valid. */
(() => {
  'use strict';
  const key='olc-hud-v1',root=$('hud'),limit=(v,a,b)=>Math.min(b,Math.max(a,v)),copy=v=>JSON.parse(JSON.stringify(v));
  const definitions=[['vitals','Leben & Panzerung','.tac-vitals','bottom'],['weapon','Waffe','#weaponHUD','free'],['skills','Fähigkeiten','#hudSkills','bottom'],['dash','Ausweichen','.tac-dash','bottom'],['map','Minimap','.tac-map','right'],['mission','Aufgaben','.tac-mission','right'],['radio','Funk','#radio','free']];
  const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function clean(raw){
    const out={desktop:{groups:{}},touch:{groups:{}}};
    for(const device of ['desktop','touch']){
      const p=out[device],input=raw?.[device];
      for(const [id,g] of Object.entries(input?.groups||{})){
        if(!/^(bottom|right|group[1-6])$/.test(id)||!g)continue;
        if((id==='bottom'||id==='right')&&g.removed===true){p.groups[id]={removed:true};continue}
        if(![g.x,g.y,g.width,g.scale,g.opacity].every(Number.isFinite))continue;
        p.groups[id]={name:String(g.name||'Bereich').slice(0,24),x:limit(g.x,0,1),y:limit(g.y,0,1),width:limit(g.width,.1,.9),scale:limit(g.scale,.5,1.6),opacity:limit(g.opacity,.2,1),visible:g.visible!==false,direction:g.direction==='column'?'column':'row'};
      }
      for(const [id] of definitions){
        const q=input?.[id];if(!q||![q.x,q.y,q.scale,q.opacity,q.width].every(Number.isFinite))continue;
        p[id]={x:limit(q.x,0,1),y:limit(q.y,0,1),scale:limit(q.scale,.5,1.6),opacity:limit(q.opacity,.2,1),width:limit(q.width,.03,.9),visible:q.visible!==false};
        if((q.dock==='bottom'||q.dock==='right'||Object.hasOwn(p.groups,q.dock))&&!p.groups[q.dock]?.removed)p[id].dock=q.dock;
        if(Number.isFinite(q.order))p[id].order=limit(Math.floor(q.order),0,20);
      }
    }
    return out;
  }
  let saved;try{saved=clean(JSON.parse(localStorage.getItem(key)))}catch{saved=clean(null)}
  let draft=null,editor=null,selected='weapon',editingDevice=null,returnTo=null,drop=null,dragging=false;
  const modules=definitions.map(([id,label,selector,defaultDock],index)=>{
    const node=document.querySelector(selector),home=document.createComment('HUD '+id),wrapper=document.createElement('div');
    node.before(home);wrapper.className='hud-custom-piece';wrapper.dataset.hudModule=id;
    return {id,label,node,home,wrapper,defaultDock,index,handle:null};
  });
  const native={bottom:$('hudVitalsPanel'),right:document.querySelector('.tac-right')},groupNodes=new Map(),outlines=new Map();
  const nativeExtra=[['hudShipHint','bottom'],['hudAlert','right']].map(([id,area])=>{const node=$(id);if(!node)return null;const home=document.createComment('HUD extra '+id);node.before(home);return {node,home,area}}).filter(Boolean);
  const device=()=>document.body.classList.contains('touch-device')?'touch':'desktop';
  const profile=()=> (draft||saved)[editingDevice||device()];
  const isGroup=()=>selected.startsWith('@');
  const groupId=()=>selected.slice(1);
  const dockOf=m=>profile()[m.id]?(profile()[m.id].dock||'free'):(profile().groups[m.defaultDock]?.removed?'free':m.defaultDock);
  const members=id=>modules.filter(m=>dockOf(m)===id).sort((a,b)=>(profile()[a.id]?.order??a.index)-(profile()[b.id]?.order??b.index));
  const isNative=id=>Object.hasOwn(native,id);
  const title=id=>profile().groups[id]?.name||(id==='bottom'?'Untere Leiste':id==='right'?'Rechter Bereich':'Bereich');
  const direction=id=>profile().groups[id]?.direction||(id==='right'?'column':'row');
  const areaNode=id=>groupNodes.get(id)||native[id];
  const customIds=()=>Object.keys(profile().groups).filter(id=>!isNative(id));
  function captureArea(id){
    const r=areaNode(id).getBoundingClientRect(),b=root.getBoundingClientRect();
    const fallback=id==='bottom'?{x:.14,y:.8,width:.72}:{x:.78,y:.025,width:.2};
    const bounds=r.width&&b.width?{x:limit((r.left-b.left)/b.width,0,1),y:limit((r.top-b.top)/b.height,0,1),width:limit(r.width/b.width,.1,.9)}:fallback;
    return {name:title(id),...bounds,scale:1,opacity:1,visible:true,direction:direction(id)};
  }
  function groupSettings(id){const q=profile().groups[id];return q?.removed?{...captureArea(id),removed:true}:q||captureArea(id)}
  function ensureGroup(id){
    const p=profile();if(p.groups[id]?.removed)return null;
    if(!p.groups[id]){
      const q=captureArea(id),list=members(id);for(const m of list){ensure(m).dock=id;ensure(m).order??=m.index}p.groups[id]=q;
    }
    return p.groups[id];
  }
  function restoreArea(id){delete profile().groups[id];apply();options();fields();$('hudEditorStatus').textContent='Standardbereich wiederhergestellt. Elemente können wieder eingerastet werden.'}
  function restore(m){if(m.node.parentElement===m.wrapper){m.home.after(m.node);m.node.classList.remove('hud-detached');m.wrapper.remove()}}
  function attach(m,parent){parent.appendChild(m.wrapper);if(m.node.parentElement!==m.wrapper){m.wrapper.appendChild(m.node);m.node.classList.add('hud-detached')}}
  function place(node,q,height){
    const b=root.getBoundingClientRect();if(!b.width||!b.height)return;
    node.style.left=Math.max(0,Math.min(b.width*q.x,b.width-b.width*q.width*q.scale))+'px';
    node.style.top=Math.max(0,Math.min(b.height*q.y,b.height-height))+'px';
  }
  function position(m,q){
    const b=root.getBoundingClientRect();Object.assign(m.wrapper.style,{width:b.width*q.width+'px',transform:'scale('+q.scale+')',zoom:'1',opacity:q.opacity,flex:'',order:''});
    m.wrapper.hidden=!q.visible;
    place(m.wrapper,q,m.node.getBoundingClientRect().height);
  }
  function groupNode(id){
    if(groupNodes.has(id))return groupNodes.get(id);
    const node=document.createElement('div');node.className='hud-group';node.dataset.hudGroup=id;root.appendChild(node);groupNodes.set(id,node);
    observer?.observe(node);
    return node;
  }
  function apply(){
    const p=profile(),b=root.getBoundingClientRect();
    if(!b.width||!b.height)return;
    // Hydrate default members before suppressing the original container.
    for(const id of Object.keys(native))if(p.groups[id]){
      for(const m of modules.filter(m=>!p[m.id]&&m.defaultDock===id)){if(p.groups[id].removed)free(m);else {ensure(m).dock=id;ensure(m).order=m.index}}
    }
    for(const [id,node] of Object.entries(native))node.classList.toggle('hud-native-suppressed',!!p.groups[id]);
    for(const [id,q] of Object.entries(p.groups)){
      if(q.removed)continue;
      const n=groupNode(id);n.hidden=!q.visible;n.style.width=q.width*100+'%';n.style.transform='scale('+q.scale+')';n.style.opacity=q.opacity;n.style.flexDirection=q.direction;
      n.classList.toggle('hud-group-empty',members(id).length===0);
    }
    for(const m of modules){
      const q=p[m.id];if(!q){restore(m);continue}
      const dock=q.dock,parent=dock?(p.groups[dock]&&!p.groups[dock].removed?groupNodes.get(dock):native[dock]):root;
      attach(m,parent||root);m.wrapper.classList.toggle('hud-docked-piece',!!dock);
      if(dock){
        const mapWidth=dock==='right'&&m.id==='map'?Math.min(100,q.width/(p.groups.right?.width||native.right.getBoundingClientRect().width/b.width||1)*100)+'%':'';
        Object.assign(m.wrapper.style,{left:'',top:'',width:mapWidth,transform:'none',zoom:String(q.scale),opacity:q.opacity,order:String(q.order??m.index),flex:direction(dock)==='row'?(q.width*100)+' 1 140px':'0 0 auto'});m.wrapper.hidden=!q.visible;
      }
    }
    for(const extra of nativeExtra){const node=p.groups[extra.area]&&!p.groups[extra.area].removed?groupNodes.get(extra.area):null;if(node){if(extra.node.parentElement!==node)node.appendChild(extra.node)}else if(extra.node.parentElement!==extra.home.parentElement)extra.home.after(extra.node)}
    for(const [id,node] of groupNodes){
      if(p.groups[id]&&!p.groups[id].removed)continue;
      observer?.unobserve(node);
      node.remove();
      groupNodes.delete(id);
    }
    syncMap();
    layout();
  }
  function layout(){
    if(!root.clientWidth||!root.clientHeight)return;
    const p=profile();
    for(const m of modules){const q=p[m.id];if(q&&!q.dock)position(m,q)}
    for(const [id,node] of groupNodes){
      if(!node.hidden)place(node,p.groups[id],node.getBoundingClientRect().height);
    }
    bounds();
  }
  function capture(m){
    const r=m.node.getBoundingClientRect(),b=root.getBoundingClientRect(),previous=profile()[m.id],scale=previous?.scale??1;
    if(!r.width||!b.width||!b.height){
      const area=profile().groups[dockOf(m)]||captureArea(isNative(m.defaultDock)?m.defaultDock:'bottom');
      return {x:previous?.x??area.x,y:previous?.y??area.y,width:previous?.width??.15,scale,opacity:previous?.opacity??1,visible:previous?.visible!==false};
    }
    return {x:limit((r.left-b.left)/b.width,0,1),y:limit((r.top-b.top)/b.height,0,1),width:limit(r.width/b.width/scale,.03,.9),scale,opacity:previous?.opacity??1,visible:previous?.visible!==false};
  }
  function ensure(m){return profile()[m.id]??=capture(m)}
  function free(m){const q=capture(m);profile()[m.id]=q;return q}
  function dock(m,target,index){
    if(target==='free'){free(m);apply();return}
    if(profile().groups[target]?.removed)return;
    if(!native[target]&&!profile().groups[target])return;
    const list=members(target).filter(n=>n!==m);
    // Capture every existing member before changing ownership or order.
    for(const n of list)ensure(n).dock=target;
    ensure(m).dock=target;list.splice(limit(index??list.length,0,list.length),0,m);
    list.forEach((n,i)=>{profile()[n.id].order=i});apply();
  }
  function createGroup(){
    if(!editor)return;
    const p=profile(),id=Array.from({length:6},(_,i)=>'group'+(i+1)).find(id=>!p.groups[id]);
    if(!id){$('hudEditorStatus').textContent='Bis zu sechs eigene Bereiche sind möglich.';return}
    p.groups[id]={name:'Bereich '+id.slice(-1),x:.25,y:.25,width:.5,scale:1,opacity:1,visible:true,direction:'row'};
    selected='@'+id;apply();options();fields();return id;
  }
  function deleteGroup(id){
    for(const m of members(id))free(m);
    if(isNative(id)){profile().groups[id]={removed:true};selected='@'+id}else {delete profile().groups[id];selected='weapon'}apply();options();fields();
  }
  function outline(id){
    if(outlines.has(id))return outlines.get(id);
    const n=document.createElement('button');n.type='button';n.className='hud-dock-outline';root.appendChild(n);outlines.set(id,n);
    n.classList.add('hud-group-handle');n.onclick=()=>select('@'+id);bindDrag(n,()=>select('@'+id),()=>groupSettings(id),change=>{Object.assign(ensureGroup(id),change);apply();fields()},false);
    return n;
  }
  function areaBounds(id){
    const r=areaNode(id).getBoundingClientRect();
    if(r.width&&r.height)return r;
    const b=root.getBoundingClientRect(),q=groupSettings(id);
    const width=b.width*q.width*q.scale,height=30;
    return {left:b.left+limit(b.width*q.x,0,Math.max(0,b.width-width)),
      top:b.top+limit(b.height*q.y,0,Math.max(0,b.height-height)),width,height};
  }
  function setRect(node,r){const b=root.getBoundingClientRect();Object.assign(node.style,{left:r.left-b.left+'px',top:r.top-b.top+'px',width:Math.max(36,r.width)+'px',height:Math.max(30,r.height)+'px'})}
  function bounds(){
    if(!editor)return;
    const ids=['bottom','right',...customIds()].filter(id=>!profile().groups[id]?.removed);
    for(const id of ids){const n=outline(id),r=areaBounds(id);setRect(n,r);n.textContent=title(id)+' · Bereich verschieben / einrasten';n.setAttribute('aria-label',title(id)+' als Gruppe verschieben');n.classList.toggle('hud-drop-active',drop?.id===id);n.classList.toggle('hud-group-selected',selected==='@'+id)}
    for(const [id,n] of outlines)if(!ids.includes(id)){n.remove();outlines.delete(id)}
    for(const m of modules){
      if(!m.handle)continue;
      const r=m.node.getBoundingClientRect();
      const slot=m.wrapper.getBoundingClientRect();
      const rect=r.width&&r.height?r:slot;
      m.handle.hidden=!rect.width||!rect.height;
      if(!m.handle.hidden)setRect(m.handle,rect);
      m.handle.setAttribute('aria-pressed',String(m.id===selected));
    }
    const marker=$('hudDropMarker');if(marker){marker.hidden=!drop;if(drop){const r=drop.rect,b=root.getBoundingClientRect();Object.assign(marker.style,{left:drop.x-b.left+'px',top:drop.y-b.top+'px',width:drop.vertical?'3px':r.width+'px',height:drop.vertical?drop.height+'px':'3px'});$('hudEditorStatus').textContent='Einrasten: '+title(drop.id)+' · Platz '+(drop.index+1)}}
  }
  function targetAt(x,y,m){
    const targets=[...customIds().reverse(),'bottom','right'].filter(id=>!profile().groups[id]?.removed);
    for(const id of targets){
      const r=areaBounds(id);if(x<r.left-10||x>r.left+r.width+10||y<r.top-10||y>r.top+r.height+10)continue;
      const list=members(id).filter(n=>n!==m),vertical=direction(id)==='row';
      const slots=list.map((n,index)=>({index,rect:(n.node.parentElement===n.wrapper?n.wrapper:n.node).getBoundingClientRect()}))
        .filter(({rect})=>rect.width&&rect.height);
      const slot=slots.find(({rect:a})=>vertical?(y<a.top+a.height+8&&x<a.left+a.width/2)||y<a.top-8:y<a.top+a.height/2);
      const next=slot?.rect,last=slots.at(-1)?.rect;
      return {id,index:slot?.index??list.length,rect:r,vertical,height:next?.height??last?.height??r.height,
        x:vertical?(next?.left??(last?last.left+last.width:r.left+8)):r.left,
        y:vertical?(next?.top??last?.top??r.top):(next?.top??(last?last.top+last.height:r.top+8))};
    }
    return null;
  }
  function bindDrag(handle,pick,startValue,change,canDock,module){
    handle.onpointerdown=e=>{
      if(e.button!==0)return;e.preventDefault();pick();const b=root.getBoundingClientRect(),q=copy(startValue()),start={x:e.clientX,y:e.clientY};let moved=false;
      handle.setPointerCapture(e.pointerId);
      handle.onpointermove=ev=>{
        if(ev.pointerId!==e.pointerId||Math.hypot(ev.clientX-start.x,ev.clientY-start.y)<4&&!moved)return;
        if(!moved){moved=true;dragging=true;if(canDock)profile()[module.id]=copy(q)}
        change({x:limit(q.x+(ev.clientX-start.x)/b.width,0,1),y:limit(q.y+(ev.clientY-start.y)/b.height,0,1)});
        drop=canDock?targetAt(ev.clientX,ev.clientY,module):null;bounds();
      };
      const end=commit=>{
        handle.onpointermove=null;handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=null;
        const target=drop;drop=null;dragging=false;if(commit&&moved&&target)dock(module,target.id,target.index);bounds();fields();
        if(editor)$('hudEditorStatus').textContent=commit&&target?'Eingerastet in '+title(target.id):'';
      };
      handle.onpointerup=()=>end(true);handle.onpointercancel=handle.onlostpointercapture=()=>end(false);
    };
  }
  function options(){
    const ids=['bottom','right',...customIds()];
    $('hudModule').innerHTML=modules.map(m=>'<option value="'+m.id+'">'+m.label+'</option>').join('')+ids.map(id=>'<option value="@'+id+'">▣ '+escape(title(id))+(profile().groups[id]?.removed?' (entfernt)':'')+'</option>').join('');
    $('hudDock').innerHTML='<option value="free">Frei platzieren</option>'+ids.filter(id=>!profile().groups[id]?.removed).map(id=>'<option value="'+id+'">'+escape(title(id))+'</option>').join('');
  }
  function fields(){
    if(!editor)return;const group=isGroup(),m=modules.find(m=>m.id===selected),q=group?groupSettings(groupId()):(profile()[selected]||capture(m));if(!q)return;
    const docked=!group&&dockOf(m)!=='free';$('hudModule').value=selected;
    for(const [id,value] of [['hudX',Math.round(q.x*100)],['hudY',Math.round(q.y*100)],['hudScale',Math.round(q.scale*100)],['hudOpacity',Math.round(q.opacity*100)],['hudWidth',Math.round(q.width*100)]]){$(id).value=value;$(id+'Value').textContent=value+'%'}
    const removed=!!q.removed;
    $('hudVisible').checked=q.visible;$('hudModuleDock').hidden=group;$('hudGroupControls').hidden=!group;
    $('hudWidth').min=group?'10':'3';
    $('hudX').disabled=$('hudY').disabled=docked||removed;$('hudDock').value=group?'free':dockOf(m);
    for(const id of ['hudWidth','hudScale','hudOpacity','hudVisible','hudGroupName','hudDirection','hudDeleteGroup'])$(id).disabled=removed;
    $('hudRestoreArea').hidden=!group||!isNative(groupId())||!profile().groups[groupId()];
    if(group){$('hudGroupName').value=q.name;$('hudDirection').value=q.direction}
    $('hudOrderBack').disabled=$('hudOrderForward').disabled=!docked;bounds();
  }
  function select(id){selected=id;fields()}
  function edit(change){
    if(isGroup()){const q=ensureGroup(groupId());if(!q)return;Object.assign(q,change)}else Object.assign(ensure(modules.find(m=>m.id===selected)),change);
    apply();fields();
  }
  function moveOrder(delta){const m=modules.find(m=>m.id===selected),target=dockOf(m),list=members(target),at=list.indexOf(m);dock(m,target,limit(at+delta,0,list.length-1));fields()}
  function close(commit){
    if(commit){try{localStorage.setItem(key,JSON.stringify(draft));saved=copy(draft)}catch{$('hudEditorStatus').textContent='Speichern fehlgeschlagen. Bitte erneut versuchen oder abbrechen.';return}}
    for(const m of modules){m.handle?.remove();m.handle=null}for(const n of outlines.values())n.remove();outlines.clear();$('hudDropMarker')?.remove();
    editor.remove();editor=null;draft=null;editingDevice=null;drop=null;dragging=false;
    document.body.classList.remove('hud-editing');clearRadio();apply();const back=returnTo;returnTo=null;back();
  }
  function open(back){
    if(editor)return;const previousMode=mode;clearInputs();mode='pause';editingDevice=device();draft=copy(saved);returnTo=()=>{mode=previousMode;back()};
    mode='play';tacticalHUD(performance.now());mode='pause';document.body.classList.add('hud-editing');
    $('radio').innerHTML=codecMarkup('SEVI','radioText');$('radioText').textContent='Hier Einsatzleitung. Sichere den nächsten Abschnitt.';
    editor=document.createElement('section');editor.id='hudEditor';editor.setAttribute('aria-label','HUD anpassen');
    editor.innerHTML='<button class="hud-editor-toggle" id="hudEditorToggle">REGLER AUSBLENDEN</button><div class="hud-editor-controls"><h2>HUD anpassen · '+(editingDevice==='touch'?'Smartphone':'Desktop')+'</h2><p>Elemente in einen markierten Bereich ziehen. Die helle Linie zeigt den Andockplatz. Gruppen am Rand ziehen oder unten auswählen.</p><label for="hudModule">Element / Gruppe</label><select id="hudModule"></select><div class="hud-editor-actions"><button id="hudNewGroup">+ NEUER BEREICH</button></div><div id="hudModuleDock"><label for="hudDock">Einrasten in</label><select id="hudDock"></select><div class="hud-editor-actions"><button id="hudDockApply">EINRASTEN / LÖSEN</button><button id="hudOrderBack">← FRÜHER</button><button id="hudOrderForward">SPÄTER →</button></div></div><div id="hudGroupControls"><label>Name <input id="hudGroupName" maxlength="24" aria-label="Bereichsname"></label><label>Anordnung <select id="hudDirection" aria-label="Gruppenanordnung"><option value="row">Nebeneinander</option><option value="column">Untereinander</option></select></label><div class="hud-editor-actions"><button id="hudDeleteGroup">BEREICH AUFLÖSEN</button><button id="hudRestoreArea">STANDARDBEREICH WIEDERHERSTELLEN</button></div></div>'+[['hudX','Links → rechts',0,100],['hudY','Oben → unten',0,100],['hudWidth','Breite',3,90],['hudScale','Grösse',50,160],['hudOpacity','Deckkraft',20,100]].map(([id,label,min,max])=>'<label>'+label+' <output id="'+id+'Value"></output><input id="'+id+'" aria-label="'+label+'" type="range" min="'+min+'" max="'+max+'"></label>').join('')+'<label>Anzeigen <input type="checkbox" id="hudVisible"></label><div class="hud-editor-actions"><button id="hudResetOne">AUSWAHL ZURÜCKSETZEN</button><button id="hudResetAll">ALLES ZURÜCKSETZEN</button></div><p>PC- und Smartphone-Layouts werden getrennt gespeichert.</p><p role="status" id="hudEditorStatus" class="hud-editor-status"></p><div class="hud-editor-actions"><button id="hudCancel">ABBRECHEN</button><button id="hudSave" class="hud-editor-primary">SPEICHERN</button></div></div>';
    document.body.appendChild(editor);const marker=document.createElement('div');marker.id='hudDropMarker';marker.hidden=true;root.appendChild(marker);
    for(const m of modules){const h=document.createElement('button');h.type='button';h.className='hud-edit-handle';h.innerHTML='<span>'+m.label+'</span>';h.setAttribute('aria-label',m.label+' verschieben');root.appendChild(h);m.handle=h;h.onclick=()=>select(m.id);bindDrag(h,()=>select(m.id),()=>capture(m),change=>{Object.assign(ensure(m),change);apply();fields()},true,m)}
    $('hudModule').onchange=e=>select(e.target.value);$('hudNewGroup').onclick=createGroup;$('hudDeleteGroup').onclick=()=>deleteGroup(groupId());
    $('hudDockApply').onclick=()=>{dock(modules.find(m=>m.id===selected),$('hudDock').value);fields()};
    $('hudOrderBack').onclick=()=>moveOrder(-1);$('hudOrderForward').onclick=()=>moveOrder(1);
    $('hudGroupName').oninput=e=>{const q=ensureGroup(groupId());if(!q)return;q.name=e.target.value.slice(0,24);apply();options();$('hudModule').value=selected;bounds()};
    $('hudDirection').onchange=e=>edit({direction:e.target.value});
    for(const [id,prop] of [['hudX','x'],['hudY','y'],['hudWidth','width'],['hudScale','scale'],['hudOpacity','opacity']])$(id).oninput=e=>edit({[prop]:Number(e.target.value)/100});
    $('hudVisible').onchange=e=>edit({visible:e.target.checked});
    $('hudRestoreArea').onclick=()=>restoreArea(groupId());
    $('hudResetOne').onclick=()=>{if(isGroup()){if(isNative(groupId()))restoreArea(groupId());else deleteGroup(groupId());return}delete profile()[selected];apply();fields()};
    $('hudResetAll').onclick=()=>{draft[editingDevice]={groups:{}};selected='weapon';apply();options();fields()};
    $('hudSave').onclick=()=>close(true);$('hudCancel').onclick=()=>close(false);
    $('hudEditorToggle').onclick=()=>{const c=editor.classList.toggle('hud-editor-collapsed');$('hudEditorToggle').textContent=c?'REGLER EINBLENDEN':'REGLER AUSBLENDEN'};
    apply();options();fields();$('hudModule').focus();requestAnimationFrame(bounds);
  }
  const originalPlacement=placeWeaponHUD;placeWeaponHUD=function(touch){if(editor)return;for(const m of modules)restore(m);originalPlacement(touch);apply()};
  const mapButton=$('mobileMap');
  function syncMap(){
    const open=mapButton?.getAttribute('aria-expanded')==='true';
    native.right.classList.toggle('mobile-map-open',open);
    groupNodes.get('right')?.classList.toggle('mobile-map-open',open);
  }
  if(mapButton)mapButton.onclick=()=>{
    mapButton.setAttribute('aria-expanded',String(mapButton.getAttribute('aria-expanded')!=='true'));
    syncMap();
    layout();
  };
  window.addEventListener('keydown',e=>{if(!editor)return;if(e.key==='Escape'){e.preventDefault();close(false)}e.stopImmediatePropagation()},{capture:true});
  window.addEventListener('resize',()=>{apply();fields()});
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(entries=>{
    if(!root.clientWidth||!root.clientHeight)return;
    if(entries.some(entry=>entry.target===root))apply();
    else if(!dragging)layout();
  });
  observer?.observe(root);
  for(const m of modules)observer?.observe(m.node);
  window.OLCHud={open,clean,apply,isEditing:()=>!!editor};apply();
})();

