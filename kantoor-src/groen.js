// The greenery outside, with leaves and needles: firs out of hanging boughs, round trees and hedges out of clusters of leaf.
// It stands in for the plain cones and balls that outdoor.js sets in the seeded stream (same places, sizes and colours) and is built after the merge, all instanced: a handful of draw calls.
// No rnd() in here: hs() gives every leaf a fixed place.
import * as THREE from 'three';
import { lit } from './licht.js';
const hs = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t;

// a picture with holes, in every size the card needs: smaller copies lose their thin parts, so their alpha is lifted until as much is left as in the big one
function cutout(w, h, draw, ref = .5) {
  let c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const read = q => q.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, q.width, q.height), levels = []; let first = null;
  const im0 = read(c).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < im0.length; i += 4) if (im0[i + 3] > 128) { r += im0[i]; g += im0[i + 1]; b += im0[i + 2]; n++; } r /= n; g /= n; b /= n;
  for (;;) { const im = read(c), d = im.data, hist = new Uint32Array(256); for (let i = 3; i < d.length; i += 4) hist[d[i]]++;
    const N = d.length / 4, cov = s => { let k = 0; for (let a = 0; a < 256; a++) if (a * s >= ref * 255) k += hist[a]; return k / N; }; if (first == null) first = cov(1); let s = 1; if (levels.length) { let lo = .5, hi = 6; for (let q = 0; q < 12; q++) { s = (lo + hi) / 2; if (cov(s) < first) lo = s; else hi = s; } }
    for (let i = 0; i < d.length; i += 4) { const a = d[i + 3], k = Math.min(1, a / 90); d[i] = lerp(r, d[i], k); d[i + 1] = lerp(g, d[i + 1], k); d[i + 2] = lerp(b, d[i + 2], k); d[i + 3] = Math.min(255, a * s); }
    levels.push({ data: new Uint8Array(d.buffer.slice(0)), width: im.width, height: im.height }); if (c.width === 1 && c.height === 1) break;
    const q = document.createElement('canvas'); q.width = Math.max(1, c.width >> 1); q.height = Math.max(1, c.height >> 1); const x = q.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, q.width, q.height); c = q; }
  const t = new THREE.DataTexture(levels[0].data, w, h, THREE.RGBAFormat); t.mipmaps = levels; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; }

// one bough of a fir from above: a stem, side twigs that get shorter towards the tip, needles along all of it (root at the top of the picture, tip at the bottom)
const bough = snow => (c, W, H) => { const G = ['#c9d8c4', '#b3c8ae', '#dfe8d6', '#9db89a', '#a8bfa0']; c.lineCap = 'round'; let n = 1;
  const twig = (x, y, a, len, w) => { c.strokeStyle = '#8d7a62'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
    for (let q = 0; q < len; q += 2.6) for (const s of [-1, 1]) { n++; const u = q / len, l = (13 + hs(n) * 7) * (1 - u * .35), b = a + s * (.72 - u * .25 + (hs(n * 3) - .5) * .35), px = x + Math.cos(a) * q, py = y + Math.sin(a) * q; const white = snow && Math.max(py / H, Math.abs(px / W - .5) * 1.7) + Math.sin(px * .071 + 1.3) * Math.sin(py * .053) * .34 > .62 && hs(n * 13) < .8; c.strokeStyle = white ? '#fbfdff' : G[Math.floor(hs(n * 7) * 5)]; c.lineWidth = (2.1 + hs(n * 5) * 1.1) * (white ? 1.35 : 1); c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); c.stroke(); } };
  twig(W / 2, 4, PI / 2, H * .9, 5); for (let i = 0; i < 15; i++) { const v = i / 15, y = H * (.03 + .8 * v), len = W * .5 * (1 - v * .72) * (.86 + hs(i * 9) * .2); for (const s of [-1, 1]) twig(W / 2, y + hs(i * 5 + s) * 8, PI / 2 - s * (1.02 - v * .25), len, 3); } };
