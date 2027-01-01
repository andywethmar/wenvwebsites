// Low-poly people with real faces: one rigid-skinned mesh per person (one draw call), faceted and vertex-coloured.
import * as THREE from 'three';
import { lit } from './licht.js';

const _c = new THREE.Color(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _v = new THREE.Vector3();
const lin = hex => { _c.set(hex); return [_c.r, _c.g, _c.b]; };
export const mul = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
const mul0 = mul;
export const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const mix0 = mix;
const ICO = {}; const icoPts = d => ICO[d] || (ICO[d] = (() => { const a = new THREE.IcosahedronGeometry(1, d).attributes.position.array, out = []; for (let i = 0; i < a.length; i += 3) out.push([a[i], a[i + 1], a[i + 2]]); return out; })());

class MB { // mesh builder: triangles with a colour and a bone each
  constructor() { this.p = []; this.c = []; this.b = []; this.b2 = []; this.w2 = []; this.f = []; this.o = [0, 0, 0]; this.bone = 0; this.col = [1, 1, 1]; this.hex = '#ffffff'; this.dfin = [.9, 0, 0]; this.fin = this.dfin; this.FIN = null; this.bl = null; this.vcol = null; }
  at(bone, o) { this.bone = bone; this.o = o; this.bl = null; return this; }
  color(hex) { this.hex = hex; this.col = lin(hex); this.fin = (this.FIN && this.FIN.get(hex)) || this.dfin; return this; } // a colour brings its finish: skin, hair, metal and cloth shine differently
  v(q) { this.p.push(q[0] + this.o[0], q[1] + this.o[1], q[2] + this.o[2]); const c = this.vcol ? lin(this.vcol(q)) : this.col; this.c.push(c[0], c[1], c[2]); this.b.push(this.bone); this.f.push(this.fin[0], this.fin[1], this.fin[2] || 0); // vcol: a colour per point, so a face shades without steps
    const w = this.bl ? this.bl(q) : null; this.b2.push(w ? w[0] : 0); this.w2.push(w ? w[1] : 0); } // near a joint a point also follows the next bone, so elbows and knees bend instead of break
  tri(a, b, c, o) {
    if (o) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const d = (uy * vz - uz * vy) * ((a[0] + b[0] + c[0]) / 3 - o[0]) + (uz * vx - ux * vz) * ((a[1] + b[1] + c[1]) / 3 - o[1]) + (ux * vy - uy * vx) * ((a[2] + b[2] + c[2]) / 3 - o[2]);
      if (d < 0) { const t = b; b = c; c = t; } }
    this.v(a); this.v(b); this.v(c); return this; }
  quad(a, b, c, d, o) { return this.tri(a, b, c, o).tri(a, c, d, o); }
  loft(rings, capA = true, capB = true, cols = null) { // cols: hex per ring segment, or (segment, side) => hex
    if (rings[0].length === 8) { rings = rings.map(smO); if (typeof cols === 'function') { const f0 = cols; cols = (i, j) => f0(i, j >> 1); } }
    const cen = rings.map(r => { const s = [0, 0, 0]; for (const q of r) { s[0] += q[0]; s[1] += q[1]; s[2] += q[2]; } return [s[0] / r.length, s[1] / r.length, s[2] / r.length]; });
    const keep = this.hex, cf = (i, j) => { if (cols) this.color(typeof cols === 'function' ? cols(i, j) : cols[Math.min(i, cols.length - 1)]); };
    for (let i = 0; i < rings.length - 1; i++) { const A = rings[i], B = rings[i + 1], n = A.length, o = [(cen[i][0] + cen[i + 1][0]) / 2, (cen[i][1] + cen[i + 1][1]) / 2, (cen[i][2] + cen[i + 1][2]) / 2];
      for (let j = 0; j < n; j++) { const k = (j + 1) % n; cf(i, j); this.tri(A[j], A[k], B[j], o); this.tri(A[k], B[k], B[j], o); } }
    const all = [0, 0, 0]; for (const c of cen) { all[0] += c[0] / cen.length; all[1] += c[1] / cen.length; all[2] += c[2] / cen.length; }
    if (capA) { cf(0, 0); const r = rings[0]; for (let j = 0; j < r.length; j++) this.tri(cen[0], r[j], r[(j + 1) % r.length], all); }
    if (capB) { cf(rings.length - 2, 0); const r = rings[rings.length - 1], c = cen[cen.length - 1]; for (let j = 0; j < r.length; j++) this.tri(c, r[j], r[(j + 1) % r.length], all); }
    this.color(keep); return this; }
  box(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { // centred on x,y,z
    _m.makeRotationFromEuler(_e.set(rx, ry, rz)); const P = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { _v.set(sx * w / 2, sy * h / 2, sz * d / 2).applyMatrix4(_m); P.push([_v.x + x, _v.y + y, _v.z + z]); }
    const o = [x, y, z]; for (const f of [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]) this.quad(P[f[0]], P[f[1]], P[f[2]], P[f[3]], o); return this; }
  ico(r, x, y, z, sx = 1, sy = 1, sz = 1, d = 0) { const P = icoPts(d), o = [x, y, z]; for (let i = 0; i < P.length; i += 3) { const t = [0, 1, 2].map(k => [P[i + k][0] * r * sx + x, P[i + k][1] * r * sy + y, P[i + k][2] * r * sz + z]); this.tri(t[0], t[1], t[2], o); } return this; }
  cyl(r1, r2, h, x, y, z, s = 6) { const R = (r, yy) => { const a = []; for (let i = 0; i < s; i++) { const t = i / s * Math.PI * 2; a.push([x + Math.sin(t) * r, yy, z + Math.cos(t) * r]); } return a; }; return this.loft([R(r1, y), R(r2, y + h)]); }
  bar(a, b, w, d) { // thin box from a to b in the xy-plane sense (rotated about z), depth along z
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy); return this.box(w, len, d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0, 0, -Math.atan2(dx, dy)); }
  geo() { const g = new THREE.BufferGeometry(), n = this.b.length; g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = this.b[i]; sw[i * 4] = 1 - this.w2[i]; si[i * 4 + 1] = this.b2[i]; sw[i * 4 + 1] = this.w2[i]; }
    g.setAttribute('fin', new THREE.Float32BufferAttribute(this.f, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    // soft shading: faces that meet at less than about 63 degrees share a normal (also across a joint), sharper edges (buttons, glasses) stay crisp
    const P = this.p, fn = new Float32Array(n * 3), map = new Map(), nor = new Float32Array(n * 3), COS = .45;
    for (let i = 0; i < n; i += 3) { const ax = P[i * 3], ay = P[i * 3 + 1], az = P[i * 3 + 2], ux = P[i * 3 + 3] - ax, uy = P[i * 3 + 4] - ay, uz = P[i * 3 + 5] - az, vx = P[i * 3 + 6] - ax, vy = P[i * 3 + 7] - ay, vz = P[i * 3 + 8] - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (let k = 0; k < 3; k++) { const o = (i + k) * 3; fn[o] = nx; fn[o + 1] = ny; fn[o + 2] = nz; } }
    for (let i = 0; i < n; i++) { const key = Math.round(P[i * 3] * 4000) + '|' + Math.round(P[i * 3 + 1] * 4000) + '|' + Math.round(P[i * 3 + 2] * 4000); let a = map.get(key); if (!a) map.set(key, a = []); a.push(i); }
    for (const a of map.values()) for (const i of a) { const ix = fn[i * 3], iy = fn[i * 3 + 1], iz = fn[i * 3 + 2], il = Math.hypot(ix, iy, iz) || 1; let sx = 0, sy = 0, sz = 0;
      for (const j of a) { const jx = fn[j * 3], jy = fn[j * 3 + 1], jz = fn[j * 3 + 2], jl = Math.hypot(jx, jy, jz) || 1; if ((ix * jx + iy * jy + iz * jz) / (il * jl) > COS) { sx += jx; sy += jy; sz += jz; } }
      const l = Math.hypot(sx, sy, sz) || 1; nor[i * 3] = sx / l; nor[i * 3 + 1] = sy / l; nor[i * 3 + 2] = sz / l; }
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g; }
}

// rings
const o8 = (w, d, y, k = .68, ox = 0, oz = 0) => { const a = w * k, b = d * k; return [[a, d], [w, b], [w, -b], [a, -d], [-a, -d], [-w, -b], [-w, b], [-a, d]].map(([x, z]) => [x + ox, y, z + oz]); };
const hring = (y, w, zf, zb, zs) => { const s = zs === undefined ? zf * .3 : zs, c = zf > 0 ? zf * .9 : zf; return [[0, y, zf], [w * .58, y, c], [w * .985, y, s], [w * .985, y, zb * .46], [w * .6, y, zb * .9], [0, y, zb], [-w * .6, y, zb * .9], [-w * .985, y, zb * .46], [-w * .985, y, s], [-w * .58, y, c]]; };
const sub = r => { const o = []; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; o.push(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); } return o; };
const lerpRing = (A, B, t) => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * t, p[1] + (B[i][1] - p[1]) * t, p[2] + (B[i][2] - p[2]) * t]);

