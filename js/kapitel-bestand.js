// kapitel-bestand.js – Kennzahlen und Kapitel 1 «Der Bestand».
//
// Kapitel 1 besteht aus drei verbundenen Teilen:
//   1. Wabe: jede Zelle steht für 10'000 Bienenvölker
//   2. Zeitreise: Regler und Play-Knopf wählen ein Jahr
//   3. Zwei Diagramme: Bestand (Fläche) und Veränderung zum Vorjahr (Balken)
//
// Nach dem Muster aus dem Kurs: Es gibt einen Zustand (die Variablen unten) und
// eine Funktion render(). Jeder Knopf ändert eine Variable und ruft render() auf.
// Die Diagramme werden nur einmal erzeugt und danach nur noch aktualisiert.

import { ladeDaten } from './daten.js';
import {
    zahl, prozent, minNach, maxNach, setzeKurz,
    farbeFuerPhase, farbeFuerVeraenderung, plusMinusKlasse,
} from './hilfen.js';
import { JAHRES_ACHSE, jahrMarker, verlauf } from './diagramm.js';
import { zaehleHoch } from './animationen.js';

const VOELKER_PRO_ZELLE = 10000;
const ZELLEN_PRO_REIHE = 7;
const TAKT_MS = 450; // so schnell läuft die Zeitreise

// --- Zustand -----------------------------------------------------------------
let alleJahre = [];      // alle Jahre: für Wabe, Zeitreise und Kennzahlen
let gezeigteJahre = [];  // Jahre im Diagramm, je nach Phasen-Filter
let ansicht = 'bestand'; // 'bestand' oder 'veraenderung'
let gewaehltesJahr = 0;  // Jahr der Zeitreise

// --- Elemente, die einmal erzeugt werden -------------------------------------
let bestandDiagramm = null;
let veraenderungDiagramm = null;
let zellen = [];
let takt = null;

// ---------------------------------------------------------------------------
// Kennzahlen oben auf der Seite
// ---------------------------------------------------------------------------

export function zeigeKennzahlen(daten) {
    const start = daten[0];
    const ende = daten.at(-1);
    const tief = minNach(daten, 'bienenvoelker');
    const verlust = (start.bienenvoelker - tief.bienenvoelker) / start.bienenvoelker * 100;

    zaehleHoch('kz-start', start.bienenvoelker, (wert) => zahl(wert));
    zaehleHoch('kz-tief', tief.bienenvoelker, (wert) => zahl(wert));
    zaehleHoch('kz-ende', ende.bienenvoelker, (wert) => zahl(wert));
    zaehleHoch('kz-verlust', verlust, (wert) => `−${zahl(wert, 0)} %`);

    document.getElementById('kz-tief-label').textContent = `Tiefpunkt ${tief.jahr}`;
    document.getElementById('kz-ende-label').textContent = `Völker ${ende.jahr}`;
    document.getElementById('kz-verlust-label').textContent = `Verlust ${start.jahr} bis ${tief.jahr}`;
}

// ---------------------------------------------------------------------------
// Kapitel 1 starten
// ---------------------------------------------------------------------------

export function starteBestand(daten) {
    alleJahre = daten;
    gezeigteJahre = daten;
    gewaehltesJahr = daten[0].jahr;

    baueWabe();
    erzeugeDiagramme();
    verbindeBedienung();

    render();
    zeigeJahr(gewaehltesJahr);
    schreibeAnalyse();
}

// Wabe aufbauen: so viele Zellen, wie der grösste Bestand braucht
function baueWabe() {
    const wabe = document.getElementById('wabe');
    const anzahl = Math.ceil(maxNach(alleJahre, 'bienenvoelker').bienenvoelker / VOELKER_PRO_ZELLE);

    for (let i = 0; i < anzahl; i += ZELLEN_PRO_REIHE) {
        const reihe = document.createElement('div');
        reihe.className = 'wabe-reihe';

        for (let j = i; j < Math.min(i + ZELLEN_PRO_REIHE, anzahl); j++) {
            const zelle = document.createElement('div');
            zelle.className = 'zelle';
            reihe.appendChild(zelle);
            zellen.push(zelle);
        }
        wabe.appendChild(reihe);
    }
}

