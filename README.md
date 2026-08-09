# Advanced Open-IGG

This repository is a local gameplay fork of Open Imperium Galactica focused on incremental advanced-economy changes.

The original upstream README is preserved in `README_old.md`.

## Current Status

- Base game: Open Imperium Galactica source snapshot.
- Current branch: `main`.
- AI work documentation lives in `docs-ai/`.
- Long-form planning notes live in `docs-ai/mds/`.
- Build system: no Maven, Gradle or Ant project file is used in this snapshot.
- IDE metadata is present for Eclipse and IntelliJ.

## Implemented Prototype Features

### Browser Planet Defense Prototype

The separately versioned browser combat laboratory lives in
[`prototypes/planet-defense-sim`](prototypes/planet-defense-sim/README.md).
It provides a 1600×1000 planet-defense vertical slice with buildable planetary
guns, orbital stations, controllable ships and enemy waves. Its own
`VERSION.md`, `CHANGELOG.md`, release checklist, tests and OpenIGG reuse log
define the reproducible milestone independently from the Java game.

The first prepared milestone is `v0.1.0-prototype`. OpenIGG asset provenance and
distribution caveats are documented inside the prototype before any release.

- Local planet resource storage exists through `PlanetResourceStore`.
- Current advanced resource: `constructionMaterial`.
- `ColonyHub` produces construction material and provides local storage.
- Non-ColonyHub building construction consumes construction material continuously.
- Construction pauses when the planet has no construction material available.
- Construction material values are saved and loaded per planet.
- ColonyHub upgrades can increase a planet's buildable surface scale.
- Planet surface scale is saved and loaded per planet through `surface-scale`.
- Save/load reconstructs the base surface first, then applies the saved scale before buildings are loaded.
- Diplomacy surrender now transfers remaining AI planets and fleets from the authoritative world state.
- Free Nations alliance offer text no longer describes surrender; true asset transfer remains exclusive to surrender offers.
- Automatic colony pavement costs are reported as build costs in daily finances.
- Space battle attack movement now respects longest beam range before closing in.
- Space battle attack button now toggles a battle-local Aggressive/Passive autofire stance.
- Space battle capital beam weapons can currently fire while ships keep explicit movement orders; fighters keep a narrow forward firing arc.

## Space Battle Prototype Behavior

This fork currently changes several space battle behaviors to make fleet control less button-heavy and capital ships more believable.

### Attack Range

Manual attack orders no longer make a ship close to its shortest beam weapon range.

The original behavior used the ship's minimum beam range as the approach distance. This was risky for mixed-range ships: a battleship with a long-range Meson Cannon and a short-range laser could fly too close to a station just because one installed weapon had shorter range.

The current behavior approaches only to the longest available beam range. Individual weapons still check their own range before firing, so long-range weapons can fire first and short-range weapons stay silent until the target is close enough.

### Aggressive And Passive Stance

The space battle attack button is currently repurposed as an Aggressive/Passive stance toggle for the player's controllable fleet.

- Passive is the default for each new battle.
- Passive keeps conservative autofire behavior close to the original game.
- Aggressive lets player ships fire opportunistically at enemy targets already in weapon range.
- Aggressive does not make ships chase targets automatically.
- Existing move and manual attack commands still matter.

### Moving Beam Fire

Aggressive ships can fire while they continue following an explicit move order.

The moving-fire path uses a temporary target for the current shot and does not persist it as the ship's `attackUnit`. This is intentional: a move order should remain a move order and should not silently turn into an attack order that stops or redirects the ship.

Beam weapon range, cooldown and damage values are unchanged.

### Fighter Versus Capital Ship Firing Arcs

Fighters still behave like narrow-forward-arc craft. They must point roughly at the target before their beam weapons can fire. The current tolerance is `0.174` radians, about 10 degrees.

Cruisers, battleships and other non-fighter beam platforms currently behave more like ships with independent turret weapons. They can fire beam weapons at targets in range even if the hull is moving or facing another direction.

The capital-ship facing rule is intentionally easy to reverse in `SpacewarScreen` through `CAPITAL_BEAM_WEAPONS_REQUIRE_FACING`.

## Requirements

- Java runtime: Java 8 currently works and is the active runtime on this machine.
- Java compiler: JDK 25 is currently installed, but the project must be compiled with `--release 8` so the generated classes run on Java 8.

Check local Java versions:

```powershell
java -version
javac -version
```

## Compile

Run from the repository root:

```powershell
javac --% --release 8 -encoding UTF-8 -d bin @sources.txt
```

Notes:

- PowerShell needs `--%` so `@sources.txt` is passed to `javac` instead of being parsed by PowerShell.
- Other shells can use:

```bash
javac --release 8 -encoding UTF-8 -d bin @sources.txt
```

## Start The Game

After compiling:

```powershell
java -Xmx1024M -cp ".;bin" hu.openig.Startup -memonce -de
```

Useful variants:

```powershell
java -Xmx1024M -cp ".;bin" hu.openig.Startup
java -Xmx1024M -cp ".;bin" hu.openig.Startup -memonce -en
```

Classpath note:

- Keep `.` before `bin` so runtime resources under `data/` are loaded from the working tree before any stale generated copy under `bin/data/`.
- `bin/` is build output and is intentionally ignored by Git.
- The resource loader also gives the working-tree `data/` directory priority over local `open-ig-upgrade-*.zip` files. This keeps edited fork data visible during local development even when upstream upgrade packs are present.

## Development Rules

- Keep changes small and focused.
- Do not mix unrelated systems in one task.
- Update `docs-ai/02_change_log.md` for gameplay, save/load, build or documentation workflow changes.
- Compile after changes with:

```powershell
javac --% --release 8 -encoding UTF-8 -d bin @sources.txt
```

## Next Recommended Task

Test and tune the moving-spacewar beam fire prototype:

- Keep explicit move orders active while ships fire opportunistically.
- Watch whether turret-like capital beam angles are readable without new assets.
- Keep the change easy to revert if the combat feel or visuals are worse.
