// A pair of glasses as a thing of its own: a clear acetate frame, cut from a sheet (round lens, flat on top, a corner at the temple), arms with a wire inside,
// small studs, and tinted lenses you look through. Everything in metres, in the space of the head (the origin is the head bone).
import * as THREE from 'three';
import { lit } from './licht.js';

const ST = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function bouwer() { const P = [], K = [], I = []; return { P, K, I, pt(x, y, z, k = 1) { P.push(x, y, z); K.push(k); return P.length / 3 - 1; },
  lus(r, dicht = true) { for (let i = 0; i + 1 < r.length + (dicht ? 1 : 0); i++) { const a = r[i], b = r[(i + 1) % r.length], n = a.length; for (let j = 0; j < n; j++) { const q = (j + 1) % n; I.push(a[j], b[j], a[q], a[q], b[j], b[q]); } } },
  dop(r, om) { const n = r.length, c = [0, 0, 0]; for (const i of r) for (let k = 0; k < 3; k++) c[k] += P[i * 3 + k] / n; const m = this.pt(...c); for (let j = 0; j < n; j++) om ? I.push(m, r[(j + 1) % n], r[j]) : I.push(m, r[j], r[(j + 1) % n]); },
  klaar() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeVertexNormals(); return g; } }; }
// every part is closed (or nearly): when its volume comes out negative its triangles look inwards, and turn round
function richt(b, van) { const { P, I } = b, c = [0, 0, 0], n = I.length - van; for (let i = van; i < I.length; i++) for (let k = 0; k < 3; k++) c[k] += P[I[i] * 3 + k] / n; let v = 0;
  for (let i = van; i < I.length; i += 3) { const [x, y, z] = [0, 1, 2].map(j => [0, 1, 2].map(k => P[I[i + j] * 3 + k] - c[k])); v += x[0] * (y[1] * z[2] - y[2] * z[1]) - x[1] * (y[0] * z[2] - y[2] * z[0]) + x[2] * (y[0] * z[1] - y[1] * z[0]); }
  if (v < 0) for (let i = van; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } }

export function bril(q, h) { // q: x, y, z of the middle of a lens, arm: the way of the arm over the head, kl: frame, glas: [tint above, tint below, haze], h: the head bone
  const a = q.a || .0240, b = q.b || .0218, dik = .0040, N = 72, cx = q.x, cy = q.y, cz = q.z, buig = x => cz - 2.1 * x * x, M = 2.32, A = bouwer(), G = bouwer(), W = bouwer();
  const lens = t => { const c = Math.cos(t), s = Math.sin(t), f = (Math.abs(c) ** M + Math.abs(s) ** M) ** (-1 / M); return [a * c * f * (1 + .050 * s), b * s * f * (s > 0 ? .95 : 1.05)]; };
  const H = [-h[0], -h[1], -h[2]], put = (B, x, y, z, k) => B.pt(x + H[0], y + H[1], z + H[2], k), hoek = .50; // where the corner sits on the ring
  for (const s of [1, -1]) { const R = [], L = [[], []], i0 = A.I.length;
    for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2, [x, y] = lens(t), [x2, y2] = lens(t + .01), l = Math.hypot(x2 - x, y2 - y), nx = (y2 - y) / l, ny = -(x2 - x) / l; let d = t - hoek; if (d > Math.PI) d -= Math.PI * 2;
      const piek = Math.exp(-((d / (d > 0 ? .34 : .17)) ** 2)) * .0066, br = .0026 + .0012 * Math.max(0, Math.sin(t)) + .0004 * Math.max(0, -Math.cos(t)), ox = nx * br + piek * .93, oy = ny * br + piek * .36, rg = .0007, e = (f, z, k) => { const X = s * (cx + x + ox * f), Y = cy + y + oy * f; return put(A, X, Y, buig(X) + z, k); }, le = Math.hypot(ox, oy), f1 = rg / le, f2 = 1 - f1;
      R.push([e(0, -dik + rg, .80), e(0, -rg, .80), e(f1, 0, 1.06), e(f2, 0, 1.06), e(1, -rg, .74), e(1, -dik + rg, .74), e(f2, -dik, .9), e(f1, -dik, .9)]);
      for (const [j, f] of [[0, 1.012], [1, .55]]) { const X = s * (cx + x * f); L[j].push(put(G, X, cy + y * f, buig(X) - .0019 + (1 - f * f) * .0019, ST(-b, b, y * f))); } }
    A.lus(R); richt(A, i0);
    { const c = put(G, s * cx, cy, buig(cx) + .0001, .5), n = N; for (let i = 0; i < n; i++) { const k = (i + 1) % n, f = (p, u, v) => s > 0 ? G.I.push(p, u, v) : G.I.push(p, v, u); f(L[0][i], L[0][k], L[1][i]); f(L[1][i], L[0][k], L[1][k]); f(L[1][i], L[1][k], c); } }
    // the arm: high and flat at the hinge, slimmer over the ear, a rounded end behind it
    const pad = q.arm.map(p => [s * p[0], p[1], p[2]]), cr = new THREE.CatmullRomCurve3(pad.map(p => new THREE.Vector3(...p)), false, 'centripetal'), n = 30, V = [], i1 = A.I.length, wv = [];
    for (let i = 0; i <= n; i++) { const u = i / n, p = cr.getPointAt(u), T = cr.getTangentAt(u), op = new THREE.Vector3(0, 1, 0).addScaledVector(T, -T.y).normalize(), zij = new THREE.Vector3().crossVectors(op, T).multiplyScalar(-s).normalize(); if (zij.x * s < 0) zij.negate();
      const hg = (.0100 * (1 - ST(0, .42, u)) + .0066 * ST(0, .42, u) + .0010 * ST(.72, .96, u)) * (1 - .55 * ST(.955, 1, u)) / 2, br = (.0036 - .0006 * ST(.1, .6, u)) * (1 - .5 * ST(.955, 1, u)) / 2, r = .0009, O = (y, x, k) => { const v = p.clone().addScaledVector(op, y).addScaledVector(zij, x); return put(A, v.x, v.y, v.z, k); };
      V.push([O(-hg + r, br, 1.05), O(hg - r, br, 1.05), O(hg, br - r, .78), O(hg, -br + r, .78), O(hg - r, -br, .9), O(-hg + r, -br, .9), O(-hg, -br + r, .78), O(-hg, br - r, .78)]); if (i > 1 && i < n - 2) wv.push(p.clone()); }
    A.lus(V, false); A.dop(V[0], true); A.dop(V[n], false); richt(A, i1);
    { const e = [[], []], rr = .00055; for (const p of wv) { const r = []; for (let k = 0; k < 4; k++) r.push(put(W, p.x + Math.cos(k * 1.571) * rr, p.y + Math.sin(k * 1.571) * rr, p.z, 1)); e[0].push(r); } const j0 = W.I.length; W.lus(e[0], false); richt(W, j0); }
    // studs: on the front and on the arm
    { const ruit = (x, y, z, ax) => { const d = .0016, o = [[0, d * 1.25], [d * .8, 0], [0, -d * 1.25], [-d * .8, 0]], r = o.map(([u, v]) => ax ? put(W, x, y + v, z + u, 1.15) : put(W, x + u, y + v, z, 1.15)), m = ax ? put(W, x + s * .0006, y, z, 1.2) : put(W, x, y, z + .0006, 1.2); for (let k = 0; k < 4; k++) { const p = r[k], n2 = r[(k + 1) % 4]; (ax ? s > 0 : true) ? W.I.push(m, n2, p) : W.I.push(m, p, n2); } };
      const X = cx + a + .0062; ruit(s * X, cy + b * .55, buig(X) + .0001, 0); const p = cr.getPointAt(.13); ruit(p.x + s * .0020, p.y, p.z, 1); } }
  { // the bridge: a keyhole
    const R = [], B = cx - a - .0012; for (let i = 0; i <= 16; i++) { const x = -B + 2 * B * i / 16, k = Math.abs(x) / B, op = cy + b * .47 + .0016 * (1 - k * k) + .0012 * ST(.55, 1, k), on = cy + b * .47 - .0036 - .0062 * ST(.35, 1, k) + .0012 * (1 - k * k), e = (y, z, c) => put(A, x, y, buig(x) + z, c), r = .0007; R.push([e(on, -dik + r, .8), e(on, -r, .8), e(on + r, 0, 1.06), e(op - r, 0, 1.06), e(op, -r, .78), e(op, -dik + r, .78), e(op - r, -dik, .9), e(on + r, -dik, .9)]); }
    const i2 = A.I.length; A.lus(R, false); richt(A, i2);
    for (const s of [1, -1]) { const m = new THREE.SphereGeometry(1, 10, 8), pp = m.attributes.position, o = A.P.length / 3; for (let i = 0; i < pp.count; i++) put(A, s * (cx - a - .0002) + pp.getX(i) * .0019, cy - .0015 + pp.getY(i) * .0058, buig(cx - a) - dik - .0006 + pp.getZ(i) * .0034, .95); for (const i of m.index.array) A.I.push(i + o); } }
  const kl = new THREE.Color(q.kl), gr = new THREE.Group(), tint = (m, f) => { m.onBeforeCompile = sh => { sh.vertexShader = 'attribute float tint; varying float vTint;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTint = tint;'); sh.fragmentShader = 'varying float vTint;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + f); if (!m.isMeshBasicMaterial) lit(sh); }; m.customProgramCacheKey = () => 'montuur' + f; return m; };
  const F = new THREE.Mesh(A.klaar(), tint(new THREE.MeshStandardMaterial({ color: kl, roughness: .16, metalness: 0, transparent: true, opacity: q.dek || .80, envMapIntensity: 1.3 }), 'diffuseColor.rgb *= vTint; diffuseColor.a = mix( 1., diffuseColor.a, smoothstep( .7, 1.05, vTint ) );')); F.castShadow = true;
  const S = new THREE.Mesh(W.klaar(), new THREE.MeshStandardMaterial({ color: '#d9c69a', roughness: .28, metalness: .9 }));
  // the lenses: first the tint (what is behind it gets darker and bluer), then the shine and a little haze of the coating
  const g = G.klaar(), T1 = new THREE.Mesh(g, tint(new THREE.MeshBasicMaterial({ color: '#ffffff', blending: THREE.MultiplyBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide }), `diffuseColor.rgb = mix( vec3( ${new THREE.Color(q.glas[1]).toArray().map(v => v.toFixed(4)).join(', ')} ), vec3( ${new THREE.Color(q.glas[0]).toArray().map(v => v.toFixed(4)).join(', ')} ), vTint );`));
  const T2 = new THREE.Mesh(g, tint(new THREE.MeshStandardMaterial({ color: q.glas[2], roughness: .05, metalness: 0, transparent: true, opacity: q.glas[3], depthWrite: false, envMapIntensity: 1.6 }), 'diffuseColor.a *= .65 + .7 * vTint;'));
  T1.renderOrder = 3; T2.renderOrder = 4; F.renderOrder = 5; S.renderOrder = 2; gr.add(S, T1, T2, F); for (const m of gr.children) m.frustumCulled = false; return gr; }
