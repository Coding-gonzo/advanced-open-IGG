# Colony AI Modes Analysis

Created: 2026-07-08

Scope:
- Analyze how the colony auto-management modes decide what to build, upgrade, repair, demolish or disable.
- No gameplay code was changed for this analysis.

Primary source files:
- `src/hu/openig/model/AutoBuild.java`
- `src/hu/openig/mechanics/Simulator.java`
- `src/hu/openig/mechanics/AutoBuilder.java`
- `src/hu/openig/mechanics/AIUser.java`
- `src/hu/openig/mechanics/ColonyPlanner.java`
- `src/hu/openig/mechanics/EconomyPlanner.java`
- `src/hu/openig/mechanics/StaticDefensePlanner.java`
- `src/hu/openig/mechanics/Planner.java`
- `src/hu/openig/model/AIWorld.java`
- `src/hu/openig/model/AIPlanet.java`

## Mode List

`AutoBuild` has these values:

- `OFF`: no automatic colony building.
- `CIVIL`: build civilian support buildings from shortages.
- `ECONOMIC`: build or upgrade economic buildings.
- `FACTORY`: build or upgrade factory buildings.
- `SOCIAL`: place morale/social buildings.
- `UPGRADE`: upgrade existing buildings.
- `AI`: use the default AI planner stack for selected player colonies.

The selected mode is stored on each `Planet.autoBuild` and is saved/loaded through the planet `autobuild` attribute in `World`.

## Runtime Entry Points

### Simple AutoBuilder Modes

`Simulator.progressPlanet(...)` calls `AutoBuilder.performAutoBuild(...)` for a planet only when:

- `planet.autoBuild != AutoBuild.OFF`
- `planet.owner == world.player`
- `planet.owner.money() >= world.config.autoBuildLimit`

Default `autoBuildLimit` is `20000` in `Configuration`.

Important: `AutoBuilder.performAutoBuild(...)` has explicit branches for `CIVIL`, `ECONOMIC`, `FACTORY`, `UPGRADE` and `SOCIAL`. It does not execute the `AI` mode directly.

### AI Mode

`AI` mode is handled by `AIUser.manage()`, not by the simple `AutoBuilder` branch.

`AIUser.manage()`:

- returns immediately if `world.money < world.autoBuildLimit`;
- copies all owned planets;
- filters `world.ownPlanets` down to planets where `autoBuild == AutoBuild.AI`;
- runs `ColonyPlanner`;
- runs `EconomyPlanner`;
- runs `StaticDefensePlanner`;
- restores the full owned planet list;
- runs `ColonizationPlanner` in explicit mode.

This means `AI` is much broader than a local colony mode. It can trigger colony maintenance, economy/factory/radar/social work, static defenses and colonization behavior.

## Shared Selection Rules

### Simple AutoBuilder `findOptions(...)`

The simple modes use `AutoBuilder.findOptions(...)`:

1. Find upgradeable existing buildings matching an `upgradeSelector`.
2. If any exists, upgrade the first found building.
3. If no upgrade is chosen, find buildable building types matching a `buildSelector`.
4. Sort matching buildable types by descending credit cost.
5. Build the most expensive matching type that has a valid placement.
6. If at least one candidate exists but none can be placed, turn autobuild `OFF`.

Upgrades are performed by `doUpgrade(...)`, which may upgrade repeatedly while:

- the building has more upgrade levels;
- the player can pay the next upgrade;
- the remaining money is at least `30 * building.type.cost`.

Simple modes check credits and placement, but they do not check local `constructionMaterial`. In the current fork, a building may be placed by the AI and then construction may pause until the planet produces enough construction material.

### Planner `manageBuildings(...)`

The `AI` mode planners mostly use `Planner.manageBuildings(...)`:

- If `upgradeFirst` is true and upgrades are allowed, it tries an upgrade before construction.
- Otherwise it tries construction first.
- If construction fails due to no room or no availability, it may try upgrades.
- If neither construction nor upgrade works, it may try repairing a matching damaged building.
- Disabled matching buildings may be re-enabled before new build/upgrade work.

`Planner.manageConstruction(...)`:

