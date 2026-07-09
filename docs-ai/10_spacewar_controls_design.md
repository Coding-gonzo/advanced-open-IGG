# Spacewar Controls Design

Created: 2026-07-10

Scope:
- Plan a modernized space battle control scheme.
- No gameplay code was changed for this note.

Implementation status:
- 2026-07-10: Phase 1 and Phase 2 were implemented in `SpacewarScreen`.
- 2026-07-10: A moving beam fire prototype was implemented behind a central facing-gate constant.
- Right-click command dispatch remains a separate follow-up task.

Primary source files:
- `src/hu/openig/screen/items/SpacewarScreen.java`
- `src/hu/openig/model/SpacewarStructure.java`
- `src/hu/openig/model/SpacewarWeaponPort.java`
- `src/hu/openig/model/BattleProjectile.java`
- `src/hu/openig/model/Configuration.java`

## Current Behavior

Space battle commands are mostly button-driven.

Important existing methods in `SpacewarScreen`:

- `doMoveSelectedShips(double x, double y)` moves selected controllable ships.
- `doAttackWithShips(SpacewarStructure target)` assigns a direct attack target.
- `doAttackWithRockets(SpacewarStructure target)` fires selected rockets/bombs.
- `doSelectionGuard()` sets selected controllable structures into guard mode.
- `handleAutofire(SpacewarStructure ship)` performs limited automatic fire behavior.
- `selectNewTarget(SpacewarStructure ship)` chooses a target from enemies already in range.
- `fireAtTargetOf(SpacewarStructure ship)` fires available beam weapons at the current target.

Right-click behavior currently depends on `Configuration.classicControls`:

- Classic mode:
  - right-click empty space moves selected ships;
  - right-click enemy attacks;
  - middle mouse is used for panning.
- Non-classic mode:
  - right-click starts panning unless `CTRL` is held;
  - `CTRL + right-click` can attack an enemy.

This means modern RTS-style right-click commands conflict with existing right-button panning.

## Current Range Issue

`SpacewarStructure.computeRanges()` stores:

```text
minimumRange = shortest beam weapon range
maximumRange = longest beam weapon range
```

Manual attack currently moves ships toward `minimumRange`:

```java
approachTargetUnit(ship, ship.minimumRange);
fireAtTargetOf(ship);
```

This is undesirable for mixed-range ships. A ship with Meson Cannon in range can still fly closer because a shorter-range laser is also installed. Against stations or projectors, this can move the ship into enemy fire unnecessarily.

`fireAtTargetOf(...)` already uses `maximumRange` as a coarse gate and then calls `ship.inRange(target)` so only weapons whose own range reaches the target fire. Therefore the safer manual attack movement target should be `maximumRange`, not `minimumRange`.

## Desired Control Model

### Global Player Fleet Stance

Replace or repurpose the old attack button into a global stance toggle:

```text
Passive / Aggressive
```

The stance applies to the player's controllable fleet during the current space battle.

Recommended default:

```text
Passive
```

Reason:
- Preserves current behavior unless the player opts into the modern autofire mode.
- Reduces risk for campaign battles where scripted behavior may assume mostly passive player ships.

### Passive

Passive keeps current behavior as closely as possible:

- Ships without orders do not seek normal enemy targets.
- Current limited self-defense behavior remains, including anti-rocket/kamikaze handling.
- Manual attack orders still work.
- Guard mode still works as today.

Recommended improvement even in Passive:

- Manual attack should approach to `maximumRange`.
- This avoids the current mixed-weapon range problem without making ships more aggressive.

### Aggressive

Aggressive enables opportunistic autofire without auto-chasing:

- If a controllable player ship has no explicit target;
- and is not fleeing, kamikaze, or already executing a movement goal;
- and at least one enemy is in range of at least one beam weapon;
- then choose a target and fire from current position.

Important rule:

```text
Aggressive autofire must not automatically move ships closer.
```

Reason:
- Avoids pulling ships into station/projector range.
- Keeps movement under player control.
- Makes the behavior predictable: aggressive means "shoot when possible", not "chase".

When an explicit manual target exists, the ship may approach that target, but only to `maximumRange`.

## Right-Click Command Plan

Recommended first implementation:

```text
right-click empty space -> move selected controllable ships
right-click enemy -> attack selected enemy
CTRL + right-click any non-owned valid target -> force attack
right-click friendly/neutral -> ignore for now
right-click drag beyond threshold -> pan view
```

Drag threshold:

```text
3 to 5 screen pixels
```

Reason:
- Short click can be interpreted as a command.
- Holding and dragging still pans the battle view.

The current helper `enemyAt(...)` only returns non-controllable structures. A force-attack implementation needs a more general helper, for example:

```java
SpacewarStructure structureAt(double x, double y)
```

Then command logic can decide whether the target is enemy, ally, neutral, controllable or attackable.

## Friendly Or Neutral Right-Click

There is currently no clear "guard this specific target" or escort command.

