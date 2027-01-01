<?php
// Koppeling voor de hunter-agent. Alleen met de juiste sleutel (zie hunter-config.php).
//   ?k=SLEUTEL&a=lijst                         -> alle bekende bedrijven (om dubbel benaderen te voorkomen)
//   ?k=SLEUTEL&a=nieuw&bedrijf=..&plaats=..&branche=..&url=..&mail=..&kanaal=..&status=gemaild|klaar|bellen&notitie=..
//   ?k=SLEUTEL&a=status&bedrijf=..&status=geen|geantwoord&notitie=..[&mail=..]
//       (status zoekt het bedrijf op naam en anders op mailadres; lijkt de naam op een bekend bedrijf, dan slaat hij niets op en noemt hij de kandidaten)
//   Extra velden bij nieuw/status: contact, rol, telefoon, reden (waarom gekozen), onderwerp + bericht (de verstuurde mail),
//       variant (AV, AL, WV of WL: welke mail van de A/B-test) en door (hunter)
//   ?k=SLEUTEL&a=draaiboek                     -> doelgroep, branches, plaatsen en de mailteksten per variant (zie draaiboek.php)
//   ?k=SLEUTEL&a=start                         -> werkwijze, draaiboek, overleg en lijst in een antwoord (eindigt op "== EINDE ==")
//   k=SLEUTEL&a=reeks&id=..&reeks=[{..},{..}]  -> meerdere meldingen (nieuw, status, check, overleg, ronde, log) in een POST; zelfde id wordt niet herhaald
//   ?k=SLEUTEL&a=ronde&gezocht=..&bekeken=..&gevonden=..&gemaild=..&notitie=..   -> samenvatting van een ronde
//   ?k=SLEUTEL&a=log&soort=notitie|fout&tekst=..                                  -> losse activiteit
//   ?k=SLEUTEL&a=concept[&bedrijf=..&fase=..&wie=..&link=..]  -> concept-keten lezen of een fase zetten
//   ?k=SLEUTEL&a=overleg[&wie=..&aan=..&tekst=..]            -> teamnotities lezen of schrijven
//   ?k=SLEUTEL&a=les&wie=..&tekst=..                          -> een les voorstellen (Andy of Alex keurt hem goed in het portaal)
//   ?k=SLEUTEL&a=kennis[&id=..]                               -> de notities van Andy en Alex voluit
//   Overal mag &wie=<naam> bij: dan ziet het portaal dat de ronde van die agent loopt.
//   ?k=SLEUTEL&a=stats                                                            -> bezoekersstatistieken + trechter (JSON, alleen lezen)
//   ?k=SLEUTEL&a=aanvul&bedrijf=..&veld=bericht|notitie|reden&deel=1&tekst=..     -> lange tekst in stukjes
//       (WebFetch kan alleen korte GET-adressen; deel=1 begint, deel=2,3,.. plakken eraan vast. Bij bericht mag
//        deel=1 ook onderwerp=.. en mail=.. bevatten. Spaties en nieuwe regels aan het begin en eind blijven staan.)
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/lib.php';
require __DIR__ . '/crm-lib.php';
require __DIR__ . '/stats-lib.php';
require __DIR__ . '/team-lib.php';
require __DIR__ . '/agents-lib.php';
require __DIR__ . '/hunter-config.php';

header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');

if (($_GET['a'] ?? '') === 'ping') { echo "OK pong\n"; exit; }
$k = (string)($_GET['k'] ?? $_POST['k'] ?? '');
if (!WV_HUNTER_SLEUTEL || !hash_equals(WV_HUNTER_SLEUTEL, $k)) { usleep(400000); http_response_code(403); echo "geen toegang\n"; exit; }
$in = $_GET + $_POST;
wv_agent_contact();
// na het antwoord, zodat de agent er niet op wacht: meten of alles werkt en in de nacht een back-up
register_shutdown_function(function () { if (function_exists('fastcgi_finish_request')) { fastcgi_finish_request(); try { wv_agents_achtergrond(); } catch (Throwable $e) {} } });

