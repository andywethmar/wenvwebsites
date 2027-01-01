<?php
// De agents van W&V beheren: wie er werkt, in welk team, wat hij kan, wat hij leerde en wat iedereen moet weten.
// De pagina is agents.php, de knoppen lopen via agents-api.php. De agents zelf lezen het mee met de werkwijze
// (hunter-api.php?a=werkwijze of a=start) en kunnen een les voorstellen (a=les). Heeft lib, crm-lib, stats-lib en team-lib nodig.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }

// ---------- vaste gegevens: teams, rollen, skills, hulpmiddelen en grenzen ----------
// Alles hieronder komt uit de echte opdrachten van de agents en uit werkwijze.php. Verandert een opdracht, pas het dan hier ook aan.
const WV_TEAMS = [ // id => [naam, kleur, waarvoor]
    'leiding' => ['Leiding', '#a8814a', 'Plannen, keuren en jullie bijpraten'],
    'klanten' => ['Klanten vinden', '#d79a1c', 'Bedrijven zoeken, nakijken, mailen en antwoorden'],
    'bouw' => ['Websites bouwen', '#d4508c', 'Ontwerp en bouw'],
    'groei' => ['Gevonden worden', '#1b9e90', 'Google, AI-zoekmachines, socials en cijfers'],
    'techniek' => ['Alles draait', '#7d55d6', 'Hosting, controle en back-ups'],
];
const WV_AGENT_TEAM = ['noor' => 'leiding', 'sophie' => 'leiding', 'hunter' => 'klanten', 'bram' => 'klanten', 'lotte' => 'klanten', 'sanne' => 'bouw', 'daan' => 'bouw',
    'mila' => 'groei', 'fenna' => 'groei', 'iris' => 'groei', 'sem' => 'techniek', 'bob' => 'techniek'];
