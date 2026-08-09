# OpenIGG reuse and provenance

Source root: `OpenIGG/open source code/open-ig-master`.

OpenIGG source is identified locally as GNU LGPL v3. Image credits do not state
independent redistribution terms for every selected image. Assets are approved
for this local prototype but require a separate review before distribution.

| Area | OpenIGG source | Treatment |
| --- | --- | --- |
| Ship steering | `src/hu/openig/mechanics/FreeFormSpaceWarMovementHandler.java` and `WarMovementHandler.java` | Behavioral reference: rotate toward target, then move at constant speed and clear the target on arrival. Rewritten in TypeScript. |
| Combat model | `src/hu/openig/model/SpacewarStructure.java`, `SpacewarWeaponPort.java`; `src/hu/openig/screen/items/SpacewarScreen.java` | Simplified reference: ranges, cooldowns, target acquisition and damage. No Java/UI code copied. |
| Background | `images/generic/starmap/background.png` | Copied unchanged for local prototype. |
| Planet | `images/generic/starmap/planets/planet_earth_30x30.png` | Copied unchanged; 64-frame sprite sheet. |
| Fleet marker | `images/generic/starmap/fleets/human_fleet.png` | Copied unchanged and enlarged as a temporary tactical ship marker. |

All balance values and the tower-defense enemy AI are new prototype behavior.
