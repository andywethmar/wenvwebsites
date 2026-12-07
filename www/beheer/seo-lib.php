<?php
// Vindbaarheid (SEO-controle van de eigen site) en de advertentiestudio.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }

// ---------- vindbaarheid ----------
// Leest index.html rechtstreeks van de schijf; er gaat niets over het internet.
function wv_seo_checks(): array
{
    $root = dirname(__DIR__);
    $html = (string)@file_get_contents("$root/index.html");
    $kop = substr($html, 0, 6000);
    $g = function_exists('wv_groei') ? wv_groei() : ['gsc' => '', 'social' => []];
    $m = fn(string $re) => preg_match($re, $kop, $x) ? html_entity_decode($x[1], ENT_QUOTES, 'UTF-8') : '';
    $titel = $m('#<title>(.*?)</title>#s');
    $omschr = $m('#<meta name="description" content="([^"]*)"#');
    $b64 = 0; if (preg_match_all('#data:image/[a-z]+;base64,[A-Za-z0-9+/=]+#', $html, $x)) foreach ($x[0] as $d) $b64 += strlen($d);
    $kb = (int)round(strlen($html) / 1024);
    $regio = ['dongen', 'vinkeveen', 'mijdrecht', 'oosterhout', 'tilburg', 'uithoorn'];
    $lokaal = array_filter($regio, fn($p) => stripos($titel . ' ' . $omschr, $p) !== false);
    $regioPaginas = glob("$root/website-laten-maken-*.html") ?: [];
    $reviews = count(wv_inhoud()['nl']['reviews'] ?? []);
    $gscOk = $g['gsc'] !== '' && is_file("$root/{$g['gsc']}");
    $c = [];
    $c[] = ['Google Search Console', $gscOk ? 'ok' : 'nee', $gscOk ? 'Gekoppeld. Google laat je zien waarop mensen zoeken.' : 'Nog niet gekoppeld. Zonder Search Console weet je niet waarop je gevonden wordt.', $gscOk ? '' : 'groei&t=koppelingen'];
    $c[] = ['Google-bedrijfsprofiel', !empty($g['social']['google']) ? 'ok' : 'nee', !empty($g['social']['google']) ? 'Gekoppeld aan de site.' : 'Het belangrijkste voor lokaal gevonden worden: een profiel op Google Maps met reviews. Gratis via business.google.com.', empty($g['social']['google']) ? 'groei&t=koppelingen' : ''];
    $c[] = ['Paginatitel', ($l = mb_strlen($titel)) >= 30 && $l <= 65 ? 'ok' : 'let', "\"$titel\" ($l tekens). Goed: 30 tot 65 tekens.", ''];
    $c[] = ['Omschrijving in Google', ($l = mb_strlen($omschr)) >= 70 && $l <= 160 ? 'ok' : 'let', $l ? "$l tekens. Goed: 70 tot 160." : 'Ontbreekt.', ''];
    $c[] = ['Regio in titel of omschrijving', $lokaal ? 'ok' : 'let', $lokaal ? 'Noemt ' . implode(', ', array_map('ucfirst', $lokaal)) . '.' : 'Geen plaatsnaam. Wie zoekt op "website laten maken Dongen" vindt jullie daardoor minder snel.', ''];
    $c[] = ['Regiopagina\'s', count($regioPaginas) >= 2 ? 'ok' : 'nee', count($regioPaginas) ? count($regioPaginas) . ' regiopagina\'s.' : 'De site is nu één pagina. Een eigen pagina per regio (Dongen, Vinkeveen, Mijdrecht…) is de snelste manier om lokaal hoger te komen.', ''];
    $c[] = ['Snelheid: paginagrootte', $kb <= 300 ? 'ok' : 'let', "$kb kB, waarvan " . round($b64 / 1024) . ' kB ingebakken afbeeldingen. Onder de 300 kB laadt de site op mobiel merkbaar sneller.', ''];
    $c[] = ['Reviews op de site', $reviews >= 3 ? 'ok' : ($reviews ? 'let' : 'nee'), $reviews ? "$reviews review(s)." : 'Nog geen reviews. Vraag de eerste klanten om een Google-review en zet ze onder Teksten.', $reviews >= 3 ? '' : 'teksten'];
    $c[] = ['Sitemap en robots.txt', is_file("$root/sitemap.xml") && is_file("$root/robots.txt") ? 'ok' : 'nee', 'Vertellen Google welke pagina\'s er zijn en welke niet (het beheer).', ''];
    $c[] = ['Gestructureerde gegevens', str_contains($kop, 'application/ld+json') ? 'ok' : 'nee', 'Bedrijfsgegevens in een vorm die Google begrijpt.', ''];
    $c[] = ['Delen op socials', str_contains($kop, 'og:image') ? 'ok' : 'nee', 'Afbeelding en tekst als iemand de link deelt.', ''];
    $c[] = ['Beveiligde verbinding', 'ok', 'De site draait op https.', ''];
    return $c;
}

function wv_seo_score(array $c): int
{
    $p = 0; foreach ($c as $r) $p += $r[1] === 'ok' ? 2 : ($r[1] === 'let' ? 1 : 0);
    return (int)round($p / (count($c) * 2) * 100);
}

