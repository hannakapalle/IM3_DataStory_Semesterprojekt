// faktoren.js – die vier Wetterwerte an einem Ort.
//
// Das Wetter-Kapitel und das Fazit benutzen dieselbe Liste. Wer einen
// Wetterwert umbenennen oder umfärben will, ändert ihn nur hier.

import { FARBEN, zahl } from './hilfen.js';

export const FAKTOREN = {
    regen: {
        feld: 'niederschlag_mm',
        einheit: 'mm',
        stellen: 0, // Nachkommastellen
        name: 'Regen',
        icon: '🌧️',
        farbe: FARBEN.regen,
        achse: 'Jahresniederschlag (mm)',
        beim: 'beim Regen',
        effekt: 'regen',
        wert: (jahr) => `${zahl(jahr.niederschlag_mm)} mm Regen`,
    },
    sonne: {
        feld: 'sonnenscheindauer_h',
        einheit: 'Stunden',
        stellen: 0, // Nachkommastellen
        name: 'Sonne',
        icon: '☀️',
        farbe: FARBEN.sonne,
        achse: 'Sonnenstunden pro Jahr',
        beim: 'bei der Sonne',
        effekt: 'sonne',
        wert: (jahr) => `${zahl(jahr.sonnenscheindauer_h)} Sonnenstunden`,
    },
    temperatur: {
        feld: 'temperatur_c',
        einheit: '°C',
        stellen: 1, // Nachkommastellen
        name: 'Temperatur',
        icon: '🌡️',
        farbe: FARBEN.temperatur,
        achse: 'Mittlere Jahrestemperatur (°C)',
        beim: 'bei der Temperatur',
        effekt: 'temperatur',
        wert: (jahr) => `${zahl(jahr.temperatur_c, 1)} °C im Mittel`,
    },
    schnee: {
        feld: 'neuschnee_cm',
        einheit: 'cm',
        stellen: 0, // Nachkommastellen
        name: 'Schnee',
        icon: '❄️',
        farbe: FARBEN.schnee,
        achse: 'Neuschnee pro Jahr (cm)',
        beim: 'beim Schnee',
        effekt: 'schnee',
        wert: (jahr) => `${zahl(jahr.neuschnee_cm)} cm Neuschnee`,
    },
};
