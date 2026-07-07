# Code Map

Created: 2026-07-07

Scope: first pass for incremental AI-assisted development. No gameplay code was changed.

## Repository Shape

- Source root: `src/hu/openig`
- Data root: `data/generic/campaign/main`
- Main model package: `src/hu/openig/model`
- Main simulation package: `src/hu/openig/mechanics`
- Main screen package: `src/hu/openig/screen`
- Build metadata found: Eclipse `.project` / `.classpath` and IntelliJ `open-ig.iml`
- No Maven/Gradle/Ant project file found in this snapshot.
- This local folder is not a Git repository; `git status` fails because `.git` is missing.

## Planet Data

- `src/hu/openig/model/Planet.java`
  - Main mutable planet entity.
  - Stores owner, race, population, morale, tax/trade income, inventory and surface buildings.
  - Important fields include `inventory`, `surface`, `owner`, `race`, `tax`, `allocation`, `autoBuild`.
  - Important methods:
    - `canBuild(...)` around line 419 checks planet/building eligibility.
    - `build(...)` around lines 889 and 950 starts construction.
    - `placeNewBuilding(...)` around line 923 creates a `Building`, places it and charges credits.
    - `demolish(...)` around line 1226 removes buildings and pays refund.
    - `upgrade(...)` around line 1251 upgrades a building and resets build progress.
    - `updateStatistics(...)` around line 1553 converts building resources into planet statistics.

- `src/hu/openig/model/PlanetSurface.java`
  - Stores map/surface layout, placed buildings and building-map cells.
  - `parseMap(...)` / `setBuildings(...)` load map and building placements.
  - `storeMap(...)` serializes surface/buildings for map data.
  - `placeBuilding(...)`, `removeBuilding(...)`, `placeRoads(...)` handle placement and road rebuilding.

- `src/hu/openig/model/PlanetStatistics.java`
  - Derived per-planet statistics for housing, food, hospitals, labs, factories, radar, spaceports and construction state.
  - Used heavily by simulation and UI.

- `src/hu/openig/model/Planets.java`
  - Container/helper for planet collections.

- Data:
  - Campaign planet definitions are loaded via `World.processPlanets(...)` from `definition.planets`.
  - Common campaign file path appears to be `data/generic/campaign/main/planets.xml` through game definition indirection.

## Building Data

- `src/hu/openig/model/Building.java`
  - Runtime placed building instance.
  - Stores type, race, location, hitpoints, build progress, repair flag and upgrade level.
  - `isConstructing()`, `isComplete()`, `isOperational()`, `getEfficiency()`, `getResource(...)` are central for simulation.

- `src/hu/openig/model/BuildingType.java`
  - Static building definition.
  - Stores id, kind, cost, limit, hitpoints, required research, race-specific tilesets and resource outputs/demands.
  - Existing `resources` map uses string keys such as `house`, `food`, `hospital`, `credit`, `multiply`, factory capacities and lab counts.

- `src/hu/openig/model/BuildingModel.java`
  - Loads building definitions and graphics.
  - `processBuildings(...)` around line 67 reads `buildings.xml`.
  - Parses:
    - `<build cost kind limit research except>`
    - `<operation><resource type=...>`
    - `<upgrades><upgrade><resource type=...>`
    - race-specific `<graphics><tech id width height image>`

- `src/hu/openig/model/Buildings.java`
  - Container for buildings by id, type and kind.

- Data:
  - `data/generic/campaign/main/buildings.xml`
  - Examples:
    - `ColonyHub` has kind `MainBuilding`.
    - `PhoodFactory` and farm-like buildings provide `food`.
    - `SpaceshipFactory`, `EquipmentFactory`, `WeaponFactory` have kind `Factory`.
    - Science buildings have kind `Science`.
    - `TradersSpaceport`, `MilitarySpaceport`, `TradeCenter` are explicit building ids.

## Building Construction

