import { UNIT_DEFS, waveSpec } from './definitions';
import { findPath, obstacleCells } from './grid';
import type { PlayerTech, Team, TechId, Unit, Vec, World } from './types';
const PLANET={x:220,y:500,radius:112,hull:50000,maxHull:50000} as const;
const distance=(a:Vec,b:Vec)=>Math.hypot(a.x-b.x,a.y-b.y);
const fixedObstacles=(w:World,omit?:number,moverRadius=0)=>[{x:w.planet.x,y:w.planet.y,radius:w.planet.radius+moverRadius},...w.units.filter(u=>u.id!==omit&&(u.kind==='station'||u.kind==='projector')).map(u=>({x:u.x,y:u.y,radius:u.collisionRadius+moverRadius}))];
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
export function canPlace(techId:PlayerTech,p:Vec,w:World):boolean{const d=UNIT_DEFS[techId],pd=distance(p,w.planet),candidateRadius=d.kind==='station'||d.kind==='projector'?Math.ceil(d.radius*Math.SQRT2):d.radius;const zone=d.kind==='projector'?pd>=120&&pd<=205:d.kind==='station'?pd>=225&&pd<=365:p.x<780&&pd>150;return zone&&p.x>candidateRadius&&p.y>candidateRadius&&p.y<w.height-candidateRadius&&w.units.every(u=>distance(u,p)>u.collisionRadius+candidateRadius+8)}
export function addUnit(w:World,techId:TechId,team:Team,p:Vec):Unit{const d=UNIT_DEFS[techId],maxShield=d.hull*d.shieldPercent/100,mounts=techId==='SpaceStation3'?[{name:'Mesonengeschütz' as const,range:360,damage:40,cooldown:1.1,cooldownLeft:0,angle:0,visual:'meson' as const},{name:'Ionengeschütz' as const,range:300,damage:20,cooldown:1.2,cooldownLeft:0,angle:0,visual:'ion' as const}]:[],collisionRadius=d.kind==='station'||d.kind==='projector'?Math.ceil(d.radius*Math.SQRT2):d.radius;const u:Unit={id:w.nextId++,team,kind:d.kind,techId,x:p.x,y:p.y,hull:d.hull,maxHull:d.hull,shield:maxShield,maxShield,radius:d.radius,collisionRadius,range:d.range,damage:d.damage,cooldown:d.cooldown,cooldownLeft:0,speed:d.speed,angle:team==='enemy'?Math.PI:0,sprite:d.sprite,frameWidth:d.frameWidth,path:[],order:team==='enemy'?'Angriff: Planet':d.speed>0?'Bereit':'Verteidigt Position',mounts};w.units.push(u);return u}
export function build(w:World,techId:PlayerTech,p:Vec):boolean{const d=UNIT_DEFS[techId];if(w.credits<d.cost||!canPlace(techId,p,w))return false;w.credits-=d.cost;addUnit(w,techId,'player',p);return true}
export function commandMove(w:World,ids:number[],target:Vec):void{for(const u of w.units.filter(x=>ids.includes(x.id)&&x.team==='player'&&x.kind==='fighter')){u.path=findPath(u,target,obstacleCells(fixedObstacles(w,u.id,u.collisionRadius)));u.order=u.path.length?'Bewegen':'Kein Weg'}}
function move(u:Unit,dt:number,w:World){const t=u.path[0];if(!t)return;const desired=Math.atan2(t.y-u.y,t.x-u.x),delta=((desired-u.angle+Math.PI*3)%(Math.PI*2))-Math.PI;u.angle+=Math.max(-2.8*dt,Math.min(2.8*dt,delta));if(Math.abs(delta)<.5){const step=Math.min(u.speed*dt,distance(u,t)),next={x:u.x+Math.cos(u.angle)*step,y:u.y+Math.sin(u.angle)*step};const collision=fixedObstacles(w,u.id).some(o=>distance(next,o)<u.collisionRadius+o.radius);if(!collision){u.x=next.x;u.y=next.y}else{u.path=[];u.order='Weg blockiert'}}if(distance(u,t)<8){u.path.shift();if(!u.path.length&&u.team==='player')u.order='Bereit'}}
function damage(target:{shield?:number;hull?:number},amount:number){const absorbed=Math.min(target.shield??0,amount);if(target.shield!==undefined)target.shield-=absorbed;if(target.hull!==undefined)target.hull-=amount-absorbed}
export function updateWorld(w:World,dt:number):void{if(w.paused||w.gameOver)return;w.events=[];w.time+=dt;w.spawnTimer-=dt;const spec=waveSpec(w.wave);if(w.spawned<spec.count&&w.spawnTimer<=0){const y=100+((w.spawned*137+w.wave*71)%800),u=addUnit(w,spec.techId,'enemy',{x:1560,y});u.path=pathToPlanet(u,w);w.spawned++;w.spawnTimer=Math.max(.25,1.1-w.wave*.03)}const enemies=w.units.filter(u=>u.team==='enemy');if(w.spawned>=spec.count&&enemies.length===0){w.wave++;w.spawned=0;w.spawnTimer=3;w.credits+=25000}
 for(const u of w.units){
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
  if(!u.mounts.length&&target&&distance(u,target)<=u.range&&u.cooldownLeft<=0){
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