const sstep = (lo, hi, v) => { const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
const cr = (p0, p1, p2, p3, t) => .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
const crv = (a, b, c, d, t) => [cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), cr(a[2], b[2], c[2], d[2], t)];
// spline a closed ring to twice its points, and a stack of rings to k times its rows
const smU = r => { const n = r.length, o = []; for (let i = 0; i < n; i++) o.push(r[i], crv(r[(i + n - 1) % n], r[i], r[(i + 1) % n], r[(i + 2) % n], .5)); return o; };
const crN = (a, b, c, d, t) => a.map((_, q) => cr(a[q], b[q], c[q], d[q], t));
// rows of numbers (a profile) splined to k times as many
const smR = (R, k) => { const o = []; for (let i = 0; i < R.length - 1; i++) { const A = R[Math.max(0, i - 1)], B = R[i], C = R[i + 1], D = R[Math.min(R.length - 1, i + 2)]; for (let s = 0; s < k; s++) o.push(crN(A, B, C, D, s / k)); } o.push(R[R.length - 1]); return o; };
const smV = (R, k) => { const o = []; for (let i = 0; i < R.length - 1; i++) { const A = R[Math.max(0, i - 1)], B = R[i], C = R[i + 1], D = R[Math.min(R.length - 1, i + 2)]; for (let s = 0; s < k; s++) o.push(B.map((_, j) => crv(A[j], B[j], C[j], D[j], s / k))); } o.push(R[R.length - 1]); return o; };

// an octagon becomes sixteen points: the corners round off, the flat sides stay flat (buttons, ties and badges lie on them)
const smO = r => { const n = r.length, o = []; let cx = 0, cz = 0; for (const p of r) { cx += p[0] / n; cz += p[2] / n; }
  for (let i = 0; i < n; i++) { const a = r[i], b = r[(i + 1) % n], m = crv(r[(i + n - 1) % n], a, b, r[(i + 2) % n], .5), lx = Math.max(Math.abs(a[0] - cx), Math.abs(b[0] - cx)), lz = Math.max(Math.abs(a[2] - cz), Math.abs(b[2] - cz));
    m[0] = cx + Math.max(-lx, Math.min(lx, m[0] - cx)); m[2] = cz + Math.max(-lz, Math.min(lz, m[2] - cz)); o.push(a, m); } return o; };

let MAT = null;
export const ORDER = ['body', 'hl', 'kl', 'hr', 'kr', 'sl', 'el', 'sr', 'er', 'hd', 'eyes', 'cup', 'phone'];
const PARENT = { hl: 'body', kl: 'hl', hr: 'body', kr: 'hr', sl: 'body', el: 'sl', sr: 'body', er: 'sr', hd: 'body', eyes: 'hd', cup: 'er', phone: 'el' };
const EX = .04, EY = .128;

