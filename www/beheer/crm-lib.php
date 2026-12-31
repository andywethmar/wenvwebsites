<?php
// Aanvragen (van het formulier) en prospects (van de hunter) voor het portaal.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }

const WV_LEAD_STATUS = ['nieuw' => 'Nieuw', 'contact' => 'Contact gehad', 'voorstel' => 'Voorbeeld/voorstel gestuurd', 'klant' => 'Klant', 'afgerond' => 'Afgerond', 'test' => 'Test (telt niet mee)', 'geen' => 'Geen interesse'];
const WV_PROS_STATUS = ['gemaild' => 'Gemaild', 'klaar' => 'Mail klaar (zelf versturen)', 'bellen' => 'Bellen of langsgaan', 'geantwoord' => 'Heeft geantwoord', 'gesprek' => 'In gesprek', 'klant' => 'Klant', 'geen' => 'Geen interesse'];
const WV_OPVOLG_DAGEN = 5;
// Wie gaat er langs? Andy woont in Vinkeveen, Alex in Dongen.
const WV_TEAM = ['andy' => ['Andy', 'Vinkeveen'], 'alex' => ['Alex', 'Dongen']];
const WV_REGIO = [
    'andy' => ['vinkeveen', 'mijdrecht', 'wilnis', 'waverveen', 'demmerik', 'uithoorn', 'de kwakel', 'abcoude', 'baambrugge', 'loenen', 'breukelen', 'nieuwer ter aa', 'kockengen', 'maarssen', 'woerden', 'harmelen', 'kamerik', 'amstelveen', 'ouderkerk aan de amstel', 'aalsmeer', 'amsterdam', 'diemen', 'duivendrecht', 'utrecht', 'nieuwegein', 'vleuten', 'de meern', 'hilversum', 'almere', 'alphen aan den rijn', 'nieuwkoop', 'vinkeveen e.o.', 'de ronde venen', 'de hoef', 'kudelstaart', 'aalsmeerderbrug', 'weesp', 'hoofddorp', 'leidsche rijn'],
    'alex' => ['dongen', "'s gravenmoer", 's gravenmoer', 'oosterhout', 'tilburg', 'rijen', 'gilze', 'molenschot', 'kaatsheuvel', 'loon op zand', 'waalwijk', 'sprang-capelle', 'waspik', 'geertruidenberg', 'raamsdonksveer', 'raamsdonk', 'made', 'drimmelen', 'breda', 'teteringen', 'goirle', 'berkel-enschot', 'udenhout', 'oisterwijk', 'dongen e.o.', 'drunen', 'terheijden', 'den hout', 'etten-leur'],
];
function wv_regio_wie(string $plaats): string
{
    $p = strtolower(trim($plaats));
    foreach (WV_REGIO as $wie => $lijst) foreach ($lijst as $pl) if ($p !== '' && (str_contains($p, $pl) || (strlen($p) >= 4 && str_contains($pl, $p)))) return $wie;
    return '';
}
function wv_maps_url(array $p): string { return 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode(trim(($p['bedrijf'] ?? '') . ' ' . ($p['plaats'] ?? ''))); }
function wv_route_url(array $p, string $wie): string { $van = WV_TEAM[$wie][1] ?? ''; return 'https://www.google.com/maps/dir/?api=1&travelmode=driving' . ($van ? '&origin=' . rawurlencode($van) : '') . '&destination=' . rawurlencode(trim(($p['bedrijf'] ?? '') . ' ' . ($p['plaats'] ?? ''))); }
function wv_prospect_wie(array $p): string { return isset(WV_TEAM[$p['wie'] ?? '']) ? $p['wie'] : wv_regio_wie((string)($p['plaats'] ?? '')); }   // na zoveel dagen zonder reactie: opvolgen

function wv_crm_id(): string { return 'w' . date('ymd') . '-' . bin2hex(random_bytes(3)); }
function wv_crm_schoon($s, int $max = 300): string { return mb_substr(trim(str_replace(["\r", "\0"], '', (string)$s)), 0, $max); }
function wv_crm_sleutel_naam(string $s): string { return preg_replace('/[^a-z0-9]/', '', strtolower(iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $s) ?: $s)); }

