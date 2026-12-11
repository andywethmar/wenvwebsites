<?php
// Live kantoor: taken van het AI-team plus wat Hunter en de inbox echt aan het doen zijn. Alleen voor ingelogde accounts.
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/lib.php';
require __DIR__ . '/crm-lib.php';
require __DIR__ . '/stats-lib.php';
require __DIR__ . '/team-lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
wv_start_sessie();
$wie = wv_gebruiker();
if (!$wie) { http_response_code(401); echo '{"ok":false,"fout":"uitgelogd"}'; exit; }

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $in = json_decode((string)file_get_contents('php://input'), true);
    if (!is_array($in) || !hash_equals((string)($_SESSION['csrf'] ?? ''), (string)($in['csrf'] ?? ''))) { http_response_code(403); echo '{"ok":false,"fout":"csrf"}'; exit; }
    $k = kantoor(); $actie = (string)($in['actie'] ?? ''); $naam = kantoor_naam($wie); $ikben = kantoor_wie($wie);
    $agent = in_array($in['wie'] ?? '', WV_KANTOOR_TEAM, true) ? $in['wie'] : '';
    $txt = wv_crm_schoon($in['txt'] ?? '', 300);
    if (str_starts_with($actie, 'kost_')) {
        if (!kosten_actie($actie, $in, $naam, $k)) { http_response_code(400); echo '{"ok":false}'; exit; }
    } elseif ($actie === 'nieuw' && $agent && $txt !== '') {
        $id = 't' . time() . bin2hex(random_bytes(2));
        $k['taken'][] = ['id' => $id, 'wie' => $agent, 'txt' => $txt, 'status' => 'open', 't' => time(), 'door' => $naam];
        kantoor_log($k, $agent, "kreeg van $naam: $txt");
        // Ook als teambericht: de agent leest het aan het begin van de volgende ronde.
        wv_team_bericht($ikben ?: 'portaal', $agent, 'Taak: ' . $txt, $id);
    } elseif (($actie === 'klaar' || $actie === 'weg' || $actie === 'terug') && ($id = (string)($in['id'] ?? '')) !== '') {
        foreach ($k['taken'] as $i => $t) if ($t['id'] === $id) {
            if ($actie === 'weg') { unset($k['taken'][$i]); kantoor_log($k, $t['wie'], 'taak verwijderd: ' . $t['txt']); }
            elseif ($actie === 'klaar') { $k['taken'][$i]['status'] = 'klaar'; $k['taken'][$i]['klaar'] = time(); kantoor_log($k, $t['wie'], 'klaar: ' . $t['txt']); }
            else { $k['taken'][$i]['status'] = 'open'; kantoor_log($k, $t['wie'], 'weer open: ' . $t['txt']); }
            wv_team_taak_bericht($id, $actie);
        }
        $k['taken'] = array_values($k['taken']);
    } elseif ($actie === 'brief' && $agent) {
        $k['briefs'][$agent] = wv_crm_schoon($in['txt'] ?? '', 1200);
        kantoor_log($k, $agent, "rolomschrijving bijgewerkt door $naam");
    } elseif ($actie === 'overleg' && $agent) {
        kantoor_log($k, $agent, "$naam loopt langs voor overleg");
    } elseif ($actie === 'bericht' && $txt !== '') {
        // Bericht van Andy of Alex aan het team of aan een collega. $txt is al opgeschoond (max 300 tekens).
        if (!wv_team_bericht($ikben ?: 'portaal', (string)($in['aan'] ?? 'team'), $txt)) { http_response_code(400); echo '{"ok":false}'; exit; }
    } elseif ($actie === 'gelezen') {
        $k['gelezen'][$ikben ?: 'beide'] = time();
    } else { http_response_code(400); echo '{"ok":false}'; exit; }
    // klaar-taken ouder dan 30 dagen opruimen
    $k['taken'] = array_values(array_filter($k['taken'], fn($t) => $t['status'] === 'open' || ($t['klaar'] ?? time()) > time() - 30 * 86400));
    wv_schrijf('kantoor', $k);
}

