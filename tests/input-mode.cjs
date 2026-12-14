const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const start=html.indexOf('function setInputMode(touch)'),end=html.indexOf('\nfunction stickAt',start);
assert.ok(start>0&&end>start);const code=html.slice(start,end);
function boot(queries,maxTouchPoints=0){
  const classes=new Set(),events={};let mobile=0,desktop=0,placements=0;
  const classList={toggle(k,v){v?classes.add(k):classes.delete(k)},contains:k=>classes.has(k)};
  const document={body:{classList}};
  const sandbox={document,navigator:{maxTouchPoints},matchMedia:q=>({matches:queries.includes(q)}),$:()=>({classList:{contains:()=>false}}),placeWeaponHUD(){placements++},clearInputs(){},mobileConsole(){mobile++},restoreDesktopConsole(){desktop++},unlockAudio(){},addEventListener:(name,fn)=>events[name]=fn};
  sandbox.window=sandbox;vm.runInNewContext(code,sandbox);
  return {touch:()=>classes.has('touch-device'),desktop:()=>classes.has('desktop-device'),event:type=>events.pointerdown({pointerType:type}),stats:()=>({mobile,desktop,placements}),sandbox};
}
const fine=['(any-pointer:fine)','(any-hover:hover)','(pointer:fine)','(hover:hover)'];
for(const [name,queries,points,touch] of [
  ['desktop mouse',fine,0,false],
  ['touch laptop (fine primary)',[...fine,'(any-pointer:coarse)'],10,false],
  ['touch laptop (coarse primary)', ['(pointer:coarse)','(any-pointer:coarse)','(any-pointer:fine)','(any-hover:hover)'],10,false],
  ['primary mouse fallback',['(pointer:fine)','(hover:hover)','(any-pointer:coarse)'],10,false],
  ['phone',['(pointer:coarse)','(any-pointer:coarse)','(hover:none)'],5,true],
  ['tablet',['(pointer:coarse)','(any-pointer:coarse)'],10,true],
  ['tablet with mouse',['(pointer:coarse)','(any-pointer:coarse)','(any-pointer:fine)','(any-hover:hover)'],10,false],
  ['touch fallback',['(any-pointer:coarse)'],5,true],
  ['touch-capable PC without coarse pointer',fine,10,false],
  ['unknown hardware',[],0,false]
]){
  const state=boot(queries,points);assert.equal(state.touch(),touch,name);assert.equal(state.desktop(),!touch,name);assert.deepEqual(state.stats(),{mobile:0,desktop:0,placements:1},name+' needs no click to establish layout');
  state.event('pen');assert.equal(state.touch(),touch,name+' pen preserves mode');state.event('');assert.equal(state.touch(),touch,name+' synthetic event preserves mode');
  state.event('mouse');assert.equal(state.touch(),false);state.event('mouse');assert.equal(state.stats().desktop,touch?1:0,'same mouse does not rebuild');
  state.event('touch');assert.equal(state.touch(),true);assert.equal(state.stats().mobile,1);state.event('mouse');assert.equal(state.desktop(),true);assert.equal(state.stats().desktop,touch?2:1);
  state.sandbox.OLCHud={isEditing:()=>true};state.event('touch');assert.equal(state.touch(),false,'editor locks device profile');
  console.log('PASS '+name+' boot and input switching');
}
const bootAt=html.indexOf("mode='boot';load(0);menu();");assert.ok(start<bootAt,'input mode is assigned before initial menu render');
assert.equal(html.includes("(touchDevice&&e.pointerType!=='mouse')"),false,'no stale startup fallback in pointer events');
console.log('PASS desktop classification happens before menu renders; no first-click correction needed');
