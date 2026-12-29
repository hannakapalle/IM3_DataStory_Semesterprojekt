// kapitel-wetter.js – Kapitel 3 «Liegt es am Wetter?».
//
// Ein einziges Diagramm:
//   - Balken: der Bienenbestand 1994–2024 (bleibt immer gleich)
//   - Linie:  der gewählte Wetterwert (Regen, Sonne, Temperatur oder Schnee)
//
// Muster aus dem Kurs: ein Zustand (faktor), eine Funktion render().
// Jeder Auswahlknopf ändert den Zustand und ruft render() auf. Das Diagramm
// wird nur einmal erzeugt und danach aktualisiert.

import {
    zahl, prozent, aufzaehlen, mittelwert, mitFeld, maxNach, minNach,
    phasenMittel, normiere, zusammenhang, staerke, urteil,
    farbeFuerPhase, transparent, setzeAnzeige,
} from './hilfen.js';
import { JAHRES_ACHSE, beiHover, hilfslinien } from './diagramm.js';
import { starteWetter } from './animationen.js';
import { FAKTOREN } from './faktoren.js';

// --- Zustand -----------------------------------------------------------------
let alleJahre = [];
let faktor = 'regen';

// --- Einmal erzeugt ----------------------------------------------------------
let diagramm = null;
let effekt = null;

// Auf schmalen Bildschirmen zeigen wir weniger Details
const handy = window.matchMedia('(max-width: 600px)');

// Die drei Jahre mit dem grössten Wert in einem Feld
const topDrei = (jahre, feld) => [...jahre].sort((a, b) => b[feld] - a[feld]).slice(0, 3);

// Jahre mit Vorjahresvergleich (1994 hat keinen)
const mitVorjahr = (jahre) => jahre.filter((jahr) => jahr.veraenderung_prozent !== null);

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

export function starteWetterKapitel(daten) {
    alleJahre = daten;
    effekt = starteWetter(document.getElementById('wetter-ebene'));

    erzeugeDiagramm();

    document.querySelectorAll('[data-faktor]').forEach((knopf) => {
        knopf.addEventListener('click', () => waehleFaktor(knopf.dataset.faktor));
    });
    handy.addEventListener('change', render);

    render();
}

// Wird auch vom Fazit aufgerufen, wenn man dort auf eine Karte klickt
export function waehleFaktor(neuerFaktor) {
    if (!FAKTOREN[neuerFaktor] || !diagramm) return;
    faktor = neuerFaktor;

    document.querySelectorAll('[data-faktor]').forEach((knopf) => {
        const aktiv = knopf.dataset.faktor === faktor;
        knopf.classList.toggle('aktiv', aktiv);
        knopf.setAttribute('aria-pressed', String(aktiv));
    });

    render();
}

// ---------------------------------------------------------------------------
// Diagramm einmal erzeugen
// ---------------------------------------------------------------------------

function erzeugeDiagramm() {
    diagramm = new Chart(document.getElementById('chart-wetter'), {
        data: {
            labels: alleJahre.map((jahr) => jahr.jahr),
            datasets: [
                {
                    // Balken: der Bienenbestand, gefärbt nach Phase
                    type: 'bar',
                    label: 'Bienenvölker',
                    data: alleJahre.map((jahr) => jahr.bienenvoelker),
                    backgroundColor: alleJahre.map((jahr) => transparent(farbeFuerPhase(jahr.phase), 0.35)),
                    hoverBackgroundColor: alleJahre.map((jahr) => transparent(farbeFuerPhase(jahr.phase), 0.6)),
                    borderRadius: 3,
                    yAxisID: 'y',
                    order: 1,
                },
                {
                    // Linie: der gewählte Wetterwert (wird in render() gefüllt)
                    type: 'line',
                    label: 'Wetter',
                    data: [],
                    cubicInterpolationMode: 'monotone', // weich, aber ohne über die Werte hinauszuschiessen
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointHoverRadius: 9,
                    spanGaps: true,
                    yAxisID: 'wetter',
                    order: 0,
                },
            ],
        },
        options: {
            interaction: { mode: 'index', intersect: false },
            scales: {
                x: JAHRES_ACHSE,
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Bienenvölker' },
                    ticks: { callback: (wert) => zahl(wert) },
                },
                wetter: {
                    position: 'right',
                    grace: '15%',
                    grid: { drawOnChartArea: false },
                    title: { display: true, text: '' },
                    ticks: {},
                },
            },
            plugins: {
                hilfslinien: { linien: [] },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const jahr = alleJahre[ctx.dataIndex];
                            return ctx.dataset.type === 'bar'
                                ? ` ${zahl(jahr.bienenvoelker)} Bienenvölker (${prozent(jahr.veraenderung_prozent)})`
                                : ` ${FAKTOREN[faktor].wert(jahr)}`;
                        },
                    },
                },
            },
            onHover: beiHover(alleJahre, (jahr) => zeigeJahr(jahr)),
        },
        plugins: [hilfslinien],
    });
}

