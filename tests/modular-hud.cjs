const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../assets/modular-hud.js'),'utf8');
new vm.Script(source);
// Minimal DOM with real parent/sibling ownership, separate storage and pointer events.
function fixture(raw,extras=false){
  const ids=new Map(),selectors=new Map(),storage=new Map(),listeners={};let fail=false,backCount=0;
  class Node{
    constructor(){this.children=[];this.parentElement=null;this.style={};this.dataset={};this.hidden=false;this.attributes={};const set=new Set();this.classList={add:(...v)=>v.forEach(x=>set.add(x)),remove:(...v)=>v.forEach(x=>set.delete(x)),contains:v=>set.has(v),toggle:(v,force)=>{if(force===true){set.add(v);return true}if(force===false){set.delete(v);return false}if(set.has(v)){set.delete(v);return false}set.add(v);return true}}}
    appendChild(n){n.remove();n.parentElement=this;this.children.push(n);return n}
    prepend(n){n.remove();n.parentElement=this;this.children.unshift(n)}
    remove(){if(this.parentElement){const a=this.parentElement.children;a.splice(a.indexOf(this),1)}this.parentElement=null}
    before(n){const p=this.parentElement;n.remove();p.children.splice(p.children.indexOf(this),0,n);n.parentElement=p}
    after(n){const p=this.parentElement;n.remove();p.children.splice(p.children.indexOf(this)+1,0,n);n.parentElement=p}
    setAttribute(k,v){this.attributes[k]=v}
    getBoundingClientRect(){return this===root?{left:0,top:0,width:1280,height:720}:{left:20,top:30,width:200,height:80}}
    set innerHTML(v){this.html=v;for(const m of v.matchAll(/id="([^"]+)"/g)){const n=new Node();ids.set(m[1],n);this.appendChild(n)}}
    get innerHTML(){return this.html||''}
    querySelector(){return footer}
    focus(){}
    setPointerCapture(){}
  }
  const body=new Node(),root=new Node(),bottom=new Node(),right=new Node(),footer=new Node();
  const document={body,querySelector:s=>selectors.get(s),createElement:()=>new Node(),createComment:()=>new Node(),getElementById:id=>ids.get(id)};
  body.appendChild(root);root.appendChild(bottom);root.appendChild(right);ids.set('hud',root);ids.set('hudVitalsPanel',bottom);selectors.set('.tac-right',right);ids.set('box',new Node());
  for(const [id,s] of [['vitals','.tac-vitals'],['weapon','#weaponHUD'],['skills','#hudSkills'],['dash','.tac-dash'],['map','.tac-map'],['mission','.tac-mission'],['radio','#radio']]){const n=new Node();(id==='radio'?body:['vitals','skills','dash'].includes(id)?bottom:['map','mission'].includes(id)?right:root).appendChild(n);selectors.set(s,n);if(s[0]==='#')ids.set(s.slice(1),n)}
  ids.set('radioText',new Node());
  if(extras){for(const [id,parent] of [['hudShipHint',bottom],['hudAlert',right]]){const n=new Node();ids.set(id,n);parent.appendChild(n)}const map=new Node();map.originalClicks=0;map.onclick=()=>map.originalClicks++;ids.set('mobileMap',map)}
  if(raw!==undefined)storage.set('olc-hud-v1',typeof raw==='string'?raw:JSON.stringify(raw));
  const sandbox={document,console,performance:{now:()=>0},requestAnimationFrame:fn=>fn(),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('quota');storage.set(k,v)}},$:(id)=>ids.get(id),mode:'play',clearInputs(){},clearRadio(){ids.get('radio').innerHTML=''},tacticalHUD(){},codecMarkup:()=>'<div id="radioText"></div>',settingsMenu(){},placeWeaponHUD(){},addEventListener:(name,fn)=>{(listeners[name]??=[]).push(fn)}};
  sandbox.window=sandbox;const ctx=vm.createContext(sandbox);vm.runInContext(source,ctx);
  return {hud:sandbox.OLCHud,ids,root,body,storage,listeners,selectors,ctx,open(){sandbox.OLCHud.open(()=>backCount++)},setFail(v){fail=v},get back(){return backCount}};
}
const q={x:.3,y:.2,width:.2,scale:.8,opacity:.6,visible:true};
let f=fixture({desktop:{weapon:q},touch:{}});
assert.equal(f.selectors.get('#weaponHUD').parentElement.dataset.hudModule,'weapon');
assert.equal(f.selectors.get('.tac-vitals').parentElement,f.root.children[0]);
f.ctx.settingsMenu(()=>{});assert.ok(f.ids.get('box').querySelector().children.some(n=>n.textContent==='HUD ANPASSEN'));
f.open();assert.equal(f.ids.get('hudScale').value,80);assert.equal(f.ctx.mode,'pause');
f.ids.get('hudX').oninput({target:{value:'70'}});assert.equal(f.ids.get('hudX').value,70);
f.ids.get('hudCancel').onclick();assert.equal(f.back,1);assert.equal(JSON.parse(f.storage.get('olc-hud-v1')).desktop.weapon.x,.3);
assert.equal(f.selectors.get('#weaponHUD').parentElement.style.left,'384px');
console.log('PASS saved placement, real DOM ownership, editor pause and cancellation');
f.open();f.ids.get('hudScale').oninput({target:{value:'120'}});f.ids.get('hudOpacity').oninput({target:{value:'40'}});f.ids.get('hudVisible').onchange({target:{checked:false}});f.ids.get('hudSave').onclick();
let saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.equal(saved.desktop.weapon.scale,1.2);assert.equal(saved.desktop.weapon.opacity,.4);assert.equal(saved.desktop.weapon.visible,false);assert.equal(f.selectors.get('#weaponHUD').parentElement.hidden,true);
f.body.classList.add('touch-device');f.hud.apply();assert.equal(f.selectors.get('#weaponHUD').parentElement,f.root);
f.open();assert.equal(f.ids.get('hudScale').value,100);f.ids.get('hudScale').oninput({target:{value:'65'}});f.ids.get('hudSave').onclick();
saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.equal(saved.touch.weapon.scale,.65);assert.equal(saved.desktop.weapon.scale,1.2);
f.body.classList.remove('touch-device');f.hud.apply();assert.equal(f.selectors.get('#weaponHUD').parentElement.style.transform,'scale(1.2)');
console.log('PASS scale, transparency, hide and independent desktop/touch settings');
f.open();f.ids.get('hudResetAll').onclick();f.setFail(true);f.ids.get('hudSave').onclick();assert.match(f.ids.get('hudEditorStatus').textContent,/fehlgeschlagen/);assert.equal(f.hud.isEditing(),true);f.setFail(false);f.ids.get('hudSave').onclick();assert.equal(f.hud.isEditing(),false);saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.deepEqual(saved.desktop,{groups:{}});assert.equal(saved.touch.weapon.scale,.65);
console.log('PASS reset only active device, storage error keeps editor open and retry works');
f=fixture('{broken');assert.doesNotThrow(()=>f.hud.apply());f.open();f.ids.get('hudX').oninput({target:{value:'100'}});f.ids.get('hudY').oninput({target:{value:'100'}});f.ids.get('hudScale').oninput({target:{value:'160'}});
const wrapper=f.selectors.get('#weaponHUD').parentElement;assert.equal(parseFloat(wrapper.style.left),960);assert.equal(parseFloat(wrapper.style.top),640);
f.listeners.keydown[0]({key:'Escape',preventDefault(){},stopImmediatePropagation(){}});assert.equal(f.hud.isEditing(),false);assert.equal(f.selectors.get('#weaponHUD').parentElement,f.root);
assert.deepEqual(JSON.parse(JSON.stringify(f.hud.clean({desktop:{weapon:{...q,x:5,y:-1,scale:99,opacity:0,width:2},radio:{...q,x:'invalid'}},touch:{}}))).desktop,{groups:{},weapon:{x:1,y:0,width:.9,scale:1.6,opacity:.2,visible:true}});
console.log('PASS corrupt preferences, numeric validation, edge clamping and Escape rollback');
f=fixture();f.open();const h=f.root.children.find(n=>n.attributes['aria-label']==='Waffe verschieben');h.onpointerdown({button:0,pointerId:7,clientX:20,clientY:30,preventDefault(){}});h.onpointermove({pointerId:7,clientX:340,clientY:102});h.onpointerup();f.ids.get('hudSave').onclick();saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.ok(Math.abs(saved.desktop.weapon.x-(20/1280+.25))<1e-9);assert.ok(Math.abs(saved.desktop.weapon.y-(30/720+.1))<1e-9);assert.equal(h.onpointermove,null);
console.log('PASS pointer dragging stores relative positions and releases movement');
// Group workflow uses the same editor controls as mouse/touch/keyboard input.
function choose(id){f.ids.get('hudModule').onchange({target:{value:id}})}
function dockTo(id,target){choose(id);f.ids.get('hudDock').value=target;f.ids.get('hudDockApply').onclick()}
f=fixture();f.open();const id=f.ids.get('hudNewGroup').onclick();assert.equal(id,'group1');
f.ids.get('hudGroupName').oninput({target:{value:'Kampf'}});
dockTo('vitals',id);dockTo('skills',id);dockTo('dash',id);
const group=f.root.children.find(n=>n.dataset.hudGroup===id);assert.ok(group);
assert.equal(group.children.length,3);for(const selector of ['.tac-vitals','#hudSkills','.tac-dash'])assert.equal(f.selectors.get(selector).parentElement.parentElement,group);
choose('dash');f.ids.get('hudOrderBack').onclick();
choose('@'+id);f.ids.get('hudScale').oninput({target:{value:'125'}});f.ids.get('hudOpacity').oninput({target:{value:'55'}});f.ids.get('hudDirection').onchange({target:{value:'column'}});
f.ids.get('hudSave').onclick();saved=JSON.parse(f.storage.get('olc-hud-v1'));
assert.equal(saved.desktop.groups.group1.name,'Kampf');assert.equal(saved.desktop.groups.group1.scale,1.25);assert.equal(saved.desktop.groups.group1.opacity,.55);assert.equal(saved.desktop.groups.group1.direction,'column');
assert.equal(saved.desktop.vitals.order,0);assert.equal(saved.desktop.dash.order,1);assert.equal(saved.desktop.skills.order,2);
f=fixture(saved);assert.equal(f.selectors.get('.tac-vitals').parentElement.parentElement.dataset.hudGroup,'group1');
f.open();dockTo('vitals','free');assert.equal(f.selectors.get('.tac-vitals').parentElement.parentElement,f.root);
dockTo('vitals','bottom');assert.equal(f.selectors.get('.tac-vitals').parentElement.parentElement,f.ids.get('hudVitalsPanel'));
dockTo('vitals','group1');assert.equal(f.selectors.get('.tac-vitals').parentElement.parentElement.dataset.hudGroup,'group1');
f.ids.get('hudSave').onclick();saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.equal(saved.desktop.vitals.dock,'group1');
console.log('PASS create named group, dock three elements, reorder, style, persist, reload and redock');
f.open();choose('@group1');f.ids.get('hudDeleteGroup').onclick();for(const m of ['vitals','skills','dash'])assert.equal(f.root.children.filter(n=>n.dataset.hudModule===m).length,1);
f.ids.get('hudCancel').onclick();assert.equal(f.selectors.get('.tac-vitals').parentElement.parentElement.dataset.hudGroup,'group1');
f.open();choose('@group1');f.ids.get('hudDeleteGroup').onclick();f.ids.get('hudSave').onclick();saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.deepEqual(saved.desktop.groups,{});assert.equal(saved.desktop.vitals.dock,undefined);
console.log('PASS dissolve preserves elements; cancel restores group; save persists dissolution');
f=fixture();f.open();const dragHandle=f.root.children.find(n=>n.attributes['aria-label']==='Waffe verschieben');
dragHandle.onpointerdown({button:0,pointerId:8,clientX:20,clientY:30,preventDefault(){}});
for(let x=60;x<=340;x+=40)dragHandle.onpointermove({pointerId:8,clientX:x,clientY:180});
dragHandle.onpointerup();f.ids.get('hudSave').onclick();saved=JSON.parse(f.storage.get('olc-hud-v1'));
assert.ok(Math.abs(saved.desktop.weapon.x-340/1280)<1e-9,'drag uses initial anchor, not cumulative positions');
assert.ok(Math.abs(saved.desktop.weapon.y-180/720)<1e-9);
console.log('PASS repeated pointer moves preserve the original drag anchor');
f=fixture({desktop:{weapon:{...q,scale:.75}},touch:{}});f.open();const scaledHandle=f.root.children.find(n=>n.attributes['aria-label']==='Waffe verschieben');
scaledHandle.onpointerdown({button:0,pointerId:9,clientX:20,clientY:30,preventDefault(){}});scaledHandle.onpointermove({pointerId:9,clientX:340,clientY:180});scaledHandle.onpointerup();f.ids.get('hudSave').onclick();
assert.equal(JSON.parse(f.storage.get('olc-hud-v1')).desktop.weapon.scale,.75);
console.log('PASS dragging preserves an element\'s individual scale');
const unsafe={desktop:{groups:{group1:{name:'Valid',x:2,y:-1,width:2,scale:3,opacity:0,direction:'bad'},bad:{x:0}},weapon:{...q,dock:'bad'},vitals:{...q,dock:'group1',order:7.9}},touch:{}};
const validated=f.hud.clean(unsafe);assert.equal(validated.desktop.groups.group1.width,.9);assert.equal(validated.desktop.groups.group1.x,1);assert.equal(validated.desktop.groups.group1.direction,'row');assert.equal(validated.desktop.weapon.dock,undefined);assert.equal(validated.desktop.vitals.dock,'group1');assert.equal(validated.desktop.vitals.order,7);
f=fixture();f.open();for(let i=0;i<6;i++)f.ids.get('hudNewGroup').onclick();assert.equal(f.ids.get('hudNewGroup').onclick(),undefined);assert.match(f.ids.get('hudEditorStatus').textContent,/sechs/);f.ids.get('hudCancel').onclick();assert.equal(f.root.children.some(n=>n.dataset.hudGroup),false);
console.log('PASS bounded groups, validated docks, legacy migration and cancellation cleanup');
f=fixture(undefined,true);f.open();choose('@bottom');assert.equal(f.ids.get('hudX').disabled,false);assert.ok(f.ids.get('hudModule').innerHTML.includes('value="@right"'));
f.ids.get('hudX').oninput({target:{value:'22'}});f.ids.get('hudScale').oninput({target:{value:'80'}});f.ids.get('hudOpacity').oninput({target:{value:'45'}});f.ids.get('hudDirection').onchange({target:{value:'column'}});
f.ids.get('hudGroupName').oninput({target:{value:'Statusbereich'}});
let area=f.root.children.find(n=>n.dataset.hudGroup==='bottom');assert.ok(area);assert.equal(f.ids.get('hudVitalsPanel').classList.contains('hud-native-suppressed'),true);
for(const selector of ['.tac-vitals','#hudSkills','.tac-dash'])assert.equal(f.selectors.get(selector).parentElement.parentElement,area);
assert.equal(f.ids.get('hudShipHint').parentElement,area);assert.equal(area.style.transform,'scale(0.8)');assert.equal(area.style.opacity,.45);assert.equal(area.style.flexDirection,'column');
f.ids.get('hudVisible').onchange({target:{checked:false}});assert.equal(area.hidden,true);f.ids.get('hudVisible').onchange({target:{checked:true}});
dockTo('vitals','free');dockTo('vitals','bottom');assert.equal(f.selectors.get('.tac-vitals').parentElement.parentElement,area,'redock into customized native area');
choose('@right');f.ids.get('hudY').oninput({target:{value:'30'}});const rightArea=f.root.children.find(n=>n.dataset.hudGroup==='right');assert.ok(rightArea);assert.equal(f.ids.get('hudAlert').parentElement,rightArea);
f.ids.get('mobileMap').onclick({});assert.equal(rightArea.classList.contains('mobile-map-open'),true);
f.ids.get('hudSave').onclick();saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.equal(saved.desktop.groups.bottom.name,'Statusbereich');assert.equal(saved.desktop.groups.bottom.x,.22);assert.equal(saved.desktop.groups.bottom.scale,.8);assert.equal(saved.desktop.groups.bottom.opacity,.45);assert.equal(saved.desktop.groups.right.y,.3);
f=fixture(saved,true);assert.equal(f.ids.get('hudVitalsPanel').classList.contains('hud-native-suppressed'),true);assert.equal(f.ids.get('hudShipHint').parentElement.dataset.hudGroup,'bottom');
console.log('PASS existing bottom/right areas edit, hide, rename, style, redock and reload with ship hint and minimap control');
f.open();choose('@bottom');f.ids.get('hudDeleteGroup').onclick();assert.equal(f.ids.get('hudRestoreArea').hidden,false);assert.equal(f.ids.get('hudScale').disabled,true);assert.equal(f.root.children.some(n=>n.dataset.hudGroup==='bottom'),false);
for(const selector of ['.tac-vitals','#hudSkills','.tac-dash'])assert.equal(f.selectors.get(selector).parentElement.parentElement,f.root);
assert.ok(!f.ids.get('hudDock').innerHTML.includes('value="bottom"'));assert.ok(f.ids.get('hudModule').innerHTML.includes('(entfernt)'));
f.ids.get('hudCancel').onclick();assert.equal(f.selectors.get('.tac-vitals').parentElement.parentElement.dataset.hudGroup,'bottom');
f.open();for(const id of ['bottom','right']){choose('@'+id);f.ids.get('hudDeleteGroup').onclick()}f.ids.get('hudSave').onclick();saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.deepEqual(saved.desktop.groups.bottom,{removed:true});assert.deepEqual(saved.desktop.groups.right,{removed:true});
f=fixture(saved,true);assert.equal(f.ids.get('hudVitalsPanel').classList.contains('hud-native-suppressed'),true);for(const m of ['vitals','skills','dash','map','mission'])assert.equal(f.root.children.filter(n=>n.dataset.hudModule===m).length,1);
f.open();choose('@bottom');f.ids.get('hudRestoreArea').onclick();assert.equal(f.ids.get('hudVitalsPanel').classList.contains('hud-native-suppressed'),false);assert.ok(f.ids.get('hudDock').innerHTML.includes('value="bottom"'));dockTo('vitals','bottom');assert.equal(f.selectors.get('.tac-vitals').parentElement.parentElement,f.ids.get('hudVitalsPanel'));
choose('@right');f.ids.get('hudRestoreArea').onclick();f.ids.get('mobileMap').onclick({});assert.equal(f.ids.get('mobileMap').originalClicks,1);
f.ids.get('hudSave').onclick();saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.equal(saved.desktop.groups.bottom,undefined);assert.equal(saved.desktop.groups.right,undefined);
console.log('PASS remove native areas without losing elements, cancel, persisted removal, restore and dock again');
f=fixture();f.open();const nativeHandle=f.root.children.find(n=>n.attributes['aria-label']==='Untere Leiste als Gruppe verschieben');nativeHandle.onpointerdown({button:0,pointerId:10,clientX:20,clientY:30,preventDefault(){}});nativeHandle.onpointermove({pointerId:10,clientX:340,clientY:180});nativeHandle.onpointerup();f.ids.get('hudSave').onclick();saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.ok(saved.desktop.groups.bottom.x>0);assert.equal(saved.desktop.vitals.dock,'bottom');
f.open();choose('@bottom');f.ids.get('hudResetOne').onclick();assert.equal(f.ids.get('hudVitalsPanel').classList.contains('hud-native-suppressed'),false);f.ids.get('hudSave').onclick();assert.equal(JSON.parse(f.storage.get('olc-hud-v1')).desktop.groups.bottom,undefined);
const eight={desktop:{groups:Object.fromEntries([...Array.from({length:6},(_,i)=>['group'+(i+1),{...q,name:'G',direction:'row'}]),['bottom',{...q,name:'B'}],['right',{removed:true}]])},touch:{}};
const eightClean=f.hud.clean(eight);assert.equal(Object.keys(eightClean.desktop.groups).length,8);assert.equal(eightClean.desktop.groups.right.removed,true);
console.log('PASS dragging and resetting native containers; all six custom groups coexist with both native configurations');
const crossProfile={desktop:{groups:{bottom:{...q,name:'PC unten',direction:'row'}},vitals:{...q,dock:'bottom'},skills:{...q,dock:'bottom'},dash:{...q,dock:'bottom'},map:{...q,dock:'right'},mission:{...q,dock:'right'}},touch:{groups:{right:{...q,name:'Mobil rechts',direction:'column'}},vitals:{...q,dock:'bottom'},map:{...q,dock:'right'},mission:{...q,dock:'right'}}};
f=fixture(crossProfile,true);
for(let i=0;i<6;i++){
  const touch=i%2===0;f.body.classList.toggle('touch-device',touch);f.ctx.placeWeaponHUD(touch);
  for(const selector of ['.tac-vitals','#hudSkills','.tac-dash','.tac-map','.tac-mission']){let n=f.selectors.get(selector);while(n&&n!==f.root)n=n.parentElement;assert.equal(n,f.root,selector+' remains connected after device switch '+i)}
  assert.equal(f.selectors.get('.tac-map').parentElement.parentElement,touch?f.root.children.find(n=>n.dataset.hudGroup==='right'):f.selectors.get('.tac-right'));
}
console.log('PASS switching profiles never deletes modules with a native dock and a stale custom container');
// Exercise campaign pickup in the real game VM, then guard the endgame pickup sites.
const {run}=require('./progression.cjs');
run("let hudTestCalls=0;say=()=>hudTestCalls++;combatText=()=>{};acquire('snacks');assert.equal(hudTestCalls,0);");
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
for(const snippet of ["say('Forschungskern geborgen:","say('Forschungsmodul geborgen:","say('Fracht geborgen.')","+' geborgen')"] )assert.ok(!html.includes(snippet),snippet);
assert.ok(html.includes("say('Extraktion frei. Bonus-Ausrüstung geborgen.')"));
console.log('PASS loot pickup bypasses radio; extraction dialogue remains');


