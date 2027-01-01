// The garden: a padel court where the firs stood on the east lawn, the path to it, a fire pit and a boules lane in the west, and the gold balloons of the new year.
import * as THREE from 'three';

const PI = Math.PI, gY = -.3;
const hs = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// the court, seen from above: its middle, half its width and length, the height of the turf. people.js and padel.js play on it
export const COURT = { x: 21.7, z: -13.6, w: 4, l: 8, y: gY + .075 };
export const inCourt = (x, z, m = 0) => Math.abs(x - COURT.x) < COURT.w + m && Math.abs(z - COURT.z) < COURT.l + m;
// firs that would stand on the court or in the seating are built for the seeded stream and then taken out
export const treeFree = (x, z) => (x > 14.4 && x < 28.4 && z > -23.9 && z < .6);

// a fire: a sheet with a drifting noise that always looks at the camera, and sparks. For the bowl on the terrace (fun.js)
export function vlam(k, ctx, x, y, z, w = .95, h = 1.35) { const { std, ico, dynamic } = k, TICK = ctx.TICK || (ctx.TICK = []);
  return dynamic(() => { const U = { uT: { value: 0 }, uK: { value: 1 } }, fm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `varying vec2 vU; uniform float uT, uK;
      float h( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
      float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h( i ), h( i + vec2( 1., 0. ) ), f.x ), mix( h( i + vec2( 0., 1. ) ), h( i + vec2( 1., 1. ) ), f.x ), f.y ); }
      float fb( vec2 p ) { float s = 0., a = .5; for ( int i = 0; i < 4; i ++ ) { s += a * n( p ); p = p * 2.03 + 7.1; a *= .5; } return s; }
      void main() { float x = ( vU.x - .5 ) * 2., y = vU.y, q = fb( vec2( x * 2.1, y * 2.4 - uT * 1.9 ) ), q2 = fb( vec2( x * 4.3 + 3., y * 4.2 - uT * 3.1 ) );
        float w = .78 * pow( 1. - y, .75 ) * ( .5 + .5 * smoothstep( 0., .2, y ) ), xx = x + ( q - .48 ) * 1.5 * y;
        float f = 1. - smoothstep( .1, 1., abs( xx ) / max( w, .001 ) ); f *= 1. - smoothstep( .35, 1., y + ( q2 - .5 ) * .9 ); f = clamp( f * ( .55 + q * 1.3 ), 0., 1. );
        vec3 c = mix( vec3( .75, .07, .0 ), vec3( 1., .42, .04 ), smoothstep( .08, .45, f ) ); c = mix( c, vec3( 1., .86, .42 ), smoothstep( .5, .95, f ) );
        gl_FragColor = vec4( c * f * 2.1 * uK, f ); }` });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fm); fl.position.set(x, y + h * .46, z); fl.castShadow = false; fl.renderOrder = 3; k.scene.add(fl); (ctx.noAO || (ctx.noAO = [])).push(fl);
    fl.onBeforeRender = (rr, ss, cam) => { const dx = cam.position.x - x, dz = cam.position.z - z, dy = cam.position.y - y; fl.rotation.set(0, Math.atan2(dx, dz), 0, 'YXZ'); fl.rotation.x = -Math.atan2(dy, Math.hypot(dx, dz)) * .6; fl.updateMatrixWorld(); };
    const NV = 14, vg = new THREE.BufferGeometry(), vp = new Float32Array(NV * 3), vk = new THREE.Points(vg, new THREE.PointsMaterial({ color: '#ff9a3a', size: .035, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending })); vg.setAttribute('position', new THREE.BufferAttribute(vp, 3)); vk.frustumCulled = false; k.scene.add(vk); ctx.noAO.push(vk); let tt = 0;
    TICK.push(dt => { tt += dt; U.uT.value = tt; for (let i = 0; i < NV; i++) { const u = (tt * .33 + i / NV) % 1, a = hs(i) * 6.28 + u * 2.4, r = .06 + u * .26 * hs(i + 30); vp[i * 3] = x + Math.cos(a) * r; vp[i * 3 + 1] = y + .1 + u * 1.35 * h; vp[i * 3 + 2] = z + Math.sin(a) * r; } vg.attributes.position.needsUpdate = true; });
    (ctx.NIGHT || (ctx.NIGHT = [])).push(n => { U.uK.value = .75 + .55 * n; }); return fl; }); }

