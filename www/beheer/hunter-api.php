<?php
// Koppeling voor de hunter-agent. Alleen met de juiste sleutel (zie hunter-config.php).
//   ?k=SLEUTEL&a=lijst                         -> alle bekende bedrijven (om dubbel benaderen te voorkomen)
//   ?k=SLEUTEL&a=nieuw&bedrijf=..&plaats=..&branche=..&url=..&mail=..&kanaal=..&status=gemaild|klaar|bellen&notitie=..
//   ?k=SLEUTEL&a=status&bedrijf=..&status=geen|geantwoord&notitie=..
//   Extra velden bij nieuw/status: contact, rol, telefoon, reden (waarom gekozen), onderwerp + bericht (de verstuurde mail)
//   ?k=SLEUTEL&a=ronde&gezocht=..&bekeken=..&gevonden=..&gemaild=..&notitie=..   -> samenvatting van een ronde
//   ?k=SLEUTEL&a=log&soort=notitie|fout&tekst=..                                  -> losse activiteit
//   ?k=SLEUTEL&a=stats                                                            -> bezoekersstatistieken + trechter (JSON, alleen lezen)
//   ?k=SLEUTEL&a=aanvul&bedrijf=..&veld=bericht|notitie|reden&deel=1&tekst=..     -> lange tekst in stukjes
//       (WebFetch kan alleen korte GET-adressen; deel=1 begint, deel=2,3,.. plakken eraan vast. Bij bericht mag
//        deel=1 ook onderwerp=.. en mail=.. bevatten. Spaties en nieuwe regels aan het begin en eind blijven staan.)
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
        if ($a === 'nieuw' && !empty($r['nieuw'])) wv_agent_noteer('gevonden', implode(' in ', array_filter([trim((string)($in['branche'] ?? '')), trim((string)($in['plaats'] ?? ''))], 'strlen')) .(!empty($in['reden']) ? ' · ' . $in['reden'] : ''), $bedrijf, $r['id']);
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
if ($a === 'aanvul') {
    $alle = wv_prospects();
    $i = wv_prospect_zoek($alle, wv_crm_schoon($in['bedrijf'] ?? '', 120));
    if ($i === null) { echo "FOUT: bedrijf onbekend, eerst a=nieuw\n"; exit; }
    $veld = (string)($in['veld'] ?? ''); $deel = max(1, (int)($in['deel'] ?? 1));
    $stuk = mb_substr(str_replace(["\r", "\0"], '', (string)($in['tekst'] ?? '')), 0, 1000);   // niet trimmen: stukjes worden letterlijk aan elkaar geplakt
    $p = &$alle[$i];
    if ($veld === 'bericht') {
        $p['berichten'] = $p['berichten'] ?? [];
        $n = count($p['berichten']);
        if ($deel === 1 || $n === 0) {
            $p['berichten'][] = ['t' => time(), 'onderwerp' => wv_crm_schoon($in['onderwerp'] ?? '', 160), 'tekst' => mb_substr($stuk, 0, 4000), 'aan' => wv_crm_schoon($in['mail'] ?? ($p['mail'] ?? ''), 160)];
            $p['berichten'] = array_slice($p['berichten'], -10);
            wv_agent_noteer('gemaild', (!empty($in['onderwerp']) ? '"' . wv_crm_schoon($in['onderwerp'], 160) . '"' : 'Mail verstuurd') . (!empty($p['mail']) ? ' naar ' . $p['mail'] : ''), $p['bedrijf'], $p['id']);
        } else {
            $p['berichten'][$n - 1]['tekst'] = mb_substr($p['berichten'][$n - 1]['tekst'] . $stuk, 0, 4000);
        }
    } elseif ($veld === 'notitie' || $veld === 'reden') {
        $max = $veld === 'notitie' ? 2000 : 300;
        $oud = (string)($p[$veld] ?? '');
        $p[$veld] = mb_substr($deel === 1 ? ($oud !== '' && $veld === 'notitie' ? $oud . "\n" : '') . $stuk : $oud . $stuk, 0, $max);
    } else { echo "FOUT: veld moet bericht, notitie of reden zijn\n"; exit; }
    $p['bijgewerkt'] = time();
    unset($p);
    wv_schrijf('prospects', $alle);
    echo "OK aangevuld ($veld, deel $deel)\n"; exit;
}
if ($a === 'stats') {
    // Alleen lezen, voor de analytics- en SEO-agent: bezoekers, bronnen, acties, A/B-tellingen en de prospect-trechter.
    require __DIR__ . '/stats-lib.php';
    header('Content-Type: application/json; charset=utf-8');
    $o = wv_stats_overzicht();
    foreach (['vandaag', 'week', 'maand'] as $p) { foreach (['pag', 'bron'] as $x) $o[$p][$x] = array_slice($o[$p][$x], 0, 25, true); }
    $gisteren = wv_stats_dagen(2); $o['gisteren'] = wv_stats_samen([reset($gisteren)]);
    $tr = [];
    foreach (wv_prospects() as $p) { $st = (string)($p['status'] ?? ''); $tr[$st] = ($tr[$st] ?? 0) + 1; }
    $o['prospects'] = $tr;
    echo json_encode(['ok' => true, 'site' => 'wenvwebsites.nl'] + $o, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}
if ($a === 'log') {
    $tekst = wv_crm_schoon($in['tekst'] ?? '', 400);
    if ($tekst !== '') wv_agent_noteer((string)($in['soort'] ?? 'notitie'), $tekst, (string)($in['bedrijf'] ?? ''));
    echo "OK\n"; exit;
}
http_response_code(400); echo "onbekende actie\n";