// ---------------------------------------------------------------------------
// render(): die einzige Stelle, die das Diagramm und die Texte anfasst
// ---------------------------------------------------------------------------

function render() {
    const f = FAKTOREN[faktor];
    const jahre = mitFeld(alleJahre, f.feld);

    // Fehlen die Werte, sagen wir das ehrlich, statt ein leeres Diagramm zu zeigen
    if (jahre.length === 0) {
        diagramm.data.datasets[1].data = [];
        diagramm.options.plugins.hilfslinien.linien = [];
        diagramm.update();
        document.getElementById('blick-titel').textContent = `${f.icon} ${f.name}: keine Daten`;
        document.getElementById('blick-text').textContent = 'Für diesen Wetterwert liegen im Moment keine Daten vor.';
        document.getElementById('analyse-wetter').innerHTML = '';
        return;
    }

    const werte = jahre.map((jahr) => jahr[f.feld]);
    const schnitt = mittelwert(werte);
    const extreme = topDrei(jahre, f.feld).map((jahr) => jahr.jahr);

    // Linie für den gewählten Wetterwert
    const linie = diagramm.data.datasets[1];
    linie.label = f.name;
    linie.data = alleJahre.map((jahr) => jahr[f.feld]);
    linie.borderColor = f.farbe;
    linie.backgroundColor = f.farbe;
    linie.pointBackgroundColor = f.farbe;
    linie.borderWidth = handy.matches ? 2 : 3;
    // Extremjahre gross, die übrigen Jahre klein (auf dem Handy ohne Punkt)
    linie.pointRadius = alleJahre.map((jahr) => (extreme.includes(jahr.jahr) ? (handy.matches ? 5 : 7) : (handy.matches ? 0 : 3)));

    // Achsentitel auf dem Handy weglassen, die Legende erklärt die Farben
    diagramm.options.scales.y.title.display = !handy.matches;

    // Rechte Achse in der Farbe des Wetterwerts
    const achse = diagramm.options.scales.wetter;
    achse.title.text = f.achse;
    achse.title.display = !handy.matches;
    achse.title.color = f.farbe;
    achse.ticks.color = f.farbe;
    achse.ticks.callback = (wert) => zahl(wert, f.stellen);

    // Gestrichelte Linie beim Durchschnitt
    diagramm.options.plugins.hilfslinien.linien = [{
        wert: schnitt,
        achse: 'wetter',
        text: `Durchschnitt ${zahl(schnitt, f.stellen)} ${f.einheit}`,
        farbe: f.farbe,
    }];

    diagramm.update();

    // Legende, Symbol, Wettereffekt
    document.getElementById('legende-faktor').textContent = `${f.name} (Linie)`;
    document.getElementById('legende-faktor-farbe').style.background = f.farbe;
    document.getElementById('wetter-icon').textContent = f.icon;
    effekt.setzeArt(f.effekt);
    document.getElementById('sonne-icon').hidden = f.effekt !== 'sonne';
    document.getElementById('thermometer').hidden = f.effekt !== 'temperatur';

    // Auf einen Blick + Analyse
    const r = zusammenhang(alleJahre, f.feld);
    const { kurz, html } = ANALYSEN[faktor](jahre, f, r);
    schreibeAufEinenBlick(f, r, kurz);
    document.getElementById('analyse-wetter').innerHTML = html;

    // Am Anfang das extremste Jahr zeigen
    zeigeJahr(maxNach(jahre, f.feld));
}