export function buildCharacter(a) {
  const f = !!a.f, HX = .085, HY = .9, SX = (f ? .19 : .212) * (a.bw || 1), SY = 1.412, HDY = 1.545;
  const OFF = { body: [0, 0, 0], hl: [-HX, HY, 0], kl: [-HX, HY - .42, 0], hr: [HX, HY, 0], kr: [HX, HY - .42, 0], sl: [-SX, SY, 0], el: [-SX, SY - .27, 0], sr: [SX, SY, 0], er: [SX, SY - .27, 0], hd: [0, HDY, 0], eyes: [0, HDY + EY, .089], cup: [SX, SY - .27 - .325, .06], phone: [-SX, SY - .27 - .31, .05] };
  const IDX = {}; ORDER.forEach((k, i) => IDX[k] = i);
  const mb = new MB(), on = k => mb.at(IDX[k], OFF[k]);
  // finishes [roughness, metalness, kind] by colour (kind: 0 cloth, 1 skin, 2 hair, 3 the rest; the shader treats them differently); a shade made with mul() or mix() keeps the finish of the colour it came from
  const FIN = mb.FIN = new Map(), F = { skin: [.48, 0, 1], lip: [.3, 0, 1], hair: [.5, 0, 2], eyeW: [.16, 0, 3], eye: [.04, 0, 3], metal: [.24, 1, 3], leather: [.36, 0, 3], plastic: [.3, 0, 3], glass: [.07, 0, 3], gem: [.03, 0, 3], ceramic: [.2, 0, 3] };
  const tag = (hex, fi) => { if (fi && !FIN.has(hex)) FIN.set(hex, fi); return hex; }, mul = (h, kk) => tag(mul0(h, kk), FIN.get(h)), mix = (h, h2, t) => tag(mix0(h, h2, t), FIN.get(h));
  const GEM = '#fcfdff', GLINT = '#fffffe', PUPIL = '#0c0c0d', EYEW = '#f4f1ea';
  const skin = a.skin, hair = a.hair, top = a.top || a.color, wear = a.wear || 'shirt', pants = a.pants || '#2b2f3a';
  FIN.set(skin, F.skin); FIN.set(hair, F.hair); if (a.hl) FIN.set(a.hl, F.hair); FIN.set(PUPIL, F.eye); FIN.set(GLINT, F.eye); FIN.set(EYEW, F.eyeW); FIN.set(GEM, F.gem);
  for (const c of ['#d4af37', '#c9a646', '#b9bcc2', '#b9bec6', '#d8c27a', '#eef2f7', '#e8e8e8', a.bracelet, a.gold, a.buckle, a.star, a.watch && a.watch.band, a.watch && a.watch.case, a.watch && a.watch.bezel]) if (c) FIN.set(c, F.metal);
  if (a.watch) FIN.set(a.watch.face, F.glass);
  for (const c of [a.shoe || '#2a2b30', a.belt || '#1d1e22']) if (c !== top && c !== pants && c !== skin && !FIN.has(c)) FIN.set(c, F.leather);
  for (const c of ['#1d1e22', '#3a3d44', '#111317', a.frame || '#1b1b1e', '#17181b', '#2c2f36']) if (c !== top && c !== pants && !FIN.has(c)) FIN.set(c, F.plastic);
  for (const c of ['#0c0d10', '#6fb1ff']) FIN.set(c, F.glass); for (const c of [a.cupc || '#f7f5ef', '#3b2a20']) if (c !== top && !FIN.has(c)) FIN.set(c, F.ceramic);
  const lip = a.lip || (f ? mix0(skin, '#b0403e', .58) : mix0(skin, '#6a2f26', .6)), brow = a.brow || mix(hair, '#1a120c', .35), iris0 = a.eye || '#3a2a1e', iris = '#' + ((parseInt(iris0.slice(1), 16) ^ 1).toString(16).padStart(6, '0')); FIN.set(lip, F.lip); FIN.set(iris, F.eye);
  const jacket = a.jacket || top, dress = wear === 'dress', swim = wear === 'swim', sw = a.swimC || mul(a.color, .72), armc = dress || swim ? skin : wear === 'blazer' || wear === 'cardigan' ? jacket : top;

  /* legs and shoes */
  const foot = (k, y, t = 1) => [[.03, .162 * t], [.052, .09 * t], [.05, -.03], [.03, -.078], [-.03, -.078], [-.05, -.03], [-.052, .09 * t], [-.03, .162 * t]].map(([x, z]) => [x * k, y, z]);
  // a joint: the last stretch of a limb also follows the next bone (below) or the one before (above), half and half at the joint itself
  const below = (bone, y0, y1) => q => q[1] < y0 ? [bone, .5 * sstep(y0, y1, q[1])] : null, above = (bone, y0) => q => q[1] > y0 ? [bone, .5 * sstep(y0, 0, Math.min(0, q[1]))] : null;
  for (const s of ['l', 'r']) {
    on('h' + s); mb.bl = below(IDX['k' + s], -.3, -.42);
    if (swim) mb.color(skin).loft([o8(.082, .094, .03), o8(.078, .088, -.12), o8(.073, .081, -.2), o8(.065, .072, -.34), o8(.061, .067, -.42)], true, true, f ? null : [sw, skin, skin, skin]); // swim shorts for the men, bare legs under a swimsuit
    else mb.color(pants).loft([o8(.082, .094, .03), o8(.073, .081, -.2), o8(.065, .072, -.34), o8(.061, .067, -.42)]);
    on('k' + s); mb.bl = above(IDX['h' + s], -.13);
    mb.color(dress || swim ? skin : pants).loft(dress ? [o8(.052, .058, 0), o8(.05, .056, -.07), o8(.047, .055, -.15, .68, 0, -.005), o8(.042, .047, -.26), o8(.038, .043, -.372)] : swim ? [o8(.061, .067, 0), o8(.058, .064, -.07), o8(.054, .063, -.15, .68, 0, -.006), o8(.048, .054, -.27), o8(.044, .049, -.372)] : [o8(.061, .067, 0), o8(.059, .065, -.075), o8(.053, .059, -.2), o8(.051, .057, -.372)], false, true, a.cuffs ? [pants, pants, mul(pants, .8)] : null); // under a dress or in swimwear: bare legs with a calf
    mb.color(swim ? skin : a.sock || '#23252b').loft([o8(.04, .045, -.36), o8(.038, .042, -.4)], false, false);
    mb.color(swim ? mul(skin, .9) : a.sole || '#efede6').loft([foot(1.06, -.48), foot(1.06, -.457)]);
    mb.color(swim ? skin : a.shoe || '#2a2b30').loft([foot(1, -.457), foot(.97, -.426, .84), o8(.045, .052, -.386, .68, 0, -.012)]);
    if (a.laces) mb.color(a.laces).box(.05, .006, .05, 0, -.415, .06, -.5, 0, 0);
    if (a.loafer && !swim) { const sc = a.shoe || '#2a2b30'; // a loafer: a low stacked heel, a strap over the instep with its slot, a rolled collar round the ankle
      mb.color(mul(sc, .6)).box(.088, .027, .054, 0, -.4665, -.047);
      mb.color(mul(sc, .78)).box(.094, .0075, .024, 0, -.3975, .073, .39, 0, 0).color(mul(sc, .45)).box(.03, .008, .009, 0, -.3968, .073, .39, 0, 0);
      mb.color(mul(sc, .8)).loft([o8(.0475, .0545, -.392, .68, 0, -.012), o8(.0475, .0545, -.3835, .68, 0, -.012)], false, false); }
  }

  /* pelvis and torso */
  const T0 = f ? [[1.02, .137, .093, 0], [1.15, .131, .094, 0], [1.29, .156, .107, .01], [1.355, .166, .111, .014], [1.41, .176, .1, .006], [1.452, .158, .088, 0], [1.482, .1, .074, 0], [1.502, .064, .062, 0]]
    : [[1.02, .15, .1, 0], [1.18, .16, .107, .002], [1.33, .183, .114, .008], [1.41, .196, .106, .003], [1.452, .177, .092, 0], [1.482, .112, .078, 0], [1.502, .07, .066, 0]];
  const bwk = a.bw || 1; for (const r of T0) r[1] *= bwk; const T = smR(T0, 2); // twice the rows, splined
  const tr = r => o8(r[1], r[2], r[0], .68, 0, r[3]);
  const front = y => { for (let i = 0; i < T.length - 1; i++) if (y <= T[i + 1][0]) { const t = Math.max(0, (y - T[i][0]) / (T[i + 1][0] - T[i][0])); return T[i][2] + T[i][3] + (T[i + 1][2] + T[i + 1][3] - T[i][2] - T[i][3]) * t; } return T[T.length - 1][2]; };
  const halfW = y => { for (let i = 0; i < T.length - 1; i++) if (y <= T[i + 1][0]) { const t = Math.max(0, (y - T[i][0]) / (T[i + 1][0] - T[i][0])); return T[i][1] + (T[i + 1][1] - T[i][1]) * t; } return T[T.length - 1][1]; };
  on('body').color(swim ? sw : pants).loft([o8(.11, .085, .84), o8(f ? .162 : .158, .102, .9), o8(f ? .15 : .152, .1, .99)]);
  mb.color(swim ? mul(sw, f ? 1 : .8) : a.belt || '#1d1e22').loft([o8((f ? .139 : .152) * bwk + .003, .102, .985), o8((f ? .139 : .152) * bwk + .003, .102, 1.022)], false, false);
  if (!swim && (!f || a.buckle)) mb.color(a.buckle || '#b9bcc2').box(.034, .028, .008, 0, 1.003, .104);
  if (dress) mb.color(pants).loft([o8(.15, .1, .92), o8(.164, .114, .7), o8(.178, .126, .45), o8(.184, .13, .4)], false, true); // the skirt falls from the hips; the legs inside it carry it on to the hem
  if (wear === 'plaid') { // checked shirt: finer loft with a three-tone check
    const rows = []; for (let i = 0; i < T.length - 1; i++) { const A = sub(tr(T[i])), B = sub(tr(T[i + 1])), n = Math.max(1, Math.round((T[i + 1][0] - T[i][0]) / .045)); for (let k = 0; k < n; k++) rows.push(lerpRing(A, B, k / n)); if (i === T.length - 2) rows.push(B); }
    const c2 = mul(top, .55), c1 = mix(top, c2, .5); mb.loft(rows, false, true, (i, j) => (i % 2 && j % 2) ? c2 : (i % 2 || j % 2) ? c1 : top);
  } else { const hem = wear === 'hoodie' || wear === 'sweater' ? mul(top, .82) : top, body = swim ? (f ? sw : skin) : wear === 'blazer' || wear === 'cardigan' ? jacket : top; mb.color(body).loft(T.map(tr), false, true, dress || (swim && f) ? T.map(r => r[0] > 1.36 ? skin : body) : T.map((r, i) => i < 2 && hem !== top ? hem : body)); }
  mb.color(mul(skin, .93)).loft([o8(.047, .05, 1.47, .7), o8(.044, .047, 1.575, .7)], false, false);
  const Z = (y, e = .003) => front(y) + e;
  if (swim && f) for (const s of [-1, 1]) mb.color(sw).bar([s * .072, 1.37, Z(1.37, .006)], [s * .118, 1.462, .02], .008, .008).bar([s * .118, 1.462, -.02], [s * .085, 1.37, -front(1.37) + .01], .008, .008); // swimsuit straps
  if (dress) { const g = a.gold || '#d4af37';     for (const s of [-1, 1]) { mb.color(g).bar([s * .072, 1.37, Z(1.37, .006)], [s * .118, 1.462, .02], .006, .006).bar([s * .118, 1.462, -.02], [s * .085, 1.37, -front(1.37) + .01], .006, .006); }
    mb.color(g).bar([-.05, 1.47, Z(1.47, .01)], [0, 1.405, Z(1.405, .012)], .003, .003).bar([0, 1.405, Z(1.405, .012)], [.05, 1.47, Z(1.47, .01)], .003, .003).color(a.diamonds ? GEM : g).ico(a.diamonds ? .008 : .006, 0, 1.4, Z(1.4, .014), 1, 1, 1, 0); }
  // a shirt collar: a band round the neck, open at the throat, and two wings that fold down and lie on the chest (k: how far they spread)
  const surfT = (x, y) => { const w = halfW(y), d = front(y), ax = Math.abs(x), a0 = w * .68; return ax <= a0 ? d : ax >= w ? d * .68 : d - (ax - a0) / (w - a0) * d * .32; };
  const collar = (c, k = 1, lift = .008) => { mb.color(c); const n = 10, P = (i, y, rx, rz) => { const t = .62 + i / n * (Math.PI * 2 - 1.24); return [Math.sin(t) * rx, y, Math.cos(t) * rz]; };
    for (let i = 0; i < n; i++) mb.quad(P(i, 1.484, .053, .057), P(i + 1, 1.484, .053, .057), P(i + 1, 1.517, .05, .054), P(i, 1.517, .05, .054), [0, 1.5, 0]);
    for (const s of [-1, 1]) { const A = [s * .043, 1.517, .033], B = [s * .012, 1.512, .058], C = [s * .058 * k, 1.452 - .014 * (k - 1), Z(1.45, .013)], D = [s * .088 * k, 1.489, .068], N = 3, G = [], lp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
      for (let i = 0; i <= N; i++) { G.push([]); for (let j2 = 0; j2 <= N; j2++) { const q = lp(lp(A, B, j2 / N), lp(D, C, j2 / N), i / N); if (q[1] < 1.505) q[2] = Math.max(q[2], surfT(q[0], q[1]) + lift); G[i].push(q); } } // the wing follows the chest
      const dn = q => [q[0], q[1], q[2] - .006];
      for (let i = 0; i < N; i++) for (let j2 = 0; j2 < N; j2++) mb.quad(G[i][j2], G[i][j2 + 1], G[i + 1][j2 + 1], G[i + 1][j2], [0, 1.47, -.05]);
      for (let i = 0; i < N; i++) mb.quad(G[i][N], G[i + 1][N], dn(G[i + 1][N]), dn(G[i][N]), [s * .3, 1.48, .06]);
      for (let j2 = 0; j2 < N; j2++) mb.quad(G[N][j2], G[N][j2 + 1], dn(G[N][j2 + 1]), dn(G[N][j2]), [0, 1.7, .06]); } };
  if (wear === 'shirt' || wear === 'plaid' || wear === 'uniform') {
    collar(wear === 'plaid' ? mul(top, .7) : top);
    mb.color(skin).tri([-.03, 1.492, Z(1.49, .001)], [.03, 1.492, Z(1.49, .001)], [0, 1.43, Z(1.43, .002)], [0, 1.4, 0]); // open collar
    mb.color(wear === 'plaid' ? mul(top, .5) : mul(top, .9)).box(.016, .37, .004, 0, 1.235, Z(1.235, .001), -.03, 0, 0);
    for (let k = 0; k < 4; k++) mb.color(wear === 'uniform' ? '#d8c27a' : mul(top, .62)).box(.009, .009, .004, 0, 1.39 - k * .095, Z(1.39 - k * .095, .004));
  }
  if (wear === 'shirt' && !f) mb.color(mul(top, .93)).box(.052, .056, .004, .085, 1.335, Z(1.335, .001));
  if (wear === 'uniform') {
    for (const s of [-1, 1]) { mb.color(mul(top, .9)).box(.06, .062, .006, s * .085, 1.33, Z(1.33, .002)).color(mul(top, .78)).box(.064, .02, .008, s * .085, 1.358, Z(1.358, .003)); mb.color('#23252b').box(.1, .014, .06, s * (SX - .035), 1.452, 0, 0, 0, s * -.12); }
    mb.color('#d4af37').box(.03, .036, .006, -.085, 1.395, Z(1.395, .004), 0, 0, .78).box(.03, .036, .006, -.085, 1.395, Z(1.395, .0045));
    mb.color('#f4f4f4').box(.05, .014, .005, .085, 1.39, Z(1.39, .004));
    if (a.tie) { mb.color(a.tie).box(.03, .03, .012, 0, 1.462, Z(1.462, .004)); mb.quad([-.016, 1.45, Z(1.45, .006)], [.016, 1.45, Z(1.45, .006)], [.024, 1.15, Z(1.15, .008)], [-.024, 1.15, Z(1.15, .008)], [0, 1.3, 0]).tri([-.024, 1.15, Z(1.15, .008)], [.024, 1.15, Z(1.15, .008)], [0, 1.11, Z(1.11, .008)], [0, 1.3, 0]); }
    mb.color('#1b1c20').loft([o8(.156 * bwk, .106, .975), o8(.156 * bwk, .106, 1.03)], false, false); mb.color('#c9a646').box(.04, .034, .008, 0, 1.003, .108);
    mb.color('#17181b').box(.05, .09, .04, .13, .965, .075).box(.04, .06, .035, -.12, .975, .08).color('#2a2c31').box(.035, .1, .03, .168 * bwk, .96, -.01);
    mb.color('#17181b').box(.034, .07, .03, -.11, 1.43, .075).color('#3a3d44').box(.008, .04, .008, -.122, 1.475, .075); // shoulder radio
  }
  if (wear === 'blazer') {
    const sh = a.inner || '#ffffff', lap = mul(jacket, a.open ? .72 : .88), ow = a.open ? 1.4 : 1; // a.open: a wide white shirt front between strong lapels
    mb.color(sh).quad([-.062 * ow, 1.487, Z(1.487, .001)], [.062 * ow, 1.487, Z(1.487, .001)], [.03 * ow, 1.17, Z(1.17, .003)], [-.03 * ow, 1.17, Z(1.17, .003)], [0, 1.3, 0]);
    if (a.open) { mb.color(sh); for (let y = 1.17; y < 1.484; y += .026) { const y2 = Math.min(1.487, y + .026), w1 = (.03 + .032 * (y - 1.17) / .317) * ow, w2 = (.03 + .032 * (y2 - 1.17) / .317) * ow; mb.quad([-w1, y, Z(y, .005)], [w1, y, Z(y, .005)], [w2, y2, Z(y2, .005)], [-w2, y2, Z(y2, .005)], [0, 1.3, 0]); } } // the white shirt front in strips that follow the chest, so the jacket never covers it
    for (const y of [1.4, 1.33, 1.26, 1.2]) mb.color(mul(sh, .78)).box(.009, .009, .003, 0, y, Z(y, a.open ? .0068 : .004)); // shirt buttons under the open jacket
    collar(sh, a.open ? 1.28 : 1, a.open ? .013 : .01); // collar points spread over the lapels when the jacket is open
    for (const s of [-1, 1]) {
      if (a.open) for (let y = 1.17; y < 1.49; y += .026) { const y2 = Math.min(1.492, y + .026), t1 = (y - 1.17) / .322, t2 = (y2 - 1.17) / .322, i1 = (.03 + .04 * t1) * ow, i2 = (.03 + .04 * t2) * ow, o1 = i1 + .025 + .045 * Math.sin(Math.min(1, t1 * 1.2) * Math.PI * .9), o2 = i2 + .025 + .045 * Math.sin(Math.min(1, t2 * 1.2) * Math.PI * .9); mb.color(lap).quad([s * i1, y, Z(y, .008)], [s * o1, y, Z(y, .008)], [s * o2, y2, Z(y2, .008)], [s * i2, y2, Z(y2, .008)], [0, 1.3, 0]); } else mb.color(lap).quad([s * .07, 1.492, Z(1.49, .006)], [s * .118, 1.42, Z(1.42, .007)], [s * .066, 1.27, Z(1.27, .008)], [s * .03, 1.17, Z(1.17, .007)], [0, 1.3, 0]);
      }
    if (a.tie) { mb.color(a.tie).box(.03, .028, .012, 0, 1.462, Z(1.462, .004)); mb.quad([-.015, 1.45, Z(1.45, .005)], [.015, 1.45, Z(1.45, .005)], [.022, 1.2, Z(1.2, .006)], [-.022, 1.2, Z(1.2, .006)], [0, 1.3, 0]); }
    else mb.color(skin).tri([-.028 * ow, 1.49, Z(1.49, .002)], [.028 * ow, 1.49, Z(1.49, .002)], [0, a.open ? 1.4 : 1.425, Z(1.425, .004)], [0, 1.4, 0]);
    mb.color(mul(jacket, .7)).box(.006, .17, .004, 0, 1.105, Z(1.105, .002));
    for (const y of [1.15, 1.08]) mb.color(mul(jacket, .55)).box(.012, .012, .005, .014, y, Z(y, .004));
    mb.color(a.square || '#ffffff').box(.04, .014, .005, .09, 1.345, Z(1.345, .004)); mb.color(lap).box(.05, .006, .004, .09, 1.335, Z(1.335, .003));
    mb.color(jacket).loft([o8(.168 * bwk, .114, .925), o8(.158 * bwk, .108, 1.03)], false, false); // jacket skirt over the belt
    for (const s of [-1, 1]) mb.color(lap).box(.055, .008, .004, s * .095, 1.09, Z(1.09, .003));
  }
  if (wear === 'cardigan') {
    const inn = a.inner || '#f4f1de', ed = mul(jacket, .8);
    mb.color(inn).quad([-.05, 1.49, Z(1.49, .001)], [.05, 1.49, Z(1.49, .001)], [.04, 1.03, Z(1.03, .003)], [-.04, 1.03, Z(1.03, .003)], [0, 1.25, 0]);
    mb.color(skin).tri([-.03, 1.492, Z(1.49, .002)], [.03, 1.492, Z(1.49, .002)], [0, 1.415, Z(1.415, .004)], [0, 1.4, 0]);
    for (const s of [-1, 1]) mb.color(ed).quad([s * .05, 1.49, Z(1.49, .005)], [s * .068, 1.49, Z(1.49, .005)], [s * .056, 1.03, Z(1.03, .006)], [s * .04, 1.03, Z(1.03, .006)], [0, 1.25, 0]);
    for (let k = 0; k < 3; k++) mb.color('#e3d3b0').box(.012, .012, .005, .05, 1.3 - k * .1, Z(1.3 - k * .1, .008));
    mb.color(jacket).loft([o8((f ? .152 : .164) * bwk, .11, .93), o8((f ? .144 : .156) * bwk, .106, 1.03)], false, false);
  }
  if (wear === 'hoodie') {
    mb.color(mul(top, .9)).loft([hring(1.455, .115, .0, -.13, .02), hring(1.52, .1, -.02, -.145, -.01), hring(1.575, .06, -.05, -.12, -.05)], false, true);
    mb.color(mul(top, .8)).box(.2, .085, .008, 0, 1.105, Z(1.105, .002));
    for (const s of [-1, 1]) { mb.color('#f2f2f2').box(.008, .12, .006, s * .034, 1.385, Z(1.385, .004), 0, 0, s * .05); mb.color('#c9c9c9').box(.011, .016, .008, s * .037, 1.322, Z(1.322, .004)); }
    mb.color(mul(top, .82)).loft([o8(.07, .066, 1.468), o8(.062, .058, 1.5)], false, false);
  }
  if (wear === 'tee' || wear === 'sweater') {
    mb.color(mul(top, wear === 'tee' ? .85 : .8)).loft([o8(.072, .066, 1.476), o8(.058, .056, 1.502)], false, false);
    if (a.print) mb.color(a.print).box(.075, .05, .004, 0, 1.33, Z(1.33, .002));
    if (wear === 'sweater' && a.inner) collar(a.inner);
  }
  if (a.badge !== false && !a.guard && !a.dir && !swim) { // lanyard and badge
    const yb = 1.2, zb = Z(yb, .012); for (const s of [-1, 1]) mb.color(a.lanyard || '#1b1b1b').bar([s * .045, 1.482, Z(1.482, .01)], [0, yb + .04, zb], .009, .004);
    mb.color('#fafafa').box(.046, .062, .005, 0, yb, zb).color(a.color).box(.046, .015, .006, 0, yb + .023, zb).color('#b9bec6').box(.018, .022, .006, -.009, yb - .008, zb);
  }
  if (a.scarf && !swim) mb.color(a.scarf).loft([o8(.06, .062, 1.468), o8(.066, .07, 1.5), o8(.056, .06, 1.53)], false, false).box(.04, .12, .02, .03, 1.42, Z(1.42, .01), 0, 0, -.1);

  /* arms and hands */
  const short = wear === 'tee' || a.sleeve === 'short' || dress || swim, rolled = a.sleeve === 'rolled';
  for (const s of ['l', 'r']) {
    on('s' + s); mb.bl = below(IDX['e' + s], -.17, -.27);
    const dome = [o8(.022, .026, .043), o8(.04, .046, .031), o8(.051, .057, .008)]; // a rounded shoulder that carries on the line from the neck (no step up at the arm)
    if (short && (swim || dress)) mb.color(skin).loft([...dome, o8(.049, .054, -.05), o8(.045, .05, -.14), o8(.0415, .0455, -.2), o8(.04, .044, -.27)], true, false); // a bare arm in one piece
    else if (short) { mb.color(armc).loft([...dome, o8(.05, .055, -.1), o8(.051, .056, -.125)], true, false); mb.color(skin).loft([o8(.043, .047, -.12), o8(.0415, .0455, -.2), o8(.04, .044, -.27)], false, false); }
    else mb.color(armc).loft([...dome, o8(.05, .056, -.05), o8(.047, .052, -.14), o8(.0445, .049, -.215), o8(.043, .047, -.27)], true, false);
    on('e' + s); mb.bl = above(IDX['s' + s], -.1);
    if (short) mb.color(skin).loft([o8(.04, .044, 0), o8(.039, .043, -.055), o8(.036, .04, -.14), o8(.033, .037, -.24)], false, false);
    else if (rolled) { mb.color(armc).loft([o8(.043, .047, 0), o8(.0435, .0475, -.04), o8(.044, .048, -.075)], false, false).color(mul(armc, .86)).loft([o8(.046, .05, -.06), o8(.046, .05, -.09)], false, true); mb.color(skin).loft([o8(.037, .041, -.085), o8(.033, .037, -.24)], false, false); }
    else { mb.color(armc).loft([o8(.043, .047, 0), o8(.0415, .0455, -.055), o8(.036, .04, -.222)], false, true); mb.color(a.cuff || (wear === 'blazer' ? (a.inner || '#ffffff') : mul(armc, .84))).loft([o8(.037, .041, -.214), o8(.035, .039, -.242)], false, true); }
    const sx = s === 'l' ? -1 : 1;
    if (a.bracelet && (s === 'r' || a.bracelets2)) mb.color(a.bracelet).loft([o8(.037, .041, -.205), o8(.037, .041, -.214)], false, false).loft([o8(.036, .04, -.222), o8(.036, .04, -.228)], false, false);
    if (a.tennis && s === 'l') { mb.color('#eef2f7').loft([o8(.037, .041, -.209), o8(.037, .041, -.217)], false, false); for (let q = 0; q < 8; q++) { const t = q / 8 * Math.PI * 2; mb.color(GEM).ico(.0048, Math.sin(t) * .039, -.213, Math.cos(t) * .043, 1, 1, 1, 0); } } // a tennis bracelet of small diamonds
    if (a.watch && s === 'l') { const wt = a.watch; mb.color(wt.band).loft([o8(.04, .044, -.192), o8(.04, .044, -.224)], false, false); mb.color(wt.case).box(.02, .05, .05, -.047, -.208, 0).color(wt.bezel || wt.case).box(.006, .046, .046, -.058, -.208, 0).color(wt.face).box(.004, .034, .034, -.0615, -.208, 0).color('#e8e8e8').box(.003, .014, .002, -.064, -.202, 0).box(.003, .002, .012, -.064, -.208, .005); } // a chunky watch: steel bracelet, gold bezel, dark dial
    if (a.rings) for (const [y, z, big] of (s === 'r' ? [[-.318, .012, 1], [-.322, -.008, 0]] : [[-.316, .014, 1], [-.326, -.004, 0], [-.33, -.02, 0]])) { mb.color(a.bracelet || '#d4af37').box(.006, .008, .014, sx * .024, y, z); mb.color(GEM).ico(big ? .0075 : .0052, sx * .029, y + .002, z, 1, 1, 1, 0); } // rings with diamonds
    // a hand: the palm, four fingers that curl a little towards the body, the thumb in front
    { const pm = -sx, ring = (cx, cy, cz, r) => { const o = []; for (let i = 0; i < 7; i++) { const t = i / 7 * Math.PI * 2; o.push([cx + Math.cos(t) * r * .86, cy, cz + Math.sin(t) * r]); } return o; };
      mb.color(skin).loft([o8(.02, .033, -.236, .6), o8(.022, .04, -.262, .6), o8(.021, .042, -.292, .6), o8(.017, .039, -.311, .55)]);
      [[.0275, .05, .0083], [.0095, .058, .0086], [-.0085, .053, .0082], [-.025, .041, .0072]].forEach(([fz, L, r]) => mb.loft([ring(0, -.303, fz, r), ring(pm * .004, -.303 - L * .5, fz, r * .95), ring(pm * .013, -.303 - L * .86, fz, r * .86), ring(pm * .019, -.303 - L, fz, r * .45)], false, true));
      mb.loft([ring(pm * .004, -.258, .032, .0125), ring(pm * .008, -.286, .05, .0108), ring(pm * .013, -.311, .061, .0088), ring(pm * .016, -.325, .064, .004)], true, true); }
  }
  on('cup'); mb.color(a.cupc || '#f7f5ef').loft([o8(.03, .03, -.05, .72), o8(.037, .037, .05, .72)]).color('#3b2a20').loft([o8(.031, .031, .046, .72), o8(.031, .031, .052, .72)]).color(a.color).loft([o8(.0345, .0345, -.02, .72), o8(.036, .036, .02, .72)], false, false);
  on('phone'); mb.color('#111317').box(.066, .135, .01, 0, 0, 0).color('#6fb1ff').box(.056, .118, .004, 0, 0, .006);

  /* head */
  const jw = a.jaw || (f ? .9 : 1.03), e0 = a.cheek || 1;
  const HR = [[0, .042 * jw, .072, -.03], [.03, .075 * jw, .09, -.062], [.075, .09 * e0, .097, -.088], [.125, .097, .095, -.102], [.175, .096, .09, -.104], [.215, .085, .072, -.096], [.243, .055, .04, -.065]];
  // a round head: extra rows splined between the profile rows and every ring splined twice (forty points round),
  // shaded in the vertex colours by place on the face (under the jaw, cheeks, eye sockets, forehead, stubble)
  const HRs = []; for (let i = 0; i < HR.length - 1; i++) { const A = HR[Math.max(0, i - 1)], B = HR[i], C = HR[i + 1], D = HR[Math.min(HR.length - 1, i + 2)]; for (let k = 0; k < 4; k++) { const t = k / 4; HRs.push(B.map((_, q) => q === 0 ? B[0] + (C[0] - B[0]) * t : cr(A[q], B[q], C[q], D[q], t))); } } HRs.push(HR[HR.length - 1]);
  const HH = HRs.map(r => smU(smU(hring(...r))));
  // the face is modelled on that egg: a brow ridge, eye sockets, cheekbones, the mound of the mouth, a chin, hollow temples
  { const bump = (x, y, cx, cy, rx, ry) => Math.exp(-(((Math.abs(x) - cx) / rx) ** 2) - (((y - cy) / ry) ** 2)), sc = a.sculpt ?? 1;
    for (const ring of HH) for (const p of ring) { if (p[2] < -.005) continue; const x = p[0], y = p[1], kk = sstep(-.005, .03, p[2]) * sc;
      const d = (f ? .002 : .0042) * bump(x, y, .03, .161, .042, .011) - (f ? .0046 : .0056) * bump(x, y, .041, .132, .021, .0135) + (f ? .0036 : .0028) * bump(x, y, .061, .103, .024, .02)
        - (f ? .0008 : .0026) * bump(x, y, .064, .058, .02, .022) + .0032 * bump(x, y, 0, .056, .03, .02) + (f ? .0028 : .0048) * bump(x, y, 0, .015, .027, .016) - .002 * bump(x, y, .087, .165, .014, .03);
      const L = Math.hypot(x, p[2] + .01) || 1; p[0] += x / L * d * kk; p[2] += (p[2] + .01) / L * d * kk; } }
  // depth of the face at x, y: features sit on the skin wherever the head curves
  const ringZ = (r, x) => { const n = r.length; x = Math.abs(x); for (let j = 0; j < n / 4 + 2; j++) { const p = r[j], q = r[j + 1]; if (x >= p[0] && x <= q[0] && q[0] > p[0]) return p[2] + (q[2] - p[2]) * (x - p[0]) / (q[0] - p[0]); } return r[0][2]; };
  const surf = (x, y) => { let i = 0; while (i < HH.length - 2 && HH[i + 1][0][1] < y) i++; const y0 = HH[i][0][1], y1 = HH[i + 1][0][1], t = Math.max(0, Math.min(1, (y - y0) / (y1 - y0 || 1))); return ringZ(HH[i], x) * (1 - t) + ringZ(HH[i + 1], x) * t; };
  const lumK = (() => { const k = new THREE.Color(skin); return Math.min(1, (k.r + k.g + k.b) / 1.5); })();
  const stub = a.beard === 'stubble' ? mix(skin, hair, (a.stub || .42) + .12) : null, blush = f ? '#e2646a' : '#cf6a52';
  on('hd').color(skin); mb.vcol = p => { const x = Math.abs(p[0]), y = p[1], z = p[2];
    let c = skin;
    if (y < .03) c = mul0(c, .84 + .16 * sstep(.0, .03, y));
    if (z > .0) {
      const ck = Math.hypot((x - .058) / .034, (y - .084) / .026); if (ck < 1 && a.beard !== 'full') c = mix0(c, blush, (1 - ck) * (f ? .3 : .19) * lumK);
      const so = Math.hypot((x - .04) / .03, (y - .134) / .02); if (so < 1 && z > .05) c = mul0(c, 1 - .17 * (1 - so));
      const fh = Math.hypot(x / .06, (y - .19) / .03); if (fh < 1 && z > .04) c = mix0(c, '#ffffff', .05 * (1 - fh));
      const tp = sstep(.07, .1, x) * sstep(.02, -.02, z - .03); if (tp > 0) c = mul0(c, 1 - .05 * tp);
    }
    if (stub && z > -.03) { const t = Math.max(sstep(.108, .06, y) * .95, x > .06 ? sstep(.145, .095, y) * sstep(.06, .088, x) * .9 : 0) * (1 - .3 * sstep(.03, .0, x) * sstep(.036, .05, y) * sstep(.064, .05, y)) * sstep(-.03, .01, z); if (t > 0) c = mix0(c, stub, t); }
    return c; };
  mb.loft(HH, true, true); mb.vcol = null;
  const hs = a.hs || 'short', bald = hs === 'bald';
  // ears: a soft shell with a darker hollow
  for (const s of [-1, 1]) mb.color(mul(skin, .95)).ico(1, s * .1005, .124, -.012, .0095, .028, .0175, 1).color(mul(skin, .7)).ico(1, s * .1075, .127, -.008, .004, .016, .009, 1).color(mul(skin, .97)).ico(1, s * .101, .101, -.008, .008, .011, .011, 1);
  // nose: a bridge that widens into a rounded tip with wings, darker underneath
  { const ns = a.nose || 1, S = [[.157, .009, .0005], [.14, .0092, .007], [.12, .0105, .0145 * ns], [.102, .014, .023 * ns], [.091, .0182 * ns, .0285 * ns], [.084, .0168 * ns, .021 * ns], [.079, .0115, .006]];
    const sec = S.map(([y, w, p]) => { const zb = surf(0, y) - .003; const e = surf(w, y) - .004; return [[-w, y, e], [-w * .8, y, zb + p * .5], [-w * .42, y, zb + p * .9], [0, y, zb + p + .001], [w * .42, y, zb + p * .9], [w * .8, y, zb + p * .5], [w, y, e]]; });
    const N = smV(sec, 3); mb.color(skin).loft(N, true, true, (i, j) => { const y = (N[i][0][1] + N[i + 1][0][1]) / 2; return y < .088 ? mul(skin, .8) : j === 0 || j === 5 ? mul(skin, .94) : j === 6 ? skin : j === 2 || j === 3 ? mix(skin, '#ffffff', .05) : skin; });
    for (const s of [-1, 1]) mb.color(mul(skin, .56)).ico(1, s * .0076 * ns, .0832, surf(0, .0832) + .0128 * ns, .0034, .0017, .0042, 0); }
  // brows: three tapering pieces along an arch
  { const bh = a.browH || (f ? .0072 : .0112), bt = a.browTilt ?? -.1;
    // one band that follows the brow ridge: full at the nose side, a fine point at the temple, just off the skin
    const NB = 7, bp = k => { const u = k / NB, x = .0165 + u * .052; return [x, .1582 + .0034 * Math.sin(Math.PI * Math.pow(u, .8)) + (bt - .03) * (x - .0425), bh * (f ? .39 : .3) * (1 - .8 * u) * (u < .12 ? .7 + 2.5 * u : 1)]; };
    mb.color(brow); for (const s of [-1, 1]) for (let k = 0; k < NB; k++) { const A = bp(k), B = bp(k + 1), Q = (q, sg) => [s * q[0], q[1] + sg * q[2], surf(q[0], q[1] + sg * q[2]) + .0022];
      mb.quad(Q(A, -1), Q(B, -1), Q(B, 1), Q(A, 1), [s * A[0], A[1], -1]); } }
  const bd = a.beard, bE = bd === 'full' ? .012 : 0, mz = surf(0, .05) - .0005 + (bE ? bE + .0035 : 0);
  if (bE) { const bc = bd === 'stubble' ? mix(skin, hair, a.stub || .42) : hair, lo = bd === 'full' ? -.028 : -.005;
    mb.color(bc).loft(smV([hring(lo, (bd === 'full' ? .05 : .043) * jw + bE, .07 + bE, -.02, .03), hring(.03, .075 * jw + bE, .09 + bE, -.03, .042), hring(.068, .0895 * e0 + bE, .0965 + bE, -.03, .045), hring(.087, .0925 + bE, .055, -.03, .04), hring(.128, .0972 + bE * .6, -.02, -.03, .006)].map(smU), 2)); }
  if (bd === 'moustache' || bd === 'full' || a.tache) { const mc = a.tache || hair; mb.color(mc).ico(1, 0, .0715, mz + .004, .034, .0095, .008, 1).ico(1, -.034, .064, mz, .014, .0085, .007, 0).ico(1, .034, .064, mz, .014, .0085, .007, 0); }
  if (bd === 'goatee') mb.color(hair).loft([o8(.03, .014, -.012, .6, 0, .07), o8(.04, .016, .035, .6, 0, .087)]).box(.05, .014, .014, 0, .072, .099);
  // mouth: a fuller lower lip under a darker upper lip, a fine line between them that turns up at the corners
  { const lw = f ? .0225 : .0245; mb.color(mul(lip, .9)).ico(1, 0, .0548, mz - .001, lw, f ? .0052 : .0038, .0062, 1);
    mb.color(f ? mix(lip, '#ffffff', .1) : lip).ico(1, 0, .0472, mz - .001, lw * .84, f ? .0066 : .005, .0072, 1);
    mb.color(mul(lip, .42)).box(lw * 1.7, .0016, .004, 0, .0513, mz + .0042); for (const s of [-1, 1]) mb.box(.009, .0016, .004, s * lw * .98, .0528, mz + .002, 0, s * .5, s * .45); }
  // eyes on their own bone (they blink): an almond white, a ringed iris, pupil and catchlight, a lash line above
  on('eyes');
  { const fan = (s, cx, cy, cz, rx, ry, n, sh) => { const c = [s * EX + s * cx, cy, cz - cx * .14], P = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; let px = Math.cos(t) * rx, py = Math.sin(t) * ry; if (sh) [px, py] = sh(px, py, t); P.push([s * EX + s * (cx + px), cy + py, cz - (cx + px) * .14]); } for (let i = 0; i < n; i++) mb.tri(c, P[i], P[(i + 1) % n], [c[0], c[1], c[2] - 1]); };
    const alm = (px, py, t) => [px, (py > 0 ? 1.12 : .9) * py * (1 - .42 * Math.cos(t) ** 2) + px * .06];
    const irc = iris, lidc = a.lid || '#2a1b14', z0 = surf(EX, EY) - .089 + .0042, LID = a.lidK ?? (f ? .6 : .56), seg = 8;
    // the edge of the upper lid: the upper outline of the eye, lowered, so it lies over the top of the iris (a calm look instead of a stare)
    const top = k => { const t = Math.PI * (k / seg); return alm(Math.cos(t) * .0185, Math.sin(t) * .0108, t); }, edge = k => { const q = top(k), tl = q[0] * .06; return [q[0], tl + (q[1] - tl) * LID - .0006 * Math.sin(Math.PI * (k / seg))]; };
    for (const s of [-1, 1]) {
      mb.color(mul(skin, .8)); fan(s, 0, 0, z0 - .001, .0192, .0122, 14, alm);
      mb.color(EYEW); fan(s, 0, 0, z0, .0168, .0102, 14, alm);
      mb.color(mul(irc, .5)); fan(s, -.0008, .0006, z0 + .001, .0093, .0093, 14);
      mb.color(irc); fan(s, -.0008, .0006, z0 + .002, .0077, .0077, 14);
      mb.color(mix(irc, '#ffffff', .22)); fan(s, -.0008, -.0018, z0 + .0025, .005, .0034, 8);
      mb.color(PUPIL); fan(s, -.0008, .0006, z0 + .003, .0036, .0036, 10);
      mb.color(GLINT); fan(s, .002 * s, .003, z0 + .004, .0017, .0017, 6);
      const zz = (x, e) => z0 + e - x * .14, X = q => s * (EX + q[0]);
      // the lid itself: skin over the top of the eye
      mb.color(mul(skin, .9)); for (let i = 0; i < seg; i++) { const A = top(i), B = top(i + 1), C = edge(i + 1), D = edge(i);
        mb.quad([X(D), D[1], zz(D[0], .0046)], [X(C), C[1], zz(C[0], .0046)], [X(B), B[1] + .0012, zz(B[0], .0036)], [X(A), A[1] + .0012, zz(A[0], .0036)], [s * EX, 0, -1]); }
      // lash line along that edge, thicker and winged for the women
      mb.color(lidc); const th = f ? .0027 : .0015, tk = k => th * (.5 + .5 * Math.sin(Math.PI * k / seg)); for (let i = 0; i < seg; i++) { const A = edge(i), B = edge(i + 1);
        mb.quad([X(A), A[1] - tk(i) * .7, zz(A[0], .0052)], [X(B), B[1] - tk(i + 1) * .7, zz(B[0], .0052)], [X(B), B[1] + tk(i + 1) * .3, zz(B[0], .0052)], [X(A), A[1] + tk(i) * .3, zz(A[0], .0052)], [s * EX, 0, -1]); }
      // the fold above the lid, proud of the eye, so the eye lies in the face instead of on it
      mb.color(mul(skin, .88)); for (let i = 0; i < seg; i++) { const A = top(i), B = top(i + 1), up = k2 => .0052 * (.35 + .65 * Math.sin(Math.PI * k2 / seg));
        mb.quad([X(A), A[1] + .0012, zz(A[0], .0036)], [X(B), B[1] + .0012, zz(B[0], .0036)], [s * (EX + B[0] * 1.04), B[1] + .0012 + up(i + 1), zz(B[0], .0036) - .0035], [s * (EX + A[0] * 1.04), A[1] + .0012 + up(i), zz(A[0], .0036) - .0035], [s * EX, 0, -1]); }
      if (f) mb.color(lidc).quad([s * (EX + .0165), .0012, z0 + .001], [s * (EX + .0225), .0062, z0 - .0005], [s * (EX + .0205), .0072, z0 - .0005], [s * (EX + .0155), .004, z0 + .001], [s * EX, 0, -1]);
    } }
  on('hd');

  /* hair */
  const cap = (e = .012, yf = .192, yn = .05, tz = 1) => mb.loft(smV([hring(yn, .09 + e, -.03, -(.092 + e), -.035), hring(.11, .099 + e, 0, -(.104 + e), .012 * tz), hring(.165, .099 + e, .03, -(.106 + e), .05 * tz), hring(yf, .097 + e, .092 + e * .7, -(.106 + e)), hring(.228, .088 + e, .078 + e * .6, -(.1 + e)), hring(.252 + e * .8, .06, .045, -.07)].map(r => smU(smU(r))), 2), false, true, streak(mb.hex));
  const zsec = (z, yb, yt, hw, sx = 0) => [[-hw + sx, yb, z], [hw + sx, yb, z], [hw * 1.06 + sx, (yb + yt) / 2, z], [hw * .66 + sx, yt - (yt - yb) * .06, z], [sx, yt + (yt - yb) * .1, z], [-hw * .66 + sx, yt - (yt - yb) * .06, z], [-hw * 1.06 + sx, (yb + yt) / 2, z]]; // crowned, not flat on top
  // strands: lighter and darker lines run through the hair, from the crown down and from front to back
  const streak = h0 => { const A = mul(h0, 1.16), B = mul(h0, .84), C = mul(h0, 1.07); return (i, j) => { const q = (j * 7 + ((j / 3) | 0) * 5) % 13; return q === 0 || q === 7 ? A : q === 3 || q === 9 ? B : q === 5 ? C : h0; }; };
  const zl = secs => mb.loft(smV(secs.map(r => smU(smU(r))), 2), true, true, streak(mb.hex));
  mb.color(hair);
  if (hs === 'buzz') { mb.color(mix(hair, skin, .25)); cap(.0035, .198, .06, .8); }
  else if (hs === 'crop') { cap(.007, .2, .055, .55); zl([zsec(.092, .192, .222, .062), zsec(.03, .215, .262, .08), zsec(-.05, .225, .262, .075)]); }
  else if (hs === 'short') { cap(.012); zl([zsec(.098, .186, .232, .075), zsec(.04, .215, .272, .088), zsec(-.05, .23, .272, .08)]); }
  else if (hs === 'quiff') { cap(.01, .19, .055, .8); zl([zsec(.104, .184, .268, .07), zsec(.055, .208, .3, .088), zsec(-.025, .23, .292, .086), zsec(-.092, .215, .252, .064)]);
    mb.color(mul(hair, 1.12)).loft([zsec(.106, .23, .272, .05), zsec(.05, .262, .306, .062), zsec(-.03, .27, .298, .058)], true, true); }
  else if (hs === 'side') { cap(.012); zl([zsec(.1, .182, .25, .078, .012), zsec(.04, .212, .285, .09, .016), zsec(-.05, .23, .275, .082, .008)]); mb.box(.15, .034, .04, .022, .2, .088, 0, 0, -.22); mb.color(mul(hair, .7)).box(.006, .02, .13, -.052, .262, -.005, 0, 0, 0); }
  else if (hs === 'long' || hs === 'bob' || hs === 'wavy') { cap(.015, .19, .09); const L = hs === 'bob' ? [[.18, .113, .012, -.12, .042], [.07, .12, .002, -.126, .04], [.005, .115, -.008, -.12, .024]] : [[.18, .112, .012, -.121, .04], [.06, .114, -.008, -.124, .024], [-.05, .108, -.03, -.119, -.004], [-.15, hs === 'wavy' ? .1 : .09, -.046, -.106, -.03]];
    mb.loft(L.map(r => hring(...r)), false, true); zl([zsec(.1, .186, .238, .07), zsec(.03, .218, .278, .09), zsec(-.06, .228, .276, .084)]);
    if (a.bangs) mb.box(.15, .034, .022, 0, .178, .096, .1, 0, 0); else mb.color(mul(hair, .72)).box(.006, .02, .12, 0, .268, .0, 0, 0, 0); }
  else if (hs === 'longwavy') { cap(.015, .19, .09); const hl = a.hl || mul(hair, 1.25), wv = [.0, .008, -.004, .01, -.002, .012, .004, -.003];
    const L = [[.18, .113, .014, -.122, .042], [.08, .117, -.004, -.127, .03], [-.02, .118, -.02, -.127, .01], [-.11, .121, -.034, -.124, -.012], [-.2, .118, -.045, -.118, -.03], [-.29, .116, -.055, -.112, -.04], [-.38, .11, -.06, -.104, -.045], [-.45, .094, -.062, -.088, -.05]].map((r, i) => { r[1] += wv[i]; return r; });
    mb.loft(smV(L.map(r => smU(smU(hring(...r)))), 2), false, true, (i, j) => (i >> 1) > 2 && ((j >> 1) % 5 === 1 || (j >> 1) % 7 === 4 || ((i >> 1) > 5 && (j >> 2) % 2)) ? hl : hair); mb.color(hair); zl([zsec(.1, .186, .238, .07), zsec(.03, .218, .278, .09), zsec(-.06, .228, .276, .084)]);
    mb.color(mul(hair, .7)).box(.005, .02, .12, 0, .27, .0, 0, 0, 0);
    for (const s of [-1, 1]) mb.color(hair).loft(smV([o8(.015, .024, .1, .62, s * .104, .016), o8(.018, .027, .03, .62, s * .115, .028), o8(.02, .028, -.04, .62, s * .111, .038), o8(.02, .027, -.11, .62, s * .123, .044), o8(.017, .024, -.18, .62, s * .118, .048), o8(.009, .013, -.255, .62, s * .127, .05)].map(smO), 2), true, true, (i, j) => i > 3 && j % 4 < 2 ? hl : hair); } // a lock in a slow wave beside the face
  else if (hs === 'pony') { cap(.012, .19, .07); zl([zsec(.1, .186, .236, .07), zsec(.03, .216, .272, .088), zsec(-.06, .226, .27, .082)]);
    mb.loft([o8(.03, .028, .2, .7, 0, -.118), o8(.042, .036, .13, .7, 0, -.165), o8(.034, .03, .0, .7, 0, -.182), o8(.016, .014, -.1, .7, 0, -.165)]); mb.color(a.tieC || a.color).loft([o8(.034, .03, .192, .7, 0, -.125), o8(.036, .032, .172, .7, 0, -.138)], false, false); }
  else if (hs === 'bun') { cap(.012, .19, .08); zl([zsec(.1, .186, .234, .07), zsec(.03, .216, .27, .088), zsec(-.06, .226, .268, .082)]); mb.ico(.056, 0, a.topbun ? .3 : .215, a.topbun ? -.03 : -.125, 1, .95, 1, 1); }
  else if (hs === 'afro') { cap(.045, .205, .06); mb.ico(.118, 0, .255, -.02, 1.12, .82, 1.05, 1).ico(.085, -.1, .19, -.03, 1, 1, 1.1, 1).ico(.085, .1, .19, -.03, 1, 1, 1.1, 1).ico(.095, 0, .16, -.1, 1.2, 1, 1, 1); }
  else if (hs === 'curly') { cap(.02, .198, .06); let q = 7; const r = () => ((q = (q * 9301 + 49297) % 233280) / 233280);
    for (let k = 0; k < 13; k++) { const t = k / 13 * Math.PI * 2, rr = k < 8 ? .085 : .04; mb.ico(.042 + r() * .012, Math.sin(t) * rr, (k < 8 ? .235 : .278) + r() * .012, Math.cos(t) * rr * .95 - .015, 1, 1, 1, 0); } mb.ico(.05, 0, .285, -.01, 1, .8, 1, 0); }
  if (a.earring) for (const s of [-1, 1]) { mb.color(a.diamonds ? '#ffffff' : a.earring).ico(.007, s * .108, .098, -.004, 1, 1, 1, 0); if (a.diamonds) mb.color(a.earring).ico(.004, s * .108, .084, -.004, 1, 1, 1, 0).color('#ffffff').ico(.0055, s * .108, .072, -.004, 1, 1, 1, 0); } // diamond studs with a small drop
  if (a.sideburn) for (const s of [-1, 1]) mb.color(hair).box(.01, .05, .026, s * .1, .105, .028);

  /* accessories */
  if (a.glasses === 2) { mb.color('#0c0d10'); for (const s of [-1, 1]) mb.box(.052, .035, .008, s * EX, EY, .0975, 0, s * -.14, 0).box(.005, .007, .1, s * .1, EY + .01, .048); mb.box(.02, .007, .008, 0, EY + .008, .1); }
  else if (a.glasses) { mb.color(a.frame || '#1b1b1e'); for (const s of [-1, 1]) { mb.box(.05, .005, .007, s * EX, EY + .0195, .0985, 0, s * -.14, 0).box(.05, .005, .007, s * EX, EY - .0185, .0985, 0, s * -.14, 0).box(.005, .04, .007, s * (EX - .023), EY, .1, 0, 0, 0).box(.005, .04, .007, s * (EX + .024), EY, .096, 0, 0, 0).box(.004, .006, .1, s * .101, EY + .01, .047); } mb.box(.014, .005, .007, 0, EY + .006, .101); }
  if (a.phones && !swim) { mb.color('#1d1e22'); const Rr = .12, cy = .125, n = 7; let prev = null; for (let i = 0; i <= n; i++) { const t = (-82 + 164 * i / n) * Math.PI / 180, p = [Math.sin(t) * Rr, cy + Math.cos(t) * Rr, -.012]; if (prev) mb.bar(prev, p, .012, .03); prev = p; }
    for (const s of [-1, 1]) mb.color('#1d1e22').box(.028, .07, .062, s * .118, .12, -.012).color(a.phones === 2 ? a.color : '#3a3d44').box(.006, .05, .044, s * .134, .12, -.012);
    if (a.mic) { mb.color('#1d1e22').bar([-.118, .095, .02], [-.07, .05, .02], .007, .007); mb.box(.008, .008, .08, -.066, .05, .058, 0, .5, 0).color('#2c2f36').ico(.012, -.045, .05, .094, 1, 1, 1, 0); } }
  if (a.cap && !swim) { const cc = a.cap; mb.color(cc).loft([hring(.186, .106, .104, -.114), hring(.236, .104, .1, -.11), hring(.268, .084, .072, -.09)], false, true).box(.17, .012, .085, 0, .19, .14, .16, 0, 0);
    mb.color(mul(cc, .7)).loft([hring(.186, .1075, .1055, -.1155), hring(.203, .1075, .1055, -.1155)], false, false);
    const sc = [0, .232, .1045], st = []; for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2, rr = i % 2 ? .011 : .026; st.push([Math.sin(t) * rr, .232 + Math.cos(t) * rr, .1045]); } mb.color(a.star || '#e9e9ea'); for (let i = 0; i < 10; i++) mb.tri(sc, st[i], st[(i + 1) % 10], [0, .232, 0]); }
  if (a.xmas === 'hat' && !swim) { mb.color('#f4f4f2').loft([hring(.2, .112, .11, -.12), hring(.236, .11, .106, -.118)], false, true); mb.color('#c1121f').loft([o8(.092, .092, .234, .7, 0, -.008), o8(.062, .062, .31, .7, .01, -.03), o8(.03, .03, .365, .7, .04, -.07), o8(.008, .008, .36, .7, .085, -.1)], false, true); mb.color('#f4f4f2').ico(.028, .092, .35, -.105, 1, 1, 1, 0); }
  if (a.xmas === 'antlers' && !swim) { mb.color('#7a4a2c').loft([hring(.215, .104, .04, -.06, .04), hring(.232, .1, .03, -.05, .03)], false, true); for (const s of [-1, 1]) { mb.bar([s * .06, .24, -.01], [s * .1, .37, -.01], .016, .016).bar([s * .08, .3, -.01], [s * .14, .33, -.01], .013, .013).bar([s * .092, .345, -.01], [s * .05, .395, -.01], .012, .012); } mb.color('#c1121f').ico(.02, 0, .095, .135, 1, 1, 1, 0); }

  /* skeleton */
  const bones = {}; for (const k of ORDER) { const b = new THREE.Bone(); b.name = k; bones[k] = b; }
  for (const k of ORDER) { const p = PARENT[k], o = OFF[k], po = p ? OFF[p] : [0, 0, 0]; bones[k].position.set(o[0] - po[0], o[1] - po[1], o[2] - po[2]); if (p) bones[p].add(bones[k]); }
  if (!MAT) { MAT = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: false, roughness: .78, metalness: 0, envMapIntensity: 1.1 });
    // per vertex (attribute 'fin'): roughness, metalness and what the surface is, all in one draw call.
    // Skin lets light through at its edges, cloth has a weave and a soft fuzz, hair has strands, and whites keep their form in full sun
    MAT.onBeforeCompile = sh => { sh.vertexShader = 'attribute vec3 fin;\nvarying vec3 vFin;\nvarying vec3 vP0;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvFin = fin; vP0 = position;');
      sh.fragmentShader = 'varying vec3 vFin;\nvarying vec3 vP0;\n' + sh.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
