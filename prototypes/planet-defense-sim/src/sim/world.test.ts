import { describe, expect, it } from 'vitest';
import { build, commandMove, createWorld, updateWorld } from './world';

describe('planet defense simulation', () => {
  it('enforces build zones and costs', () => {
    const w = createWorld();
    expect(build(w, 'gun', { x: 370, y: 500 })).toBe(true);
    expect(w.credits).toBe(580);
    expect(build(w, 'station', { x: 370, y: 500 })).toBe(false);
  });
  it('moves player ships toward a command', () => {
    const w = createWorld(); build(w, 'ship', { x: 500, y: 500 });
    const ship = w.units[0]; commandMove(w, [ship.id], { x: 700, y: 500 }); updateWorld(w, 1);
    expect(ship.x).toBeGreaterThan(500);
  });
  it('spawns enemies from the right', () => {
    const w = createWorld(); updateWorld(w, 2);
    expect(w.units.some(u => u.team === 'enemy' && u.x > 1400)).toBe(true);
  });
});