// ---------- aanvragen ----------
function wv_leads(): array { return wv_lees('aanvragen', []); }
function wv_lead_toevoegen(array $l): void
{
    $alle = wv_leads();
    array_unshift($alle, $l + ['id' => wv_crm_id(), 'tijd' => time(), 'status' => 'nieuw', 'notitie' => '', 'opvolgen' => '']);
    wv_schrijf('aanvragen', array_slice($alle, 0, 500));
}
function wv_lead_bijwerken(string $id, array $velden, string $wie): bool
{
    $alle = wv_leads();
    foreach ($alle as &$l) if (($l['id'] ?? '') === $id) {
        if (isset($velden['status']) && isset(WV_LEAD_STATUS[$velden['status']])) $l['status'] = $velden['status'];
        if (array_key_exists('notitie', $velden)) $l['notitie'] = wv_crm_schoon($velden['notitie'], 2000);
        if (array_key_exists('opvolgen', $velden)) $l['opvolgen'] = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$velden['opvolgen']) ? $velden['opvolgen'] : '';
        $l['bijgewerkt'] = time(); $l['door'] = $wie;
        return wv_schrijf('aanvragen', $alle);
    }
    return false;
}

// ---------- prospects ----------
function wv_prospects(): array { return wv_lees('prospects', []); }
// A/B-test van de eerste mail, sinds 31 december 2x2: AI of website, vraag of laten zien. De rest is afgesloten.
const WV_VARIANT_NU = ['AV' => 'AI · vraag', 'AL' => 'AI · laten zien', 'WV' => 'Website · vraag', 'WL' => 'Website · laten zien'];
const WV_VARIANT = WV_VARIANT_NU + ['A' => 'AI · herkenbaar moment (oud)', 'B' => 'AI · iets voor mij? (oud)', 'C' => 'AI · tijd (oud)',
    'T0' => 'AI-mail van 25 dec', 'W0' => 'Websitemail t/m 24 dec'];
