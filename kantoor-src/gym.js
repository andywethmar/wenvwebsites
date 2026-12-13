// The gym behind the game room: cardio with a view over the water, free weights, a rack, a turf lane and a smoothie bar.
// Everything is placed in gym coordinates: X runs east, Z runs south, the origin is the middle of the floor (world -2, -20.15).
// No random numbers in here, so the rest of the office keeps its exact look.
export function buildGym(k, M, ctx) {
  const { R, std, box, cbox, cyl, cone, ico, tor, pic, grp, rod, ctexMat } = k, PI = Math.PI;
  const G0 = grp(-2, -20.15, 0);
  const st = R('#17181b', .5, .5), stS = R('#30343a', .45, .5), chr = R('#c9cdd2', .22, .95), rub = R('#0e0f11', .95), pad = R('#1b1c20', .8), acc = R('#ff6b4a', .5), grey = R('#8d9299', .55), wood = R('#c9a878', .6), woodD = R('#3a2a1f', .62), white = R('#f4f1ea', .55), kb = R('#1c1d20', .58), brass = R('#c9a24a', .25, .9);
  const glass = M.glassT || M.glass, glow = (key, c, i = 1.6) => std('gym' + key, { color: '#050505', emissive: c, emissiveIntensity: i });
  const lay = (r, len, m, x, yc, z, ax, p, seg = 10) => { const o = cyl(r, r, len, m, x, yc - len / 2, z, seg, p); if (ax === 'x') o.rotation.z = PI / 2; else o.rotation.x = PI / 2; return o; }; // a cylinder lying on its side, centred on (x, yc, z)
  const noSh = o => { o.castShadow = false; return o; };
  const txt = (c, t, x, y, font, col, al = 'center') => { c.font = font; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); };

  /* ---------- surfaces ---------- */
  const floorM = ctexMat(1024, 540, (c, W, H) => { c.fillStyle = '#212327'; c.fillRect(0, 0, W, H); const px = W / 11.66; c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.5;
    for (let x = px * .83; x < W; x += px) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = px * .08; y < H; y += px) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    for (let i = 0; i < 5200; i++) { c.fillStyle = i % 23 === 0 ? 'rgba(255,107,74,.7)' : i % 5 === 0 ? 'rgba(150,156,166,.5)' : 'rgba(92,97,106,.55)'; c.fillRect((i * 197.31) % W, (i * 113.77 + (i % 7) * 31) % H, 2, 2); } }, false, .95);
  const turfM = ctexMat(1040, 240, (c, W, H) => { c.fillStyle = '#3d8a3a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.06)'; c.fillRect(i * 40, 0, 40, H); }
    c.fillStyle = 'rgba(20,60,20,.5)'; for (let i = 0; i < 2600; i++) c.fillRect((i * 173.3) % W, (i * 61.7) % H, 1.5, 3);
    c.strokeStyle = '#f4f4ef'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, H - 16); c.lineWidth = 4; for (let m = 1; m < 5; m++) { const x = m * 200 + 20; c.beginPath(); c.moveTo(x, 8); c.lineTo(x, 58); c.moveTo(x, H - 58); c.lineTo(x, H - 8); c.stroke(); }
    txt(c, 'W&V', W / 2, H / 2 + 6, '800 96px Jost, sans-serif', 'rgba(255,255,255,.92)'); txt(c, 'START', 96, H / 2 + 2, '600 30px Jost, sans-serif', 'rgba(255,255,255,.9)'); txt(c, 'FINISH', W - 104, H / 2 + 2, '600 30px Jost, sans-serif', 'rgba(255,255,255,.9)'); }, false, .98);
  const platM = ctexMat(270, 230, (c, W, H) => { c.fillStyle = '#17181b'; c.fillRect(0, 0, W, H); c.fillStyle = '#b98d5b'; c.fillRect(70, 0, 130, H); c.strokeStyle = 'rgba(70,45,20,.55)'; c.lineWidth = 1; for (let x = 70; x <= 200; x += 16.25) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    c.strokeStyle = '#ff6b4a'; c.lineWidth = 3; c.strokeRect(3, 3, W - 6, H - 6); txt(c, 'W&V', W / 2, H - 34, '800 30px Jost, sans-serif', 'rgba(23,24,27,.85)'); }, false, .8);
  const plankM = ctexMat(250, 470, (c, W, H) => { c.fillStyle = '#b89468'; c.fillRect(0, 0, W, H); for (let i = 0; i < 10; i++) { c.fillStyle = ['rgba(60,35,10,.10)', 'rgba(255,240,210,.10)', 'rgba(60,35,10,.04)'][i % 3]; c.fillRect(i * 25, 0, 25, H); c.fillStyle = 'rgba(50,30,10,.45)'; c.fillRect(i * 25, 0, 1, H); for (let q = 0; q < 4; q++) c.fillRect(i * 25, ((i * 83 + q * 131) % H), 25, 1); } }, false, .6);
  noSh(box(11.66, .012, 6.16, floorM, 0, 0, 0, G0)); noSh(box(5.2, .01, 1.2, turfM, -2.15, .012, -.1, G0)); noSh(box(2.7, .014, 2.3, platM, -1.9, .012, 1.72, G0)); noSh(box(2.5, .01, 4.7, plankM, 4.56, .012, -.72, G0));

  /* ---------- screens and signs ---------- */
  const runM = ctexMat(256, 112, (c, W, H) => { c.fillStyle = '#03131c'; c.fillRect(0, 0, W, H); txt(c, '10.4', 74, 46, '700 54px Jost, sans-serif', '#35c8ff'); txt(c, 'km/u', 74, 90, '500 18px Jost, sans-serif', '#8fb7c9'); txt(c, '18:32', 196, 34, '600 26px Jost, sans-serif', '#f4f4ef'); txt(c, 'BPM 142', 196, 68, '600 22px Jost, sans-serif', '#ff6b4a'); c.fillStyle = '#16303c'; c.fillRect(150, 90, 92, 8); c.fillStyle = '#7CFF6B'; c.fillRect(150, 90, 58, 8); }, 1.25);
  const bikeM = ctexMat(128, 72, (c, W, H) => { c.fillStyle = '#03131c'; c.fillRect(0, 0, W, H); txt(c, '92', 40, 30, '700 34px Jost, sans-serif', '#7CFF6B'); txt(c, 'rpm', 40, 58, '500 14px Jost, sans-serif', '#8fb7c9'); txt(c, '214 W', 94, 36, '600 18px Jost, sans-serif', '#f4f4ef'); }, 1.25);
  const logoM = ctexMat(256, 64, (c, W, H) => { c.fillStyle = '#17181b'; c.fillRect(0, 0, W, H); txt(c, 'W&V GYM', W / 2, H / 2 + 2, '800 40px Jost, sans-serif', '#f4f4ef'); c.fillStyle = '#ff6b4a'; c.fillRect(16, H - 9, W - 32, 3); }, false, .5);
  const signM = ctexMat(200, 600, (c, W, H) => { c.fillStyle = '#111214'; c.fillRect(0, 0, W, H); c.fillStyle = '#ff6b4a'; c.fillRect(24, 40, W - 48, 6); txt(c, 'W&V', W / 2, 130, '800 78px Jost, sans-serif', '#ffffff'); txt(c, 'GYM', W / 2, 215, '300 62px Jost, sans-serif', '#ffffff');
    c.fillStyle = '#ff6b4a'; c.fillRect(24, 270, W - 48, 3); ['sterk', 'fit', 'fris'].forEach((t, i) => txt(c, t, W / 2, 330 + i * 54, '500 36px Jost, sans-serif', '#c9cdd2')); txt(c, 'smoothiebar', W / 2, 532, '600 26px Jost, sans-serif', '#b6e36b'); }, .85);
  const menuM = ctexMat(360, 440, (c, W, H) => { c.fillStyle = '#16211c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b6e36b'; c.lineWidth = 2; c.strokeRect(10, 10, W - 20, H - 20); txt(c, 'SMOOTHIES', W / 2, 52, '800 40px Jost, sans-serif', '#b6e36b'); txt(c, '& shakes', W / 2, 92, '400 24px Jost, sans-serif', '#e8e4d6');
    [['Green boost', 'spinazie · appel · gember'], ['Berry blast', 'bosvruchten · banaan'], ['Mango zen', 'mango · kokos · limoen'], ['Proteïne shake', 'na het trainen'], ['Gemberhot', 'kort en pittig']].forEach(([a, b], i) => { txt(c, a, 28, 150 + i * 58, '600 26px Jost, sans-serif', '#f1f1e8', 'left'); txt(c, b, 28, 176 + i * 58, '400 16px Jost, sans-serif', '#9fb5a8', 'left'); }); }, .3);
  const neonM = ctexMat(560, 112, (c, W, H) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.shadowColor = '#7CFF6B'; c.shadowBlur = 20; txt(c, 'fresh & fit', W / 2, H / 2 + 2, '600 78px Jost, sans-serif', '#d6ffc4'); c.shadowBlur = 0; }, 1.5);

  /* ---------- light ---------- */
  const tubeM = glow('tube', '#fff3dc', 1.4);
  for (const [x, z] of [[-4.2, -1.3], [-4.2, 1.5], [-.9, -1.3], [-.9, 1.5], [2.7, .1]]) { noSh(lay(.022, 1.7, tubeM, x, 2.5, z, 'x', G0, 8)); noSh(lay(.03, 1.74, st, x, 2.545, z, 'x', G0, 8)); for (const s of [-1, 1]) noSh(rod([x + s * .7, 2.57, z], [x + s * .7, 2.79, z], .003, st, G0, 4)); }
  if (ctx.plight) { ctx.plight(-5.3, 2.4, -20.15, 9, 1); ctx.plight(.9, 2.4, -20.15, 9, 1); }

  /* ---------- cardio along the north glass: the runner looks out over the water ---------- */
  const treadmill = X => { const t = grp(X, -1.9, PI, 0, G0);
    cbox(.78, .13, 1.78, .03, st, 0, .03, 0, t); for (const s of [-1, 1]) for (const z of [-.8, .8]) cyl(.035, .035, .03, rub, s * .33, 0, z, 8, t);
    box(.52, .012, 1.42, rub, 0, .16, -.14, t); for (const s of [-1, 1]) box(.1, .02, 1.46, grey, s * .32, .16, -.14, t);
    cbox(.78, .2, .4, .06, stS, 0, .12, .68, t); box(.5, .004, .02, acc, 0, .322, .6, t);                                                      // motor cover with an accent line
    for (const s of [-1, 1]) { rod([s * .35, .2, .62], [s * .35, 1.12, .86], .028, chr, t, 8); rod([s * .37, 1.0, .83], [s * .37, .94, .12], .022, st, t, 8); ico(.028, st, s * .37, .94, .12, t, 0); }
    const c = cbox(.82, .3, .07, .025, st, 0, 1.06, .88, t); c.rotation.x = .42; const p = noSh(pic(.46, .2, runM, 0, 1.226, .843, PI, t)); p.rotation.x = .42;   // console, tilted towards the runner
    rod([-.3, 1.02, .8], [.3, 1.02, .8], .02, st, t, 8); cyl(.034, .03, .16, R('#2f7fd0', .3), .31, 1.14, .9, 8, t); };
  [-4.7, -3.7, -2.7].forEach(treadmill); // a step closer together: the door to the changing room is in the corner beside them
  const bike = X => { const b = grp(X, -2.15, PI, 0, G0), wheel = (r, w, m) => lay(r, w, m, 0, .34, .3, 'x', b, 22);
    for (const z of [-.42, .46]) { cbox(.56, .05, .09, .02, st, 0, 0, z, b); for (const s of [-1, 1]) cyl(.03, .03, .02, rub, s * .25, 0, z, 6, b); } cbox(.07, .06, .92, .02, st, 0, .04, .02, b);
    wheel(.235, .045, acc); wheel(.2, .06, stS); wheel(.05, .1, chr);
    rod([0, .34, .3], [0, .62, -.02], .03, st, b, 8); rod([0, .06, -.3], [0, .98, -.24], .028, st, b, 8); rod([0, .62, -.02], [0, .66, -.26], .026, st, b, 8); rod([0, .5, .12], [0, 1.08, .4], .028, st, b, 8);
    cbox(.2, .05, .27, .025, pad, 0, .98, -.25, b);                                                                                              // saddle
    rod([-.21, 1.08, .4], [.21, 1.08, .4], .016, st, b, 8); for (const s of [-1, 1]) rod([s * .21, 1.08, .4], [s * .21, 1.1, .52], .014, st, b, 8);
    const c = cbox(.16, .1, .03, .012, st, 0, 1.12, .44, b); c.rotation.x = .5; const p = noSh(pic(.13, .075, bikeM, 0, 1.179, .423, PI, b)); p.rotation.x = .5;
    lay(.05, .05, chr, 0, .32, 0, 'x', b, 10); for (const s of [-1, 1]) { rod([s * .03, .32, 0], [s * .1, .32 + s * .15, s * .09], .012, chr, b, 6); cbox(.1, .02, .06, .008, rub, s * .15, .31 + s * .15, s * .09, b); }   // crank and pedals
    cyl(.03, .028, .17, R('#2f7fd0', .3), 0, .58, .14, 8, b); };
  [.35, 1.2].forEach(bike);
  { const r = grp(2.15, -1.85, PI, 0, G0); cbox(.09, .06, 2.0, .02, chr, 0, .3, -.1, r);                                                         // rowing machine
    for (const z of [-1.0, .7]) { cbox(.5, .05, .08, .02, st, 0, 0, z, r); rod([0, .05, z], [0, .3, z], .03, st, r, 8); }
    lay(.27, .13, stS, 0, .42, .78, 'x', r, 22); lay(.2, .15, acc, 0, .42, .78, 'x', r, 16); cbox(.3, .06, .26, .02, pad, 0, .37, -.45, r);
    for (const s of [-1, 1]) { const f = cbox(.11, .02, .28, .008, st, s * .15, .34, .28, r); f.rotation.x = -.7; }
    rod([-.2, .52, .32], [.2, .52, .32], .014, st, r, 8); rod([0, .52, .32], [0, .46, .62], .004, rub, r, 4); rod([0, .6, .82], [0, .98, .62], .02, st, r, 8); const c = cbox(.2, .14, .03, .012, st, 0, .96, .6, r); c.rotation.x = .35; }
  { const w = grp(-1.9, -2.74, 0, 0, G0); cbox(.7, 1.0, .36, .02, wood, 0, 0, 0, w); cbox(.72, .03, .38, .01, st, 0, 1.0, 0, w);                 // water and towels between the treadmills and the jetty door
    cbox(.3, .46, .28, .03, white, -.16, 1.03, 0, w); cyl(.1, .1, .28, R('#bfe3f5', .15), -.16, 1.49, 0, 12, w); box(.1, .06, .02, st, -.16, 1.16, .15, w);
    for (let q = 0; q < 6; q++) lay(.05, .22, R(q % 3 ? '#f4f1ea' : '#ff6b4a', .9), .1 + (q % 2) * .11, 1.08 + Math.floor(q / 2) * .095 + (q % 2 ? 0 : .002), .02, 'z', w, 10); for (const y of [.3, .6]) box(.66, .012, .02, st, 0, y, .181, w); }

  /* ---------- free weights: mirrors on the west wall, dumbbells along the south wall, two benches ---------- */
  for (const z of [-.3, .95, 2.2]) { box(.05, 2.05, 1.24, st, -5.8, .08, z, G0); noSh(box(.02, 1.95, 1.18, M.mirror, -5.765, .13, z, G0)); }
  { const r = grp(-5.48, 1.85, PI / 2, 0, G0); for (const s of [-1, 1]) box(.04, .66, .34, st, s * .62, 0, 0, r);                                // kettlebells, heavy below
    [[.12, 4, .105], [.5, 5, .078]].forEach(([y, n, k0]) => { box(1.24, .03, .34, st, 0, y, 0, r); for (let q = 0; q < n; q++) { const kk = k0 + (n - 1 - q) * .011, x = -.48 + q * (.96 / (n - 1));
      ico(kk, kb, x, y + .03 + kk * .94, 0, r, 1); tor(kk * .6, kk * .2, kb, x, y + .03 + kk * 1.84, 0, PI, r); lay(kk * .5, .014, R(['#ff6b4a', '#ffbe0b', '#1fb5a4', '#7b61ff', '#e9e4d8'][q], .5), x, y + .03 + kk * .94, kk * .93, 'z', r, 10); } }); }
  { const r = grp(-4.35, 2.76, PI, 0, G0); for (const s of [-1, 1]) { box(.05, 1.0, .46, st, s * 1.1, 0, 0, r); box(.09, .03, .56, st, s * 1.1, 0, 0, r); }   // dumbbell rack, three tiers
    [[.2, .1, 5], [.5, 0, 6], [.8, -.1, 7]].forEach(([y, z, n], t) => { box(2.2, .03, .26, stS, 0, y, z, r); box(2.2, .05, .02, st, 0, y + .02, z + .13, r);
      for (let q = 0; q < n; q++) { const kk = .082 - t * .014 - Math.floor(q / 2) * .004, x = -.95 + q * (1.9 / (n - 1)); lay(.013, .15, chr, x, y + .03 + kk, z, 'z', r, 8); for (const d of [-1, 1]) lay(kk, .065, kb, x, y + .03 + kk, z + d * .095, 'z', r, 6); } }); }
  const bench = (X, Z, inc) => { const b = grp(X, Z, 0, 0, G0); rod([0, .05, -.5], [0, .05, .5], .025, st, b, 6); for (const z of [-.5, .5]) cbox(.42, .04, .06, .015, st, 0, 0, z, b); rod([0, .05, -.3], [0, .4, -.3], .022, st, b, 6); rod([0, .05, .35], [0, .4, .3], .022, st, b, 6);
    cbox(.3, .07, .42, .025, pad, 0, .42, .38, b); const back = cbox(.3, .07, .82, .025, pad, 0, .42, -.26, b); if (inc) { back.rotation.x = inc; back.position.y += Math.sin(inc) * .4; back.position.z += .04; rod([0, .4, -.3], [0, .42 + Math.sin(inc) * .5, -.42], .018, st, b, 6); }
    box(.302, .012, .02, acc, 0, .456, .165, b); for (const s of [-1, 1]) lay(.035, .03, rub, s * .17, .035, -.5, 'x', b, 8); };
  bench(-4.9, 1.35, .55); bench(-3.75, 1.35, 0);

  /* ---------- power rack on a lifting platform, cable station next to it ---------- */
  { const r = grp(-1.9, 2.2, PI, 0, G0), H = 2.25, w = .6, plate = (rad, th, c, x, y, z) => lay(rad, th, R(c, .55), x, y, z, 'x', r, 22);
    for (const s of [-1, 1]) for (const z of [-.6, .6]) { box(.075, H, .075, st, s * w, 0, z, r); box(.2, .012, .2, st, s * w, 0, z, r); }
    for (const s of [-1, 1]) { box(.075, .075, 1.275, st, s * w, H - .075, 0, r); box(.06, .06, 1.2, st, s * w, .12, 0, r); } for (const z of [-.6, .6]) box(1.275, .075, .075, st, 0, H - .075, z, r);
    rod([-w, H - .17, .66], [w, H - .17, .66], .017, chr, r, 8); noSh(pic(.5, .125, logoM, 0, H - .0375, .64, 0, r)); noSh(pic(.5, .125, logoM, 0, H - .0375, -.64, PI, r));   // pull-up bar, name on both sides
    for (const s of [-1, 1]) { cbox(.09, .07, .13, .01, acc, s * w, 1.43, .69, r); box(.07, .03, .52, st, s * w, .78, .88, r); box(.075, .004, .075, acc, s * w, H + .001, .6, r); }   // hooks, spotter arms
    lay(.014, 2.2, chr, 0, 1.515, .72, 'x', r, 8); for (const s of [-1, 1]) { lay(.026, .42, chr, s * .9, 1.515, .72, 'x', r, 10); plate(.225, .045, '#c1121f', s * .775, 1.515, .72); plate(.225, .045, '#1d5fa8', s * .825, 1.515, .72); plate(.2, .035, '#f2b705', s * .87, 1.515, .72); plate(.15, .03, '#1c1d20', s * .905, 1.515, .72); lay(.036, .04, chr, s * .945, 1.515, .72, 'x', r, 10); }
    for (const s of [-1, 1]) [[.45, [[.225, '#1d5fa8'], [.2, '#f2b705'], [.15, '#2fa84f']]], [.98, [[.2, '#f2b705'], [.15, '#2fa84f'], [.12, '#e9e4d8']]]].forEach(([y, ps]) => { lay(.014, .24, chr, s * (w + .13), y, -.6, 'x', r, 8); ps.forEach(([rad, c], i) => plate(rad, .04, c, s * (w + .08 + i * .046), y, -.6)); }); }
  { const c = grp(0, 2.74, PI, 0, G0), H = 2.2; box(1.29, .09, .09, st, 0, H - .09, 0, c); box(1.29, .06, .3, st, 0, 0, 0, c);
    for (const s of [-1, 1]) { const hy = s > 0 ? 1.05 : 1.6; box(.09, H, .09, st, s * .6, 0, 0, c); cbox(.34, 1.5, .2, .02, stS, s * .6, .14, -.15, c); for (let q = 0; q < 12; q++) box(.26, .006, .16, st, s * .6, .3 + q * .09, -.035, c); box(.03, .04, .04, acc, s * .6 + .06, .78, .05, c);
      cbox(.12, .1, .14, .02, acc, s * .6, hy - .05, .1, c); lay(.05, .03, chr, s * .6, hy, .2, 'x', c, 12); rod([s * .6, hy - .02, .22], [s * .5, hy - .42, .34], .004, rub, c, 4); const h = tor(.045, .008, st, s * .5, hy - .47, .34, PI * 2, c); h.rotation.y = PI / 2; }
    rod([-.42, H - .2, .12], [.42, H - .2, .12], .016, chr, c, 8); for (const s of [-1, 1]) rod([s * .42, H - .09, .04], [s * .42, H - .2, .12], .014, st, c, 6); noSh(pic(.5, .125, logoM, 0, H - .045, -.047, PI, c)); }

  /* ---------- turf lane: sled, slam balls, plyo boxes ---------- */
  { const s = grp(-.6, -.1, PI / 2, 0, G0); for (const d of [-1, 1]) { cbox(.07, .04, .9, .015, st, d * .28, .022, 0, s); rod([d * .28, .06, .38], [d * .28, .98, .3], .022, st, s, 8); } cbox(.6, .04, .5, .015, st, 0, .06, -.1, s); rod([0, .1, -.1], [0, .52, -.1], .024, chr, s, 8); for (let q = 0; q < 3; q++) cyl(.2, .2, .04, R(q ? '#1c1d20' : '#c1121f', .55), 0, .1 + q * .045, -.1, 22, s); }
  for (const [r, c, x, z] of [[.14, '#1c1d20', -4.55, .28], [.12, '#ff6b4a', -4.6, 0], [.1, '#1fb5a4', -4.34, .43]]) { ico(r, R(c, .8), x, .022 + r, z, G0, 2); }
  { const p = grp(.62, .26, .06, 0, G0); cbox(.75, .5, .6, .015, wood, 0, .012, 0, p); const m = cbox(.6, .4, .5, .015, wood, 0, .512, 0, p); m.rotation.y = .25; cbox(.45, .3, .4, .015, wood, .02, .012, -.62, p).rotation.y = -.12; const lab = t => ctexMat(96, 44, (c, W, H) => { c.fillStyle = '#c9a878'; c.fillRect(0, 0, W, H); txt(c, t + ' cm', W / 2, H / 2 + 1, '700 26px Jost, sans-serif', '#3a2a1f'); }, false, .6); noSh(pic(.3, .14, lab('60'), 0, .27, .302, 0, p)); noSh(pic(.3, .14, lab('50'), .063, .72, .246, .25, p)); }

  /* ---------- stretch corner and the heavy bag ---------- */
  cbox(.62, .012, 1.7, .004, R('#7b61ff', .9), 2.3, .012, 1.3, G0); cbox(.62, .012, 1.7, .004, R('#1fb5a4', .9), 3.0, .012, 1.3, G0); ico(.3, R('#ff6b4a', .5), 2.25, .325, .72, G0, 2);
  lay(.075, .42, R('#35a7e0', .9), 3.0, .1, .62, 'x', G0, 12); lay(.07, .6, R('#ffbe0b', .9), 3.02, .095, 1.95, 'x', G0, 12); for (const [x, z, a] of [[2.82, .95, .2], [3.14, 1.0, -.3]]) cbox(.22, .1, .14, .01, R('#b08a5e', .9), x, .024, z, G0).rotation.y = a;
  { const b = grp(4.75, 2.5, 0, 0, G0); cbox(.9, .05, 1.0, .02, st, 0, 0, 0, b); for (const z of [-.36, .36]) cyl(.2, .2, .04, kb, .22, .05, z, 20, b);
    box(.08, 2.1, .08, st, .3, .05, 0, b); box(1.0, .07, .07, st, -.17, 2.08, 0, b); rod([.3, 1.25, 0], [-.25, 2.1, 0], .02, st, b, 6); rod([-.6, 2.08, 0], [-.6, 1.86, 0], .006, chr, b, 4);
    cyl(.18, .16, .95, R('#8f1622', .6), -.6, .9, 0, 16, b); for (const y of [.98, 1.76]) cyl(.184, .184, .03, kb, -.6, y, 0, 16, b); for (const s of [-1, 1]) cbox(.1, .16, .12, .04, R('#c1121f', .5), .3, 1.05, s * .1, b); }   // a pair of gloves on the post

  /* ---------- smoothie bar at the east end ---------- */
  const led = glow('bar', '#ffd9a0', 1.5), top = ctx.marble || white;
  { const b = grp(4.25, -.8, -PI / 2, 0, G0);                                                                                                    // the counter: guests sit on the west side
    cbox(2.8, .98, .5, .012, woodD, 0, .04, 0, b); box(2.7, .04, .44, st, 0, 0, -.02, b); for (let i = 0; i < 46; i++) box(.03, .9, .02, wood, -1.36 + i * .0604, .08, .255, b);
    cbox(2.96, .05, .66, .015, top, 0, 1.02, .04, b); noSh(box(2.7, .012, .012, led, 0, .05, .262, b));
    for (const [x, c] of [[-1.05, '#7cb342'], [-.78, '#e0457b']]) { cyl(.075, .085, .13, st, x, 1.07, -.08, 12, b); noSh(cyl(.065, .05, .27, glass, x, 1.2, -.08, 12, b)); cyl(.056, .045, .18, R(c, .4), x, 1.205, -.08, 12, b); cyl(.068, .068, .03, st, x, 1.47, -.08, 12, b); }
    for (const [x, c] of [[-.35, '#7cb342'], [-.18, '#f4a259'], [-.01, '#e0457b'], [.16, '#f2d21b']]) { noSh(cyl(.038, .03, .15, glass, x, 1.07, .14, 10, b)); cyl(.033, .027, .12, R(c, .4), x, 1.075, .14, 10, b); rod([x + .01, 1.1, .14], [x + .035, 1.3, .16], .004, white, b, 4); }
    cyl(.17, .1, .08, woodD, .62, 1.07, 0, 14, b); [['#f08a1c', -.07, 0], ['#f08a1c', .05, .05], ['#e63946', 0, -.07], ['#7cb342', .08, -.05], ['#f2c21b', -.03, .08], ['#f08a1c', 0, 0]].forEach(([c, dx, dz], i) => ico(.052, R(c, .5), .62 + dx, 1.175 + (i === 5 ? .07 : 0), dz, b, 1));
    cyl(.07, .06, .16, R('#c98a2b', .8), 1.0, 1.07, -.05, 8, b); for (let q = 0; q < 6; q++) { const l = cone(.025, .16, R('#3f8a4c', .8), 1.0 + Math.sin(q) * .02, 1.22, -.05 + Math.cos(q) * .02, 4, b); l.rotation.z = Math.sin(q) * .5; l.rotation.x = Math.cos(q) * .5; }   // a pineapple
    for (let q = 0; q < 3; q++) lay(.017, .2, R('#f2d21b', .6), 1.25, 1.09, .06 + q * .04, 'x', b, 6).rotation.y = .3;
    const tb = cbox(.2, .14, .012, .005, st, -1.28, 1.1, .14, b); tb.rotation.x = -.5;
    for (const x of [-1.0, 0, 1.0]) { const s2 = grp(x, .65, 0, 0, b); cyl(.17, .17, .045, wood, 0, .73, 0, 16, s2); for (const [a, c2] of [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]]) rod([a, .73, c2], [a * 1.45, 0, c2 * 1.45], .012, st, s2, 6); tor(.14, .007, st, 0, .3, 0, PI * 2, s2).rotation.x = PI / 2; }
    for (const x of [-.9, 0, .9]) { noSh(rod([x, 2.79, 0], [x, 1.98, 0], .003, st, b, 4)); cyl(.03, .11, .16, brass, x, 1.82, 0, 14, b); noSh(cyl(.035, .035, .015, led, x, 1.815, 0, 10, b)); } }
  { const u = grp(5.55, -1.0, -PI / 2, 0, G0);                                                                                                   // back bar against the east wall: worktop, shelves, menu
    cbox(3.2, .9, .5, .012, woodD, 0, .04, 0, u); box(3.1, .04, .44, st, 0, 0, -.02, u); cbox(3.24, .04, .54, .012, top, 0, .94, 0, u); for (let i = 1; i < 6; i++) box(.005, .84, .004, st, -1.6 + i * .533, .07, .252, u);
    box(3.2, 1.24, .03, woodD, 0, .98, -.235, u); for (const x of [-1.58, .58, 1.58]) box(.04, 1.24, .3, woodD, x, .98, -.1, u); box(3.2, .05, .3, woodD, 0, 2.2, -.1, u);
    for (const y of [1.4, 1.8]) { box(2.12, .025, .26, wood, -.5, y, -.09, u); noSh(box(2.0, .008, .012, led, -.5, y - .01, .03, u)); }
    for (let q = 0; q < 5; q++) { cyl(.065, .065, .17, kb, -1.4 + q * .16, 1.825, -.1, 12, u); cyl(.067, .067, .03, R(['#ff6b4a', '#1fb5a4', '#ffbe0b', '#7b61ff', '#ff6b4a'][q], .5), -1.4 + q * .16, 1.995, -.1, 12, u); }
    for (let q = 0; q < 4; q++) { const x = -.45 + q * .15; noSh(cyl(.055, .055, .16, glass, x, 1.825, -.1, 10, u)); cyl(.048, .048, .1, R(['#d9b98a', '#8a5a3c', '#e9d9b8', '#6b8f3a'][q], .8), x, 1.83, -.1, 10, u); cyl(.057, .057, .02, R('#b08a5e', .7), x, 1.985, -.1, 10, u); }
    for (let q = 0; q < 6; q++) { const x = -1.42 + q * .115; cyl(.035, .03, .17, R(['#f4f1ea', '#ff6b4a', '#1c1d20', '#1fb5a4', '#f4f1ea', '#7b61ff'][q], .45), x, 1.425, -.1, 8, u); cyl(.03, .034, .035, kb, x, 1.595, -.1, 8, u); }
    for (let q = 0; q < 5; q++) cyl(.05, .04, .075, white, -.55 + (q % 3) * .12, 1.425 + (q > 2 ? .075 : 0), -.1, 10, u);
    cyl(.07, .055, .1, white, .22, 1.425, -.1, 10, u); for (let q = 0; q < 7; q++) { const l = cone(.02, .2, R(q % 2 ? '#3f8a4c' : '#2f6b3a', .8), .22 + Math.sin(q * .9) * .03, 1.52, -.1 + Math.cos(q * .9) * .03, 4, u); l.rotation.z = Math.sin(q * .9) * .45; l.rotation.x = Math.cos(q * .9) * .45; }
    noSh(pic(1.6, .32, neonM, -.5, 2.47, -.1, 0, u)); for (const s of [-1, 1]) box(.02, .08, .02, st, -.5 + s * .7, 2.25, -.1, u);
    box(.96, 1.18, .02, st, 1.08, .99, -.215, u); noSh(pic(.9, 1.1, menuM, 1.08, 1.58, -.203, 0, u));
    cyl(.1, .12, .2, chr, -1.25, .98, 0, 14, u); cone(.07, .09, chr, -1.25, 1.18, 0, 10, u); rod([-1.15, 1.1, 0], [-1.0, 1.32, .02], .01, st, u, 6);                       // citrus press
    cbox(.42, .16, .28, .01, wood, -.62, .98, 0, u); [[-.12, -.06], [0, -.06], [.12, -.06], [-.06, .06], [.06, .06], [0, 0]].forEach(([dx, dz], i) => ico(.055, R('#f08a1c', .5), -.62 + dx, 1.16 + (i === 5 ? .07 : 0), dz, u, 1));   // a crate of oranges
    box(.4, .012, .3, R('#17181b', .3, .5), .1, .975, 0, u); rod([.1, .98, -.14], [.1, 1.22, -.14], .012, st, u, 6); rod([.1, 1.22, -.14], [.1, 1.2, -.02], .011, st, u, 6);        // rinse sink with a black tap
    for (let q = 0; q < 6; q++) cyl(.045, .038, .1, white, .72 + (q % 2) * .11, .98 + Math.floor(q / 2) * .03, .02 - (q % 2) * .06, 10, u);
    cbox(.3, .02, .2, .006, wood, 1.2, .98, .05, u); for (const [dx, c] of [[-.07, '#7cb342'], [.06, '#e63946']]) { const h = ico(.05, R(c, .5), 1.2 + dx, 1.0, .05, u, 1); h.scale.y = .5; } }
  { const f = grp(5.48, 1.15, -PI / 2, 0, G0), fm = std('gymfridge', { color: '#dfe9f2', emissive: '#cfe8ff', emissiveIntensity: .7 });               // drinks fridge with a glass door
    cbox(.7, 1.9, .52, .02, st, 0, 0, -.04, f); noSh(box(.6, 1.66, .008, fm, 0, .14, .226, f)); for (const s of [-1, 1]) box(.04, 1.78, .1, st, s * .33, .08, .265, f); for (const y of [.04, 1.82]) box(.7, .08, .1, st, 0, y, .265, f);
    for (let r = 0; r < 4; r++) { box(.6, .012, .07, grey, 0, .16 + r * .4, .262, f); for (let q = 0; q < 6; q++) { const c = ['#7cb342', '#f4a259', '#e0457b', '#35a7e0', '#f4f1ea', '#f2d21b'][(q + r) % 6]; cyl(.034, .034, .2, R(c, .35), -.25 + q * .1, .172 + r * .4, .263, 8, f); cyl(.016, .02, .05, white, -.25 + q * .1, .372 + r * .4, .263, 6, f); } }
    noSh(box(.62, 1.7, .01, glass, 0, .12, .308, f)); box(.02, .5, .03, chr, .25, .8, .328, f); }

  /* ---------- green, and the name by the door ---------- */
  for (const x of [3.0, 3.75]) { const p = grp(x, -2.74, 0, 0, G0); cyl(.22, .17, .42, R('#2b2f33', .7), 0, 0, 0, 14, p); cyl(.2, .2, .02, R('#3a2a1e', 1), 0, .41, 0, 12, p); for (let q = 0; q < 9; q++) { const a = q * .7, c = cone(.055, .75 + (q % 3) * .2, R(q % 2 ? '#2f6b3a' : '#3f8a4c', .8), Math.sin(a) * .08, .42, Math.cos(a) * .08, 4, p); c.rotation.z = Math.sin(a) * .22; c.rotation.x = Math.cos(a) * .22; } }
  { const t = grp(2.38, 2.86, 0, 0, G0); cbox(.56, 1.72, .09, .02, st, 0, 0, 0, t); cbox(.7, .04, .3, .01, st, 0, 0, 0, t); noSh(pic(.5, 1.5, signM, 0, .92, .047, 0, t)); noSh(pic(.5, 1.5, signM, 0, .92, -.047, PI, t)); }
}
