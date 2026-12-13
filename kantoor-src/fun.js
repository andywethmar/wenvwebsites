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
    const eye = (g, x, y, z, c) => { ico(.017, R(c, .2), x, y, z, g, 1); ico(.009, R('#0b0b0b', .2), x * 1.02, y, z + .011, g, 0); };
    // een zittend dier, kijkt naar +z: o = { s, vacht, accent, oor: 'punt' | 'hang', snuit, staart }
    const zit = (x, z, ry, o) => { const g = grp(x, z, ry), f = R(o.vacht, .95), ac = R(o.accent || o.vacht, .95), zw = R('#1a1512', .5), hang = o.oor === 'hang', sn = o.snuit || 1;
      const r = ico(.17, f, 0, .16, -.1, g, 2); r.scale.set(1.08, .9, 1.15); const br = ico(.15, f, 0, .3, .03, g, 2); br.scale.set(.95, 1.3, .9); ico(.085, ac, 0, .3, .13, g, 2).scale.set(.9, 1.3, .6);
      for (const sd of [-1, 1]) { cyl(.036, .032, .26, f, sd * .075, 0, .13, 8, g); ico(.045, ac, sd * .075, .03, .16, g, 1).scale.set(1, .6, 1.35); ico(.055, f, sd * .14, .04, .02, g, 1).scale.set(.9, .6, 1.5); }
      ico(.11, f, 0, .53, .09, g, 2); const m = ico(.062, ac, 0, .5, .17 + .02 * sn, g, 2); m.scale.set(.95, .78, 1.1 * sn); ico(.022, R(o.neus || '#1a1512', .35), 0, .515, .235 + .06 * (sn - 1) + .02 * sn, g, 1);
      for (const sd of [-1, 1]) { eye(g, sd * .048, .56, .175, o.oog || '#3a2a1c'); if (o.wenkbrauw) ico(.016, ac, sd * .05, .595, .165, g, 0);
        if (hang) { const e = ico(.07, R(o.oorK || o.vacht, .95), sd * .115, .5, .06, g, 2); e.scale.set(.32, o.oorL || 1.1, .8); e.rotation.z = sd * .18; } else { const e = cone(.042, .08, f, sd * .065, .615, .07, 4, g); e.rotation.z = -sd * .2; cone(.024, .05, R('#d9a08a', .8), sd * .065, .622, .082, 4, g).rotation.z = -sd * .2; } }
      if (o.strepen) { for (const zz of [-.22, -.14, -.06]) tor(.176 - Math.abs(zz + .1) * .25, .007, zw, 0, .17, zz, PI, g, 4, 12).scale.y = .92; for (const zz of [-.03, .04]) tor(.14, .006, zw, 0, .36, zz, PI, g, 4, 12).scale.y = 1.25; for (const zz of [.04, .08, .12]) tor(.108 - Math.abs(zz - .08) * .3, .005, zw, 0, .545, zz, PI * .6, g, 4, 8).rotation.z = PI * .2; for (const sd of [-1, 1]) for (let q = 0; q < 3; q++) rod([sd * .06, .5 - q * .008, .2], [sd * .17, .51 - q * .02, .22], .0012, R('#f2f2f2', .5), g, 3); }
      if (o.staart === 'krul') { const t = tor(.16, .022, f, -.02, .05, -.1, PI * 1.1, g); t.rotation.x = PI / 2; t.rotation.z = -.4; } else rod([0, .12, -.26], [.14, .05, -.42], .03, f, g, 6, .014);
      if (o.bal) { ico(.05, R('#b9d12e', .9), 0, .47, .25, g, 2); const l = tor(.05, .004, R('#f4f4ea', .8), 0, .47, .25, PI * 2, g, 4, 14); l.rotation.y = .6; ico(.03, R('#e58aa0', .6), .035, .435, .23, g, 1).scale.set(.7, .4, 1.2); }
      if (o.halsband) { const h = tor(.085, .012, R(o.halsband, .5), 0, .43, .05, PI * 2, g, 5, 14); h.rotation.x = PI / 2 - .3; ico(.016, M.brass, 0, .4, .125, g, 0); }
      g.scale.setScalar(o.s || 1); return g; };
    cyl(.3, .32, .07, R('#5d6b52', 1), -9.25, 0, 7.5, 18);
    zit(-9.25, 7.5, .5, { s: .62, vacht: '#7d7466', accent: '#9a8f7d', oor: 'punt', oog: '#9aa86a', neus: '#b5705e', strepen: 1, staart: 'krul' }).position.y = .07;
    zit(8.5, 7.05, .9, { s: 1.3, vacht: '#f1e6cf', accent: '#f7efde', oor: 'hang', oorK: '#e6cfa4', snuit: 1.25, neus: '#4a3830', bal: 1, halsband: '#2f463c' });
    zit(8.05, 6.25, 1.3, { s: .5, vacht: '#4a2c1d', accent: '#b9783f', oor: 'hang', oorK: '#3f2518', oorL: 1.75, snuit: 1.15, neus: '#5a3a2c', oog: '#8fb0c4', wenkbrauw: 1 });
    { // de schildpadpoes loopt met de staart omhoog langs het raam
      const g = grp(-6.9, 7.35, -1.9), zw = R('#1c1512', .95), or = R('#b06a2c', .95); const b = ico(.13, zw, 0, .2, 0, g, 2); b.scale.set(.85, .82, 1.75);
      [[.06, .27, .08, .05], [-.07, .24, -.05, .06], [.03, .28, -.14, .05], [-.05, .2, .15, .045], [.08, .2, -.1, .04]].forEach(([x, y, z, r2]) => ico(r2, or, x, y, z, g, 1).scale.set(1, .5, 1.3));
      [[-.05, .12, .06], [.05, .13, -.02], [-.05, .12, -.14], [.05, -.19, .0]].forEach(([x, z, sw]) => { rod([x, .16, z], [x, .02, z + sw], .022, zw, g, 6, .018); ico(.024, x > 0 && z > 0 ? or : zw, x, .018, z + sw + .012, g, 0).scale.set(1, .6, 1.3); });
      ico(.075, zw, 0, .3, .24, g, 2); ico(.04, or, -.03, .29, .29, g, 1).scale.set(1, 1.2, .6); ico(.014, R('#1a1512', .4), 0, .285, .315, g, 0); for (const sd of [-1, 1]) { eye(g, sd * .03, .315, .295, '#a9b56a'); cone(.03, .055, zw, sd * .045, .365, .23, 4, g).rotation.z = -sd * .2; }
      rod([0, .24, -.2], [0, .42, -.27], .022, zw, g, 6); rod([0, .42, -.27], [.01, .56, -.24], .02, zw, g, 6); rod([.01, .56, -.24], [.02, .6, -.19], .018, zw, g, 6, .012); }
  }


  { // Daans debug-eend (uit de kluiten gewassen)
    const g = grp(-7.5, 1.05, .9), y = R('#ffd23f', .35), o = R('#f08a1c', .4);
    const b = ico(.16, y, 0, .13, 0, g, 2); b.scale.set(1.15, .8, .95);
    ico(.095, y, .1, .3, 0, g, 2); cone(.035, .09, o, .2, .29, 0, 6, g).rotation.z = -PI / 2;
    const w = ico(.07, y, -.16, .19, 0, g, 1); w.scale.set(1, 1.3, .5);
    for (const z of [-.04, .04]) ico(.014, R('#111', .3), .165, .33, z, g, 0);
  }

  { // Vrijdag is pizzadag: de dozen staan nog bij Sem
    const g = grp(-4.95, 1.0, .35), kart = R('#d9c3a0', .9);
    for (let i = 0; i < 3; i++) { const d = cbox(.36, .045, .36, .006, kart, (i % 2) * .02, i * .047, 0, g); d.rotation.y = i * .22; }
    pic(.3, .3, ctexMat(256, 256, (c, W, H) => { c.fillStyle = '#d9c3a0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b3261e'; c.lineWidth = 10; c.beginPath(); c.arc(W / 2, H / 2, 96, 0, 7); c.stroke(); c.fillStyle = '#b3261e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 44px Jost, sans-serif'; c.fillText('PIZZA', W / 2, H / 2 - 16); c.font = '500 24px Jost, sans-serif'; c.fillText('vrijdag = pizzadag', W / 2, H / 2 + 30); }), .02, .145, 0, .44, g).rotation.x = -PI / 2;
  }

  { // Henk de robotstofzuiger, onderweg door het gangpad
    const g = grp(-8.6, 3.95, .7);
    cyl(.17, .17, .07, R('#23252a', .35, .2), 0, .012, 0, 24, g); cyl(.06, .06, .012, R('#3a3d44', .3, .4), 0, .082, 0, 16, g);
    ico(.012, std('henkled', { color: '#000', emissive: '#4ade80', emissiveIntensity: 3 }), .1, .088, 0, g, 0).castShadow = false;
    pic(.16, .06, label(256, 96, '#f4e06d', '#222', 'HENK', '700 60px Jost, sans-serif'), -.02, .0835, .09, 0, g).rotation.x = -PI / 2;
  }

  { // Basketbalring boven de prullenbak, met gemiste proppen eromheen
    const g = grp(-11.2, 8.78, PI);
    cbox(.46, .32, .025, .008, R('#f4f1ea', .5), 0, .66, 0, g); box(.18, .12, .004, R('#c0392b', .5), 0, .7, .015, g);
    const r = tor(.12, .012, R('#e4572e', .4, .3), 0, .68, .15, PI * 2, g); r.rotation.x = PI / 2;
    const prop = R('#f7f5ef', .95);
    for (const [x, z, s] of [[.32, .38, 1], [-.28, .55, .8], [.12, .72, .9], [-.42, .3, .7], [.5, .62, .85]]) { const p = ico(.035 * s, prop, x, .035 * s, z, g, 0); p.rotation.set(x * 9, z * 7, x + z); }
  }

  if (ctx.XMAS) { // Cadeaus onder de boom op de werkvloer
    const g = grp(-3.0, 3.78), lint = R('#f4d58d', .3, .3);
    [[.62, .2, .3, .22, '#c1121f', .3], [-.5, .45, .24, .3, '#2a9d8f', 1.1], [.1, -.68, .34, .16, '#264653', 2.0], [-.62, -.3, .2, .2, '#e9c46a', .5], [.5, -.42, .18, .26, '#8d2a4c', 1.6]].forEach(([x, z, w, h, c, ry]) => {
      const q = grp(x, z, ry, 0, g); cbox(w, h, w, .008, R(c, .45), 0, 0, 0, q); box(w + .006, h + .004, .04, lint, 0, 0, 0, q); box(.04, h + .004, w + .006, lint, 0, 0, 0, q); ico(.035, lint, 0, h + .02, 0, q, 0); });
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