- collects buildable types accepted by a selector;
- requires enough money and a valid location;
- sorts candidates by the requested order;
- then builds the most expensive candidate by `costOrder`;
- marks the planet as constructing in the AI copy to prevent multiple same-turn builds on the same planet.

`Planner.manageUpgrade(...)`:

- chooses the best upgrade candidate by the provided order, usually cheapest and lowest level first;
- deducts expected cost from the AI-world money copy;
- emits an action to upgrade by one level.

## Simple Mode Behavior

### `CIVIL`

Preconditions before mode-specific logic:

- ignored if a building is already constructing;
- ignored if the colony hub is missing or warning/problem state exists;
- ignored if worker demand exceeds population;
- if energy is short, energy production is handled first and the mode returns.

Priority order inside `CIVIL`:

1. Housing shortage:
   - Trigger: `houseAvailable < population`, or small colony bootstrap case `population <= 5000 && houseAvailable <= 5000`.
   - Builds/upgrades buildings with `house` resource.
2. Food shortage:
   - Trigger: `foodAvailable < population`.
   - Builds/upgrades buildings with `food` resource.
3. Hospital shortage:
   - Trigger: `hospitalAvailable < population`.
   - Builds/upgrades buildings with `hospital` resource.
4. Police shortage:
   - Trigger: `policeAvailable < population`.
   - Builds/upgrades buildings with `police` resource.
5. Stadium problem/warning:
   - Builds/upgrades `Stadium`.
6. Fire brigade problem/warning:
   - Builds/upgrades `FireBrigade`.

If all requested categories fail because no build space is available, the mode can turn itself `OFF` and send `autobuild.no_more_building_space`.

### `ECONOMIC`

Priority:

1. Try to build a new building with `kind == "Economic"`.
2. If no economic building can be built, try upgrading existing economic buildings.

Candidate build types are sorted by descending cost in the simple AutoBuilder path, so expensive economic buildings are preferred among valid options.

### `FACTORY`

Priority:

1. Try to build a new building with `kind == "Factory"`.
2. If no factory can be built, try upgrading existing factory buildings.

Like `ECONOMIC`, this prefers expensive valid build types in the simple AutoBuilder path.

### `UPGRADE`

Only upgrades existing buildings.

Selector:

- building is not damaged;
- `b.canUpgrade()` is true.

It does not filter by building kind. The first matching upgradeable building in surface iteration order is selected by `findOptions(...)`.

### `SOCIAL`

Uses `findOptions(...)` with:

- upgrade selector: existing buildings with `kind == "Social"`;
- build selector: building types with `kind == "Social"` and zero existing count on the planet.

Observed behavior:

- It may upgrade an existing social building before placing a missing social type because `findOptions(...)` checks upgrades first.
- For new builds, it tries to place one of each social building type.

## `AI` Mode Planner Stack

### Planet Ordering

`ColonyPlanner` sorts planets by `Planner.WORST_PLANET`.

The score increases for:

- morale below `50`;
- fewer than `3` buildings;
- missing/warning colony hub;
- housing shortage;
- energy shortage;
- food shortage;
- hospital shortage;
- police shortage.

Colony hub problems have a large fixed weight: `+20000`.

This means `AI` colony maintenance generally visits the worst colonies first.

### `ColonyPlanner.managePlanet(...)` Priority

For each AI-managed planet, `ColonyPlanner.managePlanet(...)` checks in this order and stops after the first action:

1. `checkColonyHub`
2. `checkBootstrap`
3. remove excess housing if housing is at least twice population and population is at least `10000`
4. `checkTax`
5. `checkBuildingHealth`
6. `checkPower`, unless a power plant is already constructing
7. `checkWorker`, only if not constructing
8. `checkLivingSpace`, only if not constructing
9. `checkFood`, only if not constructing
10. `checkHospital`, only if not constructing
11. `checkMorale`, only if not constructing
12. `checkPolice`, only if not constructing
13. `checkFireBrigade`, only if not constructing
14. `checkGrowth`, only if not constructing
15. if morale is between `10` and `35`, there are problems/warnings and money is below `100000`, reserve money by setting AI-world money to `0`
16. `checkPavement`, only if not constructing and the planet is not fully paved