function wv_variant_schoon($v): string { $v = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string)$v) ?? ''); return isset(WV_VARIANT_NU[$v]) ? $v : ''; }
function wv_door_schoon($d): string { $d = strtolower(trim((string)$d)); return in_array($d, ['hunter', 'finn'], true) ? $d : 'hunter'; }
// Welke variant kreeg dit bedrijf? Zonder melding: afgeleid uit het onderwerp van de eerste mail (oude mails).
function wv_variant_van(array $p): string
{
    if (!empty($p['variant']) && isset(WV_VARIANT[$p['variant']]) && !empty($p['gemaild'])) return $p['variant'];   // op de bellijst gezet is niet gemaild
    // Een reactie op een mail uit de begintijd, waarvan het versturen zelf niet is gemeld, telt mee bij de oude mail.
    $oudeReactie = empty($p['gemaild']) && ($p['bron'] ?? '') === 'hunter' && empty($p['gesloten']) && (int)($p['tijd'] ?? 0) < strtotime('2026-12-28')
        && in_array((string)($p['status'] ?? ''), ['geantwoord', 'gesprek', 'klant', 'geen'], true);
    if (empty($p['gemaild']) && !$oudeReactie) return '';
    $o = (string)($p['berichten'][0]['onderwerp'] ?? '');
    return stripos($o, 'Benieuwd hoe') === 0 ? 'T0' : 'W0';
}
// Stand per variant: verstuurd, antwoord (geantwoord, gesprek of klant) en geen interesse.
function wv_variant_stand(): array
{
    $uit = [];
    foreach (wv_prospects() as $p) {
        $v = wv_variant_van($p); if ($v === '') continue;
        $uit[$v] = $uit[$v] ?? ['naam' => WV_VARIANT[$v], 'verstuurd' => 0, 'antwoord' => 0, 'geen' => 0, 'eerste' => 0, 'laatste' => 0];
        $uit[$v]['verstuurd']++;
        $st = (string)($p['status'] ?? '');
        if (in_array($st, ['geantwoord', 'gesprek', 'klant'], true)) $uit[$v]['antwoord']++;
        if ($st === 'geen') $uit[$v]['geen']++;
        $t = (int)($p['gemaild'] ?? 0);
        if ($t && (!$uit[$v]['eerste'] || $t < $uit[$v]['eerste'])) $uit[$v]['eerste'] = $t;
        if ($t > $uit[$v]['laatste']) $uit[$v]['laatste'] = $t;
    }
    $volg = array_flip(array_keys(WV_VARIANT));
    uksort($uit, fn($a, $b) => $volg[$a] <=> $volg[$b]);
    foreach ($uit as &$r) { $r['eerste'] = $r['eerste'] ? date('Y-m-d', $r['eerste']) : ''; $r['laatste'] = $r['laatste'] ? date('Y-m-d', $r['laatste']) : ''; }
    return $uit;
}
// De twee vragen van de test: AI of website, en vraag of laten zien. Elke mail telt bij beide mee.
function wv_variant_vergelijk(): array
{
    $st = wv_variant_stand(); $uit = [];
    foreach (['AI' => ['AV', 'AL'], 'Website' => ['WV', 'WL'], 'Vraag' => ['AV', 'WV'], 'Laten zien' => ['AL', 'WL']] as $naam => $codes) {
        $uit[$naam] = ['verstuurd' => 0, 'antwoord' => 0, 'geen' => 0];
        foreach ($codes as $c) foreach (['verstuurd', 'antwoord', 'geen'] as $k) $uit[$naam][$k] += (int)($st[$c][$k] ?? 0);
    }
    return $uit;
}
function wv_prospect_zoek(array $alle, string $bedrijf, string $url = ''): ?int
{
    $k = wv_crm_sleutel_naam($bedrijf); $u = strtolower(preg_replace('#^https?://(www\.)?#', '', rtrim($url, '/')));
    foreach ($alle as $i => $p) {
        if ($k !== '' && wv_crm_sleutel_naam($p['bedrijf'] ?? '') === $k) return $i;
        if ($u !== '' && strtolower(preg_replace('#^https?://(www\.)?#', '', rtrim((string)($p['url'] ?? ''), '/'))) === $u) return $i;
    }
    return null;
}
// Hetzelfde mailadres is hetzelfde bedrijf: zo komt een antwoord bij het bedrijf terecht dat is gemaild, ook als de naam anders is gespeld.
function wv_prospect_zoek_mail(array $alle, string $mail): ?int
{
    $m = strtolower(trim($mail)); if ($m === '' || strpos($m, '@') === false) return null;
    foreach ($alle as $i => $p) if (strtolower(trim((string)($p['mail'] ?? ''))) === $m) return $i;
    return null;
}
// Namen die erop lijken (voor als een statusmelding een bedrijf niet precies vindt).
function wv_prospect_lijkt_op(array $alle, string $bedrijf, int $max = 5): array
{
    $k = wv_crm_sleutel_naam($bedrijf); if (strlen($k) < 4) return [];
    $uit = [];
    foreach ($alle as $p) {
        $n = wv_crm_sleutel_naam((string)($p['bedrijf'] ?? '')); if (strlen($n) < 4) continue;
        $pct = 0.0; similar_text($k, $n, $pct);
        $bevat = (strlen($n) >= 6 && strpos($k, $n) !== false) || (strlen($k) >= 6 && strpos($n, $k) !== false);
        if ($bevat || $pct >= 72) $uit[] = [$bevat ? 100.0 : $pct, (string)$p['bedrijf'] . (!empty($p['plaats']) ? ' (' . $p['plaats'] . ')' : '')];
    }
    usort($uit, fn($a, $b) => $b[0] <=> $a[0]);
    return array_column(array_slice($uit, 0, $max), 1);
}
function wv_prospect_opslaan(array $in, string $wie): array
{
    $alle = wv_prospects();
    $bedrijf = wv_crm_schoon($in['bedrijf'] ?? '', 120);
    if ($bedrijf === '') return ['ok' => false, 'fout' => 'bedrijf ontbreekt'];
    $i = wv_prospect_zoek($alle, $bedrijf, (string)($in['url'] ?? ''));
    $status = isset(WV_PROS_STATUS[$in['status'] ?? '']) ? $in['status'] : null;
    if ($i === null) {
        $p = ['id' => wv_crm_id(), 'tijd' => time(), 'bedrijf' => $bedrijf, 'plaats' => wv_crm_schoon($in['plaats'] ?? '', 80), 'branche' => wv_crm_schoon($in['branche'] ?? '', 80),
              'url' => wv_crm_schoon($in['url'] ?? '', 200), 'mail' => wv_crm_schoon($in['mail'] ?? '', 160), 'kanaal' => wv_crm_schoon($in['kanaal'] ?? '', 80),
              'status' => $status ?? 'klaar', 'gemaild' => ($status === 'gemaild') ? time() : 0, 'notitie' => wv_crm_schoon($in['notitie'] ?? '', 2000), 'opvolgen' => '', 'bron' => $wie,
              'contact' => wv_crm_schoon($in['contact'] ?? '', 80), 'rol' => wv_crm_schoon($in['rol'] ?? '', 60), 'telefoon' => wv_crm_schoon($in['telefoon'] ?? '', 30), 'reden' => wv_crm_schoon($in['reden'] ?? '', 300), 'berichten' => [],
              'variant' => wv_variant_schoon($in['variant'] ?? ''), 'door' => $wie === 'hunter' ? wv_door_schoon($in['door'] ?? '') : ''];
        wv_crm_bericht_erbij($p, $in);
        array_unshift($alle, $p);
        wv_schrijf('prospects', array_slice($alle, 0, 3000));
        return ['ok' => true, 'nieuw' => true, 'id' => $p['id']];
    }
    // bestaat al: alleen status/notitie bijwerken, nooit 'geen' overschrijven
    if (($alle[$i]['status'] ?? '') === 'geen' && $status !== 'geen') return ['ok' => true, 'nieuw' => false, 'id' => $alle[$i]['id'], 'let_op' => 'geen interesse, niet benaderen'];
    if ($status) { $alle[$i]['status'] = $status; if ($status === 'gemaild' && empty($alle[$i]['gemaild'])) $alle[$i]['gemaild'] = time(); }
    if (!empty($in['notitie'])) $alle[$i]['notitie'] = trim(($alle[$i]['notitie'] ?? '') . "\n" . wv_crm_schoon($in['notitie'], 500));
    foreach (['contact' => 80, 'rol' => 60, 'telefoon' => 30, 'reden' => 300, 'mail' => 160, 'url' => 200, 'plaats' => 80, 'branche' => 80] as $k => $max)
        if (!empty($in[$k]) && empty($alle[$i][$k])) $alle[$i][$k] = wv_crm_schoon($in[$k], $max);
    if (empty($alle[$i]['variant']) && wv_variant_schoon($in['variant'] ?? '') !== '') $alle[$i]['variant'] = wv_variant_schoon($in['variant']);
    if (empty($alle[$i]['door']) && !empty($in['door']) && $wie === 'hunter') $alle[$i]['door'] = wv_door_schoon($in['door']);
    wv_crm_bericht_erbij($alle[$i], $in);
    $alle[$i]['bijgewerkt'] = time();
    wv_schrijf('prospects', $alle);
    return ['ok' => true, 'nieuw' => false, 'id' => $alle[$i]['id']];
}
function wv_prospect_bijwerken(string $id, array $velden, string $wie): bool
{
    $alle = wv_prospects();
    foreach ($alle as &$p) if (($p['id'] ?? '') === $id) {
        if (isset($velden['status']) && isset(WV_PROS_STATUS[$velden['status']])) { $p['status'] = $velden['status']; if ($velden['status'] === 'gemaild' && empty($p['gemaild'])) $p['gemaild'] = time(); }
        if (array_key_exists('notitie', $velden)) $p['notitie'] = wv_crm_schoon($velden['notitie'], 2000);
        if (array_key_exists('opvolgen', $velden)) $p['opvolgen'] = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$velden['opvolgen']) ? $velden['opvolgen'] : '';
        foreach (['contact' => 80, 'telefoon' => 30] as $k => $max) if (array_key_exists($k, $velden)) $p[$k] = wv_crm_schoon($velden[$k], $max);
        if (array_key_exists('wie', $velden)) $p['wie'] = isset(WV_TEAM[$velden['wie']]) ? $velden['wie'] : '';
        $p['bijgewerkt'] = time(); $p['door'] = $wie;
        return wv_schrijf('prospects', $alle);
    }
    return false;
}