// Wie stond al op pauze voordat de knop er was, met de reden.
const WV_AGENT_PAUZE = ['sanne' => ['t' => 1797066000, 'door' => 'Andy', 'reden' => 'de concept-keten ligt stil']];
const WV_AGENT_BRIEF = [
    'noor' => 'Projectleider en eindcontrole. Stap 4 van de concept-keten: keurt elk concept van Sanne goed of stuurt het met feedback terug (feiten, spelling, toon, foto’s, kleuren, links). Leidt elke vrijdag het teamoverleg en stelt Andy verbeteringen voor.',
    'hunter' => 'Sales en prospectie. Zoekt elke werkdag bedrijven rond Vinkeveen (Andy) en Dongen (Alex) en stuurt de korte eerste mail: over AI, of over een website. Vier varianten worden tegen elkaar getest. Een tweede lezer loopt elke mail na voor hij weggaat. De concept-keten staat op pauze.',
    'sanne' => 'Design. Stap 3 van de concept-keten: bouwt de conceptwebsite op basis van de feiten van Bram, met de eigen foto’s en kleuren van het bedrijf (anders passende rechtenvrije foto’s). Verwerkt de feedback van Noor. Nooit verzonnen reviews of gegevens.',
    'daan' => 'Frontend. Controleert elke maandag alle pagina’s en de nieuwste concepten technisch: fouten, mobiel, links, gewicht. Bouwt de site verder af zodra een klant ja zegt op een concept.',
    'sem' => 'Hosting. Controleert elke maandag of site, portaal, sitemap en de automatische updates via GitHub werken, en telt afleverproblemen van de mail. Meldt wat Andy bij TransIP moet regelen.',
    'lotte' => 'Klantenservice. Zet elke werkdag voor elke reactie van een ondernemer en elke nieuwe aanvraag een conceptantwoord klaar in Gmail; Andy of Alex verstuurt. Deelt in het teamoverleg welke vragen en bezwaren terugkomen.',
    'mila' => 'SEO en teksten. Bekijkt elke dag wenvwebsites.nl en voert kleine verbeteringen door: titels, beschrijvingen, interne links, landingspagina’s en blog. Stemt af met Iris (cijfers) en geeft Hunter en Sanne tekstadvies via het teamoverleg.',
    'fenna' => 'Socials. Maakt elke maandag en donderdag TikTok-video’s met de stemmen van Andy en Alex en zet ze klaar in Buffer; jullie keuren elke post goed. Instagram is live en doen Andy en Alex zelf.',
    'iris' => 'Analytics. Maakt elke ochtend een snapshot met dashboard en KPI’s (bezoekers, bronnen, Google Ads, aanvragen, de mailcampagne en de concept-keten), geeft feedback en stuurt A/B-tests op de homepage. Deelt in het teamoverleg wat werkt.',
    'bram' => 'Factcheck en test. Kijkt elke werkdag na of bedrijven op de lijst nog bestaan en of hun website klopt. Stap 2 van de concept-keten: levert feiten, foto’s en kleuren aan Sanne.',
    'bob' => 'Bewaakt het portaal. Maakt elke nacht een back-up van de gegevens en meet om het half uur of de site en het portaal werken. Dit draait vanzelf op de server; de uitslag staat bij Gezondheid.',
    'sophie' => 'Executive assistant van Andy en Alex. Stuurt elke ochtend om 09:12 één mail met de updates van gisteren, wat op jullie wacht, dashboard-snapshots, kosten, gemaakte video’s en posts, en de planning van vandaag.',
];
const WV_SKILL_INFO = [ // wat een skill of gratis hulpmiddel doet, in een zin
    'Website-review' => 'Loopt een pagina na op boodschap, leesbaarheid, telefoon en fouten.', 'Design-kritiek' => 'Kijkt als ontwerper: wat valt op, wat leidt af.', 'Merkcheck' => 'Past de tekst bij hoe W&V praat, zonder claims die we niet waarmaken.',
    'Weekoverzicht' => 'Vat de week samen: wat is klaar, wat schoof op.', 'Pipeline-review' => 'Waar blijven bedrijven hangen tussen eerste mail en klant.', 'Bedrijfsonderzoek' => 'Zoekt uit wat een bedrijf doet en voor wie.',
    'Lead-triage' => 'Kiest wie de meeste kans geeft.', 'Outreach schrijven' => 'Woordkeus voor korte mails, binnen de vaste teksten.', 'Frontend-design' => 'Ontwerpt pagina’s die er niet uitzien als een sjabloon.', 'Landingspagina' => 'Bouwt een pagina met één duidelijk doel.',
    'Designsysteem' => 'Legt kleuren, letters en afstanden vast voor een site.', 'Motion (GSAP)' => 'Beweging op een website, subtiel.', 'Micro-interacties' => 'Kleine reacties op tikken en scrollen.', 'Toegankelijkheid' => 'Kan iedereen de site gebruiken: contrast, toetsenbord, schermlezer.',
    '60 fps-animatie' => 'Beweging die soepel blijft op een telefoon.', 'Inbox-sweep' => 'Loopt de inbox na en zet antwoorden klaar.', 'UX-teksten' => 'Knoppen, meldingen en korte uitleg.', 'SEO-audit' => 'Wat staat in de weg om gevonden te worden.', 'Content schrijven' => 'Blog, landingspagina of post.',
    'Campagneplan' => 'Doel, doelgroep, boodschap en planning van een campagne.', 'Video maken' => 'Van idee naar korte video.', 'Dashboard bouwen' => 'De cijfers die ertoe doen, in één beeld.', 'Datavisualisatie' => 'De juiste grafiek bij het getal.', 'Prestatierapport' => 'Wat werkte, wat niet, wat nu.',
    'Dagbriefing' => 'De dag in twee minuten.', 'Grafieken' => 'Cijfers als beeld in de ochtendmail.', 'Unsplash' => 'Rechtenvrije foto’s.', 'Lighthouse' => 'Meet snelheid, SEO en toegankelijkheid.', 'Playwright' => 'Opent pagina’s als een echte bezoeker en maakt schermfoto’s.', 'Google Search Console' => 'Hoe Google de site ziet.',
    'Canva' => 'Beelden voor posts.', 'Eigen statistieken' => 'De teller op wenvwebsites.nl, zonder cookies.', 'axe-core' => 'Test toegankelijkheid automatisch.', 'KvK en Google Maps' => 'Bestaat het bedrijf nog, en waar.',
];
const WV_AGENT_SKILLS = [ // 't:' = gratis hulpmiddel. Zelfde lijst als onder SKILLS EN HULPMIDDELEN PER ROL in werkwijze.php
    'noor' => ['Website-review', 'Design-kritiek', 'Merkcheck', 'Weekoverzicht', 'Pipeline-review'], 'hunter' => ['Bedrijfsonderzoek', 'Lead-triage', 'Outreach schrijven'],
    'sanne' => ['Frontend-design', 'Landingspagina', 'Designsysteem', 'Motion (GSAP)', 'Micro-interacties', 't:Unsplash'], 'daan' => ['Website-review', 'Toegankelijkheid', '60 fps-animatie', 't:Lighthouse', 't:Playwright'],
    'sem' => ['Website-review', 't:Playwright'], 'lotte' => ['Inbox-sweep', 'UX-teksten'], 'mila' => ['SEO-audit', 'Content schrijven', 'Merkcheck', 't:Google Search Console'], 'fenna' => ['Content schrijven', 'Campagneplan', 'Video maken', 't:Canva'],
    'iris' => ['Dashboard bouwen', 'Datavisualisatie', 'Prestatierapport', 't:Eigen statistieken'], 'bram' => ['Bedrijfsonderzoek', 'Toegankelijkheid', 't:axe-core', 't:KvK en Google Maps'], 'bob' => [], 'sophie' => ['Dagbriefing', 'Grafieken', 'Datavisualisatie'],
];
const WV_TOOLS = ['portaal' => 'Portaal', 'zoeken' => 'Zoeken op internet', 'gmail' => 'Gmail', 'github' => 'GitHub', 'browser' => 'Browser', 'buffer' => 'Buffer', 'studio' => 'Videostudio', 'server' => 'Server', 'lezer' => 'Tweede lezer'];
const WV_AGENT_TOOLS = [ // waar een agent echt bij kan, en wat hij er mag
    'noor' => ['portaal' => 'Keurt concepten goed of stuurt ze terug', 'github' => 'Leest de conceptpagina’s', 'browser' => 'Bekijkt ze op telefoon en computer', 'gmail' => 'Telt alleen, op vrijdag'],
    'hunter' => ['zoeken' => 'Zoekt bedrijven en leest hun site', 'portaal' => 'Checkt wie al benaderd is en meldt elke mail', 'gmail' => 'Verstuurt de eerste mail', 'lezer' => 'Loopt elke mail na voor hij weggaat'],
    'sanne' => ['github' => 'Zet conceptpagina’s klaar', 'browser' => 'Controleert telefoon en computer', 'portaal' => 'Leest de feiten van Bram'],
    'daan' => ['github' => 'Leest de site, verandert niets', 'browser' => 'Opent elke pagina en maakt schermfoto’s', 'portaal' => 'Meldt problemen aan collega’s'],
    'sem' => ['browser' => 'Kijkt of alles bereikbaar is', 'github' => 'Vergelijkt de laatste versie met live', 'gmail' => 'Telt alleen mails die niet aankwamen'],
    'lotte' => ['gmail' => 'Zet antwoorden klaar, verstuurt nooit', 'portaal' => 'Meldt reacties en afmeldingen'],
    'mila' => ['github' => 'Past de site aan en zet die live', 'zoeken' => 'Kijkt hoe W&V en anderen verschijnen', 'portaal' => 'Leest de bezoekcijfers', 'browser' => 'Test elke wijziging eerst'],
    'fenna' => ['studio' => 'Maakt video’s met de stemmen van Andy en Alex', 'buffer' => 'Zet posts klaar voor jullie akkoord', 'zoeken' => 'Volgt trends op TikTok', 'portaal' => 'Leest wat een video aan bezoek opleverde'],
    'iris' => ['portaal' => 'Leest bezoekers, mails en reacties', 'github' => 'Zet A/B-tests op de homepage', 'gmail' => 'Telt alleen antwoorden'],
    'bram' => ['zoeken' => 'Zoekt elk bedrijf op naam en plaats', 'portaal' => 'Zet de controle bij het bedrijf'],
    'bob' => ['server' => 'Back-up in de nacht, meting om het half uur'],
    'sophie' => ['gmail' => 'Stuurt één ochtendmail naar jullie', 'portaal' => 'Leest wat iedereen deed', 'github' => 'Leest wat er aan de site veranderde', 'studio' => 'Leest gemaakte video’s en tegoed'],
];
const WV_AGENT_GRENS = [ // wat een agent nooit doet
    'noor' => ['Verbetert niets zelf, maar stuurt het terug met uitleg', 'Verandert geen afspraken zonder akkoord van Andy of Alex'],
    'hunter' => ['Mailt niemand twee keer en nooit een privéadres', 'Schrijft nooit wat er aan iemands site mankeert', 'Wijkt niet af van het draaiboek'],
    'sanne' => ['Gebruikt alleen feiten die Bram controleerde', 'Geen verzonnen reviews of gegevens'], 'daan' => ['Verandert geen bestanden, meldt alleen'], 'sem' => ['Logt nergens in en raakt de hosting niet aan'],
    'lotte' => ['Verstuurt nooit zelf', 'Noemt geen prijs of termijn die niet vaststaat'], 'mila' => ['Blijft van portaal, concepten en kantoor af', 'Geen verzonnen cijfers, reviews of beloftes'],
    'fenna' => ['Publiceert nooit zelf', 'Geen echte mensen behalve Andy en Alex'], 'iris' => ['Verandert alleen de A/B-test', 'Verzint geen cijfers: wat ontbreekt noemt ze'], 'bram' => ['Meldt een bedrijf alleen gesloten als een bron dat zegt'],
    'bob' => ['Verwijdert niets, behalve back-ups ouder dan 14 dagen'], 'sophie' => ['Mailt alleen naar info@wenvwebsites.nl', 'Verandert niets in het portaal'],
];
const WV_KENNIS_GROEP = ['afspraak' => 'Afspraak', 'klant' => 'Klanten', 'tekst' => 'Teksten', 'prijs' => 'Prijs en aanbod', 'merk' => 'Merk', 'weetje' => 'Goed om te weten'];
const WV_RITME = ['vraag' => 'Als ik erom vraag', 'werkdag' => 'Elke werkdag', 'dag' => 'Elke dag', 'week' => 'Elke week'];

