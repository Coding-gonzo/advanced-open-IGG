# Agent Tasks

## Task Template

```md
# Task

## Goal

...

## Constraints

- Do not change unrelated systems.
- Keep existing behavior unless explicitly changed.
- Update `docs-ai/02_change_log.md`.
- Add comments where assumptions are made.
- Game must compile after the change.

## Files to inspect first

- ...

## Expected result

- ...

## Do not do

- ...
```

## Completed

### 2026-07-07 - Create AI Documentation Folder and Code Map

Goal:
- Prepare the source tree for incremental AI-assisted development.

Result:
- `docs-ai/` was created.
- Initial code map was written.
- No gameplay code was changed.

### 2026-07-08 - Verify ColonyHub Surface Scaling Documentation

Goal:
- Check the existing implementation for ColonyHub-driven planet surface scaling and update docs.

Result:
- Confirmed `surface-scale` is saved per planet.
- Confirmed campaign/load-state paths apply the saved scale before building placement.
- Confirmed ColonyHub upgrades can trigger `World.expandPlanetSurface(...)`.
- Fixed `World.loadState(...)` to always reconstruct from the saved base surface variant before applying the saved scale.
- Updated `docs-ai/01_code_map.md` and `docs-ai/02_change_log.md` with the actual current behavior.
- Verified compile with `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`.

### 2026-07-08 - Verify Build Baseline

Goal:
- Find a repeatable compile command for this source snapshot.

Result:
- Command-line compile succeeds from the repository root.
- PowerShell command: `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`.
- Other shells: `javac --release 8 -encoding UTF-8 -d bin @sources.txt`.
- Reason: `java` currently resolves to Java 8, while `javac` resolves to JDK 25; without `--release 8`, startup fails with `UnsupportedClassVersionError`.
- Start command after compile: `java -Xmx1024M -cp "bin;." hu.openig.Startup -memonce -de`.

### 2026-07-10 - Implement Modern Spacewar Controls Phase 1

Goal:
- Add the first low-risk part of the modern space battle control plan.

Result:
- Manual attack movement now uses longest available beam range instead of shortest available beam range.
- A current-battle Aggressive/Passive stance exists for the player fleet.
- Passive keeps conservative player-ship autofire behavior.
- Aggressive makes idle player ships fire at normal enemies already in range without moving closer.
- Existing right-click / `CTRL` right-click attack paths remain available for manual targeting.
- Verified compile with `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`.

### 2026-07-10 - Implement Moving Spacewar Beam Fire Prototype

Goal:
- Let aggressive player ships keep move orders while firing beam weapons at in-range targets.

Result:
- Beam firing is routed through a helper that can fire at an explicit target without persisting `attackUnit`.
- Opportunistic moving fire does not cancel or convert explicit movement goals.
- Fighter beam weapons still require the old narrow facing arc.
- Capital hull-facing requirement is controlled by `CAPITAL_BEAM_WEAPONS_REQUIRE_FACING`.
- With the current prototype value `false`, cruisers, battleships and other non-fighter beam platforms can fire regardless of ship facing.

## Suggested Next Task

# Task: Test And Tune Moving Beam Fire Prototype

## Goal

Play-test the moving beam fire prototype and decide whether the turret-like behavior improves combat readability and feel.

## Constraints

- Do not change weapon damage, cooldowns or ranges during the first test pass.
- Keep explicit move orders active while ships fire.
- Watch for confusing beam angles from ship sprites without turret assets.
- If the behavior feels wrong, revert by setting `CAPITAL_BEAM_WEAPONS_REQUIRE_FACING` back to `true` and restricting moving autofire again.

## Files to inspect first

- `src/hu/openig/screen/items/SpacewarScreen.java`
- `docs-ai/10_spacewar_controls_design.md`

## Expected result

- Decision whether to keep turret-like moving beam fire.
- If kept, document any follow-up polish needed.
- If reverted, document why hull-facing fire feels better.

# Task: Implement Modern Spacewar Right-Click Commands

## Goal

Add RTS-style right-click commands after the stance/range behavior is proven.

## Constraints

- Preserve view panning through right-click drag or an equivalent existing input.
- Use a small drag threshold so short right-clicks issue commands and dragged right-clicks pan.
- Keep friendly/neutral right-click without `CTRL` ignored unless explicit target-guard behavior is added later.
- Update `docs-ai/02_change_log.md`.
- Game must compile after the change.

## Files to inspect first

- `docs-ai/10_spacewar_controls_design.md`
- `src/hu/openig/screen/items/SpacewarScreen.java`
- `src/hu/openig/screen/CommonResources.java`
- `src/hu/openig/model/Configuration.java`

## Expected result

- Selected controllable ships move on right-click empty space.
- Selected controllable ships attack on right-click enemy.
- `CTRL + right-click` can force attack a valid target according to the chosen rule.
- Right-click drag still pans the space battle view.
- Existing classic/non-classic control behavior is either preserved where possible or intentionally documented if changed.

## Do not do

- Do not add escort/target-guard in this task.
- Do not change combat simulation or weapon balance.
- Do not remove existing keyboard shortcuts.

# Task: Design Starmap System Grouping UI

## Goal