float cKind = vFin.z, cSt = 0.;
{ float lum = dot( diffuseColor.rgb, vec3( .2126, .7152, .0722 ) ), knee = cKind > .5 && cKind < 1.5 ? .36 : .3, slope = cKind > .5 && cKind < 1.5 ? .5 : .45; if ( lum > knee && vFin.y < .5 ) diffuseColor.rgb *= ( knee + ( lum - knee ) * slope ) / lum; }
if ( cKind > 1.5 && cKind < 2.5 ) { vec3 hp = vP0 - vec3( 0., 1.66, -.01 ); float ang = atan( hp.x, hp.z ); cSt = sin( ang * 64. + sin( hp.y * 37. ) * 1.7 ) * .55 + sin( ang * 151. + hp.y * 60. ) * .45; diffuseColor.rgb *= 1. + cSt * .14; }
else if ( cKind < .5 ) { vec2 wv = vec2( vP0.x + vP0.z * .5, vP0.y ) * 1250.; float fw = max( fwidth( wv.x ), fwidth( wv.y ) ); diffuseColor.rgb *= 1. + sin( wv.x ) * sin( wv.y ) * .07 * clamp( 1.3 - fw * .55, 0., 1. ); }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( vFin.x - cSt * .1, .04, 1. );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFin.y;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ float fr = 1. - clamp( dot( normal, normalize( vViewPosition ) ), 0., 1. );
  if ( cKind > .5 && cKind < 1.5 ) { float f3 = fr * fr * fr; reflectedLight.directDiffuse *= 1. + f3 * vec3( .75, .22, .12 ); reflectedLight.indirectDiffuse *= vec3( 1.05, 1., .97 ) * ( 1. + f3 * .45 ); }
  else if ( cKind < .5 ) { float f4 = fr * fr * fr * fr; reflectedLight.directDiffuse *= 1. + f4 * .8; reflectedLight.indirectDiffuse *= 1. + f4 * .8; } }`); lit(sh); }; }
  const mesh = new THREE.SkinnedMesh(mb.geo(), MAT); mesh.add(bones.body); mesh.bind(new THREE.Skeleton(ORDER.map(k => bones[k])));
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  bones.cup.scale.setScalar(0); bones.phone.scale.setScalar(0); bones.hd.scale.setScalar(a.head || 1.07);
  return { mesh, bones, tris: mb.b.length / 3 };
}
