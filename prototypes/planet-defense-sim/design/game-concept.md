# Game concept: Planet Defense

## Player fantasy

Hold a vulnerable homeworld against escalating hostile fleets by building a
layered defense: surface guns, orbital infrastructure and directly commanded
ships.

## Core loop

Build -> position -> intercept -> earn credits -> reinforce -> survive the next
wave. Fixed defenses create safe fire zones; mobile ships respond where the line
breaks.

## Rules for v0.1

- Battlefield coordinates are always 1600 x 1000.
- The player planet is at `(220, 500)`; enemies enter at the right edge.
- Guns may be placed close to the planet, stations in an orbital band, ships in
  player-controlled space.
- Ships use rotate-then-move steering inspired by OpenIGG free-form space war.
- Combatants acquire the nearest hostile in range and use cooldown-based fire.
- Enemies prioritize blocking defenders, otherwise the planet.
- The run ends when planet hull reaches zero.

## Acceptance criteria

A player can build all three defender types, move ships, observe enemies enter
from the right, fight them, lose units, earn credits and either survive waves or
lose the planet.
