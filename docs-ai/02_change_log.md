# Change Log

## 2026-07-07 - AI Documentation Bootstrap

Goal:
- Prepare the source tree for incremental AI-assisted development.
- Create an initial code map without changing gameplay.

Files changed:
- `docs-ai/00_project_rules.md`
- `docs-ai/01_code_map.md`
- `docs-ai/02_change_log.md`
- `docs-ai/03_economy_design.md`
- `docs-ai/04_research_design.md`
- `docs-ai/05_planet_design.md`
- `docs-ai/06_agent_tasks.md`

Behavior before:
- No `docs-ai/` working documentation existed in this source snapshot.

Behavior after:
- Documentation files exist.
- Existing game code and data are unchanged.

Open questions:
- This source folder is not a Git repository. Branching/committing requires a real Git checkout.
- Build verification still needs a concrete compile command or IDE setup.

Risk:
- low

## 2026-07-07 - ColonyHub Construction Material Storage

Goal:
- Add the first visible advanced-economy resource.
- Make operational ColonyHubs produce 10 constructionMaterial per day up to 1000 local storage.
- Show the live amount and capacity on the ColonyHub label in the colony surface view.

Files changed:
- `src/hu/openig/model/EconomicResource.java`
- `src/hu/openig/model/PlanetResourceStore.java`
- `src/hu/openig/model/Planet.java`
- `src/hu/openig/mechanics/Simulator.java`
- `src/hu/openig/model/World.java`
- `src/hu/openig/screen/items/PlanetScreen.java`
- `docs-ai/01_code_map.md`
- `docs-ai/02_change_log.md`

Behavior before:
- Planets had no local advanced-economy resource store.
- ColonyHub labels showed the building name.
- ColonyHubs did not produce local construction material.

Behavior after:
- Planets store constructionMaterial in savegames.
- A completed ColonyHub provides 1000 constructionMaterial storage.
- An operational ColonyHub produces 10 constructionMaterial per day in the same simulation interval as tax/trade income.
- The ColonyHub label on the colony surface shows `amount / 1000`.

Open questions:
- Future resources still need naming and balancing decisions.
- Construction does not consume constructionMaterial yet.
- Storage is currently derived from an operational ColonyHub and is not itself saved.

Risk:
- medium

## 2026-07-07 - Construction Material Build Cost

Goal:
- Make constructionMaterial relevant to building progress.
- Keep ColonyHub construction free of constructionMaterial.

Files changed:
- `src/hu/openig/model/Planet.java`
- `src/hu/openig/model/AIPlanet.java`
- `src/hu/openig/mechanics/Simulator.java`
- `docs-ai/02_change_log.md`

Behavior before:
- constructionMaterial was produced and stored but not consumed.

Behavior after:
- Non-ColonyHub buildings require 5 constructionMaterial across the full construction progress.
- ColonyHub construction does not require or consume constructionMaterial.
- Building placement still starts with credits and valid placement.
- If no constructionMaterial is available, construction progress remains at its current stage until material is produced or delivered.

Open questions:
- Upgrades currently consume material only for the remaining construction-progress portion after the upgrade begins.
- The UI does not yet explain paused construction due to missing constructionMaterial.

Risk:
- medium

## 2026-07-08 - ColonyHub Surface Scaling Documentation Sync

Goal:
- Verify and document the implemented per-planet surface scaling tied to ColonyHub upgrades.
- Update stale documentation to match the current advanced-economy prototype.

Files changed:
- `src/hu/openig/model/World.java`
- `docs-ai/00_project_rules.md`
- `docs-ai/01_code_map.md`
- `docs-ai/02_change_log.md`
- `docs-ai/06_agent_tasks.md`

Behavior before:
- Documentation still said this folder was not a Git repository.
- Code map still described construction as not local-resource based.
- Code map did not describe `AdvancedEconomyModel`, `advanced-economy.xml`, per-planet `surfaceScale`, or save/load handling for expanded surfaces.

Behavior after:
- Documentation records that the folder is a Git checkout.
- Code map documents construction material production, storage and consumption.
- Code map documents ColonyHub-driven surface scaling, `surface-scale` save/load, and the load order needed to restore buildings on expanded surfaces.
- `World.loadState(...)` now always reconstructs a planet from the saved base surface variant before applying the saved `surface-scale`, avoiding stale expanded runtime surfaces when loading a lower-scale save.

Verified implementation points:
- `Planet.surfaceScale` stores each planet's current scale.
- `World.saveState()` writes `surface-scale` per planet.
- `World.processPlanets(...)` and `World.loadState(...)` apply `surface-scale` before building loading.
- `World.loadState(...)` resets to the saved surface type/variant first, then reapplies scale.
- `Simulator.progressPlanet(...)` calls `World.expandPlanetSurface(...)` after completion of a scaling-enabled upgraded building.
- `World.expandPlanetSurface(...)` uses the base planet surface variant, expands up to scale `4`, preserves existing buildings/pavement and rebuilds roads.

Open questions:
- Runtime surface scaling currently grows only; load-state reconstruction can restore a lower saved scale because it starts from the saved base surface.
- No automated save/load regression test exists for buildings placed on expanded cells.

Verification:
- `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`

Risk:
- low

## 2026-07-08 - Java 8 Compatible Build Baseline

Goal:
- Recompile the current checkout so the generated class files run with the Java 8 runtime currently first on PATH.
- Document the Java 8 target requirement for future sessions.

Files changed:
- `docs-ai/01_code_map.md`
- `docs-ai/02_change_log.md`
- `docs-ai/06_agent_tasks.md`

Behavior before:
- `javac` resolved to JDK 25 and generated class file version 69.
- `java` resolved to Java 8 and failed with `UnsupportedClassVersionError`.

Behavior after:
- Compile command targets Java 8 class files via `--release 8`.
- The documented terminal start command works with the Java 8 runtime after recompilation.

Verification:
- `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`

Risk:
- low

## 2026-07-08 - Project README Refresh

Goal:
- Replace the upstream README with a current fork-specific README.
- Preserve the original upstream README for reference.
- Document compile and start commands for local testing.

Files changed:
- `README.md`
- `README_old.md`
- `docs-ai/02_change_log.md`

Behavior before:
- `README.md` documented the original Open-IG project and download links.
- The local Java 8 compatible compile/start workflow was only in `docs-ai`.

Behavior after:
- `README.md` documents the current advanced-economy fork status.
- `README.md` documents Java 8 compatible compilation and terminal startup.
- The original upstream README is preserved as `README_old.md`.

Verification:
- `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`

Risk:
- low
