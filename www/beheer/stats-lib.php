<?php
// Leest de dagtellingen van stats.php en vat ze samen voor het beheer en voor de lokale dashboards.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }

function wv_stats_dagen(int $dagen): array
{
    $uit = []; $cache = [];
    for ($i = $dagen - 1; $i >= 0; $i--) {
        $t = strtotime("-$i day");
        $dag = date('Y-m-d', $t); $maand = 'stats-' . date('Y-m', $t);
        if (!isset($cache[$maand])) $cache[$maand] = wv_lees($maand, []);
        $d = $cache[$maand][$dag] ?? [];
        $uit[$dag] = [
            'v' => (int)($d['v'] ?? 0),
            'b' => count($d['b'] ?? []),
            'pag' => $d['pag'] ?? [], 'bron' => $d['bron'] ?? [], 'app' => $d['app'] ?? [],
            'taal' => $d['taal'] ?? [], 'act' => $d['act'] ?? [],
        ];
    }
    return $uit;
}

function wv_stats_samen(array $dagen): array
{
    $s = ['v' => 0, 'b' => 0, 'pag' => [], 'bron' => [], 'app' => [], 'taal' => [], 'act' => []];
    foreach ($dagen as $d) {
        $s['v'] += $d['v']; $s['b'] += $d['b'];   // bezoekers: som van unieke bezoekers per dag
        foreach (['pag', 'bron', 'app', 'taal', 'act'] as $k) foreach ($d[$k] as $n => $c) $s[$k][$n] = ($s[$k][$n] ?? 0) + $c;
    }
    foreach (['pag', 'bron', 'app', 'taal', 'act'] as $k) arsort($s[$k]);
    return $s;
}

function wv_stats_overzicht(): array
{
    $d30 = wv_stats_dagen(30);
    $vandaag = end($d30);
    $d7 = array_slice($d30, -7, null, true);
    $vorig = wv_stats_samen(array_slice(wv_stats_dagen(60), 0, 30, true));
    return [
        'vandaag' => wv_stats_samen([$vandaag]),
        'week' => wv_stats_samen($d7),
        'maand' => wv_stats_samen($d30),
        'vorige_maand' => ['v' => $vorig['v'], 'b' => $vorig['b'], 'act' => $vorig['act']],
        'reeks' => array_map(fn($d) => ['v' => $d['v'], 'b' => $d['b'], 'aanvraag' => (int)($d['act']['aanvraag'] ?? 0)], $d30),
        'bijgewerkt' => date('c'),
    ];
}

// Sleutel voor het lokale dashboard (alleen lezen). Wordt één keer aangemaakt.
function wv_stats_sleutel(bool $nieuw = false): string
{
    $s = wv_lees('stats-sleutel', []);
    if ($nieuw || empty($s['k'])) { $s = ['k' => bin2hex(random_bytes(20)), 't' => time()]; wv_schrijf('stats-sleutel', $s); }
    return $s['k'];
}
