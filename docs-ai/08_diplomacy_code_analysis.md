# Diplomacy Code Analysis

Stand: 2026-07-08

## Scope

Diese Analyse beschreibt die Diplomatie-Mechanik aus dem aktuellen Codebestand. Sie ist aus den Java-Quellen abgeleitet, nicht aus Designannahmen.

Wichtige Dateien:
- `src/hu/openig/model/Diplomacy.java`
- `src/hu/openig/model/DiplomaticRelation.java`
- `src/hu/openig/model/DiplomaticOffer.java`
- `src/hu/openig/model/ApproachType.java`
- `src/hu/openig/model/NegotiateType.java`
- `src/hu/openig/model/ResponseMode.java`
- `src/hu/openig/screen/items/DiplomacyScreen.java`
- `src/hu/openig/mechanics/AI.java`
- `src/hu/openig/mechanics/AIMixed.java`
- `src/hu/openig/mechanics/AIUser.java`
- `src/hu/openig/mechanics/AIPirate.java`
- `src/hu/openig/model/World.java`
- `data/generic/campaign/main/diplomacy.xml`
- `data/generic/campaign/main/players.xml`

## Begriffe und Datenmodell

`Diplomacy` ist der Dialog- und Textcontainer. Er liest `diplomacy.xml` und enthaelt fuer jede Fraktion:
- verhandelbare Themen (`NegotiateType`)
- Ansprachen pro Haltung (`ApproachType`)
- Antworttexte pro Antwortmodus (`ResponseMode`)
- Beziehungsveraenderungen (`change`)
- ob die Gegenseite danach nicht mehr sprechen will (`notalk`)
- eingehende Anrufe (`Call`)
- Abschluss-/Ende-Text

`DiplomaticRelation` ist der eigentliche Spielzustand zwischen zwei Spielern:
- `first`, `second`: die beiden Parteien
- `full`: ob die Beziehung voll etabliert ist
- `value`: diplomatischer Wert von 0 bis 100
- `lastContact`: Zeitpunkt des letzten Kontakts
- `wontTalk`: temporare Gespraechssperre
- `tradeAgreement`: Handelsabkommen aktiv
- `strongAlliance`: feste Allianz
- `alliancesAgainst`: gemeinsame Feinde

`DiplomaticOffer` speichert eingehende Angebote, die spaeter im Diplomatie-Screen angezeigt werden. Gespeichert werden Angebotstyp, Haltung und ein optionaler Wert, zum Beispiel ein Geldbetrag.

## Initialisierung

Spielerdefinitionen liefern unter anderem:
- `initial-stance`
- `war-threshold`
- `nodiplomacy`
- `diplomacy-head`

Neue Beziehungen entstehen ueber `World.establishRelation()` oder `World.createDiplomaticRelation()`. Der Startwert einer neu erzeugten Beziehung ist:

```text
(first.initialStance + second.initialStance) / 2
```

Im Skirmish erzeugt `World.establishDiplomacy()` die Ausgangslage anders:
- gleiche Gruppe: `value = 100`, `strongAlliance = true`
- andere Gruppe bei `PEACEFUL`: `value = 100`
- andere Gruppe bei `WAR`: `value = 0`
- sonst: Wert aus der initialen Haltung des zweiten Spielers
- fuer Gruppenverbuendete werden gemeinsame Feinde in `alliancesAgainst` eingetragen

## Kontaktlogik im Diplomatie-Screen

Der Diplomatie-Screen zeigt nur Spieler an, die nicht `noDiplomacy` haben. Eine Fraktion ist kontaktierbar, wenn:
- die Beziehung `full` ist
- ein eingehendes Angebot vorliegt oder die Kontakt-Sperrzeit abgelaufen ist

Die Sperrzeit haengt von `wontTalk` ab:
- mit `wontTalk`: 24 Stunden
- ohne `wontTalk`: 7 Tage

Beim Start eines Gespraechs wird `lastContact` auf die aktuelle Weltzeit gesetzt. Wenn `wontTalk` abgelaufen ist und der Kontakt wieder erlaubt wird, setzt der Screen `wontTalk` zurueck.

## Verhandlungsablauf

Der Ablauf bei aktiver Diplomatie durch den Spieler ist:

1. Spieler waehlt eine bekannte Fraktion.
2. Screen zeigt Themen aus `diplomacy.xml`.
3. Je nach Thema wird eine Haltung, ein Geldbetrag oder ein gemeinsamer Feind gewaehlt.
4. `other.ai.diplomacy(player, type, approach, argument)` entscheidet `YES`, `MAYBE` oder `NO`.
5. Der Screen sucht passende Antworttexte aus `Diplomacy.Response`.
6. `Response.change` wird als `change / 10d` auf die Beziehung angewendet.
7. `Response.notalk` setzt `dr.wontTalk(...)`.
8. Bei positiver Antwort werden topic-spezifische Effekte ausgefuehrt.