export function buildTuin(k, M, P1, ctx, W) {
  const { R, std, box, cbox, cyl, cylS, ico, tor, lathe, pic, grp, rod, beam, ctex, ctexMat, ctexAlpha, dynamic } = k;
  const noSh = o => { o.castShadow = false; return o; }, zwart = R('#1d2024', .45, .3), staal = R('#2a2e34', .5), SOLID = ctx.SOLID || (ctx.SOLID = []), NIGHT = ctx.NIGHT || (ctx.NIGHT = []), TICK = ctx.TICK || (ctx.TICK = []);
  const glows = []; // round pools of light on the grass, only after dark (one mesh, made at the end)
  const glowM = new THREE.MeshBasicMaterial({ map: ctex(128, 128, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 2, W / 2, W / 2, W / 2); g.addColorStop(0, 'rgba(255,224,170,1)'); g.addColorStop(.35, 'rgba(244,206,140,.42)'); g.addColorStop(1, 'rgba(230,190,120,0)'); c.clearRect(0, 0, W, W); c.fillStyle = g; c.fillRect(0, 0, W, W); }), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const glow = (x, y, z, r) => glows.push([x, y, z, r]);

  /* ---------- the padel court ---------- */
  {
    const { x: cx, z: cz, w, l, y: cy } = COURT, g = grp(cx, cz, 0, 0), T0 = cy, GH = 2.4, MH = 3.3; // top of the glass, top of the mesh
    const line = '#f3f6f8', pxm = 128;
    const turfT = ctex(1024, 2048, (c, W, H) => {
      c.fillStyle = '#1b529f'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.028)' : 'rgba(0,0,0,.035)'; c.fillRect(i * W / 16, 0, W / 16, H); } // the brush went up and down
      for (let i = 0; i < 90; i++) { const x = hs(i) * W, y = hs(i + 200) * H, r = 60 + hs(i + 400) * 220, gr = c.createRadialGradient(x, y, 0, x, y, r), d = hs(i + 600) > .5; gr.addColorStop(0, d ? 'rgba(6,28,66,.1)' : 'rgba(226,214,184,.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); } // sand that drifted
      for (let i = 0; i < 9000; i++) { const s = hs(i * 1.7) * 1.4 + .8; c.fillStyle = hs(i * 2.3) > .45 ? 'rgba(226,218,196,.1)' : 'rgba(4,22,58,.15)'; c.fillRect(hs(i + .3) * W, hs(i + .7) * H, s, s * 1.6); }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,.2)'; c.font = '700 190px Jost, sans-serif'; c.fillText('W&V', W / 2, 1.2 * pxm); c.fillText('W&V', W / 2, H - 1.2 * pxm);
      c.fillStyle = line; const lw = 5.5, ser = 5.56 * pxm, mid = H / 2; for (const s of [-1, 1]) c.fillRect(0, mid + s * ser - lw / 2, W, lw); c.fillRect(W / 2 - lw / 2, mid - ser - .16 * pxm, lw, ser * 2 + .32 * pxm); });
    turfT.anisotropy = 8;
    const turf = std('padel', { color: '#ffffff', roughness: .94, map: turfT, emissive: '#ffffff', emissiveMap: turfT, emissiveIntensity: 0 });
    noSh(box(w * 2 + .7, .05, l * 2 + .7, R('#cfc8ba', .85), 0, gY - .005, 0, g)); noSh(box(w * 2 + .16, .03, l * 2 + .16, R('#8f9297', .7), 0, gY + .04, 0, g)); // concrete rim
    noSh(box(w * 2, .012, l * 2, turf, 0, T0 - .012, 0, g));
    const glas = std('padelGlas', { physical: true, color: '#7f9f98', roughness: .03, transparent: true, opacity: .09, depthWrite: false, envMapIntensity: 1.5 }), rand = R('#b9dcd2', .2);
    const gaas = ctexAlpha(128, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(24,27,31,.92)'; for (let i = 0; i < 16; i++) { c.fillRect(i * 8, 0, 1.7, H); c.fillRect(0, i * 8, W, 1.7); } }, { double: true, rough: .6 }); gaas.map.wrapS = gaas.map.wrapT = THREE.RepeatWrapping; gaas.userData.wuv = .8; gaas.name = 'padelGaas';
    const post = (x, z, h) => cbox(.085, h, .085, .012, zwart, x, T0 - .02, z, g);
    const pane = (x0, z0, x1, z1, y0, y1, m) => { const len = Math.hypot(x1 - x0, z1 - z0) - .1, o = pic(len, y1 - y0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x0 === x1 ? PI / 2 : 0, g); noSh(o); return o; };
    const glasP = (x0, z0, x1, z1, h) => { const len = Math.hypot(x1 - x0, z1 - z0) - .11, al = x0 === x1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; noSh(box(al ? .014 : len, h - .03, al ? len : .014, glas, mx, T0 + .03, mz, g)); noSh(box(al ? .018 : len, .012, al ? len : .018, rand, mx, T0 + h - .008, mz, g));
      for (const t of [-.5, .5]) noSh(box(al ? .018 : .012, h - .03, al ? .012 : .018, rand, al ? mx : mx + t * len, T0 + .03, al ? mz + t * len : mz, g)); };
    const rail = (x0, z0, x1, z1, y, s = .05) => { const al = x0 === x1, len = Math.hypot(x1 - x0, z1 - z0); box(al ? s : len, s, al ? len : s, zwart, (x0 + x1) / 2, y - s / 2, (z0 + z1) / 2, g); };
    for (const s of [-1, 1]) { // the two back walls: four panes with mesh above
      for (let i = -2; i <= 2; i++) post(i * 2, s * l, MH + .04); for (let i = -2; i < 2; i++) { glasP(i * 2, s * l, i * 2 + 2, s * l, GH); pane(i * 2, s * l, i * 2 + 2, s * l, T0 + GH + .04, T0 + MH, gaas); }
      rail(-w, s * l, w, s * l, T0 + MH); rail(-w, s * l, w, s * l, T0 + GH + .025, .035);
      for (const e of [-1, 1]) { // the sides step down: a high pane, a lower one, then mesh as far as the opening at the net
        const x = e * w, z = [8, 6.4, 4.8, 3.2, 1.6]; post(x, s * 6.4, MH + .04); post(x, s * 4.8, GH + .04); post(x, s * 3.2, GH + .04); post(x, s * 1.6, GH + .04);
        glasP(x, s * z[0], x, s * z[1], GH); pane(x, s * z[0], x, s * z[1], T0 + GH + .04, T0 + MH, gaas); rail(x, s * z[0], x, s * z[1], T0 + MH); rail(x, s * z[0], x, s * z[1], T0 + GH + .025, .035);
        glasP(x, s * z[1], x, s * z[2], 1.6); pane(x, s * z[1], x, s * z[2], T0 + 1.64, T0 + GH, gaas); rail(x, s * z[1], x, s * z[2], T0 + 1.625, .035);
        for (let i = 2; i < 4; i++) pane(x, s * z[i], x, s * z[i + 1], T0 + .05, T0 + GH, gaas); rail(x, s * 6.4, x, s * 1.6, T0 + GH + .02); rail(x, s * 4.8, x, s * 1.6, T0 + .07, .035); rail(x, s * 4.8, x, s * 1.6, T0 + 1.25, .03); } }
    // the net: two posts, a fine black mesh, a white band that hangs a little, a strap in the middle
    { const net = ctexAlpha(128, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(14,16,19,.95)'; for (let i = 0; i < 16; i++) { c.fillRect(i * 8, 0, 2, H); c.fillRect(0, i * 8, W, 2); } }, { double: true, rough: .8 }); net.map.wrapS = net.map.wrapT = THREE.RepeatWrapping; net.userData.wuv = .6; net.name = 'padelNet';
      for (const e of [-1, 1]) { cyl(.04, .045, .96, zwart, e * (w - .1), T0, 0, 12, g); cyl(.05, .05, .02, R('#d7dade', .3, .8), e * (w - .1), T0 + .96, 0, 12, g); }
      const hN = x => .88 + .045 * (x / w) ** 2, wit = R('#f4f6f7', .8), NX = 8; noSh(pic(w * 2 - .24, .86, net, 0, T0 + .44, 0, 0, g));
      for (let i = 0; i < NX; i++) { const a = -w + .1 + i * (w * 2 - .2) / NX, b = a + (w * 2 - .2) / NX; beam([a, T0 + hN(a) - .02, 0], [b, T0 + hN(b) - .02, 0], .07, .022, wit, g); } box(.05, .86, .026, wit, 0, T0, 0, g); noSh(box(w * 2 - .24, .02, .02, zwart, 0, T0 + .02, 0, g)); }
    // floodlights: four slim masts with a flat lamp that looks inwards
    const led = std('padelLed', { color: '#f2f5fa', emissive: '#eaf1ff', emissiveIntensity: .1, roughness: .4 });
    for (const e of [-1, 1]) for (const s of [-1, 1]) { const x = e * (w + .28), z = s * 4.8; cyl(.045, .065, 5.2, zwart, x, gY, z, 10, g); cbox(.26, .03, .26, .01, zwart, x, gY + .03, z, g); const a = grp(x, z, 0, gY + 5.2, g); a.rotation.z = e * .34; cbox(.62, .05, .34, .015, zwart, -e * .22, 0, 0, a); noSh(box(.54, .012, .28, led, -e * .22, -.014, 0, a)); for (let i = 0; i < 5; i++) noSh(box(.012, .03, .32, zwart, -e * .22 - .22 + i * .11, .05, 0, a)); }
    const P = ctx.plight(cx, 4.6, cz, 16, 3.3); if (P) { P.color.set('#eaf1ff'); P.userData.nacht = 1; }
    NIGHT.push(n => { const q = Math.max(0, n - .2) / .8; led.emissiveIntensity = .1 + 4.2 * q; turf.emissiveIntensity = (P ? .2 : .44) * q; });
    // a scoreboard on the far side, above the mesh: the names and the points of whoever is playing (padel.js fills it in)
    const B = { a: 'W&V', b: 'PADEL', pa: '0', pb: '0', ga: 0, gb: 0, on: false };
    const teken = (c, W, H) => { c.fillStyle = '#0c0e11'; c.fillRect(0, 0, W, H); c.textBaseline = 'middle'; c.textAlign = 'left';
      if (!B.on) { c.textAlign = 'center'; c.fillStyle = '#f5f7fa'; c.font = '700 74px Jost, sans-serif'; c.fillText('W&V PADEL', W / 2, 74); c.fillStyle = '#d7ee3a'; c.font = '500 34px Jost, sans-serif'; c.fillText('baan vrij', W / 2, 142); return; }
      [[B.a, B.ga, B.pa], [B.b, B.gb, B.pb]].forEach(([n, gm, p], i) => { const y = 52 + i * 88; c.textAlign = 'left'; c.fillStyle = '#f5f7fa'; c.font = `600 ${n.length > 12 ? 40 : 50}px Jost, sans-serif`; c.fillText(n, 26, y + 2); c.textAlign = 'center'; c.fillStyle = '#d7ee3a'; c.font = '700 66px Jost, sans-serif'; c.fillText(String(gm), 452, y + 3); c.fillStyle = '#ffb02e'; c.fillText(String(p), 562, y + 3); });
      c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(20, H / 2 - 1, W - 40, 2); }, bordT = ctex(640, 192, teken);
    const bordM = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: bordT, emissiveIntensity: 1, roughness: .35 });
    for (const e of [-1, 1]) rod([e * .9, T0 + MH, -l], [e * .9, T0 + MH + .25, -l], .025, zwart, g, 6); cbox(2.72, .88, .09, .02, zwart, 0, T0 + MH + .16, -l, g); noSh(pic(2.6, .78, bordM, 0, T0 + MH + .6, -l + .05, 0, g));
    ctx.padelBord = o => { Object.assign(B, o); teken(bordT.image.getContext('2d'), 640, 192); bordT.needsUpdate = true; };
    // along the side: a bench with a bag, towels and bottles, a basket of balls
    { const b = grp(-w - .7, 3.5, PI / 2, gY + .02, g); for (let i = 0; i < 3; i++) cbox(1.7, .035, .11, .008, M.wood, 0, .42, -.13 + i * .13, b); for (const s of [-1, 1]) { box(.05, .42, .36, zwart, s * .7, 0, 0, b); }
      const tas = cbox(.62, .26, .28, .09, R('#15171b', .6), -.38, .455, 0, b); tas.rotation.y = .12; box(.42, .012, .3, R('#d7ee3a', .6), -.38, .6, .0, b).rotation.y = .12; cbox(.34, .05, .26, .02, R('#f4f2ec', .95), .22, .455, 0, b); for (const [x, c] of [[.55, '#2f9fd0'], [.68, '#f0592a']]) { cyl(.033, .033, .17, R(c, .3), x, .455, .02, 10, b); cyl(.02, .024, .035, zwart, x, .625, .02, 8, b); }
      const m = grp(-w - .72, 2.0, .3, gY + .02, g); lathe('balmand', [[.15, 0], [.19, .3], [.2, .34], [.185, .34], [.14, .02], [.001, .02]], staal, 0, .0, 0, 14, m); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .035 * Math.sqrt(i); noSh(ico(.033, R('#d7ee3a', .8), Math.cos(a) * r * 1.0, .33 + (i % 3) * .018, Math.sin(a) * r, m, 1)); } }
    for (const [x, z] of [[3.4, 7.5], [-3.55, -7.3], [3.1, -7.62]]) noSh(ico(.033, R('#d7ee3a', .8), x, T0 + .033, z, g, 1));
    // whoever walks there keeps outside the glass, and can go in at the net
    const wal = (x0, z0, x1, z1) => SOLID.push([cx + x0, cz + z0, cx + x1, cz + z1]); for (const s of [-1, 1]) { wal(-w, s * l, w, s * l); for (const e of [-1, 1]) wal(e * w, s * l, e * w, s * 1.6); }
    // a low hedge behind the court
    { const H = ctx.HEDGES || (ctx.HEDGES = []); H.push([cx + w + 1.05, cx + w + 1.65, gY + .04, gY + .95, cz - l - .2, cz + l + .2]); }
  }

  /* ---------- the path: from the wellness door past the court to the cars ---------- */
  const { N, E } = W.NAV, SP = W.SPOTS, S = (x, z, r, act, at, o = {}) => ({ x, z, r, act, at, ...o });
  { const { x: cx, z: cz } = COURT;
    Object.assign(N, { pdB: [14.85, -20.62], pdC: [15.02, -19.5], pdD: [16.2, -17.5], pdN: [16.25, -14.8], pdS: [16.25, -12.4], pdW: [16.05, -9.9], pdNi: [18.5, -14.9], pdSi: [18.5, -12.3] });
    E.push(['wlS', 'pdB'], ['pdB', 'pdC'], ['pdC', 'pdD'], ['pdD', 'pdN'], ['pdN', 'pdS'], ['pdS', 'pdW'], ['pdN', 'pdNi'], ['pdS', 'pdSi']);
    SP.padel = [S(cx - 1.9, cz + 5.4, PI, 'padel', 'pdSi'), S(cx + 1.9, cz - 5.4, 0, 'padel', 'pdNi'), S(cx + 1.9, cz + 5.4, PI, 'padel', 'pdSi'), S(cx - 1.9, cz - 5.4, 0, 'padel', 'pdNi')];
    SP.tribune = [-8.8, -10.85].map(z => S(14.98, z, PI / 2, 'kijk', 'pdW', { pre: [[15.75, z]] })); }
  {
    const teg = R('#c9c3b6', .8), tegD = R('#b9b2a4', .85); let n = 0;
    const tile = (x, z, ry = 0, w = 1.15, d = .52) => { const o = cbox(w, .055, d, .012, n++ % 3 ? teg : tegD, x, gY - .018, z); o.rotation.y = ry; noSh(o); return o; };
    cbox(1.3, .15, .36, .012, R('#9a6b42', .75), 14.95, gY + .0, -20.02); // a step down from the deck
    tile(14.98, -19.42); tile(15.18, -18.78, .25); tile(15.55, -18.15, .5); tile(15.98, -17.55, .4); tile(16.2, -16.88, .12); for (let z = -16.2; z < -5.2; z += .68) tile(16.25, z);
    for (const z of [-14.75, -12.45]) tile(17.12, z, PI / 2, .9, .5);
    // low lights along it
    const ring = M.bulb; for (const [x, z] of [[14.35, -18.5], [15.35, -16.4], [15.35, -12.6], [15.35, -8.6], [15.35, -5.7]]) { cyl(.045, .05, .5, zwart, x, gY, z, 12); noSh(cyl(.046, .046, .05, ring, x, gY + .5, z, 12)); cyl(.055, .055, .025, zwart, x, gY + .55, z, 12); glow(x, gY + .03, z, 1.5); }
    // a small wooden stand against the wall: two steps with cushions, for whoever comes to watch
    { const g = grp(14.72, -9.9, PI / 2, gY), hout = R('#a9744a', .6), zij = R('#3a2619', .5); for (const [z, h, d] of [[.22, .42, .56], [-.34, .84, .56]]) { for (let i = 0; i < 3; i++) cbox(3.1, .04, .17, .008, hout, 0, h, z - .18 + i * .18, g); for (const x of [-1.5, 0, 1.5]) box(.06, h, d - .06, zij, x, 0, z, g); box(3.0, .03, .03, zij, 0, h - .05, z + .27, g); }
      for (const [x, z, h, c] of [[-1.1, .2, .46, '#33475e'], [-.45, .2, .46, '#d8d0c0'], [.95, .2, .46, '#b9683a'], [.5, -.34, .88, '#33475e'], [-1.0, -.34, .88, '#d8d0c0']]) noSh(k.add(k.G('kussen', () => new THREE.BoxGeometry(.44, .07, .42, 1, 1, 1)), R(c, .95), x, h + .035, z, g)); }
  }

  /* ---------- west lawn: a putting green with three holes and a bunker. In December the sleigh stands here (fun.js) ---------- */
  if (!ctx.XMAS) {
    const fx = -17.45, fz = 4.25, g = grp(fx, fz, 0, gY);
    const ring = (pts, sc = 1, ox = 0, oz = 0, n = 64) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x * sc + ox, 0, z * sc + oz)), true, 'centripetal').getPoints(n).slice(0, -1);
    const plak = (key, pts) => k.G(key, () => { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p.x, -p.z))), q = new THREE.ShapeGeometry(sh, 1); q.rotateX(-PI / 2); return q.toNonIndexed(); });
    const GR = [[-1.75, -2.75], [-.3, -3.25], [1.45, -2.8], [1.95, -1.1], [1.25, .45], [1.75, 2.0], [.75, 3.25], [-1.1, 3.05], [-2.05, 1.5], [-1.5, -.5]], BU = [[.1, -.85], [.85, -.55], [1.0, .2], [.55, .95], [-.35, .85], [-.85, .15], [-.6, -.6]];
    const maai = ctex(512, 512, (c, H) => { const q = 512; c.fillStyle = '#6cb34d'; c.fillRect(0, 0, q, q); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? 'rgba(255,255,220,.085)' : 'rgba(0,40,0,.09)'; c.fillRect(i * 128, j * 128, 128, 128); } for (let i = 0; i < 9000; i++) { const v = hs(i * 1.7); c.fillStyle = v < .5 ? 'rgba(30,80,20,.13)' : 'rgba(190,230,140,.13)'; c.fillRect(hs(i + .2) * q, hs(i + .6) * q, 1.4, 3.4); } }); maai.wrapS = maai.wrapT = THREE.RepeatWrapping;
    const green = std('puttgreen', { color: '#ffffff', roughness: 1, map: maai }); green.userData.wuv = 3.2; const rand = std('puttrand', { color: '#7f9d63', roughness: 1, map: maai }); rand.userData.wuv = 2.1;
    noSh(k.add(plak('greenrand', ring(GR, 1.17)), rand, 0, .012, 0, g)); noSh(k.add(plak('green', ring(GR)), green, 0, .024, 0, g));
    const zand = ctexMat(512, 512, (c, H) => { c.fillStyle = '#e6d6ae'; c.fillRect(0, 0, H, H); for (let i = 0; i < 42; i++) { c.strokeStyle = i % 2 ? 'rgba(150,126,82,.24)' : 'rgba(255,250,232,.35)'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= H; x += 32) c.lineTo(x, i * 12.4 + Math.sin(x / 70) * 7); c.stroke(); } for (let i = 0; i < 4000; i++) { c.fillStyle = hs(i) < .5 ? 'rgba(140,116,76,.22)' : 'rgba(255,252,240,.3)'; c.fillRect(hs(i + .3) * H, hs(i + .7) * H, 2, 2); } }, 0, 1); zand.map.wrapS = zand.map.wrapT = THREE.RepeatWrapping; zand.userData.wuv = 2;
    { const bx = 1.62, bz = .1; noSh(k.add(plak('bunkerrand', ring(BU, 1.12, bx, bz, 40)), R('#4d7f38', 1), 0, .03, 0, g)); noSh(k.add(plak('bunker', ring(BU, 1, bx, bz, 40)), zand, 0, .036, 0, g)); rod([bx - .5, .06, bz + .5], [bx + .55, .07, bz - .25], .012, M.woodL, g, 5); cbox(.42, .03, .05, .006, M.woodK, bx + .6, .05, bz - .29, g).rotation.y = .95; }
    const HOLE = [[-.55, -2.35, '#ff6b4a', '1'], [.95, -1.75, '#15171b', '2'], [-1.0, 2.15, '#e3ac3a', '3']];
    for (const [x, z, c, n] of HOLE) { noSh(cyl(.075, .075, .006, R('#f2efe6', .6), x, .022, z, 18, g)); noSh(cyl(.06, .06, .004, R('#0a0d09', 1), x, .027, z, 18, g)); rod([x, .02, z], [x, 1.45, z], .011, R('#f4f2ec', .4), g, 6);
      const vl = noSh(k.add(k.G('golfvlag', () => { const q = new THREE.BufferGeometry(), P = [], n2 = 6; for (let i = 0; i < n2; i++) { const a = i / n2, b = (i + 1) / n2, y = u => .17 * (1 - u), w = u => Math.sin(u * 5) * .035; for (const [p, q2, r] of [[[a, y(a)], [b, -y(b)], [a, -y(a)]], [[a, y(a)], [b, y(b)], [b, -y(b)]]]) for (const [u, yy] of [p, q2, r]) P.push(u * .52, yy, w(u)); } for (let i = P.length - 9; i >= 0; i -= 9) P.push(P[i + 6], P[i + 7], P[i + 8], P[i + 3], P[i + 4], P[i + 5], P[i], P[i + 1], P[i + 2]); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.computeVertexNormals(); return q; }), R(c, .8), x + .01, 1.27, z, g)); vl.rotation.y = -.35 + hs(x) * .3; }
    for (const [x, z] of [[.1, 1.2], [.35, 1.05], [-.2, 1.45], [1.35, .15]]) noSh(ico(.027, R('#fbfaf6', .35), x, .05, z, g, 2));
    // a stand bag with clubs, two white garden chairs, a small table with lemonade
    { const q = grp(-2.35, .35, .7, .02, g), b = cyl(.14, .12, .78, R('#15171b', .6), 0, .06, 0, 14, q); b.rotation.x = -.22; const r2 = tor(.137, .016, R('#e3ac3a', .4), 0, .82, -.085, PI * 2, q, 5, 18); r2.rotation.x = PI / 2 - .22; cbox(.15, .3, .08, .03, R('#24272c', .6), 0, .2, .13, q); for (const s of [-1, 1]) rod([s * .1, .74, -.02], [s * .26, 0, .34], .009, M.steel, q, 5); for (let i = 0; i < 7; i++) { const a = i * .9, x = Math.cos(a) * .07, z = Math.sin(a) * .07 - .09; rod([x, .78, z], [x * 1.3, 1.06 + (i % 3) * .05, z * 1.1 - .06], .007, M.steel, q, 4); cbox(.07, .045, .03, .01, i % 3 ? M.steel : R('#15171b', .3), x * 1.3, 1.05 + (i % 3) * .05, z * 1.1 - .07, q).rotation.y = a; } }
    const adir = (x, z, r, c, plaid) => { const q = grp(x, z, r, .0, g), m = R(c, .6);
      for (let i = 0; i < 5; i++) { const s = cbox(.54, .022, .088, .005, m, 0, .345 - i * .026, .24 - i * .1, q); s.rotation.x = -.26; }
      for (let i = -2; i <= 2; i++) { const h = .86 - Math.abs(i) * .075, b = box(.098, h, .02, m, 0, 0, 0, q); b.rotation.set(-.36, 0, -i * .035); b.position.set(i * .107, .2 + h / 2 * Math.cos(.36), -.2 - h / 2 * Math.sin(.36)); }
      for (const s of [-1, 1]) { cbox(.125, .022, .74, .005, m, s * .335, .53, -.02, q); box(.03, .53, .1, m, s * .31, 0, .27, q); const l = box(.03, .1, .95, m, s * .262, .15, -.13, q); l.rotation.x = -.3; box(.03, .5, .05, m, s * .31, .03, -.33, q); } const d = box(.66, .07, .022, m, 0, .5, -.36, q); d.rotation.x = -.36;
      if (plaid) { const p2 = cbox(.42, .46, .03, .012, R(plaid, .98), .04, .46, -.325, q); p2.rotation.x = -.36; } };
    adir(-2.55, -2.35, 1.25, '#f4f2ec', '#a8553a'); adir(-2.75, -1.1, 1.5, '#f4f2ec', 0); { const q = grp(-2.95, -1.72, 0, 0, g); cyl(.2, .18, .4, R('#8d5f3a', .9), 0, 0, 0, 14, q); cyl(.202, .202, .012, R('#c99a68', .8), 0, .4, 0, 14, q); for (const [x, z] of [[.07, .05], [-.07, -.04]]) { noSh(cyl(.03, .026, .12, M.glassT, x, .412, z, 9, q)); noSh(cyl(.026, .023, .09, R('#f2c94c', .3), x, .416, z, 9, q)); } }
    for (const [x, z, ry] of [[1.35, -4.75, .2], [1.0, -4.05, .35]]) { const o = cbox(.95, .05, .46, .012, R('#c9c3b6', .8), x, -.012, z, g); o.rotation.y = ry; noSh(o); }
    for (const [x, z] of [[2.25, -3.3], [-2.5, 3.1], [2.3, 2.9]]) { cyl(.045, .05, .5, zwart, x, 0, z, 12, g); noSh(cyl(.046, .046, .05, M.bulb, x, .5, z, 12, g)); cyl(.055, .055, .025, zwart, x, .55, z, 12, g); glow(fx + x, gY + .05, fz + z, 1.5); }
    // two places to putt: a club that swings along and a ball that rolls to the hole (people.js moves them)
    N.tM = [-16.45, -3.5]; N.tS = [-16.35, -1.3]; N.gfA = [-16.25, .1]; N.gfB = [-16.9, 1.75]; E.push(['tO', 'tM'], ['tM', 'tS'], ['tS', 'gfA'], ['gfA', 'gfB']);
    SP.putt = [[.35, .35, 0], [-.3, .15, 2]].map(([x, z, h], i) => { const [hx, hz] = HOLE[h], bx = x, bz = z, a = Math.atan2(hx - bx, hz - bz), r = a + PI / 2; // he stands beside the ball, the hole to his left
      const px = bx - Math.sin(r) * .44, pz = bz - Math.cos(r) * .44, q = dynamic(() => { const o = grp(fx + bx, fz + bz, a, gY + .03), c = grp(0, 0, 0, 0, o); c.position.y = .92; rod([0, -.9, -.02], [0, .02, -.02], .0075, M.steel, c, 6); cyl(.013, .012, .2, R('#15171b', .7), 0, -.14, -.02, 7, c); cbox(.035, .035, .1, .008, R('#c9ced4', .25, .9), 0, -.905, -.02, c).rotation.y = PI / 2; const b = noSh(ico(.027, R('#fbfaf6', .35), 0, .027, .05, o, 2)); o.visible = false; return { o, c, b }; });
      return S(fx + px, fz + pz, r, 'putt', 'gfB', { prop: q.o, club: q.c, bal: q.b, ver: Math.hypot(hx - bx, hz - bz) }); });
  }

  /* ---------- a boules lane along the west wall ---------- */
    { const q = grp(-18.3, -16.9, 0, gY), biels = R('#5a3d28', .9), sch = ctexMat(256, 1024, (c, W, H) => { c.fillStyle = '#b7a57f'; c.fillRect(0, 0, W, H); for (let i = 0; i < 7000; i++) { const v = hs(i * 1.9); c.fillStyle = v < .4 ? 'rgba(120,104,76,.35)' : v < .8 ? 'rgba(214,202,172,.45)' : 'rgba(166,148,112,.5)'; c.fillRect(hs(i + .4) * W, hs(i + .8) * H, 1 + v * 3, 1 + v * 2); } for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(120,104,76,.14)'; c.lineWidth = 2; c.beginPath(); const x = hs(i) * W; c.moveTo(x, H * hs(i + 9)); c.lineTo(x + (hs(i + 3) - .5) * 60, H * hs(i + 20)); c.stroke(); } }, 0, .98);
      noSh(box(2.3, .03, 8.6, sch, 0, .0, 0, q)); for (const s of [-1, 1]) { cbox(.16, .14, 8.9, .02, biels, s * 1.22, -.02, 0, q); cbox(2.6, .14, .16, .02, biels, 0, -.02, s * 4.38, q); }
      noSh(ico(.022, R('#f0592a', .5), .2, .05, -2.6, q, 1)); [[.32, -2.42, 1], [-.02, -2.78, 1], [.6, -2.9, 0], [-.35, -2.2, 0], [.14, -1.7, 1], [-.6, -3.1, 0]].forEach(([x, z, a]) => ico(.046, a ? R('#c9ced4', .2, 1) : R('#a98d55', .25, 1), x, .07, z, q, 2));
      // the score on a slate and a bench
      const b = grp(1.02, 4.9, 0, 0, q); rod([0, 0, 0], [0, 1.25, 0], .03, biels, b, 7); cbox(.5, .36, .03, .01, biels, 0, .95, .02, b); pic(.44, .3, ctexMat(256, 176, (c, W, H) => { c.fillStyle = '#20262a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2efe6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 34px Jost, sans-serif'; c.fillText('Jeu de boules', W / 2, 36); c.font = '700 74px Jost, sans-serif'; c.fillText('9 – 11', W / 2, 112); }, 0, .9), 0, 1.13, .037, 0, b); }

  /* ---------- the first days of January: 2027 in gold over the entrance ---------- */
  if (ctx.NY) dynamic(() => {
    const goud = std('folie', { physical: true, color: '#f0b93e', roughness: .17, metalness: 1, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.9 }), zw = std('ballonZ', { physical: true, color: '#17181b', roughness: .22, clearcoat: 1 }), wt = std('ballonW', { physical: true, color: '#f6f3ec', roughness: .22, clearcoat: 1 }), gd = std('ballonG', { physical: true, color: '#e6b450', roughness: .2, metalness: .75, clearcoat: 1 });
    const V = (x, y) => new THREE.Vector3(x, y, 0), arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return V(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); });
    const CIJ = { 2: [...arc(.0, .62, .24, .25, PI * .95, -PI * .18, 9), V(.12, .36), V(-.1, .18), V(-.24, .06), V(-.1, .045), V(.06, .045), V(.25, .045)], 0: arc(0, .45, .25, .41, PI / 2, PI / 2 + PI * 2, 24).slice(0, -1), 7: [V(-.24, .86), V(-.05, .86), V(.12, .86), V(.245, .85), V(.2, .68), V(.1, .45), V(.02, .24), V(-.03, .04)] };
    const digit = n => k.G('cijfer' + n, () => { const dicht = n === 0, cv = new THREE.CatmullRomCurve3(CIJ[n], dicht, 'catmullrom', .35), seg = 60, r = .105, gg = new THREE.TubeGeometry(cv, seg, r, 14, dicht), P = gg.attributes.position, c = new THREE.Vector3();
      for (let i = 0; i <= seg; i++) { cv.getPointAt(i / seg, c); const e = dicht ? 1 : Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(i, seg - i) / 4.5, 2) * (Math.min(i, seg - i) < 4.5 ? 1 : 0)))), pl = 1 + .05 * Math.sin(i * 1.9) * (1 - .4 * Math.sin(i * .7)); for (let j = 0; j <= 14; j++) { const q = i * 15 + j; P.setXYZ(q, c.x + (P.getX(q) - c.x) * e * pl, c.y + (P.getY(q) - c.y) * e * pl, P.getZ(q) * e * 1.05); } } gg.computeVertexNormals(); return gg; }); // foil that is blown up: a fat tube with closed ends and a few creases
    const top = new THREE.Group(); top.position.set(ctx.EX, 2.62, 11.08); k.scene.add(top);
    [2, 0, 2, 7].forEach((n, i) => { const o = new THREE.Mesh(digit(n), goud); o.position.set(-1.14 + i * .76, .04 + (i % 2) * .03, 0); o.rotation.set(-.08, (i - 1.5) * -.05, (i % 2 ? .035 : -.03)); o.scale.setScalar(1.12); o.castShadow = o.receiveShadow = true; top.add(o); });
    const bal = k.G('ballon', () => k.orient(new THREE.LatheGeometry([[.001, 0], [.018, .0], [.012, .018], [.03, .03], [.1, .1], [.142, .19], [.15, .255], [.13, .33], [.085, .385], [.035, .41], [.001, .415]].map(([r, y]) => new THREE.Vector2(r, y)), 20)));
    const tros = []; for (const s of [-1, 1]) { const q = new THREE.Group(); q.position.set(ctx.EX + s * 2.25, 1.5, 11.35); k.scene.add(q); [[0, .55, .02, goud], [-.17, .3, .1, zw], [.19, .34, .06, wt], [.03, .12, .17, gd], [-.2, .68, -.04, wt], [.2, .72, -.02, zw]].forEach(([x, y, z, m], i) => { const o = new THREE.Mesh(bal, m === goud ? gd : m); o.position.set(x * s, y, z); o.rotation.set((hs(i) - .5) * .5, i, x * -1.1); o.scale.setScalar(.92 + hs(i + 3) * .25); o.castShadow = true; q.add(o); noSh(rod([0, -.55, 0], [x * s, y + .01, z], .0025, R('#d9c9a8', .6), q, 3)); }); tros.push(q); }
    let t = 0; TICK.push(dt => { t += dt; tros.forEach((q, i) => { q.rotation.z = Math.sin(t * .9 + i * 2) * .035; q.rotation.x = Math.sin(t * .7 + i) * .03; }); top.children.forEach((o, i) => { o.rotation.z = (i % 2 ? .035 : -.03) + Math.sin(t * .8 + i * 1.7) * .012; }); });
  });
  { const P = [], U = []; for (const [x, y, z, r] of glows) for (const [u, v] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { P.push(x + (u - .5) * 2 * r, y, z + (v - .5) * 2 * r); U.push(u, v); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const o = new THREE.Mesh(q, glowM); o.renderOrder = 2; o.visible = false; k.scene.add(o); (ctx.noAO || (ctx.noAO = [])).push(o);
    NIGHT.push(n => { glowM.opacity = .42 * Math.max(0, n - .25) / .75; o.visible = n > .26; }); }
}
