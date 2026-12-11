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
    'bram' => ['Bram', 'Testen', '#3f7d3a'], 'bob' => ['Bob', 'IT & datacenter', '#8ac926'], 'sophie' => ['Sophie', 'Executive assistant', '#6d8fb3'],
    'andy' => ['Andy', 'Directeur', '#ff6b4a'], 'alex' => ['Alex', 'Directeur', '#7b61ff'],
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
    $aan = in_array($aan, WV_KANTOOR_TEAM, true) ? $aan : 'team';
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
        $uit[] = ['t' => (int)$l['t'], 'wie' => (string)($l['wie'] ?? ''), 'txt' => $txt, 'soort' => $soort];
    }
    foreach (array_slice(wv_team_berichten(), 0, 80) as $r) if (empty($r['taak'])) $uit[] = [   // een taak staat al in het logboek
        't' => (int)$r['t'], 'wie' => (string)$r['wie'], 'aan' => (string)($r['aan'] ?? 'team'), 'txt' => (string)$r['tekst'], 'soort' => 'bericht'];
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
    $zet = function (string $wie, int $t) use (&$uit) { if (in_array($wie, WV_KANTOOR_TEAM, true) && $t > ($uit[$wie] ?? 0)) $uit[$wie] = $t; };
    foreach (wv_team_berichten() as $r) $zet((string)$r['wie'], (int)$r['t']);
    foreach ($k['log'] as $l) if (str_starts_with((string)($l['txt'] ?? ''), 'Concept ')) $zet((string)($l['wie'] ?? ''), (int)$l['t']);
    $h = wv_agent_log(); if ($h) $zet('hunter', (int)$h[0]['t']);
    return $uit;
}
// Het rooster uit de werkwijze (werkwijze.php): agent => ['07:40', '13:12']. Staat het er niet in dit formaat, dan blijft de lijst leeg.
function wv_team_rooster(): array
{
    $f = __DIR__ . '/werkwijze.php'; $uit = [];
    $t = is_file($f) ? (require $f) : '';
    if (!is_string($t) || !preg_match('/^Rooster op werkdagen: (.+?)\.(\s|$)/m', $t, $m)) return $uit;
    foreach (explode(',', $m[1]) as $d) if (preg_match('/^\s*(\d\d:\d\d) ([A-Za-z]+)\s*$/', $d, $x) && in_array(strtolower($x[2]), WV_KANTOOR_TEAM, true)) $uit[strtolower($x[2])][] = $x[1];
    return $uit;
}
// De eerstvolgende ronde per agent, als tijdstip. Rondes draaien op werkdagen.
function wv_team_volgende(): array
{
    $uit = []; $nu = time();
    foreach (wv_team_rooster() as $id => $tijden) {
        sort($tijden);
        for ($dag = 0; $dag < 8 && !isset($uit[$id]); $dag++) {
            $d = new DateTime("today +$dag day");
            if ((int)$d->format('N') > 5) continue;
            foreach ($tijden as $hm) { $t = (clone $d)->setTime((int)substr($hm, 0, 2), (int)substr($hm, 3, 2))->getTimestamp(); if ($t > $nu) { $uit[$id] = $t; break; } }
        }
    }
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
    $eigen = array_values(array_filter($feed, fn($f) => in_array($f['wie'], WV_KANTOOR_TEAM, true) && !in_array($f['soort'], ['taak', 'kosten'], true)));
    $per = [];   // laatste eigen actie per agent
    foreach ($eigen as $f) if (!isset($per[$f['wie']])) $per[$f['wie']] = $f;
    return [
        'open' => count(array_filter($k['taken'], fn($t) => ($t['status'] ?? '') === 'open')),
        'ongelezen' => wv_team_ongelezen($k, $ikben), 'wacht' => $keten['mailklaar'], 'keten' => $keten, 'concepten' => $con,
        'per' => array_slice($per, 0, 6, true), 'dag' => count(array_filter($eigen, fn($f) => $f['t'] > $nu - 86400)),
        'kosten' => ['maand' => kosten_maand($ko), 'saldo' => $saldo, 'zin' => kosten_zin($saldo), 'aantal' => count($ko['items'])],
    ];
}
