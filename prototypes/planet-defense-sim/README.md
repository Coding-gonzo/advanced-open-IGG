# Planet Defense Simulation

Browser-based combat laboratory for the [[Weltraumspiel]]: a tower-defense-like
planetary battle using curated OpenIGG assets and simplified OpenIGG movement and
combat concepts.

## Current vertical slice

- fixed logical battlefield: `1600 x 1000` pixels;
- player planet and construction zone on the left;
- enemy spawn on the right;
- build planet guns, orbital stations and controllable ships;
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

This is a local prototype. OpenIGG asset redistribution needs a separate rights
review before publication; see `docs/OPENIGG_REUSE.md`.

## Versioning

Playable milestones follow `AGENT_VERSIONIERUNG_SPIELENTWICKLUNG.md` from the
ChatWiki workspace. The first proposed milestone is `v0.1.0-prototype`; its
scope and reproducibility record are in `VERSION.md` and `CHANGELOG.md`.