const WV_TEAM_AGENTS = ['noor', 'hunter', 'finn', 'sanne', 'daan', 'sem', 'lotte', 'mila', 'fenna', 'iris', 'bram', 'bob', 'sophie', 'jesse'];
const WV_CONCEPT_FASE = ['factcheck' => 'Bram: factcheck', 'ontwerp' => 'Sanne: ontwerp', 'controle' => 'Noor: eindcontrole', 'goedgekeurd' => 'Hunter: mail maken',
    'mailklaar' => 'Andy: mail beoordelen', 'verstuurd' => 'Verstuurd', 'afgekeurd' => 'Afgekeurd'];
// Alle namen die mogen melden: het vaste team en de collega's die in het portaal zijn aangenomen.
function wv_api_namen(): array { return array_merge(WV_TEAM_AGENTS, array_keys(wv_team_nieuw())); }
function wv_team_log(string $wie, string $txt): void
{
    $k = wv_lees('kantoor', null);
    if (!is_array($k) || !isset($k['log']) || !in_array($wie, wv_api_namen(), true)) return;
    array_unshift($k['log'], ['t' => time(), 'wie' => $wie, 'txt' => wv_crm_schoon($txt, 300)]);
    $k['log'] = array_slice($k['log'], 0, 80);
    wv_schrijf('kantoor', $k);
}