// Beide Diagramme einmal leer erzeugen; render() füllt sie später
function erzeugeDiagramme() {
    const tief = minNach(alleJahre, 'bienenvoelker');
    const bestandCanvas = document.getElementById('chart-bestand');

    bestandDiagramm = new Chart(bestandCanvas, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Bienenvölker',
                data: [],
                fill: true,
                backgroundColor: verlauf(bestandCanvas, '229, 169, 60'),
                borderWidth: 4,
                tension: 0.3,
                pointHoverRadius: 9,
                pointBorderColor: '#fff',
                // Jede Teilstrecke bekommt die Farbe ihrer Phase
                segment: { borderColor: (ctx) => farbeFuerPhase(gezeigteJahre[ctx.p1DataIndex].phase) },
            }],
        },
        options: {
            interaction: { mode: 'index', intersect: false },
            scales: {
                y: { beginAtZero: true, ticks: { callback: (wert) => zahl(wert) } },
                x: JAHRES_ACHSE,
            },
            plugins: {
                jahrMarker: { jahr: gewaehltesJahr },
                tooltip: {
                    callbacks: {
                        label: (ctx) => ` ${zahl(ctx.parsed.y)} Bienenvölker`,
                        afterLabel: (ctx) => ` ${prozent(gezeigteJahre[ctx.dataIndex].veraenderung_prozent)} zum Vorjahr`,
                    },
                },
            },
            onHover: (ereignis, elemente) => {
                if (elemente.length > 0) zeigeJahr(gezeigteJahre[elemente[0].index].jahr);
            },
        },
        plugins: [jahrMarker],
    });

    // Den Tiefpunkt als grossen Punkt hervorheben
    bestandDiagramm.data.datasets[0].pointRadius = (ctx) => (gezeigteJahre[ctx.dataIndex]?.jahr === tief.jahr ? 8 : 0);
    bestandDiagramm.data.datasets[0].pointBackgroundColor = (ctx) => farbeFuerPhase(gezeigteJahre[ctx.dataIndex]?.phase);

    veraenderungDiagramm = new Chart(document.getElementById('chart-veraenderung'), {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{ label: 'Veränderung zum Vorjahr', data: [], borderRadius: 4 }],
        },
        options: {
            scales: {
                y: { ticks: { callback: (wert) => `${wert} %` } },
                x: JAHRES_ACHSE,
            },
            plugins: {
                jahrMarker: { jahr: gewaehltesJahr },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const jahr = mitVorjahr()[ctx.dataIndex];
                            return ` ${prozent(jahr.veraenderung_prozent)} (${zahl(jahr.veraenderung_abs)} Völker)`;
                        },
                    },
                },
            },
            onHover: (ereignis, elemente) => {
                if (elemente.length > 0) zeigeJahr(mitVorjahr()[elemente[0].index].jahr);
            },
        },
        plugins: [jahrMarker],
    });
}

// Das erste Jahr hat keinen Vorjahresvergleich und fehlt im Balkendiagramm
function mitVorjahr() {
    return gezeigteJahre.filter((jahr) => jahr.veraenderung_prozent !== null);
}

// ---------------------------------------------------------------------------
// render(): die einzige Stelle, die die Diagramme anfasst
// ---------------------------------------------------------------------------

function render() {
    // Bestand
    bestandDiagramm.data.labels = gezeigteJahre.map((jahr) => jahr.jahr);
    bestandDiagramm.data.datasets[0].data = gezeigteJahre.map((jahr) => jahr.bienenvoelker);
    bestandDiagramm.update();

    // Veränderung zum Vorjahr
    const balken = mitVorjahr();
    veraenderungDiagramm.data.labels = balken.map((jahr) => jahr.jahr);
    veraenderungDiagramm.data.datasets[0].data = balken.map((jahr) => jahr.veraenderung_prozent);
    veraenderungDiagramm.data.datasets[0].backgroundColor = balken.map((jahr) => farbeFuerVeraenderung(jahr.veraenderung_prozent));
    veraenderungDiagramm.update();

    // Nur die gewählte Ansicht ist sichtbar
    document.getElementById('rahmen-bestand').hidden = ansicht !== 'bestand';
    document.getElementById('rahmen-veraenderung').hidden = ansicht !== 'veraenderung';

    // Die Legende erklärt, wofür Rot und Grün in dieser Ansicht stehen
    document.getElementById('legende-rot').textContent = ansicht === 'bestand'
        ? 'Rückgang (bis zum Tiefpunkt)' : 'Weniger Völker als im Vorjahr';
    document.getElementById('legende-gruen').textContent = ansicht === 'bestand'
        ? 'Erholung (danach)' : 'Mehr Völker als im Vorjahr';
}

// Ein Jahr wählen: Wabe füllen, Text setzen, Biene im Diagramm verschieben
function zeigeJahr(jahrZahl) {
    const jahr = alleJahre.find((eintrag) => eintrag.jahr === jahrZahl);
    if (!jahr) return;
    gewaehltesJahr = jahrZahl;

    // Volle Zellen, eine angebrochene Zelle, der Rest leer
    const volleZellen = jahr.bienenvoelker / VOELKER_PRO_ZELLE;
    zellen.forEach((zelle, i) => {
        const anteil = Math.max(0, Math.min(1, volleZellen - i));
        zelle.style.setProperty('--fuellung', `${anteil * 100}%`);
        zelle.classList.toggle('leer', anteil === 0);
    });

    document.getElementById('wabe-zahl').textContent = zahl(jahr.bienenvoelker);
    document.getElementById('regler-jahr').textContent = jahr.jahr;
    document.getElementById('jahr-regler').value = jahr.jahr;

    const veraenderung = jahr.veraenderung_prozent === null
        ? 'Startjahr der Daten'
        : `${prozent(jahr.veraenderung_prozent)} zum Vorjahr`;
    document.getElementById('wabe-info').innerHTML =
        `<span class="phase-marke ${jahr.phase === 'Rückgang' ? 'rot' : 'gruen'}">${jahr.phase}</span>`
        + ` <span class="${plusMinusKlasse(jahr.veraenderung_prozent)}">${veraenderung}</span>`;

    [bestandDiagramm, veraenderungDiagramm].forEach((diagramm) => {
        diagramm.options.plugins.jahrMarker.jahr = jahrZahl;
        diagramm.update('none'); // ohne Animation, damit die Zeitreise flüssig läuft
    });
}