// Verstuurd bericht bij een prospect bewaren (onderwerp en tekst), zodat jullie kunnen nalezen wat er is gestuurd.
function wv_crm_bericht_erbij(array &$p, array $in): void
{
    $tekst = wv_crm_schoon($in['bericht'] ?? '', 4000);
    if ($tekst === '') return;
    $p['berichten'] = $p['berichten'] ?? [];
    $laatste = end($p['berichten']);
    if (is_array($laatste) && ($laatste['tekst'] ?? '') === $tekst) return;   // dezelfde mail nog eens gemeld (herhaalde aanroep): niet dubbel bewaren
    $p['berichten'][] = ['t' => time(), 'onderwerp' => wv_crm_schoon($in['onderwerp'] ?? '', 160), 'tekst' => $tekst, 'aan' => wv_crm_schoon($in['mail'] ?? ($p['mail'] ?? ''), 160)];
    $p['berichten'] = array_slice($p['berichten'], -10);
}

// ---------- agent: activiteit en rondes ----------
const WV_AGENT_SOORT = ['ronde' => 'Ronde', 'gevonden' => 'Gevonden', 'gemaild' => 'Gemaild', 'status' => 'Status', 'antwoord' => 'Antwoord', 'notitie' => 'Notitie', 'fout' => 'Probleem'];
function wv_agent_log(): array { return wv_lees('agent-log', []); }
function wv_agent_noteer(string $soort, string $tekst, string $bedrijf = '', string $id = ''): void
{
    $l = wv_agent_log();
    array_unshift($l, ['t' => time(), 'soort' => isset(WV_AGENT_SOORT[$soort]) ? $soort : 'notitie', 'tekst' => wv_crm_schoon($tekst, 400), 'bedrijf' => wv_crm_schoon($bedrijf, 120), 'id' => $id]);
    wv_schrijf('agent-log', array_slice($l, 0, 1500));
}
function wv_agent_rondes(): array { return wv_lees('agent-rondes', []); }
function wv_agent_ronde(array $in): void
{
    $r = wv_agent_rondes();
    array_unshift($r, ['t' => time(), 'gezocht' => wv_crm_schoon($in['gezocht'] ?? '', 300), 'bekeken' => (int)($in['bekeken'] ?? 0), 'gevonden' => (int)($in['gevonden'] ?? 0), 'gemaild' => (int)($in['gemaild'] ?? 0), 'notitie' => wv_crm_schoon($in['notitie'] ?? '', 600)]);
    wv_schrijf('agent-rondes', array_slice($r, 0, 400));
}
function wv_agent_contact(): void { wv_schrijf('agent-status', ['laatst' => time()]); }
function wv_agent_laatst(): int { return (int)(wv_lees('agent-status', [])['laatst'] ?? 0); }

