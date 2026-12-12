// Kleine, grappige details op de werkvloer. Gebruikt geen rnd(), zodat de rest van het kantoor er niet door verschuift.
export function buildFun(k, M, ctx) {
  const { R, std, box, cbox, cyl, cone, ico, tor, pic, grp, rod, ctexMat } = k, PI = Math.PI;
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

  { // De kantoorkat slaapt op een kussen bij de kopieermachine
    const g = grp(-9.25, 7.5, .6), fur = R('#d98a3d', .95), dark = R('#b96d28', .95);
    cyl(.3, .32, .07, R('#5d6b52', 1), 0, 0, 0, 18, g);
    const b = ico(.17, fur, 0, .15, 0, g, 2); b.scale.set(1.25, .62, .95);
    const h = ico(.085, fur, .2, .15, .08, g, 2); h.scale.set(1, .85, 1);
    cone(.03, .06, dark, .17, .235, .1, 4, g); cone(.03, .06, dark, .23, .235, .05, 4, g);
    const t = tor(.15, .022, dark, -.05, .09, .04, PI * 1.15, g); t.rotation.x = PI / 2; t.rotation.z = 2.4;
    for (const [x, z] of [[.18, .15], [.05, .2]]) { const p = ico(.03, fur, x, .09, z, g, 1); p.scale.set(1.3, .7, 1); }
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
  { // Robin, de AI-stagiair: staat bij de receptie met een dienblad koffie
    const g = grp(4.05, 6.4, -.5), sh = std('botshell', { physical: true, color: '#f1f2f4', roughness: .28, metalness: .1, clearcoat: .6 }), jt = R('#2b2e34', .45, .5), glow = std('botglow', { color: '#001018', emissive: '#35c8ff', emissiveIntensity: 2.4 });
    for (const s of [-1, 1]) { // benen
      cbox(.15, .05, .26, .02, jt, s * .1, 0, .03, g); cyl(.045, .05, .34, sh, s * .1, .06, 0, 12, g); ico(.055, jt, s * .1, .43, 0, g, 1); cyl(.06, .05, .36, sh, s * .1, .46, 0, 12, g); }
    cbox(.3, .14, .18, .05, jt, 0, .8, 0, g);                                   // heup
    const t = cbox(.4, .46, .24, .09, sh, 0, .93, 0, g); t.scale.set(1, 1, 1);  // romp
    cbox(.18, .1, .012, .02, R('#14161a', .3), 0, 1.2, .122, g);
    pic(.16, .08, label(256, 128, '#14161a', '#35c8ff', 'W&V', '700 84px Jost, sans-serif', .9), 0, 1.24, .13, 0, g);
    cyl(.05, .06, .07, jt, 0, 1.39, 0, 12, g);                                  // nek
    const h = cbox(.3, .25, .26, .1, sh, 0, 1.45, 0, g);                        // hoofd met donker vizier
    cbox(.24, .13, .02, .05, R('#0b0d10', .15, .4), 0, 1.51, .125, g);
    for (const s of [-1, 1]) ico(.022, glow, s * .055, 1.585, .136, g, 1).castShadow = false;
    const sm = tor(.045, .007, glow, 0, 1.56, .136, PI, g); sm.rotation.z = PI; sm.castShadow = false;
    for (const s of [-1, 1]) cyl(.03, .03, .03, jt, s * .16, 1.56, 0, 10, g).rotation.z = PI / 2;
    cyl(.006, .006, .12, jt, .08, 1.7, 0, 6, g); ico(.02, std('botant', { color: '#200', emissive: '#ff4d4d', emissiveIntensity: 2.2 }), .08, 1.83, 0, g, 1).castShadow = false;
    for (const s of [-1, 1]) { // armen: bovenarm omlaag, onderarm naar voren onder het dienblad
      ico(.065, jt, s * .25, 1.3, 0, g, 1); rod([s * .26, 1.3, 0], [s * .27, 1.04, .02], .042, sh, g); ico(.045, jt, s * .27, 1.03, .02, g, 1); rod([s * .27, 1.03, .02], [s * .2, 1.06, .3], .036, sh, g); ico(.04, jt, s * .2, 1.06, .31, g, 1); }
    cbox(.5, .02, .3, .01, R('#8a6a46', .5), 0, 1.1, .36, g);                     // dienblad
    for (const [x, z] of [[-.13, .34], [.02, .4], [.15, .33]]) { cyl(.034, .028, .075, R('#f7f5ef', .4), x, 1.12, z, 12, g); cyl(.028, .028, .004, R('#3b2416', .3), x, 1.193, z, 12, g); }
    const st = grp(.5, .25, .3, 0, g); cyl(.012, .012, .9, jt, 0, 0, 0, 6, st); cbox(.4, .2, .02, .008, R('#14161a', .5), 0, .88, 0, st);
    pic(.38, .18, ctexMat(512, 240, (c, W, H) => { c.fillStyle = '#14161a'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#35c8ff'; c.font = '700 64px Jost, sans-serif'; c.fillText('ROBIN', W / 2, 84); c.fillStyle = '#f1f2f4'; c.font = '500 34px Jost, sans-serif'; c.fillText('AI-stagiair · haalt koffie', W / 2, 162); }, .8), 0, .98, .012, 0, st);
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
    pop(-17.6, 10.55, .5, 1, '#ff6b4a', true); pop(-16.4, 10.8, .2, .72, '#7b61ff', false); pop(21.6, 10.6, -.6, .85, '#1fb5a4', true);

    const g = grp(-15.5, 8.35, -PI / 2, gY), rood = R('#b3121d', .4), goud = std('sleegoud', { color: '#d9b24a', roughness: .25, metalness: .9 }), wit = R('#f6f4ef', .9), bruin = R('#7a4f2c', .9);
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
  { // Terras: glazen windscherm, vuurschaal, heater, statafel met drankjes, buitenkleed, plantenbakken en lantaarns
    const alu = R('#2a2c30', .4, .7), glas = M.glass || std('terrasglas', { physical: true, color: '#cfe3ea', roughness: .05, metalness: 0, transparent: true, opacity: .28 }), warm = std('terraswarm', { color: '#1a0c00', emissive: '#ffb45a', emissiveIntensity: 2.2 });
    const g = grp(0, 0, 0, 0);
    // windscherm langs de buitenrand (west) en de achterkant (noord)
    for (let z = -8.0; z < -1.6; z += 1.6) { const p = box(.02, .95, 1.5, glas, -18.78, .05, z + .75, g); p.castShadow = false; box(.05, 1.05, .05, alu, -18.78, 0, z, g); }
    box(.05, 1.05, .05, alu, -18.78, 0, -1.6, g); box(.06, .03, 6.45, alu, -18.78, 1.02, -4.8, g);
    for (let x = -18.7; x < -15.2; x += 1.7) { const p = box(1.6, .95, .02, glas, x + .85, .05, -8.33, g); p.castShadow = false; box(.05, 1.05, .05, alu, x, 0, -8.33, g); }
    box(.05, 1.05, .05, alu, -15.3, 0, -8.33, g); box(3.45, .03, .06, alu, -17.02, 1.02, -8.33, g);
    // buitenkleed onder de zithoek
    pic(3.0, 2.3, ctexMat(256, 196, (c, W, H) => { c.fillStyle = '#d9d2c7'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2f6b6b'; c.lineWidth = 5; for (let k = 14; k < W; k += 22) { c.beginPath(); c.moveTo(k, 10); c.lineTo(k, H - 10); c.stroke(); } c.strokeStyle = '#8a7f6e'; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12); }, 0, .95), -17.0, .004, -6.5, 0, g).rotation.x = -PI / 2;
    // vuurschaal
    { const f = grp(-17.05, -4.75, 0, 0, g); cyl(.34, .2, .22, R('#3a3330', .6, .6), 0, .12, 0, 20, f); cyl(.1, .16, .12, R('#2a2523', .7, .5), 0, 0, 0, 12, f); cyl(.31, .31, .02, R('#1a1614', .9), 0, .33, 0, 20, f);
      for (const [x, z, r] of [[0, 0, .5], [.12, .06, -.4], [-.1, .08, .3], [.03, -.12, .1]]) { const l = cyl(.035, .04, .3, R('#4a3323', .9), x, .36, z, 6, f); l.rotation.z = PI / 2 + r; l.rotation.y = r * 3; }
      for (const [x, z, h] of [[0, 0, .26], [.08, .04, .18], [-.07, .05, .2], [.02, -.08, .15]]) cone(.06, h, warm, x, .4, z, 6, f).castShadow = false;
      if (ctx.plight) ctx.plight(-17.05, .8, -4.75, 5, 1.6, true); }
    // terrasheater
    { const h = grp(-15.0, -6.5, 0, 0, g); cyl(.24, .26, .05, alu, 0, 0, 0, 16, h); cyl(.11, .12, .7, R('#b9bdc4', .3, .8), 0, .05, 0, 12, h); cyl(.03, .03, 1.25, R('#b9bdc4', .3, .8), 0, .75, 0, 8, h); cyl(.08, .08, .22, R('#33363b', .4, .6), 0, 2.0, 0, 12, h); cyl(.07, .07, .16, warm, 0, 2.03, 0, 10, h).castShadow = false; cone(.42, .12, R('#c9cdd2', .25, .9), 0, 2.22, 0, 20, h); }
    // statafel met twee krukken en drankjes
    { const t = grp(-15.5, -2.6, .3, 0, g), hout = R('#8a6a46', .6); cyl(.3, .3, .04, hout, 0, 1.04, 0, 20, t); cyl(.035, .035, 1.04, alu, 0, 0, 0, 8, t); cyl(.24, .26, .03, alu, 0, 0, 0, 16, t);
      for (const s of [-1, 1]) { cyl(.16, .16, .04, hout, s * .62, .72, .1, 14, t); cyl(.025, .025, .72, alu, s * .62, 0, .1, 6, t); tor(.13, .012, alu, s * .62, .3, .1, PI * 2, t).rotation.x = PI / 2; }
      cyl(.032, .034, .22, R('#2f5d3a', .2, .2), -.08, 1.08, -.05, 10, t); cyl(.013, .02, .08, R('#2f5d3a', .2, .2), -.08, 1.3, -.05, 8, t);
      for (const [x, z, c] of [[.1, .06, '#f2c14e'], [.02, -.14, '#e76f51']]) { cyl(.03, .022, .11, glas, x, 1.08, z, 10, t).castShadow = false; cyl(.026, .02, .07, R(c, .3), x, 1.085, z, 10, t); }
      cyl(.07, .05, .04, R('#f4f1ea', .6), -.14, 1.08, .12, 12, t); for (const [x, z] of [[-.16, .12], [-.12, .1], [-.14, .15]]) ico(.016, R('#c9a24a', .8), x, 1.12, z, t, 0); }
    // glazen en een kan op de salontafel
    for (const [x, z] of [[-16.75, -6.15], [-16.5, -6.45]]) { cyl(.028, .02, .09, glas, x, .43, z, 10, g).castShadow = false; cyl(.024, .018, .05, R('#f2c14e', .3), x, .432, z, 10, g); }
    // plantenbakken met siergras langs het glas
    for (const z of [-3.9]) { const b = grp(-18.45, z, 0, 0, g); cbox(.34, .42, 1.3, .02, R('#3a3d42', .8), 0, 0, 0, b); box(.3, .02, 1.26, R('#3a2a1e', 1), 0, .41, 0, b);
      for (let q = 0; q < 9; q++) { const c = cone(.05 + (q % 3) * .012, .5 + (q % 4) * .09, R(q % 2 ? '#7f9a55' : '#9aa86a', .9), (q % 2 ? .06 : -.06), .43, -.55 + q * .137, 5, b); c.rotation.z = (q % 3 - 1) * .1; } }
    // lantaarns op het dek en wandlampen aan de gevel
    for (const [x, z, k] of [[-18.4, -7.9, 1], [-15.6, -7.95, .8], [-14.6, -3.2, .9], [-18.35, -1.75, .8]]) { const l = grp(x, z, .4, 0, g); cbox(.16 * k, .26 * k, .16 * k, .01, alu, 0, 0, 0, l); box(.12 * k, .18 * k, .12 * k, warm, 0, .04 * k, 0, l).castShadow = false; tor(.06 * k, .008, alu, 0, .28 * k, 0, PI, l); }
    for (const z of [-7.2, -2.4]) { cbox(.06, .2, .12, .02, alu, -14.24, .72, z, g); box(.02, .14, .08, warm, -14.28, .75, z, g).castShadow = false; }
    // plaid over de bank en een dienblad
    { const pl = cbox(.5, .03, .7, .012, R('#b3121d', .95), -18.05, .47, -5.75, g); pl.rotation.z = .08; }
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

  { // Kantine: keukeneiland met stenen blad dat aan de zijkanten doorloopt, kookplaat, spoelbak en krukken
    const g = grp(9.7, -7.45, 0), steen = ctexMat(512, 256, (c, W, H) => { c.fillStyle = '#f1efea'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,112,100,.35)'; for (let i = 0; i < 9; i++) { c.lineWidth = 1 + (i % 3); c.beginPath(); let x = (i * 71) % W, y = 0; c.moveTo(x, y); for (let q = 0; q < 6; q++) { x += 30 + ((i * 13 + q * 29) % 50) - 10; y += H / 6; c.lineTo(x, y); } c.stroke(); } }, 0, .25), eik = R('#b08a5e', .6), mat = R('#17181b', .4, .3);
    cbox(2.7, .86, .78, .01, R('#1d1f22', .6), 0, .04, 0, g); for (let i = 0; i < 44; i++) box(.035, .82, .02, eik, -1.32 + i * .0614, .06, .4, g);
    const blad = box(2.96, .05, .98, steen, 0, .9, 0, g); for (const s of [-1, 1]) box(.05, .9, .98, steen, s * 1.455, 0, 0, g);
    box(.62, .006, .42, R('#0b0c0e', .08, .3), -.75, .951, -.02, g); for (const [x, z] of [[-.9, -.1], [-.6, -.1], [-.9, .1], [-.6, .1]]) tor(.07, .004, std('hob', { color: '#200', emissive: '#ff5a36', emissiveIntensity: 1.4 }), x, .957, z, PI * 2, g).rotation.x = PI / 2;
    box(.5, .012, .36, mat, .7, .945, -.02, g); box(.44, .004, .3, R('#2a2c30', .3, .7), .7, .93, -.02, g); rod([.7, .95, -.28], [.7, 1.26, -.28], .014, mat, g); rod([.7, 1.26, -.28], [.7, 1.24, -.08], .013, mat, g);
    cbox(.36, .025, .24, .008, R('#8a6a46', .7), .05, .95, .12, g); cbox(.2, .07, .09, .03, R('#d9a05b', .8), .02, .975, .12, g);
    cyl(.1, .07, .06, R('#f4f1ea', .5), -.2, .95, -.2, 14, g); for (const [x, z] of [[-.23, -.2], [-.17, -.18], [-.2, -.24], [-.2, -.2]]) ico(.036, R('#f2c21b', .5), x, 1.02, z, g, 1);
    for (const x of [1.1, 1.26]) { cyl(.05, .04, .09, R('#b9683a', .8), x, .95, -.25, 10, g); for (let q = 0; q < 5; q++) cone(.02, .14, R('#4f8a3c', .8), x + Math.sin(q * 1.3) * .03, 1.03, -.25 + Math.cos(q * 1.3) * .03, 4, g); }
    for (const z of [-.22, .22]) { const st = grp(1.95, z, -PI / 2, 0, g); cyl(.17, .17, .05, R('#3b2a20', .7), 0, .7, 0, 16, st); cbox(.34, .16, .03, .01, R('#3b2a20', .7), 0, .76, .15, st); for (const [a, b] of [[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12]]) rod([a * .8, .7, b * .8], [a * 1.3, 0, b * 1.3], .012, mat, st); tor(.15, .008, mat, 0, .28, 0, PI * 2, st).rotation.x = PI / 2; }
    for (const x of [-.8, 0, .8]) { rod([x, 2.6, 0], [x, 1.86, 0], .004, mat, g); cyl(.05, .13, .2, R('#c9a24a', .25, .9), x, 1.66, 0, 14, g); cyl(.04, .04, .02, std('eilandlamp', { color: '#221', emissive: '#ffd9a0', emissiveIntensity: 2 }), x, 1.655, 0, 10, g).castShadow = false; }
  }

  { // Toiletten: verlichting onder het meubel, zeep, handdoeken, geurstokjes, bankje, grote plant en een loper
    const mat = R('#17181b', .4, .3), warm = std('wcwarm', { color: '#1a0c00', emissive: '#ffcf8a', emissiveIntensity: 1.6 }), g = grp(0, 0, 0);
    box(.03, .03, 2.2, warm, -13.44, .06, -12.9, g).castShadow = false;
    for (const z of [-13.22, -12.02]) { cyl(.028, .028, .13, mat, -13.7, .9, z, 8, g); rod([-13.7, 1.03, z], [-13.64, 1.05, z], .007, mat, g); }
    cbox(.2, .02, .34, .006, R('#8a6a46', .7), -13.68, .9, -12.9, g); for (const [dz, y] of [[-.08, .92], [.08, .92], [0, .985]]) cyl(.04, .04, .16, R('#f4f1ea', .9), -13.68, y + .04, -12.9 + dz, 10, g).rotation.x = PI / 2;
    cyl(.035, .03, .08, R('#d8c7a8', .3), -13.72, .9, -11.92, 8, g); for (let q = 0; q < 5; q++) rod([-13.72, .97, -11.92], [-13.72 + Math.sin(q * 1.3) * .05, 1.04, -11.92 + Math.cos(q * 1.3) * .05], .003, R('#5a3b22', .9), g);
    cbox(.36, .06, 1.3, .015, R('#8a6a46', .6), -7.42, .4, -13.2, g); for (const z of [-13.75, -12.65]) cbox(.3, .4, .05, .01, mat, -7.42, 0, z, g); cbox(.3, .08, .3, .03, R('#e9e4d8', .9), -7.42, .46, -13.5, g);
    const pl = grp(-7.75, -16.35, 0, 0, g); cyl(.24, .18, .46, R('#2b2f33', .7), 0, 0, 0, 14, pl); for (let q = 0; q < 9; q++) { const a = q * .7, c = cone(.07, .7 + (q % 3) * .16, R(q % 2 ? '#2f6b3a' : '#3f8a4c', .8), Math.sin(a) * .09, .44, Math.cos(a) * .09, 5, pl); c.rotation.z = Math.sin(a) * .28; c.rotation.x = Math.cos(a) * .28; }
    pic(4.1, .8, ctexMat(256, 64, (c, W, H) => { c.fillStyle = '#2a2d31'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a24a'; c.lineWidth = 2; c.strokeRect(5, 5, W - 10, H - 10); }, 0, .95), -11.5, .004, -14.55, 0, g).rotation.x = -PI / 2;
    cyl(.13, .11, .3, R('#b9bdc4', .3, .8), -9.0, 0, -11.6, 12, g);
  }

  { // Gym met smoothiebar: glazen paviljoen op het gazon naast het gebouw
    const g = grp(-16.75, 3.5, 0, -.3), st = R('#16171a', .5, .6), glas = M.glass, rub = R('#2a2c30', .95), geel = '#ff6b4a', chr = R('#c9cdd2', .25, .9), W2 = 2.05, D2 = 3.1, H = 2.4;
    box(4.3, .3, 6.4, R('#3a3d42', .9), 0, 0, 0, g); pic(4.1, 6.2, ctexMat(256, 384, (c, W, Hh) => { c.fillStyle = '#26282c'; c.fillRect(0, 0, W, Hh); c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 900; i++) c.fillRect((i * 97) % W, (i * 57) % Hh, 2, 2); c.strokeStyle = 'rgba(255,107,74,.8)'; c.lineWidth = 3; c.strokeRect(120, 150, 110, 150); }, 0, .95), 0, .304, 0, 0, g).rotation.x = -PI / 2;
    const y0 = .3;
    for (const [x, z] of [[-W2, -D2], [W2, -D2], [-W2, D2], [W2, D2], [-W2, 0], [W2, 0], [0, -D2], [0, D2]]) box(.08, H, .08, st, x, y0, z, g);
    for (const s of [-1, 1]) { box(.08, .08, D2 * 2 + .08, st, s * W2, y0 + H, 0, g); box(W2 * 2 + .08, .08, .08, st, 0, y0 + H, s * D2, g); } for (const z of [-1.55, 0, 1.55]) box(W2 * 2, .05, .05, st, 0, y0 + H + .015, z, g);
    for (const z of [-D2 / 2, D2 / 2]) box(.02, H - .1, D2 - .1, glas, -W2, y0 + .05, z, g).castShadow = false;
    box(W2 - .1, H - .1, .02, glas, -W2 / 2, y0 + .05, -D2, g).castShadow = false; box(W2 - .1, H - .1, .02, glas, W2 / 2, y0 + .05, -D2, g).castShadow = false; box(W2 - .1, H - .1, .02, glas, -W2 / 2, y0 + .05, D2, g).castShadow = false;
    box(.03, 1.5, D2 * 2 - .2, M.mirror, W2 - .02, y0 + .2, 0, g); box(.05, 1.6, D2 * 2 - .1, st, W2 + .01, y0 + .15, 0, g);
    pic(1.5, .42, ctexMat(512, 144, (c, W, Hh) => { c.fillStyle = '#16171a'; c.fillRect(0, 0, W, Hh); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '700 84px Jost, sans-serif'; c.fillText('W&V GYM', W / 2, Hh / 2 + 4); }, .6), -W2 / 2, y0 + 1.9, -D2 + .03, 0, g);
    // loopbanden met uitzicht naar buiten
    for (const z of [-2.3, -1.25]) { const t = grp(-1.2, z, PI / 2, y0, g); cbox(.72, .14, 1.7, .03, st, 0, 0, 0, t); box(.5, .012, 1.3, R('#0c0d0f', .9), 0, .14, -.1, t); for (const s of [-1, 1]) { rod([s * .33, .14, .6], [s * .33, 1.15, .78], .022, chr, t); rod([s * .33, .95, .74], [s * .33, .95, .2], .02, st, t); } cbox(.7, .3, .06, .02, st, 0, 1.1, .78, t).rotation.x = -.35; pic(.42, .18, label(128, 64, '#04121a', '#35c8ff', '8.5 km/u', '600 22px Jost, sans-serif', .9), 0, 1.25, .75, PI, t).rotation.x = .35; }
    { const b = grp(-1.25, -.1, PI / 2, y0, g); cbox(.5, .06, 1.0, .02, st, 0, 0, 0, b); const fw = cyl(.24, .24, .05, R(geel, .4, .3), 0, .32, .28, 20, b); fw.rotation.z = PI / 2; rod([0, .05, .28], [0, .9, -.1], .03, st, b); rod([0, .5, .05], [0, 1.05, .42], .025, st, b); rod([-.2, 1.05, .42], [.2, 1.05, .42], .016, st, b); cbox(.2, .05, .26, .02, R('#111', .6), 0, .9, -.16, b); }
    // halterrek langs de spiegel
    { const r = grp(1.72, -1.9, -PI / 2, y0, g); for (const s of [-1, 1]) box(.04, .8, .4, st, s * .78, 0, 0, r); for (const [y, n] of [[.28, 4], [.62, 5]]) { box(1.56, .03, .36, st, 0, y, 0, r); for (let q = 0; q < n; q++) { const x = -.6 + q * (1.2 / (n - 1)), k = .05 + q * .008, c = ['#ff6b4a', '#7b61ff', '#1fb5a4', '#ffbe0b', '#111'][q % 5]; for (const zz of [-.07, .07]) { const d = cyl(k, k, .05, R(c, .5), x, y + .03 + k, zz, 10, r); d.rotation.x = PI / 2; } rod([x, y + .03 + k, -.1], [x, y + .03 + k, .1], .014, chr, r); } } }
    for (let q = 0; q < 4; q++) { const k = .09 + q * .014, x = 1.7, z = -.55 + q * .3; ico(k, R('#1c1d20', .5), x, y0 + k, z, g, 1); tor(k * .6, .018, R('#1c1d20', .5), x, y0 + k * 1.9, z, PI, g); }
    // bankje met stang
    { const b = grp(.55, -.2, 0, y0, g); cbox(.3, .08, 1.2, .02, R('#111', .7), 0, .42, 0, b); for (const z of [-.45, .45]) box(.26, .42, .05, st, 0, 0, z, b); for (const s of [-1, 1]) { box(.05, 1.15, .05, st, s * .52, 0, -.5, b); cbox(.06, .03, .1, .01, st, s * .52, .95, -.44, b); for (const o of [.62, .67, .72]) { const p = cyl(.2 - (o - .62) * .9, .2 - (o - .62) * .9, .035, R(o < .65 ? geel : '#1c1d20', .5), s * o, .98, -.44, 16, b); p.rotation.z = PI / 2; } } rod([-.85, .98, -.44], [.85, .98, -.44], .014, chr, b); }
    // bokszak, yogamatten en bal
    rod([.2, y0 + H, -1.9], [.2, y0 + 1.85, -1.9], .006, chr, g); cyl(.17, .15, .95, R('#8f1622', .6), .2, y0 + .9, -1.9, 14, g);
    cbox(1.5, .012, .58, .004, R('#7b61ff', .9), .45, y0, -2.7, g); { const rl = cyl(.07, .07, .58, R('#ff6b4a', .9), 1.05, y0 + .07, -2.25, 12, g); rl.rotation.x = PI / 2; } ico(.3, R('#1fb5a4', .5), 1.5, y0 + .3, -2.75, g, 2);
    // smoothiebar
    { const b = grp(-.35, 2.15, 0, y0, g), eik = R('#c9a878', .6); cbox(2.7, 1.0, .5, .012, eik, 0, 0, 0, b); for (let i = 0; i < 40; i++) box(.03, .9, .018, R('#a8875a', .6), -1.3 + i * .0667, .05, -.26, b); cbox(2.86, .05, .64, .012, R('#f4f1ea', .3), 0, 1.0, -.03, b);
      for (const [x, c] of [[-1.0, '#7cb342'], [-.72, '#e0457b']]) { cyl(.07, .08, .12, R('#17181b', .4), x, 1.05, .05, 12, b); cyl(.06, .05, .26, glas, x, 1.17, .05, 12, b).castShadow = false; cyl(.052, .045, .17, R(c, .4), x, 1.175, .05, 12, b); cyl(.062, .062, .025, R('#17181b', .4), x, 1.43, .05, 12, b); }
      for (const [x, c] of [[-.3, '#7cb342'], [-.12, '#f4a259'], [.06, '#e0457b']]) { cyl(.036, .028, .14, glas, x, 1.05, -.12, 10, b).castShadow = false; cyl(.031, .025, .11, R(c, .4), x, 1.055, -.12, 10, b); rod([x, 1.1, -.12], [x + .03, 1.27, -.1], .004, R('#fff', .5), b); }
      cyl(.16, .1, .08, R('#8a6a46', .7), .55, 1.05, 0, 14, b); [['#f08a1c', -.06, 0], ['#f08a1c', .05, .04], ['#e63946', 0, -.06], ['#7cb342', .07, -.05], ['#f2c21b', -.03, .07]].forEach(([c, dx, dz]) => ico(.05, R(c, .5), .55 + dx, 1.15, dz, b, 1));
      for (let q = 0; q < 3; q++) { const bn = cyl(.016, .012, .2, R('#f2d21b', .6), 1.0 + q * .04, 1.07, .02, 6, b); bn.rotation.z = PI / 2 + .2; bn.rotation.y = q * .25; }
      pic(.5, .7, ctexMat(250, 350, (c, W, Hh) => { c.fillStyle = '#17241d'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#b6e36b'; c.textAlign = 'center'; c.font = '700 34px Jost, sans-serif'; c.fillText('SMOOTHIES', W / 2, 52); c.fillStyle = '#f1f1e8'; c.font = '400 24px Jost, sans-serif'; ['Green boost', 'Berry blast', 'Mango zen', 'Proteïne shake', 'Gemberhot'].forEach((t, k) => c.fillText(t, W / 2, 112 + k * 48)); }, .25), 1.15, 1.42, .135, 0, b); box(.54, .74, .02, st, 1.15, 1.05, .12, b);
      for (const x of [-.9, -.1, .7]) { const s2 = grp(x, -.62, 0, 0, b); cyl(.16, .16, .05, R('#c9a878', .6), 0, .72, 0, 14, s2); for (const [a, c2] of [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]]) rod([a, .72, c2], [a * 1.4, 0, c2 * 1.4], .012, st, s2); }
      pic(1.2, .3, ctexMat(480, 120, (c, W, Hh) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, Hh); c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#7CFF6B'; c.shadowBlur = 18; c.fillStyle = '#c9ffb0'; c.font = '600 70px Jost, sans-serif'; c.fillText('fresh & fit', W / 2, Hh / 2); }, 1.4), -.2, 1.95, .2, 0, b); for (const s of [-1, 1]) rod([-.2 + s * .55, 2.4, .2], [-.2 + s * .55, 2.1, .2], .004, st, b); }
    // handdoeken en water
    { const t = grp(1.78, 1.2, -PI / 2, y0, g); for (const y of [.3, .65, 1.0]) box(.7, .03, .32, R('#c9a878', .6), 0, y, 0, t); for (const s of [-1, 1]) box(.03, 1.05, .32, R('#c9a878', .6), s * .35, 0, 0, t); for (let q = 0; q < 8; q++) cyl(.06, .06, .28, R(q % 3 ? '#f4f1ea' : '#ff6b4a', .9), -.24 + (q % 4) * .16, (q < 4 ? .33 : .68) + .06, 0, 10, t).rotation.x = PI / 2; for (let q = 0; q < 4; q++) { cyl(.035, .035, .2, R('#35a7e0', .2), -.24 + q * .16, 1.03, 0, 8, t); } }
  }
}