// ---------- advertentiestudio ----------
const WV_ADS_REGIO = [
    'andy' => ['Vinkeveen e.o.', 'Vinkeveen, Mijdrecht, Wilnis, Uithoorn, Abcoude, Breukelen, Woerden, Amstelveen', ['vinkeveen', 'mijdrecht', 'uithoorn', 'abcoude', 'woerden', 'breukelen', 'amstelveen']],
    'alex' => ['Dongen e.o.', 'Dongen, Oosterhout, Rijen, Tilburg, Kaatsheuvel, Waalwijk, Breda', ['dongen', 'oosterhout', 'tilburg', 'rijen', 'kaatsheuvel', 'waalwijk', 'breda']],
];

function wv_campagne_standaard(string $r): array
{
    $plek = $r === 'andy' ? ['Vinkeveen', 'Ondernemers De Ronde Venen', 'Website Mijdrecht e.o.', 'Vinkeveen, Mijdrecht, Uithoorn', 'Andy'] : ['Dongen', 'Voor ondernemers in Brabant', 'Website Dongen e.o.', 'Dongen, Oosterhout, Tilburg', 'Alex'];
    $kw = ['website laten maken', 'website op maat', 'webdesigner', 'webdesign', 'nieuwe website laten maken', 'website laten bouwen'];
    $zoek = [];
    foreach ($kw as $k) { $zoek[] = $k; foreach (array_slice(WV_ADS_REGIO[$r][2], 0, 4) as $p) $zoek[] = "$k $p"; }
    return [
        'naam' => 'Zoeken · ' . WV_ADS_REGIO[$r][0],
        'koppen' => ['Website laten maken', 'Eerst je site, dan jouw prijs', 'Binnen enkele dagen live', 'Website op maat', 'Jij bepaalt de prijs', 'Webdesign uit ' . $plek[0], 'Zie eerst het resultaat', 'Strak, snel en mobiel', $plek[1], 'Bepaal zelf wat je betaalt', 'Vraag een voorbeeld aan', 'W&V Websites', 'Nieuwe website nodig?', 'Persoonlijk contact', $plek[2]],
        'teksten' => ['Een website op maat, binnen enkele dagen live. Je ziet eerst het resultaat.', 'Pas als je tevreden bent, bepaal jij wat het waard is. Persoonlijk contact.', "Voor zzp'ers en het mkb in {$plek[3]} en omgeving.", "Stuur je wensen via WhatsApp of het formulier. {$plek[4]} komt graag langs."],
        'zoekwoorden' => $zoek,
        'uitsluiten' => ['gratis', 'zelf', 'vacature', 'cursus', 'opleiding', 'stage', 'template', 'thema', 'wix', 'wordpress plugin'],
        'budget' => 5,
        'meta_tekst' => "Een nieuwe website, maar eerst zien wat je krijgt? Wij bouwen binnen enkele dagen een website op maat. Pas als je tevreden bent, bepaal jij de prijs.\n\nVoor ondernemers in {$plek[3]} en omgeving. {$plek[4]} komt graag langs.",
        'meta_kop' => 'Eerst je website. Dan jouw prijs.',
        'status' => 'klaar',
    ];
}

function wv_campagnes(): array
{
    $c = wv_lees('campagnes', []);
    foreach (array_keys(WV_ADS_REGIO) as $r) $c[$r] = ($c[$r] ?? []) + wv_campagne_standaard($r);
    return $c;
}

function wv_campagne_opslaan(string $r, array $in): array
{
    if (!isset(WV_ADS_REGIO[$r])) return ['Onbekende regio.'];
    $regels = fn($s, int $max, int $n) => array_slice(array_values(array_filter(array_map(fn($x) => mb_substr(trim($x), 0, $max), preg_split('/\R/', (string)$s)), 'strlen')), 0, $n);
    $f = [];
    $koppen = array_map('trim', preg_split('/\R/', (string)($in['koppen'] ?? '')));
    foreach ($koppen as $k) if (mb_strlen($k) > 30) $f[] = "Kop te lang (" . mb_strlen($k) . "/30): $k";
    $teksten = array_map('trim', preg_split('/\R/', (string)($in['teksten'] ?? '')));
    foreach ($teksten as $t) if (mb_strlen($t) > 90) $f[] = "Tekst te lang (" . mb_strlen($t) . "/90): " . mb_substr($t, 0, 40) . '…';
    if ($f) return $f;
    $alle = wv_lees('campagnes', []);
    $alle[$r] = [
        'naam' => mb_substr(trim((string)($in['naam'] ?? '')), 0, 80) ?: wv_campagne_standaard($r)['naam'],
        'koppen' => $regels($in['koppen'] ?? '', 30, 15), 'teksten' => $regels($in['teksten'] ?? '', 90, 4),
        'zoekwoorden' => $regels($in['zoekwoorden'] ?? '', 80, 200), 'uitsluiten' => $regels($in['uitsluiten'] ?? '', 80, 200),
        'budget' => max(1, min(500, (int)($in['budget'] ?? 10))),
        'meta_tekst' => mb_substr(trim((string)($in['meta_tekst'] ?? '')), 0, 600), 'meta_kop' => mb_substr(trim((string)($in['meta_kop'] ?? '')), 0, 60),
        'status' => in_array($in['status'] ?? '', ['concept', 'klaar', 'live', 'pauze'], true) ? $in['status'] : 'concept',
        'bijgewerkt' => time(),
    ];
    wv_schrijf('campagnes', $alle);
    return [];
}
