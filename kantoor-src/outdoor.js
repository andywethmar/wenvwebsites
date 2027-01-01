// Everything outside: street, canal, parking with the directors' cars, trees, terrace and the entrance front.
import * as THREE from 'three';
import { rnd, pick } from './textures.js';
import { treeFree } from './tuin.js';

export function buildOutdoor(k, M, P1, P2, ctx) {
  const { scene, R, paint, std, box, cbox, cyl, cylS, cone, ico, tor, lathe, pic, grp, rod, beam, add, G, flat, ctexMat, inBucket, loft, ring8, extr } = k;
  const { EX, XMAS, plight } = ctx, PI = Math.PI, gY = -.3;
  /* ---------- ground, street, canal ---------- */
  box(130, .2, 66.4, M.grass, 0, gY - .26, 8.8).castShadow = false; // the lawn stops at the quay: behind it are the lakes
  { // the lawn itself: one sheet whose tone drifts slowly from patch to patch, like real grass
    const hsh = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q); };
    const vn = (px, pz) => { const xi = Math.floor(px), zi = Math.floor(pz), fx = px - xi, fz = pz - zi, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz); return (hsh(xi, zi) * (1 - sx) + hsh(xi + 1, zi) * sx) * (1 - sz) + (hsh(xi, zi + 1) * (1 - sx) + hsh(xi + 1, zi + 1) * sx) * sz; };
    const lg = new THREE.PlaneGeometry(130, 66.4, 86, 44); lg.rotateX(-PI / 2); const lp = lg.attributes.position, col = new Float32Array(lp.count * 3);
    for (let i = 0; i < lp.count; i++) { const px = lp.getX(i), pz = lp.getZ(i) + 14.8, a = vn(px / 13 + 7, pz / 13 + 3), b = vn(px / 4.5, pz / 4.5), t = .82 + (a - .5) * .34 + (b - .5) * .12, dry = (vn(px / 21 + 40, pz / 21) - .5) * .12; col[i * 3] = t * (1 + dry); col[i * 3 + 1] = t; col[i * 3 + 2] = t * (1 - dry * .8); }
    lg.setAttribute('color', new THREE.BufferAttribute(col, 3)); add(lg, M.lawn, 0, gY, 8.8).castShadow = false; }
  box(28.6, .3, 26.6, M.concrete, 0, gY, -4);
  box(84, .02, 2.8, M.klinker, 0, gY, 12.3).castShadow = false; box(5.0, .025, 2.4, M.concrete, EX, gY, 10.1).castShadow = false;
  { const r = extr('ramp', [[0, 0], [1.2, gY + .025], [0, gY + .025]], 3.0, M.concrete, EX, 0, 9.3); r.rotation.y = -PI / 2; for (const s of [-1, 1]) box(.06, .05, 1.2, M.alu, EX + s * 1.5, gY + .02, 9.9); }
  const roadM = M.asphalt; box(84, .02, 5.6, roadM, 0, gY - .01, 16.3).castShadow = false;
  for (let x = -40; x < 41; x += 4) flat(1.8, .13, R('#e6e1cf', .6), x, 16.3, gY + .012);
  box(84, .14, .2, M.concrete, 0, gY, 13.72); box(84, .14, .2, M.concrete, 0, gY, 18.95); box(84, .02, 2.6, M.klinker, 0, gY, 20.4).castShadow = false;
  box(74, .12, .35, M.concrete, 0, gY, -24.4); // the quay; the water itself is the lake below
  for (let i = 0; i < 9; i++) box(.7, .08, 3.2, M.deck, -6 + i * .75, gY - .02, -26.2); for (const x of [-6.1, -.1]) for (const z of [-24.9, -27.6]) cyl(.08, .08, .9, M.woodD, x, gY - .6, z, 8);
  { // the team tender at the jetty: a long luxury sloop for twenty. A real hull: plumb bow, sheer rising forward, rounded stern; cream gloss with a sand boot stripe, a chrome line and a thick rope fender. Inside a sand flexiteek deck, a U lounge in quilted cream leather, oval teak tables, a console with a curved screen and a cream wheel, a sunpad in the bow and a teak swim platform
    const BX = -3.1, BZ = -30.15, BR = -PI / 2, g = grp(BX, BZ, BR, gY - .1);
    const ZS = [-5.0, -4.88, -4.6, -4.0, -2.8, -1.2, .4, 1.9, 3.0, 3.8, 4.4, 4.8, 5.05], FW = [.52, .8, .94, .99, 1, 1, 1, .97, .88, .72, .5, .26, 0];
    const sheer = z => .3 * Math.pow(Math.max(0, (z - .4) / 4.65), 2), fore = z => .55 * Math.pow(Math.max(0, (z - 1.9) / 3.15), 2);
    const ring = (y, W, k = 1, inset = 0, lo = 0) => { const R2 = ZS.map((z, i) => [Math.max(0, W * FW[i] - inset), y + sheer(z) * k + fore(z) * lo, z]); return R2.concat(R2.slice(0, -1).reverse().map(([x, yy, z]) => [-x, yy, z])); };
    const cream = std('tenderHull', { physical: true, color: '#f2e9d6', roughness: .16, metalness: .05, clearcoat: 1, clearcoatRoughness: .05 }), touw = R('#c4a774', .9), sand = R('#c9a777', .85), seam = R('#a8895c', .9), leer = R('#f0e7d4', .55), pipe = R('#c9a777', .7), chr = R('#dfe2e6', .18, .95), teakT = R('#b0814f', .35), boot = R('#b99c70', .5), glasD = M.glassT || M.glass, inner = R('#ede3cd', .45);
    loft('tenderH', [ring(-.28, .5, .2, 0, 1), ring(-.05, 1.2, .5, 0, .6), ring(.3, 1.52, .8, 0, .2), ring(.62, 1.6, 1), ring(.9, 1.62, 1)], cream, 0, 0, 0, g, true, false); // the hull, open at the top
    loft('tenderBoot', [ring(.1, 1.43, .7, 0, .3).map(([x, y, z]) => [x * 1.012, y, z]), ring(.2, 1.49, .75, 0, .25).map(([x, y, z]) => [x * 1.012, y, z])], boot, 0, 0, 0, g, false, false); // a sand boot stripe at the waterline
    loft('tenderChr', [ring(.5, 1.585, .95).map(([x, y, z]) => [x * 1.006, y, z]), ring(.53, 1.59, .95).map(([x, y, z]) => [x * 1.006, y, z])], chr, 0, 0, 0, g, false, false); // a chrome line
    loft('tenderRope', [ring(.68, 1.615, 1), ring(.75, 1.68, 1), ring(.82, 1.615, 1)], touw, 0, 0, 0, g, false, false); // the thick rope fender, following the sheer
    loft('tenderCap', [ring(.9, 1.62, 1), ring(.94, 1.52, 1), ring(.92, 1.4, 1)], teakT, 0, 0, 0, g, false, false); // a teak gunwale
    loft('tenderIn', [ring(.92, 1.4, 1), ring(.24, 1.32, .3)], inner, 0, 0, 0, g, false, false); // the inside, facing in
    loft('tenderDeck', [ring(.22, 1.32, 0, .02), ring(.25, 1.32, 0, .02)], sand, 0, 0, 0, g, false, true); for (let q = 0; q < 11; q++) box(.006, .004, 8.6, seam, -1.2 + q * .24, .252, -.4, g); // flexiteek deck with seams
    const quilt = (w, d, x, z, ry = 0) => { const q = grp(x, z, ry, .25, g); cbox(w, .38, d, .06, leer, 0, 0, 0, q); box(w + .012, .014, d + .012, pipe, 0, .37, 0, q); for (let i = 1; i < Math.round(d / .42); i++) box(w - .08, .004, .008, R('#d9ceb6', .7), 0, .381, -d / 2 + d * i / Math.round(d / .42), q); return q; };
    const back = (w, x, z, ry = 0, lean = .2) => { const q = grp(x, z, ry, .63, g); const b = cbox(w, .42, .12, .05, leer, 0, 0, 0, q); b.rotation.x = -lean; box(w, .014, .13, pipe, 0, .41, -.08, q); return q; };
    for (const s of [-1, 1]) { const q = quilt(.56, 5.2, s * 1.0, -1.35); back(5.2, s * 1.24, -1.35, s * PI / 2, .22); } // the long side benches
    quilt(1.7, .56, 0, -4.15); back(1.7, 0, -4.42, 0, .22); for (const s of [-1, 1]) { quilt(.6, .56, s * .98, -3.92, s * .6); back(.62, s * 1.13, -4.18, s * .6, .22); } // the stern bench curving round
    for (const z of [-2.85, -.9]) { cyl(.05, .07, .45, chr, 0, .25, z, 10, g); const t = cyl(.5, .5, .05, teakT, 0, .7, z, 24, g); t.scale.z = 1.35; const e = cyl(.505, .505, .012, R('#d4a24a', .3, .8), 0, .705, z, 24, g); e.scale.z = 1.35; }
    for (const [x, z] of [[-.22, -3.1], [.2, -2.6], [-.15, -1.1], [.25, -.7], [.3, -3.05]]) { cyl(.004, .004, .1, glasD, x, .755, z, 5, g).castShadow = false; cone(.026, .1, glasD, x, .85, z, 8, g).rotation.x = PI; cyl(.018, .006, .06, R('#f2d27a', .3), x, .84, z, 8, g); }
    cyl(.1, .085, .22, chr, .05, .755, -.9, 14, g); cyl(.036, .036, .3, R('#173a2c', .3), .05, .8, -.9, 8, g); cyl(.02, .02, .06, R('#d4a24a', .3, .8), .05, 1.1, -.9, 8, g); // champagne in a cooler
    // the console: cream, rounded, a dark dash with two screens, a curved windscreen in a chrome frame, a cream wheel, a captain's seat
    { const c = grp(.5, 2.2, 0, .25, g); cbox(.95, .8, .8, .12, cream, 0, 0, 0, c); const d = cbox(.85, .05, .45, .02, R('#1b1d21', .3), 0, .82, .05, c); d.rotation.x = -.35; for (const sx of [-.2, .2]) { const sc = box(.3, .16, .01, std('tenderScr', { color: '#06121c', emissive: '#2a6f9e', emissiveIntensity: .6 }), sx, .88, .12, c); sc.rotation.x = -.6; }
      for (let q = 0; q < 5; q++) { const a = -.5 + q * .25, ws = box(.22, .36, .012, glasD, Math.sin(a) * .5, .96, .32 + Math.cos(a) * .12 - .1, c); ws.rotation.set(-.35, a, 0); ws.castShadow = false; } rod([-.48, 1.15, .22], [.48, 1.15, .22], .012, chr, c, 6);
      const wh = tor(.19, .024, R('#efe6d4', .4), 0, .93, -.18, PI * 2, c, 6, 22); wh.rotation.x = 1.0; cyl(.04, .04, .06, chr, 0, .93, -.16, 10, c).rotation.x = 1.0 + PI / 2; for (let q = 0; q < 3; q++) { const a = q * 2.09 + .5; rod([0, .93, -.18], [Math.cos(a) * .19, .93 + Math.sin(a) * .19 * .54, -.18 + Math.sin(a) * .19 * .84], .009, chr, c, 5); } }
    quilt(.75, .6, .5, 1.25); back(.75, .5, .98, 0, .15);
    { const c2 = grp(-.6, 2.2, 0, .25, g); cbox(.85, .48, .8, .1, cream, 0, 0, 0, c2); quilt(.85, .8, -.6, 2.2).position.y = .73; back(.85, -.6, 1.82, 0, .15).position.y = 1.1; } // a seat for two beside the console
    // the bow: a quilted sunpad in the shape of the bow, with a chrome handrail
    { const pad = [ring(.9, 1.3, 1, .08), ring(1.02, 1.3, 1, .08)].map(r => r.filter(p => p[2] >= 2.95)); loft('tenderBowPad', pad, sand, 0, 0, 0, g); for (let q = 1; q < 5; q++) box(2 * (1.18 - q * .2), .004, .006, seam, 0, 1.03 + sheer(3.0 + q * .4), 3.0 + q * .4, g); for (const s of [-1, 1]) rod([s * .7, 1.25, 3.2], [s * .25, 1.38, 4.6], .012, chr, g, 6); }
    // the stern: a teak swim platform with two steps and a chrome ladder, the flag, the name
    { const sp = [ring(.16, 1.2, 0), ring(.24, 1.2, 0)].map(r => r.filter(p => p[2] <= -4.4).map(([x, y, z]) => [x, y, z - .62])); loft('tenderSwim', sp, teakT, 0, 0, 0, g); for (let q = 1; q < 8; q++) box(.006, .004, .6, R('#7d5a36', .8), -1.05 + q * .26, .245, -5.3, g); }
    for (let q = 0; q < 2; q++) cbox(.8, .08, .3, .02, teakT, 0, .42 + q * .22, -4.82 + q * .2, g);
    for (const sx of [-.15, .15]) rod([.85 + sx, .3, -5.6], [.85 + sx, -.4, -5.72], .012, chr, g, 6); for (let q = 0; q < 3; q++) rod([.7, .12 - q * .2, -5.64 - q * .03], [1.0, .12 - q * .2, -5.64 - q * .03], .01, chr, g, 5);
    rod([-1.0, .95, -4.85], [-1.05, 1.95, -5.1], .014, chr, g, 6); [['#ae1c28', 1.88], ['#ffffff', 1.78], ['#21468b', 1.68]].forEach(([c, y]) => box(.012, .1, .5, R(c, .8), -1.06, y - .05, -5.36, g));
    { const nm = ctexMat(320, 72, (c, W, H) => { c.fillStyle = '#f2e9d6'; c.fillRect(0, 0, W, H); c.fillStyle = '#8a6a44'; c.font = '600 46px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if ('letterSpacing' in c) c.letterSpacing = '6px'; c.fillText('W&V I', W / 2, H / 2 + 2); }, false, .4); for (const s of [-1, 1]) pic(.85, .19, nm, s * 1.565, .36, -3.4, s * PI / 2, g); }
    for (const s of [-1, 1]) for (const z of [-3.9, 3.0]) box(.04, .03, .16, chr, s * (z > 0 ? 1.28 : 1.5), .97 + sheer(z), z, g); // cleats
    for (const z of [-3, -.5, 2]) { cyl(.1, .1, .42, R('#efe5d1', .7), 1.72, .2, z, 10, g); rod([1.72, .62, z], [1.5, .93, z], .007, touw, g, 4); } // fenders on the jetty side
    { const led = std('tenderLed', { color: '#000', emissive: '#ffd9a0', emissiveIntensity: .8 }); for (const s of [-1, 1]) box(.012, .012, 7.0, led, s * 1.3, .3, -.6, g).castShadow = false; } // courtesy lights along the deck
    ico(.03, std('navG', { color: '#010', emissive: '#2bd46a', emissiveIntensity: 2 }), .5, 1.18, 4.4, g, 0).castShadow = false; ico(.03, std('navR', { color: '#100', emissive: '#ff3b30', emissiveIntensity: 2 }), -.5, 1.18, 4.4, g, 0).castShadow = false;
    // mooring lines to the jetty posts
    const W = (x, y, z) => [BX + (x * Math.cos(BR) + z * Math.sin(BR)), gY - .1 + y, BZ + (-x * Math.sin(BR) + z * Math.cos(BR))];
    rod(W(1.5, .99, -3.9), [-.1, -.02, -27.6], .014, touw, null, 4); rod(W(1.28, 1.08, 3.0), [-6.1, -.02, -27.6], .014, touw, null, 4); for (const x of [-.1, -6.1]) tor(.09, .014, touw, x, -.03, -27.6, PI * 2).rotation.x = PI / 2;
  }
  for (const x of [-16, -4, 8, 21]) { cyl(.05, .08, 4.2, M.alu, x, gY, 13.4, 8); box(.9, .05, .07, M.alu, x + .4, gY + 4.15, 13.4); cbox(.5, .1, .22, .03, M.alu, x + .85, gY + 4.05, 13.4); box(.4, .02, .16, M.bulb, x + .85, gY + 4.04, 13.4).castShadow = false; plight(x + .85, gY + 3.8, 13.6, 14, 2.2, true); }
  for (const x of [-9, 11.5]) { const g = grp(x, 12.9, 0, gY); for (let q = 0; q < 4; q++) cbox(1.6, .04, .1, .012, M.deck, 0, .44, -.18 + q * .12, g); for (let q = 0; q < 3; q++) cbox(1.6, .1, .03, .012, M.deck, 0, .56 + q * .12, .24, g); for (const dx of [-.7, .7]) box(.06, .75, .5, M.alu, dx, 0, 0, g); }
  function bike(x, z, r, c) { const g = grp(x, z, r, gY), m = R(c, .35, .4); for (const dz of [-.5, .5]) { tor(.32, .018, M.black, 0, .34, dz, PI * 2, g, 5, 16).rotation.y = PI / 2; tor(.3, .006, M.aluL, 0, .34, dz, PI * 2, g, 4, 12).rotation.y = PI / 2; }
    rod([0, .34, -.5], [0, .78, -.2], .016, m, g, 5); rod([0, .78, -.2], [0, .62, .4], .016, m, g, 5); rod([0, .34, -.5], [0, .34, 0], .014, m, g, 5); rod([0, .34, 0], [0, .62, .4], .016, m, g, 5); rod([0, .34, 0], [0, .78, -.2], .014, m, g, 5); rod([0, .34, .5], [0, .9, .38], .014, m, g, 5);
    cbox(.12, .04, .24, .015, M.leatherK, 0, .8, -.24, g); box(.5, .025, .025, M.black, 0, .9, .38, g); cbox(.14, .02, .3, .005, M.black, 0, .62, -.52, g); }
  { const g = grp(-4.6, 11.6, 0, gY); for (let i = 0; i < 5; i++) { tor(.3, .016, M.aluL, i * .56, .32, 0, PI, g, 5, 10).rotation.y = PI / 2; } box(2.6, .03, .06, M.aluL, 1.12, 0, .3, g); box(2.6, .03, .06, M.aluL, 1.12, 0, -.3, g); }
  for (let i = 0; i < 4; i++) bike(-4.6 + i * .56 + (i === 2 ? .56 : 0), 11.6, (rnd() - .5) * .12, pick(['#1c1c1e', '#2d4b6e', '#6b1f2a', '#e7e2d6', '#2f6b6b']));

  { /* ---------- the Vinkeveense Plassen behind the office: open water to the horizon, legakkers with reed and willows, boats under way ---------- */
    const LZ = -24.4, hs = (i, j) => { const q = Math.sin(i * 91.7 + j * 47.3) * 43758.5453; return q - Math.floor(q); }; // no random numbers: the seeded stream stays as it was
    // ripples: a tileable normal map from crossing waves, each bent a little by another (no random numbers)
    const rip = (() => { const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), TAU = PI * 2, H = new Float32Array(N * N);
      const WV = [[3, 1, 0, .3], [-2, 5, 1.3, .27], [7, -3, .4, .2], [-6, -7, 2.7, .17], [11, 9, 2.1, .11], [-13, 6, 3.3, .08], [5, 17, .9, .055], [-19, -11, 4.4, .04], [23, -7, 5.1, .03]];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N; let h = 0; for (const [a, b, ph, am] of WV) h += Math.sin(TAU * (a * u + b * v) + ph + .7 * Math.sin(TAU * (b * u - a * v) + ph * 2)) * am; H[y * N + x] = h; }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const xa = (x + 1) % N, xb = (x + N - 1) % N, ya = (y + 1) % N, yb = (y + N - 1) % N, dx = (H[y * N + xa] - H[y * N + xb]) * 4.4, dy = (H[ya * N + x] - H[yb * N + x]) * 4.4, l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4;
        im.data[i] = (-dx / l * .5 + .5) * 255; im.data[i + 1] = (-dy / l * .5 + .5) * 255; im.data[i + 2] = (1 / l * .5 + .5) * 255; im.data[i + 3] = 255; }
      g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(100, 49); t.anisotropy = 8; return t; })();
    // the water reads those ripples at three sizes that drift apart, so the eye never finds the repeat; it mirrors the sky of the moment (engine.js gives it that picture)
    const lakeU = { value: 0 };
    const lakeM = std('lake', { physical: true, color: '#265468', roughness: .27, metalness: .1, envMapIntensity: 1.1, ior: 1.33 }); lakeM.normalMap = rip; lakeM.normalScale.set(.24, .24);
    lakeM.onBeforeCompile = sh => { sh.uniforms.uT = lakeU; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <normal_fragment_maps>',
      'mat2 rA = mat2( .8, .6, -.6, .8 ), rB = mat2( .6, -.8, .8, .6 );\nvec3 rp1 = texture2D( normalMap, vNormalMapUv + vec2( uT * .006, uT * .0035 ) ).xyz * 2.0 - 1.0;\nvec3 rp2 = texture2D( normalMap, rA * vNormalMapUv * .29 + vec2( -uT * .0031, uT * .0022 ) ).xyz * 2.0 - 1.0;\nvec3 rp3 = texture2D( normalMap, rB * vNormalMapUv * 2.7 + vec2( uT * .011, -uT * .017 ) ).xyz * 2.0 - 1.0;\nvec3 mapN = vec3( rp1.xy * .6 + ( rp2.xy * rA ) * .6 + ( rp3.xy * rB ) * .45, 1.0 );\nmapN.xy *= normalScale;\nnormal = normalize( tbn * mapN );'); };
    add(G('lake', () => { const g = new THREE.PlaneGeometry(900, 440); g.rotateX(-PI / 2); return g; }), lakeM, 0, gY + .02, LZ - 220).castShadow = false;
    (ctx.TICK || (ctx.TICK = [])).push((dt, T) => { lakeU.value = T; });
    const reedM = R('#8c8a4e', .95), reedD = R('#6f7a3c', .95), bankM = R('#4e5a2e', .95), willowM = [R('#5f8a45', .9), R('#71964c', .9), R('#55803f', .9)], trunkM = R('#5a4632', .95);
    const reed = (x, z, s) => { const c = cone(.22 * s, 1.1 * s, s > 1 ? reedD : reedM, x, gY, z, 5); c.castShadow = false; };
    // reed along the banks beside the quay
    for (const s of [-1, 1]) for (let i = 0; i < 40; i++) reed(s * (37.6 + i * .7 + hs(i, s) * .5), LZ - .25 - hs(s, i) * .9, .8 + hs(i + 9, s) * .6);
    // legakkers: long narrow strips of land, the old peat banks of the lakes
    [[-150, -62, 40, 5, .05], [154, -66, 46, 5, -.03]].forEach(([x, z, L, w, r], n) => {
      const g = grp(x, z, r); cbox(L, .45, w, .2, bankM, 0, gY - .3, 0, g).castShadow = false;
      const nt = Math.floor(L / 4.5); for (let i = 0; i < nt; i++) { const t = (i + .5) / nt - .5; willowS(g, t * (L - 3) + (hs(n, i) - .5) * 1.6, (hs(i, n) - .5) * (w - 2.4), .8 + hs(n + 5, i) * .55, n * 13 + i); }
      for (let i = 0; i < Math.floor(L / 2.6); i++) for (const sd of [-1, 1]) { const c = cone(.3, 1.0 + hs(i, n + sd) * .5, (i + n) % 3 ? reedM : reedD, -L / 2 + 1.2 + i * 2.6 + hs(n, i + sd) * .8, gY, sd * (w / 2 + .1 - hs(i + sd, n) * .4), 5, g); c.castShadow = false; }
    });
    function willowS(g, x, z, s, i) { cyl(.07 * s, .11 * s, 1.3 * s, trunkM, x, gY + .1, z, 5, g).castShadow = false; const o = ico(1.25 * s, willowM[i % 3], x, gY + 1.9 * s, z, g, 0); o.scale.set(1, .8 + hs(i, 3) * .3, 1); o.rotation.y = hs(i, 4) * 3; o.castShadow = false; }
    // across the water: a zuwe with villas in the style of the Baambrugse Zuwe (white facades, dark zinc mansard roofs with dormers, black frames, glass orangeries, pools and jetties, lit in the evening). Our own designs, no real house
    { const SH = -88, yb = gY + .15, wall = R('#eceae4', .85), wall2 = R('#d9d6ce', .8), zinc = R('#34383c', .45, .3), blk = R('#16181a', .4), stoneM = R('#d8d3c8', .8), cush = R('#efebe3', .9), hedgeM = R('#2f4a2a', .95), cyp = R('#24382a', .95), lawnF = R('#5a7c3c', .95);
      const vwin = std('vwin', { color: '#465866', roughness: .05, metalness: .35, emissive: '#ffd59a', emissiveIntensity: 0 }), vlamp = std('vlamp', { color: '#fff4e0', emissive: '#ffe0b0', emissiveIntensity: 0 }), vpool = std('vpool', { color: '#3fb8cc', roughness: .05, emissive: '#2fb8d8', emissiveIntensity: .15 }), vfire = std('vfire', { color: '#ff9a3a', emissive: '#ff7a1a', emissiveIntensity: .6 });
      box(700, .45, 220, lawnF, 0, gY - .3, SH - 110).castShadow = false; box(700, .35, .4, stoneM, 0, gY - .2, SH + .2).castShadow = false; // the bank and its edge
      const mans = G('mansard', () => { const g = new THREE.CylinderGeometry(.72, 1, 1, 4, 1); g.rotateY(PI / 4); g.translate(0, .5, 0); return g; });
      // the other houses of the zuwe: a thatched villa, a modern white villa, a black timber barn house, a classic brick house with shutters (the white mansard villa stays one of them)
      const prism = G('prism', () => { const P = [[-.5, 0, -.5], [.5, 0, -.5], [0, 1, -.5], [-.5, 0, .5], [.5, 0, .5], [0, 1, .5]], F = [[3, 4, 5], [0, 2, 1], [0, 3, 5], [0, 5, 2], [1, 2, 5], [1, 5, 4], [0, 1, 4], [0, 4, 3]], a = []; for (const f of F) for (const k of f) a.push(...P[k]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g; });
      const thatchG = G('thatchHip', () => { const g = new THREE.CylinderGeometry(.2, 1, 1, 4, 1); g.rotateY(PI / 4); g.translate(0, .5, 0); return g; });
      const win = (wx, y, h, w, z, frame, glass = vwin) => { box(w + .16, h + .14, .08, frame, wx, y - .07, z + .02); box(w, h, .06, glass, wx, y, z + .06); };
      const white = R('#f4f2ec', .8), thatch = R('#6b5b44', .98), brick = R('#8c4f3a', .95), tile = R('#3a2e2a', .8), tar = R('#1c1e21', .9), oakW = R('#a7764c', .7), green = R('#2f4a3a', .7);
      const house = (T, x, i, W, D, zc, zf, sd) => {
        if (T === 'riet') { const wc = hs(i, 10) > .5 ? R('#efe9df', .9) : brick, Hw = 3.0; box(W, Hw, D, wc, x, yb, zc); box(W + .1, .3, D + .1, R('#4a4642', .8), x, yb, zc);
          const r = add(thatchG, thatch, x, yb + Hw - .25, zc); r.scale.set((W + 1.8) / 1.414, 5.4, (D + 1.8) / 1.414); box((W + 1.8) * .2 * .9, .25, (D + 1.8) * .2 * .9, R('#3a332a', .8), x, yb + Hw + 5.1, zc);
          for (const dx of [-W * .22, W * .22]) { box(1.8, 1.4, 1.6, wc, x + dx, yb + Hw + .6, zf - .3); const c = add(prism, thatch, x + dx, yb + Hw + 1.95, zf - .3); c.scale.set(2.3, .9, 2.0); win(x + dx, yb + Hw + .8, .9, 1.1, zf + .5, white); }
          box(.8, 2.6, .8, brick, x + sd * W * .28, yb + Hw + 3.0, zc - 1.2); for (let q = 0, n = Math.floor(W / 2.6); q < n; q++) win(x - W / 2 + W / n * (q + .5), yb + .35, 2.3, 1.5, zf, white); }
        else if (T === 'modern') { const wh = R('#f5f4f0', .75); box(W, 3.3, D, wh, x, yb, zc); box(W + .12, .22, D + .12, blk, x, yb + 3.3, zc); const ux = x + sd * W * .14; box(W * .7, 3.0, D * .85, wh, ux, yb + 3.52, zc - .6); box(W * .7 + .12, .2, D * .85 + .12, blk, ux, yb + 6.52, zc - .6);
          box(W * .24, 3.0, .08, oakW, x - sd * W * .34, yb + .15, zf + .03); for (let q = 0; q < 12; q++) box(.02, 3.0, .1, R('#7c5838', .7), x - sd * W * .34 - W * .12 + q * W * .02, yb + .15, zf + .04);
          for (let q = 0, n = Math.max(2, Math.floor(W * .6 / 2.4)); q < n; q++) win(x + sd * W * .12 - W * .3 + W * .6 / n * (q + .5), yb + .25, 2.8, W * .6 / n - .2, zf, blk);
          for (let q = 0; q < 2; q++) win(ux - W * .2 + q * W * .4, yb + 3.8, 2.4, W * .3, zc - .6 + D * .425, blk); box(W * .7, .12, 1.4, blk, ux, yb + 3.5, zc - .6 + D * .425 + .7); box(W * .7, .9, .03, M.glass, ux, yb + 3.62, zc - .6 + D * .425 + 1.4); }
        else if (T === 'schuur') { const Wb = W * .7, Hw = 3.3; box(Wb, Hw, D + 3, tar, x, yb, zc - 1.5); for (let q = 0; q < Math.floor((D + 3) / .5); q++) for (const s of [-1, 1]) box(.03, Hw, .03, R('#2c2f33', .9), x + s * (Wb / 2 + .01), yb, zc - 1.5 - (D + 3) / 2 + q * .5 + .25);
          const r = add(prism, R('#26282b', .5, .3), x, yb + Hw, zc - 1.5); r.scale.set(Wb + .6, 3.8, D + 3.6); win(x, yb + .3, 2.8, Wb * .7, zf, blk); { const t = add(prism, vwin, x, yb + Hw + .05, zf + .02); t.scale.set(Wb * .75, 3.0, .06); }
          box(2.2, .6, D * .6, tar, x + sd * (Wb / 2 + 1.1), yb, zc - 2); box(Wb + .8, .12, 3.2, oakW, x, yb, zf + 1.6); } // a black timber barn house with a glass gable and a long deck
        else { const Hw = 5.4; box(W, Hw, D, brick, x, yb, zc); box(W + .1, .4, D + .1, R('#3e3430', .8), x, yb, zc); const r = add(prism, tile, x, yb + Hw, zc); r.rotation.y = PI / 2; r.scale.set(D + .8, 3.6, W + .8);
          for (const s of [-1, 1]) box(.7, 1.8, .7, brick, x + s * (W / 2 - .6), yb + Hw + 2.2, zc);
          for (let q = 0, n = Math.floor(W / 2.4); q < n; q++) { const wx = x - W / 2 + W / n * (q + .5); win(wx, yb + .8, 1.8, 1.1, zf, white); win(wx, yb + 3.3, 1.5, 1.1, zf, white); for (const s of [-1, 1]) box(.5, 1.5, .06, green, wx + s * .85, yb + 3.3, zf + .06); }
          box(1.2, 2.3, .1, green, x, yb, zf + .05); box(1.4, .3, .12, white, x, yb + 2.3, zf + .05); for (const dx of [-W * .2, W * .2]) { box(1.4, 1.2, 1.4, brick, x + dx, yb + Hw + .4, zf - .9); const c = add(prism, tile, x + dx, yb + Hw + 1.6, zf - .9); c.scale.set(1.8, .8, 1.6); win(x + dx, yb + Hw + .6, .8, .9, zf - .2, white); } }
      };
      const TYPES = ['mansard', 'riet', 'modern', 'schuur', 'dijk'];
      const villa = (x, i, road) => { const T = TYPES[(i * 3 + 1) % 5], W = (T === 'schuur' ? 14 : 13) + hs(i, 1) * 7, D = 9, Hb = 5.6, zc = SH - 22, zf = zc + D / 2, sd = hs(i, 2) < .5 ? -1 : 1, bay = hs(i, 3) > .45;
        if (T === 'mansard') {
        box(W, Hb, D, wall, x, yb, zc); box(W + .1, .35, D + .1, R('#5a5e62', .7), x, yb, zc); box(W + .3, .18, D + .3, wall2, x, yb + Hb, zc);
        const m = add(mans, zinc, x, yb + Hb + .18, zc); m.scale.set(W / 1.414, 2.8, D / 1.414); box(W * .72, .1, D * .72, blk, x, yb + Hb + 2.98, zc);
        const nd = Math.floor(W / 4.6); for (let q = 0; q < nd; q++) { const dx = x - W / 2 + W / nd * (q + .5); box(1.3, 1.45, 1.3, wall, dx, yb + Hb + .45, zf - .75); box(1.5, .14, 1.5, zinc, dx, yb + Hb + 1.9, zf - .75); box(.85, 1.0, .06, vwin, dx, yb + Hb + .65, zf - .08); }
        const nc = Math.floor(W / 2.3); for (let q = 0; q < nc; q++) { const wx = x - W / 2 + W / nc * (q + .5); if (bay && Math.abs(wx - x - sd * W * .18) < 3) continue;
          for (const [y, h] of [[yb + .5, 2.4], [yb + 3.3, 1.8]]) { box(1.3, h + .14, .08, blk, wx, y - .07, zf + .02); box(1.12, h, .06, vwin, wx, y, zf + .06); } }
        if (hs(i, 6) > .35) { const Ww = W * .5, Dw = D * .85, wx0 = x - sd * (W / 2 + Ww / 2 - .2), wz = zc - 1.2; box(Ww, Hb * .78, Dw, wall, wx0, yb, wz); box(Ww + .3, .18, Dw + .3, wall2, wx0, yb + Hb * .78, wz); const m2 = add(mans, zinc, wx0, yb + Hb * .78 + .18, wz); m2.scale.set(Ww / 1.414, 2.2, Dw / 1.414); // a lower side wing with its own roof
          const n2 = Math.floor(Ww / 2.3); for (let q = 0; q < n2; q++) { const wx = wx0 - Ww / 2 + Ww / n2 * (q + .5); box(1.3, 2.54, .08, blk, wx, yb + .43, wz + Dw / 2 + .02); box(1.12, 2.4, .06, vwin, wx, yb + .5, wz + Dw / 2 + .06); } for (let q = 0; q < Math.max(1, n2 - 1); q++) { const dx = wx0 - Ww / 2 + Ww / Math.max(1, n2 - 1) * (q + .5); box(1.2, 1.3, 1.2, wall, dx, yb + Hb * .78 + .4, wz + Dw / 2 - .7); box(1.4, .12, 1.4, zinc, dx, yb + Hb * .78 + 1.7, wz + Dw / 2 - .7); box(.8, .9, .06, vwin, dx, yb + Hb * .78 + .6, wz + Dw / 2 - .07); } }
        box(W * .45, .14, 1.1, wall2, x - sd * W * .2, yb + 3.0, zf + .55); box(W * .45, .9, .03, M.glass, x - sd * W * .2, yb + 3.14, zf + 1.08); // balcony with a glass rail
        if (bay) { const bx = x + sd * W * .18; cyl(2.6, 2.6, 3.1, vwin, bx, yb, zf, 14).castShadow = false; cyl(2.8, 2.8, .28, blk, bx, yb + 3.1, zf, 14); for (let q = 0; q < 7; q++) { const a = -PI / 2 + q * PI / 6; box(.07, 3.1, .07, blk, bx + Math.sin(a) * 2.62, yb, zf + Math.cos(a) * 2.62 * .99); } }
        { const Wc = 6.5, Dc = 5.5, cx = x + sd * (W / 2 + Wc / 2 - .3), cz = zc + 1.2; box(Wc, 3.1, Dc, vwin, cx, yb, cz).castShadow = false; box(Wc + .3, .28, Dc + .3, blk, cx, yb + 3.1, cz); for (let q = 0; q <= 6; q++) box(.07, 3.1, .09, blk, cx - Wc / 2 + Wc * q / 6, yb, cz + Dc / 2 + .02); }
        } else house(T, x, i, W, D, zc, zf, sd);
        if (!road) box(Math.min(W + 12, 27), .12, 11, stoneM, x, yb, zf + 5.5).castShadow = false; // terrace, inside the hedges of the plot (on the road side a lawn with the drive)
        if (road) { box(5, .06, 14, R('#cfc6b4', .95), x + sd * W * .3, yb, SH - 7).castShadow = false; for (const s2 of [-1, 1]) { box(.6, 1.6, .6, wall, x + sd * W * .3 + s2 * 3, yb, SH - .6); box(.3, .3, .3, vlamp, x + sd * W * .3 + s2 * 3, yb + 1.6, SH - .6).castShadow = false; } box(W + 6, .9, .6, hedgeM, x - sd * 4, yb, SH - .6).castShadow = false; if (Math.abs(x) < 20) (ctx.HEDGES || (ctx.HEDGES = [])).push([sd * 4 - x - W / 2 - 3, sd * 4 - x + W / 2 + 3, yb, yb + .9, 22.9, 23.5, .23]); } // the road side: a gravel drive between two pillars with lanterns, a low hedge along the street
        else if (hs(i, 11) > .3) { const px = x - sd * 2, pw = W * .55; box(pw, .05, 3.8, vpool, px, yb + .1, zf + 6.4).castShadow = false; for (let q = 0; q < 4; q++) box(.75, .32, 1.9, cush, px - pw / 2 + .8 + q * 1.4, yb + .12, zf + 9.6); }
        if (!road && hs(i, 4) > .4) { const fx = x + sd * (W / 2 + 2.5), fz = zf + 7.5; for (const [ox, oz, w, d] of [[0, -1.5, 3.6, .9], [0, 1.5, 3.6, .9], [-1.5, 0, .9, 2.1], [1.5, 0, .9, 2.1]]) box(w, .45, d, cush, fx + ox, yb + .12, fz + oz); box(.9, .35, .9, R('#6d6a64', .8), fx, yb + .12, fz); box(.6, .1, .6, vfire, fx, yb + .47, fz).castShadow = false; } // sunken lounge with a fire table
        if (!road && hs(i, 12) > .5) { const jx2 = x + sd * (W / 2 - 1.5), jz = zf + 8.5; cyl(1.25, 1.25, .7, R('#4a3a2c', .8), jx2, yb, jz, 18); noSh2(cyl(1.08, 1.08, .02, vpool, jx2, yb + .68, jz, 18)); } // a jacuzzi in the garden
        if (!road && hs(i, 9) > .45) { const bx = x - sd * (W / 2 + 2.5); box(.2, 2.6, 7, R('#3b2f26', .85), bx - 2.4, gY, SH + 1); box(.2, 2.6, 7, R('#3b2f26', .85), bx + 2.4, gY, SH + 1); box(5, 2.6, .2, R('#3b2f26', .85), bx, gY, SH - 2.4); const r = add(prism, hs(i, 13) > .5 ? thatch : tile, bx, gY + 2.6, SH + 1); r.scale.set(5.6, 1.9, 7.6); cbox(1.7, .5, 4.4, .22, R('#efe8d8', .35), bx, gY - .15, SH + 2).castShadow = false; } // a boathouse with a sloop inside
        if (road) { const gx = x - sd * (W / 2 + 3.4); box(5.4, 3, 6.5, T === 'schuur' ? tar : T === 'dijk' || T === 'riet' ? brick : white, gx, yb, zc + .5); box(4.4, 2.3, .06, R('#2c2f33', .6), gx, yb, zc + 3.78); box(5.6, .2, 6.7, blk, gx, yb + 3, zc + .5); // a garage beside the house
          const zb = zc - D / 2; box(Math.min(W * .75, 16), .12, 5.5, stoneM, x, yb, zb - 2.9).castShadow = false; if (hs(i, 14) > .35) box(Math.min(W * .45, 8), .05, 3.2, vpool, x + sd * 2, yb + .1, zb - 3.4).castShadow = false; for (let q = 0; q < 3; q++) box(.75, .32, 1.9, cush, x - sd * 5 + q * 1.4, yb + .12, zb - 4.4); for (const s of [-1, 1]) { const o = ico(2.2 + hs(i, s + 20), willowM[(i + s + 3) % 3], x + s * (W / 2 - 1), yb + 3.4, zb - 9, null, 0); o.castShadow = false; cyl(.12, .16, 2.4, R('#5a4632', .9), x + s * (W / 2 - 1), yb, zb - 9, 6); } // the back garden: a terrace, a pool, loungers
          for (const s of [-1, 1]) box(.8, 1.5, 12, hedgeM, x + s * 15, yb, SH - 33).castShadow = false; box(2, .12, 6, M.deck, x + sd * 4, gY + .08, SH - 42.4).castShadow = false; cbox(1.8, .55, 4.6, .25, R(hs(i, 15) > .5 ? '#1f2d44' : '#f2f0ea', .35), x + sd * 4 + 2.3, gY - .2, SH - 42.4).castShadow = false; } // a jetty on the Zuidplas behind
        for (let q = 0; q < 5; q++) noSh2(ico(.09, vlamp, x - Math.min(W + 10, 25) / 2 + Math.min(W + 10, 25) * q / 4, yb + .25, zf + 11, null, 0)); for (let q = 0; q < 4; q++) noSh2(box(.12, .3, .12, vlamp, x - W / 2 + W * (q + .5) / 4, yb + .1, zf + .3)); // garden and facade lights
        for (const s of [-1, 1]) box(.8, 1.5, 30, hedgeM, x + s * 15, yb, SH - 15).castShadow = false; // hedges between the plots
        for (const s of [-1, 1]) { const c = cone(.7, 6 + hs(i, s) * 2, cyp, x + s * (W / 2 + 7.5), yb, zc - 2, 6); c.castShadow = false; }
        const jx = x + sd * (W / 2 - 2); if (!road) { box(2, .12, 7, M.deck, jx, gY + .08, SH + 3.4).castShadow = false; for (const z of [SH + 1, SH + 6.8]) cyl(.08, .08, .8, M.woodD, jx + 1, gY - .5, z, 6); // jetty
        if (hs(i, 5) > .66) { const sp = cbox(1.9, .7, 5.2, .3, R('#f4f4f2', .2), jx + 2.4, gY - .25, SH + 4); sp.castShadow = false; const b = cone(.95, 1.4, R('#f4f4f2', .2), jx + 2.4, gY + .1, SH + 7.1, 4); b.rotation.x = PI / 2; b.rotation.y = PI / 4; b.scale.set(1, 1, .5); box(1.6, .5, .05, glasD2, jx + 2.4, gY + .45, SH + 4.8).rotation.x = -.5; box(1.5, .3, 1.6, cush, jx + 2.4, gY + .45, SH + 2.8).castShadow = false; } // a white speedboat
          else { cbox(1.8, .55, 4.6, .25, hs(i, 5) > .33 ? R('#1f2d44', .35) : R('#f2f0ea', .35), jx + 2.3, gY - .2, SH + 4).castShadow = false; box(1.4, .3, 2.4, cush, jx + 2.3, gY + .33, SH + 3.6).castShadow = false; } } // a sloop alongside
      };
      const noSh2 = o => { o.castShadow = false; return o; }, glasD2 = M.glassT || M.glass;
      [-126, -95, -64, -33, -2, 29, 60, 91, 122].forEach((x, i) => villa(x, i + 1));
      // and on our own side of the road the same zuwe: villas across the street, facing the office (built like the others, then turned round in one group)
      { const gR = grp(0, 22.6 + SH, PI); box(320, .3, 40, lawnF, 0, gY - .33, 42).castShadow = false; /* a little lower than our own lawn, or the two flicker through each other */ add(G('lakeS', () => { const g = new THREE.PlaneGeometry(900, 400); g.rotateX(-PI / 2); return g; }), lakeM, 0, gY + .02, 262).castShadow = false; box(320, .35, .4, stoneM, 0, gY - .2, 62).castShadow = false; /* the Zuidplas behind the houses across the road */ [-45, -15, 15, 45].forEach((x, i) => { const n0 = scene.children.length; villa(-x, i + 21, 1); scene.children.slice(n0).forEach(o => gR.add(o)); }); }
      for (let i = 0; i < 44; i++) { const x = -240 + i * 11 + (hs(i, 7) - .5) * 4, o = ico(3 + hs(i, 8) * 1.6, willowM[i % 3], x, yb + 4.5 + hs(i, 9) * 2, SH - 40 - hs(i, 6) * 8, null, 0); o.scale.y = .85; o.castShadow = false; } // tall trees behind the villas
    }
    // boats under way: a sloop along the shore, a sailing boat further out, one at anchor by a legakker
    const sailM = std('sail', { color: '#f3efe6', roughness: .85, side: THREE.DoubleSide }), hullW = R('#f2f0ea', .35), hullN = R('#1f2d44', .35), teak = R('#9a6a3e', .7), cush = R('#e9e2d4', .8), lampM = std('navlamp', { color: '#000', emissive: '#ffd9a0', emissiveIntensity: 2 });
    const triG = (key, a, b, c) => G(key, () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); return g; });
    const hull = (g, L, Wd, col) => { cbox(L, .45, Wd, .12, col, 0, 0, 0, g); const b = cone(Wd / 2, Wd * 1.1, col, L / 2 + Wd * .5, .22, 0, 4, g); b.rotation.z = -PI / 2; b.position.y = .22; b.scale.set(1, 1, 1); b.rotation.x = PI / 4; box(L * .92, .03, Wd * .82, teak, -.05, .45, 0, g); };
    const sloop = () => { const g = new THREE.Group(); hull(g, 4.6, 1.8, hullN); box(1.4, .34, 1.4, cush, -1.4, .48, 0, g); box(.5, .5, .4, hullW, .6, .48, 0, g); cyl(.012, .012, .7, R('#c9a24a', .3), -2.2, .48, 0, 5, g); box(.3, .2, .02, R('#ae1c28', .8), -2.05, 1.0, 0, g); box(.3, .07, .02, R('#f2f0ea', .8), -2.05, .93, 0, g); box(.3, .07, .02, R('#21468b', .8), -2.05, .86, 0, g); ico(.05, lampM, 2.1, .7, 0, g, 0); return g; };
    const sailer = (s = 1) => { const g = new THREE.Group(); hull(g, 5.6, 1.9, hullW); cyl(.04, .05, 8.4, R('#cfd2d4', .3), .5, .45, 0, 6, g); rod([.5, 1.3, 0], [-2.2, 1.3, 0], .03, R('#cfd2d4', .3), g); add(triG('mainsail', [.45, 1.35, 0], [.45, 8.6, 0], [-2.15, 1.35, 0]), sailM, 0, 0, 0, g); add(triG('jib', [.55, 1.0, 0], [.55, 7.6, 0], [3.3, .6, 0]), sailM, 0, 0, 0, g); ico(.05, lampM, .5, 8.9, 0, g, 0); g.scale.setScalar(s); return g; };
    const boats = k.dynamic(() => [
      { g: sloop(), cx: -18, cz: -45, rx: 56, rz: 8, w: -.05, p: 0 },
      { g: sailer(), cx: 12, cz: -66, rx: 96, rz: 9, w: .022, p: 2.2, heel: .14 },
      { g: sailer(.9), cx: 0, cz: 0, rx: 0, rz: 0, w: 0, p: 1, at: [-48, -79, .9] }]);
    for (const b of boats) { scene.add(b.g); b.g.traverse(m => { if (m.isMesh) m.castShadow = false; }); }
    const step = (dt, T) => { for (const b of boats) { const g = b.g;
      if (b.at) { g.position.set(b.at[0], gY + .02 + Math.sin(T * .9 + b.p) * .04, b.at[1]); g.rotation.set(Math.sin(T * .7) * .03, b.at[2] + Math.sin(T * .1) * .15, Math.sin(T * .8 + 1) * .04); continue; }
      const a = T * b.w + b.p, x = b.cx + Math.cos(a) * b.rx, z = b.cz + Math.sin(a) * b.rz, dx = -Math.sin(a) * b.rx * Math.sign(b.w), dz = Math.cos(a) * b.rz * Math.sign(b.w);
      g.position.set(x, gY + .02 + Math.sin(T * 1.3 + b.p) * .05, z); g.rotation.order = 'YXZ'; g.rotation.set(Math.sin(T * 1.1 + b.p) * .02, Math.atan2(-dz, dx), (b.heel || 0) * -Math.sign(b.w) + Math.sin(T * .9 + b.p) * .03); } };
    step(0, 0); (ctx.TICK || (ctx.TICK = [])).push(step);
  }
  /* ---------- cars: generic SUVs in the colours of the directors' own cars, no badges ---------- */
  function shapeOf(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; }
  function xg(pts, depth, bevel = .06) { const g = new THREE.ExtrudeGeometry(shapeOf(pts), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -depth / 2); return g; }
  const glassC = std('carglass', { physical: true, color: '#0b1014', roughness: .03, metalness: .3, clearcoat: 1 }), blk = std('cartrim', { color: '#101114', roughness: .32, metalness: .25 }), blkM = std('cartrimM', { color: '#1a1b1e', roughness: .75 });
  const head = std('headl', { color: '#fff', emissive: '#e8f1ff', emissiveIntensity: 1.2 }), tail = std('taill', { color: '#300', emissive: '#ff1a1a', emissiveIntensity: 1.6 }), drl = std('drl', { color: '#fff', emissive: '#ffffff', emissiveIntensity: 2 });
  function wheel(g, x, z, r, rimM, accent) { const side = z > 0 ? 1 : -1;
    const t = add(G('tire' + r, () => new THREE.CylinderGeometry(r, r, .27, 28)), std('tire', { color: '#151517', roughness: .85 }), x, r, z, g); t.rotation.x = PI / 2;
    const rim = add(G('rim' + r, () => new THREE.CylinderGeometry(r * .68, r * .68, .275, 24)), std('rimbk', { color: '#0e0f11', roughness: .5, metalness: .6 }), x, r, z, g); rim.rotation.x = PI / 2;
    for (let q = 0; q < 5; q++) { const a = q / 5 * PI * 2; for (const o of [-.08, .08]) { const sp = box(.036, r * .62, .02, rimM, 0, 0, 0, g); sp.position.set(x + Math.sin(a + o) * r * .33, r + Math.cos(a + o) * r * .33, z + side * .14); sp.rotation.z = -(a + o); }
      if (accent) { const ac = box(.05, r * .22, .022, accent, 0, 0, 0, g); ac.position.set(x + Math.sin(a) * r * .5, r + Math.cos(a) * r * .5, z + side * .142); ac.rotation.z = -a; } }
    const hub = cyl(r * .15, r * .15, .02, rimM, x, 0, z + side * .14, 10, g); hub.rotation.x = PI / 2; hub.position.y = r; }
  // Car bodies are smooth skins through cross-sections, sharp only where a real car has a crease (bonnet edge, roof edge).
  function skinGeo(st, closed = true) {
    const n = st[0].length, pos = [], idx = [], m = closed ? n : n - 1; for (const r of st) for (const q of r) pos.push(q[0], q[1], q[2]);
    for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
    if (closed) for (const i of [0, st.length - 1]) { const ci = pos.length / 3, c = [0, 0, 0]; for (const q of st[i]) { c[0] += q[0] / n; c[1] += q[1] / n; c[2] += q[2] / n; } pos.push(...c); for (let j = 0; j < n; j++) i ? idx.push(ci, i * n + j, i * n + (j + 1) % n) : idx.push(ci, (j + 1) % n, j); }
    // faces look away from the middle of the car
    let out = 0; const P = i => [pos[i * 3], pos[i * 3 + 1] - .9, pos[i * 3 + 2]];
    for (let i = 0; i < idx.length; i += 3) { const A = P(idx[i]), B = P(idx[i + 1]), C = P(idx[i + 2]), u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      out += (u[1] * v[2] - u[2] * v[1]) * (A[0] + B[0] + C[0]) * .12 + (u[2] * v[0] - u[0] * v[2]) * (A[1] + B[1] + C[1]) + (u[0] * v[1] - u[1] * v[0]) * (A[2] + B[2] + C[2]); }
    if (out < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  const mirror = (x, half) => { const r = half.map(([z, y]) => [x, y, z]); for (let i = half.length - 2; i > 0; i--) r.push([x, half[i][1], -half[i][0]]); return r; };
  // lower body: [x, half width, underside, shoulder height, crown of the bonnet]
  const bodyRing = ([x, hw, yb, ys, cr]) => { const h = ys - yb; return mirror(x, [[0, yb], [hw * .8, yb], [hw * .94, yb + .045], [hw * .99, yb + .15], [hw, yb + h * .45], [hw * .997, yb + h * .7], [hw * .997, yb + h * .7], [hw * .968, ys - .05], [hw * .95, ys - .008], [hw * .95, ys - .008], [hw * .9, ys + cr * .3], [hw * .55, ys + cr * .85], [0, ys + cr]]); };
  // cabin: [x, half width at the belt, belt height, half width at the roof, roof height, crown]. The side from belt (t=0) to roof edge (t=1):
  const cabPts = ([, wb, yb, wt, yt]) => [[wb, yb], [(wb + wt) / 2 + .028, yb + (yt - yb) * .52], [wt + .03, yt - Math.min(.075, (yt - yb) * .5)], [wt, yt - Math.min(.02, (yt - yb) * .2)]];
  const cabSide = (c, t) => { const Q = cabPts(c), [i, f] = t < .5 ? [0, t / .5] : t < .9 ? [1, (t - .5) / .4] : [2, (t - .9) / .1]; return [Q[i][0] + (Q[i + 1][0] - Q[i][0]) * f, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * f]; };
  const cabRing = c => { const Q = cabPts(c), [x, wb, yb, wt, yt, cr] = c; return mirror(x, [[0, yb - .05], [wb - .03, yb - .05], Q[0], Q[1], Q[2], Q[3], Q[3], [wt * .62, yt + cr * .8], [0, yt + cr]]); };
  const cabAt = (C, x) => { let i = 0; while (i < C.length - 2 && C[i + 1][0] < x) i++; const f = Math.min(1, Math.max(0, (x - C[i][0]) / (C[i + 1][0] - C[i][0]))); return C[i].map((v, k) => v + (C[i + 1][k] - v) * f); };
  const SPEC = {
    // big coupé-SUV: long bonnet, wide shoulders over large wheels, a roof that runs into a fast tail with a broad rear pillar
    coupe: { L: 4.99, w: 1.0, r: .41, fa: 1.56, ra: -1.44, top: [2, 6], pillar: [-1.2, -1.84],
      B: [[-2.495, .72, .5, .96, 0], [-2.47, .85, .38, 1.07, .006], [-2.4, .92, .31, 1.115, .01], [-2.4, .92, .31, 1.115, .01], [-2.15, .972, .27, 1.135, .014], [-1.44, 1.0, .25, 1.15, .018], [-.7, .972, .24, 1.14, .02], [0, .965, .24, 1.13, .02],
        [.7, .972, .24, 1.122, .028], [1.04, .985, .24, 1.115, .04], [1.56, 1.0, .25, 1.085, .045], [2.05, .975, .27, 1.05, .04], [2.33, .93, .31, 1.02, .028], [2.44, .87, .35, .995, .016], [2.44, .87, .35, .995, .016], [2.475, .82, .4, .97, .006], [2.495, .76, .46, .92, 0]],   // a station given twice is a crease: the bonnet edge
      C: [[-2.38, .84, 1.118, .78, 1.128, 0], [-2.12, .86, 1.132, .68, 1.33, .006], [-1.84, .875, 1.142, .6, 1.535, .012], [-1.5, .89, 1.15, .62, 1.598, .018], [-.9, .895, 1.142, .64, 1.652, .024], [-.15, .89, 1.13, .64, 1.672, .025], [.3, .885, 1.125, .635, 1.625, .02], [.72, .875, 1.12, .7, 1.4, .01], [1.04, .86, 1.115, .8, 1.128, 0]] },
    // compact crossover: shorter and more upright, with a steeper tailgate
    cross: { L: 4.54, w: .93, r: .36, fa: 1.42, ra: -1.31, top: [2, 6], pillar: [-1.5, -1.86],
      B: [[-2.27, .68, .5, 1.0, 0], [-2.24, .8, .38, 1.09, .008], [-2.14, .88, .31, 1.135, .012], [-1.8, .92, .27, 1.13, .016], [-1.31, .93, .25, 1.11, .02], [-.5, .915, .24, 1.09, .02], [.3, .915, .24, 1.08, .025],
        [.95, .92, .24, 1.068, .04], [1.42, .93, .25, 1.045, .045], [1.85, .9, .27, 1.01, .04], [2.1, .84, .31, .96, .03], [2.225, .76, .38, .9, .014], [2.27, .62, .5, .81, 0]],
      C: [[-2.13, .78, 1.13, .73, 1.145, 0], [-1.98, .8, 1.125, .66, 1.36, .008], [-1.78, .81, 1.12, .6, 1.565, .015], [-1.5, .82, 1.115, .6, 1.6, .02], [-.95, .83, 1.1, .61, 1.64, .025], [-.3, .83, 1.085, .61, 1.655, .025], [.25, .825, 1.075, .6, 1.6, .02], [.65, .815, 1.07, .66, 1.36, .01], [.95, .8, 1.065, .74, 1.08, 0]] },
    // small round city car (a 500-like shape, no badges): short rounded bonnet, a tall bubble of a cabin, an upright tail
    cinq: { L: 3.57, w: .82, r: .3, fa: 1.17, ra: -1.13, top: [2, 7], pillar: [-1.3, -1.62],
      B: [[-1.785, .64, .4, .86, 0], [-1.76, .73, .31, .9, .008], [-1.62, .79, .25, .93, .014], [-1.13, .815, .23, .94, .02], [0, .815, .22, .93, .02], [.85, .812, .23, .905, .035], [1.25, .795, .25, .87, .06], [1.55, .755, .28, .81, .065], [1.72, .68, .33, .75, .045], [1.785, .58, .41, .69, 0]],
      C: [[-1.69, .73, .93, .71, .95, 0], [-1.66, .74, .93, .66, 1.12, .012], [-1.58, .75, .935, .6, 1.3, .03], [-1.44, .755, .94, .56, 1.42, .05], [-1.15, .76, .94, .55, 1.475, .065], [-.5, .762, .94, .555, 1.495, .07], [.05, .758, .935, .55, 1.49, .07], [.4, .752, .925, .53, 1.43, .055], [.72, .745, .91, .56, 1.22, .03], [1.08, .735, .89, .7, .9, 0]] },
    // low shooting brake (a CLA-like estate, no badges): long low bonnet, a roof that falls gently into a short sloping tailgate
    brake: { L: 4.69, w: .91, r: .34, fa: 1.5, ra: -1.35, top: [2, 6], pillar: [-1.7, -2.05],
      B: [[-2.345, .66, .42, .86, 0], [-2.32, .78, .32, .92, .006], [-2.2, .86, .27, .95, .01], [-1.35, .9, .24, .96, .016], [-.5, .895, .23, .94, .02], [.4, .895, .23, .92, .025], [1.0, .9, .235, .9, .035], [1.5, .905, .245, .86, .045], [1.95, .87, .27, .8, .04], [2.2, .8, .31, .74, .025], [2.3, .72, .36, .7, .01], [2.345, .6, .44, .66, 0]],
      C: [[-2.22, .76, .95, .72, .97, 0], [-2.12, .78, .955, .64, 1.2, .008], [-1.9, .8, .96, .6, 1.36, .015], [-1.5, .81, .96, .6, 1.41, .02], [-.8, .82, .955, .61, 1.44, .025], [-.1, .82, .94, .61, 1.445, .025], [.3, .815, .93, .6, 1.41, .02], [.85, .8, .91, .64, 1.18, .01], [1.2, .78, .89, .72, .9, 0]] } };
  const seam = std('carseam', { color: '#0b0c0e', roughness: .6 });
  function car(x, z, ry, o = {}) {
    const K = o.kind || 'cross', coupe = K === 'coupe', S = SPEC[K], g = grp(x, z, ry, gY + .02), { L, w, r, fa, ra, B, C } = S, hl = L / 2, e = .011;
    const paintM = std('car' + o.c + (o.matte ? 'm' : ''), o.matte ? { physical: true, color: o.c, roughness: .42, metalness: .35, clearcoat: .3, clearcoatRoughness: .5 } : { physical: true, color: o.c, roughness: .2, metalness: .6, clearcoat: 1, clearcoatRoughness: .05 });
    add(G('carB' + K, () => skinGeo(B.map(bodyRing))), paintM, 0, 0, 0, g);
    add(G('carC' + K, () => skinGeo(C.map(cabRing))), o.glass || glassC, 0, 0, 0, g);
    // painted roof with its side rails, from the top of the windscreen to the spoiler
    add(G('carR' + K, () => skinGeo(C.slice(S.top[0], S.top[1] + 1).map(c => { const Q = cabPts(c), [px, , , wt, yt, cr] = c, h = [[Q[2][0] + e, Q[2][1] + .02], [Q[3][0] + e, Q[3][1] + e], [wt * .62, yt + cr * .8 + e], [0, yt + cr + e]]; return [...h.map(([pz, py]) => [px, py, -pz]).slice(0, 3), [px, h[3][1], 0], ...h.slice(0, 3).reverse().map(([pz, py]) => [px, py, pz])]; }), false)), o.roof || paintM, 0, 0, 0, g);
    for (const s of [-1, 1]) {
      // windscreen pillar and the broad rear pillar, both in body colour, following the glass
      // the strip uses the same stations and the same bends as the glass under it, so the glass never shows through
      const strip = (xs, t0) => skinGeo(xs.map(px => { const c = cabAt(C, px), a = t0(px); return [a, Math.max(a, .5), Math.max(a, .9), 1].map((t, q) => { const [pz, py] = cabSide(c, t); return [px, py + (q === 3 ? e : 0), s * (pz + e + .004)]; }); }), false);
      add(G('carA' + K + s, () => strip([C[C.length - 1][0], C[C.length - 2][0], C[C.length - 3][0]], () => .84)), paintM, 0, 0, 0, g);
      add(G('carD' + K + s, () => strip([S.pillar[0], ...C.filter(c => c[0] < S.pillar[0] - .05).map(c => c[0]).reverse()], px => Math.min(.96, Math.max(0, (px - S.pillar[1]) / (S.pillar[0] - S.pillar[1]))))), paintM, 0, 0, 0, g);
      // the glasshouse reads as separate windows: a satin strip along the belt, a centre pillar and a quarter-light bar
      const band = (xs, ts, off = .007) => skinGeo(xs.map(px => { const c = cabAt(C, px); return ts.map(t => { const [pz, py] = cabSide(c, t); return [px, py, s * (pz + e + off)]; }); }), false);
      const trimM = std('cartrimS', { color: '#30343a', roughness: .32, metalness: .85 }), pilM = std('carpil', { color: '#16181b', roughness: .55, metalness: .2 });
      const bx = []; for (let px = S.pillar[0]; px < C[C.length - 2][0] + .001; px += .2) bx.push(px); bx.push(C[C.length - 2][0] + .16);
      add(G('carBelt' + K + s, () => band(bx, [.0, .035, .07])), o.belt || (o.clad || o.matte ? pilM : trimM), 0, 0, 0, g);
      add(G('carPB' + K + s, () => band([-.17, -.12, -.07], [.05, .5, .9, .985])), pilM, 0, 0, 0, g);
      { const qx = ra + r + .16; add(G('carPQ' + K + s, () => band([qx - .028, qx, qx + .028], [.05, .5, .9, .985])), pilM, 0, 0, 0, g); }
      const cm = cabAt(C, C[C.length - 2][0] - .5), mz = cabSide(cm, .08); cbox(.12, .085, .17, .03, o.mirror || paintM, cm[0] + .42, mz[1], s * (mz[0] + .1), g); // mirror on the door
      for (const hx of [.34, -.58]) box(.15, .024, .02, o.clad ? blk : paintM, hx, cabAt(B, hx)[3] - .16, s * (cabAt(B, hx)[1] * .985 + .004), g);
      for (const sx of [fa - r - .32, -.12, ra + r + .2]) box(.008, .62, .006, seam, sx, .38, s * (cabAt(B, sx)[1] + .001), g);
      box(fa - ra - 2 * r - .16, .11, .03, blkM, (fa + ra) / 2, .215, s * (w - .012), g);
      for (const ax of [fa, ra]) { const k = r + (o.clad ? .11 : .085), d = cylS(k, k, .016, o.clad ? blkM : seam, 0, 0, 0, 28, g); d.rotation.x = PI / 2; d.position.set(ax, r, s * (w + .002));
        const fl = tor(k + .012, .026, o.clad ? blkM : paintM, ax, r - .01, s * (w - .004), PI, g, 6, 18); fl.scale.z = .7; // the flare over the wheel
        wheel(g, ax, s * (w - .125), r, o.rim || std('rimS', { color: '#c9cdd2', roughness: .2, metalness: 1 }), o.accent); }
    }
    if (K !== 'cinq' && K !== 'brake') for (const s of [-1, 1]) for (let i = S.top[0] + 1; i < S.top[1] - 1; i++) beam([C[i][0], C[i][4] + .035, s * (C[i][3] - .05)], [C[i + 1][0], C[i + 1][4] + .035, s * (C[i + 1][3] - .05)], .03, .03, blk, g);
    const rt = C[S.top[0]]; if (K !== 'cinq') cbox(.2, .03, 2 * rt[3] - .04, .012, blk, rt[0] + .02, rt[4] + rt[5] - .004, 0, g); // spoiler lip above the rear window
    if (coupe) { // tall eight-sided grille in a dark frame, slim lights at its top corners, a light bar across the tail, four pipes
      const oct = (a, h) => [[-a + .12, -h], [a - .12, -h], [a, -h + .13], [a, h - .1], [a - .1, h], [-a + .1, h], [-a, h - .1], [-a, -h + .13]];
      const fr = add(G('cframe', () => xg(oct(.56, .25), .03, .012)), std('grframe', { color: '#2a2c30', roughness: .28, metalness: .85 }), hl - .03, .64, 0, g); fr.rotation.y = PI / 2;
      const gr = add(G('cgrille', () => xg(oct(.5, .2), .03, .01)), blk, hl - .014, .64, 0, g); gr.rotation.y = PI / 2;
      for (let q = 0; q < 6; q++) box(.014, .012, .92 - Math.abs(q - 2.5) * .05, std('grbar', { color: '#34373c', roughness: .3, metalness: .7 }), hl + .022, .48 + q * .064, 0, g);
      for (const s of [-1, 1]) { const h = box(.05, .05, .3, head, hl - .016, .895, s * .6, g); h.rotation.y = -s * .14; const d = box(.05, .013, .3, drl, hl - .03, .934, s * .6, g); d.rotation.y = -s * .14;
        const it = box(.05, .2, .2, blk, hl - .022, .52, s * .645, g); it.rotation.y = -s * .2; box(.05, .012, .17, std('grbar'), hl - .012, .52, s * .645, g).rotation.y = -s * .2; }
      box(.12, .06, 1.5, blkM, hl - .075, .33, 0, g); box(.16, .028, 1.74, blkM, hl - .05, .262, 0, g); box(.03, .05, .78, std('skid', { color: '#9aa0a8', roughness: .3, metalness: .9 }), hl + .012, .3, 0, g);
      for (const s of [-1, 1]) { const w = box(.05, .03, .16, drl, hl - .05, .9, s * .8, g); w.rotation.y = -s * .5; }
      box(.04, .04, 1.52, tail, -hl + .028, 1.03, 0, g); box(.04, .065, 1.4, blk, -hl + .02, .975, 0, g);
      for (const s of [-1, 1]) { const t = box(.045, .05, .2, tail, -hl + .05, 1.03, s * .8, g); t.rotation.y = s * .32; }
      box(.16, .17, 1.6, blkM, -hl + .09, .3, 0, g); for (const s of [-1, 1]) for (const d of [-.08, .08]) { const p = cylS(.047, .047, .1, std('pipe', { color: '#15171a', roughness: .2, metalness: .9 }), 0, 0, 0, 14, g); p.rotation.z = PI / 2; p.position.set(-hl + .01, .335, s * .56 + d); }
    } else if (K === 'brake') { // a wide low grille with one chrome bar, slim angled lights, tail lights that run into the tailgate, two chrome exhaust trims
      const chrome = std('chrome5', { color: '#d9dde2', roughness: .15, metalness: 1 });
      cbox(.05, .2, .86, .04, blk, hl - .03, .42, 0, g); box(.03, .022, .84, chrome, hl - .005, .53, 0, g); ico(.05, chrome, hl - .0, .53, 0, g, 1).scale.set(.4, 1, 1);
      for (const s of [-1, 1]) { const h = box(.24, .045, .26, head, hl - .14, .66, s * .62, g); h.rotation.y = -s * .3; h.rotation.z = -.12; const d = box(.2, .012, .22, drl, hl - .13, .69, s * .62, g); d.rotation.y = -s * .3;
        const t = box(.05, .06, .36, tail, -hl + .04, .86, s * .55, g); t.rotation.y = s * .2; box(.04, .05, .2, tail, -hl + .02, .86, s * .2, g);
        const ex = cbox(.05, .07, .22, .02, chrome, -hl + .05, .3, s * .5, g); ex.rotation.y = s * .05; }
      box(.12, .14, 1.5, blkM, hl - .06, .28, 0, g); box(.14, .16, 1.6, blkM, -hl + .07, .32, 0, g); box(.02, .02, 1.2, chrome, -hl + .0, .42, 0, g);
    } else if (K === 'cinq') { // round headlights with round lamps below them, a chrome bar like a moustache, a small grille low in the bumper, upright tail lights
      const chrome = std('chrome5', { color: '#d9dde2', roughness: .15, metalness: 1 });
      for (const s of [-1, 1]) { const h = cylS(.085, .085, .03, head, 0, 0, 0, 20, g); h.rotation.z = PI / 2; h.position.set(hl - .1, .74, s * .55); const hr = tor(.088, .012, chrome, hl - .085, .74, s * .55, PI * 2, g, 5, 20); hr.rotation.y = PI / 2;
        const f = cylS(.055, .055, .03, drl, 0, 0, 0, 18, g); f.rotation.z = PI / 2; f.position.set(hl - .06, .55, s * .5);
        const t = cbox(.04, .2, .11, .03, tail, -hl + .035, .72, s * .66, g); t.rotation.y = s * .25; box(.03, .03, .09, M.bulb || drl, -hl + .02, .77, s * .66, g); }
      box(.03, .025, .5, chrome, hl - .03, .66, 0, g); ico(.035, chrome, hl - .01, .66, 0, g, 1).scale.set(.5, 1, 1);
      cbox(.06, .1, .5, .03, blk, hl - .02, .44, 0, g); box(.1, .14, 1.36, blkM, hl - .06, .3, 0, g); box(.12, .16, 1.4, blkM, -hl + .07, .3, 0, g); box(.02, .02, .9, chrome, -hl + .005, .55, 0, g);
    } else { // crossover: slim running lights high on the nose, the main lights below, tall tail lights, black bumpers all round
      const hx = [[0, -.15], [.4, -.15], [.5, 0], [.4, .13], [-.4, .13], [-.5, 0], [-.4, -.15]]; const gr = add(G('hgrille', () => xg(hx, .02, .01)), blk, hl - .012, .58, 0, g); gr.rotation.y = PI / 2; for (let q = 0; q < 3; q++) box(.012, .016, .78, std('grbar', { color: '#34373c', roughness: .3, metalness: .7 }), hl + .013, .49 + q * .07, 0, g);
      for (const s of [-1, 1]) { const d = box(.2, .024, .06, drl, hl - .4, .985, s * .66, g); d.rotation.y = s * .25; const h = box(.05, .1, .2, head, hl - .13, .7, s * .6, g); h.rotation.y = -s * .4;
        const t = box(.05, .25, .09, tail, -hl + .075, 1.0, s * .75, g); t.rotation.y = s * .4; box(.035, .042, .26, tail, -hl + .03, 1.04, s * .5, g); }
      box(.13, .19, 1.42, blkM, hl - .07, .31, 0, g); box(.15, .22, 1.5, blkM, -hl + .08, .31, 0, g); const p = cylS(.045, .045, .1, std('pipeC', { color: '#c9cdd2', roughness: .2, metalness: 1 }), 0, 0, 0, 12, g); p.rotation.z = PI / 2; p.position.set(-hl + .0, .3, .55);
    }
    if (o.plate) { const pm = ctexMat(256, 56, (cx, cw, ch) => { cx.fillStyle = '#f6c90e'; cx.fillRect(0, 0, cw, ch); cx.fillStyle = '#1d3a8a'; cx.fillRect(0, 0, 26, ch); cx.fillStyle = '#fff'; cx.font = '700 14px sans-serif'; cx.fillText('NL', 4, 48); cx.fillStyle = '#111'; cx.font = '700 36px monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(o.plate, 140, 30); });
      pic(.5, .11, pm, hl + (coupe ? .034 : .014), coupe ? .345 : .34, 0, PI / 2, g); pic(.5, .11, pm, -hl - .004, coupe ? .74 : .72, 0, -PI / 2, g); }
    return g;
  }

  /* ---------- parking beside the building ---------- */
  const PX = 19.1; box(8.2, .02, 15.8, roadM, PX, gY - .008, 3.1).castShadow = false; box(5, .03, 2.9, roadM, 20.6, gY - .004, 12.3).castShadow = false; box(8.6, .12, .16, M.concrete, PX, gY, -4.85); box(.16, .12, 15.8, M.concrete, 23.25, gY, 3.1); box(.16, .12, 15.8, M.concrete, 14.95, gY, 3.1);
  const BAYS = [8.6, 5.7, 2.8, -.1, -3.0], white = R('#ece8dc', .6);
  for (let i = 0; i <= BAYS.length; i++) flat(5.2, .09, white, 17.8, i < BAYS.length ? BAYS[i] + 1.45 : BAYS[i - 1] - 1.45, gY + .014);
  function parkSign(z, l1, l2, c) { const g = grp(15.32, z, PI / 2, gY); cyl(.03, .03, 1.7, M.alu, 0, 0, 0, 6, g); const m = ctexMat(256, 160, (cx, w, h) => { cx.fillStyle = c; cx.fillRect(0, 0, w, h); cx.strokeStyle = '#fff'; cx.lineWidth = 6; cx.strokeRect(8, 8, w - 16, h - 16); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = '500 34px Jost, sans-serif'; if ('letterSpacing' in cx) cx.letterSpacing = '4px'; cx.fillText(l1, w / 2 + 2, 56); cx.font = '700 50px Jost, sans-serif'; cx.fillText(l2, w / 2 + 2, 108); });
    cbox(.74, .48, .04, .01, R(c, .5), 0, 1.3, 0, g); pic(.7, .44, m, 0, 1.54, .022, 0, g); pic(.7, .44, m, 0, 1.54, -.022, PI, g); box(1.9, .12, .2, M.concrete, .0, 0, .55, g); }
  parkSign(BAYS[0], 'DIRECTIE', 'ANDY', '#1d1d1f'); parkSign(BAYS[1], 'DIRECTIE', 'ALEX', '#1d1d1f'); parkSign(BAYS[3], 'W&V', 'DAPHNE', '#1d1d1f'); for (const i of [2, 4]) parkSign(BAYS[i], 'W&V', 'BEZOEKERS', '#2f6b6b');
  // Andy: big coupé-SUV, matt wine red with black details. Alex: compact crossover, dark blue with black cladding and blue wheel accents.
  car(18.0, BAYS[0], PI, { kind: 'coupe', c: '#6a2d35', matte: 1, roof: std('roofK', { physical: true, color: '#0b0c0e', roughness: .18, metalness: .6, clearcoat: 1 }), plate: 'W-V-01', rim: std('rimK', { color: '#0c0d0f', roughness: .25, metalness: .9 }), mirror: blk });
  car(17.8, BAYS[1], PI, { kind: 'cross', c: '#1c3f66', clad: 1, plate: 'W-V-02', rim: std('rimD', { color: '#8d939a', roughness: .25, metalness: 1 }), accent: std('rimBlue', { color: '#1f6fd6', roughness: .3, metalness: .6 }), mirror: blk });
  car(18.0, BAYS[3], PI, { kind: 'cinq', c: '#121316', plate: 'W-V-03', glass: std('glass5', { physical: true, color: '#3b4c58', roughness: .04, metalness: .5, clearcoat: 1 }), belt: std('chrome5', { color: '#d9dde2', roughness: .15, metalness: 1 }), rim: std('rim5', { color: '#d4d8dc', roughness: .2, metalness: 1 }), mirror: blk }); // Daphne's car: a small black city car
  for (const z of [7.15, 1.35]) { const g = grp(15.5, z, 0, gY); cbox(.24, 1.25, .16, .03, M.whiteLac, 0, 0, 0, g); box(.1, .14, .01, M.ledG, .0, .95, .082, g).castShadow = false; rod([.0, .7, .08], [.3, .25, .3], .014, M.black, g, 4); }
  { cyl(.06, .09, 4.6, M.alu, 23.0, gY, 3.1, 8); cbox(.6, .1, .24, .03, M.alu, 22.7, gY + 4.5, 3.1); box(.5, .02, .18, M.bulb, 22.7, gY + 4.49, 3.1).castShadow = false; plight(22.5, gY + 4.2, 3.1, 16, 2.4, true); }
  // the road stays quiet: now and then one car drives past, every two to four minutes, alternating the lanes (the parked cars on the road are gone)
  { const pc = k.dynamic(() => car(0, 15.1, 0, { kind: 'cross', c: '#55606a' })); k.bake(pc); pc.visible = false; let t = 45, n = 0, dir = 1;
    (ctx.TICK || (ctx.TICK = [])).push(dt => { if (!pc.visible) { t -= dt; if (t > 0) return; n++; dir = n % 2 ? 1 : -1; pc.position.set(-dir * 62, gY + .02, dir > 0 ? 15.1 : 17.6); pc.rotation.y = dir > 0 ? 0 : PI; pc.visible = true; return; }
      pc.position.x += dir * 8.5 * dt; if (Math.abs(pc.position.x) > 62) { pc.visible = false; t = 120 + ((n * .618) % 1) * 120; } }); }

  /* ---------- trees, hedges, neighbours ---------- */
  const fairyM = ['#ffd9a0', '#ffe6b8', '#ffcf80'].map((c, i) => std('fairy' + i, { color: '#000', emissive: c, emissiveIntensity: 3 }));
  const ornM = [0, 1, 2, 3].map(q => std('orn' + q, { physical: true, color: ['#c1121f', '#ffd166', '#e0e0e0', '#2a9d8f'][q], roughness: .1, metalness: .7, clearcoat: 1 }));
  const starM = std('starM', { color: '#ffd166', emissive: '#ffd166', emissiveIntensity: 2.5 }), starG = () => G('star', () => new THREE.OctahedronGeometry(.13));
  const pineC = ['#1f4a2c', '#24553a', '#2c6141', '#1b4127'], roundC = ['#4f7f38', '#5c8c3e', '#6d9a45'];
  // near the office a fir has four tiers of boughs that hang, darker towards the trunk, lighter (in December: snowed) at the tips; further away three plain cones do
  const hsT = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, WH = paint('#ffffff', 'matte');
  const tierG = c => G('tier' + c, () => { let g = new THREE.LatheGeometry([[0, 1], [.3, .52], [.78, .13], [1, 0], [.35, .12]].map(([r, y]) => new THREE.Vector2(Math.max(r, .0001), y)), 8).toNonIndexed(); g = k.round(k.orient(g), 1.3);
    const P = g.attributes.position, col = new Float32Array(P.count * 3), b = new THREE.Color(c), w = new THREE.Color().setRGB(.94, .96, .97), q = new THREE.Color(); // w: snow, mixed in as the eye sees it (sRGB), not in linear light
    for (let i = 0; i < P.count; i += 3) { const under = Math.max(P.getY(i), P.getY(i + 1), P.getY(i + 2)) < .2; for (let j = i; j < i + 3; j++) { const r = Math.hypot(P.getX(j), P.getZ(j)); q.copy(b).multiplyScalar(under ? .5 : .72 + .36 * r); if (XMAS && !under && r > .9) { q.convertLinearToSRGB().lerp(w, .5).convertSRGBToLinear(); } col[j * 3] = q.r; col[j * 3 + 1] = q.g; col[j * 3 + 2] = q.b; } }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; });
  const blobG = c => G('blob' + c, () => { const g = new THREE.SphereGeometry(1, 10, 7), P = g.attributes.position, col = new Float32Array(P.count * 3), b = new THREE.Color(c), q = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = .86 + .28 * hsT(Math.round(x * 7) * 3.1 + Math.round(y * 7) * 5.7 + Math.round(z * 7) * 9.3); P.setXYZ(i, x * n, y * n * .92, z * n); q.copy(b).multiplyScalar(.74 + .3 * (y * .5 + .5) + (n - 1) * .5); col[i * 3] = q.r; col[i * 3 + 1] = q.g; col[i * 3 + 2] = q.b; }
    g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }); // a crown with bumps, lighter on top
  // where leaves and needles go (groen.js); on a slow device, and for what is built here only for the seeded stream, the plain shapes do
  const GREEN = ctx.GREEN, TREES = ctx.TREES = [], HEDGES = ctx.HEDGES || (ctx.HEDGES = []), gone = (o, keep) => { if (GREEN && !keep) k.drop(o); return o; };
  function tree(x, z, s, kind = 'pine', lights = false, skip = false) {
    cyl(.09 * s, .14 * s, 1 * s, R('#5a3d28', .95), x, gY, z, 6);
    if (kind === 'pine') { const pc = pick(pineC), m = R(pc, .9), near = Math.hypot(x - 2, z + 4) < 36; if (!skip) TREES.push({ kind, x, y: gY, z, s, c: pc, near });
      if (near) [[.7, 1.2, 1.25], [1.4, .95, 1.15], [2.1, .7, 1.05], [2.75, .46, 1]].forEach(([y, r, h], q) => { const o = add(tierG(pc), WH, x, gY + y * s, z); o.scale.set(r * s, h * s, r * s); o.rotation.y = q * 1.1 + hsT(x * 3.3 + z); gone(o); });
      else for (let q = 0; q < 3; q++) { const c = cone(1.15 - q * .3, 1.5 - q * .15, m, x, gY + (1.5 + q * .8) * s - (1.5 - q * .15) / 2 * s, z, 7); c.scale.setScalar(s); c.position.y = gY + (1.5 + q * .8) * s; gone(c); }
      if (XMAS && lights) { for (let q = 0; q < 26; q++) { const f = q / 26, y = gY + (.95 + f * 2.5) * s, r = (1.08 - f * .95) * s, t = q * 2.39; ico(.04, fairyM[q % 3], x + Math.cos(t) * r, y, z + Math.sin(t) * r, null, 0).castShadow = false; }
        for (let q = 0; q < 6; q++) { const f = rnd() * .8, t = rnd() * 6.28, r = (1.05 - f * .95) * s; ico(.07 * s, ornM[q % 4], x + Math.cos(t) * r, gY + (1 + f * 2.4) * s, z + Math.sin(t) * r, null, 1); }
        const st = add(starG(), starM, x, gY + 3.65 * s, z); st.castShadow = false; st.scale.setScalar(2 * s); }
      return; }
    const rc = pick(roundC), balls = []; TREES.push({ kind, x, z, s, c: rc, balls }); for (let q = 0; q < 3; q++) { const o = add(blobG(rc), WH, x + (rnd() - .5) * .8 * s, gY + (1.6 + rnd() * .7) * s, z + (rnd() - .5) * .8 * s); o.scale.setScalar((.75 + rnd() * .4) * s); const r1 = rnd(), r2 = rnd(); o.rotation.y = (r1 + r2) * 3; balls.push([o.position.x, o.position.y, o.position.z, o.scale.x]); gone(o); }
  }
  for (let i = 0; i < 210; i++) { const x = rnd() * 116 - 58, z = rnd() * 84 - 52; if (x > -21 && x < 25 && z > -24 && z < 11.5) continue; if (z > 10.5 && z < 22) continue; if (z < -24 && z > -34) continue; const n0 = scene.children.length, weg = z < -24 || treeFree(x, z); tree(x, z, .9 + rnd() * .8, 'pine', Math.hypot(x, z + 4) < 32 && rnd() > .35, weg); if (weg) scene.children.slice(n0).forEach(k.drop); } // across the water is the lake now: those trees are built for the seeded stream, then taken out
  for (const [x, z] of [[-22, 12.6], [27, 13], [-30, 12.8], [-12, 20.5], [6, 20.6], [-24, 20.5], [25.4, 7.4], [25.9, -.2]]) tree(x, z, 1.1, 'round');
  for (const [x, z] of [[-21.9, 7.6], [-22.3, -10.6], [-22.3, 1.3], [17, -15], [16, -19], [20, -8], [25, -6]]) { const n0 = scene.children.length, weg = treeFree(x, z); tree(x, z, 1.2, 'pine', true, weg); if (weg) scene.children.slice(n0).forEach(k.drop); } // the last four made way for the padel court (tuin.js)
  const hedge = (x1, x2, z, d = .7) => { HEDGES.push([x1, x2, gY + .04, gY + .75, z - d / 2, z + d / 2]); return cbox(x2 - x1, .75, d, .2, M.foliage, (x1 + x2) / 2, gY, z); };
  hedge(-13.8, -1.6, 9.95); hedge(5.6, 13.8, 9.95); for (let i = 0; i < 46; i++) ico(.05, R(pick(['#ff6b9a', '#ffd166', '#f8f9fa', '#c77dff']), .6), (rnd() > .5 ? -13.4 + rnd() * 11.4 : 5.9 + rnd() * 7.6), gY + .76, 9.7 + rnd() * .5, null, 0);
  { const h = cbox(.6, .75, 13.5, .2, M.foliage, 14.6, gY, 2.2); HEDGES.push([14.3, 14.9, gY + .04, gY + .75, 2.2 - 6.75, 2.2 + 6.75]); }
  function house(x, w, hgt, c) { box(w, hgt, 7, M.brick, x, gY, 26); add(G(`roof${w}`, () => { const gg = new THREE.CylinderGeometry(.01, 4.4, 2.6, 4, 1); gg.rotateY(PI / 4); gg.scale(w / 6.2, 1, 7.4 / 6.2); return gg; }), R(c, .8), x, gY + hgt + 1.3, 26);
    for (let q = 0; q < Math.floor(w / 2.2); q++) for (let f = 0; f < 2; f++) box(1, 1.2, .05, std('hwin', { color: '#22303a', roughness: .1, emissive: '#ffcf8a', emissiveIntensity: 0 }), x - w / 2 + 1.2 + q * 2.2, gY + .9 + f * 2.6, 22.47); }
  // the old row of brick houses across the road made way for villas (in the lake block)

  /* ---------- entrance front ---------- */
  const bronze = R('#4b3b2a', .4, .7); // the canopy is bronze; the marble portal, the runner and the lanterns are in rooms.js
  for (const s of [-1, 1]) { cbox(.12, 2.75, .12, .02, bronze, EX + s * 2.25, gY, 11.2); box(.1, .1, 2.3, bronze, EX + s * 2.25, 2.48, 10.1); }
  box(4.7, .1, .1, bronze, EX, 2.48, 11.2); for (let i = -1; i <= 1; i++) box(.06, .08, 2.3, bronze, EX + i * 1.12, 2.5, 10.1);
  box(4.6, .025, 2.4, M.glass, EX, 2.58, 10.1).castShadow = false; box(4.5, .02, .06, M.bulb, EX, 2.46, 9.24).castShadow = false; plight(EX, 2.3, 10.2, 7, 1.4);
  for (const s of [-1, 1]) box(1.3, .04, 1.7, M.grass, EX + s * 3.25, gY + .02, 10.3).castShadow = false;
  P1.plant(EX - 3.25, 10.45, 1.25, 'broad', 'black', gY + .04); P1.plant(EX + 3.25, 10.45, 1.25, 'broad', 'black', gY + .04);
  const signM = ctexMat(1024, 256, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '500 112px Jost, Helvetica, sans-serif'; c.fillText('W&V', w / 2, h * .42); c.font = '400 40px Jost, Helvetica, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '10px'; c.fillText('WEBSITES · INNOVATIONS', w / 2 + 5, h * .8); c.letterSpacing = '0px'; }, true);
  cbox(2.9, 1, .3, .02, bronze, 9.4, gY, 10.45); pic(2.6, .65, signM, 9.4, .38 + gY + .1, 10.61, 0);
  { const g = grp(EX - 2.9, 11.5, 0, gY); cbox(.5, 1.0, .4, .03, R('#2f4a3f', .4), 0, .15, 0, g); box(.42, .06, .02, M.brass, 0, .9, .21, g); box(.5, .02, .4, M.brass, 0, 1.15, 0, g); for (const s of [-1, 1]) box(.05, .15, .05, M.dark, s * .18, 0, 0, g); } // post box

  /* ---------- terrace: sofa corner, barbecue, a spot for a break outside ---------- */
  const TX0 = -16.5, TZ = -4.8; box(4.6, .1, 7.2, M.deck, TX0, gY + .2, TZ); box(.9, .08, 1.8, M.deck, -14.5, gY + .22, TZ);
  for (const [x, z] of [[-18.6, -8.2], [-14.5, -8.2], [-18.6, -1.4], [-14.5, -1.4]]) cbox(.14, 2.7, .14, .02, M.woodD, x, 0, z); for (let z = -8.2; z <= -1.4; z += .425) box(4.4, .07, .07, M.woodD, -16.55, 2.7, z); for (const x of [-18.6, -14.5]) box(.1, .14, 7, M.woodD, x, 2.58, TZ);
  for (let i = 0; i < 26; i++) { const t = i / 25, x = -18.5 + (i % 2 ? 3.9 : 0) * 0 + t * 3.9, z = -8.1 + ((i * 7) % 26) / 25 * 6.6; ico(.035, fairyM[i % 3], x, 2.5 - Math.sin(t * PI * 3) * .08, z, null, 0).castShadow = false; }
  { const m = std('fabOut', { color: '#8a9096', roughness: .95 }); for (const o of [P1.sofa(-18.1, -6.4, PI / 2, 2.2, m, { pillows: ['#e9c46a', '#2f6b6b'] }), P1.coffeeTable(-16.6, -6.3, PI / 2, 1.0, .55, { top: M.deck })]) { k.drop(o); } // kept for the seeded stream; the lounge is rebuilt in rooms.js
    P1.plant(-18.2, -1.9, 1.1, 'palm', 'terra', gY + .3); P1.plant(-14.85, -7.9, 1, 'bush', 'square', gY + .3); P1.plant(-14.85, -1.75, 1, 'snake', 'terra', gY + .3); }
  { const g = grp(-17.6, -3.0, .4, gY + .3); for (let i = 0; i < 3; i++) { const a = i * 2.09; rod([Math.sin(a) * .3, 0, Math.cos(a) * .3], [Math.sin(a) * .16, .62, Math.cos(a) * .16], .014, M.aluL, g, 4); } lathe('bbq', [[.02, .5], [.2, .56], [.3, .72], [.3, .76], [.28, .76], [.19, .6], [.02, .56]], M.black, 0, 0, 0, 12, g); lathe('bbqlid', [[.3, 0], [.28, .1], [.16, .2], [.02, .23]], R('#b3261e', .3), .0, .77, .0, 12, g).rotation.z = .0; cyl(.02, .02, .04, M.woodD, 0, 1.0, 0, 6, g); cyl(.28, .28, .01, M.steel, 0, .745, 0, 12, g);
    cbox(.6, .04, .4, .01, M.woodL, .6, .7, 0, g); for (const [dx, dz] of [[.36, -.16], [.84, -.16], [.36, .16], [.84, .16]]) box(.03, .7, .03, M.dark, dx, 0, dz, g); cyl(.06, .06, .012, M.ceramic, .5, .74, .05, 10, g); for (let i = 0; i < 3; i++) cyl(.014, .014, .1, R('#b5643a', .7), .47 + i * .03, .752, .05, 5, g).rotation.z = PI / 2; cyl(.03, .03, .16, R('#c0392b', .4), .78, .74, -.08, 6, g); rod([.68, .76, .1], [.86, .76, .14], .008, M.steel, g, 4); }
  { const g = grp(-15.4, -2.6, 0, gY + .3); cbox(1.7, .05, .8, .012, M.deck, 0, .72, 0, g); for (const s of [-1, 1]) { cbox(1.7, .04, .28, .012, M.deck, 0, .44, s * .66, g); for (const t of [-1, 1]) rod([t * .65, .74, 0], [t * .65, 0, s * .7], .03, M.woodD, g, 4); } cyl(.035, .03, .1, M.ceramic, -.3, .77, .1, 8, g); cyl(.035, .03, .1, M.ceramic, .2, .77, -.15, 8, g); }
  { const g = grp(-14.95, -6.9, 0, gY + .3); cyl(.13, .15, .03, M.dark, 0, 0, 0, 10, g); cyl(.03, .03, .85, M.steel, 0, .03, 0, 8, g); lathe('ash', [[.03, 0], [.1, .03], [.1, .07], [.09, .07], [.085, .035], [.001, .03]], M.steel, 0, .88, 0, 10, g); }
  { const g = grp(-18.2, -4.2, 0, gY + .3); cyl(.2, .24, .06, M.dark, 0, 0, 0, 10, g); cyl(.03, .03, 1.9, M.steel, 0, .06, 0, 8, g); lathe('heat', [[.06, 0], [.1, .2], [.08, .22], [.02, .22]], M.steel, 0, 1.75, 0, 10, g); lathe('heatT', [[.42, 0], [.3, .08], [.02, .12]], M.steel, 0, 2.02, 0, 12, g); cyl(.07, .07, .16, std('heatglow', { color: '#300', emissive: '#ff6a2a', emissiveIntensity: 1.6 }), 0, 1.78, 0, 8, g).castShadow = false; plight(-18.2, 1.8, -4.2, 5, .9); }
  P1.plant(-17.6, -.9, 1, 'snake', 'terra', gY); const puddles = []; for (const [x, z, w] of [[-6, 12.1, 1.6], [9, 12.5, 1.1], [-14, 16.6, 2.2], [4, 15.8, 1.8], [19.5, 10.4, 1.5], [21.8, .6, 1.8]]) { const pm = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 20), std('puddle', { physical: true, color: '#2e3a44', roughness: .02, metalness: .2, transparent: true, opacity: .8, clearcoat: 1 })); pm.rotation.x = -PI / 2; pm.scale.y = .55; pm.position.set(x, gY + .035, z); k.scene.add(pm); puddles.push(pm); }
  return { roadM, puddles, gY, car, tree };
}
