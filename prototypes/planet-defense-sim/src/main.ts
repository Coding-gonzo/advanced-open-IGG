import './style.css';
import { UNIT_DEFS } from './sim/definitions';
import type { UnitKind, Vec } from './sim/types';
import { build, canPlace, commandMove, createWorld, updateWorld } from './sim/world';
import { loadAssets, render } from './render/renderer';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `<main><header><div><span class="eyebrow">TACTICAL DEFENSE LAB</span><h1>ARES BASTION</h1></div><div id="stats"></div></header><section class="layout"><aside><h2>Verteidigung</h2><button data-build="gun"><b>Planetengeschütz</b><span>120 C · planetennah</span></button><button data-build="station"><b>Orbitstation</b><span>260 C · im Orbit</span></button><button data-build="ship"><b>Abfangschiff</b><span>180 C · frei steuerbar</span></button><hr><p><b>Befehl:</b> Schiff anklicken, Rechtsklick zum Bewegen.</p><p><b>Bauen:</b> Typ wählen, dann gültige Position anklicken.</p><button id="pause">Pause [Space]</button><button id="restart">Neu starten</button></aside><div class="viewport"><canvas width="1600" height="1000"></canvas><div id="hint">Verteidige den Planeten. Feindkontakt von rechts.</div></div></section></main>`;

const canvas = document.querySelector('canvas')!; const ctx = canvas.getContext('2d')!; const stats = document.querySelector('#stats')!;
let world = createWorld(); let placement: Exclude<UnitKind, 'raider'> | undefined; let pointer: Vec = { x: 0, y: 0 }; let accumulator = 0; let previous = performance.now();
const toWorld = (e: PointerEvent): Vec => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * 1600 / r.width, y: (e.clientY - r.top) * 1000 / r.height }; };
document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b => b.onclick = () => { placement = b.dataset.build as Exclude<UnitKind, 'raider'>; });
canvas.onpointermove = e => pointer = toWorld(e);
canvas.onpointerdown = e => { const p = toWorld(e); if (e.button === 2) { commandMove(world, world.units.filter(u => u.selected).map(u => u.id), p); return; } if (placement) { if (build(world, placement, p)) placement = undefined; return; } const hit = [...world.units].reverse().find(u => u.team === 'player' && u.kind === 'ship' && Math.hypot(u.x - p.x, u.y - p.y) <= u.radius + 8); world.units.forEach(u => u.selected = u === hit); };
canvas.oncontextmenu = e => e.preventDefault();
document.querySelector<HTMLButtonElement>('#pause')!.onclick = () => world.paused = !world.paused;
document.querySelector<HTMLButtonElement>('#restart')!.onclick = () => { world = createWorld(); placement = undefined; };
window.onkeydown = e => { if (e.code === 'Space') { e.preventDefault(); world.paused = !world.paused; } if (e.code === 'Escape') { placement = undefined; world.units.forEach(u => u.selected = false); } };

loadAssets().then(assets => {
  function frame(now: number) { accumulator += Math.min(.1, (now - previous) / 1000); previous = now; while (accumulator >= .02) { updateWorld(world, .02); accumulator -= .02; }
    const ghost = placement ? { kind: placement, p: pointer, valid: world.credits >= UNIT_DEFS[placement].cost && canPlace(placement, pointer, world) } : undefined;
    render(ctx, world, assets, ghost); stats.innerHTML = `<span>Credits <b>${world.credits}</b></span><span>Welle <b>${world.wave}</b></span><span>Planet <b>${Math.ceil(world.planet.hp / world.planet.maxHp * 100)}%</b></span>`; requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
}).catch(error => {
  document.querySelector<HTMLDivElement>('#hint')!.textContent = `Assets konnten nicht geladen werden: ${String(error)}`;
});
