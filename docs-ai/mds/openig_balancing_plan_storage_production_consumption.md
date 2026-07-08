# Open-IG Fork: Balancing-Plan fuer Storage, Produktion, Verbrauch und Boni

## Ziel

Dieser Plan definiert ein kontrollierbares Zahlenmodell fuer:

- Lagerkapazitaet pro Planet
- Produktion pro Gebaeude
- Verbrauch pro Bevoelkerung und Gebaeude
- Baukosten und Baumaterialbedarf
- Boni durch Planetentypen
- Boni durch unendliche Forschung

Wichtig: Ziel ist nicht sofort perfektes Balancing, sondern ein System, das stabil, testbar und spaeter leicht anpassbar ist.

---

## 1. Grundregel fuer alle produzierenden Gebaeude

Jedes produzierende Gebaeude erzeugt pro Tick oder Sekunde genau eine Ressource.

Formel:

```text
Output =
BaseOutput
* BuildingLevelMultiplier
* WorkerRatio
* EnergyRatio
* MoraleMultiplier
* PlanetTypeMultiplier
* ResearchMultiplier
```

Empfohlene Startformel:

```text
OutputPerMinute =
BaseOutputPerMinute
* LevelMultiplier
* min(1.0, AvailableWorkers / RequiredWorkers)
* min(1.0, AvailableEnergy / RequiredEnergy)
* MoraleFactor
* PlanetBonus
* ResearchBonus
```

MoraleFactor:

```text
MoraleFactor = 0.5 + (Morale / 200)
```

Beispiele:

```text
Moral 0   => 0.50x
Moral 50  => 0.75x
Moral 100 => 1.00x
Moral 150 => 1.25x
```

---

## 2. Start-Ressourcen

Fuer die erste Implementierung nur diese Ressourcen verwenden:

```text
Food
Medicine
ConstructionMaterial
WeaponParts
EquipmentParts
ShipParts
```

Noch nicht einfuehren:

```text
Steel
Electronics
Fuel
LuxuryGoods
RareMetals
Ammunition
```

Begruendung:

- weniger Komplexitaet
- einfacher zu debuggen
- KI-Agenten koennen das System besser nachvollziehen
- spaeter problemlos erweiterbar

---

## 3. Lagerkapazitaet

### 3.1 Grundlager je Planet

Jeder Planet bekommt durch den Colony Hub ein Basislager.

```text
BaseStorage = ColonyHubStorage * ColonyHubLevel
```

Startwerte:

| Colony Hub Level | Storage pro Ressource |
|---:|---:|
| 1 | 500 |
| 2 | 1,000 |
| 3 | 2,000 |
| 4 | 4,000 |
| 5 | 8,000 |

### 3.2 Lagergebaeude

```text
StorageBuilding adds flat capacity per resource or selected resource group.
```

Startwerte:

| Lager Level | Storage Bonus |
|---:|---:|
| 1 | 1,000 |
| 2 | 2,500 |
| 3 | 6,000 |
| 4 | 15,000 |
| 5 | 40,000 |

Empfehlung:

- am Anfang ein universelles Lager
- spaeter spezialisierte Lager optional

---

## 4. Produktion: Grundwerte der Gebaeude

Alle Werte zuerst als `pro Minute` definieren.
Intern kann spaeter auf Tickwerte umgerechnet werden.

### 4.1 Colony Hub

Der Colony Hub produziert immer etwas Baumaterial, damit jede Kolonie langsam selbst wachsen kann.

| Level | ConstructionMaterial / min |
|---:|---:|
| 1 | 10 |
| 2 | 20 |
| 3 | 40 |
| 4 | 80 |
| 5 | 160 |

### 4.2 Farm / Food Production

| Level | Food / min |
|---:|---:|
| 1 | 40 |
| 2 | 90 |
| 3 | 200 |
| 4 | 450 |
| 5 | 1,000 |

### 4.3 Hospital / Medicine Production

Falls Krankenhaus schon ein bestehendes Moral-/Health-Gebaeude ist:
- entweder Medizinproduktion direkt dort
- oder neues Gebaeude `Pharmaceutical Plant`

Startwerte:

