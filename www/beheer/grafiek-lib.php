<?php
// Kleine grafiekjes voor het beheer: lijnen, vlakken, donut, balken. Alleen SVG en HTML, geen externe bibliotheken.
if (!defined('WV_BEHEER')) { http_response_code(404); exit; }

function wv_g_mooi(float $v): float
{
    if ($v <= 4) return 4;
    $stap = $v / 4; $e = floor(log10($stap)); $f = $stap / (10 ** $e);
    $nf = $f <= 1 ? 1 : ($f <= 2 ? 2 : ($f <= 2.5 ? 2.5 : ($f <= 5 ? 5 : 10)));
    return max(1, ceil($nf * (10 ** $e))) * 4;
}

// Vloeiende lijn door punten (Catmull-Rom naar Bezier), controlepunten binnen het vlak gehouden.
function wv_g_pad(array $p, float $boven, float $onder): string
{
    $n = count($p); if (!$n) return '';
    $d = 'M' . round($p[0][0], 2) . ',' . round($p[0][1], 2);
    if ($n === 1) return $d;
    $k = fn($y) => round(min($onder, max($boven, $y)), 2);
    for ($i = 0; $i < $n - 1; $i++) {
        $p0 = $p[max(0, $i - 1)]; $p1 = $p[$i]; $p2 = $p[$i + 1]; $p3 = $p[min($n - 1, $i + 2)];
        $c1 = [$p1[0] + ($p2[0] - $p0[0]) / 6, $k($p1[1] + ($p2[1] - $p0[1]) / 6)];
        $c2 = [$p2[0] - ($p3[0] - $p1[0]) / 6, $k($p2[1] - ($p3[1] - $p1[1]) / 6)];
        $d .= ' C' . round($c1[0], 2) . ',' . $c1[1] . ' ' . round($c2[0], 2) . ',' . $c2[1] . ' ' . round($p2[0], 2) . ',' . round($p2[1], 2);
    }
    return $d;
}

function wv_g_id(): string { static $i = 0; return 'g' . (++$i); }

// Sparkline voor in een KPI-kaart.
function wv_g_spark(array $w, string $kleur = 'var(--acc)'): string
{
    $w = array_values($w); $n = count($w); if ($n < 2) return '';
    $max = max(1, max($w)); $pts = [];
    foreach ($w as $i => $v) $pts[] = [$i / ($n - 1) * 100, 28 - $v / $max * 24];
    $lijn = wv_g_pad($pts, 2, 30); $id = wv_g_id();
    return '<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' . $id . '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:' . $kleur . '" stop-opacity=".28"/><stop offset="1" style="stop-color:' . $kleur . '" stop-opacity="0"/></linearGradient></defs>'
        . '<path d="' . $lijn . ' L100,30 L0,30 Z" fill="url(#' . $id . ')"/><path d="' . $lijn . '" fill="none" style="stroke:' . $kleur . '" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>';
}

