# Version

- Version: v0.1.0-prototype
- Status: geprüft und spielbar
- Datum: 2026-08-09
- Git-Commit: PENDING
- Git-Tag: v0.1.0-prototype

## Funktionsumfang

- Planetare Tower-Defense-Kampfsimulation auf 1600×1000 Einheiten
- Drei baubare Verteidigertypen einschließlich steuerbarer Schiffe
- Gegnerwellen, Kampf, Ressourcen und Verlustbedingung

## Startvoraussetzungen

- Betriebssystem oder Browser: aktueller Desktop-Browser
- Engine: Browser Canvas 2D
- Laufzeit: keine für den fertigen Web-Build; lokaler HTTP-Server empfohlen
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
- OpenIGG-Assetrechte müssen vor öffentlicher Distribution erneut geprüft werden

## Speicherstände und Daten

- Speicherformat: keines
- Schema-Version: nicht zutreffend
- Beispieldaten: fest definierter Startzustand
- Kompatibilität mit vorherigen Versionen: erste Version

## Lokales Release-Artefakt

- Datei: `planet-defense-sim-v0.1.0-prototype-web.zip`
- SHA-256: `2601AF5B6D367A0F528919266C084E87F16924CD3D047A261E420760D8771D65`
- Ablage: außerhalb des Quellprojekts unter `game-workspace/releases/`
- Starttest: HTTP 200 für `index.html` und gebündeltes JavaScript
- Gameplay-Bestätigung: Nutzer bewertet den aktuellen Prototyp am 9. August 2026 als sehr gelungen und möchte darauf aufbauen

Der Release-Tag ist die maßgebliche unveränderliche Referenz. Der Commit-Hash
wird nach Freigabe in Release-Metadaten und ChatWiki festgehalten, ohne den
getaggten Inhalt durch einen nachträglichen Dokumentationscommit zu verändern.
