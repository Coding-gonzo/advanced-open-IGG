import type { UnitKind } from './types';

export const UNIT_DEFS: Record<UnitKind, { cost: number; hp: number; radius: number; range: number; damage: number; cooldown: number; speed: number }> = {
  gun: { cost: 120, hp: 260, radius: 22, range: 250, damage: 20, cooldown: .55, speed: 0 },
  station: { cost: 260, hp: 650, radius: 36, range: 330, damage: 34, cooldown: .8, speed: 0 },
  ship: { cost: 180, hp: 300, radius: 20, range: 230, damage: 18, cooldown: .45, speed: 115 },
  raider: { cost: 0, hp: 125, radius: 18, range: 145, damage: 12, cooldown: .8, speed: 58 },
};
