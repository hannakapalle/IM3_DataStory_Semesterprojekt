// kapitel-fruehstueck.js – Kapitel 2 «Ein Frühstück ohne Bienen?».
//
// Vereinfachte Einteilung:
//   'ja'        = stark auf Bestäubung durch Tiere angewiesen
//   'teilweise' = die Ernte fällt ohne Bestäuber deutlich kleiner aus
//   'nein'      = Wind- oder Selbstbestäubung, oder kein Pflanzenprodukt

const FRUEHSTUECK = [
    { emoji: '🍎', name: 'Apfel', bienen: 'ja' },
    { emoji: '🍓', name: 'Erdbeeren', bienen: 'ja' },
    { emoji: '🍒', name: 'Kirschen', bienen: 'ja' },
    { emoji: '🫐', name: 'Heidelbeeren', bienen: 'ja' },
    { emoji: '🍯', name: 'Honig', bienen: 'ja' },
    { emoji: '☕', name: 'Kaffee', bienen: 'teilweise' },
    { emoji: '🍊', name: 'Orangensaft', bienen: 'teilweise' },
    { emoji: '🍞', name: 'Brot', bienen: 'nein' },
    { emoji: '🥚', name: 'Ei', bienen: 'nein' },
    { emoji: '🥛', name: 'Milch', bienen: 'nein' },
    { emoji: '🧈', name: 'Butter', bienen: 'nein' },
];

export function starteFruehstueck() {
    const tisch = document.getElementById('tisch');
    const schalter = document.getElementById('ohne-bienen');

    // Den Tisch aus der Liste oben decken
    tisch.innerHTML = FRUEHSTUECK.map((zutat) => `
        <li class="zutat" data-bienen="${zutat.bienen}">
            <span class="zutat-emoji" aria-hidden="true">${zutat.emoji}</span>
            <span class="zutat-name">${zutat.name}</span>
        </li>`).join('');

    const anzahlJa = FRUEHSTUECK.filter((zutat) => zutat.bienen === 'ja').length;
    const anzahlTeilweise = FRUEHSTUECK.filter((zutat) => zutat.bienen === 'teilweise').length;

    // Der Schalter setzt die Klasse «ohne»; das Verblassen macht das CSS
    schalter.addEventListener('click', () => {
        const ohneBienen = schalter.getAttribute('aria-pressed') !== 'true';
        schalter.setAttribute('aria-pressed', String(ohneBienen));
        tisch.classList.toggle('ohne', ohneBienen);

        document.getElementById('schalter-text').textContent = ohneBienen ? 'Ohne Bienen' : 'Mit Bienen';
        document.getElementById('tisch-text').innerHTML = ohneBienen
            ? `<strong>${anzahlJa} von ${FRUEHSTUECK.length} Dingen</strong> verschwinden fast ganz,
               ${anzahlTeilweise} weitere würden knapp und teuer. Übrig bleibt ein ziemlich graues Frühstück.
               <small>(vereinfacht)</small>`
            : 'Klickt auf den Schalter und schaut, was vom Tisch verschwindet.';
    });
}
