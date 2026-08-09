# v0.1 vertical slice

Status: implemented and automatically verified; manual browser playtest pending.

## Included

- 1600x1000 battlefield and responsive viewport
- three player buildables and placement constraints
- selectable, movable ships
- enemy wave spawn, approach and attacks
- target acquisition, projectiles, damage, destruction and rewards
- HUD, pause, restart and explanatory controls

## Intentionally deferred

- authoritative server, persistence and multiplayer
- construction time, research and economy depth
- formations, drag selection, patrol and focus-fire commands
- obstacles and grid pathfinding
- full OpenIGG tactical asset set and audio

## Exit signal

The slice is ready for manual playtest when tests/build pass. Findings should
decide whether v0.2 emphasizes fleet controls, placement depth or server authority.

## Verification 2026-08-09

- `npm test`: 3/3 simulation tests passed
- `npm run build`: strict TypeScript and Vite production build passed
- npm audit during installation: 0 vulnerabilities
- Standalone-Starttest: `index.html` und JavaScript-Bundle über lokalen HTTP-Server mit Status 200 abgerufen
- Release-Archiv: `planet-defense-sim-v0.1.0-prototype-web.zip`
- SHA-256: `2601AF5B6D367A0F528919266C084E87F16924CD3D047A261E420760D8771D65`
