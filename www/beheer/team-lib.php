<?php
// Het AI-team in het portaal: taken, activiteit, teamberichten, de concept-keten en de kosten.
// Gedeeld door kantoor-api.php (Live kantoor) en het dashboard in index.php. Heeft crm-lib.php nodig.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }

const WV_KANTOOR_TEAM = ['noor', 'hunter', 'sanne', 'daan', 'sem', 'lotte', 'mila', 'fenna', 'iris', 'bram', 'bob', 'sophie'];
// naam, rol en kleur: gelijk aan kantoor-src/roster.js
const WV_TEAM_INFO = [
    'noor' => ['Noor', 'Projectleider', '#f4a259'], 'hunter' => ['Hunter', 'Sales & prospectie', '#ffbe0b'], 'sanne' => ['Sanne', 'Design', '#e05297'],
    'daan' => ['Daan', 'Frontend', '#3a86ff'], 'sem' => ['Sem', 'Hosting & backend', '#8338ec'], 'lotte' => ['Lotte', 'Klantenservice', '#ff70a6'],
    'mila' => ['Mila', 'SEO & teksten', '#1fb5a4'], 'fenna' => ['Fenna', 'Socials & content', '#fb5607'], 'iris' => ['Iris', 'Analytics', '#00b4d8'],
    'bram' => ['Bram', 'Testen', '#3f7d3a'], 'bob' => ['Bob', 'IT & datacenter', '#8ac926'], 'sophie' => ['Daphne', 'Executive assistant', '#6d8fb3'],
    'andy' => ['Andy', 'Directeur', '#ff6b4a'], 'alex' => ['Alex', 'Directeur', '#7b61ff'],
];
// Collega's die Andy of Alex in het portaal aannam (pagina Team, Organisatie). Hun gegevens staan in data/agents, zie agents-lib.php.
function wv_team_nieuw(bool $vers = false): array
{
    static $n = null;
    if ($n === null || $vers) { $a = wv_lees('agents', []); $n = is_array($a['nieuw'] ?? null) ? $a['nieuw'] : []; }
    return $n;
}
function wv_team_ids(): array { return array_merge(WV_KANTOOR_TEAM, array_keys(wv_team_nieuw())); }
function wv_team_info(): array { $i = WV_TEAM_INFO; foreach (wv_team_nieuw() as $id => $a) $i[$id] = [$a['naam'], $a['rol'], $a['kleur']]; return $i; }
// De gezichten voor nieuwe collega's, met hun kleur: dezelfde als 'faces' in kantoor-src/roster.js. De beelden staan in kantoor/gezichten/.
const WV_GEZICHTEN = [['g01', '#6fa287'], ['g02', '#c9683f'], ['g03', '#e0a526'], ['g04', '#5b7a9d'], ['g05', '#3f8f63'], ['g06', '#8c7b6a'], ['g07', '#5aa0d8'], ['g08', '#4a6fa5'], ['g09', '#9a4257'], ['g10', '#6c7783'], ['g11', '#f09a7a'], ['g12', '#b0522c'], ['g13', '#a98fc4'], ['g14', '#2a9d8f'], ['g15', '#7e8cd6'], ['g16', '#c8a468']];
// Een ronde die onder een andere naam draait, hoort bij de collega die het werk doet: de TikTok-ronde heet nog Jesse en is van Fenna.
function wv_team_alias(string $id): string { return ['jesse' => 'fenna', 'finn' => 'hunter'][$id] ?? $id; }
// De vaste rondes, zoals ze in Claude staan ingesteld: [wie, weekdagen (1 = maandag), tijd, wat]. Verandert daar een tijd, pas hem dan hier aan.
const WV_RONDES = [
    ['hunter', '12345', '07:40', 'Ochtendronde: bedrijven zoeken en mailen'], ['iris', '1234567', '08:37', 'De cijfers van gisteren'], ['sophie', '1234567', '09:12', 'Ochtendmail aan Andy en Alex'],
    ['sem', '1', '09:40', 'Staat alles online?'], ['daan', '1', '09:40', 'Kloppen alle pagina’s?'], ['mila', '1234567', '10:23', 'De site beter vindbaar maken'], ['lotte', '12345', '11:47', 'Antwoorden klaarzetten'],
    ['hunter', '12345', '13:12', 'Middagronde: bedrijven zoeken en mailen'], ['bram', '12345', '13:52', 'Bedrijven op de lijst nakijken'], ['noor', '12345', '15:43', 'Concepten keuren'], ['noor', '5', '16:20', 'Teamoverleg van de week'],
    ['fenna', '14', '18:31', 'TikTok-video’s maken'],
];
const WV_KANTOOR_START = [
    ['hunter', 'Dagelijkse prospectie rond Vinkeveen en Dongen'],
    ['hunter', 'Vriendelijke mails opstellen: de klant bepaalt zelf de prijs'],
    ['sanne', 'De Buurt Fietsenmaker toevoegen aan het portfolio'],
    ['daan', 'Van Doorn Schreuder Infra opnieuw bouwen met een zakelijk en particulier deel'],
    ['iris', 'De eerste Google Ads-campagne volgen (€10 per dag)'],
    ['sem', 'GitHub auto-deploy en Windsor.ai koppelen aan het portaal'],
    ['fenna', 'Posts plannen voor Instagram @wenvwebsites'],
];
// De concept-keten: fase => [korte naam, wie is aan zet]. De fases zelf komen uit hunter-api.php (WV_CONCEPT_FASE).
const WV_KETEN = [
    'factcheck' => ['Factcheck', 'bram'], 'ontwerp' => ['Ontwerp', 'sanne'], 'controle' => ['Eindcontrole', 'noor'], 'goedgekeurd' => ['Mail maken', 'hunter'],
    'mailklaar' => ['Mail beoordelen', 'andy'], 'verstuurd' => ['Verstuurd', ''], 'afgekeurd' => ['Afgekeurd', ''],
];
const WV_KOSTEN_SOORT = ['campagne' => 'Campagnes', 'claude' => 'Claude', 'software' => 'Software', 'hosting' => 'Hosting en domein', 'overig' => 'Overig'];

