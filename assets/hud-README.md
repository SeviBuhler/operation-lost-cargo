# HUD-Gruppen und Standardbereiche (V2.9b)

Unter **Einstellungen → HUD ANPASSEN** lassen sich Leben/Panzerung, Waffe, Fähigkeiten, Ausweichen, Minimap, Aufgaben und Funk frei platzieren oder in Bereiche einrasten.

- Zurück in die untere Leiste oder den rechten Bereich: Element auf den markierten Bereich ziehen. Der Bereich leuchtet auf; eine helle Linie zeigt den Einfügeplatz. Loslassen rastet ein.
- Alternativ ein Element auswählen, unter **Einrasten in** einen Bereich wählen und **EINRASTEN / LÖSEN** drücken. **FRÜHER / SPÄTER** ändert die Reihenfolge.
- **+ NEUER BEREICH** erstellt eine eigene Gruppe. Bis zu sechs Gruppen je Geräteprofil sind möglich. Gruppen können benannt werden und Elemente nebeneinander oder untereinander anzeigen.
- **Untere Leiste** und **Rechter Bereich** stehen ebenfalls unter **Element / Gruppe** zur Verfügung. Beide lassen sich am Rahmen ziehen, umbenennen, skalieren, in der Breite ändern, transparenter machen, ausblenden und in Zeilen oder Spalten anordnen.
- **BEREICH AUFLÖSEN** entfernt auch Standardbereiche, während ihre Anzeigen frei erhalten bleiben. Entfernte Standardbereiche bleiben im Auswahlfeld mit **(entfernt)** erreichbar. **STANDARDBEREICH WIEDERHERSTELLEN** stellt die ursprüngliche Leiste beziehungsweise den rechten Bereich als Andockziel wieder her. Frei platzierte Anzeigen können anschliessend dort eingerastet werden.
- Eine Gruppe am Rand verschieben oder in **Element / Gruppe** auswählen. Position, Breite, Grösse, Deckkraft und Sichtbarkeit gelten gemeinsam für ihre Elemente. Schmale Zeilen brechen um.
- Elemente lassen sich wieder aus Gruppen ziehen. **BEREICH AUFLÖSEN** legt ihre Elemente frei ab. **AUSWAHL ZURÜCKSETZEN** bringt ein Element an seinen ursprünglichen Platz.
- **REGLER AUSBLENDEN** schafft Platz zum Ziehen. Das Spiel pausiert während der Vorschau. **SPEICHERN** übernimmt; **ABBRECHEN** oder Escape verwirft Änderungen.

Desktop- und Touch-Layouts bleiben getrennt unter `olc-hud-v1` gespeichert. Bereits gespeicherte freie Platzierungen werden übernommen. Gruppen gehören zum Layout und verändern keinen Spielstand. Bei Speicherfehlern bleibt der Editor für einen erneuten Versuch geöffnet. Positionen werden bei Fenstergrössenänderungen an die Spielfläche begrenzt.

Angepasste Standardbereiche werden erst beim Bearbeiten in einen konfigurierbaren Container überführt. Ohne Anpassung bleibt die ursprüngliche Darstellung bestehen. Schiffshinweise, Alarmmeldungen und die mobile Kartenumschaltung bleiben mit dem jeweiligen Bereich verbunden. Bei einem Wechsel des Geräteprofils werden die Anzeigen in die Container des neuen Profils verschoben.

Die Standardansicht zeigt die kompakte Waffe oben links und Funkmeldungen darunter. Beuteaufnahme verwendet kurze Welttexte statt Funk. Die Touch-Steuerung verwendet ihre vorhandenen Bedienelemente.

Prüfungen: `node tests/modular-hud.cjs`, `node tests/input-mode.cjs`, `node tests/progression.cjs`. `tests/hud-preview.html` verwendet eigene mit `olc-hud-preview:` präfixierte Speicherschlüssel. Dort lassen sich Ziehen, erneutes Andocken, Gruppen, Grössenänderungen, Speichern, Neuladen und getrennte Geräteprofile ohne normalen Spielstand prüfen.