Most construction checks are skipped while the planet has an active construction. Repairs, tax and power logic can still run earlier.

### Colony Hub Handling

`checkColonyHub(...)`:

- If no `MainBuilding` exists, find a `MainBuilding` type and build it.
- If money is insufficient but positive, try to gain money by demolishing buildings.
- If no money can be gained, set AI-world money to `0` to block other money-spending planners this turn.
- If the colony hub exists but is damaged and not repairing, start repair.

`getMoreMoney(...)` tries to demolish buildings in this order:

1. buildings with health below `0.5`;
2. buildings with health below `0.15`;
3. any building.

The naming/commenting here is inconsistent: the second threshold is stricter than the first, so the second pass is mostly redundant after the first pass.

### Bootstrap

`checkBootstrap(...)`:

- If the planet has fewer than `2` buildings, try to build housing.
- If it has no completed buildings and money is below `150000`, set AI-world money to `0` to reserve money.

### Tax

`checkTax(...)` chooses tax from `lastMorale` and population:

- morale `< 25` or population `< 4000`: `NONE`
- morale `< 32` or population `< 4500`: `VERY_LOW`
- morale `< 50`: `LOW`
- morale `< 58`: `MODERATE`
- morale `< 65`: `ABOVE_MODERATE`
- morale `< 70`: `HIGH`
- morale `< 78`: `VERY_HIGH`
- morale `< 85`: `OPPRESSIVE`
- morale `< 95`: `EXPLOITER`
- otherwise: `SLAVERY`

Then tax is reduced by one or two levels if worker shortage exists.

### Repairs and Demolition

`checkBuildingHealth(...)`:

- Demolishes damaged, non-constructing buildings below `50%` health.
- If money is below `1000` and something is constructing, stops active repairs.
- If any building is already repairing, it blocks further work for that planet.
- Otherwise starts repair on:
  - repair-resource buildings first;
  - then energy producers;
  - then the cheapest damaged building.
- May re-enable the cheapest disabled building if worker and energy ratios allow it.

### Power

`checkPower(...)`:

- If energy available is more than `130%` of base demand and no construction is active, it may demolish an excess power plant.
- If energy is below demand and workers are available:
  - below `250000` money, it chooses the smallest power plant that covers the deficit, otherwise the largest below the deficit;
  - at higher money, it uses the generic energy selector with reverse cost order.
- If there is no room for a needed power plant, `checkReplacePP(...)` may demolish:
  - a cheaper existing power plant;
  - or another non-hub building with a large enough footprint.

### Worker Shortage

`checkWorker(...)`:

- If population is below worker demand, it looks for enabled, complete, non-main buildings with negative energy usage.
- It disables one candidate based on `disableOrder`.

`disableOrder` kind priority list:

1. `Defensive`
2. `Gun`
3. `Shield`
4. `Social`
5. `Radar`
6. `Economic`
7. `MilitarySpaceport`
8. `Factory`

The selected candidate is the max by this comparator. Because of the comparator direction, this tends to disable later-listed kinds first, with worker usage used as tie-breaker. This should be reviewed carefully before relying on it as intended design.

There is unreachable-looking code after the successful disable branch that would otherwise try morale/growth buildings.

### Housing, Food, Hospital, Police

`checkLivingSpace(...)`:

- triggers when `population * 10 > houseAvailable * 11`, i.e. housing is below roughly `90.9%` of population;
- requires energy headroom of roughly `10%`.

`checkFood(...)`:

- uses tolerance `1.05` normally;
- tolerance becomes `1.0` when money is at least `150000`;
- requires energy headroom of roughly `10%`;
- builds/upgrades food resource buildings.

`checkHospital(...)`:

- uses same `1.05` or `1.0` tolerance logic;
- builds/upgrades hospital resource buildings.

`checkPolice(...)`:

- triggers when `population > policeAvailable`;
- builds/upgrades police resource buildings.

### Morale, Fire Brigade, Growth and Pavement

`checkMorale(...)`:

- only runs on new day;
- requires energy headroom;
- if morale is below `21` and last morale below `27`, builds/upgrades morale buildings;
- for small colonies with population `<= 5100`, morale below `50` and last morale below `55`, it builds the cheapest morale building candidate.

