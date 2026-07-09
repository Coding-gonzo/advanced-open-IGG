# Economy Design

## Resources

Initial resources:

- food
- medicine
- construction_material
- weapon_parts
- equipment_parts
- ship_parts

## Ship Material Production Pool

Brainstorming decision note, 2026-07-09:

Use `ship_parts` / ship construction material as a planet-local stored resource with an empire-wide virtual consumption pool for the existing global ship production system.

Updated direction:

- Raumschifffabriken produce ship construction material.
- Military Spaceports provide ship construction capacity / assembly capacity.
- Upgrading Military Spaceports should increase ship construction capacity, giving them a clear economic/military reason beyond deployment access.

### Intended Rule

Raumschifffabriken produce ship construction material over time.

Each planet stores its own amount separately from `construction_material`, for example:

```text
 construction_material
 ship_parts
```

The existing ship production queue remains global. The production queue does not require one selected planet to hold all required ship material. Instead, the player empire exposes a virtual available amount:

```text
available_ship_parts =
sum(ship_parts stored on all own planets)
```

When a ship production line advances, it consumes credits, Military-Spaceport-derived construction capacity and ship material. Ship material is drawn from the distributed planetary stores.

### Example

```text
Planet A: 300 ship_parts
Planet B: 500 ship_parts
Planet C: 200 ship_parts
Empire total: 1000 ship_parts

Destroyer requirement:
- 400 ship_parts
- credits as usual
- production capacity as usual
```

The destroyer can progress even if no single planet stores 400 ship parts. The system may consume 300 from Planet A and 100 from Planet B.

### Design Intent

This creates a stockpile/reserve mechanic:

- ship material can accumulate before the player needs ships
- stored material can be spent later for a burst of ship production
- production capacity still controls build speed
- credits still control affordability
- ship material becomes a third limiter

This should not replace production capacity. It should redefine the source of ship production capacity:

```text
credits + military spaceport assembly capacity + ship_parts = ship production progress
```

Raumschifffabriken should no longer be the primary speed limiter for assembling ships. Their role should be material throughput:

```text
ship factories -> produce ship_parts
military spaceports -> consume ship_parts to assemble ships
```

This creates two useful colony roles:

- industrial planets with ship factories stockpile ship material
- military hub planets with upgraded spaceports provide high ship assembly throughput

### Consumption Timing

Preferred rule:

- consume ship material continuously with production progress
- do not wait until the ship completes

Reason:

- avoids starting many large orders without having the material
- matches the existing continuous credit spending model
- makes shortages visible early

If ship material is missing, production should pause or slow with a clear status reason, similar to missing money.

### Material Draw Order

Version 1 can use a deterministic, simple draw order:

1. planets with Military Spaceport / ship assembly infrastructure
2. planets with ship factories
3. highest stored ship material
4. stable tie-breaker by planet id

Alternative later:

- prefer planets nearest to an optional production anchor planet
- require logistics/freighter capacity for cross-planet material movement

### Ship Placement

For version 1, finished ships may continue to enter the existing global inventory/pool and be deployed at any valid military spaceport as today.

Do not introduce per-ship location yet unless the broader production UI and logistics model are ready.

If an anchor planet is added later, the natural anchor should be a Military Spaceport planet, not a ship factory planet.

### Open Implementation Questions

- Exact resource name in code: `SHIP_PARTS` vs `SHIP_MATERIAL`.
- Whether ship material cost should be a fixed ratio of `ResearchType.productionCost` or defined per technology in data.
- Whether all ship categories consume ship material or only spaceships, with weapons/equipment using later `weapon_parts` / `equipment_parts`.
- How Military Spaceport level maps to global ship assembly capacity.
- Whether ship assembly capacity is summed empire-wide from all military spaceports or weighted by active/operational level.
- How to present global available/capacity in the production screen.
- How AI production should value stockpiling vs immediate spending.
- Whether conquest preserves part of stored ship material, following the generic storage rule.

## Core Rule

Every producing building should eventually use the same production formula:

```text
production_per_tick =
base_output
* building_level_multiplier
* workforce_factor
* energy_factor
* morale_factor
* planet_type_multiplier
* research_bonus
```

## Storage

Each planet has local storage per resource.

Version 1 recommendation:

- Separate capacity per resource.
- Food does not spoil.
- Conquest keeps 50% of stored resources.
- Demolition refunds 25% of construction material.

## Transport

Traders should later move resources automatically from surplus planets to demand planets.

Version 1 transport rule:

- Same faction only.
- Blockade stops trader deliveries.
- Military resources require own or licensed traders.

## Diplomatic Trade And Neutral Trader Traffic

Brainstorming decision note, 2026-07-09:

Current state:

- `FreeTraders` is the diplomatic faction.
- `Traders` is the technical neutral trader AI (`ai='TRADERS'`, no diplomacy/database).
- Neutral trader fleets currently make the universe feel active and support campaign events, but they do not directly create trade income.
- `tradeAgreement` is stored on `DiplomaticRelation`, disables repeated trade offers and is cleared by war, but it is not used by the normal colony trade-income formula.

Planned direction:

Use neutral trader fleets as a visual representation of active diplomatic trade, while keeping the economic bonus separate from individual fleet pathing.

### Intended Rule

When two normal factions have an active `tradeAgreement`, both sides receive a bonus to trade income.

Version 1 recommendation:

```text
10% trade income per active trade agreement
maximum +30% total diplomatic trade bonus
applies only to trade income, not tax income
no bonus while at war
```

The bonus should apply to the existing building-based trade income after normal building efficiency and trade multipliers are calculated.

Neutral trader fleets should prefer routes between planets owned by factions that have active trade agreements. This should remain presentational in version 1:

- trader fleet existence should not be required for the income bonus
- destroyed, hidden, scripted or stuck trader fleets should not break the economic bonus
- mission-specific trader behavior must remain protected

### Infrastructure Scaling

The first implementation can use a simple capped bonus per trade agreement. Later versions can scale the bonus by infrastructure:

- `TradersSpaceport`
- `TradeCenter`
- `Bank`
- security/blockade state

Possible later formula:

```text
trade_income_bonus =
base_trade_agreement_bonus
* infrastructure_factor
* security_factor
```

Keep this out of version 1 unless balancing requires it.

### Design Intent

This gives diplomacy a visible economic payoff without turning neutral trader fleets into a fragile hard dependency.

Expected effects:

- trade agreements become economically meaningful after diplomacy unlocks
- neutral trader traffic reflects the diplomatic map
- blockades, piracy and wars can later interact with trade routes
- `FreeTraders` / `Traders` can gain a stronger late-game role without replacing colony economy buildings

### Open Implementation Questions

- Whether `FreeTraders` and technical `Traders` should remain separate for this feature or receive a clearer bridge rule.
- Exact bonus value and cap.
- Whether AI should value trade agreements based on expected income.
- Whether trade income UI should show the diplomatic trade bonus separately.
- Whether blockades should reduce the bonus globally, per planet, or only later with real logistics.

## Demand

Demand can be created by:

- population consumption
- building construction
- building upgrades
- local ship/equipment/weapon production

## Minimal Start Values

```text
Resources:
Food, Medicine, ConstructionMaterial

ColonyHub L1:
+10 ConstructionMaterial/min
+500 storage per resource

Farm L1:
+40 Food/min

Hospital/Pharma L1:
+8 Medicine/min

ConstructionPlant L1:
+50 ConstructionMaterial/min

Population consumption:
Food = Population / 1,000 per min
Medicine = Population / 10,000 per min
```