// Een actie uitvoeren. Staat in een functie, zodat a=start en a=reeks er meerdere in een aanroep kunnen doen.
function wv_api_actie(array $in): void
{
    $a = (string)($in['a'] ?? 'lijst');

    if ($a === 'lijst') {
        echo "BEKENDE BEDRIJVEN (niet opnieuw benaderen)\n";
        foreach (wv_prospects() as $p) echo '- ' . $p['bedrijf'] . ($p['plaats'] ? ' (' . $p['plaats'] . ')' : '') . ' | ' . ($p['url'] ?: (($p['site_check'] ?? '') === 'geen' ? 'geen site (gecontroleerd)' : 'SITE NOG CHECKEN')) . ' | status: ' . $p['status'] . (!empty($p['gesloten']) ? ' (permanent gesloten)' : '') . ' | gecontroleerd: ' . (!empty($p['gecheckt']) ? date('d-m', (int)$p['gecheckt']) : 'nooit') . "\n";
        return;
    }
    if ($a === 'check') {
        // Controle van een bestaand bedrijf: website (url=.. of site=geen) en of het nog bestaat (gesloten=1).
        // Meerdere tegelijk: lijst=bedrijf|url-of-geen|gesloten;;bedrijf|url-of-geen|gesloten
        $alle = wv_prospects(); $rijen = [];
        if (!empty($in['lijst'])) foreach (explode(';;', (string)$in['lijst']) as $r) { $d = array_map('trim', explode('|', $r)); if (($d[0] ?? '') !== '') $rijen[] = $d; }
        else $rijen[] = [(string)($in['bedrijf'] ?? ''), (string)($in['url'] ?? (($in['site'] ?? '') === 'geen' ? 'geen' : '')), (string)($in['gesloten'] ?? '')];
        $ok = 0; $mis = [];
        foreach ($rijen as $d) {
            $i = wv_prospect_zoek($alle, wv_crm_schoon($d[0], 120));
            if ($i === null) { $mis[] = $d[0]; continue; }
            $u = wv_crm_schoon($d[1] ?? '', 200);
            if ($u === 'geen') { $alle[$i]['url'] = ''; $alle[$i]['site_check'] = 'geen'; }
            elseif ($u !== '') { $alle[$i]['url'] = preg_match('#^https?://#i', $u) ? $u : 'https://' . $u; $alle[$i]['site_check'] = 'ja'; }
            if (!empty($d[2]) && $d[2] !== '0') {
                $alle[$i]['gesloten'] = time(); $alle[$i]['status'] = 'geen';
                $alle[$i]['notitie'] = trim(($alle[$i]['notitie'] ?? '') . "\nPermanent gesloten volgens Google (" . date('d-m-Y') . '). Niet benaderen.');
                if (!empty($alle[$i]['c_fase'])) $alle[$i]['c_fase'] = 'afgekeurd';
                wv_agent_noteer('status', 'Permanent gesloten, uit de lijst: ' . $alle[$i]['bedrijf'], $alle[$i]['bedrijf'], $alle[$i]['id']);
            }
            $alle[$i]['gecheckt'] = time(); $alle[$i]['bijgewerkt'] = time(); $ok++;
        }
        wv_schrijf('prospects', $alle);
        echo "OK $ok gecontroleerd" . ($mis ? ' | onbekend: ' . implode(', ', $mis) : '') . "\n"; return;
    }
    if ($a === 'nieuw' || $a === 'status') {
        // Een statusmelding hoort bij het bedrijf dat is gemaild. Vindt de naam niets, dan zoeken we op het mailadres;
        // lijkt de naam op een bekend bedrijf, dan maken we geen los tweede bedrijf aan maar vragen we om de exacte naam.
        if ($a === 'status') {
            $alle = wv_prospects(); $naam = wv_crm_schoon($in['bedrijf'] ?? '', 120);
            if ($naam !== '' && wv_prospect_zoek($alle, $naam, (string)($in['url'] ?? '')) === null) {
                $j = wv_prospect_zoek_mail($alle, (string)($in['mail'] ?? ''));
                if ($j !== null) { echo 'Gevonden op mailadres: ' . $alle[$j]['bedrijf'] . "\n"; $in['bedrijf'] = $alle[$j]['bedrijf']; }
                else {
                    $lijkt = wv_prospect_lijkt_op($alle, $naam);
                    if ($lijkt) { echo "FOUT: geen bedrijf met precies deze naam. Niets opgeslagen. Bedoel je: " . implode(' | ', $lijkt) . "? Herhaal met de exacte naam uit a=lijst, of geef &mail=<het adres waarnaar is gemaild> mee.\n"; return; }
                    echo "LET OP: dit bedrijf stond nog niet in het portaal. Het is nieuw aangemaakt, zonder variant.\n";
                }
            }
        }
        $r = wv_prospect_opslaan($in, 'hunter');
        if ($a === 'nieuw' && !empty($r['nieuw'])) {
            $alle = wv_prospects(); $i = wv_prospect_zoek($alle, wv_crm_schoon($in['bedrijf'] ?? '', 120));
            if ($i !== null) { if (($in['site'] ?? '') === 'geen' && empty($alle[$i]['url'])) $alle[$i]['site_check'] = 'geen'; elseif (!empty($alle[$i]['url'])) $alle[$i]['site_check'] = 'ja';
                if (!empty($in['bestaat'])) $alle[$i]['gecheckt'] = time(); wv_schrijf('prospects', $alle);
                if (empty($alle[$i]['url']) && ($alle[$i]['site_check'] ?? '') !== 'geen') echo "LET OP: url ontbreekt. Geef de website mee (&url=..) of, als je echt geen site vond, &site=geen. Meld dit alsnog met &a=check.\n";
                if (empty($in['bestaat'])) echo "LET OP: bevestig met &bestaat=1 dat je vandaag hebt gezien dat het bedrijf open is (niet 'permanent gesloten').\n"; }
        }
        $bedrijf = wv_crm_schoon($in['bedrijf'] ?? '', 120); $st = (string)($in['status'] ?? '');
        if ($r['ok']) {
            if ($a === 'nieuw' && !empty($r['nieuw'])) wv_agent_noteer('gevonden', implode(' in ', array_filter([trim((string)($in['branche'] ?? '')), trim((string)($in['plaats'] ?? ''))], 'strlen')) .(!empty($in['reden']) ? ' · ' . $in['reden'] : ''), $bedrijf, $r['id']);
            if ($st === 'gemaild' && !empty($in['bericht'])) wv_agent_noteer('gemaild', (!empty($in['onderwerp']) ? '"' . $in['onderwerp'] . '"' : 'Mail verstuurd') . (!empty($in['mail']) ? ' naar ' . $in['mail'] : ''), $bedrijf, $r['id']);
            elseif ($st === 'geantwoord') wv_agent_noteer('antwoord', 'Heeft geantwoord' . (!empty($in['notitie']) ? ': ' . $in['notitie'] : ''), $bedrijf, $r['id']);
            elseif ($a === 'status' && $st) wv_agent_noteer('status', 'Status: ' . (WV_PROS_STATUS[$st] ?? $st) . (!empty($in['notitie']) ? ' · ' . $in['notitie'] : ''), $bedrijf, $r['id']);
        }
        wv_log('hunter', ($a === 'nieuw' ? 'Prospect gemeld: ' : 'Status gemeld: ') . wv_crm_schoon($in['bedrijf'] ?? '', 80));
        if ($a === 'nieuw' && ($in['status'] ?? '') === 'gemaild' && wv_variant_schoon($in['variant'] ?? '') === '') echo "LET OP: variant ontbreekt (AV, AL, WV of WL). Meld hem alsnog met &a=status&bedrijf=..&variant=..\n";
        echo ($r['ok'] ? 'OK' : 'FOUT') . ' ' . ($r['nieuw'] ?? false ? 'nieuw opgeslagen' : 'bijgewerkt') . (isset($r['let_op']) ? ' (' . $r['let_op'] . ')' : '') . (isset($r['fout']) ? ': ' . $r['fout'] : '') . "\n";
        return;
    }
    if ($a === 'ronde') {
        wv_agent_ronde($in);
        wv_agent_noteer('ronde', 'Ronde klaar: ' . (int)($in['bekeken'] ?? 0) . ' bekeken, ' . (int)($in['gevonden'] ?? 0) . ' gevonden, ' . (int)($in['gemaild'] ?? 0) . ' gemaild' . (!empty($in['gezocht']) ? ' · ' . $in['gezocht'] : ''));
        echo "OK ronde opgeslagen\n"; return;
    }
    if ($a === 'aanvul') {
        $alle = wv_prospects();
        $i = wv_prospect_zoek($alle, wv_crm_schoon($in['bedrijf'] ?? '', 120));
        if ($i === null) { echo "FOUT: bedrijf onbekend, eerst a=nieuw\n"; return; }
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
        } elseif ($veld === 'feiten' || $veld === 'feedback') {
            // Concept-keten: feiten (Bram) en feedback (Noor). deel=1 begint opnieuw, volgende delen plakken eraan vast.
            $max = $veld === 'feiten' ? 4000 : 2000;
            $p['c_' . $veld] = mb_substr($deel === 1 ? $stuk : (string)($p['c_' . $veld] ?? '') . $stuk, 0, $max);
        } else { echo "FOUT: veld moet bericht, notitie, reden, feiten of feedback zijn\n"; return; }
        $p['bijgewerkt'] = time();
        unset($p);
        wv_schrijf('prospects', $alle);
        echo "OK aangevuld ($veld, deel $deel)\n"; return;
    }
    if ($a === 'werkwijze') { echo wv_agents_blok(), "\n", require __DIR__ . '/werkwijze.php', "\n"; return; }
    if ($a === 'kennis') {
        $n = wv_agents()['notities']; $id = (string)($in['id'] ?? ''); if ($id !== '') $n = array_filter($n, fn($x) => $x['id'] === $id);
        echo "NOTITIES VAN ANDY EN ALEX\n"; foreach ($n as $x) echo "\n== " . $x['titel'] . ' (voor ' . (in_array('team', $x['voor'], true) ? 'iedereen' : implode(', ', $x['voor'])) . ', ' . date('d-m-Y', (int)$x['t']) . ") ==\n" . $x['tekst'] . "\n"; if (!$n) echo "(nog geen)\n"; return;
    }
    if ($a === 'les') { echo wv_les_voorstel(strtolower((string)($in['wie'] ?? '')), (string)($in['tekst'] ?? '')); return; }
    if ($a === 'draaiboek') { echo require __DIR__ . '/draaiboek.php'; echo "\n"; return; }
    if ($a === 'concept') {
        // Concept-keten: Hunter kiest -> Bram factcheckt -> Sanne ontwerpt -> Noor controleert -> Hunter maakt de mail -> Andy beoordeelt.
        $alle = wv_prospects();
        $bedrijf = wv_crm_schoon($in['bedrijf'] ?? '', 120);
        if ($bedrijf === '') {
            echo "CONCEPT-KETEN (fase: wie is aan zet)\n";
            foreach (WV_CONCEPT_FASE as $f => $wat) echo "  $f = $wat\n";
            $n = 0;
            foreach ($alle as $p) {
                if (empty($p['c_fase'])) continue; $n++;
                if (in_array($p['c_fase'], ['verstuurd', 'afgekeurd'], true) && ($p['c_tijd'] ?? 0) < time() - 14 * 86400) continue;
                echo "\n== " . $p['bedrijf'] . " ==\nfase: " . $p['c_fase'] . ' (sinds ' . date('d-m H:i', (int)($p['c_tijd'] ?? 0)) . ', rondes terug: ' . (int)($p['c_terug'] ?? 0) . ")\n"
                   . 'plaats: ' . ($p['plaats'] ?? '') . ' | branche: ' . ($p['branche'] ?? '') . ' | status: ' . ($p['status'] ?? '') . "\n"
                   . 'site: ' . (($p['url'] ?? '') ?: '-') . ' | mail: ' . (($p['mail'] ?? '') ?: '-') . ' | telefoon: ' . (($p['telefoon'] ?? '') ?: '-') . ' | contact: ' . (($p['contact'] ?? '') ?: '-') . "\n"
                   . 'concept: ' . (($p['c_link'] ?? '') ?: '-') . "\n"
                   . 'reden: ' . ($p['reden'] ?? '') . "\n"
                   . "feiten (Bram):\n" . (($p['c_feiten'] ?? '') ?: '-') . "\n"
                   . "feedback (Noor):\n" . (($p['c_feedback'] ?? '') ?: '-') . "\n";
            }
            if (!$n) echo "\n(nog geen bedrijven in de keten)\n";
            return;
        }
        $i = wv_prospect_zoek($alle, $bedrijf);
        if ($i === null) { echo "FOUT: bedrijf onbekend, eerst a=nieuw\n"; return; }
        $fase = (string)($in['fase'] ?? '');
        if (!isset(WV_CONCEPT_FASE[$fase])) { echo "FOUT: fase moet een van: " . implode(', ', array_keys(WV_CONCEPT_FASE)) . "\n"; return; }
        if (($alle[$i]['status'] ?? '') === 'geen') { echo "FOUT: geen interesse, niet benaderen\n"; return; }
        $wie = in_array($in['wie'] ?? '', wv_api_namen(), true) ? $in['wie'] : 'hunter';
        $oud = (string)($alle[$i]['c_fase'] ?? '');
        if ($oud === 'controle' && $fase === 'ontwerp') $alle[$i]['c_terug'] = (int)($alle[$i]['c_terug'] ?? 0) + 1;
        $alle[$i]['c_fase'] = $fase; $alle[$i]['c_tijd'] = time();
        $link = (string)($in['link'] ?? '');
        if ($link !== '' && preg_match('#^https://wenvwebsites\.nl/concept/[a-z0-9\-]+/?$#', $link)) $alle[$i]['c_link'] = $link;
        $alle[$i]['bijgewerkt'] = time();
        wv_schrijf('prospects', $alle);
        $regel = 'Concept ' . $alle[$i]['bedrijf'] . ': ' . WV_CONCEPT_FASE[$fase];
        wv_agent_noteer('status', ucfirst($wie) . ' · ' . $regel, $alle[$i]['bedrijf'], $alle[$i]['id']);
        wv_team_log($wie, $regel);
        echo "OK fase $fase\n"; return;
    }
    if ($a === 'overleg') {
        // Gedeelde teamnotities: wat werkt, wat niet, vragen aan elkaar. Iedereen leest ze aan het begin en schrijft aan het eind.
        $o = wv_lees('overleg', []); if (!is_array($o)) $o = [];
        $tekst = wv_crm_schoon($in['tekst'] ?? '', 400);
        if ($tekst === '') {
            echo "TEAMOVERLEG (nieuwste eerst). Schrijven: &a=overleg&wie=<naam>&aan=<naam of team>&tekst=..\n";
            foreach (array_slice($o, 0, 60) as $r) echo '- ' . date('d-m H:i', (int)$r['t']) . ' ' . $r['wie'] . ' > ' . $r['aan'] . ': ' . $r['tekst'] . "\n";
            if (!$o) echo "(nog leeg)\n";
            return;
        }
        $wie = in_array($in['wie'] ?? '', wv_api_namen(), true) ? $in['wie'] : '';
        if ($wie === '') { echo "FOUT: wie ontbreekt of onbekend\n"; return; }
        $aan = in_array($in['aan'] ?? '', wv_api_namen(), true) || in_array($in['aan'] ?? '', ['andy', 'alex'], true) ? $in['aan'] : 'team';
        array_unshift($o, ['t' => time(), 'wie' => $wie, 'aan' => $aan, 'tekst' => $tekst]);
        wv_schrijf('overleg', array_slice($o, 0, 400));
        wv_team_log($wie, 'overleg > ' . $aan . ': ' . $tekst);
        echo "OK genoteerd\n"; return;
    }
    if ($a === 'leadtest') {
        // Zet de aanvragen van een dag op status "test" (bijvoorbeeld een proefaanvraag van een bekende) en haalt ze uit de dagtelling.
        $dag = (string)($in['dag'] ?? '');
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $dag)) { http_response_code(400); echo "FOUT dag=JJJJ-MM-DD ontbreekt\n"; return; }
        $alle = wv_leads(); $n = 0;
        foreach ($alle as &$l) if (date('Y-m-d', (int)($l['tijd'] ?? 0)) === $dag && ($l['status'] ?? '') !== 'test') { $l['status'] = 'test'; $l['bijgewerkt'] = time(); $l['door'] = 'andy'; $n++; }
        unset($l);
        if ($n) {
            wv_schrijf('aanvragen', $alle);
            $m = 'stats-' . substr($dag, 0, 7); $st = wv_lees($m, []);
            if (isset($st[$dag]['act']['aanvraag'])) { $st[$dag]['act']['aanvraag'] = max(0, (int)$st[$dag]['act']['aanvraag'] - $n); if (!$st[$dag]['act']['aanvraag']) unset($st[$dag]['act']['aanvraag']); wv_schrijf($m, $st); }
            wv_log('andy', "$n aanvraag van $dag op test gezet");
        }
        echo "OK $n op test\n"; return;
    }
    if ($a === 'stats') {
        // Alleen lezen, voor de analytics- en SEO-agent: bezoekers, bronnen, acties, A/B-tellingen en de prospect-trechter.
        header('Content-Type: application/json; charset=utf-8');
        $o = wv_stats_overzicht();
        foreach (['vandaag', 'week', 'maand'] as $p) { foreach (['pag', 'bron'] as $x) $o[$p][$x] = array_slice($o[$p][$x], 0, 25, true); }
        $gisteren = wv_stats_dagen(2); $o['gisteren'] = wv_stats_samen([reset($gisteren)]);
        $tr = [];
        foreach (wv_prospects() as $p) { $st = (string)($p['status'] ?? ''); $tr[$st] = ($tr[$st] ?? 0) + 1; }
        $o['prospects'] = $tr;
        $cf = []; foreach (wv_prospects() as $p) if (!empty($p['c_fase'])) $cf[$p['c_fase']] = ($cf[$p['c_fase']] ?? 0) + 1;
        $o['concepten'] = $cf;
        $o['varianten'] = wv_variant_stand();   // A/B-test van de eerste mail: per variant verstuurd, antwoord en geen interesse
        $o['vergelijking'] = wv_variant_vergelijk();   // AI tegenover website, en vraag tegenover laten zien
        echo json_encode(['ok' => true, 'site' => 'wenvwebsites.nl'] + $o, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        return;
    }
    if ($a === 'log') {
        $tekst = wv_crm_schoon($in['tekst'] ?? '', 400);
        if ($tekst !== '') wv_agent_noteer((string)($in['soort'] ?? 'notitie'), $tekst, (string)($in['bedrijf'] ?? ''));
        echo "OK\n"; return;
    }
    http_response_code(400); echo "onbekende actie\n";
}

