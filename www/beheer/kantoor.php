<?php
// Live kantoor in het portaal: het 3D-kantoor met de echte taken van het AI-team.
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/lib.php';
wv_start_sessie();
if (!wv_gebruiker()) { header('Location: ./'); exit; }
$nonce = base64_encode(random_bytes(16));
header('Content-Type: text/html; charset=utf-8');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-$nonce'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://api.open-meteo.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
$v = @filemtime(__DIR__ . '/../kantoor/kantoor.js') ?: 1;
?><!doctype html>
<html lang="nl" data-thema="donker">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow">
<title>Live kantoor · W&amp;V Beheer</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&display=swap">
<link rel="stylesheet" href="../kantoor/kantoor.css?v=<?= $v ?>">
<link rel="apple-touch-icon" href="icoon.png">
<style>
:root{--bg:#0c0c0e;--s1:#151518;--s2:#1c1c20;--s3:#26262b;--line:#2a2a30;--ink:#f3f1ec;--mute:#9b978f;--dim:#6c6963;--acc:#e3cfa9;--ok:#62d38f;--fout:#f28d78;color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 -apple-system,BlinkMacSystemFont,"Inter","Segoe UI",Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;overflow:hidden}
button,select,input,textarea{font:inherit;color:inherit}
button{cursor:pointer}
:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.kop{display:flex;align-items:center;gap:12px 18px;padding:10px max(16px,env(safe-area-inset-left)) 10px 16px;border-bottom:1px solid var(--line);background:var(--s1);flex-wrap:wrap}
.kop a.terug{display:inline-flex;align-items:center;gap:8px;color:var(--mute);text-decoration:none;font-size:14px;min-height:40px}
.kop a.terug:hover{color:var(--ink)}
.kop h1{margin:0;font:400 22px/1 Jost,sans-serif;letter-spacing:.02em}
.kop h1 small{display:block;font:400 12px/1.4 -apple-system,sans-serif;color:var(--mute);letter-spacing:0;margin-top:3px}
.kop .sp{flex:1}
.klok{font:300 26px/1 Jost,sans-serif;font-variant-numeric:tabular-nums}
.ctl{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.ctl select,.ctl button{min-height:40px;border-radius:10px;border:1px solid var(--line);background:var(--s2);padding:0 12px;font-size:14px}
.ctl button.pri{background:var(--acc);color:#17140e;border-color:var(--acc);font-weight:600}
main{display:grid;grid-template-columns:minmax(0,1fr) 380px;height:calc(100% - 62px)}
#stage{height:100%}
aside{border-left:1px solid var(--line);background:var(--s1);overflow-y:auto;padding:16px 16px 40px}
h2{font:500 12px/1 -apple-system,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);margin:24px 0 10px;display:flex;justify-content:space-between;align-items:center}
h2:first-child{margin-top:4px}
h2 span{letter-spacing:0;text-transform:none;font-weight:400}
.geef{display:grid;gap:8px}
.geef select,.geef input,.geef textarea{width:100%;border:1px solid var(--line);background:var(--s2);border-radius:10px;padding:10px 12px}
.geef textarea{resize:vertical;font-size:14px;line-height:1.45}
.rij{display:flex;gap:8px}.rij input{flex:1}
.knop{min-height:42px;padding:0 16px;border-radius:10px;border:0;background:var(--acc);color:#17140e;font-weight:600}
.knop.ghost{background:transparent;color:var(--ink);border:1px solid var(--line);font-weight:500}
.wie{display:flex;align-items:center;gap:10px}.av{width:32px;height:32px;border-radius:50%;background:var(--c);display:grid;place-items:center;color:#fff;font-weight:700;flex:none}
.lbl{font-size:12px;color:var(--mute)}
.snel{display:flex;flex-wrap:wrap;gap:6px}
.snel button{border:1px solid var(--line);background:var(--s2);border-radius:999px;padding:6px 11px;font-size:13px;text-align:left}
.lijst{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.lijst li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;background:var(--s2);border:1px solid var(--line);border-radius:12px;padding:8px 8px 8px 12px;font-size:14px}
.lijst li i{width:9px;height:9px;border-radius:50%;background:var(--c)}
.lijst li b{color:var(--c);font-weight:600;margin-right:4px}
.lijst li .acties{display:flex;gap:4px}
.lijst button{min-height:32px;border-radius:8px;border:1px solid var(--line);background:var(--s1);padding:0 10px;font-size:12px}
.live{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#2bd46a;border:1px solid #2bd46a55;border-radius:6px;padding:1px 6px;margin-left:6px}
.leeg{color:var(--mute);font-size:14px}
details summary{cursor:pointer;color:var(--mute);font-size:14px;min-height:32px;display:flex;align-items:center}
.feed{list-style:none;margin:0;padding:0;display:grid;gap:8px;font-size:13.5px}
.feed li{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px}
.feed time{color:var(--mute);font-variant-numeric:tabular-nums}
.feed b{font-weight:600}
.cijfers{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.cijfers div{background:var(--s2);border:1px solid var(--line);border-radius:12px;padding:10px;text-align:left}
.cijfers b{display:block;font:300 24px/1 Jost,sans-serif}
.cijfers span{font-size:11px;color:var(--mute)}
.team{display:grid;gap:6px}
.team button{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 10px;align-items:center;text-align:left;padding:8px 10px;border-radius:12px;border:1px solid var(--line);background:var(--s2)}
.team button.on{border-color:var(--acc)}
.team b{font-weight:600;font-size:14px}.team small{color:var(--mute);font-size:12.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chips button{border:1px solid var(--line);background:var(--s2);border-radius:999px;padding:6px 12px;font-size:13px}
.chips button.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 22%,var(--s2))}
.melding{font-size:13px;color:var(--mute);margin:8px 0 0}
.chipgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.chipgrid button{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:12px;border:1px solid var(--line);background:var(--s2);text-align:left;min-height:44px}
.chipgrid button.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 16%,var(--s2))}
.chipgrid .av{width:26px;height:26px;font-size:12px;position:relative}
.chipgrid .av::after{content:"";position:absolute;right:-2px;bottom:-2px;width:9px;height:9px;border-radius:50%;background:var(--st,#8a93a0);border:2px solid var(--s2)}
.chipgrid b{font-size:13px;font-weight:600;display:block;line-height:1.2}.chipgrid small{font-size:11px;color:var(--mute);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kaart{margin-top:14px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 14%,var(--s2)),var(--s2) 60%);padding:14px}
.kaart .kop2{display:flex;gap:12px;align-items:center}.kaart .av{width:48px;height:48px;font-size:20px}
.kaart h3{margin:0;font:500 20px/1.1 Jost,sans-serif}.kaart .rol{font-size:12.5px;color:var(--mute)}
.nu{margin:12px 0 10px;padding:10px 12px;border-radius:12px;background:var(--s1);border:1px solid var(--line);font-size:14px;display:flex;gap:8px;align-items:flex-start}
.nu i{width:9px;height:9px;border-radius:50%;margin-top:6px;flex:none;background:var(--st,#8a93a0)}
.kaart .lijst li{background:var(--s1)}
.kaart .rij{margin-top:10px}
.kaart .knoppen2{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
.tabs{display:flex;gap:4px;background:var(--s2);border:1px solid var(--line);border-radius:12px;padding:3px;margin-top:22px}
.tabs button{flex:1;min-height:36px;border:0;border-radius:9px;background:transparent;color:var(--mute);font-size:13px;font-weight:500}
.tabs button.on{background:var(--s3);color:var(--ink)}
.paneel2{margin-top:12px}.paneel2[hidden]{display:none}
@media (max-width:980px){body{overflow:auto}main{grid-template-columns:1fr;height:auto}#stage{height:62vh;min-height:380px}aside{border-left:0;border-top:1px solid var(--line)}.kop h1 small{display:none}}
</style>
</head>
<body>
<header class="kop">
  <a class="terug" href="./">← Beheer</a>
  <h1>Live kantoor<small>Het AI-team van W&amp;V Websites, nu. Sleep om te draaien, knijp of scroll om te zoomen, tik een naam om te volgen.</small></h1>
  <span class="sp"></span>
  <span class="klok" id="klok">--:--</span>
  <div class="ctl">
    <button class="pri" id="binnen" type="button">Binnenstappen</button>
    <button id="overzicht" type="button">Overzicht</button>
    <select id="weer" aria-label="Weer"><option value="live">Weer: live</option><option value="clear">Zon</option><option value="cloudy">Bewolkt</option><option value="drizzle">Motregen</option><option value="rain">Regen</option><option value="snow">Sneeuw</option><option value="fog">Mist</option></select>
    <select id="tijd" aria-label="Tijd van de dag"><option value="live">Licht: live</option><option value="day">Dag</option><option value="dusk">Schemer</option><option value="night">Nacht</option></select>
  </div>
</header>
<main>
  <div id="stage" class="ko-stage"><div class="ko-loading" id="laden">Het kantoor wordt ingericht…</div><div class="ko-tags" id="tags"></div><div class="ko-chip" id="chip"></div><div class="ko-hint">Sleep om rond te kijken · tik op de vloer om te lopen · WASD of pijltjes · Esc voor overzicht</div></div>
  <aside>
    <h2>Team <span id="teltop"></span></h2>
    <div class="chipgrid" id="chips"></div>
    <section class="kaart" id="kaart">
      <div class="kop2"><span class="av" id="kav"></span><div style="flex:1"><h3 id="knaam"></h3><div class="rol" id="krol"></div></div><button type="button" class="knop ghost" id="kzie" style="min-height:36px;padding:0 12px">Volg</button></div>
      <div class="nu" id="knu"><i></i><span id="kstat"></span></div>
      <h2 style="margin-top:6px">Taken <span id="ktel"></span></h2>
      <ul class="lijst" id="ktaken"></ul>
      <form id="geef" class="rij"><input id="taak" autocomplete="off" maxlength="300"><button class="knop">Geef</button></form>
      <div class="snel" id="snel" style="margin-top:8px"></div>
      <div class="knoppen2"><button type="button" class="knop ghost" id="overleg">Loop langs voor overleg</button></div>
      <details style="margin-top:10px"><summary>Rolomschrijving</summary><textarea id="brief" rows="4" style="width:100%;margin-top:6px;border:1px solid var(--line);background:var(--s1);border-radius:10px;padding:10px;font-size:14px"></textarea><div class="lbl">Wordt automatisch bewaard, voor iedereen.</div></details>
      <p class="melding" id="melding" role="status"></p>
    </section>
    <div class="tabs" role="tablist"><button class="on" data-tab="alle">Alle taken</button><button data-tab="hunter">Hunter live</button><button data-tab="overleg">Overleg</button><button data-tab="log">Activiteit</button></div>
    <div class="paneel2" data-p="alle"><ul class="lijst" id="open"></ul><details style="margin-top:8px"><summary>Klaar <span id="tel"></span></summary><ul class="lijst" id="klaar"></ul></details></div>
    <div class="paneel2" data-p="hunter" hidden><p class="lbl" id="hstat"></p><div class="cijfers" id="cijfers"></div><ul class="feed" id="hfeed" style="margin-top:10px"></ul></div>
    <div class="paneel2" data-p="overleg" hidden><div class="chips" id="mkies"></div><button type="button" class="knop ghost" id="mknop" style="width:100%;margin-top:8px">Start overleg</button></div>
    <div class="paneel2" data-p="log" hidden><ul class="feed" id="log"></ul></div>
  </aside>
</main>
<script src="../kantoor/kantoor.js?v=<?= $v ?>"></script>
<script nonce="<?= $nonce ?>">
(() => {
const CSRF = <?= json_encode($_SESSION['csrf']) ?>;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tijd = t => { const d = new Date(t * 1000), n = new Date(); const hm = String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); return d.toDateString() === n.toDateString() ? hm : d.getDate() + '-' + (d.getMonth()+1); };
const BRIEF = {
  noor: 'Projectleider en eindcontrole. Stap 4 van de concept-keten: keurt elk concept van Sanne goed of stuurt het met feedback terug (feiten, spelling, toon, foto’s, kleuren, links). Leidt elke vrijdag het teamoverleg en stelt Andy verbeteringen voor.',
  hunter: 'Sales en prospectie. Stap 1 en 5 van de concept-keten: zoekt elke werkdag bedrijven rond Vinkeveen (Andy) en Dongen (Alex), kiest de sterkste voor een concept en maakt daarna de mail met het goedgekeurde voorbeeld. Kort, vriendelijk, alleen gecontroleerde feiten.',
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
const SNEL = {
  noor: ['Eindcontrole van een concept', 'Projectplan voor een nieuwe klant', 'Status-update naar De Buurt Fietsenmaker'], hunter: ['10 prospects rond Vinkeveen', '10 prospects rond Dongen', 'Mail voor een eenmanszaak'],
  sanne: ['De Buurt Fietsenmaker in het portfolio', 'Startpagina Van Doorn Schreuder'], daan: ['Zakelijk/particulier startpagina bouwen', 'wenvwebsites.nl sneller maken'],
  sem: ['SSL en back-ups controleren', 'Windsor.ai koppelen'], lotte: ['Onboardingmail voor nieuwe klanten', 'Feedback vragen aan De Buurt Fietsenmaker'],
  mila: ['Google-bedrijfsprofiel bijwerken', 'Lokale SEO-teksten Vinkeveen en Dongen'], fenna: ['Instagram-posts voor volgende week', 'De Buurt Fietsenmaker als case posten'],
  iris: ['Google Ads-resultaten deze week', 'Ads- en SEO-dashboard'], bram: ['Factcheck: bestaat dit bedrijf nog?', 'wenvwebsites.nl testen op mobiel', 'Toegankelijkheidscheck'],
  bob: ['Back-ups controleren', 'Updates en beveiliging nalopen'], sophie: ['Kostenoverzicht van deze maand', 'Verdeling tussen Andy en Alex bijwerken']};

const K = WVKantoor.start({ mode: 'portal', stage: $('#stage'), tags: $('#tags'), onSelect: a => kies(a),
  onWeather: w => { $('#chip').textContent = w.preview ? 'Voorbeeld: ' + w.preview : w.label; },
  onView: v => { $('#binnen').hidden = v === 'walk'; } });
$('#laden').remove();
const P = K.P, team = P.team, people = P.people;
let data = { taken: [], briefs: {}, log: [], hunter: {}, cijfers: {} }, sel = team[1], wacht = new Set(), mSel = new Set();

function zetTaken() { const m = {}; for (const t of data.taken) if (t.status === 'open' && !wacht.has(t.id)) (m[t.wie] ||= []).push(t); P.setTasks(m); }
async function api(body) {
  const r = await fetch('kantoor-api.php', body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ csrf: CSRF, ...body }), credentials: 'same-origin' } : { credentials: 'same-origin' });
  if (r.status === 401) { location.href = './'; return; } if (!r.ok) throw new Error(r.status);
  data = await r.json(); zetTaken(); render(); }
const laad = () => api().catch(() => { $('#melding').textContent = 'Kon de taken niet ophalen. Ik probeer het zo weer.'; });

const ST = a => a.guard ? '#8a93a0' : a.state === 'work' ? '#2bd46a' : a.state === 'idle' ? '#8a93a0' : '#ffbe0b';
function kies(a) { sel = a; renderKaart(); renderChips(); K.focus(a); }
function renderChips() { const box = $('#chips'); if (box.children.length === P.all.length) { P.all.forEach((a, i) => { const b = box.children[i]; b.classList.toggle('on', sel === a); b.querySelector('.av').style.setProperty('--st', ST(a)); }); }
  else box.innerHTML = P.all.map(a => `<button data-id="${a.id}" class="${sel === a ? 'on' : ''}" style="--c:${a.color}"><span class="av" style="--st:${ST(a)}">${esc(a.name[0])}</span><span style="min-width:0"><b>${esc(a.name)}</b><small>${esc(a.role)}</small></span></button>`).join('');
  const w = team.filter(a => a.state === 'work').length; $('#teltop').textContent = `${w} aan het werk`; }
$('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) kies(P.byId(b.dataset.id)); });
function renderKaart() { const a = sel, agent = team.includes(a); $('#kaart').style.setProperty('--c', a.color); $('#kav').style.setProperty('--c', a.color); $('#kav').textContent = a.name[0]; $('#knaam').textContent = a.name; $('#krol').textContent = a.role + (agent ? ' · AI-collega' : '');
  $('#knu').style.setProperty('--st', ST(a)); $('#kstat').textContent = P.status(a);
  const mijn = data.taken.filter(t => t.wie === a.id && t.status === 'open'); $('#ktel').textContent = agent ? `${mijn.length} open` : '';
  $('#ktaken').innerHTML = !agent ? `<li class="leeg" style="display:block;background:none;border:0">${a.recep ? 'Ontvangt bezoek aan de balie. Krijgt geen taken.' : a.guard ? 'Bewaakt de ingang. Krijgt geen taken.' : 'Directeur: geeft de taken aan het team.'}</li>` : mijn.length ? mijn.map(t => `<li style="--c:${a.color}"><i></i><span>${esc(t.txt)}${t.auto ? '<span class="live">live</span>' : ''}${wacht.has(t.id) ? '<span class="live" style="color:#ffbe0b;border-color:#ffbe0b55">onderweg</span>' : ''}</span><span class="acties">${t.auto ? '' : `<button data-klaar="${esc(t.id)}">Klaar</button><button data-weg="${esc(t.id)}" aria-label="Verwijderen">×</button>`}</span></li>`).join('') : '<li class="leeg" style="display:block;background:none;border:0">Geen open taken. Geef hieronder iets te doen.</li>';
  $('#geef').hidden = !agent; $('#snel').hidden = !agent; $('#overleg').parentElement.hidden = !agent; $('#brief').closest('details').hidden = !agent;
  $('#taak').placeholder = `Nieuwe taak voor ${a.name}…`;
  if (document.activeElement !== $('#brief')) $('#brief').value = data.briefs?.[a.id] ?? BRIEF[a.id] ?? '';
  $('#snel').innerHTML = (SNEL[a.id] || []).map(q => `<button type="button">${esc(q)}</button>`).join(''); }
$('#kzie').onclick = () => K.focus(sel);
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('.paneel2').forEach(p => p.hidden = p.dataset.p !== b.dataset.tab); });
const renderGeef = renderKaart;
let briefT; $('#brief').addEventListener('input', () => { clearTimeout(briefT); const a = sel, txt = $('#brief').value; briefT = setTimeout(() => api({ actie: 'brief', wie: a.id, txt }).catch(() => {}), 900); });
async function geef(txt) { txt = txt.trim(); if (!txt || !team.includes(sel)) return; const a = sel;
  try { const voor = new Set(data.taken.map(t => t.id)); await api({ actie: 'nieuw', wie: a.id, txt });
    const nieuw = data.taken.find(t => !voor.has(t.id) && t.wie === a.id); if (nieuw) { wacht.add(nieuw.id); zetTaken(); renderKaart(); }
    const d = P.deliver(a.id, txt, () => { if (nieuw) { wacht.delete(nieuw.id); zetTaken(); renderKaart(); } });
    $('#melding').textContent = `${d.name} loopt de taak naar ${a.name}.`; } catch (e) { $('#melding').textContent = 'Opslaan lukte niet. Probeer het nog eens.'; } }
$('#geef').addEventListener('submit', e => { e.preventDefault(); geef($('#taak').value); $('#taak').value = ''; });
$('#snel').addEventListener('click', e => { const b = e.target.closest('button'); if (b) geef(b.textContent); });
$('#overleg').onclick = () => { const a = sel, d = P.brief(a.id); $('#melding').textContent = `${d.name} loopt langs bij ${a.name}.`; api({ actie: 'overleg', wie: a.id }).catch(() => {}); };
document.addEventListener('click', e => { const b = e.target.closest('[data-klaar],[data-weg],[data-terug]'); if (!b) return; const id = b.dataset.klaar || b.dataset.weg || b.dataset.terug;
  api({ actie: b.dataset.klaar ? 'klaar' : b.dataset.weg ? 'weg' : 'terug', id }).catch(() => { $('#melding').textContent = 'Dat lukte niet. Probeer het nog eens.'; }); });

function renderTaken() { const open = data.taken.filter(t => t.status === 'open'), klaar = data.taken.filter(t => t.status === 'klaar');
  $('#tel').textContent = `${open.length} open · ${klaar.length} klaar`;
  $('#open').innerHTML = open.length ? open.map(t => { const a = P.byId(t.wie); return `<li style="--c:${a.color}" data-sel="${a.id}"><i></i><span><b>${esc(a.name)}</b>${esc(t.txt)}${t.auto ? '<span class="live">live</span>' : ''}</span><span class="acties">${t.auto ? '' : `<button data-klaar="${esc(t.id)}">Klaar</button><button data-weg="${esc(t.id)}" aria-label="Verwijderen">×</button>`}</span></li>`; }).join('') : '<li class="leeg" style="display:block;background:none;border:0">Geen open taken. Iedereen is vrij.</li>';
  $('#klaar').innerHTML = klaar.slice(-15).reverse().map(t => { const a = P.byId(t.wie); return `<li style="--c:${a.color}"><i></i><span><b>${esc(a.name)}</b>${esc(t.txt)}</span><span class="acties"><button data-terug="${esc(t.id)}">Terug</button><button data-weg="${esc(t.id)}" aria-label="Verwijderen">×</button></span></li>`; }).join(''); }
function renderHunter() { const h = data.hunter || {}, c = data.cijfers || {};
  $('#hstat').textContent = h.actief ? 'actief' : (h.laatst ? 'stil sinds ' + tijd(h.laatst) : 'wacht op eerste ronde');
  $('#cijfers').innerHTML = [[h.vandaag?.gevonden ?? 0, 'gevonden vandaag'], [h.vandaag?.gemaild ?? 0, 'gemaild vandaag'], [c.bellen ?? 0, 'op de bellijst'], [c.bezoekers7 ?? 0, 'bezoekers 7 d']].map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('');
  const r = h.ronde ? `<li><time>${tijd(h.ronde.t)}</time><span><b>Ronde</b> ${esc(h.ronde.gezocht)}: ${h.ronde.gevonden} gevonden, ${h.ronde.gemaild} gemaild</span></li>` : '';
  $('#hfeed').innerHTML = r + (h.regels || []).slice(0, 8).map(l => `<li><time>${tijd(l.t)}</time><span><b>${esc(l.soort)}</b> ${esc(l.bedrijf)}${l.bedrijf && l.tekst ? ' · ' : ''}${esc(l.tekst)}</span></li>`).join('') || '<li class="leeg">Nog geen activiteit.</li>'; }
function renderTeam() { renderChips(); }
function renderLog() { $('#log').innerHTML = (data.log || []).slice(0, 25).map(l => { const a = P.byId(l.wie); return `<li><time>${tijd(l.t)}</time><span>${a ? `<b style="color:${a.color}">${esc(a.name)}</b> ` : ''}${esc(l.txt)}</span></li>`; }).join('') || '<li class="leeg">Nog niets. Geef iemand een taak.</li>'; }
function renderMeet() { $('#mkies').innerHTML = people.map(a => `<button type="button" data-m="${a.id}" class="${mSel.has(a.id) ? 'on' : ''}" style="--c:${a.color}">${esc(a.name)}</button>`).join(''); $('#mknop').textContent = P.meeting ? 'Overleg afronden' : 'Start overleg'; }
$('#mkies').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b || P.meeting) return; mSel.has(b.dataset.m) ? mSel.delete(b.dataset.m) : mSel.add(b.dataset.m); renderMeet(); });
$('#mknop').onclick = () => { P.meeting ? P.endMeeting() : P.startMeeting([...mSel]); renderMeet(); };
function render() { renderKaart(); renderTaken(); renderHunter(); renderLog(); renderChips(); renderMeet(); K.setBoard('Projectbord · open taken', data.taken.filter(t => t.status === 'open').map(t => { const a = P.byId(t.wie); return { who: a ? a.name : t.wie, txt: t.txt, color: a ? a.color : '#888' }; })); }

$('#open').addEventListener('click', e => { if (e.target.closest('button')) return; const li = e.target.closest('[data-sel]'); if (li) kies(P.byId(li.dataset.sel)); });
$('#binnen').onclick = () => K.enterWalk(); $('#overzicht').onclick = () => K.resetView();
$('#weer').onchange = e => K.setWeather(e.target.value); $('#tijd').onchange = e => K.setTime(e.target.value);
setInterval(() => { const d = new Date(); $('#klok').textContent = String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); renderChips(); $('#kstat').textContent = P.status(sel); $('#knu').style.setProperty('--st', ST(sel)); }, 1000);
render(); laad(); setInterval(laad, 20000);
})();
</script>
</body>
</html>
