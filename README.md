# Wo sind die Bienen hin? 🐝

Datastory im Modul Interaktive Medien 3 (HS26, FHGR)

**Website:** https://im3.zifaheca.myhostpoint.ch/IM3_Semesterprojekt/
**JSON-Endpunkt:** https://im3.zifaheca.myhostpoint.ch/IM3_Semesterprojekt/unload.php
**Repository:** https://github.com/hannakapalle/IM3_DataStory_Semesterprojekt

## Kurzbeschreibung

1994 gab es in der Schweiz fast 270'000 Bienenvölker, 2012 nur noch rund
160'000. Unsere Datastory zeigt, wie sich der Bestand von 1994 bis 2024
entwickelt hat, und fragt, ob das Wetter etwas damit zu tun hat. Dazu
verbinden wir die Bienenzahlen der FAO mit Klimadaten von MeteoSchweiz:
Niederschlag, Sonnenschein, Temperatur und Neuschnee. Das Ergebnis: Kein
Wetterwert erklärt den Rückgang. Am ehesten passt die Temperatur zur Erholung
seit 2013, doch das ist ein Zusammenhang und kein Beweis.

## Team

| Name | Rolle |
| --- | --- |
| ✏️ Hanna Kapalle | Frontend |
| ✏️ … | Frontend |
| ✏️ … | Backend |
| ✏️ … | Backend |

## Screenshots

| Desktop | Mobile |
| --- | --- |
| ![Einführung, Desktop](docs/desktop-start.png) | ![Einführung, Mobile](docs/mobile-start.png) |
| ![Kapitel 1 Bestand, Desktop](docs/desktop-bestand.png) | ![Kapitel 1 Bestand, Mobile](docs/mobile-bestand.png) |
| ![Kapitel 3 Wetter, Desktop](docs/desktop-wetter.png) | ![Kapitel 3 Wetter, Mobile](docs/mobile-wetter.png) |
| ![Kapitel 4 Fazit, Desktop](docs/desktop-fazit.png) | ![Kapitel 4 Fazit, Mobile](docs/mobile-fazit.png) |

### Marktstand

✏️ Foto vom Marktstand als `docs/marktstand.jpg` speichern, dann erscheint es hier:

![Unser Marktstand](docs/marktstand.jpg)

## Die Story

| Kapitel | Frage | Darstellung |
| --- | --- | --- |
| Einführung | Worum geht es? | Kennzahlen, Fahrplan der Story |
| 1 Bestand | Wie hat sich der Bestand entwickelt? | Bienenwabe mit Zeitreise, Flächendiagramm, Balken «Veränderung zum Vorjahr», Filter nach Phase |
| 2 Warum wichtig | Warum sind Bienen wichtig? | Interaktives «Frühstück ohne Bienen» |
| 3 Wetter | Liegt es am Wetter? | Ein Diagramm: Bienenbestand als Balken, darüber wählbar Regen, Sonne, Temperatur oder Schnee als Linie, mit Urteil «auf einen Blick» |
| 4 Fazit | Welchen Einfluss hat das Wetter wirklich? | Wetter-Zeugnis mit Zusammenhangswerten; ein Klick wählt den Wert im Wetter-Diagramm |

Die Analysetexte unter den Diagrammen sind nicht von Hand geschrieben:
`js/kapitel-*.js` berechnet die Zahlen aus den Daten. So stimmen die Texte
immer mit den Diagrammen überein.

**Was die Daten nicht sagen:** Gezählt werden Bienenvölker, keine einzelnen
Bienen und keine Wildbienen. Die Klimawerte sind Durchschnitte mehrerer
Messstationen. Ein Zusammenhang beweist keine Ursache, und wichtige Faktoren
wie Varroamilbe, Pestizide oder die Zahl der Imkerinnen und Imker fehlen in
unseren Daten.

## Datenquellen

