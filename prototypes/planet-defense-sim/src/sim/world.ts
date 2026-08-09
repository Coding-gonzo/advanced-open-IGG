import { UNIT_DEFS } from './definitions';
import type { Team, Unit, UnitKind, Vec, World } from './types';

const PLANET = { x: 220, y: 500, radius: 112, hp: 2200, maxHp: 2200 } as const;
const distance = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

export function createWorld(): World {
  return { width: 1600, height: 1000, time: 0, credits: 700, wave: 1, spawned: 0,
    spawnTimer: 1.2, paused: false, gameOver: false, nextId: 1, planet: { ...PLANET }, units: [], projectiles: [] };
}

export function canPlace(kind: Exclude<UnitKind, 'raider'>, p: Vec, world: World): boolean {
  const d = distance(p, world.planet);
  const zone = kind === 'gun' ? d >= 105 && d <= 190 : kind === 'station' ? d >= 225 && d <= 355 : p.x < 780;
  return zone && p.x > 25 && p.y > 25 && p.y < world.height - 25 && world.units.every(u => distance(u, p) > u.radius + UNIT_DEFS[kind].radius + 8);
}

export function addUnit(world: World, kind: UnitKind, team: Team, p: Vec): Unit {
  const d = UNIT_DEFS[kind];
  const unit: Unit = { id: world.nextId++, team, kind, x: p.x, y: p.y, hp: d.hp, maxHp: d.hp,
    radius: d.radius, range: d.range, damage: d.damage, cooldown: d.cooldown, cooldownLeft: 0,
    speed: d.speed, angle: team === 'enemy' ? Math.PI : 0 };
  world.units.push(unit); return unit;
}

export function build(world: World, kind: Exclude<UnitKind, 'raider'>, p: Vec): boolean {
  const cost = UNIT_DEFS[kind].cost;
  if (world.credits < cost || !canPlace(kind, p, world)) return false;
  world.credits -= cost; addUnit(world, kind, 'player', p); return true;
}

export function commandMove(world: World, ids: number[], target: Vec): void {
  world.units.filter(u => ids.includes(u.id) && u.team === 'player' && u.kind === 'ship').forEach((u, i) => {
    u.target = { x: Math.max(20, Math.min(1580, target.x)), y: Math.max(20, Math.min(980, target.y + i * 34)) };
  });
}

function moveToward(u: Unit, target: Vec, dt: number): void {
  const desired = Math.atan2(target.y - u.y, target.x - u.x);
  let delta = ((desired - u.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  u.angle += Math.max(-2.8 * dt, Math.min(2.8 * dt, delta));
  if (Math.abs(delta) < .35) {
    const step = Math.min(u.speed * dt, distance(u, target)); u.x += Math.cos(u.angle) * step; u.y += Math.sin(u.angle) * step;
  }
  if (distance(u, target) < 5) u.target = undefined;
}

export function updateWorld(world: World, dt: number): void {
  if (world.paused || world.gameOver) return;
  world.time += dt; world.spawnTimer -= dt;
  const waveSize = 4 + world.wave * 2;
  if (world.spawned < waveSize && world.spawnTimer <= 0) {
    addUnit(world, 'raider', 'enemy', { x: 1550, y: 120 + ((world.spawned * 137 + world.wave * 71) % 760) });
    world.spawned++; world.spawnTimer = Math.max(.45, 1.45 - world.wave * .08);
  }
  const enemies = world.units.filter(u => u.team === 'enemy');
  if (world.spawned >= waveSize && enemies.length === 0) { world.wave++; world.spawned = 0; world.spawnTimer = 2.5; world.credits += 150; }

  for (const u of world.units) {
    u.cooldownLeft = Math.max(0, u.cooldownLeft - dt);
    const hostiles = world.units.filter(v => v.team !== u.team);
    const inRange = hostiles.filter(v => distance(u, v) <= u.range).sort((a, b) => distance(u, a) - distance(u, b))[0];
    if (inRange && u.cooldownLeft <= 0) {
      world.projectiles.push({ id: world.nextId++, team: u.team, x: u.x, y: u.y, targetId: inRange.id, damage: u.damage, speed: 520 });
      u.cooldownLeft = u.cooldown;
    }
    if (u.kind === 'ship' && u.target) moveToward(u, u.target, dt);
    if (u.team === 'enemy') {
      const blocker = world.units.filter(v => v.team === 'player').sort((a, b) => distance(u, a) - distance(u, b))[0];
      const goal: Vec = blocker && distance(u, blocker) < 300 ? blocker : world.planet;
      if (distance(u, goal) > u.range * .82) moveToward(u, goal, dt);
      else if (!blocker || goal === world.planet) if (u.cooldownLeft <= 0) {
        world.projectiles.push({ id: world.nextId++, team: 'enemy', x: u.x, y: u.y, targetId: 'planet', damage: u.damage, speed: 430 }); u.cooldownLeft = u.cooldown;
      }
    }
  }

  for (const p of world.projectiles) {
    const target = p.targetId === 'planet' ? world.planet : world.units.find(u => u.id === p.targetId);
    if (!target) { p.x = -999; continue; }
    const d = distance(p, target); const step = Math.min(p.speed * dt, d);
    p.x += (target.x - p.x) / Math.max(d, 1) * step; p.y += (target.y - p.y) / Math.max(d, 1) * step;
    if (d < 12) { target.hp -= p.damage; p.x = -999; }
  }
  world.projectiles = world.projectiles.filter(p => p.x > -100);
  const destroyedEnemies = world.units.filter(u => u.team === 'enemy' && u.hp <= 0).length;
  world.credits += destroyedEnemies * 35;
  world.units = world.units.filter(u => u.hp > 0);
  if (world.planet.hp <= 0) { world.planet.hp = 0; world.gameOver = true; }
}
