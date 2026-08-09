export type Team = 'player' | 'enemy';
export type UnitKind = 'fighter' | 'station' | 'projector' | 'shield' | 'destroyer' | 'flagship';
export type PlayerTech = 'Fighter1'|'Fighter2'|'Fighter3'|'Fighter4'|'Fighter5'|'Fighter6'|'SpaceStation3'|'MesonProjector'|'InversionShield';
export type TechId = PlayerTech | `GarthogFighter${1|2|3|4}` | `GarthogDestroyer${1|2|3|4}` | `GarthogBattleship${1|2|3}`;
export interface Vec { x:number; y:number }
export interface Cell { col:number; row:number }
export interface WeaponMount { name:'Mesonengeschütz'|'Ionengeschütz'; range:number; damage:number; cooldown:number; cooldownLeft:number; angle:number; visual:'meson'|'ion' }
export interface Unit extends Vec { id:number; team:Team; kind:UnitKind; techId:TechId; hull:number; maxHull:number; nativeShieldMax:number; shield:number; maxShield:number; externalShieldLevel:0|1|2; radius:number; collisionRadius:number; range:number; damage:number; cooldown:number; cooldownLeft:number; speed:number; angle:number; sprite:string; frameWidth:number; path:Vec[]; order:string; mounts:WeaponMount[]; upgradeLevel:number; launchAt:number; selected?:boolean }
export type WeaponVisual = 'laser1'|'laser2'|'meson'|'ion';
export interface Projectile extends Vec { id:number; team:Team; targetId:number|'planet'; damage:number; speed:number; color:string; visual:WeaponVisual; angle:number }
export interface Explosion extends Vec { kind:'hit'|'green'|'medium'; age:number; duration:number; size:number }
export interface Planet extends Vec { radius:number; hull:number; maxHull:number; upgradeLevel:number; buildLimit:number; selected?:boolean }
export type CombatEvent = { type:'fire'|'hit'|'destroy'; weapon?:WeaponVisual; x:number; y:number };
export interface World { width:1600; height:1000; time:number; credits:number; wave:number; spawned:number; spawnTimer:number; paused:boolean; gameOver:boolean; nextId:number; planet:Planet; units:Unit[]; projectiles:Projectile[]; explosions:Explosion[]; events:CombatEvent[] }