// ---------- staat opbouwen ----------
$k = kantoor(); $nu = time();
$auto = [];
// Hunter: echte activiteit van de laatste uren
$log = wv_agent_log(); $laatst = wv_agent_laatst(); $rondes = wv_agent_rondes();
$recent = array_values(array_filter($log, fn($l) => (int)$l['t'] > $nu - 3 * 3600));
if ($recent) { $l = $recent[0]; $auto[] = ['id' => 'a-hunter', 'wie' => 'hunter', 'txt' => 'Live: ' . implode(' · ', array_filter([$l['soort'] === 'ronde' ? '' : (WV_AGENT_SOORT[$l['soort']] ?? ''), $l['bedrijf'], $l['tekst']], 'strlen')), 'status' => 'open', 'auto' => 1]; }
// Lotte: nieuwe aanvragen en prospects die geantwoord hebben
foreach (wv_leads() as $l) if (($l['status'] ?? '') === 'nieuw') $auto[] = ['id' => 'a-l' . $l['id'], 'wie' => 'lotte', 'txt' => 'Nieuwe aanvraag oppakken: ' . ($l['bedrijf'] ?: $l['naam']), 'status' => 'open', 'auto' => 1];
$pros = wv_prospects();
foreach ($pros as $p) if (($p['status'] ?? '') === 'geantwoord') $auto[] = ['id' => 'a-p' . $p['id'], 'wie' => 'lotte', 'txt' => 'Reactie beantwoorden: ' . $p['bedrijf'], 'status' => 'open', 'auto' => 1];
// Sophie: zolang er nog iets te verrekenen valt, staat dat bij haar open
$ko = kosten(); $saldo = kosten_saldo($ko); $kMaand = kosten_maand($ko);
if ($saldo !== 0) $auto[] = ['id' => 'a-kosten', 'wie' => 'sophie', 'txt' => 'Verrekening klaarzetten: ' . kosten_zin($saldo), 'status' => 'open', 'auto' => 1];
$auto = array_slice($auto, 0, 12);

$vandaag = date('Y-m-d');
$hVandaag = ['gevonden' => 0, 'gemaild' => 0];
foreach ($log as $l) { if (date('Y-m-d', (int)$l['t']) !== $vandaag) break; if (isset($hVandaag[$l['soort']])) $hVandaag[$l['soort']]++; }
$s = wv_stats_overzicht();
echo json_encode([
    'ok' => true, 'nu' => $nu, 'ik' => kantoor_naam($wie),
    'feed' => wv_team_feed($k), 'laatst' => (object)wv_team_laatst($k), 'volgende' => (object)wv_team_volgende(), 'ongelezen' => wv_team_ongelezen($k, kantoor_wie($wie)), 'gelezen' => (int)($k['gelezen'][kantoor_wie($wie) ?: 'beide'] ?? 0),
    'concepten' => wv_team_concepten($pros), 'keten' => WV_KETEN,
    'kosten' => ['items' => array_slice($ko['items'], -500), 'verrekend' => array_slice($ko['verrekend'], -100), 'saldo' => $saldo, 'zin' => kosten_zin($saldo), 'maand' => $kMaand, 'soorten' => WV_KOSTEN_SOORT, 'ikben' => kantoor_wie($wie)],
    'taken' => array_merge($k['taken'], $auto), 'briefs' => (object)$k['briefs'],
    'hunter' => [
        'actief' => $laatst > $nu - 4 * 86400, 'laatst' => $laatst, 'vandaag' => $hVandaag,
        'ronde' => $rondes[0] ?? null,
        'regels' => array_map(fn($l) => ['t' => (int)$l['t'], 'soort' => WV_AGENT_SOORT[$l['soort']] ?? $l['soort'], 'tekst' => $l['tekst'], 'bedrijf' => $l['bedrijf']], array_slice($log, 0, 12)),
    ],
    'cijfers' => [
        'prospects' => count($pros), 'bellen' => count(wv_bellijst()['nu'] ?? []),
        'aanvragen' => count(array_filter(wv_leads(), fn($l) => ($l['status'] ?? '') === 'nieuw')),
        'bezoekers7' => (int)($s['week']['b'] ?? 0),
    ],
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
