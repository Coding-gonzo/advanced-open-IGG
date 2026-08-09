# Planet Defense Simulation

Browser-based combat laboratory for the [[Weltraumspiel]]: a tower-defense-like
planetary battle using curated OpenIGG assets and simplified OpenIGG movement and
combat concepts.

## Current vertical slice — v0.3.0

- fixed logical battlefield: `1600 x 1000` pixels;
- player planet and construction zone on the left;
- enemy spawn on the right;
- build Human Fighter1–6, SpaceStation3 and MesonProjector;
- fight Garthog waves of 15 fighters, 10 destroyers or 2 battleships;
- navigate on an 80×50 collision-aware OpenIGG combat grid;
- select ships with left click and move them with right click;
- defenders automatically acquire targets, fire and can be destroyed;
- enemies approach and attack the planet until it is destroyed;
- credits, wave progress, pause and restart.

## Run

```powershell
npm install
npm run dev
```

Then open the Vite URL. Verification: `npm test` and `npm run build`.

## Controls

- Build button, then click a valid position.
- Ships: left-click to select, right-click to issue a move command.
- `Escape`: cancel placement or selection.
- `Space`: pause/resume.
- `1×`, `2×`, `4×`: select simulation speed.
- Hover a unit: show its current order, hull, shield and weapon ranges.

This is a local prototype. OpenIGG asset redistribution needs a separate rights
review before publication; see `docs/OPENIGG_REUSE.md`.

## Versioning

Playable milestones follow `AGENT_VERSIONIERUNG_SPIELENTWICKLUNG.md` from the
ChatWiki workspace. The first proposed milestone is `v0.1.0-prototype`; its
scope and reproducibility records are in `VERSION.md` and `CHANGELOG.md`. The
current milestone is `v0.3.0-upgrades-planetary-shield`.
