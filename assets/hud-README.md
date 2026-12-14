# HUD-Anpassung (V2.8a)

Unter **Einstellungen → HUD ANPASSEN** lassen sich Leben/Panzerung, Waffe, Fähigkeiten, Ausweichen, Minimap, Aufgaben und Funk einzeln verschieben, skalieren, durchsichtiger machen und ausblenden.

Das Spiel pausiert während der Vorschau. Elemente lassen sich an ihren beschrifteten Rahmen ziehen; alternativ stehen Positionsregler zur Verfügung. Über „Regler ausblenden“ bleibt die gesamte Vorschau zugänglich. Speichern übernimmt das Layout. Abbrechen oder Escape verwirft Änderungen. Zurücksetzen gilt wahlweise für den gewählten Bereich oder alle Bereiche des aktiven Geräteprofils.

Die Einstellungen bleiben unter `olc-hud-v1` lokal im Browser gespeichert, getrennt für Desktop- und Touch-Eingabe. Sie verändern keinen Spielstand. Positionen beziehen sich auf die Spielfläche und werden bei Fenstergrössenänderungen an deren Ränder begrenzt. Bei einem Speicherfehler bleibt der Editor für einen erneuten Versuch geöffnet.

Die Standardansicht zeigt die kompakte Waffe am Desktop oben links und echte Funkmeldungen darunter. Beute-Abholmeldungen erscheinen als kurze Welttexte statt als Funk. Die Aufgabenanzeige ist kleiner und hat einen transparenteren Hintergrund. Die Touch-Steuerung verwendet weiter die vorhandenen Bedienelemente.

Prüfungen: `node tests/modular-hud.cjs`, `node tests/presentation.cjs`, `node tests/drone-swarm.cjs`. Die Browser-Vorschau `tests/hud-preview.html` verwendet eigene, mit `olc-hud-preview:` präfixierte Speicherschlüssel. So lassen sich Desktop, Smartphone im Querformat und Smartphone im Hochformat prüfen, ohne einen normalen Spielstand zu verändern.