// Vlakgrafiek met as-labels in HTML (blijft scherp op elke schermbreedte) en tooltip via JS.
// $reeksen: [['n' => naam, 'k' => kleur, 'w' => [waarden]], ...]
function wv_g_vlak(array $labels, array $reeksen, int $hoogte = 240): string
{
    $n = count($labels); if ($n < 2) return '';
    $alles = []; foreach ($reeksen as $r) $alles = array_merge($alles, $r['w']);
    $max = wv_g_mooi((float)max(1, max($alles)));
    $H = 200; $svg = '';
    for ($g = 1; $g <= 4; $g++) { $y = round($H - $g / 4 * ($H - 4), 2); $svg .= '<line x1="0" x2="1000" y1="' . $y . '" y2="' . $y . '" class="ac-grid" vector-effect="non-scaling-stroke"/>'; }
    $svg .= '<line x1="0" x2="1000" y1="' . $H . '" y2="' . $H . '" class="ac-as" vector-effect="non-scaling-stroke"/>';
    foreach (array_reverse($reeksen) as $j => $r) {
        $pts = []; foreach (array_values($r['w']) as $i => $v) $pts[] = [$i / ($n - 1) * 1000, $H - $v / $max * ($H - 4)];
        $lijn = wv_g_pad($pts, 0, $H); $id = wv_g_id();
        $svg .= '<defs><linearGradient id="' . $id . '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:' . $r['k'] . '" stop-opacity="' . ($j === count($reeksen) - 1 ? '.32' : '.14') . '"/><stop offset="1" style="stop-color:' . $r['k'] . '" stop-opacity="0"/></linearGradient></defs>';
        $svg .= '<path d="' . $lijn . ' L1000,' . $H . ' L0,' . $H . ' Z" fill="url(#' . $id . ')"/>';
        $svg .= '<path d="' . $lijn . '" fill="none" style="stroke:' . $r['k'] . '" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    $yl = ''; for ($g = 0; $g <= 4; $g++) $yl .= '<span style="bottom:' . ($g * 25) . '%">' . wv_g_kort($max * $g / 4) . '</span>';
    $xl = ''; $stap = max(1, (int)ceil(($n - 1) / 5));
    for ($i = 0; $i < $n; $i += $stap) $xl .= '<span style="left:' . round($i / ($n - 1) * 100, 3) . '%">' . wv_e($labels[$i]) . '</span>';
    $data = wv_e(json_encode(['l' => array_values($labels), 'm' => $max, 's' => array_map(fn($r) => ['n' => $r['n'], 'k' => $r['k'], 'w' => array_values($r['w'])], $reeksen)], JSON_UNESCAPED_UNICODE));
    return '<div class="ac" data-g="' . $data . '" style="--h:' . $hoogte . 'px"><div class="ac-y">' . $yl . '</div><div class="ac-plot"><svg viewBox="0 0 1000 ' . $H . '" preserveAspectRatio="none" aria-hidden="true">' . $svg . '</svg><div class="ac-lijn" hidden></div><div class="ac-tip" hidden></div></div><div class="ac-x">' . $xl . '</div></div>';
}

function wv_g_kort(float $v): string { return $v >= 1000 ? round($v / 1000, 1) . 'k' : (string)round($v); }

// Donut met totaal in het midden en een legenda.
function wv_g_donut(array $delen, array $kleuren, string $label = 'totaal'): string
{
    $tot = array_sum($delen);
    if (!$tot) return '<p class="leeg">Nog geen gegevens.</p>';
    $seg = ''; $acc = 0; $leg = ''; $i = 0; $gap = count(array_filter($delen)) > 1 ? 1.2 : 0;
    foreach ($delen as $naam => $c) {
        $k = $kleuren[$i % count($kleuren)]; $i++;
        $p = $c / $tot * 100;
        if ($p > 0) $seg .= '<circle r="15.915" cx="21" cy="21" fill="none" style="stroke:' . $k . '" stroke-width="4.2" stroke-dasharray="' . round(max(.01, $p - $gap), 3) . ' ' . round(100 - max(.01, $p - $gap), 3) . '" stroke-dashoffset="' . round(25 - $acc, 3) . '" stroke-linecap="round"/>';
        $acc += $p;
        $leg .= '<li><i style="background:' . $k . '"></i>' . wv_e((string)$naam) . '<b class="num">' . round($p) . '%</b></li>';
    }
    return '<div class="donut"><div class="donut-c"><svg viewBox="0 0 42 42" aria-hidden="true"><circle r="15.915" cx="21" cy="21" fill="none" class="donut-bg" stroke-width="4.2"/>' . $seg . '</svg><div><b class="num">' . wv_g_kort($tot) . '</b><span>' . wv_e($label) . '</span></div></div><ul class="leg">' . $leg . '</ul></div>';
}

// Lijst met balkjes (pagina's, herkomst).
function wv_g_balken(array $rij, int $n = 6, ?array $namen = null, string $leeg = 'Nog geen gegevens.'): string
{
    if (!$rij) return '<p class="leeg">' . wv_e($leeg) . '</p>';
    $max = max($rij) ?: 1; $tot = array_sum($rij) ?: 1; $h = '<ul class="balken">';
    foreach (array_slice($rij, 0, $n, true) as $k => $c) {
        $h .= '<li><span class="bk" style="width:' . round($c / $max * 100, 1) . '%"></span><span class="bn">' . wv_e((string)($namen[$k] ?? $k)) . '</span><span class="bw num">' . $c . ' <em>' . round($c / $tot * 100) . '%</em></span></li>';
    }
    return $h . '</ul>';
}

// Procentuele verandering als label.
function wv_g_delta(int $nu, int $toen, string $tov = ''): string
{
    if ($toen === 0) return $nu ? '<span class="delta op">nieuw</span>' : '<span class="delta">–</span>';
    $p = (int)round(($nu - $toen) / $toen * 100);
    $kl = $p > 0 ? 'op' : ($p < 0 ? 'neer' : '');
    return '<span class="delta ' . $kl . '">' . ($p > 0 ? '↑ ' : ($p < 0 ? '↓ ' : '')) . abs($p) . '%</span>' . ($tov ? '<span class="tov">' . wv_e($tov) . '</span>' : '');
}

// Tellingen per dag uit een lijst tijdstempels.
function wv_g_perdag(array $tijden, int $dagen, int $eind = 0): array
{
    $eind = $eind ?: time(); $uit = [];
    for ($i = $dagen - 1; $i >= 0; $i--) $uit[date('Y-m-d', $eind - $i * 86400)] = 0;
    foreach ($tijden as $t) { $d = date('Y-m-d', (int)$t); if (isset($uit[$d])) $uit[$d]++; }
    return $uit;
}

function wv_g_dag(string $ymd): string
{
    $m = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
    $t = strtotime($ymd); return date('j', $t) . ' ' . $m[(int)date('n', $t) - 1];
}
