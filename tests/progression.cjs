const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8'),code=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
new vm.Script(code);
const draw=new Proxy({}, {get:(o,k)=>o[k]||(()=>{})}),elements=new Map();
const makeElement=()=>({style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},getContext:()=>draw,addEventListener(){},querySelectorAll:()=>[],querySelector:()=>makeElement(),appendChild(){},insertBefore(){},getBoundingClientRect:()=>({x:0,y:0,left:0,top:0,width:640,height:360}),setPointerCapture(){},innerHTML:'',textContent:'',scrollTop:0,width:640,height:360});
const document={getElementById:k=>{if(!elements.has(k))elements.set(k,makeElement());return elements.get(k)},createElement:makeElement,body:makeElement(),querySelectorAll:()=>[],addEventListener(){}};
const storage=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const sandbox={console,document,localStorage,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},performance:{now:()=>0},navigator:{},innerWidth:1280,innerHeight:800,addEventListener(){},devicePixelRatio:1};sandbox.window=sandbox;
sandbox.matchMedia=()=>({matches:false,addEventListener(){}});
const ctx=vm.createContext(sandbox);try{vm.runInContext(code,ctx)}catch(e){console.error(e.message);process.exit(1)}console.log('PASS full game boot and script syntax');
const run=s=>vm.runInContext(s,ctx);ctx.assert=assert;
run(`let reportHTML='';panel=html=>{reportHTML=html};let failSave=false,writes=0;const originalWrite=writeMeta;writeMeta=m=>{writes++;return failSave?false:originalWrite(m)};
function fixture(){let m=readMeta();m.items=[];m.scrap=0;m.base=1;m.runs=0;m.kills=0;m.moduleUnlocked=[];m.equipped={};m.abilities=['drone','shield','pulse'];for(let k of materialKeys)m.materials[k]=0;for(let k of Object.keys(skillDefs))m.skillRarity[k]=0;originalWrite(m);expedition={finished:false,scrap:20,kills:10,total:12,items:[],modulesFound:[],materials:{alloy:2,circuit:1,skillBlue:1},difficulty:{tier:2,name:'II – Gefahrenzone',reward:1.25},skin:'lab'};clock=125;writes=0;return m}
fixture();finishExpedition(true);assert.equal(readMeta().scrap,25);assert.equal(readMeta().runs,1);assert.equal(readMeta().materials.skillBlue,1);assert.match(reportHTML,/BEUTE GESICHERT/);assert.match(reportHTML,/2:05 min/);assert.match(reportHTML,/DURCH DIESEN EINSATZ MÖGLICH/);assert.match(reportHTML,/Kampfdrohne → Magisch/);assert.match(reportHTML,/nicht alles ist gleichzeitig herstellbar/);finishExpedition(true);assert.equal(writes,1);
console.log('PASS success report, persisted rewards, shared-material warning, duplicate completion guard');
fixture();finishExpedition(false);assert.equal(readMeta().scrap,0);assert.equal(readMeta().runs,0);assert.equal(readMeta().materials.skillBlue,0);assert.match(reportHTML,/BEUTE VERLOREN/);assert.doesNotMatch(reportHTML,/reportAction/);assert.equal(writes,0);
console.log('PASS failure grants no rewards and shows no craft actions');
fixture();failSave=true;finishExpedition(true);assert.equal(readMeta().scrap,0);assert.match(reportHTML,/SPEICHERUNG AUSSTEHEND/);assert.doesNotMatch(reportHTML,/JETZT MÖGLICH/);failSave=false;$('reportRetry').onclick();assert.equal(readMeta().scrap,25);assert.equal(readMeta().runs,1);assert.match(reportHTML,/BEUTE GESICHERT/);finishExpedition(true);assert.equal(readMeta().scrap,25);
console.log('PASS save failure, safe retry, no double reward');
let m=fixture();let maxed={...m,skillRarity:Object.fromEntries(Object.keys(skillDefs).map(k=>[k,3]))};assert.equal(reportProgress(maxed,m,expedition).targets.length,0);assert.equal(reportProgress(m,m,expedition).targets.length,3);assert.doesNotMatch(reportMaterials({alloy:0,optic:2,unknown:4}),/Panzerlegierung|unknown/);
console.log('PASS maxed skills, missing cores, material filtering');
fixture();expedition.modulesFound=['droneArray','droneArray'];finishExpedition(true);assert.equal(readMeta().moduleUnlocked.filter(k=>k==='droneArray').length,1);assert.equal((reportHTML.match(/id="reportModule_droneArray"/g)||[]).length,1);
console.log('PASS unique module unlock and report entry');
let profile=fixture();profile.skillMods.drone.core='droneArray';profile.skillRarity.drone=3;expedition={difficulty:{cooldown:1},bonuses:[{}],skills:['drone'],cooldowns:[0],effects:{},devices:[],legendaries:[['twin']],...normalizeSkillModules({...profile,moduleUnlocked:['droneArray']})};expedition.research=profile.research;mode='play';weapon=0;p={x:320,y:300,angle:0,hp:50};combatEffect=()=>{};sfx=()=>{};say=()=>{};useSkill(0);assert.equal(expedition.devices.length,5);assert.equal(expedition.devices[0].power,.75*1.5*.75);assert.equal(p.hp,65);
console.log('PASS legendary drone + swarm module + Swarm Protocol = five drones with multiplicative damage');
`);




