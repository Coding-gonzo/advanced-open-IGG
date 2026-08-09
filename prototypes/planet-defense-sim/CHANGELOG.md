# Changelog

## [0.3.0] - 2026-08-09

### Hinzugefügt

- Fünfstufige Gesamtupgrades für Geschütze und Kampfstationen.
- Planetenschild mit zwei Stufen, eigener Schildkapazität und Regeneration.
- Stärkste Schildquelle versorgt jedes verbündete Objekt in Reichweite separat.
- Planetenupgrades mit fünf zusätzlichen festen Bauplätzen je Stufe.
- Interaktive, gepinnte Infofenster mit Upgradepfeil, Stufen und Preis.
- Gesamt-DPS in allen Entitätsinformationen.

### Geändert

- Stationen, Geschütze und Supportobjekte sind frei im 20-Pixel-Grid platzierbar.
- Baumenü auf Kampf- und Supportstationen fokussiert.
- Gegnerwellen werden vollständig außerhalb des Sichtbereichs vorgeladen und
  anschließend gestaffelt in Kleingruppen aktiviert.
- A* verwendet numerische Zellindizes, lokale Hindernismarkierung und Min-Heap.

### Behoben

- Planetenschild feuert nicht mehr und erhält seinen eigenen Schildpool.
- Upgradebuttons funktionieren trotz Regeneration und beim Objektwechsel zuverlässig.
- Spawn- und Pfadberechnungen verursachen deutlich weniger Frame-Unterbrechungen.

### Bekannte Probleme

- Upgrade- und Regenerationswerte benötigen späteres Balancing.
- Kein Server, Multiplayer, Speicherstand, Fokusfeuer oder Formationsbefehl.
- OpenIGG-Assetrechte benötigen vor externer Verteilung eine erneute Prüfung.

## [0.2.0] - 2026-08-09

### Hinzugefügt

- OpenIGG-Kampfgrid mit 20-Pixel-Zellen und A*-Wegfindung.
- Menschen-Jäger 1–6 sowie Garthog-Jäger, -Zerstörer und -Schlachtschiffe.
- Wellen aus 15 Jägern, 10 Zerstörern oder 2 Flaggschiffen mit steigenden Stufen.
- SpaceStation3, MesonProjector und zwei autonome Stationswaffenstände.
- Originale OpenIGG-Schiffs-, Waffen-, Projektil-, Explosions- und Soundassets.
- Getrennte Schild- und Hüllenwerte sowie Hoverinformationen und Reichweitenkreise.
- Spielgeschwindigkeit 1×, 2× und 4×.

### Geändert

- Planet vorläufig als kreisförmige Canvas-Darstellung statt fehlerhaftem Spritesheet.
- Vollständige Spriteflächen von Stationen und Geschützen gelten als Kollisionsobjekte.
- Simulation begrenzt nachzuholende Schritte, um Geschwindigkeitssprünge zu vermeiden.

### Behoben

- Rückwärts ausgerichtete Schiffs-, Geschütz- und Projektilsprites.
- Festhängende Schiffe späterer Wellen bei blockiertem zentralem Anflugpunkt.
- Wiederholte erfolglose Pfadsuche mit starken Leistungseinbrüchen.

### Bekannte Probleme

- Kein Server, Multiplayer, Speicherstand, Fokusfeuer oder Formationsbefehl.
- Balancewerte für Planet und Wellenbelohnung sind prototyp-spezifisch.
- OpenIGG-Assetrechte benötigen vor externer Verteilung eine erneute Prüfung.

## [0.1.0] - 2026-08-09

### Hinzugefügt

- Spielbarer Browser-Prototyp auf einem logischen 1600×1000-Spielfeld.
- Spielerplanet links und gegnerischer Schiffsspawn rechts.
- Platzierbare Planetengeschütze, Orbitstationen und Abfangschiffe.
- Auswahl und freie Bewegungsbefehle für Spielerschiffe.
- Gegnerwellen, automatische Zielwahl, Projektile, Schaden und Zerstörung.
- Credits, Wellenfortschritt, Planetengesundheit, Pause und Neustart.
- Drei kuratierte OpenIGG-Bildressourcen mit dokumentierter Provenienz.
- Deterministische Simulationstests und reproduzierbarer Vite-Web-Build.

### Bekannte Probleme

- Balance und visuelle Lesbarkeit sind noch nicht manuell spielgetestet.
- Der Browser ist aktuell autoritativ; Server und Multiplayer fehlen.
- Weitere OpenIGG-Assets benötigen vor externer Verteilung eine Rechteprüfung.
