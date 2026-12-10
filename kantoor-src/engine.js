// W&V live office: realistic 3D office with real-time daylight, weather, people and tasks.
// Shared by the admin portal (mode 'portal': real tasks) and the website (mode 'show': no work details).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import * as TX from './textures.js';
import { rnd, pick } from './textures.js';
import { buildPeople } from './people.js';

export function start(opts) {
  const SHOW = opts.mode === 'show';
  const stage = opts.stage, tagsEl = opts.tags;
  const coarse = matchMedia('(pointer:coarse)').matches;
  let quality = opts.quality || (coarse || Math.min(screen.width, screen.height) < 700 ? 'mid' : 'high');
  const WH = 2.8, CUT = 1.05;
  const ASSETS = opts.assets || null; // base url of real 3D models + HDRI; null = procedural only
  const HQ = [];   // {model, x, z, r, y, h|w} placements filled when the models load
  const hq = (model, x, z, r, o = {}) => { HQ.push({ model, x, z, r, ...o }); return !!ASSETS; };

  /* ---------- renderer ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.capture });
  renderer.setPixelRatio(Math.min(devicePixelRatio, quality === 'high' ? 2 : 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.prepend(renderer.domElement);
  TX.setAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .45;
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 500);
  const VIEW = new THREE.Vector3(.42, 1, .84).normalize(), HOME = new THREE.Vector3(-1, 0, -3.4);
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.target.copy(HOME); controls.enableDamping = true; controls.dampingFactor = .07; controls.maxPolarAngle = 1.32; controls.minPolarAngle = .15;
  controls.minDistance = 2.2; controls.maxDistance = 120; controls.screenSpacePanning = true;

  let composer = null, gtao = null, bloom = null;
  function setupPost() {
    composer = null; gtao = null; bloom = null;
    if (quality === 'low') return;
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, cam));
    if (quality === 'high') {
      gtao = new GTAOPass(scene, cam, 2, 2);
      gtao.updateGtaoMaterial({ radius: .45, distanceExponent: 1.4, thickness: 1, scale: 1.2, samples: 16 });
      gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      gtao.blendIntensity = .9; composer.addPass(gtao);
    }
    bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), .32, .55, .88); composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  setupPost();
  let homeD = 50, placed = false;
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; cam.aspect = w / h;
    homeD = Math.max(44, 45 / (.56 * Math.min(Math.max(cam.aspect, .85), 1.7)));
    if (!placed) { cam.position.copy(HOME).addScaledVector(VIEW, homeD); placed = true; }
    cam.updateProjectionMatrix(); renderer.setSize(w, h, false);
    if (composer) { composer.setSize(w, h); composer.setPixelRatio(renderer.getPixelRatio()); }
  }
  new ResizeObserver(size).observe(stage); size();

  /* ---------- materials ---------- */
  const MATS = {};
  function std(key, p = {}, set = null) {
    if (MATS[key]) return MATS[key];
    const m = new (p.physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)();
    const { physical, smooth, flat, ...rest } = p; if (flat) m.flatShading = true;
    if (set) { if (set.map) m.map = set.map; if (set.normalMap) { m.normalMap = set.normalMap; m.normalScale.set(p.ns || .6, p.ns || .6); } if (set.roughnessMap) m.roughnessMap = set.roughnessMap; m.userData.wuv = set.size; }
    delete rest.ns;
    for (const k in rest) { if (k === 'color' || k === 'emissive') m[k].set(rest[k]); else m[k] = rest[k]; }
    MATS[key] = m; return m;
  }
  const C = c => std('c' + c, { color: c, roughness: .7 });
  const R = (c, r = .5, mt = 0) => std('r' + c + r + mt, { color: c, roughness: r, metalness: mt });
  const M = {
    oak: std('oak', { color: '#ffffff', roughness: .38, envMapIntensity: 1.2 }, TX.herringboneFlat(['#dcab6c', '#d09d5f', '#e3b67b', '#c99559', '#d6a466'], '#8a5a32', 1.6)),
    walnut: std('walnut', { color: '#ffffff', roughness: .32, envMapIntensity: 1.2 }, TX.herringboneFlat(['#8f5a36', '#7d4c2d', '#9a6540', '#724328'], '#3e2414', 1.6)),
    walnutWood: R('#6e4429', .55),
    deck: std('deck', { color: '#ffffff', roughness: .8 }, TX.planks(['#8c6a4a', '#7d5d3f', '#977356'], '40,25,10', 2.2)),
    oakTop: std('oakTop', { color: '#ffffff', roughness: .45 }, TX.woodPanel('#cfa576', '90,55,25', 1.6)),
    walnutTop: std('walnutTop', { color: '#ffffff', roughness: .35, ns: .3 }, TX.woodPanel('#5f3d27', '25,12,4', 1.6)),
    carpet: std('carpet', { color: '#ffffff', roughness: .95 }, TX.patternCarpet('#a62d1e', '#c8563a', '#7e1f12', 2.6)),
    carpetG: std('carpetG', { color: '#ffffff', roughness: 1, ns: .5 }, TX.carpet('#2d3550', 2)),
    rug: std('rug', { color: '#ffffff', roughness: 1, ns: .8 }, TX.felt('#b08a5a', 1)),
    rugR: std('rugR', { color: '#ffffff', roughness: 1, ns: .8 }, TX.felt('#7c3a2e', 1)),
    terrazzo: std('terrazzo', { color: '#ffffff', roughness: .18, envMapIntensity: 1.3 }, TX.checker('#efe8da', '#cdbca1', 1.1)),
    terrazzoT: std('terrazzoT', { color: '#ffffff', roughness: .32 }, TX.terrazzo(1.8)),
    tileW: std('tileW', { color: '#ffffff', roughness: .25 }, TX.tiles('#eceae6', '#b8b4ad', .6, 4)),
    tileG: std('tileG', { color: '#ffffff', roughness: .35 }, TX.tiles('#5f6b66', '#3a403d', .9, 3)),
    tileK: std('tileK', { color: '#ffffff', roughness: .2 }, TX.tiles('#f2efe8', '#cfc8bc', .3, 4)),
    raised: std('raised', { color: '#ffffff', roughness: .6 }, TX.tiles('#8b9096', '#5d6166', 1.2, 2)),
    concrete: std('concrete', { color: '#ffffff', roughness: .55 }, TX.concrete(3)),
    plaster: std('plaster', { color: '#eadcc3', roughness: .92, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    plasterT: std('plasterT', { color: '#d9b88d', roughness: .92, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    maroon: std('maroon', { color: '#7c2521', roughness: .9, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    wains: R('#efe4cd', .6), rail: R('#7a4a2c', .55),
    teal: std('teal', { color: '#ffffff', roughness: 1, ns: .5 }, TX.felt('#2f6b6b', .5)), cream: R('#ece2c9', .55), blind: R('#efe7d6', .6),
    plasterW: std('plasterW', { color: '#7c2521', roughness: .9, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    plasterG: std('plasterG', { color: '#2f4a43', roughness: .9, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    plasterD: std('plasterD', { color: '#2f3238', roughness: .9, ns: .4 }, TX.plaster('#ffffff', 2.5)),
    plasterB: std('plasterB', { color: '#cfd8dc', roughness: .9, ns: .4 }, TX.plaster('#ffffff', 2.5)),
    brick: std('brick', { color: '#ffffff', roughness: .9, ns: .8 }, TX.brick(1.4)),
    klinker: std('klinker', { color: '#ffffff', roughness: .85, ns: .8 }, TX.klinkers(1.4)),
    asphalt: std('asphalt', { color: '#ffffff', roughness: .9, ns: .2 }, TX.asphalt(4)),
    grass: std('grass', { color: '#ffffff', roughness: 1 }, TX.grass(5)),
    alu: R('#2b2d31', .35, .7), aluL: R('#b8bcc2', .3, .8), steel: std('steel', { color: '#c4c8cc', roughness: .35, metalness: .9 }, TX.brushed(.6)),
    black: R('#1c1d20', .45, .3), chrome: R('#e6e8ea', .12, 1), brass: R('#c9a24a', .25, 1),
    whiteLac: R('#f3f2ef', .35), greyLac: R('#5a5f66', .4), cap: R('#232427', .8),
    fabricG: std('fabG', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#5b6670', .3)),
    fabricB: std('fabB', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#2e3a4d', .3)),
    fabricR: std('fabR', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#8c3b2f', .3)),
    fabricS: std('fabS', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#c9bba4', .3)),
    fabricK: std('fabK', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#2a2b2f', .25)),
    feltG: std('feltG', { color: '#ffffff', roughness: 1, ns: .6 }, TX.felt('#55705f', .6)),
    feltB: std('feltB', { color: '#ffffff', roughness: 1, ns: .6 }, TX.felt('#4a5d78', .6)),
    feltPool: std('feltPool', { color: '#ffffff', roughness: 1, ns: .4 }, TX.felt('#1f6b44', .6)),
    leather: std('leather', { color: '#ffffff', roughness: .55, ns: .5 }, TX.leather('#5a3424', .35)),
    leatherK: std('leatherK', { color: '#ffffff', roughness: .5, ns: .5 }, TX.leather('#26221f', .35)),
    ceramic: R('#f4f2ee', .15), soil: R('#3b2a1f', 1), screenOff: R('#0b0d10', .2, .3),
    glass: std('glass', { physical: true, color: '#cfe3ea', roughness: .04, metalness: 0, transparent: true, opacity: .16, depthWrite: false, envMapIntensity: 1.4, emissive: '#ffd59a', emissiveIntensity: 0 }),
    glassP: std('glassP', { physical: true, color: '#e6f1f4', roughness: .06, transparent: true, opacity: .1, depthWrite: false, envMapIntensity: 1.2 }),
    water: std('water', { physical: true, color: '#1d3b48', roughness: .06, metalness: .1, envMapIntensity: 1.3, clearcoat: 1 }),
    bulb: std('bulb', { color: '#fff4dc', emissive: '#ffe1b0', emissiveIntensity: 2, roughness: .4 }),
    panel: std('panel', { color: '#ffffff', emissive: '#fff6e6', emissiveIntensity: 1.2, roughness: .6 }),
  };
  const leafM = {}; for (const k of ['broad', 'snake', 'fig']) leafM[k] = new THREE.MeshStandardMaterial({ map: TX.leafTex(k), alphaTest: .5, side: THREE.DoubleSide, roughness: .6 });
  const foliage = std('foliage', { color: '#ffffff', roughness: .95 }, { map: TX.foliageTex(), size: 1.2 });

  /* ---------- geometry helpers; static meshes are merged per bucket and material ---------- */
  const BUCKETS = { base: [], upper: [], cap: [], ceil: [] }; let B = 'base', STATIC = true;
  const GC = {}; const G = (k, f) => GC[k] || (GC[k] = f());
  function add(geo, m, x, y, z, p, shadow = true) {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; (p || scene).add(o);
    if (STATIC) { o.userData.b = B; BUCKETS[B].push(o); } return o;
  }
  const box = (w, h, d, m, x, y, z, p) => add(G(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), m, x, y + h / 2, z, p);
  const rbox = (w, h, d, r, m, x, y, z, p) => add(G(`r${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01))), m, x, y + h / 2, z, p);
  const cyl = (rt, rb, h, m, x, y, z, s = 18, p) => add(G(`c${rt},${rb},${h},${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s)), m, x, y + h / 2, z, p);
  const sph = (r, m, x, y, z, p) => add(G(`s${r}`, () => new THREE.IcosahedronGeometry(r, 2)), m, x, y, z, p);
  const tor = (r, t, m, x, y, z, arc = Math.PI * 2, p) => add(G(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 10, 24, arc)), m, x, y, z, p);
  const grp = (x, z, r = 0, y = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; scene.add(g); return g; };
  const flat = (w, d, m, x, z, y = 0) => { const o = box(w, .012, d, m, x, y, z); o.castShadow = false; return o; };
  const pic = (w, h, m, x, y, z, ry, p) => { const o = add(G(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)), m, x, y, z, p, false); o.rotation.y = ry; return o; };
  function ctexMat(w, h, fn, emissive = false) { const t = TX.draw(w, h, fn); return emissive ? new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1, roughness: .3 }) : new THREE.MeshStandardMaterial({ map: t, roughness: .7 }); }

  const NOW = new Date(), XMAS = NOW.getMonth() === 11 || (NOW.getMonth() === 0 && NOW.getDate() <= 6);
  /* ---------- ground, street, surroundings ---------- */
  const groundY = -.3;
  box(120, .2, 90, M.grass, 0, groundY - .2, -6).castShadow = false;
  box(28.6, .3, 26.6, M.concrete, 0, groundY, -4);
  box(80, .02, 2.8, M.klinker, 0, groundY, 12.3).castShadow = false;
  box(3.2, .02, 2.2, M.klinker, 1.5, groundY, 10.1).castShadow = false;
  const roadM = M.asphalt; box(80, .02, 5.6, roadM, 0, groundY - .01, 16.3).castShadow = false;
  for (let x = -38; x < 39; x += 4) flat(1.8, .13, R('#e6e1cf', .6), x, 16.3, groundY + .012);
  box(80, .14, .2, M.concrete, 0, groundY, 13.72); box(80, .14, .2, M.concrete, 0, groundY, 18.95);
  box(80, .02, 2.6, M.klinker, 0, groundY, 20.4).castShadow = false;
  // canal behind the office (Vinkeveen water)
  box(70, .02, 9, M.water, 0, groundY + .004, -29).castShadow = false;
  box(70, .12, .35, M.concrete, 0, groundY, -24.4); box(70, .12, .35, M.concrete, 0, groundY, -33.6);
  for (let i = 0; i < 9; i++) box(.7, .08, 3.2, M.deck, -6 + i * .75, groundY - .02, -26.2);
  for (const x of [-6.1, -.1]) for (const z of [-24.9, -27.6]) cyl(.08, .08, .9, M.walnut, x, groundY - .6, z, 8);

  const lamps = [];
  function plight(x, y, z, d, i = 1, street = false) { const l = new THREE.PointLight(0xffc98a, i, d, 2); l.position.set(x, y, z); l.userData = { i, street }; scene.add(l); lamps.push(l); return l; }
  for (const x of [-16, -4, 7, 19]) { // street lights
    cyl(.05, .08, 4.2, M.alu, x, groundY, 13.4, 10); const arm = box(.9, .05, .07, M.alu, x + .4, groundY + 4.15, 13.4);
    rbox(.5, .1, .22, .03, M.alu, x + .85, groundY + 4.05, 13.4); box(.4, .02, .16, M.bulb, x + .85, groundY + 4.04, 13.4).castShadow = false;
    plight(x + .85, groundY + 3.8, 13.6, 14, 2.2, true);
  }
  for (const x of [-9, 13]) { // benches
    const g = grp(x, 12.9); for (let k = 0; k < 4; k++) rbox(1.6, .04, .1, .015, M.deck, 0, .14, -.18 + k * .12, g);
    for (let k = 0; k < 3; k++) rbox(1.6, .1, .03, .012, M.deck, 0, .26 + k * .12, .24, g);
    for (const dx of [-.7, .7]) box(.06, .45, .5, M.alu, dx, groundY, 0, g);
  }
  // bike rack + Dutch bikes
  function bike(x, z, r, c) { const g = grp(x, z, r, groundY); for (const dz of [-.5, .5]) { const w = tor(.32, .018, M.black, 0, .34, dz, Math.PI * 2, g); w.rotation.y = Math.PI / 2; }
    const f = box(.03, .03, .9, R(c, .35, .4), 0, .48, 0, g); const s = box(.03, .45, .03, R(c, .35, .4), 0, .34, -.18, g); s.rotation.x = .3;
    rbox(.12, .04, .24, .02, M.leatherK, 0, .78, -.22, g); box(.03, .45, .03, R(c, .35, .4), 0, .4, .42, g); box(.5, .025, .025, M.black, 0, .86, .42, g); }
  for (let i = 0; i < 4; i++) bike(9 + i * .55, 12.4, 0, pick(['#1c1c1e', '#2d4b6e', '#6b1f2a', '#e7e2d6']));
  // our cars: extruded side profiles so they read as real cars (no brand badges)
  function profileShape(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; }
  function extr(pts, depth, bevel = .06, curve = 6) { const g = new THREE.ExtrudeGeometry(profileShape(pts), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: curve }); g.translate(0, 0, -depth / 2); return g; }
  function wheel(g, x, z, r, rimM, kind) { const side = z > 0 ? 1 : -1;
    const t = add(G('tire' + r, () => new THREE.CylinderGeometry(r, r, .27, 32)), R('#151517', .85), x, r, z, g); t.rotation.x = Math.PI / 2;
    const rim = add(G('rim' + r, () => new THREE.CylinderGeometry(r * .66, r * .66, .275, 32)), R('#1c1d20', .5, .6), x, r, z, g); rim.rotation.x = Math.PI / 2;
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; for (const o of kind === 'q8' ? [-.07, .07] : [0]) { const sp = box(.035, r * .62, .02, rimM, 0, 0, 0, g); sp.position.set(x + Math.sin(a + o) * r * .32, r + Math.cos(a + o) * r * .32, z + side * .14); sp.rotation.z = -(a + o); } }
    const hub = cyl(r * .14, r * .14, .02, rimM, x, 0, z + side * .14, 16, g); hub.rotation.x = Math.PI / 2; hub.position.y = r;
    const disc = cyl(r * .5, r * .5, .03, R('#5b5e63', .4, .8), x, 0, z + side * .1, 24, g); disc.rotation.x = Math.PI / 2; disc.position.y = r; }
  function car(x, z, c, kind, f = 1, plate = '') {
    const g = grp(x, z, f > 0 ? 0 : Math.PI, groundY + .02);
    const paint = std('car' + c, { physical: true, smooth: true, color: c, roughness: .22, metalness: .55, clearcoat: 1, clearcoatRoughness: .05 });
    const glassC = std('carglass', { physical: true, smooth: true, color: '#0b1014', roughness: .03, metalness: .3, clearcoat: 1 });
    const blk = std('cartrim', { smooth: true, color: '#121316', roughness: .35, metalness: .2 }), chromeM = std('carchrome', { smooth: true, color: '#d9dde1', roughness: .12, metalness: 1 });
    const head = std('headl', { color: '#fff', emissive: '#e8f1ff', emissiveIntensity: 1.2 }), tail = std('taill', { color: '#300', emissive: '#ff1a1a', emissiveIntensity: 1.6 });
    const q8 = kind === 'q8', W = q8 ? 1.98 : 1.88, L = q8 ? 5.0 : 4.55, hl = L / 2;
    // lower body (to the belt line) and the cabin/glasshouse
    const body = q8 ? [[hl, .3], [hl + .04, .62], [hl - .12, .82], [1.25, .98], [-1.6, 1.02], [-2.3, .98], [-hl, .86], [-hl - .03, .4], [-hl + .1, .3]]
      : [[hl, .3], [hl + .05, .66], [hl - .1, .86], [1.15, .98], [-1.5, 1.0], [-hl + .1, .98], [-hl, .5], [-hl + .1, .3]];
    add(extr(body, W - .12, .06), paint, 0, 0, 0, g);
    const cab = q8 ? [[1.2, .96], [.15, 1.5], [-1.05, 1.52], [-2.2, 1.0]] : [[1.1, .96], [.2, 1.52], [-1.45, 1.55], [-1.95, 1.48], [-2.05, .98]];
    add(extr(cab, W - .32, .05), glassC, 0, 0, 0, g);
    const roof = q8 ? [[.18, 1.5], [-1.05, 1.52], [-1.7, 1.33], [-1.62, 1.3], [-1.02, 1.47], [.2, 1.46]] : [[.22, 1.5], [-1.45, 1.53], [-1.95, 1.46], [-1.9, 1.43], [-1.45, 1.49], [.24, 1.46]];
    add(extr(roof, W - .3, .05), paint, 0, 0, 0, g);
    for (const s of [-1, 1]) { const zz = s * (W / 2 - .17); for (const [px, py, rz, hh] of q8 ? [[.7, 1.23, .67, .62], [-.42, 1.24, 0, .52], [-1.6, 1.2, -.55, .5]] : [[.65, 1.24, .62, .62], [-.5, 1.25, 0, .55], [-1.75, 1.24, -.1, .55]]) { const p2 = box(.07, hh, .04, s > 0 ? paint : paint, px, py - hh / 2, zz + s * .005, g); p2.rotation.z = rz; }
      box(L - .9, .06, .02, blk, -.1, .34, s * (W / 2 + .005), g); // sill trim
      box(q8 ? 3.1 : 2.9, .02, .015, chromeM, -.4, .99, s * (W / 2 - .08), g); // window line
      for (const wx of [hl - .95, -hl + .95]) { const arch = add(G('arch', () => new THREE.TorusGeometry(.44, .05, 6, 20, Math.PI)), blk, wx, .33, s * (W / 2 - .02), g); }
      box(.14, .1, .18, paint, .95, 1.02, s * (W / 2 + .05), g); box(.12, .025, .06, blk, .9, .86, s * (W / 2 + .01), g); // mirror + handle
      box(.12, .025, .015, blk, -.4, .86, s * (W / 2 + .01), g); }
    if (q8) { // big octagonal single-frame grille, slim headlights, full-width rear light bar
      const gr = add(G('q8grille', () => extr([[0, -.28], [.32, -.28], [.42, -.12], [.42, .14], [.32, .25], [-.32, .25], [-.42, .14], [-.42, -.12], [-.32, -.28]], .02, .01)), blk, hl + .1, .56, 0, g); gr.rotation.y = Math.PI / 2;
      const gf = add(G('q8frame', () => { const s = profileShape([[0, -.31], [.34, -.31], [.45, -.13], [.45, .16], [.34, .28], [-.34, .28], [-.45, .16], [-.45, -.13], [-.34, -.31]]); const h = profileShape([[0, -.28], [.32, -.28], [.42, -.12], [.42, .14], [.32, .25], [-.32, .25], [-.42, .14], [-.42, -.12], [-.32, -.28]]); s.holes.push(h); const g2 = new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }); return g2; }), R('#3a3c40', .3, .8), hl + .085, .56, 0, g); gf.rotation.y = Math.PI / 2;
      for (let k = 0; k < 6; k++) box(.012, .02, .72, chromeM, hl + .11, .38 + k * .08, 0, g);
      for (const s of [-1, 1]) { box(.05, .07, .42, head, hl - .02, .78, s * .64, g); box(.05, .02, .38, std('drl', { color: '#fff', emissive: '#ffffff', emissiveIntensity: 2 }), hl - .015, .74, s * .64, g); box(.04, .1, .26, blk, hl + .04, .35, s * .75, g); }
      box(.04, .045, W - .3, tail, -hl - .02, .84, 0, g); for (const s of [-1, 1]) box(.04, .1, .36, tail, -hl - .015, .8, s * .74, g); box(.05, .05, .9, blk, -hl + .02, .78, 0, g);
      rbox(.5, .04, W - .4, .02, paint, -1.85, 1.31, 0, g); // roof spoiler
    } else { // split headlights, hexagon grille with bars, light bar at the back
      const gr = add(G('lkgrille', () => extr([[0, -.2], [.4, -.2], [.5, 0], [.4, .16], [-.4, .16], [-.5, 0], [-.4, -.2]], .02, .01)), blk, hl + .1, .5, 0, g); gr.rotation.y = Math.PI / 2;
      for (let k = 0; k < 4; k++) box(.012, .018, .84, R('#3a3c40', .3, .8), hl + .115, .38 + k * .075, 0, g);
      for (const s of [-1, 1]) { box(.05, .025, .5, std('drl', { color: '#fff', emissive: '#ffffff', emissiveIntensity: 2 }), hl - .02, .84, s * .55, g); box(.05, .12, .22, head, hl + .01, .58, s * .7, g); box(.05, .16, .06, std('drl'), hl, .58, s * .85, g); }
      box(.04, .06, W - .25, tail, -hl - .015, .9, 0, g); for (let k = 0; k < 9; k++) box(.042, .07, .02, blk, -hl - .02, .9, -W / 2 + .2 + k * (W - .4) / 8, g);
      for (const s of [-1, 1]) box(.08, .04, 2.3, blk, -.3, 1.58, s * (W / 2 - .3), g); // roof rails
    }
    if (plate) { const pm = ctexMat(256, 56, (cx, w, h) => { cx.fillStyle = '#f6c90e'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#1d3a8a'; cx.fillRect(0, 0, 26, h); cx.fillStyle = '#fff'; cx.font = '700 14px sans-serif'; cx.fillText('NL', 4, 48); cx.fillStyle = '#111'; cx.font = '700 36px monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(plate, 140, 30); });
      pic(.52, .115, pm, hl + .12, .3, 0, Math.PI / 2, g); pic(.52, .115, pm, -hl - .05, .6, 0, -Math.PI / 2, g); }
    const rimM = q8 ? std('rimq8', { smooth: true, color: '#c9cdd2', roughness: .2, metalness: 1 }) : std('rimlk', { smooth: true, color: '#2b2d31', roughness: .3, metalness: .8 });
    const r = q8 ? .38 : .36; for (const wx of [hl - .95, -hl + .95]) for (const s of [-1, 1]) wheel(g, wx, s * (W / 2 - .08), r, rimM, kind);
  }
  const suv = car;
  // parking bays in front of the door
  for (const x of [-4.2, -1.4, 4.4, 7.2]) flat(.08, 2.2, R('#ece8dc', .6), x, 15.1, groundY + .012);
  car(-3, 15.05, '#a3111a', 'q8', 1, 'W-V-01');
  car(5.9, 15.05, '#16264a', 'lynk', 1, 'W-V-02');
  suv(-22, 15.1, '#55606a', 'lynk', 1); suv(26, 17.6, '#d9d6cf', 'lynk', -1); suv(-12, 17.6, '#202226', 'q8', -1);
  const fairyM = ['#ffd9a0', '#ffe6b8', '#ffcf80'].map((c, i) => std('fairy' + i, { color: '#000', emissive: c, emissiveIntensity: 3 }));
  const ornM = [0, 1, 2, 3].map(k => std('orn' + k, { physical: true, color: ['#c1121f', '#ffd166', '#e0e0e0', '#2a9d8f'][k], roughness: .1, metalness: .7, clearcoat: 1 }));
  const starM = std('starM', { color: '#ffd166', emissive: '#ffd166', emissiveIntensity: 2.5 }); G('star', () => new THREE.OctahedronGeometry(.13));
  // trees: trunk + clustered canopy
  const pineM = ['#1f4a2c', '#24553a', '#2c6141', '#1b4127'].map((c, i) => std('pine' + i, { color: c, roughness: .9, flat: true })), roundM = ['#4f7f38', '#5c8c3e', '#6d9a45'].map((c, i) => std('rnd' + i, { color: c, roughness: .9, flat: true }));
  function tree(x, z, s, kind = 'pine', lights = false) {
    cyl(.09 * s, .14 * s, 1 * s, R('#5a3d28', .95), x, groundY, z, 6);
    if (kind === 'pine') { const m = pick(pineM); for (let k = 0; k < 3; k++) add(G('cone' + k, () => new THREE.ConeGeometry(1.15 - k * .3, 1.5 - k * .15, 7)), m, x, groundY + (1.5 + k * .8) * s, z).scale.setScalar(s);
      if (XMAS && lights) { for (let k = 0; k < 26; k++) { const f = k / 26, y = groundY + (.95 + f * 2.5) * s, r = (1.08 - f * .95) * s, t = k * 2.39; const o = sph(.04, fairyM[k % 3], x + Math.cos(t) * r, y, z + Math.sin(t) * r); o.castShadow = false; }
        for (let k = 0; k < 6; k++) { const f = rnd() * .8, t = rnd() * 6.28, r = (1.05 - f * .95) * s; sph(.07 * s, ornM[k % 4], x + Math.cos(t) * r, groundY + (1 + f * 2.4) * s, z + Math.sin(t) * r); }
        const st = add(G('star'), starM, x, groundY + 3.65 * s, z); st.castShadow = false; st.scale.setScalar(2 * s); }
      return; }
    const m = pick(roundM); for (let k = 0; k < 3; k++) { const o = add(G('ico0', () => new THREE.IcosahedronGeometry(1, 0)), m, x + (rnd() - .5) * .8 * s, groundY + (1.6 + rnd() * .7) * s, z + (rnd() - .5) * .8 * s); o.scale.setScalar((.75 + rnd() * .4) * s); o.rotation.set(rnd() * 3, rnd() * 3, 0); }
  }
  for (let i = 0; i < 190; i++) { const x = rnd() * 110 - 55, z = rnd() * 80 - 50; if (x > -20 && x < 17.5 && z > -24 && z < 11.5) continue; if (z > 10.5 && z < 22) continue; if (z < -24 && z > -34) continue;
    tree(x, z, .9 + rnd() * .8, 'pine', Math.hypot(x, z + 4) < 30 && rnd() > .35); }
  for (const [x, z] of [[-22, 12.6], [24, 13], [-30, 12.8], [17.5, 10.6], [-12, 20.5], [6, 20.6], [-24, 20.5]]) tree(x, z, 1.1, 'round');
  for (const [x, z] of [[-17, 6], [16.5, 4], [16.5, -8], [-17.5, -12], [-19, 2], [17, -15]]) tree(x, z, 1.2, 'pine', true);
  function hedge(x1, x2, z) { const o = rbox(x2 - x1, .75, .7, .25, foliage, (x1 + x2) / 2, groundY, z); }
  hedge(-13.8, -1.4, 9.95); hedge(4.4, 6.2, 9.95); hedge(9.2, 13.8, 9.95);
  for (let i = 0; i < 40; i++) sph(.05, R(pick(['#ff6b9a', '#ffd166', '#f8f9fa', '#c77dff']), .6), -13.4 + rnd() * 11.6, groundY + .76, 9.7 + rnd() * .5);
  // neighbours across the street
  function house(x, w, hgt, c) { box(w, hgt, 7, M.brick, x, groundY, 26); const roof = add(G(`roof${w}`, () => { const g = new THREE.CylinderGeometry(.01, 4.4, 2.6, 4, 1); g.rotateY(Math.PI / 4); g.scale(w / 6.2, 1, 7.4 / 6.2); return g; }), R(c, .8), x, groundY + hgt + 1.3, 26);
    for (let k = 0; k < Math.floor(w / 2.2); k++) for (let f = 0; f < 2; f++) { box(1, 1.2, .05, std('hwin', { color: '#22303a', roughness: .1, emissive: '#ffcf8a', emissiveIntensity: 0 }), x - w / 2 + 1.2 + k * 2.2, groundY + .9 + f * 2.6, 22.47); } }
  house(-18, 8, 5.6, '#3a3a3e'); house(-8, 9, 6, '#4a3b34'); house(3, 7, 5.4, '#3a3a3e'); house(13, 10, 6.2, '#2e3236'); house(25, 8, 5.6, '#4a3b34');

  /* ---------- floors ---------- */
  flat(18, 9, M.carpet, -5, 4.5); flat(10, 9, M.oak, -9, -4.5); flat(8, 9, M.oak, 0, -4.5); flat(10, 9, M.terrazzo, 9, -4.5); flat(10, 9, M.walnut, 9, 4.5);
  flat(28, 2.1, M.concrete, 0, -10.05); flat(26, .9, M.rugR, 0, -10.05, .012);
  flat(7, 5.9, M.tileW, -10.5, -14.05); flat(10, 5.9, M.carpetG, -2, -14.05); flat(5, 5.9, M.raised, 5.5, -14.05); flat(6, 5.9, M.walnut, 11, -14.05);
  flat(3.6, 6.6, M.deck, -16, -4.8, groundY + .02);

  /* ---------- walls ---------- */
  const WALLS = []; // for collision in walk mode
  function piece(hz, cx, cz, len, y0, y1, m, t, cut) {
    // split at CUT: lower in base, upper in 'upper' (hidden in the overview), with a cap at the cut
    const put = (a, b, bucket) => { if (b - a < .001) return; const pb = B; B = bucket; const o = box(hz ? len : t, b - a, hz ? t : len, m, cx, a, cz); if (m === M.glass || m === M.glassP) o.castShadow = false; B = pb; };
    if (!cut || y1 <= CUT) put(y0, y1, 'base'); else if (y0 >= CUT) put(y0, y1, 'upper'); else { put(y0, CUT, 'base'); put(CUT, y1, 'upper'); }
  }
  function wall(x1, z1, x2, z2, kind, m) {
    const hz = z1 === z2, len = hz ? Math.abs(x2 - x1) : Math.abs(z2 - z1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    const back = (hz && z1 === -17) || (!hz && x1 === -14 && x2 === -14 && kind === 'ext');
    const cut = !back; WALLS.push([x1, z1, x2, z2]);
    const P = (y0, y1, mm, t, l = len, ox = 0) => piece(hz, cx + (hz ? ox : 0), cz + (hz ? 0 : ox), l, y0, y1, mm, t, cut);
    if (kind === 'ext') {
      P(0, .5, M.plasterT, .34, len + .34); P(.5, .56, M.cream, .4, len + .34); P(.56, 2.45, M.glass, .03); P(2.45, 2.56, M.walnutWood, .2); P(2.56, WH + .25, M.plasterT, .34, len + .34);
      if (back) { const nb = Math.max(1, Math.round(len / 1.8)); for (let i = 0; i < nb; i++) { const o = -len / 2 + len * (i + .5) / nb, bl = len / nb - .12; for (let k = 0; k < 9; k++) P(1.55 + k * .095, 1.6 + k * .095, M.blind, .02, bl, o); } }
      const n = Math.max(1, Math.round(len / 1.8)); for (let i = 0; i <= n; i++) P(.56, 2.45, M.alu, .14, .07, -len / 2 + len * i / n);
      if (len > 3) P(1.35, 1.39, M.alu, .1); // transom line
    } else if (kind === 'glass') {
      P(0, .06, M.alu, .1); P(.06, WH - .06, M.glassP, .025); P(WH - .06, WH, M.alu, .1);
      const n = Math.max(1, Math.round(len / 1.3)); for (let i = 0; i <= n; i++) P(0, WH, M.alu, .08, .05, -len / 2 + len * i / n);
      P(1.1, 1.18, std('frost', { color: '#ffffff', roughness: .9, transparent: true, opacity: .55 }), .03);
    } else {
      if (m === M.tileW || m === M.plasterD) { P(0, WH, m, .16, len + .16); P(0, .09, M.black, .19, len + .17); }
      else { P(0, .92, M.wains, .17, len + .17); P(.92, .98, M.rail, .2, len + .19); P(.98, WH, m, .16, len + .16); P(0, .1, M.rail, .19, len + .18); P(WH - .08, WH, M.cream, .2, len + .2);
        for (let i = 0; i <= Math.floor(len / .6); i++) P(.1, .86, M.cream, .19, .03, -len / 2 + i * .6 + .04); }
    }
    if (cut) { const pb = B; B = 'cap'; box(hz ? len + (kind === 'ext' ? .34 : .16) : (kind === 'ext' ? .36 : .18), .03, hz ? (kind === 'ext' ? .36 : .18) : len + (kind === 'ext' ? .34 : .16), M.cap, cx, CUT, cz); B = pb; }
  }
  [[-14, 9, 0, 9], [3, 9, 14, 9], [-14, -17, -14, 9], [14, -17, 14, 9], [-14, -17, 14, -17]].forEach(w => wall(...w, 'ext'));
  wall(-14, -9, 1.9, -9, 'int', M.plasterW); wall(3.1, -9, 14, -9, 'int', M.plasterW);
  for (const [a, b] of [[-14, -9.2], [-7.8, -2.7], [-1.3, 4.8], [6.2, 8.8], [10.2, 14]]) wall(a, -11.1, b, -11.1, 'int', M.plaster);
  wall(-7, -11.1, -7, -17, 'int', M.tileW); wall(3, -11.1, 3, -17, 'int', M.plasterD); wall(8, -11.1, 8, -17, 'int', M.plasterD);
  wall(-14, 0, -8, 0, 'glass'); wall(-6, 0, 1.5, 0, 'glass');
  wall(-4, -9, -4, -3, 'int', M.plasterB);
  wall(4, -9, 4, -5, 'int', M.plaster); wall(4, -2, 4, 0, 'int', M.plaster);
  for (const w of [[4, 0, 4, 3], [4, 6, 4, 9], [4, 0, 9, 0], [11, 0, 14, 0]]) wall(...w, 'int', M.plasterG);
  // entrance: lit canopy, glass double doors, big planters, apron with grass strips
  for (const x of [-.05, 3.05]) box(.16, 2.7, .36, M.walnutWood, x, 0, 9);
  box(3.3, .16, .4, M.walnutWood, 1.5, 2.5, 9);
  rbox(4.6, .16, 2.4, .03, M.cream, 1.5, 2.72, 10.1); box(4.7, .06, 2.5, M.walnutWood, 1.5, 2.86, 10.1); box(4.4, .02, 2.2, M.panel, 1.5, 2.71, 10.1).castShadow = false;
  for (const x of [-.6, 3.6]) box(.12, 2.72, .12, M.alu, x, groundY, 11.15);
  const DOORS = []; STATIC = false;
  for (const x of [.78, 2.22]) { const g = grp(x, 9.08); box(1.3, 2.3, .035, M.glass, 0, .06, 0, g).castShadow = false; box(1.34, .06, .06, M.alu, 0, .03, 0, g); box(1.34, .06, .06, M.alu, 0, 2.33, 0, g); box(.06, 2.3, .06, M.alu, x < 1.5 ? -.66 : .66, .06, 0, g); box(.04, .3, .04, M.chrome, x < 1.5 ? .52 : -.52, 1, .04, g); DOORS.push({ g, x, dir: x < 1.5 ? -1 : 1, open: 0 }); }
  STATIC = true;
  box(3, .02, 1.3, M.fabricK, 1.5, 0, 8.3).castShadow = false;
  box(4.8, .06, 2.2, M.concrete, 1.5, groundY, 10.1); for (const x of [-1.6, 4.6]) box(1.3, .04, 1.6, M.grass, x, groundY + .02, 10.3);
  function bigPlant(x, z, s = 1) { const g = grp(x, z, rnd() * 6, groundY + .04); cyl(.32 * s, .25 * s, .6 * s, R('#1f2023', .5), 0, 0, 0, 8, g); cyl(.3 * s, .3 * s, .02, M.soil, 0, .58 * s, 0, 8, g);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28 + rnd() * .3, l = pic(.42 * s, 1.1 * s, leafM.broad, Math.cos(a) * .12 * s, (1.05 + rnd() * .4) * s, Math.sin(a) * .12 * s, 0, g); l.rotation.order = 'YXZ'; l.rotation.y = -a + Math.PI / 2; l.rotation.x = -(.35 + rnd() * .45); l.castShadow = true;
      const st = box(.02, .6 * s, .02, R('#4f7d38', .7), Math.cos(a) * .08 * s, .55 * s, Math.sin(a) * .08 * s, g); st.rotation.z = Math.cos(a) * .3; st.rotation.x = -Math.sin(a) * .3; } }
  bigPlant(-1.4, 9.6, 1.2); bigPlant(4.4, 9.6, 1.2);
  // reception counter just inside the door
  { const g = grp(3.25, 7.7, -Math.PI / 2); rbox(1.9, 1.05, .5, .04, M.walnutWood, 0, 0, 0, g); rbox(2, .05, .62, .02, R('#efe7d6', .4), 0, 1.05, .04, g); for (let i = 0; i < 9; i++) box(.06, .95, .02, R('#8a5a36', .6), -.86 + i * .215, .05, .26, g);
    rbox(1.9, .05, .36, .02, R('#efe7d6', .5), 0, .72, -.2, g); box(.5, .3, .03, M.black, .3, .77, -.05, g); box(.46, .015, .14, R('#2b2d31', .5), .3, .77, -.22, g); cyl(.05, .04, .2, R('#e8e8e8', .3), -.6, 1.1, 0, 8, g); for (let i = 0; i < 4; i++) sph(.05, R(['#e63946', '#ffd166', '#f4f1ea', '#e76f51'][i], .6), -.6 + (i - 1.5) * .04, 1.33 + (i % 2) * .04, 0, g); }
  { const sign = ctexMat(512, 160, (c, w, h) => { c.fillStyle = '#7a4a2c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#8a5634' : '#6e4227'; c.fillRect(i * 32, 0, 30, h); } c.fillStyle = '#f2e6c9'; c.font = '600 70px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('W&V', w / 2, 62); c.font = '500 22px Jost, sans-serif'; c.fillText('W E B S I T E S  ·  I N N O V A T I O N S', w / 2, 122); });
    pic(1.9, .6, sign, 3.88, 1.75, 7.7, -Math.PI / 2); sign.emissive = new THREE.Color(0xffffff); sign.emissiveMap = sign.map; sign.emissiveIntensity = .55;
    for (const dz of [-.75, .75]) { sph(.035, M.bulb, 3.84, 2.15, 7.7 + dz); }
    const front = ctexMat(512, 128, (c, w, h) => { c.fillStyle = '#1d1d1f'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2e6c9'; c.font = '600 72px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('W&V', w / 2, 58); c.font = '500 20px Jost, sans-serif'; c.fillText('W E L K O M', w / 2, 108); }, true);
    rbox(.06, .42, 1.1, .02, R('#1d1d1f', .4), 2.98, .45, 7.7); pic(1.0, .25 * 1.0 * 1.6, front, 2.945, .66, 7.7, -Math.PI / 2);
    chair(3.8, 7.7, Math.PI / 2); }
  const signM = ctexMat(1024, 256, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '500 112px Jost, Helvetica, sans-serif'; c.fillText('W&V', w / 2, h * .42); c.font = '400 40px Jost, Helvetica, sans-serif'; c.fillText('W E B S I T E S   ·   I N N O V A T I O N S', w / 2, h * .8); }, true);
  B = 'upper'; pic(2.6, .65, signM, 1.5, 2.95, 9.22, 0); B = 'base';
  box(2.9, 1, .3, M.alu, 7.5, groundY, 10.4); pic(2.6, .65, signM, 7.5, .38 + groundY + .1, 10.56, 0);

  /* ---------- furniture ---------- */
  function plant(x, z, s = 1, kind = 'broad', pot = M.ceramic, y = 0) {
    if (ASSETS && kind !== 'snake') { hq('plant', x, z, rnd() * 6, { y, h: (kind === 'fig' ? 1.5 : 1.05) * s, proc: () => plantP(x, z, s, kind, pot, y) }); return; }
    plantP(x, z, s, kind, pot, y);
  }
  function plantP(x, z, s = 1, kind = 'broad', pot = M.ceramic, y = 0) {
    const g = grp(x, z, rnd() * 6, y);
    cyl(.2 * s, .15 * s, .4 * s, pot, 0, 0, 0, 24, g); cyl(.185 * s, .185 * s, .01, M.soil, 0, .38 * s, 0, 16, g);
    const n = kind === 'snake' ? 9 : kind === 'fig' ? 11 : 14;
    if (kind === 'fig') cyl(.02 * s, .025 * s, 1 * s, R('#5a4330', .9), 0, .38 * s, 0, 6, g);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.28 + rnd() * .4;
      if (kind === 'snake') { const l = pic(.12 * s, (.55 + rnd() * .35) * s, leafM.snake, Math.cos(a) * .07 * s, (.4 + .32) * s, Math.sin(a) * .07 * s, a, g); l.rotation.x = (rnd() - .5) * .2; l.castShadow = true; }
      else { const len = (kind === 'fig' ? .26 : .42) * s; const hgt = kind === 'fig' ? (.6 + rnd() * .75) * s : (.45 + rnd() * .3) * s; const l = pic(len * .55, len, leafM[kind], Math.cos(a) * (kind === 'fig' ? .1 : .16) * s, hgt, Math.sin(a) * (kind === 'fig' ? .1 : .16) * s, 0, g);
        l.rotation.order = 'YXZ'; l.rotation.y = -a + Math.PI / 2; l.rotation.x = -(.5 + rnd() * .6); l.castShadow = true; }
    }
  }
  function chair(x, z, r = 0, seat = M.fabricK) {
    const g = grp(x, z, r);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; const leg = rbox(.05, .035, .3, .015, M.black, Math.sin(a) * .14, .06, Math.cos(a) * .14, g); leg.rotation.y = a; sph(.03, M.black, Math.sin(a) * .28, .03, Math.cos(a) * .28, g); }
    cyl(.025, .03, .34, M.chrome, 0, .08, 0, 12, g); rbox(.5, .08, .48, .035, seat, 0, .4, 0, g);
    rbox(.44, .52, .06, .03, seat, 0, .58, .27, g); box(.04, .22, .04, M.black, 0, .42, .26, g);
    for (const s of [-1, 1]) { box(.03, .18, .03, M.black, s * .24, .44, .02, g); rbox(.06, .03, .24, .012, M.black, s * .24, .62, .02, g); }
  }
  function lampDesk(x, z, y, r = 0) { const g = grp(x, z, r, y); cyl(.07, .08, .02, M.black, 0, 0, 0, 16, g); const a = cyl(.012, .012, .36, M.black, -.03, .02, 0, 8, g); a.rotation.z = .3;
    const hd = add(G('lshade', () => new THREE.ConeGeometry(.07, .12, 16, 1, true)), M.black, .07, .37, 0, g); hd.rotation.z = -2.3; sph(.025, M.bulb, .1, .33, 0, g); }
  function books(x, y, z, w, r, p) { const g = grp(x, z, r, y); let bx = -w / 2; while (bx < w / 2 - .05) { const bw = .025 + rnd() * .04, bh = .18 + rnd() * .1; rbox(bw, bh, .17, .004, R(pick(['#8c2f2a', '#2a5d63', '#d8b25c', '#23384a', '#c7763e', '#4b3b56', '#ece6da', '#20201f']), .8), bx + bw / 2, 0, 0, g); bx += bw + .003; } }

  // screen UIs (canvas textures, redrawn while someone works)
  const SCREENS = [];
  function makeScreen(kind) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 300; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .05, roughness: .22, metalness: .1 });
    const s = { c, ctx: c.getContext('2d'), t, m, kind, off: rnd() * 100, text: '', on: false }; SCREENS.push(s); paintScreen(s, 0); return s;
  }
  const UIC = { code: ['#0d1117', '#e6edf3'], test: ['#0d1117', '#e6edf3'], design: ['#f3f4f6', '#111'], charts: ['#0f1722', '#e6edf3'], mail: ['#ffffff', '#202124'], doc: ['#ffffff', '#202124'], crm: ['#f7f7f5', '#111'], social: ['#fafafa', '#111'], host: ['#0b1020', '#d8e3ff'] };
  function paintScreen(s, T) {
    const c = s.ctx, w = 512, h = 300, [bg, fg] = UIC[s.kind] || UIC.doc; c.fillStyle = bg; c.fillRect(0, 0, w, h);
    const sd = Math.floor(s.off * 7) ; let q = sd; const r = () => ((q = (q * 9301 + 49297) % 233280) / 233280);
    const top = (title, col) => { c.fillStyle = col; c.fillRect(0, 0, w, 26); c.fillStyle = '#fff'; c.font = '600 14px sans-serif'; c.fillText(title, 12, 18); };
    const scroll = Math.floor(T * 3 + s.off) % 40;
    if (s.kind === 'code' || s.kind === 'test' || s.kind === 'host') {
      c.fillStyle = '#161b22'; c.fillRect(0, 0, 96, h); for (let i = 0; i < 14; i++) { c.fillStyle = i === 3 ? '#1f6feb' : '#8b949e'; c.fillRect(12, 40 + i * 17, 40 + r() * 34, 6); }
      for (let i = 0; i < 22; i++) { const ln = i + scroll; q = ln * 77 + 13; const ind = [0, 1, 2, 2, 1, 3, 2][ln % 7] * 16; let x = 108 + ind; c.fillStyle = '#6e7681'; c.font = '11px monospace'; c.fillText(String(ln + 1), 100 - 26, 26 + i * 12.5);
        for (let k = 0; k < 1 + Math.floor(r() * 4); k++) { const ww = 14 + r() * 60; c.fillStyle = pick2(r, ['#ff7b72', '#79c0ff', '#d2a8ff', '#a5d6ff', '#7ee787', '#e6edf3', '#ffa657']); c.fillRect(x, 18 + i * 12.5, ww, 6); x += ww + 7; } }
      if (s.kind === 'test') { c.fillStyle = '#0f2a1a'; c.fillRect(300, h - 70, 200, 60); c.fillStyle = '#3fb950'; c.font = '600 16px monospace'; c.fillText('✓ 128 passed', 314, h - 34); }
      if (s.kind === 'host') { c.fillStyle = '#0f2a1a'; c.fillRect(300, h - 70, 200, 60); c.fillStyle = '#3fb950'; c.font = '600 14px monospace'; c.fillText('deploy main ✓ live', 312, h - 34); }
    } else if (s.kind === 'design') {
      c.fillStyle = '#e5e7eb'; c.fillRect(0, 0, 52, h); c.fillRect(w - 90, 0, 90, h); c.fillStyle = '#fff'; c.fillRect(70, 18, 340, 264);
      c.fillStyle = '#111'; c.fillRect(84, 30, 312, 120); c.fillStyle = '#efebe5'; c.font = '300 26px sans-serif'; c.fillText('Eerst je website.', 100, 90);
      for (let i = 0; i < 3; i++) { c.fillStyle = ['#d9d2c7', '#b9ad9c', '#262524'][i]; c.fillRect(84 + i * 106, 162, 96, 100); }
      const cx = 140 + (Math.sin(T * .7 + s.off) * .5 + .5) * 220, cy = 60 + (Math.cos(T * .9 + s.off) * .5 + .5) * 180; c.fillStyle = '#ff4d6d'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 12, cy + 16); c.lineTo(cx + 3, cy + 15); c.fill();
    } else if (s.kind === 'charts') {
      top('Analytics · deze week', '#1f2937'); c.strokeStyle = '#263241'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(20, 70 + i * 40); c.lineTo(w - 20, 70 + i * 40); c.stroke(); }
      q = 42; for (let i = 0; i < 12; i++) { const v = 30 + r() * 120 + Math.sin(T + i) * 6; c.fillStyle = i % 2 ? '#3a86ff' : '#00b4d8'; c.fillRect(30 + i * 38, 250 - v, 24, v); }
      c.strokeStyle = '#ff6b4a'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 12; i++) c.lineTo(42 + i * 38, 150 - Math.sin(i * .7 + T * .3) * 40 - i * 4); c.stroke(); c.lineWidth = 1;
    } else if (s.kind === 'crm') {
      top('Prospects', '#111'); for (let i = 0; i < 9; i++) { c.fillStyle = i === (Math.floor(T) % 9) ? '#eef3ff' : '#fff'; c.fillRect(10, 36 + i * 28, w - 20, 24); c.fillStyle = '#333'; c.fillRect(20, 44 + i * 28, 90 + (i * 37 % 60), 7); c.fillStyle = '#999'; c.fillRect(200, 44 + i * 28, 70, 7); c.fillStyle = ['#3a86ff', '#ffbe0b', '#2bd46a', '#999'][i % 4]; c.fillRect(w - 110, 41 + i * 28, 80, 14); }
    } else if (s.kind === 'social') {
      top('Instagram · @wenvwebsites', '#c13584'); for (let i = 0; i < 9; i++) { c.fillStyle = ['#d9d2c7', '#262524', '#b9ad9c', '#efebe5', '#6f6b66'][i % 5]; c.fillRect(20 + (i % 3) * 100, 40 + Math.floor(i / 3) * 84, 94, 78); }
      c.fillStyle = '#eee'; c.fillRect(330, 40, 160, 240); c.fillStyle = '#999'; for (let i = 0; i < 8; i++) c.fillRect(342, 56 + i * 26, 120, 7);
    } else {
      top(s.kind === 'mail' ? 'Inbox · info@wenvwebsites.nl' : 'Document', s.kind === 'mail' ? '#1a73e8' : '#3c4043');
      if (s.kind === 'mail') for (let i = 0; i < 9; i++) { c.fillStyle = i === 1 ? '#e8f0fe' : '#fff'; c.fillRect(8, 34 + i * 29, w - 16, 26); c.fillStyle = '#5f6368'; c.fillRect(18, 44 + i * 29, 70, 7); c.fillStyle = '#9aa0a6'; c.fillRect(110, 44 + i * 29, 200 + (i * 53 % 120), 7); }
      else { c.fillStyle = '#f1f3f4'; c.fillRect(0, 26, w, h); c.fillStyle = '#fff'; c.fillRect(110, 34, 290, h - 34); for (let i = 0; i < 18; i++) { c.fillStyle = i === 0 ? '#202124' : '#9aa0a6'; c.fillRect(130, 54 + i * 13, i === 0 ? 150 : 180 + (i * 41 % 70), i === 0 ? 8 : 5); } }
    }
    if (s.text) { c.fillStyle = 'rgba(10,12,16,.82)'; c.fillRect(0, h - 40, w, 40); c.fillStyle = '#2bd46a'; c.beginPath(); c.arc(16, h - 20, 5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '500 16px sans-serif'; let t = s.text; while (c.measureText(t).width > w - 44 && t.length > 4) t = t.slice(0, -2); c.fillText(t === s.text ? t : t + '…', 30, h - 14); }
    s.t.needsUpdate = true;
  }
  function pick2(r, a) { return a[Math.floor(r() * a.length)]; }

  // desk clutter: the lived-in detail of a real office
  const paperM = R('#f7f5ef', .9), binderC = ['#2a5d9f', '#c0392b', '#f1c40f', '#2e8b57', '#34495e', '#e67e22'];
  function clutter(g, x0, z0, n) {
    const spots = [[-.62, .1], [-.5, -.22], [.55, -.2], [.62, .12], [-.25, -.28], [.2, .3], [-.68, -.08]].sort(() => rnd() - .5).slice(0, n);
    for (const [dx, dz] of spots) {
      const x = x0 + dx, z = z0 + dz, k = Math.floor(rnd() * 11);
      if (k === 0) { for (let i = 0; i < 3 + Math.floor(rnd() * 5); i++) box(.21, .008, .29, paperM, x + (rnd() - .5) * .02, .755 + i * .009, z).rotation.y = (rnd() - .5) * .3; }
      else if (k === 1) { for (let i = 0; i < 2 + Math.floor(rnd() * 3); i++) box(.05, .28, .22, R(pick(binderC), .6), x - .08 + i * .055, .755, z); }
      else if (k === 2) { const c = cyl(.04, .035, .1, R(pick(['#ffffff', '#c0392b', '#2a5d9f', '#f4d35e', '#262524']), .35), x, .755, z, 10); tor(.025, .007, c.material, x + .045, .805, z, Math.PI * 2).rotation.y = Math.PI / 2; }
      else if (k === 3) { cyl(.04, .03, .13, R('#f4f1ea', .6), x, .755, z, 10); cyl(.043, .043, .02, R('#3b2a20', .6), x, .885, z, 10); cyl(.042, .042, .04, R('#8b5a2b', .8), x, .8, z, 10); }
      else if (k === 4) { const f = box(.14, .18, .015, M.black, x, .755, z); f.rotation.x = -.2; f.rotation.y = (rnd() - .5) * .6; box(.11, .14, .002, R(pick(['#8ecae6', '#ffb4a2', '#b5e48c', '#f4d35e']), .6), x, .775, z + .01).rotation.y = f.rotation.y; }
      else if (k === 5) { box(.3, .05, .22, R('#2b2d31', .5), x, .755, z); for (let i = 0; i < 3; i++) box(.21, .006, .29, paperM, x, .765 + i * .007, z); }
      else if (k === 6) { cyl(.05, .04, .08, R(pick(['#d35400', '#ecf0f1', '#2c3e50']), .6), x, .755, z, 8); for (let i = 0; i < 5; i++) { const l = box(.025, .14 + rnd() * .08, .01, R('#3f8f4e', .7), x + (rnd() - .5) * .04, .82, z + (rnd() - .5) * .04); l.rotation.z = (rnd() - .5) * .7; l.rotation.x = (rnd() - .5) * .5; } }
      else if (k === 7) { const g2 = grp(x, z, rnd(), .755); for (let i = 0; i < 3; i++) box(.04, .04, .04, R(['#c0392b', '#f1c40f', '#27ae60'][i], .4), (i - 1) * .002, i * .04, 0, g2); }
      else if (k === 8) { for (let i = 0; i < 2 + Math.floor(rnd() * 2); i++) box(.17, .03, .24, R(pick(binderC), .7), x, .755 + i * .031, z).rotation.y = (rnd() - .5) * .4; }
      else if (k === 9) { cyl(.035, .035, .2, R(pick(['#3498db', '#95a5a6', '#e74c3c']), .3, .4), x, .755, z, 10); }
      else { const hs = tor(.08, .012, M.black, x, .84, z, Math.PI); hs.rotation.y = rnd() * 3; box(.05, .05, .05, M.black, x, .755, z); }
    }
  }
  function desk(x, z, kinds, o = {}) {
    const w = o.w || 2.45, top = o.top || R('#d6cfc1', .6), g = grp(x, z);
    if (o.divider === false) { // executive desk
      rbox(w, .06, .85, .02, top, 0, .7, 0, g); rbox(.5, .7, .8, .02, M.walnutWood, -w / 2 + .27, 0, 0, g); rbox(.5, .7, .8, .02, M.walnutWood, w / 2 - .27, 0, 0, g); box(w - 1, .5, .04, M.walnutWood, 0, .2, -.38, g);
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) box(.14, .02, .02, M.brass, s * (w / 2 - .27), .15 + k * .2, .41, g);
    } else {
      rbox(w, .04, .78, .01, top, 0, .72, 0, g); box(w, .03, .02, R('#3b3b3f', .5), 0, .72, .39, g);
      rbox(.42, .7, .7, .015, R('#3a3d44', .45), -w / 2 + .23, 0, -.02, g); for (let k = 0; k < 3; k++) { box(.36, .004, .005, R('#22242a', .5), -w / 2 + .23, .23 + k * .22, .33, g); box(.16, .02, .025, M.aluL, -w / 2 + .23, .12 + k * .22, .34, g); }
      box(.05, .7, .6, R('#3a3d44', .45), w / 2 - .05, 0, 0, g);
      // cubicle: teal fabric panels with cream frames
      const H = 1.22; box(w + .1, H, .05, M.teal, 0, 0, -.43, g); box(w + .16, .05, .09, M.cream, 0, H, -.43, g);
      for (const s of [-1, 1]) { box(.05, H - .1, .86, M.teal, s * (w / 2 + .06), 0, .0, g); box(.09, .05, .9, M.cream, s * (w / 2 + .06), H - .1, 0, g); box(.09, H + .05, .09, M.cream, s * (w / 2 + .06), 0, -.43, g); box(.09, H - .05, .09, M.cream, s * (w / 2 + .06), 0, .43, g); }
      for (let i = 0; i < 3 + Math.floor(rnd() * 4); i++) box(.07, .07, .006, R(pick(['#ffd166', '#ffe066', '#ff8fab', '#8ecae6']), .9), -w / 2 + .2 + rnd() * (w - .4), .85 + rnd() * .3, -.402, g);
      if (rnd() > .4) box(.21, .29, .006, paperM, -w / 2 + .3 + rnd() * (w - .6), .82 + rnd() * .1, -.401, g).rotation.z = (rnd() - .5) * .2;
      cyl(.13, .11, .3, R('#5f6368', .5), w / 2 - .35, 0, .2, 10, g); if (rnd() > .6) rbox(.3, .4, .18, .05, R(pick(['#2c3e50', '#7f8c8d', '#8e44ad']), .9), -w / 2 + .7, 0, .3, g);
      if (rnd() > .7) box(.21, .005, .29, paperM, (rnd() - .5) * 1.2, .006, .8 + rnd() * .3, g).rotation.y = rnd() * 3;
    }
    const scr = [], mons = o.mons ?? 2;
    for (let i = 0; i < mons; i++) { const s = mons === 1 ? 0 : (i ? 1 : -1); const mg = grp(0, 0, 0); g.add(mg); mg.position.set(s * .31, 0, -.18); mg.rotation.y = -s * .22;
      box(.6, .36, .03, M.black, 0, .9, 0, mg); const sm = makeScreen(kinds[Math.min(i, kinds.length - 1)]); scr.push(sm);
      add(G('scr', () => new THREE.PlaneGeometry(.57, .33)), sm.m, 0, 1.08, .016, mg, false); box(.05, .16, .05, M.black, 0, .74, -.03, mg); box(.24, .015, .16, M.black, 0, .74, -.03, mg); }
    box(.44, .02, .14, R('#2b2d31', .5), 0, .745, .17, g); const kb = pic(.42, .12, kbM, 0, .766, .17, 0, g); kb.rotation.x = -Math.PI / 2;
    box(.06, .025, .1, R('#2b2d31', .4), .36, .745, .18, g); box(.24, .004, .2, R('#1f2328', .9), .36, .742, .18, g);
    clutter(g, x, z, o.divider === false ? 3 : 5 + Math.floor(rnd() * 3));
    return scr;
  }
  const kbM = ctexMat(256, 80, (c, w, h) => { c.fillStyle = '#e9e9e6'; c.fillRect(0, 0, w, h); for (let r = 0; r < 5; r++) for (let k = 0; k < 15; k++) { c.fillStyle = '#ffffff'; c.fillRect(4 + k * 16.6, 4 + r * 15, 14, 12.5); c.strokeStyle = '#c9c9c4'; c.strokeRect(4 + k * 16.6, 4 + r * 15, 14, 12.5); } });

  /* open office */
  const ROWZ = { 1: 2.6, 2: 6.2 }, XS = [-12.5, -9.5, -6.5, -3.5, -.5];
  const DESKS = {};
  const KIND = { noor: ['doc', 'crm'], hunter: ['crm', 'mail'], sanne: ['design', 'design'], daan: ['code', 'code'], sem: ['host', 'code'], lotte: ['mail', 'doc'], mila: ['doc', 'charts'], fenna: ['social', 'design'], iris: ['charts', 'charts'], bram: ['test', 'code'], andy: ['charts'], alex: ['crm'] };
  const SEATS = [['noor', -12.5, 1], ['hunter', -9.5, 1], ['sanne', -6.5, 1], ['daan', -3.5, 1], ['sem', -.5, 1], ['lotte', -12.5, 2], ['mila', -9.5, 2], ['fenna', -6.5, 2], ['iris', -3.5, 2], ['bram', -.5, 2]];
  for (const [id, x, r] of SEATS) { DESKS[id] = desk(x, ROWZ[r], KIND[id], { felt: r === 1 ? M.feltG : M.feltB }); chair(x, ROWZ[r] + .9, 0); }
  // printer, cabinets, water cooler, whiteboard, pipeline screen
  rbox(.6, 1, .55, .03, M.whiteLac, 3.35, 0, 1.2); rbox(.5, .08, .4, .02, M.black, 3.35, 1, 1.2); for (let i = 0; i < 4; i++) box(.3, .003, .42, R('#fafafa', .9), 3.35, 1.08 + i * .004, 1.2);
  for (const z of [3.4, 4.1]) { rbox(.5, 1.1, .6, .02, M.whiteLac, 3.6, 0, z); for (let k = 0; k < 3; k++) rbox(.25, .02, .02, .008, M.aluL, 3.32, .3 + k * .35, z); }
  cyl(.17, .17, .95, M.whiteLac, 3.55, 0, 5.6, 20); cyl(.15, .15, .4, std('bottle', { physical: true, color: '#9fd6f5', roughness: .05, transparent: true, opacity: .55 }), 3.55, .95, 5.6, 20);
  const boardC = document.createElement('canvas'); boardC.width = 1024; boardC.height = 420; const boardT = new THREE.CanvasTexture(boardC); boardT.colorSpace = THREE.SRGBColorSpace;
  const pipeM = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: boardT, emissiveIntensity: 1, roughness: .3 });
  function drawBoard(title, rows) { const c = boardC.getContext('2d'), w = 1024, h = 420; c.fillStyle = '#f7f6f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1d1f'; c.fillRect(0, 0, w, 64); c.fillStyle = '#f2e6c9'; c.font = '600 34px Jost, sans-serif'; c.fillText(title, 28, 44);
    if (!rows) { ['Gevonden', 'Gemaild', 'In gesprek', 'Live'].forEach((t, i) => { const x = 28 + i * 248; c.fillStyle = '#6f6b66'; c.font = '600 24px sans-serif'; c.fillText(t, x, 108); for (let k = 0; k < 5 - i; k++) { c.fillStyle = ['#f4a259', '#3a86ff', '#e05297', '#2bd46a'][i]; c.fillRect(x, 126 + k * 56, 224, 46); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x + 12, 140 + k * 56, 120, 7); c.fillRect(x + 12, 154 + k * 56, 80, 7); } }); }
    else { c.font = '500 24px sans-serif'; rows.slice(0, 8).forEach((r, i) => { const y = 108 + i * 39; c.fillStyle = r.color || '#3a86ff'; c.beginPath(); c.arc(40, y - 8, 9, 0, 7); c.fill(); c.fillStyle = '#1d1d1f'; c.font = '600 24px sans-serif'; c.fillText(r.who, 60, y); c.fillStyle = '#4d4a46'; c.font = '400 24px sans-serif'; let t = r.txt; while (c.measureText(t).width > 760 && t.length > 4) t = t.slice(0, -2); c.fillText(t === r.txt ? t : t + '…', 200, y); });
      if (!rows.length) { c.fillStyle = '#6f6b66'; c.font = '400 26px sans-serif'; c.fillText('Geen open taken. Iedereen is vrij.', 40, 130); } }
    boardT.needsUpdate = true; }
  drawBoard(SHOW ? 'Pipeline W&V Websites' : 'Projectbord · open taken', null);
  rbox(.06, 1.25, 2.95, .02, M.black, -13.88, .75, 7.2); pic(2.85, 1.17, pipeM, -13.84, 1.37, 7.2, Math.PI / 2);
  const wbM = ctexMat(512, 256, (c, w, h) => { c.fillStyle = '#f9f9f7'; c.fillRect(0, 0, w, h); c.lineWidth = 4; c.strokeStyle = '#2b59c3'; c.strokeRect(30, 40, 110, 64); c.strokeRect(200, 40, 110, 64); c.strokeRect(370, 40, 110, 64); c.strokeStyle = '#d62828'; c.beginPath(); c.moveTo(140, 72); c.lineTo(200, 72); c.moveTo(310, 72); c.lineTo(370, 72); c.stroke(); c.strokeStyle = '#2a9d8f'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(40, 150 + i * 24); c.lineTo(190 + i * 50, 150 + i * 24); c.stroke(); } });
  rbox(.04, 1.1, 2.3, .01, M.aluL, -13.9, .85, 3.3); pic(2.2, 1.02, wbM, -13.87, 1.4, 3.3, Math.PI / 2);
  plant(-13.2, .7, 1.1, 'fig');  plant(-13.2, 8.4, 1.2, 'snake'); plant(-7, .55, .9, 'snake'); plant(-1.6, 8.5, 1, 'broad');
  // filing cabinets, boxes, row signs, paper on the floor
  for (let i = 0; i < 4; i++) { rbox(.55, 1.3, .6, .01, R('#8d939a', .4, .5), -12 + i * .58, 0, .45); for (let k = 0; k < 4; k++) { box(.45, .004, .005, R('#5f646b', .5), -12 + i * .58, .3 + k * .3, .755); box(.16, .025, .03, M.aluL, -12 + i * .58, .2 + k * .3, .77); } }
  for (let i = 0; i < 5; i++) for (let k = 0; k < 2 + (i % 2); k++) box(.06, .28, .22, R(pick(binderC), .6), -12.2 + i * .45 + k * .065, 1.3, .45);
  for (const [x, z, n] of [[-8.6, .5, 2], [-8.1, .45, 1], [3.6, 2.6, 2]]) for (let k = 0; k < n; k++) { const b2 = rbox(.5, .32, .38, .01, R('#c49a6c', .9), x + (rnd() - .5) * .1, k * .32, z, null); b2.rotation.y = (rnd() - .5) * .4; box(.5, .006, .06, R('#d8c49a', .8), x, k * .32 + .32, z); }
  const rowSign = (txt) => ctexMat(256, 80, (c, w, h) => { c.fillStyle = '#f7f1e3'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1d1f'; c.font = '700 40px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 2); });
  for (const [z, t] of [[2.6, 'BOUW & DESIGN'], [6.2, 'GROEI & KLANT']]) { box(.05, 1.9, .05, M.black, 1.3, 0, z); rbox(.95, .32, .05, .02, M.black, 1.3, 1.9, z); pic(.88, .27, rowSign(t), 1.3, 2.06, z + .028, 0); pic(.88, .27, rowSign(t), 1.3, 2.06, z - .028, Math.PI); }
  for (let i = 0; i < 9; i++) { const x = -13 + rnd() * 13.5, z = pick([4.7, 8.2, 1.3]) + (rnd() - .5) * .5; if (rnd() > .5) { const g2 = grp(x, z, rnd() * 6, .01); const w1 = add(G('plane1', () => { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute([0, .02, .14, -.07, 0, -.1, 0, 0, -.1, 0, .02, .14, 0, 0, -.1, .07, 0, -.1, 0, .02, .14, 0, 0, -.1, 0, -.01, -.1], 3)); gg.computeVertexNormals(); return gg; }), std('paperDS', { color: '#f7f5ef', side: THREE.DoubleSide, roughness: .9 }), 0, 0, 0, g2); } else box(.21, .003, .29, paperM, x, .005, z).rotation.y = rnd() * 3; }
  if (XMAS) { const x = -1.6, z = 1.05; flat(2.2, 2.2, std('goldrug', { color: '#ffffff', roughness: .9 }, { map: TX.draw(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#c79a2a'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.strokeStyle = '#f3d27a'; c.lineWidth = 6; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke(); c.strokeStyle = '#a77e1c'; c.lineWidth = 3; c.beginPath(); c.arc(128, 128, 96, 0, 7); c.stroke(); }) }), x, z, .014).material.transparent = true;
    cyl(.16, .13, .25, R('#8c2f2a', .6), x, 0, z, 8); [[.7, .9, .22], [.55, .78, .75], [.38, .66, 1.25], [.22, .5, 1.68]].forEach(([r, h, y], k) => add(G('xo' + k, () => new THREE.ConeGeometry(r, h, 8)), pineM[0], x, y + h / 2, z));
    for (let k = 0; k < 30; k++) { const t = k * 2.4, y = .35 + k * .057, r = .66 - k * .02; const o = sph(.03, fairyM[k % 3], x + Math.cos(t) * r, y, z + Math.sin(t) * r); o.castShadow = false; }
    for (let k = 0; k < 10; k++) { const t = rnd() * 6.28, y = .4 + rnd() * 1.3, r = .65 - (y - .4) * .4; sph(.045, ornM[k % 4], x + Math.cos(t) * r, y, z + Math.sin(t) * r); }
    { const st = add(G('star'), starM, x, 2.25, z); st.castShadow = false; st.scale.setScalar(1.3); }
    for (let k = 0; k < 6; k++) { const t = k / 6 * 6.28 + .3, r = .75; const gb = rbox(.22 + rnd() * .1, .18 + rnd() * .12, .22, .01, R(pick(['#c1121f', '#2a9d8f', '#e9c46a', '#3a86ff', '#8338ec', '#f4f1ea']), .6), x + Math.cos(t) * r, 0, z + Math.sin(t) * r); gb.rotation.y = t; } }
  // pendant lights over the desks (only with the ceiling on)
  B = 'ceil'; for (const x of XS) for (const z of [2.6, 6.2]) { cyl(.006, .006, .7, M.black, x, WH - .7, z, 4); rbox(1.2, .05, .14, .02, M.black, x, WH - .75, z); box(1.15, .01, .1, M.panel, x, WH - .76, z).castShadow = false; } B = 'base';

  /* lounge */
  flat(5.4, 3.8, M.rug, -8.6, -4.6, .012);
  { const g = grp(-8.6, -4.6); rbox(2.9, .2, 1.7, .06, M.walnutTop, 0, .66, 0, g); box(2.55, .02, 1.35, M.feltPool, 0, .85, 0, g);
    for (const [dx, dz] of [[-1.25, -.65], [1.25, -.65], [-1.25, .65], [1.25, .65], [0, -.72], [0, .72]]) { if (Math.abs(dz) > .7 || Math.abs(dx) > 1) cyl(.05, .05, .02, M.black, dx * .98, .855, dz * .95, 12, g); }
    for (const [dx, dz] of [[-1.2, -.6], [1.2, -.6], [-1.2, .6], [1.2, .6]]) rbox(.2, .66, .2, .04, M.walnut, dx, 0, dz, g);
    const ballM = c => std('ball' + c, { physical: true, color: c, roughness: .12, clearcoat: 1 });
    [['#f5f5f5', -.7, 0], ['#e63946', .4, .2], ['#ffb703', .55, -.15], ['#1d3557', .25, -.25], ['#2a9d8f', .7, .1], ['#111', .45, -.02], ['#ff6b4a', .6, .32], ['#6a4c93', .3, .15]].forEach(([c, dx, dz]) => sph(.028, ballM(c), dx, .9, dz, g));
    const cue = cyl(.007, .012, 1.45, R('#c8a26b', .4), .1, .92, .5, 8, g); cue.rotation.z = Math.PI / 2; cue.rotation.y = .25;
    B = 'ceil'; for (const dx of [-.8, 0, .8]) { cyl(.005, .005, .95, M.black, -8.6 + dx, WH - .95, -4.6, 4); const sh = add(G('pshade', () => new THREE.CylinderGeometry(.12, .2, .18, 20, 1, true)), R('#1f3b2c', .5, .3), -8.6 + dx, WH - 1.05, -4.6); sph(.05, M.bulb, -8.6 + dx, WH - 1.12, -4.6); } B = 'base'; }
  function sofa(x, z, r, w, fab, depth = .9) { const g = grp(x, z, r); rbox(w, .38, depth, .06, fab, 0, .08, 0, g); rbox(w, .48, .22, .08, fab, 0, .38, -depth / 2 + .11, g);
    for (const s of [-1, 1]) rbox(.2, .56, depth, .08, fab, s * (w / 2 - .1), .08, 0, g); const n = Math.max(2, Math.round((w - .4) / .75)); for (let i = 0; i < n; i++) { rbox((w - .42) / n - .02, .14, depth - .26, .06, fab, -w / 2 + .21 + (w - .42) / n * (i + .5), .44, .08, g); rbox((w - .42) / n - .04, .38, .14, .07, fab, -w / 2 + .21 + (w - .42) / n * (i + .5), .55, -depth / 2 + .3, g); }
    for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(.02, .015, .08, M.walnut, s * (w / 2 - .1), 0, t * (depth / 2 - .08), 8, g); }
  if (!hq('velvet', -9, -8.3, 0, { w: 2.6, proc: () => sofa(-9, -8.25, 0, 3.4, M.fabricR) })) sofa(-9, -8.25, 0, 3.4, M.fabricR); rbox(1.4, .04, .7, .02, M.walnutTop, -9, .36, -7.1); for (const dx of [-.6, .6]) box(.04, .36, .6, M.black, -9 + dx, 0, -7.1); for (let i = 0; i < 3; i++) rbox(.3, .012, .22, .004, R(pick(['#e76f51', '#2a9d8f', '#f4f1de']), .8), -9.4 + i * .38, .4, -7.1);
  cyl(.04, .035, .1, M.ceramic, -8.5, .4, -6.95, 16);
  for (const x of [-11.3, -6.7]) { cyl(.15, .17, .03, M.black, x, 0, -8.4, 20); cyl(.012, .012, 1.5, M.brass, x, .03, -8.4, 8); cyl(.17, .22, .28, std('lshade2', { color: '#f3e3c3', roughness: .9, emissive: '#ffcf8a', emissiveIntensity: .2, side: THREE.DoubleSide }), x, 1.4, -8.4, 24); }
  { const g = grp(-12.3, -2.3, Math.PI / 2); rbox(1.3, .2, .75, .03, M.walnutTop, 0, .62, 0, g); box(1.2, .02, .65, M.feltPool, 0, .82, 0, g); for (const dx of [-.5, .5]) for (const dz of [-.3, .3]) rbox(.08, .62, .08, .02, M.walnut, dx, 0, dz, g);
    for (let i = 0; i < 4; i++) { const rod = cyl(.01, .01, 1.15, M.chrome, -.45 + i * .3, .78, 0, 8, g); rod.rotation.x = Math.PI / 2; rod.position.y = .78; } }
  for (const [x, z, c] of [[-5.2, -1.2, M.fabricR], [-6.2, -1, M.fabricB]]) { const b = add(G('bean', () => new THREE.SphereGeometry(.5, 24, 16)), c, x, .26, z); b.scale.set(1, .55, 1); }
  for (const [x, z, r] of [[-12.6, -7.4, .6], [-5.3, -7.5, -.6]]) { if (hq('chair', x, z, r, { w: .82 })) continue; const g = grp(x, z, r); rbox(.85, .42, .8, .08, M.leather, 0, .1, 0, g); rbox(.85, .5, .2, .08, M.leather, 0, .45, -.3, g); for (const s of [-1, 1]) rbox(.14, .55, .8, .06, M.leather, s * .4, .1, 0, g); for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(.02, .015, .1, M.walnut, s * .35, 0, t * .3, 8, g); }
  { const ar = grp(-4.55, -3.9, -Math.PI / 2); rbox(.72, 1.55, .62, .03, R('#3a0ca3', .4), 0, 0, 0, ar); rbox(.74, .12, .64, .03, R('#f72585', .3), 0, 1.55, 0, ar); rbox(.62, .22, .32, .02, R('#22223b', .5), 0, .82, .32, ar);
    const gs = makeScreen('game'); gs.on = true; add(G('arcS', () => new THREE.PlaneGeometry(.52, .4)), gs.m, 0, 1.25, .315, ar, false); gs.m.emissiveIntensity = 1; }
  { const B2 = grp(-13.65, -4.3, Math.PI / 2); rbox(2.2, 2.2, .36, .02, M.walnut, 0, 0, 0, B2); for (let k = 0; k < 5; k++) { box(2.1, .025, .32, M.walnut, 0, .05 + k * .42, .02, B2); books(-.4 + (k % 2) * .5, .08 + k * .42, .04, 1.1, 0, B2); } }
  plant(-4.7, -8.3, 1.2, 'fig', R('#b5643a', .8)); plant(-13.2, -1, 1, 'snake');

  /* meeting room */
  flat(6, 3.6, M.rugR, 0, -5, .012);
  rbox(5, .06, 1.7, .03, M.walnutTop, 0, .72, -5); for (const dx of [-1.9, 1.9]) { rbox(.1, .72, 1.1, .02, M.black, dx, 0, -5); }
  for (const x of [-1.65, -.55, .55, 1.65]) { chair(x, -6.25, Math.PI, M.fabricB); chair(x, -3.75, 0, M.fabricB); }
  for (const [x, z, r] of [[-1.8, -5.45, 0], [.6, -4.55, Math.PI], [1.8, -5.45, 0]]) { const g = grp(x, z, r, .78); rbox(.34, .015, .24, .006, M.aluL, 0, 0, 0, g); const lid = rbox(.34, .22, .01, .006, M.aluL, 0, 0, -.12, g); lid.rotation.x = -.25; }
  for (const x of [-1.2, .1, 1.2]) { rbox(.21, .006, .3, .002, R('#fbfbf8', .9), x, .78, -5.25); cyl(.035, .03, .11, std('gls', { physical: true, color: '#dff3ff', roughness: .05, transparent: true, opacity: .4 }), x + .25, .78, -4.75, 16); }
  const tvM = ctexMat(1024, 560, (c, w, h) => { c.fillStyle = '#111827'; c.fillRect(0, 0, w, h); c.fillStyle = '#efebe5'; c.font = '300 64px Jost, sans-serif'; c.fillText('W&V Websites', 48, 100); c.fillStyle = '#9ca3af'; c.font = '400 26px sans-serif'; c.fillText('Websites live per maand', 50, 150);
    [60, 92, 75, 120, 104, 150, 138, 170].forEach((v, i) => { c.fillStyle = i === 7 ? '#d9d2c7' : '#4b5563'; c.fillRect(60 + i * 115, 500 - v * 1.9, 70, v * 1.9); }); }, true);
  rbox(2.9, 1.65, .05, .02, M.black, 0, .62, -8.8); pic(2.82, 1.57, tvM, 0, 1.445, -8.77, 0);
  rbox(.04, 1, 1.9, .01, M.aluL, -3.88, .85, -6.4); pic(1.8, .92, wbM, -3.85, 1.35, -6.4, Math.PI / 2);
  rbox(.5, .8, 2.2, .02, M.walnut, 3.6, 0, -6.2); cyl(.08, .08, .26, std('carafe', { physical: true, color: '#e8f6ff', roughness: .05, transparent: true, opacity: .4 }), 3.6, .8, -6.9, 20);
  B = 'ceil'; for (const x of [-1.4, 0, 1.4]) { cyl(.005, .005, 1, M.black, x, WH - 1, -5, 4); const sh = add(G('dome', () => new THREE.SphereGeometry(.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), M.brass, x, WH - 1.02, -5); sh.material.side = THREE.DoubleSide; sph(.06, M.bulb, x, WH - 1.06, -5); } B = 'base';
  plant(-3.3, -.9, 1, 'snake'); plant(-3.3, -8.3, 1.1, 'broad', R('#b5643a', .8));

  /* kitchen */
  rbox(8, .86, .64, .015, M.whiteLac, 9, 0, -8.5); rbox(8.06, .04, .7, .01, R('#2f3238', .25, .1), 9, .86, -8.47);
  for (let i = 0; i < 13; i++) { box(.004, .72, .004, R('#d6d3cc', .5), 5.3 + i * .6, .1, -8.17); rbox(.2, .015, .02, .006, M.steel, 5.6 + i * .6, .74, -8.16); }
  { const pb = B; B = 'upper'; rbox(8, .7, .36, .015, M.whiteLac, 9, 1.8, -8.7); for (let i = 0; i < 13; i++) box(.004, .66, .004, R('#d6d3cc', .5), 5.3 + i * .6, 1.82, -8.51); B = pb; }
  box(8, .62, .02, M.tileK, 9, .9, -8.81);
  rbox(.62, .03, .42, .01, M.steel, 9.5, .875, -8.45); const tap = cyl(.012, .012, .3, M.chrome, 9.5, .9, -8.7, 10); const spout = cyl(.01, .01, .18, M.chrome, 9.5, 1.18, -8.62, 10); spout.rotation.x = Math.PI / 2;
  rbox(.95, 1.95, .7, .02, M.steel, 13.4, 0, -8.4); box(.02, .6, .03, M.chrome, 12.98, 1.05, -8.04); box(.02, .4, .03, M.chrome, 12.98, .5, -8.04);
  { const g = grp(7, -8.45, 0, .9); rbox(.34, .42, .36, .03, M.black, 0, 0, 0, g); rbox(.3, .06, .3, .02, M.steel, 0, .42, 0, g); cyl(.05, .04, .09, M.ceramic, 0, .02, .1, 16, g); cyl(.015, .015, .06, M.chrome, 0, .17, .12, 8, g); }
  rbox(.5, .3, .36, .02, M.steel, 11.2, .9, -8.5); box(.3, .2, .01, M.black, 11.12, .95, -8.31);
  { cyl(.16, .1, .08, M.ceramic, 8.2, .9, -8.4, 20); [['#e63946', 8.15, -8.4], ['#ffb703', 8.27, -8.36], ['#7cb342', 8.1, -8.48], ['#e63946', 8.22, -8.48]].forEach(([c, x, z]) => sph(.045, R(c, .4), x, 1.0, z)); }
  for (const [x, z] of [[7, -4.5], [11, -4.5]]) { cyl(.72, .72, .04, M.terrazzo, x, .72, z, 40); cyl(.05, .05, .72, M.black, x, 0, z, 12); cyl(.3, .32, .03, M.black, x, 0, z, 24);
    for (const a of [0, 2.1, 4.2]) { const sx = x + Math.cos(a) * 1.05, sz = z + Math.sin(a) * 1.05; const g = grp(sx, sz, -a); rbox(.42, .05, .42, .03, M.oakTop, 0, .46, 0, g); rbox(.4, .36, .04, .02, M.oakTop, 0, .5, -.2, g); for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(.015, .015, .46, M.black, s * .17, 0, t * .17, 6, g); }
    cyl(.12, .08, .06, M.ceramic, x - .2, .76, z, 20); sph(.05, R('#f4a259', .5), x - .2, .84, z); cyl(.035, .03, .11, std('gls'), x + .25, .76, z - .25, 16); }
  if (!hq('fridge', 13.45, -1.3, -Math.PI / 2, { h: 2.1 })) { rbox(.85, 1.8, .7, .03, R('#c0392b', .35), 13.4, 0, -1.2); box(.62, 1.1, .02, std('vend', { color: '#0e1116', roughness: .05, emissive: '#ffffff', emissiveIntensity: .05 }), 13.4, .5, -.84);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) cyl(.04, .04, .12, R(pick(['#ffd166', '#06d6a0', '#ef476f', '#118ab2']), .4), 13.22 + j * .18, .55 + i * .25, -.9, 12); }
  const chalk = ctexMat(256, 256, (c, w, h) => { c.fillStyle = '#24302b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8b5a2b'; c.lineWidth = 14; c.strokeRect(0, 0, w, h); c.fillStyle = '#f1f1e8'; c.font = '600 30px sans-serif'; c.fillText('Lunch', 30, 60); c.font = '22px sans-serif'; ['ma  soep', 'wo  pizza', 'vr  borrel'].forEach((t, i) => c.fillText(t, 30, 110 + i * 40)); });
  pic(1.1, 1.1, chalk, 4.11, 1.4, -7, Math.PI / 2);
  plant(4.7, -1, 1.1, 'fig', R('#b5643a', .8));
  B = 'ceil'; for (const x of [7, 11]) { cyl(.005, .005, 1, M.black, x, WH - 1, -4.5, 4); add(G('dome'), M.black, x, WH - 1.02, -4.5).material.side = THREE.DoubleSide; sph(.06, M.bulb, x, WH - 1.06, -4.5); } B = 'base';

  /* directors' office */
  flat(5, 3.3, M.rug, 9.5, 3.2, .012);
  if (!hq('leather', 6.75, .75, 0, { w: 2.8 })) sofa(6.75, .8, 0, 3, M.fabricS); rbox(1.3, .04, .7, .02, M.walnutTop, 6.75, .36, 2.1); for (const dx of [-.55, .55]) box(.04, .36, .6, M.brass, 6.75 + dx, 0, 2.1);
  cyl(.045, .04, .1, M.ceramic, 7.2, .4, 2.25, 16); for (let i = 0; i < 2; i++) rbox(.3, .012, .22, .004, R(pick(['#e76f51', '#f4f1de']), .8), 6.5 + i * .45, .4, 2.1);
  { const S2 = grp(13.65, 2.4, -Math.PI / 2); rbox(2.4, 2, .36, .02, M.walnut, 0, 0, 0, S2); for (let k = 0; k < 4; k++) { box(2.3, .025, .32, M.walnut, 0, .08 + k * .48, .02, S2); books(-.35 + (k % 2) * .6, .11 + k * .48, .04, 1.1, 0, S2); } }
  cyl(.06, .12, .7, M.walnut, 13.2, 0, 8.2, 12); sph(.25, std('globe', { color: '#2f6690', roughness: .4 }), 13.2, .97, 8.2); tor(.27, .01, M.brass, 13.2, .97, 8.2).rotation.y = Math.PI / 2;
  rbox(2.4, .7, .45, .02, M.walnut, 9.25, 0, 8.55); plant(8.6, 8.55, .7, 'snake', M.ceramic, .7); for (const x of [9.6, 10.1]) rbox(.24, .3, .03, .008, M.brass, x, .7, 8.5);
  for (let i = 0; i < 24; i++) box(.045, WH - .2, .04, M.walnut, 4.1 + .12 + i * .2 > 8.9 ? 99 : 4.22 + i * .2, .1, 8.82); // slat wall (back)
  const art = (a, b, c2) => ctexMat(256, 320, (c) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, 256, 320); c.fillStyle = a; c.beginPath(); c.arc(100, 120, 70, 0, 7); c.fill(); c.fillStyle = b; c.fillRect(60, 180, 160, 92); c.fillStyle = c2; c.fillRect(140, 60, 52, 140); });
  function framed(w, h, m, x, y, z, ry) { const g = grp(x, z, ry, y); rbox(w + .06, h + .06, .03, .01, M.black, 0, -h / 2 - .03, 0, g); pic(w, h, m, 0, 0, .017, 0, g); }
  framed(.55, .7, art('#e76f51', '#264653', '#e9c46a'), 4.12, 1.5, 7.6, Math.PI / 2); framed(.55, .7, art('#2a9d8f', '#f4a261', '#6d597a'), 12, 1.5, .1, 0);
  framed(.5, .62, art('#ffd166', '#118ab2', '#ef476f'), -6, 1.5, .08, 0); framed(.5, .62, art('#c0392b', '#e9c46a', '#2a9d8f'), -10.5, 1.5, -.08, Math.PI);
  for (const [x, id] of [[7, 'andy'], [11.5, 'alex']]) { DESKS[id] = desk(x, 6.3, KIND[id], { w: 2, top: M.walnutTop, divider: false, mons: 1 });
    const g = grp(x, 7.2); rbox(.56, .1, .52, .04, M.leatherK, 0, .4, 0, g); rbox(.52, .7, .1, .05, M.leatherK, 0, .5, .27, g); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; rbox(.05, .03, .3, .015, M.chrome, Math.sin(a) * .14, .05, Math.cos(a) * .14, g).rotation.y = a; } cyl(.03, .03, .35, M.chrome, 0, .06, 0, 12, g);
    for (const s of [-1, 1]) rbox(.06, .04, .3, .015, M.leatherK, s * .27, .62, .02, g); }
  plant(13.3, 8.4, 1.3, 'fig', M.ceramic); plant(4.7, 8.4, 1, 'snake'); plant(4.7, 1, 1, 'broad');
  B = 'ceil'; for (const x of [7, 11.5]) { cyl(.005, .005, .9, M.black, x, WH - .9, 6.3, 4); rbox(1.4, .04, .2, .02, M.brass, x, WH - .94, 6.3); box(1.35, .01, .15, M.panel, x, WH - .95, 6.3).castShadow = false; } B = 'base';

  /* posters and boards */
  const poster = (txt, bg, fg, sub) => ctexMat(256, 340, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.globalAlpha = .25; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(40 + i * 50, 120 + (i % 2) * 40, 40, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = fg; c.font = '800 44px sans-serif'; c.textAlign = 'center'; c.fillText(txt, w / 2, 250); c.font = '500 18px sans-serif'; c.fillText(sub, w / 2, 290); });
  framed(.55, .73, poster('DURF', '#2a9d8f', '#ffffff', 'Groot denken, klein beginnen'), -12, 1.75, -8.88, 0);
  framed(.55, .73, poster('SAMEN', '#e9c46a', '#264653', 'Eén team, één doel'), -6.2, 1.75, -8.88, 0);
  framed(.55, .73, poster('GROEI', '#e76f51', '#ffffff', 'Elke dag een stap'), 6, 1.75, -8.88, 0);
  framed(.7, .5, ctexMat(320, 230, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ddd'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(20, 40 + i * 30); c.lineTo(300, 40 + i * 30); c.stroke(); } c.strokeStyle = '#e63946'; c.lineWidth = 5; c.beginPath(); [190, 170, 175, 140, 120, 95, 60].forEach((y, i) => c.lineTo(30 + i * 45, y)); c.stroke(); c.fillStyle = '#111'; c.font = '700 20px sans-serif'; c.fillText('Websites live', 20, 26); }), 1.3, 1.85, -8.88, 0);
  { const pb = B; B = 'upper'; const sign = ctexMat(512, 128, (c, w, h) => { c.fillStyle = '#1d1d1f'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2e6c9'; c.font = '600 64px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('W&V  OFFICE', w / 2, h / 2 + 4); }, true); pic(2.4, .6, sign, -5, 2.35, 8.84, Math.PI); B = pb; }

  // W&V details: Instagram wall, portfolio frame, branded mugs on the kitchen counter
  const insta = ctexMat(320, 420, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#f58529'); g.addColorStop(.5, '#dd2a7b'); g.addColorStop(1, '#8134af'); c.fillStyle = g; c.fillRect(0, 0, w, 54); c.fillStyle = '#fff'; c.font = '600 24px sans-serif'; c.fillText('@wenvwebsites', 16, 36);
    for (let i = 0; i < 9; i++) { c.fillStyle = ['#d9d2c7', '#262524', '#b9ad9c', '#efebe5', '#6f6b66', '#a3111a', '#16264a', '#2f6b6b', '#e9c46a'][i]; c.fillRect(12 + (i % 3) * 100, 66 + Math.floor(i / 3) * 100, 94, 94); } c.fillStyle = '#efebe5'; c.font = '300 26px Jost, sans-serif'; c.fillText('W&V', 32, 125); });
  framed(.62, .82, insta, 9.2, 1.75, -8.88, 0);
  const folio = ctexMat(420, 300, (c, w, h) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1d1f'; c.fillRect(20, 20, w - 40, 170); c.fillStyle = '#e9c46a'; c.beginPath(); c.arc(110, 105, 46, 0, 7); c.fill(); c.strokeStyle = '#efebe5'; c.lineWidth = 6; for (const cx of [190, 290]) { c.beginPath(); c.arc(cx, 130, 34, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(190, 130); c.lineTo(240, 80); c.lineTo(290, 130); c.stroke();
    c.fillStyle = '#1d1d1f'; c.font = '600 26px Jost, sans-serif'; c.fillText('De Buurt Fietsenmaker', 24, 232); c.fillStyle = '#6f6b66'; c.font = '400 18px sans-serif'; c.fillText('Dongen · gemaakt door W&V Websites', 24, 262); });
  framed(.8, .57, folio, 4.12, 1.6, 4.6, Math.PI / 2);
  const mugT = TX.draw(128, 64, (c, w, h) => { c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1d1f'; c.font = '600 22px Jost, sans-serif'; c.fillText('W&V', 40, 40); });
  const mugM = new THREE.MeshStandardMaterial({ map: mugT, roughness: .35 });
  for (let i = 0; i < 5; i++) { const x = 9.8 + i * .13; const m = add(G('mugc', () => new THREE.CylinderGeometry(.045, .04, .1, 20, 1, true)), mugM, x, .94, -8.25); m.rotation.y = -Math.PI / 2 + .3; cyl(.04, .04, .005, R('#f7f5ef', .4), x, .89, -8.25, 16); }

  /* north wing */
  plant(-13.3, -10.1, .9, 'snake'); plant(13.3, -10.1, .9, 'snake');
  const doorSign = (txt, x) => pic(.9, .22, ctexMat(256, 64, (c, w, h) => { c.fillStyle = '#1b1e22'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '500 28px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 128, 34); }), x, 2.25, -10.99, 0);
  doorSign('Toiletten', -8.5); doorSign('Gameroom', -2); doorSign('Servers', 5.5); doorSign('Studio', 9.5);
  framed(.55, .7, art('#2a9d8f', '#e76f51', '#264653'), -4.6, 1.6, -11, 0); framed(.55, .7, art('#ffd166', '#3a86ff', '#ef476f'), 1, 1.6, -11, 0); framed(.55, .7, art('#6d597a', '#e9c46a', '#2a9d8f'), 12, 1.6, -11, 0);
  // restrooms
  for (const x of [-12.9, -11.5, -10.1]) { const g = grp(x, -16.5); cyl(.19, .16, .38, M.ceramic, 0, 0, 0, 24, g); rbox(.4, .34, .16, .04, M.ceramic, 0, .3, -.35, g); rbox(.36, .03, .42, .03, M.ceramic, 0, .38, 0, g);
    rbox(.04, 2, 1.6, .01, R('#5c7c8a', .5), -.7, .12, .35, g); rbox(1.34, 2, .04, .01, R('#6b8c99', .5), 0, .12, 1.2, g); box(.06, .03, .03, M.chrome, .45, 1.05, 1.23, g); }
  rbox(.04, 2, 1.6, .01, R('#5c7c8a', .5), -9.4, .12, -16.15);
  rbox(.5, .85, 1.9, .03, M.walnut, -13.7, 0, -12.9); for (const z of [-12.4, -13.4]) { rbox(.38, .05, .3, .04, M.ceramic, -13.62, .85, z); cyl(.01, .01, .16, M.chrome, -13.82, .88, z, 8); }
  box(.02, .8, 1.7, std('mirror', { color: '#dfe7ea', roughness: .02, metalness: 1 }), -13.89, 1.2, -12.9);
  plant(-7.6, -16.4, .8, 'snake');
  // game room
  { const g = grp(-2, -14.2); rbox(2.74, .05, 1.52, .01, R('#1f5fa8', .5), 0, .7, 0, g); box(2.74, .002, .02, R('#ffffff', .5), 0, .752, 0, g); box(.02, .15, 1.6, R('#f2f2f2', .9), 0, .75, 0, g);
    for (const dx of [-1.1, 1.1]) for (const dz of [-.6, .6]) box(.06, .7, .06, M.black, dx, 0, dz, g); }
  for (const [x, c, c2] of [[-6.1, '#3a0ca3', '#f72585'], [-5.2, '#c1121f', '#ffd166']]) { const g = grp(x, -16.6); rbox(.7, 1.55, .6, .03, R(c, .4), 0, 0, 0, g); rbox(.72, .14, .62, .03, R(c2, .3), 0, 1.55, 0, g); rbox(.6, .2, .3, .02, R('#22223b', .5), 0, .8, .3, g); sph(.035, R('#ef233c', .3), -.12, .99, .38, g); sph(.035, R('#4cc9f0', .3), .12, .99, .38, g);
    const gs = makeScreen('game'); gs.on = true; gs.m.emissiveIntensity = 1; add(G('arcS'), gs.m, 0, 1.25, .305, g, false); }
  rbox(.4, .5, 1.4, .02, M.black, .55, 0, -15.2); rbox(.06, .8, 1.45, .02, M.black, .62, .5, -15.2); { const gs = makeScreen('game'); gs.on = true; gs.m.emissiveIntensity = 1; pic(1.32, .74, gs.m, .66, .9, -15.2, Math.PI / 2); }
  sofa(2.45, -15.2, -Math.PI / 2, 2, M.fabricB);
  for (const [x, z, c] of [[-6.5, -14, M.fabricR], [-6.3, -12.6, R('#ffb703', .9)]]) add(G('bean'), c, x, .26, z).scale.set(1, .55, 1);
  pic(1.6, .6, ctexMat(256, 96, (c, w, h) => { c.fillStyle = '#0b0b14'; c.fillRect(0, 0, w, h); c.font = '800 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff4d9d'; c.shadowBlur = 18; c.fillStyle = '#ff8fc7'; c.fillText('GAME ON', 128, 50); }, true), -2, 1.9, -16.89, 0);
  plant(2.5, -11.7, .9, 'broad');
  // server room
  const ledG = std('ledG', { color: '#020', emissive: '#2bff88', emissiveIntensity: 3 }), ledB = std('ledB', { color: '#002', emissive: '#4cc9f0', emissiveIntensity: 3 });
  for (const z of [-16.3, -14.4]) for (const x of [3.9, 4.8, 6.2, 7.1]) { rbox(.85, 2, .8, .02, M.black, x, 0, z); box(.78, 1.9, .01, std('mesh', { color: '#111', roughness: .6, metalness: .6 }), x, .05, z + .405);
    for (let k = 0; k < 14; k++) { box(.7, .02, .01, R('#3a3f47', .5), x, .15 + k * .13, z + .41); if (rnd() > .3) box(.03, .02, .012, rnd() > .5 ? ledG : ledB, x - .3 + rnd() * .55, .17 + k * .13, z + .415).castShadow = false; } }
  // studio
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) rbox(.6, .6, .06, .05, i % 2 === j % 2 ? M.feltB : M.feltG, 8.85 + i * .85, .4 + j * .72, -16.86);
  pic(.8, .25, ctexMat(256, 80, (c, w, h) => { c.fillStyle = '#3a0000'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3b3b'; c.font = '800 48px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ON AIR', 128, 42); }, true), 13.2, 2.5, -16.89, 0);
  flat(3, 2.2, M.rugR, 11, -14.6, .012);
  for (const [x, r] of [[10.2, Math.PI / 2 + .4], [11.8, -Math.PI / 2 - .4]]) { const g = grp(x, -14.6, r); rbox(.8, .4, .75, .06, M.leatherK, 0, .05, 0, g); rbox(.8, .5, .18, .06, M.leatherK, 0, .4, -.3, g); }
  cyl(.3, .3, .04, M.walnutTop, 11, .5, -14.6, 32); cyl(.04, .04, .5, M.black, 11, 0, -14.6, 8);
  for (const x of [10.7, 11.3]) { const s = cyl(.012, .012, .35, M.black, x, .54, -14.6, 6); cyl(.035, .035, .12, R('#333', .4, .6), x, .89, -14.6, 12); }
  const ring = tor(.32, .03, std('ringl', { color: '#fff', emissive: '#ffffff', emissiveIntensity: 2 }), 12.6, 1.6, -12.6); ring.rotation.y = -.6; ring.castShadow = false; cyl(.012, .012, 1.3, M.black, 12.6, 0, -12.6, 6);
  for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cyl(.012, .012, 1.3, M.black, 11 + Math.cos(a) * .25, 0, -12.3 + Math.sin(a) * .25, 6); l.rotation.z = Math.cos(a) * .18; l.rotation.x = -Math.sin(a) * .18; }
  rbox(.32, .2, .24, .02, M.black, 11, 1.25, -12.3); const lens = cyl(.06, .06, .14, R('#222', .2, .5), 11, 1.3, -12.5, 20); lens.rotation.x = Math.PI / 2;
  plant(8.6, -16.4, .9, 'fig');
  // terrace
  for (const z of [-6.6, -3]) { const g = grp(-16.1, z, 0, groundY + .02); rbox(1.6, .05, .8, .02, M.deck, 0, .7, 0, g); for (const dz of [-.65, .65]) rbox(1.6, .04, .3, .02, M.deck, 0, .43, dz, g); for (const dx of [-.6, .6]) box(.06, .7, .7, M.alu, dx, 0, 0, g); cyl(.03, .03, .1, M.ceramic, -.2, .75, 0, 12, g); }
  for (const [x, z] of [[-17.8, -8], [-14.4, -8], [-17.8, -1.6], [-14.4, -1.6]]) rbox(.14, 2.6, .14, .02, M.walnut, x, groundY, z);
  for (let z = -7.9; z < -1.5; z += .4) box(3.6, .07, .07, M.walnut, -16.1, groundY + 2.6, z);
  plant(-17.6, -.9, 1, 'snake', R('#b5643a', .8), groundY); plant(-17.6, -8.6, 1, 'broad', R('#b5643a', .8), groundY);
  const puddles = []; for (const [x, z, w] of [[-6, 12.1, 1.6], [9, 12.5, 1.1], [-14, 16.6, 2.2], [4, 15.8, 1.8], [18, 12.2, 1.3]]) { const pm = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 24), std('puddle', { physical: true, color: '#2e3a44', roughness: .02, metalness: .2, transparent: true, opacity: .8, clearcoat: 1 })); pm.rotation.x = -Math.PI / 2; pm.scale.y = .55; pm.position.set(x, groundY + .035, z); scene.add(pm); puddles.push(pm); }

  /* December: tree and string lights */
  const fairy = [];
  if (XMAS) { const x = -13.1, z = -.9; cyl(.18, .14, .28, R('#8c2f2a', .6), x, 0, z, 16); [[.8, 1, .25], [.62, .85, .85], [.42, .7, 1.4]].forEach(([r, h, y]) => add(G('xc' + r, () => new THREE.ConeGeometry(r, h, 16)), foliage, x, y + h / 2, z));
    for (let k = 0; k < 26; k++) { const t = k * 2.4, y = .4 + k * .06, r = .75 - k * .026; sph(.04, std('orn' + (k % 4), { physical: true, color: ['#c1121f', '#ffd166', '#e0e0e0', '#2a9d8f'][k % 4], roughness: .1, metalness: .7, clearcoat: 1 }), x + Math.cos(t) * r, y, z + Math.sin(t) * r); }
    add(G('star', () => new THREE.OctahedronGeometry(.13)), std('starM', { color: '#ffd166', emissive: '#ffd166', emissiveIntensity: 2.5 }), x, 2.2, z);
    for (const [dx, dz, c] of [[.5, .3, '#c1121f'], [-.3, .5, '#2a9d8f'], [.4, -.4, '#e9c46a']]) rbox(.3, .24, .3, .02, R(c, .5), x + dx, 0, z + dz);
    const fm = fairyM;
    B = 'upper'; for (let x2 = -13.8; x2 < 1.4; x2 += .3) if (x2 < -8 || x2 > -6) { const o = sph(.025, fm[Math.floor((x2 + 20) * 3) % 3], x2, 2.45 + Math.sin(x2 * 4) * .05, .1); o.castShadow = false; }
    for (let z2 = -8.8; z2 < -.2; z2 += .3) { const o = sph(.025, fm[Math.floor((z2 + 20) * 3) % 3], -3.9, 2.45 + Math.sin(z2 * 4) * .05, z2); o.castShadow = false; } B = 'base'; }

  /* ceiling (walk mode) */
  B = 'ceil';
  const ceilM = std('ceilM', { color: '#ffffff', roughness: .95 }, TX.tiles('#f4f3f0', '#d9d6cf', 1.2, 2));
  { const c = box(28, .05, 26, ceilM, 0, WH, -4); c.castShadow = false; }
  for (let x = -12; x <= 12; x += 4) for (let z = -15; z <= 7; z += 3.5) if (!(z < -9 && z > -11.5)) box(1.2, .01, .6, M.panel, x, WH - .012, z).castShadow = false;
  B = 'base';

  /* ---------- lights ---------- */
  const interior = [[-9, 2.5, 4.5, 12, 1.6], [-2, 2.5, 4.5, 12, 1.5], [-12.5, 2.5, 2, 8, .8], [-9, 2.5, -4.5, 11, 1.4], [0, 2.5, -4.5, 10, 1.4], [9, 2.5, -4.5, 11, 1.4], [9, 2.5, 4.5, 11, 1.4], [-10.5, 2.5, -14, 8, 1], [-2, 2.5, -14, 10, 1.3], [5.5, 2.5, -14, 7, .8], [11, 2.5, -14, 8, 1.1], [0, 2.5, -10, 14, .9]];
  (quality === 'high' ? interior : interior.filter((_, i) => i % 2 === 0 || i < 2)).forEach(p => plight(...p));
  const hemi = new THREE.HemisphereLight(0xffffff, 0x4a4036, .5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true;
  const SM = quality === 'high' ? 4096 : 2048; sun.shadow.mapSize.set(SM, SM);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 1, far: 140 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; sun.shadow.radius = 3;
  scene.add(sun); scene.add(sun.target); sun.target.position.set(0, 0, -4);

  /* ---------- merge statics ---------- */
  const GROUPS = {};
  (function merge() {
    scene.updateMatrixWorld(true);
    for (const b in BUCKETS) {
      const grpB = new THREE.Group(); grpB.name = b; scene.add(grpB); GROUPS[b] = grpB;
      const by = new Map();
      for (const m of BUCKETS[b]) { const k = m.material.uuid + '|' + (m.castShadow ? 1 : 0); if (!by.has(k)) by.set(k, []); by.get(k).push(m); }
      for (const list of by.values()) {
        const mat = list[0].material, wuv = mat.userData.wuv;
        const geos = list.map(m => { let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrixWorld);
          for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
          if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
          if (wuv) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
            if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i) / wuv, p.getZ(i) / wuv); else if (ax >= az) uv.setXY(i, p.getZ(i) / wuv, p.getY(i) / wuv); else uv.setXY(i, p.getX(i) / wuv, p.getY(i) / wuv); } }
          return g; });
        const mg = mergeGeometries(geos, false); geos.forEach(g => g.dispose()); if (!mg) continue;
        const o = new THREE.Mesh(mg, mat); o.castShadow = list[0].castShadow; o.receiveShadow = true; o.matrixAutoUpdate = false; grpB.add(o);
      }
      for (const m of BUCKETS[b]) m.parent && m.parent.remove(m);
    }
  })();
  STATIC = false;
  let viewMode = 'overview';
  let introInside = false;
  function applyBuckets() { const w = viewMode === 'walk' || (viewMode === 'intro' && introInside); GROUPS.upper.visible = w; GROUPS.ceil.visible = w; GROUPS.cap.visible = !w; }
  applyBuckets();

  /* ---------- real models and HDRI (loaded after the first frame) ---------- */
  function loadAssets() { /* real glTF models are optional and switched off: the game style is built in */ }

  /* ---------- people ---------- */
  const P = buildPeople({ THREE, scene, SHOW, rnd, pick, DESKS, tagsEl, M, onSelect: a => opts.onSelect && opts.onSelect(a), lang: opts.lang });
  const { people, team, dirs } = P;

  /* ---------- daylight and weather (Vinkeveen) ---------- */
  const LAT = 52.21, LON = 4.93;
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
  const outside = () => { let x, z; do { x = rnd() * 90 - 45; z = rnd() * 70 - 40; } while (x > -14.6 && x < 14.6 && z > -17.6 && z < 9.6); return [x, z]; };
  for (let k = 0; k < DROPS; k++) { const [x, z] = outside(), y = rnd() * 30; dropPos.set([x, y, z, x, y + .5, z], k * 6); dropV[k] = .8 + rnd() * .4; }
  const dropGeo = new THREE.BufferGeometry(); dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPos, 3));
  const rain = new THREE.LineSegments(dropGeo, new THREE.LineBasicMaterial({ color: 0xb9c6d4, transparent: true, opacity: .35 })); rain.frustumCulled = false; scene.add(rain);
  const FLAKES = 3000, flakePos = new Float32Array(FLAKES * 3); for (let k = 0; k < FLAKES; k++) { const [x, z] = outside(); flakePos.set([x, rnd() * 30, z], k * 3); }
  const flakeGeo = new THREE.BufferGeometry(); flakeGeo.setAttribute('position', new THREE.BufferAttribute(flakePos, 3));
  const snow = new THREE.Points(flakeGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .14, transparent: true, opacity: .95 })); snow.frustumCulled = false; scene.add(snow);
  // sky: gradient background
  const skyC = document.createElement('canvas'); skyC.width = 4; skyC.height = 256; const skyT = new THREE.CanvasTexture(skyC); skyT.colorSpace = THREE.SRGBColorSpace; skyT.mapping = THREE.EquirectangularReflectionMapping; scene.background = skyT;
  scene.fog = new THREE.Fog(0x9aa3a8, 90, 220);
  const lerp = (a, b, t) => a + (b - a) * t; const cA = new THREE.Color(), mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
  let curKind = 'cloudy', dayF = 1, scrK = 1, state = {}, envBase = .45;
  function weatherNow() { if (wxPick !== 'live') return { kind: wxPick, wet: ['drizzle', 'rain', 'storm'].includes(wxPick) }; const k = KINDW(WX.code); return { kind: k, wet: WX.wet || ['drizzle', 'rain', 'storm'].includes(k) }; }
  function applyLight() {
    const sp = sunPos(new Date()); const el = todPick === 'day' ? 32 : todPick === 'dusk' ? 1 : todPick === 'night' ? -20 : sp.el;
    dayF = Math.min(1, Math.max(0, (el + 6) / 14));
    const w = weatherNow(); curKind = w.kind;
    const cl = { clear: 0, partly: .35, cloudy: .85, fog: .8, drizzle: .85, rain: .95, snow: .8, storm: 1 }[w.kind];
    const dusk = Math.max(0, 1 - Math.abs(el - 2) / 9) * (1 - cl * .7);
    // sky gradient
    const top = mix('#0a1020', cl > .5 ? '#8f9aa3' : '#5a8fc4', dayF), hor = mix('#1b2433', cl > .5 ? '#c9cfd2' : '#cfe2ee', dayF); if (dusk > 0) hor.lerp(new THREE.Color('#f0a070'), dusk * .7);
    const g = skyC.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#' + top.getHexString()); gr.addColorStop(.5, '#' + hor.getHexString()); gr.addColorStop(1, '#' + hor.clone().multiplyScalar(.6).getHexString()); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); skyT.needsUpdate = true;
    scene.fog.color.copy(hor); const fogF = w.kind === 'fog' ? 1 : w.kind === 'rain' || w.kind === 'storm' ? .45 : w.kind === 'drizzle' ? .25 : 0; scene.fog.near = lerp(90, 18, fogF); scene.fog.far = lerp(220, 80, fogF);
    stage.style.background = '#' + hor.getHexString();
    // sun direction: real azimuth, but never lower than 8 degrees so the office stays readable
    const az = todPick === 'live' ? sp.az : 2.4, elv = Math.max(8, el) * Math.PI / 180; sun.position.set(Math.sin(az) * Math.cos(elv) * 60, Math.sin(elv) * 60, -Math.cos(az) * Math.cos(elv) * 60).add(sun.target.position);
    sun.intensity = lerp(.18, 3.4, dayF) * (1 - .62 * cl); sun.color.copy(mix('#7d8fc9', '#fff1d8', dayF)); if (dusk > 0) sun.color.lerp(new THREE.Color('#ffa060'), dusk * .8);
    sun.castShadow = dayF > .05;
    hemi.intensity = lerp(.12, .5, dayF) * (1 - .15 * cl); hemi.color.copy(mix('#4a5a8a', cl > .5 ? '#dfe5ea' : '#cfe3ff', dayF)); hemi.groundColor.copy(mix('#141210', '#5f5546', dayF));
    scene.environmentIntensity = lerp(.15, 1, dayF) * envBase;
    const night = 1 - dayF; lamps.forEach(l => l.intensity = l.userData.street ? (dayF < .5 || (cl > .9 && dayF < .7) ? l.userData.i * 3 : 0) : l.userData.i * lerp(.9, 2.4, night) * (viewMode === 'walk' ? 1.2 : 1));
    M.bulb.emissiveIntensity = lerp(.6, 3, night); M.panel.emissiveIntensity = lerp(.6, 2.2, night); M.glass.emissiveIntensity = .16 * night; if (MATS.hwin) MATS.hwin.emissiveIntensity = .5 * night;
    renderer.toneMappingExposure = lerp(1.2, .92, dayF) * (1 + .1 * cl); scrK = lerp(1.6, .9, dayF);
    M.grass.color.setScalar(w.wet ? .75 : 1); roadM.roughness = w.wet ? .42 : .9; roadM.color.setScalar(w.wet ? .7 : 1); M.klinker.roughness = w.wet ? .35 : .85; M.klinker.color.setScalar(w.wet ? .8 : 1);
    puddles.forEach(p => p.visible = w.wet); rain.visible = ['drizzle', 'rain', 'storm'].includes(w.kind); snow.visible = w.kind === 'snow' || (festive && !['rain', 'storm', 'drizzle'].includes(w.kind)); rain.material.opacity = w.kind === 'drizzle' ? .2 : .36;
    state.weather = { kind: w.kind, label: WX.live ? `Vinkeveen ${Math.round(WX.temp)}° · ${WXNL[KINDW(WX.code)]}` : 'Vinkeveen', live: WX.live, preview: wxPick !== 'live' ? WXNL[w.kind] : '' };
    opts.onWeather && opts.onWeather(state.weather);
  }
  function weatherStep(dt, T) {
    if (rain.visible) { const n = curKind === 'drizzle' ? 1800 : curKind === 'storm' ? DROPS : 3800, sp = curKind === 'drizzle' ? 14 : 22, wx = (WX.wind || 15) / 60;
      for (let k = 0; k < DROPS; k++) { const o = k * 6; if (k >= n) { dropPos[o + 1] = dropPos[o + 4] = -50; continue; } let y = dropPos[o + 1] - sp * dropV[k] * dt, x = dropPos[o] + wx * sp * .25 * dt;
        if (y < -.3) { y = 25 + rnd() * 5; const q = outside(); x = q[0]; dropPos[o + 2] = dropPos[o + 5] = q[1]; } const len = curKind === 'drizzle' ? .25 : .55; dropPos[o] = x; dropPos[o + 1] = y; dropPos[o + 3] = x - wx * len * .3; dropPos[o + 4] = y + len; }
      dropGeo.attributes.position.needsUpdate = true; }
    if (snow.visible) { for (let k = 0; k < FLAKES; k++) { const o = k * 3; let y = flakePos[o + 1] - 1.2 * dt; flakePos[o] += Math.sin(T + k) * .3 * dt; if (y < -.3) { y = 28; const q = outside(); flakePos[o] = q[0]; flakePos[o + 2] = q[1]; } flakePos[o + 1] = y; } flakeGeo.attributes.position.needsUpdate = true; }
  }
  applyLight(); setInterval(applyLight, 30000);

  /* ---------- camera: overview, follow, walk ---------- */
  let follow = null, distTo = null; const tmp = new THREE.Vector3(), v = new THREE.Vector3();
  function focus(a) { if (intro) endIntro(); if (viewMode === 'walk') exitWalk(); follow = a; distTo = homeD * .24; }
  controls.addEventListener('start', () => { follow = null; distTo = null; });
  function resetView() { if (intro) endIntro(); if (viewMode === 'walk') exitWalk(); follow = { g: { position: HOME } }; distTo = homeD; }
  function camStep() { if (viewMode !== 'overview') return; const off = cam.position.clone().sub(controls.target);
    if (follow) { const p = follow.g.position; tmp.set(p.x, .6, p.z); controls.target.lerp(tmp, .08); }
    if (distTo) { const L = off.length(); off.setLength(L + (distTo - L) * .08); if (Math.abs(distTo - L) < .05) distTo = null; }
    if (follow || distTo) cam.position.copy(controls.target).add(off); }
  // walk mode
  const walk = { x: 1.5, z: 13, yaw: 0, pitch: -.05, target: null, keys: {}, tween: null };
  const EYE = 1.62;
  function enterWalk() {
    if (intro) { intro = null; introInside = false; }
    viewMode = 'walk'; follow = null; distTo = null; controls.enabled = false; applyBuckets(); applyLight(); stage.classList.add('walking');
    const from = cam.position.clone(), fq = cam.quaternion.clone();
    walk.x = 1.5; walk.z = 5.6; walk.yaw = 0; walk.pitch = -.08; walk.target = null;
    const mid = new THREE.Vector3(1.5, EYE + .1, 14.5);
    walk.tween = { t: 0, dur: 3.2, from, fq, mid };
    cam.fov = 62; cam.updateProjectionMatrix();
    opts.onView && opts.onView('walk');
  }
  function exitWalk() { viewMode = 'overview'; controls.enabled = true; walk.tween = null; applyBuckets(); applyLight(); stage.classList.remove('walking'); cam.fov = 32; cam.updateProjectionMatrix();
    controls.target.copy(HOME); cam.position.copy(HOME).addScaledVector(VIEW, homeD); cam.lookAt(HOME); opts.onView && opts.onView('overview'); }
  const qTo = new THREE.Quaternion(), eul = new THREE.Euler(0, 0, 0, 'YXZ');
  function collide(x, z) { const r = .32; for (const [x1, z1, x2, z2] of WALLS) { const dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz; let t = ((x - x1) * dx + (z - z1) * dz) / L2; t = Math.max(0, Math.min(1, t)); const px = x1 + dx * t, pz = z1 + dz * t; const ddx = x - px, ddz = z - pz, d = Math.hypot(ddx, ddz); const need = r + .12; if (d < need && d > 1e-5) { x = px + ddx / d * need; z = pz + ddz / d * need; } } return [x, z]; }
  function walkStep(dt) {
    if (walk.tween) { const tw = walk.tween; tw.t += dt; const k = Math.min(1, tw.t / tw.dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const end = new THREE.Vector3(walk.x, EYE, walk.z); const a = tw.from.clone().lerp(tw.mid, e), b = tw.mid.clone().lerp(end, e); cam.position.copy(a.lerp(b, e));
      eul.set(walk.pitch, walk.yaw, 0); qTo.setFromEuler(eul); cam.quaternion.copy(tw.fq).slerp(qTo, Math.min(1, e * 1.4)); if (k >= 1) walk.tween = null; return; }
    let mx = 0, mz = 0; const K = walk.keys; if (K.w || K.arrowup) mz -= 1; if (K.s || K.arrowdown) mz += 1; if (K.a || K.arrowleft) mx -= 1; if (K.d || K.arrowright) mx += 1;
    if (mx || mz) { walk.target = null; const sp = 2.4 * dt * (K.shift ? 1.8 : 1), s = Math.sin(walk.yaw), c = Math.cos(walk.yaw); [walk.x, walk.z] = collide(walk.x + (mx * c + mz * s) * sp, walk.z + (-mx * s + mz * c) * sp); }
    else if (walk.target) { const dx = walk.target.x - walk.x, dz = walk.target.z - walk.z, d = Math.hypot(dx, dz); if (d < .1) walk.target = null; else { const sp = Math.min(d, 2.2 * dt); [walk.x, walk.z] = collide(walk.x + dx / d * sp, walk.z + dz / d * sp); const ty = Math.atan2(-dx, -dz); let dy = ty - walk.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); walk.yaw += dy * Math.min(1, dt * 2.5); } }
    walk.x = Math.max(-17.5, Math.min(17, walk.x)); walk.z = Math.max(-22, Math.min(15, walk.z));
    const bobY = (mx || mz || walk.target) ? Math.sin(performance.now() / 160) * .025 : 0;
    cam.position.set(walk.x, EYE + bobY, walk.z); eul.set(walk.pitch, walk.yaw, 0); cam.quaternion.setFromEuler(eul);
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

  const doorP = new THREE.Vector3(1.5, 1.2, 9.08);
  function doorStep(dt) { let want = 0; if (viewMode !== 'overview') { const d = cam.position.distanceTo(doorP); want = d < 4.5 ? 1 : 0; }
    for (const a of P.all) if (a.state === 'walk' && Math.hypot(a.g.position.x - 1.5, a.g.position.z - 9.08) < 2.2) want = 1;
    for (const D of DOORS) { D.open += (want - D.open) * Math.min(1, dt * 3); D.g.position.x = D.x + D.dir * D.open * 1.15; } }
  /* ---------- intro: from the street, past security, through the door, up to the overview ---------- */
  let intro = null;
  function startIntro(onDone) {
    if (viewMode === 'walk') exitWalk();
    const endPos = HOME.clone().addScaledVector(VIEW, homeD);
    const P_ = [[1.5, 8, 22], [1.5, 3.6, 17.5], [1.5, 1.8, 13.4], [1.5, 1.66, 10.6], [1.5, 1.66, 8.4], [0, 1.8, 6.4], [-2, 3.4, 7], [-2.5, 12, 14.5], [endPos.x, endPos.y, endPos.z]].map(p => new THREE.Vector3(...p));
    const L_ = [[1.5, 1.2, 9], [1.5, 1.3, 9], [1.5, 1.4, 8], [1.5, 1.4, 6], [3.7, 1.35, 7.5], [-5, 1, 4], [-6, .8, 3.5], [-3, .5, 0], [HOME.x, HOME.y, HOME.z]].map(p => new THREE.Vector3(...p));
    intro = { t: 0, dur: 16, pos: new THREE.CatmullRomCurve3(P_, false, 'centripetal'), look: new THREE.CatmullRomCurve3(L_, false, 'centripetal'), onDone, fov0: cam.fov };
    viewMode = 'intro'; introInside = false; controls.enabled = false; follow = null; distTo = null; applyBuckets(); applyLight(); opts.onView && opts.onView('intro');
  }
  function endIntro() { if (!intro) return; const d = intro.onDone; intro = null; viewMode = 'overview'; introInside = false; applyBuckets(); applyLight(); cam.fov = 32; cam.updateProjectionMatrix();
    controls.target.copy(HOME); cam.position.copy(HOME).addScaledVector(VIEW, homeD); controls.enabled = true; controls.update(); opts.onView && opts.onView('overview'); d && d(); }
  function introStep(dt) {
    intro.t += dt; const k = Math.min(1, intro.t / intro.dur);
    const e2 = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, u = .15 * k + .85 * e2; // gentle ease
    cam.position.copy(intro.pos.getPointAt(u)); cam.lookAt(intro.look.getPointAt(u));
    const fov = u < .72 ? 50 : lerp(50, 32, Math.min(1, (u - .72) / .28)); if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const inside = u < .74 && cam.position.y < 2.6 && cam.position.z < 11.2; if (inside !== introInside) { introInside = inside; applyBuckets(); }
    if (k >= 1) endIntro();
  }
  for (const ev of ['pointerdown', 'wheel', 'touchstart']) renderer.domElement.addEventListener(ev, () => { if (intro) endIntro(); }, { passive: true });
  addEventListener('keydown', e => { if (intro && (e.key === 'Escape' || e.key === ' ')) endIntro(); });

  /* ---------- tags ---------- */
  function tags() { const w = stage.clientWidth, h = stage.clientHeight, far = viewMode === 'overview' && cam.position.distanceTo(controls.target) > homeD * .6; stage.classList.toggle('far', far);
    if (viewMode === 'intro') { for (const a of P.all) a.tag.style.display = 'none'; return; }
    for (const a of P.all) { const p = a.g.position; v.set(p.x, p.y + (a.seated ? 1.95 : 2.05), p.z); const dist = cam.position.distanceTo(v); v.project(cam);
      const vis = a.g.visible && v.z < 1 && !(viewMode === 'walk' && dist > 16);
      a.tag.style.display = vis ? '' : 'none'; if (!vis) continue;
      a.tag.style.transform = `translate(${(v.x * .5 + .5) * w}px,${(-v.y * .5 + .5) * h}px) translate(-50%,-100%)` + (viewMode === 'walk' ? ` scale(${Math.max(.6, Math.min(1, 5 / dist))})` : '');
      P.tagUpdate(a, follow === a); } }

  /* ---------- loop ---------- */
  let T = 0, last = performance.now(), scrT = 0, fpsN = 0, fpsT = 0, running = true;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt;
    if (document.hidden) { requestAnimationFrame(frame); return; }
    weatherStep(dt, T); P.sim(dt, T); camStep(); doorStep(dt); if (intro) introStep(dt); else if (viewMode === 'walk') walkStep(dt); else controls.update();
    scrT -= dt; if (scrT <= 0) { scrT = .7; for (const s of SCREENS) { if (s.kind === 'game') { paintGame(s, T); continue; } if (s.on) paintScreen(s, T); } }
    for (const a of P.all) for (const s of (DESKS[a.id] || [])) { const on = a.screenOn(); s.on = on; s.m.emissiveIntensity = on ? scrK : .03; s.text = SHOW ? '' : (a.state === 'work' ? a.task : ''); }
    if (composer) composer.render(dt); else renderer.render(scene, cam);
    tags();
    // adaptive quality: drop post effects when the device can't keep up
    fpsN++; fpsT += dt; if (fpsT > 4 && !opts.capture) { const fps = fpsN / fpsT; fpsN = 0; fpsT = 0; if (fps < 26 && quality === 'high') { quality = 'mid'; setupPost(); size(); } else if (fps < 22 && quality === 'mid') { quality = 'low'; setupPost(); renderer.setPixelRatio(1); size(); } }
    if (running) requestAnimationFrame(frame);
  }
  function paintGame(s, T) { const c = s.ctx; c.fillStyle = '#140a2e'; c.fillRect(0, 0, 512, 300); for (let i = 0; i < 30; i++) { const x = (i * 97 + T * 60 * (1 + i % 3)) % 540 - 20, y = (i * 53) % 300; c.fillStyle = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0'][i % 4]; c.fillRect(x, y, 16, 16); } c.fillStyle = '#fff'; c.font = '700 22px monospace'; c.fillText('SCORE ' + String(Math.floor(T * 37) % 99999).padStart(5, '0'), 16, 30); s.t.needsUpdate = true; }
  requestAnimationFrame(frame);
  setTimeout(loadAssets, opts.capture ? 0 : 300);

  return {
    people, team, dirs, P, focus, resetView, enterWalk, exitWalk, startIntro, endIntro, get introRunning() { return !!intro; }, seekIntro(k) { if (intro) intro.t = k * intro.dur; }, get view() { return viewMode; },
    setWeather(k) { wxPick = k; applyLight(); }, setFestive(v) { festive = !!v; applyLight(); }, get festive() { return festive; }, setBoard(title, rows) { drawBoard(title, rows); }, setTime(k) { todPick = k; applyLight(); },
    get quality() { return quality; }, setQuality(q) { quality = q; setupPost(); size(); },
    renderOnce(t = 0) { running = false; if (intro) introStep(0); for (let i = 0; i < 40; i++) doorStep(.05); P.sim(.016, t); for (const s of SCREENS) if (s.kind !== 'game') paintScreen(s, t); if (composer) composer.render(.016); else renderer.render(scene, cam); tags(); },
    cam, controls, scene, renderer, walk,
  };
}
