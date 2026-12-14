const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../assets/modular-hud.js'),'utf8');
new vm.Script(source);
// Minimal DOM with real parent/sibling ownership, separate storage and pointer events.
function fixture(raw){
  const ids=new Map(),selectors=new Map(),storage=new Map(),listeners={};let fail=false,backCount=0;
  class Node{
    constructor(){this.children=[];this.parentElement=null;this.style={};this.dataset={};this.hidden=false;this.attributes={};const set=new Set();this.classList={add:(...v)=>v.forEach(x=>set.add(x)),remove:(...v)=>v.forEach(x=>set.delete(x)),contains:v=>set.has(v),toggle:v=>{if(set.has(v)){set.delete(v);return false}set.add(v);return true}}}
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
  body.appendChild(root);root.appendChild(bottom);root.appendChild(right);ids.set('hud',root);ids.set('box',new Node());
  for(const [id,s] of [['vitals','.tac-vitals'],['weapon','#weaponHUD'],['skills','#hudSkills'],['dash','.tac-dash'],['map','.tac-map'],['mission','.tac-mission'],['radio','#radio']]){const n=new Node();(id==='radio'?body:['vitals','skills','dash'].includes(id)?bottom:['map','mission'].includes(id)?right:root).appendChild(n);selectors.set(s,n);if(s[0]==='#')ids.set(s.slice(1),n)}
  ids.set('radioText',new Node());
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
f.open();f.ids.get('hudResetAll').onclick();f.setFail(true);f.ids.get('hudSave').onclick();assert.match(f.ids.get('hudEditorStatus').textContent,/fehlgeschlagen/);assert.equal(f.hud.isEditing(),true);f.setFail(false);f.ids.get('hudSave').onclick();assert.equal(f.hud.isEditing(),false);saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.deepEqual(saved.desktop,{});assert.equal(saved.touch.weapon.scale,.65);
console.log('PASS reset only active device, storage error keeps editor open and retry works');
f=fixture('{broken');assert.doesNotThrow(()=>f.hud.apply());f.open();f.ids.get('hudX').oninput({target:{value:'100'}});f.ids.get('hudY').oninput({target:{value:'100'}});f.ids.get('hudScale').oninput({target:{value:'160'}});
const wrapper=f.selectors.get('#weaponHUD').parentElement;assert.equal(parseFloat(wrapper.style.left),960);assert.equal(parseFloat(wrapper.style.top),640);
f.listeners.keydown[0]({key:'Escape',preventDefault(){},stopImmediatePropagation(){}});assert.equal(f.hud.isEditing(),false);assert.equal(f.selectors.get('#weaponHUD').parentElement,f.root);
assert.deepEqual(JSON.parse(JSON.stringify(f.hud.clean({desktop:{weapon:{...q,x:5,y:-1,scale:99,opacity:0,width:2},radio:{...q,x:'invalid'}},touch:{}}))).desktop,{weapon:{x:1,y:0,width:.9,scale:1.6,opacity:.2,visible:true}});
console.log('PASS corrupt preferences, numeric validation, edge clamping and Escape rollback');
f=fixture();f.open();const h=f.root.children.find(n=>n.attributes['aria-label']==='Waffe verschieben');h.onpointerdown({button:0,pointerId:7,clientX:20,clientY:30,preventDefault(){}});h.onpointermove({pointerId:7,clientX:340,clientY:102});h.onpointerup();f.ids.get('hudSave').onclick();saved=JSON.parse(f.storage.get('olc-hud-v1'));assert.ok(Math.abs(saved.desktop.weapon.x-(20/1280+.25))<1e-9);assert.ok(Math.abs(saved.desktop.weapon.y-(30/720+.1))<1e-9);assert.equal(h.onpointermove,null);
console.log('PASS pointer dragging stores relative positions and releases movement');
// Exercise campaign pickup in the real game VM, then guard the endgame pickup sites.
const {run}=require('./progression.cjs');
run("let hudTestCalls=0;say=()=>hudTestCalls++;combatText=()=>{};acquire('snacks');assert.equal(hudTestCalls,0);");
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
for(const snippet of ["say('Forschungskern geborgen:","say('Forschungsmodul geborgen:","say('Fracht geborgen.')","+' geborgen')"] )assert.ok(!html.includes(snippet),snippet);
assert.ok(html.includes("say('Extraktion frei. Bonus-Ausrüstung geborgen.')"));
console.log('PASS loot pickup bypasses radio; extraction dialogue remains');
