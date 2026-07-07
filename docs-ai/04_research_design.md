# Research Design

## Existing Research

Existing technologies stay unchanged.

## New Infinite Research

Each weapon, ship, module, building and production type may later have an infinite optimization research.

Examples:

- Laser Cannon Optimization
- Farm Output Optimization
- Colony Hub Construction Output
- Cruiser Production Efficiency
- Shield Generator Optimization

## Cost Formula

Recommended start:

```text
cost(level) = base_cost * 1.20 ^ level
```

Alternative harder scaling:

```text
cost(level) = base_cost * 1.25 ^ level
```

## Effect

Recommended start:

```text
ResearchBonus = 1 + (Level * 0.02)
```

Example:

- Level 1: +2%
- Level 5: +10%
- Level 10: +20%
- Level 25: +50%

## Research Point Generation

Future formula:

```text
research_points_per_tick =
base_output
* building_level_multiplier
* workforce_factor
* energy_factor
* morale_factor
* research_bonus_for_that_lab
```

## First Infinite Research Candidate

Use an economy research first:

- Farm Output Optimization
- or Colony Hub Construction Output

Avoid weapon/combat optimizations until the economy path is tested.

