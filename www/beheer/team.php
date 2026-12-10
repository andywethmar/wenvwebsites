<?php
// Team-kantoor in het portaal: het 3D-kantoor met de tien agents, Andy en Alex, gekoppeld aan echte taken en activiteit.
declare(strict_types=1);
define('WV_BEHEER', true);
require __DIR__ . '/lib.php';
wv_start_sessie();
$wie = wv_gebruiker();
if (!$wie || !isset(wv_accounts()[$wie])) { header('Location: ./'); exit; }
$nonce = base64_encode(random_bytes(16));
header('Content-Type: text/html; charset=utf-8');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'self'; script-src 'nonce-$nonce'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://api.open-meteo.com; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
?><!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Team · W&amp;V Beheer</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;700;800&family=JetBrains+Mono:wght@600&display=swap" rel="stylesheet">
<style>
/* VOICE: playful management-sim, but a working tool: who is doing what, right now.
   IDEA: a dollhouse office with the roof lifted off, like a tycoon game.
   PICTURE: the live 3D office itself, filling the first screen.
   COLOUR and TYPE: pine green ground, white or night panels, coral accent; Rubik.
   LAYOUT: slim header, scene left, project / team / activity rail right; stacks under 980px. */
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#0c1814);--panel:light-dark(#f1f6f3,#13241e);--line:light-dark(#d9e4de,#22382f);--ink:light-dark(#10231c,#e9f3ee);--mute:light-dark(#4d6359,#9db4a9);--acc:#ff6b4a;--pine:#173d30}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Rubik,system-ui,sans-serif;overflow-x:clip}
button{font:inherit;color:inherit;cursor:pointer}
button:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<style>
header{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between;padding:14px max(3vw,16px);background:var(--pine);color:#fff}
header h1{margin:0;font-size:clamp(24px,3vw,32px);line-height:1.05;font-weight:800}
header p{margin:2px 0 0;font-size:14px;color:#cfe3d9;max-width:60ch}
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ctl button{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);font-weight:500;color:#fff}
.ctl button.pri{background:var(--acc);border-color:var(--acc);font-weight:700}
.clock{display:flex;flex-direction:column;align-items:flex-end;margin-right:6px}
.clock b{font-size:24px;font-variant-numeric:tabular-nums;line-height:1}
.clock span{font-size:13px;color:#cfe3d9}
</style>
<header>
  <div>
    <a class="terug" href="./">← Beheer</a>
    <h1>W&amp;V AI-team</h1>
    <p>Tien agents en twee directeuren. Ze staan alleen op voor koffie, het toilet, een spelletje, een overleg, of als er echt iets gebeurt: een reactie op Hunters mail of een nieuwe aanvraag.</p>
  </div>
  <div class="ctl">
    <div class="clock"><b id="clock">--:--</b><span>Nu</span></div>
    <select id="wx" aria-label="Weer"><option value="live">Live weer</option><option value="clear">Zon</option><option value="cloudy">Bewolkt</option><option value="drizzle">Motregen</option><option value="rain">Regen</option><option value="snow">Sneeuw</option><option value="fog">Mist</option></select>
    <select id="tod" aria-label="Moment van de dag"><option value="live">Live daglicht</option><option value="day">Dag</option><option value="dusk">Schemer</option><option value="night">Nacht</option></select>
    <button id="reset">Overzicht</button>
  </div>
</header>
<style>
main{display:grid;grid-template-columns:minmax(0,1fr) 360px;height:calc(100vh - 96px);min-height:560px}
#stage{position:relative;overflow:hidden;background:#0f1c26}
#stage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
#tags{position:absolute;inset:0;pointer-events:none}
.tag{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;background:rgba(16,18,24,.9);color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:5px 12px 5px 10px;font:500 12px/1.3 Rubik,system-ui,sans-serif;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.35);backdrop-filter:blur(4px)}
.tag .r{display:flex;align-items:center;gap:7px}.tag b{font-weight:700;font-size:13px}.tag .ro{background:#f4f4f2;color:#111;border-radius:6px;padding:1px 6px;font:700 10px/1.5 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase}.tag .st{color:#b8c0cc}
.tag[data-s=w] i{background:#2bd46a;box-shadow:0 0 8px #2bd46a}.tag[data-s=a] i{background:#ffbe0b}.tag[data-s=i] i{background:#8a93a0}
.far .tag .st{display:none}
.far .tag:not(.on) .t{display:none!important}.far .tag{padding:3px 9px}
.tag .r{display:flex;align-items:center;gap:7px}
.tag i{width:9px;height:9px;border-radius:50%;background:var(--c);flex:none}
.tag.work i{box-shadow:0 0 0 0 var(--c);animation:pulse 1.4s infinite}
.tag.dir{background:rgba(44,18,12,.92)}
.tag.soon{font-size:12px;padding:3px 9px;background:transparent;border:1.5px dashed rgba(255,255,255,.6);color:#fff;cursor:default;box-shadow:none}
.tag.soon i{background:transparent;border:1.5px solid #fff}
.give{display:grid;gap:8px}
.give select,.give input{width:100%;min-height:44px;font:16px Rubik,system-ui,sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:0 12px}
.give .row{display:flex;gap:8px}.give .row input{flex:1}
.give button{min-height:44px;padding:0 18px;border:0;border-radius:12px;background:var(--acc);color:#fff;font-weight:700}
.give :focus-visible,.presets button:focus-visible,.team button:focus-visible{outline:3px solid var(--acc);outline-offset:1px}
.who{display:flex;gap:10px;align-items:center;margin-top:4px}.who .av{width:34px;height:34px;border-radius:50%;background:var(--c);display:grid;place-items:center;color:#fff;font-weight:800}
.lbl{font-size:13px;color:var(--mute);margin-top:4px}
.give textarea{width:100%;font:15px/1.45 Rubik,system-ui,sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 12px;resize:vertical}
.give .ghost{background:transparent;color:var(--ink);border:1px solid var(--line);font-weight:500}
.tl{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:14px}
.tl li{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:8px;align-items:center;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:6px 6px 6px 10px}
.tl li i{width:10px;height:10px;border-radius:50%;background:var(--c)}
.tl li b{color:var(--c);margin-right:4px}
.tl button{min-height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--panel);font-size:13px;font-weight:500}
.tl button.x{padding:0 10px;color:var(--mute)}
.tl li.empty,.log li.empty{display:block;color:var(--mute);background:none;border:0;padding:0}
.dn{margin-top:8px;font-size:14px;color:var(--mute)}.dn summary{cursor:pointer;min-height:32px}
#tcount{font-weight:400}
#loading{position:absolute;inset:0;display:grid;place-items:center;color:#cfe3d9;font-size:15px}
.ctl select{min-height:44px;padding:0 12px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font:500 15px Rubik,system-ui,sans-serif}
.ctl select option{color:#111}
#wxchip{position:absolute;left:12px;top:12px;background:rgba(14,16,20,.8);color:#fff;border-radius:999px;padding:6px 12px;font-size:13px;pointer-events:none}
#wxchip:empty{display:none}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chips button{min-height:36px;padding:0 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--bg);font-size:13px}
.chips button.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 18%,var(--bg));font-weight:600}
.mbtn{margin-top:8px;min-height:44px;width:100%;border-radius:12px;border:0;background:var(--pine);color:#fff;font-weight:700}
.terug{display:inline-block;color:#cfe3d9;font-size:14px;text-decoration:none;margin-bottom:4px}.terug:hover{color:#fff}
.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.kpis div{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:8px 10px}.kpis b{display:block;font-size:20px;line-height:1.1;font-variant-numeric:tabular-nums}.kpis span{font-size:12px;color:var(--mute)}
.presets{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.presets button{min-height:36px;padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:var(--bg);font-size:13px;text-align:left}
.tag .t{text-transform:none;letter-spacing:0;font-family:Rubik,system-ui,sans-serif;font-weight:400;font-size:11px;color:#c9d8d0;max-width:200px;overflow:hidden;text-overflow:ellipsis}
.tag.on{border-color:var(--c);box-shadow:0 0 0 2px var(--c)}
@keyframes pulse{70%{box-shadow:0 0 0 7px transparent}}
aside{border-left:1px solid var(--line);background:var(--panel);overflow-y:auto;padding:18px 18px 28px}
aside h2{font-size:13px;font-weight:700;color:var(--mute);margin:22px 0 8px}
aside h2:first-child{margin-top:0}
.client{font-size:22px;font-weight:800;line-height:1.15;margin:0 0 8px}
.bar{height:10px;border-radius:6px;background:var(--line);overflow:hidden}
.bar b{display:block;height:100%;width:0;background:var(--acc);transition:width .5s}
.steps{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:4px;font-size:14px}
.steps li{display:flex;gap:9px;align-items:center;color:var(--mute)}
.steps li i{width:10px;height:10px;border-radius:50%;border:2px solid var(--c);flex:none}
.steps li.done i{background:var(--c)}
.steps li.cur{color:var(--ink);font-weight:500}
.steps li.cur i{background:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 30%,transparent)}
.note{font-size:13px;color:var(--mute);margin:10px 0 0}
.team{display:grid;gap:6px}
.team button{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:2px 10px;align-items:center;text-align:left;padding:9px 12px;min-height:52px;border-radius:12px;border:1px solid var(--line);background:var(--bg)}
.team button.on{border-color:var(--acc)}
.team .av{grid-row:span 2;width:30px;height:30px;border-radius:50%;background:var(--c);display:grid;place-items:center;color:#fff;font-weight:800;font-size:14px}
.team b{font-weight:700;font-size:15px}
.team s{text-decoration:none;font-size:13px;color:var(--mute);grid-column:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.team em{grid-row:span 2;font-style:normal;font-size:13px;color:var(--mute);text-align:right;white-space:nowrap}
.log{list-style:none;margin:0;padding:0;font-size:14px;display:grid;gap:7px}
.log li{display:grid;grid-template-columns:44px minmax(0,1fr);gap:8px}
.log time{color:var(--mute);font-variant-numeric:tabular-nums}
.log b{color:var(--c)}
@media(max-width:980px){main{grid-template-columns:minmax(0,1fr);height:auto}#stage{height:64vh;min-height:380px}aside{border-left:0;border-top:1px solid var(--line)}}
@media(max-width:600px){.tag .ro{display:none}.tag:not(.on) .t{display:none!important}header p{display:none}.clock{align-items:flex-start}}
</style>
<main>
  <div id="stage"><div id="loading">Building the office…</div><div id="tags"></div><div id="wxchip"></div></div>
  <aside>
    <h2>Vandaag</h2>
    <div class="kpis" id="kpis"></div>
    <h2>Agent briefen</h2>
    <form id="give" class="give">
      <select id="who" aria-label="Agent"></select>
      <div class="who"><span class="av" id="av"></span><b id="bname"></b></div>
      <label class="lbl" for="brief">Rolbeschrijving (gedeeld met de ander)</label>
      <textarea id="brief" rows="4"></textarea>
      <button type="button" id="bcall" class="ghost">Loop erheen en brief</button>
      <label class="lbl" for="cmd">Nieuwe taak</label>
      <div class="row"><input id="cmd" placeholder="Waar moet deze agent aan werken?" autocomplete="off"><button>Geef taak</button></div>
    </form>
    <div class="presets" id="presets"></div>
    <p class="note" id="routines"></p>
    <p class="note" id="sent"></p>
    <h2>Open taken <span id="tcount"></span></h2>
    <ul class="tl" id="tasks"></ul>
    <details class="dn"><summary>Klaar</summary><ul class="tl" id="done"></ul></details>
    <p class="note">Taken staan in het portaal, dus Andy en Alex zien hetzelfde bord.</p>
    <h2>Overlegruimte</h2>
    <div class="chips" id="mpick"></div>
    <button type="button" id="mbtn" class="mbtn">Start overleg</button>
    <p class="note" id="mnote"></p>
    <h2>Team</h2>
    <div class="team" id="team"></div>
    <h2>Activiteit</h2>
    <ul class="log" id="log"></ul>
  </aside>
</main>
<script nonce="<?= $nonce ?>" src="vendor/three.min.js"></script>
<script nonce="<?= $nonce ?>" src="vendor/OrbitControls.js"></script>
<script nonce="<?= $nonce ?>" src="vendor/BufferGeometryUtils.js"></script>
<script nonce="<?= $nonce ?>">
{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stage=$('#stage'),tagsEl=$('#tags');

/* ---------- renderer, camera ---------- */
const scene=new THREE.Scene();
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;
stage.prepend(renderer.domElement);
const cam=new THREE.PerspectiveCamera(30,1,1,400);
const VIEW=new THREE.Vector3(.4,1,.82).normalize(),HOME=new THREE.Vector3(-1,0,-3.2);
const controls=new THREE.OrbitControls(cam,renderer.domElement);
controls.target.copy(HOME);controls.enableDamping=true;controls.maxPolarAngle=1.3;controls.minPolarAngle=.2;
controls.minDistance=2.5;controls.maxDistance=120;controls.screenSpacePanning=true;
let homeD=50,placed=false;
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;cam.aspect=w/h;
  homeD=Math.max(48,47/(.536*Math.min(Math.max(cam.aspect,.9),1.6)));
  if(!placed){cam.position.copy(HOME).addScaledVector(VIEW,homeD);placed=true}
  cam.updateProjectionMatrix();renderer.setSize(w,h,false)}
const ro=new ResizeObserver(size);ro.observe(stage);size();

/* ---------- materials, textures ---------- */
const CC={};const col=c=>CC[c]||(CC[c]=new THREE.Color(c).convertSRGBToLinear());
const mc={};
const mat=c=>mc[c]||(mc[c]=new THREE.MeshStandardMaterial({color:col(c),roughness:.82,flatShading:true}));
const glassMat=new THREE.MeshStandardMaterial({color:col('#b9d6e2'),emissive:col('#ffcf8a'),emissiveIntensity:0,transparent:true,opacity:.22,roughness:.05,metalness:.2,depthWrite:false});
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}
const NOW=new Date(),XMAS=NOW.getMonth()===11||(NOW.getMonth()===0&&NOW.getDate()<=6);
let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;const pick=a=>a[Math.floor(rnd()*a.length)];
const noise=(c,w,h,n,a)=>{for(let i=0;i<n;i++){c.fillStyle=`rgba(${rnd()>.5?'255,255,255':'0,0,0'},${a*rnd()})`;c.fillRect(rnd()*w,rnd()*h,2,2)}};
function herring(tones){return ctex(256,256,(c,w,h)=>{c.fillStyle=tones[0];c.fillRect(0,0,w,h);
  for(let k0=0;k0<8;k0++){const x=k0*32,odd=k0%2;
    for(let y=-64;y<=320;y+=16){const k=(((y/16)%16)+16)%16;c.fillStyle=tones[(k*7+k0*3)%tones.length];
      c.beginPath();if(!odd){c.moveTo(x,y);c.lineTo(x+32,y-32);c.lineTo(x+32,y-16);c.lineTo(x,y+16)}else{c.moveTo(x,y-32);c.lineTo(x+32,y);c.lineTo(x+32,y+16);c.lineTo(x,y-16)}
      c.closePath();c.fill();c.strokeStyle='rgba(40,20,5,.45)';c.lineWidth=1.2;c.stroke()}}
  noise(c,w,h,3000,.08)})}
const T_HB=herring(['#c6935c','#b9844e','#d2a16a','#ad7744','#c48b55']);
const T_HBD=herring(['#8a5a36','#7a4d2c','#94633d','#6f4426']);
const T_CARPET=ctex(256,256,(c,w,h)=>{c.fillStyle='#8a2c22';c.fillRect(0,0,w,h);noise(c,w,h,9000,.18);
  c.strokeStyle='rgba(0,0,0,.08)';for(let i=0;i<=256;i+=32){c.beginPath();c.moveTo(i,0);c.lineTo(i,256);c.moveTo(0,i);c.lineTo(256,i);c.stroke()}});
const T_TILE=ctex(256,256,(c,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=212+((i*3+j*5)%4)*6;c.fillStyle=`rgb(${v},${v-3},${v-9})`;c.fillRect(i*64,j*64,64,64)}
  c.strokeStyle='#9c968c';c.lineWidth=3;for(let i=0;i<=256;i+=64){c.beginPath();c.moveTo(i,0);c.lineTo(i,256);c.moveTo(0,i);c.lineTo(256,i);c.stroke()}});
const T_GRASS=ctex(256,256,(c,w,h)=>{c.fillStyle='#2e4c25';c.fillRect(0,0,w,h);noise(c,w,h,12000,.2)});
const T_CONC=ctex(256,256,(c,w,h)=>{c.fillStyle='#b4b0a7';c.fillRect(0,0,w,h);noise(c,w,h,5000,.12);c.strokeStyle='#8f8b83';c.lineWidth=3;c.strokeRect(0,0,256,256)});
const T_BLOB=ctex(64,64,(c)=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
function tmat(t,rx,ry,rough=.85){const x=t.clone();x.needsUpdate=true;x.repeat.set(rx,ry);return new THREE.MeshStandardMaterial({map:x,roughness:rough})}
function screenTex(title,kind){return ctex(512,288,(c,w,h)=>{c.fillStyle='#0f1722';c.fillRect(0,0,w,h);c.fillStyle='#e8eef5';c.font='700 26px sans-serif';c.fillText(title,22,42);
  if(kind==='kanban'){['To do','Doing','Review','Live'].forEach((t,i)=>{const x=22+i*122;c.fillStyle='#8aa0b8';c.font='600 16px sans-serif';c.fillText(t,x,78);
    for(let k=0;k<4-(i%2);k++){c.fillStyle=['#f4a259','#e05297','#3a86ff','#1fb5a4','#7cb342'][(i+k)%5];c.fillRect(x,92+k*44,108,34);c.fillStyle='rgba(255,255,255,.75)';c.fillRect(x+8,102+k*44,70,5);c.fillRect(x+8,112+k*44,46,5)}})}
  else if(kind==='game'){c.fillStyle='#1b0f3a';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle=pick(['#ff4d6d','#ffd166','#06d6a0','#4cc9f0']);c.fillRect(rnd()*w,rnd()*h,14,14)}}
  else{[60,92,75,120,104,150,138].forEach((v,i)=>{c.fillStyle=i===6?'#ff6b4a':'#3a86ff';c.fillRect(30+i*66,250-v,44,v)});c.fillStyle='#8aa0b8';c.font='600 16px sans-serif';c.fillText('Sites live per month',22,70)}})}
const T_WB=ctex(512,256,(c,w,h)=>{c.fillStyle='#f7f7f5';c.fillRect(0,0,w,h);c.lineWidth=5;c.strokeStyle='#2b59c3';c.strokeRect(30,40,120,70);c.strokeRect(200,40,120,70);c.strokeRect(370,40,120,70);
  c.strokeStyle='#d62828';c.beginPath();c.moveTo(150,75);c.lineTo(200,75);c.moveTo(320,75);c.lineTo(370,75);c.stroke();c.strokeStyle='#2a9d8f';for(let i=0;i<4;i++){c.beginPath();c.moveTo(40,150+i*24);c.lineTo(40+150+rnd()*250,150+i*24);c.stroke()}});
const T_CHALK=ctex(256,256,(c,w,h)=>{c.fillStyle='#24302b';c.fillRect(0,0,w,h);c.strokeStyle='#8b5a2b';c.lineWidth=14;c.strokeRect(0,0,w,h);c.fillStyle='#f1f1e8';c.font='600 30px sans-serif';c.fillText('Lunch',30,60);c.font='22px sans-serif';['Mon soup','Wed pizza','Fri borrel'].forEach((t,i)=>c.fillText(t,30,110+i*40))});
const art=(a,b,c2)=>ctex(128,160,(c,w,h)=>{c.fillStyle='#f4efe6';c.fillRect(0,0,w,h);c.fillStyle=a;c.beginPath();c.arc(50,60,34,0,7);c.fill();c.fillStyle=b;c.fillRect(30,90,80,46);c.fillStyle=c2;c.fillRect(70,30,26,70)});
const SCR={};
function scrTex(kind){return SCR[kind]||(SCR[kind]=ctex(256,160,(c,w,h)=>{const dark=['code','test','charts'].includes(kind);c.fillStyle=dark?'#0d1117':'#f6f7f9';c.fillRect(0,0,w,h);
  if(kind==='code'||kind==='test'){for(let i=0;i<14;i++){const ind=[0,1,1,2,2,1,0][i%7]*14;let x=8+ind;for(let k=0;k<1+Math.floor(rnd()*4);k++){const ww=12+rnd()*40;c.fillStyle=pick(['#ff7b72','#79c0ff','#d2a8ff','#a5d6ff','#7ee787','#e6edf3']);c.fillRect(x,8+i*10.5,ww,5);x+=ww+6}
    if(kind==='test'){c.fillStyle='#3fb950';c.fillRect(236,8+i*10.5,10,5)}}}
  else if(kind==='design'){c.fillStyle='#e8eaed';c.fillRect(0,0,40,h);c.fillStyle='#fff';c.fillRect(56,12,150,136);c.fillStyle=pick(['#ff6b4a','#e05297','#3a86ff']);c.fillRect(66,22,130,44);c.fillStyle='#2b2d30';c.fillRect(66,76,90,8);c.fillRect(66,90,60,6);
    c.fillStyle='#ffd166';c.beginPath();c.arc(170,110,18,0,7);c.fill();c.fillStyle='#ccc';for(let i=0;i<5;i++)c.fillRect(8,14+i*18,24,10)}
  else if(kind==='charts'){c.strokeStyle='#30363d';for(let i=0;i<5;i++){c.beginPath();c.moveTo(10,30+i*26);c.lineTo(246,30+i*26);c.stroke()}
    for(let i=0;i<9;i++){const v=20+rnd()*90;c.fillStyle=i%2?'#3a86ff':'#00b4d8';c.fillRect(16+i*26,140-v,16,v)}c.strokeStyle='#ff6b4a';c.lineWidth=3;c.beginPath();for(let i=0;i<9;i++)c.lineTo(24+i*26,90-Math.sin(i*.8)*30-i*4);c.stroke()}
  else{c.fillStyle='#1a73e8';c.fillRect(0,0,w,18);for(let i=0;i<9;i++){c.fillStyle=i===1?'#e8f0fe':'#fff';c.fillRect(6,24+i*15,244,13);c.fillStyle='#5f6368';c.fillRect(12,28+i*15,40,5);c.fillStyle='#9aa0a6';c.fillRect(60,28+i*15,90+rnd()*80,5)}
    if(kind==='doc'){c.fillStyle='#fff';c.fillRect(0,0,w,h);for(let i=0;i<13;i++){c.fillStyle=i===0?'#202124':'#9aa0a6';c.fillRect(40,12+i*11,i===0?120:140+rnd()*40,i===0?7:4)}}}}))}
const SCRK={daan:'code',sem:'code',bram:'test',sanne:'design',fenna:'design',iris:'charts',hunter:'mail',lotte:'mail',noor:'mail',mila:'doc',andy:'charts',alex:'mail'};
const scrMat=t=>new THREE.MeshStandardMaterial({color:0x000000,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.9});

/* ---------- geometry helpers (static meshes get merged per material after the build) ---------- */
const statics=[];let STATIC=true;
function add(geo,m,x,y,z,p){const o=new THREE.Mesh(geo,typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(p||scene).add(o);if(STATIC)statics.push(o);return o}
const box=(w,h,d,c,x,y,z,p)=>add(new THREE.BoxGeometry(w,h,d),c,x,y+h/2,z,p);
const cyl=(rt,rb,h,c,x,y,z,s,p)=>add(new THREE.CylinderGeometry(rt,rb,h,s||12),c,x,y+h/2,z,p);
const ball=(r,c,x,y,z,p)=>add(new THREE.SphereGeometry(r,14,10),c,x,y,z,p);
const blobMat=new THREE.MeshBasicMaterial({map:T_BLOB,transparent:true,depthWrite:false});
function blob(x,z,w,d){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),blobMat);m.rotation.x=-Math.PI/2;m.position.set(x,.025,z);m.scale.set(w,d,1);m.renderOrder=1;scene.add(m);if(STATIC)statics.push(m);return m}
function plane(w,d,m,x,y,z){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);p.rotation.x=-Math.PI/2;p.position.set(x,y,z);p.receiveShadow=true;scene.add(p);return p}
function wallPic(w,h,m,x,y,z,ry){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.y=ry;scene.add(p);return p}
const grp=(x,z,r=0)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=r;scene.add(g);return g};
const flat=(w,d,c,x,z,y=.03)=>{const g=box(w,.012,d,c,x,y,z);g.castShadow=false;return g};

/* ---------- ground, street ---------- */
scene.fog=new THREE.Fog(col('#15211a'),95,190);
const grassM=tmat(T_GRASS,50,50,1);plane(260,260,grassM,0,-.3,0);
box(28.8,.3,26.8,'#3a3a3d',0,-.3,-4);
const concM=tmat(T_CONC,28,1);plane(70,2.6,concM,0,-.28,12.3);plane(3,2,tmat(T_CONC,1.2,.8),1.5,-.28,10.1);
const roadM=new THREE.MeshStandardMaterial({color:col('#26282b'),roughness:.95});plane(70,5.4,roadM,0,-.29,16.3);
for(let x=-33;x<34;x+=4)plane(1.8,.14,mat('#d9d3b0'),x,-.27,16.3);
box(70,.12,.25,'#8d8a84',0,-.3,13.62);
const bulbMat=new THREE.MeshStandardMaterial({color:col('#fff3c4'),emissive:col('#ffd27a'),emissiveIntensity:1});
const lamps=[];
function plight(x,y,z,d,i=1){const l=new THREE.PointLight(col('#ffc988'),i,d,2);l.position.set(x,y,z);l.userData.i=i;scene.add(l);lamps.push(l);return l}
for(const x of [-12,-1.2,5.5,17]){cyl(.05,.07,2.8,'#2a2b2e',x,-.3,11.2,8);box(.7,.06,.08,'#2a2b2e',x+.3,2.45,11.2);box(.34,.1,.2,'#2a2b2e',x+.6,2.36,11.2);box(.26,.03,.14,bulbMat,x+.6,2.33,11.2);if(x===-1.2||x===17)plight(x+.6,2.1,11.4,9,1.4).userData.street=1}
for(const x of [-7,11]){const g=grp(x,12.9);box(1.6,.06,.45,'#7b5a3e',0,.12,0,g);box(1.6,.4,.06,'#7b5a3e',0,.18,.22,g);
  for(const dx of [-.7,.7])box(.06,.42,.45,'#2a2b2e',dx,-.3,0,g);cyl(.2,.18,.7,'#3b3f45',1.3,-.3,0,10,g)}
for(let i=0;i<4;i++){const t=add(new THREE.TorusGeometry(.32,.03,6,14,Math.PI),'#9aa0a6',8+i*.45,-.3,12.9);t.rotation.y=Math.PI/2}
function car(x,c,f=1){const g=grp(x,14.5,f>0?0:Math.PI);box(3.4,.55,1.5,c,0,-.05,0,g);box(1.9,.5,1.36,c,-.2,.5,0,g);box(1.8,.42,1.38,'#1b2430',-.2,.54,0,g);
  for(const dx of [-1.1,1.1])for(const dz of [-.72,.72]){const w=add(new THREE.CylinderGeometry(.3,.3,.2,12),'#151515',dx,0,dz,g);w.rotation.x=Math.PI/2}
  box(.05,.12,.3,'#ffe9a8',1.7,.15,.45,g);box(.05,.12,.3,'#ffe9a8',1.7,.15,-.45,g)}
car(-19,'#c0392b');car(-4,'#2d6a9f',-1);car(21,'#e7e3d8');car(27,'#2f2f33',-1);
for(let i=0;i<120;i++){const x=rnd()*90-45,z=rnd()*60-30;if(x>-19&&x<17.5&&z>-19.5&&z<11.2)continue;if(z>10.5&&z<20)continue;
  const s=.8+rnd()*.8;cyl(.14*s,.2*s,.8*s,'#5a3d26',x,-.3,z,6);
  const dk=rnd()>.5?'#1e3b25':'#244a2c';add(new THREE.ConeGeometry(1.3*s,1.9*s,7),dk,x,.45+.95*s,z);add(new THREE.ConeGeometry(.95*s,1.5*s,7),'#2b5434',x,.45+2*s,z);add(new THREE.ConeGeometry(.6*s,1.1*s,7),'#2f5c38',x,.45+2.9*s,z)}
for(const [x,z] of [[-20,13],[22,13.4],[-26,12.6],[16,10.6]]){cyl(.15,.2,1.2,'#5a3d26',x,-.3,z,6);add(new THREE.IcosahedronGeometry(1.3,0),'#4b7a36',x,1.8,z)}
function hedge(x1,x2,z){for(let x=x1;x<x2;x+=.9){box(.95,.6,.7,'#2c5a2a',x+.45,-.3,z);ball(.32,'#346b31',x+.45,.35,z)}}
hedge(-13.8,-1.6,9.85);hedge(4.6,6,9.85);hedge(9.2,13.8,9.85);
for(let i=0;i<26;i++)ball(.09,pick(['#ff6b9a','#ffd166','#f8f9fa','#c77dff']),-13.4+rnd()*11.6,.0,10.28+rnd()*.25);
for(const z of [-15,-13.6]){box(.6,.7,.9,'#9aa0a6',14.75,-.3,z);cyl(.25,.25,.04,'#5f6368',15.06,.05,z,12).rotation.z=Math.PI/2}
const signTex=ctex(512,160,(c,w,h)=>{c.fillStyle='#173d30';c.fillRect(0,0,w,h);c.fillStyle='#ff6b4a';c.fillRect(0,148,w,12);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 62px Rubik, sans-serif';c.fillText('W&V Innovations',256,64);c.font='500 30px Rubik, sans-serif';c.fillStyle='#cfe3d9';c.fillText('Agent office',256,118)});
box(2.8,.95,.35,'#2b2d30',7.5,-.3,10.2);wallPic(2.6,.8,scrMat(signTex),7.5,.18,10.38,0);

/* ---------- floors ---------- */
plane(18,9,tmat(T_CARPET,7,3.5,1),-5,.02,4.5);
plane(10,9,tmat(T_HB,4,3.6),-9,.02,-4.5);
plane(8,9,tmat(T_HB,3.2,3.6),0,.02,-4.5);
plane(10,9,tmat(T_TILE,5,4.5,.6),9,.02,-4.5);
plane(10,9,tmat(T_HBD,4,3.6),9,.02,4.5);

/* ---------- walls ---------- */
const H=1.6,TH=.2;
function wall(x1,z1,x2,z2,st,c){const hz=z1===z2,len=hz?Math.abs(x2-x1):Math.abs(z2-z1),cx=(x1+x2)/2,cz=(z1+z2)/2;
  const wb=(l,h,y,m,t=TH)=>box(hz?l:t,h,hz?t:l,m,cx,y,cz);
  const posts=(n,h,y,m,t)=>{for(let i=0;i<=n;i++){const f=-len/2+len*i/n;box(hz?.09:t,h,hz?t:.09,m,cx+(hz?f:0),y,cz+(hz?0:f))}};
  if(st==='ext'){wb(len+TH,.55,0,'#cdb99c');wb(len+TH+.1,.05,.55,'#e8e2d6',TH+.12);const g=wb(len,H-.65,.55,glassMat,.05);g.castShadow=false;
    wb(len,.3,H-.4,'#e9e4d8',.1);for(let k=0;k<3;k++)wb(len,.012,H-.38+k*.09,'#c9c3b6',.12);
    posts(Math.max(1,Math.round(len/1.7)),H-.55,.55,'#2f3033',TH+.02);wb(len+TH+.06,.08,H,'#232426',TH+.12)}
  else if(st==='glass'){wb(len,.1,0,'#2b2d30',.12);const g=wb(len,H-.18,.1,glassMat,.04);g.castShadow=false;wb(len,.08,H-.08,'#2b2d30',.12);posts(Math.max(1,Math.round(len/1.3)),H,0,'#2b2d30',.12)}
  else{wb(len+TH,H,0,c);wb(len+TH+.02,.1,0,'#3a3634',TH+.04);wb(len+TH+.04,.07,H,'#3a3634',TH+.06)}}
[[-14,9,0,9],[3,9,14,9],[-14,-17,-14,9],[14,-17,14,9],[-14,-17,14,-17]].forEach(w=>wall(...w,'ext'));
wall(-14,-9,1.9,-9,'paint','#d6c2a0');wall(3.1,-9,14,-9,'paint','#d6c2a0');
for(const [a,b] of [[-14,-9.2],[-7.8,-2.7],[-1.3,4.8],[6.2,8.8],[10.2,14]])wall(a,-11.1,b,-11.1,'paint','#cbb79a');
wall(-7,-11.1,-7,-17,'paint','#e3ddd0');wall(3,-11.1,3,-17,'paint','#3b3f46');wall(8,-11.1,8,-17,'paint','#2d2f36');
wall(-14,0,-8,0,'glass');wall(-6,0,1.5,0,'glass');
wall(-4,-9,-4,-3,'paint','#d6c2a0');
wall(4,-9,4,-5,'paint','#e3ddd0');wall(4,-2,4,0,'paint','#e3ddd0');
for(const w of [[4,0,4,3],[4,6,4,9],[4,0,9,0],[11,0,14,0]])wall(...w,'paint','#6e2b24');
for(const x of [0,3])box(.14,H+.05,.3,'#2b2d30',x,0,9);box(3.1,.12,.3,'#2b2d30',1.5,H-.07,9);
for(const [x1,x2,z] of [[-8,-6,0],[1.5,4,0]])for(const x of [x1,x2])box(.12,H,.24,'#2b2d30',x,0,z);

/* ---------- furniture helpers ---------- */
function plant(x,z,s=1,potC='#3b3d42'){cyl(.22*s,.17*s,.42*s,potC,x,0,z,10);blob(x,z,.9*s,.9*s);
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2+rnd(),l=add(new THREE.ConeGeometry(.12*s,.85*s,4),i%2?'#3f8f4e':'#2f7a40',x+Math.cos(a)*.15*s,.78*s,z+Math.sin(a)*.15*s);l.rotation.set(Math.sin(a)*.65,0,-Math.cos(a)*.65)}
  ball(.24*s,'#3f8f4e',x,.62*s,z)}
function chair(x,z,r=0,c='#26282c'){const g=grp(x,z,r);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;box(.04,.03,.26,'#1b1c1f',Math.sin(a)*.12,.03,Math.cos(a)*.12,g).rotation.y=a}
  cyl(.035,.035,.36,'#55585e',0,.05,0,6,g);box(.5,.08,.48,c,0,.4,0,g);box(.46,.5,.08,c,0,.5,.25,g);
  for(const s of [-1,1])box(.04,.2,.3,'#1b1c1f',s*.25,.48,.02,g);blob(x,z,.8,.8)}
function shelf(x,z,r,w=2){const g=grp(x,z,r);box(w,1.3,.36,'#5c4129',0,0,0,g);
  for(let k=0;k<3;k++){box(w-.08,.03,.32,'#4a331f',0,.1+k*.42,.02,g);let bx=-w/2+.1;
    while(bx<w/2-.15){const bw=.06+rnd()*.07,bh=.22+rnd()*.12;if(rnd()<.08){ball(.08,'#e9c46a',bx+.08,.2+k*.42,.06,g);bx+=.2;continue}
      box(bw,bh,.24,pick(['#c0392b','#2a9d8f','#e9c46a','#264653','#f4a261','#6d597a','#f1f1f1']),bx+bw/2,.13+k*.42,.06,g);bx+=bw+.01}}}
function lamp(x,z,y,r=0){const g=grp(x,z,r);cyl(.07,.08,.02,'#2b2d30',0,y,0,10,g);const a=box(.025,.32,.025,'#2b2d30',0,y,0,g);a.rotation.z=.35;a.position.x=-.05;
  const hd=add(new THREE.ConeGeometry(.07,.11,10,1,true),'#2b2d30',.06,y+.33,0,g);hd.rotation.z=-2.2;box(.05,.01,.05,bulbMat,.1,y+.29,0,g)}
function laptop(x,z,y,r=0,lid='#c8ccd2'){const g=grp(x,z,r);box(.34,.015,.24,lid,0,y,0,g);const s=box(.34,.22,.012,lid,0,y,-.12,g);s.rotation.x=-.25;
  const sc=box(.3,.18,.004,'#9ec5ff',0,y+.02,-.11,g);sc.rotation.x=-.25}
const screens={};
const ROWZ={1:2.6,2:6.2},XS=[-12.5,-9.5,-6.5,-3.5,-.5];
function desk(x,z,key,top='#e4d8c4',w=1.6,ch,cub=true){
  box(w,.05,.8,top,x,.68,z);for(const dx of [-w/2+.06,w/2-.06])box(.05,.68,.7,'#6f737a',x+dx,0,z);
  if(cub){box(w+.12,1.2,.06,'#2d4c4b',x,0,z-.44);for(const dx of [-1,1])box(.06,1.2,.95,'#2d4c4b',x+dx*(w/2+.05),0,z+.02);
    box(w+.16,.03,.1,'#a7b0ad',x,1.2,z-.44);for(const dx of [-1,1])box(.1,.03,.99,'#a7b0ad',x+dx*(w/2+.05),1.2,z+.02);
    for(let i=0;i<3;i++){const s=rnd()>.5?1:-1;box(.012,.12,.12,pick(['#ffd166','#ff8fab','#8ecae6','#b5e48c']),x+s*(w/2+.015),.82+rnd()*.25,z-.25+rnd()*.5)}
    box(.6,.28,.012,'#b98b5a',x,.92,z-.405);for(let i=0;i<4;i++)box(.1,.1,.012,pick(['#ffd166','#ff8fab','#8ecae6','#ffffff']),x-.22+i*.15,1.0-(i%2)*.1,z-.398)}
  const sm=new THREE.MeshStandardMaterial({color:col('#111821'),emissive:col('#3d5a7a'),emissiveIntensity:.4});screens[key]=sm;
  for(const s of [-1,1]){const g=grp(x+s*.31,z-.18,-s*.22);box(.54,.32,.04,'#1b1e22',0,.86,0,g);box(.49,.27,.01,sm,0,.885,.025,g);box(.05,.14,.05,'#1b1e22',0,.73,-.02,g);box(.2,.015,.14,'#1b1e22',0,.73,-.02,g)}
  box(.48,.02,.15,'#ececec',x,.73,z+.15);box(.07,.02,.11,'#ececec',x+.38,.73,z+.16);box(.22,.005,.2,'#2b2d30',x+.38,.73,z+.16);
  cyl(.045,.045,.1,pick(['#ffffff','#ff6b4a','#2a9d8f','#264653']),x-.62,.73,z+.12,8);
  if(rnd()>.35)for(let i=0;i<3;i++)box(.22,.008,.3,'#fafafa',x+.55,.73+i*.009,z+.0+i*.01);
  if(rnd()>.55){cyl(.06,.05,.09,'#d9d2c3',x-.6,.73,z-.15,8);ball(.08,'#4fa35e',x-.6,.88,z-.15)}else lamp(x-.62,z-.2,.73);
  box(.42,.62,.62,'#2b2d30',x+w/2-.27,0,z-.02);for(let k=0;k<3;k++){box(.38,.005,.01,'#4a4e55',x+w/2-.27,.2+k*.2,z+.295);box(.12,.025,.03,'#9aa0a6',x+w/2-.27,.1+k*.2,z+.3)}
  cyl(.13,.11,.28,'#5f6368',x-w/2+.25,0,z+.1,10);
  if(cub){const ph=grp(x+.68,z-.3,-.4);box(.14,.18,.02,'#3b2a20',0,.73,0,ph);box(.11,.14,.005,pick(['#8ecae6','#ffb4a2','#b5e48c','#f4d35e']),0,.75,.012,ph)}
  if(rnd()>.5){box(.26,.04,.2,'#3a3f47',x-.2,.73,z+.28);box(.22,.01,.17,'#fafafa',x-.2,.77,z+.28)}
  if(rnd()>.5){cyl(.045,.035,.12,'#f1e3c6',x+.5,.73,z+.28,10);cyl(.048,.048,.015,'#2b2d30',x+.5,.85,z+.28,10)}
  chair(x,z+.9,0,ch);blob(x,z,w+.5,1.3)}

/* office */
for(const r of [1,2])for(const x of XS)desk(x,ROWZ[r],x+'_'+r);
for(const z of [1.9,2.55])box(.55,1.05,.6,'#8d949b',3.45,0,z),box(.5,.02,.5,'#6c737a',3.45,1.05,z),box(.3,.02,.02,'#c9ced3',3.17,.8,z);
wallPic(2.6,1.05,scrMat(screenTex('Client pipeline','kanban')),-13.86,.95,7.2,Math.PI/2);box(.06,1.15,2.75,'#1b1e22',-13.92,.38,7.2);
wallPic(2.2,1,new THREE.MeshStandardMaterial({map:T_WB}),-13.86,.95,3.2,Math.PI/2);box(.05,1.08,2.3,'#c9ced3',-13.92,.42,3.2);
box(.9,.8,.6,'#d9dcdf',3.3,0,1);box(.7,.08,.45,'#2b2f35',3.3,.8,1);for(let i=0;i<3;i++)box(.4,.01,.3,'#fafafa',3.3,.88+i*.01,1);blob(3.3,1,1.2,.9);
cyl(.2,.2,.9,'#e7ecef',3.55,0,7.3,10);cyl(.16,.16,.36,'#7fc8f8',3.55,.9,7.3,10);cyl(.12,.1,.3,'#3b3f45',3.55,0,6.75,10);
plant(-13.2,.8);plant(3.3,8.3,1.2,'#b5643a');plant(-13.2,8.3,1.1,'#b5643a');plant(-7,.6,.9);
box(.5,.4,.4,'#b08a5e',-1.6,0,8.6);box(.4,.3,.35,'#c49a6c',-1.55,.4,8.6);

/* lounge */
flat(5.2,3.6,'#e0a526',-8.6,-4.6);
box(2.9,.16,1.7,'#4b2e1a',-8.6,.66,-4.6);box(2.56,.05,1.36,'#2f8a3e',-8.6,.82,-4.6);
for(const [dx,dz] of [[-1.25,-.65],[1.25,-.65],[-1.25,.65],[1.25,.65]])box(.18,.66,.18,'#3f2614',-8.6+dx,0,-4.6+dz);
[['#f5f5f5',-9.3,-4.6],['#e63946',-8.2,-4.4],['#ffb703',-8,-4.8],['#1d3557',-8.5,-4.9],['#2a9d8f',-7.9,-4.5],['#111',-8.3,-4.65],['#ff6b4a',-8.1,-4.6]].forEach(([c,x,z])=>ball(.06,c,x,.93,z));
const cue=box(1.3,.03,.03,'#c8a26b',-8.4,.9,-3.6);cue.rotation.y=.3;blob(-8.6,-4.6,3.6,2.4);
box(3.4,.42,.95,'#7a2d2a',-9,0,-8.25);box(3.4,.55,.26,'#68241f',-9,.4,-8.65);box(.3,.62,.95,'#68241f',-10.85,0,-8.25);box(.3,.62,.95,'#68241f',-7.15,0,-8.25);
for(const x of [-10,-8])box(.8,.12,.7,'#8a3530',x,.42,-8.2);blob(-9,-8.3,4.2,1.6);
box(1.4,.35,.7,'#5a3a24',-9,0,-7.1);for(let i=0;i<3;i++)box(.3,.01,.22,pick(['#e76f51','#2a9d8f','#f4f1de']),-9.4+i*.4,.36,-7.1);cyl(.05,.05,.1,'#fff',-8.5,.36,-6.95,8);blob(-9,-7.1,1.8,1);
for(const x of [-11.3,-6.7]){cyl(.15,.18,.04,'#2b2d30',x,0,-8.4,10);cyl(.02,.02,1.4,'#2b2d30',x,0,-8.4,6);cyl(.16,.22,.25,'#f3e3c3',x,1.35,-8.4,12);box(.1,.05,.1,bulbMat,x,1.32,-8.4)}
const fz=grp(-12.3,-2.3,Math.PI/2);box(1.3,.2,.75,'#3a2b20',0,.62,0,fz);box(1.2,.02,.65,'#2c8a46',0,.82,0,fz);for(const dx of [-.5,.5])for(const dz of [-.3,.3])box(.1,.62,.1,'#2b1e15',dx,0,dz,fz);
for(let i=0;i<4;i++)cyl(.012,.012,1.1,'#bbb',-12.6+i*.2,.78,-2.3,4).rotation.x=Math.PI/2;blob(-12.3,-2.3,1.2,1.8);
const bb=ball(.55,'#c0392b',-5.2,.32,-1.2);bb.scale.set(1,.6,1);const bb2=ball(.5,'#2a9d8f',-6.2,.3,-1);bb2.scale.set(1,.6,1);blob(-5.7,-1.1,2.2,1.3);
for(const [x,z,r] of [[-12.6,-7.4,.6],[-5.3,-7.5,-.6]]){const g=grp(x,z,r);box(.9,.4,.85,'#d9c9a8',0,0,0,g);box(.9,.45,.2,'#cbb995',0,.4,-.33,g);for(const dx of [-.4,.4])box(.12,.55,.85,'#cbb995',dx,0,0,g);blob(x,z,1.3,1.3)}
const ar=grp(-4.6,-3.9,-Math.PI/2);box(.7,1.5,.6,'#3a0ca3',0,0,0,ar);box(.72,.08,.62,'#f72585',0,1.5,0,ar);box(.6,.2,.3,'#22223b',0,.8,.32,ar);
const arS=new THREE.Mesh(new THREE.PlaneGeometry(.5,.38),scrMat(screenTex('','game')));arS.position.set(0,1.2,.31);ar.add(arS);
shelf(-13.65,-4.3,Math.PI/2,2.2);cyl(.18,.18,.02,'#e9e2cf',-4.12,1.05,-5.5,16).rotation.z=Math.PI/2;cyl(.1,.1,.025,'#c0392b',-4.13,1.05,-5.5,16).rotation.z=Math.PI/2;
plant(-4.7,-8.3,1.1,'#b5643a');plant(-13.2,-1);

/* meeting room */
flat(6,3.4,'#e09a2a',0,-5);
box(5,.08,1.7,'#4a3426',0,.7,-5);for(const dx of [-2,2])box(.12,.7,1.1,'#2b2d30',dx,0,-5);blob(0,-5,5.6,2.4);
for(const x of [-1.65,-.55,.55,1.65]){chair(x,-6.25,Math.PI,'#1d1f23');chair(x,-3.75,0,'#1d1f23')}
laptop(-1.8,-5.45,.78,0);laptop(.6,-4.55,.78,Math.PI,'#2b2d30');laptop(1.8,-5.45,.78,0);
for(const x of [-1.2,.1,1.2]){box(.3,.01,.22,'#f5f5f5',x,.78,-5.25);cyl(.04,.04,.12,'#bfe0f2',x+.25,.78,-4.75,8)}cyl(.05,.05,.25,'#8ecae6',0,.78,-5,8);
box(3.5,1.05,.07,'#111',0,.3,-8.82);const mt=wallPic(3.3,.9,scrMat(screenTex('W&V Websites','chart')),0,.83,-8.775,0);
wallPic(1.8,.9,new THREE.MeshStandardMaterial({map:T_WB}),-3.86,.85,-6.4,Math.PI/2);box(.05,.98,1.9,'#c9ced3',-3.9,.36,-6.4);
box(.5,.7,2.2,'#4a3426',3.55,0,-6.2);cyl(.08,.08,.25,'#2b2d30',3.55,.7,-6.8,10);for(let i=0;i<4;i++)cyl(.04,.04,.18,'#bfe0f2',3.55,.7,-6.1+i*.15,8);
plant(-3.3,-.9);plant(-3.3,-8.3,.9,'#b5643a');

/* kitchen */
box(8,.88,.7,'#f2efe8',9,0,-8.45);box(8.1,.06,.8,'#2f3238',9,.88,-8.45);box(8,.45,.38,'#f2efe8',9,1.05,-8.7);
for(let i=0;i<8;i++){box(.02,.7,.01,'#c9c4ba',5.5+i,.08,-8.1);box(.18,.02,.02,'#8d8a84',5.1+i,.7,-8.09);box(.02,.4,.01,'#c9c4ba',5.5+i,1.07,-8.5)}
box(.7,.02,.45,'#9aa0a6',9.5,.94,-8.45);const fau=box(.03,.25,.03,'#b9bec4',9.5,.94,-8.72);box(.03,.03,.18,'#b9bec4',9.5,1.17,-8.65);
box(.95,1.85,.85,'#cfd7dc',13.3,0,-8.3);box(.04,.5,.04,'#888',12.9,1,-7.86);box(.04,.3,.04,'#888',12.9,.45,-7.86);
box(.38,.42,.32,'#1e1e20',7,.94,-8.45);cyl(.05,.05,.1,'#fff',7,.94,-8.25,8);box(.5,.3,.36,'#c7c9cc',11.2,.94,-8.5);box(.3,.2,.01,'#1b1e22',11.12,.99,-8.31);
cyl(.15,.12,.08,'#e9e2cf',8.2,.94,-8.4,12);[['#e63946',8.15],['#ffb703',8.3],['#7cb342',8.1]].forEach(([c,x])=>ball(.06,c,x,1.03,-8.4));
for(const [x,z] of [[7,-4.5],[11,-4.5]]){cyl(.72,.72,.05,'#f6f3ee',x,.72,z,20);cyl(.06,.06,.72,'#3b3d42',x,0,z,8);cyl(.3,.3,.03,'#3b3d42',x,0,z,12);blob(x,z,2.4,2.4);
  for(const a of [0,2.1,4.2]){cyl(.22,.22,.46,'#ff8a65',x+Math.cos(a)*1.05,0,z+Math.sin(a)*1.05,12);cyl(.03,.03,.44,'#3b3d42',x+Math.cos(a)*1.05,0,z+Math.sin(a)*1.05,6)}
  cyl(.16,.12,.07,'#fff',x-.2,.77,z,12);ball(.06,'#f4a259',x-.2,.86,z);ball(.06,'#e63946',x-.13,.85,z+.07);cyl(.04,.04,.12,'#3a86ff',x+.25,.77,z-.25,8);box(.25,.01,.2,'#f1e3c6',x+.2,.77,z+.2)}
box(.85,1.75,.7,'#c0392b',13.4,0,-1.2);box(.6,1.1,.02,'#1a1a1a',13.4,.45,-.84);for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(.1,.1,.02,pick(['#ffd166','#06d6a0','#ef476f','#118ab2']),13.2+j*.18,.6+i*.22,-.83);
cyl(.2,.2,.5,'#3b3d42',5,0,-.8,10);cyl(.2,.2,.5,'#2a9d8f',5.5,0,-.8,10);
wallPic(1.1,1.1,new THREE.MeshStandardMaterial({map:T_CHALK}),4.13,.85,-7,Math.PI/2);
plant(4.7,-1,1,'#b5643a');

/* directors' office */
flat(5,3.2,'#7a1f24',9.5,3.2);
box(3,.42,.9,'#2d2a2b',6.75,0,.75);box(3,.55,.25,'#232022',6.75,.4,.36);for(const x of [5.4,8.1])box(.3,.6,.9,'#232022',x,0,.75);
box(1.3,.36,.7,'#5a3a24',6.75,0,2.1);for(let i=0;i<2;i++)box(.3,.01,.22,pick(['#e76f51','#f4f1de']),6.5+i*.45,.37,2.1);cyl(.05,.05,.1,'#fff',7.2,.37,2.25,8);blob(6.75,1.2,3.6,2.2);
shelf(13.65,2.4,-Math.PI/2,2.4);
cyl(.06,.12,.6,'#5a3a24',13.2,0,8.2,8);ball(.26,'#3a86ff',13.2,.85,8.2);
box(2.4,.7,.45,'#3a2618',9.25,0,8.55);plant(8.6,8.55,.7,'#e8e2d6');box(.3,.22,.03,'#c9a227',9.6,.7,8.5);box(.3,.22,.03,'#c9a227',10.1,.7,8.5);
cyl(.03,.03,1.5,'#2b2d30',4.55,0,2.6,6);for(let i=0;i<3;i++){const a=i*2.1;cyl(.02,.02,.25,'#2b2d30',4.55+Math.cos(a)*.1,1.35,2.6+Math.sin(a)*.1,4)}box(.3,.5,.15,'#7a1f24',4.65,.95,2.6);
plant(13.3,8.4,1.2,'#e8e2d6');plant(4.7,8.4);plant(4.7,1);
wallPic(2.6,.8,scrMat(signTex),6.75,1.05,.13,0);
wallPic(.55,.7,new THREE.MeshStandardMaterial({map:art('#e76f51','#264653','#e9c46a')}),4.13,.9,7.6,Math.PI/2);
wallPic(.55,.7,new THREE.MeshStandardMaterial({map:art('#2a9d8f','#f4a261','#6d597a')}),12,.9,.13,0);
for(const [x,id] of [[7,'andy'],[11.5,'alex']]){desk(x,6.3,id,'#5a3a24',2,'#4a2c1d',false);laptop(x-.6,6.45,.73,.3,'#2b2d30');box(.14,.18,.02,'#c9a227',x+.75,.73,6.05)}
wallPic(.5,.62,new THREE.MeshStandardMaterial({map:art('#ffd166','#118ab2','#ef476f')}),-6,.95,.11,0);
wallPic(.5,.62,new THREE.MeshStandardMaterial({map:art('#c0392b','#e9c46a','#2a9d8f')}),-10.5,.95,-.11,Math.PI);

/* north wing: corridor, restrooms, game room, server room, studio */
plane(28,2.1,mat('#3c3f46'),0,.02,-10.05);flat(26,.9,'#7a1f24',0,-10.05);
plane(7,5.9,tmat(T_TILE,4,3.4,.6),-10.5,.02,-14.05);plane(10,5.9,mat('#2d4f7c'),-2,.02,-14.05);plane(5,5.9,mat('#7d848b'),5.5,.02,-14.05);plane(6,5.9,tmat(T_HBD,2.4,2.4),11,.02,-14.05);
plant(-13.3,-10.1,.9,'#b5643a');plant(13.3,-10.1,.9,'#b5643a');cyl(.1,.1,.45,'#d62828',13.7,0,-10.8,10);
const doorSign=(txt,x)=>{const t=ctex(256,64,(c,w,h)=>{c.fillStyle='#1b1e22';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='600 30px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,128,34)});wallPic(.9,.22,scrMat(t),x,1.35,-10.99,0)};
doorSign('Restrooms',-8.5);doorSign('Game room',-2);doorSign('Servers',5.5);doorSign('Studio',9.5);
wallPic(.55,.7,new THREE.MeshStandardMaterial({map:art('#2a9d8f','#e76f51','#264653')}),-4.6,.9,-10.99,0);
wallPic(.55,.7,new THREE.MeshStandardMaterial({map:art('#ffd166','#3a86ff','#ef476f')}),1,.9,-10.99,0);
wallPic(.55,.7,new THREE.MeshStandardMaterial({map:art('#6d597a','#e9c46a','#2a9d8f')}),12,.9,-10.99,0);
/* restrooms */
for(const x of [-12.9,-11.5,-10.1]){cyl(.2,.17,.4,'#f4f4f4',x,0,-16.5,14);box(.42,.36,.18,'#f4f4f4',x,.3,-16.85);box(.34,.03,.4,'#e9e9e9',x,.4,-16.5);
  box(.05,1.3,1.7,'#5c7c8a',x-.7,.12,-16.15);box(1.3,1.25,.05,'#6b8c99',x,.12,-15.3);box(.08,.03,.03,'#c9ced3',x+.45,.75,-15.27)}
box(.05,1.3,1.7,'#5c7c8a',-9.4,.12,-16.15);
box(.55,.85,1.9,'#e8e4dc',-13.68,0,-12.9);for(const z of [-12.4,-13.4]){box(.38,.04,.32,'#ffffff',-13.62,.86,z);box(.03,.18,.03,'#b9bec4',-13.85,.86,z)}
box(.03,.62,1.7,'#bfd9e2',-13.88,.98,-12.9);box(.25,.3,.15,'#d9dcdf',-13.85,.95,-14.3);cyl(.15,.12,.35,'#9aa0a6',-8.2,0,-12,10);plant(-7.6,-16.4,.7);
/* game room */
box(2.74,.06,1.5,'#1f5fa8',-2,.68,-14.2);box(2.74,.004,.02,'#fff',-2,.742,-14.2);box(.02,.15,1.62,'#f2f2f2',-2,.74,-14.2);
for(const dx of [-1.1,1.1])for(const dz of [-.6,.6])box(.07,.68,.07,'#2b2d30',-2+dx,0,-14.2+dz);blob(-2,-14.2,3.2,2);
for(const [x,c] of [[-2.8,'#d62828'],[-1.2,'#111']]){cyl(.08,.08,.015,c,x,.745,-13.9,12);box(.03,.015,.1,'#8b5a2b',x,.745,-13.77)}ball(.025,'#ff9f1c',-1.6,.77,-14.4);
const gameT=screenTex('','game');
for(const [x,c,c2] of [[-6.1,'#3a0ca3','#f72585'],[-5.2,'#c1121f','#ffd166']]){box(.7,1.55,.6,c,x,0,-16.6);box(.72,.22,.62,c2,x,1.55,-16.6);box(.6,.18,.3,'#22223b',x,.8,-16.3);
  ball(.035,'#ef233c',x-.12,.99,-16.2);ball(.035,'#4cc9f0',x+.12,.99,-16.2);wallPic(.5,.38,scrMat(gameT),x,1.22,-16.29,0)}
box(.4,.5,1.4,'#2b2d30',.55,0,-15.2);box(.06,.8,1.45,'#111',.6,.5,-15.2);wallPic(1.3,.72,scrMat(screenTex('','game')),.64,.9,-15.2,Math.PI/2);box(.15,.05,.12,'#f4f4f4',.55,.5,-14.7);
box(.9,.42,2,'#3d5a80',2.45,0,-15.2);box(.25,.6,2,'#34506f',2.86,.4,-15.2);for(const z of [-16.25,-14.15])box(.9,.62,.22,'#34506f',2.45,0,z);for(const z of [-15.6,-14.8])box(.7,.14,.75,'#46668f',2.4,.42,z);blob(2.45,-15.2,1.3,2.4);
const bg1=ball(.5,'#e63946',-6.5,.3,-14);bg1.scale.set(1,.6,1);const bg2=ball(.48,'#ffb703',-6.3,.3,-12.6);bg2.scale.set(1,.6,1);
cyl(.2,.2,.03,'#efe9dc',-6.86,1,-15.4,16).rotation.z=Math.PI/2;cyl(.1,.1,.035,'#d62828',-6.86,1,-15.4,16).rotation.z=Math.PI/2;
const neon=ctex(256,96,(c,w,h)=>{c.fillStyle='#0b0b14';c.fillRect(0,0,w,h);c.font='800 54px sans-serif';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ff4d9d';c.shadowBlur=18;c.fillStyle='#ff8fc7';c.fillText('GAME ON',128,50)});
wallPic(1.6,.6,scrMat(neon),-2,1.1,-16.88,0);plant(2.5,-11.7,.9);
/* server room */
const ledG=new THREE.MeshStandardMaterial({color:col('#0a0'),emissive:col('#2bff88'),emissiveIntensity:1.4}),ledB=new THREE.MeshStandardMaterial({color:col('#00a'),emissive:col('#4cc9f0'),emissiveIntensity:1.4});
for(const z of [-16.3,-14.4])for(const x of [3.9,4.8,6.2,7.1]){box(.85,1.5,.8,'#1c1f24',x,0,z);for(let k=0;k<6;k++){box(.7,.02,.01,'#3a3f47',x,.2+k*.22,z+.405);box(.04,.025,.01,rnd()>.5?ledG:ledB,x-.28+rnd()*.5,.26+k*.22,z+.41)}}
box(4.6,.06,.25,'#6c737a',5.5,1.55,-15.35);box(.9,.5,.35,'#e6e9ec',7.5,1,-11.35);
/* studio */
for(let i=0;i<5;i++)for(let j=0;j<2;j++)box(.7,.55,.06,pick(['#264653','#2a9d8f','#e76f51','#f4a261']),9.2+i*.85,.35+j*.62,-16.88);
const onair=ctex(256,80,(c,w,h)=>{c.fillStyle='#3a0000';c.fillRect(0,0,w,h);c.fillStyle='#ff3b3b';c.font='800 48px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ON AIR',128,42)});wallPic(.8,.25,scrMat(onair),13.2,1.4,-16.88,0);
flat(3,2.2,'#a63e2e',11,-14.6);for(const [x,r] of [[10.2,Math.PI/2+.4],[11.8,-Math.PI/2-.4]]){const g=grp(x,-14.6,r);box(.8,.4,.75,'#2d2a2b',0,0,0,g);box(.8,.5,.18,'#232022',0,.4,-.3,g)}
cyl(.3,.3,.04,'#2b2d30',11,.5,-14.6,16);cyl(.04,.04,.5,'#2b2d30',11,0,-14.6,6);for(const x of [10.6,11.4]){cyl(.015,.015,.4,'#1b1b1b',x,.54,-14.6,5);cyl(.035,.035,.1,'#333',x,.94,-14.6,8)}
for(let i=0;i<3;i++){const a=i*2.1,l=cyl(.015,.015,1.3,'#1b1b1b',11+Math.cos(a)*.25,0,-12.3+Math.sin(a)*.25,5);l.rotation.z=Math.cos(a)*.18;l.rotation.x=-Math.sin(a)*.18}
box(.3,.2,.25,'#111',11,1.25,-12.3);cyl(.06,.06,.12,'#222',11,1.3,-12.48,10).rotation.x=Math.PI/2;
const ring=add(new THREE.TorusGeometry(.32,.035,8,28),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:1.2}),12.6,1.5,-12.6);ring.rotation.y=-.6;cyl(.015,.015,1.2,'#1b1b1b',12.6,0,-12.6,5);
plant(8.6,-16.4,.9);
/* terrace */
plane(3.8,6.6,mat('#9c6b43'),-16.1,-.27,-4.8);for(let x=-17.9;x<-14.2;x+=.32)flat(.03,6.6,'#7a5232',x,-4.8,-.268);
for(const z of [-6.6,-3]){box(1.6,.06,.8,'#c49a6c',-16.1,.45,z);for(const dz of [-.65,.65])box(1.6,.05,.3,'#c49a6c',-16.1,.25,z+dz);for(const dx of [-.6,.6])box(.06,.45,.7,'#7a5232',-16.1+dx,-.27,z);
  cyl(.03,.03,.1,'#fff',-16.3,.51,z,8);cyl(.05,.04,.18,'#c0392b',-15.9,.51,z+.1,8)}
for(const [x,z] of [[-17.8,-8],[-14.4,-8],[-17.8,-1.6],[-14.4,-1.6]])box(.14,2.3,.14,'#5a3d26',x,-.27,z);
for(const x of [-17.8,-14.4])box(.16,.14,6.6,'#5a3d26',x,2.03,-4.8);for(let z=-7.9;z<-1.5;z+=.45)box(3.7,.08,.09,'#6b4a2f',-16.1,2.17,z);
plant(-17.6,-.9,.9,'#b5643a');plant(-17.6,-8.6,.9,'#b5643a');
const puddles=[];for(const [x,z,w] of [[-6,12.1,1.6],[9,12.5,1.1],[-14,16.6,2.2],[4,15.8,1.8],[18,12.2,1.3]]){const pm=new THREE.Mesh(new THREE.CircleGeometry(w/2,20),new THREE.MeshStandardMaterial({color:col('#3b4652'),roughness:.05,metalness:.4,transparent:true,opacity:.75}));pm.rotation.x=-Math.PI/2;pm.scale.y=.55;pm.position.set(x,-.265,z);scene.add(pm);puddles.push(pm)}

/* December: tree and string lights (1 Dec to 6 Jan) */
if(XMAS){const x=-13.1,z=-.9;cyl(.08,.1,.3,'#5a3d26',x,0,z,8);[[.75,.9,.2],[.58,.75,.75],[.4,.6,1.2]].forEach(([r,h,y])=>add(new THREE.ConeGeometry(r,h,10),'#1f5e34',x,y+h/2,z));
  const orn=[];for(let k=0;k<22;k++){const t=k*2.4,y=.35+k*.055,r=.7-k*.028;orn.push(ball(.045,pick(['#d62828','#ffd166','#4cc9f0','#f4f4f4']),x+Math.cos(t)*r,y,z+Math.sin(t)*r))}
  add(new THREE.OctahedronGeometry(.12),bulbMat,x,1.9,z);for(const [dx,dz,c] of [[.5,.3,'#d62828'],[-.3,.5,'#2a9d8f'],[.4,-.4,'#ffd166']])box(.28,.22,.28,c,x+dx,0,z+dz);
  const lm=[new THREE.MeshStandardMaterial({color:0,emissive:col('#ff4d4d'),emissiveIntensity:1.6}),new THREE.MeshStandardMaterial({color:0,emissive:col('#ffd166'),emissiveIntensity:1.6}),new THREE.MeshStandardMaterial({color:0,emissive:col('#4cc9f0'),emissiveIntensity:1.6}),new THREE.MeshStandardMaterial({color:0,emissive:col('#7ee787'),emissiveIntensity:1.6})];
  for(let x2=-13.8;x2<1.4;x2+=.35)if(x2<-8||x2>-6)add(new THREE.SphereGeometry(.035,8,6),lm[Math.floor((x2+20)*3)%4],x2,1.55+Math.sin(x2*4)*.04,.08);
  for(let z2=-8.8;z2<-.2;z2+=.35)add(new THREE.SphereGeometry(.035,8,6),lm[Math.floor((z2+20)*3)%4],-3.86,1.55+Math.sin(z2*4)*.04,z2)}
/* ---------- lights ---------- */
[[-10.5,2.6,-14,9,1.2],[-2,2.6,-14,11,1.4],[5.5,2.6,-14,7,1],[11,2.6,-14,9,1.3],[-9,2.6,4.5,13,1.3],[-1,2.6,4.5,12,1.2],[-9,2.6,-4.5,11,1.4],[0,2.6,-4.5,10,1.3],[9,2.6,-4.5,11,1.3],[9,2.6,4.5,11,1.4]].forEach(p=>plight(...p));
const hemi=new THREE.HemisphereLight(0xffffff,0x444444,.7);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.position.set(-16,30,14);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-21,right:21,top:20,bottom:-20,near:1,far:110});sun.target.position.set(0,0,-4);scene.add(sun.target);sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;scene.add(sun);

/* merge static meshes per material: thousands of props, few draw calls */
(function(){const U=THREE.BufferGeometryUtils;if(!U)return;scene.updateMatrixWorld(true);const gs=new Map();
  for(const m of statics){const k=m.material.uuid+'|'+(m.castShadow?1:0);if(!gs.has(k))gs.set(k,[]);gs.get(k).push(m)}
  for(const list of gs.values()){if(list.length<2)continue;
    const geos=list.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrixWorld);
      for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g});
    const mg=U.mergeBufferGeometries(geos);if(!mg)continue;
    const o=new THREE.Mesh(mg,list[0].material);o.castShadow=list[0].castShadow;o.receiveShadow=true;o.renderOrder=list[0].renderOrder;scene.add(o);
    list.forEach(m=>{m.parent.remove(m);m.geometry.dispose()});geos.forEach(g=>g.dispose())}})();
STATIC=false;

/* ---------- people ---------- */
const team=[
 {id:'noor',name:'Noor',role:'Project lead',color:'#f4a259',pants:'#3b3f4a',skin:'#f1c8a5',hair:'#3b2416',hs:'long',x:-12.5,row:1,
  brief:'Leidt klantprojecten van W&V Websites van intake tot livegang, zoals De Buurt Fietsenmaker en de nieuwe site van Van Doorn Schreuder. Houdt de planning en de klant op de hoogte.',
  quick:['Schrijf een projectbrief voor een nieuwe klant', 'Stuur De Buurt Fietsenmaker een update', 'Plan de bouw van Van Doorn Schreuder']},
 {id:'hunter',name:'Hunter',role:'Sales & quotes',color:'#ffbe0b',pants:'#2b2f3a',skin:'#e2a982',hair:'#5a3a22',hs:'short',glasses:1,x:-9.5,row:1,
  brief:'Zoekt elke werkdag nieuwe klanten: Andy rond Vinkeveen, Alex rond Dongen. Schrijft korte, vriendelijke en persoonlijke mails (de klant bepaalt de prijs), nooit kritisch en nooit met ongecontroleerde info. Andy belt en werkt de status bij.',
  quick:['Zoek 10 bedrijven rond Vinkeveen', 'Zoek 10 bedrijven rond Dongen', 'Schrijf een mail voor een eenmanszaak']},
 {id:'sanne',name:'Sanne',role:'Design',color:'#e05297',pants:'#2f3640',skin:'#e8b48f',hair:'#d9a441',hs:'bun',x:-6.5,row:1,
  brief:'Ontwerpt de sites en de eigen uitstraling van W&V: layouts, stijlgidsen, portfolio-items en een high-end gevoel in het portaal.',
  quick:['Zet De Buurt Fietsenmaker in het portfolio', 'Ontwerp de startpagina van Van Doorn Schreuder', 'Maak het dashboard strakker']},
 {id:'daan',name:'Daan',role:'Frontend',color:'#3a86ff',pants:'#283044',skin:'#c68863',hair:'#1d1d1d',hs:'curly',x:-3.5,row:1,
  brief:"Bouwt de sites: responsive pagina's, formulieren en koppelingen. Nu de nieuwe site van Van Doorn Schreuder Infra met een zakelijke en particuliere kant.",
  quick:['Bouw de startpagina zakelijk/particulier', 'Bouw de planningstool met duur per klus', 'Maak wenvwebsites.nl sneller']},
 {id:'sem',name:'Sem',role:'Hosting & backend',color:'#8338ec',pants:'#2b2b33',skin:'#f3cfb3',hair:'#2b2b2b',hs:'buzz',x:-.5,row:1,
  brief:'Houdt alles online: hosting bij TransIP, domeinen, SSL, mail (info@wenvwebsites.nl) en automatische updates via GitHub.',
  quick:['Controleer SSL en back-ups', 'Controleer de automatische updates', 'Koppel Windsor.ai aan het portaal']},
 {id:'lotte',name:'Lotte',role:'Client support',color:'#ff70a6',pants:'#3a3a46',skin:'#f6d1b8',hair:'#b5651d',hs:'pony',x:-12.5,row:2,
  brief:'Eerste aanspreekpunt na de livegang: vragen, wijzigingsverzoeken en nieuwe aanvragen via het formulier.',
  quick:['Beantwoord nieuwe aanvragen', 'Schrijf een welkomstmail voor nieuwe klanten', 'Vraag De Buurt Fietsenmaker om feedback']},
 {id:'mila',name:'Mila',role:'SEO & copy',color:'#1fb5a4',pants:'#40394a',skin:'#8d5b3e',hair:'#120c08',hs:'long',x:-9.5,row:2,
  brief:'Schrijft Nederlandse teksten en zorgt dat sites gevonden worden: paginateksten, meta-titels, lokale SEO en het Google Bedrijfsprofiel.',
  quick:['Werk het Google Bedrijfsprofiel bij', 'Schrijf lokale SEO-teksten voor Vinkeveen en Dongen', 'Schrijf de vacaturetekst voor Van Doorn Schreuder']},
 {id:'fenna',name:'Fenna',role:'Socials & content',color:'#fb5607',pants:'#2f3542',skin:'#eac0a0',hair:'#e8c07d',hs:'long',x:-6.5,row:2,
  brief:'Doet de eigen socials van W&V als @wenvwebsites: Instagram is live, Facebook, LinkedIn en TikTok volgen.',
  quick:['Plan de Instagram-posts voor volgende week', 'Post De Buurt Fietsenmaker als case', 'Zet de Facebook-pagina klaar']},
 {id:'iris',name:'Iris',role:'Analytics',color:'#00b4d8',pants:'#2d3142',skin:'#d9a07a',hair:'#2a1a12',hs:'bun',glasses:1,x:-3.5,row:2,
  brief:'Meet wat werkt: de Google Ads-campagne (€10 per dag over Vinkeveen en Dongen), SEO en de cijfers in het portaal.',
  quick:['Bekijk de Google Ads-resultaten van deze week', 'Verdeel het Ads-budget per regio', 'Maak een dashboard voor Ads en SEO']},
 {id:'bram',name:'Bram',role:'QA',color:'#7cb342',pants:'#33373f',skin:'#f0c9a8',hair:'#8a4b22',hs:'short',x:-.5,row:2,
  brief:'Test elke site voor de livegang: telefoon, tablet, browsers, formulieren, snelheid en toegankelijkheid.',
  quick:['Test wenvwebsites.nl op mobiel', 'Test alle formulieren op klantsites', 'Doe een toegankelijkheidscheck']}];
const dirs=[
 {id:'andy',name:'Andy',role:'Director',color:'#ff6b4a',jacket:'#262b36',pants:'#1f2a36',skin:'#f0c7a4',hair:'#4a3020',hs:'short',dx:7,side:8.4,k:0},
 {id:'alex',name:'Alex',role:'Director',color:'#7b61ff',jacket:'#33293f',pants:'#22262e',skin:'#eabf9b',hair:'#2a1c12',hs:'short',dx:11.5,side:12.9,k:1}];
const AISLE={1:4.7,2:8.2};
const people=[...dirs,...team];
const SHOW=document.documentElement.dataset.mode==='showcase',NLUI=true;
const LOOK={noor:{wear:'cardigan',inner:'#f4f1de',hs:'long'},hunter:{wear:'shirt',hs:'side',glasses:1,beard:1},sanne:{wear:'tee',hs:'bun',shoe:'#f4f4f4'},
 daan:{wear:'hoodie',hs:'curly',phones:1},sem:{wear:'hoodie',hs:'buzz',beard:1,phones:1},lotte:{wear:'sweater',hs:'pony'},mila:{wear:'shirt',hs:'afro'},
 fenna:{wear:'tee',hs:'bob',shoe:'#f4f4f4'},iris:{wear:'cardigan',inner:'#ffffff',hs:'bun',glasses:1},bram:{wear:'tee',hs:'short',phones:1},
 andy:{wear:'blazer',hs:'side'},alex:{wear:'blazer',hs:'short',beard:1}};
people.forEach(a=>Object.assign(a,LOOK[a.id]));
/* characters: smooth shading, jointed limbs, faces, clothing */
const cmc={};const cmat=c=>cmc[c]||(cmc[c]=new THREE.MeshStandardMaterial({color:col(c),roughness:.72}));
const GC={};const geo=(k,f)=>GC[k]||(GC[k]=f());
function P(g,c,x,y,z,p){const o=new THREE.Mesh(g,typeof c==='string'?cmat(c):c);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o}
const SG=r=>geo('s'+r,()=>new THREE.SphereGeometry(r,18,14)),CG=(a,b,h)=>geo('c'+a+b+h,()=>new THREE.CylinderGeometry(a,b,h,16)),BG=(w,h,d)=>geo('b'+w+h+d,()=>new THREE.BoxGeometry(w,h,d));
const pivot=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
function build(a,i){
  a.i=i;a.done=0;a.state='idle';a.task='';a.note='';a.wait=0;a.queue=[];a.ph=0;a.breakT=(SHOW?15:40)+rnd()*(SHOW?120:260);
  const g=new THREE.Group();scene.add(g);a.g=g;const body=pivot(g,0,0,0);const L=a.L={body};
  const top=a.jacket||a.color,sk=a.skin,dk=new THREE.Color(sk).multiplyScalar(.86).getStyle(),hair=a.hair;
  for(const s of [-1,1]){const hip=pivot(body,s*.105,.74,0);P(CG(.1,.086,.38),a.pants,0,-.19,0,hip);const knee=pivot(hip,0,-.38,0);
    P(CG(.086,.07,.3),a.pants,0,-.15,0,knee);P(BG(.16,.09,.29),a.shoe||'#23242a',0,-.315,.05,knee);P(BG(.17,.035,.3),'#f1f1f1',0,-.355,.05,knee);
    L[s<0?'hl':'hr']=hip;L[s<0?'kl':'kr']=knee}
  const hips=P(CG(.2,.2,.18),a.pants,0,.8,0,body);hips.scale.z=.72;const belt=P(CG(.204,.204,.035),'#2a2a2e',0,.89,0,body);belt.scale.z=.73;
  const tor=P(CG(.25,.205,.5),top,0,1.13,0,body);tor.scale.z=.7;
  for(const s of [-1,1])P(SG(.1),top,s*.235,1.3,0,body);
  P(CG(.065,.07,.12),sk,0,1.42,0,body);
  const w=a.wear;
  if(w==='blazer'){P(BG(.15,.4,.02),'#f4f4f4',0,1.17,.158,body);P(BG(.06,.34,.025),a.color,0,1.15,.168,body);P(BG(.07,.05,.03),a.color,0,1.33,.165,body);
    for(const s of [-1,1]){const l=P(BG(.07,.3,.02),'#1b1f27',s*.085,1.22,.165,body);l.rotation.z=s*.32}P(SG(.018),'#c9a227',.0,.98,.16,body)}
  else if(w==='hoodie'){const hd=P(geo('tor',()=>new THREE.TorusGeometry(.15,.055,10,20)),top,0,1.36,-.08,body);hd.rotation.x=1.25;
    P(BG(.26,.12,.02),new THREE.Color(top).multiplyScalar(.85).getStyle(),0,.98,.15,body);for(const s of [-1,1])P(CG(.008,.008,.16),'#f4f4f4',s*.05,1.25,.165,body)}
  else if(w==='shirt'){for(const s of [-1,1]){const c=P(BG(.09,.05,.06),'#ffffff',s*.06,1.37,.1,body);c.rotation.z=s*.5}for(let k=0;k<4;k++)P(SG(.012),'#e9e9e9',0,1.27-k*.1,.162,body)}
  else if(w==='cardigan'){P(BG(.13,.46,.02),a.inner,0,1.13,.158,body);for(let k=0;k<3;k++)P(SG(.013),'#d9c9a8',.08,1.24-k*.12,.16,body)}
  else if(w==='sweater'){const c=P(geo('crew',()=>new THREE.TorusGeometry(.085,.025,8,18)),new THREE.Color(top).multiplyScalar(.82).getStyle(),0,1.38,0,body);c.rotation.x=Math.PI/2}
  else{P(BG(.14,.1,.02),'#ffffff',0,1.2,.16,body);P(BG(.1,.06,.022),a.color,0,1.2,.162,body)}
  if(a.role!=='Director'){for(const s of [-1,1]){const l=P(BG(.012,.3,.012),'#1b1b1b',s*.06,1.2,.163,body);l.rotation.z=s*.2}P(BG(.08,.1,.01),'#ffffff',0,1.02,.168,body);P(BG(.08,.025,.012),a.color,0,1.06,.169,body)}
  const short=w==='tee';
  for(const s of [-1,1]){const sh=pivot(body,s*.29,1.3,0);P(CG(.066,.058,.3),top,0,-.15,0,sh);const el=pivot(sh,0,-.3,0);
    P(CG(.056,.048,.25),short?sk:top,0,-.125,0,el);if(!short)P(CG(.05,.05,.03),'#f4f4f4',0,-.25,0,el);P(SG(.058),sk,0,-.29,0,el);
    L[s<0?'sl':'sr']=sh;L[s<0?'el':'er']=el;sh.rotation.z=s*.06}
  L.cup=P(CG(.045,.04,.1),'#ffffff',0,-.31,.07,L.er);L.cup.visible=false;
  const hd=L.hd=pivot(body,0,1.66,0);
  P(SG(.235),sk,0,0,0,hd).scale.set(.96,1.05,.96);
  for(const s of [-1,1]){P(SG(.05),sk,s*.224,-.01,0,hd).scale.set(.5,1,.8);P(SG(.042),'#ffffff',s*.08,.01,.2,hd).scale.set(1,1.1,.5);P(SG(.024),'#20160f',s*.08,.006,.218,hd);
    const b=P(BG(.08,.02,.02),hair,s*.08,.078,.212,hd);b.rotation.z=-s*.12;P(SG(.03),'#f2a0a0',s*.13,-.07,.19,hd).scale.set(1,.6,.4)}
  P(SG(.032),dk,0,-.035,.228,hd);P(BG(.075,.014,.02),'#8a4038',0,-.1,.214+(a.beard?.03:0),hd);
  const hs=a.hs;
  if(hs==='afro')P(SG(.33),hair,0,.11,-.05,hd);
  else{const cap=P(SG(.25),hair,0,.055,-.025,hd);cap.scale.set(hs==='bob'?1.08:1,hs==='buzz'?.74:.82,hs==='bob'?1.08:1.02);
    if(hs==='short'||hs==='side'){const f=P(BG(.34,.07,.12),hair,hs==='side'?.04:0,.17,.16,hd);f.rotation.x=-.35;if(hs==='side')f.rotation.z=-.18}
    if(hs==='long'){P(BG(.44,.52,.14),hair,0,-.22,-.15,hd);for(const s of [-1,1])P(BG(.08,.38,.1),hair,s*.205,-.12,.02,hd)}
    if(hs==='bob')for(const s of [-1,1])P(BG(.1,.27,.3),hair,s*.215,-.07,-.03,hd);
    if(hs==='bun')P(SG(.11),hair,0,.27,-.14,hd);
    if(hs==='pony'){P(SG(.08),hair,0,.12,-.25,hd);const t=P(CG(.06,.03,.32),hair,0,-.1,-.29,hd);t.rotation.x=.2}
    if(hs==='curly')for(let k=0;k<12;k++){const t=k/12*Math.PI*2;P(SG(.09),hair,Math.cos(t)*.2,.15+Math.sin(k*1.7)*.05,Math.sin(t)*.18-.03,hd)}}
  if(a.beard){P(SG(.2),hair,0,-.12,.06,hd).scale.set(.95,.55,.85)}
  if(a.glasses){for(const s of [-1,1]){const r=P(geo('gl',()=>new THREE.TorusGeometry(.055,.009,6,16)),'#1a1a1a',s*.08,.01,.232,hd)}P(BG(.05,.01,.01),'#1a1a1a',0,.02,.235,hd)}
  if(a.phones){P(geo('hp',()=>new THREE.TorusGeometry(.255,.022,6,22,Math.PI)),'#1b1b1b',0,.02,-.01,hd);for(const s of [-1,1]){const c=P(CG(.07,.07,.06),'#1b1b1b',s*.24,-.01,0,hd);c.rotation.z=Math.PI/2}}
  if(XMAS){if(i%2===0){const h=pivot(hd,0,.2,-.02);h.rotation.z=-.25;h.rotation.x=-.15;P(geo('santa',()=>new THREE.ConeGeometry(.2,.42,16)),'#d62828',0,.2,0,h);
      const tr=P(geo('trim',()=>new THREE.TorusGeometry(.2,.05,8,20)),'#ffffff',0,0,0,h);tr.rotation.x=Math.PI/2;P(SG(.06),'#ffffff',0,.43,0,h)}
    else{for(const s of [-1,1]){const an=pivot(hd,s*.12,.2,0);an.rotation.z=-s*.35;P(CG(.022,.025,.3),'#6b4423',0,.15,0,an);for(const k of [.12,.22]){const b=P(CG(.016,.018,.12),'#6b4423',s*.05,k,0,an);b.rotation.z=-s*.9}}}}
  a.blob=blob(0,0,.8,.8);
  const t=document.createElement('div');t.style.setProperty('--c',a.color);
  t.innerHTML=`<div class="r"><i></i><b>${esc(a.name)}</b><span class="ro">${esc(roleOf(a))}</span><span class="st"></span></div><div class="t"></div>`;a.st=t.querySelector('.st');
  t.onclick=()=>select(a);tagsEl.appendChild(t);a.tag=t;a.tt=t.querySelector('.t');sit(a)}
const NL={'Project lead':'Projectleider','Sales & quotes':'Sales & offertes','Design':'Design','Frontend':'Frontend','Hosting & backend':'Hosting & backend','Client support':'Klantenservice',
 'SEO & copy':'SEO & teksten','Socials & content':'Socials & content','Analytics':'Analytics','QA':'Testen','Director':'Directeur'};
function roleOf(a){return NL[a.role]||a.role}
const say=(en,nl)=>nl;
team.forEach((a,i)=>{a.seat={x:a.x,z:ROWZ[a.row]+.9};a.scr=screens[a.x+'_'+a.row];build(a,i)});
dirs.forEach((d,i)=>{d.seat={x:d.dx,z:7.2};d.scr=screens[d.id];build(d,i+20)});
people.forEach(a=>{const m=a.scr;m.color.set(0x000000);m.emissive.set(0xffffff);m.emissiveMap=scrTex(SCRK[a.id]);m.needsUpdate=true});
const byId=id=>people.find(a=>a.id===id);
function seatAt(a,x,z,r){a.seated=true;a.g.position.set(x,-.3,z);a.g.rotation.y=r}
function sit(a){a.state='idle';a.task='';a.note='';seatAt(a,a.seat.x,a.seat.z,Math.PI);if(a.queue.length)a.queue.shift()()}
function walk(a,path,cb){a.state='walk';a.seated=false;a.g.position.y=0;a.path=path.map(p=>({...p}));a.cb=cb}
const face=(a,b)=>{a.g.rotation.y=Math.atan2(b.g.position.x-a.g.position.x,b.g.position.z-a.g.position.z)};
const backOf=(a,path)=>path.slice(0,-1).reverse().concat([{...a.seat}]);
/* director routes: out from behind the desk, through the door into the office */
const dOut=d=>[{x:d.side,z:d.seat.z},{x:d.side,z:4.5}];
const toAgent=(d,a)=>{const z=AISLE[a.row];return [...dOut(d),{x:4.6,z:4.5},{x:2.3,z:4.6},...(a.row===2?[{x:2.3,z:z}]:[]),{x:a.seat.x-.85,z},{x:a.seat.x-.85,z:a.seat.z+.15}]};
function errand(d,path,wait,note,onAt){const go=()=>{d.note=note;walk(d,path,()=>{d.state='talk';onAt&&onAt();d.wait=wait;
  d.after=()=>{d.note=say('Heading back','Terug');walk(d,backOf(d,path),()=>sit(d))}})};d.state==='idle'?go():d.queue.push(go)}
let dirTurn=0;
function pickDir(){const free=dirs.filter(d=>d.state==='idle'&&!d.queue.length);
  const d=free.length===1?free[0]:dirs[dirTurn%2];dirTurn=dirs.indexOf(d)+1;return d}

/* ---------- getting up: only for coffee, the restroom, a game or a meeting ---------- */
const toHub=a=>a.role==='Director'?[...dOut(a),{x:4.6,z:4.5},{x:2.3,z:4.5},{x:2.3,z:-.5}]:[{x:a.seat.x,z:AISLE[a.row]},{x:2.3,z:AISLE[a.row]},{x:2.3,z:-.5}];
const WINGP=[{x:2.3,z:-8.3},{x:2.5,z:-9.4},{x:2.5,z:-10.1}];
const GR=[...WINGP,{x:-2,z:-10.1},{x:-2,z:-11.9}];
const SPOTS={
 coffee:[5.6,6.4,7.2,8].map(x=>({x,z:-7.65,r:Math.PI,act:'coffee',via:[{x:2.3,z:-3.5},{x:5,z:-3.5},{x:5.4,z:-6.8}]})),
 toilet:[-12.9,-11.5,-10.1].map(x=>({x,z:-14.6,r:Math.PI,act:'hide',hz:-16.1,via:[...WINGP,{x:-8.5,z:-10.1},{x:-8.5,z:-11.9},{x,z:-13.6}]})),
 game:[{x:-3.95,z:-14.2,r:Math.PI/2,act:'play',via:[...GR,{x:-3.95,z:-12.4}]},{x:-.05,z:-14.2,r:-Math.PI/2,act:'play',via:[...GR,{x:-.05,z:-12.4}]},
  {x:-6.1,z:-15.85,r:Math.PI,act:'play',via:[...GR,{x:-5.65,z:-12.4}]},{x:-5.2,z:-15.85,r:Math.PI,act:'play',via:[...GR,{x:-5.2,z:-12.4}]},
  {x:2.3,z:-15.6,r:-Math.PI/2,act:'sitplay',via:[...GR,{x:1.6,z:-12.4},{x:1.6,z:-15.6}]},{x:2.3,z:-14.8,r:-Math.PI/2,act:'sitplay',via:[...GR,{x:1.6,z:-12.4},{x:1.6,z:-14.8}]}],
 meet:[...[-1.65,-.55,.55,1.65].map(x=>({x,z:-3.75,r:Math.PI,act:'meet',via:[{x:2.3,z:-2.8},{x,z:-2.8}]})),...[-1.65,-.55,.55,1.65].map(x=>({x,z:-6.25,r:0,act:'meet',via:[{x:2.3,z:-7.3},{x,z:-7.3}]})),
  {x:-2.9,z:-4.4,r:Math.PI/2,act:'meetstand',via:[{x:2.3,z:-2.8},{x:-2.9,z:-2.8}]},{x:-2.9,z:-5.6,r:Math.PI/2,act:'meetstand',via:[{x:2.3,z:-2.8},{x:-2.9,z:-2.8},{x:-2.9,z:-4.9}]}]};
const LABEL={coffee:say('Coffee break','Koffie'),hide:say('Restroom','Toilet'),play:say('Gaming break','Gamepauze'),sitplay:say('Gaming break','Gamepauze'),meet:say('In a meeting','In overleg'),meetstand:say('In a meeting','In overleg')};
function outing(a,spot,dur){spot.busy=a;const path=[...toHub(a),...spot.via,{x:spot.x,z:spot.z}];a.note=LABEL[spot.act];a.away={spot,path};
  walk(a,path,()=>{a.state='away';a.act=spot.act;a.g.rotation.y=spot.r;a.awayT=dur;
    if(spot.act.startsWith('meet')&&!meeting){comeBack(a);return}
    if(spot.act==='meet'||spot.act==='sitplay')seatAt(a,spot.x,spot.z,spot.r);
    if(spot.act==='hide'){a.g.position.z=spot.hz;a.g.visible=false;a.tag.style.display='none'}
    if(spot.act==='coffee')a.L.cup.visible=true})}
function comeBack(a){const {spot,path}=a.away;spot.busy=null;a.g.visible=true;a.tag.style.display='';a.L.cup.visible=false;a.g.position.set(spot.x,0,spot.z);a.act='';a.away=null;
  a.note=say('Back to the desk','Terug naar de plek');walk(a,backOf(a,path),()=>sit(a))}
const free=l=>l.filter(s=>!s.busy);
function takeBreak(a){const r=rnd(),busy=a.role!=='Director'&&openOf(a).length&&!SHOW;let k='coffee';
  if(r>.45&&r<.7)k='toilet';else if(r>=.7)k=busy?'coffee':'game';
  const f=free(SPOTS[k]);if(!f.length)return;const sp=pick(f);
  outing(a,sp,k==='coffee'?14+rnd()*10:k==='toilet'?12+rnd()*8:30+rnd()*40)}
let meeting=null;
function join(a){if(!meeting)return;if(a.state==='idle'||a.state==='work'){const f=free(SPOTS.meet);if(f.length)outing(a,f[0],Infinity)}else a.queue.push(()=>join(a))}
function startMeeting(ids){if(meeting||!ids.length)return;meeting={ids};ids.forEach(id=>join(byId(id)));
  if(!SHOW)api({a:'overleg',ids}).then(j=>apply(j)).catch(()=>{});renderMeet()}
function endMeeting(){if(!meeting)return;meeting=null;for(const a of people)if(a.state==='away'&&a.act&&a.act.startsWith('meet'))comeBack(a);if(!SHOW)api({a:'overleg',ids:[ME],stop:1}).then(j=>apply(j)).catch(()=>{});renderMeet()}

/* ---------- echte taken en activiteit uit het portaal ---------- */
let tasks=[],events=[],CSRF='',ME='andy',HUN={laatst:0,prospects:0,gemaild7:0,antwoord:0},known=new Set(),seenT=0,firstLoad=true;
const openOf=a=>{const o=tasks.filter(t=>t.voor===a.id&&t.status==='open').map(t=>({txt:t.txt}));
  if(a.id==='hunter'&&!o.length&&Date.now()/1000-HUN.laatst<1200)o.push({txt:'Prospects zoeken en mailen'});return o};
const logEl=$('#log');
const now=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const hm=t=>{const d=new Date(t*1000),td=new Date();return (d.toDateString()===td.toDateString()?'':d.getDate()+'-'+(d.getMonth()+1)+' ')+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
let local=[];
function renderLog(){const all=[...local,...events].sort((a,b)=>b.t-a.t).slice(0,50);
  logEl.innerHTML=all.length?all.map(l=>{const a=byId(l.who);return `<li><time>${esc(hm(l.t))}</time><span>${a?`<b style="--c:${a.color}">${esc(a.name)}</b> `:''}${esc(l.txt)}</span></li>`}).join(''):'<li class="empty">Nog geen activiteit.</li>'}
function log(a,txt){local.unshift({t:Date.now()/1000,who:a?a.id:'',txt:String(txt)});local=local.slice(0,20);renderLog()}
function renderTasks(){const open=tasks.filter(t=>t.status==='open'),done=tasks.filter(t=>t.status==='klaar');
  $('#tcount').textContent=`${open.length} open · ${done.length} klaar`;
  $('#tasks').innerHTML=open.length?open.map(t=>{const a=byId(t.voor);return `<li style="--c:${a.color}"><i></i><span><b>${esc(a.name)}</b> ${esc(t.txt)}</span><button data-done="${esc(t.id)}">Klaar</button><button class="x" data-del="${esc(t.id)}" aria-label="Taak verwijderen">×</button></li>`}).join(''):'<li class="empty">Geen open taken. Iedereen is vrij.</li>';
  $('#done').innerHTML=done.slice(-12).reverse().map(t=>{const a=byId(t.voor);return `<li style="--c:${a.color}"><i></i><span><b>${esc(a.name)}</b> ${esc(t.txt)}</span><button class="x" data-del="${esc(t.id)}" aria-label="Taak verwijderen">×</button></li>`}).join('');
  team.forEach(a=>a.done=tasks.filter(t=>t.voor===a.id&&t.status==='klaar').length)}
function renderKpis(){$('#kpis').innerHTML=[[HUN.prospects,'prospects bij Hunter'],[HUN.gemaild7,'mails in 7 dagen'],[HUN.antwoord,'hebben gereageerd'],[STATE.nieuw,'nieuwe aanvragen'],[STATE.bezoek,'bezoekers vandaag'],[tasks.filter(t=>t.status==='open').length,'open taken']]
  .map(([n,l])=>`<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')}
const STATE={nieuw:0,bezoek:0};
/* someone walks over to a director with news */
function visitDir(a,d,note){const go=()=>{const z=AISLE[a.row],path=[{x:a.seat.x,z},{x:2.3,z},{x:2.3,z:4.5},{x:4.6,z:4.5},{x:d.side,z:4.5},{x:d.side,z:6.85}];a.note=note;
    walk(a,path,()=>{a.state='talk';face(a,d);a.wait=3.5;a.after=()=>{a.note='Terug naar de plek';walk(a,backOf(a,path),()=>sit(a))}})};
  a.state==='idle'||a.state==='work'?go():a.queue.push(go)}
function apply(j,fromPoll){if(!j||!j.ok)return;CSRF=j.csrf;ME=j.me;HUN=j.hunter;STATE.nieuw=j.aanvragen.nieuw;STATE.bezoek=j.bezoek.vandaag;
  for(const id in j.briefs){const a=byId(id);if(a&&typeof j.briefs[id]==='string'&&j.briefs[id]&&!(document.activeElement===$('#brief')&&sel===a))a.brief=j.briefs[id]}
  const before=new Set(tasks.map(t=>t.id));tasks=j.taken;
  if(fromPoll&&!firstLoad){for(const t of tasks)if(!before.has(t.id)&&!known.has(t.id)&&t.status==='open'){const d=byId(t.door),A=byId(t.voor);if(d&&A&&d.id!==ME)errand(d,toAgent(d,A),1.8,`Taak voor ${A.name}`,()=>face(d,A))}
    for(const e of j.events)if(e.t>seenT){if(e.soort==='hunter-antwoord')visitDir(byId('hunter'),byId(e.naar)||dirs[0],'Er is een reactie!');
      if(e.soort==='aanvraag')visitDir(byId('lotte'),byId(e.naar)||dirs[0],'Nieuwe aanvraag!')}}
  tasks.forEach(t=>known.add(t.id));events=j.events;seenT=Math.max(seenT,...events.map(e=>e.t),j.nu-1);firstLoad=false;
  renderTasks();renderLog();renderKpis();if(document.activeElement!==$('#brief'))renderBrief()}
async function api(body){const r=await fetch('team-api.php',body?{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,csrf:CSRF})}:{credentials:'same-origin'});
  if(r.status===401){location.href='./';return null}return r.json()}
async function poll(){try{apply(await api(),true)}catch(e){}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-done],[data-del]');if(!b)return;b.disabled=true;
  try{apply(await api({a:b.dataset.done?'klaar':'weg',id:b.dataset.done||b.dataset.del}))}catch(err){b.disabled=false}});

/* ---------- briefing and giving tasks ---------- */
let sel=team[0];
$('#who').innerHTML=team.map(a=>`<option value="${a.id}">${esc(a.name)} · ${esc(roleOf(a))}</option>`).join('');
function renderBrief(){const a=sel;$('#who').value=a.id;$('#av').style.setProperty('--c',a.color);$('#av').textContent=a.name[0];
  $('#bname').textContent=`${a.name} · ${roleOf(a)}`;$('#brief').value=a.brief;
  $('#presets').innerHTML=a.quick.map(q=>`<button type="button">${esc(q)}</button>`).join('');
  $('#routines').textContent=openOf(a).length?`Werkt aan ${openOf(a).length} open ${openOf(a).length>1?'taken':'taak'}.`:'Nu geen open taken.'}
function select(a){if(a.role!=='Director'){sel=a;renderBrief()}focus(a)}
setInterval(()=>{if(document.activeElement!==$('#brief'))$('#routines').textContent=openOf(sel).length?`Werkt aan ${openOf(sel).length} open ${openOf(sel).length>1?'taken':'taak'}.`:'Nu geen open taken.'},1500);
$('#who').addEventListener('change',e=>{sel=byId(e.target.value);renderBrief()});
let bT;$('#brief').addEventListener('input',e=>{sel.brief=e.target.value;const a=sel;clearTimeout(bT);bT=setTimeout(()=>api({a:'brief',voor:a.id,txt:a.brief}).catch(()=>{}),700)});
function give(A,txt){txt=txt.trim();if(!txt)return;const d=byId(ME)||pickDir();
  $('#sent').textContent=`${d.name} loopt naar ${A.name}.`;
  api({a:'taak',voor:A.id,txt}).then(j=>{if(!j)return;const nt=j.taken.filter(t=>!known.has(t.id));nt.forEach(t=>known.add(t.id));
    const held=nt.map(t=>t.id);j.taken=j.taken.map(t=>held.includes(t.id)?{...t,status:'onderweg'}:t);apply(j);
    errand(d,toAgent(d,A),1.8,`Taak voor ${A.name}`,()=>{face(d,A);d.done++;tasks.forEach(t=>{if(held.includes(t.id))t.status='open'});renderTasks();log(A,`pakt op: ${txt}`)})}).catch(()=>{$('#sent').textContent='Opslaan lukte niet. Ververs de pagina.'})}
$('#give').addEventListener('submit',e=>{e.preventDefault();give(sel,$('#cmd').value);$('#cmd').value=''});
$('#presets').addEventListener('click',e=>{const b=e.target.closest('button');if(b)give(sel,b.textContent)});
$('#bcall').onclick=()=>{const a=sel,d=byId(ME)||pickDir();log(d,`loopt naar ${a.name} voor de brief`);
  errand(d,toAgent(d,a),3,`${a.name} briefen`,()=>{face(d,a);log(a,'is gebrieft over de rol')});$('#sent').textContent=`${d.name} loopt naar ${a.name} om te briefen.`};

const status=a=>({work:'Werkt aan: '+a.task,walk:a.note||'Onderweg',talk:a.note||'In gesprek',stand:a.note||'In gesprek',away:a.note||'Even weg',
  idle:a.role==='Director'?'Op kantoor':'Vrij'})[a.state]+(a.queue.length?` · ${a.queue.length} wacht`:'');
function renderTeam(){$('#team').innerHTML=people.map(a=>`<button data-id="${a.id}" class="${sel===a||follow===a?'on':''}" style="--c:${a.color}"><span class="av">${esc(a.name[0])}</span><b>${esc(a.name)} · ${esc(roleOf(a))}</b><em>${a.role==='Director'?a.done+' gebracht':openOf(a).length+' open'}</em><s>${esc(status(a))}</s></button>`).join('')}
$('#team').addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(byId(b.dataset.id))});

function sim(dt){if(!dt)return;
  for(const a of people){
    if(a.state==='talk'){a.wait-=dt;if(a.wait<=0){a.state='stand';a.after()}}
    if(a.state==='away'&&a.awayT!==Infinity){a.awayT-=dt;if(a.awayT<=0)comeBack(a)}
    if(a.state==='walk'){const g=a.g.position;let step=2.6*dt;
      while(step>0&&a.path.length){const p=a.path[0],dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz);
        if(d>.001)a.g.rotation.y=Math.atan2(dx,dz);
        if(d<=step){g.x=p.x;g.z=p.z;step-=d;a.path.shift()}else{g.x+=dx/d*step;g.z+=dz/d*step;step=0}}
      a.ph+=dt*8.5;if(!a.path.length){a.state='stand';a.cb&&a.cb()}}
    if((a.state==='idle'||a.state==='work')&&!a.queue.length){a.breakT-=dt;if(a.breakT<=0){a.breakT=(SHOW?90:180)+rnd()*(SHOW?200:360);takeBreak(a)}}}
  for(const a of team)if(a.state==='idle'||a.state==='work'){const o=openOf(a);if(o.length){a.state='work';a.task=o[0].txt+(o.length>1?` (+${o.length-1})`:'')}else{a.state='idle';a.task=''}}
  if(SHOW)showcaseTick(dt)}
const lerp=(a,b,t)=>a+(b-a)*t;
function pose(a){const g=a.g,L=a.L,st=a.state,act=a.act||'';let hl=0,kl=0,hr=0,kr=0,sl=-.05,el=-.15,sr=-.05,er=-.15,bob=0,look=Math.sin(T*.4+a.i*1.7)*.15;
  if(st==='walk'){const s=Math.sin(a.ph);hl=s*.55;hr=-s*.55;kl=Math.max(0,-s)*.8;kr=Math.max(0,s)*.8;sl=-s*.45;sr=s*.45;el=er=-.3;bob=Math.abs(Math.cos(a.ph))*.04;look=0}
  else if(a.seated){hl=hr=-1.52;kl=kr=1.52;
    if(st==='work'){sl=sr=-.55;el=-1+Math.sin(T*20+a.i)*.06;er=-1+Math.sin(T*20+a.i+1.7)*.06;look*=.2}
    else if(act==='meet'){sl=sr=-.45;el=er=-.65;look=Math.sin(T*.7+a.i)*.35}
    else if(act==='sitplay'){sl=sr=-.5;el=-1.15+Math.sin(T*9)*.08;er=-1.15+Math.cos(T*11)*.08;look=0}
    else{sl=sr=-.2;el=er=-.75}}
  else if(st==='away'&&act==='coffee'){sr=-.45;er=-1.6+Math.max(0,Math.sin(T*.8))*.4}
  else if(st==='away'&&act==='play'){sr=-.9+Math.sin(T*7+a.i)*.35;er=-.5;sl=-.6;el=-.6;look=0}
  else if(st==='talk'||st==='stand'||act==='meetstand'){sr=-.6+Math.sin(T*5)*.2;er=-.6}
  L.hl.rotation.x=hl;L.hr.rotation.x=hr;L.kl.rotation.x=kl;L.kr.rotation.x=kr;L.sl.rotation.x=sl;L.sr.rotation.x=sr;L.el.rotation.x=el;L.er.rotation.x=er;
  L.body.position.y=bob;L.hd.rotation.y=look;
  if(a.scr){const on=st==='work'||(a.role==='Director'&&a.seated);a.scr.emissiveIntensity=on?.95*scrK:.06}
  a.blob.position.set(g.position.x,.026,g.position.z);a.blob.visible=g.visible}

/* ---------- camera follow, tags ---------- */
let follow=null,distTo=null;const tmp=new THREE.Vector3(),v=new THREE.Vector3();
function focus(a){follow=a;distTo=homeD*.26;renderTeam()}
controls.addEventListener('start',()=>{if(follow||distTo){follow=null;distTo=null;renderTeam()}});
$('#reset').onclick=()=>{follow={g:{position:HOME}};distTo=homeD;renderTeam()};
function camStep(){const off=cam.position.clone().sub(controls.target);
  if(follow){const p=follow.g.position;tmp.set(p.x,.5,p.z);controls.target.lerp(tmp,.08)}
  if(distTo){const L=off.length();off.setLength(L+(distTo-L)*.08);if(Math.abs(distTo-L)<.05)distTo=null}
  if(follow||distTo)cam.position.copy(controls.target).add(off)}
const place=(el,p,w,h)=>{v.copy(p).project(cam);el.style.transform=`translate(${(v.x*.5+.5)*w}px,${(-v.y*.5+.5)*h}px) translate(-50%,-100%)`};
function tags(){const w=stage.clientWidth,h=stage.clientHeight;stage.classList.toggle('far',cam.position.distanceTo(controls.target)>homeD*.62);
  for(const a of people){const p=a.g.position;place(a.tag,tmp.set(p.x,p.y+2.25,p.z),w,h);
    a.tag.className='tag'+(a.role==='Director'?' dir':'')+(a.state==='work'?' work':'')+(follow===a?' on':'');
    const stt=a.state==='work'?say('Working','Aan het werk'):a.state==='idle'?(a.role==='Director'?say('In office','Op kantoor'):say('Free','Vrij')):(a.note||say('Walking','Onderweg'));if(a.st.textContent!=='· '+stt)a.st.textContent='· '+stt;
    a.tag.dataset.s=a.state==='work'?'w':a.state==='idle'?'i':'a';
    const t=SHOW?'':a.state==='work'?a.task:'';
    if(a.tt.textContent!==t)a.tt.textContent=t;a.tt.style.display=t?'':'none'}}

/* ---------- controls ---------- */
/* ---------- daylight and live weather for Vinkeveen ---------- */
let scrK=1;const LAT=52.21,LON=4.93;
function sunElev(d){const rad=Math.PI/180,day=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5),decl=-23.44*Math.cos(2*Math.PI/365*(day+10))*rad;
  const ha=((d.getUTCHours()+d.getUTCMinutes()/60+LON/15)-12)*15*rad;return Math.asin(Math.sin(LAT*rad)*Math.sin(decl)+Math.cos(LAT*rad)*Math.cos(decl)*Math.cos(ha))/rad}
/* last known: Thu 10 Dec 2026, 16:20, 10°C, cloudy with drizzle around. The page asks Open-Meteo for the current weather where it can. */
let WX={code:3,temp:9.9,wind:26,live:false,wet:true};
const KIND=c=>c<=1?'clear':c===2?'partly':c===3?'cloudy':c===45||c===48?'fog':c>=51&&c<=57?'drizzle':(c>=61&&c<=67)||(c>=80&&c<=82)?'rain':(c>=71&&c<=77)||c===85||c===86?'snow':c>=95?'storm':'cloudy';
const WXNL={clear:'zonnig',partly:'half bewolkt',cloudy:'bewolkt',fog:'mist',drizzle:'motregen',rain:'regen',snow:'sneeuw',storm:'onweer'};
const WXEN={clear:'clear',partly:'partly cloudy',cloudy:'cloudy',fog:'fog',drizzle:'drizzle',rain:'rain',snow:'snow',storm:'storm'};
let wxPick='live',todPick='live';
async function fetchWx(){try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code,wind_speed_10m,precipitation&timezone=Europe%2FAmsterdam`);
  if(!r.ok)throw 0;const j=await r.json(),c=j.current;WX={code:c.weather_code,temp:c.temperature_2m,wind:c.wind_speed_10m,live:true,wet:c.precipitation>0||[51,53,55,61,63,65,80,81,82,95].includes(c.weather_code)};if(typeof applyLight==='function')applyLight()}catch(e){}}
fetchWx();setInterval(fetchWx,15*60*1000);
const DROPS=5000,dropPos=new Float32Array(DROPS*6),dropV=new Float32Array(DROPS);
const outside=()=>{let x,z;do{x=rnd()*90-45;z=rnd()*70-40}while(x>-14.6&&x<14.6&&z>-17.6&&z<9.6);return [x,z]};
for(let k=0;k<DROPS;k++){const [x,z]=outside(),y=rnd()*30;dropPos.set([x,y,z,x,y+.5,z],k*6);dropV[k]=.8+rnd()*.4}
const dropGeo=new THREE.BufferGeometry();dropGeo.setAttribute('position',new THREE.BufferAttribute(dropPos,3));
const rain=new THREE.LineSegments(dropGeo,new THREE.LineBasicMaterial({color:col('#b9c6d4'),transparent:true,opacity:.35}));rain.frustumCulled=false;scene.add(rain);
const FLAKES=3000,flakePos=new Float32Array(FLAKES*3);for(let k=0;k<FLAKES;k++){const [x,z]=outside();flakePos.set([x,rnd()*30,z],k*3)}
const flakeGeo=new THREE.BufferGeometry();flakeGeo.setAttribute('position',new THREE.BufferAttribute(flakePos,3));
const snow=new THREE.Points(flakeGeo,new THREE.PointsMaterial({color:0xffffff,size:.16,transparent:true,opacity:.9}));snow.frustumCulled=false;scene.add(snow);
const cA=new THREE.Color(),cB=new THREE.Color(),mix=(a,b,t)=>cA.copy(col(a)).lerp(col(b),t).clone();
let curKind='cloudy',curWet=true,dayF=1;
function weatherNow(){if(wxPick!=='live')return {kind:wxPick,wet:['drizzle','rain','storm'].includes(wxPick)};const k=KIND(WX.code);return {kind:k,wet:WX.wet||['drizzle','rain','storm'].includes(k)}}
function applyLight(){const el=sunElev(new Date());dayF=todPick==='day'?1:todPick==='dusk'?.45:todPick==='night'?0:Math.min(1,Math.max(0,(el+6)/12));
  const w=weatherNow();curKind=w.kind;curWet=w.wet;
  const cl={clear:0,partly:.35,cloudy:.85,fog:.8,drizzle:.85,rain:.95,snow:.8,storm:1}[w.kind],dusk=(1-Math.abs(2*dayF-1))*(1-cl);
  const sky=mix('#15211a',lerpHex(cl),dayF);if(dusk>0)sky.lerp(col('#c98a6a'),dusk*.35);
  scene.background=sky;scene.fog.color=sky;stage.style.background='#'+sky.clone().convertLinearToSRGB().getHexString();
  const fogF=w.kind==='fog'?1:w.kind==='rain'||w.kind==='storm'?.45:w.kind==='drizzle'?.25:0;scene.fog.near=lerp(95,22,fogF);scene.fog.far=lerp(190,85,fogF);
  hemi.intensity=lerp(.42,.9,dayF)*(1-.2*cl);hemi.color.copy(mix('#8ea3c9',cl>.5?'#dfe5ea':'#ffffff',dayF));hemi.groundColor.copy(mix('#2a2018','#5f6e4a',dayF));
  sun.intensity=lerp(.5,1.75,dayF)*(1-.62*cl);sun.color.copy(mix('#a9b8e8','#fff1d6',dayF));if(dusk>0)sun.color.lerp(col('#ffae70'),dusk*.6);
  const night=1-dayF;lamps.forEach(l=>l.intensity=l.userData.street?(dayF<.55||cl>.9&&dayF<.75?l.userData.i:0):l.userData.i*(.3+.7*night));
  bulbMat.emissiveIntensity=lerp(.15,1.6,night);glassMat.emissiveIntensity=.13*night;renderer.toneMappingExposure=lerp(1.25,1,dayF)*(1+.08*cl);scrK=lerp(1.2,.8,dayF);
  grassM.color.setScalar(curWet?.72:1);roadM.roughness=curWet?.3:.95;roadM.metalness=curWet?.15:0;roadM.color.copy(col(curWet?'#1f2124':'#26282b'));concM.color.setScalar(curWet?.78:1);concM.roughness=curWet?.4:.85;
  puddles.forEach(p=>p.visible=curWet);rain.visible=['drizzle','rain','storm'].includes(w.kind);snow.visible=w.kind==='snow';
  rain.material.opacity=w.kind==='drizzle'?.22:.38;
  const lbl=`Vinkeveen ${Math.round(WX.temp)}° · ${WXNL[KIND(WX.code)]}${wxPick==='live'&&!WX.live?' (laatst bekend)':''}`;
  $('#wxchip').textContent=wxPick==='live'?lbl:'Voorbeeld: '+WXNL[w.kind]}
function lerpHex(cl){return '#'+cB.copy(col('#9fcbe0')).lerp(col('#a3abb0'),cl).convertLinearToSRGB().getHexString()}
function weatherStep(dt){if(rain.visible){const n=curKind==='drizzle'?1800:curKind==='storm'?DROPS:3800,sp=curKind==='drizzle'?14:22,wx=(WX.wind||15)/60;
    for(let k=0;k<DROPS;k++){const o=k*6;if(k>=n){dropPos[o+1]=dropPos[o+4]=-50;continue}let y=dropPos[o+1]-sp*dropV[k]*dt;let x=dropPos[o]+wx*sp*.25*dt;
      if(y<-.3){y=25+rnd()*5;const q=outside();x=q[0];dropPos[o+2]=dropPos[o+5]=q[1]}const len=curKind==='drizzle'?.25:.55;dropPos[o]=x;dropPos[o+1]=y;dropPos[o+3]=x-wx*len*.3;dropPos[o+4]=y+len}
    dropGeo.attributes.position.needsUpdate=true}
  if(snow.visible){for(let k=0;k<FLAKES;k++){const o=k*3;let y=flakePos[o+1]-1.2*dt;flakePos[o]+=Math.sin(T+k)*.3*dt;if(y<-.3){y=28;const q=outside();flakePos[o]=q[0];flakePos[o+2]=q[1]}flakePos[o+1]=y}flakeGeo.attributes.position.needsUpdate=true}}
applyLight();setInterval(applyLight,30000);
if($('#wx'))$('#wx').addEventListener('change',e=>{wxPick=e.target.value;applyLight()});
if($('#tod'))$('#tod').addEventListener('change',e=>{todPick=e.target.value;applyLight()});

/* ---------- meeting room ---------- */
const mSel=new Set();
function renderMeet(){if(!$('#mpick'))return;$('#mpick').innerHTML=people.map(a=>`<button type="button" data-m="${a.id}" class="${mSel.has(a.id)?'on':''}" style="--c:${a.color}">${esc(a.name)}</button>`).join('');
  $('#mbtn').textContent=meeting?'Overleg afsluiten':'Start overleg';$('#mnote').textContent=meeting?`In de overlegruimte: ${meeting.ids.map(id=>byId(id).name).join(', ')}.`:'Kies wie meedoet en start. Ze lopen naar de overlegruimte en blijven tot je afsluit.'}
if($('#mpick')){$('#mpick').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||meeting)return;const id=b.dataset.m;mSel.has(id)?mSel.delete(id):mSel.add(id);renderMeet()});
  $('#mbtn').onclick=()=>{meeting?endMeeting():startMeeting([...mSel])};renderMeet()}
/* website version: generic activity only, no task details */
let showT={dir:25,meet:70};
function showcaseTick(dt){showT.dir-=dt;showT.meet-=dt;
  if(showT.dir<=0){showT.dir=45+rnd()*60;const a=pick(team);if(a.state==='work'||a.state==='idle'){const d=pickDir();errand(d,toAgent(d,a),2,say('',`Overleg met ${a.name}`),()=>face(d,a))}}
  if(showT.meet<=0){if(meeting){endMeeting();showT.meet=150+rnd()*120}else{const ids=[...team].sort(()=>rnd()-.5).slice(0,3+Math.floor(rnd()*3)).map(a=>a.id);ids.push(pick(dirs).id);startMeeting(ids);showT.meet=50+rnd()*30}}}

/* ---------- loop ---------- */
let running=true,T=0;renderBrief();renderTasks();renderLog();renderTeam();setInterval(()=>{renderTeam();$('#clock').textContent=now()},1000);
api().then(j=>apply(j)).catch(()=>{});setInterval(poll,20000);
$('#loading').remove();
let last=performance.now();
function loop(now){const rdt=Math.min(.05,(now-last)/1000);last=now;const dt=rdt;T+=dt;weatherStep(dt);
  sim(dt);people.forEach(pose);camStep();controls.update();renderer.render(scene,cam);tags();
  requestAnimationFrame(loop)}
requestAnimationFrame(loop);
}
</script>
</body>
</html>
