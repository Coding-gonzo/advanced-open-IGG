import { describe, expect, it } from 'vitest';
import { UNIT_DEFS, waveSpec } from './definitions';
import { findPath, obstacleCells } from './grid';
import { addUnit, build, commandMove, createWorld, updateWorld } from './world';

describe('OpenIGG combat simulation', () => {
  it('uses exact wave compositions', () => {
    expect(waveSpec(1)).toMatchObject({ count: 15, techId: 'GarthogFighter1' });
    expect(waveSpec(2)).toMatchObject({ count: 10, techId: 'GarthogDestroyer1' });
    expect(waveSpec(3)).toMatchObject({ count: 2, techId: 'GarthogBattleship1' });
    expect(waveSpec(12).techId).toBe('GarthogBattleship3');
  });
  it('uses canonical station shields', () => {
    const unit = addUnit(createWorld(), 'SpaceStation3', 'player', { x: 500, y: 500 });
    expect(unit.maxHull).toBe(27000); expect(unit.maxShield).toBe(12150);
    expect(unit.mounts.map(mount => [mount.name, mount.range])).toEqual([['Mesonengeschütz', 360], ['Ionengeschütz', 300]]);
  });
  it('builds a canonical fighter and spends its production cost', () => {
    const world = createWorld(); expect(build(world, 'Fighter6', { x: 500, y: 500 })).toBe(true);
    expect(world.credits).toBe(220000 - UNIT_DEFS.Fighter6.cost);
  });
  it('finds a route around a fixed obstacle', () => {
    const path = findPath({ x: 100, y: 500 }, { x: 500, y: 500 }, obstacleCells([{ x: 300, y: 500, radius: 100 }]));
    expect(path.length).toBeGreaterThanOrEqual(20);
    expect(path.every(p => Math.hypot(p.x - 300, p.y - 500) >= 100)).toBe(true);
  });
  it('moves a commanded fighter along the grid path', () => {
    const world = createWorld(), unit = addUnit(world, 'Fighter1', 'player', { x: 500, y: 500 });
    commandMove(world, [unit.id], { x: 700, y: 500 }); for (let i = 0; i < 50; i++) updateWorld(world, .02);
    expect(unit.x).toBeGreaterThan(500);
  });
  it('spawns from the right', () => {
    const world = createWorld(); updateWorld(world, 2);
    expect(world.units.some(unit => unit.team === 'enemy' && unit.x > 1500)).toBe(true);
  });
  it('finds an alternate planet approach when a station blocks the central lane', () => {
    const world = createWorld(); addUnit(world, 'SpaceStation3', 'player', { x: 476, y: 500 }); updateWorld(world, 2);
    const enemy = world.units.find(unit => unit.team === 'enemy');
    expect(enemy?.path.length).toBeGreaterThan(0);
    const startX = enemy!.x; for (let i = 0; i < 100; i++) updateWorld(world, .02);
    expect(enemy!.x).toBeLessThan(startX);
  });
  it('keeps the complete fighter footprint outside a station sprite', () => {
    const world=createWorld(),station=addUnit(world,'SpaceStation3','player',{x:600,y:500}),fighter=addUnit(world,'Fighter1','player',{x:820,y:500});
    commandMove(world,[fighter.id],{x:400,y:500});
    for(let i=0;i<500;i++){updateWorld(world,.02);expect(Math.hypot(fighter.x-station.x,fighter.y-station.y)).toBeGreaterThanOrEqual(fighter.collisionRadius+station.collisionRadius)}
  });
});
