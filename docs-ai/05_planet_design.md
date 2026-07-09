# Planet Design

## Current Phase

Planets remain the top-level galaxy entities for now.

Do not implement star systems yet.

## Starmap System Display Concept

Brainstorming decision note, 2026-07-09:

The desired first step is not a full star-system simulation. Existing planet logic should remain intact.

The galaxy map may later display a single system sprite where today it displays one planet marker. That system sprite can represent several existing `Planet` objects at the same or nearby galaxy location.

Core rule:

```text
Planet remains the gameplay target.
System display is a starmap grouping/UI layer.
```

This means existing systems should continue to work mostly against `Planet`:

- AI attack planning
- fleet movement targets
- invasion and battle logic
- ownership
- colony surface/buildings/population
- radar/knowledge as far as possible
- mission scripts that reference planet ids
- save/load of planet state

### Intended Interaction

On hover or click of a system sprite, the starmap shows a compact planet selector next to the system, either left or right depending on available screen space.

The selector lists the planets inside the system and allows the same actions that are currently available on a directly clicked planet:

- select planet
- move fleet to planet
- attack planet
- open planet information
- colonize if applicable
- show owner/status/defense summary where available

Selecting a planet from the system panel should set the normal selected `Planet` internally. The rest of the game should not need to know that selection came from a grouped starmap marker.

### Fleet Display

Fleets currently associated with a planet can be displayed beside the corresponding planet entry in the system panel.

Suggested version 1 display:

- system sprite on the galaxy map
- small planet list panel next to it
- each planet entry may show nearby/orbiting fleets on its left or right side
- clicking a fleet keeps existing fleet-selection behavior

The goal is to avoid stacked markers becoming unreadable while preserving the current planet-centered rules.

### Data Model Direction

Version 1 should avoid introducing a hard gameplay `StarSystem` dependency.

Possible minimal model:

```text
StarmapSystemGroup
  id/displayName
  x/y display position
  list of Planet ids
```

This can be derived from data or generated from grouped planet coordinates. Planets remain the authoritative saved entities.

Later, if needed, this can evolve into a real `StarSystem` model, but only after the UI grouping has proven useful.

### Implementation Phases

1. Group display only:
   - derive display groups from planets
   - draw one system sprite per group
   - no gameplay behavior change

2. Selection panel:
   - hover/click opens planet list next to system
   - choosing a planet delegates to existing planet selection/actions

3. Fleet presentation:
   - show fleets associated with each planet entry in the panel
   - keep existing fleet objects and movement targets

4. Optional data support:
   - add explicit group ids/display positions to campaign data if generated grouping is not enough

### Risks

- Starmap code may assume one visible marker equals one planet.
- Savegames and missions may rely on exact planet positions or direct selection behavior.
- AI should continue to target planets directly; do not require AI to reason about systems in version 1.
- Fleet pathing should continue to resolve to planets, not to the group sprite.
- UI must remain usable when many planets/fleets share one system.

### Do Not Do In Version 1

- Do not replace `Planet` with `StarSystem` in gameplay logic.
- Do not make fleets move to systems instead of planets.
- Do not rewrite AI target selection around systems.
- Do not introduce a local solar-system map yet.
- Do not change planet save/load identity.

## Future Phase

A galaxy location may later become a star system containing:

- star
- planets
- moons
- asteroid belts
- local system map

## Planet Specialization

Planets may later have modifiers:

- agricultural
- industrial
- research
- barren
- volcanic
- oceanic
- urban
- frontier

Modifiers affect:

- food output
- construction material output
- research output
- population growth
- building slots
- morale

## Version 1 Bonus Rules

- No bonus above +50%.
- No penalty below -90%.
- Load values from data once the model is ready.
- Do not hardcode final balancing in simulation code.
