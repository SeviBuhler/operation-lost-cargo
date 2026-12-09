const {run}=require('./progression.cjs');
run(`{
function droneFixture(count){worldW=3200;worldH=2200;walls=[];p={x:1000,y:1000,angle:0,hp:100};clock=0;enemies=[];shots=[];expedition={devices:Array.from({length:count},()=>({x:p.x,y:p.y,type:'drone',life:100,cd:99,power:1})),effects:{heal:0},cooldowns:[],bonuses:[{}]};return expedition.devices}
function swarmFrames(frames,dt=1/60,walk=false){for(let f=0;f<frames;f++){clock+=dt;if(walk)p.x+=118*dt;tickSkills(dt)}}
function minimumGap(drones){let gap=Infinity;for(let i=0;i<drones.length;i++)for(let j=i+1;j<drones.length;j++)gap=Math.min(gap,dist(drones[i],drones[j]));return gap}
for(let n of [1,2,3,5,10,15]){let drones=droneFixture(n);swarmFrames(180);assert.ok(minimumGap(drones)>34,'stationary spacing, count '+n);assert.ok(drones.every(q=>dist(q,p)<145),'cohesion, count '+n);swarmFrames(180,1/60,true);assert.ok(minimumGap(drones)>34,'walking spacing, count '+n);assert.ok(drones.every(q=>dist(q,p)<170),'following, count '+n)}
console.log('PASS overlapping drones separate and follow in swarms of 1/2/3/5/10/15');
for(let rate of [30,60,120]){let drones=droneFixture(5);swarmFrames(rate*3,1/rate);assert.ok(minimumGap(drones)>34,'frame-rate independence at '+rate)}
console.log('PASS formation at 30, 60 and 120 FPS');
let drones=droneFixture(5);p.x+=500;swarmFrames(1);assert.ok(minimumGap(drones)>34);assert.ok(drones.every(q=>dist(q,p)<60));
console.log('PASS recalled drones return to separate formation slots');
drones=droneFixture(5);walls=[{x:1040,y:800,w:40,h:400}];swarmFrames(180);assert.ok(drones.every(q=>!blocked(q.x,q.y,7)));for(let i=0;i<5;i++){let q=droneFormationPoint(i,5);assert.ok(!blocked(q.x,q.y,7))}
worldW=640;worldH=360;p={x:35,y:60};walls=[];for(let i=0;i<10;i++)assert.ok(!blocked(...Object.values(droneFormationPoint(i,10)),7));
console.log('PASS formation targets and movement respect walls and world edges');
drones=droneFixture(5);p.x=35;p.y=60;for(let q of drones){q.x=p.x;q.y=p.y}swarmFrames(180);assert.ok(minimumGap(drones)>32,'corner spacing');assert.ok(drones.every(q=>!blocked(q.x,q.y,7)));
console.log('PASS swarm separates in a world corner');
drones=droneFixture(3);let turret={x:900,y:900,type:'turret',life:50,cd:99},mine={x:1100,y:900,type:'mine',life:50,cd:99};expedition.devices.push(turret,mine);swarmFrames(60);assert.equal(turret.x,900);assert.equal(turret.y,900);assert.equal(mine.x,1100);assert.equal(mine.y,900);assert.equal(drones[0].power,1);assert.equal(shots.length,0);
console.log('PASS turrets and mines remain stationary; power is unchanged');
let profile=fixture();profile.skillMods.drone.core='droneArray';profile.skillRarity.drone=3;worldW=3200;worldH=2200;walls=[];expedition={difficulty:{cooldown:1},bonuses:[{}],skills:['drone'],cooldowns:[0],effects:{},devices:[],legendaries:[['twin']],...normalizeSkillModules({...profile,moduleUnlocked:['droneArray']})};expedition.research=profile.research;mode='play';weapon=0;p={x:1000,y:1000,angle:0,hp:50};clock=0;useSkill(0);assert.equal(expedition.devices.length,5);assert.ok(minimumGap(expedition.devices)>34,'spawn already spread out');assert.equal(expedition.devices[0].power,.75*1.5*.75);expedition.cooldowns[0]=0;useSkill(0);assert.equal(expedition.devices.length,10);swarmFrames(120);assert.ok(minimumGap(expedition.devices)>34,'overlapping summons use shared formation');
console.log('PASS five-drone legendary spawn and two simultaneous casts form one swarm');
}`);