// ---------- opslag ----------
function wv_agents(): array { $a = wv_lees('agents', []); return (is_array($a) ? $a : []) + ['org' => [], 'teams' => [], 'nieuw' => [], 'lessen' => [], 'notities' => [], 'skills' => [], 'pauze' => null]; }
function wv_agents_schrijf(array $a): bool { $ok = wv_schrijf('agents', $a); wv_team_nieuw(true); return $ok; }
function wv_agents_id(string $v = 'a'): string { return $v . date('ymdHis') . bin2hex(random_bytes(2)); }
function wv_teams(array $a): array { $t = WV_TEAMS; foreach ($a['teams'] as $x) $t[$x['id']] = [$x['naam'], $x['kleur'], $x['doel'] ?? '']; return $t; }
function wv_agent_team(array $a, string $id): string { $t = $a['org'][$id]['team'] ?? $a['nieuw'][$id]['team'] ?? WV_AGENT_TEAM[$id] ?? 'leiding'; return isset(wv_teams($a)[$t]) ? $t : (WV_AGENT_TEAM[$id] ?? 'leiding'); }
// Staat deze agent op pauze? Geeft de gegevens van de pauze, of null. Een pauze voor iedereen geldt ook voor deze agent.
function wv_agent_pauze(array $a, string $id): ?array
{
    if (($p = wv_team_pauze($a)) !== null) return $p + ['iedereen' => true];
    if (array_key_exists('pauze', $a['org'][$id] ?? [])) return $a['org'][$id]['pauze'] ?: null;
    return WV_AGENT_PAUZE[$id] ?? null;
}
function wv_team_pauze(array $a): ?array { $p = $a['pauze']; return is_array($p) && (empty($p['tot']) || $p['tot'] >= date('Y-m-d')) ? $p : null; }

// ---------- hartslag: elke keer dat een agent het portaal leest of iets meldt ----------
function wv_hartslag(string $actie, string $wie = ''): void
{
    $h = wv_lees('hartslag', []); $l = is_array($h['l'] ?? null) ? $h['l'] : [];
    array_unshift($l, [time(), substr(preg_replace('/[^a-z]/', '', strtolower($actie)), 0, 12), $wie]);
    wv_schrijf('hartslag', ['sinds' => (int)($h['sinds'] ?? time()), 'l' => array_slice($l, 0, 700)]);
}
// Alle rondes van een dag, met wat ervan te zien was. Een ronde telt als gedraaid als de agent binnen 20 minuten na de start de werkwijze las,
// of als hij zelf iets meldde. 'onbekend' is eerlijker dan 'gemist' voor de tijd waarin de hartslag nog niet werd bijgehouden.
function wv_rondes_dag(array $a, string $dag, ?array $feed = null): array
{
    $h = wv_lees('hartslag', []); $sinds = (int)($h['sinds'] ?? PHP_INT_MAX); $nu = time(); $d = new DateTime($dag); $wd = $d->format('N'); $uit = [];
    $plan = WV_RONDES; foreach ($a['nieuw'] as $id => $n) if (!empty($n['actief']) && ($n['ritme'] ?? '') !== 'vraag') $plan[] = [$id, ['werkdag' => '12345', 'dag' => '1234567', 'week' => (string)($n['weekdag'] ?? 1)][$n['ritme']] ?? '', $n['tijd'] ?? '10:00', mb_strimwidth((string)$n['wat'], 0, 60, '…')];
    foreach ($plan as [$id, $dagen, $hm, $wat]) {
        if (!str_contains($dagen, $wd)) continue;
        $s = (clone $d)->setTime((int)substr($hm, 0, 2), (int)substr($hm, 3, 2))->getTimestamp(); $gezien = 0;
        foreach ($h['l'] ?? [] as [$t, $act, $wie]) if ($t >= $s - 120 && $t <= $s + 1200 && (wv_team_alias((string)$wie) === $id || ($wie === '' && in_array($act, ['werkwijze', 'start', 'overleg'], true)))) $gezien = (int)$t;
        if (!$gezien) foreach ($feed ?? [] as $f) if ($f['wie'] === $id && $f['soort'] !== 'taak' && $f['t'] >= $s && $f['t'] < $s + 7200) { $gezien = (int)$f['t']; break; }
        $pauze = wv_agent_pauze($a, $id);
        $st = $gezien ? 'gedraaid' : ($s > $nu ? 'straks' : ($pauze ? 'pauze' : ($nu - $s < 1500 ? 'nu' : ($s < $sinds ? 'onbekend' : 'gemist'))));
        $uit[] = ['wie' => $id, 't' => $s, 'tijd' => $hm, 'wat' => $wat, 'st' => $st, 'gezien' => $gezien];
    }
    usort($uit, fn($x, $y) => $x['t'] <=> $y['t']);
    return $uit;
}

