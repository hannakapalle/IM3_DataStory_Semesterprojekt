// diagramm.js – gemeinsame Einstellungen für alle Chart.js-Diagramme.
//
// Chart.js wird in index.html geladen und steht als globales Objekt «Chart» bereit.
// Hier stehen die Grundeinstellungen, wiederverwendbare Bausteine und zwei
// kleine Plugins, die Chart.js nicht von selbst kann.

// ---------------------------------------------------------------------------
// Grundeinstellungen für alle Diagramme
// ---------------------------------------------------------------------------

Chart.defaults.font.family = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
Chart.defaults.font.size = 13;
Chart.defaults.color = '#4a5568';
Chart.defaults.plugins.legend.display = false;
Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(26, 32, 44, 0.92)';
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.titleFont = { weight: 'bold', size: 14 };
Chart.defaults.maintainAspectRatio = false;

// ---------------------------------------------------------------------------
// Wiederverwendbare Bausteine
// ---------------------------------------------------------------------------

// x-Achse mit Jahreszahlen: ohne senkrechte Linien, Beschriftung waagrecht
export const JAHRES_ACHSE = {
    grid: { display: false },
    ticks: { maxRotation: 0, autoSkipPadding: 12 },
};

// Fährt die Maus über ein Jahr, ruft Chart.js die Funktion «beiJahr» mit diesem Jahr auf
export function beiHover(jahre, beiJahr) {
    return (ereignis, elemente) => {
        if (elemente.length > 0) beiJahr(jahre[elemente[0].index]);
    };
}

// Flächenfüllung von oben (kräftig) nach unten (fast durchsichtig)
export function verlauf(canvas, rgb, hoehe = 400) {
    const farbe = canvas.getContext('2d').createLinearGradient(0, 0, 0, hoehe);
    farbe.addColorStop(0, `rgba(${rgb}, 0.45)`);
    farbe.addColorStop(1, `rgba(${rgb}, 0.03)`);
    return farbe;
}

// ---------------------------------------------------------------------------
// Eigene Plugins
// ---------------------------------------------------------------------------
//
// Ein Plugin ist ein Objekt mit einem Namen (id) und Funktionen, die Chart.js
// zu bestimmten Zeitpunkten aufruft. Die Werte kommen aus options.plugins.<id>.

// Senkrechte Linie mit Biene beim gewählten Jahr (Kapitel 1)
export const jahrMarker = {
    id: 'jahrMarker',
    afterDatasetsDraw(chart, args, opts) {
        const index = chart.data.labels.indexOf(opts.jahr);
        if (index < 0) return;

        const x = chart.scales.x.getPixelForValue(index);
        const { top, bottom } = chart.chartArea;
        const ctx = chart.ctx;

        ctx.save();
        ctx.strokeStyle = 'rgba(26, 32, 44, 0.5)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🐝', x, top + 4);
        ctx.restore();
    },
};

// Waagrechte, gestrichelte Linien mit Beschriftung, z. B. für Durchschnitte.
// linie.achse wählt die y-Achse (Standard: 'y').
export const hilfslinien = {
    id: 'hilfslinien',
    afterDatasetsDraw(chart, args, opts) {
        const ctx = chart.ctx;
        const { left, right } = chart.chartArea;

        (opts.linien ?? []).forEach((linie) => {
            const y = chart.scales[linie.achse ?? 'y'].getPixelForValue(linie.wert);
            const x1 = linie.von === undefined ? left : chart.scales.x.getPixelForValue(linie.von);
            const x2 = linie.bis === undefined ? right : chart.scales.x.getPixelForValue(linie.bis);

            ctx.save();
            ctx.strokeStyle = linie.farbe;
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.moveTo(x1, y);
            ctx.lineTo(x2, y);
            ctx.stroke();
            ctx.setLineDash([]);

            // Beschriftung mit weissem Hintergrund, damit sie lesbar bleibt
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'left';
            const breite = ctx.measureText(linie.text).width;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fillRect(x1 + 2, y - 22, breite + 10, 18);
            ctx.fillStyle = linie.farbe;
            ctx.fillText(linie.text, x1 + 7, y - 8);
            ctx.restore();
        });
    },
};
