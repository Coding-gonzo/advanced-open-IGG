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

Prototype moving-spacewar weapon fire as an isolated follow-up:

- Keep explicit move orders active while ships fire opportunistically.
- Allow beam weapons to fire independently of ship facing.
- Keep the change easy to revert if the combat feel or visuals are worse.