| Daten | Quelle | Datei |
| --- | --- | --- |
| Bienenvölker Schweiz 1994–2024 | [FAOSTAT, Crops and livestock products (QCL)](https://www.fao.org/faostat/en/#data/QCL), Element «Stocks», Item «Bees» | `etl/data/bienendaten.csv` |
| Klimadaten 1994–2024 | MeteoSchweiz, veröffentlicht vom Bundesamt für Statistik, Tabelle T 02.03.03.02 (homogenisierte Daten) ✏️ Link ergänzen | `etl/data/klimadaten.csv` |

## Datenfluss

```text
CSV-Dateien → extract.php → transform.php → load.php → MySQL (bienenjahre)
            → unload.php (JSON) → js/main.js → Chart.js → index.html
```

| Datei | Aufgabe | Team |
| --- | --- | --- |
| `etl/extract.php` | liest beide CSV-Dateien mit `fgetcsv` | Backend |
| `etl/transform.php` | räumt auf, berechnet Veränderung zum Vorjahr und Phase | Backend |
| `etl/schema.sql` | Tabelle `bienenjahre`, einmal in phpMyAdmin ausführen | Backend |
| `etl/load.php` | schreibt die 31 Jahre per PDO in die Datenbank | Backend |
| `config.template.php` | Vorlage für die Zugangsdaten (`config.php` ist nicht im Repo) | beide |
| `unload.php` | JSON-Endpunkt: liest per PDO, Filter `?year=` und `?phase=` | Frontend |
| `data/bienenjahre.json` | Musterdaten und Fallback, gleiche Form wie `unload.php` | beide |
| `index.html` | Aufbau der Seite, Texte, leere Plätze für Zahlen und Diagramme | Frontend |
| `style.css` | Gestaltung und Handy-Ansicht | Frontend |
| `js/main.js` | Einstieg: lädt die Daten und startet alle Kapitel | Frontend |
| `js/daten.js` | `fetch` auf `unload.php`, sonst Musterdaten | Frontend |
| `js/hilfen.js` | Zahlenformat, Rechnen, Farben, Textkästen | Frontend |
| `js/diagramm.js` | Chart.js-Einstellungen und drei eigene Plugins | Frontend |
| `js/kapitel-bestand.js` | Kennzahlen, Wabe, Zeitreise, Diagramme Kapitel 1 | Frontend |
| `js/kapitel-fruehstueck.js` | Kapitel 2 | Frontend |
| `js/faktoren.js` | die vier Wetterwerte (Feld, Farbe, Einheit) an einem Ort | Frontend |
| `js/kapitel-wetter.js` | Kapitel 3: Diagramm mit Wetter-Auswahl und Analysen | Frontend |
| `js/kapitel-fazit.js` | Kapitel 4: Wetter-Zeugnis | Frontend |
| `js/animationen.js` | Bienenschwarm, Regen- und Schnee-Effekt, Navigation | Frontend |

**Interaktion nach dem Muster aus dem Unterricht:** Der Phasen-Filter in
Kapitel 1 fragt den Server neu an (`unload.php?phase=erholung` wird dort zu
`WHERE`). Die Umschaltung Bestand/Veränderung, die Zeitreise und die Auswahl
des Wetterwerts in Kapitel 3 nutzen Daten, die schon geladen sind. Die Diagramme werden einmal erzeugt und danach nur mit
`chart.update()` aktualisiert.

## Datenvertrag

Ein Datensatz ist ein Jahr. `unload.php` und `data/bienenjahre.json` liefern
eine Liste solcher Objekte, sortiert nach Jahr:

```json
{
  "jahr": 1995,
  "bienenvoelker": 269180,
  "veraenderung_abs": -758,
  "veraenderung_prozent": -0.28,
  "phase": "Rückgang",
  "niederschlag_mm": 1331.75,
  "sonnenscheindauer_h": 1715.24,
  "temperatur_c": 8.13,
  "neuschnee_cm": 256.95
}
```

| Feld | Typ | Bedeutung | Darf fehlen? |
| --- | --- | --- | --- |
| `jahr` | Number | Erfassungsjahr | nein |
| `bienenvoelker` | Number | Bienenvölker in der Schweiz | nein |
| `veraenderung_abs` | Number | Veränderung zum Vorjahr in Völkern | ja, dann `null` (1994) |
| `veraenderung_prozent` | Number | Veränderung zum Vorjahr in % | ja, dann `null` (1994) |
| `phase` | String | `"Rückgang"` bis zum Tiefpunkt 2012, danach `"Erholung"` | nein |
| `niederschlag_mm` | Number | Jahresniederschlag in mm | nein |
| `sonnenscheindauer_h` | Number | Sonnenstunden pro Jahr | ja, dann `null` |
| `temperatur_c` | Number | mittlere Jahrestemperatur in °C | ja, dann `null` |
| `neuschnee_cm` | Number | Neuschnee pro Jahr in cm | ja, dann `null` |

| Aufruf | Ergebnis |
| --- | --- |
| `unload.php` | alle Jahre |
| `unload.php?year=1994` | nur dieses Jahr |
| `unload.php?phase=rueckgang` | nur die Jahre im Rückgang (`rückgang` geht auch) |
| `unload.php?phase=erholung` | nur die Jahre der Erholung |

## Einrichten

1. `config.template.php` kopieren zu `config.php` und die Zugangsdaten aus dem
   Hostpoint Control Panel eintragen.
2. In phpMyAdmin den Inhalt von `etl/schema.sql` ausführen.
3. `…/etl/load.php` im Browser aufrufen. Es müssen 31 Zeilen geschrieben werden.
4. `…/unload.php` zeigt das JSON, `…/` die Story. Unten auf der Seite steht
   «Live aus unserer Datenbank».

Antwortet die Datenbank nicht, zeigt die Seite die Musterdaten und sagt das
unten auf der Seite.

## Learnings

✏️ Bitte in eigenen Worten anpassen. Vorschläge:

- Ein gemeinsamer **Datenvertrag** zwischen Backend und Frontend ist Gold wert:
  Das Frontend konnte mit Musterdaten arbeiten, bevor die Datenbank lief.
- **ETL** in Schritten zu denken hilft beim Fehlersuchen: Mit
  `transform.php?debug=1` sieht man genau, wo Daten verloren gehen.
- Mit **PDO und `prepare`** sind Datenbankabfragen sicher vor SQL-Injection.
- Ein Diagramm muss auf den ersten Blick eine Aussage machen: Statt vier
  einzelner Wetter-Diagramme zeigen wir ein Diagramm mit Auswahl und einem
  klaren Urteil darüber.
- Ein **Zusammenhang ist kein Beweis**. Grenzen der Daten offen zu nennen,
  macht die Story glaubwürdiger.

## Schwierigkeiten

✏️ Bitte in eigenen Worten anpassen. Vorschläge:

- Excel-Dateien mussten zuerst als CSV gespeichert werden; Trennzeichen (`;`)
  und eine zusätzliche Titelzeile in der CSV führten dazu, dass Werte leer
  ankamen.
- Die Bienendaten haben eine andere Struktur als die Klimadaten. Sie über das
  Jahr zusammenzuführen, brauchte einen eigenen Transform-Schritt.
- Die Phase «Rückgang/Erholung» mussten wir selbst festlegen (Tiefpunkt 2012).
- Zusammenarbeit mit Git und FTP-Upload in PhpStorm: Änderungen auf dem
  Server und im Repository mussten wir im Blick behalten.

## Ressourcen

- Unterrichtsmaterial IM3 HS26 (Folien, Code-Alongs, Beispielprojekt)
- [Chart.js 4.5.1](https://www.chartjs.org/docs/latest/) für alle Diagramme
- [PHP-Handbuch: PDO](https://www.php.net/manual/de/book.pdo.php)
- [MDN Web Docs](https://developer.mozilla.org/de/) (fetch, Module, IntersectionObserver)
- KI-Unterstützung: Claude (Anthropic) für Code-Struktur, Erklärungen und Fehlersuche ✏️ ggf. ergänzen
