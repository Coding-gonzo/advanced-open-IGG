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

## Suggested Next Task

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
