// animationen.js – Bewegung und Navigation.
//
// Diese Teile brauchen keine Daten. Wer im Betriebssystem «Bewegung reduzieren»
// eingeschaltet hat, bekommt keine Animationen (bewegungAus).

export const bewegungAus = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Zahl von 0 bis zum Zielwert hochzählen lassen (Kennzahlen oben)
export function zaehleHoch(id, ziel, format) {
    const element = document.getElementById(id);

    if (bewegungAus) {
        element.textContent = format(ziel);
        return;
    }

    const dauer = 1400;
    const start = performance.now();

    function schritt(jetzt) {
        const t = Math.min((jetzt - start) / dauer, 1);
        element.textContent = format(ziel * (1 - (1 - t) ** 3)); // am Ende langsamer
        if (t < 1) requestAnimationFrame(schritt);
    }
    requestAnimationFrame(schritt);
}

// Regen oder Schnee auf einer Zeichenfläche hinter dem Kapitel.
// Zurück kommen zwei Funktionen:
//   setzeArt('regen' | 'schnee' | anderes)  – was fällt (anderes = nichts)
//   staerke(0..1)                          – wie viel fällt
export function starteWetter(canvas) {
    const ctx = canvas.getContext('2d');
    const teilchen = [];
    let art = null;
    let ziel = 0.5;
    let sichtbar = false;

    function groesse() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }
    groesse();
    window.addEventListener('resize', groesse);

    function neuesTeilchen() {
        return {
            x: Math.random() * canvas.width,
            y: -10 - Math.random() * canvas.height * 0.3,
            tempo: art === 'regen' ? 6 + Math.random() * 6 : 0.5 + Math.random() * 1.2,
            groesse: art === 'regen' ? 10 + Math.random() * 10 : 1.5 + Math.random() * 3,
            schwung: Math.random() * Math.PI * 2,
        };
    }

    function zeichneTropfen(t) {
        ctx.strokeStyle = 'rgba(43, 108, 176, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x - 2, t.y + t.groesse);
        ctx.stroke();
    }

    function zeichneFlocke(t) {
        t.schwung += 0.02;
        t.x += Math.sin(t.schwung) * 0.6; // Flocken schaukeln hin und her
        ctx.fillStyle = 'rgba(140, 190, 220, 0.75)';
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.groesse, 0, Math.PI * 2);
        ctx.fill();
    }

    // Wird etwa 60-mal pro Sekunde aufgerufen, solange das Kapitel sichtbar ist
    function bild() {
        if (!sichtbar) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (art !== 'regen' && art !== 'schnee') {
            requestAnimationFrame(bild);
            return;
        }

        const soll = Math.round(10 + ziel * (art === 'regen' ? 140 : 180));
        while (teilchen.length < soll) teilchen.push(neuesTeilchen());
        if (teilchen.length > soll) teilchen.splice(0, teilchen.length - soll);

        teilchen.forEach((t, i) => {
            t.y += t.tempo;
            if (art === 'regen') zeichneTropfen(t);
            else zeichneFlocke(t);
            if (t.y > canvas.height + 20) teilchen[i] = neuesTeilchen();
        });

        requestAnimationFrame(bild);
    }

    // Nur animieren, wenn das Kapitel im Bild ist: das schont den Computer
    if (!bewegungAus) {
        new IntersectionObserver(([eintrag]) => {
            const warSichtbar = sichtbar;
            sichtbar = eintrag.isIntersecting;
            if (sichtbar && !warSichtbar) {
                groesse();
                requestAnimationFrame(bild);
            }
        }).observe(canvas.parentElement);
    }

    return {
        staerke: (wert) => { ziel = wert; },
        setzeArt: (neueArt) => {
            if (neueArt === art) return;
            art = neueArt;
            teilchen.length = 0; // alte Tropfen oder Flocken weg
        },
    };
}

