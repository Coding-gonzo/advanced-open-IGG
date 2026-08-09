# Version

- Version: v0.3.0-upgrades-planetary-shield
- Status: geprüft und spielbar
- Datum: 2026-08-09
- Git-Commit: siehe unveränderlichen Git-Tag
- Git-Tag: v0.3.0-upgrades-planetary-shield

## Funktionsumfang

- freie, kollisionssichere Platzierung fester Objekte im 80×50-Kampfgrid
- fünf Gesamtupgradestufen für Geschütze und Kampfstationen
- Inversions- und Hyperschild mit objektlokalem Schild und Regeneration
- stärkster Planetenschild in Reichweite versorgt Schiffe und Stationen
- fünf Planetenstufen mit jeweils fünf weiteren Bauplätzen
- passive Hoverinformationen und gepinnte, interaktive Upgradefenster
- nomineller Gesamt-DPS für alle Entitäten
- vorgeladene Garthog-Wellen mit gestaffeltem Einflug in Kleingruppen
- numerisch optimiertes A* mit vollständigen Sprite-Kollisionsflächen
- originale OpenIGG-Rotations-, Projektil-, Explosions- und Soundassets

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
- Spieler-Jäger und Kreuzer sind intern vorhanden, aber im Baumenü ausgeblendet
- Upgrade-, Regenerations-, Planeten- und Belohnungswerte benötigen späteres Balancing
- Die autonomen Stationswaffen und Planetenschild-Aura sind bestätigte Designergänzungen
- OpenIGG-Assetrechte müssen vor externer Distribution erneut geprüft werden

## Speicherstände und Daten

- Speicherformat: keines
- Schema-Version: nicht zutreffend
- Beispieldaten: fest definierter Startzustand
- Kompatibilität: kein persistenter Zustand; frühere Spielstände existieren nicht

Der Release-Tag ist die maßgebliche unveränderliche Referenz. Archivname und
SHA-256 werden zusätzlich im ChatWiki festgehalten.

## Lokales Release-Artefakt

- Datei: `planet-defense-sim-v0.3.0-upgrades-planetary-shield-web.zip`
- SHA-256: `93189E6C663D3A3D00D8077CA94AEE7647EA7CAC721326894B8CA04C5F33D76D`
- Ablage: außerhalb des Repositorys unter `game-workspace/releases/`
- Starttest: HTTP 200 für `index.html`, gebündeltes JavaScript und Schildasset
