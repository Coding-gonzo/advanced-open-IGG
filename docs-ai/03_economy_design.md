# Economy Design

## Resources

Initial resources:

- food
- medicine
- construction_material
- weapon_parts
- equipment_parts
- ship_parts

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

