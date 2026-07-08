# Open-IG Umbauplan fuer Codex

## Ziel

Umbau von Open Imperium Galactica in kleinen, nachvollziehbaren Schritten.

Nicht sofort:
- Sonnensysteme
- komplette neue Wirtschaft
- neue KI
- neues Pathfinding
- unendliche Forschung
- lokale Produktion

Sondern zuerst:
- Code verstehen
- stabile Arbeitsweise etablieren
- Datenmodell erweitern
- einzelne Mechaniken isoliert einbauen
- alte Mechaniken erst spaeter abschalten

---

## Grundregel

Jede Aenderung muss klein genug sein, dass Codex sie komplett verstehen, testen und dokumentieren kann.

Maximal pro Schritt:
- 1 Feature
- 1 klares Ziel
- wenige betroffene Klassen
- vorher/nachher dokumentieren
- Spiel muss danach starten

---

## Arbeitsstruktur im Repository

Lege im Repository einen eigenen Ordner an:

```text
/docs-ai/
  00_project_rules.md
  01_code_map.md
  02_change_log.md
  03_economy_design.md
  04_research_design.md
  05_planet_design.md
  06_agent_tasks.md
```

---

## 00_project_rules.md

Inhalt:

```md
# Project Rules

- Do not rewrite large systems without prior analysis.
- Preserve original gameplay unless a task explicitly changes it.
- Prefer additive changes over destructive changes.
- Every changed system must be documented in /docs-ai/02_change_log.md.
- Keep commits small.
- Do not mix UI, simulation, savegame and balancing changes in one task.
- When unsure, add comments and document assumptions instead of guessing.
- Game must compile after every task.
```

---

## 01_code_map.md

Codex soll zuerst eine Codekarte erstellen.

Auftrag:

```md
# Task: Create Code Map

Analyze the Open-IG source code and document:

- where planet data is stored
- where buildings are defined
- where building construction is processed
- where production is calculated
- where research is calculated
- where traders are simulated
- where fleets are created
- where save/load happens
- where UI screens for planet/building/production exist

Do not change code.

Write findings to /docs-ai/01_code_map.md.
```

---

## 02_change_log.md

Jede Aenderung bekommt einen Eintrag:

```md
# Change Log

## YYYY-MM-DD - Short Title

Goal:
- ...

Files changed:
- ...

Behavior before:
- ...

Behavior after:
- ...

Open questions:
- ...

Risk:
- low / medium / high
```

---

## 03_economy_design.md

Startversion:

```md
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

Every producing building uses the same production formula:

production_per_tick =
base_output
* building_level_multiplier
* workforce_factor
* energy_factor
* morale_factor
* research_bonus

## Storage

Each planet has local storage per resource.

## Transport

Traders move resources automatically from surplus planets to demand planets.

## Demand

Demand can be created by:
- population consumption
- building construction
- building upgrades
- local ship/equipment/weapon production
```

---

## 04_research_design.md

Startversion:

```md
# Research Design

## Existing Research

Existing technologies stay unchanged.

## New Infinite Research

Each weapon, ship, module, building and production type may have an infinite optimization research.

Examples:

- Laser Cannon Optimization
- Farm Output Optimization
- Colony Hub Construction Output
- Cruiser Production Efficiency
- Shield Generator Optimization

## Formula

cost(level) = base_cost * growth_factor ^ level

Example:
base_cost = 1000
growth_factor = 1.35

## Effect

Each level gives a small additive or multiplicative bonus.

Example:
+1 percent output per level
or
+0.5 percent combat stat per level

## Research Point Generation

research_points_per_tick =
base_output
* building_level_multiplier
* workforce_factor
* energy_factor
* morale_factor
* research_bonus_for_that_lab
```

---

## 05_planet_design.md

Startversion:

```md
# Planet Design

## Current Phase

Planets remain the top-level galaxy entities for now.

Do not implement star systems yet.

## Future Phase

A galaxy location may later become a star system containing:
- star
- planets
- moons
- asteroid belts
- local system map

## Planet Specialization

Planets may have modifiers:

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
```

---

## 06_agent_tasks.md

Hier landen konkrete Codex-Aufgaben.