// ---------- opvolgen ----------
// Geeft een lijst met dingen die vandaag aandacht nodig hebben.
function wv_opvolgen(): array
{
    $vandaag = date('Y-m-d'); $uit = [];
    foreach (wv_leads() as $l) {
        $st = $l['status'] ?? 'nieuw';
        if (in_array($st, ['klant', 'afgerond', 'geen'], true)) continue;
        if (!empty($l['opvolgen']) && $l['opvolgen'] <= $vandaag) $uit[] = ['soort' => 'aanvraag', 'id' => $l['id'], 'naam' => ($l['bedrijf'] ?: $l['naam']), 'reden' => 'Opvolgdatum ' . date('d-m', strtotime($l['opvolgen'])), 'prio' => 1];
        elseif ($st === 'nieuw') $uit[] = ['soort' => 'aanvraag', 'id' => $l['id'], 'naam' => ($l['bedrijf'] ?: $l['naam']), 'reden' => 'Nieuwe aanvraag, nog niet opgepakt', 'prio' => 0];
    }
    foreach (wv_prospects() as $p) {
        $st = $p['status'] ?? '';
        if (in_array($st, ['klant', 'geen'], true)) continue;
        if (!empty($p['opvolgen']) && $p['opvolgen'] <= $vandaag) { $uit[] = ['soort' => 'prospect', 'id' => $p['id'], 'naam' => $p['bedrijf'], 'reden' => 'Opvolgdatum ' . date('d-m', strtotime($p['opvolgen'])), 'prio' => 1]; continue; }
        if ($st === 'geantwoord') $uit[] = ['soort' => 'prospect', 'id' => $p['id'], 'naam' => $p['bedrijf'], 'reden' => 'Heeft geantwoord: reageer', 'prio' => 0];
        elseif ($st === 'gemaild' && !empty($p['gemaild']) && time() - (int)$p['gemaild'] > WV_OPVOLG_DAGEN * 86400 && empty($p['opvolgen']))
            $uit[] = ['soort' => 'prospect', 'id' => $p['id'], 'naam' => $p['bedrijf'], 'reden' => 'Gemaild op ' . date('d-m', (int)$p['gemaild']) . ', geen reactie: bellen', 'prio' => 2];
    }
    usort($uit, fn($a, $b) => $a['prio'] <=> $b['prio']);
    return $uit;
}