// Jahr unter dem Mauszeiger: Anzeige und Stärke des Effekts
function zeigeJahr(jahr) {
    const f = FAKTOREN[faktor];
    if (jahr[f.feld] === null) return;

    setzeAnzeige('anzeige-wetter', jahr, f.wert(jahr));

    const werte = mitFeld(alleJahre, f.feld).map((eintrag) => eintrag[f.feld]);
    const s = normiere(jahr[f.feld], werte);
    effekt.staerke(s);

    if (f.effekt === 'sonne') {
        const sonne = document.getElementById('sonne-icon');
        sonne.style.transform = `scale(${0.7 + s * 0.8})`;
        sonne.style.filter = `drop-shadow(0 0 ${8 + s * 30}px rgba(255, 190, 40, ${0.4 + s * 0.5}))`;
    }
    if (f.effekt === 'temperatur') {
        document.getElementById('thermo-fuellung').style.height = `${15 + s * 80}%`;
    }
}

// Grosses Urteil über dem Diagramm und Balken für die Stärke
function schreibeAufEinenBlick(f, r, kurz) {
    const antwort = urteil(r);
    const satz = { kaum: 'kaum ein Zusammenhang', teilweise: 'teilweise ein Zusammenhang', deutlich: 'ein deutlicher Zusammenhang' };

    const titel = document.getElementById('blick-titel');
    titel.className = `urteil-gross ${antwort.klasse}`;
    titel.textContent = `${f.icon} ${f.name}: ${satz[antwort.klasse]}`;

    document.getElementById('blick-text').innerHTML = kurz;

    const meter = document.getElementById('blick-meter');
    meter.style.setProperty('--wert', `${Math.abs(r) * 100}%`);
    meter.style.background = f.farbe;
}

// ---------------------------------------------------------------------------
// Analysen: für jeden Wetterwert eigene Sätze, alle Zahlen aus den Daten
// ---------------------------------------------------------------------------