// ---------- kennis: de werkwijze en het draaiboek in stukken, plus de eigen notities ----------
function wv_kennis_titel(string $s): string
{
    $s = mb_strtolower(trim(preg_replace('/^\d+\.\s*/', '', preg_replace('/\s*\(.*$/', '', $s)), ' :,'));
    $s = preg_replace_callback('/(?<!\p{L})(ai|seo|a\/b|kpi|w&v)(?!\p{L})/u', fn($m) => mb_strtoupper($m[1]), $s);
    foreach (wv_team_info() as $i) $s = preg_replace('/(?<!\p{L})' . preg_quote(mb_strtolower($i[0]), '/') . '(?!\p{L})/u', $i[0], $s);
    return mb_strtoupper(mb_substr($s, 0, 1)) . mb_substr($s, 1);
}
function wv_kennis_docs(): array
{
    $uit = []; $namen = []; foreach (wv_team_info() as $id => $i) if (!in_array($id, ['andy', 'alex'], true)) $namen[$id] = $i[0];
    foreach (['werkwijze' => 'Werkwijze', 'draaiboek' => 'Draaiboek'] as $b => $bron) {
        $t = (string)(require __DIR__ . '/' . $b . '.php'); $deel = null; $leeg = true;
        foreach (explode("\n", str_replace("\r", '', $t)) as $r) {
            $kaal = trim(preg_replace('/\(.*$/', '', $r)); $letters = preg_replace('/[^\p{L}]/u', '', $kaal);
            if ($leeg && mb_strlen($letters) >= 4 && mb_strtoupper($kaal) === $kaal && !str_starts_with($r, ' ') && !str_starts_with($r, '-')) {
                if ($deel) $uit[] = $deel;
                $deel = ['id' => $b . '-' . count($uit), 'bron' => $bron, 'titel' => wv_kennis_titel($r), 'tekst' => '', 'soort' => $b, 'kop' => $r];
            } elseif ($deel) $deel['tekst'] .= ($deel['tekst'] === '' ? '' : "\n") . rtrim($r);
            $leeg = trim($r) === '';
        }
        if ($deel) $uit[] = $deel;
    }
    // voor wie is een stuk? De werkwijze is voor iedereen, behalve de delen over een paar collega's; het draaiboek is van Hunter, tenzij de kop iemand anders noemt
    $noemt = function (string $t) use ($namen) { $w = []; foreach ($namen as $id => $n) if (preg_match('/(?<!\p{L})' . preg_quote($n, '/') . '(?!\p{L})/iu', $t)) $w[] = $id; return $w; };
    foreach ($uit as $i => $d) {
        if ($d['soort'] === 'werkwijze') $wie = preg_match('/keten|controle van elk|foto|voorrang/iu', $d['titel']) ? $noemt($d['titel'] . ' ' . $d['tekst']) : []; else $wie = $noemt($d['kop']) ?: ['hunter'];
        $uit[$i]['tekst'] = trim($d['tekst']); $uit[$i]['voor'] = $wie && count($wie) < 6 ? $wie : ['team']; unset($uit[$i]['kop']);
    }
    return array_values(array_filter($uit, fn($d) => $d['tekst'] !== ''));
}
function wv_notities_voor(array $a, string $id): array { return array_values(array_filter($a['notities'], fn($n) => $id === '' || in_array('team', $n['voor'], true) || in_array($id, $n['voor'], true))); }

// Wat bovenaan de werkwijze komt te staan zodra een agent die leest: aan of uit, notities, lessen, eigen skills en nieuwe collega's.
function wv_agents_blok(): string
{
    $a = wv_agents(); $info = wv_team_info(); $t = []; $n = fn($id) => mb_strtolower($info[$id][0] ?? $id); $wie = fn($v) => in_array('team', $v, true) ? 'iedereen' : implode(', ', array_map($n, $v));
    $t[] = 'EERST DIT (ingesteld door Andy en Alex in het portaal, ' . date('d-m-Y H:i') . ')';
    if ($p = wv_team_pauze($a)) $t[] = 'PAUZE VOOR IEDEREEN' . (!empty($p['tot']) ? ' tot en met ' . date('d-m-Y', strtotime($p['tot'])) : '') . ($p['reden'] ? ' (' . $p['reden'] . ')' : '') . '. Stop nu: doe niets, verstuur niets, meld alleen dat je op pauze staat.';
    else {
        $uit = []; foreach (wv_team_ids() as $id) if ($x = wv_agent_pauze($a, $id)) $uit[] = $n($id) . (!empty($x['reden']) ? ' (' . $x['reden'] . ')' : '');
        $t[] = $uit ? 'OP PAUZE: ' . implode(', ', $uit) . '. Staat jouw naam hierbij, stop dan nu: doe niets en meld alleen dat je op pauze staat. Draai je voor twee collega\'s, sla dan alleen het deel van wie op pauze staat over.' : 'Iedereen staat aan.';
    }
    $t[] = 'Zet in elke aanroep wie je bent (&wie=<je eigen naam>, kleine letters). Dan zien Andy en Alex dat je ronde loopt.';
    if ($a['notities']) { $t[] = ''; $t[] = 'NOTITIES VAN ANDY EN ALEX (gaan voor op de rest van deze tekst; de grenzen in je eigen opdracht blijven gelden)'; $som = 0;
        foreach ($a['notities'] as $x) { $kort = mb_strlen($x['tekst']) > 700 || $som > 7000 ? mb_substr($x['tekst'], 0, 220) . ' ... (lees de rest met &a=kennis&id=' . $x['id'] . ')' : $x['tekst']; $som += mb_strlen($kort); $t[] = '- [' . $x['titel'] . ', voor ' . $wie($x['voor']) . '] ' . str_replace("\n", ' / ', $kort); } }
    $les = array_filter($a['lessen'], fn($l) => $l['st'] === 'actief');
    if ($les) { $t[] = ''; $t[] = 'LESSEN (geleerd in eerdere rondes en goedgekeurd; houd je aan die van jou)'; foreach ($les as $l) $t[] = '- ' . ($l['wie'] === 'team' ? 'iedereen' : $n($l['wie'])) . ': ' . str_replace("\n", ' ', $l['tekst']); }
    $sk = []; foreach ($a['skills'] as $id => $lijst) foreach ($lijst as $s) $sk[] = '- ' . $n($id) . ', ' . ($s['soort'] === 'altijd' ? 'altijd' : 'als het speelt') . ': ' . $s['naam'] . '. ' . str_replace("\n", ' / ', $s['tekst']);
    if ($sk) { $t[] = ''; $t[] = 'EIGEN WERKINSTRUCTIES PER COLLEGA'; array_push($t, ...$sk); }
    $ander = []; foreach ($a['org'] as $id => $o) if (!empty($o['team']) && isset($info[$id]) && $o['team'] !== (WV_AGENT_TEAM[$id] ?? '')) $ander[] = $n($id) . ' zit nu in team ' . wv_teams($a)[wv_agent_team($a, $id)][0];
    foreach ($a['nieuw'] as $id => $x) $ander[] = 'nieuwe collega ' . $id . ' (' . $x['rol'] . ', team ' . wv_teams($a)[wv_agent_team($a, $id)][0] . '): ' . str_replace("\n", ' ', $x['wat']) . (!empty($x['grenzen']) ? ' Grenzen: ' . str_replace(["\n", '; ; '], '; ', trim($x['grenzen'])) : '');
    if ($ander) { $t[] = ''; $t[] = 'TEAM'; foreach ($ander as $x) $t[] = '- ' . $x; }
    $t[] = ''; $t[] = 'LEERDE JE IETS dat je volgende ronde beter maakt (een fout, een omweg, iets wat juist goed werkte)? Stel het voor als les, in een zin die met een werkwoord begint: &a=les&wie=<jij>&tekst=.. (hooguit 300 tekens, hooguit 1 per ronde). Andy of Alex keurt hem goed in het portaal; daarna staat hij hierboven.';
    return implode("\n", $t) . "\n";
}
// Een les die een agent zelf voorstelt. Hij geldt pas als Andy of Alex hem goedkeurt.
function wv_les_voorstel(string $wie, string $tekst): string
{
    $wie = wv_team_alias($wie); $tekst = wv_crm_schoon($tekst, 300);
    if (!in_array($wie, wv_team_ids(), true)) return "FOUT: wie ontbreekt of onbekend\n";
    if (mb_strlen($tekst) < 12) return "FOUT: tekst ontbreekt of is te kort\n";
    $a = wv_agents();
    foreach ($a['lessen'] as $l) if ($l['wie'] === $wie && mb_strtolower($l['tekst']) === mb_strtolower($tekst)) return "OK, deze les staat er al\n";
    if (count(array_filter($a['lessen'], fn($l) => $l['wie'] === $wie && $l['st'] === 'voorstel')) >= 4) return "VOL: er wachten al 4 lessen van jou op akkoord. Niets opgeslagen.\n";
    array_unshift($a['lessen'], ['id' => wv_agents_id('l'), 'wie' => $wie, 'tekst' => $tekst, 'door' => $wie, 't' => time(), 'st' => 'voorstel']);
    $a['lessen'] = array_slice($a['lessen'], 0, 200); wv_agents_schrijf($a);
    return "OK, voorgesteld. Andy of Alex beslist in het portaal.\n";
}

