<?php
// Unload: liest die Jahre aus der Datenbank und gibt sie als JSON aus.
// Aufrufe: unload.php · unload.php?year=1994 · unload.php?phase=erholung

// 1. Dem Browser sagen, dass JSON kommt
header('Content-Type: application/json; charset=utf-8');

// 2. Zugangsdaten laden (config.php liegt nur auf dem Server, nie auf GitHub)
if (!file_exists(__DIR__ . '/config.php')) {
    http_response_code(500);
    echo json_encode(['error' => 'config.php fehlt – siehe config.template.php.'], JSON_UNESCAPED_UNICODE);
    exit;
}

require __DIR__ . '/config.php';

// 3. Hilfsfunktionen: Die Datenbank liefert Text, das JSON soll echte Zahlen enthalten.
//    Fehlende Werte bleiben null (nicht 0), damit «unbekannt» nicht als «keine Veränderung» gilt.
function zahlOderNull($wert): ?float
{
    return $wert === null ? null : (float) $wert;
}

function normalizeJahr(array $row): array
{
    return [
        'jahr' => (int) $row['jahr'],
        'bienenvoelker' => (int) $row['bienenvoelker'],
        'veraenderung_abs' => $row['veraenderung_abs'] === null ? null : (int) $row['veraenderung_abs'],
        'veraenderung_prozent' => zahlOderNull($row['veraenderung_prozent']),
        'phase' => $row['phase'],
        'niederschlag_mm' => zahlOderNull($row['niederschlag_mm']),
        'sonnenscheindauer_h' => zahlOderNull($row['sonnenscheindauer_h']),
        'temperatur_c' => zahlOderNull($row['temperatur_c']),
        'neuschnee_cm' => zahlOderNull($row['neuschnee_cm']),
    ];
}

// 4. Filter aus der Adresse lesen (leer = kein Filter)
$year = trim($_GET['year'] ?? '');
$phase = mb_strtolower(trim($_GET['phase'] ?? ''));

// Erlaubte Schreibweisen in der Adresse => Wert in der Datenbank
$phasen = [
    'rueckgang' => 'Rückgang',
    'rückgang' => 'Rückgang',
    'erholung' => 'Erholung',
];

try {
    // 5. Verbindung zur Datenbank
    $pdo = new PDO($dsn, $username, $password, $options);

    // 6. Abfrage Stück für Stück bauen: Grundteil, dann je Filter eine WHERE-Bedingung
    $sql = 'SELECT jahr, bienenvoelker, veraenderung_abs, veraenderung_prozent,
                   phase, niederschlag_mm, sonnenscheindauer_h, temperatur_c, neuschnee_cm
            FROM bienenjahre';

    $where = [];
    $params = [];

    if ($year !== '') {
        $where[] = 'jahr = :jahr';
        $params['jahr'] = (int) $year;
    }

    if ($phase !== '') {
        if (!isset($phasen[$phase])) {
            http_response_code(400);
            echo json_encode(['error' => 'Unbekannte Phase. Erlaubt: rueckgang, erholung.']);
            exit;
        }

        $where[] = 'phase = :phase';
        $params['phase'] = $phasen[$phase];
    }

    if (count($where) > 0) {
        $sql .= ' WHERE ' . implode(' AND ', $where);
    }

    $sql .= ' ORDER BY jahr';

    // 7. Ausführen: prepare + Platzhalter schützen vor SQL-Injection
    $statement = $pdo->prepare($sql);
    $statement->execute($params);

    // 8. Jede Zeile aufräumen und als JSON ausgeben
    $data = array_map('normalizeJahr', $statement->fetchAll());

    echo json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
} catch (Throwable $error) {
    // 9. Fehler nur ins Server-Log schreiben, Besucher sehen eine kurze Meldung
    http_response_code(500);
    error_log('unload.php: ' . $error->getMessage());

    echo json_encode(['error' => 'Daten konnten nicht geladen werden.']);
}