---

# Empfohlene Umbau-Reihenfolge

## Phase 0: Repository absichern

Ziel:
- Build laeuft
- Spiel startet
- Git-Branch sauber

Tasks:
1. Repository clonen
2. Build ausfuehren
3. Start testen
4. Branch anlegen

Branch:

```bash
git checkout -b openig-advanced-economy
```

Keine Feature-Aenderungen.

---

## Phase 1: Codekarte erstellen

Codex-Aufgabe:

```md
Analyze the source code and create /docs-ai/01_code_map.md.

Focus on:
- planet model
- building model
- construction logic
- research logic
- production logic
- trader logic
- fleet creation
- save/load
- relevant UI classes

Do not modify existing game behavior.
```

Ergebnis:
- Du weisst, wo man anfassen muss.
- Codex weiss, was bereits analysiert wurde.

---

## Phase 2: Neues Ressourcenmodell nur als Datenstruktur

Noch keine Spielwirkung.

Ziel:
- Planet kann lokale Ressourcen speichern.
- Savegame kann Ressourcen speichern.
- UI muss noch nichts anzeigen.

Neue Konzepte:

```text
PlanetResourceStore
ResourceType
ResourceAmount
```

Beispiel:

```text
food
medicine
construction_material
weapon_parts
equipment_parts
ship_parts
```

Wichtig:
- additiv einbauen
- alte Produktion bleibt aktiv
- keine Balance-Aenderung

---

## Phase 3: Debug-Anzeige fuer Ressourcen

Ziel:
- Ressourcen pro Planet sichtbar machen.
- Erst simpel, notfalls nur Text/Debug Panel.

Warum:
- Ohne Sichtbarkeit kann man Simulation nicht testen.

Nicht bauen:
- schoenes UI
- neue Icons
- fertige Menues

---

## Phase 4: Colony Hub produziert Baumaterial

Erstes echtes Feature.

Regel:

```text
construction_material_per_tick =
base
* hub_level
* workforce_factor
* energy_factor
* morale_factor
```

Am Anfang:
- nur Colony Hub
- nur Baumaterial
- keine Trader
- kein Verbrauch

Test:
- Planet bekommt pro Tick Baumaterial.
- Save/Load erhaelt Wert.

---

## Phase 5: Gebaeudebau verbraucht Baumaterial optional

Nicht sofort erzwingen.

Erst Feature Flag:

```text
advancedEconomyEnabled = false
```

Wenn true:
- Gebaeude brauchen Baumaterial.
- Baufortschritt verbraucht Material kontinuierlich.
- Fehlt Material, pausiert der Bau.

Wenn false:
- altes Open-IG Verhalten.

Das ist wichtig, damit du jederzeit zurueckschalten kannst.

---

## Phase 6: Trader gleichen Baumaterial aus

Erst nur eine Ressource.

Trader-Logik:

```text
Planet A:
construction_material surplus

Planet B:
construction_material demand

Trader:
transport from A to B
```

Noch nicht:
- Nahrung
- Medizin
- Waffenteile
- Handelspreise
- Trader-Level
- Konvois

Nur:
- Bedarf erkennen
- Ueberschuss erkennen
- Transportauftrag erstellen
- Lieferung ausfuehren

---

## Phase 7: Nahrung und Medizin

Dann erst Bevölkerung koppeln.

Nahrung:
- Verbrauch pro Einwohner
- Mangel senkt Wachstum und Moral

Medizin:
- Verbrauch pro Einwohner
- Mangel senkt Wachstum
- starker Mangel kann Sterblichkeit erhoehen

Wichtig:
- keine sofortigen Todes-Spiralen
- erst weiche Mali

---

## Phase 8: Forschungspunkte aus Laboren

Bestehende Forschung bleibt.

Neu:
- Labor erzeugt Forschungspunkte je Kategorie.
- Punkte werden gespeichert.
- Noch keine unendliche Forschung.

Ziel:
- Simulation laeuft.
- Werte sichtbar.
- Save/Load funktioniert.

---

## Phase 9: Erste unendliche Forschung

Nur 1 Beispiel.