// ---------- taken en logboek ----------
function kantoor(): array
{
    $k = wv_lees('kantoor', null);
    if (!is_array($k)) {
        $k = ['taken' => [], 'briefs' => [], 'log' => []];
        foreach (WV_KANTOOR_START as $i => [$w, $t]) $k['taken'][] = ['id' => 's' . $i, 'wie' => $w, 'txt' => $t, 'status' => 'open', 't' => time(), 'door' => 'start'];
        wv_schrijf('kantoor', $k);
    }
    return $k + ['taken' => [], 'briefs' => [], 'log' => [], 'gelezen' => []];
}
function kantoor_log(array &$k, string $wie, string $txt): void
{
    array_unshift($k['log'], ['t' => time(), 'wie' => $wie, 'txt' => wv_crm_schoon($txt, 300)]);
    $k['log'] = array_slice($k['log'], 0, 80);
}
// Welke directeur is ingelogd: 'andy', 'alex' of '' (een ander account).
function kantoor_wie(string $wie): string
{
    $w = strtolower($wie);
    foreach (['andy' => ['andy', 'wethmar'], 'alex' => ['alex', 'vermolen']] as $k => $namen) foreach ($namen as $n) if (str_contains($w, $n)) return $k;
    return '';
}
function kantoor_naam(string $wie): string { return ['andy' => 'Andy', 'alex' => 'Alex'][kantoor_wie($wie)] ?? wv_naam_van($wie); }

// ---------- teamberichten: dezelfde notities die de agents lezen en schrijven (hunter-api.php?a=overleg) ----------
function wv_team_berichten(): array
{
    $o = wv_lees('overleg', []);
    return is_array($o) ? array_values(array_filter($o, fn($r) => is_array($r) && isset($r['t'], $r['wie'], $r['tekst']))) : [];
}
// Een bericht van Andy of Alex. De agents lezen het aan het begin van hun volgende ronde.
function wv_team_bericht(string $van, string $aan, string $tekst, string $taak = ''): bool
{
    $tekst = wv_crm_schoon($tekst, 400);
    if ($tekst === '') return false;
    $aan = in_array($aan, wv_team_ids(), true) ? $aan : 'team';
    $o = wv_team_berichten();
    $r = ['t' => time(), 'wie' => $van, 'aan' => $aan, 'tekst' => $tekst];
    if ($taak !== '') $r['taak'] = $taak;
    array_unshift($o, $r);
    return wv_schrijf('overleg', array_slice($o, 0, 400));
}
// Een taak die klaar is, weer open gaat of vervalt: het bericht erbij gaat mee, zodat geen agent iets dubbel of voor niets doet.
function wv_team_taak_bericht(string $taak, string $actie): void
{
    $o = wv_team_berichten(); $anders = false;
    foreach ($o as $i => $r) {
        if (($r['taak'] ?? '') !== $taak) continue;
        $kaal = preg_replace('/^\(afgerond\) /', '', (string)$r['tekst']);
        if ($actie === 'weg') unset($o[$i]); else $o[$i]['tekst'] = ($actie === 'klaar' ? '(afgerond) ' : '') . $kaal;
        $anders = true;
    }
    if ($anders) wv_schrijf('overleg', array_values($o));
}