$a = (string)($in['a'] ?? 'lijst');
// De hartslag: wie las of meldde wanneer iets. Hiermee ziet het portaal of een ronde echt heeft gedraaid.
$wieNu = strtolower((string)($in['wie'] ?? '')); if (!in_array($wieNu, wv_api_namen(), true)) $wieNu = '';
wv_hartslag($a, $wieNu);
if (isset(wv_team_nieuw()[$wieNu]) && empty(wv_team_nieuw()[$wieNu]['actief'])) { $ag = wv_agents(); $ag['nieuw'][$wieNu]['actief'] = time(); wv_agents_schrijf($ag); }   // de eerste keer dat een nieuwe collega zich meldt
if (in_array($a, ['nieuw', 'reeks'], true) && ($pz = wv_agent_pauze(wv_agents(), 'hunter'))) echo 'LET OP: hunter staat op pauze' . (!empty($pz['reden']) ? ' (' . $pz['reden'] . ')' : '') . ". Dit is opgeslagen, maar verstuur niets meer.\n";
// Het portaal is voor de agents traag en wisselend bereikbaar. Daarom twee aanroepen die veel werk in een keer doen.
if ($a === 'start') {
    // Alles wat een agent aan het begin van een ronde leest, in een antwoord. "== EINDE ==" bewijst dat het compleet is.
    foreach (['werkwijze' => 'WERKWIJZE', 'draaiboek' => 'DRAAIBOEK', 'overleg' => 'OVERLEG', 'lijst' => 'LIJST'] as $act => $kopje) { echo "== $kopje ==\n"; wv_api_actie(['a' => $act]); echo "\n"; }
    echo "== EINDE ==\n"; exit;
}
if ($a === 'reeks') {
    // Meerdere meldingen in een aanroep: reeks = JSON-lijst van acties, bijvoorbeeld [{"a":"nieuw","bedrijf":".."},{"a":"ronde",..}].
    // Met id=.. wordt dezelfde reeks nooit twee keer uitgevoerd (veilig om te herhalen na een time-out).
    ignore_user_abort(true);
    $ops = json_decode((string)($in['reeks'] ?? ''), true);
    if (!is_array($ops) || !$ops || array_keys($ops) !== range(0, count($ops) - 1)) { http_response_code(400); echo "FOUT: reeks moet een JSON-lijst van acties zijn\n"; exit; }
    $id = substr(preg_replace('/[^a-z0-9_-]/i', '', (string)($in['id'] ?? '')), 0, 60);
    $gedaan = wv_lees('reeksen', []); if (!is_array($gedaan)) $gedaan = [];
    if ($id !== '' && isset($gedaan[$id])) { echo 'AL VERWERKT op ' . date('d-m H:i', (int)$gedaan[$id]['t']) . ' (' . (int)$gedaan[$id]['n'] . " acties). Niets opnieuw gedaan.\n== EINDE ==\n"; exit; }
    $n = 0;
    foreach (array_slice($ops, 0, 80) as $i => $op) {
        $act = is_array($op) ? (string)($op['a'] ?? '') : '';
        echo '== ' . ($i + 1) . ' ' . wv_crm_schoon($act, 20) . (is_array($op) && !empty($op['bedrijf']) && is_scalar($op['bedrijf']) ? ' ' . wv_crm_schoon((string)$op['bedrijf'], 80) : '') . " ==\n";
        if (!in_array($act, ['nieuw', 'status', 'check', 'overleg', 'ronde', 'log', 'les'], true)) { echo "FOUT: deze actie kan niet in een reeks\n"; continue; }
        $veld = []; foreach ($op as $k2 => $v2) if (is_scalar($v2)) $veld[(string)$k2] = (string)$v2;
        wv_api_actie($veld); $n++;
    }
    if ($id !== '') { $gedaan = [$id => ['t' => time(), 'n' => $n]] + $gedaan; wv_schrijf('reeksen', array_slice($gedaan, 0, 60, true)); }
    echo "== EINDE ($n acties) ==\n"; exit;
}
wv_api_actie($in);
