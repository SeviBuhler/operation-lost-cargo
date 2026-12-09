const fs=require('node:fs'),path=require('node:path');const {run,ctx}=require('./progression.cjs');require('./stellar-train.cjs');
run(`{
expedition=null;worldW=640;worldH=360;walls=[];camX=camY=0;clock=10;reduced=false;enemies=[];parts=[];smoke=[];stains=[];combatVfx=[];debris=[];wrecks=[];p={x:320,y:240,hp:100,inv:0,dash:0,cd:0,shot:0,angle:0};
assert.equal(OLCVfx.frame(-1),0);assert.equal(OLCVfx.frame(0),0);assert.equal(OLCVfx.frame(.125),1);assert.equal(OLCVfx.frame(.5),4);assert.equal(OLCVfx.frame(1),7);assert.equal(OLCVfx.frame(100),7);
burst(100,120,'#ffc66d',40);assert.equal(parts.length,0);assert.equal(combatVfx.length,1);assert.equal(combatVfx[0].fxRow,2);burst(100,120,'#ffc66d',40);assert.equal(combatVfx.length,1);
console.log('PASS eight-frame timing, burst batching and same-frame deduplication');
combatVfx=[];stains=[];let organicUnit=OLCTrain.pirate('gunner',200,180,6,{difficulty:{hp:1,elite:1}},()=>.9);damage(organicUnit,6,0);assert.equal(organicUnit.hp,62);assert.ok(combatVfx.some(q=>q.fxRow===0));damage(organicUnit,1000,0);assert.ok(combatVfx.some(q=>q.fxRow===7));assert.ok(stains.some(q=>q.decal==='blood'));assert.ok(!stains.some(q=>q.decal==='oil'));assert.ok(!debris.some(q=>q.kind==='flesh'));
console.log('PASS human blood/gore flipbooks and blood PNGs without square blood particles');
combatVfx=[];stains=[];let robot=enemy(200,160,'ranged');damage(robot,5,0);assert.equal(robot.hp,45);assert.ok(combatVfx.some(q=>q.fxRow===1));damage(robot,1000,0,false,'acid');assert.ok(stains.some(q=>q.decal==='oil'));assert.ok(stains.some(q=>q.decal==='acid'));assert.ok(!stains.some(q=>q.decal==='blood'));
console.log('PASS robot oil and acid residue are distinct from human blood');
combatVfx=[];stains=[];let immune=OLCTrain.pirate('captain',200,160,0,{difficulty:{hp:1,elite:1}});immune.transition=2;damage(immune,100,0);assert.equal(immune.hp,immune.maxHp);assert.equal(stains.length,0);assert.ok(combatVfx.every(q=>q.fxRow!==0&&q.fxRow!==7));
console.log('PASS invulnerable hits do not emit blood or floor stains');
let decal=stain(220,180,'#571523','blood'),snapshot=JSON.stringify(decal);let calls=[];g.drawImage=(...args)=>calls.push(args);OLCVfx.art.decals={naturalWidth:1254,naturalHeight:1254};OLCVfx.drawDecals();assert.equal(calls.length,1);clock+=30;OLCVfx.drawDecals();assert.equal(JSON.stringify(decal),snapshot);assert.equal(calls[0][1],calls[1][1]);assert.equal(calls[0][2],calls[1][2]);camX=2000;calls=[];OLCVfx.drawDecals();assert.equal(calls.length,0);assert.equal(decal.x,220);camX=0;
console.log('PASS decals retain world coordinates, frame, rotation and size; offscreen culling works');
OLCVfx.art.effects={naturalWidth:1254,naturalHeight:1254};calls=[];let fx={x:100,y:110,radius:20,size:40,fxRow:0,angle:0};drawFlip(fx,0);drawFlip(fx,.5);assert.equal(calls[0][1],0);assert.equal(calls[1][1],1254/8*4);assert.equal(calls[0][2],calls[1][2]);assert.equal(calls[0][3],1254/8);
console.log('PASS generated atlas uses correct fractional source cells and advances animation frames');
combatVfx=[];reduced=true;combatEffect(100,100,'#9d2937',20,'blood');assert.equal(combatVfx.length,0);let n=stains.length;stain(350,230,'#292c31','oil');assert.equal(stains.length,n+1);reduced=false;
for(let i=0;i<500;i++)stain(i*10,150,'#292c31','oil');assert.equal(stains.length,360);
console.log('PASS reduced motion preserves static decals and decal memory is bounded');
OLCVfx.art.effects=null;let fills=0;g.fillRect=()=>fills++;combatVfx=[{...fx,age:.1,life:.5}];drawCombatEffects();assert.equal(fills,0);
console.log('PASS missing flipbook texture does not fall back to procedural circles or rectangles');
{let draws=[];g.drawImage=(...a)=>draws.push(a);OLCVfx.art.effects={naturalWidth:1254,naturalHeight:1254};clock=40;debris=[{x:100,y:120,z:5,size:4,angle:.2,kind:'metal'}];OLCVfx.drawDebris();clock+=.35;OLCVfx.drawDebris();assert.equal(draws.length,2);assert.equal(draws[0][1],0);assert.equal(draws[1][1],1254/8*4);assert.equal(debris[0].x,100);assert.equal(debris[0].y,120);assert.equal(debris[0].z,5);clock+=1;OLCVfx.drawDebris();assert.equal(draws.length,2);console.log('PASS debris uses timed flipbook frames without changing physics coordinates');}

}`);
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');const draw=html.slice(html.indexOf('function draw(){'));if(draw.indexOf('window.OLCVfx.drawDecals()')>draw.indexOf('for(const q of wrecks)'))throw Error('Decals must be drawn beneath corpses');if(draw.includes('for(const s of stains){'))throw Error('Legacy rectangular floor stains remain');console.log('PASS ground PNGs render below corpses and actors');