// a cluster of leaves
const leaves = (c, W, H) => { const G = ['#e6efcf', '#cfe0b2', '#bcd29c', '#f2f7dd', '#aac489']; for (let i = 0; i < 74; i++) { const a = hs(i * 3.1) * 2 * PI, r = Math.sqrt(hs(i * 5.3)) * W * .38, x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r, l = W * (.07 + hs(i * 7.7) * .05), d = a + (hs(i * 9.1) - .5) * 2.2;
    c.save(); c.translate(x, y); c.rotate(d); c.fillStyle = G[Math.floor(hs(i * 11.3) * 5)]; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(-l * .1, -l * .72, l, 0); c.quadraticCurveTo(-l * .1, l * .72, -l, 0); c.fill(); c.strokeStyle = 'rgba(90,110,60,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-l, 0); c.lineTo(l * .9, 0); c.stroke(); c.restore(); } };

// soft edges through coverage, while the picture itself stays closed there (otherwise the page shines through as a light rim)
const dicht = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
function leafMaterial(map, rough) { const m = new THREE.MeshStandardMaterial({ ...dicht, map, alphaTest: .5, alphaToCoverage: true, side: THREE.DoubleSide, vertexColors: true, roughness: rough });
  // both sides of a leaf are lit as the outside of the tree is, and some of the sun comes through it
  m.onBeforeCompile = sh => { lit(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ float snow = smoothstep( .9, .97, min( min( sampledDiffuseColor.r, sampledDiffuseColor.g ), sampledDiffuseColor.b ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .72, .76, .8 ), snow ); }').replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{ float thru = pow( clamp( dot( - directionalLights[ 0 ].direction, geometryViewDir ) * .5 + .5, 0., 1. ), 2. ) * clamp( .6 - dot( geometryNormal, directionalLights[ 0 ].direction ), 0., 1. ); reflectedLight.directDiffuse += diffuseColor.rgb * vec3( 1.15, 1.1, .6 ) * directionalLights[ 0 ].color * thru * .11; }
#endif`); }; return m; }

// triangles with a colour and a soft normal
class Cards { constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  v(p, n, u, k) { const l = Math.hypot(...n) || 1; this.p.push(...p); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.u.push(...u); this.c.push(k, k, k); return this.p.length / 3 - 1; }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; } }

// a fir of size 1: as high and as wide as the four tiers it replaces. Every bough is folded over its stem like a roof, so it has body from above and from the side
function firGeo(seed, levels, most) { const B = new Cards(); let n = seed * 1000;
  for (let i = 0; i < levels; i++) { const t = i / (levels - 1), y0 = .62 + t * 2.86, R = lerp(1.42, .24, Math.pow(t, .86)), cnt = Math.max(4, Math.round(lerp(most, 4, t)));
    for (let k = 0; k < cnt; k++) { n++; const f = (k + (i % 2) * .5 + (hs(n) - .5) * .45) / cnt * 2 * PI, len = R * (.86 + hs(n * 3) * .26), cx = Math.cos(f), cz = Math.sin(f), w = (.22 + len * .33) * (.9 + hs(n * 5) * .25), dr = .2 + hs(n * 7) * .16 + (1 - t) * .1, roll = (hs(n * 9) - .5) * .5, row = [];
      for (const [q, ww, fall] of [[.03, .75, 0], [.5, 1, .26], [1, .8, 1]]) { const r = len * q, y = y0 + len * (.1 * q - dr * fall), k0 = lerp(.34, 1.08, Math.pow(q, .8)) * lerp(.82, 1.04, t), L = [];
        for (const s of [-1, 0, 1]) { const o = s * w * ww, dy = -Math.abs(s) * w * ww * .5 + s * roll * w * .5; L.push(B.v([cx * r - cz * o, y + dy, cz * r + cx * o], [cx * .62 - cz * s * .42, .74, cz * .62 + cx * s * .42], [.5 + s * .5, q], k0 * (s ? .94 : 1.04))); } row.push(L); }
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) B.quad(row[a][b], row[a][b + 1], row[a + 1][b + 1], row[a + 1][b]); } }
  // the top shoot
  for (let k = 0; k < 3; k++) { const f = k / 3 * PI, x = Math.cos(f) * .13, z = Math.sin(f) * .13, a = B.v([-x, 3.28, -z], [0, .8, .6], [0, .35], .95), b = B.v([x, 3.28, z], [0, .8, .6], [1, .35], .95), c = B.v([x * .5, 3.72, z * .5], [0, 1, 0], [.8, 1], 1.1), d = B.v([-x * .5, 3.72, -z * .5], [0, 1, 0], [.2, 1], 1.1); B.quad(a, b, c, d); }
  return B.geo(); }
// a ball of leaf clusters of radius 1
function crownGeo(seed, N) { const B = new Cards(); for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), f = i * 2.39996 + seed, d = [Math.cos(f) * r, y, Math.sin(f) * r], j = seed * 91 + i * 7, sz = .3 + hs(j) * .12, o = .8 + hs(j + 1) * .2;
    // two directions across d, turned at random and tilted a little out of the surface
    const a = Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [a[1] * d[2] - a[2] * d[1], a[2] * d[0] - a[0] * d[2], a[0] * d[1] - a[1] * d[0]]; const ul = Math.hypot(...u); u = u.map(q => q / ul); const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], t = hs(j + 2) * 6.28, e1 = u.map((q, k) => q * Math.cos(t) + w[k] * Math.sin(t) + d[k] * (hs(j + 3) - .5) * .9), e2 = u.map((q, k) => -q * Math.sin(t) + w[k] * Math.cos(t) + d[k] * (hs(j + 4) - .5) * .9), k0 = (.62 + .42 * (y * .5 + .5)) * (.86 + hs(j + 5) * .26);
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s1, s2]) => { const p = d.map((v, k) => v * o + (e1[k] * s1 + e2[k] * s2) * sz); return B.v([p[0], p[1] * .94, p[2]], [p[0] * .8 + d[0] * .5, p[1] * .8 + d[1] * .5 + .12, p[2] * .8 + d[2] * .5], [s1 * .5 + .5, s2 * .5 + .5], k0); }); B.quad(...q); } return B.geo(); }

