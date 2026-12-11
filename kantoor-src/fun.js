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
}