// Alles wat het team deed, nieuwste eerst: logboek van het kantoor, teamberichten en de meldingen van Hunter.
function wv_team_feed(array $k, int $n = 120): array
{
    $uit = [];
    foreach ($k['log'] as $l) {
        $txt = (string)($l['txt'] ?? '');
        if (str_starts_with($txt, 'overleg > ')) continue;   // staat er al als bericht in
        $soort = str_starts_with($txt, 'Concept ') ? 'concept' : (($l['wie'] ?? '') === 'sophie' && preg_match('/^(kosten genoteerd|verrekend door)|haalde weg: /', $txt) ? 'kosten' : 'taak');
        $uit[] = ['t' => (int)$l['t'], 'wie' => wv_team_alias((string)($l['wie'] ?? '')), 'txt' => $txt, 'soort' => $soort];
    }
    foreach (array_slice(wv_team_berichten(), 0, 80) as $r) if (empty($r['taak'])) $uit[] = [   // een taak staat al in het logboek
        't' => (int)$r['t'], 'wie' => wv_team_alias((string)$r['wie']), 'aan' => wv_team_alias((string)($r['aan'] ?? 'team')), 'txt' => (string)$r['tekst'], 'soort' => 'bericht'];
    foreach (array_slice(wv_agent_log(), 0, 80) as $l) {
        $tekst = (string)($l['tekst'] ?? '');
        if (($l['soort'] ?? '') === 'status' && str_contains($tekst, ' · Concept ')) continue;   // staat er al als concept in
        $kop = in_array($l['soort'] ?? '', ['gevonden', 'gemaild', 'antwoord', 'fout'], true) ? WV_AGENT_SOORT[$l['soort']] . ': ' : '';
        $uit[] = ['t' => (int)$l['t'], 'wie' => 'hunter', 'txt' => trim($kop . ($l['bedrijf'] ?? '') . (($l['bedrijf'] ?? '') !== '' && $tekst !== '' ? ' · ' : '') . $tekst), 'soort' => 'hunter', 'pid' => (string)($l['id'] ?? '')];
    }
    usort($uit, fn($a, $b) => $b['t'] <=> $a['t']);
    return array_slice($uit, 0, $n);
}
// Wanneer liet een agent voor het laatst zelf iets van zich horen (een bericht, een stap in de keten, een melding van Hunter)?
function wv_team_laatst(array $k): array
{
    $uit = [];
    $ids = wv_team_ids();
    $zet = function (string $wie, int $t) use (&$uit, $ids) { $wie = wv_team_alias($wie); if (in_array($wie, $ids, true) && $t > ($uit[$wie] ?? 0)) $uit[$wie] = $t; };
    foreach (wv_team_berichten() as $r) $zet((string)$r['wie'], (int)$r['t']);
    foreach ($k['log'] as $l) if (str_starts_with((string)($l['txt'] ?? ''), 'Concept ')) $zet((string)($l['wie'] ?? ''), (int)$l['t']);
    $h = wv_agent_log(); if ($h) $zet('hunter', (int)$h[0]['t']);
    return $uit;
}
// De eerstvolgende ronde per agent, als tijdstip.
function wv_team_volgende(): array
{
    $uit = []; $nu = time();
    for ($dag = 0; $dag < 8; $dag++) { $d = new DateTime("today +$dag day");
        foreach (WV_RONDES as [$id, $dagen, $hm]) if (!isset($uit[$id]) && str_contains($dagen, $d->format('N'))) { $t = (clone $d)->setTime((int)substr($hm, 0, 2), (int)substr($hm, 3, 2))->getTimestamp(); if ($t > $nu) $uit[$id] = $t; } }
    return $uit;
}
// Berichten aan deze directeur die nog niet gelezen zijn.
function wv_team_ongelezen(array $k, string $ikben): int
{
    $sinds = (int)($k['gelezen'][$ikben ?: 'beide'] ?? 0); $n = 0;
    foreach (wv_team_berichten() as $r) {
        if ((int)$r['t'] <= $sinds) break;
        $aan = (string)($r['aan'] ?? '');
        if ($ikben !== '' ? $aan === $ikben : in_array($aan, ['andy', 'alex'], true)) $n++;
    }
    return $n;
}
// De concept-keten: per bedrijf de fase en wie aan zet is. Wat op Andy wacht staat bovenaan.
function wv_team_concepten(?array $pros = null): array
{
    $uit = []; $volg = array_flip(array_keys(WV_KETEN));
    foreach ($pros ?? wv_prospects() as $p) {
        $f = (string)($p['c_fase'] ?? '');
        if ($f === '') continue;
        $t = (int)($p['c_tijd'] ?? 0);
        if (in_array($f, ['verstuurd', 'afgekeurd'], true) && $t < time() - 14 * 86400) continue;
        $uit[] = ['id' => (string)$p['id'], 'bedrijf' => (string)$p['bedrijf'], 'plaats' => (string)($p['plaats'] ?? ''), 'fase' => $f, 'sinds' => $t,
            'terug' => (int)($p['c_terug'] ?? 0), 'link' => (string)($p['c_link'] ?? '')];
    }
    $rang = fn($c) => $c['fase'] === 'mailklaar' ? -1 : ($volg[$c['fase']] ?? 50);
    usort($uit, fn($a, $b) => [$rang($a), -$a['sinds']] <=> [$rang($b), -$b['sinds']]);
    return $uit;
}

