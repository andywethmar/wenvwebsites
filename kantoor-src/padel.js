// A game of padel: the ball, the bats, where everybody runs and how they swing. No rnd(): the rallies come from a number that counts the shots.
import * as THREE from 'three';
import { COURT } from './tuin.js';

const hs = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const PUNT = ['0', '15', '30', '40'];

// a padel bat: a drop-shaped blade with holes, a short grip. Built hanging down from the hand
function batGeo() {
  const P = [], C = [], N = 28, push = (a, b, c, k) => { for (const q of [a, b, c]) { P.push(...q); C.push(...k); } };
  const rim = Array.from({ length: N }, (_, i) => { const t = i / N * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); return [s * (.128 - .012 * c), -.335 - c * .138]; }), edge = [.02, .022, .026], face = [.9, .28, .14], d = .018;
  for (let i = 0; i < N; i++) { const [x0, y0] = rim[i], [x1, y1] = rim[(i + 1) % N], k = .84, a = [x0 * k, -.335 + (y0 + .335) * k], b = [x1 * k, -.335 + (y1 + .335) * k];
    for (const s of [-1, 1]) { const z = s * d, q = (u, v, w, cc) => s > 0 ? push(u, v, w, cc) : push(u, w, v, cc); q([0, -.335, z], [a[0], a[1], z], [b[0], b[1], z], face); q([a[0], a[1], z], [x0, y0, z * .9], [x1, y1, z * .9], edge); q([a[0], a[1], z], [x1, y1, z * .9], [b[0], b[1], z], edge); }
    push([x0, y0, d * .9], [x0, y0, -d * .9], [x1, y1, -d * .9], edge); push([x0, y0, d * .9], [x1, y1, -d * .9], [x1, y1, d * .9], edge); }
  const bx = (x0, x1, y0, y1, z, k) => { const v = (x, y, q) => [x, y, q]; const F = [[v(x0, y0, z), v(x1, y0, z), v(x1, y1, z), v(x0, y1, z)], [v(x1, y0, -z), v(x0, y0, -z), v(x0, y1, -z), v(x1, y1, -z)], [v(x0, y0, -z), v(x0, y0, z), v(x0, y1, z), v(x0, y1, -z)], [v(x1, y0, z), v(x1, y0, -z), v(x1, y1, -z), v(x1, y1, z)]]; for (const f of F) { push(f[0], f[1], f[2], k); push(f[0], f[2], f[3], k); } };
  bx(-.017, .017, -.13, .05, .014, [.03, .03, .035]); bx(-.05, -.032, -.24, -.12, .012, edge); bx(.032, .05, -.24, -.12, .012, edge); bx(-.05, .05, -.135, -.12, .012, edge); // grip and the open throat
  for (let i = -2; i <= 2; i++) for (let j = -3; j <= 3; j++) { if (i * i + j * j * .8 > 6.5) continue; for (const s of [-1, 1]) { const x = i * .034, y = -.335 + j * .03, r = .0065, z = s * (d + .0006); for (let q = 0; q < 6; q++) { const a = q * 1.0472, b = a + 1.0472, u = [x + Math.cos(a) * r, y + Math.sin(a) * r, z], w = [x + Math.cos(b) * r, y + Math.sin(b) * r, z]; s > 0 ? push([x, y, z], u, w, [.01, .01, .012]) : push([x, y, z], w, u, [.01, .01, .012]); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; }

export function makePadel(scene, ctx = {}) {
  const C = COURT, BM = { g: null, m: null }, G = 9.81;
  let ball = null, schim = null, fase = 'leeg', t = 0, shot = null, n = 0, teller = 7, len = 9, server = 0, pt = [0, 0], gm = [0, 0], list = [], wie = '';
  function maak() { if (ball) return; ball = new THREE.Mesh(new THREE.SphereGeometry(.04, 14, 10), new THREE.MeshStandardMaterial({ color: '#d6ef38', emissive: '#b8d61e', emissiveIntensity: .35, roughness: .85 })); ball.castShadow = true;
    schim = new THREE.Mesh(new THREE.CircleGeometry(.075, 14), new THREE.MeshBasicMaterial({ color: '#04122a', transparent: true, opacity: .4, depthWrite: false })); schim.rotation.x = -Math.PI / 2; schim.renderOrder = 2; scene.add(ball, schim); ball.visible = schim.visible = false; }
  function bat() { if (!BM.g) { BM.g = batGeo(); BM.m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .1, side: THREE.DoubleSide }); } const o = new THREE.Mesh(BM.g, BM.m); o.castShadow = true; return o; }

  // somebody steps on the court / leaves it again
  function erbij(a, slot) { maak(); const zij = slot % 2 ? -1 : 1, x = C.x + (slot === 0 || slot === 3 ? -1.9 : 1.9); // even places play on the south side
    a.pd = { slot, zij, hx: x, hz: C.z + zij * 5.0, vx: 0, vz: 0, ph: slot, run: 0, yaw: 0, tik: 9, na: 9, soort: 'fore', blij: 0 }; const b = bat(); b.position.set(0, a.hand || -.305, .012); b.rotation.set(-.5, .25, 0); a.L.el.add(b); a.pd.bat = b; list.push(a); stand(); }
  function eraf(a) { if (!a.pd) return; if (a.pd.bat && a.pd.bat.parent) a.pd.bat.parent.remove(a.pd.bat); a.pd = null; list = list.filter(x => x !== a); fase = 'leeg'; if (ball) ball.visible = schim.visible = false; stand(); }
  const zijde = z => list.filter(a => a.pd.zij === z), naam = l => l.map(a => a.name.toUpperCase()).join(' · ');
  function stand() { const z = zijde(1), no = zijde(-1), vol = z.length && no.length, w = list.map(a => a.id).sort().join(); if (w !== wie) { wie = w; pt = [0, 0]; gm = [0, 0]; } if (ctx.padelBord) ctx.padelBord(vol ? { on: true, a: naam(z), b: naam(no), pa: PUNT[pt[0]], pb: PUNT[pt[1]], ga: gm[0], gb: gm[1] } : { on: false }); }
  function punt(z) { const i = z > 0 ? 0 : 1; if (pt[i] === 3) { gm[i]++; pt = [0, 0]; if (gm[i] > 5) gm = [0, 0]; } else pt[i]++; stand(); }

  // one stroke: the ball leaves P, bounces at B (or not), perhaps comes off the glass, and is met at Q
  const para = (p, q, d, u) => { const s = u / d, vy = (q[1] - p[1]) / d + G * d / 2; return [p[0] + (q[0] - p[0]) * s, p[1] + vy * u - G * u * u / 2, p[2] + (q[2] - p[2]) * s]; };
  function slag(P, van, uit) { const z = -van.pd.zij, ov = zijde(z), r = k => hs(teller * 3.7 + k); teller++; const naar = ov.length > 1 ? ov[r(1) > .5 ? 1 : 0] : ov[0], half = ov.length > 1 ? 1.25 : 2.7;
    const bx = cl(naar.pd.hx * (ov.length > 1 ? 1 : 0) + C.x * (ov.length > 1 ? 0 : 1) + (r(2) - .5) * 2 * half, C.x - 3.3, C.x + 3.3), y0 = C.y + .04, sg = []; let Q, soort = 'fore';
    if (uit) { const inNet = r(3) < .55; if (inNet) { const N = [P[0] + (bx - P[0]) * .5, C.y + .55, C.z - z * .05]; sg.push([P, N, .5], [N, [N[0], y0, C.z - z * .5], .32], [[N[0], y0, C.z - z * .5], [N[0] + .1, y0, C.z - z * 1.1], .5]); } else { const B = [bx, y0, C.z + z * 6.9], W = [bx + .1, C.y + 1.5, C.z + z * 7.9]; sg.push([P, B, 1.05], [B, W, .22], [W, [bx + .2, y0, C.z + z * 5.6], .62], [[bx + .2, y0, C.z + z * 5.6], [bx + .3, y0, C.z + z * 3.9], .75]); } Q = null; }
    else if (r(4) < .2 && n > 2) { Q = [bx, C.y + 1.25 + r(5) * .35, C.z + z * 2.3]; sg.push([P, Q, .78]); soort = 'volley'; } // taken out of the air at the net
    else if (r(4) > .74 && n > 1) { const B = [bx, y0, C.z + z * 6.5], W = [bx + (r(6) - .5) * .3, C.y + 1.15, C.z + z * 7.93]; Q = [bx + (r(6) - .5) * .7, C.y + .82, C.z + z * 6.35]; sg.push([P, B, 1.32], [B, W, .24], [W, Q, .5]); } // a lob that comes back off the glass
    else if (r(4) > .62 && n > 3) { Q = [bx, C.y + 2.35, C.z + z * 3.9]; sg.push([P, Q, 1.28]); soort = 'smash'; }
    else { const B = [bx - (r(7) - .5) * .5, y0, C.z + z * (3.7 + r(8) * 1.3)]; Q = [bx, C.y + .9 + r(9) * .25, C.z + z * (5.7 + r(8) * .9)]; sg.push([P, B, .88], [B, Q, .46]); }
    const D = sg.reduce((s, q) => s + q[2], 0); if (Q && soort === 'fore' && (naar.pd.hx - Q[0]) * naar.pd.zij > .15) soort = 'back'; // the right hand of somebody who looks north is on the east side
    shot = { sg, D, Q, naar: Q ? naar : null, van, soort, uit, t: 0 }; }
  const waar = u => { let q = u; for (const [a, b, d] of shot.sg) { if (q <= d) return para(a, b, d, q); q -= d; } const e = shot.sg[shot.sg.length - 1][1]; return e; };
  const rechts = a => a.pd.zij; // world x direction of the right hand: +1 on the south side (facing north), -1 on the north side

  function step(dt) { if (!list.length) return; const hier = list.filter(a => a.state === 'away'), vol = hier.length === list.length && zijde(1).length && zijde(-1).length && list.length > 1;
    if (!vol) { fase = 'leeg'; ball.visible = schim.visible = false; }
    else if (fase === 'leeg') { fase = 'opslag'; t = 0; n = 0; const S = list.filter(a => a.pd.zij === (server % 2 ? -1 : 1)); opsl = S[(server >> 1) % S.length]; }
    t += dt; let doel = null;
    if (vol && fase === 'opslag') { const a = opsl, r = rechts(a), x = a.g.position.x + r * .42, z = a.g.position.z - a.pd.zij * .42; ball.visible = schim.visible = true; // bounce it twice, then underarm over the net
      const q = Math.max(0, t - .7); ball.position.set(x, C.y + .04 + Math.abs(Math.cos(Math.min(q, 1.5) * Math.PI * 1.34)) * .78, z); if (t < .7) ball.position.y = C.y + .82; a.pd.tik = Math.max(0, 2.25 - t); a.pd.soort = 'fore';
      if (t > 2.25) { a.pd.na = 0; n = 1; len = 4 + Math.floor(hs(teller + .5) * 9); slag([x, C.y + .8, z], a, false); fase = 'rally'; t = 0; } }
    else if (vol && fase === 'rally') { shot.t += dt; const b = waar(Math.min(shot.t, shot.D)); ball.position.set(...b); ball.visible = schim.visible = true;
      if (shot.naar) { const a = shot.naar, left = shot.D - shot.t, r = rechts(a), off = shot.soort === 'back' ? .42 : shot.soort === 'smash' ? .18 : .62; doel = a; a.pd.soort = shot.soort; a.pd.tik = left; a.pd.dx = shot.Q[0] - r * (shot.soort === 'back' ? -off : off); a.pd.dz = shot.Q[2] + a.pd.zij * .32;
        if (left <= 0) { a.pd.na = 0; a.pd.tik = 9; n++; slag(shot.Q, a, n >= len); } }
      else if (shot.t > shot.D + .25) { fase = 'dood'; t = 0; const win = shot.van.pd.zij * (shot.uit ? -1 : 1); for (const a of list) a.pd.blij = a.pd.zij === win ? 1 : -1; punt(win); } }
    else if (vol && fase === 'dood') { if (t > 1.3) ball.visible = schim.visible = false; if (t > 2.1) { server++; fase = 'leeg'; for (const a of list) a.pd.blij = 0; } }
    if (ball.visible) schim.position.set(ball.position.x, C.y + .006, ball.position.z); { const h = ball.position.y - C.y; schim.scale.setScalar(1 + h * .35); schim.material.opacity = .42 / (1 + h * 1.1); }
    for (const a of hier) { const p = a.pd, g = a.g.position, two = zijde(p.zij).length > 1, bx = ball.visible ? ball.position.x - C.x : 0; let tx, tz, tl = .45;
      if (a === doel) { tx = p.dx; tz = p.dz; tl = Math.max(.1, p.tik - .16); } else if (fase === 'opslag' && a === opsl) { tx = p.hx; tz = C.z + p.zij * 5.9; } else { tx = two ? p.hx + bx * .22 : C.x + bx * .28; tz = p.hz - (two && a !== opsl && (fase === 'rally' || fase === 'opslag') && p.slot > 1 ? p.zij * 2.3 : 0); }
      tx = cl(tx, C.x - 3.55, C.x + 3.55); tz = p.zij > 0 ? cl(tz, C.z + .9, C.z + 7.4) : cl(tz, C.z - 7.4, C.z - .9);
      let vx = (tx - g.x) / tl, vz = (tz - g.z) / tl; const v = Math.hypot(vx, vz), mx = a === doel ? 4.3 : 2.6; if (v > mx) { vx *= mx / v; vz *= mx / v; } const e = 1 - Math.exp(-dt * 9); p.vx += (vx - p.vx) * e; p.vz += (vz - p.vz) * e; g.x += p.vx * dt; g.z += p.vz * dt; g.y = C.y + .005;
      const sp = Math.hypot(p.vx, p.vz); p.run += (ss(.35, 1.6, sp) - p.run) * Math.min(1, dt * 10); p.ph += dt * (4.5 + sp * 2.6); p.na += dt; if (a !== doel && !(fase === 'opslag' && a === opsl)) p.tik = 9;
      // he looks over the net, turns a little to the ball, and into the run when he has to go far
      const face = p.zij > 0 ? Math.PI : 0, kant = Math.atan2(p.vx, p.vz); let d = Math.atan2(Math.sin(kant - face), Math.cos(kant - face)); const ren = p.run * (p.tik > .42 ? 1 : 0) * (Math.abs(d) < 2.3 ? 1 : 0); const naarBal = ball.visible ? Math.atan2(ball.position.x - g.x, ball.position.z - g.z) : face; let db = Math.atan2(Math.sin(naarBal - face), Math.cos(naarBal - face));
      const w = cl(db, -.5, .5) * .5 * (1 - ren) + cl(d, -1.25, 1.25) * .8 * ren + draai(p); let y = face + w - a.g.rotation.y; y = Math.atan2(Math.sin(y), Math.cos(y)); a.g.rotation.y += y * Math.min(1, dt * 13); } }
  let opsl = null;
  // where he is in his stroke: -1 rest, 0 fully drawn back, 1 on the ball, 2 followed through
  const streek = p => p.na < .2 ? 1 + ss(0, .2, p.na) : p.na < .75 ? 2 + ss(.2, .75, p.na) : p.tik < .5 ? (p.tik > .2 ? -1 + ss(.5, .2, p.tik) : ss(.2, 0, p.tik)) : -1;
  const KF = { // per stroke: [sl, slz, el, turn of the body] at rest, drawn back, on the ball, through
    fore: [[-.72, .1, -1.25, 0], [.42, -1.0, -.62, -.78], [-.72, -.72, -.22, -.12], [-1.75, .5, -1.15, .5]], back: [[-.72, .1, -1.25, 0], [-.95, .62, -1.35, .85], [-.78, -.12, -.3, .35], [-.95, -1.15, -.25, -.3]],
    volley: [[-.72, .1, -1.25, 0], [-1.1, -.75, -1.3, -.35], [-1.25, -.4, -.35, -.1], [-1.0, .1, -.6, .15]], smash: [[-.72, .1, -1.25, 0], [-2.1, -.75, -1.95, -.6], [-2.95, -.12, -.12, 0], [-.85, .35, -.6, .45]] };
  const mengsel = p => { const s = streek(p), K = KF[p.soort] || KF.fore, i = s < 0 ? 0 : s < 1 ? 1 : s < 2 ? 2 : 3, u = s < 0 ? s + 1 : s - (i - 1), A = K[i], B = K[(i + 1) % 4]; return A.map((v, q) => v + (B[q] - v) * cl(u, 0, 1)); };
  const draai = p => mengsel(p)[3];
  function pose(a, T) { const p = a.pd; if (!p) return null; const [sl, slz, el] = mengsel(p), s = streek(p), act = s > -1 ? 1 : 0, L = Math.sin(p.ph), r = p.run, hup = Math.sin(T * 5.2 + p.slot) * .5 + .5, b = act * ss(-1, 0, s) * (1 - ss(2, 3, s));
    const o = { sl, slz, el, sr: -.8 - b * .55 + L * .25 * r * (1 - b), srz: .1 + b * .38, er: -1.15 + b * .8, hl: -.34 + L * .72 * r, hr: -.34 - L * .72 * r, kl: .58 + Math.max(0, -L) * .75 * r, kr: .58 + Math.max(0, L) * .75 * r, lean: .2 + .06 * r, bob: -.055 + Math.abs(Math.cos(p.ph)) * .035 * r + hup * .012 * (1 - r), look: 0, nod: -.08 };
    o.kl = o.kl * (1 - .35 * r) + .1 * r; o.kr = o.kr * (1 - .35 * r) + .1 * r; if (p.soort === 'smash' && b) { o.bob += .05 * b; o.lean -= .22 * b; o.nod -= .3 * b; }
    if (p.blij > 0) { const q = ss(0, .25, t) * (1 - ss(1.3, 1.9, t)); o.sl += (-2.75 - o.sl) * q; o.slz += (-.18 - o.slz) * q; o.el += (-.35 + Math.sin(T * 11) * .18 - o.el) * q; o.bob += Math.abs(Math.sin(T * 7)) * .05 * q; o.lean *= 1 - q; } else if (p.blij < 0) { const q = ss(.1, .5, t) * (1 - ss(1.3, 1.9, t)); o.nod += .42 * q; o.sl += (-.1 - o.sl) * q; o.el += (-.15 - o.el) * q; o.sr += (-.1 - o.sr) * q; o.er += (-.15 - o.er) * q; o.lean += .05 * q; }
    return o; }
  return { erbij, eraf, step, pose, bat, get bezig() { return list.length > 1 && fase !== 'leeg'; }, get list() { return list; }, get ball() { return ball; }, get fase() { return fase; } };
}