- User/AI construction ultimately goes through `Planet.build(...)`.
- `Planet.build(String type, String race)` auto-finds a location, checks money and calls `placeNewBuilding(...)`.
- `Planet.build(String type, String race, int x, int y)` places at explicit coordinates.
- `placeNewBuilding(...)` immediately subtracts the full credit cost and records statistics.
- Construction progress is not local-resource based today.
- `src/hu/openig/mechanics/Simulator.java`
  - `progressPlanet(...)` around line 180 advances construction.
  - For each constructing building, it adds `world.params().constructionSpeed()` to `buildProgress` and hitpoints.
  - When complete, it calls `planet.owner.ai.onBuildingComplete(...)` and `world.scripting.onBuildingComplete(...)`.
  - `Allocator.computeNow(planet)` runs after a building completes.
- Upgrades:
  - `Planet.upgrade(...)` pays upgrade cost immediately, changes level, and sets build progress/hitpoints to 25% of max.

## Production

- Global production model is per player, not local per planet.
- `src/hu/openig/model/Player.java`
  - Holds production queues in `Map<ResearchMainCategory, Map<ResearchType, Production>> production`.
  - Holds completed items in global `Map<ResearchType, Integer> inventory`.
- `src/hu/openig/model/Production.java`
  - Production line: type, count, priority, progress.
- `src/hu/openig/mechanics/Simulator.java`
  - `progressProduction(...)` around line 702 advances global production.
  - Capacity comes from `PlanetStatistics.activeProduction` aggregated over player planets.
  - Capacity categories are spaceship, weapons and equipment.
  - Progress consumes player money and adds completed items to `player.inventory`.
- `src/hu/openig/model/Planet.java`
  - `updateStatistics(...)` and helper `addProduction(...)` convert factory building resources into production capacity.
- Data:
  - `data/generic/campaign/main/tech.xml`
  - `ResearchType.factory` and `production-cost` define which factory category and credit cost apply.

## Research

- `src/hu/openig/model/ResearchType.java`
  - Static technology definition.
  - Contains category, factory, research cost, production cost, required labs and prerequisites.
- `src/hu/openig/model/Research.java`
  - Runtime research progress/state.
- `src/hu/openig/model/Player.java`
  - Holds research progress in `Map<ResearchType, Research> researches`.
  - Tracks current/running research.
- `src/hu/openig/model/World.java`
  - `processResearches(...)` around line 767 reads tech data.
  - `processResearch(...)` around line 777 parses each `tech.xml` item.
- `src/hu/openig/mechanics/Simulator.java`
  - `progressResearch(...)` around line 642 spends assigned money based on lab capacity and completes research.
- Lab capacity:
  - `Planet.updateStatistics(...)` and `addLabs(...)` aggregate science-building resources into `PlanetStatistics`.
- Data:
  - `data/generic/campaign/main/tech.xml`
  - Existing research should remain unchanged for early resource-economy work.

## Traders

- `src/hu/openig/mechanics/AITrader.java`
  - Main special AI for the `Traders` player.
  - Manages visible and landed trader fleets.
  - `prepare()` collects trader fleets and planets owned by player/traders/trade-agreement partners.
  - `apply()` creates, lands, hides and emerges fleets.
  - `createFleet()` creates one random spaceship for the trader race.
  - Current behavior simulates traffic and mission-related infection/attacks, not resource logistics.
- `src/hu/openig/model/AIMode.java`
  - `TRADERS` marks special trader AI.
- `src/hu/openig/mechanics/Simulator.java`
  - Skips normal planet simulation for player id `Traders`.
- Trade income:
  - `Planet.tradeIncome()` stores credit income.
  - `Simulator.progressPlanet(...)` computes trade credits from building resources `credit` and `multiply`.
  - This is separate from physical transport.
- Data:
  - `data/generic/campaign/main/players.xml` defines `FreeTraders` and `Traders`.
  - `data/generic/campaign/main/tech.xml` defines trader freighters.
  - `data/generic/campaign/main/buildings.xml` defines `TradersSpaceport` and `TradeCenter`.

## Fleets

- `src/hu/openig/model/Fleet.java`
  - Runtime fleet entity with owner, position, task/mode, target, inventory and movement helpers.
  - `newFleet()` and deployment helpers are used by equipment UI.
- `src/hu/openig/model/Player.java`
  - Stores owned fleets and global inventory.
- `src/hu/openig/model/Planet.java`
  - `newFleet()` around line 1070 creates a fleet near the planet.
  - `deployItem(...)` deploys player inventory to planet orbit/ground inventory.
