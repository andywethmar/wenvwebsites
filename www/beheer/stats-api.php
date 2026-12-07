<?php
// Alleen-lezen statistieken voor het lokale W&V-kantoor op je eigen computer.
// Aanroep: stats-api.php?k=<sleutel uit Beheer > Statistieken>. Zonder juiste sleutel: niets.
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/lib.php';
require __DIR__ . '/stats-lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
// Alleen je eigen computer (localhost) mag dit vanuit een browser ophalen.
$o = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
if (preg_match('#^http://(localhost|127\.0\.0\.1)(:\d+)?$#', $o)) { header('Access-Control-Allow-Origin: ' . $o); header('Vary: Origin'); }

$k = (string)($_GET['k'] ?? '');
$s = wv_lees('stats-sleutel', []);
if ($k === '' || empty($s['k']) || !hash_equals((string)$s['k'], $k)) { usleep(300000); http_response_code(403); echo '{"ok":false}'; exit; }
$o = wv_stats_overzicht();
foreach (['vandaag', 'week', 'maand'] as $p) { foreach (['pag', 'bron'] as $x) $o[$p][$x] = array_slice($o[$p][$x], 0, 10, true); }
echo json_encode(['ok' => true, 'site' => 'wenvwebsites.nl'] + $o, JSON_UNESCAPED_UNICODE);
