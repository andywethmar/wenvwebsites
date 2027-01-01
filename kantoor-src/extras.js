// Life around the office that is not furniture: fireworks over the lake, geese in a V, two swans by the jetty,
// the robot vacuum in the hall (Carly rides it), steam over warm water.
// Nothing here draws from the seeded stream (rnd, pick): Math.random is fine for things that never have to repeat.
// Everything is built after the static merge, so it all moves freely and costs a handful of draw calls.
import * as THREE from 'three';
import { lit } from './licht.js';

export function buildExtras(k, M, ctx, env) {
  const { scene, R, cyl, cbox, box, ico, cone, rod, tor, grp, bake } = k, { cam, renderer, dot } = env;
  const PI = Math.PI, TAU = PI * 2, WY = -.28, rn = Math.random;
  const TICK = ctx.TICK || (ctx.TICK = []);
  // Amsterdam time, whatever the visitor's own clock says
  const nl = () => { try { return new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam' })); } catch (e) { return new Date(); } };
  /* ---------- fireworks over the lake: on New Year's Eve by themselves, and whenever the page asks ---------- */
  const FW = (() => {
    const N = 3600, TR = 5, GAIN = 2.5, TAIL = .028;
    const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), base = new Float32Array(N * 3), age = new Float32Array(N), ttl = new Float32Array(N), kind = new Uint8Array(N);
    // every spark is drawn as a short streak: itself and four fainter dots behind it along its path
    const dpos = new Float32Array(N * TR * 3).fill(-999), dcol = new Float32Array(N * TR * 3), rpos = new Float32Array(N * 3).fill(-999), rcol = new Float32Array(N * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(dpos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(dcol, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.15, map: dot, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    // seen from high up, the lake mirrors each spark: it is drawn once more where the water shows it to this camera
    const rgeo = new THREE.BufferGeometry(); rgeo.setAttribute('position', new THREE.BufferAttribute(rpos, 3)); rgeo.setAttribute('color', new THREE.BufferAttribute(rcol, 3));
    const rpts = new THREE.Points(rgeo, new THREE.PointsMaterial({ size: 1.5, map: dot, vertexColors: true, color: 0x566679, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    for (const p of [pts, rpts]) { p.frustumCulled = false; p.visible = false; p.renderOrder = 4; scene.add(p); }
    // each burst also hangs a glow in the smoke for a moment and lays its colour on the water below
    const glowM = () => ({ map: dot, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: 0 });
    const flatG = new THREE.PlaneGeometry(1, 1); flatG.rotateX(-PI / 2);
    const GL = Array.from({ length: 7 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial(glowM())), wa = new THREE.Mesh(flatG, new THREE.MeshBasicMaterial(glowM())); sp.visible = wa.visible = false; sp.renderOrder = wa.renderOrder = 3; scene.add(sp); scene.add(wa); (ctx.noAO || (ctx.noAO = [])).push(sp, wa); return { sp, wa, t: 9, r: 1 }; });
    const PAL = [[1, .78, .36], [1, .26, .2], [.36, 1, .46], [.42, .62, 1], [1, .36, .86], [1, .95, .82], [.89, .66, .25], [.3, .95, .9]];
    const shells = []; let next = 0, live = 0, until = 0, gap = 0, now = 0, auto = 0, autoT = 0, gi = 0;
    function spawn(x, y, z, vx, vy, vz, c, life, kd, dim = 1) { const i = next, o = i * 3; next = (next + 1) % N; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; vel[o] = vx; vel[o + 1] = vy; vel[o + 2] = vz; base[o] = c[0] * dim; base[o + 1] = c[1] * dim; base[o + 2] = c[2] * dim; age[i] = 0; ttl[i] = life; kind[i] = kd; }
    function launch(big) { const top = 23 + rn() * 15 + (big ? 5 : 0); shells.push({ x: -42 + rn() * 84, z: -50 - rn() * 22, top, t: 0, dur: 1.0 + top * .02, c: PAL[Math.floor(rn() * PAL.length)], c2: PAL[Math.floor(rn() * PAL.length)], kd: rn() < .2 ? 2 : rn() < .28 ? 1 : rn() < .42 ? 3 : 0, big, sx: (rn() - .5) * 5, tr: 0 }); }
    const ball = (x, y, z, n, v, c, life, kd, lift = 0) => { for (let i = 0; i < n; i++) { const u = rn() * 2 - 1, a = rn() * TAU, q = Math.sqrt(1 - u * u), w = v * (.86 + rn() * .22); spawn(x, y, z, q * Math.cos(a) * w, u * w + lift, q * Math.sin(a) * w, c, life * (.8 + rn() * .4), kd); } };
    function burst(s, x, y, z) {
      const sp = (s.big ? 23 : 16.5) * (.9 + rn() * .2);
      if (s.kd === 1) { // a ring, tilted, with a small heart of another colour
        const ax = .5 + rn() * 1.2, ay = rn() * TAU, cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
        for (let i = 0; i < 96; i++) { const a = i / 96 * TAU, px = Math.cos(a), py = Math.sin(a) * cx, pz = Math.sin(a) * sx; spawn(x, y, z, (px * cy + pz * sy) * sp, py * sp, (-px * sy + pz * cy) * sp, s.c, 1.7 + rn() * .4, 0); }
        ball(x, y, z, 46, sp * .36, s.c2, 1.5, 0);
      } else if (s.kd === 2) ball(x, y, z, 170, sp * .78, PAL[0], 3.3, 2, 1.5); // a willow: gold that hangs and drips
      else if (rn() < .35) { ball(x, y, z, s.big ? 120 : 84, sp, s.c, 2.0, s.kd === 3 ? 3 : 0); ball(x, y, z, 60, sp * .55, s.c2, 1.8, 0); } // a peony with a heart of another colour
      else ball(x, y, z, s.big ? 200 : 140, sp, s.c, 2.1, s.kd === 3 ? 3 : 0);
      const g = GL[gi++ % GL.length]; g.t = 0; g.r = sp * (s.kd === 2 ? .62 : .8); g.sp.position.set(x, y, z); g.wa.position.set(x, WY + .06, z); g.sp.material.color.setRGB(s.c[0], s.c[1], s.c[2]); g.wa.material.color.copy(g.sp.material.color);
      if (ctx.fx) { ctx.fx.flash = Math.min(1, ctx.fx.flash + (s.big ? .6 : .38)); ctx.fx.col.setRGB(s.c[0], s.c[1], s.c[2]); }
    }
    // 1 = the evening of 31 December and the first hour and a half of the new year, 2 = the minutes around midnight
    const nye = () => { const d = nl(), m = d.getMonth(), day = d.getDate(), h = d.getHours() + d.getMinutes() / 60; return (m === 11 && day === 31 && h >= 18) ? (h >= 23.97 ? 2 : 1) : (m === 0 && day === 1 && h < 1.5) ? (h < .5 ? 2 : 1) : 0; };
    TICK.push((dt, T) => {
      now = T; autoT -= dt; if (autoT <= 0) { autoT = 15; auto = env.night() > .7 ? nye() : 0; }
      const asked = T < until;
      // a show on request ends with a finale; New Year's Eve itself is busiest around midnight
      if (asked || auto) { gap -= dt; if (gap <= 0) { const fin = asked && until - T < 6; launch(fin || rn() < .3); if (rn() < .35) launch(false); gap = fin ? .12 + rn() * .22 : asked || auto === 2 ? .35 + rn() * .9 : 1.4 + rn() * 3.6; } }
      for (const g of GL) { if (g.t > 2.4) { if (g.sp.visible) g.sp.visible = g.wa.visible = false; continue; } g.t += dt; const e = Math.min(1, g.t / .5), k = 1 - Math.pow(1 - e, 3), f = Math.max(0, 1 - g.t / 2.4);
        g.sp.visible = g.wa.visible = true; g.sp.scale.setScalar(g.r * 2.6 * (.35 + .65 * k)); g.sp.material.opacity = (g.t < .1 ? 1.1 : .34) * f * f; g.wa.scale.set(g.r * 4.6, 1, g.r * 4.6); g.wa.material.opacity = .1 * f * (g.t < .12 ? 1.5 : 1); }
      if (!live && !shells.length) { if (pts.visible) pts.visible = rpts.visible = false; return; }
      pts.visible = true;
      for (let q = shells.length - 1; q >= 0; q--) { const s = shells[q]; s.t += dt; const u = Math.min(1, s.t / s.dur), x = s.x + s.sx * u, y = WY + (s.top - WY) * (1 - (1 - u) * (1 - u)), rise = Math.max(.5, y - (s.py ?? WY)); s.py = y;
        s.tr -= dt; while (s.tr <= 0) { s.tr += .0065; spawn(x + (rn() - .5) * .12, y - rn() * rise, s.z + (rn() - .5) * .12, (rn() - .5) * .6, -1.5 - rn(), (rn() - .5) * .6, PAL[0], .28 + rn() * .3, 9, .42); }
        if (u >= 1) { burst(s, x, y, s.z); shells.splice(q, 1); } }
      const cx = cam.position.x, cyy = cam.position.y, cz = cam.position.z, mir = cyy > 14; rpts.visible = mir; live = 0;
      for (let i = 0; i < N; i++) { if (ttl[i] <= 0) continue; const o = i * 3, d0 = i * TR * 3; age[i] += dt;
        if (age[i] >= ttl[i]) { ttl[i] = 0; rpos[o + 1] = -999; rcol[o] = rcol[o + 1] = rcol[o + 2] = 0; for (let j = 0; j < TR; j++) { dpos[d0 + j * 3 + 1] = -999; dcol[d0 + j * 3] = dcol[d0 + j * 3 + 1] = dcol[d0 + j * 3 + 2] = 0; } continue; }
        live++; const kd = kind[i], dr = Math.max(0, 1 - (kd === 2 ? 1.7 : kd === 9 ? 2.4 : 1.35) * dt); vel[o] *= dr; vel[o + 1] = vel[o + 1] * dr + (kd === 2 ? -2.6 : kd === 9 ? -1.5 : -3.6) * dt; vel[o + 2] *= dr;
        pos[o] += vel[o] * dt; pos[o + 1] += vel[o + 1] * dt; pos[o + 2] += vel[o + 2] * dt;
        const u = age[i] / ttl[i]; let f = (1 - u * u * u) * GAIN; if ((kd === 2 || kd === 3) && u > .45 && Math.sin(T * 43 + i * 7.31) < 0) f *= .15;
        const r = base[o] * f, g = base[o + 1] * f, b = base[o + 2] * f, tl = kd === 9 ? 0 : kd === 2 ? TAIL * 1.6 : TAIL;
        for (let j = 0; j < TR; j++) { const q = d0 + j * 3, w = j ? .62 / j : 1; dpos[q] = pos[o] - vel[o] * tl * j; dpos[q + 1] = pos[o + 1] - vel[o + 1] * tl * j; dpos[q + 2] = pos[o + 2] - vel[o + 2] * tl * j; dcol[q] = r * w; dcol[q + 1] = g * w; dcol[q + 2] = b * w; }
        if (!mir) continue; rcol[o] = r; rcol[o + 1] = g; rcol[o + 2] = b;
        // on the line from the eye to the spark's mirror image, smeared along the view by the ripples
        const my = 2 * WY - pos[o + 1], t = (cyy - WY) / (cyy - my), rx = cx + (pos[o] - cx) * t, rz = cz + (pos[o + 2] - cz) * t;
        if (pos[o + 1] < 1 || rz > -24.7 || rz < -86) { rpos[o + 1] = -999; continue; }
        const dx = rx - cx, dz = rz - cz, dl = Math.hypot(dx, dz) || 1, j = Math.sin(i * 12.9898 + T * 5.3) * (.4 + dl * .012);
        rpos[o] = rx + dx / dl * j; rpos[o + 1] = WY + .05; rpos[o + 2] = rz + dz / dl * j; }
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; if (mir) rgeo.attributes.position.needsUpdate = rgeo.attributes.color.needsUpdate = true;
    });
    return { start(sec) { until = now + Math.max(5, Math.min(600, +sec || 40)); gap = 0; }, stop() { until = 0; }, get on() { return now < until || live > 0 || shells.length > 0; }, get auto() { return auto; } };
  })();

  /* ---------- geese: nine in a V, low over the office and out across the lake, every minute or two by day ---------- */
  { const P3 = [], C3 = [], FL = [], PH = [], B = 9, uT = { value: 0 };
    const tri = (a, b, c, col, fa, fb, fc, ph) => { P3.push(...a, ...b, ...c); for (let q = 0; q < 3; q++) { C3.push(...col); PH.push(ph); } FL.push(fa, fb, fc); };
    const bodyC = [.13, .12, .11], bellyC = [.3, .28, .25], headC = [.03, .03, .035], wingC = [.09, .085, .08], tipC = [.05, .05, .05];
    for (let i = 0; i < B; i++) { const side = i === 0 ? 0 : (i % 2 ? 1 : -1), rank = Math.ceil(i / 2), ox = -rank * 1.5, oz = side * rank * 1.25, oy = ((i * 37) % 5) * .08, ph = i * 1.7, Q = (x, y, z) => [ox + x, oy + y, oz + z];
      const nose = Q(.7, .05, 0), neck = Q(.34, .03, 0), tail = Q(-.44, .02, 0), top = Q(0, .11, 0), bot = Q(0, -.1, 0), L = Q(0, 0, .12), Rr = Q(0, 0, -.12);
      // a long neck stretched out ahead, a body like a spindle
      for (const [a, b] of [[top, L], [L, bot], [bot, Rr], [Rr, top]]) { const cc = a === bot || b === bot ? bellyC : bodyC; tri(neck, a, b, cc, 0, 0, 0, ph); tri(tail, b, a, cc, 0, 0, 0, ph); }
      const n1 = Q(.34, .07, .035), n2 = Q(.34, .07, -.035), n3 = Q(.34, -.02, -.035), n4 = Q(.34, -.02, .035);
      tri(nose, n1, n2, headC, 0, 0, 0, ph); tri(nose, n3, n4, headC, 0, 0, 0, ph); tri(nose, n2, n3, headC, 0, 0, 0, ph); tri(nose, n4, n1, headC, 0, 0, 0, ph);
      // wings: the further from the body, the more they beat
      for (const s of [1, -1]) { const rf = Q(.17, .04, s * .1), rb = Q(-.15, .04, s * .1), mf = Q(.12, .04, s * .5), mb = Q(-.13, .04, s * .5), tip = Q(-.05, .04, s * .92);
        tri(rf, rb, mf, wingC, 0, 0, .46, ph); tri(rb, mb, mf, wingC, 0, .46, .46, ph); tri(mf, mb, tip, tipC, .46, .46, 1, ph); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C3, 3)); g.setAttribute('flap', new THREE.Float32BufferAttribute(FL, 1)); g.setAttribute('ph', new THREE.Float32BufferAttribute(PH, 1)); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide, flatShading: true });
    m.onBeforeCompile = sh => { sh.uniforms.uT = uT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float flap;\nattribute float ph;\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += sin( uT * 8.2 + ph ) * flap * .44 - flap * flap * .06;'); lit(sh); };
    const flock = new THREE.Mesh(g, m); flock.frustumCulled = false; flock.visible = false; flock.castShadow = true; flock.scale.setScalar(1.15); scene.add(flock);
    // two lines across the plot, flown in turn: in from the south-west and out over the water, and back from the north-east
    const LINES = [[[-62, 5.5, 20], [66, 9, -42]], [[70, 8, -38], [-64, 5.5, 10]]];
    let wait = 11, n = 0, u = 0, A = LINES[0][0], Bq = LINES[0][1], len = 1, v = 10;
    TICK.push((dt, T) => { uT.value = T;
      if (!flock.visible) { wait -= dt; if (wait > 0 || env.night() > .55 || env.wet()) return; [A, Bq] = LINES[n++ % 2]; len = Math.hypot(Bq[0] - A[0], Bq[2] - A[2]); v = 9.5 + rn() * 2; u = 0; flock.rotation.y = Math.atan2(-(Bq[2] - A[2]), Bq[0] - A[0]); flock.visible = true; }
      u += v * dt / len; flock.position.set(A[0] + (Bq[0] - A[0]) * u, A[1] + (Bq[1] - A[1]) * u + Math.sin(T * .6) * .3, A[2] + (Bq[2] - A[2]) * u);
      if (u >= 1) { flock.visible = false; wait = 70 + rn() * 70; } });
    ctx.geese = flock;
  }

  /* ---------- two swans on the lake beside the jetty ---------- */
  { const white = R('#d8d4ca', .88), bill = R('#e8762b', .5), blk = R('#1b1b1c', .6);
    const swan = () => { const g = grp(0, 0, 0, 0);
      const body = ico(.27, white, 0, .13, 0, g, 2); body.scale.set(1.55, .64, .95);
      for (const s of [1, -1]) { const w = ico(.21, white, -.08, .24, s * .14, g, 2); w.scale.set(1.5, .52, .46); w.rotation.set(s * .25, s * -.12, .12); }
      const t = cone(.09, .26, white, -.42, .16, 0, 6, g); t.rotation.z = 1.15;
      // the neck in an S, the head level
      const S = [[.27, .2], [.38, .3], [.445, .42], [.455, .55], [.425, .66], [.405, .75], [.44, .825], [.52, .85]];
      for (let i = 0; i < S.length - 1; i++) { const r = .066 - i * .0045; rod([S[i][0], S[i][1], 0], [S[i + 1][0], S[i + 1][1], 0], r, white, g, 8, r - .0045); ico(r, white, S[i][0], S[i][1], 0, g, 1); }
      const h = ico(.068, white, .555, .85, 0, g, 2); h.scale.set(1.35, .95, .95);
      const b = cone(.032, .14, bill, .69, .755, 0, 6, g); b.rotation.z = -PI / 2 - .14; ico(.026, blk, .615, .868, 0, g, 1); for (const s of [1, -1]) ico(.011, blk, .59, .862, s * .05, g, 0);
      bake(g); return g; };
    const A = swan(), Bs = swan(); A.scale.setScalar(1.3); Bs.scale.setScalar(1.18);
    // a slow round over open water east of the jetty; the second follows a little behind and inside
    const at = (g, a, rx, rz, T, i) => { const f = q => [8.6 + Math.cos(q) * rx + Math.sin(q * 3) * .5, -29.9 + Math.sin(q) * rz], [x, z] = f(a), [x2, z2] = f(a + .01);
      g.position.set(x, WY - .035 + Math.sin(T * 1.25 + i * 2) * .012, z); g.rotation.set(0, Math.atan2(-(z2 - z), x2 - x), Math.sin(T * .9 + i) * .02); };
    TICK.push((dt, T) => { const a = T * .034; at(A, a, 6.6, 2.6, T, 0); at(Bs, a - .3, 5.9, 2.1, T, 1); });
    ctx.swans = [A, Bs];
  }

  /* ---------- the robot vacuum: up and down the hall along the north wall. It waits for anyone who crosses, and Carly likes the ride ---------- */
  { const LZ = -10.75, X0 = -12.45, X1 = 12.3, dark = R('#26282c', .28), ring = R('#3b3e45', .5), grey = R('#8e939b', .5);
    const g = grp(X0, LZ, 0, 0);
    cyl(.17, .17, .07, dark, 0, .012, 0, 24, g); cyl(.125, .125, .008, ring, 0, .082, 0, 20, g); cyl(.045, .045, .022, ring, 0, .084, 0, 14, g);
    { const b = tor(.172, .014, grey, 0, .045, 0, PI, g, 5, 14); b.rotation.set(PI / 2, 0, -PI / 2); }
    bake(g);
    const ledM = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x3ddc84, emissiveIntensity: 2.2 }), led = new THREE.Mesh(new THREE.BoxGeometry(.012, .006, .07), ledM); led.position.set(.1, .092, 0); g.add(led);
    // its dock against the wall at the west end
    { const d = grp(X0 - .3, LZ, 0, 0); cbox(.07, .13, .2, .012, dark, 0, 0, 0, d); box(.16, .008, .2, ring, .1, 0, 0, d); bake(d); }
    const HOMEWARD = [[X0 + .6, -10.05], [-7.6, -10.05], [-7.6, -9], [-7.6, -4.8], [-4.0, -5.5], [-4.85, -7.4]], OUT = [[-4.85, -7.4], [-4.0, -5.5], [-7.6, -4.8], [-7.6, -9], [-7.6, -10.05], [X0 + .6, -10.05], [X0 + .12, LZ + .34], 'R'];
    const rider = () => (ctx.pets || []).find(p => p.rider);
    const head = (c, a) => { const h = c.rest.userData.parts && c.rest.userData.parts[0]; if (h) h.rotation.y = a; };
    function goHome(c, rode) { head(c, 0); c.rest.visible = false; c.rest.position.set(c.base[0], c.base[3], c.base[1]); c.rest.rotation.y = c.base[2]; if (rode) { c.walk.position.set(x + .12, 0, LZ + .34); c.walk.rotation.y = 0; } c.walk.visible = true; c.path = [...HOMEWARD, [c.base[0], c.base[1]]]; c.mode = 'go'; }
    let st = 'dock', t = 4, x = X0, yaw = 0, turn = 0, to = X1, runs = 0, riding = null;
    const blocked = () => { const dx = Math.cos(yaw), near = (px, pz) => Math.abs(pz - LZ) < .6 && (px - x) * dx > -.2 && (px - x) * dx < .95;
      for (const a of env.people()) if (a.g && a.g.visible && Math.abs(a.g.position.y) < .5 && near(a.g.position.x, a.g.position.z)) return true;
      const w = env.walker(); return !!w && near(w.x, w.z); };
    TICK.push((dt, T) => { const c = rider();
      // a cat that reaches the dock after the vacuum has left goes back to her sofa
      if (c && c.mode === 'ride' && riding !== c && st !== 'call') goHome(c);
      if (st === 'dock') { t -= dt; ledM.emissive.setHex(0xfff4d6); ledM.emissiveIntensity = 1 + Math.sin(T * 2.2) * .8;
        if (t <= 0) { runs++; to = X1;
          if (c && runs % 2 === 1 && c.mode === 'rest' && c.base[3] > .2) { c.path = OUT.slice(); const q0 = c.path.shift(); c.rest.visible = false; c.walk.visible = true; c.walk.position.set(q0[0], 0, q0[1]); c.walk.rotation.y = c.base[2]; c.mode = 'go'; st = 'call'; t = 75; }
          else st = 'go'; } }
      else if (st === 'call') { t -= dt; ledM.emissive.setHex(0x6aa8ff); ledM.emissiveIntensity = 1.4 + Math.sin(T * 5) * 1.2;
        if (c && c.mode === 'ride') { riding = c; c.walk.visible = false; c.rest.visible = true; st = 'go'; } else if (t <= 0) st = 'go'; }
      else if (st === 'turn') { turn += dt; yaw = PI * Math.min(1, turn / 1.6); if (turn >= 1.6) st = 'go'; }
      else if (st === 'turn2') { turn += dt; yaw = PI * Math.max(0, 1 - turn / 1.6); if (turn >= 1.6) { st = 'dock'; yaw = 0; t = 40 + rn() * 30; if (riding) { goHome(riding, true); riding = null; } } }
      else { const far = Math.abs(to - x);
        if (blocked()) { ledM.emissive.setHex(0xffa62b); ledM.emissiveIntensity = Math.sin(T * 9) > 0 ? 2.6 : .4; }
        else { ledM.emissive.setHex(0x3ddc84); ledM.emissiveIntensity = 2.2; x += Math.sign(to - x) * Math.min(far, .36 * Math.min(1, .25 + far * 1.5) * dt); }
        if (Math.abs(to - x) < .004) { turn = 0; if (to === X1) { st = 'turn'; to = X0; } else st = 'turn2'; } }
      g.position.x = x; g.rotation.y = -yaw + (st === 'go' ? Math.sin(T * 1.7) * .03 : 0);
      if (riding) { riding.rest.position.set(x - Math.cos(yaw) * .015, .088, LZ - Math.sin(yaw) * .015); riding.rest.rotation.y = PI / 2 - yaw; head(riding, Math.sin(T * .55) * .7); }
    });
    ctx.vacuum = g;
  }

  /* ---------- steam: over the whirlpool, and a wisp at the espresso machine ---------- */
  { const SRC = [[12.3, .56, -18.75, .72, 34, 1.5, .72], [13.5, 1.38, -3.66, .05, 7, .5, .2]], N = SRC.reduce((s, q) => s + q[4], 0);
    const pos = new Float32Array(N * 3), al = new Float32Array(N), sz = new Float32Array(N), seed = new Float32Array(N), src = new Uint8Array(N);
    { let i = 0; SRC.forEach((q, si) => { for (let j = 0; j < q[4]; j++, i++) { src[i] = si; seed[i] = rn(); } }); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('al', new THREE.BufferAttribute(al, 1)); geo.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
    const U = { map: { value: dot }, sc: { value: 600 }, tint: { value: new THREE.Color(1, 1, 1) } };
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
      vertexShader: 'attribute float al; attribute float sz; uniform float sc; varying float vA; void main(){ vA = al; vec4 mv = modelViewMatrix * vec4( position, 1. ); gl_PointSize = sz * sc / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 tint; varying float vA; void main(){ float a = texture2D( map, gl_PointCoord ).a * vA; if ( a < .003 ) discard; gl_FragColor = vec4( tint, a ); }' });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 3; scene.add(pts);
    TICK.push((dt, T) => { U.sc.value = renderer.domElement.height / (2 * Math.tan(cam.fov * PI / 360)); U.tint.value.setScalar(1 - env.night() * .45);
      for (let i = 0; i < N; i++) { const q = SRC[src[i]], life = 3.2 + seed[i] * 2.4, u = ((T + seed[i] * 40) % life) / life, a = seed[i] * 91.7, r = q[3] * Math.sqrt((seed[i] * 7.13) % 1), o = i * 3;
        pos[o] = q[0] + Math.cos(a) * r + Math.sin(T * .5 + a) * .12 * u; pos[o + 1] = q[1] + u * q[5]; pos[o + 2] = q[2] + Math.sin(a) * r + Math.cos(T * .4 + a * 1.3) * .12 * u;
        al[i] = Math.sin(u * PI) * .34; sz[i] = q[6] * (.6 + u * .9); }
      geo.attributes.position.needsUpdate = geo.attributes.al.needsUpdate = geo.attributes.sz.needsUpdate = true; });
  }

  return { fireworks: sec => FW.start(sec), stopFireworks: () => FW.stop(), get fireworksOn() { return FW.on; }, get fireworksAuto() { return FW.auto; } };
}
