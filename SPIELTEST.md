# Ballerburg im Spieltest

## Was sich im Spiel ändert

Beide Burgen starten im Standardspiel mit 145 Gold. Bei 45° und 6 kg Pulver über dem windstillen Nordfjord sinkt die Reichweite einer Vollkugel bis zur Rückkehr auf Mündungshöhe beim Langrohr von 401,6 auf 389,3 Pixel und beim Mörser von 398,5 auf 365,1 Pixel. Das entspricht rund 3 % und 8,4 %. Der Grundschaden aller drei Geschütze sinkt um 2 %. Die Regeln für direkte Geschütztreffer bleiben bestehen.

Die CPU schätzt die Flugbahn und beobachtet ihre bisherigen Treffer. Das rote Wappen öffnet ihren Haushalt samt Einkäufen. Bei 15 % Steuern wächst eine unbeschädigte Startburg in Classic von 200 auf 205 Einwohner und nimmt nach Unterhalt 15 Gold ein. Ein Treffer auf eine Kanone kann Steine unter der Lafette lösen. Nur der Mörser verschießt Clusterbomben. Die Clusterbombe verteilt ihre Wirkung auf mehrere Ziele und kostet zum Grundpreis 31 Gold.

## Zielgenauigkeit der CPU

Pro Stufe wurden 120 Partien auf sechs Karten mit jeweils bis zu zwölf CPU-Zügen simuliert. Die Gegenseite setzt aus. Als Burgtreffer zählt ein Schuss, wenn mindestens ein Projektil direkt die gegnerische Burg oder eines ihrer Ziele berührt. Eine Clusterbombe kann mehrere verschiedene Ziele treffen.

| Stufe | Schüsse | Burgtreffer | Anteil | Pulverkammer | Munitionslager | König |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Leicht | 1.435 | 672 | 46,8 % | 6 | 14 | 1 |
| Normal | 1.426 | 814 | 57,1 % | 10 | 22 | 4 |
| Schwer | 1.413 | 1.076 | 76,2 % | 14 | 33 | 9 |

Diese Zahlen gelten für den Beginn eines Duells gegen eine passive Burg. Sie sind keine Gewinnquoten gegen Menschen.

## Dauer und Siegbedingungen

Pro Vorlage spielten zwei CPUs auf Normal 15 Duelle je Karte. Die Startseite wechselte. Nach 200 Einzelzügen endete die Messung. Im Spiel gibt es diese Zeitgrenze nicht. Die Dauer ist der Median der beendeten Duelle.

| Vorlage | Partien | Blau gewinnt | Rot gewinnt | Nach 100 Runden offen | Dauer in Runden |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bedächtig | 90 | 37 | 34 | 19 | 61 |
| Standard | 90 | 52 | 36 | 2 | 35,5 |
| Schnell | 90 | 50 | 40 | 0 | 26,5 |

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
- Ohne einsatzbereiten Mörser prüft die Nachschubwarnung die Kosten für einen Mörser oder andere Munition. Die CPU prüft dieselben Kombinationen.

## Technik und Grenzen

Mit Node.js ab Version 20 im Projektverzeichnis ausführen.

- `npm test` prüft 72 Fälle. Dazu gehören Steuerwechsel, Marktpreise, KI-Budget, Königseigenschaften, Flugphysik, Windfahnen, Geschützreparaturen, Lagerexplosionen, Gelände, Cluster und die Synchronisierung der Spielregeln. Bei Windstille und ohne Reparaturen erreichten wiederholte Vollkugeln den König von beiden Seiten auf allen sechs Karten innerhalb von acht Schüssen.
- `npm run playtest` wiederholt mit festen Zufallswerten die beiden Tabellen und prüft zusätzlich 400 individuelle Partien mit bis zu 26 Einzelzügen. Bei 8.199 Zügen und 7.542 Schüssen blieben Aktionen, Vorräte und Bevölkerungswerte gültig.
- Separater Chromium-Test mit Desktop und emuliertem Touchgerät über einen öffentlichen MQTT-Broker. Geprüft wurden Lobby-Beitritt, Host-Regeln, Clusterflug und gemeinsamer Spielstand, Marktpreise, Zugwechsel, Nachschubwarnungen und der CPU-Haushalt. Die Darstellung wurde mit normalen und reduzierten Animationen geprüft.

Automatisierte Duelle messen Treffer, Kosten und Spieldauer. Das Spielgefühl für zwei Menschen und die Verbindung über ein echtes Mobilfunknetz bleiben im Praxistest zu beurteilen.
