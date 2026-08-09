import { UNIT_DEFS, waveSpec } from './definitions';
import { findPath, obstacleCells } from './grid';
import type { PlayerTech, Team, TechId, Unit, Vec, World } from './types';
const PLANET={x:220,y:500,radius:112,hull:50000,maxHull:50000,upgradeLevel:1,buildLimit:5} as const;
const distance=(a:Vec,b:Vec)=>Math.hypot(a.x-b.x,a.y-b.y);
const fixedObstacles=(w:World,omit?:number,moverRadius=0)=>[{x:w.planet.x,y:w.planet.y,radius:w.planet.radius+moverRadius},...w.units.filter(u=>u.id!==omit&&(u.kind==='station'||u.kind==='projector'||u.kind==='shield')).map(u=>({x:u.x,y:u.y,radius:u.collisionRadius+moverRadius}))];
function pathToPlanet(u:Unit,w:World):Vec[]{
 const blocked=obstacleCells(fixedObstacles(w,u.id,u.collisionRadius)),distanceFromCenter=w.planet.radius+u.range*.72+u.collisionRadius;
 const angles=[0,-.38,.38,-.76,.76,-1.12,1.12,Math.PI];
 for(let i=0;i<angles.length;i++){
  const angle=angles[(i+u.id)%angles.length],goal={x:w.planet.x+Math.cos(angle)*distanceFromCenter,y:w.planet.y+Math.sin(angle)*distanceFromCenter};
  const path=findPath(u,goal,blocked);if(path.length)return path;
 }
 return [];
}
function pathToUnit(u:Unit,target:Unit,w:World):Vec[]{
 const blocked=obstacleCells(fixedObstacles(w,u.id,u.collisionRadius)),radius=Math.max(target.collisionRadius+u.collisionRadius+20,u.range*.72);
 for(const angle of [0,-.7,.7,-1.4,1.4,Math.PI]){const goal={x:target.x+Math.cos(angle)*radius,y:target.y+Math.sin(angle)*radius},path=findPath(u,goal,blocked);if(path.length)return path}
 return [];
}
export function createWorld():World{return{width:1600,height:1000,time:0,credits:220000,wave:1,spawned:0,spawnTimer:1,paused:false,gameOver:false,nextId:1,planet:{...PLANET},units:[],projectiles:[],explosions:[],events:[]}}
export function placementPoint(techId:PlayerTech,p:Vec):Vec{const fixed=UNIT_DEFS[techId].speed===0;return fixed?{x:Math.round(p.x/20)*20,y:Math.round(p.y/20)*20}:p}
export function canPlace(techId:PlayerTech,p:Vec,w:World):boolean{const d=UNIT_DEFS[techId],q=placementPoint(techId,p),candidateRadius=d.kind==='station'||d.kind==='projector'||d.kind==='shield'?Math.ceil(d.radius*Math.SQRT2):d.radius,slotAvailable=d.speed>0||w.units.filter(u=>u.team==='player'&&['station','projector','shield'].includes(u.kind)).length<w.planet.buildLimit;return slotAvailable&&q.x>candidateRadius&&q.x<w.width-candidateRadius&&q.y>candidateRadius&&q.y<w.height-candidateRadius&&distance(q,w.planet)>w.planet.radius+candidateRadius+8&&w.units.every(u=>distance(u,q)>u.collisionRadius+candidateRadius+8)}
export function addUnit(w:World,techId:TechId,team:Team,p:Vec):Unit{const d=UNIT_DEFS[techId],maxShield=d.hull*d.shieldPercent/100,mounts=techId==='SpaceStation3'?[{name:'Mesonengeschütz' as const,range:360,damage:40,cooldown:1.1,cooldownLeft:0,angle:0,visual:'meson' as const},{name:'Ionengeschütz' as const,range:300,damage:20,cooldown:1.2,cooldownLeft:0,angle:0,visual:'ion' as const}]:[],collisionRadius=d.kind==='station'||d.kind==='projector'||d.kind==='shield'?Math.ceil(d.radius*Math.SQRT2):d.radius;const u:Unit={id:w.nextId++,team,kind:d.kind,techId,x:p.x,y:p.y,hull:d.hull,maxHull:d.hull,nativeShieldMax:maxShield,shield:maxShield,maxShield,externalShieldLevel:0,radius:d.radius,collisionRadius,range:d.range,damage:d.damage,cooldown:d.cooldown,cooldownLeft:0,speed:d.speed,angle:team==='enemy'?Math.PI:0,sprite:d.sprite,frameWidth:d.frameWidth,path:[],order:team==='enemy'?'Wartet auf Start':d.speed>0?'Bereit':'Verteidigt Position',mounts,upgradeLevel:1,launchAt:0};w.units.push(u);return u}
const isFixedStructure=(unit:Unit)=>unit.team==='player'&&['station','projector','shield'].includes(unit.kind);
export function build(w:World,techId:PlayerTech,p:Vec):boolean{const d=UNIT_DEFS[techId],q=placementPoint(techId,p),usesSlot=d.speed===0;if(w.credits<d.cost||usesSlot&&w.units.filter(isFixedStructure).length>=w.planet.buildLimit||!canPlace(techId,q,w))return false;w.credits-=d.cost;addUnit(w,techId,'player',q);return true}
export function planetUpgradeCost(w:World):number{return w.planet.upgradeLevel>=5?0:25000*w.planet.upgradeLevel}
export function upgradePlanet(w:World):boolean{const cost=planetUpgradeCost(w);if(!cost||w.credits<cost)return false;w.credits-=cost;w.planet.upgradeLevel++;w.planet.buildLimit+=5;return true}
export function upgradeCost(unit:Unit):number{if(unit.kind==='shield')return unit.upgradeLevel===1?20000:0;if(unit.kind!=='station'&&unit.kind!=='projector'||unit.upgradeLevel>=5)return 0;return Math.round(UNIT_DEFS[unit.techId].cost*.35*unit.upgradeLevel)}
export function upgradeUnit(w:World,id:number):boolean{
 const unit=w.units.find(u=>u.id===id&&u.team==='player'),cost=unit?upgradeCost(unit):0;if(!unit||!cost||w.credits<cost)return false;
 w.credits-=cost;
 if(unit.kind==='shield'){unit.upgradeLevel=2;unit.sprite='hyper_shield';unit.range=560;const old=unit.maxHull;unit.maxHull=27000;unit.hull+=unit.maxHull-old;return true}
 const base=UNIT_DEFS[unit.techId],oldHull=unit.maxHull;unit.upgradeLevel++;unit.maxHull=Math.round(base.hull*(1+(unit.upgradeLevel-1)*.2));unit.hull+=unit.maxHull-oldHull;unit.nativeShieldMax=Math.round(base.hull*base.shieldPercent/100*(1+(unit.upgradeLevel-1)*.1));unit.range=Math.round(base.range*(1+(unit.upgradeLevel-1)*.1));unit.damage=Math.round(base.damage*(1+(unit.upgradeLevel-1)*.15));for(const mount of unit.mounts){mount.range=Math.round((mount.visual==='meson'?360:300)*(1+(unit.upgradeLevel-1)*.1));mount.damage=Math.round((mount.visual==='meson'?40:20)*(1+(unit.upgradeLevel-1)*.15))}return true
}
export function commandMove(w:World,ids:number[],target:Vec):void{for(const u of w.units.filter(x=>ids.includes(x.id)&&x.team==='player'&&x.kind==='fighter')){u.path=findPath(u,target,obstacleCells(fixedObstacles(w,u.id,u.collisionRadius)));u.order=u.path.length?'Bewegen':'Kein Weg'}}
function move(u:Unit,dt:number,w:World){const t=u.path[0];if(!t)return;const desired=Math.atan2(t.y-u.y,t.x-u.x),delta=((desired-u.angle+Math.PI*3)%(Math.PI*2))-Math.PI;u.angle+=Math.max(-2.8*dt,Math.min(2.8*dt,delta));if(Math.abs(delta)<.5){const step=Math.min(u.speed*dt,distance(u,t)),next={x:u.x+Math.cos(u.angle)*step,y:u.y+Math.sin(u.angle)*step};const collision=fixedObstacles(w,u.id).some(o=>distance(next,o)<u.collisionRadius+o.radius);if(!collision){u.x=next.x;u.y=next.y}else{u.path=[];u.order='Weg blockiert'}}if(distance(u,t)<8){u.path.shift();if(!u.path.length&&u.team==='player')u.order='Bereit'}}
function damage(target:{shield?:number;hull?:number},amount:number){const absorbed=Math.min(target.shield??0,amount);if(target.shield!==undefined)target.shield-=absorbed;if(target.hull!==undefined)target.hull-=amount-absorbed}
function updatePlanetaryShields(w:World,dt:number){const sources=w.units.filter(u=>u.team==='player'&&u.kind==='shield'&&u.hull>0);for(const unit of w.units.filter(u=>u.team==='player')){let level:0|1|2=0;for(const source of sources)if(distance(unit,source)<=source.range)level=Math.max(level,source.upgradeLevel as 1|2) as 0|1|2;unit.externalShieldLevel=level;const externalMax=level?unit.maxHull*(level===1?.5:1):0;unit.maxShield=Math.max(unit.nativeShieldMax,externalMax);unit.shield=Math.min(unit.shield,unit.maxShield);if(level)unit.shield=Math.min(unit.maxShield,unit.shield+unit.maxShield*(level===1?.01:.02)*dt)}}
export function updateWorld(w:World,dt:number):void{if(w.paused||w.gameOver)return;w.events=[];w.time+=dt;w.spawnTimer-=dt;const spec=waveSpec(w.wave);if(w.spawned===0&&w.spawnTimer<=0){for(let i=0;i<spec.count;i++){const y=90+((i*137+w.wave*71)%820),u=addUnit(w,spec.techId,'enemy',{x:1640+(i%2)*35,y});u.launchAt=w.time+Math.floor(i/2)*.48+((i*73+w.wave*31)%19)/100}w.spawned=spec.count}const enemies=w.units.filter(u=>u.team==='enemy');if(w.spawned>=spec.count&&enemies.length===0){w.wave++;w.spawned=0;w.spawnTimer=3;w.credits+=25000}
 updatePlanetaryShields(w,dt);
 for(const u of w.units){
  if(u.team==='enemy'&&w.time<u.launchAt)continue;
  if(u.team==='enemy'&&u.order==='Wartet auf Start'){u.order='Angriff: Planet';u.path=pathToPlanet(u,w)}
  u.cooldownLeft=Math.max(0,u.cooldownLeft-dt);
  const hostiles=w.units.filter(v=>v.team!==u.team),target=hostiles.sort((a,b)=>distance(u,a)-distance(u,b))[0];
  for(const mount of u.mounts){
   mount.cooldownLeft=Math.max(0,mount.cooldownLeft-dt);
   const mountTarget=hostiles.filter(v=>distance(u,v)<=mount.range).sort((a,b)=>distance(u,a)-distance(u,b))[0];
   if(mountTarget&&mount.cooldownLeft<=0){
    mount.angle=Math.atan2(mountTarget.y-u.y,mountTarget.x-u.x);u.order=`Angriff: ${mountTarget.techId}`;
    w.projectiles.push({id:w.nextId++,team:u.team,x:u.x+Math.cos(mount.angle)*24,y:u.y+Math.sin(mount.angle)*24,targetId:mountTarget.id,damage:mount.damage,speed:mount.visual==='ion'?360:520,color:mount.visual==='ion'?'#9aeaff':'#c68cff',visual:mount.visual,angle:mount.angle});
    w.events.push({type:'fire',weapon:mount.visual,x:u.x,y:u.y});mount.cooldownLeft=mount.cooldown;
   }
  }
  if(u.kind!=='shield'&&!u.mounts.length&&u.damage>0&&target&&distance(u,target)<=u.range&&u.cooldownLeft<=0){
   const def=UNIT_DEFS[u.techId],mult=u.techId==='MesonProjector'&&target.kind==='fighter'?.4:1,angle=Math.atan2(target.y-u.y,target.x-u.x);
   u.angle=angle;u.order=`Angriff: ${target.techId}`;
   w.projectiles.push({id:w.nextId++,team:u.team,x:u.x,y:u.y,targetId:target.id,damage:u.damage*mult,speed:520,color:def.weapon==='meson'?'#c68cff':u.team==='player'?'#70f7ff':'#ff635f',visual:def.weapon,angle});
   w.events.push({type:'fire',weapon:def.weapon,x:u.x,y:u.y});u.cooldownLeft=u.cooldown;
  }
  if(u.team==='enemy'){
   const attackingPlanet=!(target&&distance(u,target)<420);
   if(attackingPlanet&&distance(u,w.planet)>u.range*.92){if(!u.path.length)u.path=pathToPlanet(u,w);move(u,dt,w)}else if(!attackingPlanet&&distance(u,target!)>u.range*.9){if(!u.path.length)u.path=pathToUnit(u,target!,w);move(u,dt,w)}else if(attackingPlanet&&u.cooldownLeft<=0){const def=UNIT_DEFS[u.techId],angle=Math.atan2(w.planet.y-u.y,w.planet.x-u.x);u.angle=angle;u.order='Angriff: Planet';w.projectiles.push({id:w.nextId++,team:'enemy',x:u.x,y:u.y,targetId:'planet',damage:u.damage,speed:430,color:'#ff635f',visual:def.weapon,angle});u.cooldownLeft=u.cooldown}
  }else if(u.kind==='fighter')move(u,dt,w)
 }
 for(const p of w.projectiles){const t=p.targetId==='planet'?w.planet:w.units.find(u=>u.id===p.targetId);if(!t){p.x=-999;continue}const d=distance(p,t),step=Math.min(p.speed*dt,d);p.angle=Math.atan2(t.y-p.y,t.x-p.x);p.x+=Math.cos(p.angle)*step;p.y+=Math.sin(p.angle)*step;if(d<14){damage(t,p.damage);const kind=p.visual==='meson'?'green':p.visual==='ion'?'medium':'hit';w.explosions.push({x:t.x,y:t.y,kind,age:0,duration:kind==='hit'?.18:.5,size:kind==='hit'?14:40});w.events.push({type:'hit',x:t.x,y:t.y});p.x=-999}}
 w.projectiles=w.projectiles.filter(p=>p.x>-100);for(const e of w.explosions)e.age+=dt;w.explosions=w.explosions.filter(e=>e.age<e.duration);for(const u of w.units.filter(u=>u.hull<=0)){if(u.team==='enemy')w.credits+=Math.round(u.maxHull*.5);w.explosions.push({x:u.x,y:u.y,kind:'medium',age:0,duration:.65,size:Math.max(30,u.radius*2)});w.events.push({type:'destroy',x:u.x,y:u.y})}w.units=w.units.filter(u=>u.hull>0);if(w.planet.hull<=0){w.planet.hull=0;w.gameOver=true}}
