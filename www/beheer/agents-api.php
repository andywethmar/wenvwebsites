<?php
// De knoppen van de pagina Team (agents.php): team, aan en uit, skills, lessen, notities en nieuwe collega's. Alleen voor ingelogde accounts.
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/lib.php';
require __DIR__ . '/crm-lib.php';
require __DIR__ . '/stats-lib.php';
require __DIR__ . '/team-lib.php';
require __DIR__ . '/agents-lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
wv_start_sessie();
$wie = wv_gebruiker();
if (!$wie) { http_response_code(401); echo '{"ok":false,"fout":"uitgelogd"}'; exit; }
$csrf = (string)($_SESSION['csrf'] ?? ''); session_write_close();   // een meting kan een paar seconden duren; andere verzoeken hoeven daar niet op te wachten
$stop = function (string $f, int $c = 400) { http_response_code($c); echo json_encode(['ok' => false, 'fout' => $f], JSON_UNESCAPED_UNICODE); exit; };

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $in = json_decode((string)file_get_contents('php://input'), true);
    if (!is_array($in) || !hash_equals($csrf, (string)($in['csrf'] ?? ''))) $stop('csrf', 403);
    $a = wv_agents(); $naam = kantoor_naam($wie); $ids = wv_team_ids(); $id = (string)($in['id'] ?? ''); $agent = in_array($id, $ids, true) ? $id : ''; $k = kantoor(); $log = '';
    $tekst = fn(string $v, int $max) => wv_crm_schoon(is_scalar($in[$v] ?? '') ? (string)($in[$v] ?? '') : '', $max);
    $voor = function ($v) use ($ids) { $v = is_array($v) ? array_values(array_intersect($ids, array_map('strval', $v))) : []; return !$v || count($v) === count($ids) ? ['team'] : $v; };
    $info = wv_team_info();
    switch ((string)($in['actie'] ?? '')) {
        case 'team': // in een ander team zetten
            if (!$agent || !isset(wv_teams($a)[$in['team'] ?? ''])) $stop('Dit team bestaat niet.');
            $a['org'][$agent]['team'] = $in['team']; $log = 'zit nu in team ' . wv_teams($a)[$in['team']][0] . " (door $naam)"; break;
        case 'aan': // aan of op pauze
            if (!$agent) $stop('Deze agent bestaat niet.');
            $a['org'][$agent]['pauze'] = !empty($in['aan']) ? null : ['t' => time(), 'door' => $naam, 'reden' => $tekst('reden', 80)]; $log = !empty($in['aan']) ? "weer aan het werk gezet door $naam" : "op pauze gezet door $naam"; break;
        case 'pauze': // iedereen op pauze, of weer aan
            if (!empty($in['uit'])) { $a['pauze'] = null; wv_log($wie, 'Pauze voor alle agents opgeheven'); break; }
            $tot = (string)($in['tot'] ?? ''); if ($tot !== '' && (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $tot) || $tot < date('Y-m-d'))) $stop('Kies een datum vanaf vandaag.');
            $a['pauze'] = ['t' => time(), 'door' => $naam, 'tot' => $tot, 'reden' => $tekst('reden', 80)]; wv_log($wie, 'Alle agents op pauze' . ($tot ? " tot en met $tot" : '')); break;
        case 'brief': if (!$agent) $stop('Deze agent bestaat niet.'); $k['briefs'][$agent] = $tekst('tekst', 1200); $log = "rolomschrijving bijgewerkt door $naam"; break;
        case 'skill': // een eigen werkinstructie voor deze agent
            $n = $tekst('naam', 60); $t = $tekst('tekst', 600); if (!$agent || $n === '' || $t === '') $stop('Geef een naam en een uitleg.'); if (count($a['skills'][$agent] ?? []) >= 12) $stop('Meer dan twaalf eigen instructies leest niemand. Haal er eerst een weg.');
            $a['skills'][$agent][] = ['id' => wv_agents_id('s'), 'naam' => $n, 'tekst' => $t, 'soort' => ($in['soort'] ?? '') === 'altijd' ? 'altijd' : 'vraag', 't' => time(), 'door' => $naam]; $log = "kreeg van $naam een werkinstructie: $n"; break;
        case 'skill_weg': if (!$agent) $stop('Deze agent bestaat niet.'); $a['skills'][$agent] = array_values(array_filter($a['skills'][$agent] ?? [], fn($s) => $s['id'] !== ($in['skill'] ?? ''))); break;
        case 'les': // Andy of Alex schrijft zelf een les: die geldt meteen
            $t = $tekst('tekst', 300); $w = $id === 'team' ? 'team' : $agent; if (!$w || mb_strlen($t) < 5) $stop('Schrijf de les in een zin.');
            array_unshift($a['lessen'], ['id' => wv_agents_id('l'), 'wie' => $w, 'tekst' => $t, 'door' => $naam, 't' => time(), 'st' => 'actief']); if ($agent) $log = "leerde van $naam: $t"; break;
        case 'les_ok': case 'les_weg':
            foreach ($a['lessen'] as $i => $l) if ($l['id'] === ($in['les'] ?? '')) { if ($in['actie'] === 'les_weg') unset($a['lessen'][$i]); else { $a['lessen'][$i]['st'] = 'actief'; $a['lessen'][$i]['ok'] = $naam; if ($t = $tekst('tekst', 300)) $a['lessen'][$i]['tekst'] = $t; $agent = $l['wie'] === 'team' ? '' : $l['wie']; $log = "les goedgekeurd door $naam: " . $a['lessen'][$i]['tekst']; } }
            $a['lessen'] = array_values($a['lessen']); break;
        case 'notitie': // nieuw of bijwerken
            $n = $tekst('titel', 80); $t = $tekst('tekst', 2000); if ($n === '' || $t === '') $stop('Geef de notitie een titel en een tekst.'); $nid = (string)($in['notitie'] ?? ''); $gevonden = false;
            $nieuw = ['titel' => $n, 'tekst' => $t, 'groep' => isset(WV_KENNIS_GROEP[$in['groep'] ?? '']) ? $in['groep'] : 'afspraak', 'voor' => $voor($in['voor'] ?? null), 't' => time(), 'door' => $naam];
            foreach ($a['notities'] as $i => $x) if ($x['id'] === $nid) { $a['notities'][$i] = ['id' => $nid] + $nieuw; $gevonden = true; }
            if (!$gevonden) { if (count($a['notities']) >= 60) $stop('Er staan al 60 notities. Haal er eerst een paar weg, anders lezen de agents te veel.'); array_unshift($a['notities'], ['id' => wv_agents_id('n')] + $nieuw); }
            wv_log($wie, ($gevonden ? 'Notitie bijgewerkt: ' : 'Notitie voor het team: ') . $n); break;
        case 'notitie_weg': $a['notities'] = array_values(array_filter($a['notities'], fn($x) => $x['id'] !== ($in['notitie'] ?? ''))); break;
        case 'teamnieuw': $n = $tekst('naam', 40); if ($n === '') $stop('Geef het team een naam.'); if (count($a['teams']) >= 6) $stop('Meer teams passen er niet op de kaart.'); $kl = (string)($in['kleur'] ?? ''); $a['teams'][] = ['id' => wv_agents_id('t'), 'naam' => $n, 'kleur' => preg_match('/^#[0-9a-f]{6}$/i', $kl) ? $kl : '#a8814a', 'doel' => $tekst('doel', 80)]; break;
        case 'team_weg': $tid = (string)($in['team'] ?? ''); $a['teams'] = array_values(array_filter($a['teams'], fn($t) => $t['id'] !== $tid)); foreach ($a['org'] as $i => $o) if (($o['team'] ?? '') === $tid) unset($a['org'][$i]['team']); foreach ($a['nieuw'] as $i => $o) if (($o['team'] ?? '') === $tid) $a['nieuw'][$i]['team'] = 'klanten'; break;
        case 'aannemen': // een nieuwe collega
            $n = $tekst('naam', 24); $rol = $tekst('rol', 40); $wat = $tekst('wat', 800); if (!preg_match('/^[\p{L}][\p{L}\' -]{1,23}$/u', $n)) $stop('Kies een naam van 2 tot 24 letters.'); if ($rol === '' || mb_strlen($wat) < 10) $stop('Geef een baan en schrijf in een paar zinnen wat ' . $n . ' doet.');
            $nid = substr(preg_replace('/[^a-z]/', '', strtolower(iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $n) ?: $n)), 0, 16); if ($nid === '') $stop('Kies een naam met gewone letters.');
            $bezet = array_merge($ids, ['andy', 'alex', 'kees', 'mo', 'eva', 'team', 'portaal', 'jesse', 'finn', 'robin', 'koa', 'carly', 'charlie', 'toby']); foreach ($info as $x) $bezet[] = mb_strtolower($x[0]); if (in_array($nid, $bezet, true)) $stop("Er werkt al een $n. Kies een andere naam.");
            if (count($a['nieuw']) >= 8) $stop('Er passen acht nieuwe collega’s in het kantoor. Laat eerst iemand gaan.');
            $g = (string)($in['gezicht'] ?? ''); if (!preg_match('/^g\d\d$/', $g)) $g = 'g01'; $kl = (string)($in['kleur'] ?? ''); $tijd = (string)($in['tijd'] ?? '');
            $a['nieuw'][$nid] = ['naam' => $n, 'rol' => $rol, 'kleur' => preg_match('/^#[0-9a-f]{6}$/i', $kl) ? $kl : '#a8814a', 'gezicht' => $g, 'team' => isset(wv_teams($a)[$in['team'] ?? '']) ? $in['team'] : 'klanten', 'wat' => $wat, 'toon' => $tekst('toon', 200), 'grenzen' => $tekst('grenzen', 600),
                'ritme' => isset(WV_RITME[$in['ritme'] ?? '']) ? $in['ritme'] : 'vraag', 'tijd' => preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $tijd) ? $tijd : '10:00', 'weekdag' => max(1, min(7, (int)($in['weekdag'] ?? 1))),
                'skills' => array_values(array_intersect(array_keys(WV_SKILL_INFO), array_map('strval', (array)($in['skills'] ?? [])))), 'tools' => array_values(array_intersect(array_keys(WV_TOOLS), array_map('strval', (array)($in['tools'] ?? [])))), 't' => time(), 'door' => $naam, 'actief' => 0];
            wv_agents_schrijf($a); kantoor_log($k, $nid, "aangenomen door $naam als $rol"); wv_schrijf('kantoor', $k); wv_log($wie, "Nieuwe agent: $n, $rol"); $nieuwId = $nid; break;
        case 'bijwerken': // de gegevens van een nieuwe collega
            if (!isset($a['nieuw'][$id])) $stop('Dit kan alleen bij een collega die je zelf aannam.'); foreach (['rol' => 40, 'wat' => 800, 'toon' => 200, 'grenzen' => 600] as $v => $m) if (isset($in[$v]) && $tekst($v, $m) !== '') $a['nieuw'][$id][$v] = $tekst($v, $m);
            if (isset(WV_RITME[$in['ritme'] ?? ''])) $a['nieuw'][$id]['ritme'] = $in['ritme']; if (preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', (string)($in['tijd'] ?? ''))) $a['nieuw'][$id]['tijd'] = $in['tijd']; break;
        case 'ontslaan':
            if (!isset($a['nieuw'][$id])) $stop('De vaste collega’s kun je op pauze zetten, niet weghalen.'); $n = $a['nieuw'][$id]['naam']; unset($a['nieuw'][$id], $a['org'][$id], $a['skills'][$id]); $a['lessen'] = array_values(array_filter($a['lessen'], fn($l) => $l['wie'] !== $id));
            foreach ($a['notities'] as $i => $x) if (in_array($id, $x['voor'], true)) $a['notities'][$i]['voor'] = array_values(array_diff($x['voor'], [$id])) ?: ['team'];
            $k['taken'] = array_values(array_filter($k['taken'], fn($t) => $t['wie'] !== $id)); wv_schrijf('kantoor', $k); wv_log($wie, "Agent weg: $n"); break;
        case 'meten': wv_gezondheid_meet(); break;
        case 'backup': if (!wv_backup_maak()) $stop('De back-up lukte niet. Is de schijf vol?', 500); wv_log($wie, 'Back-up gemaakt'); wv_gezondheid_meet(); break;
        default: $stop('onbekende actie');
    }
    if (!in_array($in['actie'], ['meten', 'backup', 'aannemen'], true)) wv_agents_schrijf($a);
    if ($log !== '' && $agent) { kantoor_log($k, $agent, $log); wv_schrijf('kantoor', $k); } elseif (($in['actie'] ?? '') === 'brief') wv_schrijf('kantoor', $k);
}

