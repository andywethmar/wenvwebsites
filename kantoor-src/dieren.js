// The animals of the office. One body each, on bones, with a picture of its own; near by a coat of thin shells (vacht.js) stands on it.
// Nothing here is a recorded movement: a pose is a list of numbers (trunk, neck, paws, tail), the legs follow from where the paws stand, and everything glides from one pose into the next.
// No random numbers: times and choices come from hs().
import * as THREE from 'three';
import { Pak, uitpakken, oct } from './mens.js';
import { lit } from './licht.js';
import { vachtStof, schillen, lagen, rand } from './vacht.js';
import { HOUDING, GANG } from './houding.js';

const hs = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, kl = (x, a, b) => Math.min(b, Math.max(a, x)), glad = t => t * t * (3 - 2 * t), PI2 = Math.PI * 2;
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), EU = new THREE.Euler(0, 0, 0, 'YXZ'), stand = (q, x, y = 0, z = 0) => q.setFromEuler(EU.set(x, y, z, 'YXZ'));
// the numbers of a pose. Trunk: place, pitch (nose down is plus), yaw, roll; back in two halves; neck; head (pitch in the world); paws (place, turn, how far out the knee points);
// tail in four pieces; ears; jaw, tongue, eyes
const DELEN = ['x', 'y', 'z', 'p', 'w', 'r', 'r1p', 'r1w', 'r1r', 'r2p', 'r2w', 'r2r', 'np', 'nw', 'nr', 'hp', 'hw', 'hr', 'vLx', 'vLy', 'vLz', 'vLh', 'vLt', 'vLw', 'vLo', 'vRx', 'vRy', 'vRz', 'vRh', 'vRt', 'vRw', 'vRo', 'aLx', 'aLy', 'aLz', 'aLh', 'aLt', 'aLw', 'aLo', 'aRx', 'aRy', 'aRz', 'aRh', 'aRt', 'aRw', 'aRo', 's1p', 's1w', 's2p', 's2w', 's3p', 's3w', 's4p', 's4w', 'ol', 'or', 'oy', 'k', 'tg', 'oog', 'ss', 'vm', 'am'];
const NR = Object.fromEntries(DELEN.map((k, i) => [k, i])), N = DELEN.length;
// a pose is written down for the left side; 'v', 'a' mean both front or both hind paws (x outwards), 'o' both ears
export function vulpose(h, uit = new Float32Array(N)) { uit.fill(0); uit[NR.oog] = 1; for (const k in h) { const v = h[k]; if (NR[k] !== undefined) uit[NR[k]] = v; else if (/^[va][xyzhtwo]$/.test(k)) { const a = k[0], b = k[1]; for (const s of ['L', 'R']) uit[NR[a + s + b]] = v * (s === 'R' && (b === 'x' || b === 'w') ? -1 : 1); } else if (k === 'o') { uit[NR.ol] = v; uit[NR.or] = v; } } return uit; }

const UB = () => ({ uDiep: { value: 0 }, uPof: { value: 0 }, uLm: { value: .03 }, uBand: { value: new THREE.Color('#2b2a24') } });
function lijfstof(map, U) { const m = new THREE.MeshStandardMaterial({ map, roughness: .85, metalness: 0 }); m.name = 'dier';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = `attribute vec4 kam, dk; attribute float soort; uniform float uPof, uLm; varying vec4 vDk; varying float vSo, vLa;
` + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vDk = dk; vSo = soort; vLa = kam.w; transformed += ( normal * .62 + kam.xyz * .45 ) * kam.w * uLm * uPof * dk.x;');
    sh.fragmentShader = `uniform float uDiep; uniform vec3 uBand; varying vec4 vDk; varying float vSo, vLa;
` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  float band = step( .5, vSo ) * step( vSo, 1.5 ); diffuseColor.rgb = mix( diffuseColor.rgb, uBand, band ); diffuseColor.rgb *= mix( 1., .42, uDiep * vDk.x * smoothstep( .05, .42, vLa ) ) * ( .35 + .65 * vDk.y );`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vDk.z;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = step( 1.5, vSo ) * step( vSo, 2.5 ) * .9;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ float fr = 1. - clamp( dot( normal, normalize( vViewPosition ) ), 0., 1. ), hr = vDk.x * ( 1. - uDiep ); reflectedLight.directDiffuse *= 1. + fr * fr * .55 * hr; reflectedLight.indirectDiffuse *= 1. + fr * fr * .4 * hr; reflectedLight.directSpecular *= 1. - .7 * hr; reflectedLight.indirectSpecular *= 1. - .75 * hr; }`); lit(sh); };
  m.customProgramCacheKey = () => 'dier'; return m; }

