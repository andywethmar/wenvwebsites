// Kleine, grappige details op de werkvloer. Gebruikt geen rnd(), zodat de rest van het kantoor er niet door verschuift.
export function buildFun(k, M, ctx) {
  const { R, std, box, cbox, cyl, cone, ico, tor, lathe, pic, grp, rod, ctexMat } = k, PI = Math.PI;
  const lay = (r, len, m, x, yc, z, ax, p, seg = 10) => { const o = cyl(r, r, len, m, x, yc - len / 2, z, seg, p); if (ax === 'x') o.rotation.z = PI / 2; else o.rotation.x = PI / 2; return o; }; // a cylinder on its side, centred on (x, yc, z)
  const noSh = o => { o.castShadow = false; return o; };
  const label = (w, h, bg, fg, txt, font = '700 44px Jost, sans-serif', em = false) => ctexMat(w, h, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2, H / 2 + 2); }, em);

  { // Fenna's TikTok-hoek: ringlamp op statief met telefoon, en een bordje
    const g = grp(-5.0, 6.85, -.5), blk = R('#1b1c1f', .5, .3);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; rod([Math.cos(a) * .34, 0, Math.sin(a) * .34], [0, .62, 0], .012, blk, g); }
    cyl(.016, .016, .95, blk, 0, .6, 0, 8, g);
    const ring = tor(.2, .028, std('ringlamp', { color: '#000', emissive: '#fff1d6', emissiveIntensity: 2.6 }), 0, 1.6, 0, PI * 2, g); ring.castShadow = false;
    cbox(.075, .15, .012, .006, R('#111214', .25), 0, 1.525, .01, g);
    pic(.065, .135, std('ttscherm', { color: '#000', emissive: '#ff5a7a', emissiveIntensity: .9 }), 0, 1.6, .018, 0, g);
    const s = grp(.55, .0, .1, 0, g); cyl(.012, .012, 1.05, blk, 0, 0, 0, 6, s); cbox(.44, .16, .02, .006, R('#18181b', .5), 0, 1.05, 0, s);
    pic(.42, .14, label(512, 170, '#18181b', '#ff5a7a', 'OPNAME · @wenvwebsites', '700 40px Jost, sans-serif', .9), 0, 1.13, .012, 0, s);
  }

  { // De huisdieren van het kantoor: een cyperse kat op het kussen, een schildpadpoes op wandel, en bij de directie een golden retriever met een tennisbal en een teckelpup
    const ico = (r, m, x, y, z, p) => k.add(k.G(`sph${r}`, () => new k.THREE.SphereGeometry(r, 14, 10)), m, x, y, z, p); // in dit blok zijn de bollen glad in plaats van gefacetteerd
    // ---- v2: animals are skins over rings (one smooth surface with a painted coat) instead of clumps of balls
    const T3 = k.THREE, ball = (r, m, x, y, z, p, sx = 1, sy = 1, sz = 1) => { const o = ico(r, m, x, y, z, p); o.scale.set(sx, sy, sz); return o; };
    // a smooth skin over rings in the middle plane of the animal: S = [[y, z, half width, radius towards the back, radius towards the belly], ...] from one end to the other.
    // The rings stand square on the line through their centres; u runs round (0 and 1 on the belly, .5 on the back), v along.
    const skin = (S, m, p, o = {}) => { const seg = o.seg || 14, n = S.length, pos = [], uv = [], ix = [];
      for (let i = 0; i < n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)]; let ty = b[0] - a[0], tz = b[1] - a[1]; const tl = Math.hypot(ty, tz) || 1; ty /= tl; tz /= tl; const [cy, cz, rx, rt, rb = rt] = S[i];
        for (let j = 0; j <= seg; j++) { const t = j / seg * PI * 2 - PI / 2, c = Math.cos(t), s2 = Math.sin(t), h = s2 >= 0 ? s2 * rt : s2 * rb; pos.push(c * rx, cy + tz * h, cz - ty * h); uv.push(j / seg, (o.v0 || 0) + i / (n - 1) * (o.vs || 1)); } }
      return shell(pos, uv, n, seg, m, p, o); };
    // a tube along any line in space, from radius r0 to r1 (tails)
    const tube3 = (pts, r0, r1, m, p, o = {}) => { const cv = new T3.CatmullRomCurve3(pts.map(q => new T3.Vector3(q[0], q[1], q[2]))), n = (o.n || 12) + 1, seg = o.seg || 8, fr = cv.computeFrenetFrames(n - 1, false), pos = [], uv = [];
      for (let i = 0; i < n; i++) { const P0 = cv.getPointAt(i / (n - 1)), r = r0 + (r1 - r0) * (i / (n - 1)), N = fr.normals[i], B = fr.binormals[i]; for (let j = 0; j <= seg; j++) { const t = j / seg * PI * 2, c = Math.cos(t) * r, s2 = Math.sin(t) * r * (o.flat || 1); pos.push(P0.x + N.x * c + B.x * s2, P0.y + N.y * c + B.y * s2, P0.z + N.z * c + B.z * s2); uv.push(j / seg, (o.v0 || 0) + i / (n - 1) * (o.vs || 1)); } }
      return shell(pos, uv, n, seg, m, p, o); };
    const shell = (pos, uv, n, seg, m, p, o) => { const ix = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
      const N = g.attributes.normal; for (let i = 0; i < n; i++) { const a = i * (seg + 1), b = a + seg, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } // no seam in the light
      return k.add(g, m, o.x || 0, o.y || 0, o.z || 0, p); };
    // an eye: a glossy ball, a pupil (a slit for a cat) and a point of light
    const oog = (g, x, y, z, c, r = .016, slit = 0) => { ico(r, R(c, .12), x, y, z, g); ball(r * .6, R('#070707', .1), x * 1.02, y, z + r * .6, g, slit ? .42 : 1, slit ? 1.3 : 1, .55); ico(r * .2, R('#ffffff', .1), x * 1.02 + r * .32, y + r * .36, z + r * .95, g); };
    // coats, painted: short strokes of hair that run along the body, a lighter belly at the edges of the picture (u = 0 and 1)
    const hs = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
    const fur = (c, W, H, n, cols, len = 14, lw = 1.4, wave = .5) => { c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = hs(i * 1.37 + 3) * W, y = hs(i * 2.11 + 7) * H, l = len * (.5 + hs(i * .77)), dx = (hs(i * 3.3) - .5) * l * wave; c.strokeStyle = cols[i % cols.length]; c.lineWidth = lw * (.6 + hs(i * 5.1)); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dx * .5, y + l * .5, x + dx, y + l); c.stroke(); } };
    const belly = (c, W, H, rgb, w = .2, al = .9) => { for (const s of [0, 1]) { const g = c.createLinearGradient(s ? W : 0, 0, s ? W * (1 - w) : W * w, 0); g.addColorStop(0, `rgba(${rgb},${al})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(s ? W * (1 - w) : 0, 0, W * w, H); } };
    const pels = (m, bs = 1.4) => { m.bumpMap = m.map; m.bumpScale = bs; m.envMapIntensity = .3; return m; }; // hair is matt and has relief: the strokes of the picture also shape the light
    const cypers = pels(ctexMat(512, 512, (c, W, H) => { c.fillStyle = '#8c8272'; c.fillRect(0, 0, W, H); fur(c, W, H, 2600, ['rgba(58,50,42,.35)', 'rgba(196,186,166,.3)', 'rgba(110,100,86,.35)'], 16, 1.5);
      c.fillStyle = 'rgba(38,32,27,.85)'; c.fillRect(W * .5 - 13, 0, 26, H); // the dark line along the spine, and rings round body, legs and tail that fade towards the belly
      for (let r = 0; r < 14; r++) { const y0 = (r + .5) * H / 14; for (const sd of [-1, 1]) { let px = W * .5 + sd * 12, py = y0; for (let q = 1; q <= 9; q++) { const x = W * .5 + sd * (12 + q * 20), y = y0 + Math.sin(q * .9 + r * 1.7) * 7 + (hs(r * 9 + q + sd) - .5) * 6; c.strokeStyle = `rgba(38,32,27,${.85 - q * .06})`; c.lineWidth = Math.max(2, 12 - q * 1.05 + hs(r + q) * 3); if (hs(r * 5 + q * 3 + sd) > .12) { c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); } px = x; py = y; } } }
      belly(c, W, H, '206,196,176', .2); fur(c, W, H, 900, ['rgba(40,34,28,.25)', 'rgba(210,200,182,.22)'], 12, 1.1); }, 0, .95));
    const schildpad = pels(ctexMat(512, 512, (c, W, H) => { c.fillStyle = '#1a1411'; c.fillRect(0, 0, W, H); const pal = ['rgba(150,80,30,.85)', 'rgba(22,15,11,.95)', 'rgba(104,58,26,.9)', 'rgba(22,15,11,.95)', 'rgba(196,118,48,.8)', 'rgba(60,34,18,.9)', 'rgba(226,186,132,.4)', 'rgba(22,15,11,.95)'];
      for (let i = 0; i < 64; i++) { const cx = hs(i * 1.3) * W, cy = hs(i * 2.1 + 4) * H, col = pal[i % 8]; for (let q = 0; q < 18; q++) { const a = hs(i * 7 + q) * 6.28, d = hs(i * 3 + q * 1.7) * (12 + hs(i) * 26); c.fillStyle = col; c.beginPath(); c.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 1.2, 4 + hs(q + i) * 9, 6 + hs(q * 2 + i) * 13, (hs(q + i * 5) - .5) * 1.4, 0, 6.3); c.fill(); } } // a dark coat, brindled with rust, brown and a little cream
      fur(c, W, H, 2600, ['rgba(16,11,8,.55)', 'rgba(170,98,40,.32)', 'rgba(70,40,20,.45)', 'rgba(16,11,8,.5)'], 16, 1.5); fur(c, W, H, 500, ['rgba(232,200,150,.2)'], 9, 1); }, 0, .95));
    const vacht = (base, dark, light, rgb, rough = 1, len = 60) => pels(ctexMat(512, 512, (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); fur(c, W, H, 2600, [dark, light, dark, light], len, 2.6, .16); belly(c, W, H, rgb, .2, .7); fur(c, W, H, 1300, [light, dark], len * .7, 1.6, .12); }, 0, rough), .55); // long straight hair that lies flat
    // a cat, faces +z: it sits (pose 'zit') or walks with its tail up. o = { s, pose, rig, dik (how round), donker, snuit, oog, neus, bef, sok }
    const kat = (x, z, ry, vel, o) => { const g = grp(x, z, ry), zit2 = o.pose === 'zit', Fk = o.dik || 1, sn = R(o.snuit || '#d9d2c4', .9), don = R(o.donker, .95); let hy, hz;
      if (zit2) { hy = .34; hz = .078;
        skin([[.004, -.07, .04, .04], [.03, -.1, .096 * Fk, .08], [.085, -.092, .11 * Fk, .09, .1 * Fk], [.15, -.058, .1 * Fk, .086, .096 * Fk], [.212, -.018, .08, .072, .082], [.266, .02, .06, .055, .062], [.31, .046, .043, .041]], vel, g, { seg: 16 }); // the body, upright: a pear on its haunches
        for (const sd of [-1, 1]) { skin([[.215, .05, .027, .029], [.12, .07, .022, .023], [.045, .078, .019, .02], [.017, .08, .018, .021]], vel, g, { seg: 8, x: sd * .04, vs: .4 }); ball(.024, sn, sd * .04, .016, .094, g, 1, .58, 1.35);
          ball(.05, vel, sd * .088 * Fk, .05, -.03, g, .75, .9, 1.5); ball(.024, sn, sd * .1 * Fk, .016, .05, g, 1, .58, 1.4); } // front legs and paws, haunches and hind paws
        tube3([[0, .04, -.16], [-.09, .035, -.2], [-.18, .03, -.13], [-.2, .028, -.02], [-.15, .026, .08], [-.08, .026, .13]], .024, .012, vel, g, { n: 16, vs: .7 }); // the tail lies round the feet
        if (o.bef) ball(.046, sn, 0, .215, .05, g, .9, 1.3, .5); }
      else { hy = .292; hz = .212;
        skin([[.2, -.195, .014, .014], [.2, -.175, .052, .055, .052], [.198, -.115, .07 * Fk, .07, .072 * Fk], [.193, -.035, .074 * Fk, .07, .08 * Fk], [.2, .05, .068, .07, .076], [.218, .115, .052, .058, .06], [.25, .165, .041, .042, .046], [.275, .195, .034, .032]], vel, g, { seg: 16 });
        [[-.046, .115, 0], [.046, .115, 0], [-.05, -.125, 1], [.05, -.125, 1]].forEach(([lx, lz, hind]) => { const lg = grp(lx, lz, 0, .17, g); (g.userData.legs = g.userData.legs || []).push(lg); // each leg swings from the hip
          if (hind) skin([[.045, 0, .03, .05, .04], [-.03, -.006, .028, .04, .036], [-.085, -.034, .017, .019], [-.125, -.024, .0145, .015], [-.152, -.012, .015, .017]], vel, lg, { seg: 8, vs: .4 }); else skin([[.045, 0, .027, .032], [-.04, .006, .022, .023], [-.1, -.002, .0155, .016], [-.13, .002, .0145, .015], [-.152, .006, .015, .017]], vel, lg, { seg: 8, vs: .4 });
          ball(.022, o.sok && lx > 0 && !hind ? R(o.sok, .9) : don, 0, -.156, hind ? -.004 : .014, lg, 1, .58, 1.4); });
        tube3([[0, .212, -.17], [0, .29, -.245], [0, .39, -.275], [.004, .48, -.262], [.01, .54, -.22]], .019, .009, vel, g, { n: 14, vs: .7 });
        if (o.bef) ball(.04, sn, 0, .2, .13, g, .9, 1.2, .6); }
      const hd = grp(0, hz, 0, hy, g); (g.userData.parts = g.userData.parts || []).push(hd);
      skin([[0, -.07, .012, .012], [.002, -.056, .046, .044], [.004, -.02, .068, .058, .056], [0, .022, .064, .05, .052], [-.014, .05, .04, .03, .034], [-.022, .07, .026, .019, .022], [-.024, .082, .009, .009]], vel, hd, { seg: 14, v0: .3, vs: .35 }); // a broad skull, a short muzzle
      for (const sd of [-1, 1]) { ball(.021, sn, sd * .015, -.032, .068, hd, 1.15, .85, .9); oog(hd, sd * .03, .008, .046, o.oog, .0135, 1);
        const e = cone(.034, .078, vel, sd * .046, .04, -.012, 4, hd); e.rotation.z = -sd * .24; e.rotation.y = sd * .5; e.scale.z = .5; const e2 = cone(.021, .05, R('#d49a90', .7), sd * .046, .046, -.003, 4, hd); e2.rotation.z = -sd * .24; e2.rotation.y = sd * .5; e2.scale.z = .4;
        for (let q = 0; q < 3; q++) rod([sd * .03, -.03, .07], [sd * .125, -.024 - q * .014, .062], .0011, R('#f4f4f4', .5), hd, 3); }
      ball(.016, sn, 0, -.046, .058, hd, 1.2, .7, 1); ball(.0095, R(o.neus, .4), 0, -.017, .083, hd, 1.2, .8, .8);
      g.scale.setScalar(o.s || 1); return g; };
    // een messing bordje met de naam, schuin op de vloer
    const naam = (x, z, ry, t) => { const g = grp(x, z, ry); const o = pic(.2, .07, ctexMat(256, 90, (c, W, H) => { c.fillStyle = '#c9a24a'; c.fillRect(0, 0, W, H); c.fillStyle = '#1d1d1f'; c.font = '600 50px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W / 2, H / 2 + 3); }), 0, .04, 0, 0, g); o.rotation.x = -.9; cbox(.2, .012, .08, .004, R('#3a2619', .5), 0, 0, 0, g); };
    // een hondenbed: vierkant, cognac leer met opstaande randen op messing pootjes, een dik creme kussen met bies
    const bed = (x, z, ry, w = 1.3, d = 1.1) => { const g = grp(x, z, ry), le = R('#7a4526', .4), cr = R('#ece3d2', .95); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(.03, .025, .04, M.brass, sx * (w / 2 - .08), 0, sz * (d / 2 - .08), 8, g);
      cbox(w, .1, d, .03, le, 0, .04, 0, g); cbox(w, .17, .15, .05, le, 0, .12, -d / 2 + .075, g); for (const sx of [-1, 1]) cbox(.15, .17, d, .05, le, sx * (w / 2 - .075), .12, 0, g); cbox(w - .3, .07, .1, .03, le, 0, .12, d / 2 - .05, g);
      cbox(w - .32, .09, d - .27, .04, cr, 0, .13, .01, g); box(w - .3, .008, .012, M.brass, 0, .1, d / 2 + .002, g); return g; };
    // a dog, faces +z: it walks (legs, head and tail move), lies (pose 'lig') or sits (pose 'zit').
    // o = { s, L, H, coat, oorM (ear coat), tan (colour of muzzle, brows and paws, or nothing), neus, halsband, sn (muzzle length), oorL, staart: 'pluim' | 'dun', muts, oog }
    const hond = o => { const g = grp(0, 0, 0), coat = o.coat, earM = o.oorM || coat, tan = o.tan ? R(o.tan, .9) : coat, H = o.H, L = o.L, sn = o.sn || 1, lg2 = H < .25, B = lg2 ? .84 : 1, zk = L / .74, yk = H / .3, oL = o.oorL || 1, dun = o.staart === 'dun';
      const legs = g.userData.legs = [], parts = g.userData.parts = []; let hp, band;
      if (o.pose === 'lig') { // on its belly, head up, front legs stretched out, the tail to one side
        skin([[.19, -.5, .02, .02], [.19, -.46, .1, .1, .1], [.2, -.36, .16, .13, .14], [.2, -.2, .17, .13, .15], [.21, -.02, .168, .14, .16], [.225, .12, .155, .14, .165], [.27, .22, .12, .115, .14], [.335, .29, .092, .088, .1], [.4, .33, .07, .064, .07]], coat, g, { seg: 18 });
        for (const sd of [-1, 1]) { skin([[.08, .18, .056, .054], [.066, .34, .05, .046], [.056, .5, .044, .04], [.05, .6, .044, .034]], coat, g, { seg: 10, x: sd * .105, vs: .4 }); ball(.05, tan, sd * .105, .046, .635, g, 1.05, .6, 1.35);
          ball(.135, coat, sd * .16, .13, -.3, g, .8, .85, 1.4); ball(.048, tan, sd * .205, .04, -.12, g, 1, .6, 1.5); }
        tube3([[0, .18, -.46], [.16, .1, -.6], [.3, .07, -.62], [.42, .06, -.55]], .045, .016, coat, g, { n: 12, vs: .5 }); if (!dun) ball(.07, coat, .3, .05, -.64, g, 1.9, .4, .8);
        hp = grp(0, .4, 0, .47, g); band = [.335, .285, .1, -.87]; }
      else if (o.pose === 'zit') { // upright on its haunches, front legs straight
        skin([[.02, -.2, .05, .05], [.06, -.23, .16, .13, .14], [.16, -.2, .18, .14, .17], [.28, -.11, .165, .13, .17], [.4, -.03, .14, .12, .16], [.5, .04, .115, .1, .13], [.585, .095, .09, .08, .095], [.65, .13, .068, .06, .068]], coat, g, { seg: 18 });
        for (const sd of [-1, 1]) { skin([[.44, .07, .056, .06], [.26, .105, .048, .048], [.1, .115, .04, .04], [.04, .12, .038, .044]], coat, g, { seg: 10, x: sd * .085, vs: .4 }); ball(.05, tan, sd * .085, .03, .15, g, 1.05, .55, 1.4);
          ball(.15, coat, sd * .15, .12, -.15, g, .7, .85, 1.3); ball(.05, tan, sd * .185, .03, 0, g, 1, .55, 1.5); }
        if (dun) tube3([[0, .06, -.3], [.06, .04, -.42], [.16, .035, -.5]], .026, .008, coat, g, { n: 8, vs: .4 }); else { tube3([[0, .08, -.3], [.1, .05, -.44], [.26, .04, -.48]], .042, .014, coat, g, { n: 10, vs: .5 }); ball(.06, coat, .17, .035, -.49, g, 1.9, .4, .75); }
        hp = grp(0, .17, 0, .715, g); band = [.57, .088, .1, -1.05]; }
      else { // standing: a level back, a deep chest, a waist; the legs swing from shoulder and hip
        const yb = H + .13, b = (y, z, rx, rt, rb) => [yb + y * B, z * zk, rx * B, rt * B, (rb ?? rt) * B];
        skin([b(.03, -.42, .02, .02), b(.03, -.39, .1, .095, .1), b(.022, -.31, .14, .125, .14), b(.012, -.16, .142, .125, .13), b(.004, .02, .152, .13, .17), b(.004, .17, .152, .135, .2), b(.02, .27, .13, .125, .19), b(.06, .34, .1, .1, .13), b(.14, .4, .082, .078, .095), b(.205, .445, .066, .06, .07)], coat, g, { seg: 18 });
        for (const [x, z, hind] of [[-.085, L / 2 - .08, 0], [.085, L / 2 - .08, 0], [-.09, -L / 2 + .1, 1], [.09, -L / 2 + .1, 1]]) { const p = grp(x, z, 0, H, g); legs.push(p);
          if (hind) skin([[.13, -.01, .062, .1, .085], [.01, 0, .056, .085, .075], [-.11 * yk, .012, .042, .05, .045], [-.19 * yk, -.045, .03, .032], [-H + .04, -.03, .032, .036]], coat, p, { seg: 10, vs: .4 });
          else { skin([[.12, 0, .058, .07], [0, .004, .052, .056], [-.13 * yk, -.004, .042, .044], [-.22 * yk, 0, .036, .038], [-H + .04, .006, .038, .044]], coat, p, { seg: 10, vs: .4 }); if (!lg2) skin([[.02, -.03, .012, .01, .03], [-.1 * yk, -.036, .012, .01, .052], [-.2 * yk, -.03, .008, .008, .02]], coat, p, { seg: 8, vs: .3 }); } // feathering behind the front legs
          ball(.05, tan, 0, -H + .027, hind ? -.008 : .034, p, 1.05, .55, 1.45); }
        const tp = grp(0, -L / 2 + .02, 0, yb + .01, g); parts.push(tp); g.userData.tail = tp;
        if (dun) tube3([[0, 0, 0], [0, .03, -.1], [0, .075, -.2]], .022, .008, coat, tp, { n: 8, vs: .3 });
        else { tube3([[0, 0, 0], [0, -.01, -.15], [0, -.035, -.3], [0, -.02, -.43]], .036, .012, coat, tp, { n: 10, vs: .5 }); skin([[0, -.02, .012, .03, .02], [-.012, -.15, .014, .12, .02], [-.036, -.3, .012, .1, .018], [-.02, -.45, .004, .02, .01]], coat, tp, { seg: 8, vs: .5 }); } // a golden's tail: carried level, a long feathering underneath, it wags
        hp = grp(0, L / 2 + .14, 0, H + .36, g); g.userData.head = hp; band = [yb + .112 * B, .384 * zk, .1 * B, -.97]; }
      parts.push(hp);
      // the head: a broad skull, a clear stop, a long muzzle; ears that hang beside the cheeks
      skin([[.005, -.105, .02, .02], [.012, -.085, .074, .068, .06], [.024, -.035, .1, .086, .074], [.018, .025, .092, .074, .07], [-.006, .066, .064, .05, .058], [-.016, .065 + .06 * sn, .056, .044, .052], [-.022, .065 + .115 * sn, .05, .04, .046], [-.023, .065 + .135 * sn, .02, .018]], coat, hp, { seg: 16, v0: .1, vs: .4 }); hp.scale.setScalar(o.kop || 1);
      if (o.tan) skin([[-.008, .071, .058, .03, .058], [-.018, .065 + .06 * sn, .0575, .04, .0535], [-.024, .065 + .115 * sn, .0515, .038, .0475], [-.024, .065 + .137 * sn, .021, .019]], tan, hp, { seg: 12 }); // tan round the muzzle
      ball(.025, R(o.neus, .3), 0, .004, .065 + .128 * sn, hp, 1.15, .85, .9); ball(.034, R('#2a1c16', .5), 0, -.068, .07 + .07 * sn, hp, 1.05, .14, 1.5);
      for (const sd of [-1, 1]) { oog(hp, sd * .048, .043, .05, o.oog || '#3a2a1c', .0155); ball(.021, o.tan ? tan : coat, sd * .048, .068, .042, hp, 1.3, .6, .9);
        const eg = grp(sd * .092, -.025, 0, .03, hp); eg.rotation.z = sd * .16; eg.rotation.y = sd * .3; skin([[.035, 0, .012, .034], [0, .006, .018, .064], [-.08 * oL, .014, .016, .068], [-.15 * oL, .016, .012, .05], [-.19 * oL, .014, .004, .016]], earM, eg, { seg: 10, vs: .4 }); }
      if (o.muts) { const c = cone(.05, .11, R('#c1121f', .8), 0, .092, -.005, 10, hp); c.rotation.z = .25; const r = tor(.054, .014, R('#f7f5ef', .95), 0, .094, -.005, PI * 2, hp, 5, 14); r.rotation.x = PI / 2; ico(.018, R('#f7f5ef', .95), -.03, .207, -.005, hp); }
      { const h = tor(band[2], .012, R(o.halsband, .5), 0, band[0], band[1], PI * 2, g, 6, 16); h.rotation.x = band[3]; ico(.016, M.brass, 0, band[0] - Math.cos(band[3]) * band[2] - .012, band[1] - Math.sin(band[3]) * band[2], g); }
      g.scale.setScalar(o.s || 1); return g; };
    cyl(.3, .32, .07, R('#5d6b52', 1), -1.95, 0, -8.2, 18); // Koa's cushion beside the sofa in the lounge; Carly naps on the sofa itself
    naam(-1.95, -7.75, 0, 'KOA');
    naam(-4.3, -7.68, 0, 'CARLY');
    bed(8.5, 7.05, .9); naam(9.0, 7.5, .9, 'CHARLIE');
    bed(12.35, 1.55, .5, 1.05, .95); naam(12.75, 2.05, .5, 'TOBY');
    // ---- they live now: every pet rests at its own spot, gets up now and then, walks a round, sits or stands a moment, and goes back (no random numbers: the times come from hs)
    const THREE = k.THREE, bl = (r, m, x, y, z, p) => k.add(k.G(`sphL${r}`, () => new THREE.SphereGeometry(r, 12, 8)), m, x, y, z, p);
    // merge a model per moving part: legs, head and tail each become one piece, the rest is the body
    const rigBake = g => { const parts = [...(g.userData.legs || []), ...(g.userData.parts || [])]; parts.forEach(p => k.bake(p)); const body = new THREE.Group(); g.children.filter(c => c.isMesh).forEach(m => body.add(m)); g.add(body); k.bake(body); return g; };
    const creme = vacht('#eadfc8', 'rgba(188,160,116,.5)', 'rgba(255,252,244,.55)', '250,244,232'), cremeOor = vacht('#dcbc84', 'rgba(170,128,74,.5)', 'rgba(244,224,186,.45)', '232,208,164'), teckel = vacht('#472a1c', 'rgba(24,13,8,.5)', 'rgba(112,70,46,.35)', '120,74,46', .62, 14);
    const pets = ctx.pets = [], pet = (rest, walk, base, routes, o) => { walk.visible = false; walk.position.set(base[0], 0, base[1]); pets.push({ rest, walk, base, routes, ...o, mode: 'rest', t: o.first, n: 0, ph: 0, path: null, hd: base[2] }); };
    k.dynamic(() => {
      const koaS = kat(-1.95, -8.2, -.4, cypers, { s: 1.15, pose: 'zit', donker: '#2b2520', oog: '#9aa86a', neus: '#b5705e', bef: 1 }); koaS.position.y = .07;
      const koaW = rigBake(kat(0, 0, 0, cypers, { s: 1.15, rig: 1, donker: '#2b2520', oog: '#9aa86a', neus: '#b5705e', bef: 1 }));
      pet(rigBake(koaS), koaW, [-1.95, -8.2, -.4, .07], [[[-2.3, -7.2], [-4.0, -5.5], [-7.6, -4.8], [-7.6, -.7], [-7.6, .55], [-1.85, .55], [-1.85, 3.8], 'P', [-1.85, .55], [-7.6, .55], [-7.6, -.7], [-7.6, -4.8], [-4.0, -5.5], [-2.3, -7.2], [-1.95, -8.2]], [[-2.3, -7.2], [-4.0, -5.5], [-7.6, -4.8], [-7.6, -.7], [-7.6, .55], [-1.85, .55], [-1.85, 7.75], [-1.3, 7.75], [-.5, 7.75], [1.6, 7.75], 'P', [-.5, 7.75], [-1.3, 7.75], [-1.85, 7.75], [-1.85, .55], [-7.6, .55], [-7.6, -.7], [-7.6, -4.8], [-4.0, -5.5], [-2.3, -7.2], [-1.95, -8.2]]], { v: .42, cat: 1, first: 50, rd: [50, 110] });
      const caS = kat(-4.85, -8.32, .3, schildpad, { s: 1.15, pose: 'zit', dik: 1.24, donker: '#17110e', snuit: '#b97a3c', oog: '#a9b56a', neus: '#1a1512' }); caS.position.y = .48;
      const caW = rigBake(kat(0, 0, 0, schildpad, { s: 1.15, rig: 1, dik: 1.24, donker: '#17110e', snuit: '#b97a3c', oog: '#a9b56a', neus: '#1a1512', sok: '#c98d5a' }));
      pet(rigBake(caS), caW, [-4.85, -8.32, .3, .48], [[[-4.85, -7.4], [-4.0, -5.5], [-7.6, -4.8], [-7.6, -8.4], [-7.6, -9], [-7.6, -10.05], [-2, -10.05], [-2, -11.9], [-.15, -12.6], 'P', [-2, -11.9], [-2, -10.05], [-7.6, -10.05], [-7.6, -9], [-7.6, -8.4], [-7.6, -4.8], [-4.0, -5.5], [-4.85, -7.4], [-4.85, -8.32]], [[-4.85, -7.4], [-4.0, -5.5], [-7.6, -4.8], [-7.6, -9], [-7.6, -10.05], [4.4, -10.05], [4.4, -8.6], [4.4, -7.5], [6.1, -7.6], [6.6, -7.3], [6.6, -4.7], 'P', [6.6, -7.3], [6.1, -7.6], [4.4, -7.5], [4.4, -8.6], [4.4, -10.05], [-7.6, -10.05], [-7.6, -9], [-7.6, -4.8], [-4.0, -5.5], [-4.85, -7.4], [-4.85, -8.32]], [[-4.85, -7.4], [-7.6, -4.8], [-10.4, -4.0], [-12.6, -4.8], 'P', [-10.4, -4.0], [-7.6, -4.8], [-4.0, -5.5], [-4.85, -7.4], [-4.85, -8.32]]], { v: .45, cat: 1, first: 6, rd: [30, 70], rider: 1 });
      { const dg = grp(8.5, 7.05, .9), d = hond({ pose: 'lig', L: .74, H: .3, coat: creme, oorM: cremeOor, neus: '#5a403a', halsband: '#2b2a24', sn: .95, kop: 1.14, oorL: .74 }); d.position.z = -.05; d.rotation.y = .25; /* Charlie is an English cream golden: almost white, a touch of gold on the ears, a brown nose, a dark harness */ d.position.y = .2; dg.add(d); k.bake(dg);
        const bg = grp(8.5, 7.05, .9); ico(.05, R('#b9d12e', .9), .33, .27, .38, bg); const l = tor(.05, .004, R('#f4f4ea', .8), .33, .27, .38, PI * 2, bg, 4, 14); l.rotation.y = .6; k.bake(bg);
        const w = rigBake(hond({ s: 1, L: .74, H: .3, coat: creme, oorM: cremeOor, neus: '#5a403a', halsband: '#2b2a24', sn: .95, kop: 1.14, oorL: .74 }));
        const mb = grp(0, .17, 0, -.07, w.userData.head); bl(.05, R('#b9d12e', .9), 0, 0, 0, mb); const l2 = tor(.05, .004, R('#f4f4ea', .8), 0, 0, 0, PI * 2, mb, 4, 14); l2.rotation.y = .6; k.bake(mb); // the ball goes with him
        pet(dg, w, [8.5, 7.05, .9, 0], [[[8.2, 6.0], [7.4, 5.0], [8.0, 4.3], [9.2, 4.6], 'P', [8.9, 5.6], [8.5, 7.05]]], { v: .6, first: 65, rd: [70, 140], ball: bg }); }
      { const s = hond({ pose: 'zit', s: .9, L: .74, H: .3, coat: creme, oorM: cremeOor, neus: '#5a403a', halsband: '#8a5230', sn: .95, kop: 1.14, oorL: .74 }); s.position.set(12.35, 0, 1.55); s.rotation.y = .5; /* Toby: the same English cream golden as Charlie, a bit smaller, with a cognac collar */; s.position.y = .2; k.bake(s);
        pet(s, rigBake(hond({ s: .88, L: .74, H: .3, coat: creme, oorM: cremeOor, neus: '#5a403a', halsband: '#8a5230', sn: .95, kop: 1.14, oorL: .74 })), [12.35, 1.55, .5, .2], [[[11.3, 1.25], [10.1, 1.6], [9.9, 4.3], [8.9, 4.6], 'P', [9.9, 4.3], [10.1, 1.6], [11.3, 1.25], [12.35, 1.55]]], { v: .6, first: 35, rd: [60, 120] }); }
      { const tk = { L: .72, H: .17, coat: teckel, tan: '#b9783f', neus: '#5a3a2c', halsband: '#c1121f', oorL: 1.6, staart: 'dun', muts: 1, oog: '#8fb0c4' }; // the dachshund pup: chocolate and tan, blue puppy eyes, a Christmas hat
        const s = hond({ ...tk, pose: 'zit', s: .42, sn: 1.1 }); s.position.set(6.35, 0, 6.95); s.rotation.y = 1.2; k.bake(s);
        pet(s, rigBake(hond({ ...tk, s: .55, sn: 1.2 })), [6.35, 6.95, 1.2, 0], [[[6.9, 6.2], [7.5, 5.4], [6.9, 4.8], 'P', [6.6, 5.9], [6.35, 6.95]]], { v: .38, first: 18, rd: [40, 90] }); }
    });
    // a pet that rests on a seat (base height above .2) steps down in front of it and is back on it at the end, instead of walking through the furniture
    // walking: a trot (left front with right hind), the body bobs, a dog wags; at 'P' a cat sits down and a dog stands and looks around
    const lerpA = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
    // 'ride': Carly on the robot vacuum; extras.js moves her then (a route that ends in 'R' brings her to it)
    (ctx.TICK || (ctx.TICK = [])).push((dt, T) => { for (const p of pets) { const w = p.walk, L = w.userData.legs, tail = w.userData.tail, head = w.userData.head;
      if (p.mode === 'ride') continue;
      if (p.mode === 'rest') { p.t -= dt; if (p.t > 0) continue; p.path = p.routes[p.n % p.routes.length].slice(); p.n++; p.mode = 'go'; p.rest.visible = false; w.visible = true; w.position.set(p.base[0], 0, p.base[1]); w.rotation.y = p.base[2]; if (p.base[3] > .2) { const q0 = p.path.shift(); w.position.set(q0[0], 0, q0[1]); } if (p.ball) p.ball.visible = false; continue; }
      if (p.mode === 'pause') { p.t -= dt; L.forEach(l => { l.rotation.x *= .85; }); if (tail) tail.rotation.y = Math.sin(T * 9) * .5; if (head) head.rotation.y = Math.sin(T * .8 + p.n) * .5;
        if (p.t <= 0) { p.mode = 'go'; if (p.cat) { p.rest.visible = false; p.rest.position.set(p.base[0], p.base[3], p.base[1]); p.rest.rotation.y = p.base[2]; w.visible = true; } } continue; }
      let q = p.path[0]; if (q === 'R') { p.path.length = 0; p.mode = 'ride'; L.forEach(l => { l.rotation.x = 0; }); continue; }
      if (q === 'P') { p.path.shift(); p.mode = 'pause'; p.t = 8 + hs(p.n * 3.1 + p.v) * 9;
        if (p.cat) { w.visible = false; p.rest.position.set(w.position.x, 0, w.position.z); p.rest.rotation.y = w.rotation.y; p.rest.visible = true; } continue; }
      if (p.path.length === 1 && p.base[3] > .2) { p.path.length = 0; p.mode = 'rest'; w.visible = false; p.rest.visible = true; p.t = p.rd[0] + hs(p.n * 7.3 + p.v) * (p.rd[1] - p.rd[0]); continue; }
      const dx = q[0] - w.position.x, dz = q[1] - w.position.z, d = Math.hypot(dx, dz), st = p.v * dt;
      w.rotation.y = lerpA(w.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 5));
      if (d <= st) { w.position.x = q[0]; w.position.z = q[1]; p.path.shift(); if (!p.path.length) { p.mode = 'rest'; w.visible = false; p.rest.visible = true; if (p.ball) p.ball.visible = true; p.t = p.rd[0] + hs(p.n * 7.3 + p.v) * (p.rd[1] - p.rd[0]); } }
      else { w.position.x += dx / d * st; w.position.z += dz / d * st; }
      p.ph += dt * p.v * (p.cat ? 26 : 16); const s = Math.sin(p.ph) * .55; if (L) { L[0].rotation.x = s; L[3].rotation.x = s; L[1].rotation.x = -s; L[2].rotation.x = -s; }
      w.position.y = Math.abs(Math.cos(p.ph)) * .012; if (tail) tail.rotation.y = Math.sin(p.ph * .5) * .35; if (head) head.rotation.y *= .9; } });
  }

  { // Robin, de AI-barista: staat achter de koffiebar in de kantine en schenkt melk in een cappuccino (de bar zelf staat in rooms.js)
    const g = grp(12.82, -3.74, -.45), sh = std('botshell', { physical: true, color: '#f1f2f4', roughness: .28, metalness: .1, clearcoat: .6 }), jt = R('#2b2e34', .45, .5), glow = std('botglow', { color: '#001018', emissive: '#35c8ff', emissiveIntensity: 2.4 });
    for (const s of [-1, 1]) { // benen
      cbox(.15, .05, .26, .02, jt, s * .1, 0, .03, g); cyl(.045, .05, .34, sh, s * .1, .06, 0, 12, g); ico(.055, jt, s * .1, .43, 0, g, 1); cyl(.06, .05, .36, sh, s * .1, .46, 0, 12, g); }
    cbox(.3, .14, .18, .05, jt, 0, .8, 0, g);                                   // heup
    cbox(.4, .46, .24, .09, sh, 0, .93, 0, g);                                  // romp
    cyl(.05, .06, .07, jt, 0, 1.39, 0, 12, g);                                  // nek
    cbox(.3, .25, .26, .1, sh, 0, 1.45, 0, g);                                  // hoofd met donker vizier
    cbox(.24, .13, .02, .05, R('#0b0d10', .15, .4), 0, 1.51, .125, g);
    for (const s of [-1, 1]) ico(.022, glow, s * .055, 1.585, .136, g, 1).castShadow = false;
    const sm = tor(.045, .007, glow, 0, 1.56, .136, PI, g); sm.rotation.z = PI; sm.castShadow = false;
    for (const s of [-1, 1]) cyl(.03, .03, .03, jt, s * .16, 1.56, 0, 10, g).rotation.z = PI / 2;
    cyl(.006, .006, .12, jt, .08, 1.7, 0, 6, g); ico(.02, std('botant', { color: '#200', emissive: '#ff4d4d', emissiveIntensity: 2.2 }), .08, 1.83, 0, g, 1).castShadow = false;
    // schort: donker linnen met cognac leren banden, een zakje en het W&V-label op de borst
    const schort = R('#33261e', .8), band = R('#a9683c', .55);
    cbox(.3, .33, .014, .005, schort, 0, .97, .121, g); cbox(.4, .5, .014, .005, schort, 0, .49, .1, g); cbox(.412, .03, .252, .01, band, 0, .965, 0, g);
    for (const s of [-1, 1]) { rod([s * .12, 1.29, .128], [s * .06, 1.4, .03], .008, band, g, 5); cyl(.011, .011, .006, M.brass, s * .12, 1.277, .135, 8, g).rotation.x = PI / 2; }
    cbox(.17, .11, .008, .003, R('#2a1f18', .85), 0, .62, .108, g); box(.17, .006, .01, band, 0, .73, .109, g);
    pic(.16, .08, label(256, 128, '#14161a', '#35c8ff', 'W&V', '700 84px Jost, sans-serif', .9), 0, 1.2, .1295, 0, g);
    pic(.1, .032, ctexMat(256, 80, (c, W, H) => { c.fillStyle = '#c9a24a'; c.fillRect(0, 0, W, H); c.fillStyle = '#1d1d1f'; c.font = '600 46px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ROBIN', W / 2, H / 2 + 3); }), .08, 1.09, .1295, 0, g);
    // armen: bovenarm omlaag, onderarm omhoog naar voren; links het kopje, rechts het melkkannetje
    const hand = { '-1': [-.12, 1.13, .3], 1: [.14, 1.21, .3] };
    for (const s of [-1, 1]) { ico(.065, jt, s * .25, 1.3, 0, g, 1); rod([s * .26, 1.3, 0], [s * .27, 1.04, .02], .042, sh, g); ico(.045, jt, s * .27, 1.03, .02, g, 1); rod([s * .27, 1.03, .02], hand[s], .036, sh, g); ico(.04, jt, hand[s][0], hand[s][1], hand[s][2] + .01, g, 1); }
    const wit = R('#f7f5ef', .35), staal = M.steel;
    cyl(.058, .05, .008, wit, -.12, 1.168, .33, 14, g); cyl(.04, .03, .055, wit, -.12, 1.176, .33, 14, g); cyl(.034, .034, .003, R('#8a5a34', .4), -.12, 1.229, .33, 12, g); ico(.012, R('#f3e6d0', .5), -.115, 1.2315, .33, g, 0).scale.set(1.3, .12, 1); // kopje op een schotel, een hartje melkschuim
    const pk = grp(.115, .33, 0, 1.25, g); pk.rotation.z = .75; cyl(.034, .04, .09, staal, 0, 0, 0, 12, pk); cyl(.03, .03, .004, R('#f7f5ef', .5), 0, .084, 0, 10, pk); box(.03, .012, .02, staal, -.04, .08, 0, pk); tor(.026, .005, staal, .056, .046, 0, PI * 2, pk, 4, 10);
    rod([.03, 1.292, .33], [-.1, 1.236, .33], .0035, R('#fbf8f1', .4), g, 4).castShadow = false; // het straaltje melk
  }

  if (ctx.XMAS) { // Kerst in de tuin: sneeuwpoppen bij de hoek en de kerstman met arreslee op het gazon
    const gY = -.3, snow = R('#f7f9fb', .85), coal = R('#16171a', .6), wortel = R('#f08a1c', .5), hout = R('#5a3b22', .9);
    const pop = (x, z, ry, k, sjaal, hoed) => { const g = grp(x, z, ry, gY);
      cyl(.62 * k, .7 * k, .03, snow, 0, 0, 0, 20, g).castShadow = false;
      ico(.42 * k, snow, 0, .36 * k, 0, g, 2); ico(.31 * k, snow, 0, .92 * k, 0, g, 2); ico(.22 * k, snow, 0, 1.36 * k, 0, g, 2);
      cone(.035 * k, .2 * k, wortel, 0, 1.36 * k, .29 * k, 8, g).rotation.x = PI / 2;
      for (const s of [-1, 1]) ico(.026 * k, coal, s * .08 * k, 1.43 * k, .195 * k, g, 0);
      for (let i = 0; i < 5; i++) { const a = (i - 2) * .24; ico(.016 * k, coal, Math.sin(a) * .11 * k, (1.3 - Math.cos(a) * .03 + Math.abs(a) * .06) * k, .2 * k, g, 0); }
      for (const y of [.8, .95, 1.1]) ico(.026 * k, coal, 0, y * k, .3 * k, g, 0);
      const sj = tor(.2 * k, .05 * k, R(sjaal, .8), 0, 1.17 * k, 0, PI * 2, g); sj.rotation.x = PI / 2; cbox(.09 * k, .3 * k, .04 * k, .01, R(sjaal, .8), .12 * k, .86 * k, .2 * k, g);
      rod([.28 * k, .98 * k, 0], [.66 * k, 1.22 * k, .06 * k], .018 * k, hout, g); rod([-.28 * k, .98 * k, 0], [-.64 * k, 1.12 * k, .1 * k], .018 * k, hout, g); rod([.56 * k, 1.16 * k, .05 * k], [.62 * k, 1.34 * k, 0], .012 * k, hout, g);
      if (hoed) { cyl(.24 * k, .24 * k, .025 * k, coal, 0, 1.53 * k, 0, 16, g); cyl(.15 * k, .16 * k, .22 * k, coal, 0, 1.55 * k, 0, 16, g); cyl(.163 * k, .163 * k, .04 * k, R('#c1121f', .6), 0, 1.57 * k, 0, 16, g); }
      else { cyl(.14 * k, .19 * k, .2 * k, R('#3a78e0', .5, .2), 0, 1.5 * k, 0, 14, g).rotation.z = .18; } };
    pop(-17.4, 9.6, .5, 1, '#ff6b4a', true); pop(-16.2, 10.0, .2, .72, '#7b61ff', false); pop(21.6, 10.6, -.6, .85, '#1fb5a4', true);

    const g = grp(-17.3, 2.2, .12, gY), rood = R('#b3121d', .4), goud = std('sleegoud', { color: '#d9b24a', roughness: .25, metalness: .9 }), wit = R('#f6f4ef', .9), bruin = R('#7a4f2c', .9);
    cyl(1.7, 1.9, .03, snow, 0, 0, 1.2, 28, g).castShadow = false;
    for (const s of [-1, 1]) { // glijders met krul
      rod([s * .48, .05, -1.05], [s * .48, .05, .95], .028, goud, g); const kr = tor(.22, .028, goud, s * .48, .27, .95, PI, g); kr.rotation.y = PI / 2; kr.rotation.z = -PI / 2;
      for (const z of [-.7, .1, .7]) rod([s * .48, .05, z], [s * .44, .34, z], .02, goud, g); }
    cbox(1.02, .14, 1.9, .05, rood, 0, .32, -.1, g);                                  // bak
    for (const s of [-1, 1]) { cbox(.08, .5, 1.9, .03, rood, s * .5, .4, -.1, g); cbox(.085, .05, 1.92, .02, goud, s * .5, .9, -.1, g); }
    cbox(1.02, .82, .1, .04, rood, 0, .4, -1.02, g); cbox(1.04, .06, .12, .02, goud, 0, 1.22, -1.02, g); cbox(1.02, .42, .1, .04, rood, 0, .4, .82, g);
    cbox(.86, .1, .5, .03, R('#3a1d14', .8), 0, .62, -.45, g);                         // bankje
    const zak = ico(.42, R('#6b4a2c', .95), 0, .86, -.72, g, 1); zak.scale.set(1, 1.15, .8);
    [[-.2, 1.3, -.7, '#2a9d8f'], [.14, 1.34, -.74, '#e9c46a'], [0, 1.44, -.62, '#7b61ff']].forEach(([x, y, z, c], i) => { const p = cbox(.2, .2, .2, .01, R(c, .5), x, y, z, g); p.rotation.set(.3 * i, .5 * i, .2); });
    { // de kerstman
      const k = grp(0, -.32, 0, .72, g), huid = R('#f0c6a2', .8);
      const lijf = ico(.3, rood, 0, .28, 0, k, 2); lijf.scale.set(1.1, 1.15, 1); cyl(.335, .335, .07, coal, 0, .2, 0, 20, k); cbox(.1, .09, .03, .01, goud, 0, .19, .33, k);
      for (const s of [-1, 1]) { rod([s * .28, .44, .02], [s * .33, .3, .34], .075, rood, k); ico(.07, coal, s * .33, .3, .38, k, 1); rod([s * .14, .1, .1], [s * .15, .1, .52], .09, rood, k); cbox(.13, .14, .22, .03, coal, s * .15, -.02, .56, k); }
      ico(.17, huid, 0, .74, .02, k, 2); const baard = ico(.17, wit, 0, .63, .1, k, 2); baard.scale.set(1.05, 1.1, .8);
      ico(.03, R('#e58a7a', .6), 0, .74, .19, k, 1); for (const s of [-1, 1]) ico(.018, coal, s * .06, .79, .165, k, 0);
      tor(.165, .045, wit, 0, .86, .01, PI * 2, k).rotation.x = PI / 2; cone(.16, .36, rood, .04, .89, -.03, 12, k).rotation.z = -.5; ico(.055, wit, .22, 1.2, -.03, k, 1);
    }
    const dier = (x, z, neus) => { const d = grp(x, z, 0, 0, g);
      const b = ico(.24, bruin, 0, .72, 0, d, 2); b.scale.set(.8, .85, 1.75);
      for (const [lx, lz] of [[-.11, .26], [.11, .26], [-.11, -.26], [.11, -.26]]) { cyl(.04, .03, .56, bruin, lx, .02, lz, 8, d); cyl(.035, .04, .05, coal, lx, 0, lz, 8, d); }
      rod([0, .82, .32], [0, 1.08, .5], .075, bruin, d); const kop = ico(.11, bruin, 0, 1.14, .56, d, 2); kop.scale.set(.9, .9, 1.35);
      ico(.04, neus ? std('rudolf', { color: '#400', emissive: '#ff2b2b', emissiveIntensity: 2.6 }) : coal, 0, 1.12, .72, d, 1).castShadow = false;
      for (const s of [-1, 1]) { ico(.016, coal, s * .06, 1.18, .63, d, 0); cone(.03, .08, bruin, s * .09, 1.22, .5, 5, d); rod([s * .05, 1.22, .52], [s * .16, 1.48, .46], .014, hout, d); rod([s * .11, 1.36, .49], [s * .22, 1.4, .56], .011, hout, d); rod([s * .13, 1.42, .47], [s * .09, 1.56, .5], .011, hout, d); }
      ico(.06, wit, 0, .78, -.42, d, 1); { const hb = tor(.1, .028, rood, 0, .93, .36, PI * 2, d); hb.rotation.x = .9; } ico(.026, goud, 0, .78, .5, d, 0); };
    dier(-.34, 1.75, false); dier(.34, 1.75, false); dier(0, 2.95, true);
    for (const s of [-1, 1]) { rod([s * .48, .34, .95], [s * .34, .82, 1.5], .01, R('#3a2a1e', .8), g); rod([s * .34, .82, 1.9], [0, .82, 2.7], .01, R('#3a2a1e', .8), g); }
  }
  { // Terras: glazen windscherm, vuurschaal, buitenkleed, plantenbak en lantaarns
    const alu = R('#2a2c30', .4, .7), glas = M.glass || std('terrasglas', { physical: true, color: '#cfe3ea', roughness: .05, metalness: 0, transparent: true, opacity: .28 }), warm = std('terraswarm', { color: '#1a0c00', emissive: '#ffb45a', emissiveIntensity: 2.2 });
    const g = grp(0, 0, 0, 0);
    // windscherm langs de buitenrand (west) en de achterkant (noord)
    for (let z = -8.0; z < -1.6; z += 1.6) { const p = box(.02, .95, 1.5, glas, -18.78, .05, z + .75, g); p.castShadow = false; box(.05, 1.05, .05, alu, -18.78, 0, z, g); }
    box(.05, 1.05, .05, alu, -18.78, 0, -1.6, g); box(.06, .03, 6.45, alu, -18.78, 1.02, -4.8, g);
    for (let x = -18.7; x < -15.2; x += 1.7) { const p = box(1.6, .95, .02, glas, x + .85, .05, -8.33, g); p.castShadow = false; box(.05, 1.05, .05, alu, x, 0, -8.33, g); }
    box(.05, 1.05, .05, alu, -15.3, 0, -8.33, g); box(3.45, .03, .06, alu, -17.02, 1.02, -8.33, g);
    // buitenkleed onder de zithoek
    pic(3.0, 2.3, ctexMat(256, 196, (c, W, H) => { c.fillStyle = '#d6cab4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a8553a'; c.lineWidth = 3; for (let k = 14; k < W; k += 22) { c.beginPath(); c.moveTo(k, 10); c.lineTo(k, H - 10); c.stroke(); } c.strokeStyle = '#7a6a56'; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12); }, 0, .95), -17.0, .004, -6.5, 0, g).rotation.x = -PI / 2;
    // vuurschaal
    { const f = grp(-17.05, -4.75, 0, 0, g); cyl(.34, .2, .22, R('#3a3330', .6, .6), 0, .12, 0, 20, f); cyl(.1, .16, .12, R('#2a2523', .7, .5), 0, 0, 0, 12, f); cyl(.31, .31, .02, R('#1a1614', .9), 0, .33, 0, 20, f);
      for (const [x, z, r] of [[0, 0, .5], [.12, .06, -.4], [-.1, .08, .3], [.03, -.12, .1]]) { const l = cyl(.035, .04, .3, R('#4a3323', .9), x, .36, z, 6, f); l.rotation.z = PI / 2 + r; l.rotation.y = r * 3; }
      for (const [x, z, h] of [[0, 0, .26], [.08, .04, .18], [-.07, .05, .2], [.02, -.08, .15]]) cone(.06, h, warm, x, .4, z, 6, f).castShadow = false;
      if (ctx.plight) ctx.plight(-17.05, .8, -4.75, 5, 1.6, true); }
    // glazen en een kan op de salontafel
    for (const [x, z] of [[-16.75, -6.15], [-16.5, -6.45]]) { cyl(.028, .02, .09, glas, x, .43, z, 10, g).castShadow = false; cyl(.024, .018, .05, R('#f2c14e', .3), x, .432, z, 10, g); }
    // plantenbak met siergras langs het glas, tussen de heater en de palm
    { const b = grp(-18.45, -2.85, 0, 0, g); cbox(.34, .42, 1.05, .02, R('#3a3d42', .8), 0, 0, 0, b); box(.3, .02, 1.01, R('#3a2a1e', 1), 0, .41, 0, b);
      for (let q = 0; q < 8; q++) { const c = cone(.05 + (q % 3) * .012, .5 + (q % 4) * .09, R(q % 2 ? '#7f9a55' : '#9aa86a', .9), (q % 2 ? .06 : -.06), .43, -.42 + q * .12, 5, b); c.rotation.z = (q % 3 - 1) * .1; } }
    // lantaarns op het dek en wandlampen aan de gevel
    for (const [x, z, k] of [[-18.4, -7.9, 1], [-15.6, -7.95, .8], [-14.55, -3.85, .9], [-17.15, -1.55, .8]]) { const l = grp(x, z, .4, 0, g); cbox(.16 * k, .26 * k, .16 * k, .01, alu, 0, 0, 0, l); box(.12 * k, .18 * k, .12 * k, warm, 0, .04 * k, 0, l).castShadow = false; tor(.06 * k, .008, alu, 0, .28 * k, 0, PI, l); }
    for (const z of [-7.2, -2.4]) { cbox(.06, .2, .12, .02, alu, -14.24, .72, z, g); box(.02, .14, .08, warm, -14.28, .75, z, g).castShadow = false; }
    // plaid over de bank en een dienblad
    { const pl = cbox(.5, .03, .7, .012, R('#b98a5e', .95), -18.05, .485, -5.75, g); pl.rotation.z = .04; }
  }
  { // Lounge: karaokehoek waar de boekenkast stond, dartbaan in plaats van het lage kastje, keurek op de vloer
    const zw = R('#141518', .5), g = grp(-10.2, -8.45, 0);
    cbox(2.5, .1, .8, .02, R('#2a1d16', .7), 0, 0, 0, g);                                   // podiumpje
    const km = ctexMat(640, 360, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#3a0f5c'); gr.addColorStop(1, '#c2185b'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.fillStyle = '#ffe66d'; c.font = '700 64px Jost, sans-serif'; c.fillText('KARAOKE', W / 2, 96); c.fillStyle = '#fff'; c.font = '500 34px Jost, sans-serif'; c.fillText('vrijdag na de borrel', W / 2, 150); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(40, 228, W - 80, 84); c.fillStyle = '#fff'; c.font = '600 36px Jost, sans-serif'; c.fillText('la la la, zing maar mee', W / 2, 284); c.fillStyle = '#ffe66d'; c.fillRect(40, 306, (W - 80) * .45, 6); }, 1.1);
    cbox(1.5, .86, .05, .01, zw, 0, .78, -.2, g); pic(1.44, .8, km, 0, 1.21, -.172, 0, g); for (const s of [-1, 1]) box(.05, .72, .05, zw, s * .5, .1, -.2, g);
    for (const s of [-1, 1]) { cbox(.3, .62, .28, .02, zw, s * 1.05, .1, -.12, g); for (const [y, r] of [[.3, .1], [.54, .06]]) { const sp = cyl(r, r, .02, R('#2e3138', .3, .6), s * 1.05, y, .03, 16, g); sp.rotation.x = PI / 2; } }
    cyl(.14, .16, .02, zw, .25, .1, .2, 14, g); cyl(.012, .012, 1.05, R('#b9bdc4', .3, .8), .25, .12, .2, 6, g); { const m = cyl(.022, .018, .14, zw, .25, 1.2, .23, 8, g); m.rotation.x = .9; ico(.032, R('#8d9299', .4, .8), .25, 1.31, .3, g, 1); }
    cyl(.022, .018, .14, zw, -.4, .12, .25, 8, g).rotation.z = PI / 2; ico(.032, R('#8d9299', .4, .8), -.5, .14, .25, g, 1);
    for (const [x, c] of [[-.95, '#ff3b6b'], [.95, '#35c8ff']]) cyl(.05, .07, .1, std('kar' + c, { color: '#111', emissive: c, emissiveIntensity: 1.8 }), x, .1, .28, 10, g).castShadow = false;
    // keurek op de vloer
    const r = grp(-8.45, -8.62, 0); cbox(.6, .06, .22, .01, R('#3a2416', .7), 0, 0, 0, r); cbox(.6, .04, .1, .01, R('#3a2416', .7), 0, .78, -.05, r); for (const s of [-1, 1]) box(.03, .8, .03, R('#3a2416', .7), s * .27, .02, -.07, r);
    for (let i = 0; i < 4; i++) { rod([-.2 + i * .13, .06, .02], [-.2 + i * .13, 1.02, -.04], .009, R('#c9a06a', .5), r); rod([-.2 + i * .13, .06, .02], [-.2 + i * .13, .34, 0], .012, R('#2a1c14', .5), r); }
    // dartbaan: bord op een staander met zijpanelen, scorebord en werplijn
    const d = grp(-1.75, -1.9, -PI / 2); cbox(1.1, 1.0, .08, .01, R('#2a1d16', .7), 0, .02, -.1, d); for (const s of [-1, 1]) box(.03, 1.0, .3, R('#3a2416', .7), s * .54, .02, .0, d);
    const bm = ctexMat(256, 256, (c, W) => { c.fillStyle = '#1b1b1b'; c.fillRect(0, 0, W, W); for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 112, i * PI / 10 - PI / 20, (i + 1) * PI / 10 - PI / 20); c.fillStyle = i % 2 ? '#e8dcc0' : '#151515'; c.fill(); } for (const [r0, w] of [[112, 8], [70, 8]]) for (let i = 0; i < 20; i++) { c.beginPath(); c.arc(128, 128, r0 - w / 2, i * PI / 10 - PI / 20, (i + 1) * PI / 10 - PI / 20); c.strokeStyle = i % 2 ? '#1f8a4c' : '#c8141c'; c.lineWidth = w; c.stroke(); } c.beginPath(); c.arc(128, 128, 14, 0, 7); c.fillStyle = '#1f8a4c'; c.fill(); c.beginPath(); c.arc(128, 128, 6, 0, 7); c.fillStyle = '#c8141c'; c.fill(); }, 0, .8);
    pic(.52, .52, bm, 0, .66, -.055, 0, d); for (const [x, y] of [[.04, .7], [-.1, .6], [.12, .52]]) { rod([x, y, -.05], [x + .02, y + .03, .1], .005, R('#c9cdd2', .3, .8), d); cbox(.03, .03, .004, .002, R('#ff6b4a', .5), x + .022, y + .018, .1, d); }
    pic(.3, .4, ctexMat(180, 240, (c, W, H) => { c.fillStyle = '#16211c'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8e4d6'; c.font = '600 22px Jost, sans-serif'; c.textAlign = 'center'; c.fillText('501', W / 2, 30); c.font = '400 20px Jost, sans-serif'; [['Andy', '164'], ['Alex', '201']].forEach(([n, v], k) => { c.fillText(n, 50 + k * 80, 70); c.fillText(v, 50 + k * 80, 104); }); c.fillRect(W / 2 - 1, 48, 2, 170); }, 0, .9), -.38, .5, -.055, 0, d);
    box(.9, .012, .05, R('#ffd166', .6), 0, 0, 1.9, d);
  }

  { // Kantine anno 2026: keukenwand in donker eiken met een marmeren nis, eiland met afgerond marmeren blad, wijnwand achter glas
    const oak = R('#34271e', .6), oakD = R('#231a14', .65), brons = R('#7a5a3a', .3, .5), zw = R('#0b0c0e', .12, .45), staal = R('#8d9299', .3, .5), mar = ctx.marble, marF = R('#ece7df', .28), wit = R('#f4f1ea', .5), bord = R('#6e2a25', .5), messing = R('#c9a24a', .25, .9),
      warm = std('kwarm', { color: '#1a0c00', emissive: '#ffcf8a', emissiveIntensity: 1.15 }), glas = M.glassT || M.glass;
    // keukenwand: zelfde assen als het keukenblok (x langs de muur, fronten naar +z)
    const K = grp(9.7, -8.62, 0);
    for (const s of [-1, 1]) { box(1.2, 2.3, .68, oak, s * 2.6, 0, .02, K); box(.006, 2.2, .004, oakD, s * 2.6, .08, .361, K); box(1.2, .08, .004, zw, s * 2.6, 0, .362, K); }
    box(.54, .13, .012, zw, -2.92, .84, .362, K); box(.54, .46, .012, zw, -2.92, 1.0, .362, K); box(.54, .36, .012, zw, -2.92, 1.52, .362, K);                       // warmhoudlade, oven, combi-oven
    for (const y of [1.47, 1.89]) { box(.54, .04, .014, staal, -2.92, y, .362, K); noSh(box(.1, .016, .004, std('kdisp', { color: '#000', emissive: '#8fd0ff', emissiveIntensity: 1.2 }), -2.92, y + .012, .371, K)); }
    for (const y of [1.41, 1.83]) lay(.009, .46, staal, -2.92, y, .385, 'x', K, 8);
    rod([-2.54, .92, .385], [-2.54, 1.56, .385], .009, brons, K, 8); for (const x of [2.55, 2.65]) rod([x, .92, .385], [x, 1.66, .385], .009, brons, K, 8); box(1.2, .006, .004, oakD, 2.6, .78, .361, K);
    box(4.0, .14, .68, oak, 0, 2.16, .02, K); for (const x of [-1.3, 0, 1.3]) noSh(cyl(.045, .045, .006, warm, x, 2.153, .12, 12, K));                                  // bovenbak met spots
    box(4.0, 1.24, .03, mar, 0, .92, -.29, K); for (let i = 0; i < 67; i++) k.flute(.026, .44, marF, -1.98 + i * .06, .965, -.262, K);                              // marmeren achterwand, onderste helft geribbeld
    for (const y of [1.44, 1.82]) { cbox(4.0, .035, .19, .012, mar, 0, y, -.185, K); noSh(box(3.9, .006, .01, warm, 0, y - .007, -.1, K)); }                             // twee planken met licht eronder
    lathe('kvaasA', [[.03, 0], [.06, .05], [.07, .12], [.05, .19], [.02, .23], [.03, .27], [.001, .27]], bord, 1.25, 1.855, -.18, 12, K); lathe('kvaasB', [[.02, 0], [.045, .03], [.05, .07], [.03, .1], [.015, .12], [.02, .14], [.001, .14]], bord, 1.05, 1.855, -.17, 12, K);
    for (let q = 0; q < 3; q++) box(.03 + q * .008, .24 - q * .02, .17, R(['#e9e4d8', '#3a4a5a', '#b9683a'][q], .8), -1.6 + q * .045, 1.855, -.18, K);
    cyl(.06, .045, .09, wit, -1.2, 1.855, -.18, 10, K); for (let q = 0; q < 6; q++) ico(.035, R(q % 2 ? '#3f8a4c' : '#2f6b3a', .8), -1.2 + Math.sin(q * 1.1) * .05, 1.97 + (q % 3) * .02, -.18 + Math.cos(q * 1.1) * .04, K, 0);
    for (let q = 0; q < 4; q++) { const x = -.25 + q * .13; noSh(cyl(.04, .035, .1, glas, x, 1.475, -.17, 10, K)); cyl(.036, .036, .03, messing, x, 1.475, -.17, 10, K); }
    for (let q = 0; q < 5; q++) cyl(.1, .1, .012, wit, .75, 1.475 + q * .013, -.18, 14, K); cyl(.035, .035, .2, R('#2f4a2a', .15), 1.5, 1.475, -.18, 8, K); cyl(.012, .016, .07, R('#2f4a2a', .15), 1.5, 1.675, -.18, 6, K); cyl(.03, .03, .16, R('#c9a24a', .2), 1.62, 1.475, -.17, 8, K);
    // eiland: recht voor de nis met een meter loopruimte, het blad steekt aan de oostkant over voor twee krukken
    const I = grp(9.7, -6.85, 0), tx = .28, tl = 3.3, td = 1.0, tr = .14, ty = .89, th = .05;
    box(2.5, .07, .66, zw, 0, 0, 0, I); cbox(2.65, .82, .8, .05, oak, 0, .07, 0, I); for (const x of [-.88, -.44, 0, .44, .88]) for (const s of [-1, 1]) box(.006, .76, .004, oakD, x, .1, s * .401, I);
    box(tl - 2 * tr, th, td, mar, tx, ty, 0, I); for (const s of [-1, 1]) { box(tr, th, td - 2 * tr, mar, tx + s * (tl / 2 - tr / 2), ty, 0, I); for (const q of [-1, 1]) cyl(tr, tr, th, mar, tx + s * (tl / 2 - tr), ty, q * (td / 2 - tr), 18, I); }
    box(.62, .006, .42, zw, -.5, .94, 0, I); for (const [x, z, r] of [[-.66, -.08, .085], [-.34, -.08, .07], [-.5, .1, .1]]) tor(r, .003, R('#3a3d42', .4), x, .9475, z, PI * 2, I).rotation.x = PI / 2;   // inductieplaat
    noSh(box(.16, .002, .012, std('khob', { color: '#000', emissive: '#ff5a36', emissiveIntensity: 1 }), -.5, .9465, .18, I));
    cbox(.44, .012, .3, .004, bord, .5, .94, .06, I); for (const s of [-1, 1]) { const pg = box(.2, .014, .28, wit, .5 + s * .105, .955, .06, I); pg.rotation.z = -s * .1; }     // opengeslagen kookboek
    cyl(.05, .06, .012, messing, 1.0, .94, -.2, 14, I); rod([1.0, .95, -.2], [1.0, 1.24, -.2], .004, messing, I, 6); noSh(cyl(.008, .008, .05, warm, 1.0, 1.24, -.2, 6, I)); tor(.016, .003, messing, 1.06, .96, -.2, PI * 2, I);   // messing tafellampje
    lathe('kkom', [[.04, 0], [.1, .02], [.13, .06], [.12, .06], [.09, .028], [.001, .022]], wit, 1.45, .94, .12, 14, I); for (const [dx, dz, dy] of [[-.04, 0, 0], [.04, .03, 0], [0, -.05, 0], [.01, 0, .05]]) ico(.04, R('#f2c21b', .5), 1.45 + dx, 1.0 + dy, .12 + dz, I, 1);
    cbox(.34, .022, .22, .008, R('#8a6a46', .7), -1.14, .94, .14, I); cbox(.2, .075, .09, .03, R('#d9a05b', .8), -1.16, .962, .14, I); lay(.012, .16, staal, -1.02, .972, .2, 'z', I, 6);
    for (const z of [-.25, .25]) { const s2 = grp(2.02, z, 0, 0, I); cbox(.34, .03, .34, .012, R('#d9c7a6', .6), 0, .66, 0, s2); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rod([a * .13, .66, b * .13], [a * .17, 0, b * .17], .012, wit, s2, 6); for (const b of [-1, 1]) rod([-.155, .25, b * .155], [.155, .25, b * .155], .008, wit, s2, 6); }
    lay(.035, 2.5, wit, .15, 1.74, 0, 'x', I, 14); noSh(lay(.022, 2.44, std('klijn', { color: '#111', emissive: '#fff0d6', emissiveIntensity: 1.1 }), .15, 1.7, 0, 'x', I, 10));                                                  // lijnlamp boven het eiland
    for (const s of [-1, 1]) { lay(.037, .05, messing, .15 + s * 1.265, 1.74, 0, 'x', I, 14); noSh(rod([.15 + s * .9, 1.775, 0], [.15 + s * .9, 2.79, 0], .003, zw, I, 4)); }
    // wijnwand tegen de oostmuur: zwart stalen frame, glazen deuren, flessen liggend op rails, warm licht van achteren
    const Wn = grp(13.68, -6.8, -PI / 2), fr = R('#141518', .4, .5), flesK = ['#1f2d1a', '#3a1a12', '#22301c', '#5a4a1e'].map(c => R(c, .15)), capK = ['#c9a24a', '#7a1f2b', '#1c1d20'].map(c => R(c, .3, .5));
    box(2.66, 2.34, .03, oakD, 0, 0, -.215, Wn); noSh(box(2.6, 2.2, .012, std('winebk', { color: '#3a2412', emissive: '#ffb061', emissiveIntensity: .36 }), 0, .08, -.194, Wn));
    box(2.66, .08, .44, fr, 0, 0, 0, Wn); box(2.66, .06, .44, fr, 0, 2.28, 0, Wn); for (const x of [-1.3, -.433, .433, 1.3]) box(.045, 2.2, .44, fr, x, .08, 0, Wn);
    for (let b = 0; b < 3; b++) { const cx = -.867 + b * .867; noSh(box(.82, 2.2, .01, glas, cx, .08, .205, Wn));
      for (let r = 0; r < 11; r++) { const y = .19 + r * .187; for (const z of [-.1, .06]) rod([cx - .41, y, z], [cx + .41, y, z], .006, fr, Wn, 4);
        for (let q = 0; q < 2; q++) { const bx = cx - .2 + q * .4, n = (b * 7 + r * 3 + q) % 4, dir = (r + q) % 2 ? 1 : -1, yy = y + .045;
          lay(.038, .2, flesK[n], bx - dir * .03, yy, -.02, 'x', Wn, 10); lay(.016, .09, flesK[n], bx + dir * .115, yy, -.02, 'x', Wn, 8); lay(.018, .035, capK[(b + r + q) % 3], bx + dir * .165, yy, -.02, 'x', Wn, 8); } } }
    for (const x of [-1.27, 1.27]) noSh(box(.01, 2.1, .012, warm, x, .12, .17, Wn));
  }
}