| Level | Medicine / min |
|---:|---:|
| 1 | 8 |
| 2 | 18 |
| 3 | 40 |
| 4 | 90 |
| 5 | 200 |

### 4.4 Construction Plant

| Level | ConstructionMaterial / min |
|---:|---:|
| 1 | 50 |
| 2 | 120 |
| 3 | 300 |
| 4 | 750 |
| 5 | 1,800 |

### 4.5 Weapon Factory

| Level | WeaponParts / min |
|---:|---:|
| 1 | 10 |
| 2 | 25 |
| 3 | 60 |
| 4 | 150 |
| 5 | 375 |

### 4.6 Equipment Factory

| Level | EquipmentParts / min |
|---:|---:|
| 1 | 10 |
| 2 | 25 |
| 3 | 60 |
| 4 | 150 |
| 5 | 375 |

### 4.7 Shipyard / Ship Parts Factory

Variante A:
- Schiffswerft produziert direkt Schiffe und verbraucht ShipParts.

Variante B:
- Fabrik produziert ShipParts.
- Werft verbraucht ShipParts zum Bau.

Empfehlung fuer erste Version: Variante B.

| Level | ShipParts / min |
|---:|---:|
| 1 | 8 |
| 2 | 20 |
| 3 | 50 |
| 4 | 125 |
| 5 | 300 |

---

## 5. Verbrauch

### 5.1 Bevoelkerungsverbrauch

Empfohlene Startwerte:

```text
FoodConsumptionPerMinute = Population / 1,000
MedicineConsumptionPerMinute = Population / 10,000
```

Beispiele:

| Population | Food / min | Medicine / min |
|---:|---:|---:|
| 10,000 | 10 | 1 |
| 50,000 | 50 | 5 |
| 100,000 | 100 | 10 |
| 500,000 | 500 | 50 |
| 1,000,000 | 1,000 | 100 |

### 5.2 Konsequenzen bei Mangel

Food fehlt:

```text
MoraleGrowth -= stark
PopulationGrowth *= 0.25
ab langer Dauer: Population decline
```

Medicine fehlt:

```text
PopulationGrowth *= 0.50
DiseaseRisk += hoch
MoraleGrowth -= mittel
```

ConstructionMaterial fehlt:

```text
ConstructionProgress slows or stops
no direct population penalty
```

WeaponParts / EquipmentParts / ShipParts fehlen:

```text
ProductionProgress slows or stops
no direct population penalty
```

---

## 6. Baukosten fuer Gebaeude

Gebaeude kosten weiterhin Credits.
Zusaetzlich benoetigen sie Baumaterial.

Formel:

```text
ConstructionMaterialCost = BaseCost * SizeFactor * LevelCostMultiplier
```

Einfacher Start:

| Gebaeudetyp | Level 1 Material |
|---|---:|
| kleine zivile Gebaeude | 100 |
| mittlere zivile Gebaeude | 250 |
| Industriegebaeude | 500 |
| Forschungsgebaeude | 400 |
| Militaergebaeude | 750 |
| Raumhafen / Werft | 1,500 |
| Verteidigungsanlage | 1,000 |

Level-Multiplikator:

| Ziel-Level | Kostenmultiplikator |
|---:|---:|
| 1 | 1.0 |
| 2 | 2.5 |
| 3 | 6.0 |
| 4 | 15.0 |
| 5 | 40.0 |

Beispiel:

```text
Industriegebaeude Level 1:
500 Baumaterial

Upgrade auf Level 2:
500 * 2.5 = 1,250

Upgrade auf Level 3:
500 * 6.0 = 3,000
```

Wichtig:
Baumaterial sollte kontinuierlich verbraucht werden, nicht komplett beim Start reserviert.

---

## 7. Produktionskosten fuer Einheiten

### 7.1 Waffen

| Waffenklasse | WeaponParts |
|---|---:|
| leichte Waffe | 100 |
| mittlere Waffe | 300 |
| schwere Waffe | 900 |
| Spezialwaffe | 1,500 |

### 7.2 Equipment

| Equipmentklasse | EquipmentParts |
|---|---:|
| kleines Modul | 100 |
| mittleres Modul | 300 |
| grosses Modul | 900 |
| Spezialmodul | 1,500 |

### 7.3 Schiffe