// strands for the locks: four different bits next to each other, root below, thin at the tip
let strengen = null; function strengplaat(w = 256, h = 128) { if (strengen) return strengen; const d = new Uint8Array(w * h * 4), A = new Float32Array(w * h), K = new Float32Array(w * h); const q = w / 4;
  for (let i = 0; i < 104; i++) { const vak = i % 4, x0 = vak * q + q * (.10 + .80 * hs(i * 1.7)), len = .55 + .45 * hs(i * 2.9), bu = (hs(i * 3.3) - .5) * q * .30 + (q * .5 - (x0 - vak * q)) * .55, g2 = (hs(i * 4.1) - .5) * 5, br = .55 + 1.0 * hs(i * 5.7), li = .55 + .45 * hs(i * 6.1); for (let y = 0; y < h; y++) { const t = y / (h - 1); if (t > len) break; const c = x0 + bu * t * t + Math.sin(t * 3.1 + g2) * q * .035, r = br * (1 - (t / len) ** 2.4) + .25; for (let x = Math.max(vak * q + 1, Math.floor(c - r - 1)); x <= Math.min((vak + 1) * q - 2, Math.ceil(c + r + 1)); x++) { const a = kl(r + .5 - Math.abs(x - c), 0, 1) * (1 - .25 * t); const o = y * w + x; if (a * li > K[o] * A[o]) K[o] = li; A[o] = Math.max(A[o], a); } } }
  for (let i = 0; i < w * h; i++) { d[i * 4] = K[i] * 255; d[i * 4 + 1] = A[i] * 255; d[i * 4 + 3] = 255; } const t = new THREE.DataTexture(d, w, h); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return strengen = t; }