Wichtig: Die XML-Antwort steuert Text, Beziehungsdelta und `wontTalk`. Die eigentliche Annahme/Ablehnung kommt aus der AI-Methode.

## AI-Entscheidungen

Die Standardlogik steht in `AI.diplomacy()`.

Vorbedingungen:
- Es muss eine Beziehung zwischen AI-Spieler und anfragendem Spieler geben.
- Die Beziehung muss `full` sein.
- Sonst ist die Antwort immer `NO`.

Danach wird `rel = relation.value` gelesen. Ein Diplomatie-Trait des anfragenden Spielers modifiziert diesen Wert prozentual und klemmt ihn wieder auf 0 bis 100.

Alle Entscheidungen enthalten Zufall ueber `ModelUtils.random()`.

### DIPLOMATIC_RELATIONS

Wenn `random < rel / 100`:
- bei `rel < warThreshold + 10`: `MAYBE`
- sonst: `YES`

Andernfalls: `NO`.

Das bedeutet: bessere Beziehung erhoeht die Chance, aber nahe der Kriegsschwelle ist die Antwort nur vorsichtig positiv.

### TRADE

Wenn `random < rel / 100`: `YES`.

Andernfalls: `NO`.

Bei `YES` setzt der Screen `dr.tradeAgreement = true`.

### MONEY

Wenn `random < rel / 100` oder die AI weniger als `100000` Credits besitzt: `YES`.

Andernfalls: `NO`.

Codebefund: Im Screen wird die Geldliste nur fuer Betraege aktiviert, die der Spieler bezahlen kann. Der spaetere Transfer-Check in `doMoney()` wirkt aber invertiert:

```text
if (m == YES && selectedAmount >= player.money())
```

Danach zahlt der Spieler den Betrag an die andere Fraktion. Logisch waere fuer einen sicheren Zahlungscheck eher `selectedAmount <= player.money()`. Das ist ein potenzieller Bug oder ein semantisch missverstaendlicher Codepfad.

### ALLY

Argument ist ein Zielspieler, gegen den eine Allianz vorgeschlagen wird.

Die AI lehnt ab, wenn der Zielspieler zur gleichen Gruppe gehoert wie die AI. Sonst gilt:
- es muss eine Beziehung der AI zum Zielspieler geben
- `random < 0.5`
- Beziehung zum Anfragenden ist mindestens `warThreshold + 35`
- Beziehung zum Zielspieler ist schlechter als Beziehung zum Anfragenden

Bei `YES`:
- die Beziehung zwischen Spieler und AI bekommt den Zielspieler in `alliancesAgainst`
- Beziehungen beider Parteien zum Zielspieler werden auf maximal 30 begrenzt
- gegenseitige Allianzmarker gegen den jeweils anderen werden entfernt

### DARGSLAN

Wenn `random < rel / 100`, `rel >= 75` und die AI nicht selbst `Dargslan` ist: `YES`.

Bei `YES` wird intern eine Allianz gegen `Dargslan` gesetzt.

### SURRENDER

Wenn:
- `random < 0.1`
- die AI weniger als 2 Planeten hat
- `rel < warThreshold`

dann `YES`, sonst `NO`.

Bei `YES` uebernimmt der Spieler die Planeten der anderen Fraktion.
Die Uebernahme sammelt Planeten aus dem globalen Weltzustand (`world.planets`) statt aus der Knowledge-Map der kapitulierten Fraktion. Dadurch werden auch Planeten uebernommen, die nicht mehr korrekt in `other.ownPlanets()` auftauchen.

## Spezielle AI-Manager

`AIUser.diplomacy()` gibt immer `NO` zurueck. Das betrifft den User-AutoBuild-Manager, nicht die UI-Entscheidung des menschlichen Spielers.

`AIPirate.diplomacy()` gibt immer `NO` zurueck. Piraten verhandeln also nicht sinnvoll ueber diese Schnittstelle.

`AIMixed.diplomacy()` fragt zwei AI-Manager und bildet den ordinalen Mittelwert der Antworten:

```text
ResponseMode.values()[(mode1.ordinal() + mode2.ordinal()) / 2]
```

Da `ResponseMode` als `YES`, `MAYBE`, `NO` definiert ist, kann ein gemischter Manager Antworten abmildern oder verschaerfen.

## Krieg und Diplomatie

`World.establishWar()` wird bei Kampfereignissen aufgerufen. Effekte:
- Beziehung wird voll etabliert
- bei keiner `strongAlliance` wird der Beziehungswert unter die Kriegsschwelle gedrueckt oder weiter reduziert
- `tradeAgreement = false`
- `wontTalk = true`
- `lastContact = current time`
- `alliancesAgainst` wird geleert