Morale selector:

- accepts buildings with `morale` resource;
- limits each morale type to fewer than `2`;
- skips `Stadium` unless morale is below `25` or population is at least `40000`.

`checkFireBrigade(...)`:

- population at least `28000`;
- population must exceed worker demand by `10%`;
- builds at most one building with `repair` resource.

`checkGrowth(...)`:

- requires money at least `100000`;
- builds at most one population-growth building.

`checkPavement(...)`:

- requires money at least `350000`;
- picks the smallest unpaved surface feature;
- price is `width * height * 5000`;
- marks planet fully paved when no features remain.

## `AI` Mode Economy Planner

After `ColonyPlanner`, `AIUser.manage()` runs `EconomyPlanner`.

`EconomyPlanner.planHorizontally()`:

1. Sorts planets by `BEST_PLANET`.
2. Builds economy buildings horizontally across planets:
   - resource `credit`;
   - resource `multiply`;
   - building list sorted by cost ascending;
   - for each building type, it tries every planet before moving to the next type.
3. When the economy baseline and production capacities exist, upgrades economy buildings one level at a time.
4. Builds social buildings if needed before deeper economy/factory expansion.
5. Checks radar on planets when military/factory conditions are met or money is at least `600000`.
6. Builds factories to fill missing global production categories:
   - spaceship;
   - weapon;
   - equipment.
7. Once global problems/warnings are mostly clear and labs/research state allow it, it can build or upgrade all factory categories.

`checkEconomy(...)` and `checkFactory(...)` only build when core colony needs are satisfied:

- energy available exceeds demand;
- housing exceeds population;
- food exceeds population;
- hospital exceeds population;
- police exceeds population.

This planner is therefore expansion-oriented and generally waits for stable colonies.

## `AI` Mode Static Defense Planner

After economy planning, `AIUser.manage()` runs `StaticDefensePlanner`.

For user AI mode:

- `allowProduction` follows `world.config.aiAutoBuildProduction`;
- `allowBuildOrbitalFactory` is forced to `false` by `AIUser`.

Important gates:

- If no military spaceport exists, it refuses to build one while any owned planet has zero energy available.
- It sorts planets by `BEST_PLANET`.
- It skips defense work if scripting says defenses may not be improved.
- If `autoBuildEconomyFirst` is true for the main player, it skips defense work on a planet until local economy readiness passes.

When money is at least `150000` and workers are sufficient, it may check:

- guns;
- shields;
- bunker;
- defensive buildings;
- military spaceport.

At money at least `150000`, by level, it may also check:

- level `> 1`: stations and rockets;
- level `> 2`: fighters;
- level `> 1`: tanks.

This planner can start production orders for vehicles/stations when allowed.

## Known Interaction With Advanced Economy Prototype

The current advanced-economy prototype gates building progress by local `constructionMaterial`.

Current AI/autobuild decision code does not model construction material availability:

- build placement checks credits, building availability and placement;
- planner money accounting deducts only credit cost;
- no planner checks `Planet.resources` or `constructionMaterialCapacity()`;
- no planner prioritizes ColonyHub upgrades for material output/storage except indirectly through generic upgrade behavior.

Result:

- AI modes can place a valid building that then stalls because the planet has no construction material.
- This is acceptable for now because the ColonyHub label exposes current construction material amount.
- Future balancing should decide whether planners need resource-aware build timing.

## Practical Notes For Future Reasoning

- The simple modes are easier to reason about and safer to modify because each mode uses narrow selectors.
- `AI` mode is powerful but broad. It includes colony upkeep, economy expansion, static defense and colonization side effects.
- Most AI planner construction logic assumes one active construction per planet and stops after first action.
- Several methods mutate the AI copy (`world.money`, `planet.statistics.constructing`, `planet.buildings`) to prevent duplicate decisions in the same planning pass.
- Some comparator directions and comments look suspicious, especially worker-shortage disable selection and `getMoreMoney(...)` thresholds. Treat these as code behavior first, not necessarily intended design.
- A resource-aware advanced-economy AI should likely start outside the broad `AI` mode and first extend the simple selectors or add a small construction-material-aware planner.
