<?php
// Contactformulier van wenvwebsites.nl: stuurt een aanvraag (met bijlagen) per mail naar W&V.
// Werkt op standaard TransIP-webhosting met PHP mail(). Geen externe diensten.
// Lukt mailen niet, dan wordt de aanvraag veilig bewaard in beheer/data, zodat er geen lead verloren gaat.
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/beheer/lib.php';
require __DIR__ . '/beheer/crm-lib.php';

// ---- Instellingen -------------------------------------------------------
const WV_AAN       = 'info@wenvwebsites.nl';      // hier komen aanvragen binnen
const WV_VAN       = 'info@wenvwebsites.nl';      // afzender (moet een adres op het eigen domein zijn)
const WV_MAX_FILES = 6;                           // maximaal aantal bijlagen
const WV_MAX_BYTES = 10 * 1024 * 1024;            // maximaal 10 MB aan bijlagen samen
const WV_PER_UUR   = 5;                           // maximaal aantal aanvragen per IP per uur
const WV_TYPES     = ['jpg','jpeg','png','webp','gif','heic','pdf','doc','docx','txt','svg'];
// -------------------------------------------------------------------------

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function antwoord(int $code, array $data): void { http_response_code($code); echo json_encode($data, JSON_UNESCAPED_UNICODE); exit; }
function regel(string $s, int $max): string {
    $s = str_replace(["\r", "\n", "\0"], ' ', $s);
    $s = trim(preg_replace('/\s+/u', ' ', $s) ?? '');
    return mb_substr($s, 0, $max);
}
function tekst(string $s, int $max): string {
    $s = str_replace(["\r\n", "\r", "\0"], ["\n", "\n", ''], $s);
    return mb_substr(trim($s), 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') antwoord(405, ['ok' => false, 'fout' => 'methode']);

// Alleen vanaf de eigen site (eenvoudige check op Origin/Referer).
$kaal = fn(string $h) => preg_replace('/^www\./', '', preg_replace('/:\d+$/', '', strtolower($h)));
$host = $kaal((string)($_SERVER['HTTP_HOST'] ?? ''));
$herkomst = (string)($_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? ''));
if ($herkomst !== '' && $kaal((string)parse_url($herkomst, PHP_URL_HOST)) !== $host) antwoord(403, ['ok' => false, 'fout' => 'herkomst']);

// Honeypot: dit veld is onzichtbaar voor mensen. Is het gevuld, dan is het een bot. Doe alsof het gelukt is.
if (trim((string)($_POST['website'] ?? '')) !== '') antwoord(200, ['ok' => true]);

// Te snel ingevuld (minder dan 3 seconden na laden) is vrijwel altijd een bot.
$t0 = (int)($_POST['t'] ?? 0);
if ($t0 > 0 && (int)(microtime(true) * 1000) - $t0 < 3000) antwoord(200, ['ok' => true]);

// Limiet per IP (IP wordt alleen als hash bewaard, en alleen een uur).
$sleutel = hash('sha256', wv_ip() . '|wv-formulier');
$limiet = wv_lees('formulier-limiet', []);
$nu = time();
foreach ($limiet as $k => $lijst) { $limiet[$k] = array_values(array_filter((array)$lijst, fn($x) => $x > $nu - 3600)); if (!$limiet[$k]) unset($limiet[$k]); }
if (count($limiet[$sleutel] ?? []) >= WV_PER_UUR) antwoord(429, ['ok' => false, 'fout' => 'teveel']);

$naam    = regel((string)($_POST['naam'] ?? ''), 120);
$email   = regel((string)($_POST['email'] ?? ''), 160);
$bedrijf = regel((string)($_POST['bedrijf'] ?? ''), 160);
$wil     = regel((string)($_POST['wil'] ?? ''), 120);
$bericht = tekst((string)($_POST['bericht'] ?? ''), 8000);
$taal    = ($_POST['taal'] ?? 'nl') === 'en' ? 'en' : 'nl';

if ($naam === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) antwoord(422, ['ok' => false, 'fout' => 'velden']);

// Bijlagen controleren.
$bijlagen = []; $totaal = 0;
if (!empty($_FILES['bestanden']) && is_array($_FILES['bestanden']['name'])) {
    $n = count($_FILES['bestanden']['name']);
    if ($n > WV_MAX_FILES) antwoord(422, ['ok' => false, 'fout' => 'aantal']);
    for ($i = 0; $i < $n; $i++) {
        $err = $_FILES['bestanden']['error'][$i];
        if ($err === UPLOAD_ERR_NO_FILE) continue;
        if ($err !== UPLOAD_ERR_OK) antwoord(422, ['ok' => false, 'fout' => 'upload']);
        $tmp = $_FILES['bestanden']['tmp_name'][$i];
        if (!is_uploaded_file($tmp)) antwoord(422, ['ok' => false, 'fout' => 'upload']);
        $orig = (string)$_FILES['bestanden']['name'][$i];
        $ext = strtolower(pathinfo($orig, PATHINFO_EXTENSION));
        if (!in_array($ext, WV_TYPES, true)) antwoord(422, ['ok' => false, 'fout' => 'type']);
        $grootte = (int)filesize($tmp);
        $totaal += $grootte;
        if ($totaal > WV_MAX_BYTES) antwoord(413, ['ok' => false, 'fout' => 'groot']);
        $veilig = preg_replace('/[^A-Za-z0-9._-]+/', '_', pathinfo($orig, PATHINFO_FILENAME)) ?: 'bestand';
        $bijlagen[] = ['naam' => mb_substr($veilig, 0, 60) . '.' . $ext, 'data' => (string)file_get_contents($tmp)];
    }
}

// Mail opbouwen.
$onderwerp = 'Nieuwe aanvraag via wenvwebsites.nl: ' . ($bedrijf !== '' ? $bedrijf : $naam);
$body  = "Nieuwe aanvraag via het formulier op wenvwebsites.nl\n\n";
$body .= "Naam:     $naam\nE-mail:   $email\nBedrijf:  " . ($bedrijf ?: '-') . "\nIk wil:   " . ($wil ?: '-') . "\nTaal:     $taal\n\n";
$body .= "Wat moet er op de website?\n" . ($bericht ?: '-') . "\n\n";
$body .= 'Bijlagen: ' . ($bijlagen ? implode(', ', array_column($bijlagen, 'naam')) : '-') . "\n\n";
$body .= "Beantwoorden? Klik op Beantwoorden: je mail gaat dan direct naar $email.\n";
$body .= 'Verstuurd: ' . date('d-m-Y H:i') . "\n";

$grens = 'wv_' . bin2hex(random_bytes(12));
$kop  = 'From: =?UTF-8?B?' . base64_encode('W&V Websites formulier') . '?= <' . WV_VAN . ">\r\n";
$kop .= 'Reply-To: =?UTF-8?B?' . base64_encode($naam) . "?= <$email>\r\n";
$kop .= "MIME-Version: 1.0\r\n";
$kop .= "Content-Type: multipart/mixed; boundary=\"$grens\"\r\n";

$inhoud  = "--$grens\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n";
$inhoud .= chunk_split(base64_encode($body)) . "\r\n";
foreach ($bijlagen as $b) {
    $inhoud .= "--$grens\r\nContent-Type: application/octet-stream; name=\"{$b['naam']}\"\r\n";
    $inhoud .= "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"{$b['naam']}\"\r\n\r\n";
    $inhoud .= chunk_split(base64_encode($b['data'])) . "\r\n";
}
$inhoud .= "--$grens--\r\n";

$gelukt = @mail(WV_AAN, '=?UTF-8?B?' . base64_encode($onderwerp) . '?=', $inhoud, $kop, '-f' . WV_VAN);

$limiet[$sleutel][] = $nu;
wv_schrijf('formulier-limiet', $limiet);

// Elke aanvraag komt ook in het portaal (Beheer > Aanvragen), zonder de bijlagen zelf.
wv_lead_toevoegen(['naam' => $naam, 'email' => $email, 'bedrijf' => $bedrijf, 'wil' => $wil, 'bericht' => $bericht, 'taal' => $taal,
    'bijlagen' => array_column($bijlagen, 'naam'), 'mail_ok' => (bool)$gelukt]);

if (!$gelukt) {
    // Bewaar de aanvraag (zonder bijlagen) zodat hij niet verloren gaat. Bekijk via FTP: beheer/data/aanvragen-bewaard.php
    $bewaard = wv_lees('aanvragen-bewaard', []);
    $bewaard[] = ['tijd' => date('c'), 'naam' => $naam, 'email' => $email, 'bedrijf' => $bedrijf, 'wil' => $wil, 'bericht' => $bericht,
                  'bijlagen' => array_column($bijlagen, 'naam')];
    wv_schrijf('aanvragen-bewaard', array_slice($bewaard, -100));
    wv_log('formulier', 'mail mislukt, aanvraag bewaard');
    antwoord(500, ['ok' => false, 'fout' => 'mail']);
}
antwoord(200, ['ok' => true]);
