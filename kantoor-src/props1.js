// Furniture kit, part 1: seating, tables, storage, plants, lamps and small decor. Everything faces +z.
import * as THREE from 'three';
import { rnd, pick } from './textures.js';

export function props1(k, M) {
  const { R, paint, shade, box, cbox, cyl, cone, ico, tor, lathe, pic, grp, rod, beam, add, G, facet, round } = k;
  const PI = Math.PI;
  const BOOKC = ['#8c2f2a', '#2a5d63', '#d8b25c', '#23384a', '#c7763e', '#4b3b56', '#ece6da', '#20201f', '#3f7d3a', '#b5643a', '#5b7aa6', '#a33b5b'];
  const BINDC = ['#2a5d9f', '#c0392b', '#f1c40f', '#2e8b57', '#34495e', '#e67e22', '#ecf0f1', '#1d1d1f'];
  const GREENS = ['#2f6b3a', '#3d7f45', '#27592f', '#4a8f4e', '#356f3c'];

  /* ---------- seating (the sitter faces +z) ---------- */
  function chairOffice(x, z, r = 0, o = {}) {
    const g = grp(x, z, r), fab = R(o.c || '#2c2e33', .9), fr = M.black, up = o.lift || 0; // lift: a counter-height chair with a foot ring
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3; beam([0, .09, 0], [Math.sin(a) * .29, .06, Math.cos(a) * .29], .045, .03, fr, g); cyl(.028, .028, .045, M.dark, Math.sin(a) * .29, 0, Math.cos(a) * .29, 6, g); }
    cyl(.024, .028, .28 + up, M.aluL, 0, .09, 0, 8, g); cbox(.22, .04, .22, .01, fr, 0, .35 + up, 0, g); if (up) tor(.21, .011, M.aluL, 0, .27, 0, PI * 2, g, 5, 14).rotation.x = PI / 2;
    cbox(.48, .085, .46, .03, fab, 0, .385 + up, 0, g);
    const b = cbox(.44, .5, .07, .03, fab, 0, .57 + up, -.25, g); b.rotation.x = -.13; const s = box(.05, .28, .035, fr, 0, .38 + up, -.235, g); s.rotation.x = -.1;
    if (o.arm !== false) for (const sx of [-1, 1]) { box(.028, .2, .028, fr, sx * .255, .41 + up, -.02, g); cbox(.055, .03, .25, .012, fr, sx * .255, .605 + up, 0, g); }
    if (o.head) { const h = cbox(.26, .14, .06, .025, fab, 0, 1.1 + up, -.325, g); h.rotation.x = -.13; box(.04, .14, .03, fr, 0, .99 + up, -.31, g); }
    return g;
  }
  function chairExec(x, z, r = 0, m = M.leatherK) {
    const g = grp(x, z, r);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3; beam([0, .09, 0], [Math.sin(a) * .31, .06, Math.cos(a) * .31], .05, .03, M.chrome, g); cyl(.03, .03, .045, M.dark, Math.sin(a) * .31, 0, Math.cos(a) * .31, 6, g); }
    cyl(.026, .03, .28, M.chrome, 0, .09, 0, 8, g); cbox(.54, .11, .52, .04, m, 0, .37, 0, g);
    const b = cbox(.5, .78, .1, .045, m, 0, .5, -.28, g); b.rotation.x = -.14; for (let i = 0; i < 3; i++) { const q = box(.4, .012, .012, M.woodK, 0, .68 + i * .2, -.24 - i * .028, g); q.rotation.x = -.14; }
    for (const sx of [-1, 1]) { cbox(.06, .05, .34, .02, m, sx * .29, .6, -.02, g); box(.03, .2, .03, M.chrome, sx * .29, .4, .1, g); box(.03, .2, .03, M.chrome, sx * .29, .4, -.14, g); }
    return g;
  }
  function chairGuest(x, z, r = 0, c = '#2e3a4d') {
    const g = grp(x, z, r), fab = R(c, .9), m = M.chrome;
    for (const sx of [-1, 1]) { rod([sx * .22, 0, .2], [sx * .22, .44, .2], .012, m, g); rod([sx * .22, 0, -.2], [sx * .22, .82, -.26], .012, m, g); rod([sx * .22, .012, .2], [sx * .22, .012, -.2], .012, m, g); rod([sx * .22, .6, .2], [sx * .22, .6, -.23], .012, m, g); rod([sx * .22, .44, .2], [sx * .22, .6, .2], .012, m, g); }
    cbox(.46, .06, .44, .02, fab, 0, .42, 0, g); const b = cbox(.44, .32, .05, .02, fab, 0, .55, -.235, g); b.rotation.x = -.09; return g;
  }
  function chairShell(x, z, r = 0, c = '#e9e4d8') {
    const g = grp(x, z, r), sh = R(c, .5);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rod([sx * .2, 0, sz * .19], [sx * .14, .42, sz * .13], .013, M.woodL, g, 6, .018);
    cbox(.42, .04, .4, .02, sh, 0, .42, .01, g); const b = cbox(.4, .36, .035, .02, sh, 0, .5, -.19, g); b.rotation.x = -.16; return g;
  }
  function stool(x, z, h = .74, c = '#2b2d31') {
    const g = grp(x, z, rnd() * 6); for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4; rod([Math.sin(a) * .2, 0, Math.cos(a) * .2], [Math.sin(a) * .12, h - .03, Math.cos(a) * .12], .013, M.black, g); }
    tor(.17, .008, M.black, 0, h * .38, 0, PI * 2, g, 5, 12).rotation.x = PI / 2; cyl(.17, .16, .045, R(c, .8), 0, h - .04, 0, 12, g); return g;
  }
  function armchair(x, z, r = 0, m = M.leather, o = {}) {
    const g = grp(x, z, r), w = o.w || .86;
    cbox(w, .26, .8, .05, m, 0, .12, 0, g); cbox(w - .3, .12, .6, .05, m, 0, .36, .07, g);
    const b = cbox(w - .26, .5, .16, .06, m, 0, .4, -.3, g); b.rotation.x = -.12;
    for (const s of [-1, 1]) cbox(.16, .46, .8, .06, m, s * (w / 2 - .08), .12, 0, g);
    for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(.022, .016, .12, M.woodK, s * (w / 2 - .09), 0, t * .31, 6, g);
    if (o.pillow) { const p = cbox(.34, .3, .1, .05, R(o.pillow, .9), 0, .5, -.16, g); p.rotation.x = -.25; } return g;
  }
  function sofa(x, z, r, w, m = M.fabricG, o = {}) {
    const g = grp(x, z, r), d = o.d || .9, n = Math.max(2, Math.round((w - .36) / .72)), cw = (w - .36) / n;
    cbox(w, .24, d, .05, m, 0, .12, 0, g); cbox(w, .5, .16, .06, m, 0, .12, -d / 2 + .08, g);
    for (let i = 0; i < n; i++) { const cx = -w / 2 + .18 + cw * (i + .5); cbox(cw - .02, .13, d - .3, .05, m, cx, .35, .1, g); const b = cbox(cw - .03, .42, .16, .06, m, cx, .42, -d / 2 + .22, g); b.rotation.x = -.14; }
    for (const s of [-1, 1]) cbox(.18, .5, d, .06, m, s * (w / 2 - .09), .12, 0, g);
    for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(.022, .016, .12, M.woodK, s * (w / 2 - .1), 0, t * (d / 2 - .1), 6, g);
    (o.pillows || []).forEach((c, i, a) => { const p = cbox(.36, .32, .1, .05, R(c, .9), a.length === 1 ? 0 : -w / 2 + .44 + i * (w - .88) / (a.length - 1), .5, -d / 2 + .36, g); p.rotation.x = -.3; p.rotation.z = (rnd() - .5) * .35; });
    return g;
  }
  function beanbag(x, z, c = '#8c3b2f', s = 1) { const o = add(G('bean', () => { const gg = new THREE.IcosahedronGeometry(.5, 1), p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y < 0 ? y * .5 : y * (.62 - Math.hypot(p.getX(i), p.getZ(i)) * .25)); } return facet(gg); }), R(c, .95), x, .26 * s, z); o.scale.setScalar(s); o.rotation.y = rnd() * 6; return o; }
  function bench(x, z, r, w = 1.6, o = {}) { const g = grp(x, z, r, o.y || 0); cbox(w, .06, .42, .015, o.top || M.oakTop, 0, .4, 0, g); for (const s of [-1, 1]) { box(.04, .4, .36, M.black, s * (w / 2 - .14), 0, 0, g); box(.2, .03, .36, M.black, s * (w / 2 - .14), 0, 0, g); } if (o.cushion) cbox(w - .06, .07, .4, .03, R(o.cushion, .9), 0, .46, 0, g); return g; }

  /* ---------- tables ---------- */
  function tableRect(x, z, r, w, d, o = {}) {
    const g = grp(x, z, r, o.y || 0), h = o.h || .74, top = o.top || M.oakTop, leg = o.leg || M.black;
    cbox(w, .045, d, .012, top, 0, h - .045, 0, g);
    if (o.base === 'panel') for (const s of [-1, 1]) cbox(.07, h - .045, d - .24, .01, leg, s * (w / 2 - .3), 0, 0, g);
    else if (o.base === 'trestle') for (const s of [-1, 1]) { for (const t of [-1, 1]) rod([s * (w / 2 - .2), h - .05, 0], [s * (w / 2 - .2), 0, t * (d / 2 - .06)], .022, leg, g); rod([s * (w / 2 - .2), .25, -(d / 2 - .06) * .6], [s * (w / 2 - .2), .25, (d / 2 - .06) * .6], .016, leg, g); }
    else { for (const s of [-1, 1]) for (const t of [-1, 1]) box(.05, h - .045, .05, leg, s * (w / 2 - .07), 0, t * (d / 2 - .07), g); for (const t of [-1, 1]) box(w - .14, .06, .025, leg, 0, h - .105, t * (d / 2 - .07), g); }
    return g;
  }
  function tableRound(x, z, rad, o = {}) { const g = grp(x, z, 0, o.y || 0), h = o.h || .74; cyl(rad, rad, .04, o.top || M.oakTop, 0, h - .04, 0, 20, g); cyl(.045, .045, h - .06, o.leg || M.black, 0, .02, 0, 8, g); cyl(rad * .55, rad * .6, .025, o.leg || M.black, 0, 0, 0, 16, g); return g; }
  function coffeeTable(x, z, r, w = 1.2, d = .6, o = {}) {
    const g = grp(x, z, r), top = o.top || M.walnutTop; cbox(w, .04, d, .012, top, 0, .36, 0, g); cbox(w - .16, .02, d - .12, .008, top, 0, .12, 0, g);
    for (const s of [-1, 1]) for (const t of [-1, 1]) box(.035, .36, .035, o.leg || M.black, s * (w / 2 - .05), 0, t * (d / 2 - .05), g);
    for (let i = 0; i < 3; i++) { const b = box(.2 + rnd() * .06, .012, .27, R(pick(['#e76f51', '#2a9d8f', '#f4f1de', '#264653', '#e9c46a']), .7), -w / 2 + .22 + i * .08, .4 + i * .012, (rnd() - .5) * .1, g); b.rotation.y = (rnd() - .5) * .5; }
    cyl(.04, .034, .09, M.ceramic, w / 2 - .22, .4, .1, 10, g); box(.14, .02, .05, M.black, w / 2 - .3, .4, -.14, g).rotation.y = .3; return g;
  }
  function sideTable(x, z, rad = .24, o = {}) { const g = grp(x, z), h = o.h || .5; cyl(rad, rad, .03, o.top || M.walnutTop, 0, h - .03, 0, 14, g); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; rod([Math.sin(a) * rad * .9, 0, Math.cos(a) * rad * .9], [Math.sin(a) * rad * .5, h - .03, Math.cos(a) * rad * .5], .011, M.black, g); } return g; }

  /* ---------- storage ---------- */
  function vase(g, x, y, z, o = {}) {
    const c = o.c || pick(['#f4f1ea', '#264653', '#e9c46a', '#b5643a']), s = o.s || 1; lathe('vase', [[.03, 0], [.05, .02], [.058, .1], [.03, .19], [.036, .22], [.028, .22], [.022, .19], [.01, .1]], R(c, .25), x, y, z, 8, g).scale.setScalar(s);
    if (o.flowers) for (let i = 0; i < (o.n || 5); i++) { const a = rnd() * 6.28, l = (.26 + rnd() * .16) * s, dx = Math.sin(a) * .09 * s * rnd(), dz = Math.cos(a) * .09 * s * rnd(); rod([x, y + .2 * s, z], [x + dx, y + .2 * s + l, z + dz], .004, R('#3f7d3a', .8), g, 4); ico(.03 * s, R(Array.isArray(o.flowers) ? pick(o.flowers) : o.flowers, .7), x + dx, y + .2 * s + l + .015, z + dz, g, 0);
      if (i % 2) k.add(G('lf.1,.04,.3', () => leafGeo(.1, .04, .3)), paint('#3f7d3a', 'leaf'), x + dx * .5, y + .2 * s + l * .5, z + dz * .5, g).rotation.set(.8, a, 0); }
  }
  function miniPlant(g, x, y, z, s = 1) {
    const kd = Math.floor(rnd() * 3); cyl(.045 * s, .035 * s, .07 * s, R(pick(['#f4f1ea', '#b5643a', '#2b2d31', '#e9c46a']), .5), x, y, z, 8, g);
    if (kd === 0) { cyl(.02 * s, .024 * s, .1 * s, R('#3d7f45', .8), x, y + .07 * s, z, 6, g); ico(.022 * s, R('#3d7f45', .8), x, y + .18 * s, z, g, 0); cyl(.011 * s, .012 * s, .045 * s, R('#3d7f45', .8), x + .03 * s, y + .1 * s, z, 5, g); }
    else for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + rnd(); const l = k.add(G('lf.13,.05,.5', () => leafGeo(.13, .05, .5)), paint(pick(GREENS), 'leaf'), x, y + .065 * s, z, g); l.scale.setScalar(s * (.8 + rnd() * .5)); l.rotation.order = 'YXZ'; l.rotation.y = a; l.rotation.x = kd === 1 ? .2 + rnd() * .9 : .1 + rnd() * .3; }
  }
  function decor(g, x, y, z, h = .3) {
    const kd = Math.floor(rnd() * 7);
    if (kd === 0) miniPlant(g, x, y, z, 1); else if (kd === 1) vase(g, x, y, z, { s: Math.min(1, h / .24) });
    else if (kd === 2) { const f = box(.13, .17, .012, M.black, x, y, z, g); f.rotation.x = -.15; box(.1, .14, .002, R(pick(['#8ecae6', '#ffb4a2', '#b5e48c', '#f4d35e']), .6), x, y + .018, z + .008, g).rotation.x = -.15; }
    else if (kd === 3) cbox(.2, .12, .14, .01, R(pick(['#c49a6c', '#d9d2c7', '#2b2d31', '#356a66']), .9), x, y, z, g);
    else if (kd === 4) { cyl(.035, .045, .02, M.brass, x, y, z, 8, g); cyl(.012, .012, .08, M.brass, x, y + .02, z, 6, g); ico(.04, M.brass, x, y + .13, z, g, 0); }
    else if (kd === 5) ico(.07, R(pick(['#2f6690', '#e9c46a', '#f4f1ea']), .4), x, y + .07, z, g, 1);
    else { for (let i = 0; i < 3; i++) box(.2 - i * .02, .028, .15, R(pick(BOOKC), .85), x, y + i * .029, z, g).rotation.y = (rnd() - .5) * .4; }
  }
  function fillShelf(g, x0, y, w, h, d, mode) {
    const zf = d / 2 - .035, kd = rnd();
    const row = (xa, xb) => { let bx = xa; while (bx < xb - .02) { const bw = .022 + rnd() * .036, bh = Math.min(h, .16 + rnd() * .11), bd = .13 + rnd() * .04; if (bx + bw > xb) break; box(bw, bh, bd, R(pick(BOOKC), .85), bx + bw / 2, y, zf - bd / 2, g); bx += bw + .002; } return bx; };
    if (mode === 'binders') { let bx = x0; while (bx < x0 + w - .07) { box(.06, Math.min(h, .3), .24, R(pick(BINDC), .6), bx + .03, y, zf - .12, g); box(.034, .06, .004, M.paper, bx + .03, y + .15, zf + .002, g); bx += .065; if (rnd() > .82) bx += .07; } return; }
    if (mode === 'boxes') { let bx = x0; while (bx < x0 + w - .22) { const bw = .2 + rnd() * .1; cbox(bw, Math.min(h, .16 + rnd() * .1), .24, .008, R(pick(['#c49a6c', '#d9d2c7', '#b08a5a', '#8d939a']), .9), bx + bw / 2, y, zf - .12, g); bx += bw + .03; } return; }
    if (kd < .5) { const e = row(x0, x0 + w * (.55 + rnd() * .42)); if (e < x0 + w - .1 && rnd() > .4) { const l = box(.03, Math.min(h, .2), .14, R(pick(BOOKC), .85), e + .05, y - .005, zf - .08, g); l.rotation.z = -.32; } }
    else if (kd < .78) { const m = x0 + w * (.3 + rnd() * .3); row(x0, m); decor(g, m + (x0 + w - m) / 2, y, zf - .1, h); }
    else decor(g, x0 + w / 2, y, zf - .1, h);
  }
  function bookcase(x, z, r, o = {}) { // a real case: sides, top, plinth, back panel, shelves
    const g = grp(x, z, r, o.y || 0), w = o.w || 1.6, h = o.h || 2.1, d = o.d || .34, n = o.n || 5, m = o.m || M.woodD, bk = o.back || M.woodK, t = .035;
    for (const s of [-1, 1]) box(t, h, d, m, s * (w / 2 - t / 2), 0, 0, g);
    box(w, t, d, m, 0, h - t, 0, g); box(w - .01, .08, d - .03, m, 0, 0, -.01, g); box(w - t, h - .08, .015, bk, 0, .08, -d / 2 + .008, g);
    const cols = o.cols || Math.max(1, Math.round(w / .85)), cw = (w - t) / cols, sh = (h - .08 - t) / n;
    for (let c = 1; c < cols; c++) box(t * .8, h - .1, d - .02, m, -w / 2 + t / 2 + c * cw, .08, 0, g);
    for (let i = 0; i < n; i++) { const y = .08 + i * sh; if (i) box(w - t, .025, d - .02, m, 0, y - .025, 0, g); for (let c = 0; c < cols; c++) fillShelf(g, -w / 2 + t / 2 + c * cw + .03, y, cw - .06, sh - .05, d, Array.isArray(o.fill) ? o.fill[i % o.fill.length] : o.fill); }
    return g;
  }
  function cabinetLow(x, z, r, o = {}) { // doors with handles, on a plinth
    const g = grp(x, z, r, o.y || 0), w = o.w || 1.2, h = o.h || .8, d = o.d || .45, m = o.m || M.whiteLac, n = o.doors || Math.max(1, Math.round(w / .5)), dw = w / n;
    cbox(w, h - .06, d, .01, m, 0, .06, 0, g); box(w - .06, .06, d - .06, M.dark, 0, 0, 0, g); if (o.top) cbox(w + .03, .03, d + .03, .008, o.top, 0, h, .0, g);
    for (let i = 0; i < n; i++) { const cx = -w / 2 + dw * (i + .5); box(dw - .012, h - .1, .012, o.door || m, cx, .08, d / 2, g); box(.012, .1, .016, M.aluL, cx + (i % 2 ? -1 : 1) * (dw / 2 - .05), h * .58, d / 2 + .012, g); if (i) box(.004, h - .1, .004, M.dark, -w / 2 + dw * i, .08, d / 2 + .006, g); }
    return g;
  }
  function filing(x, z, r, n = 3, o = {}) {
    const g = grp(x, z, r), w = .5, h = o.h || 1.3, c = R(o.c || '#8d939a', .4, .5), nd = o.drawers || 4;
    for (let i = 0; i < n; i++) { const cx = (i - (n - 1) / 2) * (w + .01); cbox(w, h, .6, .008, c, cx, 0, 0, g);
      for (let q = 0; q < nd; q++) { const y = .04 + q * (h - .06) / nd; box(w - .04, (h - .06) / nd - .02, .01, R(shade(o.c || '#8d939a', 1.08), .4, .5), cx, y + .01, .3, g); box(.16, .022, .024, M.aluL, cx, y + (h - .06) / nd * .62, .312, g); box(.09, .04, .004, M.paper, cx, y + (h - .06) / nd * .32, .307, g); } }
    if (o.onTop !== false) { let bx = -(n * (w + .01)) / 2 + .06; while (bx < (n * (w + .01)) / 2 - .1) { if (rnd() > .35) { box(.06, .28, .22, R(pick(BINDC), .6), bx + .03, h, .0, g); box(.034, .06, .004, M.paper, bx + .03, h + .15, .112, g); bx += .066; } else bx += .12 + rnd() * .2; } }
    return g;
  }
  function sideboard(x, z, r, w = 1.8, o = {}) {
    const g = grp(x, z, r), h = o.h || .72, d = o.d || .44, m = o.m || M.walnutTop; cbox(w, h - .16, d, .012, m, 0, .16, 0, g);
    for (const s of [-1, 1]) for (const t of [-1, 1]) rod([s * (w / 2 - .1), .16, t * (d / 2 - .07)], [s * (w / 2 - .06), 0, t * (d / 2 - .05)], .016, M.black, g);
    const n = Math.round(w / .6); for (let i = 0; i < n; i++) { box(w / n - .016, h - .2, .01, o.door || M.woodK, -w / 2 + w / n * (i + .5), .18, d / 2 + .002, g); box(.012, .12, .014, M.brass, -w / 2 + w / n * (i + .5) + (i % 2 ? -1 : 1) * (w / n / 2 - .05), .16 + (h - .16) / 2 - .06, d / 2 + .012, g); }
    return g;
  }
  function lockers(x, z, r, n = 4, o = {}) { const g = grp(x, z, r), cols = o.cols || ['#2f6b6b', '#ece2c9']; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const cx = (i - (n - 1) / 2) * .4; cbox(.39, .88, .45, .008, R(cols[(i + j) % cols.length], .5), cx, .06 + j * .9, 0, g); box(.02, .08, .012, M.aluL, cx + .13, .5 + j * .9, .232, g); for (let q = 0; q < 3; q++) box(.18, .008, .004, M.dark, cx - .04, .78 + j * .9 + q * .025, .228, g); } box(n * .4, .06, .4, M.dark, 0, 0, 0, g); return g; }

  /* ---------- plants ---------- */
  function leafGeo(l, w, bend) {
    const sp = [[0, 0, .1], [.17 * l, .035 * l * bend, .66], [.38 * l, .11 * l * bend, 1], [.6 * l, .24 * l * bend, .9], [.82 * l, .45 * l * bend, .52], [l * (1 - .08 * bend), .66 * l * bend, 0]], pos = [], fold = w * .16; // an ovate leaf in five steps, folded along the midrib
    const L = i => [-w / 2 * sp[i][2], sp[i][0], sp[i][1] + fold * sp[i][2]], Rr = i => [w / 2 * sp[i][2], sp[i][0], sp[i][1] + fold * sp[i][2]], C = i => [0, sp[i][0], sp[i][1]];
    for (let i = 0; i < 5; i++) pos.push(...C(i), ...L(i + 1), ...C(i + 1), ...C(i), ...L(i), ...L(i + 1), ...C(i), ...C(i + 1), ...Rr(i + 1), ...C(i), ...Rr(i + 1), ...Rr(i));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return round(g, .5);
  }
  function leaf(l, w, bend, m, p, x, y, z, yaw, pitch) { const o = add(G(`lf${l.toFixed(2)},${w.toFixed(2)},${bend}`, () => leafGeo(+l.toFixed(2), +w.toFixed(2), bend)), m, x, y, z, p); o.rotation.order = 'YXZ'; o.rotation.y = yaw; o.rotation.x = pitch; return o; }
  function pot(g, kind, s, y = 0) {
    if (kind === 'square') { cbox(.44 * s, .44 * s, .44 * s, .02, R('#8f8a80', .9), 0, y, 0, g); box(.38 * s, .02, .38 * s, M.soil, 0, y + .43 * s, 0, g); return y + .44 * s; }
    if (kind === 'tall') { cbox(.36 * s, .7 * s, .36 * s, .02, R('#2b2d31', .6), 0, y, 0, g); box(.3 * s, .02, .3 * s, M.soil, 0, y + .69 * s, 0, g); return y + .7 * s; }
    if (kind === 'stand') { for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; rod([Math.sin(a) * .17 * s, y, Math.cos(a) * .17 * s], [Math.sin(a) * .1 * s, y + .32 * s, Math.cos(a) * .1 * s], .012, M.woodL, g); } y += .2 * s; kind = 'ceramic'; }
    const c = kind === 'terra' ? R('#b5643a', .8) : kind === 'black' ? R('#1f2023', .5) : kind === 'basket' ? R('#c8a36a', .95) : kind === 'grey' ? R('#9aa0a6', .7) : R('#f1efe9', .3);
    lathe('pot', [[.13, 0], [.15, .02], [.2, .36], [.21, .4], [.185, .4], [.18, .37], [.01, .37]], c, 0, y, 0, 16, g).scale.setScalar(s); return y + .37 * s;
  }
  function plant(x, z, s = 1, kind = 'broad', potK = 'ceramic', y = 0) {
    const g = grp(x, z, rnd() * 6, y), sy = pot(g, potK, s * (kind === 'fig' || kind === 'palm' ? 1.1 : 1)), L = paint(pick(GREENS), 'leaf'), L2 = paint(pick(GREENS), 'leaf');
    if (kind === 'snake') for (let i = 0; i < 11; i++) { const a = rnd() * 6.28, rr = rnd() * .09 * s; leaf((.45 + rnd() * .45) * s, .1 * s, .1, i % 3 ? L : paint('#7a9a44', 'leaf'), g, Math.sin(a) * rr, sy - .02, Math.cos(a) * rr, a, .04 + rnd() * .2); }
    else if (kind === 'fig' || kind === 'palm') { const th = (kind === 'fig' ? .9 : 1.15) * s; rod([0, sy, 0], [.03 * s, sy + th, .02 * s], .018 * s, R('#6b4a32', .9), g, 5, .026 * s);
      if (kind === 'fig') for (let i = 0; i < 18; i++) { const a = i * 2.4, hh = sy + th * (.5 + rnd() * .55); leaf((.24 + rnd() * .1) * s, .17 * s, .3, i % 2 ? L : L2, g, Math.sin(a) * .04, hh, Math.cos(a) * .04, a, .45 + rnd() * .8); }
      else for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + rnd() * .3; leaf((.62 + rnd() * .2) * s, .17 * s, .9, i % 2 ? L : L2, g, 0, sy + th, 0, a, .35 + rnd() * .6); } }
    else if (kind === 'bush') for (let i = 0; i < 24; i++) { const a = rnd() * 6.28; leaf((.2 + rnd() * .16) * s, .1 * s, .4, i % 2 ? L : L2, g, Math.sin(a) * .05 * s, sy + rnd() * .12 * s, Math.cos(a) * .05 * s, a, .15 + rnd() * 1.15); }
    else { const n = kind === 'monstera' ? 7 : 9; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd() * .5, hh = (.22 + rnd() * .5) * s, off = (.05 + hh * .28) * s, px = Math.sin(a) * off, pz = Math.cos(a) * off;
        rod([0, sy - .02, 0], [px, sy + hh, pz], .008 * s, R('#4f7d38', .7), g, 4); leaf((kind === 'monstera' ? .36 : .5 + rnd() * .16) * s, (kind === 'monstera' ? .32 : .21) * s, .45, i % 2 ? L : L2, g, px, sy + hh, pz, a, .2 + rnd() * .55); } }
    return g;
  }
  function planterBox(x, z, r, w = 1.6, o = {}) { // long planter with a row of plants, also works as a room divider
    const g = grp(x, z, r), h = o.h || .7, c = o.c ? R(o.c, .7) : M.woodD; cbox(w, h, .36, .015, c, 0, 0, 0, g); box(w - .06, .02, .3, M.soil, 0, h - .012, 0, g);
    const n = Math.round(w / .32); for (let i = 0; i < n; i++) { const px = -w / 2 + w / n * (i + .5), kd = o.kind || pick(['snake', 'bush', 'broad']), L = paint(pick(GREENS), 'leaf');
      if (kd === 'snake') for (let q = 0; q < 6; q++) { const a = rnd() * 6.28; leaf(.35 + rnd() * .3, .08, .1, L, g, px + Math.sin(a) * .06, h - .02, Math.cos(a) * .06, a, .05 + rnd() * .22); }
      else if (kd === 'bush') for (let q = 0; q < 10; q++) { const a = rnd() * 6.28; leaf(.18 + rnd() * .12, .09, .4, L, g, px + Math.sin(a) * .04, h + rnd() * .06, Math.cos(a) * .04, a, .2 + rnd() * 1.1); }
      else for (let q = 0; q < 5; q++) { const a = rnd() * 6.28, hh = .1 + rnd() * .25; leaf(.32 + rnd() * .1, .15, .45, L, g, px + Math.sin(a) * .05, h + hh, Math.cos(a) * .05, a, .2 + rnd() * .6); } }
    return g;
  }

  /* ---------- lamps ---------- */
  function pendant(x, z, y, o = {}) { // y = underside of the shade; the cord runs up to the ceiling
    const g = grp(x, z), c = o.c || '#1c1d20', kind = o.kind || 'cone', top = o.top || 2.8, sc = o.s || 1;
    box(.008, top - y - .12 * sc, .008, M.black, 0, y + .12 * sc, 0, g).castShadow = false; cyl(.035, .035, .025, M.black, 0, top - .025, 0, 8, g);
    let sh; if (kind === 'cone') sh = lathe('pc', [[.03, .2], [.05, .17], [.2, 0], [.21, 0], [.21, .012], [.06, .185], [.02, .2]], R(c, .5, o.metal ? .6 : 0), 0, y, 0, 12, g);
    else if (kind === 'dome') sh = lathe('pd', [[.02, .16], [.12, .14], [.2, .06], [.22, 0], [.21, 0], [.19, .055], [.11, .13], [.02, .15]], R(c, .3, o.metal ? .6 : 0), 0, y, 0, 12, g);
    else if (kind === 'drum') sh = lathe('pdr', [[.22, 0], [.22, .22], [.21, .22], [.21, 0]], M.shade, 0, y, 0, 14, g);
    else sh = ico(.13, M.bulb, 0, y + .13 * sc, 0, g, 1);
    sh.scale.setScalar(sc); sh.castShadow = false; if (kind === 'cone' || kind === 'dome') ico(.045 * sc, M.bulb, 0, y + .05 * sc, 0, g, 0).castShadow = false; return g;
  }
  function floorLamp(x, z, o = {}) {
    const g = grp(x, z, o.r || 0), mt = o.brass ? M.brass : M.black; cyl(.15, .17, .025, mt, 0, 0, 0, 12, g);
    if (o.arc) { let p = [0, .025, 0]; for (let i = 1; i <= 8; i++) { const t = i / 8, q = [Math.sin(t * 2.0) * .75, .025 + Math.sin(t * 1.9) * 1.75 - t * .25, 0]; rod(p, q, .012, mt, g, 5); p = q; } lathe('pd', [[.02, .16], [.12, .14], [.2, .06], [.22, 0], [.21, 0], [.19, .055], [.11, .13], [.02, .15]], mt, p[0], p[1] - .18, 0, 12, g); ico(.05, M.bulb, p[0], p[1] - .13, 0, g, 0).castShadow = false; }
    else { cyl(.012, .012, 1.42, mt, 0, .025, 0, 6, g); lathe('fls', [[.2, 0], [.15, .28], [.14, .28], [.19, 0]], M.shade, 0, 1.36, 0, 12, g).castShadow = false; ico(.05, M.bulb, 0, 1.46, 0, g, 0).castShadow = false; }
    return g;
  }
  function deskLamp(g, x, y, z, r = 0, c = '#1c1d20') { const q = grp(x, z, r, y, g), m = R(c, .4, .4); cyl(.07, .08, .02, m, 0, 0, 0, 10, q); rod([0, .02, 0], [-.06, .26, 0], .009, m, q, 5); rod([-.06, .26, 0], [.1, .4, 0], .009, m, q, 5); const h = cone(.075, .12, m, .13, .34, 0, 8, q); h.rotation.z = -2.2; ico(.026, M.bulb, .15, .355, 0, q, 0).castShadow = false; return q; }
  function wallLamp(x, y, z, ry) { // barn light on a gooseneck, mounted on a wall that faces ry
    const g = grp(x, z, ry, y); cyl(.05, .05, .02, M.black, 0, -.01, .01, 8, g).rotation.x = PI / 2; let p = [0, 0, .02]; for (const q of [[0, .08, .16], [0, .1, .32], [0, .04, .4]]) { rod(p, q, .012, M.black, g, 5); p = q; }
    lathe('pc', [[.03, .2], [.05, .17], [.2, 0], [.21, 0], [.21, .012], [.06, .185], [.02, .2]], M.black, 0, -.16, .4, 12, g).castShadow = false; ico(.045, M.bulb, 0, -.11, .4, g, 0).castShadow = false; return g;
  }

  /* ---------- small decor ---------- */
  function frame(w, h, m, x, y, z, ry = 0, o = {}) { const g = grp(x, z, ry, y); cbox(w + .07, h + .07, .03, .008, o.c ? R(o.c, .5) : M.black, 0, -h / 2 - .035, 0, g); if (o.mat !== false) box(w + .02, h + .02, .004, M.paper, 0, -h / 2 - .01, .014, g); pic(w, h, m, 0, 0, .019, 0, g); return g; }
  function clock(x, y, z, ry = 0, rad = .18) { const g = grp(x, z, ry, y), d = new Date(), hm = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * PI * 2, mm = d.getMinutes() / 60 * PI * 2; const c1 = cyl(rad, rad, .03, M.black, 0, 0, 0, 20, g); c1.rotation.x = PI / 2; c1.position.set(0, 0, .015); const c2 = cyl(rad * .9, rad * .9, .032, M.whiteLac, 0, 0, 0, 20, g); c2.rotation.x = PI / 2; c2.position.set(0, 0, .016);
    for (let i = 0; i < 12; i++) { const a = i / 6 * PI; box(.01, i % 3 ? .02 : .035, .004, M.black, Math.sin(a) * rad * .76, Math.cos(a) * rad * .76 - (i % 3 ? .01 : .0175), .033, g).rotation.z = -a; }
    beam([0, 0, .036], [Math.sin(hm) * rad * .45, Math.cos(hm) * rad * .45, .036], .014, .004, M.black, g); beam([0, 0, .038], [Math.sin(mm) * rad * .7, Math.cos(mm) * rad * .7, .038], .009, .004, M.black, g); return g; }
  function bin(x, z, c = '#5f6368', s = 1) { const g = grp(x, z); lathe('bin', [[.11, 0], [.14, .3], [.13, .3], [.1, .012], [.01, .012]], R(c, .5), 0, 0, 0, 10, g).scale.setScalar(s); if (rnd() > .4) for (let i = 0; i < 3; i++) ico(.04, M.paper, (rnd() - .5) * .1, .2 + rnd() * .1, (rnd() - .5) * .1, g, 0); return g; }
  function recycling(x, z, r = 0) { const g = grp(x, z, r); [['#2a6fb0', 'Papier'], ['#e0a526', 'Plastic'], ['#4a8a4a', 'Rest']].forEach(([c], i) => { cbox(.34, .7, .34, .015, R(c, .5), (i - 1) * .36, 0, 0, g); cbox(.35, .04, .35, .012, M.dark, (i - 1) * .36, .7, 0, g); box(.2, .05, .01, M.black, (i - 1) * .36, .58, .171, g); }); return g; }
  function coatRack(x, z) { const g = grp(x, z, rnd() * 6); cyl(.18, .2, .03, M.black, 0, 0, 0, 10, g); cyl(.016, .016, 1.75, M.woodD, 0, .03, 0, 6, g); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; rod([0, 1.62 - (i % 2) * .12, 0], [Math.sin(a) * .16, 1.72 - (i % 2) * .12, Math.cos(a) * .16], .01, M.woodD, g, 4); }
    const cols = ['#2e3a4d', '#8c3b2f', '#5b6670']; for (let i = 0; i < 2; i++) { const a = i * 2.3 + 1; cbox(.3, .62, .12, .04, R(cols[i], .9), Math.sin(a) * .15, .98, Math.cos(a) * .15, g).rotation.y = a; } return g; }
  function umbrellaStand(x, z) { const g = grp(x, z); lathe('ust', [[.1, 0], [.11, .46], [.1, .46], [.09, .012], [.01, .012]], M.black, 0, 0, 0, 8, g); for (let i = 0; i < 3; i++) { const a = i * 2.1, c = R(['#c1121f', '#1d3557', '#e9c46a'][i], .7); rod([Math.sin(a) * .03, .05, Math.cos(a) * .03], [Math.sin(a) * .07, .8, Math.cos(a) * .07], .016, c, g, 5, .008); rod([Math.sin(a) * .07, .8, Math.cos(a) * .07], [Math.sin(a) * .08, .92, Math.cos(a) * .08], .006, M.woodD, g, 4); } return g; }
  function rug(w, d, m, x, z, y = .012, r = 0) { const o = box(w, .014, d, m, x, y, z); o.rotation.y = r; o.castShadow = false; return o; }
  function rugRound(rad, m, x, z, y = .012) { const o = cyl(rad, rad, .014, m, x, y, z, 28); o.castShadow = false; return o; }
  function papersFloor(x, z) { const o = box(.21, .003, .297, M.paper, x, .008, z); o.rotation.y = rnd() * 3; o.castShadow = false; return o; }
  const PLANE = () => { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute([0, .02, .14, -.07, .03, -.1, 0, 0, -.1, 0, .02, .14, 0, 0, -.1, .07, .03, -.1, 0, .02, .14, 0, 0, -.1, 0, -.02, -.1], 3)); gg.computeVertexNormals(); return gg; };
  function paperPlane(x, z, y = .02) { const o = add(G('pplane', PLANE), paint('#f7f5ef', 'leaf'), x, y, z); o.rotation.set((rnd() - .5) * .3, rnd() * 6, (rnd() - .5) * .3); return o; }
  function boxStack(x, z, n = 2, r = 0) { const g = grp(x, z, r); for (let i = 0; i < n; i++) { const b = cbox(.5, .32, .38, .008, R('#c49a6c', .92), (rnd() - .5) * .06, i * .322, (rnd() - .5) * .04, g); b.rotation.y = (rnd() - .5) * .3; box(.5, .004, .06, R('#d8c49a', .85), b.position.x, i * .322 + .32, b.position.z, g).rotation.y = b.rotation.y; } return g; }

  return { BOOKC, BINDC, GREENS, chairOffice, chairExec, chairGuest, chairShell, stool, armchair, sofa, beanbag, bench, tableRect, tableRound, coffeeTable, sideTable, vase, miniPlant, decor, fillShelf, bookcase, cabinetLow, filing, sideboard, lockers,
    leafGeo, leaf, pot, plant, planterBox, pendant, floorLamp, deskLamp, wallLamp, frame, clock, bin, recycling, coatRack, umbrellaStand, rug, rugRound, papersFloor, paperPlane, boxStack };
}
