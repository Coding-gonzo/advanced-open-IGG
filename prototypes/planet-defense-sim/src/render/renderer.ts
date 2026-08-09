import type { Unit, UnitKind, Vec, World } from '../sim/types';

export interface Assets { background: HTMLImageElement; planet: HTMLImageElement; fleet: HTMLImageElement }
const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = src; });
export async function loadAssets(): Promise<Assets> {
  const [background, planet, fleet] = await Promise.all([load('/assets/openigg/background.png'), load('/assets/openigg/planet_earth_30x30.png'), load('/assets/openigg/human_fleet.png')]);
  return { background, planet, fleet };
}

export function render(ctx: CanvasRenderingContext2D, world: World, assets: Assets, placement?: { kind: Exclude<UnitKind, 'raider'>; p: Vec; valid: boolean }): void {
  ctx.clearRect(0, 0, 1600, 1000); const pattern = ctx.createPattern(assets.background, 'repeat'); if (pattern) { ctx.fillStyle = pattern; ctx.fillRect(0, 0, 1600, 1000); }
  const glow = ctx.createRadialGradient(220, 500, 30, 220, 500, 420); glow.addColorStop(0, '#31659a55'); glow.addColorStop(1, '#02061200'); ctx.fillStyle = glow; ctx.fillRect(0, 0, 650, 1000);
  ctx.strokeStyle = '#47bff722'; ctx.setLineDash([8, 10]); for (const r of [190, 290, 355]) { ctx.beginPath(); ctx.arc(220, 500, r, 0, Math.PI * 2); ctx.stroke(); } ctx.setLineDash([]);
  const frame = Math.floor(world.time * 10) % 64; ctx.drawImage(assets.planet, frame * 30, 0, 30, 30, 108, 388, 224, 224);
  drawBar(ctx, 90, 650, 260, 16, world.planet.hp / world.planet.maxHp, '#43d6ff');
  for (const u of world.units) drawUnit(ctx, u, assets);
  for (const p of world.projectiles) { ctx.fillStyle = p.team === 'player' ? '#7ffcff' : '#ff695e'; ctx.shadowBlur = 12; ctx.shadowColor = ctx.fillStyle; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; }
  if (placement) { ctx.globalAlpha = .55; ctx.strokeStyle = placement.valid ? '#72ffab' : '#ff5369'; ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(placement.p.x, placement.p.y, placement.kind === 'station' ? 36 : 22, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  if (world.paused) overlay(ctx, 'PAUSE'); if (world.gameOver) overlay(ctx, 'PLANET ZERSTÖRT');
}

function drawUnit(ctx: CanvasRenderingContext2D, u: Unit, assets: Assets): void {
  ctx.save(); ctx.translate(u.x, u.y); ctx.rotate(u.angle);
  if (u.kind === 'ship' || u.kind === 'raider') { if (u.team === 'enemy') ctx.filter = 'hue-rotate(150deg) saturate(4)'; ctx.imageSmoothingEnabled = false; ctx.drawImage(assets.fleet, -u.radius, -u.radius * .45, u.radius * 2, u.radius * .9); }
  else { ctx.fillStyle = u.kind === 'station' ? '#5faeca' : '#8bbbc9'; ctx.strokeStyle = '#d7fbff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, u.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); if (u.kind === 'gun') ctx.fillRect(0, -4, 28, 8); else { ctx.strokeRect(-28, -8, 56, 16); ctx.strokeRect(-8, -28, 16, 56); } }
  ctx.restore(); if (u.selected) { ctx.strokeStyle = '#78fff3'; ctx.beginPath(); ctx.arc(u.x, u.y, u.radius + 8, 0, Math.PI * 2); ctx.stroke(); }
  drawBar(ctx, u.x - u.radius, u.y + u.radius + 8, u.radius * 2, 5, u.hp / u.maxHp, u.team === 'player' ? '#65e6ff' : '#ff5968');
}
function drawBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, v: number, color: string) { ctx.fillStyle = '#0a101d'; ctx.fillRect(x, y, w, h); ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, v), h); }
function overlay(ctx: CanvasRenderingContext2D, text: string) { ctx.fillStyle = '#02050bb8'; ctx.fillRect(0, 0, 1600, 1000); ctx.fillStyle = '#eafaff'; ctx.font = '700 64px system-ui'; ctx.textAlign = 'center'; ctx.fillText(text, 800, 500); }