`DiplomaticRelation.updateDrValue()` klemmt Werte auf 0 bis 100. Wenn sich eine Beziehung ueber die hoehere Kriegsschwelle verbessert, werden bei Nicht-Hauptspielern Angriffsflotten gegen die jeweilige Gegenseite abgebrochen.

## Eingehende Angebote

Eingehende Angebote liegen in `player.offers`. Der Screen zeigt sie bevorzugt an.

Unterstuetzte Reaktionen:
- `ALLIANCE`: Annahme hebt Beziehung mindestens auf 91.
- `MONEY`: Annahme zahlt den geforderten Betrag, wenn der Spieler genug Geld hat; Beziehung steigt um bis zu 5 Punkte.
- `RESIGN`: Annahme loest Spielverlust aus.
- `SURRENDER`: fuehrt zur Uebernahme der gegnerischen Planeten und setzt `wontTalk`.

Nach Anzeige wird das Angebot aus `player.offers` entfernt.

Lokalisierungsbefund:
- Eingehende Angebotswirkung wird allein ueber `DiplomaticOffer.callType` bestimmt, nicht ueber den angezeigten Text.
- Die deutschen und englischen Texte `diplomacy.FreeNations.ALLIANCE.77` und `.78` waren inhaltlich Kapitulationstexte, gehoerten technisch aber zu `ALLIANCE`. Dadurch sah ein Allianzangebot wie eine Kapitulation aus, ohne Planeten oder Flotten zu uebergeben.
- Die Texte wurden auf Allianzinhalt korrigiert; echte Uebergabe bleibt ausschliesslich an `CallType.SURRENDER` gebunden.

Kapitulationseffekte:
- alle Planeten mit `owner == other` werden per `Planet.takeover(player)` uebernommen
- alle Flotten mit `owner == other` werden aus `world.fleets` gesammelt, mit Inventar, Position, Name, Formation und Ankunftsplanet auf den Spieler uebertragen und auf `FleetTask.IDLE` gesetzt
- alte Flottenziele und Wegpunkte werden nicht uebernommen, damit kapitulierte Flotten keine bisherigen Angriffs- oder Skriptbefehle weiter ausfuehren

## Save/Load

`World.saveDiplomaticRelations()` speichert:
- Parteien
- `full`
- `trade-agreement`
- `strong-alliance`
- `wont-talk`
- `last-contact`
- `value`
- `ally-against`

`World.loadDiplomaticRelations()` laedt diese Werte und validiert, ob beide Spieler noch existieren. Der Beziehungswert wird auf 0 bis 100 geklemmt.

Pending Offers werden pro Spieler unter `diplomatic-offers` gespeichert und geladen:
- `from`
- `call`
- `approach`
- `value`

## Bewertung fuer kuenftige Erweiterungen

Die Diplomatie ist aktuell relativ einfach und stark beziehungswertgetrieben:
- keine komplexe Nutzenrechnung
- kaum Einbezug militaerischer Staerke
- kaum Einbezug wirtschaftlicher Lage ausser bei Geld und Kapitulation
- keine echte Verhandlungshistorie ausser `lastContact`, `wontTalk` und Beziehungswert
- Texte und Effekte sind getrennt, was Erweiterungen fehleranfaellig machen kann

Wenn spaeter ein reasoning-basierter Diplomatie-Agent angebunden werden soll, waeren die saubersten Eingriffspunkte:
- `AI.diplomacy()` fuer Antwortlogik
- `DiplomacyScreen` fuer konkrete Effekte nach `YES`
- `DiplomaticRelation` fuer zusaetzliche persistente Diplomatiezustande
- `World.saveDiplomaticRelations()` und `World.loadDiplomaticRelations()` fuer Persistenz

## Offene Codebefunde

- Der Geldtransfer in `DiplomacyScreen.doMoney()` sollte gesondert geprueft werden, weil Aktivierungslogik und Ausfuehrungscheck widerspruechlich wirken.
- `DIPLOMATIC_RELATIONS` hat derzeit keinen eigenen Effekt ausser Beziehungsdelta aus XML-Antworten.
- `ApproachType` beeinflusst in der Standard-AI keine Entscheidung direkt; die Haltung wirkt hauptsaechlich auf Textauswahl und XML-basierte Beziehungsveraenderung.
- Kapitulation prueft nur Planetenanzahl, Beziehung und Zufall, nicht Flottenstaerke oder Wirtschaftskraft.
- Kapitulierte Flotten werden bewusst neutralisiert (`IDLE`); falls spaeter Missionsflotten relevant werden, braucht dieser Pfad eine missionsspezifische Ausnahme.
