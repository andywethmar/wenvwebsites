<?php
// Bezoekersstatistieken van wenvwebsites.nl, zonder cookies en zonder externe diensten.
// De site stuurt per bekeken pagina een klein signaal hierheen. Opgeslagen worden alleen tellingen per dag:
// paginaweergaven, unieke bezoekers (via een hash met een zout dat elke dag wisselt, dus niet te herleiden),
// pagina's, herkomst (alleen de domeinnaam), apparaat en een paar acties (aanvraag, WhatsApp, mail).
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/beheer/lib.php';

header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); exit; }

$ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
if ($ua === '' || preg_match('/bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|pingdom|uptime|curl|wget|python|java\//i', $ua)) { http_response_code(204); exit; }

// Alleen vanaf de eigen site.
$kaal = fn(string $h) => preg_replace('/^www\./', '', preg_replace('/:\d+$/', '', strtolower($h)));
$host = $kaal((string)($_SERVER['HTTP_HOST'] ?? ''));
$herkomst = (string)($_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? ''));
if ($herkomst !== '' && $kaal((string)parse_url($herkomst, PHP_URL_HOST)) !== $host) { http_response_code(204); exit; }

$in = json_decode((string)file_get_contents('php://input', false, null, 0, 2048), true);
if (!is_array($in)) { http_response_code(204); exit; }

$schoon = fn($s, int $max) => mb_substr(preg_replace('/[^\p{L}\p{N}._\-\/]/u', '', (string)$s) ?? '', 0, $max);
$pagina = $schoon($in['p'] ?? 'home', 30) ?: 'home';
$actie  = $schoon($in['e'] ?? '', 20);
$taal   = ($in['l'] ?? '') === 'en' ? 'en' : 'nl';
$breed  = (int)($in['w'] ?? 0);
$apparaat = $breed > 0 && $breed < 700 ? 'mobiel' : ($breed >= 700 && $breed < 1100 ? 'tablet' : 'desktop');
$bron = '';
if (!empty($in['r'])) {
    $rh = $kaal((string)parse_url((string)$in['r'], PHP_URL_HOST));
    if ($rh !== '' && $rh !== $host) $bron = mb_substr(preg_replace('/[^a-z0-9.\-]/', '', $rh) ?? '', 0, 60);
}
$utm = $schoon($in['u'] ?? '', 40);   // ?utm_source=... of ?bron=..., bijv. voor advertenties
if ($utm !== '') $bron = 'campagne: ' . $utm;

// Dagzout: wisselt elke dag, wordt niet bewaard na die dag.
$dag = date('Y-m-d');
$zout = wv_lees('stats-zout', []);
if (($zout['dag'] ?? '') !== $dag) { $zout = ['dag' => $dag, 'z' => bin2hex(random_bytes(16))]; wv_schrijf('stats-zout', $zout); }
$bezoeker = substr(hash('sha256', $zout['z'] . '|' . wv_ip() . '|' . $ua), 0, 12);

$naam = 'stats-' . date('Y-m');
$slot = fopen(WV_DATA . '/.stats.lock', 'c');
if ($slot) flock($slot, LOCK_EX);
$st = wv_lees($naam, []);
$d = $st[$dag] ?? ['v' => 0, 'b' => [], 'pag' => [], 'bron' => [], 'app' => [], 'taal' => [], 'act' => []];

if ($actie !== '') {
    $d['act'][$actie] = ($d['act'][$actie] ?? 0) + 1;
} else {
    $d['v']++;
    $d['b'][$bezoeker] = 1;
    $d['pag'][$pagina] = ($d['pag'][$pagina] ?? 0) + 1;
    $d['app'][$apparaat] = ($d['app'][$apparaat] ?? 0) + 1;
    $d['taal'][$taal] = ($d['taal'][$taal] ?? 0) + 1;
    if ($bron !== '' && count($d['bron']) < 200) $d['bron'][$bron] = ($d['bron'][$bron] ?? 0) + 1;
}
// Bescherming tegen opvullen: hooguit 50.000 bezoekers-hashes per dag.
if (count($d['b']) > 50000) $d['b'] = array_slice($d['b'], 0, 50000, true);
$st[$dag] = $d;
wv_schrijf($naam, $st);
if ($slot) { flock($slot, LOCK_UN); fclose($slot); }
http_response_code(204);
