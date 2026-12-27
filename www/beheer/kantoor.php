<?php
// Team: de taken, berichten, concepten en kosten van het AI-team, met het 3D-kantoor erbij. Werkt ook op een telefoon.
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/lib.php';
require __DIR__ . '/crm-lib.php';
require __DIR__ . '/team-lib.php';
wv_start_sessie();
if (!wv_gebruiker()) { header('Location: ./'); exit; }
$nonce = base64_encode(random_bytes(16));
header('Content-Type: text/html; charset=utf-8');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-$nonce'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self' https://api.open-meteo.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
$v = @filemtime(__DIR__ . '/../kantoor/kantoor.js') ?: 1;
// dezelfde balk onderin als de rest van het portaal (zie $hoofd in index.php)
$ic = fn(string $p) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $p . '</svg>';
$balk = [
    ['./?p=dashboard', 'Overzicht', '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', count(wv_opvolgen())],
    ['./?p=bellen', 'Bellen', '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', count(wv_bellijst()['nu'])],
    ['./?p=aanvragen', 'Aanvragen', '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>', count(array_filter(wv_leads(), fn($l) => ($l['status'] ?? '') === 'nieuw'))],
    ['./?p=prospects', 'Prospects', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>', 0],
    ['kantoor.php', 'Team', '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M17 14.600c2.5.300 4 2 4.6 5.4"/>', 0],
    ['./?p=statistieken', 'Cijfers', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', 0],
];
$roster = [];
foreach (WV_TEAM_INFO as $id => [$n, $r, $c]) $roster[] = ['id' => $id, 'name' => $n, 'role' => $r, 'color' => $c] + (in_array($id, WV_KANTOOR_TEAM, true) ? ['agent' => true] : ['dir' => true, 'photo' => '../kantoor/' . $id . '.jpg']);
foreach ([['kees', 'Kees', 'Beveiliging', '#c9a24a'], ['mo', 'Mo', 'Beveiliging', '#4d72e0'], ['eva', 'Eva', 'Receptie', '#e76f51']] as [$id, $n, $r, $c]) $roster[] = ['id' => $id, 'name' => $n, 'role' => $r, 'color' => $c];
?><!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow">
<title>Team · W&amp;V Beheer</title>
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="W&amp;V"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#f6f5f2" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0c0c0e" media="(prefers-color-scheme: dark)">
<link rel="preload" href="../fonts/jost-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="../fonts/jost.css">
<link rel="stylesheet" href="../kantoor/kantoor.css?v=<?= $v ?>">
<link rel="apple-touch-icon" href="icoon.png"><link rel="manifest" href="manifest.json">
<script nonce="<?= $nonce ?>">try{var t=localStorage.getItem('wv-thema');if(t)document.documentElement.dataset.thema=t;if(localStorage.getItem('wv-kantoor-uit')==='1')document.documentElement.classList.add('zonder')}catch(e){}</script>
<style>
:root{--bg:#f6f5f2;--s1:#fff;--s2:#f3f1ed;--s3:#ebe8e2;--line:#e7e3dc;--ink:#17161a;--mute:#6f6b64;--dim:#9b968d;--acc:#a8814a;--blauw:#4d72e0;--ok:#1f8f55;--fout:#cf4f37;--btn:#17161a;--btn-ink:#fff;--glas:rgba(255,255,255,.88);--kh:54px;--bh:60px}
:root[data-thema=donker]{--bg:#0c0c0e;--s1:#151518;--s2:#1c1c20;--s3:#26262b;--line:#2a2a30;--ink:#f3f1ec;--mute:#9b978f;--dim:#6c6963;--acc:#e3cfa9;--blauw:#86a9ff;--ok:#62d38f;--fout:#f28d78;--btn:#e3cfa9;--btn-ink:#17140e;--glas:rgba(21,21,24,.88);color-scheme:dark}
@media(prefers-color-scheme:dark){:root:not([data-thema=licht]){--bg:#0c0c0e;--s1:#151518;--s2:#1c1c20;--s3:#26262b;--line:#2a2a30;--ink:#f3f1ec;--mute:#9b978f;--dim:#6c6963;--acc:#e3cfa9;--blauw:#86a9ff;--ok:#62d38f;--fout:#f28d78;--btn:#e3cfa9;--btn-ink:#17140e;--glas:rgba(21,21,24,.88);color-scheme:dark}}
*{box-sizing:border-box;min-width:0}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15.5px/1.5 Jost,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;letter-spacing:.005em;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;overflow:hidden}
button,select,input,textarea{font:inherit;color:inherit;letter-spacing:inherit}
button{cursor:pointer;-webkit-tap-highlight-color:transparent}
a{color:inherit}
:focus-visible{outline:2px solid var(--blauw);outline-offset:2px}
[hidden]{display:none!important}
ul{list-style:none;margin:0;padding:0}
input[type=text],input[type=date],select,textarea{width:100%;font-size:16px;background:var(--s2);border:1px solid var(--line);border-radius:10px;padding:.6rem .75rem;min-height:44px}
input:focus,textarea:focus,select:focus{border-color:var(--acc);background:var(--s1);outline:none}
textarea{resize:vertical;line-height:1.45}
.knop{min-height:44px;padding:0 1.1rem;border-radius:2px;border:1px solid transparent;background:var(--btn);color:var(--btn-ink);font-size:.72rem;font-weight:500;letter-spacing:.16em;text-transform:uppercase;display:inline-flex;align-items:center;justify-content:center;gap:.5rem;text-decoration:none;white-space:nowrap}
.knop.ghost{background:var(--s1);color:var(--ink);border-color:var(--line)}
.knop.klein{min-height:38px;padding:0 .8rem;font-size:.66rem;letter-spacing:.12em}
.knop:disabled{opacity:.5;cursor:default}
h2{font-size:.72rem;font-weight:500;letter-spacing:.18em;text-transform:uppercase;color:var(--mute);margin:22px 0 10px;display:flex;justify-content:space-between;align-items:center;gap:10px}
h2 span{letter-spacing:.02em;text-transform:none;font-size:.84rem}
h2:first-child{margin-top:2px}
.klein{font-size:.86rem;color:var(--mute)}
.leeg{color:var(--mute);font-size:.92rem;padding:.3rem 0}
/* kop */
.kop{height:var(--kh);display:flex;align-items:center;gap:10px;padding:0 14px 0 8px;border-bottom:1px solid var(--line);background:var(--s1)}
.kop .ik{width:42px;height:42px;display:grid;place-items:center;border-radius:10px;border:0;background:none;color:var(--mute);text-decoration:none;flex:none}
.kop .ik:hover{background:var(--s2);color:var(--ink)}.kop .ik svg{width:21px;height:21px}
.kop .ik[aria-pressed=true]{color:var(--ink);background:var(--s3)}
.kop h1{margin:0;font:300 1.4rem/1.1 Jost,sans-serif;letter-spacing:.01em;white-space:nowrap}
.kop p{margin:0;color:var(--mute);font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kop .sp{flex:1}
.klok{font:300 1.5rem/1 Jost,sans-serif;font-variant-numeric:tabular-nums}
#kantoorknop{display:none}
/* indeling */
main{display:grid;grid-template-columns:minmax(0,1fr) 440px;height:calc(100% - var(--kh))}
#stage{height:100%}
aside{border-left:1px solid var(--line);overflow-y:auto;overscroll-behavior:contain}
.tabs{position:sticky;top:0;z-index:5;display:flex;gap:2px;background:var(--glas);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid var(--line);padding:6px 8px;overflow-x:auto;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tabs button{flex:1 0 auto;min-height:40px;padding:0 .6rem;border:0;border-radius:9px;background:none;color:var(--mute);font-size:.88rem;font-weight:500;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:.35rem}
.tabs button.on{background:var(--s3);color:var(--ink)}
.punt{background:var(--fout);color:#fff;border-radius:99px;font-size:.66rem;font-weight:600;padding:0 .4rem;line-height:1.55;letter-spacing:0}
.pan{padding:14px 14px 48px}
/* kantoor: knoppen over het beeld */
.ko-stage .st-ctl{position:absolute;left:10px;bottom:10px;display:flex;gap:6px;z-index:6;flex-wrap:wrap}
.st-ctl button,.st-menu summary{min-height:40px;padding:0 .85rem;border-radius:2px;border:1px solid rgba(255,255,255,.2);background:rgba(17,17,17,.8);color:#fff;font-size:.66rem;font-weight:500;letter-spacing:.14em;text-transform:uppercase;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);display:inline-flex;align-items:center}
.st-ctl button.pri{background:#e3cfa9;color:#17140e;border-color:#e3cfa9}
.st-menu{position:absolute;right:10px;top:10px;z-index:7}
.st-menu summary{list-style:none;cursor:pointer}.st-menu summary::-webkit-details-marker{display:none}
.st-menu>div{position:absolute;right:0;top:calc(100% + 6px);width:236px;background:rgba(17,17,17,.95);color:#fff;border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:10px;display:grid;gap:8px}
.st-menu select{background:#232327;border-color:#3a3a40;color:#fff;font-size:15px;min-height:40px}
.st-menu button{min-height:40px;border-radius:2px;border:1px solid #3a3a40;background:#232327;color:#fff;font-size:.66rem;letter-spacing:.14em;text-transform:uppercase}
#groot{display:none}
.ko-loading{color:#fff}
/* avatars */
.av{width:40px;height:40px;border-radius:50%;background:var(--c);display:grid;place-items:center;color:#fff;font-weight:600;position:relative;flex:none;font-size:1rem;text-shadow:0 1px 1px rgba(0,0,0,.25)}
.av img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:50% 20%}
.av.kl{width:28px;height:28px;font-size:.8rem}
.av.st::after{content:"";position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:var(--st,#8a93a0);border:2px solid var(--s1)}
/* team */
.pers{border:1px solid var(--line);background:var(--s1);border-radius:14px;overflow:hidden}
.pers+.pers{margin-top:8px}
.pers.on{border-color:color-mix(in srgb,var(--c) 60%,var(--line))}
.rij{width:100%;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:0 12px;align-items:center;padding:10px 12px;border:0;background:none;text-align:left;min-height:66px}
.rij .av{grid-row:span 2}
.rij .wn{display:flex;align-items:baseline;gap:.5rem;white-space:nowrap;overflow:hidden}
.rij b{font-weight:500;font-size:1.02rem}.rij small{color:var(--mute);font-size:.8rem;overflow:hidden;text-overflow:ellipsis}
.rij .nu{grid-column:2;grid-row:2;color:var(--mute);font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rij .tel{grid-column:3;grid-row:1/span 2;min-width:26px;height:26px;border-radius:99px;background:var(--s3);display:grid;place-items:center;font-size:.8rem;font-weight:500;padding:0 .45rem}
.uit{padding:0 12px 14px;border-top:1px solid var(--line);background:linear-gradient(180deg,color-mix(in srgb,var(--c) 7%,var(--s1)),var(--s1) 120px)}
.overig{display:flex;flex-wrap:wrap;gap:6px}
.overig button{display:flex;align-items:center;gap:8px;padding:5px 12px 5px 6px;border-radius:99px;border:1px solid var(--line);background:var(--s1);min-height:40px;text-align:left}
.overig b{font-weight:500;font-size:.9rem;display:block;line-height:1.15}.overig small{color:var(--mute);font-size:.74rem;display:block;line-height:1.2}
/* kaart van een collega */
.nu-k{margin:12px 0 0;padding:9px 12px;border-radius:10px;background:var(--s2);font-size:.9rem;display:flex;gap:9px;align-items:center}
.nu-k i{width:9px;height:9px;border-radius:50%;flex:none;background:var(--st,#8a93a0)}
.nu-k span{flex:1}
.lijst{display:grid;gap:6px}
.lijst>li:not(.leeg){display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;background:var(--s2);border-radius:10px;padding:8px 8px 8px 12px;font-size:.94rem}
.lijst>li>i{width:8px;height:8px;border-radius:50%;background:var(--c,var(--dim))}
.lijst .tx b{font-weight:500}.lijst .tx small{display:block;color:var(--mute);font-size:.78rem}
.lijst .acties{display:flex;gap:4px}
.lijst .acties button{min-height:38px;min-width:38px;border-radius:8px;border:1px solid var(--line);background:var(--s1);padding:0 10px;font-size:.8rem;font-weight:500}
.lijst .acties button[data-arm]{background:var(--fout);border-color:var(--fout);color:#fff}
.live{font-style:normal;font-size:.62rem;letter-spacing:.1em;text-transform:uppercase;color:var(--ok);border:1px solid color-mix(in srgb,var(--ok) 40%,transparent);border-radius:6px;padding:1px 6px;margin-left:6px;white-space:nowrap}
.live.onderweg{color:var(--acc);border-color:color-mix(in srgb,var(--acc) 45%,transparent)}
.geef{display:flex;gap:8px;margin-top:10px}.geef input{flex:1}
.snel{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.skills{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 2px}.skills b{font-size:.72rem;font-weight:600;opacity:.6;width:100%}.skills span{border:1px solid var(--line);border-radius:6px;padding:4px 9px;font-size:.78rem;background:var(--s1)}.skills span.t{border-style:dashed}
.snel button{border:1px solid var(--line);background:var(--s1);border-radius:999px;padding:7px 12px;font-size:.84rem;text-align:left;min-height:36px}
details>summary{cursor:pointer;color:var(--mute);font-size:.9rem;min-height:40px;display:flex;align-items:center}
/* activiteit */
.feed{display:grid;gap:2px}
.feed li{display:grid;grid-template-columns:44px minmax(0,1fr);gap:8px;padding:7px 8px;border-radius:10px;font-size:.92rem}
.feed li.dag{display:block;padding:14px 8px 4px;font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:var(--mute)}
.feed li.dag:first-child{padding-top:2px}
.feed time{color:var(--dim);font-variant-numeric:tabular-nums;font-size:.82rem;padding-top:1px}
.feed b{font-weight:500}.feed .dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}
.feed .aan{color:var(--mute);font-size:.84rem}
.feed p{margin:1px 0 0;color:var(--mute);overflow-wrap:anywhere}
.feed .s-bericht p{color:var(--ink)}
.feed li.mij{background:color-mix(in srgb,var(--acc) 13%,var(--s1));box-shadow:inset 3px 0 0 var(--acc)}
.feed .nw{font-style:normal;font-size:.62rem;letter-spacing:.1em;text-transform:uppercase;background:var(--fout);color:#fff;border-radius:6px;padding:1px 6px;margin-left:6px}
.filters{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:12px -14px 10px;padding:0 14px}
.filters::-webkit-scrollbar{display:none}
.filters button,.filters select{flex:none;width:auto;min-height:36px;border-radius:99px;border:1px solid var(--line);background:var(--s1);padding:0 .9rem;font-size:.84rem;color:var(--mute)}
.filters button.on{background:var(--ink);border-color:var(--ink);color:var(--bg)}
.stuur{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px}
.stuur select{width:auto;max-width:8.5rem}
/* concepten */
.stappen{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin-bottom:6px}
.stappen li{background:var(--s1);border:1px solid var(--line);border-radius:10px;padding:8px 4px;text-align:center;color:var(--dim)}
.stappen b{display:block;font:300 1.5rem/1.1 Jost,sans-serif}.stappen span{font-size:.64rem;line-height:1.2;display:block;overflow-wrap:anywhere}
.stappen li.heeft{color:var(--ink)}.stappen li.jij{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 14%,var(--s1))}
.con{background:var(--s1);border:1px solid var(--line);border-radius:14px;padding:12px;display:grid;gap:10px}
.con+.con{margin-top:8px}
.con.jij{border-color:var(--acc)}
.con b{font-weight:500;font-size:1.02rem}.con small{display:block;color:var(--mute);font-size:.84rem}
.con .fase{display:inline-flex;align-items:center;gap:6px;font-size:.8rem;background:var(--s2);border-radius:99px;padding:3px 10px;margin-top:6px}
.con .cacties{display:flex;gap:6px;flex-wrap:wrap}
/* kosten */
.saldo{background:var(--s1);border:1px solid var(--line);border-radius:14px;padding:14px}
.saldo b{display:block;font:300 1.45rem/1.2 Jost,sans-serif}
.saldo .rijtje{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}
.totaal{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.totaal b{font:300 2rem/1 Jost,sans-serif}
.soorten{display:grid;gap:6px;margin-top:10px}
.soorten li{position:relative;display:flex;justify-content:space-between;gap:10px;padding:7px 10px;border-radius:8px;overflow:hidden;font-size:.92rem}
.soorten i{position:absolute;left:0;top:0;bottom:0;background:color-mix(in srgb,var(--acc) 18%,transparent);border-radius:8px}
.soorten span,.soorten b{position:relative;font-weight:400}.soorten b{font-variant-numeric:tabular-nums}
.kform{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:var(--s1);border:1px solid var(--line);border-radius:14px;padding:12px}
.kform label{font-size:.78rem;color:var(--mute);display:grid;gap:3px}
.kform .vol{grid-column:1/-1}
.seg{display:flex;background:var(--s3);border-radius:10px;padding:3px;gap:2px}
.seg label{flex:1;display:block;position:relative}
.seg input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}
.seg span{display:grid;place-items:center;min-height:38px;border-radius:8px;font-size:.88rem;color:var(--mute);padding:0 .4rem;text-align:center}
.seg input:checked+span{background:var(--s1);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.seg input:focus-visible+span{outline:2px solid var(--blauw)}
.posten li{display:grid;grid-template-columns:42px minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);font-size:.94rem}
.posten time{color:var(--dim);font-size:.82rem;font-variant-numeric:tabular-nums}
.posten b{font-weight:500;display:block}.posten small{color:var(--mute);font-size:.8rem;display:block}
.posten .bd{font-variant-numeric:tabular-nums;white-space:nowrap}
.posten button{min-width:38px;min-height:38px;border-radius:8px;border:1px solid var(--line);background:var(--s1);font-size:.8rem;padding:0 8px}
.posten button[data-arm]{background:var(--fout);border-color:var(--fout);color:#fff}
/* vellen */
dialog.vel{border:1px solid var(--line);border-radius:16px;background:var(--s1);color:var(--ink);padding:0;width:min(540px,calc(100vw - 24px));max-height:min(88dvh,760px);overflow:auto}
dialog.vel::backdrop{background:rgba(0,0,0,.55)}
.vel form{padding:16px;display:grid;gap:12px}
.vel h3{margin:0;font:300 1.35rem/1.2 Jost,sans-serif}
.vel .wie{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:2px 16px}
.vel .wie::-webkit-scrollbar{display:none}
.vel .wie button{flex:none;display:flex;align-items:center;gap:7px;padding:5px 12px 5px 5px;border-radius:99px;border:1px solid var(--line);background:var(--s1);min-height:40px;font-size:.9rem}
.vel .wie button.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 18%,var(--s1))}
.vel .wie.wrap{flex-wrap:wrap;overflow:visible}
.vel .voet{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
/* melding */
#toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:60;background:var(--ink);color:var(--bg);border-radius:12px;padding:.7rem 1rem;font-size:.92rem;max-width:min(92vw,460px);box-shadow:0 12px 32px rgba(0,0,0,.25)}
#toast.fout{background:var(--fout);color:#fff}
/* balk onderin en taakknop: alleen op telefoon en tablet */
.mtab,.fab{display:none}
@media (max-width:980px){
  html,body{height:auto}
  body{overflow:auto;padding-bottom:calc(var(--bh) + env(safe-area-inset-bottom))}
  .kop{position:sticky;top:0;z-index:30;height:auto;min-height:var(--kh);padding-top:env(safe-area-inset-top);background:var(--glas);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
  .klok{display:none}#kantoorknop{display:grid}
  main{display:block;height:auto}
  #stage{height:38vh;min-height:250px;max-height:430px}
  .groot #stage{height:calc(100dvh - var(--kh) - var(--bh) - env(safe-area-inset-top) - env(safe-area-inset-bottom));max-height:none}
  .zonder #stage{display:none}
  #groot{display:inline-flex}
  aside{border-left:0;overflow:visible}
  .tabs{top:calc(var(--kh) + env(safe-area-inset-top))}
  .pan{padding-bottom:96px}
  .mtab{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:40;background:var(--glas);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border-top:1px solid var(--line);padding:.35rem .4rem calc(.35rem + env(safe-area-inset-bottom))}
  .mtab a{flex:1;display:flex;flex-direction:column;align-items:center;gap:.15rem;text-decoration:none;color:var(--dim);font-size:.68rem;font-weight:600;padding:.3rem 0;position:relative}
  .mtab a svg{width:23px;height:23px}.mtab a.on{color:var(--ink)}
  .mtab .tel{position:absolute;top:0;left:calc(50% + 6px);background:var(--fout);color:#fff;border-radius:99px;font-size:.62rem;padding:0 .35rem;line-height:1.45}
  .fab{display:inline-flex;position:fixed;right:14px;bottom:calc(var(--bh) + 14px + env(safe-area-inset-bottom));z-index:41;min-height:52px;padding:0 1.25rem;border-radius:99px;box-shadow:0 10px 28px rgba(0,0,0,.28);font-size:.74rem}
  #toast{bottom:calc(var(--bh) + 80px + env(safe-area-inset-bottom))}
  dialog.vel{margin:calc(8px + env(safe-area-inset-top)) auto auto;width:calc(100vw - 16px);max-height:calc(100dvh - 16px - env(safe-area-inset-top))}
}
@media (max-width:420px){.kop p{display:none}.stappen{grid-template-columns:repeat(3,minmax(0,1fr))}.kform{grid-template-columns:1fr}.stuur{grid-template-columns:minmax(0,1fr) auto}.stuur select{grid-column:1/-1;max-width:none;width:100%}}
@media (prefers-reduced-motion:no-preference){.pers,.tabs button,.filters button{transition:border-color .15s,background .15s,color .15s}}
</style>
</head>
<body>
<header class="kop">
  <a class="ik" href="./" aria-label="Terug naar het overzicht"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></a>
  <h1>Team</h1>
  <p id="teltop"></p>
  <span class="sp"></span>
  <button type="button" class="ik" id="kantoorknop" aria-pressed="true" aria-label="3D-kantoor tonen of verbergen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg></button>
  <span class="klok" id="klok">--:--</span>
</header>
<main>
  <div id="stage" class="ko-stage">
    <div class="ko-loading" id="laden">Het kantoor wordt ingericht…</div><div class="ko-tags" id="tags"></div><div class="ko-chip" id="chip"></div>
    <div class="ko-hint">Sleep om rond te kijken · tik op de vloer om te lopen · WASD of pijltjes · Esc voor overzicht</div>
    <div class="st-ctl"><button type="button" class="pri" id="binnen">Binnenstappen</button><button type="button" id="overzicht">Overzicht</button><button type="button" id="groot" aria-pressed="false">Groter</button></div>
    <details class="st-menu"><summary>Kantoor</summary><div>
      <button type="button" id="mopen">Overleg starten</button>
      <button type="button" id="mlunch">Samen lunchen</button>
      <button type="button" id="mborrel">Borrel met karaoke</button>
      <button type="button" id="mrec">Interview opnemen</button>
      <button type="button" id="mvuur">Vuurwerk boven de plas</button>
      <select id="weer" aria-label="Weer"><option value="live">Weer: live</option><option value="clear">Zon</option><option value="cloudy">Bewolkt</option><option value="drizzle">Motregen</option><option value="rain">Regen</option><option value="snow">Sneeuw</option><option value="fog">Mist</option></select>
      <select id="tijd" aria-label="Tijd van de dag"><option value="live">Licht: live</option><option value="day">Dag</option><option value="dusk">Schemer</option><option value="night">Nacht</option></select>
    </div></details>
  </div>
  <aside>
    <div class="tabs" role="tablist" aria-label="Onderdelen">
      <button type="button" role="tab" data-tab="team">Team</button><button type="button" role="tab" data-tab="taken">Taken</button><button type="button" role="tab" data-tab="activiteit">Activiteit<span class="punt" id="pnieuw" hidden></span></button><button type="button" role="tab" data-tab="concepten">Concepten<span class="punt" id="pwacht" hidden></span></button><button type="button" role="tab" data-tab="kosten">Kosten</button>
    </div>

    <section class="pan" data-p="team">
      <h2>AI-team <span id="telwerk"></span></h2>
      <ul id="teamlijst"></ul>
      <h2>Ook in het kantoor</h2>
      <div class="overig" id="overig"></div>
    </section>

    <section class="pan" data-p="taken" hidden>
      <h2>Open taken <span><button type="button" class="knop klein" data-geef>Taak geven</button></span></h2>
      <ul id="topen"></ul>
      <details style="margin-top:14px"><summary>Klaar (<span id="tklaartel">0</span>)</summary><ul class="lijst" id="tklaar"></ul></details>
    </section>

    <section class="pan" data-p="activiteit" hidden>
      <form class="stuur" id="stuur"><select id="baan" aria-label="Aan wie"></select><input type="text" id="btxt" maxlength="300" autocomplete="off" placeholder="Bericht aan het team…" aria-label="Bericht"><button class="knop">Stuur</button></form>
      <p class="klein" style="margin:.5rem 0 0">Het team leest berichten aan het begin van een ronde en antwoordt hier.</p>
      <div class="filters" id="filters"><button type="button" data-f="alles" class="on">Alles</button><button type="button" data-f="mij">Voor jou</button><button type="button" data-f="bericht">Berichten</button><button type="button" data-f="concept">Concepten</button><button type="button" data-f="taak">Taken</button><select id="fwie" aria-label="Van wie"></select></div>
      <ul class="feed" id="feed"></ul>
    </section>

    <section class="pan" data-p="concepten" hidden>
      <ul class="stappen" id="cstappen"></ul>
      <p class="klein" style="margin:0 0 4px">Hunter kiest een bedrijf, Bram controleert de feiten, Sanne ontwerpt, Noor keurt en Hunter maakt de mail. Jij beoordeelt en verstuurt.</p>
      <div id="clijst"></div>
    </section>

    <section class="pan" data-p="kosten" hidden>
      <div class="saldo"><span class="klein">Stand tussen Andy en Alex</span><b id="ksaldo">…</b>
        <div class="rijtje" id="kvr1"><button type="button" class="knop klein" id="kverreken">Verrekend</button><span class="klein">Tik als het bedrag is overgemaakt.</span></div>
        <div class="rijtje" id="kvr2" hidden><span id="kvrvraag"></span><button type="button" class="knop klein" id="kvrja">Ja, verrekend</button><button type="button" class="knop klein ghost" id="kvrnee">Nee</button></div>
      </div>
      <h2>Uitgaven <span><select id="kperiode" aria-label="Periode" style="width:auto;min-height:38px;font-size:.88rem"><option value="maand">Deze maand</option><option value="vorige">Vorige maand</option><option value="jaar">Dit jaar</option><option value="alles">Alles</option></select></span></h2>
      <div class="totaal"><b id="ktot">€ 0,00</b><span class="klein" id="kper"></span></div>
      <ul class="soorten" id="ksoorten"></ul>
      <h2>Kosten noteren</h2>
      <form class="kform" id="kform">
        <label class="vol">Omschrijving<input type="text" id="koms" maxlength="120" required autocomplete="off" placeholder="Bijvoorbeeld Meta-advertenties"></label>
        <label>Bedrag in euro<input type="text" id="kbedrag" inputmode="decimal" required autocomplete="off" placeholder="12,50"></label>
        <label>Datum<input type="date" id="kdatum" required></label>
        <label class="vol">Soort<select id="ksoort"></select></label>
        <div class="vol"><span class="klein">Betaald door</span><div class="seg"><label><input type="radio" name="door" value="andy" checked><span>Andy</span></label><label><input type="radio" name="door" value="alex"><span>Alex</span></label></div></div>
        <div class="vol"><span class="klein">Voor wie</span><div class="seg"><label><input type="radio" name="voor" value="samen" checked><span>Samen, 50/50</span></label><label><input type="radio" name="voor" value="andy"><span>Alleen Andy</span></label><label><input type="radio" name="voor" value="alex"><span>Alleen Alex</span></label></div></div>
        <button class="knop vol">Noteer</button>
      </form>
      <h2>Posten</h2>
      <ul class="posten" id="kitems"></ul>
    </section>

    <section id="kaart" hidden>
      <div class="nu-k" id="knu"><i></i><span id="kstat"></span><button type="button" class="knop klein ghost" id="kzie">Volg</button></div>
      <div class="skills" id="kskills" aria-label="Skills"></div>
      <h2>Taken</h2>
      <ul class="lijst" id="ktaken"></ul>
      <form id="geef" class="geef"><input type="text" id="taak" autocomplete="off" maxlength="300" aria-label="Nieuwe taak"><button class="knop">Geef</button></form>
      <div class="snel" id="snel"></div>
      <p class="klein" id="kronde" style="margin:.7rem 0 0"></p>
      <h2>Laatste activiteit <span><button type="button" class="knop klein ghost" id="kalles">Alles</button></span></h2>
      <ul class="feed" id="klaatst"></ul>
      <p style="margin:.6rem 0 0" id="kmeer" hidden><a class="knop klein ghost" href="./?p=agent">Mails en rondes van Hunter</a></p>
      <details style="margin-top:8px"><summary>Rolomschrijving</summary><textarea id="brief" rows="5" aria-label="Rolomschrijving"></textarea><p class="klein" style="margin:.3rem 0 0">Wordt automatisch bewaard, voor iedereen.</p></details>
    </section>
  </aside>
</main>

<button type="button" class="knop fab" data-geef>+ Taak geven</button>
<nav class="mtab" aria-label="Menu"><?php foreach ($balk as [$href, $naam, $pad, $tel]): ?><a class="<?= $href === 'kantoor.php' ? 'on' : '' ?>" href="<?= $href ?>"<?= $href === 'kantoor.php' ? ' id="navteam"' : '' ?>><?= $ic($pad) ?><span><?= $naam ?></span><?= $tel ? '<span class="tel">' . $tel . '</span>' : '' ?></a><?php endforeach; ?></nav>

<dialog class="vel" id="geefdlg" aria-labelledby="geefkop"><form method="dialog" id="geefform">
  <h3 id="geefkop">Taak geven</h3>
  <div class="wie" id="gwie"></div>
  <textarea id="gtxt" rows="3" maxlength="300" required aria-label="De taak"></textarea>
  <div class="snel" id="gsnel" style="margin-top:0"></div>
  <p class="klein" id="ghint" style="margin:0"></p>
  <div class="voet"><button type="button" class="knop ghost" id="gdicht">Annuleer</button><button type="submit" class="knop" id="gknop">Geef taak</button></div>
</form></dialog>

<dialog class="vel" id="meetdlg" aria-labelledby="meetkop"><form method="dialog">
  <h3 id="meetkop">Overleg in de boardroom</h3>
  <input type="text" id="mtopic" maxlength="60" autocomplete="off" placeholder="Onderwerp, bijvoorbeeld Weekstart" aria-label="Onderwerp">
  <div class="wie wrap" id="mkies"></div>
  <div class="voet"><button type="button" class="knop ghost" id="malle">Iedereen</button><button type="button" class="knop ghost" id="mdicht">Sluit</button><button type="button" class="knop" id="mknop">Start overleg</button></div>
</form></dialog>

<div id="toast" role="status" hidden></div>

<script nonce="<?= $nonce ?>">
(() => {
'use strict';
const CSRF = <?= json_encode($_SESSION['csrf']) ?>, V = <?= json_encode((string)$v) ?>, ROSTER = <?= json_encode($roster, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?>;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BRIEF = {
  noor: 'Projectleider en eindcontrole. Stap 4 van de concept-keten: keurt elk concept van Sanne goed of stuurt het met feedback terug (feiten, spelling, toon, foto’s, kleuren, links). Leidt elke vrijdag het teamoverleg en stelt Andy verbeteringen voor.',
  hunter: 'Sales en prospectie. Zoekt elke werkdag bedrijven met een team rond Vinkeveen (Andy) en Dongen (Alex) en stuurt de korte eerste mail over wat AI hun uit handen kan nemen, in drie varianten die tegen elkaar worden getest. Een tweede lezer loopt elke mail na voor hij weggaat. De concept-keten staat op pauze.',
  sanne: 'Design. Stap 3 van de concept-keten: bouwt de conceptwebsite op basis van de feiten van Bram, met de eigen foto’s en kleuren van het bedrijf (anders passende rechtenvrije foto’s). Verwerkt de feedback van Noor. Nooit verzonnen reviews of gegevens.',
  daan: 'Frontend. Controleert elke maandag alle pagina’s en de nieuwste concepten technisch: fouten, mobiel, links, gewicht. Bouwt de site verder af zodra een klant ja zegt op een concept.',
  sem: 'Hosting. Controleert elke maandag of site, portaal, sitemap en de automatische updates via GitHub werken, en telt afleverproblemen van de mail. Meldt wat Andy bij TransIP moet regelen.',
  lotte: 'Klantenservice. Zet elke werkdag voor elke reactie van een ondernemer en elke nieuwe aanvraag een conceptantwoord klaar in Gmail; Andy of Alex verstuurt. Deelt in het teamoverleg welke vragen en bezwaren terugkomen.',
  mila: 'SEO en teksten. Bekijkt elke dag wenvwebsites.nl en voert kleine verbeteringen door: titels, beschrijvingen, interne links, landingspagina’s en blog. Stemt af met Iris (cijfers) en geeft Hunter en Sanne tekstadvies via het teamoverleg.',
  fenna: 'Beheert de socials als @wenvwebsites: Instagram is live, Facebook, LinkedIn en TikTok volgen.',
  iris: 'Analytics. Maakt elke ochtend een snapshot met dashboard en KPI’s (bezoekers, bronnen, Google Ads, aanvragen, de mailcampagne en de concept-keten), geeft feedback en stuurt A/B-tests op de homepage. Deelt in het teamoverleg wat werkt.',
  bram: 'Factcheck en test. Stap 2 van de concept-keten: controleert of het bedrijf nog bestaat en of naam, adres, telefoon en openingstijden kloppen, en levert feiten, foto’s en kleuren aan Sanne. Test sites op telefoon, tablet, formulieren en snelheid.',
  bob: 'Beheert de serverruimte en de werkplekken: back-ups, updates, beveiliging en monitoring. Lost storingen op voordat iemand er last van heeft.',
  sophie: 'Executive assistant van Andy en Alex. Stuurt elke ochtend om 09:12 één mail met de updates van gisteren, wat op jullie wacht, dashboard-snapshots, kosten, gemaakte video’s en posts, en de planning van vandaag.'};
// Skills en gratis hulpmiddelen per teamlid (zelfde lijst als in werkwijze.php). t = gratis hulpmiddel.
const SKILLS = {
  noor: ['Website-review', 'Design-kritiek', 'Merkcheck', 'Weekoverzicht', 'Pipeline-review'],
  hunter: ['Bedrijfsonderzoek', 'Lead-triage', 'Outreach schrijven'],
  sanne: ['Frontend-design', 'Landingspagina', 'Designsysteem', 'Motion (GSAP)', 'Micro-interacties', 't:Unsplash'],
  daan: ['Website-review', 'Toegankelijkheid', '60 fps-animatie', 't:Lighthouse', 't:Playwright'],
  sem: ['Website-review', 't:Playwright'],
  lotte: ['Inbox-sweep', 'UX-teksten'],
  mila: ['SEO-audit', 'Content schrijven', 'Merkcheck', 't:Google Search Console'],
  fenna: ['Content schrijven', 'Campagneplan', 'Video maken', 't:Canva'],
  iris: ['Dashboard bouwen', 'Datavisualisatie', 'Prestatierapport', 't:Eigen statistieken'],
  bram: ['Bedrijfsonderzoek', 'Toegankelijkheid', 't:axe-core', 't:KvK en Google Maps'],
  bob: [],
  sophie: ['Dagbriefing', 'Grafieken', 'Datavisualisatie']};
const SNEL = {
  noor: ['Eindcontrole van een concept', 'Projectplan voor een nieuwe klant', 'Status-update naar De Buurt Fietsenmaker'], hunter: ['10 prospects rond Vinkeveen', '10 prospects rond Dongen', 'Mail voor een eenmanszaak'],
  sanne: ['De Buurt Fietsenmaker in het portfolio', 'Startpagina Van Doorn Schreuder'], daan: ['Zakelijk/particulier startpagina bouwen', 'wenvwebsites.nl sneller maken'],
  sem: ['SSL en back-ups controleren', 'Windsor.ai koppelen'], lotte: ['Onboardingmail voor nieuwe klanten', 'Feedback vragen aan De Buurt Fietsenmaker'],
  mila: ['Google-bedrijfsprofiel bijwerken', 'Lokale SEO-teksten Vinkeveen en Dongen'], fenna: ['Instagram-posts voor volgende week', 'De Buurt Fietsenmaker als case posten'],
  iris: ['Google Ads-resultaten deze week', 'Ads- en SEO-dashboard'], bram: ['Factcheck: bestaat dit bedrijf nog?', 'wenvwebsites.nl testen op mobiel', 'Toegankelijkheidscheck'],
  bob: ['Back-ups controleren', 'Updates en beveiliging nalopen'], sophie: ['Kostenoverzicht van deze maand', 'Verdeling tussen Andy en Alex bijwerken']};

const byId = Object.fromEntries(ROSTER.map(r => [r.id, r])), team = ROSTER.filter(r => r.agent), overig = ROSTER.filter(r => !r.agent);
const smal = matchMedia('(max-width:980px)'), root = document.documentElement;
let K = null, P = null, geladen = false, sel = null, gsel = 'hunter', tab = 'team', filter = 'alles', periode = 'maand';
const wacht = new Set(), mSel = new Set();
let data = { taken: [], briefs: {}, feed: [], laatst: {}, volgende: {}, concepten: [], keten: {}, hunter: {}, cijfers: {}, ongelezen: 0, gelezen: 0, kosten: { items: [], verrekend: [], saldo: 0, zin: '', maand: 0, soorten: {}, ikben: '' } };

// ---------- klein gereedschap ----------
const p2 = n => String(n).padStart(2, '0');
const DAG = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'], MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const uur = t => { const d = new Date(t * 1000); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const zelfdeDag = (a, b) => a.toDateString() === b.toDateString();
const dagKop = t => { const d = new Date(t * 1000), n = new Date(); return zelfdeDag(d, n) ? 'Vandaag' : zelfdeDag(d, new Date(n - 864e5)) ? 'Gisteren' : DAG[d.getDay()] + ' ' + d.getDate() + ' ' + MND[d.getMonth()]; };
const geleden = t => { const s = Math.max(0, Date.now() / 1000 - t), k = dagKop(t); return s < 90 ? 'zojuist' : s < 3600 ? Math.round(s / 60) + ' min geleden' : k === 'Vandaag' ? 'vandaag ' + uur(t) : k === 'Gisteren' ? 'gisteren ' + uur(t) : k; };
const eur = c => '€ ' + (Math.abs(c) / 100).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const naam = id => byId[id]?.name || (id === 'team' ? 'het team' : id === 'portaal' ? 'Beheer' : id ? id[0].toUpperCase() + id.slice(1) : '');
const av = (r, cls = '') => `<span class="av ${cls}" style="--c:${r.color}">${r.photo ? `<img src="${esc(r.photo)}" alt="" data-i="${esc(r.name[0])}">` : esc(r.name[0])}</span>`;
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && i.dataset.i) i.replaceWith(document.createTextNode(i.dataset.i)); }, true);
const ST = a => !a ? '#8a93a0' : a.guard ? '#8a93a0' : a.state === 'work' ? '#2bd46a' : a.state === 'idle' ? '#8a93a0' : '#ffbe0b';
const ikben = () => data.kosten?.ikben || '';
const voorMij = f => f.soort === 'bericht' && f.wie !== ikben() && (ikben() ? f.aan === ikben() : f.aan === 'andy' || f.aan === 'alex');
let toastT;
function meld(txt, fout) { const t = $('#toast'); t.textContent = txt; t.classList.toggle('fout', !!fout); t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, fout ? 6000 : 4200); }
// Twee keer tikken om iets weg te halen: de eerste tik vraagt het na.
function zeker(b) { if (b.dataset.arm) return true; const oud = b.textContent; b.dataset.arm = '1'; b.textContent = 'Weg?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = oud; } }, 3200); return false; }

// ---------- gegevens ----------
async function api(body) {
  const r = await fetch('kantoor-api.php', body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ csrf: CSRF, ...body }), credentials: 'same-origin' } : { credentials: 'same-origin' });
  if (r.status === 401) { location.href = './'; throw new Error('uitgelogd'); }
  if (r.status === 403) { meld('Je bent opnieuw ingelogd. De pagina wordt ververst.'); setTimeout(() => location.reload(), 1200); throw new Error('csrf'); }
  if (!r.ok) throw new Error(String(r.status));
  data = await r.json(); geladen = true; zetTaken(); render(); return data;
}
const laad = () => api().catch(() => { if (!geladen) meld('De gegevens laden niet. Ik probeer het zo weer.', true); });
function zetTaken() { if (!P) return; const m = {}; for (const t of data.taken) if (t.status === 'open' && !wacht.has(t.id)) (m[t.wie] ||= []).push(t); P.setTasks(m); }

// ---------- team ----------
const lijstEl = $('#teamlijst'), kaart = $('#kaart');
lijstEl.innerHTML = team.map(r => `<li class="pers" data-id="${r.id}" style="--c:${r.color}"><button type="button" class="rij" aria-expanded="false">${av(r, 'st')}<span class="wn"><b>${esc(r.name)}</b><small>${esc(r.role)}</small></span><span class="nu"></span><span class="tel" hidden></span></button><div class="uit" hidden></div></li>`).join('');
$('#overig').innerHTML = overig.map(r => `<button type="button" data-id="${r.id}">${av(r, 'kl')}<span><b>${esc(r.name)}</b><small>${esc(r.role)}</small></span></button>`).join('');
const eigen = f => f.soort !== 'taak' && f.soort !== 'kosten';   // taken en kosten zetten Andy en Alex zelf in het portaal
const kort = f => f.soort === 'bericht' ? `Aan ${naam(f.aan)}: ${f.txt}` : f.txt[0].toUpperCase() + f.txt.slice(1);
function renderTeam() {
  for (const li of lijstEl.children) { const id = li.dataset.id, open = data.taken.filter(t => t.wie === id && t.status === 'open' && !t.auto), l = data.feed.find(f => f.wie === id && eigen(f));
    li.querySelector('.av').style.setProperty('--st', ST(P && P.byId(id)));
    li.querySelector('.nu').textContent = l ? `${geleden(l.t)} · ${kort(l)}` : open.length ? 'Taak: ' + open[0].txt : 'Geen open taken';
    const tel = li.querySelector('.tel'); tel.hidden = !open.length; tel.textContent = open.length; tel.title = open.length + ' open'; }
  const open = data.taken.filter(t => t.status === 'open' && !t.auto).length;
  $('#teltop').textContent = geladen ? `${open} open ${open === 1 ? 'taak' : 'taken'}` + (data.ongelezen ? ` · ${data.ongelezen} nieuw voor jou` : '') : '';
  $('#telwerk').textContent = P ? `${P.team.filter(a => a.state === 'work').length} aan het werk` : '';
}
function kies(id, uit3d) {
  const r = byId[id]; if (!r) return;
  if (!r.agent) { if (K) K.focus(P.byId(id)); return; }
  sel = sel === id && !uit3d ? null : id;
  for (const li of lijstEl.children) { const on = li.dataset.id === sel, u = li.querySelector('.uit'); li.classList.toggle('on', on); li.querySelector('.rij').setAttribute('aria-expanded', on); u.hidden = !on; if (on) u.appendChild(kaart); }
  kaart.hidden = !sel; zetFab(); if (!sel) return;
  renderKaart(true);
  if (K && !uit3d) K.focus(P.byId(sel));
  if (uit3d) { toon('team'); lijstEl.querySelector(`[data-id="${sel}"]`).scrollIntoView({ block: 'nearest' }); }
}
lijstEl.addEventListener('click', e => { const b = e.target.closest('.rij'); if (b) kies(b.parentElement.dataset.id); });
$('#overig').addEventListener('click', e => { const b = e.target.closest('button'); if (b) kies(b.dataset.id); });

const taakLi = t => { const r = byId[t.wie] || { color: '#888' };
  return `<li style="--c:${r.color}"><i></i><span class="tx">${esc(t.txt)}${t.auto ? '<em class="live">live</em>' : ''}${wacht.has(t.id) ? '<em class="live onderweg">onderweg</em>' : ''}${t.door && t.door !== 'start' && !t.auto ? `<small>van ${esc(t.door)} · ${geleden(t.t)}</small>` : ''}</span><span class="acties">${t.auto ? '' : t.status === 'klaar' ? `<button type="button" data-terug="${esc(t.id)}">Terug</button><button type="button" data-weg="${esc(t.id)}" aria-label="Taak verwijderen">×</button>` : `<button type="button" data-klaar="${esc(t.id)}">Klaar</button><button type="button" data-weg="${esc(t.id)}" aria-label="Taak verwijderen">×</button>`}</span></li>`; };
const feedLi = f => { const r = byId[f.wie], mij = voorMij(f);
  return `<li class="s-${f.soort}${mij ? ' mij' : ''}"><time>${uur(f.t)}</time><div><i class="dot" style="background:${r ? r.color : 'var(--dim)'}"></i><b>${esc(naam(f.wie))}</b>${f.soort === 'bericht' ? ` <span class="aan">aan ${esc(f.aan === ikben() ? 'jou' : naam(f.aan))}</span>` : ''}${mij && f.t > data.gelezen ? '<em class="nw">nieuw</em>' : ''}<p>${esc(f.txt)}</p></div></li>`; };
const feedHTML = l => { let dag = '', h = ''; for (const f of l) { const d = dagKop(f.t); if (d !== dag) { dag = d; h += `<li class="dag">${d}</li>`; } h += feedLi(f); } return h; };
const straks = t => { const d = new Date(t * 1000), n = new Date(); return (zelfdeDag(d, n) ? 'vandaag' : zelfdeDag(d, new Date(n.getTime() + 864e5)) ? 'morgen' : ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'][d.getDay()]) + ' om ' + uur(t); };
const rondeTekst = id => (data.volgende?.[id] ? `${naam(id)} leest nieuwe taken bij de volgende ronde: ${straks(data.volgende[id])}.` : data.laatst[id] ? `${naam(id)} leest nieuwe taken aan het begin van de volgende ronde.` : `${naam(id)} heeft nog geen eigen ronde gedraaid. Een taak blijft op het bord staan tot die er is.`) + (data.laatst[id] ? ` Laatst zelf actief: ${geleden(data.laatst[id])}.` : '');
function renderKaart(nieuw) {
  if (!sel) return; const r = byId[sel], a = P && P.byId(sel);
  $('#knu').hidden = !a; if (a) { $('#knu').style.setProperty('--st', ST(a)); $('#kstat').textContent = P.status(a); }
  const mijn = data.taken.filter(t => t.wie === sel && t.status === 'open');
  $('#ktaken').innerHTML = mijn.length ? mijn.map(taakLi).join('') : '<li class="leeg">Geen open taken.</li>';
  if (nieuw) { const sk = SKILLS[sel] || []; $('#kskills').innerHTML = sk.length ? '<b>Skills en hulpmiddelen</b>' + sk.map(x => x.startsWith('t:') ? `<span class="t">${esc(x.slice(2))}</span>` : `<span>${esc(x)}</span>`).join('') : ''; }
  if (nieuw) { $('#taak').value = ''; $('#taak').placeholder = `Nieuwe taak voor ${r.name}…`; $('#snel').innerHTML = (SNEL[sel] || []).map(q => `<button type="button">${esc(q)}</button>`).join(''); $('#kmeer').hidden = sel !== 'hunter'; }
  if (nieuw || document.activeElement !== $('#brief')) $('#brief').value = data.briefs?.[sel] ?? BRIEF[sel] ?? '';
  $('#kronde').textContent = geladen ? rondeTekst(sel) : '';
  const l = data.feed.filter(f => (f.wie === sel && eigen(f)) || f.aan === sel).slice(0, 4);
  $('#klaatst').innerHTML = l.length ? feedHTML(l) : `<li class="leeg" style="display:block">${esc(r.name)} heeft nog niets gemeld.</li>`;
}
$('#kzie').onclick = () => { if (K && sel) { K.focus(P.byId(sel)); if (smal.matches) scrollTo({ top: 0, behavior: 'smooth' }); } };
$('#kalles').onclick = () => { $('#fwie').value = sel; zetFilter('alles'); toon('activiteit'); };
let briefT; $('#brief').addEventListener('input', () => { clearTimeout(briefT); const id = sel, txt = $('#brief').value; briefT = setTimeout(() => api({ actie: 'brief', wie: id, txt }).catch(() => meld('De rolomschrijving is niet bewaard.', true)), 900); });

// ---------- taken geven en afvinken ----------
async function geef(id, txt) {
  txt = txt.trim(); const r = byId[id]; if (!txt || !r?.agent) return false;
  try { const voor = new Set(data.taken.map(t => t.id)); await api({ actie: 'nieuw', wie: id, txt });
    const nieuw = data.taken.find(t => !voor.has(t.id) && t.wie === id);
    if (P && nieuw && !K.paused) { const klaar = () => { if (wacht.delete(nieuw.id)) { zetTaken(); render(); } };
      wacht.add(nieuw.id); zetTaken(); render(); P.deliver(id, txt, klaar); setTimeout(klaar, 30000); }
    meld(data.volgende?.[id] ? `Staat bij ${r.name}. ${r.name} leest het ${straks(data.volgende[id])}.` : data.laatst[id] ? `Staat bij ${r.name}. ${r.name} leest het aan het begin van de volgende ronde.` : `Staat bij ${r.name} op het bord. ${r.name} heeft nog geen eigen ronde gedraaid.`);
    return true;
  } catch (e) { meld('Opslaan lukte niet. Probeer het nog eens.', true); return false; }
}
$('#geef').addEventListener('submit', async e => { e.preventDefault(); const i = $('#taak'); if (await geef(sel, i.value)) i.value = ''; });
$('#snel').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { $('#taak').value = b.textContent; $('#taak').focus(); } });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-klaar],[data-weg],[data-terug]');
  if (b) { if (b.dataset.weg && !zeker(b)) return; const id = b.dataset.klaar || b.dataset.weg || b.dataset.terug;
    api({ actie: b.dataset.klaar ? 'klaar' : b.dataset.weg ? 'weg' : 'terug', id }).catch(() => meld('Dat lukte niet. Probeer het nog eens.', true)); return; }
  const g = e.target.closest('[data-geef]'); if (g) openGeef(g.dataset.geef || sel);
  const k = e.target.closest('[data-kies]'); if (k) { toon('team'); if (sel !== k.dataset.kies) kies(k.dataset.kies); lijstEl.querySelector(`[data-id="${k.dataset.kies}"]`).scrollIntoView({ block: 'nearest' }); }
});
const geefdlg = $('#geefdlg');
function renderGeef() { $('#gwie').innerHTML = team.map(r => `<button type="button" data-id="${r.id}" class="${gsel === r.id ? 'on' : ''}" style="--c:${r.color}" aria-pressed="${gsel === r.id}">${av(r, 'kl')}<span>${esc(r.name)}</span></button>`).join('');
  $('#gsnel').innerHTML = (SNEL[gsel] || []).map(q => `<button type="button">${esc(q)}</button>`).join(''); $('#gtxt').placeholder = `Wat moet ${naam(gsel)} doen?`; $('#ghint').textContent = geladen ? rondeTekst(gsel) : ''; }
function openGeef(id) { if (byId[id]?.agent) gsel = id; renderGeef(); geefdlg.showModal(); const on = $('#gwie .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); $('#gtxt').focus(); }
$('#gwie').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { gsel = b.dataset.id; renderGeef(); } });
$('#gsnel').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { $('#gtxt').value = b.textContent; $('#gtxt').focus(); } });
$('#gdicht').onclick = () => geefdlg.close();
$('#geefform').addEventListener('submit', async e => { e.preventDefault(); const k = $('#gknop'); k.disabled = true; const ok = await geef(gsel, $('#gtxt').value); k.disabled = false; if (ok) { $('#gtxt').value = ''; geefdlg.close(); } });

function renderTaken() {
  const open = data.taken.filter(t => t.status === 'open'), klaar = data.taken.filter(t => t.status === 'klaar');
  $('#topen').innerHTML = open.length ? team.filter(r => open.some(t => t.wie === r.id)).map(r => `<li style="margin-bottom:14px"><button type="button" class="rij" data-kies="${r.id}" style="min-height:48px;padding:4px 2px">${av(r, 'kl')}<span class="wn"><b>${esc(r.name)}</b><small>${esc(r.role)}</small></span></button><ul class="lijst">${open.filter(t => t.wie === r.id).map(taakLi).join('')}</ul></li>`).join('') : '<li class="leeg">Geen open taken. Iedereen is vrij.</li>';
  $('#tklaartel').textContent = klaar.length;
  $('#tklaar').innerHTML = klaar.slice(-20).reverse().map(t => taakLi(t).replace('<span class="tx">', `<span class="tx"><b>${esc(naam(t.wie))}</b> `)).join('');
}

// ---------- activiteit en berichten ----------
$('#baan').innerHTML = '<option value="team">Aan het team</option>' + team.map(r => `<option value="${r.id}">Aan ${esc(r.name)}</option>`).join('');
$('#fwie').innerHTML = '<option value="">Iedereen</option>' + team.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('');
function zetFilter(f) { filter = f; $$('#filters button').forEach(b => b.classList.toggle('on', b.dataset.f === f)); renderFeed(); }
$('#filters').addEventListener('click', e => { const b = e.target.closest('button'); if (b) zetFilter(b.dataset.f); });
$('#fwie').onchange = renderFeed;
$('#baan').onchange = () => { $('#btxt').placeholder = `Bericht aan ${naam($('#baan').value)}…`; };
function renderFeed() {
  const w = $('#fwie').value;
  const l = data.feed.filter(f => (filter === 'alles' || (filter === 'mij' ? voorMij(f) : f.soort === filter)) && (!w || f.wie === w || f.aan === w));
  $('#feed').innerHTML = l.length ? feedHTML(l) : `<li class="leeg" style="display:block">${filter === 'mij' ? 'Geen berichten voor jou.' : geladen ? 'Hier is nog niets te zien.' : 'Laden…'}</li>`;
  const p = $('#pnieuw'); p.hidden = !data.ongelezen; p.textContent = data.ongelezen;
}
$('#stuur').addEventListener('submit', async e => { e.preventDefault(); const i = $('#btxt'), txt = i.value.trim(), aan = $('#baan').value; if (!txt) return;
  try { await api({ actie: 'bericht', aan, txt }); i.value = ''; meld(`Verstuurd aan ${naam(aan)}.`); } catch (err) { meld('Versturen lukte niet. Probeer het nog eens.', true); } });

// ---------- concepten ----------
function renderConcepten() {
  const c = data.concepten || [], KT = data.keten || {}, wachtN = c.filter(x => x.fase === 'mailklaar').length;
  $('#cstappen').innerHTML = Object.keys(KT).filter(f => f !== 'afgekeurd').map(f => { const n = c.filter(x => x.fase === f).length; return `<li class="${n ? 'heeft' : ''}${f === 'mailklaar' && n ? ' jij' : ''}"><b>${n}</b><span>${esc(f === 'mailklaar' ? 'Wacht op jou' : KT[f][0])}</span></li>`; }).join('');
  const kaartje = x => { const k = KT[x.fase] || [x.fase, ''], jij = x.fase === 'mailklaar', link = /^https:\/\/wenvwebsites\.nl\/concept\/[a-z0-9-]+\/?$/.test(x.link) ? x.link : '';
    return `<li class="con${jij ? ' jij' : ''}"><div><b>${esc(x.bedrijf)}</b><small>${esc(x.plaats)}${x.plaats ? ' · ' : ''}${geleden(x.sinds)}${x.terug ? ` · ${x.terug}× terug naar ontwerp` : ''}</small><span class="fase">${esc(k[0])}${k[1] ? ` · aan zet: ${jij ? 'jij' : esc(naam(k[1]))}` : ''}</span>${jij ? '<small style="margin-top:6px">De mail staat als concept in Gmail. Jij beoordeelt en verstuurt.</small>' : ''}</div><div class="cacties">${link ? `<a class="knop klein" href="${esc(link)}" target="_blank" rel="noopener">Bekijk concept</a>` : ''}<a class="knop klein ghost" href="./?p=prospects#${esc(x.id)}">Naar het bedrijf</a></div></li>`; };
  const groep = (kop, l) => l.length ? `<h2>${kop} <span>${l.length}</span></h2><ul>${l.map(kaartje).join('')}</ul>` : '';
  $('#clijst').innerHTML = c.length ? groep('Wacht op jou', c.filter(x => x.fase === 'mailklaar')) + groep('Onderweg', c.filter(x => !['mailklaar', 'verstuurd', 'afgekeurd'].includes(x.fase))) + groep('Afgerond, laatste 14 dagen', c.filter(x => x.fase === 'verstuurd' || x.fase === 'afgekeurd'))
    : `<p class="leeg">${geladen ? 'Er zit nog geen bedrijf in de keten. Zodra Hunter er een kiest, zie je hier bij wie het ligt.' : 'Laden…'}</p>`;
  const p = $('#pwacht'); p.hidden = !wachtN; p.textContent = wachtN;
}

// ---------- kosten ----------
$('#kdatum').value = (() => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); })();
$('#kdatum').max = $('#kdatum').value;
let soortenKlaar = false, doorGezet = false;
function renderKosten() {
  const ko = data.kosten; if (!ko) return;
  if (!soortenKlaar && Object.keys(ko.soorten).length) { $('#ksoort').innerHTML = Object.entries(ko.soorten).map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join(''); soortenKlaar = true; }
  if (!doorGezet && ko.ikben) { const i = $(`#kform [name=door][value=${ko.ikben}]`); if (i) i.checked = true; doorGezet = true; }
  $('#ksaldo').textContent = geladen ? ko.zin : '…'; $('#kvr1').hidden = !ko.saldo || !$('#kvr2').hidden; if (!ko.saldo) $('#kvr2').hidden = true;
  const nu = new Date(), ym = d => d.getFullYear() + '-' + p2(d.getMonth() + 1);
  const pf = { maand: ym(nu), vorige: ym(new Date(nu.getFullYear(), nu.getMonth() - 1, 1)), jaar: String(nu.getFullYear()), alles: '' }[periode];
  const items = ko.items.filter(i => i.datum.startsWith(pf)).sort((a, b) => b.datum.localeCompare(a.datum) || b.t - a.t);
  const per = { andy: 0, alex: 0 }, soort = {}; let tot = 0;
  for (const i of items) { tot += i.bedrag; per[i.door] = (per[i.door] || 0) + i.bedrag; soort[i.soort] = (soort[i.soort] || 0) + i.bedrag; }
  $('#ktot').textContent = eur(tot); $('#kper').textContent = items.length ? `Andy betaalde ${eur(per.andy)} · Alex betaalde ${eur(per.alex)}` : '';
  const max = Math.max(1, ...Object.values(soort));
  $('#ksoorten').innerHTML = Object.entries(soort).sort((a, b) => b[1] - a[1]).map(([s, b]) => `<li><i style="width:${Math.round(b / max * 100)}%"></i><span>${esc(ko.soorten[s] || s)}</span><b>${eur(b)}</b></li>`).join('');
  const dm = d => d.slice(8) + '-' + d.slice(5, 7);
  const vr = ko.verrekend.filter(v => { const d = new Date(v.t * 1000); return (pf.length === 7 ? ym(d) : String(d.getFullYear())).startsWith(pf); }).map(v => ({ t: v.t, h: `<li><time>${p2(new Date(v.t * 1000).getDate())}-${p2(new Date(v.t * 1000).getMonth() + 1)}</time><div><b>Verrekend</b><small>${esc(naam(v.van))} betaalde ${esc(naam(v.naar))}</small></div><span class="bd">${eur(v.bedrag)}</span><button type="button" data-kweg="${esc(v.id)}" aria-label="Verrekening verwijderen">×</button></li>` }));
  $('#kitems').innerHTML = (items.length || vr.length) ? vr.map(v => v.h).join('') + items.map(i => `<li><time>${dm(i.datum)}</time><div><b>${esc(i.oms)}</b><small>${esc(ko.soorten[i.soort] || i.soort)} · ${esc(naam(i.door))} betaalde · ${i.voor === 'samen' ? '50/50' : 'alleen voor ' + esc(naam(i.voor))}</small></div><span class="bd">${eur(i.bedrag)}</span><button type="button" data-kweg="${esc(i.id)}" aria-label="Post verwijderen">×</button></li>`).join('')
    : `<li class="leeg" style="display:block;border:0">${geladen ? 'Nog niets genoteerd in deze periode.' : 'Laden…'}</li>`;
}
$('#kperiode').onchange = e => { periode = e.target.value; renderKosten(); };
$('#kform').addEventListener('submit', async e => { e.preventDefault(); const f = e.target, b = f.querySelector('button.knop'); b.disabled = true;
  try { await api({ actie: 'kost_nieuw', oms: $('#koms').value, bedrag: $('#kbedrag').value, datum: $('#kdatum').value, soort: $('#ksoort').value, door: f.door.value, voor: f.voor.value });
    $('#koms').value = ''; $('#kbedrag').value = ''; meld('Genoteerd. ' + data.kosten.zin + '.'); }
  catch (err) { meld('Dat lukte niet. Vul een omschrijving en een bedrag in, bijvoorbeeld 12,50.', true); }
  b.disabled = false; });
$('#kitems').addEventListener('click', e => { const b = e.target.closest('[data-kweg]'); if (!b || !zeker(b)) return; api({ actie: 'kost_weg', id: b.dataset.kweg }).then(() => meld('Weggehaald.')).catch(() => meld('Dat lukte niet. Probeer het nog eens.', true)); });
$('#kverreken').onclick = () => { $('#kvrvraag').textContent = `${data.kosten.zin.replace(' schuldig', '')}. Is dat overgemaakt?`; $('#kvr1').hidden = true; $('#kvr2').hidden = false; };
$('#kvrnee').onclick = () => { $('#kvr2').hidden = true; $('#kvr1').hidden = false; };
$('#kvrja').onclick = () => { $('#kvr2').hidden = true; api({ actie: 'kost_verreken' }).then(() => meld('Verrekend. Jullie staan quitte.')).catch(() => meld('Dat lukte niet. Probeer het nog eens.', true)); };

// ---------- tabbladen ----------
const TABS = ['team', 'taken', 'activiteit', 'concepten', 'kosten'];
// De knop 'Taak geven' staat alleen in beeld waar hij niets afdekt wat je net wilt gebruiken.
function zetFab() { $('.fab').hidden = tab === 'kosten' || tab === 'concepten' || (tab === 'team' && !!sel); }
let gelezenT;
function toon(t, stil) {
  if (!TABS.includes(t)) t = 'team'; tab = t;
  $$('.tabs button').forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on && smal.matches) b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); });
  $$('.pan').forEach(p => { p.hidden = p.dataset.p !== t; });
  if (!stil) try { history.replaceState(null, '', '#' + t); } catch (e) {}
  clearTimeout(gelezenT); zetFab();
  if (t === 'activiteit' && data.ongelezen) gelezenT = setTimeout(() => { if (tab === 'activiteit' && !document.hidden) { const tot = data.gelezen; api({ actie: 'gelezen' }).then(() => { data.gelezen = tot; renderFeed(); }).catch(() => {}); } }, 2500);
}
$('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) toon(b.dataset.tab); });
addEventListener('hashchange', () => toon(location.hash.slice(1), true));

// ---------- het 3D-kantoor ----------
const stage = $('#stage');
function zetSchermen() { if (!K) return; const c = data.cijfers || {}, h = data.hunter?.vandaag || {}, open = data.taken.filter(t => t.status === 'open');
  K.setBoard('Projectbord · open taken', open.map(t => ({ who: naam(t.wie), txt: t.txt, color: byId[t.wie]?.color || '#888' })));
  if (geladen) K.setKpis({ tiles: [{ label: 'Open taken', value: String(open.filter(t => !t.auto).length), c: '#e3cfa9' }, { label: 'Gevonden vandaag', value: String(h.gevonden ?? 0), c: '#ffbe0b' }, { label: 'Gemaild vandaag', value: String(h.gemaild ?? 0), c: '#86a9ff' }, { label: 'Op de bellijst', value: String(c.bellen ?? 0), c: '#62d38f' }, { label: 'Bezoekers 7 d', value: String(c.bezoekers7 ?? 0), c: '#6fd3b0' }, { label: 'Kosten deze maand', value: eur(data.kosten?.maand || 0).replace(/,\d\d$/, ''), c: '#f28fb0' }], note: data.kosten?.zin || '' }); }
let bezig3d = false, mislukt3d = false;
function fout3d() { bezig3d = false; mislukt3d = true; const l = $('#laden'); if (l) l.textContent = 'Het 3D-kantoor laadt hier niet. Taken, berichten en kosten werken gewoon.'; }
function start3d() {
  if (K || bezig3d || mislukt3d || (smal.matches && root.classList.contains('zonder'))) return; bezig3d = true;
  const klaar = () => { try {
      K = WVKantoor.start({ mode: 'portal', stage, tags: $('#tags'), onSelect: a => kies(a.id, true),
        onWeather: w => { $('#chip').textContent = w.preview ? 'Voorbeeld: ' + w.preview : w.label; }, onView: v => { $('#binnen').hidden = v === 'walk'; } });
      P = K.P; bezig3d = false; $('#laden')?.remove(); zetTaken(); render();
      if ('IntersectionObserver' in window) new IntersectionObserver(es => K.pause(!es[0].isIntersecting)).observe(stage);
    } catch (e) { console.error(e); fout3d(); } };
  if (window.WVKantoor) return void setTimeout(klaar, 30);
  const s = document.createElement('script'); s.src = '../kantoor/kantoor.js?v=' + V; s.onload = () => setTimeout(klaar, 30); s.onerror = fout3d; document.head.appendChild(s);
}
const kk = $('#kantoorknop');
const zetKantoor = uit => { root.classList.toggle('zonder', uit); kk.setAttribute('aria-pressed', !uit); try { localStorage.setItem('wv-kantoor-uit', uit ? '1' : '0'); } catch (e) {} if (K) K.pause(uit); if (!uit) { start3d(); dispatchEvent(new Event('resize')); } };
kk.setAttribute('aria-pressed', !root.classList.contains('zonder'));
kk.onclick = () => zetKantoor(!root.classList.contains('zonder'));
$('#groot').onclick = e => { const g = root.classList.toggle('groot'); e.currentTarget.textContent = g ? 'Kleiner' : 'Groter'; e.currentTarget.setAttribute('aria-pressed', g); dispatchEvent(new Event('resize')); if (g) scrollTo({ top: 0 }); };
$('#binnen').onclick = () => K && K.enterWalk(); $('#overzicht').onclick = () => K && K.resetView();
$('#weer').onchange = e => K && K.setWeather(e.target.value); $('#tijd').onchange = e => K && K.setTime(e.target.value);
document.addEventListener('click', e => { const m = $('.st-menu'); if (m.open && !m.contains(e.target)) m.open = false; });
// overleg en lunch in het kantoor
const meetdlg = $('#meetdlg');
function renderMeet() { const wie = ROSTER.filter(r => r.agent || r.dir);
  $('#mkies').innerHTML = wie.map(r => `<button type="button" data-id="${r.id}" class="${mSel.has(r.id) ? 'on' : ''}" style="--c:${r.color}" aria-pressed="${mSel.has(r.id)}">${av(r, 'kl')}<span>${esc(r.name)}</span></button>`).join('');
  $('#mknop').textContent = P?.meeting ? 'Overleg afronden' : 'Start overleg'; $('#mknop').disabled = !P || (!P.meeting && !mSel.size); $('#mlunch').textContent = P?.lunch ? 'Lunch afronden' : 'Samen lunchen'; $('#mborrel').textContent = P?.borrel ? 'Borrel afronden' : 'Borrel met karaoke'; }
$('#mopen').onclick = () => { $('.st-menu').open = false; renderMeet(); meetdlg.showModal(); };
$('#mkies').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || P?.meeting) return; mSel.has(b.dataset.id) ? mSel.delete(b.dataset.id) : mSel.add(b.dataset.id); renderMeet(); });
$('#malle').onclick = () => { const wie = ROSTER.filter(r => r.agent || r.dir); if (mSel.size === wie.length) mSel.clear(); else wie.forEach(r => mSel.add(r.id)); renderMeet(); };
$('#mdicht').onclick = () => meetdlg.close();
$('#mknop').onclick = () => { if (!P) return; if (P.meeting) P.endMeeting(); else if (P.startMeeting([...mSel], $('#mtopic').value.trim() || undefined) === false) return meld('Dat kan nu niet: er loopt al een overleg of de lunch.', true); meetdlg.close(); renderMeet(); if (smal.matches) scrollTo({ top: 0, behavior: 'smooth' }); };
$('#mlunch').onclick = () => { if (!P) return; P.lunch ? P.endLunch() : P.startLunch(); $('.st-menu').open = false; renderMeet(); };
$('#mborrel').onclick = () => { if (!P || !P.startBorrel) return; if (P.borrel) P.endBorrel(); else if (P.startBorrel() === false) return meld('Dat kan nu niet: de lunch loopt nog.', true); $('.st-menu').open = false; renderMeet(); };
$('#mvuur').onclick = () => { if (!K || !K.fireworks) return; $('.st-menu').open = false; K.fireworks(40); };
$('#mrec').onclick = () => { if (!P || !P.record) return; if (P.record() === false) return meld('Er is nu niemand vrij voor een interview, of er loopt al iets in de studio.', true); $('.st-menu').open = false; meld('Interview in de studio gestart.'); };

// ---------- alles samen ----------
function render() { renderTeam(); renderKaart(); renderTaken(); renderFeed(); renderConcepten(); renderKosten(); zetSchermen();
  const n = (data.ongelezen || 0) + (data.concepten || []).filter(x => x.fase === 'mailklaar').length, nt = $('#navteam'); let t = nt.querySelector('.tel');
  if (n) { if (!t) { t = document.createElement('span'); t.className = 'tel'; nt.appendChild(t); } t.textContent = n; } else if (t) t.remove(); }
setInterval(() => { const d = new Date(); $('#klok').textContent = p2(d.getHours()) + ':' + p2(d.getMinutes()); if (!P || K.paused || document.hidden) return;
  for (const li of lijstEl.children) li.querySelector('.av').style.setProperty('--st', ST(P.byId(li.dataset.id)));
  $('#telwerk').textContent = `${P.team.filter(a => a.state === 'work').length} aan het werk`;
  if (sel) { const a = P.byId(sel); $('#kstat').textContent = P.status(a); $('#knu').style.setProperty('--st', ST(a)); } }, 1000);
toon(location.hash.slice(1), true); render();
if (!smal.matches) kies('hunter');
laad(); setInterval(laad, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) laad(); });
requestAnimationFrame(() => setTimeout(start3d, 80));
smal.addEventListener('change', start3d);
})();
</script>
</body>
</html>