Existing `guard(SpacewarStructure s)` means:

- stop current movement;
- clear current target;
- set `s.guard = true`;
- let the unit pick targets defensively later.

It does not attach the selected ship to a friendly unit or protect that exact target.

Therefore version 1 should not invent target-guard behavior.

Recommended behavior:

```text
right-click friendly/neutral without CTRL -> ignore
CTRL + right-click friendly/neutral -> force attack only if game rules allow it
```

If target-guard or escort is desired later, add it as a separate feature with explicit state, not as a side effect of `guard`.

## Implementation Phases

### Phase 1: Range Safety Fix

Goal:
- Prevent manual attack orders from pulling mixed-range ships into short weapon range unnecessarily.

Change:
- In the normal manual-attack path, replace `ship.minimumRange` with `ship.maximumRange`.

Expected behavior:
- A ship with Meson Cannon can stop at Meson range and fire only weapons in range.
- Shorter-range weapons remain silent until the target is close enough.

Risk:
- Low.

### Phase 2: Aggressive / Passive Stance

Goal:
- Add a current-battle player stance that controls opportunistic autofire.

Suggested field:

```java
boolean aggressiveAutofire;
```

Initial value:

```java
false
```

Behavior:
- Passive: keep current `handleAutofire(...)` behavior.
- Aggressive: for controllable player ships with no target and no movement goal, call `selectNewTarget(ship)` for normal in-range enemies, then let the existing attack path fire.

Implementation note:
- Avoid affecting enemy AI. The AI managers already receive idle lists and issue their own behavior.

Risk:
- Low to medium.

### Phase 3: Moving Beam Fire Prototype

Goal:
- Let ships keep explicit movement orders while beam weapons fire at valid targets in range.
- Keep fighters narrow-arc while larger ships behave like turreted beam platforms.

Changes:
- Keep movement and temporary opportunistic fire separate.
- Do not persist an opportunistic moving-fire target as `attackUnit`, because that would turn the move order into an attack order.
- Route beam firing through a central helper that can require hull facing by ship class.
- Fighters require the old narrow hull-facing arc.
- Cruisers, battleships and other non-fighter beam platforms can fire freely while `CAPITAL_BEAM_WEAPONS_REQUIRE_FACING` is `false`.

Risk:
- Medium. The capital-ship visual model changes from hull-facing weapons to turret-like beam fire without new turret assets.

### Phase 4: Right-Click Command Dispatch

Goal:
- Make command input modern while preserving panning.

Changes:
- Track right mouse down position.
- If the mouse moves beyond the drag threshold, start panning.
- If right mouse releases without exceeding threshold, issue a command:
  - empty space: move;
  - enemy: attack;
  - `CTRL + target`: force attack where valid;
  - friendly/neutral without `CTRL`: ignore.

Risk:
- Medium because this touches input handling and existing classic/non-classic control behavior.

### Phase 5: UI Label/Icon Cleanup

Goal:
- Make the stance understandable.

Options:
- Reuse the existing attack button art temporarily and add tooltip/label behavior if available.
- Add a later asset task for a proper aggressive/passive icon pair.

Version 1 can keep art reuse if no new UI assets are desired.

Risk:
- Low for logic, medium for polish.

## Test Plan

Manual checks after implementation:

1. Start a space battle with a ship that has mixed beam ranges, for example cannon plus laser.
2. Order it to attack a station/projector.
3. Confirm it stops at the longest available beam range, not the shortest range.
4. Confirm only weapons in range fire.
5. In Passive mode, leave ships idle near a normal enemy and confirm current behavior remains conservative.
6. In Aggressive mode, leave ships idle with an enemy in range and confirm they fire without moving closer.
7. In Aggressive mode, give a move order through hostile weapon range and confirm the ship keeps moving while firing beams at targets in range.
8. Confirm moving-fire beams do not create a persistent attack order or cancel the movement goal.
9. Confirm fighters still need to point roughly at the target before firing.
10. Confirm cruisers and battleships can fire outside their movement direction.
11. Right-click empty space with selected ships and confirm movement.
12. Right-click an enemy with selected ships and confirm attack.
13. Right-click-drag and confirm panning still works.
14. `CTRL + right-click` target and confirm force-attack behavior follows the chosen rule.

## Do Not Do In Version 1

- Do not make aggressive ships chase targets automatically.
- Do not add escort/target-guard behavior.
- Do not change damage, cooldown, projectile, station or AI battle balancing.
- Do not remove keyboard shortcuts until the replacement is proven.
- Do not make this a saved campaign setting unless explicitly requested.
- Do not add new turret or beam assets for the moving-fire prototype.

## Open Questions

- Should Aggressive or Passive be the default in skirmish battles?
- Should the stance persist across battles through `Configuration`, or reset per battle?
- Should `right-click enemy` always attack, or should it only attack in Aggressive mode while Passive requires `CTRL + right-click`?
- Should neutral targets be force-attackable in campaign battles, or should force attack be limited to explicit enemies?
