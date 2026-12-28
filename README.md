# Ballerburg

Ein eigenständiges rundenbasiertes Burgduell in 2D. Das Spiel läuft als statische Website auf GitHub Pages. Die Grafiken werden aus Pixelmustern, geometrischen Formen und prozedural gezeichneten Landschaften auf einem HTML-Canvas erzeugt.

[Im Browser spielen](https://adrijanpy.github.io/Ballerburg/)

## Erste Partie

1. Oben auf **Classic · Gegen CPU** tippen und Gegner, Karte und Spielmodus wählen. Ohne Umstellung beginnt die erste Partie direkt im Sonnental.
2. Eine der vier Kanonen antippen und die Munition wählen. Winkel und Pulver entweder mit den Reglern einstellen oder im Tal ziehen. Mit **Feuer!** endet der Zug.
3. Beobachte, wie weit der Wind die Kugel trägt, und korrigiere beim nächsten Schuss. Ziel ist der gegnerische König unten in der Burg. Der Prozentwert misst die Mauerstärke.
4. Unter **Markt** lassen sich Geschütze austauschen, beschädigte Waffen reparieren, Vorräte auffüllen und Windfahnen ersetzen. Unter **Bauen** setzt ein Tipp auf ein gelbes Feld einen Ziegel. Mit **Zug aussetzen** sparst du Pulver und Munition. Steuern und Unterhalt laufen weiter.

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

In Classic starten beide Burgen mit je 100 Gold, 46 kg Pulver, vier Vollkugeln, einer Sprengkugel und acht Ziegeln. Im Königsduell haben Konrad, Aurelia, Ragnar, Elara und Baldur je einen Vorteil und einen Nachteil. Ragnar tauscht die Sprengkugel gegen eine weitere Vollkugel.

### Wirtschaft und Sieg

Tippe auf das Einwohner-Symbol oder öffne **Markt → Wirtschaft**. Der Steuersatz von 0 bis 50 % gilt für deine nächste Abrechnung. Du siehst sofort den Überschuss nach Unterhalt und die voraussichtliche Entwicklung über fünf Züge unter gleichbleibenden Bedingungen. Hohe Steuern bringen kurzfristig Gold. Wenn die Zufriedenheit unter 60 % fällt, wandern Menschen ab. Ab 70 % ziehen neue Einwohner zu. Mit weniger Einwohnern gehen auch die Steuereinnahmen zurück.

Die Burg kostet 22 Gold je eigenem Zug. Ab deinem zweiten Zug werden Steuern, Erträge und Unterhalt jeweils zu Beginn deines Zuges abgerechnet. Bei 200 Einwohnern oder mehr gelten pro Ausbaustufe folgende Werte.

| Betrieb | Ertrag | Unterhalt |
| --- | --- | --- |
| Goldmine | 13 Gold | 4 Gold |
| Pulvermühle | 5 kg Pulver | 3 Gold |
| Steinbruch | 2 Ziegel | 3 Gold |

Unter 200 Einwohnern sinkt die Produktion. Ohne Pulvermühle gibt es kein kostenloses Pulver. Ein Stadtfest hebt die Zufriedenheit einmal pro Zug um bis zu 12 Punkte. Schulden und der Verlust von Geschützen oder Lagern belasten die Stimmung.

Beide Burgen beeinflussen den Weltmarkt in ihrer Partie. Die Preise bleiben jeweils drei volle Runden fest. Käufe und Verbrauch erhöhen die Nachfrage. Bauarbeiten und Waffenkäufe beeinflussen zusätzlich verwandte Warengruppen. Wenig gefragte Waren werden billiger. Alte Preisbewegungen wirken abgeschwächt nach. Die Preisgrenzen liegen bei 72 und 158 % des Grundpreises, vor persönlichen Rabatten. Der Pfeil zeigt die Richtung seit der letzten Preisänderung und die Prozentzahl die Abweichung vom Grundpreis.

Ein direkter Treffer auf den König entscheidet die Partie. Auch wirtschaftlich kann eine Burg zu Beginn ihres Zuges verlieren.

- Die Schulden erreichen mindestens 60 Gold.
- Es bleiben höchstens 50 Einwohner.
- Vier eigene Züge in Folge ist kein Schuss finanzierbar. Dabei werden vorhandene Geschütze, Pulver und Kugeln sowie die günstigsten bezahlbaren Ersatzkäufe berücksichtigt.

### Schießen und Karten

Feldkanone, Mörser und Langrohr unterscheiden sich bei Winkelbereich, Geschwindigkeit und Wirkung. Vollkugeln öffnen kleine Löcher, Sprengkugeln beschädigen benachbarte Steine, Brandkugeln brennen nach. Der **Brecher** durchschlägt in Schussrichtung bis zu fünf Mauersteine und zerstört ein Geschütz mit **einem direkten Treffer**. Alle drei Geschütztypen können ihn verschießen. Mit anderen Kugeln genügen zwei direkte Treffer auf dasselbe Geschütz, auch gemischt. Eine Reparatur stellt die volle Haltbarkeit wieder her. Streifschäden und Feuer wirken je nach Entfernung. Das Zerstören der Windfahne verbirgt die Windangabe. Pulver und Munition haben getrennte Trefferzonen und explodieren abhängig vom Vorrat.

Zwischen den Burgen gibt der Fels leichter nach als Mauerwerk. Jeder Geländetreffer hinterlässt für den Rest der Partie einen Krater. Sprengkugeln reißen breite Löcher, Brecher graben sich in Schussrichtung in den Hang. Abgetrennte Felsspitzen brechen weg. Ein neuer Durchgang ist für beide Seiten nutzbar. Die Fundamente unter den Burgen bleiben stabil.

Der Nordfjord ist offen. Das Sonnental hat einen mittleren Höhenzug. Glutgrat, Zwillingspass, Feuerkessel und Frostzahn erfordern steile Schüsse über hohe Gipfel. Die Flugbahn ist vor dem Abschuss unsichtbar. Bei hohen Würfen folgt die Kamera der Kugel. In den Einstellungen lassen sich Kamerabewegungen und Partikel mit der reduzierten Animation ausschalten.

Die Simulation rechnet mit festen Zeitschritten von 1/120 Sekunde und berücksichtigt Schwerkraft, geschwindigkeitsabhängigen Luftwiderstand, Wind, Höhe, Projektile und die Besonderheiten der sechs Karten. Die Ladung ist ein spielerisch abgestimmtes Energiemodell. Das Modell bildet keine reale Verbrennung oder Materialfestigkeit ab.

## Entwicklung

Keine Build-Schritte. Mit Python 3 im Projektordner `python3 -m http.server 3000` starten und [localhost öffnen](http://localhost:3000). Ein lokaler HTTP-Server lädt die ES-Module. Für Online-Partien außerhalb von localhost ist HTTPS erforderlich.

- `js/world.js` enthält die Karten, Trefferzonen und Mauerpläne. `js/terrain.js` verwaltet das zerstörbare Gelände und die Kollisionen.
- `js/game.js` berechnet Ballistik, Zugregeln, Handel und CPU.
- `js/economy.js`, `js/market.js` und `js/budget.js` regeln Bevölkerung, Weltmarkt und Haushaltsvorschau.
- `js/art.js`, `js/scene.js` und `js/effects.js` zeichnen und vertonen die Partie.
- `js/main.js` und `js/ui.js` steuern Eingaben, Menüs und Animation.
- `js/network.js` verwaltet Lobby, Nachrichten und Wiederverbindung.

Tests mit Node.js 20 oder höher über `npm test` starten. Für GitHub Pages den Branch mit den statischen Dateien und den Ordner `/(root)` auswählen. Alle Pfade sind relativ.

## Eingebundene Ressourcen

[Barlow](assets/barlow-OFL.txt) und [Jersey 10](assets/jersey-OFL.txt) stehen unter der SIL Open Font License. [MQTT.js 5.14.1](assets/mqtt-LICENSE.md) steht unter der MIT-Lizenz.

Die drei Klangeffekte für Abschuss, Steintreffer und Lagerexplosion wurden mit Sound erzeugt und für die Wiedergabe im Browser abgemischt.

### Diese Veröffentlichung aktualisieren

In diesem Repository ist Pages für den Branch `gh-pages` aktiviert. Nach lokalen Tests die Änderungen auf `main` committen und mit `git push origin main main:gh-pages` beide Branches aktualisieren. Nur ein Push auf `main` löst hier keine Veröffentlichung aus.