// ---------- kosten: wat Andy en Alex uitgeven, en wie wie nog iets schuldig is (Sophie houdt het bij) ----------
function kosten(): array { $k = wv_lees('kosten', null); return (is_array($k) ? $k : []) + ['items' => [], 'verrekend' => []]; }
// Saldo in centen: positief betekent dat Alex nog aan Andy moet betalen, negatief andersom.
function kosten_saldo(array $ko): int
{
    $s = 0; // in halve centen, zodat de helft van een oneven bedrag niet wegvalt
    foreach ($ko['items'] as $i) {
        $b = (int)($i['bedrag'] ?? 0); $door = $i['door'] ?? ''; $voor = $i['voor'] ?? 'samen';
        if ($voor === 'samen') $s += $door === 'andy' ? $b : -$b;
        elseif ($voor !== $door) $s += $door === 'andy' ? 2 * $b : -2 * $b;
    }
    foreach ($ko['verrekend'] as $v) $s += ($v['van'] ?? '') === 'alex' ? -2 * (int)$v['bedrag'] : 2 * (int)$v['bedrag'];
    return intdiv($s, 2);   // naar nul afronden: na verrekenen blijft er nooit een cent over
}
function kosten_maand(array $ko, ?string $ym = null): int { $ym ??= date('Y-m'); $m = 0; foreach ($ko['items'] as $i) if (str_starts_with((string)($i['datum'] ?? ''), $ym)) $m += (int)$i['bedrag']; return $m; }
function kosten_euro(int $c): string { return '€ ' . number_format(abs($c) / 100, 2, ',', '.'); }
function kosten_zin(int $saldo): string { return $saldo === 0 ? 'Jullie staan quitte' : ($saldo > 0 ? 'Alex is Andy ' : 'Andy is Alex ') . kosten_euro($saldo) . ' schuldig'; }
function kosten_actie(string $actie, array $in, string $naam, array &$k): bool
{
    $ko = kosten();
    if ($actie === 'kost_nieuw') {
        $oms = wv_crm_schoon($in['oms'] ?? '', 120);
        $ruw = str_replace(['€', ' ', "\u{a0}"], '', (string)($in['bedrag'] ?? ''));
        if (preg_match('/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/', $ruw)) $ruw = str_replace('.', '', $ruw); // 1.234,56
        $ruw = str_replace(',', '.', $ruw);
        if (!preg_match('/^\d{1,7}(\.\d{1,2})?$/', $ruw)) return false;
        $bedrag = (int)round((float)$ruw * 100);
        $datum = (string)($in['datum'] ?? ''); $d = DateTime::createFromFormat('!Y-m-d', $datum);
        if (!$d || $d->format('Y-m-d') !== $datum || $datum > date('Y-m-d', time() + 86400) || $datum < '2020-01-01') $datum = date('Y-m-d');
        $soort = isset(WV_KOSTEN_SOORT[$in['soort'] ?? '']) ? $in['soort'] : 'overig';
        $door = in_array($in['door'] ?? '', ['andy', 'alex'], true) ? $in['door'] : '';
        $voor = in_array($in['voor'] ?? '', ['samen', 'andy', 'alex'], true) ? $in['voor'] : 'samen';
        if ($oms === '' || $bedrag <= 0 || $door === '') return false;
        $ko['items'][] = ['id' => 'k' . time() . bin2hex(random_bytes(2)), 'datum' => $datum, 'oms' => $oms, 'soort' => $soort, 'bedrag' => $bedrag, 'door' => $door, 'voor' => $voor, 't' => time(), 'wie' => $naam];
        kantoor_log($k, 'sophie', "kosten genoteerd door $naam: $oms, " . kosten_euro($bedrag));
    } elseif ($actie === 'kost_weg') {
        $id = (string)($in['id'] ?? ''); $weg = false;
        foreach (['items', 'verrekend'] as $lijst) foreach ($ko[$lijst] as $i => $r) if (($r['id'] ?? '') === $id) {
            unset($ko[$lijst][$i]); $weg = true;
            kantoor_log($k, 'sophie', "$naam haalde weg: " . ($r['oms'] ?? 'verrekening') . ', ' . kosten_euro((int)$r['bedrag']));
        }
        if (!$weg) return false;
        $ko['items'] = array_values($ko['items']); $ko['verrekend'] = array_values($ko['verrekend']);
    } elseif ($actie === 'kost_verreken') {
        $s = kosten_saldo($ko);
        if ($s === 0) return false;
        $ko['verrekend'][] = ['id' => 'v' . time() . bin2hex(random_bytes(2)), 'van' => $s > 0 ? 'alex' : 'andy', 'naar' => $s > 0 ? 'andy' : 'alex', 'bedrag' => abs($s), 't' => time(), 'wie' => $naam];
        kantoor_log($k, 'sophie', "verrekend door $naam: " . ($s > 0 ? 'Alex betaalde Andy ' : 'Andy betaalde Alex ') . kosten_euro($s));
    } else return false;
    return wv_schrijf('kosten', $ko);
}