// ---------- gezondheid: metingen op de server zelf ----------
function wv_meet(string $url, int $sec = 8): array // [milliseconden, code, grootte]
{
    if (!function_exists('curl_init')) return [0, 0, 0];
    $c = curl_init($url); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3, CURLOPT_TIMEOUT => $sec, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_USERAGENT => 'WV-Gezondheid', CURLOPT_PROTOCOLS => CURLPROTO_HTTPS | CURLPROTO_HTTP, CURLOPT_ENCODING => '', CURLOPT_CERTINFO => true]);
    $b = curl_exec($c); $i = curl_getinfo($c); $eind = 0; foreach ($i['certinfo'][0] ?? [] as $k => $v) if ($k === 'Expire date') $eind = (int)strtotime($v); curl_close($c);
    return [(int)round($i['total_time'] * 1000), $b === false ? 0 : (int)$i['http_code'], $b === false ? 0 : strlen($b), $eind];
}
function wv_gezondheid_adres(): string { $h = $_SERVER['HTTP_HOST'] ?? 'wenvwebsites.nl'; return preg_match('/^(127\.0\.0\.1|localhost)(:\d+)?$/', $h) ? 'http://' . $h : 'https://wenvwebsites.nl'; }
function wv_gezondheid_meet(): array
{
    $a = wv_agents(); $nu = time(); $r = [];
    $zet = function (string $id, string $naam, string $groep, int $score, string $tekst, string $link = '') use (&$r) { $r[$id] = ['id' => $id, 'naam' => $naam, 'groep' => $groep, 'score' => max(0, min(100, $score)), 'tekst' => $tekst, 'link' => $link]; };
    $adres = wv_gezondheid_adres(); [$ms, $code, , $cert] = wv_meet($adres . '/') + [3 => 0];
    $s2 = $ms < 100 ? 'minder dan 0,1' : str_replace('.', ',', (string)round($ms / 1000, 1));
    if ($code === 200) $zet('site', 'Website', 'techniek', $ms < 900 ? 100 : ($ms < 1800 ? 92 : ($ms < 3500 ? 78 : 60)), "Bereikbaar, antwoord in $s2 s"); else $zet('site', 'Website', 'techniek', 10, $code ? "Geeft foutcode $code" : 'Gaf geen antwoord bij de laatste meting');
    if ($cert) { $d = (int)floor(($cert - $nu) / 86400); $zet('slot', 'Slotje (https)', 'techniek', $d > 20 ? 100 : ($d > 7 ? 75 : 25), $d >= 0 ? "Geldig tot " . date('d-m-Y', $cert) . ", vernieuwt vanzelf" : 'Verlopen'); }
    [$ms3, $code3] = wv_meet($adres . '/beheer/data/accounts.php', 6); $zet('dicht', 'Gegevens afgeschermd', 'techniek', in_array($code3, [403, 404], true) ? 100 : ($code3 ? 20 : 70), in_array($code3, [403, 404], true) ? 'Van buiten niet te lezen, zojuist getest' : ($code3 ? "Geeft code $code3, laat dit nakijken" : 'Kon het nu niet testen'));
    $u = wv_lees('update', []); $laatst = (int)($u['laatst'] ?? 0); $fout = (string)($u['fout'] ?? ''); $zet('update', 'Updates', 'techniek', $fout !== '' ? 45 : ($laatst > $nu - 86400 ? 100 : ($laatst ? 80 : 60)), $fout !== '' ? $fout : ($laatst ? 'Nieuwste versie staat live, gekeken ' . wv_team_geleden($laatst) : 'Nog niet gekeken'), './?p=versies');
    $b = wv_backups(); $zet('backup', 'Back-up', 'techniek', $b ? ($b[0]['t'] > $nu - 30 * 3600 ? 100 : ($b[0]['t'] > $nu - 3 * 86400 ? 70 : 30)) : 75, $b ? 'Laatste ' . wv_team_geleden($b[0]['t']) . ', ' . count($b) . ' bewaard' : 'De eerste wordt vannacht gemaakt');
    $feed = wv_team_feed(kantoor(), 200); $ok = 0; $mis = []; foreach ([date('Y-m-d', $nu - 86400), date('Y-m-d')] as $dag) foreach (wv_rondes_dag($a, $dag, $feed) as $x) { if ($x['t'] < $nu - 86400) continue; if ($x['st'] === 'gedraaid') $ok++; elseif ($x['st'] === 'gemist') $mis[] = $x; }
    $info = wv_team_info(); $tot = $ok + count($mis); $zet('rondes', 'Agents op schema', 'team', $tot ? (int)round($ok / $tot * 100) : 100, $mis ? 'Gemist: ' . implode(', ', array_unique(array_map(fn($x) => $info[$x['wie']][0] . ' ' . $x['tijd'], $mis))) : ($ok ? "$ok " . ($ok === 1 ? 'ronde' : 'rondes') . ' gedraaid in 24 uur, geen gemist' : 'Geen rondes in de laatste 24 uur'));
    $c = wv_agent_laatst(); $zet('contact', 'Contact met agents', 'team', $c > $nu - 26 * 3600 ? 100 : ($c > $nu - 3 * 86400 ? 75 : 40), $c ? 'Laatste aanroep ' . wv_team_geleden($c) : 'Nog geen aanroep gezien');
    $fouten = count(array_filter(wv_agent_log(), fn($l) => ($l['soort'] ?? '') === 'fout' && (int)$l['t'] > $nu - 3 * 86400)); $zet('fouten', 'Meldingen van problemen', 'team', $fouten ? max(40, 90 - 15 * $fouten) : 100, $fouten ? "$fouten in de laatste 3 dagen" : 'Geen in de laatste 3 dagen', $fouten ? './?p=agent' : '');
    $open = array_filter(wv_leads(), fn($l) => ($l['status'] ?? '') === 'nieuw'); $oud = array_filter($open, fn($l) => (int)$l['tijd'] < $nu - 86400); $zet('aanvragen', 'Aanvragen', 'klanten', $oud ? max(30, 70 - 10 * count($oud)) : ($open ? 88 : 100), $open ? count($open) . ' nieuw' . ($oud ? ', waarvan ' . count($oud) . ' langer dan een dag' : '') : 'Alles beantwoord', './?p=aanvragen');
    $rea = array_filter(wv_prospects(), fn($p) => ($p['status'] ?? '') === 'geantwoord'); $zet('reacties', 'Reacties op mails', 'klanten', $rea ? max(45, 90 - 12 * count($rea)) : 100, $rea ? count($rea) . ' wacht' . (count($rea) === 1 ? '' : 'en') . ' op antwoord' : 'Geen die op antwoord wachten', './?p=prospects&f=geantwoord');
    $d14 = wv_stats_dagen(14); $w1 = array_sum(array_column(array_slice($d14, 0, 7), 'b')); $w2 = array_sum(array_column(array_slice($d14, -7), 'b')); $v = $w1 ? (int)round(($w2 - $w1) / $w1 * 100) : 0; $zet('bezoek', 'Bezoekers', 'klanten', $w1 ? ($v >= -10 ? 100 : ($v >= -35 ? 80 : 60)) : 80, "$w2 in 7 dagen" . ($w1 ? ', ' . ($v === 0 ? 'gelijk aan' : abs($v) . '% ' . ($v > 0 ? 'meer' : 'minder') . ' dan') . ' de week ervoor' : ''), './?p=statistieken');
    $gew = ['site' => 4, 'slot' => 1, 'dicht' => 2, 'update' => 1, 'backup' => 2, 'rondes' => 3, 'contact' => 2, 'fouten' => 1, 'aanvragen' => 2, 'reacties' => 2, 'bezoek' => 1]; $som = $g = 0; foreach ($r as $id => $x) { $som += $x['score'] * ($gew[$id] ?? 1); $g += $gew[$id] ?? 1; }
    $oudD = wv_lees('gezondheid', []); $reeks = is_array($oudD['reeks'] ?? null) ? $oudD['reeks'] : []; $reeks[] = ['t' => $nu, 's' => array_map(fn($x) => $x['score'], $r), 'ms' => $ms, 'tot' => $g ? (int)round($som / $g) : 0]; $reeks = array_slice($reeks, -96);
    $uit = ['t' => $nu, 'score' => $g ? (int)round($som / $g) : 0, 'lijst' => array_values($r), 'reeks' => $reeks]; wv_schrijf('gezondheid', $uit);
    return $uit;
}
function wv_gezondheid(int $max = 300): array { $g = wv_lees('gezondheid', []); return ($g['t'] ?? 0) > time() - $max ? $g : wv_gezondheid_meet(); }

