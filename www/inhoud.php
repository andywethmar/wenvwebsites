<?php
// Levert de teksten uit het beheer aan de site (index.html laadt dit als script).
// Bestaat er nog niets, dan gebruikt de site de teksten die in index.html staan.
// Ook de openbare koppelingen (socials, Google Ads, Meta) komen hier vandaan.
declare(strict_types=1);
define('WV_BEHEER', true);
header('Content-Type: application/javascript; charset=utf-8');
header('Cache-Control: no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');
require __DIR__ . '/beheer/lib.php';
require __DIR__ . '/beheer/velden.php';
require __DIR__ . '/beheer/groei-lib.php';
$vlag = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT;
echo 'window.WV_GROEI=' . (json_encode(wv_groei_voor_site(), $vlag) ?: '{}') . ";\n";
$op = wv_lees('inhoud', null);
$json = $op ? json_encode(wv_voor_site(wv_inhoud()), $vlag) : null;
echo 'window.WV_INHOUD=' . ($json ?: 'null') . ";\n";
// Na het antwoord aan de bezoeker: hooguit eens per 10 minuten kijken of er een update klaarstaat op GitHub.
if (function_exists('fastcgi_finish_request') && is_file(__DIR__ . '/beheer/update-lib.php')) {
    fastcgi_finish_request();
    require __DIR__ . '/beheer/update-lib.php';
    try { wv_update_auto('automatisch'); } catch (Throwable $e) {}
    // en om het half uur meten of alles werkt, met in de nacht een back-up van het portaal (Gezondheid op de pagina Team)
    try { foreach (['crm-lib', 'stats-lib', 'team-lib', 'agents-lib'] as $b) require_once __DIR__ . "/beheer/$b.php"; wv_agents_achtergrond(); } catch (Throwable $e) {}
}
