// The detail pass, room by room (see ROOMS.md): real materials, fixtures with seams and handles, light where a lamp would be.
// No rnd() or pick() in here, so the seeded office keeps its exact look.

// Stone without random numbers: soft clouds first, then veins that wander down the slab.
function stone(c, W, H, base, clouds, veins) {
  c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 20; i++) { const x = (i * 211) % W, y = (i * 137) % H, r = W * .09 + (i * 53) % (W * .13), col = clouds[i % clouds.length], g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col})`); g.addColorStop(1, `rgba(${col.replace(/,[^,]+$/, ',0')})`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const sx = W / 768; c.lineJoin = 'round';
  for (const [col, n, lw, k0] of veins) { c.strokeStyle = col; for (let i = 0; i < n; i++) { c.lineWidth = lw * (1 + (i % 3) * .7); c.beginPath(); let x = (i * 131 * sx + k0) % W, y = -10; c.moveTo(x, y);
    for (let q = 0; q < 9; q++) { x += (26 + ((i * 17 + q * 41 + k0) % 70) - 22) * sx; y += H / 8 + ((i * 7 + q * 13) % 20) - 10; c.lineTo(x, y); if ((i + q) % 4 === 0) { c.lineTo(x + 34 * sx, y + 12); c.moveTo(x, y); } } c.stroke(); } }
}
const WARM = ['#ece3d4', ['206,182,146,.2', '255,252,244,.3', '196,170,132,.14'], [['rgba(196,164,120,.1)', 4, 13, 30], ['rgba(170,126,64,.6)', 5, 1.7, 0], ['rgba(128,102,82,.36)', 9, .9, 60], ['rgba(190,150,96,.42)', 6, 1.1, 200]]];

// Toilet floor: slabs of 1.2 x 0.6 m in half bond, each with its own tone and veins, and a dark inlaid panel in the middle.
// The canvas is a map of the room: 200 px per metre, west on the left, north on top.
export function wcFloorMat(k) {
  const S = 200, W = 1400, H = 1180, SW = 240, SH = 120, px = x => (x + 14) * S, pz = z => (z + 17) * S;
  return k.ctexMat(W, H, (c) => {
    c.fillStyle = '#cdbb9c'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const x = (i * 311) % W, y = (i * 197) % H, r = 110 + (i * 53) % 150, col = i % 3 ? '176,148,108' : '236,224,200', g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${i % 3 ? .16 : .22})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let r = 0; r * SH < H; r++) for (let q = -1; q * SW < W; q++) { const x0 = q * SW + (r % 2) * SW / 2, y0 = r * SH, h = (q * 37 + r * 91 + 1009) % 97;
      c.save(); c.beginPath(); c.rect(x0, y0, SW, SH); c.clip();
      c.fillStyle = h % 2 ? `rgba(150,116,76,${.03 + (h % 5) * .022})` : `rgba(240,228,204,${.05 + (h % 4) * .04})`; c.fillRect(x0, y0, SW, SH);
      for (let v = 0; v < 2 + h % 2; v++) { c.strokeStyle = v === 1 ? 'rgba(246,238,220,.55)' : v ? 'rgba(120,92,66,.34)' : 'rgba(150,108,56,.55)'; c.lineWidth = v === 1 ? 2.2 : v ? 1 : 1.6; c.beginPath(); let x = x0 + (h * (v + 3) * 13) % SW, y = y0 - 6; c.moveTo(x, y); for (let s = 0; s < 6; s++) { x += ((h + s * 29 + v * 17) % 64) - 24; y += 26; c.lineTo(x, y); } c.stroke(); }
      c.restore(); }
    c.strokeStyle = 'rgba(92,72,50,.5)'; c.lineWidth = 1.2; c.beginPath(); for (let r = 0; r * SH <= H; r++) { c.moveTo(0, r * SH + .5); c.lineTo(W, r * SH + .5); for (let q = -1; q * SW < W; q++) { const x = q * SW + (r % 2) * SW / 2 + .5; c.moveTo(x, r * SH); c.lineTo(x, r * SH + SH); } } c.stroke();
    // the panel: a plain band between two brass strips (real metal, laid in buildRooms) around a dark field
    c.fillStyle = '#e3d6bf'; c.fillRect(px(-12.55), pz(-14.2), 4.2 * S, 1.9 * S);
    const X0 = px(-12.41), X1 = px(-8.49), Z0 = pz(-14.06), Z1 = pz(-12.44);
    c.save(); c.beginPath(); c.rect(X0, Z0, X1 - X0, Z1 - Z0); c.clip(); c.fillStyle = '#5c4535'; c.fillRect(X0, Z0, X1 - X0, Z1 - Z0);
    for (let i = 0; i < 14; i++) { const x = X0 + (i * 173) % (X1 - X0), y = Z0 + (i * 97) % (Z1 - Z0), r = 70 + (i * 41) % 90, col = i % 2 ? '44,32,25' : '124,96,74', g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},.3)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.lineJoin = 'round'; for (let i = 0; i < 7; i++) { c.strokeStyle = i % 3 ? 'rgba(226,206,178,.34)' : 'rgba(200,154,88,.5)'; c.lineWidth = i % 3 ? 1 : 1.8; c.beginPath(); let x = X0 - 40 + (i * 83) % (X1 - X0), y = Z0 - 8; c.moveTo(x, y);
      for (let s = 0; s < 8; s++) { x += ((i * 23 + s * 37) % 90) - 30; y += (Z1 - Z0) / 7 + ((i * 7 + s * 13) % 16) - 8; c.lineTo(x, y); if ((i + s) % 5 === 0) { c.lineTo(x + 40, y + 10); c.moveTo(x, y); } } c.stroke(); }
    c.restore();
  }, 0, .42);
}

export function buildRooms(k, M, P1, P2, ctx) {
  const { R, std, box, cbox, cyl, cone, ico, tor, lathe, pic, grp, rod, ctexMat, ctexAlpha, inBucket, dynamic } = k, PI = Math.PI;
  const lay = (r, len, m, x, yc, z, ax, p, seg = 10) => { const o = cyl(r, r, len, m, x, yc - len / 2, z, seg, p); if (ax === 'x') o.rotation.z = PI / 2; else o.rotation.x = PI / 2; return o; }; // a cylinder on its side, centred on (x, yc, z)
  const noSh = o => { o.castShadow = false; return o; };
  // a blade that starts at (x, y, z), points along yaw and rises by pitch: thin, tapered, as wide as w
  const blade = (x, y, z, yaw, pitch, len, w, m, p) => { const g = grp(x, z, yaw, y, p), o = rod([0, 0, 0], [len * Math.cos(pitch), len * Math.sin(pitch), 0], w, m, g, 5, w * .15); o.scale.x = .22; return g; };

  // shared finishes
  const brass = M.brass, brassD = R('#a8843a', .3, 1), oakK = R('#3a2619', .5), flute = R('#5a3b27', .5), wal = M.walnutTop, trav = R('#d8cab4', .7), linen = R('#f1ece2', .95), boucle = R('#efe8da', .95), amber = R('#8a5320', .2);
  const led = std('ledWarm', { color: '#1a0c00', emissive: '#ffcf8a', emissiveIntensity: 1.7 }), opal = std('opal', { color: '#fff3dd', emissive: '#ffd6a0', emissiveIntensity: .62, roughness: .5 }), flame = std('vlam', { color: '#3a1a00', emissive: '#ffb84a', emissiveIntensity: 2.2 });
  const mw = ctexMat(1024, 512, (c, W, H) => stone(c, W, H, ...WARM), 0, .3), mwT = ctexMat(512, 1024, (c, W, H) => stone(c, W, H, ...WARM), 0, .3); // warm marble, as a lying and as a standing slab
  // the wash of a hidden light strip: brightest along the lower edge of the plane, fading up and out to the sides
  const glowM = ctexAlpha(64, 128, (c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createLinearGradient(0, H, 0, 0); g.addColorStop(0, 'rgba(255,214,150,.8)'); g.addColorStop(.35, 'rgba(255,205,135,.3)'); g.addColorStop(1, 'rgba(255,200,130,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'destination-in'; const h = c.createLinearGradient(0, 0, W, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(.12, 'rgba(0,0,0,1)'); h.addColorStop(.88, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = h; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }, { emissive: '#ffd9a0', ei: .85, rough: 1 });
  const candle = (x, y, z, r = .036, h = .08, c = amber, p) => { cyl(r, r * .92, h, c, x, y, z, 12, p); noSh(ico(.011, flame, x, y + h + .012, z, p, 0)); };
  const bottle = (x, y, z, c = amber, p) => { cyl(.028, .03, .1, c, x, y, z, 10, p); cyl(.012, .016, .02, c, x, y + .1, z, 8, p); cyl(.007, .007, .035, brass, x, y + .12, z, 6, p); rod([x, y + .15, z], [x + .04, y + .15, z], .005, brass, p, 5); };
  const reeds = (x, y, z, p) => { cyl(.03, .036, .08, R('#3a2a1e', .25), x, y, z, 10, p); cyl(.013, .013, .025, brassD, x, y + .08, z, 8, p); for (let q = 0; q < 5; q++) rod([x, y + .1, z], [x + Math.sin(q * 1.3) * .045, y + .27, z + Math.cos(q * 1.3) * .045], .0028, R('#6b4a2e', .9), p, 4); };
  const orchid = (x, y, z, s = 1, p) => { const gr = R('#3f7d3a', .7), wh = R('#fbf7f2', .6); cyl(.05 * s, .04 * s, .075 * s, R('#efe7d8', .5), x, y, z, 10, p); for (let q = 0; q < 4; q++) blade(x, y + .075 * s, z, q * 1.7 + .4, .25 + (q % 2) * .2, (.15 + (q % 2) * .04) * s, .034 * s, gr, p);
    const pts = [[0, .075, 0], [.01, .24, .005], [.04, .37, .01], [.1, .44, .02], [.16, .45, .03]].map(([a, b, d]) => [x + a * s, y + b * s, z + d * s]); for (let q = 0; q < 4; q++) rod(pts[q], pts[q + 1], .0035 * s, R('#5f8a3c', .7), p, 4);
    for (const [a, b, d] of [[.045, .385, .012], [.085, .425, .03], [.125, .455, .012], [.165, .452, .04], [.19, .43, .02]]) { ico(.024 * s, wh, x + a * s, y + b * s, z + d * s, p, 0); ico(.008 * s, R('#c2417a', .5), x + a * s, y + b * s - .004, z + d * s + .02 * s, p, 0); } };

  { /* ---------- toilets: warm marble, walnut and brass ---------- */
    const XS = [-12.9, -11.5, -10.1], ZB = -16.8, ZF = -15.29, FX = -11.6025, FW = 4.455; // back lining, stall fronts, and the middle and width of the whole row
    // brass strips let into the floor around the dark panel
    const inlay = (x0, z0, x1, z1, w) => { for (const z of [z0, z1]) noSh(box(x1 - x0 + w, .008, w, brass, (x0 + x1) / 2, .011, z)); for (const x of [x0, x1]) noSh(box(w, .008, z1 - z0 - w, brass, x, .011, (z0 + z1) / 2)); };
    inlay(-12.55, -14.2, -8.35, -12.3, .026); inlay(-12.41, -14.06, -8.49, -12.44, .014);

    // stalls: a marble back wall, a ledge that hides the cisterns, hung toilets
    XS.forEach((xc, i) => {
      const slab = box(1.355, 2.5, .05, mwT, xc, 0, ZB); if (i === 1) slab.scale.x = -1; // the middle slab is mirrored: book-matched
      box(1.355, 1.12, .2, mw, xc, 0, ZB + .125); cbox(1.355, .028, .225, .004, oakK, xc, 1.12, ZB + .1375); box(1.355, .028, .004, brass, xc, 1.12, ZB + .252);
      noSh(box(1.26, .01, .014, led, xc, 1.148, ZB + .038)); pic(1.3, .8, glowM, xc, 1.55, ZB + .027, 0);
      const wz = -16.31, bowl = lathe('wcb2', [[.001, 0], [.085, 0], [.14, .03], [.175, .13], [.185, .27], [.185, .3], [.162, .3], [.148, .21], [.09, .13], [.001, .115]], M.ceramic, xc, .11, wz, 16); bowl.scale.z = 1.42;
      cbox(.3, .29, .12, .03, M.ceramic, xc, .115, -16.52); const seat = cyl(.192, .192, .016, M.whiteLac, xc, .41, wz, 20); seat.scale.z = 1.42; const lid = cyl(.186, .18, .016, M.whiteLac, xc, .426, wz, 20); lid.scale.z = 1.42;
      cbox(.25, .16, .014, .004, brass, xc, .86, ZB + .232); for (const [dx, r] of [[-.055, .03], [.05, .042]]) lay(r, .008, brassD, xc + dx, .94, ZB + .241, 'z', null, 14); // flush plate
      const rx = xc - .6775; rod([rx, .7, -16.12], [rx + .07, .7, -16.12], .007, brass); rod([rx + .07, .7, -16.14], [rx + .07, .7, -15.98], .007, brass); lay(.052, .1, M.paper, rx + .07, .7, -16.05, 'z', null, 12); lay(.018, .104, R('#b9a98f', .9), rx + .07, .7, -16.05, 'z', null, 8); box(.003, .075, .096, M.paper, rx + .121, .62, -16.05);
      cyl(.042, .042, .3, brass, xc + .55, 0, -16.47, 12); rod([xc + .55, .3, -16.47], [xc + .55, .46, -16.47], .008, brass); ico(.016, brass, xc + .55, .47, -16.47, null, 0); // brush
      cyl(.085, .075, .24, brassD, xc - .5, 0, -16.45, 14); cyl(.088, .088, .012, R('#2a221c', .5), xc - .5, .24, -16.45, 14); // bin
      rod([xc + .6775, 1.62, -15.9], [xc + .63, 1.63, -15.9], .008, brass); ico(.018, brass, xc + .625, 1.632, -15.9, null, 0); // coat hook
      for (let q = 0; q < 2; q++) { cyl(.052, .052, .1, M.paper, xc + .5, 1.148 + q * .1, -16.66, 12); } cyl(.018, .018, .003, R('#b9a98f', .9), xc + .5, 1.348, -16.66, 8); // spare rolls
      if (i === 0) { candle(xc - .4, 1.148, -16.66); cyl(.045, .035, .06, trav, xc - .22, 1.148, -16.66, 10); for (let q = 0; q < 7; q++) blade(xc - .22, 1.2, -16.66, q * .9, .55 + (q % 3) * .22, .075, .02, R(q % 2 ? '#5f8f5a' : '#4a7a4c', .7)); }
      else if (i === 1) { reeds(xc - .38, 1.148, -16.66); candle(xc - .22, 1.148, -16.66, .03, .06, R('#e9e0d0', .5)); }
      else orchid(xc - .34, 1.148, -16.66, .85);
    });

    // partitions and the stall fronts: fluted side panels, walnut doors, brass pulls and locks
    box(.2525, 2.08, 1.47, wal, -13.70375, 0, -16.045); for (const x of [-12.2, -10.8, -9.4]) box(.045, 2.08, 1.47, wal, x, 0, -16.045);
    cbox(.02, 1.72, .6, .006, brass, -9.366, .2, -16.05); noSh(box(.006, 1.66, .54, M.mirror, -9.354, .23, -16.05)); // a tall mirror on the end panel
    for (const x of [-13.6, -12.2, -10.8, -9.4]) { box(.075, 2.08, .07, oakK, x, 0, ZF); box(.012, 2.08, .004, brass, x, 0, ZF + .037); }
    const fluted = (x0, w, n) => { box(w, 2.08, .03, oakK, x0 + w / 2, 0, ZF); for (let j = 0; j < n; j++) cyl(.02, .02, 2.07, flute, x0 + (j + .5) * w / n, .005, ZF + .014, 6); };
    fluted(-13.83, .1925, 4);
    XS.forEach((xc, i) => {
      fluted(xc - .6625, .2525, 6); fluted(xc + .41, .2525, 6);
      cbox(.8, 2.0, .04, .004, wal, xc, .03, ZF); box(.8, .12, .004, brass, xc, .03, ZF + .022); // door and kick plate
      const hx = xc + .31, hz = ZF + .062; rod([hx, .92, hz], [hx, 1.22, hz], .011, brass, null, 8); for (const y of [.96, 1.18]) rod([hx, y, ZF + .02], [hx, y, hz], .007, brass);
      lay(.036, .012, brass, hx, 1.36, ZF + .026, 'z', null, 16); lay(.023, .014, R('#3fae6a', .4), hx, 1.36, ZF + .027, 'z', null, 12);
      for (const y of [.25, 1.0, 1.75]) cyl(.011, .011, .1, brass, xc - .405, y, ZF + .024, 8);
      for (let q = 0; q <= i; q++) box(.012, .075, .004, brass, xc + (q - i / 2) * .03, 1.6, ZF + .022); // I, II, III
    });
    box(FW, .205, .1, oakK, FX, 2.045, ZF); box(FW, .012, .11, brass, FX, 2.25, ZF); noSh(box(4.3, .012, .012, led, FX, 2.033, ZF + .04)); pic(4.3, .6, glowM, FX, 1.735, ZF + .0425, 0).rotation.z = PI;
    // the lock turns red while someone is inside
    const red = std('wcBezet', { color: '#2a0503', emissive: '#ff3b30', emissiveIntensity: 1.5 });
    if (ctx.SPOTS) dynamic(() => ctx.SPOTS.toilet.forEach(s => { const o = lay(.0235, .017, red, s.x + .31, 1.36, ZF + .0275, 'z', null, 12); o.castShadow = false; o.visible = false; s.prop = o; }));

    // the vanity: a standing marble wall with two halo mirrors, a floating marble top on fluted drawers, stone bowls and wall taps
    const VZ = -13.2, VX = -13.8, halo = std('wcHalo', { color: '#2a1a08', emissive: '#ffd49a', emissiveIntensity: 1.2 });
    for (const dz of [-1, 0, 1]) { const s = box(.06, 2.45, 1.0, mwT, VX, 0, VZ + dz); if (!dz) s.scale.z = -1; } for (const dz of [-.5, .5]) box(.004, 2.45, .008, brass, VX + .031, 0, VZ + dz); box(.075, .014, 3.0, brass, VX, 2.45, VZ);
    cbox(.56, .13, 2.76, .008, mw, -13.5, .75, VZ); box(.44, .29, 2.6, oakK, -13.56, .46, VZ); for (let j = 0; j < 52; j++) cyl(.02, .02, .28, flute, -13.34, .465, VZ - 1.275 + j * .05, 6); box(.45, .012, 2.6, brass, -13.555, .448, VZ);
    noSh(box(.014, .01, 2.5, led, -13.4, .436, VZ)); { const o = pic(2.7, .9, glowM, -13.02, .02, VZ, 0); o.rotation.order = 'YXZ'; o.rotation.set(-PI / 2, -PI / 2, 0); }
    for (const bz of [VZ - .68, VZ + .68]) {
      lathe('wcbasin2', [[.06, 0], [.13, .012], [.19, .06], [.212, .135], [.2, .135], [.178, .07], [.115, .03], [.001, .024]], trav, -13.49, .88, bz, 20); cyl(.02, .02, .006, brass, -13.49, .904, bz, 10);
      cbox(.012, .07, .24, .003, brass, -13.764, 1.045, bz); rod([-13.77, 1.08, bz], [-13.6, 1.08, bz], .012, brass, null, 8); rod([-13.6, 1.08, bz], [-13.588, 1.045, bz], .012, brass, null, 8, .01);
      for (const s of [-1, 1]) { lay(.016, .04, brass, -13.745, 1.08, bz + s * .085, 'x', null, 10); rod([-13.73, 1.08, bz + s * .085], [-13.722, 1.118, bz + s * .097], .006, brass); }
      noSh(lay(.43, .006, halo, -13.762, 1.58, bz, 'x', null, 32)); tor(.37, .013, brass, -13.752, 1.58, bz, PI * 2, null, 6, 36).rotation.y = PI / 2; noSh(lay(.362, .008, M.mirror, -13.752, 1.58, bz, 'x', null, 32));
    }
    for (const z of [VZ - 1.3, VZ, VZ + 1.3]) { noSh(cbox(.03, .7, .03, .012, opal, -13.745, 1.23, z)); for (const y of [1.205, 1.93]) box(.04, .025, .04, brass, -13.745, y, z); }
    cbox(.22, .012, .42, .004, brassD, -13.47, .88, VZ); bottle(-13.5, .892, VZ - .14); bottle(-13.5, .892, VZ - .06, R('#2a2420', .2)); for (const [dz, dy] of [[.07, 0], [.145, 0], [.1075, .062]]) lay(.034, .17, linen, -13.47, .926 + dy, VZ + dz, 'x', null, 10); // soap, lotion and rolled towels
    { const x = -13.47, z = VZ - 1.18, y = .88; lathe('wcvase', [[.05, 0], [.085, .05], [.1, .16], [.07, .26], [.04, .3], [.05, .32]], R('#cdbfa8', .8), x, y, z, 12); // pampas in a stone vase
      for (let q = 0; q < 6; q++) { const a = q * 1.05 + .3, t = .05 + (q % 3) * .035, P = [x + Math.sin(a) * t, y + .62 + (q % 2) * .1, z + Math.cos(a) * t], Q = [x + Math.sin(a) * t * 1.8, P[1] + .3, z + Math.cos(a) * t * 1.8]; rod([x, y + .3, z], P, .004, R('#b9a37c', .9), null, 4); rod(P, Q, .032, R(q % 2 ? '#e2d3b4' : '#d5c4a1', .95), null, 6, .006); } }
    { const z = VZ + 1.16; cbox(.13, .075, .24, .008, oakK, -13.48, .88, z); cone(.03, .06, M.paper, -13.48, .955, z, 5); candle(-13.36, .88, z - .2, .034, .07, R('#e9e0d0', .5)); }
    cyl(.2, .17, .34, R('#a9825a', .95), -13.5, 0, VZ + .95, 14); tor(.2, .014, R('#8a6a46', .9), -13.5, .34, VZ + .95, PI * 2, null, 5, 14).rotation.x = PI / 2; ico(.15, linen, -13.5, .31, VZ + .95, null, 1).scale.y = .5; // basket for used towels

    // a cluster of opal globes over the panel
    { const cx = -10.45, cz = -13.25; cyl(.2, .2, .025, R('#5a4326', .5, .6), cx, 2.775, cz, 20); for (const [dx, dz, y, r] of [[0, 0, 2.08, .11], [.27, .1, 2.3, .085], [-.25, .14, 2.2, .095], [.1, -.27, 2.4, .075], [-.15, -.23, 2.02, .1]]) { rod([cx + dx * .5, 2.775, cz + dz * .5], [cx + dx, y + r, cz + dz], .005, brass, null, 5); cyl(.02, .028, .03, brass, cx + dx, y + r - .006, cz + dz, 10); noSh(ico(r, opal, cx + dx, y, cz + dz, null, 2)); } }

    // east wall: marble below, warm plaster above, a bench, a side table and a tree by the window
    for (let q = 0; q < 4; q++) { const s = box(.02, 1.05, 1.4125, mw, -7.09, 0, -16.12375 + q * 1.4125); if (q % 2) s.scale.z = -1; } box(.012, .02, 5.65, brass, -7.106, .985, -14.005); inBucket('upper', () => box(.012, 1.75, 5.65, M.plasterS, -7.087, 1.05, -14.005));
    { const g = grp(-7.44, -13.3, 0); cbox(.44, .15, 1.5, .05, boucle, 0, .29, 0, g); box(.4, .03, 1.44, brass, 0, .26, 0, g); for (const sx of [-1, 1]) { for (const sz of [-1, 1]) rod([sx * .17, 0, sz * .66], [sx * .17, .26, sz * .66], .012, brass, g, 8); rod([sx * .17, .08, -.66], [sx * .17, .08, .66], .007, brass, g, 6); }
      lay(.075, .4, R('#a8703f', .55), 0, .515, -.52, 'x', g, 12); cbox(.3, .05, .34, .02, R('#c9b79b', .95), 0, .44, .46, g); cbox(.22, .012, .3, .003, R('#262524', .7), .02, .49, .46, g).rotation.y = .25; }
    { const x = -7.42, z = -14.4; cyl(.13, .14, .02, brass, x, 0, z, 16); cyl(.016, .016, .5, brass, x, .02, z, 8); cyl(.21, .21, .03, mw, x, .52, z, 20); orchid(x - .02, .55, z + .02, 1.15); candle(x + .09, .55, z - .1, .028, .055, R('#e9e0d0', .5)); }
    { const g = grp(-7.72, -16.28, .4), bark = R('#6b5a48', .9), ol = ['#7f8f66', '#93a07a', '#6c7c58']; lathe('wcpot', [[.17, 0], [.24, .06], [.27, .3], [.25, .46], [.22, .46], [.2, .4], [.001, .4]], trav, 0, 0, 0, 16, g); cyl(.2, .2, .01, M.soil, 0, .4, 0, 12, g); // an olive tree in a stone pot
      rod([0, .4, 0], [.03, .95, .02], .03, bark, g, 6, .022); rod([.03, .95, .02], [-.05, 1.35, 0], .022, bark, g, 6, .015);
      const B = [[[-.05, 1.35, 0], [-.32, 1.78, .12]], [[-.05, 1.35, 0], [.24, 1.84, -.14]], [[.03, .95, .02], [.34, 1.5, .22]], [[-.05, 1.35, 0], [-.02, 2.0, -.06]], [[.03, 1.1, .02], [-.3, 1.46, -.22]], [[-.05, 1.35, 0], [.1, 1.72, .3]]];
      B.forEach(([a, b], n) => { rod(a, b, .013, bark, g, 5, .005); for (let j = 0; j < 30; j++) { const t = .3 + (j % 10) / 10 * .75, ang = j * 2.39996 + n, el = -.35 + (j % 5) * .28, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t, pz = a[2] + (b[2] - a[2]) * t, L = .12 + (j % 3) * .03;
        rod([px, py, pz], [px + Math.sin(ang) * Math.cos(el) * L, py + Math.sin(el) * L, pz + Math.cos(ang) * Math.cos(el) * L], .017, R(ol[(j + n) % 3], .8), g, 4, .002); } }); }
    { const x = -8.55, z = -16.0; cyl(.21, .21, .02, brass, x, 0, z, 18); lathe('wcpouf', [[.001, 0], [.2, 0], [.25, .05], [.26, .2], [.24, .33], [.18, .37], [.001, .375]], boucle, x, .02, z, 18); tor(.242, .008, R('#d9cfbb', .9), x, .35, z, PI * 2, null, 4, 18).rotation.x = PI / 2; } // pouf
    { const x = -7.42, z = -11.56; cyl(.125, .115, .4, brassD, x, 0, z, 16); cyl(.13, .13, .02, brass, x, .4, z, 16); ico(.012, brass, x, .43, z, null, 0); box(.06, .012, .05, R('#2a221c', .5), x - .13, 0, z); } // pedal bin by the door
  }
}