export function buildGreen(k, ctx) { const { scene } = k, T = ctx.TREES || [], HD = ctx.HEDGES || []; if (!T.length) return null;
  const out = new THREE.Group(); out.name = 'groen'; const needleM = leafMaterial(cutout(256, 512, bough(ctx.XMAS)), .82), leafM = leafMaterial(cutout(256, 256, leaves), .7), coreM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 });
  const warm = h => '#' + new THREE.Color(h).multiply(new THREE.Color(1.22, 1.04, .78)).getHexString(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), put = (geo, mat, list, shadow = true) => { if (!list.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((t, i) => { m4.compose(new THREE.Vector3(t.x, t.y, t.z), q.setFromEuler(e.set(0, t.r, 0)), new THREE.Vector3(t.sx ?? t.s, t.s, t.sx ?? t.s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(t.c).multiplyScalar(t.k ?? 1)); }); im.castShadow = shadow; im.receiveShadow = true; im.computeBoundingSphere(); out.add(im); return im; };
  const firs = T.filter(t => t.kind === 'pine'), near = firs.filter(t => t.near), far = firs.filter(t => !t.near), at = t => ({ x: t.x, y: t.y, z: t.z, s: t.s * (.97 + hs(t.x * 3.1) * .1), r: hs(t.x * 1.7 + t.z) * 6.28, c: warm(t.c), k: 1.95 });
  const L = ctx.GREEN > 1 ? 14 : 9, W = ctx.GREEN > 1 ? 11 : 8; [firGeo(1, L, W), firGeo(2, L, W + 1), firGeo(3, L - 1, W)].forEach((g, i) => put(g, needleM, near.filter((t, n) => n % 3 === i).map(at))); put(firGeo(4, 9, 8), needleM, far.map(at));
  if (ctx.INDOOR) { const g = ctx.INDOOR.map(t => ({ ...t, c: warm(t.c), k: 1.95 })); put(firGeo(5, 13, 11), leafMaterial(cutout(256, 512, bough(false)), .82), g); put(new THREE.ConeGeometry(.6, 2.6, 8).translate(0, 2.0, 0), coreM, g.map(t => ({ ...t, k: .5 })), false); }
  // a dark heart, so you never look right through
  put(new THREE.ConeGeometry(.66, 2.7, 8).translate(0, 2.0, 0), coreM, firs.map(t => ({ ...at(t), k: t.near ? .5 : .62, sx: at(t).s * (t.near ? 1 : .62) })), false);
  const balls = T.filter(t => t.kind === 'round').flatMap(t => t.balls.map((b, n) => ({ x: b[0], y: b[1], z: b[2], s: b[3], r: n * 2 + t.x, c: t.c, k: 1.5 }))); [crownGeo(1, 150), crownGeo(2, 150)].forEach((g, i) => put(g, leafM, balls.filter((b, n) => n % 2 === i))); put(new THREE.SphereGeometry(.84, 12, 8), coreM, balls.map(b => ({ ...b, k: .36 })), false);
  // hedges: a clipped box with leaf all over its top and sides
  { const B = new Cards(); let n = 0; for (const [x0, x1, y0, y1, z0, z1, st = .17] of HD) { const face = (o, a, la, b, lb, nr) => { for (let u = st / 2; u < la; u += st) for (let v = st / 2; v < lb; v += st) { n++; const p = o.map((w, i) => w + a[i] * (u + (hs(n) - .5) * .1) + b[i] * (v + (hs(n * 3) - .5) * .1) + nr[i] * (.01 + hs(n * 5) * .05)), t = hs(n * 7) * 6.28, sz = st * .88 + hs(n * 9) * .05, ca = Math.cos(t), sa = Math.sin(t), tl = (hs(n * 11) - .5) * .9, kk = .62 + hs(n * 13) * .4 + nr[1] * .16 - (nr[1] ? 0 : .3 * (1 - (p[1] - y0) / (y1 - y0)));
          const e1 = a.map((w, i) => w * ca + b[i] * sa + nr[i] * tl), e2 = a.map((w, i) => -w * sa + b[i] * ca + nr[i] * (hs(n * 17) - .5) * .9); B.quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s1, s2]) => B.v(p.map((w, i) => w + (e1[i] * s1 + e2[i] * s2) * sz), nr.map((w, i) => w + (e1[i] * s1 + e2[i] * s2) * .5 + (i === 1 ? .25 : 0)), [s1 * .5 + .5, s2 * .5 + .5], kk))); } };
        const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1]; face([x0, y1, z0], X, x1 - x0, Z, z1 - z0, [0, 1, 0]); face([x0, y0, z1], X, x1 - x0, Y, y1 - y0, [0, 0, 1]); face([x0, y0, z0], X, x1 - x0, Y, y1 - y0, [0, 0, -1]); face([x1, y0, z0], Z, z1 - z0, Y, y1 - y0, [1, 0, 0]); face([x0, y0, z0], Z, z1 - z0, Y, y1 - y0, [-1, 0, 0]); }
    if (n) { const m = new THREE.InstancedMesh(B.geo(), leafM, 1); m.setMatrixAt(0, m4.identity()); m.setColorAt(0, c.set('#4c7a33').multiplyScalar(1.35)); m.castShadow = true; m.receiveShadow = true; m.computeBoundingSphere(); out.add(m); } }
  scene.add(out); (ctx.noAO || (ctx.noAO = [])).push(out); let tris = 0; out.children.forEach(m => { tris += m.geometry.index.count / 3 * m.count; }); out.userData.tris = Math.round(tris); return out; }

