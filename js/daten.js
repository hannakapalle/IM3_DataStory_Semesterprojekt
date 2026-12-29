// daten.js – holt die Jahre vom eigenen Endpunkt (Unload).
//
// Datenfluss:  unload.php (JSON aus der Datenbank)  ->  script  ->  Diagramme
// Antwortet der Endpunkt nicht oder leer, nehmen wir die Musterdaten. Sie haben
// genau dieselbe Form (siehe Datenvertrag im README).

export const ENDPUNKT = 'unload.php';
export const MUSTERDATEN = 'data/bienenjahre.json';

// Werte des Filters ?phase= und wie die Phase in den Daten heisst
const PHASEN = {
    rueckgang: 'Rückgang',
    erholung: 'Erholung',
};

// Holt eine Adresse und prüft, ob wirklich JSON zurückkommt.
// fetch() wirft bei Status 404 oder 500 keinen Fehler, darum prüfen wir selbst.
async function holeJson(url) {
    const antwort = await fetch(url);

    if (!antwort.ok) {
        throw new Error(`${url} antwortet mit Status ${antwort.status}.`);
    }

    const typ = antwort.headers.get('content-type') ?? '';
    if (!typ.includes('application/json')) {
        throw new Error(`${url} liefert kein JSON.`);
    }

    return antwort.json();
}

// Lädt alle Jahre oder nur die Jahre einer Phase ('rueckgang' / 'erholung').
// Der Filter läuft über den Server: unload.php?phase=erholung wird dort zu WHERE.
export async function ladeDaten(phase = '') {
    const url = phase ? `${ENDPUNKT}?phase=${phase}` : ENDPUNKT;

    try {
        const daten = await holeJson(url);

        if (!Array.isArray(daten) || daten.length === 0) {
            throw new Error('Der Endpunkt liefert keine Jahre.');
        }

        return { daten, quelle: 'datenbank' };
    } catch (fehler) {
        console.warn('Nehme die Musterdaten:', fehler.message);

        // Ohne Server filtern wir die Phase im Browser
        const alle = await holeJson(MUSTERDATEN);
        const daten = phase ? alle.filter((jahr) => jahr.phase === PHASEN[phase]) : alle;

        return { daten, quelle: 'musterdaten' };
    }
}
