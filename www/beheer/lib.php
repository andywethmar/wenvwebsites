<?php
// Hulpfuncties voor het beheer. Werkt op PHP 8.1 en nieuwer.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }

const WV_DATA = __DIR__ . '/data';
date_default_timezone_set('Europe/Amsterdam');
const WV_MAX_TEKST = 3000;      // tekens per veld
const WV_MAX_FAQ = 30;          // vragen
const WV_BACKUPS = 25;          // bewaarde versies
const WV_SESSIE_DUUR = 7200;    // 2 uur zonder activiteit
const WV_POGINGEN = 5;          // mislukte inlogpogingen
const WV_BLOKKADE = 900;        // per 15 minuten
const WV_SETUP_GELDIG = 1800;   // eenmalige code: 30 minuten

// ---------- opslag ----------
// Gegevensbestanden zijn .php met een exit-regel ervoor, zodat ze ook
// zonder .htaccess nooit via de browser te lezen zijn.
const WV_KOP = "<?php http_response_code(404); exit; ?>\n";

function wv_lees(string $naam, $standaard = null)
{
    $f = WV_DATA . '/' . $naam . '.php';
    if (!is_file($f)) return $standaard;
    $s = file_get_contents($f);
    if ($s === false) return $standaard;
    if (str_starts_with($s, WV_KOP)) $s = substr($s, strlen(WV_KOP));
    $d = json_decode($s, true);
    return is_array($d) ? $d : $standaard;
}

function wv_schrijf(string $naam, array $data): bool
{
    if (!is_dir(WV_DATA) && !@mkdir(WV_DATA, 0700, true)) return false;
    $f = WV_DATA . '/' . $naam . '.php';
    $tmp = $f . '.' . bin2hex(random_bytes(4)) . '.tmp';
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($json === false || file_put_contents($tmp, WV_KOP . $json, LOCK_EX) === false) { @unlink($tmp); return false; }
    @chmod($tmp, 0600);
    return rename($tmp, $f);
}

function wv_e($s): string { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

function wv_ip(): string { return $_SERVER['REMOTE_ADDR'] ?? 'onbekend'; }

function wv_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
        || (($_SERVER['SERVER_PORT'] ?? '') == 443);
}

// ---------- logboek ----------
function wv_log(string $wie, string $wat): void
{
    $l = wv_lees('logboek', []);
    array_unshift($l, ['t' => time(), 'wie' => $wie, 'wat' => $wat]);
    wv_schrijf('logboek', array_slice($l, 0, 200));
}