- `src/hu/openig/screen/items/EquipmentScreen.java`
  - Main UI for moving inventory between player, planet and fleet.
  - Creates split fleets via `fleet().newFleet()` around line 2616.
- `src/hu/openig/model/World.java`
  - `saveFleet(...)` around line 1377 serializes fleets.
  - Fleet loading starts around line 2036.
  - Skirmish setup creates initial fleets around lines 3270 and 3731.

## Save and Load

- `src/hu/openig/GameWindow.java`
  - Save/load orchestration.
  - Calls `commons.world().saveState()` and writes compressed XML.
  - Loads compressed XML then calls `World.loadState(...)`.
- `src/hu/openig/model/World.java`
  - `saveState()` around line 1031 writes the world XML.
  - Saves players, production lines, research, available tech, fleets, player inventory, black market, planets, planet inventory and buildings.
  - Planet building save includes type, race, location, enabled/repairing, hitpoints, build progress and upgrade level.
  - `loadState(...)` around line 1451 restores world XML.
  - Planet load around line 1789 restores planet attributes, inventory and buildings.
  - `parseInventory(...)` around line 2099 restores inventory items.
- `src/hu/openig/model/PlanetSurface.java`
  - `parseMap(...)`, `setBuildings(...)` and `storeMap(...)` handle surface/building XML for maps and placed buildings.

## UI Screens

- `src/hu/openig/screen/items/PlanetScreen.java`
  - Main colony/planet surface UI.
  - Contains building panels, building preview, placement, repair, upgrade and demolish interactions.
- `src/hu/openig/screen/items/InfoScreen.java`
  - Information screens for planets, buildings, inventory and research details.
  - Uses `PlanetStatistics` and displays planet economy/status values.
- `src/hu/openig/screen/items/ResearchProductionScreen.java`
  - Main research and production UI.
- `src/hu/openig/screen/panels/QuickProductionPanel.java`
  - Quick production controls/history.
- `src/hu/openig/screen/items/EquipmentScreen.java`
  - Inventory, fleet and planet deployment UI.
- `src/hu/openig/screen/items/TradeScreen.java`
  - Black market UI, not resource logistics.
- `src/hu/openig/screen/items/StarmapScreen.java`
  - Fleet/planet starmap UI; includes special handling to follow non-infected trader fleets.

## Likely Extension Points For The Planned Resource Economy

- Additive data model:
  - Initial resource model now lives in `src/hu/openig/model/EconomicResource.java` and `src/hu/openig/model/PlanetResourceStore.java`.
  - `Planet.resources` stores local advanced-economy resource amounts.
  - Save/load changes belong in `World.saveState()` / `World.loadState()`.

- Production per tick:
  - `Simulator.progressPlanet(...)` is the right first hook for local per-planet resource production.
  - ColonyHub construction material production is currently hooked into the same `world.config.continuousMoney || dayChange` block as tax/trade income.
  - Avoid changing existing `progressProduction(...)` until local unit production is explicitly in scope.

- Debug UI:
  - `PlanetScreen.drawBuildingHelpers(...)` is currently used to show `constructionMaterial / capacity` over completed ColonyHubs.
  - Keep further UI minimal because the screen is large and complex.

- Construction material:
  - `Planet.build(...)` currently charges credits up front.
  - `Simulator.progressPlanet(...)` currently advances build progress unconditionally.
  - Current first implementation only produces and stores construction material; it does not consume it for construction.
  - Optional material consumption should be gated by a feature flag and should only alter progress when enabled.

- Traders:
  - Existing `AITrader` is traffic simulation, not logistics.
  - Resource logistics should probably be a separate additive model first, then integrated with trader visuals later.

## Open Questions

- Where should the feature flag live: configuration, world custom balance settings, or player/world parameter data?
- Should resource values be integer, long or double? Existing production progress uses integer credits, but per-minute resources may need fractional tick accumulation.
- Should local resource storage be saved under each `<planet>` node or delegated to `PlanetSurface`/new model serializer?
- Should future resource definitions be hardcoded enum first, or loaded from data XML after the model is proven?
- This source snapshot has no Git metadata. Decide whether to continue in-place or replace it with an actual clone before code changes.