// ---------------------------------------------------------------------------
// Bedienung
// ---------------------------------------------------------------------------

function verbindeBedienung() {
    // Ansicht: Bestand oder Veränderung (Daten sind schon da -> nur neu zeichnen)
    waehleAus('[data-ansicht]', (knopf) => {
        ansicht = knopf.dataset.ansicht;
        render();
    });

    // Phase: der Server filtert (unload.php?phase=...), danach neu zeichnen
    waehleAus('[data-phase]', async (knopf) => {
        const { daten } = await ladeDaten(knopf.dataset.phase);
        gezeigteJahre = daten;
        render();
    });

    // Zeitreise
    const regler = document.getElementById('jahr-regler');
    regler.min = alleJahre[0].jahr;
    regler.max = alleJahre.at(-1).jahr;
    regler.addEventListener('input', () => zeigeJahr(Number(regler.value)));

    document.getElementById('abspielen').addEventListener('click', () => {
        if (takt) stoppeZeitreise();
        else starteZeitreise();
    });
}

// Knopfgruppe: der geklickte Knopf wird aktiv, dann läuft «aktion»
function waehleAus(auswahl, aktion) {
    const knoepfe = document.querySelectorAll(auswahl);
    knoepfe.forEach((knopf) => {
        knopf.addEventListener('click', () => {
            knoepfe.forEach((k) => {
                k.classList.toggle('aktiv', k === knopf);
                k.setAttribute('aria-pressed', String(k === knopf));
            });
            aktion(knopf);
        });
    });
}

function starteZeitreise() {
    const knopf = document.getElementById('abspielen');
    if (gewaehltesJahr >= alleJahre.at(-1).jahr) zeigeJahr(alleJahre[0].jahr);

    knopf.textContent = '❚❚';
    knopf.setAttribute('aria-label', 'Zeitreise anhalten');

    takt = setInterval(() => {
        const naechstes = alleJahre.find((jahr) => jahr.jahr > gewaehltesJahr);
        if (naechstes) zeigeJahr(naechstes.jahr);
        else stoppeZeitreise();
    }, TAKT_MS);
}

function stoppeZeitreise() {
    const knopf = document.getElementById('abspielen');
    clearInterval(takt);
    takt = null;
    knopf.textContent = '▶';
    knopf.setAttribute('aria-label', 'Zeitreise abspielen');
}

// ---------------------------------------------------------------------------
// Analyse unter dem Diagramm (aus den Daten berechnet)
// ---------------------------------------------------------------------------

function schreibeAnalyse() {
    const start = alleJahre[0];
    const ende = alleJahre.at(-1);
    const tief = minNach(alleJahre, 'bienenvoelker');
    const mitWert = alleJahre.filter((jahr) => jahr.veraenderung_prozent !== null);
    const schlimmstes = minNach(mitWert, 'veraenderung_prozent');
    const bestes = maxNach(mitWert, 'veraenderung_prozent');

    const verlust = start.bienenvoelker - tief.bienenvoelker;
    const zurueck = ende.bienenvoelker - tief.bienenvoelker;
    const nochUnter = (start.bienenvoelker - ende.bienenvoelker) / start.bienenvoelker * 100;
    const rueckgangJahre = mitWert.filter((jahr) => jahr.phase === 'Rückgang');
    const verlustJahre = rueckgangJahre.filter((jahr) => jahr.veraenderung_prozent < 0);

    setzeKurz('kurz-bestand', null,
        `Bis ${tief.jahr} gingen ${zahl(verlust / start.bienenvoelker * 100, 0)} % des Bestands verloren.
        Seither wächst er wieder, liegt ${ende.jahr} aber noch ${zahl(nochUnter, 0)} % unter dem Stand von ${start.jahr}.`);

    document.getElementById('analyse-bestand').innerHTML = `
        <h3>Was die Grafik zeigt</h3>
        <p>Von ${start.jahr} bis ${tief.jahr} verlor die Schweiz <strong>${zahl(verlust)} Bienenvölker</strong>.
        In ${verlustJahre.length} von ${rueckgangJahre.length} Jahren dieser Phase ging die Zahl zurück.
        Den grössten Einbruch gab es ${schlimmstes.jahr} mit ${prozent(schlimmstes.veraenderung_prozent)}.</p>
        <p>Seit ${tief.jahr} geht es wieder aufwärts: Bis ${ende.jahr} kamen <strong>${zahl(zurueck)} Völker</strong> dazu.
        Das stärkste Plus gab es ${bestes.jahr} mit ${prozent(bestes.veraenderung_prozent)}.
        Damit sind etwa ${zahl(zurueck / verlust * 100, 0)} % des Verlusts wieder aufgeholt.</p>`;
}