function lokstof(map) { const m = new THREE.MeshStandardMaterial({ map, roughness: .78, metalness: 0, side: THREE.DoubleSide }); m.name = 'dierlok'; m.alphaToCoverage = true; rand(m);
  m.onBeforeCompile = sh => { sh.uniforms.tStreng = { value: strengplaat() }; sh.vertexShader = 'attribute vec2 lok; varying vec2 vLok;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLok = lok;');
    sh.fragmentShader = 'uniform sampler2D tStreng; varying vec2 vLok;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  vec4 sg = texture2D( tStreng, vLok ); float da = clamp( ( sg.g - .42 ) / max( fwidth( sg.g ), .06 ) + .5, 0., 1. ); if ( da < .05 ) discard; diffuseColor.a = da; diffuseColor.rgb *= mix( .62, 1.12, sg.r ) * mix( .72, 1.06, smoothstep( 0., .45, vLok.y ) );`).replace('#include <alphatest_fragment>', '')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ float fr = 1. - clamp( dot( normal, normalize( vViewPosition ) ), 0., 1. ); reflectedLight.directDiffuse *= 1. + fr * .35; reflectedLight.directSpecular *= .3; reflectedLight.indirectSpecular *= .25; }`); lit(sh); }; m.customProgramCacheKey = () => 'dierlok'; return m; }

const BEEN = [['vL', 'vbL', 'voL', 'vpL', 'tnL', 1], ['vR', 'vbR', 'voR', 'vpR', 'tnR', -1]], ACHTER = [['aL', 'abL', 'aoL', 'amL', 'atL', 1], ['aR', 'abR', 'aoR', 'amR', 'atR', -1]];
const basis = (v, n, m) => { const y = v.clone().normalize(), z = new THREE.Vector3().crossVectors(n, y).normalize(), x = new THREE.Vector3().crossVectors(y, z); return m.makeBasis(x, y, z); };

export class Dier {
  constructor(D, tex, o = {}) { // D: one animal from the file; o: schaal, band (colour of the collar), lagen, haar, pluk
    this.D = D; this.o = o; this.s = D.s; const d = D, B = this.B = {}, J = this.J = {}; d.botten.forEach((k, i) => { J[k] = new THREE.Vector3(...d.J[i]); B[k] = new THREE.Bone(); B[k].name = k; });
    d.botten.forEach((k, i) => { const u = d.ouder[i]; if (u >= 0) { B[k].position.copy(J[k]).sub(J[d.botten[u]]); B[d.botten[u]].add(B[k]); } else B[k].position.copy(J[k]); });
    this.g = new THREE.Group(); this.b = new THREE.Group(); this.b.scale.setScalar(o.schaal || 1); this.g.add(this.b); this.b.add(B.bekken); B.bekken.updateMatrixWorld(true); const bones = d.botten.map(k => B[k]), inv = bones.map(b => { const m = new THREE.Matrix4(); m.makeTranslation(-J[b.name].x, -J[b.name].y, -J[b.name].z); return m; });
    this.sk = new THREE.Skeleton(bones, inv); const U = this.U = UB(), li = o.licht || 1; U.uLm.value = d.Lm; if (o.band) U.uBand.value.set(o.band); const g = d.geo;
    this.m = new THREE.SkinnedMesh(g, lijfstof(tex, U)); this.m.material.color.setScalar(li); this.m.castShadow = this.m.receiveShadow = true; this.m.bind(this.sk, new THREE.Matrix4());
    const st = vachtStof({ lagen: o.lagen || 16, lang: d.Lm, haar: o.haar || .0011, donker: o.donker || .5, glans: o.glans || .35, kaart: tex, pluk: o.pluk ?? .5, pk: o.pk || 6, ruw: .78 }); st.color.setScalar(li); const gv = schillen(g, st); gv.drawRange = { start: 0, count: Infinity }; this.v = new THREE.SkinnedMesh(gv, st); this.v.receiveShadow = true; this.v.bind(this.sk, new THREE.Matrix4());
    this.l = null; if (d.lokgeo) { this.l = new THREE.SkinnedMesh(d.lokgeo, lokstof(tex)); this.l.material.color.setScalar(li); this.l.receiveShadow = this.l.castShadow = true; this.l.bind(this.sk, new THREE.Matrix4()); }
    for (const m of [this.m, this.v, this.l]) if (m) { m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .5 * d.H, 0), .62 * d.Le); m.frustumCulled = true; this.b.add(m); }
    // lengths and rest directions of the legs
    this.been = {}; const mk = (a, b, c, pool) => { const u = V().subVectors(J[b], J[a]), w = V().subVectors(J[c], J[b]), t = V().subVectors(J[c], J[a]).normalize(), p = new THREE.Vector3(0, 0, pool); p.addScaledVector(t, -p.dot(t)).normalize(); const n = V().crossVectors(t, p).normalize(); return { a: u.length(), b: w.length(), i1: new THREE.Quaternion().setFromRotationMatrix(basis(u, n, new THREE.Matrix4())).invert(), i2: new THREE.Quaternion().setFromRotationMatrix(basis(w, n, new THREE.Matrix4())).invert(), pool }; };
    for (const [k, a, b, c, t] of BEEN) this.been[k] = { ...mk(a, b, c, -1), gr: new THREE.Vector3(J[t].x, 0, J[t].z) };
    for (const [k, a, b, c, t] of ACHTER) this.been[k] = { ...mk(a, b, c, 1), gr: new THREE.Vector3(J[t].x, 0, J[t].z + .024 * this.s) };
    this.P = vulpose({}); this.van = vulpose({}); this.naar = vulpose({}); this.tp = 1; this.duur = 1; this.T = 0; this.nr = o.nr || 1; this.knip = 2 + hs(this.nr) * 3; this.W = {}; this.kijk = { w: 0, p: 0, dw: 0, dp: 0 }; this.loopt = 0; this.fase = hs(this.nr * 3.3); this.kw = 0; this.niveau(1); this.zet(this.P); }
  niveau(l) { if (this.nu === l) return; this.nu = l; const g = this.D.lodr; this.m.geometry.setDrawRange(...g[l]); this.v.visible = l < 2; if (this.l) this.l.visible = l < 2; if (l < 2) { this.v.geometry.setDrawRange(...g[l]); lagen(this.v, l === 0 ? (this.o.lagen || 16) : Math.round((this.o.lagen || 16) * .5)); } this.U.uDiep.value = l < 2 ? 1 : 0; this.U.uPof.value = l < 2 ? 0 : .8; }
  // put the bones where the numbers say
  zet(P) { const B = this.B, J = this.J, v = k => P[NR[k]], W = this.W, s = this.s;
    const q0 = W.q0 || (W.q0 = Q()), q1 = W.q1 || (W.q1 = Q()), q2 = W.q2 || (W.q2 = Q()), qn = W.qn || (W.qn = Q()), qk = W.qk || (W.qk = Q()), t = W.t || (W.t = Q()), iv = W.iv || (W.iv = Q()), P0 = W.P0 || (W.P0 = V()), P2 = W.P2 || (W.P2 = V()), a = W.a || (W.a = V());
    stand(q0, v('p'), v('w'), v('r')); q1.copy(q0).multiply(stand(t, v('r1p'), v('r1w'), v('r1r'))); q2.copy(q1).multiply(stand(t, v('r2p'), v('r2w'), v('r2r'))); qn.copy(q2).multiply(stand(t, v('np'), v('nw'), v('nr')));
    P0.copy(J.bekken); P0.x += v('x'); P0.y += v('y'); P0.z += v('z'); B.bekken.position.copy(P0); B.bekken.quaternion.copy(q0);
    a.subVectors(J.rug1, J.bekken).applyQuaternion(q0); P2.copy(P0).add(a); a.subVectors(J.rug2, J.rug1).applyQuaternion(q1); P2.add(a);
    const loc = (k, ou, w) => B[k].quaternion.copy(iv.copy(ou).invert()).multiply(w);
    loc('rug1', q0, q1); loc('rug2', q1, q2); loc('nek', q2, qn); stand(qk, v('hp'), v('w') + v('r1w') + v('r2w') + v('nw') + v('hw'), v('hr')); loc('kop', qn, qk);
    // legs
    const S = W.S || (W.S = V()), T = W.T || (W.T = V()), E = W.E || (W.E = V()), dir = W.dir || (W.dir = V()), pl = W.pl || (W.pl = V()), n = W.n || (W.n = V()), m = W.m || (W.m = new THREE.Matrix4()), w1 = W.w1 || (W.w1 = Q()), w2 = W.w2 || (W.w2 = Q()), w3 = W.w3 || (W.w3 = Q()), w4 = W.w4 || (W.w4 = Q());
    const knik = (L, zij, qo, uit, hoog = 0) => { dir.subVectors(T, S); let d = dir.length(); dir.divideScalar(d || 1); d = kl(d, Math.abs(L.a - L.b) + .002 * s, L.a + L.b - .0008 * s); T.copy(S).addScaledVector(dir, d); pl.set(zij * uit, hoog, L.pool).applyQuaternion(qo); pl.addScaledVector(dir, -pl.dot(dir)); if (pl.lengthSq() < 1e-6) pl.set(0, 1, 0); pl.normalize(); const x = (L.a * L.a - L.b * L.b + d * d) / (2 * d), y = Math.sqrt(Math.max(0, L.a * L.a - x * x)); E.copy(S).addScaledVector(dir, x).addScaledVector(pl, y); n.crossVectors(dir, pl).normalize();
      a.subVectors(E, S); w1.setFromRotationMatrix(basis(a, n, m)).multiply(L.i1); a.subVectors(T, E); w2.setFromRotationMatrix(basis(a, n, m)).multiply(L.i2); };
    const grond = (k, L, anker, pos, hoek, mee) => { // where the paw stands: in the room of the animal, or carried along by the trunk above it (lying curled up)
      const ox = v(k + 'x'), oz = v(k + 'z'), x0 = L.gr.x + ox, z0 = L.gr.z + oz; if (!mee) return T.set(x0, v(k + 'y'), z0); const c = Math.cos(hoek), n2 = Math.sin(hoek), lx = x0 - anker.x, lz = z0 - anker.z; return T.set(x0 + (pos.x + lx * c + lz * n2 - x0) * mee, v(k + 'y'), z0 + (pos.z - lx * n2 + lz * c - z0) * mee); };
    const y0 = v('w'), y2 = y0 + v('r1w') + v('r2w'), yq = W.yq || (W.yq = Q());
    for (const [rij, anker, pos, hoek, mee, qo, hoog] of [[BEEN, J.rug2, P2, y2, v('vm'), q2, 0], [ACHTER, J.bekken, P0, y0, v('am'), q0, .25]]) for (const [k, b1, b2, b3, b4, zij] of rij) { const L = this.been[k], voor = rij === BEEN; S.subVectors(J[b1], anker); if (voor) S.z += v('ss') * .5 * zij * s + kl(v(k + 'z') * .22, -.03 * s, .03 * s) * this.loopt; S.applyQuaternion(qo).add(pos);
      stand(w4, v(k + 't'), v(k + 'w') + hoek * mee); stand(w3, v(k + 'h'), v(k + 'w') + hoek * mee); grond(k, L, anker, pos, hoek, mee); a.subVectors(L.gr, J[b4]).applyQuaternion(w4); T.sub(a); a.subVectors(J[b4], J[b3]).applyQuaternion(w3); T.sub(a); knik(L, zij, stand(yq, 0, hoek), v(k + 'o'), hoog * (1 - mee));
      if (voor) { a.copy(S).sub(P2).applyQuaternion(iv.copy(q2).invert()); B[b1].position.copy(a); } loc(b1, qo, w1); loc(b2, w1, w2); loc(b3, w2, w3); loc(b4, w3, w4); }
    for (let i = 1; i < 5; i++) stand(B['st' + i].quaternion, v('s' + i + 'p'), v('s' + i + 'w')); // tail: up is minus, sideways
    for (const [k, z] of [['L', 1], ['R', -1]]) { const o = v(k === 'L' ? 'ol' : 'or'); stand(B['oor' + k].quaternion, o * .4, v('oy') * z, o * z); stand(B['og' + k].quaternion, (1 - v('oog')) * 2.15 + this.kijk.dp, this.kijk.dw * (v('oog') > .5 ? 1 : 0)); }
    stand(B.kaak.quaternion, v('k') - (this.o.soort === 'golden' ? .065 * (1 - kl(v('k') * 8, 0, 1)) : 0)); // (the jaw was built with the mouth a little open)
    const tg = v('tg'); B.tong.scale.set(1 - .04 * tg, 1, .80 + .42 * tg); stand(B.tong.quaternion, tg * .16); }
  // glide to a pose: name from HOUDING, in t seconds
  ga(naam, t = 1.2) { const h = typeof naam === 'string' ? HOUDING[this.o.soort][naam] : naam; if (!h) return; this.hou = naam; this.van.set(this.P0 || this.P); vulpose(h, this.naar); this.tp = 0; this.duur = Math.max(t, .01); }
  // one step in time. o: v (speed while walking, m/s), draai (turn, rad/s), kijk ([yaw, pitch] of something worth looking at, or nothing), kwispel (0..1), hijg (0..1)
  stap(dt, o = {}) { const P = this.P, a = this.naar, b = this.van; this.T += dt; const T = this.T, nr = this.nr, G = GANG[this.o.soort], s = this.s;
    if (this.tp < 1) this.tp = Math.min(1, this.tp + dt / this.duur); const f = glad(this.tp), A = this.P0 || (this.P0 = new Float32Array(N)); for (let i = 0; i < N; i++) A[i] = b[i] + (a[i] - b[i]) * f; P.set(A);
    const wil = o.v ? 1 : 0; this.loopt += (wil - this.loopt) * Math.min(1, dt * 7); if (this.loopt < .003 && !wil) this.loopt = 0;
    const L = this.loopt; if (L > 0) this.gang(P, (o.v || G.v) / (this.o.schaal || 1), dt, L, o.draai || 0);
    // breathing, and the small things that never stand still
    const slaapt = P[NR.oog] < .3, ad = (slaapt ? 1.25 : o.hijg ? 7 : 2.1) * (s < .5 ? 1.35 : 1), am = (slaapt ? .020 : .012), lucht = Math.sin(T * ad + nr); this.B.rug1.scale.set(1 + am * lucht, 1 + am * lucht * .8, 1); P[NR.y] += lucht * .0012 * s * (slaapt ? 1 : .5);
    if (!slaapt) { // looking round: a new place every few seconds, quickly there and then still; or at what comes by
      const kk = this.kijk; kk.t = (kk.t || 0) - dt; if (o.kijk) { kk.nw = kl(o.kijk[0], -1.15, 1.15); kk.np = kl(o.kijk[1], -.7, .5); if (kk.t < .2) kk.t = .2 + hs(T + nr); } else if (kk.t <= 0) { const n = Math.floor(T * 10) + nr * 17; kk.t = 1.6 + hs(n) * 4; kk.nw = (hs(n + 3) - .5) * (L > .5 ? .5 : 1.5); kk.np = (hs(n + 5) - .55) * .4; }
      const e = Math.min(1, dt * (o.kijk ? 4 : 5)); kk.w += ((kk.nw || 0) - kk.w) * e; kk.p += ((kk.np || 0) - kk.p) * e; kk.dw = kl(((kk.nw || 0) - kk.w) * .7, -.35, .35); kk.dp = kl(((kk.np || 0) - kk.p) * .5, -.2, .2); const vr = o.vrij ?? 1; P[NR.nw] += kk.w * .45 * vr; P[NR.hw] += kk.w * .5 * vr; P[NR.hp] += kk.p * .8 * vr; P[NR.hr] += kk.w * .10 * vr;
      this.knip -= dt; if (this.knip < .16) { const q = Math.sin(kl(this.knip / .16, 0, 1) * Math.PI); P[NR.oog] *= 1 - q; if (this.knip <= 0) this.knip = 1.8 + hs(T * 3.7 + nr) * 4.5; } }
    const ku = o.kwispel || 0; this.kw += (ku - this.kw) * Math.min(1, dt * 4); if (this.kw > .01) { const w = Math.sin(T * 13) * this.kw; P[NR.s1w] += w * .42; P[NR.s2w] += Math.sin(T * 13 - .5) * this.kw * .34; P[NR.s3w] += Math.sin(T * 13 - 1.) * this.kw * .28; P[NR.w] += w * .02; }
    else if (this.o.kat) { const z = slaapt ? .12 : 1; P[NR.s3w] += Math.sin(T * .9 + nr) * .28 * z; P[NR.s4w] += Math.sin(T * 1.3 + nr * 2) * .5 * z; P[NR.s4p] += Math.sin(T * .7) * .2 * z; }
    if (o.hijg) { P[NR.k] = Math.max(P[NR.k], .30 * o.hijg + Math.sin(T * 14) * .018); P[NR.tg] = o.hijg * (.8 + .2 * Math.sin(T * 14)); }
    // an ear that flicks
    const fl = Math.floor(T / 3.1 + nr), ft = (T / 3.1 + nr) % 1; if (this.o.kat && hs(fl * 1.7) > .55 && ft < .07) P[hs(fl) > .5 ? NR.ol : NR.or] += Math.sin(ft / .07 * Math.PI) * -.35;
    this.zet(P); }
  // walking: every paw stands still on the floor for a part of the step and swings on; the trunk moves with it
  gang(P, v, dt, L, draai) { const G = GANG[this.o.soort], s = this.s, f = G.f * Math.pow(v / G.v, .62), S = v / f, be = G.sta; this.fase = (this.fase + dt * f) % 1; const t = this.fase, zet = (k, x) => { P[NR[k]] += x * L; };
    const poot = (k, off, voor) => { const q = (t + off) % 1, zL = S * be; let z, y = 0, h = 0, tn = 0; if (q < be) { const u = q / be; z = zL * (.5 - u); const af = kl((u - .72) / .28, 0, 1); h = af * af * (voor ? .42 : .34); y = af * af * (voor ? .004 : .004) * s; } else { const u = (q - be) / (1 - be), e = glad(u); z = zL * (e - .5); y = Math.sin(Math.PI * Math.pow(u, .82)) * G.til * s; h = voor ? .42 * (1 - glad(kl(u * 4, 0, 1))) + Math.sin(Math.PI * kl(u * 1.25, 0, 1)) * 1.15 : .34 * (1 - glad(kl(u * 4, 0, 1))) + Math.sin(Math.PI * kl(u * 1.15, 0, 1)) * .55; tn = h * (voor ? .75 : 1); }
      const zij = k[1] === 'L' ? 1 : -1, bocht = draai * (voor ? 1 : -1) * .05 * s * (q < be ? .5 - q / be : 0); zet(k + 'x', -zij * G.smal * s + bocht * .6); zet(k + 'z', z * (1 - .10 * zij * kl(draai, -1, 1))); zet(k + 'y', y); zet(k + 'h', h * (voor ? 1 : .9)); zet(k + 't', tn); };
    const [aL, vL, aR, vR] = G.orde; poot('aL', aL, 0); poot('vL', vL, 1); poot('aR', aR, 0); poot('vR', vR, 1);
    const c = Math.cos(t * PI2), sn = Math.sin(t * PI2), c2 = Math.cos(t * PI2 * 2), s2 = Math.sin(t * PI2 * 2); zet('y', -G.zak * s + c2 * G.dein * s); zet('w', sn * .035); zet('r', c * .022); zet('r1w', -sn * .03 + draai * .10); zet('r2w', -sn * .03 + draai * .12); zet('r2r', -c * .018); zet('p', s2 * .010); zet('np', s2 * .02); zet('hp', s2 * .012); zet('nw', draai * .16); zet('s1w', -sn * .14 - draai * .1); zet('s2w', -Math.sin(t * PI2 - .6) * .16); zet('s3w', -Math.sin(t * PI2 - 1.2) * .2); zet('s4w', -Math.sin(t * PI2 - 1.8) * .22); if (!this.o.kat) { zet('ol', c2 * .06); zet('or', c2 * .06); } }
  // where the mouth is, in the world
  bek(u = V()) { const b = this.B.kop; b.updateWorldMatrix(true, false); const q = this.o.bek || [0, -.012, .222]; return u.set(...q).applyMatrix4(b.matrixWorld); }
}