$a = wv_agents(); $feed = wv_team_feed(kantoor(), 260); $g = wv_lees('gezondheid', []) ?: wv_gezondheid_meet();   // de pagina vraagt zelf om een verse meting als deze te oud is
echo json_encode(['ok' => true, 'nu' => time(), 'ik' => kantoor_naam($wie), 'ikben' => kantoor_wie($wie), 'nieuwId' => $nieuwId ?? null,
    'agents' => wv_agents_lijst($a, $feed), 'teams' => array_map(fn($id, $t) => ['id' => $id, 'naam' => $t[0], 'kleur' => $t[1], 'doel' => $t[2], 'eigen' => !isset(WV_TEAMS[$id])], array_keys(wv_teams($a)), wv_teams($a)),
    'pauze' => wv_team_pauze($a), 'lessen' => $a['lessen'], 'notities' => $a['notities'], 'docs' => wv_kennis_docs(), 'lijnen' => wv_agents_lijnen($feed), 'feed' => array_slice($feed, 0, 200),
    'ochtend' => wv_ochtend($a, $wie, $feed, $g), 'gezondheid' => $g, 'backups' => wv_backups(), 'slagen' => array_values(array_map(fn($x) => [(int)$x[0], (string)$x[2]], array_filter(wv_lees('hartslag', [])['l'] ?? [], fn($x) => (int)$x[0] > time() - 86400))), 'groepen' => WV_KENNIS_GROEP, 'skillinfo' => WV_SKILL_INFO, 'toolnamen' => WV_TOOLS], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
