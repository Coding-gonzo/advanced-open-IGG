# OpenIGG v0.2 combat provenance

The browser prototype uses OpenIGG's 20 px space-war cell size (`SpacewarScreen.GRID_CELL_SIZE`) on its 1600 × 1000 field: 80 × 50 cells. A* is prototype-native, with the planet, SpaceStation3 and MesonProjector treated as fixed collision obstacles.

Combat hull, shield percentages, ranges, delays and damage originate in `data/generic/campaign/main/battle.xml` and equipment/costs in `data/generic/campaign/main/tech.xml`. Shield maximum follows OpenIGG's formula `hullMax × shield percentage / 100`. MesonProjector damage against fighters uses its canonical 0.4 efficiency. Aggregated multi-weapon damage avoids rendering dozens of simultaneous projectiles while retaining equipped weapon counts.

Wave mapping is game-specific: fighters → destroyers → flagships, with exact counts 15/10/2. OpenIGG has no Garthog technology named “Flagship”; the GarthogBattleship1–3 series is used. Tiers rise after each three-wave cycle and clamp at the highest available type.

The planet's 50,000 hull and wave rewards are prototype balance values because OpenIGG does not model a planet as a normal space-war hull target. Imported sprites and WAV files retain their original repository paths and licensing context; their browser copies live in `public/assets/openigg-v02`.
