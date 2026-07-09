# Change Log

## 2026-07-10 - Spacewar Moving Beam Fire Prototype

Goal:
- Let aggressive player ships keep explicit movement orders while firing at valid in-range targets.
- Prototype turret-like beam firing without adding new assets.
- Keep fighter weapons narrow-arc while larger ships can fire freely.

Files changed:
- `src/hu/openig/screen/items/SpacewarScreen.java`
- `docs-ai/10_spacewar_controls_design.md`
- `docs-ai/06_agent_tasks.md`
- `docs-ai/02_change_log.md`
- `README.md`

Behavior before:
- Player ship autofire ignored normal moving ships because `handleAutofire(...)` required no planned movement.
- Beam fire also required the ship hull to face the target within a narrow angle.
- Giving a move order through enemy range generally delayed beam fire until the ship stopped and turned.

Behavior after:
- Aggressive player ships can fire opportunistically while an explicit move order remains active.
- Moving opportunistic fire uses a temporary in-range target and does not persist `attackUnit`, so it does not convert movement into an attack order.
- Fighters still require hull facing within `BEAM_WEAPON_FACING_TOLERANCE`.
- Cruisers, battleships and other non-fighter beam platforms can fire without hull-facing while `CAPITAL_BEAM_WEAPONS_REQUIRE_FACING` is `false`.
- Cooldowns, weapon ranges and damage values are unchanged.

Verification:
- `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`

Risk:
- medium; capital beam visuals now behave more like turret fire even though no turret assets were added.

## 2026-07-10 - Spacewar Aggressive Stance And Range Fix

Goal:
- Add the first phase of modern space battle controls.
- Prevent manual attack orders from pulling mixed-range ships into their shortest weapon range.

Files changed:
- `src/hu/openig/screen/items/SpacewarScreen.java`
- `docs-ai/06_agent_tasks.md`
- `docs-ai/02_change_log.md`

Behavior before:
- Manual attack movement approached to `minimumRange`, the shortest beam range on the ship.
- Player-controlled idle ships only performed very limited autofire, mostly anti-rocket/kamikaze behavior.
- The attack button acted as a target-selection command mode.

Behavior after:
- Manual attack movement approaches to `maximumRange`, the longest available beam range.
- Individual beam weapons still fire only when their own range reaches the target.
- The attack button now toggles a current-battle Aggressive/Passive stance.
- Passive preserves the old conservative player-ship autofire behavior.
- Aggressive lets idle player ships fire at normal enemies already in range without moving closer.
- Existing right-click / `CTRL` right-click attack paths remain available for manual targeting.

Verification:
- `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`

Risk:
- medium; input semantics of the attack button changed, but combat damage/balance values were not changed.

## 2026-07-10 - Spacewar Controls Design Plan

Goal:
- Document a phased plan for modern space battle controls.
- Capture the aggressive/passive stance idea and the manual attack range issue.

Files changed:
- `docs-ai/10_spacewar_controls_design.md`
- `docs-ai/06_agent_tasks.md`
- `docs-ai/02_change_log.md`

Behavior before:
- The desired modern controls were only discussed in conversation.
- The attack-range issue for mixed-range beam ships was not documented as an implementation target.

Behavior after:
- A dedicated design note defines Passive and Aggressive behavior, right-click command dispatch, panning interaction, risks and test plan.
- Suggested implementation tasks split the work into a low-risk stance/range phase and a later right-click-command phase.

Verification:
- Documentation-only change; no compile required.

Risk:
- low; no gameplay code changed.

## 2026-07-09 - Combat Stats Inventory

Goal:
- Create a compact Markdown reference for combat-related technology and battle values.

Files changed:
- `docs-ai/09_combat_stats_inventory.md`
- `docs-ai/02_change_log.md`

Behavior before:
- Weapon, hull, shield, projectile, ground unit and defense-building values had to be read from `tech.xml` and `battle.xml` separately.

Behavior after:
- `docs-ai/09_combat_stats_inventory.md` summarizes the relevant raw values in tables.
- The document records interpretation notes for HP fallback, shield percentage handling, DPS calculation and runtime modifiers.

Verification:
- Documentation-only change; no compile required.

Risk:
- low; no gameplay code changed.

## 2026-07-09 - Starmap System Grouping Design Note

Goal:
- Document a future starmap concept where one visible system sprite can represent several existing planets.
- Preserve the rule that planets remain the actual gameplay targets.

Files changed:
- `docs-ai/05_planet_design.md`
- `docs-ai/06_agent_tasks.md`
- `docs-ai/02_change_log.md`

Behavior before:
- Planet design documentation only stated that full star systems should not be implemented yet.

Behavior after:
- The intended first step is documented as a UI/grouping layer on the galaxy map.
- Existing `Planet` objects remain authoritative for AI, movement, attacks, ownership, missions and save/load.
- Hover/click on a system sprite should open a compact planet selector; planet entries can show associated fleets beside them.

Verification:
- Documentation-only change; no compile required.

Risk:
- low; no gameplay code changed.

## 2026-07-09 - Pavement Costs In Financial Report

Goal:
- Make automatic colony pavement spending visible in the daily financial report.
- Explain cases where the player balance reached zero despite the shown income/cost categories appearing positive.

