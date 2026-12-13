<?php
// Eenmalige controle: bestaat er al een .htaccess in de hoofdmap, en wat staat erin? Verwijdert zichzelf met &del=1.
define('WV_BEHEER', true);
require __DIR__ . '/hunter-config.php';
$k = (string)($_GET['k'] ?? '');
if (!WV_HUNTER_SLEUTEL || !hash_equals(WV_HUNTER_SLEUTEL, $k)) { http_response_code(403); echo "geen toegang\n"; exit; }
header('Content-Type: text/plain; charset=utf-8');
$f = dirname(__DIR__) . '/.htaccess';
echo is_file($f) ? "BESTAAT\n" . file_get_contents($f) : "GEEN\n";
echo "\nSERVER: " . ($_SERVER['SERVER_SOFTWARE'] ?? '?') . "\n";
if (isset($_GET["del"])) { @unlink(__DIR__ . "/htcheck.php"); @unlink(__FILE__); }
