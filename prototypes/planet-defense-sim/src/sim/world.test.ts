import { describe, expect, it } from 'vitest';
import { UNIT_DEFS, waveSpec } from './definitions';
import { findPath, obstacleCells } from './grid';
import { addUnit, build, commandMove, createWorld, placementPoint, planetUpgradeCost, updateWorld, upgradeCost, upgradePlanet, upgradeUnit } from './world';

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
  it('places fixed defenses freely and snaps them to the combat grid',()=>{const world=createWorld();expect(placementPoint('MesonProjector',{x:1007,y:333})).toEqual({x:1000,y:340});expect(build(world,'MesonProjector',{x:1007,y:333})).toBe(true);expect(world.units[0]).toMatchObject({x:1000,y:340})});
  it('adds five fixed-object slots with every planet upgrade',()=>{const world=createWorld();for(const x of [500,700,900,1100,1300])addUnit(world,'InversionShield','player',{x,y:300});expect(world.planet.buildLimit).toBe(5);expect(build(world,'InversionShield',{x:1500,y:300})).toBe(false);expect(planetUpgradeCost(world)).toBe(25000);expect(upgradePlanet(world)).toBe(true);expect(world.planet).toMatchObject({upgradeLevel:2,buildLimit:10});expect(build(world,'InversionShield',{x:1500,y:300})).toBe(true)});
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
  it('preloads a whole wave offscreen and launches it in staggered small groups',()=>{const world=createWorld();updateWorld(world,1.01);const enemies=world.units.filter(unit=>unit.team==='enemy');expect(enemies).toHaveLength(15);expect(enemies.every(unit=>unit.x>1600)).toBe(true);expect(new Set(enemies.map(unit=>unit.launchAt)).size).toBeGreaterThan(5);expect(enemies.every(unit=>unit.path.length===0)).toBe(true);updateWorld(world,.7);expect(enemies.some(unit=>unit.path.length>0||unit.x<1640)).toBe(true);expect(enemies.some(unit=>unit.order==='Wartet auf Start')).toBe(true)});
  it('finds an alternate planet approach when a station blocks the central lane', () => {
    const world = createWorld(); addUnit(world, 'SpaceStation3', 'player', { x: 476, y: 500 }); updateWorld(world, 2);
    const enemy = world.units.find(unit => unit.team === 'enemy');
    expect(enemy).toMatchObject({order:'Wartet auf Start'});
    const startX = enemy!.x; for (let i = 0; i < 100; i++) updateWorld(world, .02);
    expect(enemy!.x).toBeLessThan(startX);
  });
  it('keeps the complete fighter footprint outside a station sprite', () => {
    const world=createWorld(),station=addUnit(world,'SpaceStation3','player',{x:600,y:500}),fighter=addUnit(world,'Fighter1','player',{x:820,y:500});
    commandMove(world,[fighter.id],{x:400,y:500});
    for(let i=0;i<500;i++){updateWorld(world,.02);expect(Math.hypot(fighter.x-station.x,fighter.y-station.y)).toBeGreaterThanOrEqual(fighter.collisionRadius+station.collisionRadius)}
  });
  it('applies a complete structure upgrade up to five levels',()=>{const world=createWorld(),gun=addUnit(world,'MesonProjector','player',{x:380,y:500}),base={hull:gun.maxHull,range:gun.range,damage:gun.damage};expect(upgradeCost(gun)).toBe(14000);expect(upgradeUnit(world,gun.id)).toBe(true);expect(gun.upgradeLevel).toBe(2);expect(gun.maxHull).toBeGreaterThan(base.hull);expect(gun.range).toBeGreaterThan(base.range);expect(gun.damage).toBeGreaterThan(base.damage);for(let i=0;i<3;i++)expect(upgradeUnit(world,gun.id)).toBe(true);expect(gun.upgradeLevel).toBe(5);expect(upgradeUnit(world,gun.id)).toBe(false)});
  it('grants and regenerates only the strongest planetary shield in range',()=>{const world=createWorld(),source=addUnit(world,'InversionShield','player',{x:370,y:500}),fighter=addUnit(world,'Fighter1','player',{x:600,y:500});updateWorld(world,1);expect(fighter.externalShieldLevel).toBe(1);expect(fighter.maxShield).toBe(100);expect(fighter.shield).toBe(1);expect(upgradeUnit(world,source.id)).toBe(true);updateWorld(world,1);expect(fighter.externalShieldLevel).toBe(2);expect(fighter.maxShield).toBe(200);expect(fighter.shield).toBe(5);fighter.x=1200;updateWorld(world,1);expect(fighter.externalShieldLevel).toBe(0);expect(fighter.maxShield).toBe(0);expect(fighter.shield).toBe(0)});
  it('shields the generator itself without firing a weapon',()=>{const world=createWorld(),source=addUnit(world,'InversionShield','player',{x:370,y:500});addUnit(world,'GarthogFighter1','enemy',{x:600,y:500});updateWorld(world,1);expect(source.externalShieldLevel).toBe(1);expect(source.maxShield).toBe(2050);expect(source.shield).toBeGreaterThan(0);expect(world.projectiles.some(projectile=>projectile.team==='player')).toBe(false)});
  it('upgrades different selected structure types sequentially',()=>{const world=createWorld(),shield=addUnit(world,'InversionShield','player',{x:500,y:300}),gun=addUnit(world,'MesonProjector','player',{x:700,y:300}),station=addUnit(world,'SpaceStation3','player',{x:900,y:300});expect(upgradeUnit(world,shield.id)).toBe(true);expect(upgradeUnit(world,gun.id)).toBe(true);expect(upgradeUnit(world,station.id)).toBe(true);expect([shield.upgradeLevel,gun.upgradeLevel,station.upgradeLevel]).toEqual([2,2,2])});
});
