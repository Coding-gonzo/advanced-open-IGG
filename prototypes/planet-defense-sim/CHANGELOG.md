# Changelog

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