function wv_team_geleden(int $t): string
{
    $d = time() - $t;
    if ($d < 90) return 'zojuist';
    if ($d < 3600) return round($d / 60) . ' min geleden';
    if (date('Y-m-d', $t) === date('Y-m-d')) return 'vandaag ' . date('H:i', $t);
    if (date('Y-m-d', $t) === date('Y-m-d', time() - 86400)) return 'gisteren ' . date('H:i', $t);
    return date('d-m', $t);
}

// ---------- samenvatting voor het dashboard ----------
function wv_team_samenvatting(string $account): array
{
    $k = kantoor(); $ikben = kantoor_wie($account); $nu = time();
    $feed = wv_team_feed($k, 200); $con = wv_team_concepten(); $ko = kosten(); $saldo = kosten_saldo($ko);
    $keten = array_fill_keys(array_keys(WV_KETEN), 0);
    foreach ($con as $c) if (isset($keten[$c['fase']])) $keten[$c['fase']]++;
    // wat een agent zelf deed: taken en kosten worden door Andy en Alex in het portaal gezet
    $eigen = array_values(array_filter($feed, fn($f) => in_array($f['wie'], wv_team_ids(), true) && !in_array($f['soort'], ['taak', 'kosten'], true)));
    $per = [];   // laatste eigen actie per agent
    foreach ($eigen as $f) if (!isset($per[$f['wie']])) $per[$f['wie']] = $f;
    return [
        'open' => count(array_filter($k['taken'], fn($t) => ($t['status'] ?? '') === 'open')),
        'ongelezen' => wv_team_ongelezen($k, $ikben), 'wacht' => $keten['mailklaar'], 'keten' => $keten, 'concepten' => $con,
        'per' => array_slice($per, 0, 6, true), 'dag' => count(array_filter($eigen, fn($f) => $f['t'] > $nu - 86400)),
        'kosten' => ['maand' => kosten_maand($ko), 'saldo' => $saldo, 'zin' => kosten_zin($saldo), 'aantal' => count($ko['items'])],
    ];
}

// ---------- de balk onderin, op telefoon en tablet: gelijk op alle pagina's van het portaal (zie $hoofd in index.php) ----------
function wv_team_balk(): array // [link, naam, icoon, teller]
{
    return [
        ['./?p=dashboard', 'Overzicht', '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', count(wv_opvolgen())],
        ['./?p=bellen', 'Bellen', '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', count(wv_bellijst()['nu'])],
        ['./?p=aanvragen', 'Aanvragen', '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>', count(array_filter(wv_leads(), fn($l) => ($l['status'] ?? '') === 'nieuw'))],
        ['./?p=prospects', 'Prospects', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>', 0],
        ['agents.php', 'Team', '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M17 14.600c2.5.300 4 2 4.6 5.4"/>', 0],
        ['./?p=statistieken', 'Cijfers', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', 0],
    ];
}