// ---------- bellen ----------
const WV_BEL_UITKOMST = ['interesse' => 'Interesse', 'terugbellen' => 'Terugbellen', 'geengehoor' => 'Geen gehoor', 'geen' => 'Geen interesse'];
function wv_volgende_werkdag(int $dagen = 1): string { $d = new DateTime('today'); for ($i = 0; $i < $dagen; ) { $d->modify('+1 day'); if ((int)$d->format('N') <= 5) $i++; } return $d->format('Y-m-d'); }
function wv_naam_van(string $wie): string { foreach (WV_TEAM as $k => [$n]) if (str_contains(strtolower($wie), $k)) return $n; return ucfirst(explode('@', $wie)[0]); }

// De bellijst: alles wat nog loopt, verdeeld in 'nu' (vandaag bellen) en 'later'.
function wv_bellijst(string $filter = 'alle'): array
{
    $vandaag = date('Y-m-d'); $nu = []; $later = [];
    foreach (wv_prospects() as $p) {
        $st = $p['status'] ?? '';
        if (in_array($st, ['klant', 'geen'], true)) continue;
        if (isset(WV_TEAM[$filter]) && wv_prospect_wie($p) !== $filter) continue;
        $op = (string)($p['opvolgen'] ?? '');
        $vers = $st === 'gemaild' && !empty($p['gemaild']) && date('Y-m-d', (int)$p['gemaild']) === $vandaag;
        if (($op !== '' && $op > $vandaag) || $vers) { $p['_wanneer'] = $op ?: wv_volgende_werkdag(); $later[] = $p; continue; }
        $p['_prio'] = in_array($st, ['geantwoord', 'gesprek'], true) ? 0 : ($op !== '' ? 1 : ($st === 'bellen' ? 2 : ($st === 'gemaild' ? 3 : 4)));
        $nu[] = $p;
    }
    $kv = fn($x) => array_search(wv_kans($x), WV_KANS, true);
    usort($nu, fn($a, $b) => [$a['_prio'], $kv($a), empty($a['telefoon']), (int)($a['gemaild'] ?: $a['tijd'])] <=> [$b['_prio'], $kv($b), empty($b['telefoon']), (int)($b['gemaild'] ?: $b['tijd'])]);
    usort($later, fn($a, $b) => $a['_wanneer'] <=> $b['_wanneer']);
    return ['nu' => $nu, 'later' => $later];
}

