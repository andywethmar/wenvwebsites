<?php
// W&V Websites: beheer van de teksten op de site.
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/lib.php';
require __DIR__ . '/velden.php';
require __DIR__ . '/stats-lib.php';
require __DIR__ . '/crm-lib.php';
require __DIR__ . '/team-lib.php';
require __DIR__ . '/grafiek-lib.php';
require __DIR__ . '/groei-lib.php';
require __DIR__ . '/seo-lib.php';
require __DIR__ . '/update-lib.php';
if (is_file(__DIR__ . '/import-geschiedenis.php')) require __DIR__ . '/import-geschiedenis.php';

$nonce = base64_encode(random_bytes(16));
header('Content-Type: text/html; charset=utf-8');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'self'; script-src 'nonce-$nonce'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");

wv_start_sessie();

$melding = null;   // ['ok'|'fout', tekst]
$fouten = [];
$accounts = wv_accounts();
$eersteKeer = !$accounts;
$pagina = $_GET['p'] ?? 'dashboard';
if (!in_array($pagina, ['dashboard', 'bellen', 'aanvragen', 'prospects', 'agent', 'groei', 'teksten', 'statistieken', 'versies', 'account'], true)) $pagina = 'dashboard';

function terug(string $p = 'dashboard', string $m = '', string $anker = '', string $extra = ''): never
{
    header('Location: ./?p=' . urlencode($p) . ($m !== '' ? '&m=' . urlencode($m) : '') . $extra . ($anker !== '' ? '#' . rawurlencode($anker) : ''));
    exit;
}

$berichten = [
    'opgeslagen' => ['ok', 'Opgeslagen. De site toont de nieuwe teksten meteen.'],
    'sleutel' => ['ok', 'Nieuwe sleutel gemaakt. Zet hem ook in het lokale kantoor-dashboard.'],
    'hersteld' => ['ok', 'De gekozen versie staat weer op de site.'],
    'standaard' => ['ok', 'De oorspronkelijke teksten staan weer op de site.'],
    'wachtwoord' => ['ok', 'Je wachtwoord is gewijzigd.'],
    'toegevoegd' => ['ok', 'Account toegevoegd. De uitnodiging met het tijdelijke wachtwoord is gemaild.'],
    'uitgenodigd' => ['ok', 'Nieuwe uitnodiging gemaild. Het vorige tijdelijke wachtwoord werkt niet meer.'],
    'verwijderd' => ['ok', 'Account verwijderd.'],
    'welkom' => ['ok', 'Je account is aangemaakt. Je bent ingelogd.'],
    'uit' => ['ok', 'Je bent uitgelogd.'],
    'bewaard' => ['ok', 'Bewaard.'],
    'gebeld' => ['ok', 'Genoteerd. Op naar de volgende.'],
    'prospect' => ['ok', 'Prospect toegevoegd.'],
    'groei' => ['ok', 'Opgeslagen. De site gebruikt de nieuwe koppelingen meteen.'],
    'campagne' => ['ok', 'Campagne opgeslagen.'],
    'bijgewerkt' => ['ok', 'Het portaal is net automatisch bijgewerkt naar de nieuwste versie.'],
];
if (isset($_GET['m'], $berichten[$_GET['m']])) $melding = $berichten[$_GET['m']];

// ---------- formulieren ----------
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $actie = (string)($_POST['actie'] ?? '');
    if (!wv_csrf_ok()) {
        $melding = ['fout', 'Het formulier was verlopen. Probeer het nog een keer.'];
    } elseif ($eersteKeer && $actie === 'setup') {
        $code = strtoupper(trim((string)($_POST['code'] ?? '')));
        $naam = strtolower(trim((string)($_POST['naam'] ?? '')));
        $w = (string)($_POST['w1'] ?? '');
        $fout = wv_geblokkeerd() ? 'Te veel pogingen. Wacht 15 minuten.' : null;
        if (!$fout && !hash_equals(wv_setup_code(), $code)) { wv_poging(false); $fout = 'De code klopt niet. Kijk in de map beheer/data naar EENMALIGE-CODE.txt.'; }
        if (!$fout && !wv_naam_ok($naam)) $fout = 'Gebruik als inlognaam 2 tot 60 tekens: letters, cijfers, punt, streepje of een e-mailadres. Geen spaties.';
        $fout ??= wv_wachtwoord_fout($w, (string)($_POST['w2'] ?? ''));
        if ($fout) $melding = ['fout', $fout];
        else {
            wv_schrijf('accounts', [$naam => ['hash' => password_hash($w, PASSWORD_DEFAULT), 'sinds' => time()]]);
            wv_setup_klaar();
            wv_poging(true);
            wv_inloggen($naam, $w);
            wv_log($naam, 'Eerste account aangemaakt');
            terug('dashboard', 'welkom');
        }
    } elseif (!$eersteKeer && $actie === 'inloggen') {
        if (wv_geblokkeerd()) $melding = ['fout', 'Te veel mislukte pogingen. Wacht 15 minuten en probeer het opnieuw.'];
        elseif (wv_inloggen(strtolower(trim((string)($_POST['naam'] ?? ''))), (string)($_POST['w'] ?? ''))) { wv_poging(true); wv_log(wv_gebruiker(), 'Ingelogd'); terug(); }
        else { wv_poging(false); usleep(400000); $melding = ['fout', 'Naam of wachtwoord klopt niet.']; }
    } elseif ($wie = wv_gebruiker()) {
        if (!isset($accounts[$wie])) { wv_uitloggen(); terug(); }
        switch ($actie) {
            case 'uitloggen':
                wv_log($wie, 'Uitgelogd'); wv_uitloggen(); terug('teksten', 'uit');
            case 'opslaan':
                $huidig = wv_inhoud();
                if (!hash_equals((string)($huidig['_v'] ?? 'start'), (string)($_POST['basis'] ?? ''))) {
                    $melding = ['fout', 'Iemand anders (' . ($huidig['_wie'] ?? '?') . ') heeft intussen opgeslagen. Je wijzigingen staan hieronder nog in het formulier, maar zijn niet opgeslagen. Kopieer ze, herlaad de pagina en voer ze opnieuw in.'];
                    $teruggezet = $_POST; break;
                }
                $nieuw = wv_uit_formulier($_POST, $huidig, $fouten);
                if ($fouten && $nieuw === $huidig) { $melding = ['fout', 'Er is niets opgeslagen. Zie de punten hieronder. Je invoer staat nog in het formulier.']; $teruggezet = $_POST; break; }
                if (!wv_opslaan($nieuw, $wie, 'Teksten opgeslagen')) { $melding = ['fout', 'Opslaan is mislukt: de server kan niet schrijven in beheer/data. Controleer de rechten van die map.']; break; }
                if (!$fouten) terug('teksten', 'opgeslagen');
                $melding = ['fout', 'De meeste wijzigingen zijn opgeslagen, maar niet alles. Zie de punten hieronder.'];
                unset($teruggezet);
                break;
            case 'herstel':
                $id = (string)($_POST['id'] ?? '');
                $v = preg_match('/^[0-9]{8}-[0-9]{6}-[0-9a-f]{4}-[a-z0-9._-]{2,30}$/', $id) ? wv_lees('versies/' . $id, null) : null;
                if (!$v || !is_array($v['inhoud'] ?? null)) { $melding = ['fout', 'Die versie bestaat niet meer.']; $pagina = 'versies'; break; }
                wv_opslaan($v['inhoud'], $wie, 'Versie van ' . date('d-m-Y H:i', (int)$v['t']) . ' teruggezet');
                terug('versies', 'hersteld');
            case 'standaard':
                wv_opslaan(wv_standaard(), $wie, 'Oorspronkelijke teksten teruggezet');
                terug('versies', 'standaard');
            case 'wachtwoord':
                $pagina = 'account';
                if (!password_verify((string)($_POST['oud'] ?? ''), $accounts[$wie]['hash'])) { $melding = ['fout', 'Je huidige wachtwoord klopt niet.']; break; }
                if ($f = wv_wachtwoord_fout((string)($_POST['w1'] ?? ''), (string)($_POST['w2'] ?? ''))) { $melding = ['fout', $f]; break; }
                $accounts[$wie]['hash'] = password_hash((string)$_POST['w1'], PASSWORD_DEFAULT);
                unset($accounts[$wie]['tijdelijk'], $accounts[$wie]['verloopt']);
                wv_schrijf('accounts', $accounts);
                session_regenerate_id(true);
                wv_log($wie, 'Wachtwoord gewijzigd');
                terug('account', 'wachtwoord');
            case 'toevoegen':
            case 'uitnodigen':
                $pagina = 'account';
                $naam = strtolower(trim((string)($_POST['naam'] ?? '')));
                $mail = strtolower(trim((string)($_POST['mail'] ?? '')));
                if ($actie === 'uitnodigen') {
                    if ($naam === $wie || !isset($accounts[$naam])) { $melding = ['fout', 'Dat account bestaat niet.']; break; }
                    $mail = $mail ?: (string)($accounts[$naam]['mail'] ?? '');
                } else {
                    if (!wv_naam_ok($naam)) { $melding = ['fout', 'Gebruik als naam 2 tot 60 tekens: letters, cijfers, punt, streepje of een e-mailadres. Geen spaties.']; break; }
                    if (isset($accounts[$naam])) { $melding = ['fout', 'Die naam bestaat al.']; break; }
                    if (count($accounts) >= 10) { $melding = ['fout', 'Maximaal 10 accounts.']; break; }
                }
                if (!wv_mail_ok($mail)) { $melding = ['fout', 'Vul een geldig e-mailadres in. Daar gaat de uitnodiging naartoe.']; break; }
                $tijdelijk = wv_tijdelijk_wachtwoord();
                $accounts[$naam] = ['hash' => password_hash($tijdelijk, PASSWORD_DEFAULT), 'sinds' => (int)($accounts[$naam]['sinds'] ?? time()), 'tijdelijk' => true, 'verloopt' => time() + WV_UITNODIGING_UUR * 3600, 'mail' => $mail, 'door' => $wie];
                wv_schrijf('accounts', $accounts);
                $verstuurd = wv_uitnodiging_mail($naam, $mail, $tijdelijk, $wie);
                wv_log($wie, ($actie === 'uitnodigen' ? "Nieuwe uitnodiging voor $naam" : "Account $naam toegevoegd") . ($verstuurd ? ' (gemaild)' : ' (mail mislukt)'));
                if ($verstuurd) terug('account', $actie === 'uitnodigen' ? 'uitgenodigd' : 'toegevoegd');
                $melding = ['fout', "Het account is klaar, maar de mail kon niet worden verstuurd. Geef dit tijdelijke wachtwoord dan zelf persoonlijk door (het staat hier maar één keer): $tijdelijk"];
                $accounts = wv_accounts();
                break;
            case 'lead':
                wv_lead_bijwerken((string)($_POST['id'] ?? ''), ['status' => $_POST['status'] ?? '', 'notitie' => $_POST['notitie'] ?? '', 'opvolgen' => $_POST['opvolgen'] ?? ''], $wie);
                terug('aanvragen', 'bewaard', (string)($_POST['id'] ?? ''));
            case 'prospect':
                wv_prospect_bijwerken((string)($_POST['id'] ?? ''), ['status' => $_POST['status'] ?? '', 'notitie' => $_POST['notitie'] ?? '', 'opvolgen' => $_POST['opvolgen'] ?? '', 'contact' => $_POST['contact'] ?? '', 'telefoon' => $_POST['telefoon'] ?? '', 'wie' => $_POST['wie'] ?? ''], $wie);
                terug('prospects', 'bewaard', (string)($_POST['id'] ?? ''), isset($_POST['f']) ? '&f=' . urlencode((string)$_POST['f']) : '');
            case 'gebeld':
                wv_prospect_gebeld((string)($_POST['id'] ?? ''), $_POST, $wie);
                terug('bellen', 'gebeld', (string)($_POST['volgende'] ?? ''), isset($_POST['f']) ? '&f=' . urlencode((string)$_POST['f']) : '');
            case 'prospect-nieuw':
                $r = wv_prospect_opslaan(['bedrijf' => $_POST['bedrijf'] ?? '', 'plaats' => $_POST['plaats'] ?? '', 'branche' => $_POST['branche'] ?? '', 'url' => $_POST['url'] ?? '', 'mail' => $_POST['mail'] ?? '', 'kanaal' => 'handmatig', 'status' => $_POST['status'] ?? 'bellen', 'notitie' => $_POST['notitie'] ?? '', 'contact' => $_POST['contact'] ?? '', 'telefoon' => $_POST['telefoon'] ?? ''], $wie);
                if (!$r['ok']) { $melding = ['fout', 'Vul minstens de bedrijfsnaam in.']; $pagina = 'prospects'; break; }
                terug('prospects', 'prospect', (string)$r['id']);
            case 'groei':
                $pagina = 'groei';
                $oud = wv_groei();
                [$nieuw, $fouten] = wv_groei_controleer((array)($_POST['g'] ?? []));
                if ($fouten) { $melding = ['fout', 'Nog niet opgeslagen. Controleer deze velden:']; $groeiPost = $nieuw; $_GET['t'] = 'koppelingen'; break; }
                $f = wv_groei_gsc_bestand($oud['gsc'], $nieuw['gsc']);
                wv_schrijf('groei', $nieuw);
                wv_log($wie, 'Groei-koppelingen bijgewerkt');
                if ($f) { $melding = ['fout', $f]; break; }
                terug('groei', 'groei', '', '&t=koppelingen');
            case 'campagne':
                $pagina = 'groei'; $_GET['t'] = 'advertenties'; $r = (string)($_POST['r'] ?? ''); $_GET['r'] = $r;
                $fouten = wv_campagne_opslaan($r, $_POST);
                if ($fouten) { $melding = ['fout', 'Nog niet opgeslagen:']; $campPost = ['naam' => (string)($_POST['naam'] ?? ''), 'status' => (string)($_POST['status'] ?? 'concept'), 'budget' => (int)($_POST['budget'] ?? 10), 'meta_kop' => (string)($_POST['meta_kop'] ?? ''), 'meta_tekst' => (string)($_POST['meta_tekst'] ?? '')] + array_map(fn($k) => preg_split('/\R/', (string)($_POST[$k] ?? '')), ['koppen' => 'koppen', 'teksten' => 'teksten', 'zoekwoorden' => 'zoekwoorden', 'uitsluiten' => 'uitsluiten']); break; }
                wv_log($wie, 'Campagne ' . (WV_ADS_REGIO[$r][0] ?? $r) . ' bijgewerkt');
                terug('groei', 'campagne', '', '&t=advertenties&r=' . urlencode($r));
            case 'update-instellen':
                $pagina = 'account'; $u = wv_update_instelling(); $repo = trim((string)($_POST['repo'] ?? ''));
                $repo = preg_replace('#^https?://github\.com/#i', '', rtrim($repo, '/'));
                if ($repo !== '' && !wv_update_repo_ok($repo)) { $melding = ['fout', 'Vul de repository in als gebruikersnaam/naam, bijvoorbeeld wenvwebsites/site.']; break; }
                $u['repo'] = $repo; $u['tak'] = preg_match('/^[A-Za-z0-9._\/-]{1,60}$/', (string)($_POST['tak'] ?? '')) ? $_POST['tak'] : 'main'; $u['auto'] = !empty($_POST['auto']); $u['laatst'] = 0;
                wv_schrijf('update', $u); wv_log($wie, 'Update-instellingen gewijzigd');
                terug('account', 'bewaard', 'updates');
            case 'update-nu':
                $pagina = 'account'; $r = wv_update_installeer($wie, !empty($_POST['forceer']));
                $melding = [$r['ok'] ? 'ok' : 'fout', $r['tekst']];
                break;
            case 'nieuwe-sleutel':
                wv_stats_sleutel(true); wv_log($wie, 'Nieuwe dashboard-sleutel gemaakt'); terug('statistieken', 'sleutel');
            case 'verwijderen':
                $pagina = 'account';
                $naam = (string)($_POST['naam'] ?? '');
                if ($naam === $wie || !isset($accounts[$naam])) { $melding = ['fout', 'Dat account kun je hier niet verwijderen.']; break; }
                unset($accounts[$naam]);
                wv_schrijf('accounts', $accounts);
                wv_log($wie, "Account $naam verwijderd");
                terug('account', 'verwijderd');
        }
    }
}

$wie = wv_gebruiker();
if ($wie && !isset(wv_accounts()[$wie])) { wv_uitloggen(); $wie = null; }
if ($wie && $_SERVER['REQUEST_METHOD'] === 'GET' && ($upd = wv_update_auto($wie))) { header('Location: ./?' . http_build_query($_GET + ['m' => 'bijgewerkt'])); exit; }
if ($wie && function_exists('wv_import_geschiedenis') && ($geimporteerd = wv_import_geschiedenis())) { wv_log($wie, 'Hunter-gegevens geïmporteerd'); $melding ??= ['ok', 'De hunter-gegevens zijn bijgewerkt, met de verstuurde mails erbij. Bekijk ze onder Agent.']; }

// ---------- weergave ----------
function veld(string $taal, array $v, array $inhoud, ?array $post): string
{
    $naam = 't[' . $taal . ']';
    foreach ($v['pad'] as $k) $naam .= '[' . $k . ']';
    $w = $post !== null ? wv_pad_lees($post['t'][$taal] ?? [], $v['pad']) : null;
    if (!is_string($w)) $w = (string)wv_pad_lees($inhoud[$taal], $v['pad']);
    $lab = strtoupper($taal);
    if ($v['type'] === 'lang') return '<label class="tl"><span>' . $lab . '</span><textarea name="' . wv_e($naam) . '" rows="3" maxlength="' . WV_MAX_TEKST . '" required>' . wv_e($w) . '</textarea></label>';
    $tp = ['mail' => 'email', 'url' => 'url'][$v['type']] ?? 'text';
    return '<label class="tl"><span>' . $lab . '</span><input type="' . $tp . '" name="' . wv_e($naam) . '" value="' . wv_e($w) . '" maxlength="' . WV_MAX_TEKST . '"' . ($v['type'] === 'url' ? ' placeholder="https://..."' : ' required') . '></label>';
}

function strftime_nl(): string { $d = ['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag']; $m = ['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december']; return $d[(int)date('w')] . ' ' . date('j') . ' ' . $m[(int)date('n') - 1]; }
function datum(int $t): string { return $t ? date('d-m-Y \o\m H:i', $t) : '-'; }

function ico(string $n): string
{
    $p = [
        'home' => '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
        'inbox' => '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>',
        'target' => '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
        'chart' => '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
        'pen' => '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
        'clock' => '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        'user' => '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
        'ext' => '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
        'uit' => '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
        'maan' => '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
        'meer' => '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
        'pijl' => '<path d="M9 6l6 6-6 6"/>',
        'pin' => '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
        'route' => '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
        'tel' => '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
        'groei' => '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
        'team' => '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M17 14.6c2.5.3 4 2 4.6 5.4"/>',
        'agent' => '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M18.5 15.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z"/>',
    ][$n] ?? '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $p . '</svg>';
}