// ---------- back-up: elke nacht alle gegevens van het portaal in een bestand, 14 dagen bewaard ----------
// Ook een back-up begint met de exit-regel, zodat hij nooit via de browser te lezen is.
function wv_backups(): array { $uit = []; foreach (glob(WV_DATA . '/backup/*.php') ?: [] as $f) $uit[] = ['f' => basename($f, '.php'), 't' => (int)filemtime($f), 'kb' => (int)round(filesize($f) / 1024)]; usort($uit, fn($x, $y) => $y['t'] <=> $x['t']); return $uit; }
function wv_backup_maak(): bool
{
    $map = WV_DATA . '/backup'; if (!is_dir($map) && !@mkdir($map, 0700, true)) return false;
    $alles = []; foreach (glob(WV_DATA . '/*.php') ?: [] as $f) { $s = (string)file_get_contents($f); $alles[basename($f)] = str_starts_with($s, WV_KOP) ? substr($s, strlen(WV_KOP)) : $s; }
    $j = json_encode($alles, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE); if ($j === false || !$alles) return false;
    $f = $map . '/' . date('Y-m-d') . '.php'; if (file_put_contents($f . '.tmp', WV_KOP . base64_encode(gzcompress($j, 9)), LOCK_EX) === false) { @unlink($f . '.tmp'); return false; }
    @chmod($f . '.tmp', 0600); $ok = rename($f . '.tmp', $f);
    foreach (array_slice(wv_backups(), 14) as $o) @unlink($map . '/' . $o['f'] . '.php');
    return $ok;
}
// Op de achtergrond, na het antwoord aan een bezoeker of agent: meten om het half uur, en na 03:00 een back-up als die er vandaag nog niet is.
function wv_agents_achtergrond(): void
{
    $slot = WV_DATA . '/achtergrond.slot'; if (!is_dir(WV_DATA)) return; if (is_file($slot) && filemtime($slot) > time() - 240) return; @touch($slot);
    if ((int)date('G') >= 3 && !is_file(WV_DATA . '/backup/' . date('Y-m-d') . '.php')) wv_backup_maak();
    if ((int)(wv_lees('gezondheid', [])['t'] ?? 0) < time() - 1800) wv_gezondheid_meet();
}