run(`
let q={id:'test-gear',slot:'rifle',rarity:2,level:1,affixes:{damage:10}},wallet={scrap:10000,materials:{alloy:1000,circuit:1000},items:[q],base:3};
let plan=upgradePlan(wallet,q,5,false);assert.equal(plan.steps,5);assert.equal(plan.cost.scrap,130);assert.equal(plan.item.level,6);assert.equal(q.level,1);
let limited=upgradePlan({...wallet,scrap:129},q,'max');assert.equal(limited.steps,4);assert.equal(limited.cost.scrap,100);
assert.match(workshop.toString(),/nextPage.*?sort,null,page\\+1/);
console.log('PASS current workshop batch costs, MAX budget and second page selection');
let results=[];combatText=()=>{};
for(let factor of [1,2.4,3]){let counts={skillBlue:0,skillYellow:0,skillOrange:0},ex={difficulty:{material:factor},moduleDrops:[]};for(let boss of [false,true])for(let elite of [false,true]){if(boss&&elite)continue;let seen={skillBlue:0,skillYellow:0,skillOrange:0},n=100000;for(let i=0;i<n;i++){let id=rollSkillCore(ex,{exBoss:boss,elite,x:0,y:0},()=>(i+.5)/n);if(id)seen[id]++;ex.moduleDrops=[]}let mix=boss?1:elite?8:60;for(let id of Object.keys(counts))counts[id]+=seen[id]/n*mix;}results.push({materialFactor:factor,expectedCoresPerRun:counts,averageRunsPerCore:Object.fromEntries(Object.entries(counts).map(([k,n])=>[k,+(1/n).toFixed(1)]))});assert.ok(counts.skillBlue>counts.skillYellow&&counts.skillYellow>counts.skillOrange)}
let boundary={difficulty:{material:1},moduleDrops:[]};assert.equal(rollSkillCore(boundary,{exBoss:true,x:0,y:0},()=>.011999),'skillOrange');assert.equal(rollSkillCore(boundary,{exBoss:true,x:0,y:0},()=>.012),'skillYellow');assert.equal(rollSkillCore(boundary,{exBoss:true,x:0,y:0},()=>.062),'skillBlue');assert.equal(rollSkillCore(boundary,{exBoss:true,x:0,y:0},()=>.242),null);
assert.equal(rollSkillCore({training:true},{},()=>0),null);
console.log('PASS exact core probabilities, rarity order, difficulty scaling, training exclusion');console.log(JSON.stringify(results,null,2));
`);
module.exports={run,ctx};