// ---------- sessie en beveiliging ----------
function wv_start_sessie(): void
{
    session_name('wvbeheer');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/beheer/',
        'secure' => wv_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_start();
    if (isset($_SESSION['gebruiker'])) {
        if (time() - ($_SESSION['actief'] ?? 0) > WV_SESSIE_DUUR) { wv_uitloggen(); return; }
        $_SESSION['actief'] = time();
    }
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

function wv_csrf_veld(): string { return '<input type="hidden" name="csrf" value="' . wv_e($_SESSION['csrf']) . '">'; }

function wv_csrf_ok(): bool
{
    return is_string($_POST['csrf'] ?? null) && hash_equals($_SESSION['csrf'] ?? '', $_POST['csrf']);
}

function wv_gebruiker(): ?string { return $_SESSION['gebruiker'] ?? null; }

function wv_uitloggen(): void
{
    $_SESSION = [];
    session_regenerate_id(true);
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

function wv_naam_ok(string $n): bool { return (bool)preg_match('/^[a-z0-9._@+-]{2,60}$/', $n); }

function wv_wachtwoord_fout(string $w, string $herhaal): ?string
{
    if (strlen($w) < 10) return 'Het wachtwoord moet minstens 10 tekens hebben.';
    if (strlen($w) > 200) return 'Het wachtwoord is te lang.';
    if ($w !== $herhaal) return 'De twee wachtwoorden zijn niet gelijk.';
    return null;
}

// Mislukte pogingen per IP-adres en in totaal.
function wv_geblokkeerd(): bool
{
    $p = wv_lees('pogingen', []);
    $nu = time();
    $ip = hash('sha256', wv_ip());
    $mijn = array_filter($p[$ip] ?? [], fn($t) => $t > $nu - WV_BLOKKADE);
    $alles = 0;
    foreach ($p as $lijst) $alles += count(array_filter($lijst, fn($t) => $t > $nu - WV_BLOKKADE));
    return count($mijn) >= WV_POGINGEN || $alles >= WV_POGINGEN * 6;
}

function wv_poging(bool $gelukt): void
{
    $p = wv_lees('pogingen', []);
    $nu = time();
    $ip = hash('sha256', wv_ip());
    foreach ($p as $k => $lijst) {
        $p[$k] = array_values(array_filter($lijst, fn($t) => $t > $nu - WV_BLOKKADE));
        if (!$p[$k]) unset($p[$k]);
    }
    if ($gelukt) unset($p[$ip]); else $p[$ip][] = $nu;
    wv_schrijf('pogingen', $p);
}

function wv_accounts(): array { return wv_lees('accounts', []); }

function wv_inloggen(string $naam, string $wachtwoord): bool
{
    $a = wv_accounts();
    // Altijd een hash controleren, zodat de tijd niet verraadt of een naam bestaat.
    $hash = $a[$naam]['hash'] ?? '$2y$10$E0yJyUivu4YccE4yXh8qbeKMYlOyZCpdGlC3PN/FTGeJUwzbcU3rK';
    $ok = password_verify($wachtwoord, $hash) && isset($a[$naam]);
    // Een tijdelijk wachtwoord uit een uitnodiging werkt maar een beperkte tijd.
    if ($ok && !empty($a[$naam]['tijdelijk']) && !empty($a[$naam]['verloopt']) && (int)$a[$naam]['verloopt'] < time()) $ok = false;
    if ($ok) {
        if (password_needs_rehash($hash, PASSWORD_DEFAULT)) { $a[$naam]['hash'] = password_hash($wachtwoord, PASSWORD_DEFAULT); wv_schrijf('accounts', $a); }
        session_regenerate_id(true);
        $_SESSION['gebruiker'] = $naam;
        $_SESSION['actief'] = time();
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $ok;
}

// ---------- eenmalige code voor het eerste account ----------
function wv_setup_code(): string
{
    $f = WV_DATA . '/EENMALIGE-CODE.txt';
    if (is_file($f) && filemtime($f) > time() - WV_SETUP_GELDIG) return trim((string)file_get_contents($f));
    $code = strtoupper(substr(bin2hex(random_bytes(6)), 0, 10));
    if (!is_dir(WV_DATA)) @mkdir(WV_DATA, 0700, true);
    file_put_contents($f, $code . "\n", LOCK_EX);
    @chmod($f, 0600);
    return $code;
}

function wv_setup_klaar(): void { @unlink(WV_DATA . '/EENMALIGE-CODE.txt'); }

// ---------- teksten ----------
function wv_standaard(): array
{
    $d = json_decode((string)file_get_contents(__DIR__ . '/standaard.json'), true);
    if (!is_array($d)) { http_response_code(500); exit('standaard.json ontbreekt of is beschadigd.'); }
    return $d;
}

function wv_pad_lees(array $d, array $pad)
{
    foreach ($pad as $k) { if (!is_array($d) || !array_key_exists($k, $d)) return null; $d = $d[$k]; }
    return $d;
}

function wv_pad_zet(array &$d, array $pad, $waarde): void
{
    $r = &$d;
    foreach ($pad as $k) { if (!isset($r[$k]) || !is_array($r)) $r[$k] = []; $r = &$r[$k]; }
    $r = $waarde;
}

// Huidige teksten: opgeslagen versie, aangevuld met de standaard voor ontbrekende delen.
function wv_inhoud(): array
{
    $std = wv_standaard();
    $op = wv_lees('inhoud', null);
    if (!$op) return $std;
    $uit = $std;
    foreach (['nl', 'en'] as $taal) {
        foreach (wv_groepen($std) as $g) {
            foreach ($g['velden'] as $v) {
                $w = wv_pad_lees($op[$taal] ?? [], $v['pad']);
                if (is_string($w)) wv_pad_zet($uit[$taal], $v['pad'], $w);
            }
        }
        if (isset($op[$taal]['faq']) && is_array($op[$taal]['faq'])) $uit[$taal]['faq'] = $op[$taal]['faq'];
        if (isset($op[$taal]['reviews']) && is_array($op[$taal]['reviews'])) $uit[$taal]['reviews'] = $op[$taal]['reviews'];
    }
    foreach (['_wie', '_t', '_v'] as $k) if (isset($op[$k])) $uit[$k] = $op[$k];
    return $uit;
}

function wv_schoon(string $s): string
{
    $s = str_replace(["\r\n", "\r"], "\n", $s);
    $s = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $s) ?? '';
    return mb_substr(trim($s), 0, WV_MAX_TEKST);
}

// Bouwt nieuwe inhoud uit het formulier. Alleen bekende velden worden overgenomen.
function wv_uit_formulier(array $post, array $huidig, ?array &$fouten): array
{
    $fouten = [];
    $std = wv_standaard();
    $nieuw = $huidig;
    foreach (['nl', 'en'] as $taal) {
        $t = $post['t'][$taal] ?? [];
        if (!is_array($t)) continue;
        foreach (wv_groepen($std) as $g) {
            foreach ($g['velden'] as $v) {
                $w = wv_pad_lees($t, $v['pad']);
                if (!is_string($w)) continue;
                $w = wv_schoon($w);
                if (!empty($v['nl'])) {
                    if ($taal !== 'nl') continue;
                    if ($v['type'] === 'url') {
                        if ($w !== '' && (!preg_match('#^https://#i', $w) || !filter_var($w, FILTER_VALIDATE_URL))) { $fouten[] = $g['titel'] . ' › de link moet beginnen met https:// en geldig zijn. De oude link is bewaard.'; continue; }
                        wv_pad_zet($nieuw['en'], $v['pad'], $w); wv_pad_zet($nieuw['nl'], $v['pad'], $w); continue;
                    } elseif ($v['type'] === 'mail') {
                        $w = strtolower(trim($w));
                        if (!filter_var($w, FILTER_VALIDATE_EMAIL)) { $fouten[] = $g['titel'] . ' › ' . $v['label'] . ' is geen geldig e-mailadres. Het oude adres is bewaard.'; continue; }
                    } else {
                        $w = preg_replace('/\D/', '', $w) ?? '';
                        if (str_starts_with($w, '0')) $w = '31' . substr($w, 1);
                        if (strlen($w) < 10 || strlen($w) > 15) { $fouten[] = $g['titel'] . ' › nummer klopt niet. Gebruik bijvoorbeeld 31612345678. Het oude nummer is bewaard.'; continue; }
                    }
                    wv_pad_zet($nieuw['en'], $v['pad'], $w);
                }
                if ($w === '') { $fouten[] = $g['titel'] . ' › ' . $v['label'] . ' (' . strtoupper($taal) . ') mag niet leeg zijn. De oude tekst is bewaard.'; continue; }
                wv_pad_zet($nieuw[$taal], $v['pad'], $w);
            }
        }
    }
    // Reviews: naam, datum, sterren, tekst. Gelden voor beide talen. Lege rijen vallen weg.
    $rv = $post['rev'] ?? null;
    if (is_array($rv) && isset($rv['naam']) && is_array($rv['naam'])) {
        $lijst = [];
        foreach (array_slice(array_keys($rv['naam']), 0, 40) as $k) {
            $naam = mb_substr(wv_schoon(is_string($rv['naam'][$k] ?? null) ? $rv['naam'][$k] : ''), 0, 60);
            $datum = mb_substr(wv_schoon(is_string($rv['datum'][$k] ?? null) ? $rv['datum'][$k] : ''), 0, 30);
            $tekst = mb_substr(wv_schoon(is_string($rv['tekst'][$k] ?? null) ? $rv['tekst'][$k] : ''), 0, 1200);
            $ster = (string)max(1, min(5, (int)($rv['ster'][$k] ?? 5)));
            if ($naam === '' && $tekst === '' && $datum === '') continue;
            if ($naam === '' || $tekst === '') { $fouten[] = 'Review ' . (count($lijst) + 1) . ' heeft een naam én een tekst nodig.'; return $huidig; }
            $lijst[] = [$naam, $datum, $ster, $tekst];
        }
        if (count($lijst) > 30) { $fouten[] = 'Maximaal 30 reviews.'; return $huidig; }
        $nieuw['nl']['reviews'] = $lijst;
        $nieuw['en']['reviews'] = $lijst;
    }

    // Vragen: rijen met NL en EN naast elkaar. Een rij die helemaal leeg is, valt weg.
    $q = $post['faq'] ?? null;
    if (is_array($q)) {
        $rijen = [];
        $n = min(count($q['nlv'] ?? []), WV_MAX_FAQ + 5);
        for ($i = 0; $i < $n; $i++) {
            $r = [];
            foreach (['nlv', 'nla', 'env', 'ena'] as $k) $r[$k] = wv_schoon(is_string($q[$k][$i] ?? null) ? $q[$k][$i] : '');
            if (implode('', $r) === '') continue;
            if (in_array('', $r, true)) { $fouten[] = 'Vraag ' . (count($rijen) + 1) . ' is niet compleet (vraag en antwoord, NL en EN). Vul alle vier de vakken in.'; return $huidig; }
            $rijen[] = $r;
        }
        if (!$rijen) { $fouten[] = 'Er moet minstens één vraag blijven staan.'; return $huidig; }
        if (count($rijen) > WV_MAX_FAQ) { $fouten[] = 'Maximaal ' . WV_MAX_FAQ . ' vragen.'; return $huidig; }
        $nieuw['nl']['faq'] = array_map(fn($r) => [$r['nlv'], $r['nla']], $rijen);
        $nieuw['en']['faq'] = array_map(fn($r) => [$r['env'], $r['ena']], $rijen);
    }
    return $nieuw;
}

// Voor de site: alleen de twee talen, zonder gegevens over wie wanneer opsloeg.
function wv_voor_site(array $inhoud): array
{
    return ['nl' => $inhoud['nl'], 'en' => $inhoud['en']];
}

function wv_opslaan(array $inhoud, string $wie, string $wat): bool
{
    $oud = wv_lees('inhoud', null);
    if ($oud) {
        if (!is_dir(WV_DATA . '/versies')) @mkdir(WV_DATA . '/versies', 0700, true);
        $naam = 'versies/' . date('Ymd-His') . '-' . bin2hex(random_bytes(2)) . '-' . $wie;
        wv_schrijf($naam, ['wie' => $oud['_wie'] ?? '?', 't' => $oud['_t'] ?? 0, 'inhoud' => $oud]);
        $alle = glob(WV_DATA . '/versies/*.php') ?: [];
        rsort($alle);
        foreach (array_slice($alle, WV_BACKUPS) as $f) @unlink($f);
    }
    $inhoud['_wie'] = $wie;
    $inhoud['_t'] = time();
    $inhoud['_v'] = bin2hex(random_bytes(8));
    if (!wv_schrijf('inhoud', $inhoud)) return false;
    wv_log($wie, $wat);
    return true;
}

function wv_versies(): array
{
    $alle = glob(WV_DATA . '/versies/*.php') ?: [];
    rsort($alle);
    $uit = [];
    foreach ($alle as $f) {
        $id = basename($f, '.php');
        $d = wv_lees('versies/' . $id, null);
        if ($d) $uit[] = ['id' => $id, 'wie' => $d['wie'] ?? '?', 't' => $d['t'] ?? filemtime($f)];
    }
    return $uit;
}

// ---------- uitnodigingen ----------
const WV_AFZENDER = 'info@wenvwebsites.nl';
const WV_UITNODIGING_UUR = 72;

// Leesbaar tijdelijk wachtwoord zonder tekens die op elkaar lijken, bijv. "kx7m-qr4p-hz9t".
function wv_tijdelijk_wachtwoord(): string
{
    $t = 'abcdefghjkmnpqrstuvwxyz23456789'; $w = '';
    for ($i = 0; $i < 12; $i++) { $w .= $t[random_int(0, strlen($t) - 1)]; if ($i % 4 === 3 && $i < 11) $w .= '-'; }
    return $w;
}

function wv_mail_ok(string $m): bool { return (bool)filter_var($m, FILTER_VALIDATE_EMAIL) && !preg_match('/[\r\n]/', $m); }

function wv_uitnodiging_mail(string $naam, string $aan, string $wachtwoord, string $door): bool
{
    if (!wv_mail_ok($aan)) return false;
    $link = 'https://' . preg_replace('/[^a-z0-9.\-]/i', '', $_SERVER['HTTP_HOST'] ?? 'wenvwebsites.nl') . '/beheer/';
    $tekst = "Hoi,\r\n\r\n" . ucfirst($door) . " heeft een account voor je gemaakt in het beheerportaal van W&V Websites.\r\n\r\n"
        . "Inloggen:      $link\r\nInlognaam:     $naam\r\nTijdelijk wachtwoord: $wachtwoord\r\n\r\n"
        . "Dit wachtwoord werkt " . WV_UITNODIGING_UUR . " uur. Na de eerste keer inloggen kies je direct je eigen wachtwoord.\r\n"
        . "Tip: zet het portaal op je beginscherm via Delen > Zet op beginscherm.\r\n\r\n"
        . "Verwachtte je deze mail niet? Dan kun je hem negeren.\r\n\r\nW&V Websites";
    $kop = 'From: =?UTF-8?B?' . base64_encode('W&V Beheer') . '?= <' . WV_AFZENDER . ">\r\n"
        . "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\nX-Auto-Response-Suppress: All\r\n";
    return @mail($aan, '=?UTF-8?B?' . base64_encode('Je account voor W&V Beheer') . '?=', $tekst, $kop, '-f' . WV_AFZENDER);
}
