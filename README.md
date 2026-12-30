# Ballerburg

Ein eigenständiges rundenbasiertes Burgduell in 2D. Das Spiel läuft als statische Website auf GitHub Pages. Die Grafiken werden aus Pixelmustern, geometrischen Formen und prozedural gezeichneten Landschaften auf einem HTML-Canvas erzeugt.

[Im Browser spielen](https://adrijanpy.github.io/Ballerburg/)

## Erste Partie

1. Im Startmenü Gegner, Karte und Spielmodus wählen. **Spiel starten** beginnt mit den gewählten Regeln. Über die Schaltfläche oben in der Mitte öffnest du das Menü erneut.
2. Eine der vier Kanonen antippen und die Munition wählen. Winkel und Pulver entweder mit den Reglern einstellen oder im Tal ziehen. Mit **Feuer!** endet der Zug.
3. Beobachte, wie weit der Wind die Kugel trägt, und korrigiere beim nächsten Schuss. Ziel ist der gegnerische König unten in der Burg. Der Prozentwert misst die Mauerstärke.
4. Unter **Markt** lassen sich Geschütze austauschen, beschädigte Waffen reparieren, Vorräte auffüllen und Windfahnen ersetzen. Unter **Bauen** setzt ein Tipp auf ein gelbes Feld einen Ziegel. Mit **Zug aussetzen** sparst du Pulver und Munition. Steuern und Unterhalt laufen weiter.

Auf dem Handy lassen sich im Hochformat die beiden Burgen vergrößern. Das Querformat zeigt die ganze Karte. Am Computer ändern die Pfeiltasten Winkel und Ladung, die Leertaste feuert.

### Treffer und Statistik

Nach einem Einschlag siehst du den Schaden und die verbleibenden Trefferpunkte (TP) eines getroffenen Geschützes. Der Balken unter einer beschädigten Kanone bleibt bis zur Reparatur oder Zerstörung sichtbar. Bei einer Clusterbombe fasst das Spiel die Teiltreffer zusammen. Auch mit reduzierten Animationen bleibt die Meldung lesbar.

Nach dem letzten Zug vergleicht die Statistik beide Burgen. Für die Trefferquote zählt jeder abgefeuerte Schuss einmal. Mindestens ein Projektil muss die gegnerische Burg direkt getroffen oder durchschlagen haben. Eine Clusterbombe mit mehreren Treffern zählt daher als ein erfolgreicher Schuss. Ohne Schüsse steht ein Strich in der Tabelle.

Die Ausgaben umfassen alle Einkäufe und den Unterhalt. Die Einwohnerkurven zeigen den Startwert und die Bevölkerung nach jeder eigenen Abrechnung. Über **Spielfeld** kehrst du zur letzten Ansicht zurück. **Statistik** öffnet die Auswertung erneut. Eine neue Partie beginnt mit einer leeren Statistik.

### Gegen die CPU

Die CPU schätzt die Reichweite, beobachtet ihre Einschläge und korrigiert Winkel und Ladung. Sie berechnet keine Probeschüsse. Ohne Windfahne kennt sie den Windwert nicht. Die drei Stufen unterscheiden sich in der Streuung, der Windkorrektur und der Planung von Käufen und Reparaturen.

Tippe im CPU-Spiel auf das **rote Wappen**. Dort siehst du die Kasse der CPU, ihre Einwohner, Zufriedenheit, Vorräte, Steuerbilanz und die Ausgaben im letzten Zug. Beide Seiten zahlen nach denselben Marktregeln und können an Schulden, Abwanderung oder Nachschubmangel scheitern.

## Eigene Partien

Öffne vor dem Start **Spielregeln anpassen**. Wähle eine Vorlage und ändere Zahlen per Regler oder Eingabefeld. Mit **Übernehmen** kehrst du zum Startmenü zurück. Die letzte individuelle Vorlage bleibt unter **Meine** im selben Browser verfügbar, sofern der lokale Speicher aktiviert ist. **Standardwerte** setzt die Auswahl zurück.

- **Bedächtig** startet mit weniger Vorräten, stabileren Mauern und Geschützen, die drei direkte Treffer benötigen.
- **Standard** startet mit 145 Gold und zwei Volltreffern pro Geschütz. Ein Brecher genügt.
- **Schnell** bietet reichlich Vorräte, 25 % mehr Explosionsradius, Brecher für acht Mauersteine und Geschütze, die bei einem Volltreffer ausfallen.

Das Flugtempo bleibt in allen Vorlagen gleich. Die Regeln gelten für beide Seiten und stehen für CPU, lokales Duell und Online-Partien zur Verfügung. Unter **Einstellungen → Spielregeln** lassen sich die Werte der laufenden Partie nachlesen. Online legt der Host sie beim Erstellen der Lobby fest.

Die zehn Kategorien umfassen Startwerte, Bewaffnung, Zerstörung, Kugelwirkung, Wind und Flugphysik, Bevölkerung, Wirtschaft, Weltmarkt, Baupreise und Siegbedingungen. Anpassungen der Einwohnerzahl berücksichtigen automatisch die Bevölkerungsgrenze und die Schwelle zur Aufgabe. Einige extreme Kombinationen können absichtlich sehr schwere oder unentscheidbare Partien ergeben.

## Online zu zweit

Beide öffnen dieselbe Spielversion. Eine Person wählt oben **Online**, legt die Regeln fest und erstellt eine Lobby. Die zweite wählt **Online → Mit Code beitreten**. Den achtstelligen Code nur privat weitergeben. Beide wählen denselben Dienst. Im Königsduell bestimmt jeder seine eigene Figur.

GitHub Pages stellt die Dateien bereit. Für die Online-Partie übertragen öffentliche MQTT-Broker die Züge über WebSockets. EMQX ist voreingestellt, HiveMQ kann bei Verbindungsproblemen von beiden in einer neuen Lobby ausgewählt werden. Es sind kein Konto, keine Portfreigabe und keine direkte Verbindung zwischen den Endgeräten erforderlich. Bei mobilen Daten können Kosten des eigenen Tarifs anfallen.

- [EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker) nutzt `wss://broker.emqx.io:8084/mqtt`.
- [HiveMQ](https://www.hivemq.com/mqtt/public-mqtt-broker/) nutzt `wss://broker.hivemq.com:8884/mqtt`.
- Die Browser verschlüsseln die Nachrichten mit AES-GCM über Web Crypto. Der Schlüssel wird vom zufälligen Lobby-Code abgeleitet. Ein kurzer Code eignet sich für private Freundschaftsspiele. Wer den Code kennt, kann die Partie mitlesen oder stören. Der Dienst sieht Verbindungsdaten wie IP-Adressen und Zeitpunkt der Nachrichten.
- Die Dienste sind kostenlos und ohne Verfügbarkeitsgarantie. Einzelne Netze sperren die WebSocket-Ports. Die Browser bestätigen nummerierte Spielaktionen und übertragen fehlende Nachrichten nach kurzen Unterbrechungen erneut. Beide Tabs geöffnet lassen. Neuladen oder Schließen beendet die Sitzung. Es gibt keinen dauerhaften Spielstand auf einem Server.
- CPU und lokaler Zweispielermodus nutzen keine Broker. Schriften und Bibliotheken sind im Projekt enthalten.

## Standardregeln und Simulation

In Classic starten beide Burgen mit je 145 Gold, 200 Einwohnern, 75 % Zufriedenheit, 46 kg Pulver, vier Vollkugeln, einer Sprengkugel und acht Ziegeln. Im Königsduell haben Konrad, Aurelia, Ragnar, Elara und Baldur je einen Vorteil und einen Nachteil. Ragnar tauscht die Sprengkugel gegen eine weitere Vollkugel.

### Wirtschaft und Sieg

Tippe auf das Einwohner-Symbol oder öffne **Markt → Wirtschaft**. Der Steuersatz von 0 bis 50 % gilt für deine nächste Abrechnung. Du siehst sofort den Überschuss nach Unterhalt und die voraussichtliche Entwicklung über fünf Züge unter gleichbleibenden Bedingungen. Hohe Steuern bringen kurzfristig Gold. Wenn die Zufriedenheit unter 60 % fällt, wandern Menschen ab. Ab 70 % ziehen neue Einwohner zu. Mit weniger Einwohnern gehen auch die Steuereinnahmen zurück.

Ab deinem zweiten Zug werden Steuern, Erträge und Unterhalt zu Beginn jedes eigenen Zuges abgerechnet. Die Burg kostet 18 Gold. Je zehn volle Einwohner über 200 kosten ein weiteres Gold. Die Stadt wächst bis auf 360 Einwohner.

Für die erste Abrechnung in Classic ohne Käufe, Schulden oder Schäden gelten diese Werte.

| Steuersatz | Steuern | Bilanz | Zufriedenheit danach | Zuzug |
| --- | ---: | ---: | ---: | ---: |
| 10 % | 22 | +4 | 86 % | +5 |
| 15 % | 33 | +15 | 85 % | +5 |
| 19 % | 42 | +24 | 77 % | +3 |
| 20 % | 44 | +26 | 75 % | +2 |
| 24 % | 53 | +35 | 73 % | +1 |
| 25 % | 55 | +37 | 72 % | +1 |
| 28 % | 62 | +44 | 69 % | 0 |
| 30 % | 66 | +48 | 68 % | 0 |

Bei 20 % bleibt die anfängliche Stimmung stabil. Unter 20 % ziehen mehr Menschen zu, bei 21 bis 24 % höchstens einer je Zug. Über 20 % fällt der Stimmungsverlust durch Steuern um 18 % stärker aus als zuvor. Ab 25 % sinkt die Zufriedenheit spürbar. Bei dauerhaft 28 % Steuern beginnt ohne weitere Einflüsse mit der fünften Abrechnung die Abwanderung. Ein kurzer Steueraufschlag kann einen wichtigen Kauf finanzieren. Bei 15 % erholt sich die Stadt auch spät im Spiel.

Bei mindestens 200 Einwohnern gelten pro Ausbaustufe folgende Werte.

| Betrieb | Ertrag | Unterhalt |
| --- | --- | --- |
| Goldmine | 20 Gold | 4 Gold |
| Pulvermühle | 9 kg Pulver | 3 Gold |
| Steinbruch | 2 Ziegel | 3 Gold |

Eine Goldmine erwirtschaftet bei voller Belegschaft nach Unterhalt 16 Gold pro Stufe und eigenem Zug. Unter 200 Einwohnern sinkt die Produktion. Ohne Pulvermühle gibt es kein kostenloses Pulver. Ein Stadtfest hebt die Zufriedenheit einmal pro Zug um bis zu 12 Punkte. Schulden und der Verlust von Geschützen oder Lagern belasten die Stimmung.

Beide Burgen beeinflussen den Weltmarkt in ihrer Partie. Die Preise bleiben jeweils drei volle Runden fest. Käufe und Verbrauch erhöhen die Nachfrage. Bauarbeiten und Waffenkäufe beeinflussen zusätzlich verwandte Warengruppen. Wenig gefragte Waren werden billiger. Alte Preisbewegungen wirken abgeschwächt nach. Die Preisgrenzen liegen bei 72 und 158 % des Grundpreises, vor persönlichen Rabatten. Der Pfeil zeigt die Richtung seit der letzten Preisänderung und die Prozentzahl die Abweichung vom Grundpreis.

Ein direkter Treffer auf den König entscheidet die Partie. Auch wirtschaftlich kann eine Burg zu Beginn ihres Zuges verlieren.

- Die Schulden erreichen mindestens 60 Gold.
- Es bleiben höchstens 50 Einwohner.
- Zu Beginn von vier eigenen Zügen in Folge ist kein Schuss finanzierbar. Die Warnung zeigt das fehlende Gold und den Countdown. Vor der Niederlage erscheint **Letzte Chance**. Freiwilliges Aussetzen zählt nur dann, wenn tatsächlich kein Schuss bezahlbar ist. Dabei werden vorhandene Geschütze, Pulver und Kugeln sowie die günstigsten bezahlbaren Ersatzkäufe berücksichtigt.

### Schießen und Karten

| Geschütz | Winkel | Stärke |
| --- | --- | --- |
| Feldkanone | 5–80° | 15 % weniger Pulververbrauch, auf volle kg aufgerundet |
| Mörser | 38–85° | Hohe Flugbahnen und 15 % mehr Explosionsradius |
| Langrohr | 5–57° | Höchste Mündungsgeschwindigkeit und 12 % mehr Schaden |

Alle drei Geschütze können Vollkugeln, Sprengkugeln und Brecher abfeuern. **Vollkugeln** schlagen Löcher ins Mauerwerk, **Sprengkugeln** reißen breitere Lücken. Der **Brecher** durchschlägt bis zu fünf Mauersteine und zerstört ein Geschütz mit einem direkten Treffer. Sonst genügen zwei direkte Treffer mit ganzen Kugeln, auch gemischt. Eine Reparatur stellt die volle Haltbarkeit wieder her. Treffer auf ein Geschütz können die Mauer darunter aufbrechen.

Die **Clusterbombe** kostet zum Grundpreis 31 Gold und lässt sich nur mit einem **Mörser** verschießen. Wählst du eine vorhandene Clusterbombe aus, wechselt das Spiel zum einsatzbereiten Mörser. Fehlt dieser, öffnet sich der Geschützmarkt. Ohne Mörser zählen Clusterbomben beim Nachschub nur dann als nutzbar, wenn du einen Mörser bezahlen kannst. Beim Sinkflug vor der gegnerischen Burg teilt sie sich in vier schwächere Kugeln. Wind und Luftwiderstand wirken auf jede einzeln. Eine spätere Teilkugel kann eine gerade geschlagene Lücke nutzen. Trifft die Bombe vorher einen Berg, bleibt sie ganz. Für eigene Spiele lassen sich drei oder vier Teilkugeln, Streuung und Abstand zur Burg wählen.

Die Windangabe verschwindet, wenn die eigene Fahne zerstört wird. Pulver und Munition haben getrennte Trefferzonen und explodieren abhängig vom Vorrat. Zum Sieg durch Königstreffer muss ein Projektil den König direkt treffen. Eine Explosion in der Nähe reicht nicht.

Zwischen den Burgen gibt der Fels leichter nach als Mauerwerk. Jeder Geländetreffer hinterlässt für den Rest der Partie einen Krater. Sprengkugeln reißen breite Löcher, Brecher graben sich in Schussrichtung in den Hang. Abgetrennte Felsspitzen brechen weg. Ein neuer Durchgang ist für beide Seiten nutzbar. Die Fundamente unter den Burgen bleiben stabil.

Der Nordfjord ist offen. Das Sonnental hat einen mittleren Höhenzug. Glutgrat, Zwillingspass, Feuerkessel und Frostzahn erfordern steile Schüsse über hohe Gipfel. Die Flugbahn ist vor dem Abschuss unsichtbar. Bei hohen Würfen folgt die Kamera der Kugel. In den Einstellungen lassen sich Kamerabewegungen und Partikel mit der reduzierten Animation ausschalten.

Die Simulation rechnet mit festen Zeitschritten von 1/120 Sekunde und berücksichtigt Schwerkraft, geschwindigkeitsabhängigen Luftwiderstand, Wind, Höhe, Projektile und die Besonderheiten der sechs Karten. Die Ladung ist ein spielerisch abgestimmtes Energiemodell. Das Modell bildet keine reale Verbrennung oder Materialfestigkeit ab.

## Entwicklung

Keine Build-Schritte. Mit Python 3 im Projektordner `python3 -m http.server 3000` starten und [localhost öffnen](http://localhost:3000). Ein lokaler HTTP-Server lädt die ES-Module. Für Online-Partien außerhalb von localhost ist HTTPS erforderlich.

- `js/world.js` enthält die Karten, Trefferzonen und Mauerpläne. `js/terrain.js` verwaltet das zerstörbare Gelände und die Kollisionen.
- `js/rules.js` definiert Vorgaben, Grenzen und Vorlagen für alle Spielmodi. `js/custom.js` zeigt die Optionen und Kartenvorschauen an.
- `js/game.js` berechnet Ballistik, Zugregeln und Handel. In `js/bot.js` plant die CPU ihren Zug.
- `js/economy.js`, `js/market.js` und `js/budget.js` regeln Bevölkerung, Weltmarkt und Haushaltsvorschau.
- `js/art.js`, `js/scene.js` und `js/effects.js` zeichnen und vertonen die Partie.
- `js/stats.js` zählt Treffer und Ausgaben. `js/feedback.js` und `js/results.js` bereiten Schadensmeldungen und den Vergleich beider Burgen auf.
- `js/main.js` und `js/ui.js` steuern Eingaben, Menüs und Animation.
- `js/network.js` verwaltet Lobby, Nachrichten und Wiederverbindung.

Tests mit Node.js 20 oder höher über `npm test` starten. `npm run playtest` wiederholt die Zieltests, CPU-Duelle und Partien mit zufälligen Regeln aus dem [Spieltestbericht](SPIELTEST.md). Für GitHub Pages den Branch mit den statischen Dateien und den Ordner `/(root)` auswählen. Alle Pfade sind relativ.

## Eingebundene Ressourcen

[Barlow](assets/barlow-OFL.txt) und [Jersey 10](assets/jersey-OFL.txt) stehen unter der SIL Open Font License. [MQTT.js 5.14.1](assets/mqtt-LICENSE.md) steht unter der MIT-Lizenz.

Die drei Klangeffekte für Abschuss, Steintreffer und Lagerexplosion wurden mit Sound erzeugt und für die Wiedergabe im Browser abgemischt.

### Diese Veröffentlichung aktualisieren

In diesem Repository ist Pages für den Branch `gh-pages` aktiviert. Nach lokalen Tests die Änderungen auf `main` committen und mit `git push origin main main:gh-pages` beide Branches aktualisieren. Nur ein Push auf `main` löst hier keine Veröffentlichung aus.