// Drei Bienen fliegen in Achterschleifen durch die Einführung und weichen der Maus aus
export function starteSchwarm() {
    const schwarm = document.getElementById('schwarm');
    if (bewegungAus) return;

    const bienen = [
        { tempo: 0.45, versatz: 0, groesse: 2.4 },
        { tempo: 0.33, versatz: 2.1, groesse: 1.7 },
        { tempo: 0.58, versatz: 4.2, groesse: 1.3 },
    ].map((biene) => {
        const element = document.createElement('span');
        element.className = 'flugbiene';
        element.textContent = '🐝';
        element.style.fontSize = `${biene.groesse}rem`;
        schwarm.appendChild(element);
        return { ...biene, element, x: 0, y: 0, letztesX: 0 };
    });

    let maus = { x: -999, y: -999 };
    schwarm.parentElement.addEventListener('mousemove', (e) => {
        const box = schwarm.getBoundingClientRect();
        maus = { x: e.clientX - box.left, y: e.clientY - box.top };
    });

    function flug(zeit) {
        const t = zeit / 1000;
        const breite = schwarm.offsetWidth;
        const hoehe = schwarm.offsetHeight;

        bienen.forEach((biene) => {
            const s = t * biene.tempo + biene.versatz;
            let zielX = breite * (0.5 + 0.42 * Math.sin(s));
            let zielY = hoehe * (0.5 + 0.38 * Math.sin(s * 2)) + Math.sin(t * 9 + biene.versatz) * 6;

            // Näher als 130 Pixel an der Maus? Dann ausweichen.
            const dx = zielX - maus.x;
            const dy = zielY - maus.y;
            const abstand = Math.hypot(dx, dy) || 1;
            if (abstand < 130) {
                zielX += dx / abstand * (130 - abstand);
                zielY += dy / abstand * (130 - abstand);
            }

            biene.x += (zielX - biene.x) * 0.06;
            biene.y += (zielY - biene.y) * 0.06;
            const blickNachLinks = biene.x < biene.letztesX;
            biene.element.style.transform = `translate(${biene.x}px, ${biene.y}px) scaleX(${blickNachLinks ? 1 : -1})`;
            biene.letztesX = biene.x;
        });

        requestAnimationFrame(flug);
    }
    requestAnimationFrame(flug);
}

// Der Bienen-Mauszeiger hinterlässt eine kleine Pollenspur (nur mit Maus)
export function startePollenspur() {
    if (bewegungAus || !window.matchMedia('(pointer: fine)').matches) return;

    let zuletzt = 0;
    window.addEventListener('mousemove', (e) => {
        const jetzt = performance.now();
        if (jetzt - zuletzt < 45) return;
        zuletzt = jetzt;

        const pollen = document.createElement('span');
        pollen.className = 'pollen';
        pollen.style.left = `${e.clientX + 4}px`;
        pollen.style.top = `${e.clientY + 18}px`;
        document.body.appendChild(pollen);
        setTimeout(() => pollen.remove(), 900);
    });
}

// Navigation: aktives Kapitel markieren und Lesefortschritt anzeigen
export function starteNavigation() {
    const links = document.querySelectorAll('[data-kapitel]');
    const balken = document.getElementById('fortschritt');

    const beobachter = new IntersectionObserver((eintraege) => {
        eintraege.forEach((eintrag) => {
            if (!eintrag.isIntersecting) return;
            links.forEach((link) => {
                const aktiv = link.dataset.kapitel === eintrag.target.id;
                link.classList.toggle('aktiv', aktiv);
                if (aktiv) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.kapitel').forEach((kapitel) => beobachter.observe(kapitel));

    window.addEventListener('scroll', () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        balken.style.width = `${max > 0 ? window.scrollY / max * 100 : 0}%`;
    }, { passive: true });
}

// Kapitel sanft einblenden, sobald sie ins Bild scrollen
export function starteEinblenden() {
    if (bewegungAus) return;

    const abschnitte = document.querySelectorAll('main > section');
    abschnitte.forEach((abschnitt) => abschnitt.classList.add('versteckt'));

    const beobachter = new IntersectionObserver((eintraege) => {
        eintraege.forEach((eintrag) => {
            if (!eintrag.isIntersecting) return;
            eintrag.target.classList.remove('versteckt');
            beobachter.unobserve(eintrag.target);
        });
    }, { threshold: 0.05 });

    abschnitte.forEach((abschnitt) => beobachter.observe(abschnitt));
}