| Schiffsklasse | ShipParts | WeaponParts | EquipmentParts |
|---|---:|---:|---:|
| Fighter | 100 | 20 | 20 |
| Destroyer | 800 | 150 | 150 |
| Cruiser | 2,500 | 500 | 500 |
| Battleship | 8,000 | 1,500 | 1,500 |
| Dreadnought | 25,000 | 5,000 | 5,000 |

---

## 8. Planetentyp-Boni

Planetentypen sollen Spezialisierung erzeugen, aber keine harten Lockouts.

### 8.1 Beispielwerte

| Planetentyp | Food | Medicine | Construction | WeaponParts | EquipmentParts | ShipParts | Research |
|---|---:|---:|---:|---:|---:|---:|---:|
| Terran | +25% | +10% | 0% | 0% | 0% | 0% | 0% |
| Ocean | +40% | +15% | -10% | -10% | 0% | -10% | +5% |
| Desert | -40% | -10% | +15% | +10% | +5% | 0% | 0% |
| Volcanic | -60% | -20% | +50% | +30% | 0% | +20% | -10% |
| Ice | -30% | +10% | 0% | 0% | +15% | 0% | +10% |
| Barren | -80% | -50% | +25% | +20% | +10% | +10% | 0% |
| Toxic | -90% | -60% | +20% | +40% | +20% | +10% | +10% |
| Gas Moon | -70% | 0% | -20% | -20% | +30% | +20% | +25% |

### 8.2 Designregel

Kein Bonus ueber +50% in Version 1.

Kein Malus unter -90%.

Begruendung:

- extreme Werte brechen Balancing schnell
- Spezialisierung entsteht trotzdem
- spaeter ueber Forschung/Techs erweiterbar

---

## 9. Forschungsboni

Bestehende Technologien bleiben unveraendert.

Zusatz:
Fuer jedes Gebaeude, Schiff, Modul und jede Waffe gibt es unendliche Optimierungsforschung.

### 9.1 Forschungsbonus-Formel

Empfehlung:

```text
ResearchBonus = 1 + (Level * 0.02)
```

Also:

| Research Level | Bonus |
|---:|---:|
| 1 | +2% |
| 5 | +10% |
| 10 | +20% |
| 25 | +50% |
| 50 | +100% |
| 100 | +200% |

### 9.2 Forschungskosten

Formel:

```text
Cost(level) = BaseCost * pow(1.18, level)
```

Alternative, haerter:

```text
Cost(level) = BaseCost * pow(1.25, level)
```

Empfehlung Start:

```text
1.20
```

Beispiel mit BaseCost 1,000:

| Level | Kosten |
|---:|---:|
| 1 | 1,000 |
| 5 | 2,074 |
| 10 | 5,160 |
| 20 | 31,948 |
| 30 | 197,814 |
| 50 | 7,584,000 |

Damit bleibt Forschung lange relevant, ohne sofort absurd zu werden.

---

## 10. Balancing-Ziele

### 10.1 Fruehe Kolonie

Eine neue Kolonie soll:

- Level-1-Gebaeude langsam selbst bauen koennen
- ohne Handel ueberleben, wenn sie geeignet ist
- mit Handel deutlich schneller wachsen

Zielwert:

```text
Level-1-Gebaeude:
2 bis 8 Minuten Bauzeit ohne externe Lieferung
```

### 10.2 Midgame-Planet

Ein entwickelter Planet soll:

- 1 bis 3 Rollen gut erfuellen
- nicht alles perfekt koennen
- bei Blockade spuerbare Probleme bekommen

Zielwert:

```text
Lager reicht fuer 10 bis 30 Minuten Normalverbrauch
```

### 10.3 Lategame-Reich

Ein grosses Reich soll:

- an Logistikgrenzen stossen
- Frontwerften brauchen
- zentrale Industriewelten schuetzen muessen
- Handelskonvois als strategische Ziele haben

Zielwert:

```text
Verlust einer wichtigen Industriewelt:
spuerbare Auswirkung auf Neubau, Reparatur und Flottenersatz
```

---

## 11. Reihenfolge fuer Implementierung

### Phase 1: Datenmodell