// Big surfaces outside: a tile repeats every few metres, nature never does. Large soft patches over it, and for grass the same picture once more, turned and larger.
const PATCH = `
float gH( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float gNo( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( gH( i ), gH( i + vec2( 1., 0. ) ), f.x ), mix( gH( i + vec2( 0., 1. ) ), gH( i + vec2( 1., 1. ) ), f.x ), f.y ); }
`;
export function wild(m, again, tone, warm) { const num = v => v.toFixed(3);
  m.onBeforeCompile = sh => { lit(sh); sh.fragmentShader = sh.fragmentShader.replace('void main() {', PATCH + 'void main() {').replace('#include <map_fragment>', `#include <map_fragment>
{ vec2 w = ( ( vec4( - vViewPosition, 0. ) * viewMatrix ).xyz + cameraPosition ).xz; float n = gNo( w * .16 ) * .5 + gNo( w * .47 + 7. ) * .3 + gNo( w * 1.3 + 3. ) * .2;
  if ( ${num(again)} > 0. ) { vec3 t = texture2D( map, mat2( .788, .616, -.616, .788 ) * vMapUv * .41 + .37 ).rgb; diffuseColor.rgb = mix( diffuseColor.rgb, t, ${num(again)} * smoothstep( .25, .75, gNo( w * .23 + 19. ) ) ); }
  diffuseColor.rgb *= 1. + ( n - .5 ) * ${num(tone * 2)}; diffuseColor.rgb *= mix( vec3( 1. ), vec3( 1.1, 1.02, .8 ), ${num(warm)} * smoothstep( .45, .75, gNo( w * .31 + 41. ) ) ); }`); };
  m.customProgramCacheKey = () => 'wild' + [again, tone, warm].join(); }
