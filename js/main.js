// main.js – Einstieg der Bienen-Datastory.
//
// Ablauf:
//   1. Teile ohne Daten starten (Animationen, Navigation, Frühstück)
//   2. Daten laden: unload.php, sonst die Musterdaten
//   3. Jedes Kapitel mit denselben Daten zeichnen
//   4. Unten auf der Seite sagen, woher die Daten stammen
//
// Die einzelnen Kapitel liegen in eigenen Dateien im Ordner js/.

import { ladeDaten } from './daten.js';
import { starteSchwarm, startePollenspur, starteNavigation, starteEinblenden } from './animationen.js';
import { zeigeKennzahlen, starteBestand } from './kapitel-bestand.js';
import { starteFruehstueck } from './kapitel-fruehstueck.js';
import { starteWetterKapitel } from './kapitel-wetter.js';
import { zeichneFazit } from './kapitel-fazit.js';

async function init() {
    starteSchwarm();
    startePollenspur();
    starteNavigation();
    starteEinblenden();
    starteFruehstueck();

    const status = document.getElementById('status');

    try {
        const { daten, quelle } = await ladeDaten();
        daten.sort((a, b) => a.jahr - b.jahr);

        zeigeKennzahlen(daten);
        starteBestand(daten);
        starteWetterKapitel(daten);
        zeichneFazit(daten);

        status.textContent = quelle === 'datenbank'
            ? `Live aus unserer Datenbank · ${daten.length} Jahre`
            : 'Hinweis: Die Datenbank ist gerade nicht erreichbar, angezeigt werden die Musterdaten.';
    } catch (fehler) {
        console.error(fehler);
        status.textContent = 'Die Daten konnten nicht geladen werden.';
    }
}

init();
