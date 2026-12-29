// hilfen.js – kleine Werkzeuge, die mehrere Kapitel brauchen.
//
// Alles, was öfter als einmal vorkommt, steht hier genau einmal:
// Farben, Zahlenformat, Rechnen mit Listen und das Füllen der Textkästen.

// Farben nach Bedeutung: dieselbe Farbe heisst auf der ganzen Seite dasselbe
export const FARBEN = {
    rueckgang: '#c85a28',
    erholung: '#4e8536',
    honig: '#e5a93c',
    regen: '#2b6cb0',
    sonne: '#dd8a20',
    temperatur: '#e53e3e',
    schnee: '#5aa9c9',
    grau: '#a0aec0',
    dunkel: '#1a202c',
};

// ---------------------------------------------------------------------------
// Zahlen schreiben
// ---------------------------------------------------------------------------

// Zahl im Schweizer Format: 269938 -> 269'938
export function zahl(wert, stellen = 0) {
    return wert.toLocaleString('de-CH', {
        minimumFractionDigits: stellen,
        maximumFractionDigits: stellen,
    });
}

// Prozent mit Vorzeichen: -5.21 -> −5.2 %
export function prozent(wert) {
    if (wert === null || wert === undefined) return '–';
    const zeichen = wert > 0 ? '+' : wert < 0 ? '−' : '±';
    return `${zeichen}${zahl(Math.abs(wert), 1)} %`;
}

// Liste als Satz: ['A', 'B', 'C'] -> "A, B und C"
export function aufzaehlen(liste, format) {
    const teile = liste.map(format);
    if (teile.length < 2) return teile[0] ?? '';
    return `${teile.slice(0, -1).join(', ')} und ${teile.at(-1)}`;
}

// ---------------------------------------------------------------------------
// Rechnen mit den Jahren
// ---------------------------------------------------------------------------

export function mittelwert(werte) {
    return werte.reduce((summe, wert) => summe + wert, 0) / werte.length;
}

// Nur die Jahre, in denen ein Feld einen Wert hat (null = unbekannt)
export function mitFeld(daten, feld) {
    return daten.filter((jahr) => jahr[feld] !== null && jahr[feld] !== undefined);
}

// Das Jahr mit dem grössten bzw. kleinsten Wert in einem Feld
export function maxNach(daten, feld) {
    return daten.reduce((max, jahr) => (jahr[feld] > max[feld] ? jahr : max));
}

export function minNach(daten, feld) {
    return daten.reduce((min, jahr) => (jahr[feld] < min[feld] ? jahr : min));
}

// Durchschnitt eines Feldes in jeder der beiden Phasen
export function phasenMittel(daten, feld) {
    const werteDer = (phase) => mitFeld(daten, feld)
        .filter((jahr) => jahr.phase === phase)
        .map((jahr) => jahr[feld]);

    return {
        rueckgang: mittelwert(werteDer('Rückgang')),
        erholung: mittelwert(werteDer('Erholung')),
    };
}

// Wert auf 0 bis 1 umrechnen (kleinster Wert = 0, grösster = 1), z. B. für Animationen
export function normiere(wert, alle) {
    const min = Math.min(...alle);
    const max = Math.max(...alle);
    return max === min ? 0.5 : (wert - min) / (max - min);
}

// Zusammenhangswert (Korrelation nach Pearson) zwischen −1 und +1.
// 0 heisst kein Zusammenhang, nahe ±1 heisst starker Zusammenhang.
// Wir vergleichen einen Wetterwert mit der Veränderung der Bienen im selben Jahr.
export function zusammenhang(daten, feld) {
    const paare = daten
        .filter((jahr) => jahr[feld] !== null && jahr.veraenderung_prozent !== null)
        .map((jahr) => [jahr[feld], jahr.veraenderung_prozent]);

    const mx = mittelwert(paare.map(([x]) => x));
    const my = mittelwert(paare.map(([, y]) => y));
    let oben = 0, nx = 0, ny = 0;

    paare.forEach(([x, y]) => {
        oben += (x - mx) * (y - my);
        nx += (x - mx) ** 2;
        ny += (y - my) ** 2;
    });

    return oben / Math.sqrt(nx * ny);
}

// Stärke des Zusammenhangs in Worten
export function staerke(r) {
    const betrag = Math.abs(r);
    if (betrag < 0.1) return { satz: 'praktisch kein', kurz: 'praktisch null' };
    if (betrag < 0.3) return { satz: 'ein schwacher', kurz: 'schwach' };
    if (betrag < 0.5) return { satz: 'ein mittlerer', kurz: 'mittel' };
    return { satz: 'ein starker', kurz: 'stark' };
}

// Kurze Antwort auf die Kapitelfrage («Kaum», «Teilweise», «Deutlich»)
export function urteil(r) {
    const betrag = Math.abs(r);
    if (betrag < 0.3) return { wort: 'Kaum', klasse: 'kaum' };
    if (betrag < 0.5) return { wort: 'Teilweise', klasse: 'teilweise' };
    return { wort: 'Deutlich', klasse: 'deutlich' };
}

// ---------------------------------------------------------------------------
// Farben für einzelne Jahre
// ---------------------------------------------------------------------------

export function farbeFuerPhase(phase) {
    return phase === 'Rückgang' ? FARBEN.rueckgang : FARBEN.erholung;
}

// Rot = weniger Völker als im Vorjahr, Grün = mehr, Grau = kein Vorjahr
export function farbeFuerVeraenderung(wert) {
    if (wert === null) return FARBEN.grau;
    return wert < 0 ? FARBEN.rueckgang : FARBEN.erholung;
}

// Farbe halb durchsichtig machen: '#c85a28' -> 'rgba(200, 90, 40, 0.35)'
export function transparent(hex, deckkraft) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return `rgba(${r}, ${g}, ${b}, ${deckkraft})`;
}

// CSS-Klasse für Plus/Minus-Texte
export function plusMinusKlasse(wert) {
    if (wert === null) return '';
    return wert < 0 ? 'minus' : 'plus';
}

// ---------------------------------------------------------------------------
// Textkästen füllen
// ---------------------------------------------------------------------------

// Kasten über einem Diagramm: das gerade gewählte Jahr
export function setzeAnzeige(id, jahr, wetterText) {
    document.getElementById(id).innerHTML =
        `<strong>${jahr.jahr}</strong><span>${wetterText}</span>`
        + `<span class="bienen ${plusMinusKlasse(jahr.veraenderung_prozent)}">🐝 ${prozent(jahr.veraenderung_prozent)}</span>`;
}

// «Kurz gesagt»-Kasten unter dem Kapiteltitel
export function setzeKurz(id, antwort, text) {
    const marke = antwort ? `<span class="urteil ${antwort.klasse}">${antwort.wort}</span>` : '';
    document.getElementById(id).innerHTML = `${marke}<p><b>Kurz gesagt:</b> ${text}</p>`;
}