const ANALYSEN = {
    regen(jahre, f, r) {
        const vergleichbar = mitVorjahr(jahre);
        const nasseste = topDrei(vergleichbar, f.feld);
        const trockenstes = minNach(vergleichbar, f.feld);
        const mitVerlust = nasseste.filter((jahr) => jahr.veraenderung_prozent < 0).length;
        const { rueckgang, erholung } = phasenMittel(jahre, f.feld);
        const nassSatz = [
            'Keines der drei nassesten Jahre war ein Verlustjahr.',
            'Eines der drei nassesten Jahre war ein Verlustjahr.',
            'Zwei der drei nassesten Jahre waren Verlustjahre.',
            'Alle drei nassesten Jahre waren Verlustjahre.',
        ][mitVerlust];

        return {
            kurz: `${nassSatz} ${trockenstes.veraenderung_prozent < 0 ? 'Aber auch das trockenste Jahr war eines.' : ''}
                Über alle Jahre gesehen ist der Zusammenhang nur ${staerke(r).kurz}.`,
            html: `
                <h3>Analyse: Der Regeneffekt</h3>
                <p>Die drei nassesten Jahre waren ${aufzaehlen(nasseste, (jahr) => `${jahr.jahr} (${zahl(jahr[f.feld])} mm, Bienen ${prozent(jahr.veraenderung_prozent)})`)}.
                Dauerregen hält Bienen im Stock: Sie können keinen Nektar sammeln und zehren von ihren Vorräten.</p>
                <p>Das trockenste Jahr, ${trockenstes.jahr} mit ${zahl(trockenstes[f.feld])} mm, brachte
                ${trockenstes.veraenderung_prozent < 0 ? 'aber ebenfalls einen Rückgang' : 'ein Plus'} (${prozent(trockenstes.veraenderung_prozent)}).
                Im Durchschnitt regnete es in beiden Phasen fast gleich viel: ${zahl(rueckgang)} mm im Rückgang, ${zahl(erholung)} mm in der Erholung.
                Der Zusammenhangswert liegt bei ${zahl(r, 2)} – das ist ${staerke(r).satz} Zusammenhang.
                <strong>Regen allein erklärt den langen Rückgang nicht.</strong></p>`,
        };
    },

    sonne(jahre, f, r) {
        const sonnigste = topDrei(mitVorjahr(jahre), f.feld);
        const mitVerlust = sonnigste.filter((jahr) => jahr.veraenderung_prozent < 0).length;
        const { rueckgang, erholung } = phasenMittel(jahre, f.feld);
        const sonniger = erholung > rueckgang;

        return {
            kurz: `In der Erholungsphase war es im Schnitt ${sonniger ? 'sonniger' : 'trüber'}.
                Jahr für Jahr passt die Sonnenlinie aber kaum zu den Balken.`,
            html: `
                <h3>Analyse: Flugwetter</h3>
                <p>Sonne bedeutet Flugwetter: Bienen fliegen erst ab etwa 10 °C und am liebsten bei Sonnenschein.
                In der Erholungsphase gab es im Schnitt <strong>${zahl(Math.abs(erholung - rueckgang))} Sonnenstunden ${sonniger ? 'mehr' : 'weniger'} pro Jahr</strong>
                (${zahl(erholung)} statt ${zahl(rueckgang)} Stunden).</p>
                <p>Die drei sonnigsten Jahre waren ${aufzaehlen(sonnigste, (jahr) => `${jahr.jahr} (Bienen ${prozent(jahr.veraenderung_prozent)})`)}.
                ${['', 'Eines davon war trotzdem ein Verlustjahr.', 'Zwei davon waren trotzdem Verlustjahre.', 'Alle drei waren trotzdem Verlustjahre.'][mitVerlust]}
                Der Zusammenhangswert liegt bei ${zahl(r, 2)} – das ist ${staerke(r).satz} Zusammenhang.
                <strong>Viel Sonne ist kein Garant für ein gutes Bienenjahr.</strong></p>`,
        };
    },

    temperatur(jahre, f, r) {
        const waermste = topDrei(jahre, f.feld);
        const inErholung = waermste.filter((jahr) => jahr.phase === 'Erholung').length;
        const { rueckgang, erholung } = phasenMittel(jahre, f.feld);
        const waermer = erholung > rueckgang;

        return {
            kurz: `${waermer ? 'In der Erholungsphase liegt die Temperaturlinie höher, genau dort, wo die Balken wieder wachsen.' : 'Die Temperatur war in beiden Phasen ähnlich.'}
                Das ist ${staerke(r).satz} Zusammenhang, aber noch kein Beweis.`,
            html: `
                <h3>Analyse: Die Erwärmung im Blick</h3>
                <p>In der Erholungsphase war es im Schnitt <strong>${zahl(Math.abs(erholung - rueckgang), 1)} °C ${waermer ? 'wärmer' : 'kühler'}</strong>
                (${zahl(erholung, 1)} statt ${zahl(rueckgang, 1)} °C). Die drei wärmsten Jahre waren
                ${aufzaehlen(waermste, (jahr) => `${jahr.jahr} (${zahl(jahr[f.feld], 1)} °C)`)},
                ${inErholung === 3 ? 'alle in der Erholungsphase' : `${inErholung} davon in der Erholungsphase`}.</p>
                <p>Der Zusammenhangswert liegt bei ${zahl(r, 2)} – das ist ${staerke(r).satz} Zusammenhang.
                Mildere Frühlinge können der Brut helfen. Wärme hilft aber auch der Varroamilbe.
                <strong>Dass beides gleichzeitig passiert, beweist noch keine Ursache.</strong></p>`,
        };
    },

    schnee(jahre, f, r) {
        const schneereichstes = maxNach(jahre, f.feld);
        const { rueckgang, erholung } = phasenMittel(jahre, f.feld);
        const unterschied = Math.abs((erholung - rueckgang) / rueckgang * 100);
        const wenigerOderMehr = erholung < rueckgang ? 'weniger' : 'mehr';

        return {
            kurz: `In der Erholungsphase fiel im Schnitt ${zahl(unterschied, 0)}\u00a0% ${wenigerOderMehr} Schnee.
                Mit den Bienen hängt der Schnee aber kaum zusammen.`,
            html: `
                <h3>Analyse: Der Winter</h3>
                <p>In der Erholungsphase fiel im Schnitt <strong>${zahl(unterschied, 0)}\u00a0% ${wenigerOderMehr} Neuschnee</strong>
                (${zahl(erholung)} statt ${zahl(rueckgang)} cm pro Jahr). Das schneereichste Jahr war ${schneereichstes.jahr}
                mit ${zahl(schneereichstes[f.feld])} cm, und es war für die Bienen
                ${schneereichstes.veraenderung_prozent < 0 ? 'ein Verlustjahr' : 'ein gutes Jahr'} (${prozent(schneereichstes.veraenderung_prozent)}).</p>
                <p>Im Winter ruhen die Bienen eng zusammengedrängt im Stock und leben von ihren Vorräten.
                Ob dabei Schnee liegt, spielt für das Volk weniger eine Rolle als lange, feuchtkalte Phasen.
                Der Zusammenhangswert liegt bei ${zahl(r, 2)} – das ist ${staerke(r).satz} Zusammenhang.</p>`,
        };
    },
};
