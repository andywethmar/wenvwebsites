// W&V live office: a 3D office with real-time daylight and weather, and people who work, meet, lunch and take breaks.
// Shared by the admin portal (mode 'portal': real tasks) and the website (mode 'show': no work details).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import * as TX from './textures.js';
import { rnd, pick } from './textures.js';
import { makeKit } from './kit.js';
import { makeMaterials } from './materials.js';
import { props1 } from './props1.js';
import { props2 } from './props2.js';
import { buildOutdoor } from './outdoor.js';
import { buildWorld } from './world.js';
import { makeScreens } from './screens.js';
import { buildExtras } from './extras.js';
import { makeHuisdieren } from './huisdieren.js';
import { buildTuin } from './tuin.js';
import { buildGreen, wild } from './groen.js';
import { buildPeople } from './people.js';
import { makeLicht, makeMirror, softSun } from './licht.js';
import { makeMensen } from './mens.js';

// where this script lives: the directors' photos sit next to it
const BASE = (() => { try { return new URL('.', document.currentScript.src).href; } catch (e) { return ''; } })(), VER = (() => { try { return new URL(document.currentScript.src).search; } catch (e) { return ''; } })();

export function start(opts) {
  const SHOW = opts.mode === 'show';
  const stage = opts.stage, tagsEl = opts.tags;
  const coarse = matchMedia('(pointer:coarse)').matches;
  let quality = opts.quality || (coarse || Math.min(screen.width, screen.height) < 700 ? 'mid' : 'high');

  /* ---------- renderer ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.capture });
  renderer.setPixelRatio(Math.min(devicePixelRatio, quality === 'high' ? 2 : 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.prepend(renderer.domElement);
  TX.setAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  const scene = new THREE.Scene();
  // the light in the rooms is worked out beforehand (licht.js); only a device that cannot read it gets lamps without shadows instead
  const tablet = coarse && Math.min(screen.width, screen.height) >= 700; const licht = makeLicht(renderer, BASE, VER); if (quality === 'high' || tablet) softSun();
  // the people are fetched while the office is being built: by the time it stands, they are in
  const MM = BASE ? makeMensen(BASE, VER, { klein: quality !== 'high' && !tablet, aniso: quality === 'high' ? 8 : 4 }) : null, mensen = MM && MM.laad('mens'); if (mensen) mensen.catch(() => { });
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .45;
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 500);
  const VIEW = new THREE.Vector3(.42, 1, .84).normalize(), HOME = new THREE.Vector3(2.6, 0, -2.6);
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.target.copy(HOME); controls.enableDamping = true; controls.dampingFactor = .07; controls.maxPolarAngle = 1.32; controls.minPolarAngle = .15;
  controls.minDistance = 2.2; controls.maxDistance = 120; controls.screenSpacePanning = true;
  // on a page that scrolls, the wheel belongs to the page: zooming takes Ctrl/Cmd or a pinch, like an embedded map
  // with a mouse or trackpad: drag moves across the floor like a map, Shift-drag or right-drag turns the view
  controls.screenSpacePanning = false; controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  // on a page that scrolls: scrolling up at the top of the page zooms in, scrolling down zooms back out and then hands the wheel back to the page
  if (opts.wheel === 'ctrl') stage.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey || viewMode === 'walk') return; e.stopPropagation(); if (viewMode !== 'overview' || intro) return;
    const L = distTo || cam.position.distanceTo(controls.target), max = homeD, dy = e.deltaY * (e.deltaMode === 1 ? 33 : 1); if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return;
    if (dy < 0 ? scrollY > 4 || L <= 6.05 : L >= max * .97) return;
    e.preventDefault(); distTo = Math.max(6, Math.min(max, L * Math.exp(Math.max(-120, Math.min(120, dy)) * .0022))); }, { capture: true, passive: false });

  let composer = null, gtao = null, bloom = null, grade = null;
  function setupPost() {
    composer = null; gtao = null; bloom = null; grade = null;
    if (quality === 'low') return;
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, cam));
    if (quality === 'high') {
      gtao = new GTAOPass(scene, cam, 2, 2);
      gtao.updateGtaoMaterial({ radius: .45, distanceExponent: 1.4, thickness: 1, scale: 1.2, samples: 16 });
      gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      gtao.blendIntensity = licht.can ? .6 : .9; composer.addPass(gtao);
      // glows of light are no surfaces: they stay out of the picture the shading is worked out from
      // hair close by: a second, small round with only the hair, holes and all. Without it the shade of what stands behind somebody shows through the hair
      { const ro = gtao.renderOverride.bind(gtao), nm = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending }), tH = { value: null }, pw = new THREE.Vector3();
        nm.onBeforeCompile = sh => { sh.uniforms.tH = tH; sh.vertexShader = 'attribute vec4 af; varying vec3 vH;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vH = vec3( uv.x, uv.y * .5, af.z );');
          sh.fragmentShader = 'uniform sampler2D tH; varying vec3 vH;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if ( texture2D( tH, vH.xy ).r < vH.z ) discard;'); };
        gtao.renderOverride = (r, m, t, ...x) => { ro(r, m, t, ...x); const L = (ctx.haarAO || []).filter(h => { let o = h.parent; while (o) { if (!o.visible) return false; o = o.parent; } return pw.setFromMatrixPosition(h.skeleton.bones[h.hoofd || 0].matrixWorld).distanceToSquared(cam.position) < 70; }); if (!L.length) return;
          tH.value = L[0].material.map; const mask = cam.layers.mask, ac = r.autoClear, mw = scene.matrixWorldAutoUpdate, bg = scene.background; scene.background = null; for (const h of L) { h.visible = true; h.layers.enable(9); } cam.layers.set(9); scene.overrideMaterial = nm; scene.matrixWorldAutoUpdate = false; r.autoClear = false; r.render(scene, cam);
          scene.overrideMaterial = null; scene.background = bg; scene.matrixWorldAutoUpdate = mw; r.autoClear = ac; cam.layers.mask = mask; for (const h of L) { h.visible = false; h.layers.disable(9); } }; }
      { const run = gtao.render.bind(gtao); gtao.render = (...a) => { const hid = (ctx.noAO || []).filter(o => o.visible); for (const o of hid) o.visible = false; run(...a); for (const o of hid) o.visible = true; }; }
    }
    bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), .32, .55, .88); composer.addPass(bloom);
    composer.addPass(new OutputPass());
    // the last touch, on the finished picture: a little more colour and contrast, edges that fall away softly
    // and a little crisper: each pixel is set off against its four neighbours (never by more than a few steps, so edges do not ring)
    grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: .2 }, con: { value: 1.05 }, sat: { value: 1.08 }, shp: { value: .15 }, px: { value: new THREE.Vector2(1 / 1600, 1 / 1000) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D tDiffuse; uniform float vig, con, sat, shp; uniform vec2 px; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 nb = texture2D(tDiffuse, vUv + vec2(px.x, 0.)).rgb + texture2D(tDiffuse, vUv - vec2(px.x, 0.)).rgb + texture2D(tDiffuse, vUv + vec2(0., px.y)).rgb + texture2D(tDiffuse, vUv - vec2(0., px.y)).rgb; c.rgb += clamp((c.rgb * 4. - nb) * shp, -.07, .07); float l = dot(c.rgb, vec3(.2126, .7152, .0722)); vec3 k = mix(vec3(l), c.rgb, sat); k = (k - .5) * con + .5; vec2 d = (vUv - .5) * vec2(1., .9); k *= 1. - vig * smoothstep(.38, .8, length(d)); gl_FragColor = vec4(clamp(k, 0., 1.), 1.); }' });
    composer.addPass(grade);
  }
  setupPost();
  let homeD = 50, placed = false;
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; cam.aspect = w / h;
    homeD = Math.max(54, (cam.aspect < 1 ? 47 : 57) / (.56 * Math.min(Math.max(cam.aspect, .85), 1.7))); // phones stay closer and may crop the car park
    if (!placed) { cam.position.copy(HOME).addScaledVector(VIEW, homeD); placed = true; }
    cam.updateProjectionMatrix(); renderer.setSize(w, h, false);
    if (composer) { composer.setSize(w, h); composer.setPixelRatio(renderer.getPixelRatio()); }
    if (grade) grade.uniforms.px.value.set(1 / (w * renderer.getPixelRatio()), 1 / (h * renderer.getPixelRatio()));
  }
  new ResizeObserver(size).observe(stage); size(); controls.update();

  /* ---------- the office: materials, props, outside, building ---------- */
  const k = makeKit(scene), M = makeMaterials(k), MATS = k.MATS;
  const NOW = new Date(), XMAS = NOW.getMonth() === 11, NY = NOW.getMonth() === 0 && NOW.getDate() <= 10, EX = 2.0; // Christmas all December; the first days of January the gold balloons
  const lamps = [];
  function plight(x, y, z, d, i = 1, street = false) { const l = new THREE.PointLight(0xffc98a, i, d, street ? 2 : 1.5); l.position.set(x, y, z); l.userData = { i, street }; scene.add(l); lamps.push(l); return l; }
  const SC = makeScreens({ SHOW });
  // the directors' own photos (from the website) hang on the wall and stand on their desks
  const photoM = {}; for (const id of ['andy', 'alex']) { const m = new THREE.MeshStandardMaterial({ color: '#d9d2c7', roughness: .6 }); photoM[id] = m;
    if (BASE) new THREE.TextureLoader().load(BASE + id + '.jpg', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m.map = t; m.color.set('#ffffff'); m.needsUpdate = true; }, undefined, () => { }); }
  const ctx = { TICK: [], GREEN: quality === 'high' ? 2 : quality === 'mid' ? 1 : 0, EX, XMAS, NY, SHOW, NIGHT: [], SOLID: [], screen: SC.makeScreen, boardM: SC.board.m, kpiM: SC.kpi.m, meetM: SC.meet.m, photoM,
    plight: (x, y, z, d, i, street) => street || (quality === 'high' && (!licht.can || z > 9.5 || x < -15 || x > 14.5)) ? plight(x, y, z, d, i, street) : null }; // decorative lights only on fast devices; those indoors are part of the worked-out light
  const P1 = props1(k, M), P2 = props2(k, M, P1, ctx);
  const OUT = buildOutdoor(k, M, P1, P2, ctx), W = buildWorld(k, M, P1, P2, ctx);
  buildTuin(k, M, P1, ctx, W);
  const { WALLS, DESKS, DOORS } = W, roadM = OUT.roadM, puddles = OUT.puddles;

  /* ---------- lights ---------- */
  // one or two warm lights per room; slower devices get one light per wing
  const interior = quality === 'high'
    ? [[-10.5, 2.6, 4.5, 13, 1.5], [-4.5, 2.6, 4.5, 13, 1.5], [2, 2.6, 4.8, 10, 1.3], [7.8, 2.6, 4.2, 11, 1.4], [11.8, 2.6, 5.2, 11, 1.4], [-10, 2.6, -4.6, 12, 1.3], [-4.2, 2.6, -4.8, 11, 1.2], [1.15, 2.6, -5, 8, 1.2], [9.6, 2.6, -4.6, 12, 1.5], [-10.5, 2.6, -14, 8, 1], [-2, 2.6, -14, 11, 1.3], [5.5, 2.6, -14, 7, .9], [11, 2.6, -14, 9, 1.2]]
    : [[-7.6, 2.6, 4.5, 15, 1.9], [2, 2.6, 4.6, 10, 1.4], [9.6, 2.6, 4.5, 13, 1.8], [-7.6, 2.6, -4.6, 15, 1.8], [2.4, 2.6, -4.8, 9, 1.3], [9.6, 2.6, -4.6, 12, 1.6], [-4, 2.6, -13.5, 14, 1.6], [8, 2.6, -13.5, 12, 1.4]];
  if (!licht.can) interior.forEach(p => plight(...p));
  const hemi = new THREE.HemisphereLight(0xffffff, 0x4a4036, .5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true;
  const SM = quality === 'high' ? 4096 : 2048; sun.shadow.mapSize.set(SM, SM);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 26, bottom: -26, near: 1, far: 150 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; sun.shadow.radius = quality === 'high' ? 3 : 1;
  scene.add(sun); scene.add(sun.target); sun.target.position.set(1.5, 0, -4);

  /* ---------- merge everything that never moves ---------- */
  const TRIS = k.mergeStatics(); k.S.STATIC = false; const GROUPS = k.GROUPS;
  for (const D of DOORS) k.bake(D.g);
  WALLS.push(...ctx.SOLID); // what you cannot walk through outside
  const GREENERY = ctx.GREEN ? buildGreen(k, ctx) : null;
  wild(M.lawn, .75, .2, .5); wild(M.grass, .75, .2, .5); wild(roadM, .5, .14, 0); wild(M.klinker, 0, .13, .25);
  let viewMode = 'overview', introInside = false;
  let walkHigh = false;
  function applyBuckets() { const w = (viewMode === 'walk' && !walkHigh) || (viewMode === 'intro' && introInside); GROUPS.upper.visible = w; GROUPS.ceil.visible = w; GROUPS.cap.visible = !w; licht.house(w ? 'walk' : 'open'); }
  applyBuckets();

  /* ---------- people ---------- */
  const P = buildPeople({ scene, SHOW, rnd, pick, tagsEl, W, base: BASE, EX, outY: OUT.gY + .025, autoLunch: !opts.capture, onSelect: a => opts.onSelect && opts.onSelect(a), ctx, isWet: () => weatherNow().wet, MM, mensen,
    hooks: { onMeeting: m => meetChanged(m), onLunch: on => { if (!P.meeting) SC.drawMeet(on ? { lunch: 1 } : null); } } });
  const { people, team, dirs } = P;
  // colleagues hired in the portal, each at the flex table with a laptop of their own (the table seats four)
  let flexN = 0; function hire(d, walkIn) { if (P.byId(d.id) || flexN > 3) return P.byId(d.id) || null; const f = W.flex(flexN, ['mail', 'doc', 'charts', 'crm'][flexN]); flexN++; DESKS[d.id] = f.scr; return P.hire(d, f.seat, walkIn); }
  const owned = new Set(Object.values(DESKS).flat()); for (const s of SC.SCREENS) if (!owned.has(s)) { s.on = true; s.free = true; }
  // the boardroom screen follows the meeting; the dashboard follows the office
  let meetSlide = 0, meetT = 0, kpiT = 0;
  function meetChanged(m) { meetSlide = 0; meetT = 0; if (!m) { SC.drawMeet(P.lunch ? { lunch: 1 } : null); return; }
    const at = m.ids.map(id => P.byId(id)).filter(Boolean);
    SC.drawMeet({ topic: m.topic || 'Overleg', people: at.map(a => ({ n: a.name, c: a.color })), items: SHOW ? null : at.flatMap(a => P.openOf(a).slice(0, 2).map(t => ({ who: a.name, t: t.txt, c: a.color }))).slice(0, 8) }, 0); }
  const nlClock = (() => { try { const f = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' }); return () => f.format(new Date()); } catch (e) { return () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }; } })();
  const short = a => a.state === 'work' ? (SHOW || !a.task ? 'Aan het werk' : a.task) : a.state === 'idle' ? (a.dir ? 'Op kantoor' : 'Beschikbaar') : (a.note || 'Onderweg');
  function kpiNow() { SC.drawKpi({ time: nlClock(), weather: (state.weather && state.weather.label) || 'Vinkeveen', people: people.map(a => ({ n: a.name, c: a.color, t: short(a), s: a.state === 'work' ? 'w' : (a.act || '').startsWith('meet') ? 'm' : a.state === 'idle' ? 'i' : 'a' })) }); }

  /* ---------- daylight and weather (Vinkeveen) ---------- */
  const LAT = 52.21, LON = 4.93, MOON_AZ = -.62, MOON_EL = .68, STREET = 19;
  function sunPos(d) { const rad = Math.PI / 180, day = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), decl = -23.44 * Math.cos(2 * Math.PI / 365 * (day + 10)) * rad;
    const ha = ((d.getUTCHours() + d.getUTCMinutes() / 60 + LON / 15) - 12) * 15 * rad;
    const el = Math.asin(Math.sin(LAT * rad) * Math.sin(decl) + Math.cos(LAT * rad) * Math.cos(decl) * Math.cos(ha));
    const az = Math.atan2(-Math.sin(ha), Math.tan(decl) * Math.cos(LAT * rad) - Math.sin(LAT * rad) * Math.cos(ha)); return { el: el / rad, az }; }
  let WX = { code: 3, temp: 9, wind: 20, live: false, wet: true };
  const KINDW = c => c <= 1 ? 'clear' : c === 2 ? 'partly' : c === 3 ? 'cloudy' : c === 45 || c === 48 ? 'fog' : c >= 51 && c <= 57 ? 'drizzle' : (c >= 61 && c <= 67) || (c >= 80 && c <= 82) ? 'rain' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : c >= 95 ? 'storm' : 'cloudy';
  const WXNL = { clear: 'zonnig', partly: 'half bewolkt', cloudy: 'bewolkt', fog: 'mist', drizzle: 'motregen', rain: 'regen', snow: 'sneeuw', storm: 'onweer' };
  let wxPick = 'live', todPick = 'live', festive = XMAS;
  async function fetchWx() { try { const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code,wind_speed_10m,precipitation&timezone=Europe%2FAmsterdam`); if (!r.ok) throw 0; const c = (await r.json()).current;
    WX = { code: c.weather_code, temp: c.temperature_2m, wind: c.wind_speed_10m, live: true, wet: c.precipitation > 0 || [51, 53, 55, 61, 63, 65, 80, 81, 82, 95].includes(c.weather_code) }; applyLight(); } catch (e) { } }
  if (!opts.capture) { fetchWx(); setInterval(fetchWx, 15 * 60 * 1000); }
  const DROPS = 5000, dropPos = new Float32Array(DROPS * 6), dropV = new Float32Array(DROPS);
  const outside = () => { let x, z; do { x = rnd() * 90 - 45; z = rnd() * 70 - 40; } while ((x > -14.6 && x < 14.6 && z > -17.6 && z < 9.6) || (x > -8.4 && x < 4.4 && z > -23.8 && z <= -17.6)); return [x, z]; };
  for (let k = 0; k < DROPS; k++) { const [x, z] = outside(), y = rnd() * 30; dropPos.set([x, y, z, x, y + .5, z], k * 6); dropV[k] = .8 + rnd() * .4; }
  const dropGeo = new THREE.BufferGeometry(); dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPos, 3));
  const rain = new THREE.LineSegments(dropGeo, new THREE.LineBasicMaterial({ color: 0xb9c6d4, transparent: true, opacity: .35 })); rain.frustumCulled = false; scene.add(rain);
  const FLAKES = 3000, flakePos = new Float32Array(FLAKES * 3); for (let k = 0; k < FLAKES; k++) { const [x, z] = outside(); flakePos.set([x, rnd() * 30, z], k * 3); }
  const flakeGeo = new THREE.BufferGeometry(); flakeGeo.setAttribute('position', new THREE.BufferAttribute(flakePos, 3));
  // one soft round dot: a snowflake, a spark, a puff of steam
  const dotT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, 'rgba(255,255,255,.85)'); r.addColorStop(.5, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const snow = new THREE.Points(flakeGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .24, map: dotT, transparent: true, opacity: .95, depthWrite: false })); snow.frustumCulled = false; scene.add(snow);
  // sky: gradient background
  // clouds and stars keep their place; only their light changes with the hour and the weather
  const CLOUDS = Array.from({ length: 30 }, () => ({ u: rnd(), v: .3 + rnd() * .17, s: .55 + rnd() * .9, b: Array.from({ length: 4 + Math.floor(rnd() * 5) }, () => [(rnd() - .5) * 170, (rnd() - .5) * 20, 34 + rnd() * 44]) })), STARS = Array.from({ length: 240 }, () => [rnd(), rnd() * .46, .35 + rnd() * .65]);
  let skyKey = '', skyEnvDue = false, skyEnv = null;
  // the water mirrors this sky, not the studio light the furniture is lit with
  function mirrorSky() { if (!skyEnvDue || !MATS.lake) return; skyEnvDue = false; try { const rt = pmrem.fromEquirectangular(skyT); if (skyEnv) skyEnv.dispose(); skyEnv = rt; const first = !MATS.lake.envMap; MATS.lake.envMap = rt.texture; if (first) MATS.lake.needsUpdate = true; } catch (e) { } }
  function drawSky(top, hor, cover, dusk, az, elv) {
    const q = (v, st) => Math.round(v / st); const key = [cover, q(dusk, .05), q(az, .05), q(elv, .03), q(dayF, .04)].join(); if (key === skyKey) return; skyKey = key;
    const W = skyC.width, H = skyC.height, g = skyC.getContext('2d'), hx = c => '#' + c.getHexString(), gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, hx(top)); gr.addColorStop(.34, hx(top.clone().lerp(hor, .28))); gr.addColorStop(.455, hx(top.clone().lerp(hor, .7))); gr.addColorStop(.5, hx(hor)); gr.addColorStop(1, hx(hor.clone().multiplyScalar(.6))); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const blob = (x, y, r, col, a, sy = 1) => { for (const dx of [0, -W, W]) { if (x + dx + r < 0 || x + dx - r > W) continue; g.save(); g.translate(x + dx, y); g.scale(1, sy); const rg = g.createRadialGradient(0, 0, 0, 0, 0, r); rg.addColorStop(0, `rgba(${col},${a})`); rg.addColorStop(.5, `rgba(${col},${a * .8})`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } };
    const night = 1 - dayF; if (night > .3) { g.fillStyle = '#fff'; for (const [u, v, a] of STARS) { g.globalAlpha = a * (night - .3) * (1 - cover) * 1.3; g.fillRect(u * W, v * H, 1.6, 1.6); } g.globalAlpha = 1; }
    // the moon, where its light comes from: a pale disc in a wide halo (clouds leave only the halo)
    if (night > .5) { const mu = (Math.atan2(-Math.cos(MOON_AZ), Math.sin(MOON_AZ)) / (2 * Math.PI) + .5) * W, mv = (.5 - MOON_EL / Math.PI) * H, ma = (night - .5) * 2;
      blob(mu, mv, 170, '150,175,235', .2 * ma * (1 - cover * .5)); blob(mu, mv, 44, '205,218,255', .32 * ma * (1 - cover * .6));
      g.globalAlpha = ma * (1 - cover * .9); g.fillStyle = '#f3f5ff'; g.beginPath(); g.arc(mu, mv, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(170,180,205,.5)'; for (const [dx, dy, r] of [[-3, -2, 2.6], [2.5, 1.5, 2], [-1, 3.5, 1.5], [3.5, -3.5, 1.2]]) { g.beginPath(); g.arc(mu + dx, mv + dy, r, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; }
    // the glow around the sun (the texture runs east to west like the scene: u from the direction, v from the height)
    const su = (Math.atan2(-Math.cos(az), Math.sin(az)) / (2 * Math.PI) + .5) * W, sv = (.5 - elv / Math.PI) * H, warm = dusk > .05 ? '255,190,130' : '255,246,224';
    if (dayF > .05) { blob(su, sv, 230, warm, .5 * dayF * (1 - cover * .8)); blob(su, sv, 60, '255,252,240', .95 * dayF * (1 - cover)); }
    const lit = dusk > .05 ? [255, 214 - 40 * dusk, 196 - 70 * dusk] : [255, 255, 255], tone = (k, i) => Math.round(lit[i] * k[i] * (.2 + .8 * dayF) * (1 - cover * .22) + [20, 26, 40][i] * night), col = [0, 1, 2].map(i => tone([1, 1, 1], i)).join(), under = [0, 1, 2].map(i => tone([.7, .75, .84], i)).join(), n = Math.round(13 + cover * 17), ca = Math.min(.95, (.8 + .15 * cover) * (.55 + .45 * dayF));
    if (cover > .6) for (let i = 0; i < 14; i++) blob((i + .5) / 14 * W, H * (.33 + (i % 3) * .05), 260, col, .5 * cover, .5);
    CLOUDS.slice(0, n).forEach(c => { for (const [dx, dy, r] of c.b) blob(c.u * W + dx * c.s, c.v * H + (dy + 9) * c.s, r * c.s, under, ca * .8, .4); for (const [dx, dy, r] of c.b) blob(c.u * W + dx * c.s, c.v * H + dy * c.s, r * c.s * .92, col, ca, .4); });
    // three keeps a converted copy of a panorama; letting go of the texture makes it take the new picture
    skyT.dispose(); skyT.needsUpdate = true; skyEnvDue = true; }
  const skyC = document.createElement('canvas'); skyC.width = 1536; skyC.height = 768; const skyT = new THREE.CanvasTexture(skyC); skyT.colorSpace = THREE.SRGBColorSpace; skyT.mapping = THREE.EquirectangularReflectionMapping; scene.background = skyT;
  scene.fog = new THREE.Fog(0x9aa3a8, 90, 220);
  const lerp = (a, b, t) => a + (b - a) * t; const cA = new THREE.Color(), mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
  let curKind = 'cloudy', dayF = 1, scrK = 1, state = {}, envBase = .45, showNight = false, showSky = false, hemiI = .5; const hemiC = new THREE.Color();
  function weatherNow() { if (wxPick !== 'live') return { kind: wxPick, wet: ['drizzle', 'rain', 'storm'].includes(wxPick) }; const k = KINDW(WX.code); return { kind: k, wet: WX.wet || ['drizzle', 'rain', 'storm'].includes(k) }; }
  function applyLight() {
    const tod = showNight ? 'night' : todPick, sp = sunPos(new Date()); const el = tod === 'day' ? 32 : tod === 'dusk' ? 1 : tod === 'night' ? -20 : sp.el;
    dayF = Math.min(1, Math.max(0, (el + 6) / 14));
    // a fireworks show gets a sky to match: the clouds part (whatever the weather, for as long as it lasts)
    const w0 = weatherNow(), w = showSky && !['clear', 'partly'].includes(w0.kind) ? { kind: 'partly', wet: w0.wet } : w0; curKind = w.kind;
    const cl = { clear: 0, partly: .35, cloudy: .85, fog: .8, drizzle: .85, rain: .95, snow: .8, storm: 1 }[w.kind];
    const dusk = Math.max(0, 1 - Math.abs(el - 2) / 9) * (1 - cl * .7);
    // sky gradient
    const top = mix('#0a1020', cl > .5 ? '#8f9aa3' : '#5a8fc4', dayF), hor = mix('#1b2433', cl > .5 ? '#c9cfd2' : '#cfe2ee', dayF); if (dusk > 0) hor.lerp(new THREE.Color('#f0a070'), dusk * .7);
    scene.fog.color.copy(hor); const fogF = w.kind === 'fog' ? 1 : w.kind === 'rain' || w.kind === 'storm' ? .45 : w.kind === 'drizzle' ? .25 : 0; scene.fog.near = lerp(Math.max(90, homeD * 1.3), 18, fogF); scene.fog.far = lerp(Math.max(220, homeD * 2.8), 80, fogF);
    stage.style.background = '#' + hor.getHexString();
    // sun direction: real azimuth, but never lower than 8 degrees so the office stays readable
    const az = tod === 'live' ? sp.az : tod === 'dusk' ? 3.98 : 2.4, elv = Math.max(lerp(8, 13, dusk), el) * Math.PI / 180; drawSky(top, hor, cl, dusk, az, Math.max(-.2, el * Math.PI / 180));
    // by night the same light is the moon: high in the north-west, so it lays a path on the lake towards the overview and gives soft shadows.
    // In the twilight between them the sun fades out before the moon fades in: a shadow never swings across the floor
    const moon = dayF < .08, la = moon ? MOON_AZ : az, le = moon ? MOON_EL : elv;
    sun.position.set(Math.sin(la) * Math.cos(le) * 60, Math.sin(le) * 60, -Math.cos(la) * Math.cos(le) * 60).add(sun.target.position);
    if (moon) { sun.intensity = .38 * (1 - dayF / .08) * (1 - .55 * cl); sun.color.set('#b1c1ea'); }
    else { sun.intensity = lerp(.18, 3.4, dayF) * (1 - .62 * cl) * Math.min(1, (dayF - .08) / .08) * (1 + .55 * dusk); sun.color.copy(mix('#7d8fc9', '#fff1d8', dayF)); if (dusk > 0) sun.color.lerp(new THREE.Color('#ff9a55'), dusk * .85); }
    sun.castShadow = sun.intensity > .02; mirrorSky(); if (MATS.lake) MATS.lake.envMapIntensity = lerp(2.4, 1.1, dayF);
    hemi.intensity = lerp(.12, .5, dayF) * (1 - .15 * cl); hemi.color.copy(mix('#4a5a8a', cl > .5 ? '#dfe5ea' : '#cfe3ff', dayF)); hemi.groundColor.copy(mix('#141210', '#5f5546', dayF)); hemiI = hemi.intensity; hemiC.copy(hemi.color);
    scene.environmentIntensity = lerp(.15, 1, dayF) * envBase;
    const night = 1 - dayF; lamps.forEach(l => l.intensity = l.userData.nacht ? l.userData.i * 2.6 * Math.max(0, night - .2) / .8 : l.userData.street ? (dayF < .62 || (cl > .9 && dayF < .75) ? l.userData.i * STREET : 0) : l.userData.i * lerp(.9, 2.4, night) * (viewMode === 'walk' ? 1.2 : 1));
    licht.U.gLamp.value = lerp(.9, 2.4, night) * (viewMode === 'walk' ? 1.2 : 1);
    M.bulb.emissiveIntensity = lerp(.6, 3, night); M.panel.emissiveIntensity = lerp(.6, 2.2, night); M.glass.emissiveIntensity = .16 * night; if (MATS.hwin) MATS.hwin.emissiveIntensity = .5 * night; if (MATS.vwin) { MATS.vwin.emissiveIntensity = 1.1 * night; MATS.vlamp.emissiveIntensity = 2.6 * night; MATS.vpool.emissiveIntensity = .15 + .9 * night; MATS.vfire.emissiveIntensity = .6 + 2.6 * night; } // the villas across the water
    for (const f of ctx.NIGHT) f(night);
    renderer.toneMappingExposure = lerp(1.22, .965, dayF) * (1 + .1 * cl); scrK = lerp(1.05, .9, dayF);
    M.grass.color.setScalar(w.wet ? .75 : 1); M.lawn.color.setScalar(w.wet ? .75 : 1); roadM.roughness = w.wet ? .42 : .9; roadM.color.setScalar(w.wet ? .7 : 1); M.klinker.roughness = w.wet ? .35 : .85; M.klinker.color.setScalar(w.wet ? .8 : 1);
    puddles.forEach(p => p.visible = w.wet); rain.visible = ['drizzle', 'rain', 'storm'].includes(w.kind); snow.visible = w.kind === 'snow' || (festive && !['rain', 'storm', 'drizzle'].includes(w.kind)); rain.material.opacity = w.kind === 'drizzle' ? .2 : .36;
    const wxNl = k => k === 'clear' && sp.el < -3 ? 'helder' : WXNL[k]; // after sunset a clear sky is not 'sunny'
    state.weather = { kind: w.kind, label: WX.live ? `Vinkeveen ${Math.round(WX.temp)}° · ${wxNl(KINDW(WX.code))}` : 'Vinkeveen', live: WX.live, preview: wxPick !== 'live' ? WXNL[w.kind] : '' };
    opts.onWeather && opts.onWeather(state.weather);
  }
  function weatherStep(dt, T) {
    if (rain.visible) { const n = curKind === 'drizzle' ? 1800 : curKind === 'storm' ? DROPS : 3800, sp = curKind === 'drizzle' ? 14 : 22, wx = (WX.wind || 15) / 60;
      for (let k = 0; k < DROPS; k++) { const o = k * 6; if (k >= n) { dropPos[o + 1] = dropPos[o + 4] = -50; continue; } let y = dropPos[o + 1] - sp * dropV[k] * dt, x = dropPos[o] + wx * sp * .25 * dt;
        if (y < -.3) { y = 25 + rnd() * 5; const q = outside(); x = q[0]; dropPos[o + 2] = dropPos[o + 5] = q[1]; } const len = curKind === 'drizzle' ? .25 : .55; dropPos[o] = x; dropPos[o + 1] = y; dropPos[o + 3] = x - wx * len * .3; dropPos[o + 4] = y + len; }
      dropGeo.attributes.position.needsUpdate = true; }
    if (snow.visible) { for (let k = 0; k < FLAKES; k++) { const o = k * 3; let y = flakePos[o + 1] - 1.2 * dt; flakePos[o] += Math.sin(T + k) * .3 * dt; if (y < -.3) { y = 28; const q = outside(); flakePos[o] = q[0]; flakePos[o + 2] = q[1]; } flakePos[o + 1] = y; } flakeGeo.attributes.position.needsUpdate = true; }
  }
  (opts.extra || []).forEach(d => hire(d, d.id === opts.welcome));
  if (SHOW && !opts.capture) { P.alvast(P.byId('daan'), W.SPOTS.padel[0], 85); P.alvast(P.byId('bram'), W.SPOTS.padel[1], 85); } // whoever opens the page finds two colleagues on the court
  applyLight(); setInterval(applyLight, 30000);

  /* ---------- camera: overview, follow, walk ---------- */
  let follow = null, distTo = null; const tmp = new THREE.Vector3(), v = new THREE.Vector3();
  function focus(a) { if (intro) endIntro(); if (viewMode === 'walk') exitWalk(); follow = a; distTo = homeD * .24; }
  controls.addEventListener('start', () => { follow = null; distTo = null; });
  function zoom(f) { if (intro) endIntro(); if (viewMode !== 'overview') return; const L = cam.position.distanceTo(controls.target); distTo = Math.max(7, Math.min(controls.maxDistance, L * f)); }
  function resetView() { if (intro) endIntro(); if (viewMode === 'walk') exitWalk(); follow = { g: { position: HOME } }; distTo = homeD; }
  function camStep() { if (viewMode !== 'overview') return; const off = cam.position.clone().sub(controls.target);
    if (follow) { const p = follow.g.position; tmp.set(p.x, .6, p.z); controls.target.lerp(tmp, .08); }
    if (distTo) { const L = off.length(); off.setLength(L + (distTo - L) * .08); if (Math.abs(distTo - L) < .05) distTo = null; }
    if (follow || distTo) cam.position.copy(controls.target).add(off);
    { const now = performance.now(), dt = Math.min(.05, (now - ovT) / 1000); ovT = now; const live = !intro && ovOn();
      const kx = live ? (ovKeys.d || ovKeys.arrowright ? 1 : 0) - (ovKeys.a || ovKeys.arrowleft ? 1 : 0) : 0, kz = live ? (ovKeys.s || ovKeys.arrowdown ? 1 : 0) - (ovKeys.w || ovKeys.arrowup ? 1 : 0) : 0, kr = live ? (ovKeys.e ? 1 : 0) - (ovKeys.q ? 1 : 0) : 0;
      const e = 1 - Math.exp(-dt * 9); ovV.x += (kx - ovV.x) * e; ovV.z += (kz - ovV.z) * e; ovV.r += (kr - ovV.r) * e;
      if (Math.abs(ovV.x) + Math.abs(ovV.z) + Math.abs(ovV.r) > .002) { if (kx || kz || kr) { follow = null; }
        const o2 = cam.position.clone().sub(controls.target); if (Math.abs(ovV.r) > .002) o2.applyAxisAngle(THREE.Object3D.DEFAULT_UP, ovV.r * dt * 1.5);
        const L = o2.length(), a = Math.atan2(o2.x, o2.z), sp = Math.max(3, L * .5) * dt * (ovKeys.shift ? 2 : 1), mx = (Math.cos(a) * ovV.x + Math.sin(a) * ovV.z) * sp, mz = (-Math.sin(a) * ovV.x + Math.cos(a) * ovV.z) * sp;
        controls.target.x += mx; controls.target.z += mz; cam.position.copy(controls.target).add(o2); } }
    { const t = controls.target, cx = Math.max(HOME.x - 30, Math.min(HOME.x + 30, t.x)), cz = Math.max(HOME.z - 26, Math.min(HOME.z + 30, t.z)), cy = Math.max(0, Math.min(3, t.y)); if (cx !== t.x || cz !== t.z || cy !== t.y) { cam.position.x += cx - t.x; cam.position.z += cz - t.z; cam.position.y += cy - t.y; t.set(cx, cy, cz); } } }
  // arrow keys and WASD move across the floor, Q and E turn: whenever the office fills most of the window, wherever the pointer or the focus is
  const ovKeys = {}, ovV = { x: 0, z: 0, r: 0 }; let ovT = performance.now();
  const ovOn = () => { const r = stage.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > innerHeight * .5; };
  addEventListener('keydown', e => { if (viewMode !== 'overview' || intro || e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable || document.querySelector('dialog[open]') || !ovOn()) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { ovKeys[k] = true; if (k !== 'shift') e.preventDefault(); } });
  addEventListener('blur', () => { for (const k in ovKeys) ovKeys[k] = false; });
  addEventListener('keyup', e => { ovKeys[e.key.toLowerCase()] = false; });
  // walk mode
  const walk = { x: EX, z: 13, yaw: 0, pitch: -.05, target: null, keys: {}, tween: null };
  const EYE = 1.62, floorAt = (x, z) => z > 9.3 && x > -14 ? Math.max(OUT.gY + .025, (z - 9.3) / 1.2 * (OUT.gY + .025)) : 0;
  function enterWalk() {
    if (intro) { intro = null; introInside = false; }
    viewMode = 'walk'; follow = null; distTo = null; controls.enabled = false; walkHigh = cam.position.y > 3.4; applyBuckets(); applyLight(); stage.classList.add('walking');
    const from = cam.position.clone(), fq = cam.quaternion.clone();
    walk.x = EX; walk.z = 7.6; walk.yaw = 0; walk.pitch = -.08; walk.target = null;
    const mid = new THREE.Vector3(EX, EYE - .15, 14.5);
    walk.tween = { t: 0, dur: 3.2, from, fq, mid };
    cam.fov = 62; cam.updateProjectionMatrix();
    opts.onView && opts.onView('walk');
  }
  function exitWalk() { viewMode = 'overview'; controls.enabled = true; walk.tween = null; walkHigh = false; applyBuckets(); applyLight(); stage.classList.remove('walking'); cam.fov = 32; cam.updateProjectionMatrix();
    controls.target.copy(HOME); cam.position.copy(HOME).addScaledVector(VIEW, homeD); cam.lookAt(HOME); opts.onView && opts.onView('overview'); }
  const qTo = new THREE.Quaternion(), eul = new THREE.Euler(0, 0, 0, 'YXZ');
  function collide(x, z) { const r = .32; for (const [x1, z1, x2, z2] of WALLS) { const dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz; let t = ((x - x1) * dx + (z - z1) * dz) / L2; t = Math.max(0, Math.min(1, t)); const px = x1 + dx * t, pz = z1 + dz * t; const ddx = x - px, ddz = z - pz, d = Math.hypot(ddx, ddz); const need = r + .12; if (d < need && d > 1e-5) { x = px + ddx / d * need; z = pz + ddz / d * need; } } return [x, z]; }
  function walkStep(dt) {
    if (walk.tween) { const tw = walk.tween; tw.t += dt; const k = Math.min(1, tw.t / tw.dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const end = new THREE.Vector3(walk.x, EYE, walk.z); const a = tw.from.clone().lerp(tw.mid, e), b = tw.mid.clone().lerp(end, e); cam.position.copy(a.lerp(b, e));
      eul.set(walk.pitch, walk.yaw, 0); qTo.setFromEuler(eul); cam.quaternion.copy(tw.fq).slerp(qTo, Math.min(1, e * 1.4)); if (k >= 1) walk.tween = null;
      const high = !!walk.tween && cam.position.y > 3.4; if (high !== walkHigh) { walkHigh = high; applyBuckets(); } return; }
    let mx = 0, mz = 0; const K = walk.keys; if (K.w || K.arrowup) mz -= 1; if (K.s || K.arrowdown) mz += 1; if (K.a || K.arrowleft) mx -= 1; if (K.d || K.arrowright) mx += 1;
    if (mx || mz) { walk.target = null; const sp = 2.4 * dt * (K.shift ? 1.8 : 1), s = Math.sin(walk.yaw), c = Math.cos(walk.yaw); [walk.x, walk.z] = collide(walk.x + (mx * c + mz * s) * sp, walk.z + (-mx * s + mz * c) * sp); }
    else if (walk.target) { const dx = walk.target.x - walk.x, dz = walk.target.z - walk.z, d = Math.hypot(dx, dz); if (d < .1) walk.target = null; else { const sp = Math.min(d, 2.2 * dt); [walk.x, walk.z] = collide(walk.x + dx / d * sp, walk.z + dz / d * sp); const ty = Math.atan2(-dx, -dz); let dy = ty - walk.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); walk.yaw += dy * Math.min(1, dt * 2.5); } }
    walk.x = Math.max(-19.5, Math.min(24, walk.x)); walk.z = Math.max(-22, Math.min(15, walk.z));
    const bobY = (mx || mz || walk.target) ? Math.sin(performance.now() / 160) * .025 : 0;
    cam.position.set(walk.x, EYE + bobY + floorAt(walk.x, walk.z), walk.z); eul.set(walk.pitch, walk.yaw, 0); cam.quaternion.setFromEuler(eul);
  }
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorP = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let drag = null;
  renderer.domElement.addEventListener('pointerdown', e => { if (viewMode !== 'walk' || walk.tween) return; drag = { x: e.clientX, y: e.clientY, yaw: walk.yaw, pitch: walk.pitch, moved: false }; renderer.domElement.setPointerCapture(e.pointerId); });
  renderer.domElement.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) drag.moved = true; walk.yaw = drag.yaw + dx * .005; walk.pitch = Math.max(-1.1, Math.min(.8, drag.pitch + dy * .004)); });
  renderer.domElement.addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null; if (d.moved) return; const r = renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam);
    const hit = ray.ray.intersectPlane(floorP, new THREE.Vector3()); if (hit && hit.distanceTo(cam.position) < 25) walk.target = { x: hit.x, z: hit.z }; });
  addEventListener('keydown', e => { if (viewMode !== 'walk' || /input|textarea|select/i.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { walk.keys[k] = true; e.preventDefault(); } if (k === 'escape') exitWalk(); });
  addEventListener('keyup', e => { walk.keys[e.key.toLowerCase()] = false; });
  renderer.domElement.addEventListener('wheel', e => { if (viewMode !== 'walk') return; e.preventDefault(); const s = Math.sin(walk.yaw), c = Math.cos(walk.yaw), d = -Math.sign(e.deltaY) * .5; [walk.x, walk.z] = collide(walk.x - s * d, walk.z - c * d); }, { passive: false });

  const doorP = new THREE.Vector3(EX, 1.2, 9.08);
  function doorStep(dt) { let want = 0; if (viewMode !== 'overview') { const d = cam.position.distanceTo(doorP); want = d < 4.5 ? 1 : 0; }
    for (const a of P.all) if (a.state === 'walk' && Math.hypot(a.g.position.x - EX, a.g.position.z - 9.08) < 2.2) want = 1;
    for (const D of DOORS) { D.open += (want - D.open) * Math.min(1, dt * 3); D.g.position.x = D.x + D.dir * D.open * 1.15; } }

  /* ---------- intro: from the street, past security, through the door to the reception, then up to the overview ---------- */
  let intro = null;
  function startIntro(onDone) {
    if (intro && intro.shot) endIntro();
    if (viewMode === 'walk') exitWalk();
    const endPos = HOME.clone().addScaledVector(VIEW, homeD);
    const P_ = [[EX + 3, 9, 25], [EX + .6, 3.8, 18.5], [EX, 1.75, 13.8], [EX, 1.42, 10.9], [EX, 1.62, 8.5], [EX - .2, 1.66, 6.9], [.4, 2.1, 6.6], [-1.2, 5.5, 9.5], [-2.2, 14, 16.5], [endPos.x, endPos.y, endPos.z]].map(p => new THREE.Vector3(...p));
    const L_ = [[EX, 1.2, 9], [EX, 1.3, 9], [EX, 1.35, 8], [1.6, 1.45, 4], [1.15, 1.7, .2], [1.15, 1.75, .2], [-2.5, 1.2, 3], [-3, .8, 1.5], [-.5, .3, -1.5], [HOME.x, HOME.y, HOME.z]].map(p => new THREE.Vector3(...p));
    // time is not spent evenly: quick over the street, slow past the guards and at the reception, a long glide up at the end
    const sm = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, N = 400, warp = new Float32Array(N + 1); let acc = 0;
    for (let i = 0; i <= N; i++) { const u = i / N, slow = sm((u - .13) / .07) * (1 - sm((u - .29) / .08)); warp[i] = acc; acc += 1 / ((.25 + .75 * sm(u / .06)) * (1 - .74 * slow) * (.22 + .78 * sm((1 - u) / .4))); }
    for (let i = 0; i <= N; i++) warp[i] /= warp[N];
    intro = { t: 0, dur: 20, pos: new THREE.CatmullRomCurve3(P_, false, 'centripetal'), look: new THREE.CatmullRomCurve3(L_, false, 'centripetal'), onDone, fov0: cam.fov, warp };
    viewMode = 'intro'; introInside = false; controls.enabled = false; follow = null; distTo = null; applyBuckets(); applyLight(); opts.onView && opts.onView('intro');
  }
  function endIntro() { if (!intro) return; const d = intro.onDone; if (intro.shot) { showNight = showSky = false; showT = 0; EXTRA.stopFireworks(); } intro = null; viewMode = 'overview'; introInside = false; applyBuckets(); applyLight(); cam.fov = 32; cam.updateProjectionMatrix();
    controls.target.copy(HOME); cam.position.copy(HOME).addScaledVector(VIEW, homeD); controls.enabled = true; controls.update(); opts.onView && opts.onView('overview'); d && d(); }
  function introStep(dt) {
    intro.t += dt; const kk = Math.max(0, Math.min(1, intro.t / intro.dur)) || 0;
    const wp = intro.warp, N = wp.length - 1; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (wp[m] <= kk) lo = m; else hi = m; }
    const u = Math.max(0, Math.min(1, (lo + (wp[hi] > wp[lo] ? (kk - wp[lo]) / (wp[hi] - wp[lo]) : 0)) / N)) || 0;
    if (intro.shot) { shotStep(kk); return; }
    cam.position.copy(intro.pos.getPointAt(u)); cam.lookAt(intro.look.getPointAt(u));
    const fov = u < .72 ? 50 : lerp(50, 32, Math.min(1, (u - .72) / .28)); if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const inside = u < .78 && cam.position.y < 2.6 && cam.position.z < 11.4; if (inside !== introInside) { introInside = inside; applyBuckets(); }
    if (kk >= 1) endIntro();
  }
  // the lake shot, for the fireworks: from the lawn across the street (clear of its trees), over the office to the water and the sky above it. A slow glide for as long as the show lasts, then up to the overview
  function startShot(show) { const endPos = HOME.clone().addScaledVector(VIEW, homeD), up = 4.5;
    const P_ = [[14.5, 6.2, 32], [12, 7.4, 28.5], [9.5, 8.6, 25], [endPos.x, endPos.y, endPos.z]].map(p => new THREE.Vector3(...p)), L_ = [[2, 8.5, -30], [1, 10.5, -36], [0, 12.5, -42], [HOME.x, HOME.y, HOME.z]].map(p => new THREE.Vector3(...p));
    intro = { t: 0, dur: show + 2 + up, glide: (show + 2) / (show + 2 + up), pos: new THREE.CatmullRomCurve3(P_, false, 'centripetal'), look: new THREE.CatmullRomCurve3(L_, false, 'centripetal'), onDone: null, shot: true, warp: new Float32Array([0, 1]) };
    viewMode = 'intro'; introInside = false; controls.enabled = false; follow = null; distTo = null; applyBuckets(); applyLight(); opts.onView && opts.onView('intro'); }
  function shotStep(kk) { const gl = intro.glide, s = kk <= gl ? 0 : (kk - gl) / (1 - gl), e = .21 * s + .79 * s * s * (3 - 2 * s), u = kk <= gl ? kk / gl * 2 / 3 : 2 / 3 + e / 3;
    cam.position.copy(intro.pos.getPoint(u)); cam.lookAt(intro.look.getPoint(u));
    const fov = lerp(cam.aspect < 1 ? 66 : 50, 32, e); if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    if (kk >= 1) endIntro(); }
  for (const ev of ['pointerdown', 'wheel', 'touchstart']) renderer.domElement.addEventListener(ev, () => { if (intro) endIntro(); }, { passive: true });
  addEventListener('keydown', e => { if (intro && (e.key === 'Escape' || e.key === ' ')) endIntro(); });

  /* ---------- tags ---------- */
  let tagN = 0; const shown = [];
  function tags() { const w = stage.clientWidth, h = stage.clientHeight, far = viewMode === 'overview' && cam.position.distanceTo(controls.target) > homeD * .6; stage.classList.toggle('far', far);
    if (viewMode === 'intro') { for (const a of P.all) a.tag.style.display = 'none'; return; }
    const measure = tagN++ % 24 === 0; shown.length = 0;
    for (const a of P.all) { const p = a.g.position; v.set(p.x, p.y + (a.seated ? 1.95 : 2.05), p.z); const dist = cam.position.distanceTo(v); v.project(cam);
      const vis = a.g.visible && v.z < 1 && !(viewMode === 'walk' && dist > 16);
      a.tag.style.display = vis ? '' : 'none'; if (!vis) continue;
      a.sx = (v.x * .5 + .5) * w; a.sy = (-v.y * .5 + .5) * h; a.sd = dist; shown.push(a); P.tagUpdate(a, follow === a);
      if (measure || !a.tw) { a.tw = a.tag.offsetWidth || 70; a.th = a.tag.offsetHeight || 22; } }
    // seen from above, a name that would cover another one moves up a little; whoever is followed or nearest keeps its place
    if (viewMode === 'overview') { shown.sort((p, q) => (follow === q) - (follow === p) || q.sy - p.sy);
      for (let i = 0; i < shown.length; i++) { const a = shown[i]; let y = a.sy;
        for (let n = 0; n < 4; n++) { let hit = false; for (let j = 0; j < i; j++) { const o = shown[j]; if (Math.abs(a.sx - o.sx) < (a.tw + o.tw) / 2 + 3 && y > o.py - o.th - 2 && y - a.th < o.py + 2) { y = o.py - o.th - 3; hit = true; } } if (!hit) break; }
        a.py = y; const want = Math.max(-64, y - a.sy); a.off = (a.off || 0) + (want - (a.off || 0)) * .25; a.py = a.sy + a.off; } }
    for (const a of shown) { if (viewMode !== 'overview') a.off = 0;
      a.tag.style.transform = `translate(${a.sx.toFixed(1)}px,${(a.sy + (a.off || 0)).toFixed(1)}px) translate(-50%,-100%)` + (viewMode === 'walk' ? ` scale(${Math.max(.6, Math.min(1, 5 / a.sd)).toFixed(3)})` : ''); } }

  /* ---------- life around the office (extras.js): fireworks, birds, the robot vacuum, steam ---------- */
  const fx = ctx.fx = { flash: 0, col: new THREE.Color(1, 1, 1) }; let showT = 0;
  const DIEREN = BASE ? makeHuisdieren(ctx, scene, { people: () => P.all, walker: () => viewMode === 'walk' && !walk.tween ? walk : null, cam, renderer }, { base: BASE, ver: VER, klein: quality !== 'high' && !tablet, aniso: quality === 'high' ? 8 : 4, hoog: quality === 'high' }) : null;
  const EXTRA = buildExtras(k, M, ctx, { cam, renderer, dot: dotT, night: () => 1 - dayF, wet: () => weatherNow().wet || ['snow', 'fog', 'storm'].includes(curKind), people: () => P.all, walker: () => viewMode === 'walk' && !walk.tween ? walk : null });
  // a burst lights the sky for a moment: the sky light takes its colour and falls back
  function fxStep(dt) { if (fx.flash > 0) { fx.flash *= Math.exp(-dt * 2.8); if (fx.flash < .004) fx.flash = 0; hemi.intensity = hemiI + fx.flash * .16; hemi.color.copy(hemiC).lerp(fx.col, Math.min(.75, fx.flash)); }
    if (showT > 0) { showT -= dt; if (showT <= 0 && !(intro && intro.shot)) showEnd(); } }
  function showEnd() { showT = 0; EXTRA.stopFireworks(); if (showNight || showSky) { showNight = showSky = false; applyLight(); } }
  // a show on request: night falls for as long as it lasts, and from the overview the camera goes to the street side to watch it over the lake
  function fireworks(sec, o = {}) { if (intro) endIntro(); sec = Math.max(8, Math.min(180, +sec || 40)); EXTRA.fireworks(sec); showT = sec + 3.5;
    showSky = true; if (o.night !== false && dayF > .2) showNight = true; applyLight();
    if (o.shot !== false && viewMode !== 'walk') startShot(sec); }

  /* ---------- loop ---------- */
  // one picture: indoors the floor first gets its reflection of the room (only on fast devices); the sun's shadows are then already there
  const mirror = licht.can ? makeMirror(renderer, scene) : null; let mirrorOK = true;
  function draw(dt) { P.detail(cam, stage.clientHeight * renderer.getPixelRatio(), quality === 'high' ? 1 : .6); const m = mirror && mirrorOK && quality === 'high' && GROUPS.ceil.visible && licht.U.gOn.value > 0; if (m) { mirror.draw(cam, ctx.noMirror); renderer.shadowMap.autoUpdate = false; } else if (mirror) mirror.off();
    if (composer) composer.render(dt); else renderer.render(scene, cam); renderer.shadowMap.autoUpdate = true; }
  let T = 0, last = performance.now(), scrI = 0, fpsN = 0, fpsT = 0, running = true;
  function screensStep(dt) { // one monitor per frame gets fresh pixels, so there is never a hitch
    for (const a of P.all) for (const s of (DESKS[a.id] || [])) { const on = a.screenOn(); s.on = on; s.text = SHOW ? '' : (a.state === 'work' ? a.task : ''); }
    for (const s of SC.SCREENS) s.m.emissiveIntensity = s.on ? scrK : .03;
    const n = SC.SCREENS.length; for (let q = 0; q < n; q++) { const s = SC.SCREENS[scrI = (scrI + 1) % n]; if (!s.on) continue; if (s.kind === 'game') SC.paintGame(s, T); else SC.paintScreen(s, T); break; }
    kpiT -= dt; if (kpiT <= 0) { kpiT = 2; kpiNow(); }
    if (P.meeting) { meetT += dt; if (meetT > 7) { meetT = 0; SC.drawMeet(undefined, ++meetSlide); } }
  }
  // from everything to the bare office: 1 without the mirror in the floor, 2 with a plain edge on the shadows, 3 'mid', 4 'low'. A tablet starts at 3 and goes up if it keeps up with ease;
  // so does a page that only seemed slow because it stood in the background. Three times at most, then it stays where it is
  const TOP = quality === 'high' || tablet ? 0 : quality === 'mid' ? 3 : 4; let step = quality === 'high' ? 0 : quality === 'mid' ? 3 : 4, ups = 0, rounds = 0;
  function setStep(n) { step = n; mirrorOK = n < 1; sun.shadow.radius = n < 2 ? 3 : 1; const q = n < 3 ? 'high' : n < 4 ? 'mid' : 'low', pr = Math.min(devicePixelRatio, n < 3 ? (coarse ? 1.75 : 2) : n < 4 ? 1.5 : 1); if (q !== quality || renderer.getPixelRatio() !== pr) { quality = q; renderer.setPixelRatio(pr); setupPost(); size(); } }
  let frameErr = 0, paused = false, gereed = !!opts.capture, eerste = null; const beeld = new Promise(r => { eerste = r; });
  function frame(now) {
    // the first timestamp after a long start-up can lie before 'last'; never let time run backwards
    const raw = Math.max(0, (now - last) / 1000) || 0, dt = Math.min(.05, raw), dtCam = Math.min(.2, raw); last = now; T += dt;
    if (document.hidden || paused || !gereed) { requestAnimationFrame(frame); return; }   // nothing to draw: tab in the background, the page says the office is out of sight, or the people are not in yet (drawing would only hold them up)
    try {
      licht.step(dt); weatherStep(dt, T); P.sim(dt, T); for (const f of ctx.TICK) f(dt, T); fxStep(dt); camStep(); doorStep(dt); if (intro) introStep(dtCam); else if (viewMode === 'walk') walkStep(walk.tween ? dtCam : dt); else controls.update();
      screensStep(dt);
      draw(dt);
      tags(); if (eerste) { eerste(); eerste = null; }
    } catch (e) { // one bad frame must not freeze the office: note it once, drop out of the film if that is where it happened, carry on
      if (frameErr++ < 3 && typeof console !== 'undefined') console.error('[kantoor]', e);
      if (intro) { try { endIntro(); } catch (e2) { intro = null; viewMode = 'overview'; controls.enabled = true; } }
    }
    // can the device keep up? Measured in real time, every four seconds (the first round is the start-up and does not count)
    fpsN++; fpsT += Math.min(raw, 1); if (fpsT > 4 && !opts.capture) { const fps = fpsN / fpsT, inside = GROUPS.ceil.visible; fpsN = 0; fpsT = 0; if (rounds++ < 1) { }
      else if (step < 1 && inside && fps < 38) setStep(1); else if (step < 2 && fps < 32) setStep(2); else if (step < 3 && fps < 27) setStep(3); else if (step < 4 && fps < 22) setStep(4);
      else if (step > TOP && ups < 3 && fps > 52) { ups++; setStep(TOP); } }
    if (running) requestAnimationFrame(frame);
  }
  const lichtKlaar = licht.start().then(ok => { if (!ok && licht.can) { interior.forEach(p => plight(...p)); if (gtao) gtao.blendIntensity = .9; applyLight(); } return ok; });
  // ready: the light and the people are in, and the first picture is drawn (with everything the graphics card has to prepare for it)
  const straks = ms => new Promise(r => setTimeout(r, ms)), klaar = Promise.race([Promise.all([lichtKlaar, P.klaar]), straks(opts.capture ? 60000 : 9000)]).then(() => { gereed = true; return opts.capture ? true : Promise.race([beeld, straks(4000)]); });
  if (opts.capture) running = false; else requestAnimationFrame(frame);

  return {
    people, team, dirs, P, hire, focus, licht, lichtKlaar, klaar, resetView, zoom, enterWalk, exitWalk, startIntro, endIntro, get introRunning() { return !!intro; }, seekIntro(kk) { if (intro) intro.t = kk * intro.dur; }, get view() { return viewMode; },
    setWeather(kd) { wxPick = kd; applyLight(); }, setFestive(v) { festive = !!v; applyLight(); }, get festive() { return festive; }, nieuwjaar: NY, setBoard(title, rows) { SC.drawBoard(title, rows); }, setKpis(d) { SC.setKpis(d); }, setTime(kd) { todPick = kd; applyLight(); },
    get quality() { return quality; }, setQuality(q) { quality = q; setupPost(); size(); },
    pause(v) { paused = !!v; }, get paused() { return paused; },
    fireworks, stopFireworks: showEnd, get shot() { return !!(intro && intro.shot); }, get fireworksOn() { return EXTRA.fireworksOn; }, get fireworksAuto() { return EXTRA.fireworksAuto; },
    // for tests and stills: run the office forward without drawing, then draw one frame
    advance(sec, step = .05) { for (let t = 0; t < sec; t += step) { T += step; P.sim(step, T); for (const f of ctx.TICK) f(step, T); fxStep(step); doorStep(step); } },
    renderOnce(t) { running = false; if (t != null) T = t; if (intro) introStep(0); for (let i = 0; i < 40; i++) doorStep(.05); P.sim(.016, T); for (const f of ctx.TICK) f(.016, T); fxStep(.016); for (const a of P.all) for (const s of (DESKS[a.id] || [])) s.on = a.screenOn(); for (const s of SC.SCREENS) { s.m.emissiveIntensity = s.on ? scrK : .03; if (s.kind === 'game') SC.paintGame(s, T); else if (s.on) SC.paintScreen(s, T); } kpiNow(); draw(.016); tags(); },
    vrij(a, b) { const d = new THREE.Vector3(...b).sub(tmp.set(...a)), l = d.length(); ray.set(new THREE.Vector3(...a), d.normalize()); ray.far = l; const t = ray.intersectObjects(Object.values(GROUPS).filter(g => g.visible).concat(GREENERY || []), true).some(h => h.distance > .25 && !(h.object.material && h.object.material.transparent)); ray.far = Infinity; return !t; }, // is there nothing between two points
    stats: () => ({ tris: TRIS, calls: renderer.info.render.calls, drawn: renderer.info.render.triangles, lights: lamps.length, screens: SC.SCREENS.length }),
    cam, controls, scene, renderer, walk, world: W, ctx,
  };
}