?><!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><title>Beheer · W&amp;V Websites</title>
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="W&amp;V"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#f6f5f2" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0c0c0e" media="(prefers-color-scheme: dark)">
<link rel="preload" href="../fonts/jost-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="../fonts/jost.css"><link rel="apple-touch-icon" href="icoon.png"><link rel="manifest" href="manifest.json">
<script nonce="<?= $nonce ?>">try{var t=localStorage.getItem('wv-thema');if(t)document.documentElement.dataset.thema=t}catch(e){}</script>
<style>
:root{--bg:#f6f5f2;--s1:#fff;--s2:#f3f1ed;--s3:#ebe8e2;--line:#e7e3dc;--ink:#17161a;--mute:#6f6b64;--dim:#9b968d;--acc:#a8814a;--blauw:#4d72e0;--mint:#24977a;--paars:#8660dc;--roze:#d0567a;--ok:#1f8f55;--fout:#cf4f37;--btn:#17161a;--btn-ink:#fff;--schaduw:0 1px 2px rgba(20,18,14,.04),0 8px 24px rgba(20,18,14,.05);--glas:rgba(255,255,255,.82)}
:root[data-thema=donker]{--bg:#0c0c0e;--s1:#151518;--s2:#1c1c20;--s3:#26262b;--line:#2a2a30;--ink:#f3f1ec;--mute:#9b978f;--dim:#6c6963;--acc:#e3cfa9;--blauw:#86a9ff;--mint:#6fd3b0;--paars:#b9a0ff;--roze:#f28fb0;--ok:#62d38f;--fout:#f28d78;--btn:#e3cfa9;--btn-ink:#17140e;--schaduw:none;--glas:rgba(21,21,24,.82)}
@media(prefers-color-scheme:dark){:root:not([data-thema=licht]){--bg:#0c0c0e;--s1:#151518;--s2:#1c1c20;--s3:#26262b;--line:#2a2a30;--ink:#f3f1ec;--mute:#9b978f;--dim:#6c6963;--acc:#e3cfa9;--blauw:#86a9ff;--mint:#6fd3b0;--paars:#b9a0ff;--roze:#f28fb0;--ok:#62d38f;--fout:#f28d78;--btn:#e3cfa9;--btn-ink:#17140e;--schaduw:none;--glas:rgba(21,21,24,.82)}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--ink);background:var(--bg);font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased}
a{color:inherit}.num{font-variant-numeric:tabular-nums}
h1{font-size:clamp(1.5rem,3.2vw,2rem);font-weight:650;letter-spacing:-.025em;margin:0 0 .3rem;line-height:1.15}
h2{font-size:.95rem;font-weight:600;letter-spacing:-.01em;margin:0}
.sub{color:var(--mute);margin:0 0 1.8rem;max-width:48rem}
.klein{font-size:.86rem;color:var(--mute)}
code{font-size:.88em;background:var(--s3);padding:.1rem .4rem;border-radius:6px}
/* knoppen en velden */
button,.btn{font:inherit;font-weight:600;font-size:.88rem;cursor:pointer;border:1px solid transparent;background:var(--btn);color:var(--btn-ink);padding:.62rem 1.1rem;border-radius:11px;text-decoration:none;display:inline-flex;align-items:center;gap:.45rem;transition:transform .15s,opacity .15s}
button:hover,.btn:hover{opacity:.9}button:active,.btn:active{transform:scale(.98)}
button.ghost,.btn.ghost{background:var(--s1);color:var(--ink);border-color:var(--line)}
button.link{background:none;border:0;color:inherit;padding:0;font-weight:500}
:focus-visible{outline:2px solid var(--blauw);outline-offset:2px}
input[type=text],input[type=password],input[type=email],input[type=url],input[type=date],select,textarea{width:100%;font:inherit;font-size:16px;color:var(--ink);background:var(--s2);border:1px solid var(--line);border-radius:10px;padding:.6rem .75rem;transition:border-color .15s,background .15s}
input:focus,textarea:focus,select:focus{border-color:var(--acc);background:var(--s1);outline:none}
textarea{resize:vertical;min-height:4.6rem}
.gewijzigd{border-color:var(--acc)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 18%,transparent)}
/* app-indeling */
.app{display:grid;grid-template-columns:240px minmax(0,1fr);min-height:100vh}
.zij{position:sticky;top:0;height:100vh;padding:1.3rem .9rem;border-right:1px solid var(--line);display:flex;flex-direction:column;gap:.15rem;background:var(--s1)}
.logo{display:flex;align-items:center;gap:.7rem;text-decoration:none;margin:0 .45rem 1.5rem}
.logo i{width:36px;height:36px;border-radius:11px;background:var(--ink);color:var(--bg);display:grid;place-items:center;font-style:normal;font-weight:700;font-size:.78rem;letter-spacing:.02em;flex:none}
.logo b{font-weight:650;font-size:.98rem;display:block;line-height:1.15}.logo small{color:var(--mute);font-size:.75rem;display:block}
.nv{display:flex;align-items:center;gap:.75rem;padding:.58rem .7rem;border-radius:10px;text-decoration:none;color:var(--mute);font-size:.92rem;font-weight:500;background:none;border:0;width:100%;text-align:left;cursor:pointer}
.nv svg{width:19px;height:19px;flex:none}
.nv:hover{background:var(--s2);color:var(--ink);opacity:1}.nv.on{background:var(--s3);color:var(--ink)}
.nv .tel{margin-left:auto;background:var(--fout);color:#fff;border-radius:99px;font-size:.68rem;padding:.05rem .45rem;font-weight:700;line-height:1.5}
.zij-voet{margin-top:auto;border-top:1px solid var(--line);padding-top:.8rem;display:grid;gap:.1rem}
.zij-voet form{margin:0}
.ik{display:flex;align-items:center;gap:.6rem;padding:.5rem .7rem .7rem;font-size:.85rem;color:var(--mute)}
.ik span{width:28px;height:28px;border-radius:50%;background:var(--s3);color:var(--ink);display:grid;place-items:center;font-weight:650;font-size:.78rem}
.wrap{padding:2.2rem clamp(1rem,3vw,2.6rem) 7rem;max-width:1360px;width:100%}
.mkop,.mtab{display:none}
/* meldingen */
.msg{border:1px solid;padding:.85rem 1rem;margin:0 0 1.4rem;border-radius:12px;font-size:.93rem}
.msg.ok{border-color:color-mix(in srgb,var(--ok) 35%,transparent);background:color-mix(in srgb,var(--ok) 9%,var(--s1));color:var(--ok)}
.msg.fout{border-color:color-mix(in srgb,var(--fout) 35%,transparent);background:color-mix(in srgb,var(--fout) 9%,var(--s1));color:var(--fout)}
.msg a{font-weight:600}.msg ul{margin:.5rem 0 0;padding-left:1.2rem;color:var(--ink)}
/* paginakop */
.pkop{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1.6rem}
.pkop .sub{margin:0}.oog{font-size:.8rem;color:var(--mute);margin:0 0 .3rem;font-weight:500}
.seg{display:inline-flex;background:var(--s3);border-radius:11px;padding:3px;gap:2px}
.seg a{text-decoration:none;padding:.4rem .85rem;border-radius:9px;font-size:.85rem;font-weight:550;color:var(--mute)}.seg a.on{background:var(--s1);color:var(--ink);box-shadow:var(--schaduw)}
/* kaarten en raster */
.raster{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:1rem}
.w3{grid-column:span 3}.w4{grid-column:span 4}.w5{grid-column:span 5}.w6{grid-column:span 6}.w7{grid-column:span 7}.w8{grid-column:span 8}.w12{grid-column:span 12}
.paneel,.kaart,.lijst,.item,.grp{background:var(--s1);border:1px solid var(--line);border-radius:18px;box-shadow:var(--schaduw)}
.paneel{padding:1.2rem 1.25rem;min-width:0;overflow:hidden}
.pkp{display:flex;align-items:center;justify-content:space-between;gap:.8rem;margin-bottom:1rem}
.pkp a{font-size:.83rem;color:var(--mute);text-decoration:none;display:inline-flex;align-items:center;gap:.2rem}.pkp a:hover{color:var(--ink)}.pkp a svg{width:14px;height:14px}
.leeg{color:var(--mute);font-size:.9rem;margin:.4rem 0}
/* KPI */
.kpi{padding:1.05rem 1.15rem .3rem;text-decoration:none;display:flex;flex-direction:column;overflow:hidden;transition:border-color .15s,transform .15s}
a.kpi:hover{border-color:color-mix(in srgb,var(--ink) 25%,var(--line))}
.kpi .lb{font-size:.82rem;color:var(--mute);font-weight:500;display:flex;align-items:center;gap:.45rem}
.kpi .lb i{width:8px;height:8px;border-radius:50%}
.kpi .wd{display:flex;align-items:baseline;gap:.6rem;flex-wrap:wrap;margin:.35rem 0 .1rem}
.kpi .wd b{font-size:2rem;font-weight:650;letter-spacing:-.03em;line-height:1.1}
.kpi .spark{width:calc(100% + 2.3rem);height:46px;margin:auto -1.15rem 0;padding-top:.4rem;display:block}
.kpi .vt{font-size:.8rem;color:var(--dim);padding-bottom:.85rem;margin-top:auto}
.delta{font-size:.76rem;font-weight:650;padding:.12rem .45rem;border-radius:99px;background:var(--s3);color:var(--mute)}
.delta.op{background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok)}.delta.neer{background:color-mix(in srgb,var(--fout) 14%,transparent);color:var(--fout)}
.tov{font-size:.78rem;color:var(--dim);margin-left:.1rem}
/* vlakgrafiek */
.ac{position:relative;display:grid;grid-template-columns:2.4rem 1fr;grid-template-rows:var(--h) 1.6rem;gap:0 .5rem}
.ac-y{position:relative}.ac-y span{position:absolute;right:0;transform:translateY(50%);font-size:.72rem;color:var(--dim)}
.ac-plot{position:relative;cursor:crosshair;touch-action:pan-y}
.ac-plot svg{width:100%;height:100%;display:block;overflow:visible}
.ac-grid{stroke:var(--line);stroke-dasharray:3 4}.ac-as{stroke:var(--line)}
.ac-x{grid-column:2;position:relative}.ac-x span{position:absolute;top:.4rem;transform:translateX(-50%);font-size:.72rem;color:var(--dim);white-space:nowrap}
.ac-x span:first-child{transform:none}
.ac-lijn{position:absolute;top:0;bottom:0;width:1px;background:var(--dim);pointer-events:none}
.ac-dot{position:absolute;width:10px;height:10px;border-radius:50%;border:2px solid var(--s1);transform:translate(-50%,-50%);pointer-events:none}
.ac-tip{position:absolute;top:-.3rem;background:var(--ink);color:var(--bg);border-radius:10px;padding:.5rem .7rem;font-size:.8rem;pointer-events:none;min-width:8.5rem;box-shadow:0 8px 24px rgba(0,0,0,.18);z-index:3}
.ac-tip b{display:block;font-weight:600;margin-bottom:.2rem}
.ac-tip span{display:flex;align-items:center;gap:.4rem;white-space:nowrap}.ac-tip i{width:8px;height:8px;border-radius:50%}.ac-tip em{font-style:normal;margin-left:auto;padding-left:.8rem;font-weight:650;font-variant-numeric:tabular-nums}
.legenda{display:flex;gap:1rem;flex-wrap:wrap;font-size:.82rem;color:var(--mute)}.legenda span{display:inline-flex;align-items:center;gap:.4rem}.legenda i{width:9px;height:9px;border-radius:3px}
/* donut */
.donut{display:flex;align-items:center;gap:1.3rem;flex-wrap:wrap}
.donut-c{position:relative;width:132px;height:132px;flex:none}.donut-c svg{width:100%;height:100%;transform:rotate(0)}
.donut-bg{stroke:var(--s3)}
.donut-c div{position:absolute;inset:0;display:grid;place-content:center;text-align:center}.donut-c b{font-size:1.45rem;font-weight:650;letter-spacing:-.02em;line-height:1.1}.donut-c span{font-size:.72rem;color:var(--mute)}
.leg{list-style:none;margin:0;padding:0;display:grid;gap:.5rem;flex:1;min-width:8rem;font-size:.88rem}
.leg li{display:flex;align-items:center;gap:.5rem}.leg i{width:9px;height:9px;border-radius:3px;flex:none}.leg b{margin-left:auto;font-weight:600}
/* balken */
.balken{list-style:none;margin:0;padding:0;display:grid;gap:.35rem}
.balken li{position:relative;display:flex;align-items:center;gap:.6rem;padding:.5rem .65rem;border-radius:9px;font-size:.9rem;overflow:hidden}
.balken .bk{position:absolute;left:0;top:0;bottom:0;background:color-mix(in srgb,var(--acc) 15%,transparent);border-radius:9px}
.balken .bn,.balken .bw{position:relative}.balken .bn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.balken .bw{margin-left:auto;font-weight:600;white-space:nowrap;flex:none}.balken em{font-style:normal;color:var(--mute);font-weight:400;font-size:.8rem;margin-left:.2rem}
/* trechter en pijplijn */
.trechter{display:grid;gap:.85rem}
.tr-r{display:grid;gap:.3rem}.tr-r .tk{display:flex;justify-content:space-between;font-size:.88rem}.tr-r .tk b{font-weight:650}
.tr-b{height:10px;border-radius:99px;background:var(--s3);overflow:hidden}.tr-b span{display:block;height:100%;border-radius:99px}
.tr-p{font-size:.76rem;color:var(--dim)}
.stapel{display:flex;height:12px;border-radius:99px;overflow:hidden;gap:2px;background:var(--s3);margin:.2rem 0 1rem}.stapel span{height:100%}
.groot{font-size:2.2rem;font-weight:650;letter-spacing:-.03em;line-height:1}
/* lijsten */
.lijst{overflow:hidden}
.ab-r{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .9rem;padding:.7rem 0;border-top:1px solid var(--line)}.ab-r:first-child{border-top:0;padding-top:.2rem}
.ab-k{flex:0 0 2.3rem;height:2.3rem;border-radius:.7rem;display:grid;place-items:center;font-weight:700;font-size:.82rem;background:color-mix(in srgb,var(--acc) 16%,transparent);color:var(--acc)}
.ab-n{flex:1 1 11rem;display:flex;flex-direction:column;min-width:0}.ab-c{flex:0 0 5.4rem;display:flex;flex-direction:column;align-items:flex-end}.ab-c b{font-size:1.05rem}
.draai{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:.86rem;line-height:1.6;margin:0}
.ab-kort{display:none}
@media(max-width:640px){.ab-n{flex-basis:calc(100% - 3.4rem)}.ab-c{flex:1 1 0;align-items:flex-start}.ab-lang{display:none}.ab-kort{display:inline}}
.lijst>div,.lijst>a{display:flex;justify-content:space-between;gap:1rem;align-items:center;padding:.85rem 1.1rem;border-top:1px solid var(--line);text-decoration:none;color:inherit}
.lijst>:first-child{border-top:0}.lijst>a:hover{background:var(--s2)}
.lijst form{margin:0}.lijst button{padding:.45rem .85rem;font-size:.8rem}
.paneel .lijst{border:0;box-shadow:none;border-radius:0;margin:0 -1.25rem -1.2rem;border-top:1px solid var(--line)}
.taak{display:flex;align-items:center;gap:.8rem}.taak .st{width:8px;height:8px;border-radius:50%;flex:none}
.tag{font-size:.72rem;font-weight:600;padding:.18rem .55rem;border-radius:99px;white-space:nowrap;background:var(--s3);color:var(--mute)}
.tag.aanvraag{background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok)}.tag.prospect{background:color-mix(in srgb,var(--blauw) 14%,transparent);color:var(--blauw)}
/* formulieren en overige pagina's */
.kaart{padding:1.4rem;max-width:32rem}
.kaart label{display:block;font-size:.8rem;font-weight:600;color:var(--mute);margin:1rem 0 .35rem}
.kaart .hint{font-size:.88rem;color:var(--mute);margin:.4rem 0 0}.kaart button{margin-top:1.2rem}
.midden{min-height:100vh;display:grid;place-items:center;padding:2rem 1rem}.midden .kaart{width:100%;max-width:26rem;padding:2rem}
.kol{display:grid;grid-template-columns:1fr 1fr;gap:1.2rem;align-items:start}
.kaarten{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:1rem;margin-top:1rem}
.item{padding:1.1rem 1.15rem;scroll-margin-top:6rem}.item.let{box-shadow:inset 3px 0 0 var(--fout),var(--schaduw)}.item:target{border-color:var(--blauw)}
.item .kop{display:flex;justify-content:space-between;gap:.6rem;align-items:baseline;margin-bottom:.2rem}.item .kop b{font-size:1.02rem;font-weight:650}
.item a{color:var(--blauw);text-decoration:none}
.bericht{background:var(--s2);border-radius:10px;padding:.6rem .75rem;margin:.7rem 0;font-size:.92rem}
.velden{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin-top:.8rem}
.item label,.nieuw label{display:block;font-size:.76rem;font-weight:600;color:var(--mute)}.item label>*,.nieuw label>*{margin-top:.25rem}
.vol{margin-top:.6rem}.acties{display:flex;gap:.5rem;margin-top:.8rem}
.filters{display:flex;gap:.4rem;overflow-x:auto;padding-bottom:.3rem;margin-bottom:1rem;scrollbar-width:none}.filters::-webkit-scrollbar{display:none}
.filters a{white-space:nowrap;text-decoration:none;border:1px solid var(--line);background:var(--s1);padding:.4rem .85rem;font-size:.85rem;border-radius:99px;font-weight:500}.filters a.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}.filters a span{opacity:.55;margin-left:.2rem}
.nieuw{max-width:none}.nieuw summary{cursor:pointer;list-style:none;font-weight:600}.nieuw summary::-webkit-details-marker{display:none}.nieuw form{margin-top:.6rem}
.lay{display:grid;grid-template-columns:200px minmax(0,1fr);gap:1.6rem;align-items:start}
.side{position:sticky;top:1.5rem;display:grid;gap:.1rem;font-size:.9rem}
.side a{text-decoration:none;padding:.45rem .7rem;border-radius:9px;color:var(--mute)}.side a:hover{background:var(--s2);color:var(--ink)}
.grp{margin-bottom:1rem;scroll-margin-top:5.5rem;overflow:hidden}
.grp>summary{list-style:none;cursor:pointer;padding:1rem 1.2rem;display:flex;justify-content:space-between;align-items:center}
.grp>summary::-webkit-details-marker{display:none}.grp>summary::after{content:"";width:8px;height:8px;border-right:2px solid var(--mute);border-bottom:2px solid var(--mute);transform:rotate(45deg);transition:transform .2s;margin-right:.3rem}
.grp[open]>summary::after{transform:rotate(-135deg)}.grp[open]>summary{border-bottom:1px solid var(--line)}
.rij{padding:1rem 1.2rem;border-top:1px solid var(--line)}.rij:first-of-type{border-top:0}
.rij>b{display:block;font-size:.82rem;font-weight:600;margin-bottom:.5rem}
.twee{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}
.tl{display:grid;grid-template-columns:2.2rem 1fr;align-items:start;gap:.4rem}.tl>span{font-size:.72rem;font-weight:600;color:var(--dim);padding-top:.7rem}
.faqr{padding:1rem 1.2rem;border-top:1px solid var(--line)}
.faqr .kop{display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem;gap:.6rem}.faqr .kop b{font-size:.82rem;font-weight:600}
.faqr .kop div{display:flex;gap:.35rem}.faqr .kop button{padding:.3rem .65rem;font-size:.78rem}
.faqr .twee+.twee{margin-top:.6rem}.add{margin:1rem 1.2rem 1.2rem}.rvr .tl{grid-template-columns:4.4rem 1fr}
.balk{position:fixed;left:240px;right:0;bottom:0;background:var(--glas);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-top:1px solid var(--line);z-index:30}
.balk-in{max-width:1360px;padding:.75rem clamp(1rem,3vw,2.6rem);display:flex;gap:1rem;align-items:center;justify-content:space-between}
.balk .st{font-size:.9rem;color:var(--mute)}
.agent-hero{display:flex;justify-content:space-between;align-items:center;gap:1.5rem;flex-wrap:wrap;padding:1.5rem 1.5rem;background:radial-gradient(120% 140% at 0% 0%,color-mix(in srgb,var(--acc) 16%,var(--s1)),var(--s1) 55%)}
.agent-hero h1{margin:0 0 .3rem}.ah-l{display:flex;gap:1.1rem;align-items:center}
.avatar{position:relative;width:64px;height:64px;border-radius:20px;background:linear-gradient(135deg,var(--acc),var(--paars));display:grid;place-items:center;flex:none;box-shadow:0 10px 30px color-mix(in srgb,var(--paars) 30%,transparent)}
.avatar span{color:#fff;font-weight:750;font-size:1.5rem;letter-spacing:-.02em}
.avatar i{position:absolute;right:-3px;bottom:-3px;width:16px;height:16px;border-radius:50%;background:var(--dim);border:3px solid var(--s1)}.avatar i.aan{background:var(--ok);animation:puls 2.4s infinite}
@keyframes puls{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--ok) 60%,transparent)}70%{box-shadow:0 0 0 10px transparent}100%{box-shadow:0 0 0 0 transparent}}
.ah-r{display:flex;gap:1.6rem;margin:0;flex-wrap:wrap}.ah-r dt{font-size:.74rem;color:var(--mute);margin-bottom:.2rem}.ah-r dd{margin:0;font-weight:600;font-size:.92rem}
.pil{display:inline-flex;align-items:center;gap:.4rem;font-size:.76rem;font-weight:600;padding:.2rem .6rem;border-radius:99px;background:var(--s3);color:var(--mute);white-space:nowrap}.pil i{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.7}
.pil.ok{background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok)}
.tijdlijn h3{font-size:.75rem;font-weight:650;color:var(--dim);text-transform:uppercase;letter-spacing:.08em;margin:1rem 0 .3rem}.tijdlijn h3:first-child{margin-top:0}
.tl-i{display:grid;grid-template-columns:14px 1fr auto;gap:.7rem;align-items:start;padding:.55rem .5rem;margin:0 -.5rem;border-radius:10px;text-decoration:none;color:inherit;position:relative}
a.tl-i:hover{background:var(--s2)}
.tl-d{width:10px;height:10px;border-radius:50%;background:var(--k);margin-top:.35rem;box-shadow:0 0 0 4px color-mix(in srgb,var(--k) 18%,transparent)}
.tl-t{min-width:0}.tl-t b{font-weight:600}.tl-s{display:block;font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em}
.integ,.regels,.rondes{list-style:none;margin:0;padding:0;display:grid;gap:.5rem}
.integ li{display:grid;grid-template-columns:38px 1fr auto;gap:.75rem;align-items:center;padding:.65rem .7rem;border:1px solid var(--line);border-radius:13px;background:var(--s2)}
.integ li>span:nth-child(2){min-width:0}.integ b{display:block;font-weight:600;font-size:.9rem}.integ .klein{display:block;font-size:.78rem;line-height:1.35}
.ig{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;font-weight:750;font-size:.72rem;color:#fff;background:var(--k)}.ig svg{width:18px;height:18px}
.regels li{font-size:.86rem;color:var(--mute);padding-left:1.3rem;position:relative}.regels li::before{content:"";position:absolute;left:.2rem;top:.5rem;width:7px;height:7px;border-radius:2px;background:var(--acc)}
.rondes li{display:grid;gap:.15rem;padding:.65rem 0;border-top:1px solid var(--line)}.rondes li:first-child{border-top:0;padding-top:0}.rk{display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap}.rk b{font-weight:600;font-size:.9rem}
.mails{display:grid;gap:.4rem}
.mail{border:1px solid var(--line);border-radius:13px;background:var(--s2);overflow:hidden}
.mail summary,.bedr summary{list-style:none;cursor:pointer}.mail summary::-webkit-details-marker,.bedr summary::-webkit-details-marker{display:none}
.mail summary{display:grid;grid-template-columns:36px 1fr auto;gap:.7rem;align-items:center;padding:.6rem .7rem}
.mt{min-width:0;display:grid}.mt b{font-weight:600;font-size:.9rem}.mt .klein{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mav{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:.85rem;background:color-mix(in srgb,var(--blauw) 16%,var(--s1));color:var(--blauw);flex:none}
.mail-b{padding:0 .8rem .8rem}.mail-b a{color:var(--blauw);text-decoration:none}
.bubbel{background:var(--s1);border:1px solid var(--line);border-radius:4px 14px 14px 14px;padding:.8rem .95rem;font-size:.9rem;line-height:1.55;margin-bottom:.6rem}
.mailtje summary{cursor:pointer;margin-bottom:.4rem}.mailtje .bubbel{background:var(--s2)}
.zoek{max-width:17rem;padding:.5rem .8rem!important;border-radius:99px!important}
.bedr-kop,.bedr summary{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) minmax(0,1.2fr) auto;gap:1rem;align-items:center}
.bedr-kop{font-size:.74rem;color:var(--dim);font-weight:600;padding:.3rem .7rem;border-bottom:1px solid var(--line)}
.bedr{border-bottom:1px solid var(--line)}.bedr summary{padding:.7rem;border-radius:10px}.bedr summary:hover{background:var(--s2)}.bedr[open] summary{background:var(--s2)}
.b1{display:flex;gap:.7rem;align-items:center;min-width:0}.b1>span:last-child{min-width:0;display:grid}.b1 b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.b2,.b3{display:grid;min-width:0;font-size:.88rem}.b3{overflow:hidden;text-overflow:ellipsis}.b4{display:grid;justify-items:end;gap:.2rem}
.bedr-b{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:1.4rem;padding:.8rem .7rem 1.2rem}
.bb-info p{margin:0 0 .7rem;font-size:.9rem}.bb-info a{color:var(--blauw);text-decoration:none}.bb-info .btn{color:var(--ink)}
.tag.blauw{background:color-mix(in srgb,var(--blauw) 14%,transparent);color:var(--blauw)}.tag.ok{background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok)}.tag.acc{background:color-mix(in srgb,var(--acc) 18%,transparent);color:color-mix(in srgb,var(--acc) 80%,var(--ink))}.tag.paars{background:color-mix(in srgb,var(--paars) 14%,transparent);color:var(--paars)}
@media(max-width:900px){.bedr-kop{display:none}.bedr summary{grid-template-columns:1fr auto;gap:.3rem .8rem}.b1{grid-column:1}.b4{grid-column:2;grid-row:1/span 2}.b2,.b3{grid-column:1;padding-left:calc(36px + .7rem);font-size:.82rem}.b2{display:block}.b2 .klein{margin-left:.3rem}.bedr-b{grid-template-columns:1fr}.bedr .lg{display:none}.ah-r{gap:1rem}.zoek{max-width:none}.pkp:has(.zoek){flex-wrap:wrap}}
.statusrij{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.8rem}.statusrij li{display:grid;gap:.45rem;justify-items:start}.statusrij b{font-weight:600;font-size:.92rem}
.stap .stappen{margin:.2rem 0 1rem;padding-left:1.2rem;display:grid;gap:.35rem;font-size:.88rem;color:var(--mute)}.stap .stappen b{color:var(--ink);font-weight:600}.stap a,.paneel .ok-t a{color:var(--blauw);text-decoration:none}
.vlab{display:block;font-size:.76rem;font-weight:600;color:var(--mute);margin-top:.6rem}.vlab input{margin-top:.3rem}
.ok-t{color:var(--ok)!important;margin:.6rem 0 0}
.socvelden{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0 1rem}
.opsl{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;padding:.4rem .2rem}
.linkuit{display:flex;gap:.6rem;align-items:center;margin-top:1rem;background:var(--s2);border:1px solid var(--line);border-radius:12px;padding:.55rem .6rem .55rem .9rem}.linkuit code{background:none;padding:0;flex:1;word-break:break-all;font-size:.9rem}
.bouwer .filters{flex-wrap:wrap;overflow:visible}
@media(max-width:900px){.statusrij{grid-template-columns:repeat(2,minmax(0,1fr))}}
.kaartrij{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin:.7rem 0 .2rem}
.mini{display:inline-flex;align-items:center;gap:.35rem;font-size:.78rem;font-weight:600;padding:.32rem .65rem;border-radius:99px;border:1px solid var(--line);background:var(--s1);color:var(--ink)!important;text-decoration:none}.mini:hover{border-color:var(--ink)}.mini svg{width:14px;height:14px}
.wie{display:inline-block;font-size:.68rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:.14rem .5rem;border-radius:99px}.wie-andy{background:color-mix(in srgb,var(--blauw) 14%,transparent);color:var(--blauw)}.wie-alex{background:color-mix(in srgb,var(--acc) 20%,transparent);color:color-mix(in srgb,var(--acc) 75%,var(--ink))}
.scorekaart{display:flex;align-items:center;gap:1.4rem}
.ring{position:relative;width:132px;height:132px;flex:none}.ring svg{width:100%;height:100%;transform:rotate(-90deg)}.ring circle{fill:none;stroke-width:7}.ring-bg{stroke:var(--s3)}.ring-v{stroke:var(--acc);stroke-linecap:round}
.ring div{position:absolute;inset:0;display:grid;place-content:center;text-align:center}.ring b{font-size:2.6rem;font-weight:300;line-height:1}.ring span{font-size:.66rem;letter-spacing:.16em;text-transform:uppercase;color:var(--mute);margin-top:.3rem}
.eerst{margin:0;padding:0;list-style:none;counter-reset:e;display:grid;gap:.9rem}.eerst li{counter-increment:e;display:grid;grid-template-columns:2rem 1fr auto;gap:.2rem .8rem;align-items:start}
.eerst li::before{content:counter(e,decimal-leading-zero);grid-row:span 2;font-weight:300;font-size:1.1rem;color:var(--acc)}.eerst b{font-weight:500}.eerst .klein{grid-column:2}.eerst .mini{grid-row:1/span 2;grid-column:3;align-self:center}
.checks{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:.2rem 2rem}
.checks li{display:grid;grid-template-columns:26px 1fr auto;gap:.8rem;align-items:start;padding:.8rem 0;border-top:1px solid var(--line)}.checks li>span:nth-child(2){display:grid}.checks b{font-weight:500}
.ckicoon{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:.72rem;font-weight:700;margin-top:.1rem}
.ck-ok .ckicoon{background:color-mix(in srgb,var(--ok) 16%,transparent);color:var(--ok)}.ck-let .ckicoon{background:color-mix(in srgb,var(--acc) 22%,transparent);color:color-mix(in srgb,var(--acc) 70%,var(--ink))}.ck-nee .ckicoon{background:color-mix(in srgb,var(--fout) 14%,transparent);color:var(--fout)}
.woorden{display:flex;flex-wrap:wrap;gap:.4rem}.woorden span{border:1px solid var(--line);border-radius:99px;padding:.3rem .75rem;font-size:.84rem;background:var(--s2)}
.claude-kaart{background:linear-gradient(135deg,color-mix(in srgb,var(--paars) 9%,var(--s1)),var(--s1) 60%)}
.studio{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:1rem;align-items:start}.studio-l{display:grid;gap:1rem}.studio-r{display:grid;gap:1rem;position:sticky;top:1rem}
.studio textarea{font-size:.95rem;line-height:1.7}
.tellers{list-style:none;margin:.5rem 0 0;padding:0;display:grid;gap:.15rem;font-size:.78rem;color:var(--mute)}.tellers li{display:flex;justify-content:space-between;gap:1rem}.tellers li.te-lang{color:var(--fout);font-weight:600}.tellers li span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.budget{display:flex;align-items:center;gap:.8rem;margin-top:.55rem}.budget input{flex:1;accent-color:var(--acc)}.budget b{font-weight:500;font-size:1.05rem;min-width:3.4rem;text-align:right}
.klein-sel{width:auto;padding:.3rem .6rem;font-size:.82rem}
.gad{border:1px solid var(--line);border-radius:12px;padding:1rem 1.1rem;background:#fff;color:#1f1f1f;font-family:Arial,Helvetica,sans-serif}
.gad-s{font-size:.75rem;font-weight:700;color:#1f1f1f}.gad-u{display:flex;gap:.6rem;align-items:center;margin:.45rem 0 .35rem}.gad-u b{display:block;font-size:.85rem;font-weight:400}.gad-u small{color:#4d5156;font-size:.75rem}
.gad-f{width:26px;height:26px;border-radius:50%;background:#17161a;color:#fff;display:grid;place-items:center;font-size:.7rem;font-weight:700;flex:none}
.gad-k{color:#1a0dab;font-size:1.2rem;line-height:1.3;margin:0 0 .3rem}.gad-t{font-size:.875rem;color:#4d5156;line-height:1.55;margin:0}
.mad{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff;color:#111;font-family:-apple-system,Helvetica,Arial,sans-serif}
.mad-h{display:flex;gap:.6rem;align-items:center;padding:.7rem .8rem}.mad-h b{display:block;font-size:.85rem}.mad-h small{color:#737373;font-size:.72rem}.mad-t{margin:0;padding:0 .8rem .7rem;font-size:.86rem;line-height:1.45;white-space:pre-line}
.mad img{display:block;width:100%;aspect-ratio:1.91/1;object-fit:cover;background:#eee}.mad-f{display:flex;justify-content:space-between;align-items:center;gap:.8rem;padding:.7rem .8rem;background:#f5f5f5}.mad-f small{display:block;color:#737373;font-size:.7rem;text-transform:uppercase}.mad-f b{font-size:.88rem}.mad-b{background:#e4e6eb;border-radius:6px;padding:.4rem .8rem;font-size:.8rem;font-weight:600;white-space:nowrap}
@media(max-width:1000px){.studio{grid-template-columns:1fr}.studio-r{position:static}.checks{grid-template-columns:1fr}}
@media(max-width:640px){.scorekaart{flex-direction:column;align-items:flex-start}}
@media(max-width:1100px){.w3{grid-column:span 6}.w4,.w5,.w7,.w8{grid-column:span 12}.w6{grid-column:span 12}}
@media(max-width:900px){
  .app{grid-template-columns:1fr}.zij{display:none}
  .mkop{display:flex;position:sticky;top:0;z-index:25;align-items:center;justify-content:space-between;padding:calc(.6rem + env(safe-area-inset-top)) 1rem .6rem;background:var(--glas);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid var(--line)}
  .mkop .logo{margin:0}.mkop .logo i{width:32px;height:32px}
  .meer{position:relative}.meer summary{list-style:none;cursor:pointer;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--s2)}.meer summary::-webkit-details-marker{display:none}.meer summary svg{width:20px;height:20px}
  .meer>div{position:absolute;right:0;top:calc(100% + .4rem);background:var(--s1);border:1px solid var(--line);border-radius:14px;padding:.35rem;min-width:13rem;box-shadow:0 12px 32px rgba(0,0,0,.16)}.meer form{margin:0}
  .mtab{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:40;background:var(--glas);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-top:1px solid var(--line);padding:.35rem .4rem calc(.35rem + env(safe-area-inset-bottom))}
  .mtab a{flex:1;display:flex;flex-direction:column;align-items:center;gap:.15rem;text-decoration:none;color:var(--dim);font-size:.68rem;font-weight:600;padding:.3rem 0;position:relative}
  .mtab a svg{width:23px;height:23px}.mtab a.on{color:var(--ink)}
  .mtab .tel{position:absolute;top:0;left:calc(50% + 6px);background:var(--fout);color:#fff;border-radius:99px;font-size:.62rem;padding:0 .35rem;line-height:1.45}
  .wrap{padding:1.3rem 1rem calc(6.5rem + env(safe-area-inset-bottom))}
  .balk{left:0;bottom:calc(3.9rem + env(safe-area-inset-bottom))}
  .lay{grid-template-columns:1fr}.side{position:static;display:flex;flex-wrap:nowrap;overflow-x:auto;gap:.3rem;scrollbar-width:none}.side a{border:1px solid var(--line);white-space:nowrap;font-size:.82rem;background:var(--s1)}
  .kol{grid-template-columns:1fr}.kaarten{grid-template-columns:1fr}
}
@media(max-width:640px){.ac-x span:nth-child(even){display:none}.twee,.velden{grid-template-columns:1fr}.w3{grid-column:span 6}.kpi .wd b{font-size:1.6rem}.raster{gap:.7rem}.paneel{padding:1rem}.paneel .lijst{margin:0 -1rem -1rem}.kpi{padding:.9rem .95rem .3rem}.kpi .spark{width:calc(100% + 1.9rem);margin:.3rem -.95rem 0}.tov{display:none}}
@media(max-width:380px){.w3{grid-column:span 12}}
/* bellijst */
.bel-kop{display:flex;justify-content:space-between;align-items:flex-end;gap:1rem;flex-wrap:wrap;margin-bottom:1rem}
.bel-meta{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem 1.6rem;margin-bottom:1.2rem;color:var(--mute);font-size:.9rem}.bel-meta b{color:var(--ink);font-weight:500;font-size:1.15rem;margin-right:.2rem}
.bel-leg{margin-left:auto;display:flex;gap:.4rem;flex-wrap:wrap}
.kans{display:inline-flex;align-items:center;gap:.35rem;font-style:normal;font-size:.68rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase;padding:.28rem .6rem;border-radius:99px;white-space:nowrap;justify-self:start;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.kans::before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor}
.kans.hoog{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
.kans.mid{background:color-mix(in srgb,#e0a030 20%,transparent);color:color-mix(in srgb,#c98410 85%,var(--ink))}
.kans.laag{background:var(--s3);color:var(--mute)}
.kans.warm{background:color-mix(in srgb,var(--blauw) 15%,transparent);color:var(--blauw)}
.bl{background:var(--s1);border:1px solid var(--line);border-radius:14px;overflow:hidden}
.bl-kop,.bl-r{display:grid;grid-template-columns:9.5rem minmax(0,1.6fr) minmax(0,1.2fr) minmax(0,1fr) 12rem 6.5rem;gap:1rem;align-items:center;padding:.85rem 1.2rem}
.bl-kop{font-size:.64rem;letter-spacing:.18em;text-transform:uppercase;color:var(--dim);font-weight:500;padding-top:.75rem;padding-bottom:.75rem;border-bottom:1px solid var(--line)}
.bl-r{border-top:1px solid var(--line);scroll-margin-top:5rem}.bl-kop+.bl-r{border-top:0}.bl-r:target{background:color-mix(in srgb,var(--acc) 10%,var(--s1))}
.bl-b{display:grid;min-width:0}.bl-b b{font-weight:500;font-size:1rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-w a{text-decoration:none;border-bottom:1px solid var(--line);font-size:.9rem;overflow-wrap:anywhere}.bl-w a.dim{color:var(--mute)}
.bl-c{font-size:.92rem;min-width:0}
.bl-tel{display:inline-flex;align-items:center;gap:.5rem;text-decoration:none;background:var(--ink);color:var(--bg);padding:.55rem .85rem;border-radius:10px;font-weight:500;white-space:nowrap}.bl-tel svg{width:16px;height:16px}
.bl-tel.leeg{background:none;color:var(--mute);border:1px dashed var(--line);font-size:.85rem}
.bl-u{justify-self:end}.bl-u summary{list-style:none;cursor:pointer;font-size:.66rem;letter-spacing:.16em;text-transform:uppercase;font-weight:500;border:1px solid var(--line);border-radius:10px;padding:.55rem .8rem}.bl-u summary::-webkit-details-marker{display:none}
.bl-u[open]{grid-column:1/-1;justify-self:stretch}.bl-u[open] summary{display:inline-block;margin-bottom:.7rem}
.bl-u form{display:grid;grid-template-columns:minmax(0,2fr) repeat(3,minmax(0,1fr));gap:.5rem;margin:0}.bl-u form>div{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:.45rem}
.bl-u button{flex:1 1 auto;justify-content:center;font-size:.64rem;border-radius:10px;padding:.75rem .8rem}
.u-ja{background:var(--ok)!important;color:#fff!important}.u-later{background:var(--s1)!important;color:var(--ink)!important;border-color:var(--ink)!important}.u-niet{background:var(--s2)!important;color:var(--ink)!important;border-color:var(--line)!important}.u-nee{background:var(--s1)!important;color:var(--fout)!important;border-color:color-mix(in srgb,var(--fout) 40%,var(--line))!important}
.bel-later{margin-top:1rem}.bel-later summary{display:flex;justify-content:space-between;align-items:center;cursor:pointer;list-style:none}.bel-later summary::-webkit-details-marker{display:none}
.bel-later ul{list-style:none;margin:.8rem 0 0;padding:0}.bel-later li{display:grid;grid-template-columns:4.5rem 8.5rem minmax(0,1fr) auto;gap:.8rem;align-items:center;padding:.6rem 0;border-top:1px solid var(--line)}.bel-later b{font-weight:500}.bel-later li>span:first-child{color:var(--mute);font-size:.85rem}
@media(max-width:1000px){.bl-kop{display:none}.bl-r{grid-template-columns:minmax(0,1fr) auto;gap:.5rem .8rem;padding:1rem}
 .bl-r .kans{grid-column:1}.bl-b{grid-column:1/-1;grid-row:2}.bl-w{grid-column:1/-1}.bl-c{grid-column:1}.bl-n{grid-column:2;grid-row:4}.bl-u{grid-column:2;grid-row:1}
 .bl-u form{grid-template-columns:1fr}.bel-leg{margin-left:0}.bel-later li{grid-template-columns:4rem minmax(0,1fr)}.bel-later li .kans,.bel-later li .klein{display:none}}
/* merk: zelfde typografie als wenvwebsites.nl */
body{font-family:Jost,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-size:15.5px;letter-spacing:.005em}
h1{font-weight:300;letter-spacing:.01em;font-size:clamp(1.7rem,3.4vw,2.5rem)}
h2{font-size:.74rem;font-weight:500;letter-spacing:.18em;text-transform:uppercase}
.oog{font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;font-weight:500}
.kpi .wd b,.groot,.donut-c b{font-weight:300;letter-spacing:-.01em}.kpi .wd b{font-size:2.3rem}
.kpi .lb{font-size:.7rem;letter-spacing:.14em;text-transform:uppercase}
button,.btn{font-size:.72rem;font-weight:500;letter-spacing:.16em;text-transform:uppercase;padding:.75rem 1.25rem;border-radius:2px}
button.link,.nv{letter-spacing:.01em;text-transform:none;font-size:.92rem}.faqr .kop button,.lijst button{letter-spacing:.12em}
.logo i{border-radius:2px;font-weight:500;letter-spacing:.12em;font-size:.72rem}.logo b{font-weight:500;letter-spacing:.16em;text-transform:uppercase;font-size:.9rem}.logo small{letter-spacing:.34em;text-transform:uppercase;font-size:.62rem;margin-top:.15rem}
.paneel,.kaart,.lijst,.item,.grp{border-radius:14px}
.tag,.pil,.delta,.filters a,.mini{letter-spacing:.04em}
.tijdlijn h3{letter-spacing:.2em;font-weight:500}
.avatar{border-radius:16px}.avatar span{font-weight:300;font-size:1.7rem}
.seg a{font-weight:500}
/* overzicht: wat er vandaag van jou nodig is, en het team */
.doen{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1px;background:var(--line);border:1px solid var(--line);border-radius:14px;overflow:hidden;margin-bottom:1rem;box-shadow:var(--schaduw)}
.doen a{background:var(--s1);padding:.95rem 1.1rem;text-decoration:none;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 .8rem;align-items:center}
.doen a:hover{background:var(--s2)}
.doen svg{width:21px;height:21px;grid-row:span 2;color:var(--acc)}
.doen b{font-size:1.65rem;font-weight:300;line-height:1.15}
.doen span{font-size:.82rem;color:var(--mute);grid-column:2;line-height:1.25}
.doen a.nul b,.doen a.nul svg{color:var(--dim)}
.kpi .lb{white-space:nowrap}.kpi .lb em{margin-left:auto;font-style:normal;color:var(--dim);letter-spacing:.1em}
.keten{list-style:none;margin:0 0 .9rem;padding:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.35rem}
.keten li{background:var(--s2);border-radius:10px;padding:.55rem .3rem;text-align:center;color:var(--dim)}
.keten b{display:block;font-size:1.4rem;font-weight:300;line-height:1.15}.keten span{font-size:.7rem;line-height:1.2;display:block}
.keten li.heeft{color:var(--ink)}.keten li.jij{background:color-mix(in srgb,var(--acc) 16%,var(--s1));box-shadow:inset 0 0 0 1px var(--acc)}
@media(max-width:1100px){.m12{grid-column:span 12}.doen{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:640px){.doen{grid-template-columns:repeat(2,minmax(0,1fr))}.doen a:last-child:nth-child(odd){grid-column:1/-1}.doen a{padding:.8rem .9rem}.keten{grid-template-columns:repeat(3,minmax(0,1fr))}.pkp{flex-wrap:wrap;row-gap:.45rem}}
@media(max-width:380px){.w3{grid-column:span 6}}@media(max-width:330px){.w3{grid-column:span 12}}
@media(display-mode:standalone){.alsapp{display:none}}
</style></head><body>
<?php if (!$wie): ?>
<div class="midden"><div class="kaart">
  <span class="logo" style="margin:0"><i>W&amp;V</i><span><b>W&amp;V Websites</b><small>Beheer</small></span></span>
  <?php if ($melding): ?><div class="msg <?= $melding[0] ?>" role="alert" style="margin-top:1.4rem"><?= wv_e($melding[1]) ?></div><?php endif; ?>
  <?php if ($eersteKeer): wv_setup_code(); ?>
    <h1 style="margin-top:1.6rem;font-size:1.45rem">Eerste account</h1>
    <p class="hint">Er is nog geen account. Om te bewijzen dat jij de hosting beheert: open in het TransIP-paneel de File manager, ga naar <code>www/beheer/data</code> en open <code>EENMALIGE-CODE.txt</code>. Vul de code hieronder in. De code werkt 30 minuten en verdwijnt daarna vanzelf.</p>
    <form method="post" autocomplete="off">
      <?= wv_csrf_veld() ?><input type="hidden" name="actie" value="setup">
      <label for="code">Eenmalige code</label><input type="text" id="code" name="code" required autocomplete="off" spellcheck="false" autocapitalize="characters">
      <label for="naam">Inlognaam of e-mailadres</label><input type="text" id="naam" name="naam" required placeholder="bijvoorbeeld andy" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="60">
      <label for="w1">Wachtwoord</label><input type="password" id="w1" name="w1" required minlength="10" autocomplete="new-password">
      <p class="hint">Minstens 10 tekens. Een zin van een paar woorden is sterk en makkelijk te onthouden.</p>
      <label for="w2">Wachtwoord nog een keer</label><input type="password" id="w2" name="w2" required minlength="10" autocomplete="new-password">
      <button type="submit">Account aanmaken</button>
    </form>
  <?php else: ?>
    <h1 style="margin-top:1.6rem;font-size:1.45rem">Inloggen</h1>
    <form method="post">
      <?= wv_csrf_veld() ?><input type="hidden" name="actie" value="inloggen">
      <label for="naam">Inlognaam of e-mailadres</label><input type="text" id="naam" name="naam" required autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" autofocus>
      <label for="w">Wachtwoord</label><input type="password" id="w" name="w" required autocomplete="current-password">
      <button type="submit" style="width:100%;justify-content:center">Inloggen</button>
    </form>
    <p class="hint" style="margin-top:1.2rem">Wachtwoord kwijt? De ander kan je account verwijderen en opnieuw toevoegen onder Account.</p>
  <?php endif; ?>
</div></div>
<?php else:
  $inhoud = wv_inhoud();
  $groepen = wv_groepen(wv_standaard());
  $acc = wv_accounts();
  $aantalOp = count(wv_opvolgen());
  $nieuwLeads = count(array_filter(wv_leads(), fn($l) => ($l['status'] ?? '') === 'nieuw'));
  $belNu = count(wv_bellijst()['nu']);
  $tm = wv_team_samenvatting($wie);   // het AI-team: open taken, berichten voor jou, concepten die op jou wachten
  // Team (kantoor.php) staat in de hoofdbalk, ook onderin op de telefoon; de pagina van Hunter staat bij de rest.
  $hoofd = ['dashboard' => ['Overzicht', 'home', $aantalOp], 'bellen' => ['Bellen', 'tel', $belNu], 'aanvragen' => ['Aanvragen', 'inbox', $nieuwLeads], 'prospects' => ['Prospects', 'target', 0], 'team' => ['Team', 'team', $tm['ongelezen'] + $tm['wacht']], 'statistieken' => ['Cijfers', 'chart', 0]];
  $extra = ['agent' => ['Hunter', 'agent'], 'groei' => ['Groei', 'groei'], 'teksten' => ['Teksten', 'pen'], 'versies' => ['Versies', 'clock'], 'account' => ['Account', 'user']];
  $themaKnop = '<button type="button" class="nv" data-thema-knop>' . ico('maan') . '<span>Licht / donker</span></button>';
  $uitKnop = '<form method="post">' . wv_csrf_veld() . '<input type="hidden" name="actie" value="uitloggen"><button class="nv" type="submit">' . ico('uit') . '<span>Uitloggen</span></button></form>';
?>
<div class="app">
<aside class="zij">
  <a class="logo" href="./"><i>W&amp;V</i><span><b>W&amp;V Websites</b><small>Beheer</small></span></a>
  <?php foreach ($hoofd as $k => [$n, $ic, $tel]): ?><a class="nv<?= $pagina === $k ? ' on' : '' ?>" href="<?= $k === 'team' ? 'agents.php' : './?p=' . $k ?>"><?= ico($ic) ?><span><?= $n ?></span><?= $tel ? '<span class="tel">' . $tel . '</span>' : '' ?></a><?php endforeach; ?>
  <?php foreach ($extra as $k => [$n, $ic]): ?><a class="nv<?= $pagina === $k ? ' on' : '' ?>" href="<?= $k === 'team' ? 'agents.php' : './?p=' . $k ?>"><?= ico($ic) ?><span><?= $n ?></span></a><?php endforeach; ?>
  <div class="zij-voet">
    <a class="nv" href="../" target="_blank" rel="noopener"><?= ico('ext') ?><span>Bekijk site</span></a>
    <?= $themaKnop ?><?= $uitKnop ?>
    <div class="ik"><span><?= wv_e(strtoupper(substr($wie, 0, 1))) ?></span><?= wv_e($wie) ?></div>
  </div>
</aside>
<div>
<header class="mkop">
  <a class="logo" href="./"><i>W&amp;V</i><span><b>W&amp;V</b><small>Beheer</small></span></a>
  <details class="meer"><summary aria-label="Meer"><?= ico('meer') ?></summary><div>
    <?php foreach ($extra as $k => [$n, $ic]): ?><a class="nv<?= $pagina === $k ? ' on' : '' ?>" href="<?= $k === 'team' ? 'agents.php' : './?p=' . $k ?>"><?= ico($ic) ?><span><?= $n ?></span></a><?php endforeach; ?>
    <a class="nv" href="../" target="_blank" rel="noopener"><?= ico('ext') ?><span>Bekijk site</span></a>
    <a class="nv alsapp" href="./?p=account#app"><?= ico('home') ?><span>Op je beginscherm</span></a>
    <?= $themaKnop ?><?= $uitKnop ?>
  </div></details>
</header>
<main class="wrap">
<?php if ($melding): ?><div class="msg <?= $melding[0] ?>" role="<?= $melding[0] === 'fout' ? 'alert' : 'status' ?>"><?= wv_e($melding[1]) ?>
  <?php if ($fouten): ?><ul><?php foreach ($fouten as $f): ?><li><?= wv_e($f) ?></li><?php endforeach; ?></ul><?php endif; ?></div><?php endif; ?>
<?php if (!empty($acc[$wie]['tijdelijk']) && $pagina !== 'account'): ?><div class="msg fout">Je gebruikt nog een tijdelijk wachtwoord. <a href="./?p=account">Kies nu je eigen wachtwoord.</a></div><?php endif; ?>

<?php if ($pagina === 'dashboard'):
  $d60 = wv_stats_dagen(60); $d30 = array_slice($d60, 30, null, true); $vorig30 = array_slice($d60, 0, 30, true);
  $s7 = wv_stats_samen(array_slice($d30, -7, null, true)); $s7v = wv_stats_samen(array_slice($d30, -14, 7, true));
  $s30 = wv_stats_samen($d30); $s30v = wv_stats_samen($vorig30);
  $leads = array_values(array_filter(wv_leads(), fn($l) => ($l['status'] ?? '') !== 'test')); $pros = wv_prospects(); $op = wv_opvolgen();
  $nu = time(); $dag = 86400;
  $leadT = array_map(fn($l) => (int)$l['tijd'], $leads);
  $mailT = array_values(array_filter(array_map(fn($p) => (int)($p['gemaild'] ?? 0), $pros)));
  $leads30 = count(array_filter($leadT, fn($t) => $t > $nu - 30 * $dag)); $leads30v = count(array_filter($leadT, fn($t) => $t <= $nu - 30 * $dag && $t > $nu - 60 * $dag));
  $mail7 = count(array_filter($mailT, fn($t) => $t > $nu - 7 * $dag)); $mail7v = count(array_filter($mailT, fn($t) => $t <= $nu - 7 * $dag && $t > $nu - 14 * $dag));
  $reactie = count(array_filter($pros, fn($p) => in_array($p['status'] ?? '', ['geantwoord', 'gesprek', 'klant'], true)));
  $klanten = count(array_filter($leads, fn($l) => ($l['status'] ?? '') === 'klant')) + count(array_filter($pros, fn($p) => ($p['status'] ?? '') === 'klant'));
  $labels = array_map('wv_g_dag', array_keys($d30));
  $contact30 = (int)($s30['act']['whatsapp'] ?? 0) + (int)($s30['act']['mail'] ?? 0) + (int)($s30['act']['bellen'] ?? 0);
  $pk = ['gemaild' => 'var(--blauw)', 'klaar' => 'var(--dim)', 'bellen' => 'var(--acc)', 'geantwoord' => 'var(--mint)', 'gesprek' => 'var(--paars)', 'klant' => 'var(--ok)', 'geen' => 'var(--s3)'];
  $pc = array_fill_keys(array_keys(WV_PROS_STATUS), 0); foreach ($pros as $p) if (isset($pc[$p['status'] ?? ''])) $pc[$p['status']]++;
  $u = (int)date('G');
?>
  <div class="pkop"><div><p class="oog"><?= wv_e(ucfirst(strftime_nl())) ?></p><h1><?= $u < 6 ? 'Goedenacht' : ($u < 12 ? 'Goedemorgen' : ($u < 18 ? 'Goedemiddag' : 'Goedenavond')) ?>, <?= wv_e(kantoor_naam($wie)) ?></h1></div></div>

  <?php // Wat er vandaag van jou nodig is: elk vak brengt je naar de plek waar je het afhandelt.
  $doen = [['Bellen of langsgaan', $belNu, './?p=bellen', 'tel'], ['Op te volgen', $aantalOp, './?p=prospects&amp;f=opvolgen', 'target'], ['Nieuwe aanvragen', $nieuwLeads, './?p=aanvragen', 'inbox'],
           ['Concepten wachten op jou', $tm['wacht'], 'kantoor.php#concepten', 'pen'], ['Berichten van het team', $tm['ongelezen'], 'kantoor.php#activiteit', 'team']]; ?>
  <nav class="doen" aria-label="Vandaag voor jou"><?php foreach ($doen as [$dn, $dc, $dh, $di]): ?><a class="<?= $dc ? '' : 'nul' ?>" href="<?= $dh ?>"><?= ico($di) ?><b class="num"><?= $dc ?></b><span><?= $dn ?></span></a><?php endforeach; ?></nav>

  <div class="raster">
    <a class="paneel kpi w3" href="./?p=statistieken&amp;d=7"><span class="lb"><i style="background:var(--acc)"></i>Bezoekers<em>7 d</em></span><span class="wd"><b class="num"><?= $s7['b'] ?></b><?= wv_g_delta($s7['b'], $s7v['b'], 'vs vorige week') ?></span><?= wv_g_spark(array_column($d30, 'b'), 'var(--acc)') ?></a>
    <a class="paneel kpi w3" href="./?p=aanvragen"><span class="lb"><i style="background:var(--ok)"></i>Aanvragen<em>30 d</em></span><span class="wd"><b class="num"><?= $leads30 ?></b><?= wv_g_delta($leads30, $leads30v, 'vs vorige 30 d') ?></span><?= wv_g_spark(wv_g_perdag($leadT, 30), 'var(--ok)') ?></a>
    <a class="paneel kpi w3" href="./?p=prospects&amp;f=gemaild"><span class="lb"><i style="background:var(--blauw)"></i>Gemaild<em>7 d</em></span><span class="wd"><b class="num"><?= $mail7 ?></b><?= wv_g_delta($mail7, $mail7v, 'vs vorige week') ?></span><?= wv_g_spark(wv_g_perdag($mailT, 30), 'var(--blauw)') ?></a>
    <a class="paneel kpi w3" href="./?p=prospects&amp;f=geantwoord"><span class="lb"><i style="background:var(--mint)"></i>Reacties<em>totaal</em></span><span class="wd"><b class="num"><?= $reactie ?></b><span class="delta"><?= $mailT ? round($reactie / count($mailT) * 100) : 0 ?>% van gemaild</span></span><span class="vt"><?= $klanten ?> klant<?= $klanten === 1 ? '' : 'en' ?> · <?= count($pros) ?> prospects in totaal</span></a>

    <?php // Stuurcijfers: waar komt bezoek vandaan en wat levert het op.
    $bronSom = fn(array $b, string $re) => array_sum(array_intersect_key($b, array_flip(preg_grep($re, array_keys($b)))));
    $ads7 = $bronSom($s7['bron'], '/^campagne: google/i'); $ads7v = $bronSom($s7v['bron'], '/^campagne: google/i');
    $org7 = $bronSom($s7['bron'], '/^(www\.)?google\./i'); $org7v = $bronSom($s7v['bron'], '/^(www\.)?google\./i');
    $conv = $s30['b'] ? ($contact30 + (int)($s30['act']['aanvraag'] ?? 0)) / $s30['b'] * 100 : 0;
    $convV = $s30v['b'] ? ((int)($s30v['act']['whatsapp'] ?? 0) + (int)($s30v['act']['mail'] ?? 0) + (int)($s30v['act']['bellen'] ?? 0) + (int)($s30v['act']['aanvraag'] ?? 0)) / $s30v['b'] * 100 : 0;
    $keten = count(array_filter($pros, fn($p) => !empty($p['c_fase']) && !in_array($p['c_fase'], ['verstuurd', 'afgekeurd'], true)));
    $ketenKlaar = count(array_filter($pros, fn($p) => ($p['c_fase'] ?? '') === 'mailklaar'));
    $mob = array_sum($s30['app']) ? round((int)($s30['app']['mobiel'] ?? 0) / array_sum($s30['app']) * 100) : 0; ?>
    <a class="paneel kpi w3" href="./?p=statistieken&amp;d=30"><span class="lb"><i style="background:var(--ok)"></i>Conversie<em>30 d</em></span><span class="wd"><b class="num"><?= str_replace('.', ',', (string)round($conv, 1)) ?>%</b><?= wv_g_delta((int)round($conv * 10), (int)round($convV * 10), 'vs vorige 30 d') ?></span><span class="vt">contact of aanvraag per bezoeker · <?= $mob ?>% mobiel</span></a>
    <a class="paneel kpi w3" href="./?p=statistieken&amp;d=7"><span class="lb"><i style="background:var(--paars)"></i>Via Google Ads<em>7 d</em></span><span class="wd"><b class="num"><?= $ads7 ?></b><?= wv_g_delta($ads7, $ads7v, 'vs vorige week') ?></span><span class="vt">bezoeken via de advertentie · budget € 10 per dag</span></a>
    <a class="paneel kpi w3" href="./?p=statistieken&amp;d=7"><span class="lb"><i style="background:var(--acc)"></i>Google organisch<em>7 d</em></span><span class="wd"><b class="num"><?= $org7 ?></b><?= wv_g_delta($org7, $org7v, 'vs vorige week') ?></span><span class="vt">bezoeken via zoeken, zonder advertentie</span></a>
    <a class="paneel kpi w3" href="kantoor.php#concepten"><span class="lb"><i style="background:var(--mint)"></i>Concepten<em>in de keten</em></span><span class="wd"><b class="num"><?= $keten ?></b><span class="delta"><?= $ketenKlaar ?> wacht<?= $ketenKlaar === 1 ? '' : 'en' ?> op jou</span></span><span class="vt">van factcheck tot mail met voorbeeld</span></a>

    <section class="paneel w5">
      <div class="pkp"><h2>Op te volgen</h2><a href="./?p=prospects&amp;f=opvolgen">Alles <?= ico('pijl') ?></a></div>
      <div class="lijst">
        <?php if (!$op): ?><div><span class="klein">Niets op te volgen. Mooi zo.</span></div><?php endif; ?>
        <?php foreach (array_slice($op, 0, 6) as $t): ?>
          <a href="./?p=<?= $t['soort'] === 'aanvraag' ? 'aanvragen' : 'prospects' ?>#<?= wv_e($t['id']) ?>"><span class="taak"><span class="st" style="background:<?= [0 => 'var(--fout)', 1 => 'var(--acc)', 2 => 'var(--blauw)'][$t['prio']] ?? 'var(--dim)' ?>"></span><span><b style="font-weight:600"><?= wv_e($t['naam']) ?></b><br><span class="klein"><?= wv_e($t['reden']) ?></span></span></span><span class="tag <?= $t['soort'] ?>"><?= $t['soort'] === 'aanvraag' ? 'Aanvraag' : 'Prospect' ?></span></a>
        <?php endforeach; ?>
      </div>
    </section>
    <section class="paneel w7">
      <div class="pkp"><h2>Team</h2><a href="agents.php">Naar het team <?= ico('pijl') ?></a></div>
      <?php if ($tm['concepten']): ?><ol class="keten" aria-label="Concepten per stap"><?php foreach (WV_KETEN as $kf => [$kn]): if ($kf === 'afgekeurd') continue; $kc = $tm['keten'][$kf]; ?><li class="<?= $kc ? 'heeft' : '' ?><?= $kf === 'mailklaar' && $kc ? ' jij' : '' ?>"><b class="num"><?= $kc ?></b><span><?= $kf === 'mailklaar' ? 'Wacht op jou' : wv_e($kn) ?></span></li><?php endforeach; ?></ol><?php endif; ?>
      <p class="klein" style="margin:0 0 .7rem"><?= $tm['open'] ?> open <?= $tm['open'] === 1 ? 'taak' : 'taken' ?> · <?= $tm['dag'] ?> <?= $tm['dag'] === 1 ? 'melding' : 'meldingen' ?> van het team in de laatste 24 uur</p>
      <div class="lijst">
        <?php if (!$tm['per']): ?><div><span class="klein">Het team heeft nog niets gemeld. Geef iemand een taak, dan zie je hier wat ermee gebeurt.</span></div><?php endif; ?>
        <?php foreach ($tm['per'] as $tid => $tf): ?>
          <a href="kantoor.php#activiteit"><span class="taak"><span class="st" style="background:<?= wv_team_info()[$tid][2] ?>"></span><span><b style="font-weight:600"><?= wv_e(wv_team_info()[$tid][0]) ?></b> <span class="klein">· <?= wv_e(wv_team_geleden($tf['t'])) ?></span><br><span class="klein"><?= wv_e(mb_strimwidth(($tf['soort'] === 'bericht' ? 'Aan ' . (wv_team_info()[$tf['aan'] ?? ''][0] ?? 'het team') . ': ' : '') . $tf['txt'], 0, 120, '…')) ?></span></span></span></a>
        <?php endforeach; ?>
      </div>
    </section>

    <section class="paneel w8">
      <div class="pkp"><h2>Bezoekers, laatste 30 dagen</h2><div class="legenda"><span><i style="background:var(--acc)"></i>Bezoekers</span><span><i style="background:var(--blauw)"></i>Weergaven</span></div></div>
      <?= wv_g_vlak($labels, [['n' => 'Bezoekers', 'k' => 'var(--acc)', 'w' => array_column($d30, 'b')], ['n' => 'Weergaven', 'k' => 'var(--blauw)', 'w' => array_column($d30, 'v')]], 220) ?>
    </section>
    <section class="paneel w4">
      <div class="pkp"><h2>Van bezoek naar aanvraag</h2><span class="klein">30 dagen</span></div>
      <?php $top = max(1, $s30['b']); $stappen = [['Bezoekers', $s30['b'], 'var(--acc)'], ['Klikten op contact', $contact30, 'var(--blauw)'], ['Deden een aanvraag', $leads30, 'var(--ok)']]; ?>
      <div class="trechter"><?php foreach ($stappen as $i => [$n, $w, $k]): ?>
        <div class="tr-r"><div class="tk"><span><?= $n ?></span><b class="num"><?= $w ?></b></div><div class="tr-b"><span style="width:<?= max($w ? 2 : 0, round($w / $top * 100, 1)) ?>%;background:<?= $k ?>"></span></div>
        <?php if ($i && $stappen[$i - 1][1]): ?><span class="tr-p"><?= round($w / $stappen[$i - 1][1] * 100, 1) ?>% van de stap hierboven</span><?php endif; ?></div>
      <?php endforeach; ?></div>
      <p class="klein" style="margin:1rem 0 0">Vorige 30 dagen: <?= $s30v['b'] ?> bezoekers, <?= $leads30v ?> aanvragen.</p>
    </section>

    <section class="paneel w5">
      <div class="pkp"><h2>Hunter</h2><a href="./?p=agent">Details <?= ico('pijl') ?></a></div>
      <div style="display:flex;align-items:baseline;gap:.6rem"><span class="groot num"><?= count($pros) ?></span><span class="klein">bedrijven benaderd of gevonden</span></div>
      <div class="stapel"><?php $tp = max(1, count($pros)); foreach ($pc as $k => $c) if ($c) echo '<span style="width:' . round($c / $tp * 100, 2) . '%;background:' . $pk[$k] . '" title="' . wv_e(WV_PROS_STATUS[$k]) . ': ' . $c . '"></span>'; ?></div>
      <ul class="leg" style="grid-template-columns:1fr 1fr;column-gap:1.2rem"><?php foreach ($pc as $k => $c): ?><li><i style="background:<?= $pk[$k] ?>"></i><?= wv_e(WV_PROS_STATUS[$k]) ?><b class="num"><?= $c ?></b></li><?php endforeach; ?></ul>
      <p class="klein" style="margin:1rem 0 0">Draait elke werkdag om 07:40.</p>
    </section>
    <section class="paneel w4">
      <div class="pkp"><h2>Herkomst</h2><span class="klein">7 dagen</span></div>
      <?= wv_g_balken($s7['bron'], 5, null, 'Nog geen bezoek via andere sites of campagnelinks. Direct bezoek telt niet als herkomst.') ?>
    </section>
    <a class="paneel kpi w3 m12" href="kantoor.php#kosten"><span class="lb"><i style="background:var(--roze)"></i>Kosten<em>deze maand</em></span><span class="wd"><b class="num">€ <?= number_format($tm['kosten']['maand'] / 100, 0, ',', '.') ?></b></span><span class="vt"><?= $tm['kosten']['aantal'] ? wv_e($tm['kosten']['zin']) . '.' : 'Nog niets genoteerd. Hier houd je bij wie wat betaalde.' ?></span></a>

    <section class="paneel w6">
      <div class="pkp"><h2>Laatste aanvragen</h2><a href="./?p=aanvragen">Alles <?= ico('pijl') ?></a></div>
      <div class="lijst">
        <?php if (!$leads): ?><div><span class="klein">Nog geen aanvragen via het formulier.</span></div><?php endif; ?>
        <?php foreach (array_slice($leads, 0, 5) as $l): ?><a href="./?p=aanvragen#<?= wv_e($l['id']) ?>"><span><?= wv_e($l['bedrijf'] ?: $l['naam']) ?></span><span class="klein"><?= wv_e(date('d-m', (int)$l['tijd'])) ?> · <?= wv_e(WV_LEAD_STATUS[$l['status']] ?? '') ?></span></a><?php endforeach; ?>
      </div>
    </section>
    <section class="paneel w6">
      <div class="pkp"><h2>Laatste prospects</h2><a href="./?p=prospects">Alles <?= ico('pijl') ?></a></div>
      <div class="lijst">
        <?php if (!$pros): ?><div><span class="klein">De hunter heeft nog niets gemeld.</span></div><?php endif; ?>
        <?php foreach (array_slice($pros, 0, 5) as $p): ?><a href="./?p=prospects#<?= wv_e($p['id']) ?>"><span><?= wv_e($p['bedrijf']) ?><?= $p['plaats'] ? ' <span class="klein">· ' . wv_e($p['plaats']) . '</span>' : '' ?></span><span class="tag"><?= wv_e(WV_PROS_STATUS[$p['status']] ?? '') ?></span></a><?php endforeach; ?>
      </div>
    </section>
  </div>

<?php elseif ($pagina === 'statistieken'):
  $n = (int)($_GET['d'] ?? 30); if (!in_array($n, [7, 30, 90], true)) $n = 30;
  $alle = wv_stats_dagen($n * 2); $nu = array_slice($alle, $n, null, true); $toen = array_slice($alle, 0, $n, true);
  $m = wv_stats_samen($nu); $vm = wv_stats_samen($toen);
  $contact = fn($s) => (int)($s['act']['aanvraag'] ?? 0) + (int)($s['act']['whatsapp'] ?? 0) + (int)($s['act']['mail'] ?? 0) + (int)($s['act']['bellen'] ?? 0);
  $ppb = fn($s) => $s['b'] ? number_format($s['v'] / $s['b'], 1, ',', '') : '0';
  $paginaNaam = ['home' => 'Home', 'werkwijze' => 'Hoe het werkt', 'over' => 'Over ons', 'werk' => 'Portfolio', 'vragen' => 'Vragen', 'contact' => 'Contact', 'start' => 'Contact', 'prijs' => 'Prijs', 'price' => 'Prijs'];
  $acties = ['aanvraag' => 'Aanvragen via formulier', 'whatsapp' => 'WhatsApp-klikken', 'mail' => 'Klikken op e-mailadres', 'bellen' => 'Klikken op telefoonnummer'];
  $app = []; foreach (['mobiel' => 'Telefoon', 'desktop' => 'Computer', 'tablet' => 'Tablet'] as $k => $naam) if (!empty($m['app'][$k])) $app[$naam] = $m['app'][$k];
  $taal = []; foreach ($m['taal'] as $k => $c) $taal[strtoupper((string)$k)] = $c;
  $labels = array_map('wv_g_dag', array_keys($nu));
  $tov = ['7' => 'vs vorige week', '30' => 'vs vorige 30 d', '90' => 'vs vorige 90 d'][(string)$n];
?>
  <div class="pkop"><div><h1>Cijfers</h1><p class="sub">Bezoekers van wenvwebsites.nl. Zonder cookies en zonder externe diensten: er wordt alleen geteld, niemand wordt gevolgd.</p></div>
    <nav class="seg" aria-label="Periode"><?php foreach ([7 => '7 dagen', 30 => '30 dagen', 90 => '90 dagen'] as $k => $t): ?><a href="./?p=statistieken&amp;d=<?= $k ?>" class="<?= $n === $k ? 'on' : '' ?>"><?= $t ?></a><?php endforeach; ?></nav></div>
  <div class="raster">
    <div class="paneel kpi w3"><span class="lb"><i style="background:var(--acc)"></i>Bezoekers</span><span class="wd"><b class="num"><?= $m['b'] ?></b><?= wv_g_delta($m['b'], $vm['b'], $tov) ?></span><?= wv_g_spark(array_column($nu, 'b'), 'var(--acc)') ?></div>
    <div class="paneel kpi w3"><span class="lb"><i style="background:var(--blauw)"></i>Paginaweergaven</span><span class="wd"><b class="num"><?= $m['v'] ?></b><?= wv_g_delta($m['v'], $vm['v'], $tov) ?></span><?= wv_g_spark(array_column($nu, 'v'), 'var(--blauw)') ?></div>
    <div class="paneel kpi w3"><span class="lb"><i style="background:var(--paars)"></i>Pagina's per bezoek</span><span class="wd"><b class="num"><?= $ppb($m) ?></b><span class="tov">was <?= $ppb($vm) ?></span></span><?= wv_g_spark(array_map(fn($d) => $d['b'] ? $d['v'] / $d['b'] : 0, $nu), 'var(--paars)') ?></div>
    <div class="paneel kpi w3"><span class="lb"><i style="background:var(--ok)"></i>Contactmomenten</span><span class="wd"><b class="num"><?= $contact($m) ?></b><?= wv_g_delta($contact($m), $contact($vm), $tov) ?></span><?= wv_g_spark(array_map(fn($d) => array_sum(array_intersect_key($d['act'], $acties)), $nu), 'var(--ok)') ?></div>

    <section class="paneel w12">
      <div class="pkp"><h2>Bezoekers per dag</h2><div class="legenda"><span><i style="background:var(--acc)"></i>Bezoekers</span><span><i style="background:var(--blauw)"></i>Weergaven</span></div></div>
      <?= wv_g_vlak($labels, [['n' => 'Bezoekers', 'k' => 'var(--acc)', 'w' => array_column($nu, 'b')], ['n' => 'Weergaven', 'k' => 'var(--blauw)', 'w' => array_column($nu, 'v')]], 260) ?>
    </section>

    <section class="paneel w4"><div class="pkp"><h2>Apparaten</h2></div><?= wv_g_donut($app, ['var(--acc)', 'var(--blauw)', 'var(--mint)'], 'bezoekers') ?></section>
    <section class="paneel w4"><div class="pkp"><h2>Herkomst</h2></div><?= wv_g_balken($m['bron'], 6, null, 'Nog geen bezoekers via andere sites. Direct bezoek en apps tellen niet als herkomst.') ?></section>
    <section class="paneel w4"><div class="pkp"><h2>Pagina's</h2></div><?= wv_g_balken($m['pag'], 6, $paginaNaam) ?></section>

    <section class="paneel w6"><div class="pkp"><h2>Acties op de site</h2></div>
      <ul class="balken"><?php $am = max(1, ...array_map(fn($k) => (int)($m['act'][$k] ?? 0), array_keys($acties))); foreach ($acties as $k => $naam): $c = (int)($m['act'][$k] ?? 0); $c0 = (int)($vm['act'][$k] ?? 0); ?>
        <li><span class="bk" style="width:<?= round($c / $am * 100, 1) ?>%;background:color-mix(in srgb,var(--ok) 15%,transparent)"></span><span class="bn"><?= $naam ?></span><span class="bw num"><?= $c ?> <em><?= $c0 ? 'was ' . $c0 : '' ?></em></span></li>
      <?php endforeach; ?></ul></section>
    <section class="paneel w6"><div class="pkp"><h2>Taal van de bezoeker</h2></div><?= wv_g_donut($taal, ['var(--acc)', 'var(--blauw)', 'var(--paars)', 'var(--mint)', 'var(--roze)'], 'weergaven') ?></section>

    <section class="paneel w12">
      <div class="kol">
        <div><h2>Advertenties meten</h2><p class="klein">Zet in de link van een advertentie <code>?bron=naam</code>, bijvoorbeeld <code>wenvwebsites.nl/?bron=google-ads</code> of <code>?bron=flyer-dongen</code>. Die bezoekers zie je dan bij Herkomst als "campagne: naam".</p></div>
        <div><h2>Sleutel voor het kantoor-dashboard</h2><p class="klein">Hiermee kan het dashboard op je eigen computer deze cijfers lezen (alleen lezen). Deel hem met niemand anders.</p>
          <p><code style="word-break:break-all"><?= wv_e(wv_stats_sleutel()) ?></code></p>
          <form method="post" data-vraag="Nieuwe sleutel maken? De oude werkt dan niet meer."><?= wv_csrf_veld() ?><input type="hidden" name="actie" value="nieuwe-sleutel"><button class="ghost" type="submit">Nieuwe sleutel</button></form></div>
      </div>
    </section>
  </div>

<?php elseif ($pagina === 'aanvragen'): $leads = wv_leads(); ?>
  <h1>Aanvragen</h1>
  <p class="sub">Alles wat via het formulier op de site binnenkomt. Zet een status, een opvolgdatum en een notitie; het dashboard herinnert jullie op die datum.</p>
  <?php if (!$leads): ?><div class="kaart">Nog geen aanvragen. Zodra iemand het formulier invult, staat het hier (en in de mail van info@).</div><?php endif; ?>
  <div class="kaarten">
  <?php foreach ($leads as $l): ?>
    <form method="post" class="item" id="<?= wv_e($l['id']) ?>">
      <?= wv_csrf_veld() ?><input type="hidden" name="actie" value="lead"><input type="hidden" name="id" value="<?= wv_e($l['id']) ?>">
      <div class="kop"><b><?= wv_e($l['bedrijf'] ?: $l['naam']) ?></b><span class="klein"><?= wv_e(date('d-m-Y H:i', (int)$l['tijd'])) ?></span></div>
      <div class="klein"><?= wv_e($l['naam']) ?> · <a href="mailto:<?= wv_e($l['email']) ?>"><?= wv_e($l['email']) ?></a><?= $l['wil'] ? ' · ' . wv_e($l['wil']) : '' ?></div>
      <?php if (!empty($l['bericht'])): ?><p class="bericht"><?= nl2br(wv_e($l['bericht'])) ?></p><?php endif; ?>
      <?php if (!empty($l['bijlagen'])): ?><p class="klein">Bijlagen (in de mail): <?= wv_e(implode(', ', $l['bijlagen'])) ?></p><?php endif; ?>
      <?php if (isset($l['mail_ok']) && !$l['mail_ok']): ?><p class="klein" style="color:var(--fout)">Let op: de mail hiervan kwam niet aan. Neem zelf contact op.</p><?php endif; ?>
      <div class="velden">
        <label>Status<select name="status"><?php foreach (WV_LEAD_STATUS as $k => $n): ?><option value="<?= $k ?>" <?= ($l['status'] ?? '') === $k ? 'selected' : '' ?>><?= $n ?></option><?php endforeach; ?></select></label>
        <label>Opvolgen op<input type="date" name="opvolgen" value="<?= wv_e($l['opvolgen'] ?? '') ?>"></label>
      </div>
      <label class="vol">Notitie<textarea name="notitie" rows="2"><?= wv_e($l['notitie'] ?? '') ?></textarea></label>
      <div class="acties"><button type="submit">Bewaren</button><a class="btn ghost" href="mailto:<?= wv_e($l['email']) ?>?subject=<?= rawurlencode('Je aanvraag bij W&V Websites') ?>">Mailen</a></div>
    </form>
  <?php endforeach; ?>
  </div>


<?php elseif ($pagina === 'bellen'):
  $f = isset(WV_TEAM[$_GET['f'] ?? '']) ? $_GET['f'] : 'alle';
  $bl = wv_bellijst($f); $nuL = $bl['nu']; $laterL = $bl['later'];
  $gv = wv_gebeld_vandaag();
  $dagNl = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  $telLink = fn(string $t) => 'tel:' . preg_replace('/[^0-9+]/', '', $t);
  $zoekNr = fn(array $p) => 'https://www.google.com/search?q=' . rawurlencode(trim($p['bedrijf'] . ' ' . ($p['plaats'] ?? '') . ' telefoon'));
  $stLabel = ['gemaild' => 'Gemaild', 'klaar' => 'Niet gemaild', 'bellen' => 'Bellen', 'geantwoord' => 'Reageerde', 'gesprek' => 'Interesse'];
?>
  <header class="bel-kop">
    <div><p class="oog"><?= wv_e(ucfirst(strftime_nl())) ?></p><h1>Bellen</h1></div>
    <div class="seg"><?php foreach (['alle' => 'Iedereen'] + array_map(fn($t) => $t[0], WV_TEAM) as $k => $n): ?><a class="<?= $f === $k ? 'on' : '' ?>" href="./?p=bellen&amp;f=<?= $k ?>"><?= wv_e($n) ?></a><?php endforeach; ?></div>
  </header>
  <div class="bel-meta">
    <span><b class="num"><?= count($nuL) ?></b> te bellen</span><span><b class="num"><?= $gv['totaal'] ?></b> gebeld vandaag</span><span><b class="num"><?= $gv['interesse'] ?></b> interesse</span>
    <span class="bel-leg"><?php foreach (WV_KANS as [$lab, $kl]): ?><i class="kans <?= $kl ?>"><?= wv_e($lab) ?></i><?php endforeach; ?></span>
  </div>

  <?php if (!$nuL): ?><div class="paneel" style="padding:1.6rem">Niets meer te bellen. Nieuwe bedrijven verschijnen hier vanzelf.</div><?php endif; ?>
  <div class="bl">
    <div class="bl-kop"><span>Kans</span><span>Bedrijf</span><span>Website</span><span>Contact</span><span>Nummer</span><span></span></div>
    <?php foreach ($nuL as $i => $p): [$kLab, $kKl] = wv_kans($p); $volgende = $nuL[$i + 1]['id'] ?? ''; $pw = wv_prospect_wie($p); ?>
    <div class="bl-r" id="<?= wv_e($p['id']) ?>">
      <span class="kans <?= $kKl ?>"><?= wv_e($kLab) ?></span>
      <div class="bl-b"><b><?= wv_e($p['bedrijf']) ?></b><span class="klein"><?= wv_e(trim(($p['plaats'] ?? '') . ' · ' . ($p['branche'] ?? ''), ' ·')) ?> · <?= wv_e($stLabel[$p['status'] ?? ''] ?? $p['status']) ?><?= $pw ? ' · ' . WV_TEAM[$pw][0] : '' ?></span></div>
      <div class="bl-w"><?= $p['url'] ? '<a href="' . wv_e($p['url']) . '" target="_blank" rel="noopener">' . wv_e(preg_replace('#^https?://(www\.)?#', '', rtrim($p['url'], '/'))) . ' ↗</a>' : '<a class="dim" href="' . wv_e(wv_maps_url($p)) . '" target="_blank" rel="noopener">Google Maps ↗</a>' ?></div>
      <div class="bl-c"><?= !empty($p['contact']) ? wv_e($p['contact']) . (!empty($p['rol']) ? ' <span class="klein">· ' . wv_e($p['rol']) . '</span>' : '') : '<span class="klein">geen contactpersoon</span>' ?></div>
      <div class="bl-n"><?php if (!empty($p['telefoon'])): ?><a class="bl-tel" href="<?= wv_e($telLink($p['telefoon'])) ?>"><?= ico('tel') ?><span class="num"><?= wv_e($p['telefoon']) ?></span></a><?php else: ?><a class="bl-tel leeg" href="<?= wv_e($zoekNr($p)) ?>" target="_blank" rel="noopener">Zoek nummer ↗</a><?php endif; ?></div>
      <details class="bl-u"><summary aria-label="Uitkomst vastleggen">Gebeld</summary>
        <form method="post"><?= wv_csrf_veld() ?><input type="hidden" name="actie" value="gebeld"><input type="hidden" name="id" value="<?= wv_e($p['id']) ?>"><input type="hidden" name="volgende" value="<?= wv_e($volgende) ?>"><input type="hidden" name="f" value="<?= wv_e($f) ?>">
          <input type="text" name="notitie" placeholder="Notitie (optioneel)">
          <?php if (empty($p['telefoon'])): ?><input type="text" name="telefoon" inputmode="tel" placeholder="Nummer"><?php endif; ?><?php if (empty($p['contact'])): ?><input type="text" name="contact" placeholder="Contactpersoon"><?php endif; ?>
          <input type="date" name="datum" value="<?= wv_e(wv_volgende_werkdag(2)) ?>" aria-label="Terugbellen op">
          <div><button name="uitkomst" value="interesse" class="u-ja">Interesse</button><button name="uitkomst" value="terugbellen" class="u-later">Terugbellen</button><button name="uitkomst" value="geengehoor" class="u-niet">Geen gehoor</button><button name="uitkomst" value="geen" class="u-nee">Geen interesse</button></div>
        </form>
      </details>
    </div>
    <?php endforeach; ?>
  </div>

  <?php if ($laterL): ?>
  <details class="paneel bel-later"><summary><h2>Later ingepland</h2><span class="klein"><?= count($laterL) ?></span></summary>
    <ul><?php foreach ($laterL as $p): [$kLab, $kKl] = wv_kans($p); ?><li><span class="num"><?= wv_e($dagNl[(int)date('w', strtotime($p['_wanneer']))] . ' ' . date('d-m', strtotime($p['_wanneer']))) ?></span><span class="kans <?= $kKl ?>"><?= wv_e($kLab) ?></span><b><?= wv_e($p['bedrijf']) ?></b><span class="klein"><?= wv_e($p['plaats'] ?? '') ?></span></li><?php endforeach; ?></ul>
  </details>
  <?php endif; ?>

<?php elseif ($pagina === 'prospects'):
  $pros = wv_prospects(); $f = $_GET['f'] ?? 'alle';
  $filters = ['alle' => 'Alle', 'opvolgen' => 'Op te volgen', 'andy' => 'Andy · Vinkeveen e.o.', 'alex' => 'Alex · Dongen e.o.', 'gemaild' => 'Gemaild', 'klaar' => 'Mail klaar', 'bellen' => 'Bellen', 'geantwoord' => 'Antwoord', 'klant' => 'Klant', 'geen' => 'Geen interesse'];
  $opIds = array_column(array_filter(wv_opvolgen(), fn($t) => $t['soort'] === 'prospect'), 'id');
  $lijst = array_values(array_filter($pros, function ($p) use ($f, $opIds) {
    if ($f === 'alle') return true; if ($f === 'opvolgen') return in_array($p['id'], $opIds, true); if (isset(WV_TEAM[$f])) return wv_prospect_wie($p) === $f;
    if ($f === 'geantwoord') return in_array($p['status'], ['geantwoord', 'gesprek'], true); return ($p['status'] ?? '') === $f; }));
?>
  <h1>Prospects</h1>
  <p class="sub">Bedrijven die de hunter vond en benaderde, plus wat jullie zelf toevoegen. Zonder reactie na <?= WV_OPVOLG_DAGEN ?> dagen verschijnt een bedrijf vanzelf bij Op te volgen.</p>
  <div class="filters"><?php foreach ($filters as $k => $n): $c = $k === 'alle' ? count($pros) : ($k === 'opvolgen' ? count($opIds) : (isset(WV_TEAM[$k]) ? count(array_filter($pros, fn($p) => wv_prospect_wie($p) === $k)) : count(array_filter($pros, fn($p) => $k === 'geantwoord' ? in_array($p['status'], ['geantwoord', 'gesprek'], true) : ($p['status'] ?? '') === $k)))); ?>
    <a href="./?p=prospects&amp;f=<?= $k ?>" class="<?= $f === $k ? 'on' : '' ?>"><?= $n ?> <span><?= $c ?></span></a><?php endforeach; ?></div>
  <details class="kaart nieuw"><summary><b>+ Bedrijf toevoegen</b></summary>
    <form method="post"><?= wv_csrf_veld() ?><input type="hidden" name="actie" value="prospect-nieuw">
      <div class="velden"><label>Bedrijf<input type="text" name="bedrijf" required></label><label>Plaats<input type="text" name="plaats"></label>
      <label>Branche<input type="text" name="branche"></label><label>Website<input type="url" name="url" placeholder="https://"></label>
      <label>Contactpersoon<input type="text" name="contact"></label><label>Telefoon<input type="text" name="telefoon" inputmode="tel"></label>
      <label>Algemeen e-mailadres<input type="email" name="mail"></label><label>Status<select name="status"><?php foreach (WV_PROS_STATUS as $k => $n): ?><option value="<?= $k ?>" <?= $k === 'bellen' ? 'selected' : '' ?>><?= $n ?></option><?php endforeach; ?></select></label></div>
      <label class="vol">Notitie<textarea name="notitie" rows="2"></textarea></label><button type="submit">Toevoegen</button></form></details>
  <?php if (!$lijst): ?><div class="kaart" style="margin-top:1rem">Niets in deze lijst.</div><?php endif; ?>
  <div class="kaarten">
  <?php foreach ($lijst as $p): ?>
    <form method="post" class="item<?= in_array($p['id'], $opIds, true) ? ' let' : '' ?>" id="<?= wv_e($p['id']) ?>">
      <?= wv_csrf_veld() ?><input type="hidden" name="actie" value="prospect"><input type="hidden" name="id" value="<?= wv_e($p['id']) ?>"><input type="hidden" name="f" value="<?= wv_e($f) ?>">
      <div class="kop"><b><?= wv_e($p['bedrijf']) ?></b><span class="klein"><?= wv_e(date('d-m', (int)$p['tijd'])) ?></span></div>
      <div class="klein"><?= wv_e(trim(($p['plaats'] ?? '') . ' · ' . ($p['branche'] ?? ''), ' ·')) ?><?= !empty($p['gemaild']) ? ' · gemaild ' . wv_e(date('d-m', (int)$p['gemaild'])) : '' ?><?= $p['kanaal'] ? ' · ' . wv_e($p['kanaal']) : '' ?></div>
      <div class="klein"><?= $p['url'] ? '<a href="' . wv_e($p['url']) . '" target="_blank" rel="noopener">' . wv_e(preg_replace('#^https?://#', '', $p['url'])) . ' ↗</a>' : 'geen website' ?><?= $p['mail'] ? ' · <a href="mailto:' . wv_e($p['mail']) . '">' . wv_e($p['mail']) . '</a>' : '' ?></div>
      <?php $pw = wv_prospect_wie($p); ?>
      <div class="kaartrij"><?php if ($pw): ?><span class="wie wie-<?= $pw ?>"><?= WV_TEAM[$pw][0] ?></span><?php endif; ?><a class="mini" href="<?= wv_e(wv_maps_url($p)) ?>" target="_blank" rel="noopener"><?= ico('pin') ?>Maps</a><?php if ($pw): ?><a class="mini" href="<?= wv_e(wv_route_url($p, $pw)) ?>" target="_blank" rel="noopener"><?= ico('route') ?>Route vanaf <?= WV_TEAM[$pw][1] ?></a><?php endif; ?><?php if (!empty($p['telefoon'])): ?><a class="mini" href="tel:<?= wv_e(preg_replace('/[^0-9+]/', '', $p['telefoon'])) ?>"><?= ico('tel') ?>Bellen</a><?php endif; ?></div>
      <?php if (!empty($p['notitie'])): ?><p class="bericht"><?= nl2br(wv_e($p['notitie'])) ?></p><?php endif; ?>
      <div class="velden">
        <label>Status<select name="status"><?php foreach (WV_PROS_STATUS as $k => $n): ?><option value="<?= $k ?>" <?= ($p['status'] ?? '') === $k ? 'selected' : '' ?>><?= $n ?></option><?php endforeach; ?></select></label>
        <label>Wie gaat erop af<select name="wie"><option value="">Automatisch (<?= $pw ? WV_TEAM[$pw][0] : 'onbekend' ?>)</option><?php foreach (WV_TEAM as $k => [$n, $pl]): ?><option value="<?= $k ?>" <?= ($p['wie'] ?? '') === $k ? 'selected' : '' ?>><?= $n ?> · <?= $pl ?></option><?php endforeach; ?></select></label>
        <label>Opvolgen op<input type="date" name="opvolgen" value="<?= wv_e($p['opvolgen'] ?? '') ?>"></label>
        <label>Contactpersoon<input type="text" name="contact" value="<?= wv_e($p['contact'] ?? '') ?>" placeholder="Naam"></label>
        <label>Telefoon<input type="text" name="telefoon" value="<?= wv_e($p['telefoon'] ?? '') ?>" inputmode="tel" placeholder="Zakelijk nummer"></label>
      </div>
      <?php if (!empty($p['berichten'])): $lb = end($p['berichten']); ?><details class="vol mailtje"><summary class="klein">Verstuurde mail: <b><?= wv_e($lb['onderwerp'] ?: 'bericht') ?></b> · <?= wv_e(date('d-m H:i', (int)$lb['t'])) ?></summary><div class="bubbel"><?= nl2br(wv_e($lb['tekst'])) ?></div></details><?php endif; ?>
      <label class="vol">Notitie<textarea name="notitie" rows="2"><?= wv_e($p['notitie'] ?? '') ?></textarea></label>
      <div class="acties"><button type="submit">Bewaren</button></div>
    </form>
  <?php endforeach; ?>
  </div>


<?php elseif ($pagina === 'agent'):
  $pros = wv_prospects(); $log = wv_agent_log(); $rondes = wv_agent_rondes(); $laatst = wv_agent_laatst();
  $nu = time(); $d30 = $nu - 30 * 86400; $d60 = $nu - 60 * 86400;
  $r30 = count(array_filter($rondes, fn($r) => $r['t'] > $d30));
  $hunterT = array_map(fn($p) => (int)$p['tijd'], array_filter($pros, fn($p) => ($p['bron'] ?? '') === 'hunter'));
  $mailT = array_values(array_filter(array_map(fn($p) => (int)($p['gemaild'] ?? 0), $pros)));
  $gev30 = count(array_filter($hunterT, fn($t) => $t > $d30)); $gev30v = count(array_filter($hunterT, fn($t) => $t <= $d30 && $t > $d60));
  $mail30 = count(array_filter($mailT, fn($t) => $t > $d30)); $mail30v = count(array_filter($mailT, fn($t) => $t <= $d30 && $t > $d60));
  $reactie = count(array_filter($pros, fn($p) => in_array($p['status'] ?? '', ['geantwoord', 'gesprek', 'klant'], true)));
  $bellen = count(array_filter(wv_opvolgen(), fn($t) => $t['soort'] === 'prospect'));
  $v = new DateTime('now'); $v->setTime(7, 40); if ($v->getTimestamp() <= $nu) $v->modify('+1 day'); while ((int)$v->format('N') > 5) $v->modify('+1 day');
  $wd = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  $actief = $laatst && $laatst > $nu - 4 * 86400;
  $wanneer = function (int $t) use ($nu): string { if (!$t) return 'nog niet'; $d = $nu - $t; if ($d < 3600) return max(1, intdiv($d, 60)) . ' min geleden'; if (date('Y-m-d', $t) === date('Y-m-d')) return 'vandaag ' . date('H:i', $t); if (date('Y-m-d', $t) === date('Y-m-d', $nu - 86400)) return 'gisteren ' . date('H:i', $t); return wv_g_dag(date('Y-m-d', $t)) . ' ' . date('H:i', $t); };
  $dagKop = fn(int $t) => date('Y-m-d', $t) === date('Y-m-d') ? 'Vandaag' : (date('Y-m-d', $t) === date('Y-m-d', $nu - 86400) ? 'Gisteren' : ucfirst($wd[(int)date('w', $t)]) . ' ' . wv_g_dag(date('Y-m-d', $t)));
  $kleur = ['ronde' => 'var(--paars)', 'gevonden' => 'var(--acc)', 'gemaild' => 'var(--blauw)', 'status' => 'var(--dim)', 'antwoord' => 'var(--ok)', 'notitie' => 'var(--mint)', 'fout' => 'var(--fout)'];
  $stKleur = ['gemaild' => 'blauw', 'klaar' => '', 'bellen' => 'acc', 'geantwoord' => 'ok', 'gesprek' => 'paars', 'klant' => 'ok', 'geen' => ''];
  $berichten = []; foreach ($pros as $p) foreach (($p['berichten'] ?? []) as $b) $berichten[] = $b + ['bedrijf' => $p['bedrijf'], 'pid' => $p['id']];
  usort($berichten, fn($a, $b) => $b['t'] <=> $a['t']);
  $laatsteMail = $mailT ? max($mailT) : 0;
?>
  <div class="raster">
    <section class="paneel w12 agent-hero">
      <div class="ah-l">
        <div class="avatar" aria-hidden="true"><span>H</span><i class="<?= $actief ? 'aan' : '' ?>"></i></div>
        <div><p class="oog">Agent · prospectie</p><h1>Hunter</h1>
          <p class="klein" style="max-width:34rem;margin:0">Zoekt elke werkdag lokale bedrijven rond Vinkeveen en Dongen en stuurt ze een persoonlijke eerste mail vanaf info@ over AI of over een website, in vier varianten die tegen elkaar worden getest. Alles wordt hier gemeld.</p></div>
      </div>
      <dl class="ah-r">
        <div><dt>Status</dt><dd><span class="pil <?= $actief ? 'ok' : '' ?>"><i></i><?= $actief ? 'Actief' : ($laatst ? 'Stil sinds ' . $wanneer($laatst) : 'Wacht op eerste ronde') ?></span></dd></div>
        <div><dt>Laatste contact</dt><dd><?= wv_e($wanneer($laatst)) ?></dd></div>
        <div><dt>Volgende ronde</dt><dd><?= $wd[(int)$v->format('w')] ?> <?= wv_g_dag($v->format('Y-m-d')) ?> · 07:40</dd></div>
      </dl>
    </section>

    <div class="paneel kpi w3"><span class="lb"><i style="background:var(--acc)"></i>Bedrijven gevonden · 30 d</span><span class="wd"><b class="num"><?= $gev30 ?></b><?= wv_g_delta($gev30, $gev30v) ?></span><?= wv_g_spark(wv_g_perdag($hunterT, 30), 'var(--acc)') ?></div>
    <div class="paneel kpi w3"><span class="lb"><i style="background:var(--blauw)"></i>Mails verstuurd · 30 d</span><span class="wd"><b class="num"><?= $mail30 ?></b><?= wv_g_delta($mail30, $mail30v) ?></span><?= wv_g_spark(wv_g_perdag($mailT, 30), 'var(--blauw)') ?></div>
    <div class="paneel kpi w3"><span class="lb"><i style="background:var(--ok)"></i>Reactiepercentage</span><span class="wd"><b class="num"><?= $mailT ? round($reactie / count($mailT) * 100) : 0 ?>%</b></span><span class="vt"><?= $reactie ?> reactie<?= $reactie === 1 ? '' : 's' ?> op <?= count($mailT) ?> mails</span></div>
    <a class="paneel kpi w3" href="./?p=prospects&amp;f=opvolgen"><span class="lb"><i style="background:var(--fout)"></i>Op de bellijst</span><span class="wd"><b class="num"><?= $bellen ?></b></span><span class="vt">Geen reactie na <?= WV_OPVOLG_DAGEN ?> dagen of heeft geantwoord · <?= $r30 ?> rondes in 30 d</span></a>

    <section class="paneel w12" id="abtest">
      <div class="pkp"><h2>A/B-test eerste mail</h2><a href="./?p=agent&amp;t=draaiboek#draaiboek">Bekijk de mailteksten <?= ico('pijl') ?></a></div>
      <?php $ab = wv_variant_stand(); if (!$ab): ?><p class="leeg">Nog geen mails verstuurd.</p><?php else: ?>
      <div class="ab">
      <?php foreach ($ab as $abk => $abr): $abp = $abr['verstuurd'] ? round($abr['antwoord'] / $abr['verstuurd'] * 100, 1) : 0; ?>
        <div class="ab-r"><span class="ab-k"><?= wv_e($abk) ?></span><span class="ab-n"><b><?= wv_e($abr['naam']) ?></b><span class="klein">sinds <?= wv_e(wv_g_dag($abr['eerste'])) ?></span></span>
          <span class="ab-c"><b class="num"><?= (int)$abr['verstuurd'] ?></b><span class="klein">verstuurd</span></span>
          <span class="ab-c"><b class="num"><?= (int)$abr['antwoord'] ?></b><span class="klein">antwoord</span></span>
          <span class="ab-c"><b class="num"><?= (int)$abr['geen'] ?></b><span class="klein"><span class="ab-lang">geen interesse</span><span class="ab-kort">nee</span></span></span>
          <span class="ab-c"><b class="num"><?= str_replace('.', ',', (string)$abp) ?>%</b><span class="klein">reactie</span></span></div>
      <?php endforeach; ?>
      </div>
      <p class="klein" style="margin:.8rem 0 0">Vanaf 4 januari lopen vier mails: AI of website, met een vraag of met iets laten zien. Onder de 60 mails per variant zegt een verschil nog weinig. (Oud) is afgesloten.</p>
      <?php $vg = wv_variant_vergelijk(); if ($vg['AI']['verstuurd'] + $vg['Website']['verstuurd']): ?>
      <div class="ab" style="margin-top:1rem">
      <?php foreach ([['AI', 'Website'], ['Vraag', 'Laten zien']] as $vp): ?>
        <p style="margin:.35rem 0"><?php foreach ($vp as $vi => $vn): ?><?= $vi ? ' tegenover ' : '' ?><b><?= wv_e($vn) ?></b> <span class="num"><?= (int)$vg[$vn]['antwoord'] ?></span> van <span class="num"><?= (int)$vg[$vn]['verstuurd'] ?></span><?php endforeach; ?> <span class="klein">antwoorden</span></p>
      <?php endforeach; ?>
      </div><?php endif; ?>
      <?php endif; ?>
    </section>
<?php if (($_GET['t'] ?? '') === 'draaiboek'): ?>
    <section class="paneel w12" id="draaiboek">
      <div class="pkp"><h2>Draaiboek eerste mail</h2><a href="./?p=agent">Sluiten</a></div>
      <pre class="draai"><?= wv_e((string)(require __DIR__ . '/draaiboek.php')) ?></pre>
    </section>
<?php endif; ?>

    <section class="paneel w7">
      <div class="pkp"><h2>Activiteit</h2><span class="klein"><?= count($log) ?> acties</span></div>
      <?php if (!$log): ?><p class="leeg">Nog geen activiteit. Na de eerstvolgende ronde zie je hier precies wat de hunter deed: welke bedrijven hij vond, wie hij mailde en wie reageerde.</p><?php endif; ?>
      <div class="tijdlijn">
      <?php $vorige = ''; foreach (array_slice($log, 0, 40) as $l): $dk = $dagKop((int)$l['t']); if ($dk !== $vorige): $vorige = $dk; ?><h3><?= wv_e($dk) ?></h3><?php endif; ?>
        <<?= $l['id'] ? 'a href="./?p=prospects#' . wv_e($l['id']) . '"' : 'div' ?> class="tl-i"><span class="tl-d" style="--k:<?= $kleur[$l['soort']] ?? 'var(--dim)' ?>"></span>
          <span class="tl-t"><span class="tl-s" style="color:<?= $kleur[$l['soort']] ?? 'var(--dim)' ?>"><?= wv_e(WV_AGENT_SOORT[$l['soort']] ?? '') ?></span><?= $l['bedrijf'] ? '<b>' . wv_e($l['bedrijf']) . '</b> ' : '' ?><span class="klein"><?= wv_e($l['tekst']) ?></span></span>
          <time class="klein num"><?= date('H:i', (int)$l['t']) ?></time></<?= $l['id'] ? 'a' : 'div' ?>>
      <?php endforeach; ?>
      </div>
    </section>

    <section class="paneel w5">
      <div class="pkp"><h2>Integraties</h2></div>
      <ul class="integ">
        <li><span class="ig" style="--k:var(--fout)">M</span><span><b>Gmail</b><span class="klein">Verstuurt als info@wenvwebsites.nl via wenvwebsites@gmail.com</span></span><span class="pil <?= $laatsteMail > $nu - 7 * 86400 ? 'ok' : '' ?>"><i></i><?= $laatsteMail ? wv_e($wanneer($laatsteMail)) : 'Ingesteld' ?></span></li>
        <li><span class="ig" style="--k:var(--acc)">W&amp;V</span><span><b>Beheerportaal</b><span class="klein">Meldt bedrijven, berichten en status hier</span></span><span class="pil <?= $actief ? 'ok' : '' ?>"><i></i><?= $laatst ? wv_e($wanneer($laatst)) : 'Wacht' ?></span></li>
        <li><span class="ig" style="--k:var(--paars)">2</span><span><b>Tweede lezer</b><span class="klein">Een aparte agent loopt elke mail na voor hij weggaat</span></span><span class="pil"><i></i>Ingesteld</span></li>
        <li><span class="ig" style="--k:var(--blauw)">Z</span><span><b>Zoeken op het web</b><span class="klein">Vindt bedrijven en bekijkt hun huidige website</span></span><span class="pil"><i></i>Ingesteld</span></li>
        <li><span class="ig" style="--k:var(--mint)"><?= ico('clock') ?></span><span><b>Planning</b><span class="klein">Elke werkdag om 07:40 en 13:12, in de cloud</span></span><span class="pil ok"><i></i>Aan</span></li>
      </ul>
      <h2 style="margin:1.4rem 0 .7rem">Spelregels</h2>
      <ul class="regels">
        <li>Mailt alleen algemene adressen zoals info@, nooit privéadressen.</li>
        <li>Bedrijven met "Geen interesse" worden nooit opnieuw benaderd.</li>
        <li>Elke mail komt uit het draaiboek, met de naam en het vak van het bedrijf erin. Niets verzonnen: geen nepreviews of beloftes.</li>
        <li>Geen reactie na <?= WV_OPVOLG_DAGEN ?> dagen? Dan komt het bedrijf op jullie bellijst.</li>
      </ul>
    </section>

    <section class="paneel w7">
      <div class="pkp"><h2>Verstuurde berichten</h2><span class="klein"><?= count($berichten) ?></span></div>
      <?php if (!$berichten): ?><p class="leeg">Nog geen berichten opgeslagen. Vanaf de volgende ronde bewaart de hunter hier elke mail die hij verstuurt.</p><?php endif; ?>
      <div class="mails">
      <?php foreach (array_slice($berichten, 0, 12) as $b): ?>
        <details class="mail"><summary><span class="mav"><?= wv_e(mb_strtoupper(mb_substr($b['bedrijf'], 0, 1))) ?></span><span class="mt"><b><?= wv_e($b['bedrijf']) ?></b><span class="klein"><?= wv_e($b['onderwerp'] ?: 'Geen onderwerp') ?></span></span><time class="klein"><?= wv_e($wanneer((int)$b['t'])) ?></time></summary>
          <div class="mail-b"><p class="klein" style="margin:0 0 .5rem">Aan: <?= wv_e($b['aan'] ?: 'onbekend') ?> · Van: info@wenvwebsites.nl</p><div class="bubbel"><?= nl2br(wv_e($b['tekst'])) ?></div>
          <a class="klein" href="./?p=prospects#<?= wv_e($b['pid']) ?>">Naar prospect →</a></div></details>
      <?php endforeach; ?>
      </div>
    </section>

    <section class="paneel w5">
      <div class="pkp"><h2>Laatste rondes</h2></div>
      <?php if (!$rondes): ?><p class="leeg">Nog geen rondes gemeld.</p><?php endif; ?>
      <ul class="rondes">
      <?php foreach (array_slice($rondes, 0, 6) as $r): ?>
        <li><div class="rk"><b><?= wv_e(ucfirst($wanneer((int)$r['t']))) ?></b><span class="num klein"><?= $r['bekeken'] ? $r['bekeken'] . ' bekeken · ' : '' ?><?= $r['gevonden'] ?> gevonden · <?= $r['gemaild'] ?> gemaild</span></div>
          <?php if ($r['gezocht']): ?><span class="klein">Gezocht: <?= wv_e($r['gezocht']) ?></span><?php endif; ?><?php if ($r['notitie']): ?><span class="klein"><?= wv_e($r['notitie']) ?></span><?php endif; ?></li>
      <?php endforeach; ?>
      </ul>
    </section>

    <section class="paneel w12">
      <div class="pkp"><h2>Bedrijven en contactpersonen</h2><input type="search" class="zoek" data-zoek placeholder="Zoek bedrijf, plaats of persoon" aria-label="Zoeken"></div>
      <div class="filters" data-filter><?php foreach (['' => 'Alle', 'gemaild' => 'Gemaild', 'bellen' => 'Bellen', 'geantwoord' => 'Antwoord', 'gesprek' => 'In gesprek', 'klant' => 'Klant', 'geen' => 'Geen interesse'] as $k => $n): ?><a href="#" data-st="<?= $k ?>" class="<?= $k === '' ? 'on' : '' ?>"><?= $n ?></a><?php endforeach; ?></div>
      <?php if (!$pros): ?><p class="leeg">Nog geen bedrijven.</p><?php endif; ?>
      <div class="bedr-kop"><span>Bedrijf</span><span>Contactpersoon</span><span>Contact</span><span>Status</span></div>
      <div class="bedrijven">
      <?php foreach ($pros as $p): $laatsteActie = max((int)$p['tijd'], (int)($p['bijgewerkt'] ?? 0), (int)($p['gemaild'] ?? 0)); ?>
        <details class="bedr" data-st="<?= wv_e($p['status']) ?>">
          <summary>
            <span class="b1"><span class="mav"><?= wv_e(mb_strtoupper(mb_substr($p['bedrijf'], 0, 1))) ?></span><span><b><?= wv_e($p['bedrijf']) ?></b><span class="klein"><?= wv_e(trim(($p['plaats'] ?? '') . ' · ' . ($p['branche'] ?? ''), ' ·')) ?><?php $aw = wv_prospect_wie($p); if ($aw): ?> · <span class="wie wie-<?= $aw ?>"><?= WV_TEAM[$aw][0] ?></span><?php endif; ?></span></span></span>
            <span class="b2<?= empty($p['contact']) ? ' lg' : '' ?>"><?= !empty($p['contact']) ? wv_e($p['contact']) . (!empty($p['rol']) ? '<span class="klein">' . wv_e($p['rol']) . '</span>' : '') : '<span class="klein">Onbekend</span>' ?></span>
            <span class="b3 klein<?= !$p['mail'] && empty($p['telefoon']) ? ' lg' : '' ?>"><?= $p['mail'] ? wv_e($p['mail']) : '' ?><?= !empty($p['telefoon']) ? '<span>' . wv_e($p['telefoon']) . '</span>' : '' ?><?= !$p['mail'] && empty($p['telefoon']) ? '–' : '' ?></span>
            <span class="b4"><span class="tag <?= $stKleur[$p['status']] ?? '' ?>"><?= wv_e(WV_PROS_STATUS[$p['status']] ?? $p['status']) ?></span><span class="klein"><?= wv_e(wv_g_dag(date('Y-m-d', $laatsteActie))) ?></span></span>
          </summary>
          <div class="bedr-b">
            <div class="bb-info">
              <?php if (!empty($p['reden'])): ?><p><span class="klein">Waarom gekozen</span><br><?= wv_e($p['reden']) ?></p><?php endif; ?>
              <p><span class="klein">Website</span><br><?= $p['url'] ? '<a href="' . wv_e($p['url']) . '" target="_blank" rel="noopener">' . wv_e(preg_replace('#^https?://#', '', $p['url'])) . ' ↗</a>' : 'Geen website' ?></p>
              <p><span class="klein">Gevonden</span><br><?= wv_e(wv_g_dag(date('Y-m-d', (int)$p['tijd']))) ?> · <?= ($p['bron'] ?? '') === 'hunter' ? 'door de hunter' : 'handmatig door ' . wv_e($p['bron'] ?? '') ?></p>
              <?php if (!empty($p['notitie'])): ?><p><span class="klein">Notitie</span><br><?= nl2br(wv_e($p['notitie'])) ?></p><?php endif; ?>
              <div class="kaartrij"><a class="btn ghost" href="./?p=prospects#<?= wv_e($p['id']) ?>">Bewerken</a><a class="mini" href="<?= wv_e(wv_maps_url($p)) ?>" target="_blank" rel="noopener"><?= ico('pin') ?>Maps</a><?php if ($aw): ?><a class="mini" href="<?= wv_e(wv_route_url($p, $aw)) ?>" target="_blank" rel="noopener"><?= ico('route') ?>Route</a><?php endif; ?></div>
            </div>
            <div><?php if (!empty($p['berichten'])): foreach (array_reverse($p['berichten']) as $b): ?>
              <p class="klein" style="margin:0 0 .35rem"><b><?= wv_e($b['onderwerp'] ?: 'Bericht') ?></b> · <?= wv_e($wanneer((int)$b['t'])) ?></p><div class="bubbel"><?= nl2br(wv_e($b['tekst'])) ?></div>
            <?php endforeach; else: ?><p class="leeg">Geen opgeslagen bericht.</p><?php endif; ?></div>
          </div>
        </details>
      <?php endforeach; ?>
      </div>
    </section>
  </div>

<?php elseif ($pagina === 'groei'):
  $tab = in_array($_GET['t'] ?? '', ['vindbaarheid', 'advertenties', 'koppelingen'], true) ? $_GET['t'] : 'vindbaarheid';
  $g = $groeiPost ?? wv_groei();
  $site = 'https://' . preg_replace('/[^a-z0-9.:\-]/i', '', $_SERVER['HTTP_HOST'] ?? 'wenvwebsites.nl');
  $gscOk = $g['gsc'] !== '' && is_file(dirname(__DIR__) . '/' . $g['gsc']);
  $nSoc = count(array_filter($g['social'] ?? []));
  $tags = $g['ads'] || $g['ga'] || $g['pixel'];
  $camp = array_filter(wv_stats_samen(wv_stats_dagen(30))['bron'], fn($k) => str_starts_with((string)$k, 'campagne:'), ARRAY_FILTER_USE_KEY);
  $status = [
    ['Search Console', $gscOk ? 'Gekoppeld' : ($g['gsc'] ? 'Bestand ontbreekt' : 'Niet gekoppeld'), $gscOk],
    ['Google Ads', $g['ads'] ? ($g['ads_lead'] ? 'Meet aanvragen' : 'ID staat, label ontbreekt') : 'Niet gekoppeld', $g['ads'] && $g['ads_lead']],
    ['Meta-pixel', $g['pixel'] ? 'Actief' : 'Niet gekoppeld', (bool)$g['pixel']],
    ['Socials', $nSoc . ' van ' . count(WV_SOCIALS), $nSoc > 0],
    ['Cookiemelding', $tags ? 'Aan' : 'Niet nodig', $tags],
  ];
?>

  <div class="pkop"><div><p class="oog">Groei</p><h1><?= ['vindbaarheid' => 'Vindbaarheid', 'advertenties' => 'Advertenties', 'koppelingen' => 'Koppelingen'][$tab] ?></h1></div>
    <nav class="seg" aria-label="Onderdelen"><?php foreach (['vindbaarheid' => 'Vindbaarheid', 'advertenties' => 'Advertenties', 'koppelingen' => 'Koppelingen'] as $k => $n): ?><a href="./?p=groei&amp;t=<?= $k ?>" class="<?= $tab === $k ? 'on' : '' ?>"><?= $n ?></a><?php endforeach; ?></nav></div>
  <div class="raster" style="margin-bottom:1rem">
    <section class="paneel w12"><ul class="statusrij"><?php foreach ($status as [$n, $t, $ok]): ?><li><span class="pil <?= $ok ? 'ok' : '' ?>"><i></i><?= wv_e($t) ?></span><b><?= wv_e($n) ?></b></li><?php endforeach; ?></ul></section>
  </div>
<?php if ($tab === 'vindbaarheid'): $checks = wv_seo_checks(); $score = wv_seo_score($checks); $okN = count(array_filter($checks, fn($c) => $c[1] === 'ok')); $todo = array_values(array_filter($checks, fn($c) => $c[1] !== 'ok')); ?>
  <div class="raster">
    <section class="paneel w5 scorekaart">
      <div class="ring" style="--p:<?= $score ?>"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="ring-bg"/><circle cx="60" cy="60" r="52" class="ring-v" pathLength="100" stroke-dasharray="<?= $score ?> 100"/></svg><div><b class="num"><?= $score ?></b><span>van 100</span></div></div>
      <div><h2>Vindbaarheidsscore</h2><p class="klein" style="margin:.4rem 0 0"><?= $okN ?> van de <?= count($checks) ?> onderdelen zijn in orde. De score kijkt naar de site zelf en naar jullie koppelingen met Google.</p></div>
    </section>
    <section class="paneel w7">
      <div class="pkp"><h2>Eerst doen</h2></div>
      <?php if (!$todo): ?><p class="leeg">Alles is in orde.</p><?php endif; ?>
      <ol class="eerst"><?php foreach (array_slice($todo, 0, 3) as $c): ?><li><b><?= wv_e($c[0]) ?></b><span class="klein"><?= wv_e($c[2]) ?></span><?php if ($c[3]): ?><a class="mini" href="./?p=<?= wv_e($c[3]) ?>">Regelen <?= ico('pijl') ?></a><?php endif; ?></li><?php endforeach; ?></ol>
    </section>
    <section class="paneel w12">
      <div class="pkp"><h2>Alle onderdelen</h2><span class="klein">Live gecontroleerd op wenvwebsites.nl</span></div>
      <ul class="checks"><?php foreach ($checks as $c): ?><li class="ck-<?= $c[1] ?>"><span class="ckicoon" aria-hidden="true"><?= $c[1] === 'ok' ? '✓' : ($c[1] === 'let' ? '!' : '×') ?></span><span><b><?= wv_e($c[0]) ?></b><span class="klein"><?= wv_e($c[2]) ?></span></span><?php if ($c[3]): ?><a class="mini" href="./?p=<?= wv_e($c[3]) ?>">Regelen</a><?php endif; ?></li><?php endforeach; ?></ul>
    </section>
    <section class="paneel w6">
      <div class="pkp"><h2>Zoekwoorden om op te winnen</h2></div>
      <p class="klein" style="margin-top:0">Lokale zoekopdrachten met koopintentie. Zodra Search Console gekoppeld is, zie je hier waarop jullie al verschijnen.</p>
      <div class="woorden"><?php foreach (['website laten maken dongen', 'webdesigner dongen', 'website laten maken oosterhout', 'webdesign tilburg', 'website laten maken vinkeveen', 'webdesigner mijdrecht', 'website laten maken uithoorn', 'website op maat de ronde venen', 'nieuwe website zzp', 'website laten maken goedkoop'] as $w): ?><span><?= wv_e($w) ?></span><?php endforeach; ?></div>
    </section>
    <section class="paneel w6 claude-kaart">
      <div class="pkp"><h2>Laat Claude het uitvoeren</h2></div>
      <p class="klein" style="margin-top:0">Koppel in Claude een marketingkoppeling (bijvoorbeeld Windsor.ai of Adspirer) met jullie Google-account. Dan haalt Claude de echte zoekdata uit Search Console, zet hij campagnes in Google Ads live en houdt hij dit overzicht bij. Jullie geven één keer toestemming; wachtwoorden blijven bij Google.</p>
      <ul class="regels"><li>Search Console: waarop jullie gevonden worden en op welke positie.</li><li>Google Ads: campagnes uit de studio live zetten en bijsturen.</li><li>Bedrijfsprofiel: openingstijden, foto's en berichten bijhouden.</li></ul>
    </section>
  </div>
<?php elseif ($tab === 'advertenties'):
  $camps = wv_campagnes(); $r = isset(WV_ADS_REGIO[$_GET['r'] ?? '']) ? $_GET['r'] : 'alex'; $cp = $campPost ?? $camps[$r];
  $url = $site . '/?bron=google-ads-' . ($r === 'andy' ? 'vinkeveen' : 'dongen');
?>
  <div class="filters"><?php foreach (WV_ADS_REGIO as $k => [$n]): ?><a href="./?p=groei&amp;t=advertenties&amp;r=<?= $k ?>" class="<?= $r === $k ? 'on' : '' ?>"><?= WV_TEAM[$k][0] ?> · <?= $n ?> <span><?= wv_e(['concept' => 'concept', 'klaar' => 'klaar', 'live' => 'live', 'pauze' => 'gepauzeerd'][$camps[$k]['status']] ?? '') ?></span></a><?php endforeach; ?></div>
  <form method="post" class="studio">
    <?= wv_csrf_veld() ?><input type="hidden" name="actie" value="campagne"><input type="hidden" name="r" value="<?= $r ?>">
    <div class="studio-l">
      <section class="paneel">
        <div class="pkp"><h2>Campagne</h2><select name="status" class="klein-sel"><?php foreach (['concept' => 'Concept', 'klaar' => 'Klaar om live te zetten', 'live' => 'Live', 'pauze' => 'Gepauzeerd'] as $k => $n): ?><option value="<?= $k ?>" <?= $cp['status'] === $k ? 'selected' : '' ?>><?= $n ?></option><?php endforeach; ?></select></div>
        <div class="twee"><label class="vlab">Naam<input type="text" name="naam" value="<?= wv_e($cp['naam']) ?>"></label>
          <label class="vlab">Dagbudget<span class="budget"><input type="range" min="3" max="50" step="1" name="budget" value="<?= (int)$cp['budget'] ?>" data-budget><b class="num" data-budget-uit>€ <?= (int)$cp['budget'] ?></b></span></label></div>
        <p class="klein" style="margin:.4rem 0 0">Regio: <?= wv_e(WV_ADS_REGIO[$r][1]) ?> (straal rond de plaatsen). Ongeveer € <span data-budget-maand><?= (int)$cp['budget'] * 30 ?></span> per maand als het budget elke dag op gaat.</p>
      </section>
      <section class="paneel">
        <div class="pkp"><h2>Koppen</h2><span class="klein">tot 15 · max. 30 tekens</span></div>
        <textarea name="koppen" rows="9" data-max="30" data-tel="15" spellcheck="true"><?= wv_e(implode("\n", $cp['koppen'])) ?></textarea><ul class="tellers" aria-live="polite"></ul>
      </section>
      <section class="paneel">
        <div class="pkp"><h2>Beschrijvingen</h2><span class="klein">tot 4 · max. 90 tekens</span></div>
        <textarea name="teksten" rows="4" data-max="90" data-tel="4"><?= wv_e(implode("\n", $cp['teksten'])) ?></textarea><ul class="tellers" aria-live="polite"></ul>
      </section>
      <section class="paneel">
        <div class="pkp"><h2>Zoekwoorden</h2><span class="klein" data-aantal-zw></span></div>
        <div class="twee"><label class="vlab">Wel tonen bij<textarea name="zoekwoorden" rows="8" data-zw><?= wv_e(implode("\n", $cp['zoekwoorden'])) ?></textarea></label>
          <label class="vlab">Nooit tonen bij<textarea name="uitsluiten" rows="8"><?= wv_e(implode("\n", $cp['uitsluiten'])) ?></textarea></label></div>
      </section>
      <section class="paneel">
        <div class="pkp"><h2>Meta · Facebook en Instagram</h2></div>
        <label class="vlab">Kop<input type="text" name="meta_kop" value="<?= wv_e($cp['meta_kop']) ?>" maxlength="60" data-meta-kop></label>
        <label class="vlab">Tekst<textarea name="meta_tekst" rows="5" data-meta-tekst><?= wv_e($cp['meta_tekst']) ?></textarea></label>
      </section>
      <div class="opsl"><span class="klein">Live zetten doet Claude via de koppeling, of jullie zelf met de knop Kopiëren.</span><button type="submit">Opslaan</button></div>
    </div>
    <aside class="studio-r">
      <section class="paneel">
        <div class="pkp"><h2>Voorbeeld in Google</h2><button type="button" class="link klein" data-variant>Andere variant ↻</button></div>
        <div class="gad"><span class="gad-s">Gesponsord</span><div class="gad-u"><span class="gad-f">W</span><span><b>W&amp;V Websites</b><small><?= wv_e(preg_replace('#^https?://#', '', $site)) ?></small></span></div><p class="gad-k" data-gad-k></p><p class="gad-t" data-gad-t></p></div>
      </section>
      <section class="paneel">
        <div class="pkp"><h2>Voorbeeld op Instagram</h2></div>
        <div class="mad"><div class="mad-h"><span class="gad-f">W</span><span><b>wenvwebsites</b><small>Gesponsord</small></span></div><p class="mad-t" data-mad-t></p><img src="../og.jpg" alt=""><div class="mad-f"><span><small><?= wv_e(preg_replace('#^https?://#', '', $site)) ?></small><b data-mad-k></b></span><span class="mad-b">Meer info</span></div></div>
      </section>
      <section class="paneel">
        <div class="pkp"><h2>Overzetten</h2></div>
        <p class="klein" style="margin-top:0">Landingslink (meet automatisch onder Cijfers → Herkomst):</p>
        <div class="linkuit"><code data-kopie-bron><?= wv_e($url) ?></code></div>
        <div class="kaartrij" style="margin-top:.8rem"><button type="button" class="ghost" data-kopie="ads">Kopieer advertentie</button><button type="button" class="ghost" data-kopie="zw">Kopieer zoekwoorden</button></div>
      </section>
    </aside>
  </form>
<?php else: ?>
  <form method="post" id="gf" class="raster">
    <?= wv_csrf_veld() ?><input type="hidden" name="actie" value="groei">
    <section class="paneel w6 stap">
      <div class="pkp"><h2>Google Search Console</h2><span class="tag">gratis</span></div>
      <p class="klein">Laat Google weten dat de site van jullie is. Dan zie je waarop mensen zoeken voordat ze jullie vinden.</p>
      <ol class="stappen"><li>Ga naar <a href="https://search.google.com/search-console" target="_blank" rel="noopener">search.google.com/search-console</a> en kies <b>Property toevoegen → URL-voorvoegsel</b>: <code><?= wv_e($site) ?>/</code></li>
        <li>Kies bij verificatie <b>HTML-bestand</b> en kopieer alleen de bestandsnaam (google…html).</li>
        <li>Plak die hieronder en sla op. Klik daarna in Google op <b>Verifiëren</b>.</li>
        <li>Voeg onder Sitemaps toe: <code>sitemap.xml</code></li></ol>
      <label class="vlab">Bestandsnaam<input type="text" name="g[gsc]" value="<?= wv_e($g['gsc']) ?>" placeholder="google1a2b3c4d5e6f7a8b.html" autocapitalize="none" spellcheck="false"></label>
      <?php if ($gscOk): ?><p class="klein ok-t">Staat online: <a href="<?= wv_e($site . '/' . $g['gsc']) ?>" target="_blank" rel="noopener"><?= wv_e($g['gsc']) ?></a></p><?php endif; ?>
    </section>
    <section class="paneel w6 stap">
      <div class="pkp"><h2>Google Ads</h2><span class="tag">conversies</span></div>
      <p class="klein">Zo weet Google welke advertentie een aanvraag oplevert, en kan het daarop sturen.</p>
      <ol class="stappen"><li>In Google Ads: <b>Doelen → Conversies → Nieuwe conversieactie → Website</b>, handmatig instellen.</li>
        <li>Maak er twee: <b>Aanvraag</b> (categorie Lead indienen) en <b>Contact</b> (WhatsApp, bellen of mailen).</li>
        <li>Kies <b>Google-tag zelf installeren</b>. Neem uit het voorbeeld de ID (AW-…) en per actie het label over (het stuk na de schuine streep).</li></ol>
      <div class="twee"><label class="vlab">Google Ads-ID<input type="text" name="g[ads]" value="<?= wv_e($g['ads']) ?>" placeholder="AW-123456789" autocapitalize="characters" spellcheck="false"></label><span></span>
      <label class="vlab">Label: aanvraag<input type="text" name="g[ads_lead]" value="<?= wv_e($g['ads_lead']) ?>" placeholder="AbCdEfGhIjK" spellcheck="false"></label>
      <label class="vlab">Label: contact<input type="text" name="g[ads_contact]" value="<?= wv_e($g['ads_contact']) ?>" placeholder="LmNoPqRsTuV" spellcheck="false"></label></div>
    </section>
    <section class="paneel w6 stap">
      <div class="pkp"><h2>Meta · Facebook en Instagram</h2><span class="tag">advertenties</span></div>
      <p class="klein">Meet welke advertenties op Facebook en Instagram tot een aanvraag of contact leiden.</p>
      <ol class="stappen"><li>In <a href="https://business.facebook.com/events_manager" target="_blank" rel="noopener">Meta Events Manager</a>: <b>Gegevensbronnen koppelen → Web → Meta-pixel</b>.</li>
        <li>Kies <b>Code handmatig installeren</b> en kopieer alleen de pixel-ID (alleen cijfers).</li></ol>
      <label class="vlab">Pixel-ID<input type="text" name="g[pixel]" value="<?= wv_e($g['pixel']) ?>" placeholder="123456789012345" inputmode="numeric"></label>
    </section>
    <section class="paneel w6 stap">
      <div class="pkp"><h2>Google Analytics 4</h2><span class="tag">optioneel</span></div>
      <p class="klein">Niet nodig voor de cijfers in dit portaal. Wel handig als je in Google Ads doelgroepen wilt maken van bezoekers.</p>
      <ol class="stappen"><li>In Analytics: <b>Beheer → Gegevensstreams → Web</b>, en kopieer de meet-ID.</li></ol>
      <label class="vlab">Meet-ID<input type="text" name="g[ga]" value="<?= wv_e($g['ga']) ?>" placeholder="G-ABC123XYZ" autocapitalize="characters" spellcheck="false"></label>
    </section>
    <section class="paneel w12">
      <div class="pkp"><h2>Socials</h2><span class="klein">Verschijnen onderaan de site en helpen Google jullie profielen te koppelen</span></div>
      <div class="socvelden"><?php foreach (WV_SOCIALS as $k => [$n]): ?><label class="vlab"><?= wv_e($n) ?><input type="text" inputmode="url" name="g[social][<?= $k ?>]" value="<?= wv_e($g['social'][$k] ?? '') ?>" placeholder="https://<?= $k === 'google' ? 'g.page/...' : explode('|', WV_SOCIALS[$k][1])[0] . '/wenvwebsites' ?>" autocapitalize="none"></label><?php endforeach; ?></div>
      <p class="klein" style="margin:.8rem 0 0">Persoonlijke LinkedIn-profielen komen bewust niet op de site.</p>
    </section>
    <div class="w12 opsl"><span class="klein"><?= $tags ? 'Bezoekers zien een cookiemelding; advertentiecodes laden pas na "Akkoord".' : 'Zodra je een advertentiecode invult, verschijnt er vanzelf een nette cookiemelding.' ?></span><button type="submit">Opslaan</button></div>
  </form>
  <div class="raster" style="margin-top:1rem">
    <section class="paneel w7">
      <div class="pkp"><h2>Campagnelinks</h2><a href="./?p=statistieken">Cijfers <?= ico('pijl') ?></a></div>
      <p class="klein" style="margin-top:0">Gebruik per advertentie, post of flyer een eigen link. Onder Cijfers → Herkomst zie je dan precies wat elke link oplevert.</p>
      <div class="bouwer">
        <div class="filters" data-bron><?php foreach (['google-ads' => 'Google Ads', 'meta-ads' => 'Meta-advertentie', 'instagram-bio' => 'Instagram-bio', 'facebook-post' => 'Facebook-post', 'tiktok' => 'TikTok', 'flyer' => 'Flyer', 'visitekaartje' => 'Visitekaartje', 'mail-handtekening' => 'Mailhandtekening'] as $k => $n): ?><a href="#" data-k="<?= $k ?>"><?= $n ?></a><?php endforeach; ?></div>
        <label class="vlab">Eigen naam<input type="text" id="bronnaam" placeholder="bijv. flyer-dongen" autocapitalize="none" spellcheck="false" maxlength="40"></label>
        <div class="linkuit"><code id="bronlink"><?= wv_e($site) ?>/?bron=…</code><button type="button" class="ghost" id="kopieer">Kopiëren</button></div>
      </div>
    </section>
    <section class="paneel w5">
      <div class="pkp"><h2>Campagnes · 30 dagen</h2></div>
      <?= $camp ? wv_g_balken(array_combine(array_map(fn($k) => substr((string)$k, 10), array_keys($camp)), array_values($camp)), 8) : '<p class="leeg">Nog geen bezoek via campagnelinks.</p>' ?>
    </section>
  </div>

<?php endif; ?>

<?php elseif ($pagina === 'teksten'): $post = $teruggezet ?? null; ?>
  <h1>Teksten</h1>
  <p class="sub">Pas de teksten van de site aan, in het Nederlands en het Engels. Klik op Opslaan en de site toont het meteen. Elke opgeslagen versie blijft bewaard onder Versies.
  Laatst opgeslagen: <?= wv_e(datum((int)($inhoud['_t'] ?? 0))) ?><?= isset($inhoud['_wie']) ? ' door ' . wv_e($inhoud['_wie']) : ' (oorspronkelijke teksten)' ?>.</p>
  <div class="lay">
    <nav class="side" aria-label="Onderdelen"><?php foreach ($groepen as $g): ?><a href="#g-<?= $g['id'] ?>"><?= wv_e($g['titel']) ?></a><?php endforeach; ?></nav>
    <form method="post" id="tf">
      <?= wv_csrf_veld() ?><input type="hidden" name="actie" value="opslaan"><input type="hidden" name="basis" value="<?= wv_e($inhoud['_v'] ?? 'start') ?>">
      <?php foreach ($groepen as $i => $g): ?>
      <details class="grp" id="g-<?= $g['id'] ?>" <?= $i === 0 ? 'open' : '' ?>>
        <summary><h2><?= wv_e($g['titel']) ?></h2></summary>
        <?php foreach ($g['velden'] as $v): ?>
        <div class="rij"><b><?= wv_e($v['label']) ?></b><div class="twee"><?= veld('nl', $v, $inhoud, $post) ?><?= empty($v['nl']) ? veld('en', $v, $inhoud, $post) : '<span class="klein">Geldt voor beide talen.</span>' ?></div></div>
        <?php endforeach; ?>
        <?php if (!empty($g['reviews'])):
          if ($post && isset($post['rev']['naam']) && is_array($post['rev']['naam'])) {
              $rvr = [];
              foreach ($post['rev']['naam'] as $k => $_) $rvr[] = [(string)($post['rev']['naam'][$k] ?? ''), (string)($post['rev']['datum'][$k] ?? ''), (string)($post['rev']['ster'][$k] ?? '5'), (string)($post['rev']['tekst'][$k] ?? '')];
          } else $rvr = $inhoud['nl']['reviews'] ?? [];
          $rvr[] = ['', '', '5', '']; ?>
        <div class="rij"><b>Reviews</b><p class="klein" style="margin:0">Neem alleen echte reviews over, precies zoals ze op Google staan, met toestemming. Ze gelden voor beide talen. Een lege rij wordt niet opgeslagen. Het gemiddelde en het aantal rekent de site zelf uit.</p></div>
        <div id="revs">
          <?php foreach ($rvr as $r): ?>
          <div class="faqr rvr">
            <div class="kop"><b>Review</b><div><button type="button" class="ghost" data-zet="op" aria-label="Omhoog">↑</button><button type="button" class="ghost" data-zet="neer" aria-label="Omlaag">↓</button><button type="button" class="ghost" data-zet="weg">Verwijderen</button></div></div>
            <div class="twee"><label class="tl"><span>Naam</span><input type="text" name="rev[naam][]" value="<?= wv_e($r[0]) ?>" maxlength="60" placeholder="Voornaam Achternaam"></label><label class="tl"><span>Datum</span><input type="text" name="rev[datum][]" value="<?= wv_e($r[1]) ?>" maxlength="30" placeholder="bijv. december 2026"></label></div>
            <div class="twee" style="margin-top:.6rem"><label class="tl"><span>Sterren</span><select name="rev[ster][]"><?php for ($n = 5; $n >= 1; $n--): ?><option value="<?= $n ?>" <?= (int)$r[2] === $n ? 'selected' : '' ?>><?= str_repeat('★', $n) ?></option><?php endfor; ?></select></label><span></span></div>
            <label class="tl" style="margin-top:.6rem"><span>Tekst</span><textarea name="rev[tekst][]" rows="3" maxlength="1200"><?= wv_e($r[3]) ?></textarea></label>
          </div>
          <?php endforeach; ?>
        </div>
        <button type="button" class="ghost add" id="revplus">Review toevoegen</button>
        <?php endif; ?>
        <?php if (!empty($g['faq'])):
          if ($post && isset($post['faq']['nlv']) && is_array($post['faq']['nlv'])) {
              $rijen = [];
              foreach ($post['faq']['nlv'] as $k => $_) $rijen[] = [(string)($post['faq']['nlv'][$k] ?? ''), (string)($post['faq']['nla'][$k] ?? ''), (string)($post['faq']['env'][$k] ?? ''), (string)($post['faq']['ena'][$k] ?? '')];
          } else {
              $rijen = [];
              foreach ($inhoud['nl']['faq'] as $k => $f) $rijen[] = [$f[0], $f[1], $inhoud['en']['faq'][$k][0] ?? '', $inhoud['en']['faq'][$k][1] ?? ''];
          } ?>
        <div id="faqs">
          <?php foreach ($rijen as $r): ?>
          <div class="faqr">
            <div class="kop"><b>Vraag</b><div><button type="button" class="ghost" data-zet="op" aria-label="Omhoog">↑</button><button type="button" class="ghost" data-zet="neer" aria-label="Omlaag">↓</button><button type="button" class="ghost" data-zet="weg">Verwijderen</button></div></div>
            <div class="twee"><label class="tl"><span>NL</span><input type="text" name="faq[nlv][]" value="<?= wv_e($r[0]) ?>" placeholder="Vraag" maxlength="<?= WV_MAX_TEKST ?>"></label><label class="tl"><span>EN</span><input type="text" name="faq[env][]" value="<?= wv_e($r[2]) ?>" placeholder="Question" maxlength="<?= WV_MAX_TEKST ?>"></label></div>
            <div class="twee"><label class="tl"><span></span><textarea name="faq[nla][]" rows="3" placeholder="Antwoord" maxlength="<?= WV_MAX_TEKST ?>"><?= wv_e($r[1]) ?></textarea></label><label class="tl"><span></span><textarea name="faq[ena][]" rows="3" placeholder="Answer" maxlength="<?= WV_MAX_TEKST ?>"><?= wv_e($r[3]) ?></textarea></label></div>
          </div>
          <?php endforeach; ?>
        </div>
        <button type="button" class="ghost add" id="faqplus">Vraag toevoegen</button>
        <?php endif; ?>
      </details>
      <?php endforeach; ?>
    </form>
  </div>
  <div class="balk"><div class="balk-in"><span class="st" id="st">Geen wijzigingen.</span><button type="submit" form="tf">Opslaan</button></div></div>


<?php elseif ($pagina === 'versies'): $versies = wv_versies(); $log = array_slice(wv_lees('logboek', []), 0, 15); ?>
  <h1>Versies</h1>
  <p class="sub">Voor elke opslag wordt de vorige versie bewaard (de laatste <?= WV_BACKUPS ?>). Zet een versie terug als er iets mis is gegaan. Ook dat terugzetten kun je weer ongedaan maken.</p>
  <div class="kol">
    <div>
      <h2 style="margin-bottom:1rem">Eerdere versies</h2>
      <div class="lijst">
        <?php if (!$versies): ?><div><span class="klein">Nog geen eerdere versies.</span></div><?php endif; ?>
        <?php foreach ($versies as $v): ?>
        <div><span><?= wv_e(datum((int)$v['t'])) ?> <span class="klein">· <?= wv_e($v['wie'] === '?' ? 'oorspronkelijk' : $v['wie']) ?></span></span>
          <form method="post" data-vraag="Deze versie terugzetten? De huidige teksten worden eerst bewaard."><?= wv_csrf_veld() ?><input type="hidden" name="actie" value="herstel"><input type="hidden" name="id" value="<?= wv_e($v['id']) ?>"><button class="ghost" type="submit">Terugzetten</button></form></div>
        <?php endforeach; ?>
        <div><span>Oorspronkelijke teksten <span class="klein">· zoals de site is opgeleverd</span></span>
          <form method="post" data-vraag="Alle teksten terugzetten naar de oorspronkelijke versie? De huidige teksten worden eerst bewaard."><?= wv_csrf_veld() ?><input type="hidden" name="actie" value="standaard"><button class="ghost" type="submit">Terugzetten</button></form></div>
      </div>
    </div>
    <div>
      <h2 style="margin-bottom:1rem">Logboek</h2>
      <div class="lijst">
        <?php foreach ($log as $l): ?><div><span><?= wv_e($l['wat']) ?></span><span class="klein"><?= wv_e($l['wie']) ?> · <?= wv_e(date('d-m H:i', (int)$l['t'])) ?></span></div><?php endforeach; ?>
      </div>
    </div>
  </div>


<?php else: ?>
  <h1>Account</h1>
  <p class="sub">Iedereen heeft een eigen account. Deel nooit je wachtwoord.</p>
  <div class="kol">
    <form method="post" class="kaart">
      <h2>Wachtwoord wijzigen</h2>
      <?= wv_csrf_veld() ?><input type="hidden" name="actie" value="wachtwoord">
      <input type="text" name="naam" value="<?= wv_e($wie) ?>" autocomplete="username" hidden>
      <label for="oud">Huidig wachtwoord</label><input type="password" id="oud" name="oud" required autocomplete="current-password">
      <label for="n1">Nieuw wachtwoord</label><input type="password" id="n1" name="w1" required minlength="10" autocomplete="new-password">
      <label for="n2">Nieuw wachtwoord nog een keer</label><input type="password" id="n2" name="w2" required minlength="10" autocomplete="new-password">
      <button type="submit">Wijzigen</button>
    </form>
    <div>
      <div class="lijst" style="margin-bottom:1.4rem">
        <?php foreach ($acc as $n => $a): ?>
        <div><span><?= wv_e($n) ?><?= $n === $wie ? ' <span class="klein">· jij</span>' : '' ?><?= !empty($a['mail']) ? ' <span class="klein">· ' . wv_e($a['mail']) . '</span>' : '' ?><?= !empty($a['tijdelijk']) ? ' <span class="tag">' . (!empty($a['verloopt']) && $a['verloopt'] < time() ? 'uitnodiging verlopen' : 'uitgenodigd') . '</span>' : '' ?></span>
          <?php if ($n !== $wie): ?><span style="display:flex;gap:.4rem"><?php if (!empty($a['tijdelijk'])): ?><form method="post" data-vraag="Nieuwe uitnodiging mailen naar <?= wv_e($a['mail'] ?? '') ?>?"><?= wv_csrf_veld() ?><input type="hidden" name="actie" value="uitnodigen"><input type="hidden" name="naam" value="<?= wv_e($n) ?>"><button class="ghost" type="submit">Opnieuw mailen</button></form><?php endif; ?><form method="post" data-vraag="Account <?= wv_e($n) ?> verwijderen?"><?= wv_csrf_veld() ?><input type="hidden" name="actie" value="verwijderen"><input type="hidden" name="naam" value="<?= wv_e($n) ?>"><button class="ghost" type="submit">Verwijderen</button></form></span><?php endif; ?></div>
        <?php endforeach; ?>
      </div>
      <form method="post" class="kaart" autocomplete="off">
        <h2>Account toevoegen</h2>
        <?= wv_csrf_veld() ?><input type="hidden" name="actie" value="toevoegen">
        <label for="an">Inlognaam</label><input type="text" id="an" name="naam" required placeholder="bijvoorbeeld alex" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="60">
        <label for="am">E-mailadres</label><input type="email" id="am" name="mail" required placeholder="naam@voorbeeld.nl" autocapitalize="none">
        <p class="hint">Het portaal maakt een tijdelijk wachtwoord en mailt een uitnodiging vanaf info@wenvwebsites.nl. Dat wachtwoord werkt <?= WV_UITNODIGING_UUR ?> uur; bij de eerste keer inloggen kiest de ander direct een eigen wachtwoord.</p>
        <button type="submit">Uitnodiging sturen</button>
      </form>
    </div>
  </div>
  <section class="paneel" id="app" style="margin-top:1.4rem;max-width:52rem">
    <div class="pkp"><h2>Beheer als app</h2><span class="pil" id="appstatus" hidden><i></i>Zo gebruik je het nu</span></div>
    <p class="klein" style="margin-top:0">Zet Beheer op het beginscherm van je telefoon of tablet. Het opent dan schermvullend, zonder adresbalk, met het W&amp;V-icoon.</p>
    <ul class="klein" style="margin:0 0 .9rem;padding-left:1.1rem;display:grid;gap:.35rem">
      <li><b>iPhone en iPad:</b> open Beheer in Safari, tik op Deel en kies "Zet op beginscherm".</li>
      <li><b>Android:</b> open Beheer in Chrome, tik op de drie puntjes en kies "App installeren" of "Toevoegen aan startscherm".</li>
      <li><b>Computer:</b> klik in Chrome of Edge op het installeer-icoon rechts in de adresbalk.</li>
    </ul>
    <button type="button" id="installeer" hidden>Installeer Beheer</button>
    <p class="klein" style="margin:.8rem 0 0">Op Android geeft lang drukken op het icoon snelkoppelingen naar Team, Bellen en Aanvragen. Na twee uur zonder gebruik log je opnieuw in.</p>
  </section>
  <?php $us = wv_update_instelling(); ?>
  <section class="paneel" id="updates" style="margin-top:1.4rem;max-width:52rem">
    <div class="pkp"><h2>Automatische updates</h2><span class="pil <?= $us['versie'] ? 'ok' : '' ?>"><i></i><?= $us['versie'] ? 'Versie ' . wv_e($us['versie']) : 'Nog niet ingesteld' ?></span></div>
    <p class="klein" style="margin-top:0">Nieuwe versies van de site en het portaal komen uit GitHub en worden vanzelf geïnstalleerd. Accounts, cijfers en prospects worden nooit aangeraakt.<?= !empty($us['bericht']) ? '<br>Laatste update: ' . wv_e($us['bericht']) . (!empty($us['geinstalleerd']) ? ' · ' . wv_e(date('d-m H:i', (int)$us['geinstalleerd'])) : '') : '' ?><?= $us['fout'] ? '<br><span style="color:var(--fout)">' . wv_e($us['fout']) . '</span>' : '' ?></p>
    <form method="post" class="twee" style="align-items:end"><?= wv_csrf_veld() ?><input type="hidden" name="actie" value="update-instellen">
      <label class="vlab">GitHub-repository<input type="text" name="repo" value="<?= wv_e($us['repo']) ?>" placeholder="gebruikersnaam/wenvwebsites" autocapitalize="none" spellcheck="false"></label>
      <label class="vlab">Tak<input type="text" name="tak" value="<?= wv_e($us['tak']) ?>"></label>
      <label class="klein" style="display:flex;gap:.5rem;align-items:center"><input type="checkbox" name="auto" value="1" <?= $us['auto'] ? 'checked' : '' ?>> Automatisch installeren</label>
      <button type="submit" class="ghost">Bewaren</button></form>
    <?php if ($us['repo']): ?><form method="post" style="margin-top:.8rem"><?= wv_csrf_veld() ?><input type="hidden" name="actie" value="update-nu"><button type="submit">Nu bijwerken</button></form><?php endif; ?>
  </section>
<?php endif; ?>
</main>
</div></div>
<nav class="mtab" aria-label="Menu"><?php foreach ($hoofd as $k => [$n, $ic, $tel]): ?><a class="<?= $pagina === $k ? 'on' : '' ?>" href="<?= $k === 'team' ? 'agents.php' : './?p=' . $k ?>"><?= ico($ic) ?><span><?= $n ?></span><?= $tel ? '<span class="tel">' . $tel . '</span>' : '' ?></a><?php endforeach; ?></nav>
<?php endif; ?>
<script nonce="<?= $nonce ?>">
(function(){
  document.querySelectorAll('[data-thema-knop]').forEach(b=>b.addEventListener('click',()=>{
    const r=document.documentElement,donker=r.dataset.thema?r.dataset.thema==='donker':matchMedia('(prefers-color-scheme: dark)').matches;
    r.dataset.thema=donker?'licht':'donker';try{localStorage.setItem('wv-thema',r.dataset.thema)}catch(e){}}));
  document.querySelectorAll('.ac').forEach(ac=>{
    let g;try{g=JSON.parse(ac.dataset.g)}catch(e){return}
    const plot=ac.querySelector('.ac-plot'),tip=ac.querySelector('.ac-tip'),lijn=ac.querySelector('.ac-lijn'),n=g.l.length;
    const dots=g.s.map(s=>{const d=document.createElement('span');d.className='ac-dot';d.style.background=s.k;d.hidden=true;plot.appendChild(d);return d});
    const zet=e=>{const r=plot.getBoundingClientRect();let i=Math.round((e.clientX-r.left)/r.width*(n-1));i=Math.max(0,Math.min(n-1,i));
      const x=i/(n-1)*r.width;lijn.style.left=x+'px';lijn.hidden=false;
      g.s.forEach((s,j)=>{dots[j].style.left=x+'px';dots[j].style.top=(1-s.w[i]/g.m)*100+'%';dots[j].hidden=false});
      tip.textContent='';const b=document.createElement('b');b.textContent=g.l[i];tip.appendChild(b);
      g.s.forEach(s=>{const r2=document.createElement('span'),k=document.createElement('i'),w=document.createElement('em');k.style.background=s.k;w.textContent=s.w[i];r2.append(k,s.n,w);tip.appendChild(r2)});
      tip.hidden=false;const tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(r.width-tw,x-tw/2))+'px'};
    const weg=()=>{tip.hidden=true;lijn.hidden=true;dots.forEach(d=>d.hidden=true)};
    plot.addEventListener('pointermove',zet);plot.addEventListener('pointerdown',zet);plot.addEventListener('pointerleave',weg);
  });
  const zoek=document.querySelector('[data-zoek]'),filt=document.querySelector('[data-filter]');let st='';
  const pas=()=>{const q=(zoek?zoek.value:'').toLowerCase().trim();document.querySelectorAll('.bedr').forEach(b=>{b.hidden=!((!st||b.dataset.st===st)&&(!q||b.textContent.toLowerCase().includes(q)))})};
  if(zoek)zoek.addEventListener('input',pas);
  if(filt)filt.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();st=a.dataset.st;filt.querySelectorAll('a').forEach(x=>x.classList.toggle('on',x===a));pas()});
  document.querySelectorAll('textarea[data-max]').forEach(t=>{const ul=t.nextElementSibling,max=+t.dataset.max,n=+t.dataset.tel;
    const tel=()=>{ul.textContent='';t.value.split('\n').filter(r=>r.trim()).forEach((r,i)=>{const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('span');a.textContent=r.trim();b.textContent=r.trim().length+'/'+max;if(r.trim().length>max||i>=n)li.className='te-lang';li.append(a,b);ul.appendChild(li)});preview()};
    t.addEventListener('input',tel);setTimeout(tel)});
  let variant=0;const lijn=n=>{const t=document.querySelector('textarea[name='+n+']');return t?t.value.split('\n').map(x=>x.trim()).filter(Boolean):[]};
  function preview(){const gk=document.querySelector('[data-gad-k]');if(!gk)return;const k=lijn('koppen'),d=lijn('teksten');
    const pick=(a,n,o)=>a.length?Array.from({length:Math.min(n,a.length)},(_,i)=>a[(i+o)%a.length]):[];
    gk.textContent=pick(k,3,variant*3).join(' | ');document.querySelector('[data-gad-t]').textContent=pick(d,2,variant).join(' ');
    const mk=document.querySelector('[data-meta-kop]'),mt=document.querySelector('[data-meta-tekst]');if(mk){document.querySelector('[data-mad-k]').textContent=mk.value;document.querySelector('[data-mad-t]').textContent=mt.value}
    const zw=document.querySelector('[data-zw]'),za=document.querySelector('[data-aantal-zw]');if(zw&&za)za.textContent=zw.value.split('\n').filter(x=>x.trim()).length+' zoekwoorden'}
  document.querySelectorAll('[data-meta-kop],[data-meta-tekst],[data-zw]').forEach(x=>x.addEventListener('input',preview));
  const vb=document.querySelector('[data-variant]');if(vb)vb.addEventListener('click',()=>{variant++;preview()});
  const bud=document.querySelector('[data-budget]');if(bud)bud.addEventListener('input',()=>{document.querySelector('[data-budget-uit]').textContent='€ '+bud.value;document.querySelector('[data-budget-maand]').textContent=bud.value*30});
  document.querySelectorAll('[data-kopie]').forEach(b=>b.addEventListener('click',()=>{const url=(document.querySelector('[data-kopie-bron]')||{}).textContent||'';
    const t=b.dataset.kopie==='zw'?lijn('zoekwoorden').join('\n')+'\n\nUitsluiten:\n'+lijn('uitsluiten').map(x=>'-'+x).join('\n'):'Uiteindelijke URL: '+url+'\n\nKoppen:\n'+lijn('koppen').join('\n')+'\n\nBeschrijvingen:\n'+lijn('teksten').join('\n');
    const klaar=()=>{const o=b.textContent;b.textContent='Gekopieerd';setTimeout(()=>b.textContent=o,1500)};
    if(navigator.clipboard)navigator.clipboard.writeText(t).then(klaar).catch(()=>{});}));
  preview();
  const bl=document.getElementById('bronlink');
  if(bl){const basis=bl.textContent.split('/?')[0],naam=document.getElementById('bronnaam'),fb=document.querySelector('[data-bron]');
    const zet=v=>{v=(v||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);bl.textContent=basis+'/?bron='+(v||'…')};
    fb.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();fb.querySelectorAll('a').forEach(x=>x.classList.toggle('on',x===a));naam.value=a.dataset.k;zet(a.dataset.k)});
    naam.addEventListener('input',()=>{fb.querySelectorAll('a').forEach(x=>x.classList.remove('on'));zet(naam.value)});
    document.getElementById('kopieer').addEventListener('click',e=>{const t=bl.textContent;if(t.endsWith('…'))return;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{e.target.textContent='Gekopieerd';setTimeout(()=>e.target.textContent='Kopiëren',1500)}).catch(()=>{const r=document.createRange();r.selectNodeContents(bl);const s=getSelection();s.removeAllRanges();s.addRange(r)})});}
  document.addEventListener('click',e=>{document.querySelectorAll('details.meer[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
  // Beheer als app: de installeerknop verschijnt alleen als de browser het zelf aanbiedt.
  let dip=null;const ib=document.getElementById('installeer'),as=document.getElementById('appstatus');
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;if(ib)ib.hidden=false});
  if(ib)ib.addEventListener('click',()=>{if(dip){dip.prompt();dip=null;ib.hidden=true}});
  if(as&&(matchMedia('(display-mode: standalone)').matches||navigator.standalone)){as.hidden=false;as.classList.add('ok')}
})();
</script>
<script nonce="<?= $nonce ?>">
(function(){
  document.querySelectorAll('form[data-vraag]').forEach(f=>f.addEventListener('submit',e=>{if(!confirm(f.dataset.vraag))e.preventDefault()}));
  const open=h=>{let d=null;try{d=h&&document.querySelector(h)}catch(e){}if(d&&d.tagName==='DETAILS')d.open=true};
  document.querySelectorAll('.side a').forEach(a=>a.addEventListener('click',()=>open(a.getAttribute('href'))));
  open(location.hash);
  const tf=document.getElementById('tf');if(!tf)return;
  let vuil=<?= isset($teruggezet) ? 'true' : 'false' ?>;const st=document.getElementById('st');
  const markeer=()=>{vuil=true;st.textContent='Je hebt wijzigingen die nog niet zijn opgeslagen.'};
  if(vuil)markeer();
  tf.addEventListener('input',e=>{if(e.target.matches('input,textarea,select')){e.target.classList.add('gewijzigd');markeer()}});
  tf.addEventListener('submit',()=>{vuil=false});
  addEventListener('beforeunload',e=>{if(vuil){e.preventDefault();e.returnValue=''}});
  // Bij een leeg verplicht veld in een dichtgeklapt onderdeel: dat onderdeel openen.
  tf.addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true},true);
  const revs=document.getElementById('revs');
  if(revs){document.getElementById('revplus').addEventListener('click',()=>{const r=revs.querySelector('.rvr');const n=r.cloneNode(true);n.querySelectorAll('input,textarea').forEach(x=>{x.value='';x.classList.remove('gewijzigd')});n.querySelector('select').value='5';revs.appendChild(n);n.querySelector('input').focus();markeer()});
    revs.addEventListener('click',e=>{const b=e.target.closest('[data-zet]');if(!b)return;const r=b.closest('.rvr');
      if(b.dataset.zet==='op'&&r.previousElementSibling)revs.insertBefore(r,r.previousElementSibling);
      else if(b.dataset.zet==='neer'&&r.nextElementSibling)revs.insertBefore(r.nextElementSibling,r);
      else if(b.dataset.zet==='weg'){if(revs.children.length<2){r.querySelectorAll('input,textarea').forEach(x=>x.value='')}else r.remove()}
      markeer()});}
  const lijst=document.getElementById('faqs');if(!lijst)return;
  document.getElementById('faqplus').addEventListener('click',()=>{
    const r=lijst.querySelector('.faqr');const n=r.cloneNode(true);
    n.querySelectorAll('input,textarea').forEach(x=>{x.value='';x.classList.remove('gewijzigd')});
    lijst.appendChild(n);n.querySelector('input').focus();markeer();
  });
  lijst.addEventListener('click',e=>{const b=e.target.closest('[data-zet]');if(!b)return;const r=b.closest('.faqr');
    if(b.dataset.zet==='op'&&r.previousElementSibling)lijst.insertBefore(r,r.previousElementSibling);
    else if(b.dataset.zet==='neer'&&r.nextElementSibling)lijst.insertBefore(r.nextElementSibling,r);
    else if(b.dataset.zet==='weg'){if(lijst.children.length<2){alert('Er moet minstens één vraag blijven staan.');return}r.remove()}
    markeer()});
})();
</script>
</body></html>
