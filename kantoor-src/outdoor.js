// Everything outside: street, canal, parking with the directors' cars, trees, terrace and the entrance front.
import * as THREE from 'three';
import { rnd, pick } from './textures.js';

export function buildOutdoor(k, M, P1, P2, ctx) {
  const { R, paint, std, box, cbox, cyl, cylS, cone, ico, tor, lathe, pic, grp, rod, beam, add, G, flat, ctexMat, inBucket, loft, ring8, extr } = k;
  const { EX, XMAS, plight } = ctx, PI = Math.PI, gY = -.3;
  /* ---------- ground, street, canal ---------- */
  box(130, .2, 96, M.grass, 0, gY - .2, -6).castShadow = false;
  box(28.6, .3, 26.6, M.concrete, 0, gY, -4);
  box(84, .02, 2.8, M.klinker, 0, gY, 12.3).castShadow = false; box(5.0, .025, 2.4, M.concrete, EX, gY, 10.1).castShadow = false;
  { const r = extr('ramp', [[0, 0], [1.2, gY + .025], [0, gY + .025]], 3.0, M.concrete, EX, 0, 9.3); r.rotation.y = -PI / 2; for (const s of [-1, 1]) box(.06, .05, 1.2, M.alu, EX + s * 1.5, gY + .02, 9.9); }
  const roadM = M.asphalt; box(84, .02, 5.6, roadM, 0, gY - .01, 16.3).castShadow = false;
  for (let x = -40; x < 41; x += 4) flat(1.8, .13, R('#e6e1cf', .6), x, 16.3, gY + .012);
  box(84, .14, .2, M.concrete, 0, gY, 13.72); box(84, .14, .2, M.concrete, 0, gY, 18.95); box(84, .02, 2.6, M.klinker, 0, gY, 20.4).castShadow = false;
  box(74, .02, 9, M.water, 0, gY + .004, -29).castShadow = false; box(74, .12, .35, M.concrete, 0, gY, -24.4); box(74, .12, .35, M.concrete, 0, gY, -33.6);
  for (let i = 0; i < 9; i++) box(.7, .08, 3.2, M.deck, -6 + i * .75, gY - .02, -26.2); for (const x of [-6.1, -.1]) for (const z of [-24.9, -27.6]) cyl(.08, .08, .9, M.woodD, x, gY - .6, z, 8);
  { // a sloop at the jetty: this is Vinkeveen after all
    const g = grp(2.2, -27.2, .12, gY - .05), hull = (w, y, f) => [[0, y, 2.3 * f], [w * .6, y, 1.6 * f], [w, y, .4], [w, y, -1.7], [w * .7, y, -2.1], [-w * .7, y, -2.1], [-w, y, -1.7], [-w, y, .4], [-w * .6, y, 1.6 * f]];
    loft('boat', [hull(.55, 0, .9), hull(.95, .35, 1), hull(1, .55, 1.02)], R('#f1ede4', .4), 0, 0, 0, g); loft('boat2', [hull(1.02, .5, 1.02), hull(1.03, .58, 1.03)], R('#1d3557', .5), 0, 0, 0, g, false, false); box(1.7, .04, 3.4, M.deck, 0, .3, -.2, g);
    for (const z of [-.9, .5]) cbox(1.7, .06, .32, .01, M.woodL, 0, .42, z, g); cbox(.3, .42, .26, .04, M.dark, 0, .45, -2.2, g); cyl(.03, .03, .5, M.aluL, 0, .1, -2.3, 6, g); rod([-.5, .55, 2.0], [-4.6, .25, 1.7], .012, R('#d8c49a', .9), g, 4);
  }
  for (const x of [-16, -4, 8, 21]) { cyl(.05, .08, 4.2, M.alu, x, gY, 13.4, 8); box(.9, .05, .07, M.alu, x + .4, gY + 4.15, 13.4); cbox(.5, .1, .22, .03, M.alu, x + .85, gY + 4.05, 13.4); box(.4, .02, .16, M.bulb, x + .85, gY + 4.04, 13.4).castShadow = false; plight(x + .85, gY + 3.8, 13.6, 14, 2.2, true); }
  for (const x of [-9, 11.5]) { const g = grp(x, 12.9, 0, gY); for (let q = 0; q < 4; q++) cbox(1.6, .04, .1, .012, M.deck, 0, .44, -.18 + q * .12, g); for (let q = 0; q < 3; q++) cbox(1.6, .1, .03, .012, M.deck, 0, .56 + q * .12, .24, g); for (const dx of [-.7, .7]) box(.06, .75, .5, M.alu, dx, 0, 0, g); }
  function bike(x, z, r, c) { const g = grp(x, z, r, gY), m = R(c, .35, .4); for (const dz of [-.5, .5]) { tor(.32, .018, M.black, 0, .34, dz, PI * 2, g, 5, 16).rotation.y = PI / 2; tor(.3, .006, M.aluL, 0, .34, dz, PI * 2, g, 4, 12).rotation.y = PI / 2; }
    rod([0, .34, -.5], [0, .78, -.2], .016, m, g, 5); rod([0, .78, -.2], [0, .62, .4], .016, m, g, 5); rod([0, .34, -.5], [0, .34, 0], .014, m, g, 5); rod([0, .34, 0], [0, .62, .4], .016, m, g, 5); rod([0, .34, 0], [0, .78, -.2], .014, m, g, 5); rod([0, .34, .5], [0, .9, .38], .014, m, g, 5);
    cbox(.12, .04, .24, .015, M.leatherK, 0, .8, -.24, g); box(.5, .025, .025, M.black, 0, .9, .38, g); cbox(.14, .02, .3, .005, M.black, 0, .62, -.52, g); }
  { const g = grp(-4.6, 11.6, 0, gY); for (let i = 0; i < 5; i++) { tor(.3, .016, M.aluL, i * .56, .32, 0, PI, g, 5, 10).rotation.y = PI / 2; } box(2.6, .03, .06, M.aluL, 1.12, 0, .3, g); box(2.6, .03, .06, M.aluL, 1.12, 0, -.3, g); }
  for (let i = 0; i < 4; i++) bike(-4.6 + i * .56 + (i === 2 ? .56 : 0), 11.6, (rnd() - .5) * .12, pick(['#1c1c1e', '#2d4b6e', '#6b1f2a', '#e7e2d6', '#2f6b6b']));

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
  // body and cabin are lofted through cross-sections, so the nose tapers and the windows lean in like on a real car
  const ringB = (x, w, yb, yt) => [[x, yb, -w * .86], [x, yb + .13, -w], [x, yt - .11, -w], [x, yt, -w * .9], [x, yt, w * .9], [x, yt - .11, w], [x, yb + .13, w], [x, yb, w * .86]];
  const seam = std('carseam', { color: '#0b0c0e', roughness: .6 });
  function car(x, z, ry, o = {}) {
    const coupe = o.kind === 'coupe', g = grp(x, z, ry, gY + .02), K = o.kind || 'cross';
    const L = coupe ? 4.98 : 4.54, hl = L / 2, w = coupe ? .99 : .93, r = coupe ? .4 : .36, fa = coupe ? 1.6 : 1.45, ra = coupe ? -1.42 : -1.3;
    const paintM = std('car' + o.c + (o.matte ? 'm' : ''), o.matte ? { physical: true, color: o.c, roughness: .5, metalness: .3, clearcoat: .15, clearcoatRoughness: .6 } : { physical: true, color: o.c, roughness: .2, metalness: .6, clearcoat: 1, clearcoatRoughness: .05 });
    // lower body: [x, half width, underside, top]
    const B = coupe ? [[-hl, .76, .46, .95], [-hl + .1, .92, .31, 1.03], [-hl + .6, .98, .25, 1.07], [-.8, w, .23, 1.06], [.6, w, .23, 1.03], [1.35, .98, .24, 1.0], [hl - .45, .95, .26, .93], [hl - .1, .88, .31, .83], [hl, .72, .42, .72]]
      : [[-hl, .78, .46, 1.0], [-hl + .08, .9, .31, 1.08], [-hl + .5, w, .25, 1.09], [-.7, w, .24, 1.08], [.55, w, .24, 1.05], [1.2, .92, .25, 1.02], [hl - .4, .9, .27, .96], [hl - .08, .84, .32, .88], [hl, .7, .43, .76]];
    loft('carB' + K, B.map(q => ringB(...q)), paintM, 0, 0, 0, g);
    // cabin: [x, half width at the belt, belt height, half width at the roof, roof height]
    const C = coupe ? [[-2.26, .8, 1.04, .76, 1.07], [-1.42, .9, 1.06, .64, 1.5], [-.4, .92, 1.05, .7, 1.67], [.42, .92, 1.03, .68, 1.66], [1.34, .88, 1.0, .84, 1.03]]
      : [[-2.1, .84, 1.08, .8, 1.12], [-1.8, .88, 1.08, .7, 1.6], [-.3, .9, 1.07, .72, 1.67], [.46, .9, 1.05, .7, 1.63], [1.22, .86, 1.02, .82, 1.05]];
    loft('carC' + K, C.map(([px, wb, yb, wt, yt]) => [[px, yb, -wb], [px, yt, -wt], [px, yt, wt], [px, yb, wb]]), glassC, 0, 0, 0, g);
    loft('carR' + K, [C[1], C[2], C[3]].map(([px, , , wt, yt]) => [[px, yt - .012, -wt - .014], [px, yt + .022, -wt + .04], [px, yt + .022, wt - .04], [px, yt - .012, wt + .014]]), o.roof || paintM, 0, 0, 0, g);
    for (const s of [-1, 1]) { // pillars, mirrors, handles, sills, arches
      beam([C[4][0], C[4][2], s * C[4][1]], [C[3][0], C[3][4], s * C[3][3]], .075, .075, paintM, g); beam([C[0][0], C[0][2], s * C[0][1]], [C[1][0], C[1][4], s * C[1][3]], coupe ? .13 : .1, .08, paintM, g);
      beam([C[2][0] - .25, C[2][2], s * C[2][1]], [C[2][0] - .25, C[2][4], s * C[2][3]], .09, .03, blk, g);
      if (!coupe) beam([C[1][0] + .1, C[1][4] + .05, s * (C[1][3] - .06)], [C[3][0] - .1, C[3][4] + .055, s * (C[3][3] - .06)], .035, .03, blk, g); // roof rails
      cbox(.11, .09, .17, .025, o.mirror || paintM, C[4][0] - .12, C[4][2] + .06, s * (w + .06), g);
      for (const hx of [.28, -.62]) box(.13, .026, .018, o.clad ? blk : paintM, hx, B[3][3] - .13, s * (w + .006), g);
      for (const sx of [C[4][0] - .28, C[2][0] - .25, C[1][0] + .12]) box(.009, .58, .006, seam, sx, .4, s * (w + .001), g);
      box(fa - ra - 2 * r - .1, .1, .03, blkM, (fa + ra) / 2, .225, s * (w - .002), g);
      for (const ax of [fa, ra]) { const d = cylS(r + (o.clad ? .11 : .05), r + (o.clad ? .11 : .05), .016, o.clad ? blkM : seam, 0, 0, 0, 20, g); d.rotation.x = PI / 2; d.position.set(ax, r, s * (w + .001)); wheel(g, ax, s * (w - .1), r, o.rim || std('rimS', { color: '#c9cdd2', roughness: .2, metalness: 1 }), o.accent); }
    }
    box(.14, .03, 2 * C[1][3], blk, C[1][0] - .05, C[1][4] + .012, 0, g); // lip above the rear window
    if (coupe) { // wide black grille, slim lights, a light bar across the back, four tailpipes
      const oct = [[0, -.2], [.4, -.2], [.52, -.06], [.52, .1], [.4, .2], [-.4, .2], [-.52, .1], [-.52, -.06], [-.4, -.2]];
      const gr = add(G('cgrille', () => xg(oct, .03, .012)), blk, hl - .012, .56, 0, g); gr.rotation.y = PI / 2; for (let q = 0; q < 5; q++) box(.014, .014, .86, std('grbar', { color: '#34373c', roughness: .3, metalness: .7 }), hl + .022, .4 + q * .075, 0, g);
      for (const s of [-1, 1]) { const h = box(.05, .06, .34, head, hl - .11, .8, s * .62, g); h.rotation.y = -s * .32; const d = box(.05, .018, .3, drl, hl - .1, .755, s * .62, g); d.rotation.y = -s * .32; box(.05, .14, .26, blk, hl - .04, .36, s * .6, g).rotation.y = -s * .3; }
      box(.1, .08, 1.5, blkM, hl - .05, .3, 0, g);
      box(.03, .045, 1.5, tail, -hl + .012, .92, 0, g); for (const s of [-1, 1]) { const t = box(.04, .09, .3, tail, -hl + .05, .9, s * .72, g); t.rotation.y = s * .45; } box(.03, .05, 1.2, blk, -hl + .01, .85, 0, g);
      box(.16, .17, 1.6, blkM, -hl + .08, .3, 0, g); for (const s of [-1, 1]) for (const d of [-.075, .075]) { const e = cylS(.045, .045, .1, std('pipe', { color: '#15171a', roughness: .2, metalness: .9 }), 0, 0, 0, 12, g); e.rotation.z = PI / 2; e.position.set(-hl + .0, .34, s * .56 + d); }
    } else { // crossover: slim lights high on the nose, tall tail lights, black bumpers all round
      const hx = [[0, -.15], [.4, -.15], [.5, 0], [.4, .13], [-.4, .13], [-.5, 0], [-.4, -.15]]; const gr = add(G('hgrille', () => xg(hx, .02, .01)), blk, hl - .01, .56, 0, g); gr.rotation.y = PI / 2; for (let q = 0; q < 3; q++) box(.012, .016, .78, std('grbar', { color: '#34373c', roughness: .3, metalness: .7 }), hl + .015, .47 + q * .07, 0, g);
      for (const s of [-1, 1]) { const d = box(.2, .028, .07, drl, hl - .36, .955, s * .66, g); d.rotation.y = s * .25; const h = box(.05, .1, .2, head, hl - .1, .66, s * .6, g); h.rotation.y = -s * .35;
        const t = box(.05, .26, .1, tail, -hl + .05, .98, s * .8, g); t.rotation.y = s * .35; box(.03, .045, .26, tail, -hl + .012, 1.02, s * .58, g); }
      box(.14, .2, 1.5, blkM, hl - .06, .3, 0, g); box(.16, .24, 1.56, blkM, -hl + .08, .3, 0, g); const e = cylS(.045, .045, .1, std('pipeC', { color: '#c9cdd2', roughness: .2, metalness: 1 }), 0, 0, 0, 12, g); e.rotation.z = PI / 2; e.position.set(-hl + .0, .3, .55);
    }
    if (o.plate) { const pm = ctexMat(256, 56, (cx, cw, ch) => { cx.fillStyle = '#f6c90e'; cx.fillRect(0, 0, cw, ch); cx.fillStyle = '#1d3a8a'; cx.fillRect(0, 0, 26, ch); cx.fillStyle = '#fff'; cx.font = '700 14px sans-serif'; cx.fillText('NL', 4, 48); cx.fillStyle = '#111'; cx.font = '700 36px monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(o.plate, 140, 30); });
      pic(.5, .11, pm, hl + (coupe ? .03 : .012), coupe ? .33 : .33, 0, PI / 2, g); pic(.5, .11, pm, -hl - .012, coupe ? .68 : .72, 0, -PI / 2, g); }
    return g;
  }

  /* ---------- parking beside the building ---------- */
  const PX = 19.1; box(8.2, .02, 15.8, roadM, PX, gY - .008, 3.1).castShadow = false; box(5, .03, 2.9, roadM, 20.6, gY - .004, 12.3).castShadow = false; box(8.6, .12, .16, M.concrete, PX, gY, -4.85); box(.16, .12, 15.8, M.concrete, 23.25, gY, 3.1); box(.16, .12, 15.8, M.concrete, 14.95, gY, 3.1);
  const BAYS = [8.6, 5.7, 2.8, -.1, -3.0], white = R('#ece8dc', .6);
  for (let i = 0; i <= BAYS.length; i++) flat(5.2, .09, white, 17.8, i < BAYS.length ? BAYS[i] + 1.45 : BAYS[i - 1] - 1.45, gY + .014);
  function parkSign(z, l1, l2, c) { const g = grp(15.32, z, PI / 2, gY); cyl(.03, .03, 1.7, M.alu, 0, 0, 0, 6, g); const m = ctexMat(256, 160, (cx, w, h) => { cx.fillStyle = c; cx.fillRect(0, 0, w, h); cx.strokeStyle = '#fff'; cx.lineWidth = 6; cx.strokeRect(8, 8, w - 16, h - 16); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = '500 34px Jost, sans-serif'; if ('letterSpacing' in cx) cx.letterSpacing = '4px'; cx.fillText(l1, w / 2 + 2, 56); cx.font = '700 50px Jost, sans-serif'; cx.fillText(l2, w / 2 + 2, 108); });
    cbox(.74, .48, .04, .01, R(c, .5), 0, 1.3, 0, g); pic(.7, .44, m, 0, 1.54, .022, 0, g); pic(.7, .44, m, 0, 1.54, -.022, PI, g); box(1.9, .12, .2, M.concrete, .0, 0, .55, g); }
  parkSign(BAYS[0], 'DIRECTIE', 'ANDY', '#1d1d1f'); parkSign(BAYS[1], 'DIRECTIE', 'ALEX', '#1d1d1f'); for (const i of [2, 3, 4]) parkSign(BAYS[i], 'W&V', 'BEZOEKERS', '#2f6b6b');
  // Andy: big coupé-SUV, matt wine red with black details. Alex: compact crossover, dark blue with black cladding and blue wheel accents.
  car(18.0, BAYS[0], PI, { kind: 'coupe', c: '#6a2d35', matte: 1, plate: 'W-V-01', rim: std('rimK', { color: '#0c0d0f', roughness: .25, metalness: .9 }), mirror: blk });
  car(17.8, BAYS[1], PI, { kind: 'cross', c: '#1c3f66', clad: 1, plate: 'W-V-02', rim: std('rimD', { color: '#8d939a', roughness: .25, metalness: 1 }), accent: std('rimBlue', { color: '#1f6fd6', roughness: .3, metalness: .6 }), mirror: blk });
  car(17.8, BAYS[3], PI, { kind: 'cross', c: '#d9d6cf' });
  for (const z of [7.15, 1.35]) { const g = grp(15.5, z, 0, gY); cbox(.24, 1.25, .16, .03, M.whiteLac, 0, 0, 0, g); box(.1, .14, .01, M.ledG, .0, .95, .082, g).castShadow = false; rod([.0, .7, .08], [.3, .25, .3], .014, M.black, g, 4); }
  { cyl(.06, .09, 4.6, M.alu, 23.0, gY, 3.1, 8); cbox(.6, .1, .24, .03, M.alu, 22.7, gY + 4.5, 3.1); box(.5, .02, .18, M.bulb, 22.7, gY + 4.49, 3.1).castShadow = false; plight(22.5, gY + 4.2, 3.1, 16, 2.4, true); }
  car(-22, 15.1, 0, { kind: 'cross', c: '#55606a' }); car(30, 17.6, PI, { kind: 'cross', c: '#b9b4a8' }); car(-12, 17.6, PI, { kind: 'coupe', c: '#202226' });

  /* ---------- trees, hedges, neighbours ---------- */
  const fairyM = ['#ffd9a0', '#ffe6b8', '#ffcf80'].map((c, i) => std('fairy' + i, { color: '#000', emissive: c, emissiveIntensity: 3 }));
  const ornM = [0, 1, 2, 3].map(q => std('orn' + q, { physical: true, color: ['#c1121f', '#ffd166', '#e0e0e0', '#2a9d8f'][q], roughness: .1, metalness: .7, clearcoat: 1 }));
  const starM = std('starM', { color: '#ffd166', emissive: '#ffd166', emissiveIntensity: 2.5 }), starG = () => G('star', () => new THREE.OctahedronGeometry(.13));
  const pineC = ['#1f4a2c', '#24553a', '#2c6141', '#1b4127'], roundC = ['#4f7f38', '#5c8c3e', '#6d9a45'];
  function tree(x, z, s, kind = 'pine', lights = false) {
    cyl(.09 * s, .14 * s, 1 * s, R('#5a3d28', .95), x, gY, z, 6);
    if (kind === 'pine') { const m = R(pick(pineC), .9); for (let q = 0; q < 3; q++) { const c = cone(1.15 - q * .3, 1.5 - q * .15, m, x, gY + (1.5 + q * .8) * s - (1.5 - q * .15) / 2 * s, z, 7); c.scale.setScalar(s); c.position.y = gY + (1.5 + q * .8) * s; }
      if (XMAS && lights) { for (let q = 0; q < 26; q++) { const f = q / 26, y = gY + (.95 + f * 2.5) * s, r = (1.08 - f * .95) * s, t = q * 2.39; ico(.04, fairyM[q % 3], x + Math.cos(t) * r, y, z + Math.sin(t) * r, null, 0).castShadow = false; }
        for (let q = 0; q < 6; q++) { const f = rnd() * .8, t = rnd() * 6.28, r = (1.05 - f * .95) * s; ico(.07 * s, ornM[q % 4], x + Math.cos(t) * r, gY + (1 + f * 2.4) * s, z + Math.sin(t) * r, null, 1); }
        const st = add(starG(), starM, x, gY + 3.65 * s, z); st.castShadow = false; st.scale.setScalar(2 * s); }
      return; }
    const m = R(pick(roundC), .9); for (let q = 0; q < 3; q++) { const o = ico(1, m, x + (rnd() - .5) * .8 * s, gY + (1.6 + rnd() * .7) * s, z + (rnd() - .5) * .8 * s, null, 0); o.scale.setScalar((.75 + rnd() * .4) * s); o.rotation.set(rnd() * 3, rnd() * 3, 0); }
  }
  for (let i = 0; i < 210; i++) { const x = rnd() * 116 - 58, z = rnd() * 84 - 52; if (x > -21 && x < 25 && z > -24 && z < 11.5) continue; if (z > 10.5 && z < 22) continue; if (z < -24 && z > -34) continue; tree(x, z, .9 + rnd() * .8, 'pine', Math.hypot(x, z + 4) < 32 && rnd() > .35); }
  for (const [x, z] of [[-22, 12.6], [27, 13], [-30, 12.8], [-12, 20.5], [6, 20.6], [-24, 20.5], [24.6, 7], [24.8, -1]]) tree(x, z, 1.1, 'round');
  for (const [x, z] of [[-20, 6], [-19.5, -12], [-20.5, 2], [17, -15], [16, -19], [20, -8], [25, -6]]) tree(x, z, 1.2, 'pine', true);
  const hedge = (x1, x2, z, d = .7) => cbox(x2 - x1, .75, d, .2, M.foliage, (x1 + x2) / 2, gY, z);
  hedge(-13.8, -1.6, 9.95); hedge(5.6, 13.8, 9.95); for (let i = 0; i < 46; i++) ico(.05, R(pick(['#ff6b9a', '#ffd166', '#f8f9fa', '#c77dff']), .6), (rnd() > .5 ? -13.4 + rnd() * 11.4 : 5.9 + rnd() * 7.6), gY + .76, 9.7 + rnd() * .5, null, 0);
  { const h = cbox(.6, .75, 13.5, .2, M.foliage, 14.6, gY, 2.2); }
  function house(x, w, hgt, c) { box(w, hgt, 7, M.brick, x, gY, 26); add(G(`roof${w}`, () => { const gg = new THREE.CylinderGeometry(.01, 4.4, 2.6, 4, 1); gg.rotateY(PI / 4); gg.scale(w / 6.2, 1, 7.4 / 6.2); return gg; }), R(c, .8), x, gY + hgt + 1.3, 26);
    for (let q = 0; q < Math.floor(w / 2.2); q++) for (let f = 0; f < 2; f++) box(1, 1.2, .05, std('hwin', { color: '#22303a', roughness: .1, emissive: '#ffcf8a', emissiveIntensity: 0 }), x - w / 2 + 1.2 + q * 2.2, gY + .9 + f * 2.6, 22.47); }
  house(-18, 8, 5.6, '#3a3a3e'); house(-8, 9, 6, '#4a3b34'); house(3, 7, 5.4, '#3a3a3e'); house(13, 10, 6.2, '#2e3236'); house(25, 8, 5.6, '#4a3b34');

  /* ---------- entrance front ---------- */
  for (const s of [-1, 1]) { box(.16, 2.7, .36, M.woodD, EX + s * 1.55, 0, 9); cbox(.12, 2.75, .12, .02, M.alu, EX + s * 2.25, gY, 11.2); box(.1, .1, 2.3, M.alu, EX + s * 2.25, 2.48, 10.1); }
  box(3.3, .2, .4, M.woodD, EX, 2.5, 9); box(4.7, .1, .1, M.alu, EX, 2.48, 11.2); for (let i = -1; i <= 1; i++) box(.06, .08, 2.3, M.alu, EX + i * 1.12, 2.5, 10.1);
  box(4.6, .025, 2.4, M.glass, EX, 2.58, 10.1).castShadow = false; box(4.5, .02, .06, M.bulb, EX, 2.46, 9.24).castShadow = false; plight(EX, 2.3, 10.2, 7, 1.4);
  for (const s of [-1, 1]) box(1.3, .04, 1.7, M.grass, EX + s * 3.25, gY + .02, 10.3).castShadow = false;
  P1.plant(EX - 3.25, 10.45, 1.25, 'broad', 'black', gY + .04); P1.plant(EX + 3.25, 10.45, 1.25, 'broad', 'black', gY + .04);
  const signM = ctexMat(1024, 256, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '500 112px Jost, Helvetica, sans-serif'; c.fillText('W&V', w / 2, h * .42); c.font = '400 40px Jost, Helvetica, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '10px'; c.fillText('WEBSITES · INNOVATIONS', w / 2 + 5, h * .8); c.letterSpacing = '0px'; }, true);
  inBucket('upper', () => pic(2.6, .65, signM, EX, 2.95, 9.22, 0)); cbox(2.9, 1, .3, .02, M.alu, 9.4, gY, 10.45); pic(2.6, .65, signM, 9.4, .38 + gY + .1, 10.61, 0);
  { const g = grp(EX - 2.9, 11.5, 0, gY); cbox(.5, 1.0, .4, .03, R('#c1121f', .4), 0, .15, 0, g); box(.42, .08, .02, M.black, 0, .9, .21, g); for (const s of [-1, 1]) box(.05, .15, .05, M.dark, s * .18, 0, 0, g); } // post box

  /* ---------- terrace: sofa corner, barbecue, a spot for a break outside ---------- */
  const TX0 = -16.5, TZ = -4.8; box(4.6, .1, 7.2, M.deck, TX0, gY + .2, TZ); box(.9, .08, 1.8, M.deck, -14.5, gY + .22, TZ);
  for (const [x, z] of [[-18.6, -8.2], [-14.5, -8.2], [-18.6, -1.4], [-14.5, -1.4]]) cbox(.14, 2.7, .14, .02, M.woodD, x, 0, z); for (let z = -8.2; z <= -1.4; z += .425) box(4.4, .07, .07, M.woodD, -16.55, 2.7, z); for (const x of [-18.6, -14.5]) box(.1, .14, 7, M.woodD, x, 2.58, TZ);
  for (let i = 0; i < 26; i++) { const t = i / 25, x = -18.5 + (i % 2 ? 3.9 : 0) * 0 + t * 3.9, z = -8.1 + ((i * 7) % 26) / 25 * 6.6; ico(.035, fairyM[i % 3], x, 2.5 - Math.sin(t * PI * 3) * .08, z, null, 0).castShadow = false; }
  { const m = std('fabOut', { color: '#8a9096', roughness: .95 }); P1.sofa(-18.1, -6.4, PI / 2, 2.2, m, { pillows: ['#e9c46a', '#2f6b6b'] }); P1.armchair(-16.4, -7.6, 0, m); P1.coffeeTable(-16.6, -6.3, PI / 2, 1.0, .55, { top: M.deck });
    P1.plant(-18.2, -1.9, 1.1, 'palm', 'terra', gY + .3); P1.plant(-14.85, -7.9, 1, 'bush', 'square', gY + .3); P1.plant(-14.85, -1.75, 1, 'snake', 'terra', gY + .3); }
  { const g = grp(-17.6, -3.0, .4, gY + .3); for (let i = 0; i < 3; i++) { const a = i * 2.09; rod([Math.sin(a) * .3, 0, Math.cos(a) * .3], [Math.sin(a) * .16, .62, Math.cos(a) * .16], .014, M.aluL, g, 4); } lathe('bbq', [[.02, .5], [.2, .56], [.3, .72], [.3, .76], [.28, .76], [.19, .6], [.02, .56]], M.black, 0, 0, 0, 12, g); lathe('bbqlid', [[.3, 0], [.28, .1], [.16, .2], [.02, .23]], R('#b3261e', .3), .0, .77, .0, 12, g).rotation.z = .0; cyl(.02, .02, .04, M.woodD, 0, 1.0, 0, 6, g); cyl(.28, .28, .01, M.steel, 0, .745, 0, 12, g);
    cbox(.6, .04, .4, .01, M.woodL, .6, .7, 0, g); for (const [dx, dz] of [[.36, -.16], [.84, -.16], [.36, .16], [.84, .16]]) box(.03, .7, .03, M.dark, dx, 0, dz, g); cyl(.06, .06, .012, M.ceramic, .5, .74, .05, 10, g); for (let i = 0; i < 3; i++) cyl(.014, .014, .1, R('#b5643a', .7), .47 + i * .03, .752, .05, 5, g).rotation.z = PI / 2; cyl(.03, .03, .16, R('#c0392b', .4), .78, .74, -.08, 6, g); rod([.68, .76, .1], [.86, .76, .14], .008, M.steel, g, 4); }
  { const g = grp(-15.4, -2.6, 0, gY + .3); cbox(1.7, .05, .8, .012, M.deck, 0, .72, 0, g); for (const s of [-1, 1]) { cbox(1.7, .04, .28, .012, M.deck, 0, .44, s * .66, g); for (const t of [-1, 1]) rod([t * .65, .74, 0], [t * .65, 0, s * .7], .03, M.woodD, g, 4); } cyl(.035, .03, .1, M.ceramic, -.3, .77, .1, 8, g); cyl(.035, .03, .1, M.ceramic, .2, .77, -.15, 8, g); }
  { const g = grp(-14.95, -6.9, 0, gY + .3); cyl(.13, .15, .03, M.dark, 0, 0, 0, 10, g); cyl(.03, .03, .85, M.steel, 0, .03, 0, 8, g); lathe('ash', [[.03, 0], [.1, .03], [.1, .07], [.09, .07], [.085, .035], [.001, .03]], M.steel, 0, .88, 0, 10, g); }
  { const g = grp(-18.2, -4.2, 0, gY + .3); cyl(.2, .24, .06, M.dark, 0, 0, 0, 10, g); cyl(.03, .03, 1.9, M.steel, 0, .06, 0, 8, g); lathe('heat', [[.06, 0], [.1, .2], [.08, .22], [.02, .22]], M.steel, 0, 1.75, 0, 10, g); lathe('heatT', [[.42, 0], [.3, .08], [.02, .12]], M.steel, 0, 2.02, 0, 12, g); cyl(.07, .07, .16, std('heatglow', { color: '#300', emissive: '#ff6a2a', emissiveIntensity: 1.6 }), 0, 1.78, 0, 8, g).castShadow = false; plight(-18.2, 1.8, -4.2, 5, .9); }
  P1.plant(-17.6, -.9, 1, 'snake', 'terra', gY); const puddles = []; for (const [x, z, w] of [[-6, 12.1, 1.6], [9, 12.5, 1.1], [-14, 16.6, 2.2], [4, 15.8, 1.8], [19.5, 10.4, 1.5], [21.8, .6, 1.8]]) { const pm = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 20), std('puddle', { physical: true, color: '#2e3a44', roughness: .02, metalness: .2, transparent: true, opacity: .8, clearcoat: 1 })); pm.rotation.x = -PI / 2; pm.scale.y = .55; pm.position.set(x, gY + .035, z); k.scene.add(pm); puddles.push(pm); }
  return { roadM, puddles, gY, car, tree };
}