// Uitkomst van een belpoging vastleggen.
function wv_prospect_gebeld(string $id, array $in, string $wie): bool
{
    $alle = wv_prospects(); $u = (string)($in['uitkomst'] ?? '');
    foreach ($alle as &$p) if (($p['id'] ?? '') === $id) {
        foreach (['contact' => 80, 'telefoon' => 30] as $k => $max) if (trim((string)($in[$k] ?? '')) !== '') $p[$k] = wv_crm_schoon($in[$k], $max);
        $notitie = wv_crm_schoon($in['notitie'] ?? '', 600);
        $datum = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($in['datum'] ?? '')) ? $in['datum'] : '';
        if (isset(WV_BEL_UITKOMST[$u])) {
            if ($u === 'interesse') { $p['status'] = 'gesprek'; $p['opvolgen'] = $datum; }
            elseif ($u === 'terugbellen') { $p['status'] = 'bellen'; $p['opvolgen'] = $datum ?: wv_volgende_werkdag(); }
            elseif ($u === 'geengehoor') { $p['opvolgen'] = wv_volgende_werkdag(); }
            else { $p['status'] = 'geen'; $p['opvolgen'] = ''; }
            $p['gesprekken'] = array_slice(array_merge($p['gesprekken'] ?? [], [['t' => time(), 'wie' => wv_naam_van($wie), 'uitkomst' => $u, 'notitie' => $notitie, 'datum' => $p['opvolgen']]]), -20);
            $regel = date('d-m H:i') . ' · ' . wv_naam_van($wie) . ' · ' . WV_BEL_UITKOMST[$u] . ($p['opvolgen'] && $u !== 'geen' ? ' (opvolgen ' . date('d-m', strtotime($p['opvolgen'])) . ')' : '') . ($notitie !== '' ? ': ' . $notitie : '');
            $p['notitie'] = wv_crm_schoon(trim($regel . "\n" . ($p['notitie'] ?? '')), 2000);
        } elseif ($notitie !== '') $p['notitie'] = wv_crm_schoon(trim(date('d-m H:i') . ' · ' . wv_naam_van($wie) . ': ' . $notitie . "\n" . ($p['notitie'] ?? '')), 2000);
        $p['bijgewerkt'] = time(); $p['door'] = $wie;
        return wv_schrijf('prospects', $alle);
    }
    return false;
}
function wv_gebeld_vandaag(): array
{
    $v = date('Y-m-d'); $uit = ['totaal' => 0, 'interesse' => 0, 'terugbellen' => 0, 'geengehoor' => 0, 'geen' => 0];
    foreach (wv_prospects() as $p) foreach (($p['gesprekken'] ?? []) as $g) if (date('Y-m-d', (int)$g['t']) === $v) { $uit['totaal']++; $uit[$g['uitkomst']] = ($uit[$g['uitkomst']] ?? 0) + 1; }
    return $uit;
}

// Kleurcode voor de bellijst: hoe groot is de kans dat ze een (nieuwe) website willen?
// Korte labels (passen in de kolom). 'Geen site' alleen als dat is gecontroleerd (site_check = geen); anders 'Nog checken'.
const WV_KANS = [['Reageerde', 'warm'], ['Geen site', 'hoog'], ['Simpele site', 'mid'], ['Eigen site', 'laag'], ['Nog checken', 'laag']];
function wv_kans(array $p): array
{
    if (in_array($p['status'] ?? '', ['geantwoord', 'gesprek'], true)) return WV_KANS[0];
    $u = strtolower((string)($p['url'] ?? ''));
    if ($u === '') return ($p['site_check'] ?? '') === 'geen' ? WV_KANS[1] : WV_KANS[4];
    foreach (['wix', 'jouwweb', 'webnode', 'wordpress.com', 'site123', 'godaddysites', 'business.site', 'weebly', 'strikingly', 'mijnwebsite', 'yolasite', 'jimdo', 'one.com', 'blogspot', 'facebook.com', 'instagram.com'] as $b) if (str_contains($u, $b)) return WV_KANS[2];
    return WV_KANS[3];
}