Empfohlen:
- Farm Output Optimization
oder
- Colony Hub Construction Output

Nicht direkt Waffen.

Warum:
- Wirtschaft einfacher zu testen als Kampfwerte.

Regel:

```text
cost(level) = base_cost * 1.35 ^ level
effect = +1 percent output per level
```

---

## Phase 10: Lokale Produktion fuer einen Produkttyp

Nicht sofort alle Schiffe umbauen.

Erst ein isolierter Typ:

```text
Fighter
```

oder

```text
Tank
```

Ziel:
- Auftrag entsteht auf Planet X.
- Benötigt Teile.
- Produktion laeuft lokal.
- Fertiges Objekt liegt lokal.

Altes globales System bleibt parallel.

---

## Phase 11: Waffen/Equipment/Schiffe lokal umbauen

Reihenfolge:
1. Equipment
2. Waffen
3. kleine Schiffe
4. grosse Schiffe
5. Flottenerstellung

Warum:
- Schiffe haben vermutlich die meisten Abhaengigkeiten.

---

## Phase 12: Trader-Firmen und wachsende Handelsflotten

Erst wenn Ressourcenfluss stabil ist.

Neue Händlerdaten:

```text
TraderCompany
- money
- reputation
- ships
- losses
- preferred_regions
```

Regel:
- erfolgreiche Trades geben Gewinn
- Gewinn kauft neue Frachter
- Verluste reduzieren Kapazitaet
- sichere Reiche ziehen mehr Handel an

---

## Phase 13: Sonnensysteme

Erst sehr spaet.

Warum:
- Das betrifft Galaxiekarte, Navigation, UI, Savegames, KI, Kampfstart, Kolonisierung und Trader.
- Vorher muss die neue Wirtschaft stabil sein.

Minimaler Einstieg:
- Ein Galaxiepunkt bleibt klickbar.
- Dahinter liegt ein Systemscreen.
- Anfangs hat jedes System nur genau einen Planeten.
- Danach mehrere Planeten pro System.

---

# Was Codex bei jeder Aufgabe bekommen sollte

Jede Aufgabe im selben Format:

```md
# Task

## Goal

...

## Constraints

- Do not change unrelated systems.
- Keep existing behavior unless explicitly changed.
- Update /docs-ai/02_change_log.md.
- Add comments where assumptions are made.
- Game must compile after the change.

## Files to inspect first

- ...

## Expected result

- ...

## Do not do

- ...
```

---

# Erste konkrete Codex-Aufgabe

```md
# Task: Create AI Documentation Folder and Code Map

## Goal

Prepare the repository for incremental AI-assisted development.

## Constraints

- Do not change game behavior.
- Do not refactor existing code.
- Do not rename existing classes.
- Only add documentation files under /docs-ai/.

## Work

Create:

- /docs-ai/00_project_rules.md
- /docs-ai/01_code_map.md
- /docs-ai/02_change_log.md
- /docs-ai/03_economy_design.md
- /docs-ai/04_research_design.md
- /docs-ai/05_planet_design.md
- /docs-ai/06_agent_tasks.md

Then analyze the codebase and fill /docs-ai/01_code_map.md with:

- planet data classes
- building data classes
- construction logic
- production logic
- research logic
- trader logic
- fleet creation logic
- save/load logic
- relevant UI classes

## Expected result

The game behavior is unchanged.

The repository now contains documentation that future AI tasks can use as context.
```

---

# Wichtigste Entscheidung

Nicht zuerst Sonnensysteme bauen.

Besser:

```text
1. Dokumentation
2. Ressourcenmodell
3. Baumaterial
4. lokaler Gebaeudebau
5. Trader-Ausgleich
6. Nahrung/Medizin
7. Forschungspunkte
8. unendliche Forschung
9. lokale Produktion
10. Trader-Firmen
11. Sonnensysteme
```

Sonnensysteme sind attraktiv, aber sie sind architektonisch der groesste Eingriff.

Baumaterial ist der bessere Start, weil es:
- klein beginnt
- sofort spielerischen Wert hat
- das neue Ressourcenmodell testet
- spaeter fuer Produktion, Handel und Expansion gebraucht wird