Files changed:
- `src/hu/openig/mechanics/ColonyPlanner.java`
- `README.md`
- `docs-ai/02_change_log.md`

Behavior before:
- `ColonyPlanner` auto-pavement spent credits via `addMoney(-price)` and increased `moneySpent`.
- The same spending was not added to `today.buildCost` or `moneyBuilding`.
- The finance screen could therefore omit large automatic pavement costs from the visible daily cost total.

Behavior after:
- Automatic pavement spending is added to `today.buildCost`.
- Player and global `moneyBuilding` statistics include the same pavement spending.
- `buildCount` is unchanged because pavement is infrastructure, not a newly built building.

Verification:
- `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`

Risk:
- low; this changes reporting/statistics only for an existing spend path.

## 2026-07-09 - Surrender Ownership Transfer Fix

Goal:
- Make AI surrender reliably transfer all remaining planets and fleets to the player.
- Avoid relying on incomplete player knowledge maps when resolving a surrendered empire.

Files changed:
- `src/hu/openig/screen/items/DiplomacyScreen.java`
- `docs-ai/08_diplomacy_code_analysis.md`
- `docs-ai/02_change_log.md`

Behavior before:
- Diplomacy surrender used `other.ownPlanets()` and `other.ownFleets()`.
- If those knowledge-backed lists were incomplete or stale, a surrender could display without transferring all real owned assets.
- Converted fleets lost most fleet state implicitly and the intended behavior was marked as unresolved.

Behavior after:
- Surrender collects planets and fleets from the authoritative `world.planets` and `world.fleets` maps by owner.
- All surrendered planets are taken over by the player.
- Surrendered fleets keep inventory, position, name, formation and arrival planet, then become player fleets with `IDLE` task and no old attack orders.

Verification:
- `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`

Risk:
- low to medium; fleet transfer deliberately drops previous orders so surrendered fleets cannot continue hostile actions.

## 2026-07-08 - Diplomacy Code Analysis

Goal:
- Analyze the current diplomacy implementation for future AI/reasoning work.
- Document how relations, offers, AI decisions, contact cooldowns, war state, save/load and UI-applied effects interact.

Files changed:
- `docs-ai/08_diplomacy_code_analysis.md`
- `docs-ai/02_change_log.md`

Behavior before:
- Diplomacy behavior was only available from the Java source and campaign data.

Behavior after:
- A separate diplomacy analysis document summarizes the implementation and key extension points.
- No gameplay code changed.

Open questions:
- `DiplomacyScreen.doMoney()` appears to contain an inverted money-transfer check and should be reviewed before extending money diplomacy.
- A future reasoning agent needs a clear decision whether to replace only `AI.diplomacy()` or also move UI-side effects out of `DiplomacyScreen`.

Risk:
- low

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

## 2026-07-09 - Free Nations Alliance Text Fix

Goal:
- Fix misleading Free Nations diplomatic offer text that described surrender while the offer type was `ALLIANCE`.
- Ensure local fork data overrides stale upstream upgrade-pack labels during development runs.

Files changed:
- `README.md`
- `docs-ai/01_code_map.md`
- `data/de/labels.xml`
- `data/en/labels.xml`
- `src/hu/openig/model/Configuration.java`
- `docs-ai/08_diplomacy_code_analysis.md`
- `docs-ai/02_change_log.md`

Behavior before:
- `diplomacy.FreeNations.ALLIANCE.77` and `.78` said the Free Nations surrender/capitulate.
- Accepting the offer did not transfer planets or fleets because the technical offer type was `ALLIANCE`, not `SURRENDER`.
- Local `open-ig-upgrade-*.zip` packs had higher resource priority than the working-tree `data/` directory, so stale labels from ignored ZIP files could still appear after changing `data/de/labels.xml`.

Behavior after:
- The affected German and English texts now describe an alliance offer.
- Real surrender behavior remains bound to `CallType.SURRENDER`.
- The README and code map now document starting with `.;bin`, so source resources under `data/` are preferred over ignored build-output copies under `bin/data/`.
- Resource container ordering keeps the working-tree `data/` directory ahead of local upgrade ZIPs, while preserving newest-upgrade-wins ordering among the ZIP packs themselves.
- The local ignored runtime copies under `bin/data` were updated in this workspace so the already documented old start command no longer shows stale text here.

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

## 2026-07-08 - Colony AI Modes Analysis

Goal:
- Document how colony auto-management modes decide priorities, construction, upgrades, repairs and related actions.
- Provide a standalone reference for external reasoning/review.

Files changed:
- `docs-ai/07_colony_ai_modes_analysis.md`
- `docs-ai/02_change_log.md`

Behavior before:
- Colony AI/autobuild behavior was only available by reading `AutoBuilder`, `AIUser`, `ColonyPlanner`, `EconomyPlanner`, `StaticDefensePlanner` and `Planner`.

Behavior after:
- A dedicated Markdown analysis explains simple AutoBuild modes and the broader `AI` planner stack.
- The document calls out current interactions with local `constructionMaterial`.

Open questions:
- Whether future advanced-economy AI should extend simple AutoBuild modes first or add a dedicated resource-aware planner.
- Whether broad `AI` mode side effects are desirable for player-selected colony management.

Risk:
- low
