import type { PlayerTech, Unit, Vec, World } from '../sim/types';

export interface Assets { images: Record<string, HTMLImageElement> }
const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image(); image.onload = () => resolve(image); image.onerror = reject; image.src = src;
});

export async function loadAssets(): Promise<Assets> {
  const names = ['background', 'fighter_1', 'fighter_2', 'fighter_3', 'fighter_4', 'fighter_5', 'fighter_6', 'station3', 'meson_projector', 'inversion_shield', 'hyper_shield', 'garthog_fighter', 'garthog_destroyer', 'garthog_battleship', 'laser1', 'laser2', 'meson', 'ion', 'explosion_hit', 'explosion_green', 'explosion_medium'];
  const pairs = await Promise.all(names.map(async name => [name, await load(`/assets/openigg-v02/${name}.png`)] as const));
  return { images: Object.fromEntries(pairs) };
}

export function render(ctx: CanvasRenderingContext2D, world: World, assets: Assets, placement?: { techId: PlayerTech; p: Vec; valid: boolean }, pointer?: Vec) {
  ctx.clearRect(0, 0, 1600, 1000);
  const pattern = ctx.createPattern(assets.images.background, 'repeat');
  if (pattern) { ctx.fillStyle = pattern; ctx.fillRect(0, 0, 1600, 1000); }
  ctx.strokeStyle = '#4ac8ff20'; ctx.lineWidth = 1;
  for (let x = 0; x <= 1600; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1000); ctx.stroke(); }
  for (let y = 0; y <= 1000; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1600, y); ctx.stroke(); }
  const hovered = pointer ? [...world.units].reverse().find(unit => Math.hypot(unit.x - pointer.x, unit.y - pointer.y) <= unit.radius + 8) : undefined;
  if (hovered) drawRange(ctx, hovered);
  drawPlanet(ctx, world);
  for (const unit of world.units) { if (unit.selected && unit.path.length) drawCommandPath(ctx, unit); drawUnit(ctx, unit, assets); }
  for (const projectile of world.projectiles) drawProjectile(ctx, projectile, assets, world.time);
  for (const explosion of world.explosions) drawExplosion(ctx, explosion, assets);
  if (placement) {
    ctx.globalAlpha = .6; ctx.strokeStyle = placement.valid ? '#62ffae' : '#ff4e67'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(placement.p.x, placement.p.y, placement.techId === 'SpaceStation3' ? 45 : placement.techId === 'MesonProjector'||placement.techId==='InversionShield' ? 25 : 16, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  }
  if (world.paused) overlay(ctx, 'PAUSE'); if (world.gameOver) overlay(ctx, 'PLANET ZERSTÖRT');
}

function drawProjectile(ctx: CanvasRenderingContext2D, projectile: World['projectiles'][number], assets: Assets, time: number) {
  const image = assets.images[projectile.visual]; ctx.save(); ctx.translate(projectile.x, projectile.y); ctx.rotate(projectile.angle);
  ctx.imageSmoothingEnabled = false; ctx.shadowColor = projectile.color; ctx.shadowBlur = 8;
  if (projectile.visual === 'meson') {
    const frame = Math.floor(time * 18) % 12, frameHeight = image.height / 12;
    ctx.drawImage(image, 0, frame * frameHeight, image.width, frameHeight, -8, -6, 16, 12);
  } else {
    const frameWidth = image.width / 64, frame = (Math.round(((projectile.angle + Math.PI) / (Math.PI * 2)) * 64) + 32) % 64;
    ctx.rotate(-projectile.angle); ctx.drawImage(image, frame * frameWidth, 0, frameWidth, image.height, -frameWidth / 2, -image.height / 2, frameWidth, image.height);
  }
  ctx.restore();
}

function drawExplosion(ctx: CanvasRenderingContext2D, explosion: World['explosions'][number], assets: Assets) {
  const frames = explosion.kind === 'hit' ? 5 : explosion.kind === 'green' ? 30 : 11;
  const image = assets.images[`explosion_${explosion.kind}`], frameWidth = image.width / frames;
  const frame = Math.min(frames - 1, Math.floor(explosion.age / explosion.duration * frames));
  ctx.drawImage(image, frame * frameWidth, 0, frameWidth, image.height, explosion.x - explosion.size / 2, explosion.y - explosion.size / 2, explosion.size, explosion.size);
}

