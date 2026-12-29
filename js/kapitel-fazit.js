// kapitel-fazit.js – Kapitel 4 «Das Wetter-Zeugnis».
//
// Für jeden Wetterwert eine Karte: wie eng er mit der Veränderung der Bienen
// zusammenhängt und wie anders er in der Erholungsphase war.
// Ein Klick auf eine Karte springt zum Wetter-Diagramm und wählt den Wert dort aus.

import { zahl, mitFeld, phasenMittel, zusammenhang, staerke, urteil } from './hilfen.js';
import { FAKTOREN } from './faktoren.js';
import { waehleFaktor } from './kapitel-wetter.js';

export function zeichneFazit(daten) {
    // Für jeden Wetterwert mit Daten die Kennzahlen berechnen
    const ergebnisse = Object.entries(FAKTOREN)
        .filter(([, f]) => mitFeld(daten, f.feld).length > 0)
        .map(([schluessel, f]) => {
            const { rueckgang, erholung } = phasenMittel(daten, f.feld);
            return {
                ...f,
                schluessel,
                r: zusammenhang(daten, f.feld),
                unterschied: (erholung - rueckgang) / rueckgang * 100,
            };
        });

    if (ergebnisse.length === 0) return;

    const zeugnis = document.getElementById('zeugnis');
    zeugnis.innerHTML = ergebnisse.map((f) => `
        <a class="zeugnis-karte" href="#wetter" data-zeige-faktor="${f.schluessel}">
            <span class="zeugnis-icon" aria-hidden="true">${f.icon}</span>
            <h3>${f.name}</h3>
            <span class="urteil ${urteil(f.r).klasse}">${urteil(f.r).wort}</span>
            <span class="meter" role="img" aria-label="Zusammenhang ${zahl(f.r, 2)}">
                <span style="--wert: ${Math.abs(f.r) * 100}%"></span>
            </span>
            <span class="zeugnis-wert">Zusammenhang ${zahl(f.r, 2)} (${staerke(f.r).kurz})</span>
            <span class="zeugnis-wert">Erholung vs. Rückgang: <b>${f.unterschied > 0 ? '+' : ''}${zahl(f.unterschied, 1)}\u00a0%</b></span>
        </a>`).join('');

    // Klick auf eine Karte: Wetterwert im Diagramm auswählen (der Link scrollt hin)
    zeugnis.querySelectorAll('[data-zeige-faktor]').forEach((karte) => {
        karte.addEventListener('click', () => waehleFaktor(karte.dataset.zeigeFaktor));
    });

    const staerkster = ergebnisse.reduce((max, f) => (Math.abs(f.r) > Math.abs(max.r) ? f : max));
    const keinerStark = ergebnisse.every((f) => Math.abs(f.r) < 0.5);

    document.getElementById('analyse-fazit').innerHTML = `
        <h3>Was bleibt</h3>
        <p>${keinerStark ? '<strong>Keiner der Wetterwerte hängt stark mit der Entwicklung der Bienen zusammen.</strong>' : ''}
        Am deutlichsten ist der Zusammenhang ${staerkster.beim} (${zahl(staerkster.r, 2)}).</p>
        <ul>
            <li><strong>Kurzfristig:</strong> Einzelne Extremjahre, zum Beispiel sehr nasse, fallen oft mit Verlusten zusammen.</li>
            <li><strong>Langfristig:</strong> Das Wetter erklärt weder den langen Rückgang noch die Wende nach dem Tiefpunkt.</li>
            <li><strong>Der blinde Fleck:</strong> Für die Wende kommen andere Gründe in Frage, die nicht in unseren Daten stecken,
            etwa die Bekämpfung der Varroamilbe, die Beratung der Imkerinnen und Imker oder Förderprogramme.</li>
        </ul>`;
}
