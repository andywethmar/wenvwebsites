<?php
// Team-kantoor: gedeelde taken en briefs van het AI-team, plus de echte activiteit uit het portaal
// (Hunter, aanvragen, cijfers). Alleen voor ingelogde gebruikers, schrijven alleen met CSRF-token.
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/lib.php';
require __DIR__ . '/crm-lib.php';
require __DIR__ . '/stats-lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

wv_start_sessie();
$wie = wv_gebruiker();
if (!$wie || !isset(wv_accounts()[$wie])) { http_response_code(401); echo '{"ok":false,"fout":"niet ingelogd"}'; exit; }

const WV_TEAM_AGENTS = ['noor', 'hunter', 'sanne', 'daan', 'sem', 'lotte', 'mila', 'fenna', 'iris', 'bram'];

function wv_team_directeur(string $wie): string { $n = strtolower(wv_naam_van($wie)); return isset(WV_TEAM[$n]) ? $n : 'andy'; }
function wv_team_log(string $who, string $txt, string $soort = 'taak'): void
{
    $l = wv_lees('team-log', []);
    array_unshift($l, ['t' => time(), 'who' => $who, 'txt' => wv_crm_schoon($txt, 300), 'soort' => $soort]);
    wv_schrijf('team-log', array_slice($l, 0, 300));
}

function wv_team_state(string $wie): array
{
    $taken = wv_lees('team-taken', []);
    $briefs = wv_lees('team-briefs', []);
    $ev = [];
    foreach (wv_lees('team-log', []) as $l) $ev[] = ['t' => (int)$l['t'], 'who' => $l['who'], 'txt' => $l['txt'], 'soort' => $l['soort']];
    // Hunter: wat de agent echt deed
    $pros = wv_prospects();
    $regio = [];
    foreach ($pros as $p) $regio[$p['id']] = wv_prospect_wie($p);
    foreach (array_slice(wv_agent_log(), 0, 60) as $l) {
        $s = $l['soort'] ?? 'notitie';
        $tekst = match ($s) {
            'gemaild' => 'mailde ' . ($l['bedrijf'] ?: 'een prospect'),
            'gevonden' => 'vond ' . ($l['bedrijf'] ?: 'een nieuw bedrijf'),
            'antwoord' => 'kreeg een reactie van ' . ($l['bedrijf'] ?: 'een prospect'),
            'ronde' => 'rondde een zoekronde af',
            'status' => ($l['bedrijf'] ? $l['bedrijf'] . ': ' : '') . mb_substr((string)$l['tekst'], 0, 120),
            'fout' => 'liep tegen een probleem aan: ' . mb_substr((string)$l['tekst'], 0, 120),
            default => mb_substr((string)$l['tekst'], 0, 140),
        };
        $ev[] = ['t' => (int)$l['t'], 'who' => 'hunter', 'txt' => $tekst, 'soort' => 'hunter-' . $s, 'naar' => $regio[$l['id'] ?? ''] ?? 'andy'];
    }
    // Aanvragen via het formulier: Lotte
    $leads = wv_leads();
    foreach (array_slice($leads, 0, 30) as $l) $ev[] = ['t' => (int)$l['tijd'], 'who' => 'lotte', 'txt' => 'nieuwe aanvraag van ' . (($l['bedrijf'] ?? '') ?: ($l['naam'] ?? 'iemand')), 'soort' => 'aanvraag', 'naar' => wv_regio_wie((string)($l['plaats'] ?? ''))];
    usort($ev, fn($a, $b) => $b['t'] <=> $a['t']);
    $ev = array_slice($ev, 0, 60);
    $st = wv_stats_overzicht();
    $mail7 = 0; $antw = 0;
    foreach ($pros as $p) { if (!empty($p['gemaild']) && $p['gemaild'] > time() - 7 * 86400) $mail7++; if (($p['status'] ?? '') === 'geantwoord') $antw++; }
    return [
        'ok' => true,
        'me' => wv_team_directeur($wie),
        'csrf' => $_SESSION['csrf'],
        'taken' => array_values($taken),
        'briefs' => $briefs,
        'events' => $ev,
        'hunter' => ['laatst' => wv_agent_laatst(), 'prospects' => count($pros), 'gemaild7' => $mail7, 'antwoord' => $antw],
        'aanvragen' => ['nieuw' => count(array_filter($leads, fn($l) => ($l['status'] ?? '') === 'nieuw'))],
        'bezoek' => ['vandaag' => (int)($st['vandaag']['b'] ?? 0), 'week' => (int)($st['week']['b'] ?? 0)],
        'nu' => time(),
    ];
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $in = json_decode((string)file_get_contents('php://input'), true);
    if (!is_array($in) || !is_string($in['csrf'] ?? null) || !hash_equals($_SESSION['csrf'] ?? '', $in['csrf'])) { http_response_code(403); echo '{"ok":false,"fout":"verlopen, ververs de pagina"}'; exit; }
    $dir = wv_team_directeur($wie);
    $naam = WV_TEAM[$dir][0];
    $taken = wv_lees('team-taken', []);
    $a = (string)($in['a'] ?? '');
    if ($a === 'taak') {
        $voor = (string)($in['voor'] ?? '');
        $txt = wv_crm_schoon($in['txt'] ?? '', 240);
        if (!in_array($voor, WV_TEAM_AGENTS, true) || $txt === '') { http_response_code(400); echo '{"ok":false}'; exit; }
        $t = ['id' => 't' . date('ymdHis') . bin2hex(random_bytes(2)), 'voor' => $voor, 'txt' => $txt, 'status' => 'open', 'door' => $dir, 't' => time()];
        $taken[] = $t;
        wv_schrijf('team-taken', array_slice($taken, -400));
        wv_team_log($dir, 'gaf ' . ucfirst($voor) . ' een taak: ' . $txt);
    } elseif ($a === 'klaar' || $a === 'weg') {
        $id = (string)($in['id'] ?? '');
        foreach ($taken as $i => $t) {
            if (($t['id'] ?? '') !== $id) continue;
            if ($a === 'klaar') { $taken[$i]['status'] = 'klaar'; $taken[$i]['klaar'] = time(); wv_team_log($t['voor'], 'klaar: ' . $t['txt']); }
            else array_splice($taken, $i, 1);
            break;
        }
        wv_schrijf('team-taken', array_values($taken));
    } elseif ($a === 'brief') {
        $voor = (string)($in['voor'] ?? '');
        if (!in_array($voor, WV_TEAM_AGENTS, true)) { http_response_code(400); echo '{"ok":false}'; exit; }
        $b = wv_lees('team-briefs', []);
        $b[$voor] = wv_crm_schoon($in['txt'] ?? '', 1200);
        wv_schrijf('team-briefs', $b);
    } elseif ($a === 'overleg') {
        $ids = array_values(array_filter((array)($in['ids'] ?? []), fn($x) => is_string($x) && (in_array($x, WV_TEAM_AGENTS, true) || isset(WV_TEAM[$x]))));
        if ($ids) wv_team_log($dir, (!empty($in['stop']) ? 'sloot het overleg af' : 'startte een overleg met ' . implode(', ', array_map('ucfirst', $ids))), 'overleg');
    } else { http_response_code(400); echo '{"ok":false}'; exit; }
}
echo json_encode(wv_team_state($wie), JSON_UNESCAPED_UNICODE);