export function makeDieren(base, ver = '', { klein = false, aniso = 8 } = {}) {
  const plaat = naam => new Promise((ok, fout) => { const im = new Image(); im.onload = async () => { if (im.decode) await Promise.race([im.decode().catch(() => { }), new Promise(r => setTimeout(r, 800))]); const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.needsUpdate = true; ok(t); }; im.onerror = () => fout(new Error(naam)); im.src = base + 'dier-' + naam + (klein ? '-k' : '') + '.jpg' + ver; });
  const STAPD = 5e-5;
  async function laad() { const b = await fetch(base + 'dieren.bin' + ver).then(r => { if (!r.ok) throw new Error('dieren ' + r.status); return r.arrayBuffer(); }).then(x => uitpakken(new Uint8Array(x))), P = new Pak(b), uit = {};
    await Promise.all(P.H.dieren.map(async d => { d.tex = await plaat(d.naam); const n = d.n, p = P.som(d.pos, 3), N8 = P.rij(d.nor), uv = P.som(d.uv, 2), I = P.rij(d.wi), W = P.rij(d.ww), K = P.rij(d.kam), La = P.rij(d.lang), De = P.rij(d.dek), Ao = P.rij(d.ao), Ru = P.rij(d.ruw), So = P.rij(d.soort), x = P.som(d.ix, 1), m = d.nv;
      const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), uvs = new Uint16Array(n * 2), kam = new Int8Array(n * 4), klr = new Uint8Array(n * 4), dk = new Uint8Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), so = new Uint8Array(n); let H = 0, z0 = 9, z1 = -9;
      for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) pos[i * 3 + c] = p[c * n + i] * STAPD; H = Math.max(H, pos[i * 3 + 1]); z0 = Math.min(z0, pos[i * 3 + 2]); z1 = Math.max(z1, pos[i * 3 + 2]); oct(N8[i] / 127, N8[n + i] / 127, nor, i * 4); uvs[i * 2] = uv[i]; uvs[i * 2 + 1] = uv[n + i]; for (let c = 0; c < 4; c++) { si[i * 4 + c] = I[c * n + i]; sw[i * 4 + c] = W[c * n + i]; } if (i < m) { for (let c = 0; c < 3; c++) kam[i * 4 + c] = K[c * m + i]; kam[i * 4 + 3] = La[i] >> 1; klr[i * 4 + 3] = De[i]; dk[i * 4] = De[i]; } dk[i * 4 + 1] = Ao[i]; dk[i * 4 + 2] = Ru[i]; so[i] = So[i]; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2, true)); g.setAttribute('kam', new THREE.BufferAttribute(kam, 4, true)); g.setAttribute('kl', new THREE.BufferAttribute(klr, 4, true)); g.setAttribute('dk', new THREE.BufferAttribute(dk, 4, true)); g.setAttribute('soort', new THREE.BufferAttribute(so, 1)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(x.buffer, x.byteOffset, x.length), 1)); { const e = d.veer, n2 = e.n, p2 = P.som(e.pos, 3), N2 = P.rij(e.nor), u2 = P.som(e.uv, 2), lo = P.rij(e.lok), I2 = P.rij(e.wi), W2 = P.rij(e.ww), x2 = P.som(e.ix, 1), q = new THREE.BufferGeometry(), po = new Float32Array(n2 * 3), no = new Int8Array(n2 * 4), uu = new Uint16Array(n2 * 2), ll = new Uint8Array(n2 * 2), s1 = new Uint8Array(n2 * 4), s2 = new Uint8Array(n2 * 4);
        for (let i = 0; i < n2; i++) { for (let c = 0; c < 3; c++) po[i * 3 + c] = p2[c * n2 + i] * STAPD; oct(N2[i] / 127, N2[n2 + i] / 127, no, i * 4); uu[i * 2] = u2[i]; uu[i * 2 + 1] = u2[n2 + i]; ll[i * 2] = lo[i]; ll[i * 2 + 1] = lo[n2 + i]; for (let c = 0; c < 4; c++) { s1[i * 4 + c] = I2[c * n2 + i]; s2[i * 4 + c] = W2[c * n2 + i]; } }
        q.setAttribute('position', new THREE.BufferAttribute(po, 3)); q.setAttribute('normal', new THREE.BufferAttribute(no, 4, true)); q.setAttribute('uv', new THREE.BufferAttribute(uu, 2, true)); q.setAttribute('lok', new THREE.BufferAttribute(ll, 2, true)); q.setAttribute('skinIndex', new THREE.BufferAttribute(s1, 4)); q.setAttribute('skinWeight', new THREE.BufferAttribute(s2, 4, true)); q.setIndex(new THREE.BufferAttribute(new Uint16Array(x2.buffer, x2.byteOffset, x2.length), 1)); d.lokgeo = q; }
      d.H = H; d.Le = z1 - z0; d.geo = g; d.lodr = []; let t = 0; for (const c of d.lod) { d.lodr.push([t, c]); t += c; } uit[d.naam] = d; })); return uit; }
  const maak = (d, o) => { const g = d.geo.clone(); return new Dier({ ...d, geo: Object.assign(new THREE.BufferGeometry(), { attributes: d.geo.attributes, index: d.geo.index }) }, d.tex, o); };
  return { laad, maak }; }
