const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {run,ctx}=require('./progression.cjs');
const plugin=fs.readFileSync(path.join(__dirname,'..','assets','stellar-train.js'),'utf8');
vm.runInContext(plugin,ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','assets','combat-presentation.js'),'utf8'),ctx);
run(`{
campaignComplete=()=>true;
let m=fixture();m.scrap=12;originalWrite(m);
window.OLCTrain.start(12345,{tier:1,mods:[]});let ex=expedition;
assert.equal(ex.starTrain,true);assert.equal(ex.rooms.length,12);assert.equal(ex.train.passengers.length,8);assert.equal(new Set(window.OLCTrain.pirateDefs.map(q=>q.id)).size,6);
assert.equal(ex.train.doors.length,11);assert.ok(ex.train.doors.every(q=>walls.includes(q.wall)));assert.equal(ex.skills.length,3);assert.ok(ex.devices);
assert.ok(!blocked(p.x,p.y,8));assert.equal(blocked(100,p.y,8),true);assert.equal(regularExpeditionDone(ex),false);
assert.ok(!enemies.some(e=>blocked(e.x,e.y,e.r)));assert.ok(ex.train.passengers.every(q=>!blocked(q.x,q.y,8)));assert.ok(ex.train.tasks.every(q=>!blocked(q.x,q.y,8)));
assert.equal(ex.destination,'MARS');assert.equal(enemies.length,63);assert.equal(pendingExpeditionWaves(ex),10);assert.equal(ex.total,93);console.log('PASS twelve cars, eight passengers, six pirate roles, eleven gates and valid spawns');
mode='play';let start={...p};let reach=reachableGrid(p.x,p.y,15);assert.ok(reach(320,ex.rooms[ex.startId].y+40));assert.equal(reach(320,ex.rooms[ex.startId-1].y+150),false);
let locked=ex.train.doors.find(q=>q.roomId===ex.startId-1);useExInteraction({type:'trainDoor',q:locked});assert.equal(locked.open,false);
function advance(seconds){for(let t=0;t<seconds;t+=.1){clock+=.1;window.OLCTrain.tickTrain(.1)}}
function defeatRoom(id){for(let e of enemies.filter(e=>e.roomId===id&&e.hp>0)){for(let phase=0;phase<4&&e.hp>0;phase++){e.transition=0;damage(e,1e6,0)}}enemies=enemies.filter(e=>e.hp>0)}
for(let id=ex.startId;id>=0;id--){let room=ex.rooms[id];p.x=320;p.y=room.y+170;p.inv=100;window.OLCTrain.tickTrain(0);if(id===5)advance(2.3);defeatRoom(id);if(id>0&&id!==ex.startId){assert.equal(window.OLCTrain.carReady(id),false,'gate waits for reinforcement');advance(3);assert.ok(enemies.some(q=>q.roomId===id&&q.hp>0),'reinforcement arrived');defeatRoom(id)}
for(let q of ex.train.tasks.filter(q=>q.roomId===id&&q.id!=='brake')){p.x=q.x;p.y=q.y;useExInteraction({q,type:'trainTask'});advance(q.duration+.2);assert.equal(q.done,true,'task '+q.id)}
for(let q of ex.train.passengers.filter(q=>q.roomId===id)){p.x=q.x;p.y=q.y;useExInteraction({q,type:'trainPassenger'});assert.equal(q.rescued,true)}
if(id>0){assert.equal(window.OLCTrain.carReady(id),true,'car ready '+id);let door=ex.train.doors.find(q=>q.roomId===id);p.x=door.x;p.y=door.y;useExInteraction({q:door,type:'trainDoor'});assert.equal(door.open,true);let r=reachableGrid(p.x,p.y,15);assert.ok(r(320,ex.rooms[id-1].y+165),'next car reachable '+(id-1))}}
assert.equal(ex.train.passengers.filter(q=>q.rescued).length,8);assert.equal(ex.bossDefeated,true);assert.equal(ex.train.bombsLost,0);
assert.ok(wrecks.some(q=>q.pirate));assert.ok(stains.some(q=>q.color==='#571523'&&q.decal==='blood'));assert.ok(combatVfx.some(q=>q.fxRow===7));
console.log('PASS full rescue route, ambush, every repair, defusal, captain phases and pirate gore');
assert.equal(regularExpeditionDone(ex),false);let brake=ex.train.tasks.find(q=>q.id==='brake');p.x=brake.x;p.y=brake.y;useExInteraction({q:brake,type:'trainTask'});advance(4.3);assert.equal(ex.train.braked,true);assert.equal(ex.train.completionBonus.scrap,40);assert.ok(ex.materials.alloy>=4);assert.ok(ex.materials.circuit>=3);let rewardCount=ex.items.length;advance(1);assert.equal(ex.items.length,rewardCount);expeditionTick(0);assert.equal(opened,true);
let beforeScrap=readMeta().scrap;finishExpedition(true);let after=readMeta();assert.ok(after.scrap>beforeScrap);assert.equal(after.runs,1);assert.equal(after.shipLocation,'MARS');let secured=after.scrap;finishExpedition(true);assert.equal(readMeta().scrap,secured);
console.log('PASS brake completion, extraction reward and duplicate reward protection');
window.OLCTrain.start(77,{tier:3,mods:['assault']});ex=expedition;let bomb=ex.train.tasks.find(q=>q.id==='bombA');ex.train.bombUntil=0;p.x=320;p.y=ex.rooms[7].y+170;clock=1;window.OLCTrain.tickTrain(0);assert.equal(ex.train.bombsLost,2);assert.equal(bomb.done,true);assert.equal(bomb.detonated,true);
let repair=ex.train.tasks.find(q=>q.id==='medbay');defeatRoom(4);p.x=repair.x;p.y=repair.y;useExInteraction({q:repair,type:'trainTask'});p.x-=90;window.OLCTrain.tickTrain(.1);assert.equal(ex.train.channel,null);assert.equal(repair.progress,0);
console.log('PASS bomb expiry remains recoverable and leaving a repair cancels it');
ex.train.activeCars.add(6);p={x:320,y:ex.rooms[6].y+150,hp:100,inv:100};walls=[];let gunner=window.OLCTrain.pirate('gunner',320,p.y-160,6,ex);shots=[];for(let t=0;t<300;t++){clock+=.02;gunner.cd-=.02;tacticalEnemy(gunner,Math.PI/2,160,48,.02)}assert.ok(shots.length>=3);
let sapper=window.OLCTrain.pirate('sapper',320,p.y-160,6,ex);sapper.cd=0;tacticalEnemy(sapper,Math.PI/2,160,44,.02);assert.ok(ex.train.bombs.length>0);
let captain=window.OLCTrain.pirate('captain',320,p.y-160,0,ex);ex.train.activeCars.add(0);shots=[];for(let t=0;t<250;t++){clock+=.02;captain.cd-=.02;bossUpdate(captain,Math.PI/2,160,.02)}assert.ok(shots.length>0,'captain fires');assert.ok(shots.every(b=>b.enemy));
console.log('PASS gunner burst, sapper grenade and telegraphed captain fire');
g.createRadialGradient=()=>({addColorStop(){}});drawEnvironment();drawExpedition();
expedition=null;worldW=640;worldH=360;walls=[];assert.equal(blocked(80,100,8),false);assert.equal(!!makeExpedition(2).starTrain,false);
console.log('PASS train drawing hooks and ordinary expedition isolation');
shipRoute={skin:'starTrain'};difficultyMenu();assert.match(reportHTML,/Stellar Express konfigurieren/);assert.match(reportHTML,/Piraten pro regulärem Wagen/);assert.doesNotMatch(reportHTML,/Gegnerwellen pro Kampfbereich/);shipRoute=null;
let low={difficulty:{hp:1,elite:1}},high={difficulty:{hp:1,elite:2}};assert.ok(!window.OLCTrain.pirate('gunner',320,150,6,low,()=>.2).elite);assert.equal(window.OLCTrain.pirate('gunner',320,150,6,high,()=>.2).elite,'armored');console.log('PASS train planning labels and Elite Patrol modifier');
shipNavigation();assert.match(reportHTML,/route_starTrain/);assert.doesNotMatch(reportHTML,/stellarTrainRoute/);$('route_starTrain').onclick();assert.equal(shipRoute.destination.name,'MARS');assert.equal(shipRoute.skin,'starTrain');$('diffGo').onclick();assert.equal(expedition.starTrain,true);assert.equal(shipDestination.name,'MARS');
for(let tier of [1,3,5]){window.OLCTrain.start(100+tier,{tier,mods:[]});assert.equal(enemies.length,10*(5+tier)+3);assert.equal(expedition.total,enemies.length+10*(2+Math.ceil(tier/2)));assert.ok(!enemies.some(e=>blocked(e.x,e.y,e.r)));assert.equal(p.y,worldH-100);let r=reachableGrid(p.x,p.y,15);assert.ok(r(320,expedition.rooms[expedition.startId].y+40));console.log('PASS scaled train population T'+tier+': '+enemies.length+' initial, '+expedition.total+' planned')}
}`);
