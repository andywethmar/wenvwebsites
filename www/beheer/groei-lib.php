<?php
// Groei: koppelingen met Google, Meta en socials. Alles wat hier staat is openbaar (het komt in de site),
// dus hier horen nooit wachtwoorden of geheime sleutels in.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }

const WV_SOCIALS = [
    'instagram' => ['Instagram', 'instagram.com'],
    'facebook' => ['Facebook', 'facebook.com'],
    'tiktok' => ['TikTok', 'tiktok.com'],
    'youtube' => ['YouTube', 'youtube.com'],
    'google' => ['Google-bedrijfsprofiel', 'google.com|g.page|maps.app.goo.gl|goo.gl|g.co'],
];

function wv_groei(): array
{
    $g = wv_lees('groei', []) + ['ads' => '', 'ads_lead' => '', 'ads_contact' => '', 'ga' => '', 'pixel' => '', 'gsc' => '', 'social' => []];
    // Google Ads-account 807-827-9048, conversieactie "Aanvraag website" (ingesteld 10-12-2026).
    if ($g['ads'] === '') $g['ads'] = 'AW-18613673094';
    if ($g['ads_lead'] === '' && $g['ads'] === 'AW-18613673094') $g['ads_lead'] = 'slUHCISk0skdEIa52KtF';
    return $g;
}

// Valideert de invoer. Geeft [nieuwe instellingen, fouten].
function wv_groei_controleer(array $in): array
{
    $g = wv_groei(); $f = [];
    $in['ads'] = strtoupper(trim((string)($in['ads'] ?? '')));
    $in['ga'] = strtoupper(trim((string)($in['ga'] ?? '')));
    $veld = function (string $k, string $patroon, string $fout) use ($in, &$g, &$f) {
        $v = trim((string)($in[$k] ?? ''));
        if ($v === '' || preg_match($patroon, $v)) $g[$k] = $v; else $f[] = $fout;
    };
    $veld('ads', '/^AW-\d{6,14}$/', 'Google Ads-ID ziet eruit als AW-123456789.');
    $veld('ads_lead', '/^[A-Za-z0-9_-]{6,40}$/', 'Het conversielabel voor aanvragen bestaat uit letters, cijfers, - of _.');
    $veld('ads_contact', '/^[A-Za-z0-9_-]{6,40}$/', 'Het conversielabel voor contactklikken bestaat uit letters, cijfers, - of _.');
    $veld('ga', '/^G-[A-Z0-9]{4,16}$/', 'De Google Analytics-meet-ID ziet eruit als G-ABC123XYZ.');
    $veld('pixel', '/^\d{10,20}$/', 'De Meta-pixel-ID bestaat alleen uit cijfers (10 tot 20).');
    $gsc = trim((string)($in['gsc'] ?? ''));
    if (preg_match('/^(google[a-f0-9]{8,32})(\.html)?$/', $gsc, $m)) $gsc = $m[1] . '.html';
    if ($gsc === '' || preg_match('/^google[a-f0-9]{8,32}\.html$/', $gsc)) $g['gsc'] = $gsc;
    else $f[] = 'Kies in Search Console de methode "HTML-bestand" en plak hier alleen de bestandsnaam, bijvoorbeeld google1a2b3c4d5e6f7a8b.html.';
    foreach (WV_SOCIALS as $k => [$naam, $host]) {
        $u = trim((string)($in['social'][$k] ?? ''));
        if ($u !== '' && !preg_match('#^https?://#i', $u)) $u = 'https://' . $u;
        if ($u === '') { unset($g['social'][$k]); continue; }
        $h = strtolower((string)parse_url($u, PHP_URL_HOST));
        if (filter_var($u, FILTER_VALIDATE_URL) && preg_match('/(^|\.)(' . str_replace('.', '\.', $host) . ')$/', $h)) $g['social'][$k] = preg_replace('#^http://#i', 'https://', $u);
        else $f[] = "De link bij $naam moet een $naam-adres zijn.";
    }
    return [$g, $f];
}

// Search Console met de HTML-bestandsmethode: het bestand komt in de hoofdmap van de site.
function wv_groei_gsc_bestand(string $oud, string $nieuw): ?string
{
    $map = dirname(__DIR__);
    if ($oud !== $nieuw && preg_match('/^google[a-f0-9]{8,32}\.html$/', $oud) && is_file("$map/$oud")) @unlink("$map/$oud");
    if (!preg_match('/^google[a-f0-9]{8,32}\.html$/', $nieuw)) return null;
    if (is_file("$map/$nieuw")) return null;
    return @file_put_contents("$map/$nieuw", "google-site-verification: $nieuw") ? null : 'Het verificatiebestand kon niet worden aangemaakt. Zet het dan zelf in de map www.';
}

// Wat de site mag weten (alleen openbare ID's).
function wv_groei_voor_site(): array
{
    $g = wv_groei();
    $uit = ['social' => $g['social']];
    foreach (['ads', 'ads_lead', 'ads_contact', 'ga', 'pixel'] as $k) if ($g[$k] !== '') $uit[$k] = $g[$k];
    return $uit;
}
