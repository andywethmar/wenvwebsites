<?php
// Automatische updates vanuit GitHub. Het portaal haalt de nieuwste versie van de site op en zet die neer.
// Wat NOOIT wordt overschreven: beheer/data (accounts, cijfers, prospects), beheer/hunter-config.php en
// de Google-verificatiebestanden. Er wordt ook nooit iets verwijderd, alleen bijgewerkt of toegevoegd.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }

const WV_UPDATE_BESCHERMD = ['#^beheer/data(/|$)#', '#^beheer/hunter-config\.php$#', '#^google[a-f0-9]+\.html$#'];
const WV_UPDATE_TYPES = ['html', 'php', 'css', 'js', 'json', 'txt', 'xml', 'png', 'jpg', 'jpeg', 'webp', 'svg', 'ico', 'woff2', 'bin', 'htaccess', 'md'];

function wv_update_instelling(): array { return wv_lees('update', []) + ['repo' => 'andywethmar/wenvwebsites', 'tak' => 'main', 'laatst' => 0, 'versie' => '', 'auto' => true, 'fout' => '']; }

function wv_update_repo_ok(string $r): bool { return (bool)preg_match('#^[A-Za-z0-9_.-]{1,39}/[A-Za-z0-9_.-]{1,100}$#', $r); }

function wv_update_haal(string $url, int $max = 45_000_000): ?string
{
    $h = ['User-Agent: WV-Beheer', 'Accept: */*'];
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 4, CURLOPT_TIMEOUT => 40, CURLOPT_HTTPHEADER => $h, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS]);
        $d = curl_exec($c); $code = (int)curl_getinfo($c, CURLINFO_RESPONSE_CODE); curl_close($c);
        return ($d !== false && $code === 200 && strlen($d) <= $max) ? $d : null;
    }
    $d = @file_get_contents($url, false, stream_context_create(['http' => ['header' => implode("\r\n", $h), 'timeout' => 40]]));
    return ($d !== false && strlen($d) <= $max) ? $d : null;
}

// Laatste commit van de tak (om te zien of er iets nieuws is).
function wv_update_nieuwste(string $repo, string $tak): ?array
{
    $j = wv_update_haal("https://api.github.com/repos/$repo/commits/" . rawurlencode($tak), 2_000_000);
    $d = $j ? json_decode($j, true) : null;
    if (!is_array($d) || empty($d['sha'])) return null;
    return ['sha' => substr($d['sha'], 0, 12), 'bericht' => mb_substr(strtok((string)($d['commit']['message'] ?? ''), "\n"), 0, 140), 'tijd' => strtotime((string)($d['commit']['committer']['date'] ?? 'now'))];
}

function wv_update_installeer(string $wie, bool $forceer = false): array
{
    $s = wv_update_instelling();
    if (!wv_update_repo_ok($s['repo'])) return ['ok' => false, 'tekst' => 'Nog geen GitHub-repository ingesteld.'];
    if (!class_exists('ZipArchive')) return ['ok' => false, 'tekst' => 'De hosting mist ZipArchive; updates kunnen niet automatisch.'];
    $n = wv_update_nieuwste($s['repo'], $s['tak']);
    if (!$n) { $s['fout'] = 'GitHub niet bereikbaar of repository niet gevonden.'; $s['laatst'] = time(); wv_schrijf('update', $s); return ['ok' => false, 'tekst' => $s['fout']]; }
    if (!$forceer && $n['sha'] === $s['versie']) { $s['laatst'] = time(); $s['fout'] = ''; wv_schrijf('update', $s); return ['ok' => true, 'tekst' => 'Alles is al bijgewerkt.', 'nieuw' => false]; }
    $zip = wv_update_haal("https://codeload.github.com/{$s['repo']}/zip/{$n['sha']}");
    if (!$zip) return ['ok' => false, 'tekst' => 'Downloaden van de update lukte niet.'];
    $tmp = tempnam(sys_get_temp_dir(), 'wvu'); file_put_contents($tmp, $zip);
    $z = new ZipArchive(); if ($z->open($tmp) !== true) { @unlink($tmp); return ['ok' => false, 'tekst' => 'Het updatebestand is beschadigd.']; }
    $root = dirname(__DIR__); $teller = 0; $plan = [];
    for ($i = 0; $i < $z->numFiles; $i++) {
        $naam = (string)$z->getNameIndex($i);
        if (!preg_match('#^[^/]+/www/(.+)$#', $naam, $m) || str_ends_with($naam, '/')) continue;   // alleen de map www/ uit de repository
        $pad = $m[1];
        if (str_contains($pad, '..') || str_contains($pad, '\\') || str_starts_with($pad, '/')) continue;
        foreach (WV_UPDATE_BESCHERMD as $b) if (preg_match($b, $pad)) continue 2;
        $ext = strtolower(pathinfo($pad, PATHINFO_EXTENSION) ?: ltrim(basename($pad), '.'));
        if (!in_array($ext, WV_UPDATE_TYPES, true)) continue;
        $plan[$pad] = $i;
    }
    if (!isset($plan['index.html'], $plan['beheer/index.php'], $plan['beheer/lib.php'])) { $z->close(); @unlink($tmp); return ['ok' => false, 'tekst' => 'De update is onvolledig; er is niets veranderd.']; }
    // eerst alles naast de echte bestanden zetten, dan pas in één keer omwisselen
    $klaar = [];
    foreach ($plan as $pad => $i) {
        $inhoud = $z->getFromIndex($i); if ($inhoud === false) { foreach ($klaar as $k) @unlink($k); $z->close(); @unlink($tmp); return ['ok' => false, 'tekst' => "Kon $pad niet lezen; er is niets veranderd."]; }
        $doel = "$root/$pad"; $map = dirname($doel);
        if (!is_dir($map) && !@mkdir($map, 0755, true)) { foreach ($klaar as $k) @unlink($k); $z->close(); @unlink($tmp); return ['ok' => false, 'tekst' => "Kon map voor $pad niet maken."]; }
        $nieuw = "$doel.wvnieuw"; if (@file_put_contents($nieuw, $inhoud) === false) { foreach ($klaar as $k) @unlink($k); $z->close(); @unlink($tmp); return ['ok' => false, 'tekst' => "Kon $pad niet schrijven; er is niets veranderd."]; }
        $klaar[$doel] = $nieuw;
    }
    foreach ($klaar as $doel => $nieuw) { if (@rename($nieuw, $doel)) $teller++; }
    $z->close(); @unlink($tmp);
    if (function_exists('opcache_reset')) @opcache_reset();
    $s['versie'] = $n['sha']; $s['laatst'] = time(); $s['fout'] = ''; $s['bericht'] = $n['bericht']; $s['geinstalleerd'] = time();
    wv_schrijf('update', $s);
    wv_log($wie, "Update geïnstalleerd ({$n['sha']}): " . $n['bericht']);
    return ['ok' => true, 'tekst' => "Update geïnstalleerd: {$n['bericht']} ($teller bestanden).", 'nieuw' => true];
}

// Bij het openen van het portaal: hooguit eens per 10 minuten kijken of er iets nieuws is.
function wv_update_auto(string $wie): ?array
{
    $s = wv_update_instelling();
    if (!$s['auto'] || !wv_update_repo_ok($s['repo']) || time() - (int)$s['laatst'] < 600) return null;
    $r = wv_update_installeer($wie);
    return !empty($r['nieuw']) ? $r : null;
}