// ---------- het ochtendoverzicht: klaar, vast, wacht op jou ----------
function wv_ochtend(array $a, string $account, array $feed, array $gez): array
{
    $nu = time(); $sinds = $nu - 86400; $info = wv_team_info(); $ik = kantoor_wie($account); $k = kantoor(); $klaar = $vast = $wacht = [];
    $item = fn(string $wie, string $txt, int $t = 0, string $link = '', string $knop = '') => ['wie' => $wie, 'txt' => $txt, 't' => $t, 'link' => $link, 'knop' => $knop];
    $kort = fn(string $s, int $n = 170) => mb_strlen($s) > $n ? rtrim(mb_substr($s, 0, $n - 1)) . '…' : $s;
    $rondes = array_merge(wv_rondes_dag($a, date('Y-m-d', $nu - 86400), $feed), wv_rondes_dag($a, date('Y-m-d'), $feed));
    $gedraaid = array_values(array_unique(array_map(fn($r) => $r['wie'], array_filter($rondes, fn($r) => $r['st'] === 'gedraaid' && $r['t'] > $sinds))));
    // klaar
    $h = ['gevonden' => 0, 'gemaild' => 0]; $ht = 0; foreach (wv_agent_log() as $l) { if ((int)$l['t'] < $sinds) break; if (isset($h[$l['soort']])) { $h[$l['soort']]++; $ht = $ht ?: (int)$l['t']; } }
    if ($h['gevonden'] || $h['gemaild']) $klaar[] = $item('hunter', "{$h['gevonden']} bedrijven gevonden, {$h['gemaild']} gemaild", $ht, './?p=agent');
    $per = []; foreach ($feed as $f) { if ($f['t'] < $sinds) break; if ($f['soort'] === 'bericht' && isset($info[$f['wie']]) && !in_array($f['wie'], ['andy', 'alex'], true) && ($per[$f['wie']] = ($per[$f['wie']] ?? 0) + 1) <= 2 && !in_array($f['aan'], ['andy', 'alex'], true)) $klaar[] = $item($f['wie'], $kort($f['txt']), $f['t'], 'kantoor.php#activiteit'); }
    foreach (wv_lees('logboek', []) as $l) { if ((int)($l['t'] ?? 0) < $sinds) break; if (preg_match('/^Update geïnstalleerd \([0-9a-f]+\): (.+)$/u', (string)($l['wat'] ?? ''), $m) && !str_starts_with($m[1], 'SEO-rapport')) $klaar[] = $item(str_starts_with($m[1], 'SEO') ? 'mila' : '', 'Site bijgewerkt: ' . $kort($m[1], 150), (int)$l['t']); }
    foreach ($k['taken'] as $t) if (($t['status'] ?? '') === 'klaar' && (int)($t['klaar'] ?? 0) > $sinds) $klaar[] = $item($t['wie'], 'Taak klaar: ' . $kort($t['txt'], 120), (int)$t['klaar'], 'kantoor.php#taken');
    usort($klaar, fn($x, $y) => $y['t'] <=> $x['t']);
    // vast
    foreach ($rondes as $r) if ($r['st'] === 'gemist' && $r['t'] > $sinds) $vast[] = $item($r['wie'], "Ronde van {$r['tijd']} niet gezien", $r['t'], '#agent=' . $r['wie']);
    foreach ($gez['lijst'] ?? [] as $g) if ($g['score'] < 60 && !in_array($g['id'], ['rondes', 'aanvragen', 'reacties'], true)) $vast[] = $item('bob', $g['naam'] . ': ' . $g['tekst'], (int)$gez['t'], '#gezondheid');
    foreach (wv_agent_log() as $l) { if ((int)$l['t'] < $nu - 2 * 86400) break; if (($l['soort'] ?? '') === 'fout') $vast[] = $item('hunter', $kort((string)$l['tekst']), (int)$l['t'], './?p=agent'); }
    $stil = array_filter(wv_team_concepten(), fn($c) => !in_array($c['fase'], ['mailklaar', 'verstuurd', 'afgekeurd'], true) && $c['sinds'] < $nu - 3 * 86400); if ($stil) { $n = count($stil); $p = wv_agent_pauze($a, 'sanne'); $vast[] = $item('sanne', $n . ' concept' . ($n === 1 ? ' ligt' : 'en liggen') . ' stil' . ($p ? ', omdat Sanne op pauze staat' : ' sinds meer dan 3 dagen'), 0, 'kantoor.php#concepten'); }
    $oud = array_values(array_filter($k['taken'], fn($t) => ($t['status'] ?? '') === 'open' && (int)$t['t'] < $nu - 7 * 86400)); if ($oud) $vast[] = $item(count($oud) === 1 ? $oud[0]['wie'] : '', count($oud) === 1 ? 'Taak staat langer dan een week open: ' . $kort($oud[0]['txt'], 110) : count($oud) . ' taken staan langer dan een week open', 0, 'kantoor.php#taken');
    // wacht op jou
    foreach (wv_leads() as $l) if (($l['status'] ?? '') === 'nieuw') $wacht[] = $item('lotte', 'Nieuwe aanvraag van ' . (($l['bedrijf'] ?? '') ?: ($l['naam'] ?? 'onbekend')), (int)$l['tijd'], './?p=aanvragen#' . $l['id'], 'Openen');
    foreach (wv_prospects() as $p) if (($p['status'] ?? '') === 'geantwoord') $wacht[] = $item('lotte', $p['bedrijf'] . ' heeft geantwoord', (int)($p['bijgewerkt'] ?? 0), './?p=prospects#' . $p['id'], 'Openen');
    foreach (wv_team_concepten() as $c) if ($c['fase'] === 'mailklaar') $wacht[] = $item('hunter', 'Mail met voorbeeld voor ' . $c['bedrijf'] . ' staat klaar', $c['sinds'], 'kantoor.php#concepten', 'Bekijken');
    $gelezen = (int)($k['gelezen'][$ik ?: 'beide'] ?? 0); $n = 0; foreach ($feed as $f) if ($f['soort'] === 'bericht' && $f['t'] > $gelezen && ($ik ? $f['aan'] === $ik : in_array($f['aan'], ['andy', 'alex'], true)) && $n++ < 4) $wacht[] = $item($f['wie'], $kort($f['txt'], 220), $f['t'], 'kantoor.php#activiteit', 'Lezen');
    foreach ($a['lessen'] as $l) if ($l['st'] === 'voorstel') $wacht[] = $item($l['wie'], 'Stelt een les voor: ' . $l['tekst'], $l['t'], '#agent=' . $l['wie'] . '&deel=lessen', 'Beslissen');
    foreach ($a['nieuw'] as $id => $x) if (empty($x['actief'])) $wacht[] = $item($id, $x['naam'] . ' is binnen, maar heeft nog geen werk. Zet ' . ($x['naam']) . ' aan het werk.', $x['t'], '#agent=' . $id, 'Aan het werk');
    $bel = count(wv_bellijst()['nu'] ?? []); if ($bel) $wacht[] = $item('hunter', $bel . ' bedrij' . ($bel === 1 ? 'f' : 'ven') . ' om te bellen of langs te gaan', 0, './?p=bellen', 'Bellijst');
    usort($wacht, fn($x, $y) => ($y['t'] ?: 1) <=> ($x['t'] ?: 1));
    // de zin bovenaan
    $u = (int)date('G'); $groet = ($u < 6 ? 'Goedenacht' : ($u < 12 ? 'Goedemorgen' : ($u < 18 ? 'Goedemiddag' : 'Goedenavond'))) . ', ' . kantoor_naam($account); $namen = array_map(fn($id) => $info[$id][0] ?? $id, $gedraaid);
    $rij = fn(array $l) => count($l) < 2 ? implode('', $l) : implode(', ', array_slice($l, 0, -1)) . ' en ' . end($l); $pz = wv_team_pauze($a); $zin = [];
    if ($pz) $zin[] = 'Iedereen staat op pauze' . (!empty($pz['tot']) ? ' tot en met ' . (int)substr($pz['tot'], 8) . ' ' . ['', 'januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'][(int)substr($pz['tot'], 5, 2)] : '') . '.';
    elseif ($namen) $zin[] = count($namen) > 5 ? count($namen) . ' collega’s draaiden de laatste 24 uur hun ronde.' : ucfirst($rij($namen)) . (count($namen) === 1 ? ' draaide' : ' draaiden') . ' de laatste 24 uur ' . (count($namen) === 1 ? 'een' : 'hun') . ' ronde.';
    else $zin[] = 'Rustig: de laatste 24 uur zijn er geen rondes gezien.';
    if ($h['gemaild']) $zin[] = "Hunter mailde {$h['gemaild']} bedrijven."; $nv = count($vast); $nw = count($wacht);
    $zin[] = $nv ? ($nv === 1 ? 'Er zit één ding vast.' : "Er zitten $nv dingen vast.") : 'Er zit niets vast.'; $zin[] = $nw ? ($nw === 1 ? 'Eén ding wacht op jou.' : "$nw dingen wachten op jou.") : 'Niets wacht op jou.';
    $d = array_values(wv_stats_dagen(15)); $mail = array_filter(wv_prospects(), fn($p) => (int)($p['gemaild'] ?? 0) > $nu - 7 * 86400); $s7 = wv_stats_samen(array_slice($d, -7));
    return ['groet' => $groet, 'zin' => implode(' ', $zin), 'klaar' => array_slice($klaar, 0, 14), 'vast' => $vast, 'wacht' => $wacht, 'gedraaid' => $gedraaid,
        'cijfers' => [['Bezoekers gisteren', $d[13]['b'] ?? 0, array_column($d, 'b')], ['Aanvragen, 7 dagen', (int)($s7['act']['aanvraag'] ?? 0), array_map(fn($x) => (int)($x['act']['aanvraag'] ?? 0), $d)], ['Gemaild, 7 dagen', count($mail), null], ['Kosten deze maand', kosten_euro(kosten_maand(kosten())), null]],
        'dag' => wv_rondes_dag($a, date('Y-m-d'), $feed)];
}

