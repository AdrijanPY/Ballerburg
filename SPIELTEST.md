# Ballerburg im Spieltest

## Was sich im Spiel ändert

Beide Burgen starten im Standardspiel mit 200 Gold. Bei 45° und 6 kg Pulver über dem windstillen Nordfjord legt die Vollkugel aus dem Langrohr bis zur Rückkehr auf Mündungshöhe 3,7 % weniger Strecke zurück. Der Schadensbonus bleibt bei 12 %.

Die CPU schätzt die Flugbahn und beobachtet ihre bisherigen Treffer. Das rote Wappen öffnet ihren Haushalt samt Einkäufen. Bei 15 % Steuern wächst eine unbeschädigte Startburg in Classic von 200 auf 205 Einwohner und nimmt nach Unterhalt 15 Gold ein. Ein Treffer auf eine Kanone kann Steine unter der Lafette lösen. Die Clusterbombe verteilt ihre Wirkung auf mehrere Ziele und kostet zum Grundpreis 31 Gold.

## Zielgenauigkeit der CPU

Pro Stufe wurden 120 Partien auf sechs Karten mit jeweils bis zu zwölf CPU-Zügen simuliert. Die Gegenseite setzt aus. Als Burgtreffer zählt ein Schuss, wenn mindestens ein Projektil direkt die gegnerische Burg oder eines ihrer Ziele berührt. Eine Clusterbombe kann mehrere verschiedene Ziele treffen.

| Stufe | Schüsse | Burgtreffer | Anteil | Pulverkammer | Munitionslager | König |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Leicht | 1.438 | 646 | 44,9 % | 3 | 13 | 2 |
| Normal | 1.439 | 807 | 56,1 % | 8 | 22 | 1 |
| Schwer | 1.428 | 1.084 | 75,9 % | 15 | 47 | 13 |

Diese Zahlen gelten für den Beginn eines Duells gegen eine passive Burg. Sie sind keine Gewinnquoten gegen Menschen.

## Dauer und Siegbedingungen

Pro Vorlage spielten zwei CPUs auf Normal 15 Duelle je Karte. Die Startseite wechselte. Nach 200 Einzelzügen endete die Messung. Im Spiel gibt es diese Zeitgrenze nicht. Die Dauer ist der Median der beendeten Duelle.

| Vorlage | Partien | Blau gewinnt | Rot gewinnt | Nach 100 Runden offen | Dauer in Runden |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bedächtig | 90 | 35 | 27 | 28 | 50,5 |
| Standard | 90 | 42 | 41 | 7 | 39 |
| Schnell | 90 | 39 | 50 | 1 | 25 |

Alle beendeten Duelle dieser Serie entschied ein direkter Königstreffer. Die CPUs konnten ihre Versorgung aufrechterhalten. Wirtschaftliche Niederlagen wurden gesondert mit leeren Lagern, Schulden und Abwanderung ausgelöst. Lange Belagerungen sind vor allem in der Vorlage Bedächtig weiterhin möglich.

## Wirtschaft und späte Erholung

- Bei 20 % Steuern blieb die Stimmung bei 75 % und die Stadt gewann zwei Einwohner je Zug. Bei 24 % kam nur einer hinzu. Bei 25 % stoppte der Zuzug nach zwei Abrechnungen. Bei 28 % wanderten ab der fünften Abrechnung Einwohner ab. Nach zehn Abrechnungen hatte die Stadt 189 Einwohner und 56 % Zufriedenheit.
- Bei gleichbleibenden 15 % Steuern und ohne Schäden wuchs die Bevölkerung nach 19 Abrechnungen von 200 auf 312. Die Standardgrenze liegt bei 360.
- Im Krisentest führten 19 Abrechnungen mit 40 % Steuern zu 97 Einwohnern und 40 % Zufriedenheit. Bei anschließenden 15 % Steuern stiegen die Werte nach einer Abrechnung auf 99 und 70 %, nach fünf auf 120 und 93 %. Die Vorschau und die echten Abrechnungen stimmten überein.
- Die Goldmine erwirtschaftet bei voller Belegschaft 16 Gold je Stufe nach Unterhalt. Die Pulvermühle liefert 9 kg für 3 Gold Unterhalt. In einem Dauerbeschuss mit teuren Brechern konnte jede Investition zusätzliche Schüsse finanzieren. Zusammen ermöglichten sie mehr Schüsse als jede für sich.
- Beim Nachschub zählen auch bezahlbare Ersatzkäufe. Vor der vierten Abrechnung ohne finanzierbaren Schuss erscheint die letzte Warnung.

## Treffer und Abschlussstatistik

- Bei einem direkten Treffer auf Geschütz 3 wurden 50 verlorene TP, 50 verbleibende TP und fünf zerstörte Steine angezeigt.
- Vier Teiltreffer einer Clusterbombe auf zwei Geschütze ergaben einen erfolgreichen Schuss. Das Ersetzen eines zerstörten Geschützes setzte die Statistik des Angreifers nicht zurück.
- Der Königstreffer zählte zur Statistik, ohne eine weitere Abrechnung auszulösen. Bei einer wirtschaftlichen Niederlage zählte die letzte Abrechnung mit.
- Die Ergebnisse der 270 simulierten Duelle blieben nach Einführung der Statistik unverändert.

## Technik und Grenzen

Mit Node.js ab Version 20 im Projektverzeichnis ausführen.

- `npm test` prüft 68 Fälle. Dazu gehören Steuerwechsel, Marktpreise, KI-Budget, Königseigenschaften, Flugphysik, Windfahnen, Geschützreparaturen, Lagerexplosionen, Gelände, Cluster und die Synchronisierung der Spielregeln. Bei Windstille und ohne Reparaturen erreichten wiederholte Vollkugeln den König von beiden Seiten auf allen sechs Karten innerhalb von acht Schüssen.
- `npm run playtest` wiederholt mit festen Zufallswerten die beiden Tabellen und prüft zusätzlich 400 individuelle Partien mit bis zu 26 Einzelzügen. Bei 8.317 Zügen und 7.743 Schüssen blieben Aktionen, Vorräte und Bevölkerungswerte gültig.
- Separater Chromium-Test mit Desktop und emuliertem Touchgerät über einen öffentlichen MQTT-Broker. Geprüft wurden Lobby-Beitritt, Host-Regeln, Clusterflug und gemeinsamer Spielstand, Marktpreise, Zugwechsel, Nachschubwarnungen und der CPU-Haushalt. Die Darstellung wurde mit normalen und reduzierten Animationen geprüft.

Automatisierte Duelle messen Treffer, Kosten und Spieldauer. Das Spielgefühl für zwei Menschen und die Verbindung über ein echtes Mobilfunknetz bleiben im Praxistest zu beurteilen.