- ResourceType enum
- PlanetStorage
- ProductionDefinition
- ConsumptionDefinition
- BuildingResourceProfile
- einfache UI-Anzeige fuer Lagerbestand

Noch keine Trader-Aenderung.

### Phase 2: Baumaterial

- Colony Hub produziert ConstructionMaterial
- Gebaeude verbrauchen ConstructionMaterial beim Bau
- Baufortschritt haengt von verfuegbarem Material ab
- bestehendes Credit-System bleibt erhalten

### Phase 3: Food und Medicine

- Bevoelkerung verbraucht Food und Medicine
- Farmen produzieren Food
- Hospital oder Pharma-Gebaeude produziert Medicine
- Mangel beeinflusst Wachstum und Moral

### Phase 4: Planetentyp-Boni

- PlanetTypeMultiplier einfuehren
- Werte aus Daten-Datei laden
- keine Hardcodierung im Simulationscode

### Phase 5: Produktionsressourcen

- WeaponParts
- EquipmentParts
- ShipParts
- lokale Produktion
- lokale Auftraege

### Phase 6: Trader-Ausgleich

- Trader erkennen Ueberschuss und Nachfrage
- zuerst nur ConstructionMaterial, Food, Medicine
- danach militärische Ressourcen

### Phase 7: Infinite Research

- Optimierungsforschung pro Gebaeude/Einheit
- Bonus wirkt auf Produktion oder Kampfwerte
- Kosten exponentiell

---

## 12. Dateien fuer Codex/Agenten

Empfohlene Doku-Dateien:

```text
docs-ai/
  00-project-context.md
  01-current-openig-systems.md
  02-resource-economy-concept.md
  03-balancing-storage-production-consumption.md
  04-planet-type-bonuses.md
  05-infinite-research.md
  06-implementation-log.md
  07-agent-rules.md
```

Regel:

Nach jeder Aenderung muss Codex `06-implementation-log.md` aktualisieren.

---

## 13. Agent-Regeln

Jeder Agent bekommt nur eine kleine Aufgabe.

Beispiel:

```text
Task:
Find where planet building production is calculated.
Do not change code.
Document findings in docs-ai/01-current-openig-systems.md.
```

Danach:

```text
Task:
Add ResourceType enum and PlanetStorage model.
Do not connect it to gameplay yet.
Add tests if possible.
Update docs-ai/06-implementation-log.md.
```

Nicht erlauben:

```text
Refactor the whole economy.
```

Erlauben:

```text
Add ConstructionMaterial as a resource stored per planet.
```

---

## 14. Offene Balancing-Fragen

Vor Implementierung noch klaeren:

- Soll Storage pro Ressource getrennt sein oder gemeinsames Gesamtvolumen?
- Soll Food verderben?
- Duerfen Trader Ressourcen zwischen verschiedenen Rassen handeln?
- Werden Ressourcen beim Erobern eines Planeten uebernommen?
- Wird Baumaterial beim Abbruch eines Gebaeudes teilweise zurueckgegeben?
- Gibt es Blockade-Regeln fuer belagerte Planeten?
- Sollen Militaerressourcen von privaten Tradern transportiert werden duerfen?

Empfehlung fuer Version 1:

```text
Storage getrennt pro Ressource.
Food verdirbt nicht.
Trader handeln nur innerhalb gleicher Fraktion.
Eroberung uebernimmt 50% Lagerbestand.
Abriss gibt 25% Baumaterial zurueck.
Blockade stoppt Trader.
Militaerressourcen werden nur von eigenen oder lizenzierten Tradern transportiert.
```

---

## 15. Minimaler Startwert-Satz fuer Version 1

```text
Resources:
Food, Medicine, ConstructionMaterial

ColonyHub L1:
+10 ConstructionMaterial/min
+500 storage per resource

Farm L1:
+40 Food/min

Hospital/Pharma L1:
+8 Medicine/min

ConstructionPlant L1:
+50 ConstructionMaterial/min

Population consumption:
Food = Population / 1,000 per min
Medicine = Population / 10,000 per min

Level-1 small building:
100 ConstructionMaterial

Level-1 industry building:
500 ConstructionMaterial

Level-1 spaceport:
1,500 ConstructionMaterial
```

Das ist der kleinste sinnvolle Testumfang.