function drawPlanet(ctx: CanvasRenderingContext2D, world: World) {
  const p = world.planet, glow = ctx.createRadialGradient(p.x - 30, p.y - 40, 12, p.x, p.y, p.radius);
  glow.addColorStop(0, '#b8f5ff'); glow.addColorStop(.28, '#39a4d6'); glow.addColorStop(.68, '#17608c'); glow.addColorStop(1, '#082b4c');
  ctx.save(); ctx.shadowColor = '#49c9ff'; ctx.shadowBlur = 35; ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#8de8ff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  if(p.selected){ctx.save();ctx.strokeStyle='#7dfff4';ctx.lineWidth=4;ctx.setLineDash([12,7]);ctx.beginPath();ctx.arc(p.x,p.y,p.radius+12,0,Math.PI*2);ctx.stroke();ctx.restore()}
  bar(ctx, 90, 630, 260, 12, p.hull / p.maxHull, '#51dfff');
}

function drawUnit(ctx: CanvasRenderingContext2D, unit: Unit, assets: Assets) {
  const image = assets.images[unit.sprite], frames = Math.max(1, Math.floor(image.width / unit.frameWidth));
  const frame = frames === 1 ? 0 : (Math.round(((unit.angle + Math.PI) / (Math.PI * 2)) * frames) + Math.floor(frames / 2)) % frames;
  ctx.save(); ctx.translate(unit.x, unit.y); ctx.imageSmoothingEnabled = false; const size = unit.radius * 2;
  ctx.drawImage(image, frame * unit.frameWidth, 0, unit.frameWidth, image.height, -size / 2, -size / 2, size, size); ctx.restore();
  if(unit.externalShieldLevel){ctx.save();ctx.strokeStyle=unit.externalShieldLevel===2?'#9ef7ffbb':'#64bfff99';ctx.lineWidth=2;ctx.beginPath();ctx.arc(unit.x,unit.y,unit.radius+5,0,Math.PI*2);ctx.stroke();ctx.restore()}
  for (const [index, mount] of unit.mounts.entries()) {
    const offset = index ? -11 : 11, color = mount.visual === 'meson' ? '#d294ff' : '#8eeaff';
    ctx.save(); ctx.translate(unit.x, unit.y); ctx.rotate(mount.angle); ctx.fillStyle = color; ctx.fillRect(2, offset - 3, 30, 6); ctx.beginPath(); ctx.arc(2, offset, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  if (unit.selected) { ctx.strokeStyle = '#7dfff4'; ctx.beginPath(); ctx.arc(unit.x, unit.y, unit.radius + 7, 0, Math.PI * 2); ctx.stroke(); }
  const x = unit.x - unit.radius, y = unit.y + unit.radius + 5;
  if (unit.maxShield > 0) bar(ctx, x, y, unit.radius * 2, 4, unit.shield / unit.maxShield, '#54b9ff');
  bar(ctx, x, y + 5, unit.radius * 2, 4, unit.hull / unit.maxHull, unit.team === 'player' ? '#5dff9a' : '#ff5968');
}

function drawRange(ctx: CanvasRenderingContext2D, unit: Unit) {
  ctx.save(); ctx.fillStyle = unit.team === 'player' ? '#38dfff0b' : '#ff56680b'; ctx.strokeStyle = unit.team === 'player' ? '#61eaff99' : '#ff697899';
  ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(unit.x, unit.y, unit.range, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (const mount of unit.mounts) { ctx.strokeStyle = mount.visual === 'meson' ? '#ce83ffaa' : '#7eeeffaa'; ctx.setLineDash(mount.visual === 'meson' ? [14, 7] : [4, 6]); ctx.beginPath(); ctx.arc(unit.x, unit.y, mount.range, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}

function drawTooltip(ctx: CanvasRenderingContext2D, unit: Unit, pointer: Vec) {
  const width = 320, height = (unit.maxShield > 0 ? 172 : 134) + unit.mounts.length * 20, x = Math.min(1600 - width - 12, pointer.x + 22), y = Math.max(12, Math.min(1000 - height - 12, pointer.y + 18));
  ctx.save(); ctx.fillStyle = '#04111eee'; ctx.strokeStyle = unit.team === 'player' ? '#56dff5' : '#ff6877'; ctx.lineWidth = 2; ctx.fillRect(x, y, width, height); ctx.strokeRect(x, y, width, height);
  ctx.fillStyle = '#e8fbff'; ctx.font = '700 16px Segoe UI'; ctx.fillText(unit.techId, x + 12, y + 23); ctx.font = '13px Segoe UI'; ctx.fillStyle = '#a9cfda';
  ctx.fillText(`Befehl: ${unit.order}`, x + 12, y + 46); ctx.fillText(`${unit.kind==='shield'?'Schildreichweite':'Waffenreichweite'}: ${unit.range} px`, x + 12, y + 66); ctx.fillText(`Hülle: ${Math.ceil(unit.hull)} / ${unit.maxHull}`, x + 12, y + 86);
  let lineY=106;ctx.fillText(`Gesamt-DPS: ${totalDps(unit).toFixed(1)}`,x+12,y+lineY);lineY+=20;ctx.fillText(`Ausbaustufe: ${unit.upgradeLevel}`,x+12,y+lineY);lineY+=20;if (unit.maxShield > 0) {ctx.fillText(`Schild: ${Math.ceil(unit.shield)} / ${Math.ceil(unit.maxShield)}`, x + 12, y + lineY);lineY+=20}if(unit.externalShieldLevel){ctx.fillText(`Planetenschild: Stufe ${unit.externalShieldLevel}`,x+12,y+lineY);lineY+=20}
  for(const mount of unit.mounts){ctx.fillStyle=mount.visual==='meson'?'#d294ff':'#8eeaff';ctx.fillText(`${mount.name}: ${mount.range} px`,x+12,y+lineY);lineY+=20}ctx.restore();
}

function drawPlanetTooltip(ctx:CanvasRenderingContext2D,world:World,pointer:Vec){const planet=world.planet,width=300,height=146,x=Math.min(1600-width-12,pointer.x+22),y=Math.max(12,Math.min(1000-height-12,pointer.y+18)),used=world.units.filter(unit=>unit.team==='player'&&['station','projector','shield'].includes(unit.kind)).length,cost=planet.upgradeLevel>=5?0:25000*planet.upgradeLevel;ctx.save();ctx.fillStyle='#04111eee';ctx.strokeStyle='#56dff5';ctx.lineWidth=2;ctx.fillRect(x,y,width,height);ctx.strokeRect(x,y,width,height);ctx.fillStyle='#e8fbff';ctx.font='700 16px Segoe UI';ctx.fillText('Planet',x+12,y+23);ctx.font='13px Segoe UI';ctx.fillStyle='#a9cfda';ctx.fillText(`Hülle: ${Math.ceil(planet.hull)} / ${planet.maxHull}`,x+12,y+48);ctx.fillText('Gesamt-DPS: 0.0',x+12,y+68);ctx.fillText(`Ausbaustufe: ${planet.upgradeLevel} / 5`,x+12,y+88);ctx.fillText(`Bauplätze: ${used} / ${planet.buildLimit}`,x+12,y+108);ctx.fillText(cost?`Nächstes Upgrade: +5 · ${cost.toLocaleString('de-DE')} C`:'Maximale Ausbaustufe',x+12,y+128);ctx.restore()}

function totalDps(unit:Unit):number{if(unit.kind==='shield')return 0;if(unit.mounts.length)return unit.mounts.reduce((sum,mount)=>sum+mount.damage/mount.cooldown,0);return unit.cooldown>0?unit.damage/unit.cooldown:0}

function drawCommandPath(ctx: CanvasRenderingContext2D, unit: Unit) {
  ctx.save(); ctx.strokeStyle='#7df8ffaa';ctx.fillStyle='#7df8ff';ctx.lineWidth=2;ctx.setLineDash([7,6]);ctx.beginPath();ctx.moveTo(unit.x,unit.y);for(const point of unit.path)ctx.lineTo(point.x,point.y);ctx.stroke();ctx.setLineDash([]);const target=unit.path[unit.path.length-1];ctx.beginPath();ctx.arc(target.x,target.y,10,0,Math.PI*2);ctx.stroke();ctx.fillText(unit.order,target.x+14,target.y-10);ctx.restore();
}

function bar(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, value: number, color: string) {
  ctx.fillStyle = '#07101c'; ctx.fillRect(x, y, width, height); ctx.fillStyle = color; ctx.fillRect(x, y, width * Math.max(0, value), height);
}
function overlay(ctx: CanvasRenderingContext2D, text: string) {
  ctx.fillStyle = '#02050bc8'; ctx.fillRect(0, 0, 1600, 1000); ctx.fillStyle = '#eefcff'; ctx.font = '700 64px system-ui'; ctx.textAlign = 'center'; ctx.fillText(text, 800, 500);
}