Turn the starmap system-display concept into an implementation plan that groups several existing planets under one visible system sprite without replacing planet gameplay logic.

## Constraints

- Planets remain the authoritative gameplay entities.
- AI, fleet movement, attacks, invasions, ownership, missions and save/load should continue to target `Planet`.
- The system sprite is a starmap display/grouping layer only in version 1.
- Hover/click on a system should open a compact planet selector next to the system.
- Selecting an entry should delegate to existing planet selection/actions.
- Fleets at or near a planet may be displayed beside that planet entry in the selector.

## Files to inspect first

- `docs-ai/05_planet_design.md`
- `src/hu/openig/screen/items/StarmapScreen.java`
- `src/hu/openig/model/Planet.java`
- `src/hu/openig/model/Fleet.java`
- `src/hu/openig/model/World.java`
- `data/generic/campaign/main/planets.xml`
- mission scripts under `src/hu/openig/scripting/missions/`

## Expected result

- A concrete UI and data plan for system grouping.
- Decision on generated grouping versus explicit group ids in data.
- List of existing starmap actions that must delegate to selected planets.
- Risk review for mission scripts, fleet pathing and save/load.
- No gameplay code change unless explicitly requested.

## Do not do

- Do not replace `Planet` with `StarSystem` in gameplay code.
- Do not move fleets to system-level targets in version 1.
- Do not rewrite AI planet targeting around systems.
- Do not introduce a local solar-system map yet.

# Task: Design Diplomatic Trade Income And Trader Traffic

## Goal

Turn the diplomatic trade brainstorming note into an implementation plan.

## Constraints

- Keep neutral trader fleets presentational in version 1.
- Do not make income depend on a specific trader fleet arriving safely.
- Preserve campaign mission behavior for `Traders` fleets.
- Apply any first economic effect to trade income only, not tax income.
- Treat `tradeAgreement` as the core diplomatic state.
- Keep a conservative cap so stacked trade agreements cannot dominate the economy.

## Files to inspect first

- `docs-ai/03_economy_design.md`
- `docs-ai/08_diplomacy_code_analysis.md`
- `src/hu/openig/mechanics/Simulator.java`
- `src/hu/openig/mechanics/AITrader.java`
- `src/hu/openig/model/DiplomaticRelation.java`
- `src/hu/openig/model/World.java`
- `src/hu/openig/screen/items/DiplomacyScreen.java`
- `data/generic/campaign/main/players.xml`
- `data/generic/campaign/main/diplomacy.xml`
- `data/generic/campaign/main/buildings.xml`

## Expected result

- A concrete formula for diplomatic trade-income bonus.
- Decision on bonus cap and whether it is empire-wide or per-planet.
- Decision on how `AITrader` should choose routes between trade-agreement partners.
- UI/reporting plan for making the bonus understandable.
- Risk list for campaign scripts that rely on `Traders` fleets.
- No gameplay code change unless explicitly requested.

## Do not do

- Do not implement real resource logistics yet.
- Do not merge `FreeTraders` and `Traders`.
- Do not make neutral trader fleet count the source of truth for income.

# Task: Design Ship Material Integration For Global Ship Production

## Goal

Turn the `ship_parts` design note into an implementation plan for global ship production.

## Constraints

- Keep the existing global ship production queue for version 1.
- Do not introduce per-ship location or manual logistics yet.
- Treat ship material as planet-local storage with empire-wide virtual availability.
- Credits remain an active constraint.
- Ship production capacity should come from Military Spaceports / assembly capacity, not primarily from ship factories.
- Ship factories should produce `ship_parts`.
- Ship material should be consumed continuously with production progress.

## Files to inspect first

- `docs-ai/03_economy_design.md`
- `src/hu/openig/mechanics/Simulator.java`
- `src/hu/openig/model/Production.java`
- `src/hu/openig/model/ResearchType.java`
- `src/hu/openig/model/PlanetResourceStore.java`
- `src/hu/openig/model/EconomicResource.java`
- `src/hu/openig/screen/items/ResearchProductionScreen.java`

## Expected result

- A concrete implementation plan for `ship_parts` production, storage, consumption and UI display.
- Decision on resource naming and ship material cost formula.
- Decision on how Military Spaceport levels provide ship assembly capacity.
- No gameplay code change unless explicitly requested.

## Do not do

- Do not move ship production to individual planets yet.
- Do not implement freighter logistics yet.
- Do not remove the current global production pool.

# Task: Add Save/Load Regression Test For Scaled Planet Surfaces

## Goal

Create a small regression test or repeatable manual test script that verifies buildings placed on expanded planet surface cells survive save/load.

## Constraints

- Do not change gameplay behavior.
- Do not refactor.
- Keep the test focused on surface scale, building coordinates and load order.

## Files to inspect first

- `src/hu/openig/model/World.java`
- `src/hu/openig/model/Planet.java`
- `src/hu/openig/model/PlanetSurface.java`
- `data/generic/campaign/main/advanced-economy.xml`

## Expected result

- A documented or automated check proves `surface-scale` is restored before building placement.
- Compile still succeeds with `javac --% --release 8 -encoding UTF-8 -d bin @sources.txt`.
