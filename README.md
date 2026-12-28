# Ballerburg

Ein eigenständiges rundenbasiertes Burgduell in 2D. Das Spiel läuft als statische Website auf GitHub Pages. Die Grafiken werden aus Pixelmustern, geometrischen Formen und prozedural gezeichneten Landschaften auf einem HTML-Canvas erzeugt.

[Im Browser spielen](https://adrijanpy.github.io/Ballerburg/)

## Erste Partie

1. Oben auf **Classic · Gegen CPU** tippen und Gegner, Karte und Spielmodus wählen. Ohne Umstellung beginnt die erste Partie direkt im Sonnental.
2. Eine der vier Kanonen antippen und die Munition wählen. Winkel und Pulver entweder mit den Reglern einstellen oder im Tal ziehen. Mit **Feuer!** endet der Zug.
3. Die Punkte markieren den Beginn der Flugbahn. Ziel ist der gegnerische König, unten in der Burg. Der Prozentwert misst die Mauerstärke.
4. Unter **Markt** lassen sich Geschütze austauschen, beschädigte Waffen reparieren, Vorräte auffüllen und Windfahnen ersetzen. Unter **Bauen** setzt ein Tipp auf ein gelbes Feld einen Ziegel. Mit **Aussetzen** im Markt erhältst du zusätzlich 15 Gold.

Auf dem Handy lassen sich im Hochformat die beiden Burgen vergrößern. Das Querformat zeigt die ganze Karte. Am Computer ändern die Pfeiltasten Winkel und Ladung, die Leertaste feuert.

## Online zu zweit

Beide öffnen dieselbe Spielversion. Eine Person wählt oben **Online**, legt die Regeln fest und erstellt eine Lobby. Die zweite wählt **Online → Mit Code beitreten**. Den achtstelligen Code nur privat weitergeben. Beide wählen denselben Dienst. Im Königsduell bestimmt jeder seine eigene Figur.

GitHub Pages stellt die Dateien bereit. Für die Online-Partie übertragen öffentliche MQTT-Broker die Züge über WebSockets. EMQX ist voreingestellt, HiveMQ kann bei Verbindungsproblemen von beiden in einer neuen Lobby ausgewählt werden. Es sind kein Konto, keine Portfreigabe und keine direkte Verbindung zwischen den Endgeräten erforderlich. Bei mobilen Daten können Kosten des eigenen Tarifs anfallen.

- [EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker) nutzt `wss://broker.emqx.io:8084/mqtt`.
- [HiveMQ](https://www.hivemq.com/mqtt/public-mqtt-broker/) nutzt `wss://broker.hivemq.com:8884/mqtt`.
- Die Browser verschlüsseln die Nachrichten mit AES-GCM über Web Crypto. Der Schlüssel wird vom zufälligen Lobby-Code abgeleitet. Ein kurzer Code eignet sich für private Freundschaftsspiele. Wer den Code kennt, kann die Partie mitlesen oder stören. Der Dienst sieht Verbindungsdaten wie IP-Adressen und Zeitpunkt der Nachrichten.
- Die Dienste sind kostenlos und ohne Verfügbarkeitsgarantie. Einzelne Netze sperren die WebSocket-Ports. Die Browser bestätigen nummerierte Spielaktionen und übertragen fehlende Nachrichten nach kurzen Unterbrechungen erneut. Beide Tabs geöffnet lassen. Neuladen oder Schließen beendet die Sitzung. Es gibt keinen dauerhaften Spielstand auf einem Server.
- CPU und lokaler Zweispielermodus nutzen keine Broker. Schriften und Bibliotheken sind im Projekt enthalten.

## Regeln und Simulation

Classic startet mit identischen Ressourcen. Im Königsduell haben Konrad, Aurelia, Ragnar, Elara und Baldur je einen Vorteil und einen Nachteil. Goldmine, Pulvermühle und Steinbruch produzieren zu Beginn des eigenen Zuges. Hohe Steuern senken die Stimmung und damit künftige Einnahmen. Die Einkaufspreise schwanken rundenweise.

Feldkanone, Mörser und Langrohr unterscheiden sich bei Winkelbereich, Geschwindigkeit und Wirkung. Es gibt Vollkugeln, Sprengkugeln, Brandkugeln und Brecher. Das Zerstören der Windfahne verbirgt die Windangabe und entfernt die Windkorrektur aus der Vorschau. Pulver und Munition haben getrennte Trefferzonen und explodieren abhängig vom Vorrat. Ein tödlicher Königstreffer beendet das Spiel sofort.

Die Simulation rechnet mit festen Zeitschritten von 1/120 Sekunde und berücksichtigt Schwerkraft, geschwindigkeitsabhängigen Luftwiderstand, Wind, Höhe, Projektile und die Besonderheiten der sechs Karten. Die Ladung ist ein spielerisch abgestimmtes Energiemodell. Das Modell bildet keine reale Verbrennung oder Materialfestigkeit ab.

## Entwicklung

Keine Build-Schritte. Mit Python 3 im Projektordner `python3 -m http.server 3000` starten und [localhost öffnen](http://localhost:3000). Ein lokaler HTTP-Server lädt die ES-Module. Für Online-Partien außerhalb von localhost ist HTTPS erforderlich.

- `js/world.js` enthält Gelände, Trefferzonen und Mauerpläne.
- `js/game.js` berechnet Ballistik, Zugregeln, Handel und CPU.
- `js/art.js`, `js/scene.js` und `js/effects.js` zeichnen und vertonen die Partie.
- `js/main.js` und `js/ui.js` steuern Eingaben, Menüs und Animation.
- `js/network.js` verwaltet Lobby, Nachrichten und Wiederverbindung.

Tests mit Node.js 20 oder höher über `npm test` starten. Für GitHub Pages den Branch mit den statischen Dateien und den Ordner `/(root)` auswählen. Alle Pfade sind relativ.

## Eingebundene Ressourcen

[Barlow](assets/barlow-OFL.txt) und [Jersey 10](assets/jersey-OFL.txt) stehen unter der SIL Open Font License. [MQTT.js 5.14.1](assets/mqtt-LICENSE.md) steht unter der MIT-Lizenz.

### Diese Veröffentlichung aktualisieren

In diesem Repository ist Pages für den Branch `gh-pages` aktiviert. Nach lokalen Tests die Änderungen auf `main` committen und mit `git push origin main main:gh-pages` beide Branches aktualisieren. Nur ein Push auf `main` löst hier keine Veröffentlichung aus.
