<?php
// Welke teksten in het beheer staan, met leesbare namen.
// Een pad wijst naar een tekst in de site, bijvoorbeeld ['tiles', 0, 1].
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }

function wv_groepen(array $std): array
{
    $nl = $std['nl'];
    $L = fn(array $pad, string $label, string $type = 'kort', bool $alleenNl = false) => ['pad' => $pad, 'label' => $label, 'type' => $type, 'nl' => $alleenNl];
    $g = [];

    $v = [$L(['title'], 'Titel in het browsertabblad')];
    foreach ($nl['fam'] as $i => $_) $v[] = $L(['fam', $i, 1], 'Bovenbalk: adres ' . ($i + 1));
    $v[] = $L(['soon'], 'Woord "binnenkort" in de bovenbalk');
    $g[] = ['id' => 'algemeen', 'titel' => 'Algemeen en bovenbalk', 'velden' => $v];

    $v = [];
    foreach (['n1' => 'Menu 1', 'n2' => 'Menu 2', 'n3' => 'Menu 3', 'n4' => 'Menu 4', 'n5' => 'Menu 5', 'n6' => 'Menu: Werk', 'ncta' => 'Knop rechtsboven', 'menu' => 'Menuknop (mobiel)'] as $k => $t) $v[] = $L([$k], $t);
    $v[] = $L(['nh'], 'Menu: Home (voettekst)');
    foreach (['werk' => 'Werk', 'werkwijze' => 'Hoe het werkt', 'over' => 'Over ons', 'vragen' => 'Vragen', 'contact' => 'Contact'] as $k => $t) $v[] = $L(['pages', $k], "Paginanaam in tabblad: $t");
    $v[] = $L(['nx'], 'Woord voor "Verder"-link onderaan');
    $g[] = ['id' => 'menu', 'titel' => "Menu en pagina's", 'velden' => $v];

    $g[] = ['id' => 'cta', 'titel' => 'Blok onderaan elke pagina', 'velden' => [$L(['cta_k'], 'Label'), $L(['cta_h'], 'Kop'), $L(['cta_w'], 'Tweede knop')]];

    $v = [$L(['hk'], 'Klein label boven de kop'), $L(['hh'], 'Grote kop'), $L(['hp'], 'Introtekst', 'lang'), $L(['hc1'], 'Hoofdknop'), $L(['hc2'], 'Tweede link')];
    foreach ($nl['hticks'] as $i => $_) $v[] = $L(['hticks', $i], 'Kenmerk ' . ($i + 1));
    $g[] = ['id' => 'hero', 'titel' => 'Bovenste blok (hero)', 'velden' => $v];

    $v = [];
    foreach ($nl['ub'] as $i => $_) $v[] = $L(['ub', $i], 'Bovenbalk: punt ' . ($i + 1));
    $v[] = $L(['rv_top'], 'Bovenbalk: tekst na het gemiddelde (bijv. "op Google")');
    $g[] = ['id' => 'bovenbalk', 'titel' => 'Bovenbalk (vertrouwen)', 'velden' => $v];

    $v = [$L(['rv_k'], 'Label'), $L(['rv_h'], 'Kop'), $L(['rv_p'], 'Introtekst', 'lang'), $L(['rv_n'], 'Woord na het aantal (bijv. "Google-reviews")'), $L(['rv_g'], 'Regel onder elke review'), $L(['rv_eh'], 'Zolang er geen reviews zijn: kop'), $L(['rv_ep'], 'Zolang er geen reviews zijn: tekst', 'lang'), $L(['rv_b'], 'Knop "Schrijf een review"'),
        $L(['rv_url'], 'Link naar jullie Google-reviewpagina (begint met https://). Leeg = geen knop', 'url', true)];
    $g[] = ['id' => 'reviews', 'titel' => 'Reviews', 'velden' => $v, 'reviews' => true];

    $v = [$L(['pr_k'], 'Label'), $L(['pr_h'], 'Kop'), $L(['pr_p'], 'Introtekst', 'lang')];
    foreach ($nl['probs'] as $i => $_) { $n = 'Situatie ' . ($i + 1); $v[] = $L(['probs', $i, 0], "$n: zoals de klant het zegt"); $v[] = $L(['probs', $i, 1], "$n: wat wij doen", 'lang'); $v[] = $L(['probs', $i, 2], "$n: linktekst"); }
    $g[] = ['id' => 'probleem', 'titel' => 'Herken je dit?', 'velden' => $v];

    $v = [$L(['wa_nr'], 'WhatsApp-nummer (bijvoorbeeld 31612345678 of 0612345678)', 'kort', true), $L(['wa_l'], 'Tekst op de knop'), $L(['wa_or'], 'Tekst in het contactblok'), $L(['wa_t'], 'Bericht dat klaarstaat in WhatsApp', 'lang')];
    $g[] = ['id' => 'whatsapp', 'titel' => 'WhatsApp', 'velden' => $v];

    $v = [$L(['g_k'], 'Label'), $L(['g_h'], 'Kop'), $L(['g_p'], 'Introtekst', 'lang'), $L(['disc'], 'Linktekst onder elke tegel')];
    foreach ($nl['tiles'] as $i => $_) { $v[] = $L(['tiles', $i, 0], 'Tegel ' . ($i + 1) . ': titel'); $v[] = $L(['tiles', $i, 1], 'Tegel ' . ($i + 1) . ': tekst', 'lang'); }
    $g[] = ['id' => 'krijgt', 'titel' => 'Wat je krijgt', 'velden' => $v];

    $v = [$L(['wk_k'], 'Label'), $L(['wk_h'], 'Kop'), $L(['wk_p'], 'Introtekst', 'lang'), $L(['wk_c'], 'Label klantproject'), $L(['wk_x'], 'Label voorbeeldontwerp'), $L(['wk_cta'], 'Knop'), $L(['wk_note'], 'Kleine regel onder de projecten', 'lang')];
    foreach ($nl['wk_v'] as $i => $_) $v[] = $L(['wk_v', $i], 'Wisselknop ' . ($i + 1));
    foreach ($nl['work'] as $i => $w) {
        $n = 'Project ' . ($i + 1);
        foreach ([0 => 'naam', 1 => 'branche', 2 => 'wat we maakten', 4 => 'kop op de site', 5 => 'zin op de site', 6 => 'knop op de site'] as $j => $t) $v[] = $L(['work', $i, $j], "$n: $t");
        $v[] = $L(['work', $i, 3], "$n: beschrijving", 'lang');
        foreach ($w[7] as $j => $_) $v[] = $L(['work', $i, 7, $j], "$n: menu " . ($j + 1));
        foreach ($w[8] as $j => $_) $v[] = $L(['work', $i, 8, $j], "$n: blok " . ($j + 1));
        foreach ($w[9] ?? [] as $j => $_) $v[] = $L(['work', $i, 9, $j], "$n: wat erin zit " . ($j + 1));
        foreach ([0 => 'kopje reviews', 1 => 'review 1', 2 => 'naam bij review 1', 3 => 'review 2', 4 => 'naam bij review 2'] as $j => $t) if (isset($w[10][$j])) $v[] = $L(['work', $i, 10, $j], "$n: $t");
        foreach ([0 => 'kopje info', 1 => 'info regel 1', 2 => 'info regel 2'] as $j => $t) if (isset($w[11][$j])) $v[] = $L(['work', $i, 11, $j], "$n: $t");
    }
    $v[] = $L(['wk_f'], 'Kopje "Wat erin zit"');
    $v[] = $L(['wk_live'], 'Link "Bekijk de live site"');
    $g[] = ['id' => 'werk', 'titel' => 'Werk (projecten)', 'velden' => $v];

    $v = [$L(['h_k'], 'Label'), $L(['h_h'], 'Kop')];
    foreach ($nl['steps'] as $i => $_) { $v[] = $L(['steps', $i, 0], 'Stap ' . ($i + 1) . ': titel'); $v[] = $L(['steps', $i, 1], 'Stap ' . ($i + 1) . ': tekst', 'lang'); }
    $g[] = ['id' => 'werkt', 'titel' => 'Hoe het werkt', 'velden' => $v];

    $v = [$L(['w_k'], 'Label'), $L(['w_h'], 'Kop'), $L(['w_p'], 'Introtekst', 'lang')];
    foreach ($nl['ind'] as $i => $b) {
        $n = 'Branche ' . ($i + 1);
        $v[] = $L(['ind', $i, 'n'], "$n: naam");
        $v[] = $L(['ind', $i, 'h'], "$n: voorbeeldkop");
        foreach ($b['i'] as $j => $_) { $v[] = $L(['ind', $i, 'i', $j, 0], "$n: punt " . ($j + 1) . ' titel'); $v[] = $L(['ind', $i, 'i', $j, 1], "$n: punt " . ($j + 1) . ' tekst'); }
    }
    $g[] = ['id' => 'branches', 'titel' => 'Branchekiezer', 'velden' => $v];

    $v = [$L(['p_k'], 'Label'), $L(['p_h'], 'Kop'), $L(['p_p'], 'Uitleg', 'lang')];
    foreach ($nl['pts'] as $i => $_) { $v[] = $L(['pts', $i, 1], 'Punt ' . ($i + 1) . ': titel'); $v[] = $L(['pts', $i, 2], 'Punt ' . ($i + 1) . ': tekst', 'lang'); }
    $g[] = ['id' => 'prijs', 'titel' => 'Prijs', 'velden' => $v];

    $v = [$L(['f_k'], 'Label'), $L(['f_h'], 'Kop'), $L(['f_p'], 'Introtekst', 'lang')];
    foreach ($nl['road'] as $i => $_) { $n = 'Stap ' . ($i + 1); $v[] = $L(['road', $i, 0], "$n: naam"); $v[] = $L(['road', $i, 1], "$n: tekst", 'lang'); $v[] = $L(['road', $i, 2], "$n: status"); }
    $g[] = ['id' => 'stappen', 'titel' => 'Stappen van W&V', 'velden' => $v];

    $v = [$L(['ab_k'], 'Label'), $L(['ab_h'], 'Kop'), $L(['ab_p'], 'Introtekst', 'lang')];
    foreach ($nl['people'] as $i => $p) {
        $n = 'Persoon ' . ($i + 1);
        $v[] = $L(['people', $i, 1], "$n: naam");
        $v[] = $L(['people', $i, 2], "$n: rol");
        $v[] = $L(['people', $i, 3], "$n: tekst", 'lang');
        foreach ($p[4] as $j => $_) $v[] = $L(['people', $i, 4, $j], "$n: label " . ($j + 1));
        if (isset($p[6])) $v[] = $L(['people', $i, 6], "$n: aanspreekpunt voor");
        if (isset($p[5])) $v[] = $L(['people', $i, 5], "$n: e-mailadres", 'mail', true);
    }
    $v[] = $L(['ab_pr'], 'Tekst "Aanspreekpunt voor"');
    foreach ($nl['ab_s'] ?? [] as $i => $_) { $v[] = $L(['ab_s', $i, 0], 'Verhaal ' . ($i + 1) . ': titel'); $v[] = $L(['ab_s', $i, 1], 'Verhaal ' . ($i + 1) . ': tekst', 'lang'); }
    $v[] = $L(['ab_vh'], 'Kopje waarden');
    foreach ($nl['ab_v'] ?? [] as $i => $_) { $v[] = $L(['ab_v', $i, 0], 'Waarde ' . ($i + 1) . ': titel'); $v[] = $L(['ab_v', $i, 1], 'Waarde ' . ($i + 1) . ': tekst', 'lang'); }
    $g[] = ['id' => 'over', 'titel' => 'Over ons', 'velden' => $v];

    $g[] = ['id' => 'faq', 'titel' => 'Veelgestelde vragen', 'velden' => [$L(['q_k'], 'Label'), $L(['q_h'], 'Kop')], 'faq' => true];

    $v = [$L(['s_k'], 'Label'), $L(['s_h'], 'Kop'), $L(['s_p'], 'Introtekst', 'lang')];
    foreach (['f1' => 'Veld: naam', 'f2' => 'Veld: e-mail', 'f3' => 'Veld: bedrijf', 'f4' => 'Veld: ik wil', 'f5' => 'Veld: tekst voor de site', 'up_l' => 'Upload: label', 'up_h' => 'Upload: titel', 'up_p' => 'Upload: uitleg', 'f7' => 'Verzendknop', 'f8' => 'Melding na versturen', 'f_busy' => 'Knoptekst tijdens versturen', 'f_err' => 'Melding als versturen mislukt', 'f_big' => 'Melding bij te grote bestanden', 'f_priv' => 'Privacyzin onder de knop', 'f9' => 'Knop kopieer aanvraag', 'f_or' => 'Tekst "Of mail naar"', 'copy' => 'Knop kopieer', 'b_text' => 'Aanvraag: kopje tekst', 'b_files' => 'Aanvraag: kopje bestanden'] as $k => $t) $v[] = $L([$k], $t, in_array($k, ['f8', 'f_err', 'f_big'], true) ? 'lang' : 'kort');
    foreach ($nl['need'] as $i => $_) $v[] = $L(['need', $i], 'Keuze "ik wil" ' . ($i + 1));
    $g[] = ['id' => 'contact', 'titel' => 'Contact en formulier', 'velden' => $v];

    $v = [];
    foreach (['fd' => 'Korte omschrijving', 'fh1' => 'Kopje kolom 2', 'fh3' => 'Kopje kolom 3', 'fh2' => 'Kopje kolom 4', 'foot' => 'Regel onderaan'] as $k => $t) $v[] = $L([$k], $t, $k === 'fd' ? 'lang' : 'kort');
    $g[] = ['id' => 'footer', 'titel' => 'Voettekst', 'velden' => $v];

    return $g;
}
