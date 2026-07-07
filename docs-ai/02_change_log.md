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
