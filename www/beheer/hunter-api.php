<?php
// Koppeling voor de hunter-agent. Alleen met de juiste sleutel (zie hunter-config.php).
//   ?k=SLEUTEL&a=lijst                         -> alle bekende bedrijven (om dubbel benaderen te voorkomen)
//   ?k=SLEUTEL&a=nieuw&bedrijf=..&plaats=..&branche=..&url=..&mail=..&kanaal=..&status=gemaild|klaar|bellen&notitie=..
//   ?k=SLEUTEL&a=status&bedrijf=..&status=geen|geantwoord&notitie=..
//   Extra velden bij nieuw/status: contact, rol, telefoon, reden (waarom gekozen), onderwerp + bericht (de verstuurde mail)
//   ?k=SLEUTEL&a=ronde&gezocht=..&bekeken=..&gevonden=..&gemaild=..&notitie=..   -> samenvatting van een ronde
//   ?k=SLEUTEL&a=log&soort=notitie|fout&tekst=..                                  -> losse activiteit
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/lib.php';
require __DIR__ . '/crm-lib.php';
require __DIR__ . '/hunter-config.php';

header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');

if (($_GET['a'] ?? '') === 'ping') { echo "OK pong\n"; exit; }
$k = (string)($_GET['k'] ?? $_POST['k'] ?? '');
if (!WV_HUNTER_SLEUTEL || !hash_equals(WV_HUNTER_SLEUTEL, $k)) { usleep(400000); http_response_code(403); echo "geen toegang\n"; exit; }
$in = $_GET + $_POST;
$a = (string)($in['a'] ?? 'lijst');
wv_agent_contact();

if ($a === 'lijst') {
    echo "BEKENDE BEDRIJVEN (niet opnieuw benaderen)\n";
    foreach (wv_prospects() as $p) echo '- ' . $p['bedrijf'] . ($p['plaats'] ? ' (' . $p['plaats'] . ')' : '') . ' | ' . ($p['url'] ?: '-') . ' | status: ' . $p['status'] . "\n";
    exit;
}
if ($a === 'nieuw' || $a === 'status') {
    $r = wv_prospect_opslaan($in, 'hunter');
    $bedrijf = wv_crm_schoon($in['bedrijf'] ?? '', 120); $st = (string)($in['status'] ?? '');
    if ($r['ok']) {
        if ($a === 'nieuw' && !empty($r['nieuw'])) wv_agent_noteer('gevonden', trim(($in['branche'] ?? '') . ' in ' . ($in['plaats'] ?? ''), ' in') . (!empty($in['reden']) ? ' · ' . $in['reden'] : ''), $bedrijf, $r['id']);
        if ($st === 'gemaild' && !empty($in['bericht'])) wv_agent_noteer('gemaild', (!empty($in['onderwerp']) ? '"' . $in['onderwerp'] . '"' : 'Mail verstuurd') . (!empty($in['mail']) ? ' naar ' . $in['mail'] : ''), $bedrijf, $r['id']);
        elseif ($st === 'geantwoord') wv_agent_noteer('antwoord', 'Heeft geantwoord' . (!empty($in['notitie']) ? ': ' . $in['notitie'] : ''), $bedrijf, $r['id']);
        elseif ($a === 'status' && $st) wv_agent_noteer('status', 'Status: ' . (WV_PROS_STATUS[$st] ?? $st) . (!empty($in['notitie']) ? ' · ' . $in['notitie'] : ''), $bedrijf, $r['id']);
    }
    wv_log('hunter', ($a === 'nieuw' ? 'Prospect gemeld: ' : 'Status gemeld: ') . wv_crm_schoon($in['bedrijf'] ?? '', 80));
    echo ($r['ok'] ? 'OK' : 'FOUT') . ' ' . ($r['nieuw'] ?? false ? 'nieuw opgeslagen' : 'bijgewerkt') . (isset($r['let_op']) ? ' (' . $r['let_op'] . ')' : '') . (isset($r['fout']) ? ': ' . $r['fout'] : '') . "\n";
    exit;
}
if ($a === 'ronde') {
    wv_agent_ronde($in);
    wv_agent_noteer('ronde', 'Ronde klaar: ' . (int)($in['bekeken'] ?? 0) . ' bekeken, ' . (int)($in['gevonden'] ?? 0) . ' gevonden, ' . (int)($in['gemaild'] ?? 0) . ' gemaild' . (!empty($in['gezocht']) ? ' · ' . $in['gezocht'] : ''));
    echo "OK ronde opgeslagen\n"; exit;
}
if ($a === 'log') {
    $tekst = wv_crm_schoon($in['tekst'] ?? '', 400);
    if ($tekst !== '') wv_agent_noteer((string)($in['soort'] ?? 'notitie'), $tekst, (string)($in['bedrijf'] ?? ''));
    echo "OK\n"; exit;
}
http_response_code(400); echo "onbekende actie\n";