// ---------- alles voor de pagina ----------
function wv_agents_lijst(array $a, array $feed): array
{
    $info = wv_team_info(); $k = kantoor(); $laatst = wv_team_laatst($k); $volg = wv_team_volgende(); $uit = [];
    for ($i = 0; $i < 8; $i++) foreach (wv_rondes_dag($a, date('Y-m-d', strtotime("-$i day")), $feed) as $r) if ($r['gezien'] > ($laatst[$r['wie']] ?? 0)) $laatst[$r['wie']] = $r['gezien'];
    foreach (array_merge(['andy', 'alex'], wv_team_ids()) as $id) {
        $dir = in_array($id, ['andy', 'alex'], true); $n = $a['nieuw'][$id] ?? null; [$naam, $rol, $kleur] = $info[$id]; $p = $dir ? null : wv_agent_pauze($a, $id);
        $uit[] = ['id' => $id, 'naam' => $naam, 'rol' => $rol, 'kleur' => $kleur, 'gezicht' => $n['gezicht'] ?? $id, 'dir' => $dir, 'nieuw' => $n ? 1 : 0, 'actief' => $n ? !empty($n['actief']) : true, 'team' => $dir ? 'directie' : wv_agent_team($a, $id),
            'pauze' => $p, 'brief' => $k['briefs'][$id] ?? ($n['wat'] ?? WV_AGENT_BRIEF[$id] ?? ''), 'skills' => array_map(fn($s) => str_starts_with($s, 't:') ? [substr($s, 2), WV_SKILL_INFO[substr($s, 2)] ?? '', 1] : [$s, WV_SKILL_INFO[$s] ?? '', 0], $n['skills'] ?? WV_AGENT_SKILLS[$id] ?? []),
            'tools' => $n ? array_map(fn($t) => [$t, WV_TOOLS[$t] ?? $t, 'Zodra de ronde is ingesteld'], $n['tools'] ?? []) : array_map(fn($t, $w) => [$t, WV_TOOLS[$t], $w], array_keys(WV_AGENT_TOOLS[$id] ?? []), WV_AGENT_TOOLS[$id] ?? []),
            'grenzen' => $n ? array_values(array_filter(array_map('trim', explode("\n", (string)($n['grenzen'] ?? ''))))) : (WV_AGENT_GRENS[$id] ?? []), 'eigen' => array_values($a['skills'][$id] ?? []),
            'rondes' => array_values(array_map(fn($r) => [$r[1], $r[2], $r[3]], array_filter(WV_RONDES, fn($r) => $r[0] === $id))), 'laatst' => $laatst[$id] ?? 0, 'volgende' => $p ? 0 : ($volg[$id] ?? 0),
            'extra' => $n ? array_intersect_key($n, array_flip(['toon', 'ritme', 'tijd', 'weekdag', 't', 'door', 'wat'])) : null, 'open' => count(array_filter($k['taken'], fn($t) => $t['wie'] === $id && $t['status'] === 'open'))];
    }
    return $uit;
}
// Wie praat met wie: teamberichten van de laatste 14 dagen, per paar.
function wv_agents_lijnen(array $feed): array
{
    $sinds = time() - 14 * 86400; $uit = [];
    foreach ($feed as $f) { if ($f['soort'] !== 'bericht' || $f['t'] < $sinds || $f['aan'] === 'team' || $f['aan'] === $f['wie'] || $f['wie'] === 'portaal') continue;
        $s = $f['wie'] . '>' . $f['aan']; if (!isset($uit[$s])) $uit[$s] = ['van' => $f['wie'], 'naar' => $f['aan'], 'n' => 0, 't' => $f['t'], 'txt' => $f['txt']]; $uit[$s]['n']++; }
    return array_values($uit);
}
