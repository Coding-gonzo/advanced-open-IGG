# Version

- Version: v0.2.0-openigg-combat-grid
- Status: geprüft und spielbar
- Datum: 2026-08-09
- Git-Commit: siehe unveränderlichen Git-Tag
- Git-Tag: v0.2.0-openigg-combat-grid

## Funktionsumfang

- 1600×1000-Kampffeld mit 80×50 OpenIGG-Zellen
- kollisionsbewusstes A*-Pathfinding mit vollständigen Sprite-Kollisionsflächen
- Menschen-Jäger 1–6, SpaceStation3 und MesonProjector
- Garthog-Wellen aus 15 Jägern, 10 Zerstörern oder 2 Schlachtschiffen
- kanonische OpenIGG-Hüllen-, Schild-, Waffen-, Kosten- und Effizienzwerte
- originale Rotations-, Projektil-, Explosions- und Soundressourcen
- getrennte Meson- und Ion-Waffenstände der SpaceStation3
- Hoveranzeige für Befehl, Reichweiten, Hülle und Schild
- Pause sowie Spielgeschwindigkeit 1×, 2× und 4×

## Startvoraussetzungen

- Betriebssystem oder Browser: aktueller Desktop-Browser
- Engine: Browser Canvas 2D
- Laufzeit: statischer HTTP-Server für den fertigen Web-Build
- Entwicklung: Node.js 22+, npm, TypeScript 5, Vite 6
- Paketmanager: npm mit `package-lock.json`
- Datenbank: keine

## Startanweisung

Entwicklung:

1. `npm install`
2. `npm run dev`
3. angezeigte lokale URL öffnen

Standalone-Web-Build:

1. Release-Archiv entpacken.
2. Ordner über einen statischen HTTP-Server bereitstellen.
3. `index.html` im Browser öffnen.

## Bekannte Einschränkungen

- Kein Server, Multiplayer oder persistenter Spielstand
- Keine Bauzeiten, Forschung, Formationen oder Fokusfeuerbefehle
- Der Planeten-Hüllenwert und Wellenbelohnungen sind Prototyp-Balancewerte
- Die zwei autonomen Stationswaffen sind eine bestätigte Designergänzung und nicht die kanonische SpaceStation3-Ausrüstung
- OpenIGG-Assetrechte müssen vor externer Distribution erneut geprüft werden

## Speicherstände und Daten

- Speicherformat: keines
- Schema-Version: nicht zutreffend
- Beispieldaten: fest definierter Startzustand
- Kompatibilität mit vorherigen Versionen: kein persistenter Zustand; v0.1-Spielstände existieren nicht

Der Release-Tag ist die maßgebliche unveränderliche Referenz. Archivname und
SHA-256 werden zusätzlich im ChatWiki festgehalten.

## Lokales Release-Artefakt

- Datei: `planet-defense-sim-v0.2.0-openigg-combat-grid-web.zip`
- SHA-256: `B8E9FACD40C48C30CED39C02BD0E54B9CDE0F98A21BDF72F7B6CDED1E53F19CE`
- Ablage: außerhalb des Repositorys unter `game-workspace/releases/`
- Starttest: HTTP 200 für `index.html`, gebündeltes JavaScript und OpenIGG-Testasset
