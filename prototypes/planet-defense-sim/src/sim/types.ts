export type Team = 'player' | 'enemy';
export type UnitKind = 'gun' | 'station' | 'ship' | 'raider';

export interface Vec { x: number; y: number }
export interface Unit extends Vec {
  id: number; team: Team; kind: UnitKind; hp: number; maxHp: number; radius: number;
  range: number; damage: number; cooldown: number; cooldownLeft: number; speed: number;
  angle: number; target?: Vec; selected?: boolean;
}
export interface Projectile extends Vec { id: number; team: Team; targetId: number | 'planet'; damage: number; speed: number }
export interface Planet { x: number; y: number; radius: number; hp: number; maxHp: number }
export interface World {
  width: 1600; height: 1000; time: number; credits: number; wave: number;
  spawned: number; spawnTimer: number; paused: boolean; gameOver: boolean;
  nextId: number; planet: Planet; units: Unit[]; projectiles: Projectile[];
}
