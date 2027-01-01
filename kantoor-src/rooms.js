// The detail pass, room by room (see ROOMS.md): real materials, fixtures with seams and handles, light where a lamp would be.
// No rnd() or pick() in here, so the seeded office keeps its exact look.

import { drawWcFloor, drawMirror, drawMedallion, hsh } from './stone.js';
import { lit } from './licht.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Toilet floor: slabs in half bond around a dark inlaid panel, drawn as a map of the room (see stone.js).
export function wcFloorMat(k) { return k.ctexMat(1400, 1180, drawWcFloor, 0, .4); }

export function buildRooms(k, M, P1, P2, ctx) {
  const { R, std, box, cbox, cyl, cone, ico, tor, lathe, pic, grp, rod, ctexMat, ctexAlpha, inBucket, dynamic } = k, PI = Math.PI;
  const lay = (r, len, m, x, yc, z, ax, p, seg = 10) => { const o = cyl(r, r, len, m, x, yc - len / 2, z, seg, p); if (ax === 'x') o.rotation.z = PI / 2; else o.rotation.x = PI / 2; return o; }; // a cylinder on its side, centred on (x, yc, z)
  const noSh = o => { o.castShadow = false; return o; };
  // a turned shape with smooth sides (the kit's own lathe is faceted): LatheGeometry keeps its own normals, we only make sure it faces outwards.
  // phi0 and phiL turn it only part of the way round (0 points to +z)
  const latheS = (key, pts, m, x, y, z, seg = 28, p, phi0 = 0, phiL = PI * 2) => k.add(k.G(`ls${key},${seg},${phi0},${phiL}`, () => { const T = k.THREE, g = new T.LatheGeometry(pts.map(([r, yy]) => new T.Vector2(Math.max(r, .0001), yy)), seg, phi0, phiL), P = g.attributes.position, ix = g.index.array, A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), n = new T.Vector3(), c = new T.Vector3(); let sum = 0;
    for (let i = 0; i < ix.length; i += 3) { A.fromBufferAttribute(P, ix[i]); B.fromBufferAttribute(P, ix[i + 1]); C.fromBufferAttribute(P, ix[i + 2]); n.subVectors(B, A).cross(c.subVectors(C, A)); c.addVectors(A, B).add(C); sum += n.x * c.x + n.z * c.z; }
    if (sum < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } const nn = g.attributes.normal.array; for (let i = 0; i < nn.length; i++) nn[i] = -nn[i]; }
    return g; }), m, x, y, z, p);
  // the flat end of a partly turned shape: the profile itself, filled on both sides
  const capS = (key, pts, m, phi, x, y, z, p) => { const o = k.add(k.G('cp' + key, () => { const T = k.THREE, n = pts.length, cx = pts.reduce((a, q) => a + q[0], 0) / n, cy = pts.reduce((a, q) => a + q[1], 0) / n, pos = [];
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; pos.push(cx, cy, 0, a[0], a[1], 0, b[0], b[1], 0, cx, cy, 0, b[0], b[1], 0, a[0], a[1], 0); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }), m, x, y, z, p); o.rotation.y = phi - PI / 2; return o; };
  // soft upholstery: a box with really round corners and smooth shading (the kit's cbox is chamfered and faceted)
  const soft = (w, h, d, r, m, x, y, z, p, seg = 2) => k.add(k.G(`sb${w},${h},${d},${r},${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01))), m, x, y + h / 2, z, p);
  // a blade that starts at (x, y, z), points along yaw and rises by pitch: thin, tapered, as wide as w
  const blade = (x, y, z, yaw, pitch, len, w, m, p) => { const g = grp(x, z, yaw, y, p), o = rod([0, 0, 0], [len * Math.cos(pitch), len * Math.sin(pitch), 0], w, m, g, 5, w * .15); o.scale.x = .22; return g; };

  // shared finishes
  const brass = M.brass, brassD = R('#a8843a', .3, 1), oakK = R('#3a2619', .5), flute = R('#5a3b27', .5), wal = M.walnutTop, trav = R('#d8cab4', .7), linen = R('#f1ece2', .95), boucle = R('#efe8da', .95), amber = R('#8a5320', .2);
  const led = std('ledWarm', { color: '#1a0c00', emissive: '#ffcf8a', emissiveIntensity: 1.7 }), opal = std('opal', { color: '#fff3dd', emissive: '#ffd6a0', emissiveIntensity: .62, roughness: .5 }), flame = std('vlam', { color: '#3a1a00', emissive: '#ffb84a', emissiveIntensity: 2.2 });
  const ceilP = std('wcCeil', { color: '#f3ede2', roughness: .95, emissive: '#ffcf9a', emissiveIntensity: .09 }); // warm plaster for ceilings, glowing a little as if lit from the cove
  const mw = M.marbleW, mwT = M.marbleWT, mwS = M.marbleWS; // warm marble: a lying slab, a standing slab, a square one
  const mirR = ctexAlpha(256, 256, (c, W, H) => drawMirror(c, W, H, 1), { test: .5, rough: .1, emissive: '#ffffff', ei: .2 }), mirT = ctexAlpha(128, 384, (c, W, H) => drawMirror(c, W, H, 0), { test: .5, rough: .1, emissive: '#ffffff', ei: .2 }); // mirror glass with a painted reflection
  // the wash of a hidden light strip: brightest along the lower edge of the plane, fading up and out to the sides
  const glowM = ctexAlpha(64, 128, (c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createLinearGradient(0, H, 0, 0); g.addColorStop(0, 'rgba(255,214,150,.8)'); g.addColorStop(.35, 'rgba(255,205,135,.3)'); g.addColorStop(1, 'rgba(255,200,130,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'destination-in'; const h = c.createLinearGradient(0, 0, W, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(.12, 'rgba(0,0,0,1)'); h.addColorStop(.88, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = h; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }, { emissive: '#ffd9a0', ei: .85, rough: 1 });
  const candle = (x, y, z, r = .036, h = .08, c = amber, p) => { cyl(r, r * .92, h, c, x, y, z, 12, p); noSh(ico(.011, flame, x, y + h + .012, z, p, 0)); };
  const bottle = (x, y, z, c = amber, p) => { cyl(.028, .03, .1, c, x, y, z, 10, p); cyl(.012, .016, .02, c, x, y + .1, z, 8, p); cyl(.007, .007, .035, brass, x, y + .12, z, 6, p); rod([x, y + .15, z], [x + .04, y + .15, z], .005, brass, p, 5); };
  const reeds = (x, y, z, p) => { cyl(.03, .036, .08, R('#3a2a1e', .25), x, y, z, 10, p); cyl(.013, .013, .025, brassD, x, y + .08, z, 8, p); for (let q = 0; q < 5; q++) rod([x, y + .1, z], [x + Math.sin(q * 1.3) * .045, y + .27, z + Math.cos(q * 1.3) * .045], .0028, R('#6b4a2e', .9), p, 4); };
  const orchid = (x, y, z, s = 1, p) => { const gr = R('#3f7d3a', .7), wh = R('#fbf7f2', .6); cyl(.05 * s, .04 * s, .075 * s, R('#efe7d8', .5), x, y, z, 10, p); for (let q = 0; q < 4; q++) blade(x, y + .075 * s, z, q * 1.7 + .4, .25 + (q % 2) * .2, (.15 + (q % 2) * .04) * s, .034 * s, gr, p);
    const pts = [[0, .075, 0], [.01, .24, .005], [.04, .37, .01], [.1, .44, .02], [.16, .45, .03]].map(([a, b, d]) => [x + a * s, y + b * s, z + d * s]); for (let q = 0; q < 4; q++) rod(pts[q], pts[q + 1], .0035 * s, R('#5f8a3c', .7), p, 4);
    for (const [a, b, d] of [[.045, .385, .012], [.085, .425, .03], [.125, .455, .012], [.165, .452, .04], [.19, .43, .02]]) { ico(.024 * s, wh, x + a * s, y + b * s, z + d * s, p, 0); ico(.008 * s, R('#c2417a', .5), x + a * s, y + b * s - .004, z + d * s + .02 * s, p, 0); } };

  /* ---------- furniture that several rooms share ---------- */
  // a tub chair: an upholstered shell turned most of the way round, a round seat, a low dark plinth; it faces local +z
  const TUB = [[.33, .05], [.39, .09], [.428, .26], [.43, .52], [.41, .64], [.372, .695], [.33, .69], [.306, .63], [.298, .44], [.3, .2]];
  function tubChair(x, z, r, fab, o = {}) { const g = grp(x, z, r), a0 = PI - 2.0, aL = 4.0;
    cyl(.27, .27, .05, oakK, 0, 0, 0, 20, g); latheS('tub', TUB, fab, 0, 0, 0, 30, g, a0, aL); capS('tub', TUB, fab, a0, 0, 0, 0, g); capS('tub', TUB, fab, a0 + aL, 0, 0, 0, g);
    latheS('tubseat', [[.001, .05], [.3, .05], [.31, .1], [.312, .34], [.3, .4], [.26, .425], [.001, .43]], fab, 0, 0, .02, 28, g);
    if (o.pillow) soft(.32, .2, .1, .045, R(o.pillow, .95), 0, .43, -.16, g, 2).rotation.x = -.32;
    return g; }
  // a low sofa with soft corners; it faces local +z. pillows: [colour, place along the sofa, tilt]
  function sofaS(x, z, r, W, fab, o = {}) { const g = grp(x, z, r), D = .92, n = o.seats || 2, cw = (W - .4) / n, sh = o.sh || .42; // sh: height of the seat (people sit at .48)
    box(W - .14, .07, D - .16, oakK, 0, 0, 0, g); soft(W, sh - .21, D, .07, fab, 0, .07, 0, g);
    for (let i = 0; i < n; i++) soft(cw - .015, .15, D - .26, .06, fab, -W / 2 + .2 + cw * (i + .5), sh - .15, .1, g);
    soft(W - .38, .4, .2, .09, fab, 0, sh - .08, -D / 2 + .15, g).rotation.x = -.13; for (const sd of [-1, 1]) soft(.2, sh - .06, D, .09, fab, sd * (W / 2 - .1), .2, 0, g);
    (o.pillows || []).forEach(([c, px, rz]) => soft(.4, .4, .13, .06, R(c, .95), px, sh + .02, -D / 2 + .34, g, 2).rotation.set(-.32, 0, rz || 0));
    return g; }
  // a round marble top on a fluted drum with brass rings
  function drumTable(x, z, rad, h) { const g = grp(x, z), rb = rad * .58, n = Math.round(rb * 2 * PI / .05);
    cyl(rb + .012, rb + .012, .02, brass, 0, 0, 0, 28, g); cyl(rb, rb, h - .06, oakK, 0, .02, 0, 24, g); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; k.flute(.021, h - .075, flute, Math.sin(a) * rb, .022, Math.cos(a) * rb, g, a); }
    cyl(rb + .02, rb + .02, .012, brass, 0, h - .052, 0, 28, g); k.cylS(rad, rad, .04, mwS, 0, h - .04, 0, 40, g); return g; }
  // a small table on one brass stem
  function stemTable(x, z, rad, h, top = mwS) { const g = grp(x, z); cyl(rad * .7, rad * .74, .016, brass, 0, 0, 0, 20, g); cyl(.013, .013, h - .04, brass, 0, .016, 0, 8, g); k.cylS(rad, rad, .026, top, 0, h - .026, 0, 32, g); return g; }
  // an arc lamp: a marble block, a brass bow, a brass dome with an opal globe; the bow reaches along local +x
  function arcLamp(x, z, r, reach = 1.5, top = 2.0) { const g = grp(x, z, r), A = 1.95; cbox(.32, .11, .22, .015, mw, 0, 0, 0, g); cyl(.02, .02, .03, brass, 0, .11, 0, 10, g); let p0 = [0, .12, 0];
    for (let i = 1; i <= 16; i++) { const a = i / 16 * A, q = [reach * (1 - Math.cos(a)) / (1 - Math.cos(A)), .12 + (top - .12) * Math.sin(a), 0]; rod(p0, q, .011, brass, g, 6); p0 = q; }
    const [tx, ty] = p0; rod([tx, ty, 0], [tx, ty - .1, 0], .004, brass, g, 4); latheS('arcdome', [[.02, .15], [.09, .14], [.155, .1], [.19, .03], [.196, 0], [.186, 0], [.15, .085], [.085, .125], [.02, .135]], brass, tx, ty - .25, 0, 28, g); noSh(ico(.075, opal, tx, ty - .2, 0, g, 2)); return g; }
  // a book lying flat: a cover with the pages showing along three sides
  const book = (x, y, z, ry, w, d, h, c, p) => { const g = grp(x, z, ry, y, p); cbox(w, h, d, .003, R(c, .7), 0, 0, 0, g); box(w - .01, h - .009, d + .002, M.paper, .006, .0045, 0, g); return g; };
  // stems with leaves in a vase: eucalyptus
  const stems = (x, y, z, n, hgt, p, col = ['#8a9a7b', '#7b8c6e', '#9aa98c']) => { for (let q = 0; q < n; q++) { const a = q * 2.4 + .5, lean = .08 + (q % 3) * .05, T = [x + Math.sin(a) * lean * 2.2, y + hgt * (.8 + (q % 2) * .2), z + Math.cos(a) * lean * 2.2]; rod([x, y, z], T, .0035, R('#6f6a52', .9), p, 4);
    for (let j = 2; j < 8; j++) { const t = j / 8, bx = x + (T[0] - x) * t, by = y + (T[1] - y) * t, bz = z + (T[2] - z) * t; for (const sd of [-1, 1]) { const lf = ico(.022, R(col[(q + j) % 3], .8), bx + Math.cos(a) * .028 * sd, by, bz - Math.sin(a) * .028 * sd, p, 0); lf.scale.set(1, .35, 1); lf.rotation.set(.5 * sd, a, .3); } } } };

  // a bar stool: brass pedestal and foot ring, a round leather seat with a low curved back; it faces local +z
  function barStool(x, z, r, fab, h = .78) { const g = grp(x, z, r), B = [[.185, h - .03], [.2, h + .02], [.205, h + .14], [.195, h + .2], [.175, h + .2], [.168, h + .14], [.165, h + .01]];
    cyl(.2, .21, .018, brass, 0, 0, 0, 24, g); cyl(.022, .026, h - .1, brass, 0, .018, 0, 10, g); tor(.165, .011, brass, 0, .3, 0, PI * 2, g, 6, 24).rotation.x = PI / 2; for (const a of [0, 2.094, 4.188]) rod([0, .3, 0], [Math.sin(a) * .165, .3, Math.cos(a) * .165], .008, brass, g, 5);
    latheS('bstseat' + h, [[.001, h - .08], [.17, h - .08], [.19, h - .06], [.195, h - .02], [.18, h], [.001, h + .004]], fab, 0, 0, 0, 24, g);
    latheS('bstback' + h, B, fab, 0, 0, 0, 20, g, PI - 1.25, 2.5); capS('bstback' + h, B, fab, PI - 1.25, 0, 0, 0, g); capS('bstback' + h, B, fab, PI + 1.25, 0, 0, 0, g); return g; }
  // a pendant with a smooth dome and a glowing globe inside; y is the underside of the shade, the cord runs to the ceiling
  function pendantS(x, z, y, col, sc = 1) { const g = grp(x, z); noSh(box(.006, 2.8 - y - .17 * sc, .006, M.black, 0, y + .17 * sc, 0, g)); cyl(.02 * sc, .03 * sc, .04 * sc, brass, 0, y + .15 * sc, 0, 10, g);
    const sh = latheS('pdS', [[.02, .16], [.07, .152], [.13, .125], [.185, .07], [.215, .012], [.222, 0], [.212, 0], [.2, .02], [.17, .068], [.12, .112], [.065, .138], [.02, .145]], col, 0, y, 0, 28, g); sh.scale.setScalar(sc); noSh(sh); noSh(ico(.05 * sc, opal, 0, y + .055 * sc, 0, g, 1)); return g; }
  // a floor lamp: marble foot, brass stem, an opal globe in a brass collar
  function floorLampS(x, z, h = 1.55) { const g = grp(x, z); k.cylS(.17, .18, .035, mwS, 0, 0, 0, 28, g); cyl(.012, .012, h - .17, brass, 0, .035, 0, 8, g); cyl(.05, .03, .04, brass, 0, h - .15, 0, 12, g); noSh(ico(.15, opal, 0, h, 0, g, 2)); return g; }
  const pouf = (x, z, fab, sc = 1) => { const o = latheS('pouf', [[.001, 0], [.2, 0], [.235, .02], [.255, .07], [.262, .16], [.258, .25], [.24, .32], [.2, .36], [.12, .374], [.001, .376]], fab, x, 0, z, 28); o.scale.setScalar(sc); return o; };
  // a tufted rug: soft fields of colour, a few drawn arcs, a pale border; every seed gives another composition
  const rugMat = (seed, base, cols) => ctexMat(780, 600, (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(W * (.15 + hsh(seed + i * 3.1) * .7), H * (.15 + hsh(seed + i * 5.3) * .7), W * (.12 + hsh(seed + i * 7.7) * .2), H * (.14 + hsh(seed + i * 9.1) * .22), hsh(seed + i) * 3, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(70,50,34,.7)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a0 = hsh(seed + 60 + i) * 6; c.beginPath(); c.ellipse(W * (.2 + hsh(seed + 20 + i * 2.3) * .6), H * (.2 + hsh(seed + 30 + i * 4.1) * .6), W * (.2 + hsh(seed + 40 + i) * .2), H * (.24 + hsh(seed + 50 + i) * .2), .2, a0, a0 + 2.2); c.stroke(); }
    for (let i = 0; i < 9000; i++) { c.fillStyle = i % 2 ? 'rgba(255,250,240,.09)' : 'rgba(70,52,36,.07)'; c.fillRect(hsh(i * 1.37) * W, hsh(i * 2.11 + 5) * H, 2, 2); }
    c.strokeStyle = 'rgba(232,222,204,.9)'; c.lineWidth = 7; c.strokeRect(16, 16, W - 32, H - 32); }, 0, 1);
  // overhead, for walk mode: a walnut slat raft lit along its edges (slats run across the short side), and a plaster disc with a halo
  const haloM = ctexAlpha(128, 128, (c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H / 2, W * .33, W / 2, H / 2, W * .5); g.addColorStop(0, 'rgba(255,214,150,.75)'); g.addColorStop(.4, 'rgba(255,205,135,.26)'); g.addColorStop(1, 'rgba(255,200,130,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }, { emissive: '#ffd9a0', ei: .85, rough: 1 });
  const slatRaft = (xc, zc, w, d, y = 2.64, pitch = .113) => inBucket('ceil', () => { const lx = w >= d, n = Math.round((lx ? w : d) / pitch); noSh(box(w, .02, d, R('#241812', .8), xc, y + .05, zc));
    for (let i = 0; i <= n; i++) { const t = -.5 + i / n; noSh(lx ? box(.05, .05, d, wal, xc + t * (w - .05), y, zc) : box(w, .05, .05, wal, xc, y, zc + t * (d - .05))); }
    for (const sd of [-1, 1]) { noSh(box(w, .014, .014, led, xc, y + .06, zc + sd * (d / 2 + .012))); noSh(box(.014, .014, d, led, xc + sd * (w / 2 + .012), y + .06, zc)); } });
  const ceilDisc = (x, z, rad) => inBucket('ceil', () => { noSh(cyl(rad, rad, .07, ceilP, x, 2.66, z, 48)); pic(rad * 2.85, rad * 2.85, haloM, x, 2.792, z, 0).rotation.x = PI / 2; });

  // a small tub chair for a table or a desk: four brass legs, a round seat, a low curved back; it faces local +z
  function dineTub(x, z, r, fab) { const g = grp(x, z, r), B = [[.235, .33], [.268, .37], [.285, .5], [.283, .7], [.268, .78], [.245, .8], [.226, .78], [.22, .7], [.222, .47]];
    for (const a of [.6, 2.54, 3.74, 5.68]) rod([Math.sin(a) * .2, 0, Math.cos(a) * .2], [Math.sin(a) * .17, .32, Math.cos(a) * .17], .013, brass, g, 6, .017);
    latheS('dtseat', [[.001, .3], [.22, .3], [.245, .32], [.25, .41], [.235, .455], [.19, .47], [.001, .475]], fab, 0, 0, .015, 20, g);
    latheS('dtback', B, fab, 0, 0, 0, 16, g, PI - 1.75, 3.5); capS('dtback', B, fab, PI - 1.75, 0, 0, 0, g); capS('dtback', B, fab, PI + 1.75, 0, 0, 0, g); return g; }
  // a bar cart: brass frame on castors, two marble shelves, a decanter, bottles and glasses
  function barCart(x, z, r) { const g = grp(x, z, r), am = R('#8a5320', .15);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { rod([sx * .34, .07, sz * .19], [sx * .34, .84, sz * .19], .011, brass, g, 6); tor(.035, .012, R('#2a2420', .5), sx * .34, .035, sz * .19, PI * 2, g, 5, 12); }
    for (const y of [.26, .74]) { box(.7, .02, .4, mw, 0, y, 0, g); for (const sz of [-1, 1]) rod([-.34, y + .05, sz * .19], [.34, y + .05, sz * .19], .007, brass, g, 5); for (const sx of [-1, 1]) rod([sx * .34, y + .05, -.19], [sx * .34, y + .05, .19], .007, brass, g, 5); }
    rod([.34, .84, -.19], [.42, .9, -.19], .009, brass, g, 5); rod([.34, .84, .19], [.42, .9, .19], .009, brass, g, 5); rod([.42, .9, -.19], [.42, .9, .19], .011, brass, g, 6);
    latheS('decanter', [[.001, .012], [.05, .012], [.062, .03], [.064, .09], [.05, .12], [.026, .15], [.018, .19], [.024, .205], [.016, .2], [.012, .16]], am, -.2, .748, .02, 20, g); ico(.02, R('#d9d2c0', .15), -.2, .973, .02, g, 1);
    for (const [bx, bz] of [[-.02, .08], [.08, .06], [.03, -.06]]) { noSh(cyl(.03, .026, .07, M.glassT, bx, .76, bz, 12, g)); }
    latheS('icebucket', [[.001, 0], [.055, 0], [.07, .02], [.08, .13], [.074, .13], [.064, .03], [.001, .025]], brassD, .22, .76, -.03, 20, g);
    for (const [bx, c, h] of [[-.2, '#23402e', .26], [-.07, '#2a2420', .24], [.06, '#6e2a22', .27], [.2, '#b8842c', .23]]) { cyl(.034, .036, h, R(c, .2), bx, .28, 0, 10, g); cyl(.013, .015, .07, R(c, .2), bx, .28 + h, 0, 6, g); cyl(.015, .015, .014, brass, bx, .35 + h, 0, 6, g); box(.05, h * .4, .003, R('#efe6d2', .8), bx, .28 + h * .25, .036, g); }
    return g; }

  // a smooth cylinder on its side, centred on yc (lay() gives a faceted one)
  const layS = (r, len, m, x, yc, z, ax, p, seg = 16) => { const o = k.cylS(r, r, len, m, x, yc - len / 2, z, seg, p); if (ax === 'x') o.rotation.z = PI / 2; else o.rotation.x = PI / 2; return o; };
  // a Chesterfield: arms and back equally high and rolled outwards, a buttoned back, loose seat cushions, brass rosettes on the arm fronts; it faces local +z
  function sofaC(x, z, r, W, lea, n = 3, pillows = []) { const g = grp(x, z, r), D = .95, ar = .12, sw = W - .4, cw = sw / n, btn = R('#3d2214', .5), m = Math.round(sw / .25);
    for (const fx of n > 2 ? [-1, 0, 1] : [-1, 1]) for (const fz of [-1, 1]) cyl(.042, .032, .07, oakK, fx * (W / 2 - .1), 0, fz * (D / 2 - .1), 10, g);
    soft(W - .04, .2, D - .06, .05, lea, 0, .07, 0, g); box(W - .1, .012, D - .12, brass, 0, .066, 0, g);
    for (let i = 0; i < n; i++) soft(cw - .012, .17, D - .37, .06, lea, -sw / 2 + cw * (i + .5), .262, .1, g);
    soft(W - .3, .4, .2, .07, lea, 0, .24, -D / 2 + .13, g).rotation.x = -.08; layS(ar, W - .02, lea, 0, .625, -D / 2 + ar, 'x', g);
    for (const sd of [-1, 1]) { soft(.2, .53, D - .04, .07, lea, sd * (W / 2 - .1), .07, .01, g); layS(ar, D - .02, lea, sd * (W / 2 - ar), .625, 0, 'z', g);
      noSh(tor(.082, .006, brass, sd * (W / 2 - ar), .625, D / 2 - .008, PI * 2, g, 4, 18)); ico(.02, btn, sd * (W / 2 - ar), .625, D / 2 - .012, g, 0);
      for (const bz of [-.08, .2]) ico(.019, btn, sd * (W / 2 - .204), .47, bz, g, 0); }
    for (let i = 0; i < m; i++) ico(.019, btn, -sw / 2 + (i + .5) * sw / m, .56, -D / 2 + .222, g, 0); for (let i = 1; i < m; i++) ico(.019, btn, -sw / 2 + i * sw / m, .44, -D / 2 + .232, g, 0);
    pillows.forEach(([c, px, rz]) => soft(.42, .42, .13, .06, R(c, .95), px, .45, -.1, g, 2).rotation.set(-.3, 0, rz || 0));
    return g; }

  // a bench: a soft seat on a brass frame
  function benchS(x, z, r, w, fab) { const g = grp(x, z, r); soft(w, .14, .42, .05, fab, 0, .3, 0, g); box(w - .06, .025, .38, brass, 0, .275, 0, g);
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) rod([sx * (w / 2 - .08), 0, sz * .16], [sx * (w / 2 - .08), .275, sz * .16], .012, brass, g, 6); rod([sx * (w / 2 - .08), .08, -.16], [sx * (w / 2 - .08), .08, .16], .007, brass, g, 5); } return g; }
  // a console table against a wall: marble on a brass frame, a small lamp, something green; it faces local +z
  function consoleS(x, z, r, w) { const g = grp(x, z, r); box(w, .03, .3, mw, 0, .8, 0, g); box(w - .04, .012, .26, brass, 0, .788, 0, g);
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) rod([sx * (w / 2 - .04), 0, sz * .11], [sx * (w / 2 - .04), .788, sz * .11], .011, brass, g, 6); rod([sx * (w / 2 - .04), .12, -.11], [sx * (w / 2 - .04), .12, .11], .007, brass, g, 5); } rod([-(w / 2 - .04), .12, 0], [w / 2 - .04, .12, 0], .007, brass, g, 5);
    cyl(.05, .06, .012, brass, -w / 2 + .2, .83, 0, 14, g); cyl(.008, .008, .2, brass, -w / 2 + .2, .842, 0, 6, g); noSh(ico(.075, opal, -w / 2 + .2, 1.11, 0, g, 1)); orchid(w / 2 - .26, .83, 0, .95, g); book(.02, .83, .0, .15, .26, .2, .026, '#2b2a28', g); book(.03, .856, .0, -.2, .22, .17, .02, '#efe9dd', g); return g; }

  // an olive tree in a stone pot; n leaves on each of its six branches
  function olive(x, z, ry, y = 0, n = 30) { const g = grp(x, z, ry, y), bark = R('#6b5a48', .9), ol = ['#7f8f66', '#93a07a', '#6c7c58']; latheS('wcpot', [[.001, 0], [.17, 0], [.215, .03], [.25, .1], [.268, .22], [.27, .32], [.258, .42], [.25, .46], [.225, .46], [.215, .42], [.2, .4], [.001, .4]], trav, 0, 0, 0, 28, g); cyl(.2, .2, .01, M.soil, 0, .4, 0, 12, g);
    rod([0, .4, 0], [.03, .95, .02], .03, bark, g, 6, .022); rod([.03, .95, .02], [-.05, 1.35, 0], .022, bark, g, 6, .015);
    const B = [[[-.05, 1.35, 0], [-.32, 1.78, .12]], [[-.05, 1.35, 0], [.24, 1.84, -.14]], [[.03, .95, .02], [.34, 1.5, .22]], [[-.05, 1.35, 0], [-.02, 2.0, -.06]], [[.03, 1.1, .02], [-.3, 1.46, -.22]], [[-.05, 1.35, 0], [.1, 1.72, .3]]];
    B.forEach(([a, b], q) => { rod(a, b, .013, bark, g, 5, .005); for (let j = 0; j < n; j++) { const t = .3 + (j % 10) / 10 * .75, ang = j * 2.39996 + q, el = -.35 + (j % 5) * .28, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t, pz = a[2] + (b[2] - a[2]) * t, L = .12 + (j % 3) * .03;
      rod([px, py, pz], [px + Math.sin(ang) * Math.cos(el) * L, py + Math.sin(el) * L, pz + Math.cos(ang) * Math.cos(el) * L], .017, R(ol[(j + q) % 3], .8), g, 4, .002); } }); return g; }

  { /* ---------- reception and lobby: a lounge to wait in, light over the desk, the ampersand in brass ---------- */
    // the desk is restyled in props2.js (dark fluted oak, marble top); here its light strip and the wash on the floor
    const D = grp(1.15, 3.2, 0);
    for (const [px, pz, ry, L] of [[0, 0, 0, 1.9], [-1.3, -.19, -.5, .8], [1.3, -.19, .5, .8]]) { const q = grp(px, pz, ry, 0, D); pic(L, .55, glowM, 0, .017, .335, 0, q).rotation.set(-PI / 2, 0, PI); noSh(box(L - .06, .008, .012, led, 0, .07, .052, q)); }
    // five brass tubes over the counter, hung at different heights
    [2.02, 1.9, 2.1, 1.94, 2.06].forEach((y, i) => { const x = .25 + i * .45, z = 3.05; noSh(box(.006, 2.8 - y - .34, .006, M.black, x, y + .34, z)); cyl(.012, .012, .03, brass, x, y + .31, z, 8); cyl(.036, .036, .28, brass, x, y + .035, z, 16); noSh(cyl(.031, .034, .04, opal, x, y, z, 14)); });

    // the lounge: a tufted rug, a bouclé sofa, two cognac tub chairs, a marble drum table, an arc lamp
    const rugM = ctexMat(780, 600, (c, W, H) => { c.fillStyle = '#b7a58c'; c.fillRect(0, 0, W, H);
      const blob = (x, y, rx, ry, rot, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(W * x, H * y, W * rx, H * ry, rot, 0, 7); c.fill(); };
      blob(.26, .36, .3, .34, .3, 'rgba(226,214,194,.95)'); blob(.8, .74, .3, .36, -.4, 'rgba(158,96,62,.75)'); blob(.7, .2, .16, .2, .5, 'rgba(104,108,78,.7)'); blob(.34, .86, .2, .16, -.2, 'rgba(84,62,46,.6)'); blob(.52, .52, .12, .16, 0, 'rgba(236,226,208,.9)');
      c.strokeStyle = 'rgba(70,50,34,.7)'; c.lineWidth = 3; c.lineCap = 'round'; for (const [x, y, r, a0, a1] of [[.26, .36, .36, -.6, 1.5], [.8, .74, .4, 2.6, 4.6], [.52, .52, .2, .3, 2.2]]) { c.beginPath(); c.ellipse(W * x, H * y, W * r, H * r * 1.15, .2, a0, a1); c.stroke(); }
      for (let i = 0; i < 9000; i++) { c.fillStyle = i % 2 ? 'rgba(255,250,240,.09)' : 'rgba(70,52,36,.07)'; c.fillRect(hsh(i * 1.37) * W, hsh(i * 2.11 + 5) * H, 2, 2); } // the pile
      c.strokeStyle = 'rgba(232,222,204,.9)'; c.lineWidth = 7; c.strokeRect(16, 16, W - 32, H - 32); }, 0, 1);
    noSh(box(3.7, .014, 2.9, rugM, 1.0, .012, 5.8));
    const cog = R('#a9683c', .6);
    sofaS(-.52, 5.75, PI / 2, 2.1, boucle, { pillows: [['#a8553a', -.62, .12], ['#e3d8c4', -.18, -.1], ['#7b7c55', .66, -.14]] });
    { const g = grp(-.52, 5.75, PI / 2), th = ctexMat(128, 128, (c, W, H) => { c.fillStyle = '#b08a62'; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(244,236,220,.55)' : 'rgba(90,62,40,.4)'; c.fillRect(i * 16 + 4, 0, 4, H); c.fillRect(0, i * 16 + 4, W, 4); } }, 0, 1);
      soft(.42, .05, .34, .022, th, -.6, .42, .16, g, 2).rotation.y = .12; soft(.4, .035, .32, .016, th, -.6, .468, .16, g, 2).rotation.y = .2; } // a folded plaid on the seat
    tubChair(.72, 6.9, PI - .22, cog, { pillow: '#efe8da' }); tubChair(1.72, 6.9, PI + .22, cog, { pillow: '#efe8da' });
    drumTable(.95, 5.6, .5, .36);
    { const g = grp(.95, 5.6, .3, .36); book(-.16, 0, .12, .2, .3, .22, .03, '#efe9dd', g); book(-.15, .03, .12, .5, .26, .2, .026, '#2b2a28', g); book(-.15, .056, .12, .1, .22, .17, .022, '#a8553a', g);
      latheS('lobvase', [[.001, 0], [.055, 0], [.08, .012], [.1, .04], [.112, .08], [.116, .12], [.112, .16], [.098, .2], [.078, .235], [.055, .265], [.04, .29], [.035, .31], [.039, .328], [.034, .332], [.028, .31], [.02, .28]], R('#2e2925', .35), .17, 0, -.17, 28, g); stems(.17, .3, -.17, 5, .5, g);
      cyl(.115, .115, .012, brassD, .1, 0, .22, 22, g); candle(.07, .012, .21, .04, .07, R('#efe7d8', .5), g); latheS('lobbowl', [[.03, 0], [.05, .008], [.062, .03], [.058, .03], [.045, .014], [.001, .01]], trav, .16, .012, .25, 18, g); }
    stemTable(1.22, 7.16, .19, .52); { const g = grp(1.22, 7.16, .4, .52); cyl(.06, .06, .008, M.ceramic, .03, 0, .02, 16, g); latheS('lobcup', [[.001, 0], [.026, 0], [.036, .012], [.04, .05], [.036, .05], [.03, .016], [.001, .012]], M.ceramic, .03, .008, .02, 16, g); cyl(.029, .029, .003, R('#3a2416', .3), .03, .05, .02, 12, g); book(-.06, 0, -.03, .7, .2, .15, .012, '#efe9dd', g); }
    arcLamp(-.62, 7.16, .72, 1.55, 2.0);

    // a round inlay in the marble floor where the routes cross: a compass star with the monogram, a ring of real brass around it
    { const m = pic(1.9, 1.9, ctexAlpha(1024, 1024, drawMedallion, { test: .5, rough: .36 }), 3.9, .0135, 5.75, 0); m.rotation.x = -PI / 2; m.castShadow = false; const t = tor(.95, .006, brass, 3.9, .0145, 5.75, PI * 2, null, 4, 72); t.rotation.x = PI / 2; t.castShadow = false; }
    // the ampersand of W&V in brass on a slim marble plinth, against the glass of the directors' room
    { const g = grp(4.98, 2.6, 0), S = .6, A = [[.96, 0], [.62, .36], [.36, .64], [.27, .78], [.3, .92], [.44, 1], [.58, .94], [.62, .8], [.52, .66], [.3, .5], [.12, .34], [.06, .2], [.12, .07], [.3, 0], [.5, .03], [.7, .18], [.86, .4], [.94, .52]].map(([x, y]) => [(x - .5) * S, .985 + .03 + y * S, 0]);
      box(.36, .95, .36, mwT, 0, 0, 0, g); box(.39, .02, .39, brass, 0, .95, 0, g); box(.3, .015, .12, brass, 0, .97, 0, g);
      for (let i = 0; i < A.length - 1; i++) { rod(A[i], A[i + 1], .03, brass, g, 10); ico(.03, brass, A[i + 1][0], A[i + 1][1], 0, g, 1); } ico(.03, brass, A[0][0], A[0][1], 0, g, 1); }

    slatRaft(1.15, 3.05, 3.4, 1.7); ceilDisc(1.0, 5.8, 1.65); // overhead, in walk mode: slats over the desk, a plaster disc over the lounge
    // a mat inside the door
    { const m = ctexMat(380, 170, (c, W, H) => { c.fillStyle = '#2b2927'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.16)'; c.fillRect(hsh(i * 1.9) * W, hsh(i * 3.3 + 2) * H, 2, 3); }
        c.fillStyle = '#d9cbb0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '500 92px Jost, Helvetica, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '10px'; c.fillText('W&V', W / 2 + 5, H / 2 + 6); if ('letterSpacing' in c) c.letterSpacing = '0px'; }, 0, 1);
      noSh(box(1.9, .012, .85, m, 2.0, .012, 8.42)); for (const z of [7.99, 8.85]) noSh(box(1.93, .016, .016, brass, 2.0, .012, z)); for (const x of [1.043, 2.957]) noSh(box(.016, .016, .86, brass, x, .012, 8.42)); }
  }

  { /* ---------- lounge and bar: dark oak, marble and brass at the bar, a deep sofa by the wall ---------- */
    const cog = R('#a9683c', .6), mocha = R('#7c5c49', .9), olive = R('#6f7150', .9);
    // the counter (bodies and bottles are in world.js): fluted front, brass bands and kick plate, light under the lip and on the floor
    const C = grp(-12.55, -7.35, PI / 2);
    for (let i = 0; i < 64; i++) k.flute(.02, .86, flute, -1.47 + i * 2.94 / 63, .12, .252, C);
    for (const y of [.1, .985]) box(3.0, .018, .03, brass, 0, y, .256, C); box(3.0, .1, .012, brassD, 0, 0, .257, C);
    noSh(box(2.9, .01, .014, led, 0, 1.006, .31, C)); pic(3.0, .55, glowM, 0, .017, .53, 0, C).rotation.set(-PI / 2, 0, PI);
    // the back bar: a light strip under every shelf and along the mirror, a fluted front beside the coolers
    const Bk = grp(-13.62, -7.35, PI / 2);
    for (let q = 0; q < 3; q++) noSh(box(2.76, .008, .012, led, 0, 1.228 + q * .32, -.12, Bk)); noSh(box(2.76, .008, .012, led, 0, .945, -.135, Bk));
    for (let i = 0; i < 35; i++) k.flute(.019, .78, flute, -1.38 + i * .046, .06, .182, Bk); box(1.62, .016, .02, brass, -.6, .845, .185, Bk);
    // four stools, three brass lamps over the counter, three green ones over the pool table
    for (const z of [-8.35, -7.65, -6.95, -6.25]) barStool(-11.98, z, -PI / 2, cog);
    for (const dz of [-.8, 0, .8]) pendantS(-12.5, -7.35 + dz, 1.92, brass, .62);
    for (const dx of [-.75, 0, .75]) pendantS(-9.9 + dx, -6.6, 1.75, R('#1f3b2c', .25), .8);

    // the sofa group by the north wall: people sit on this sofa, so its seat is at their height
    noSh(box(4.8, .014, 3.1, rugMat(7, '#a48c6c', ['rgba(214,200,178,.95)', 'rgba(120,74,50,.8)', 'rgba(104,108,78,.7)', 'rgba(84,62,46,.55)', 'rgba(236,226,208,.9)']), -4.0, .012, -7.15));
    sofaS(-4.0, -8.3, 0, 3.0, mocha, { seats: 3, sh: .48, pillows: [['#e3d8c4', -1.3, .2], ['#a8553a', 0, -.1], ['#8f9069', 1.3, -.2]] });
    tubChair(-6.1, -6.9, PI / 2 - .2, olive, { pillow: '#e3d8c4' }); tubChair(-1.95, -6.9, -PI / 2 + .2, olive, { pillow: '#e3d8c4' });
    drumTable(-4.0, -6.95, .55, .38);
    { const g = grp(-4.0, -6.95, -.4, .38), am = R('#8a5320', .15); book(.2, 0, .16, .3, .3, .22, .03, '#2b2a28', g); book(.21, .03, .16, -.1, .25, .19, .024, '#efe9dd', g);
      cyl(.16, .16, .012, brassD, -.16, 0, -.1, 24, g); latheS('decanter', [[.001, .012], [.05, .012], [.062, .03], [.064, .09], [.05, .12], [.026, .15], [.018, .19], [.024, .205], [.016, .2], [.012, .16]], am, -.2, 0, -.14, 20, g); ico(.02, R('#d9d2c0', .15), -.2, .225, -.14, g, 1);
      for (const [x, z] of [[-.1, -.02], [-.22, -.02]]) { noSh(cyl(.03, .026, .07, M.glassT, x, .012, z, 12, g)); cyl(.026, .023, .025, am, x, .014, z, 10, g); }
      latheS('lobbowl', [[.03, 0], [.05, .008], [.062, .03], [.058, .03], [.045, .014], [.001, .01]], trav, .05, 0, -.26, 18, g); }
    floorLampS(-2.05, -8.45);
    // the reading corner by the window, and three poufs by the tree
    tubChair(-12.6, -1.5, PI / 2 + .6, cog, { pillow: '#e9dfcb' }); floorLampS(-13.3, -.6);
    pouf(-10.9, -1.0, R('#a8553a', .9)); pouf(-9.8, -1.25, olive, .92); pouf(-10.7, -2.2, boucle, .85);
    slatRaft(-12.75, -7.35, 2.35, 3.3); ceilDisc(-4.0, -7.2, 1.9);
  }

  { /* ---------- directors: a marble wall behind the dashboard, a leather lounge with a fire table by the windows ---------- */
    // two book-matched slabs behind the screen, brass along the edges, light washing down from the top
    for (const sd of [-1, 1]) { const sl = box(1.25, 2.45, .012, mwT, 10 + sd * .625, 0, .097); if (sd > 0) sl.scale.x = -1; box(.014, 2.45, .02, brass, 10 + sd * 1.257, 0, .1); } box(2.53, .014, .02, brass, 10, 2.45, .1); box(.006, 2.45, .004, brass, 10, 0, .105);
    noSh(box(2.4, .012, .012, led, 10, 2.425, .112)); pic(2.46, .7, glowM, 10, 2.09, .1045, 0).rotation.z = PI;
    cbox(2.24, .014, .47, .004, mw, 10.0, .78, .34);                                                                  // a marble top on the sideboard
    // light in the bookcases: a strip at the top of every shelf
    for (const bx of [7.0, 13.0]) for (let i = 1; i <= 5; i++) noSh(box(1.56, .008, .012, led, bx, .08 + i * .397 - .036, .29 - .13));
    // the lounge by the windows: two Chesterfields in an L that look out over the garden, a marble fire table between them, a club chair, the bar cart within reach
    const lea = R('#74421f', .36);
    noSh(box(3.75, .014, 2.6, rugMat(13, '#cbbda3', ['rgba(240,232,216,.9)', 'rgba(52,84,68,.72)', 'rgba(150,92,56,.6)', 'rgba(96,74,56,.42)', 'rgba(232,222,204,.85)']), 11.72, .012, 6.85));
    sofaC(11.75, 5.78, 0, 2.5, lea, 3, [['#e9dfcb', -.78, .1], ['#3f5a49', .8, -.12]]); sofaC(10.02, 7.12, PI / 2, 1.9, lea, 2, [['#3f5a49', .5, .1], ['#e9dfcb', -.52, -.1]]);
    tubChair(13.0, 7.5, -PI / 2 - .42, lea, { pillow: '#e9dfcb' });
    consoleS(11.75, 5.13, PI, 1.7);                                                                                  // a console behind the long sofa, towards the desks
    { // the fire table: a block of warm marble on a brass foot, a line of flames between two panes of glass
      const g = grp(11.85, 7.12, 0), as = R('#141210', .8), st = R('#2b2622', .9); box(1.14, .05, .48, brass, 0, 0, 0, g); cbox(1.3, .3, .64, .012, mw, 0, .05, 0, g); box(.9, .012, .2, as, 0, .345, 0, g);
      for (let i = 0; i < 11; i++) ico(.021 + (i % 3) * .004, st, -.4 + i * .08, .372, i % 2 ? .035 : -.03, g, 0);
      [[-.36, .08], [-.27, .12], [-.17, .1], [-.07, .15], [.03, .11], [.13, .14], [.23, .1], [.32, .13], [.39, .07]].forEach(([fx, h], i) => { noSh(cone(.03, h, flame, fx, .366, i % 2 ? .012 : -.012, 6, g)); noSh(cone(.016, h * .6, opal, fx, .366, i % 2 ? .012 : -.012, 5, g)); });
      for (const sz of [-1, 1]) noSh(box(.94, .12, .006, M.glassT, 0, .35, sz * .112, g)); for (const sx of [-1, 1]) noSh(box(.006, .12, .23, M.glassT, sx * .47, .35, 0, g));
      cyl(.085, .085, .01, brassD, -.56, .35, .12, 20, g); for (const [gx, gz] of [[-.585, .1], [-.535, .14]]) { noSh(cyl(.03, .026, .07, M.glassT, gx, .36, gz, 12, g)); cyl(.026, .023, .022, amber, gx, .362, gz, 10, g); }
      book(.56, .35, -.1, .2, .26, .2, .028, '#3f5a49', g); book(.555, .378, -.1, -.15, .22, .17, .022, '#efe9dd', g); candle(.55, .35, .17, .034, .07, R('#efe7d8', .5), g); }
    arcLamp(13.42, 8.56, 2.39, 1.5, 2.0);
    barCart(13.45, 6.02, -PI / 2);
    { // a golf bag beside the putting green
      const g = grp(11.12, 8.5, .4), gl = R('#2f4a3c', .5), g2 = R('#a9683c', .5); k.cylS(.115, .1, .8, gl, 0, .03, 0, 18, g).rotation.z = -.06; cyl(.105, .11, .03, oakK, 0, 0, 0, 14, g); for (const y of [.2, .62]) cyl(.118, .118, .022, g2, .003 + y * .06, y, 0, 18, g); cyl(.124, .118, .05, g2, .05, .79, 0, 18, g); cyl(.1, .1, .004, R('#14110f', .9), .052, .838, 0, 14, g); soft(.1, .24, .15, .03, gl, .1, .3, 0, g);
      [[-.03, .02, 1.16, 0], [.04, .04, 1.1, 1], [.05, -.04, 1.2, 2], [-.04, -.04, 1.06, 3]].forEach(([cx, cz, top, i]) => { rod([cx + .05, .8, cz], [cx + .06, top, cz], .006, M.steel, g, 5); if (i % 2) ico(.04, R('#1c1d20', .3, .4), cx + .065, top + .02, cz, g, 1).scale.set(1.2, .8, 1); else cbox(.075, .03, .022, .006, M.steel, cx + .08, top, cz, g).rotation.z = .5; }); }
    ceilDisc(11.75, 6.9, 1.7);
  }

  { /* ---------- canteen: Robin's coffee bar in the corner by the window (Robin itself is in fun.js; the kitchen and the island stay as they are) ---------- */
    const cog = R('#a9683c', .6), blk = R('#1b1b1d', .35, .6), st = M.steel, B = grp(12.85, -2.95, 0);
    // the bar: dark fluted oak on a brass plinth, a marble top, light under the lip; a return along the wall for the machine
    box(1.86, .07, .44, brassD, 0, 0, 0, B); box(1.9, .95, .5, oakK, 0, .07, 0, B); for (let i = 0; i < 40; i++) k.flute(.02, .93, flute, -.93 + (i + .5) * 1.86 / 40, .075, .252, B); for (let j = 0; j < 10; j++) k.flute(.02, .93, flute, -.952, .075, -.225 + (j + .5) * .045, B, -PI / 2);
    box(1.91, .014, .512, brass, 0, 1.006, .002, B); cbox(1.96, .04, .66, .006, mw, -.03, 1.02, .02, B); noSh(box(1.84, .008, .012, led, 0, .998, .3, B)); pic(1.9, .55, glowM, 0, .017, .53, 0, B).rotation.set(-PI / 2, 0, PI);
    rod([-.9, .2, .34], [.9, .2, .34], .014, brass, B, 8); for (const x of [-.8, 0, .8]) rod([x, .2, .27], [x, .2, .34], .009, brass, B, 5);
    box(.52, .95, .85, oakK, .69, .07, -.675, B); box(.48, .07, .81, brassD, .69, 0, -.675, B); cbox(.54, .04, .79, .006, mw, .68, 1.02, -.705, B); for (const y of [.42, .74]) rod([.425, y, -.95], [.425, y, -.4], .006, brass, B, 5);
    // a second arm on the side of the tables closes the bar: Robin stands inside, people order across the counter
    box(.45, .95, .9, oakK, -.725, .07, -.7, B); box(.41, .07, .86, brassD, -.725, 0, -.7, B); cbox(.54, .04, .86, .006, mw, -.74, 1.02, -.74, B); for (let j = 0; j < 20; j++) k.flute(.02, .93, flute, -.952, .075, -1.15 + (j + .5) * .045, B, -PI / 2);
    for (let j = 0; j < 10; j++) k.flute(.02, .93, flute, -.95 + (j + .5) * .045, .075, -1.152, B, PI); noSh(box(.012, .008, .84, led, -1.0, .998, -.72, B));
    cyl(.056, .05, .008, M.ceramic, -.8, 1.06, -.75, 14, B); cyl(.04, .03, .052, M.ceramic, -.8, 1.068, -.75, 14, B); cyl(.034, .034, .003, R('#8a5a34', .4), -.8, 1.118, -.75, 12, B);
    { // the espresso machine: two groups, a cup rail, steam wands; its back faces the window
      const g = grp(.69, -.74, -PI / 2, 1.06, B); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(.018, .018, .03, blk, sx * .24, 0, sz * .15 - .02, 8, g);
      cbox(.56, .3, .4, .02, blk, 0, .03, -.02, g); box(.5, .2, .008, st, 0, .1, .182, g); cbox(.57, .02, .42, .006, st, 0, .33, -.02, g); box(.5, .08, .11, st, 0, .23, .2, g);
      for (const sx of [-1, 1]) { cyl(.04, .04, .04, blk, sx * .13, .19, .205, 12, g); cyl(.036, .03, .028, st, sx * .13, .162, .205, 12, g); rod([sx * .13, .176, .24], [sx * .17, .16, .37], .011, blk, g, 6); cyl(.026, .02, .04, M.ceramic, sx * .13, .07, .25, 10, g);
        rod([sx * .255, .27, .19], [sx * .3, .1, .29], .007, st, g, 5); lay(.024, .008, M.whiteLac, sx * .05, .15, .19, 'z', g, 12); noSh(tor(.025, .004, brass, sx * .05, .15, .195, PI * 2, g, 4, 12)); }
      cbox(.52, .035, .16, .006, st, 0, .03, .26, g); box(.48, .004, .13, R('#2a2c30', .5, .6), 0, .066, .26, g);
      for (const sx of [-1, 1]) rod([sx * .27, .35, -.22], [sx * .27, .39, .16], .005, brass, g, 4); rod([-.27, .39, .16], [.27, .39, .16], .005, brass, g, 4); for (let i = 0; i < 8; i++) cyl(.026, .032, .05, M.ceramic, -.19 + (i % 4) * .127, .35, -.12 + Math.floor(i / 4) * .14, 10, g);
      box(.5, .22, .008, R('#efe6d2', .3), 0, .07, -.224, g); box(.5, .012, .01, brass, 0, .3, -.224, g);
      pic(.34, .1, ctexMat(512, 150, (c, W, H) => { c.fillStyle = '#efe6d2'; c.fillRect(0, 0, W, H); c.fillStyle = '#8a6a2e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 60px Jost, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '10px'; c.fillText('W&V ESPRESSO', W / 2 + 5, H / 2 + 4); if ('letterSpacing' in c) c.letterSpacing = '0px'; }, 0, .35), 0, .18, -.229, PI, g); }
    { // the grinder beside it
      const g = grp(.69, -.37, -PI / 2, 1.06, B); cbox(.13, .24, .17, .015, blk, 0, 0, 0, g); noSh(cyl(.07, .045, .13, M.glassT, 0, .24, 0, 14, g)); cyl(.058, .042, .07, R('#3b2416', .6), 0, .242, 0, 12, g); cyl(.073, .073, .012, blk, 0, .37, 0, 14, g); box(.05, .03, .06, st, 0, .12, .1, g); cyl(.05, .05, .006, brass, 0, .236, 0, 14, g); }
    // on the bar: pastries under glass, the card, two cappuccinos, a tip jar, an orchid
    { const x = .7, y = 1.06; cyl(.05, .07, .012, brass, x, y, .02, 16, B); cyl(.012, .012, .05, brass, x, y + .012, .02, 8, B); k.cylS(.135, .135, .014, mwS, x, y + .062, .02, 28, B);
      noSh(latheS('cloche', [[.122, 0], [.122, .05], [.108, .1], [.075, .138], [.03, .155], [.001, .158]], M.glassT, x, y + .076, .02, 22, B)); ico(.014, brass, x, y + .246, .02, B, 1);
      [[-.045, .0, .3], [.05, .035, 1.4], [0, -.05, 2.3], [.0, .0, .9]].forEach(([dx, dz, ry], i) => { const o = ico(.036, R('#d49a52', .75), x + dx, y + .1 + (i === 3 ? .04 : 0), .02 + dz, B, 0); o.scale.set(1.55, .62, .85); o.rotation.y = ry; }); }
    { const g = grp(-.36, .14, .12, 1.06, B), cardM = ctexMat(512, 300, (c, W, H) => { c.fillStyle = '#1f2a26'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a24a'; c.lineWidth = 4; c.strokeRect(12, 12, W - 24, H - 24); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c9a24a'; c.font = '500 30px Jost, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '8px'; c.fillText('BARISTA', W / 2 + 4, 62); if ('letterSpacing' in c) c.letterSpacing = '0px';
        c.fillStyle = '#f1f1e8'; c.font = '700 92px Jost, sans-serif'; c.fillText('ROBIN', W / 2, 142); c.fillStyle = '#c9a24a'; c.fillRect(W / 2 - 70, 196, 140, 3); c.fillStyle = '#e9d9b8'; c.font = '400 27px Jost, sans-serif'; c.fillText('espresso · cappuccino · flat white', W / 2, 240); }, 0, .6);
      const bk = cbox(.32, .19, .012, .004, brass, 0, 0, -.012, g); bk.rotation.x = -.26; pic(.3, .176, cardM, 0, .094, .0185, 0, g).rotation.x = -.26; rod([0, .17, -.05], [0, 0, -.11], .005, brass, g, 4); }
    for (const [x, z] of [[-.7, .16], [-.02, .17]]) { cyl(.056, .05, .008, M.ceramic, x, 1.06, z, 14, B); cyl(.04, .03, .052, M.ceramic, x, 1.068, z, 14, B); cyl(.034, .034, .003, R('#8a5a34', .4), x, 1.118, z, 12, B); ico(.012, R('#f3e6d0', .5), x, 1.1205, z, B, 0).scale.set(1.3, .12, 1); }
    noSh(cyl(.045, .04, .1, M.glassT, -.86, 1.06, -.12, 12, B)); cyl(.036, .034, .03, brassD, -.86, 1.062, -.12, 10, B); orchid(-.82, 1.06, .12, .9, B);
    barStool(12.75, -2.3, PI + .1, cog); barStool(13.36, -2.3, PI - .12, cog);
    pendantS(12.1, -2.75, 1.74, brass, .62); pendantS(12.62, -2.75, 1.74, brass, .62);
    box(8.62, .004, .022, brass, 9.6, .0105, -5.95);                                                                  // the kitchen stands on stone, the tables on wood: a line of brass between them
  }

  { /* ---------- boardroom: dark marble let into the table, cognac chairs, a brass rail of globes, the screen on a slat wall ---------- */
    const cog = R('#a9683c', .6), T = grp(1.15, -5.15, 0);
    // three book-matched slabs let into the walnut top, brass between and around them
    for (let i = -1; i <= 1; i++) { const sl = noSh(box(1.24, .012, 1.72, M.marbleDT, 0, .7675, i * 1.728, T)); if (!i) sl.scale.x = -1; }
    for (const z of [-.864, .864]) noSh(box(1.24, .0125, .008, brass, 0, .7675, z, T)); for (const sx of [-1, 1]) noSh(box(.008, .0125, 5.192, brass, sx * .624, .7675, 0, T)); for (const sz of [-1, 1]) noSh(box(1.256, .0125, .008, brass, 0, .7675, sz * 2.596, T));
    cbox(.5, .004, .1, .002, brassD, 0, .7795, 0, T);                                                                // the cable trough
    // a rug under table and chairs: plain and deep, with a double border
    noSh(box(3.5, .014, 6.9, ctexMat(350, 690, (c, W, H) => { c.fillStyle = '#5f4d3f'; c.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { c.fillStyle = i % 2 ? 'rgba(255,240,220,.07)' : 'rgba(20,12,8,.1)'; c.fillRect(hsh(i * 1.37) * W, hsh(i * 2.11 + 5) * H, 2, 2); }
      c.strokeStyle = 'rgba(226,212,188,.9)'; c.lineWidth = 5; c.strokeRect(14, 14, W - 28, H - 28); c.strokeStyle = 'rgba(190,150,92,.9)'; c.lineWidth = 2; c.strokeRect(24, 24, W - 48, H - 48); }, 0, 1), 1.15, .012, -5.15));
    for (const z of [-7.6, -6.78, -5.97, -5.15, -4.33, -3.52, -2.7]) { dineTub(.06, z, PI / 2, cog); dineTub(2.24, z, -PI / 2, cog); }
    // a brass rail with nine opal globes over the table
    { const y = 2.02, H = [.3, .18, .38, .24, .14, .34, .2, .4, .26]; rod([1.15, y, -7.45], [1.15, y, -2.85], .012, brass, null, 8); for (const z of [-6.9, -5.15, -3.4]) noSh(box(.006, 2.8 - y, .006, M.black, 1.15, y, z));
      for (let i = 0; i < 9; i++) { const z = -7.25 + i * .525, sx = i % 2 ? .07 : -.07; rod([1.15, y, z], [1.15 + sx, y - H[i], z], .004, brass, null, 4); cyl(.02, .026, .03, brass, 1.15 + sx, y - H[i] - .012, z, 8); noSh(ico(.075, opal, 1.15 + sx, y - H[i] - .075, z, null, 1)); } }
    // the screen hangs on a walnut slat wall, lit from above, over a floating console
    noSh(box(2.5, 2.45, .02, R('#241812', .8), 1.15, 0, -8.885)); for (let i = 0; i < 23; i++) box(.055, 2.43, .04, wal, -.05 + i * 2.4 / 22, .01, -8.855);
    noSh(box(2.4, .012, .012, led, 1.15, 2.425, -8.83)); pic(2.4, .7, glowM, 1.15, 2.08, -8.832, 0).rotation.z = PI;
    cbox(2.1, .28, .32, .012, oakK, 1.15, .42, -8.7); for (let i = 0; i < 45; i++) k.flute(.019, .25, flute, .13 + i * 2.04 / 44, .435, -8.542); cbox(2.14, .02, .35, .004, mw, 1.15, .7, -8.69); box(2.1, .012, .012, brass, 1.15, .408, -8.545); noSh(box(2.0, .008, .012, led, 1.15, .41, -8.83));
    book(.45, .72, -8.68, .2, .3, .22, .03, '#2b2a28'); book(.46, .75, -8.68, -.15, .26, .2, .024, '#efe9dd'); orchid(1.9, .72, -8.7, 1.0);
    cbox(2.44, .014, .47, .004, mw, 1.15, .72, -.38);                                                                 // a marble top on the coffee sideboard
    slatRaft(1.15, -5.15, 2.2, 6.4);
  }

  { /* ---------- work floor: the desks are restyled in props2.js (walnut, dark oak, green felt, brass); here green on the panels and slats overhead ---------- */
    // a trough of plants on the spine of every other desk
    const leaf = [R('#3f6f4a', .75), R('#55865a', .75), R('#2f5a3c', .75)];
    for (const [z, off] of [[2.77, 0], [4.78, 1]]) [-12.72, -10.47, -8.22, -5.97, -3.72].forEach((x, i) => { if ((i + off) % 2) return; cbox(1.3, .1, .13, .012, oakK, x, 1.27, z); box(1.26, .01, .1, M.soil, x, 1.365, z);
      for (let q = 0; q < 11; q++) { const bx = x - .56 + q * .112, a = q * 2.4 + i; blade(bx, 1.37, z, a, .5 + (q % 3) * .25, .16 + (q % 4) * .04, .03, leaf[q % 3]); blade(bx + .03, 1.37, z, a + 2.6, -.5 + (q % 2) * .2, .2 + (q % 3) * .05, .026, leaf[(q + 1) % 3]); } });
    slatRaft(-8.22, 2.3, 11.2, 1.9, 2.64, .18); slatRaft(-8.22, 5.25, 11.2, 1.9, 2.64, .18);
    // marble on the work floor: a console with a lamp where the boxes stood, marble caps on the lockers and the archive
    consoleS(-9.2, 8.58, PI, 1.25); cbox(.5, .03, 1.24, .006, mw, -13.72, 1.86, 6.2); box(.47, .01, 1.21, brass, -13.72, 1.85, 6.2); cbox(1.56, .03, .64, .006, mw, -12.3, 1.3, 8.52); box(1.53, .01, .61, brass, -12.3, 1.29, 8.52);
    // a long runner down the aisle between the rows, brass pendants over the desks that have no plants
    noSh(box(8.6, .014, 1.2, rugMat(47, '#2f463c', ['rgba(233,223,203,.85)', 'rgba(201,162,74,.6)', 'rgba(150,92,56,.55)', 'rgba(24,38,32,.5)', 'rgba(226,214,194,.7)']), -8.75, .012, 3.775)); for (const sz of [-1, 1]) box(8.6, .004, .014, brass, -8.75, .0245, 3.775 + sz * .56);
    for (const [x, z] of [[-10.47, 2.77], [-5.97, 2.77], [-12.72, 4.78], [-8.22, 4.78], [-3.72, 4.78]]) pendantS(x, z, 1.98, brass, .6);
  }

  { /* ---------- game room: a slat wall with coloured light behind the screen, a navy sofa to play from, a ring of light over the table ---------- */
    const navy = R('#2b3a55', .9), pink = std('gamePink', { color: '#1a0410', emissive: '#ff4d9d', emissiveIntensity: 1.6 }), cyan = std('gameCyan', { color: '#03121a', emissive: '#35c8ff', emissiveIntensity: 1.6 });
    // behind the screen: walnut slats on a dark board, a pink and a cyan strip up the sides
    noSh(box(2.6, 2.45, .024, R('#241812', .8), 1.3, 0, -16.957)); for (let i = 0; i < 24; i++) box(.055, 2.43, .014, wal, .05 + i * 2.5 / 23, .01, -16.937);
    noSh(box(.02, 2.3, .02, pink, -.02, .08, -16.93)); noSh(box(.02, 2.3, .02, cyan, 2.62, .08, -16.93)); box(1.96, .012, .012, brass, 1.3, .472, -16.52);
    // the sofa people play from (seat at their height), a rug, two real beanbags
    noSh(box(3.2, .014, 2.4, rugMat(31, '#33415c', ['rgba(226,214,194,.9)', 'rgba(212,160,60,.8)', 'rgba(168,85,58,.75)', 'rgba(120,150,180,.5)', 'rgba(22,30,48,.5)']), 1.3, .012, -15.2));
    sofaS(1.3, -14.55, PI, 2.3, navy, { sh: .48, pillows: [['#d4a03c', -.98, .16], ['#a8553a', .98, -.16]] });
    const bag = (x, z, c, sc, ry) => { const o = latheS('beanbag', [[.001, 0], [.3, 0], [.41, .06], [.46, .2], [.43, .36], [.33, .52], [.2, .62], [.09, .67], [.001, .68]], R(c, .95), x, 0, z, 24); o.scale.set(sc, sc * .9, sc * 1.08); o.rotation.y = ry; };
    bag(-5.9, -12.6, '#8a5230', 1, .4); bag(-4.9, -12.1, '#e6dccb', .9, 1.3);
    noSh(box(3.7, .014, 2.6, rugMat(53, '#26344f', ['rgba(226,214,194,.75)', 'rgba(201,162,74,.6)', 'rgba(60,84,120,.6)', 'rgba(16,24,40,.5)', 'rgba(150,92,56,.45)']), -2.4, .012, -13.7)); for (const sz of [-1, 1]) box(3.7, .004, .014, brass, -2.4, .0245, -13.7 + sz * 1.26);
    stemTable(2.75, -14.45, .17, .5); { const g = grp(2.75, -14.45, 0, .5); cbox(.15, .03, .1, .012, R('#1c1d20', .4), -.02, 0, .03, g).rotation.y = .5; cyl(.033, .033, .11, R('#c1121f', .3), .06, 0, -.05, 10, g); } // a controller and a can within reach
    // a brass ring of light over the table
    { const x = -2.4, z = -13.7, y = 2.08; tor(.62, .022, brass, x, y, z, PI * 2, null, 6, 40).rotation.x = PI / 2; noSh(tor(.62, .012, led, x, y - .022, z, PI * 2, null, 4, 40)).rotation.x = PI / 2; for (const a of [.5, 2.6, 4.7]) noSh(rod([x + Math.sin(a) * .62, y, z + Math.cos(a) * .62], [x, 2.8, z], .003, M.black, null, 3)); }
    // more game around the screen: a neon sign above it, hexagons of light beside it, light under the cabinet, speakers, a low table with controllers in front
    { const neon = ctexAlpha(768, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 150px Jost, sans-serif'; c.shadowColor = '#ff4d9d'; c.shadowBlur = 26; c.strokeStyle = '#ff7ab6'; c.lineWidth = 7; c.strokeText('GAME ON', W / 2, H / 2 + 8); c.shadowBlur = 0; c.strokeStyle = '#ffe3f0'; c.lineWidth = 2.5; c.strokeText('GAME ON', W / 2, H / 2 + 8); }, { emissive: '#ffffff', ei: 1.5 });
      noSh(pic(1.5, .5, neon, 1.3, 2.2, -16.915, 0));
      const hexM = ['#ff4d9d', '#35c8ff', '#ffd23f', '#8a5cff'].map((c, i) => std('gameHex' + i, { color: '#080808', emissive: c, emissiveIntensity: 1.3 }));
      [[-.32, 1.75, 0], [-.32, 1.47, 1], [-.08, 1.61, 2], [-.08, 1.33, 3], [-.32, 1.19, 2], [2.92, 1.75, 1], [2.92, 1.47, 3], [2.68, 1.61, 0], [2.68, 1.33, 1], [2.92, 1.19, 0]].forEach(([x, y, i]) => { const h = noSh(cyl(.15, .15, .02, hexM[i], x, y, -16.925, 6)); h.rotation.x = PI / 2; });
      noSh(box(1.9, .01, .012, cyan, 1.3, .03, -16.5)); pic(2.0, .5, glowM, 1.3, .017, -16.26, 0).rotation.set(-PI / 2, 0, PI);
      for (const sx of [-1, 1]) { const x = 1.3 + sx * 1.22; cbox(.2, .78, .22, .02, R('#17181b', .5), x, 0, -16.76); for (const y of [.2, .52]) { const o = cyl(.07, .07, .012, R('#0b0c0e', .4), x, y, -16.645, 14); o.rotation.x = PI / 2; noSh(tor(.072, .006, brass, x, y + .006, -16.64, PI * 2, null, 4, 14)); } }
      const t = grp(1.3, -15.6, 0); box(.86, .03, .4, R('#0f1013', .3, .3), 0, .32, 0, t); noSh(box(.84, .008, .38, pink, 0, .312, 0, t)); for (const sx of [-1, 1]) cbox(.05, .32, .36, .01, brass, sx * .38, 0, 0, t);
      for (const [x, z, ry, c] of [[-.22, .04, .4, '#f1f1f1'], [.2, -.05, -.5, '#1c1d20']]) { const o = cbox(.15, .035, .1, .014, R(c, .4), x, .35, z, t); o.rotation.y = ry; for (const s of [-1, 1]) ico(.012, R('#35c8ff', .3), x + s * .04, .392, z, t, 0); }
      cyl(.09, .07, .07, R('#f4f1ea', .6), 0, .35, .08, 12, t); for (let i = 0; i < 7; i++) ico(.022, R('#f2c14e', .8), Math.sin(i * 2.4) * .05, .43 + (i % 2) * .012, .08 + Math.cos(i * 2.4) * .05, t, 0); }
    // light in the games case
    for (let i = 1; i <= 4; i++) noSh(box(1.56, .008, .012, led, -3.5, .08 + i * .359 - .036, -16.88));
  }

  { /* ---------- studio and server room: two leather chairs at the microphones, warm felt on the wall (materials.js), cold light at the racks ---------- */
    const cog = R('#a9683c', .6);
    noSh(box(3.0, .014, 2.2, rugMat(41, '#cbbda5', ['rgba(238,230,214,.9)', 'rgba(168,85,58,.6)', 'rgba(111,113,80,.6)', 'rgba(84,62,46,.4)', 'rgba(244,238,226,.8)']), 11.5, .012, -14.9));
    tubChair(10.95, -15.1, .35, cog); tubChair(12.1, -15.1, -.35, cog);
    stemTable(11.52, -14.85, .22, .52); { const g = grp(11.52, -14.85); P2.micArm(g, -.1, .52, 0, 2.4); P2.micArm(g, .1, .52, 0, .7); }
    floorLampS(13.4, -16.0); slatRaft(11.5, -14.6, 3.6, 3.0, 2.64, .15);
    // ON AIR lights up red while an interview is recorded (people.js shows it when the interviewer sits down)
    if (ctx.SPOTS) dynamic(() => { const m = ctexMat(256, 80, (c, w, h) => { c.fillStyle = '#ff1f1f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6f0'; c.font = '800 48px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ON AIR', 128, 42); }, 2.6); const o = pic(.8, .25, m, 13.2, 2.53, -16.81, 0); o.castShadow = false; o.visible = false; ctx.SPOTS.studio[0].prop = o; });
    // the server room keeps its tools; a line of cold light runs along the foot of each row of racks
    const cold = std('ledCold', { color: '#02121a', emissive: '#7fdcff', emissiveIntensity: 1.7 }), glowC = ctexAlpha(64, 128, (c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createLinearGradient(0, H, 0, 0); g.addColorStop(0, 'rgba(140,225,255,.75)'); g.addColorStop(.35, 'rgba(120,210,255,.26)'); g.addColorStop(1, 'rgba(110,200,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }, { emissive: '#9fe4ff', ei: .9, rough: 1 });
    for (const z of [-16.35, -14.3]) { noSh(box(2.5, .01, .014, cold, 4.8, .02, z + .462)); pic(2.6, .6, glowC, 4.8, .017, z + .76, 0).rotation.set(-PI / 2, 0, PI); }
  }

  { /* ---------- hall and corridor: marble slabs underfoot (materials.js), a border on the runners, benches and console tables along the wall ---------- */
    const line = R('#d9c9a8', .9);
    for (const sd of [-1, 1]) { noSh(box(26.8, .003, .025, line, 0, .026, -10.05 + sd * .37)); noSh(box(.025, .003, .765, line, sd * 13.4, .026, -10.05)); noSh(box(.025, .003, 8.0, line, 4.4 + sd * .395, .026, -4.5)); noSh(box(.815, .003, .025, line, 4.4, .026, -4.5 + sd * 4.0)); }
    benchS(11.9, -9.42, 0, 1.6, boucle); soft(.34, .12, .34, .05, R('#a8553a', .95), 11.4, .44, -9.42, null, 2); benchS(-11.6, -9.42, 0, 1.6, R('#3f5a49', .9)); soft(.34, .12, .34, .05, R('#e3d8c4', .95), -11.1, .44, -9.42, null, 2);
    consoleS(-3.0, -9.27, PI, 1.3); consoleS(8.0, -9.27, PI, 1.3);
  }

  { /* ---------- outside: a soft lounge on the terrace, two olive trees at the door ---------- */
    const taupe = R('#9a8d7c', .95);
    sofaS(-18.1, -6.4, PI / 2, 2.2, taupe, { sh: .48, pillows: [['#a8553a', -.62, .14], ['#6f7150', .62, -.12]] }); tubChair(-16.4, -7.6, 0, taupe, { pillow: '#e3d8c4' }); drumTable(-16.6, -6.3, .42, .43);
    for (const sd of [-1, 1]) olive(2.0 + sd * 2.05, 9.62, sd * .7, -.07, 16);
    // the entrance: a marble portal with the name in light, a red runner down the ramp, lanterns, bronze and brass
    const EX = 2.0, gY = -.3, bronze = R('#4b3b2a', .4, .7);
    for (const sd of [-1, 1]) { const x = EX + sd * 1.62; box(.3, 2.45, .22, mwT, x, 0, 9.23); cbox(.34, .07, .26, .01, brass, x, 0, 9.23); box(.34, .03, .26, brass, x, 2.42, 9.23);       // pilasters
      pic(.3, 1.1, glowM, x, .62, 9.3415, 0); noSh(cyl(.04, .04, .012, opal, x, .002, 9.42, 12));                                                                       // a spot in the ground washes them
      cbox(.07, .2, .02, .006, brass, x, 1.72, 9.35); rod([x, 1.82, 9.36], [x, 1.86, 9.46], .008, brass, null, 5); noSh(ico(.085, opal, x, 1.9, 9.47, null, 2)); }                 // a globe on each
    cbox(.2, .27, .008, .004, brass, EX + 1.62, 1.18, 9.343); cbox(.16, .2, .004, .003, oakK, EX + 1.62, 1.215, 9.348);                                                   // the name plate
    box(3.9, .56, .36, oakK, EX, 2.45, 9.18); for (const y of [2.45, 2.995]) box(3.94, .016, .4, brass, EX, y, 9.18);                                                     // the header
    for (const sd of [-1, 1]) for (let i = 0; i < 22; i++) k.flute(.02, .5, flute, EX + sd * (.92 + i * .046), 2.48, 9.36);
    if (ctx.logoM) pic(1.5, .586, ctx.logoM, EX, 2.735, 9.366, 0); noSh(box(3.8, .012, .012, led, EX, 2.44, 9.33));
    for (const sd of [-1, 1]) { noSh(box(.016, .012, 2.2, led, EX + sd * 2.25, 2.47, 10.1)); cyl(.09, .09, .04, brass, EX + sd * 2.25, gY + .02, 11.2, 14); cyl(.085, .085, .03, brass, EX + sd * 2.25, 2.42, 11.2, 14); } noSh(box(4.46, .012, .016, led, EX, 2.47, 11.2)); box(4.72, .02, .012, brass, EX, 2.56, 11.256);
    { const th = Math.atan(.275 / 1.2), L = Math.hypot(1.2, .275), line = R('#d9c9a8', .9), put = (o, y, z, rx) => { o.position.set(o.position.x, y, z); o.rotation.x = rx; noSh(o); };  // the runner: down the ramp, then out to the pavement
      put(box(1.7, .012, L, M.rugR, EX, 0, 0), -.1375 + .012, 9.9, th); put(box(1.7, .012, 1.9, M.rugR, EX, 0, 0), gY + .037, 11.44, 0); put(box(1.7, .012, .19, M.rugR, EX, 0, 0), .006, 9.21, 0);
      for (const sd of [-1, 1]) { put(box(.025, .004, L, line, EX + sd * .77, 0, 0), -.1375 + .02, 9.9, th); put(box(.025, .004, 1.9, line, EX + sd * .77, 0, 0), gY + .045, 11.44, 0); } put(box(1.565, .004, .025, line, EX, 0, 0), gY + .045, 12.31, 0); }
    const lantern = (x, y, z, sc) => { const g = grp(x, z, .3, y), w = .2 * sc, h = .44 * sc; cbox(w + .05, .03, w + .05, .008, bronze, 0, 0, 0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.014, h, .014, bronze, sx * w / 2, .03, sz * w / 2, g); cbox(w + .05, .025, w + .05, .008, bronze, 0, .03 + h, 0, g); cone(w * .5, .07 * sc, bronze, 0, .055 + h, 0, 4, g).rotation.y = PI / 4; tor(.045 * sc, .006, brass, 0, .14 * sc + h, 0, PI * 2, g, 4, 12);
      noSh(cyl(.05 * sc, .05 * sc, h * .5, opal, 0, .03, 0, 12, g)); noSh(ico(.016 * sc, flame, 0, .05 + h * .5, 0, g, 0)); };
    for (const sd of [-1, 1]) { lantern(EX + sd * 1.12, gY + .025, 10.75, 1.25); lantern(EX + sd * 1.12, gY + .025, 11.2, .85); }
    box(2.94, .03, .34, brass, 9.4, gY + 1.0, 10.45);                                                                                                                      // a brass cap on the sign by the road
  }

  { /* ---------- wellness: a pool with a dark stone edge, a round whirlpool, a sauna cabin in the far corner, daybeds along the wall ---------- */
    const water = ctexMat(512, 512, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#39c3d2'); g.addColorStop(1, '#1b93ad'); c.fillStyle = g; c.fillRect(0, 0, W, H); }, .3, .08);
    // the water lives: a net of light that drifts over the bottom (cells whose borders light up, two sizes over each other) and a surface that never lies quite still
    { const wU = { value: 0 }; water.roughness = .16;
      water.onBeforeCompile = sh => { sh.uniforms.uT = wU;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uT; varying vec3 vWp;
vec2 wH2( vec2 p ) { return fract( sin( vec2( dot( p, vec2( 127.1, 311.7 ) ), dot( p, vec2( 269.5, 183.3 ) ) ) ) * 43758.5453 ); }
float wCell( vec2 p, float t ) { vec2 i = floor( p ), f = fract( p ); float d1 = 8., d2 = 8.;
  for ( int y = -1; y <= 1; y++ ) for ( int x = -1; x <= 1; x++ ) { vec2 g = vec2( float( x ), float( y ) ), o = .5 + .42 * sin( t + 6.2831 * wH2( i + g ) ); float d = length( g + o - f ); if ( d < d1 ) { d2 = d1; d1 = d; } else if ( d < d2 ) { d2 = d; } }
  return d2 - d1; }`)
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec2 wp = vWp.xz + .05 * vec2( sin( vWp.z * 3.1 + uT * .9 ), cos( vWp.x * 2.7 - uT * .8 ) );
  float l1 = pow( 1. - min( 1., wCell( wp * 2.3, uT * .85 ) * 2.4 ), 4. ), l2 = pow( 1. - min( 1., wCell( wp * 3.9 + 7.3, uT * 1.2 + 2. ) * 2.4 ), 4. );
  totalEmissiveRadiance = totalEmissiveRadiance * .86 + vec3( .5, .86, .92 ) * ( l1 * .2 + l2 * .1 + l1 * l2 * .5 ); }`)
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec2 ws = vec2( sin( vWp.x * 5.1 + uT * 1.6 ) + sin( vWp.z * 3.3 - uT * 1.1 + vWp.x * 1.7 ), cos( vWp.z * 4.7 + uT * 1.3 ) + sin( vWp.x * 2.9 + uT * .9 - vWp.z * 2.1 ) ) * .035;
  normal = normalize( normal + ( viewMatrix * vec4( ws.x, 0., ws.y, 0. ) ).xyz ); }`); lit(sh); };
      (ctx.TICK || (ctx.TICK = [])).push((dt, T) => { wU.value = T; }); }
    const dk = M.marbleDT, cream = R('#ece3d2', .95), cog = R('#8a5230', .45), glowW = std('wellGlow', { color: '#04181c', emissive: '#bff6ff', emissiveIntensity: 1.6 });
    // the pool: 6 by 2.6 m, flush with the floor; steps at the west end, lights under water, a brass handrail
    { const x = 7.8, z = -21.6, w = 6, d = 2.6; noSh(box(w, .006, d, water, x, .013, z)); for (const sz of [-1, 1]) cbox(w + .56, .05, .28, .01, dk, x, .012, z + sz * (d / 2 + .14)); for (const sx of [-1, 1]) cbox(.28, .05, d, .01, dk, x + sx * (w / 2 + .14), .012, z);
      for (let i = 0; i < 3; i++) noSh(box(.3, .004, d - .1, R('#bfeef2', .2), x - w / 2 + .17 + i * .3, .0195 - i * .0005, z)).material.opacity = 1; for (let i = 0; i < 5; i++) for (const sz of [-1, 1]) noSh(cyl(.05, .05, .003, glowW, x - 2 + i * 1.1, .0195, z + sz * (d / 2 - .12), 10));
      for (const sz of [-.5, .5]) { rod([x - w / 2 - .2, .06, z + sz], [x - w / 2 - .2, .85, z + sz], .016, brass, null, 8); rod([x - w / 2 - .2, .85, z + sz], [x - w / 2 + .5, .55, z + sz], .016, brass, null, 8); rod([x - w / 2 + .5, .55, z + sz], [x - w / 2 + .5, .02, z + sz], .016, brass, null, 8); } }
    // the whirlpool: a round tub clad in marble, bubbling water, steps and a brass rail
    { const x = 12.3, z = -18.75; k.cylS(1.0, 1.0, .5, mw, x, 0, z, 32); cyl(1.02, 1.02, .04, dk, x, .5, z, 32); noSh(cyl(.82, .82, .012, water, x, .535, z, 28)); cyl(.84, .84, .03, R('#e9e4da', .4), x, .5, z, 28);
      for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .12 + (i % 7) * .1; noSh(ico(.02 + (i % 3) * .008, R('#f2fdff', .2), x + Math.cos(a) * r, .55, z + Math.sin(a) * r, null, 0)); }
      cbox(.8, .17, .34, .02, dk, x - 1.25, 0, z); cbox(.8, .34, .3, .02, dk, x - 1.02, 0, z).scale.x = .55; rod([x - 1.3, .17, z + .45], [x - 1.3, .95, z + .45], .016, brass, null, 8); rod([x - 1.3, .95, z + .45], [x - .7, .95, z + .45], .016, brass, null, 8); }
    // the sauna: a cabin of warm timber with a glass front, benches and a glowing stove inside
    { const g = grp(12.75, -22.15, 0), tim = R('#b98556', .7), timD = R('#8f623c', .75); box(2.0, .08, 2.1, timD, 0, 0, 0, g); box(2.0, 2.05, .08, tim, 0, .08, -1.01, g); for (const sx of [-1, 1]) box(.08, 2.05, 2.1, tim, sx * .96, .08, 0, g); box(2.08, .1, 2.18, timD, 0, 2.13, 0, g);
      for (let i = 0; i < 12; i += 2) box(.012, 2.03, .01, timD, -.9 + i * .164, .09, -.965, g); noSh(box(1.84, 1.95, .02, M.glassT, 0, .08, 1.0, g)); box(.05, 2.05, .06, brass, -.2, .08, 1.01, g); box(.03, .3, .03, brass, -.27, .95, 1.04, g);
      box(1.84, .08, .55, tim, 0, .45, -.68, g); box(1.84, .08, .5, tim, 0, .9, -.72, g); box(.5, .08, 1.3, tim, -.66, .45, .1, g); cbox(.4, .5, .4, .02, R('#1d1d1f', .5, .4), .62, .08, .5, g); for (let i = 0; i < 9; i++) ico(.06, R('#3a3632', .9), .5 + (i % 3) * .12, .62, .38 + Math.floor(i / 3) * .12, g, 0);
      noSh(box(.34, .02, .34, std('saunaGloed', { color: '#200800', emissive: '#ff7a2a', emissiveIntensity: 1.8 }), .62, .57, .5, g)); noSh(box(1.8, .012, .012, led, 0, .44, -.42, g)); cyl(.12, .1, .2, timD, -.1, .08, .4, 12, g); rod([-.1, .28, .4], [.05, .5, .46], .012, timD, g, 5); }
    // daybeds along the wall, towels, a table between them; olive trees; a shelf of rolled towels; a shower
    for (const [x, i] of [[5.6, 0], [7.5, 1], [9.4, 2]]) { const g = grp(x, -18.05, PI + (i - 1) * .04); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(.025, .02, .22, brass, sx * .3, 0, sz * .85, 8, g); cbox(.74, .06, 1.95, .02, oakK, 0, .22, 0, g); soft(.7, .11, 1.3, .04, cream, 0, .28, .3, g); const b = soft(.7, .11, .66, .04, cream, 0, .4, -.6, g); b.rotation.x = .5;
      const t = k.cylS(.07, .07, .5, i % 2 ? cog : R('#f7f5ef', .95), 0, .43, .75, 14, g); t.rotation.z = PI / 2; t.position.set(0, .46, .75); if (i < 2) { drumTable(x + .95, -18.0, .2, .42); candle(x + .95, .42, -18.0, .035, .08, R('#efe7d8', .5)); } }
    olive(4.6, -22.9, .4, 0, 14); olive(13.52, -17.47, 1.2, 0, 14);
    { const g = grp(4.42, -20.3, PI / 2); cbox(1.3, 1.5, .34, .01, oakK, 0, 0, 0, g); for (let r = 0; r < 3; r++) { box(1.22, .02, .3, brass, 0, .12 + r * .46, .02, g); for (let i = 0; i < 6; i++) { const t = k.cylS(.075, .075, .28, i % 3 ? R('#f7f5ef', .95) : cog, -.5 + i * .2, .22 + r * .46, .04, 8, g); t.rotation.x = PI / 2; t.position.y = .22 + r * .46; } } cbox(1.34, .03, .36, .006, mw, 0, 1.5, 0, g); }
    { const x = 10.85, z = -17.42; cbox(1.0, .03, .5, .006, dk, x, .012, z); rod([x, 0, z + .2], [x, 2.1, z + .2], .02, brass, null, 8); rod([x, 2.1, z + .2], [x, 2.1, z - .15], .016, brass, null, 8); cyl(.11, .11, .02, brass, x, 2.07, z - .15, 14); noSh(box(1.0, 1.9, .02, M.glassT, x, .04, z - .32)); } // against the south wall: the door to the garden has to stay free
    slatRaft(8.6, -18.1, 7.5, 1.6, 2.64, .18);
    inBucket('ceil', () => noSh(box(10.2, .05, 6.6, ceilP, 9.05, 2.8, -20.2))); // a plaster ceiling for walk mode: this room had none, the sky showed
    // outside, through the door in the east wall: a cold plunge on a timber deck. A barrel of staves with brass hoops, ice on the water, steps, a bench and a sign
    { const g = grp(15.6, -22.0, 0), tim = R('#9a6b42', .75), timD = R('#6f4a2c', .8), ijs = std('plungeIce', { color: '#e8fbff', roughness: .1, transparent: true, opacity: .85 });
      box(2.9, .3, 3.6, timD, -.05, -.3, 0, g); for (let i = 0; i < 12; i++) box(2.9, .012, .26, tim, -.05, 0, -1.65 + i * .3, g);
      k.cylS(.62, .58, .92, tim, .35, .012, -.5, 24, g); for (const y of [.14, .5, .84]) { const t = tor(.61 + (y - .14) * .028, .014, brass, .35, y, -.5, PI * 2, g, 4, 28); t.rotation.x = PI / 2; } for (let i = 0; i < 12; i++) { const a = i * PI / 6; box(.008, .9, .012, timD, .35 + Math.cos(a) * .605, .02, -.5 + Math.sin(a) * .605, g).rotation.y = -a; }
      noSh(cyl(.56, .56, .012, std('plungeW', { color: '#7fd3e6', emissive: '#0d4a5c', emissiveIntensity: .35, roughness: .06 }), .35, .934, -.5, 24, g)); { const t = tor(.585, .03, timD, .35, .935, -.5, PI * 2, g, 5, 28); t.rotation.x = PI / 2; } for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .1 + (i % 4) * .11, c = noSh(cbox(.07, .05, .07, .012, ijs, .35 + Math.cos(a) * r, .93, -.5 + Math.sin(a) * r, g)); c.rotation.y = a; }
      cbox(.6, .22, .34, .02, timD, -.6, .012, -.5, g); cbox(.34, .46, .34, .02, timD, -.47, .012, -.5, g); rod([-.75, .012, -.2], [-.75, 1.0, -.2], .016, brass, g, 8); rod([-.75, 1.0, -.2], [-.2, 1.0, -.2], .016, brass, g, 8);
      cbox(1.2, .06, .38, .015, tim, .2, .42, 1.2, g); for (const sx of [-1, 1]) cbox(.06, .42, .34, .01, timD, .2 + sx * .5, .012, 1.2, g); const tw = soft(.4, .06, .3, .02, R('#f7f5ef', .95), -.1, .48, 1.2, g); const kn = k.cylS(.07, .07, .3, R('#8a5230', .5), .45, .48, 1.2, 10, g); kn.rotation.x = PI / 2; kn.position.y = .55;
      rod([1.15, .012, -1.3], [1.15, 1.5, -1.3], .02, timD, g, 6); pic(.62, .4, ctexMat(384, 248, (c, W, H) => { c.fillStyle = '#1f2a26'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a24a'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c9a24a'; c.font = '600 44px Jost, sans-serif'; c.fillText('COLD PLUNGE', W / 2, 78); c.fillStyle = '#bfeef2'; c.font = '700 76px Jost, sans-serif'; c.fillText('4 °C', W / 2, 150); c.fillStyle = '#e9d9b8'; c.font = '400 24px Jost, sans-serif'; c.fillText('adem in · stap in · 2 minuten', W / 2, 212); }, 0, .6), 1.15, 1.32, -1.28, -.5, g);
      for (const sz of [-1.7, 1.7]) { cyl(.12, .1, .3, R('#2b2622', .8), -1.25, .012, sz, 12, g); for (let i = 0; i < 5; i++) blade(-1.25 + Math.cos(i * 1.3) * .03, .31, sz + Math.sin(i * 1.3) * .03, i * 1.3, .3, .5 + (i % 2) * .15, .05, R('#55865a', .75), g); } }
  }

  { /* ---------- changing room: three rain showers in marble and glass along the back wall, walnut lockers, a leather bench, a vanity on the gym side ---------- */
    const X0 = -13.83, X1 = -8.09, ZN = -23.23, ZS = -17.17, CX = (X0 + X1) / 2, ZB = ZN + .05, ZF = -21.9, XC = [-13.13, -11.73, -10.33]; // inner faces of the walls, the shower backs and fronts, the middle of each shower
    const dk = M.marbleDT, cog = R('#8a5230', .45), taupe = R('#b9a98f', .95), white = R('#f7f5ef', .95), ink = R('#2b2622', .6), dry = M.plasterS;
    // linings: standing slabs behind the showers and along the south wall (book-matched), a dado with a brass rail on the gym side, warm plaster above
    [...XC, -8.86].forEach((xc, i) => { const s = box(i < 3 ? 1.4 : 1.54, 2.4, .05, mwT, xc, 0, ZN + .025); if (i % 2) s.scale.x = -1; });
    box(.05, 2.4, ZF - ZN + .03, mwT, X0 + .025, 0, (ZN + ZF + .03) / 2);
    for (let q = 0; q < 4; q++) { const s = box(1.435, 2.5, .04, mwT, X0 + 1.435 * (q + .5), 0, ZS - .02); if (q % 2) s.scale.x = -1; }
    for (let q = 0; q < 4; q++) { const s = box(.02, 1.05, 1.185, mw, X1 - .01, 0, -21.91 + 1.185 * (q + .5)); if (q % 2) s.scale.z = -1; } box(.012, .02, 4.74, brass, X1 - .026, .985, -19.54); box(.02, 1.05, .14, mw, X1 - .01, 0, -23.16);
    inBucket('upper', () => { box(X1 - X0, .4, .03, dry, CX, 2.4, ZN + .015); box(.03, .4, 1.36, dry, X0 + .015, 2.4, -22.55); box(.03, .82, ZS - ZF, dry, X0 + .015, 1.98, (ZS + ZF) / 2); box(X1 - X0, .3, .03, dry, CX, 2.5, ZS - .015); box(.012, 1.75, 4.74, dry, X1 - .007, 1.05, -19.54); box(.012, 1.75, .14, dry, X1 - .007, 1.05, -23.16); });
    noSh(box(.05, .004, 1.02, brass, -8, .012, -22.5)); // threshold

    // showers: a dark marble tray with a brass drain, marble fins between them, a glass front with a door, a rain head, a thermostat, a hand shower and a shelf
    for (const x of [-12.43, -11.03, -9.63]) box(.05, 2.1, ZF - ZB + .03, mwT, x, 0, (ZB + ZF + .03) / 2);
    box(4.25, .1, .06, oakK, -11.73, 2.05, ZF); box(4.25, .012, .07, brass, -11.73, 2.15, ZF); noSh(box(4.1, .012, .012, led, -11.73, 2.04, ZF - .04));
    XC.forEach((xc, i) => {
      box(1.35, .03, ZF - ZB, dk, xc, .012, (ZB + ZF) / 2).castShadow = false; noSh(box(.6, .004, .06, brassD, xc, .042, ZB + .16)); noSh(box(1.35, .012, .024, brass, xc, .042, ZF));
      noSh(box(.6, 2.0, .012, M.glassT, xc - .375, .045, ZF)); noSh(box(.72, 2.0, .012, M.glassT, xc + .3, .045, ZF)); box(.018, 2.0, .022, brass, xc - .068, .045, ZF); for (const y of [.4, 1.7]) box(.03, .09, .03, brass, xc + .658, y, ZF);
      rod([xc + .02, .95, ZF + .04], [xc + .02, 1.35, ZF + .04], .011, brass, null, 8); for (const y of [1.0, 1.3]) rod([xc + .02, y, ZF], [xc + .02, y, ZF + .04], .007, brass);
      lay(.03, .012, brass, xc, 2.15, ZB + .006, 'z', null, 12); rod([xc, 2.15, ZB], [xc, 2.15, ZB + .5], .012, brass, null, 8); rod([xc, 2.15, ZB + .5], [xc, 2.1, ZB + .5], .012, brass, null, 8); cyl(.14, .14, .014, brass, xc, 2.086, ZB + .5, 20); cyl(.125, .125, .004, brassD, xc, 2.082, ZB + .5, 20); // rain head
      box(.14, .28, .012, brass, xc + .34, .98, ZB + .006); lay(.032, .03, brassD, xc + .34, 1.19, ZB + .027, 'z', null, 14); lay(.022, .03, brassD, xc + .34, 1.05, ZB + .027, 'z', null, 12); // thermostat
      rod([xc + .54, 1.0, ZB + .035], [xc + .54, 1.8, ZB + .035], .008, brass, null, 6); for (const y of [1.02, 1.78]) rod([xc + .54, y, ZB], [xc + .54, y, ZB + .035], .006, brass); lay(.014, .16, brass, xc + .54, 1.62, ZB + .09, 'z', null, 8); cyl(.036, .036, .014, brass, xc + .54, 1.585, ZB + .17, 12); // hand shower on its rail
      box(.44, .014, .12, brass, xc - .36, 1.12, ZB + .06); bottle(xc - .46, 1.134, ZB + .06); bottle(xc - .37, 1.134, ZB + .06, ink); cyl(.034, .034, .05, R('#efe7d8', .5), xc - .26, 1.134, ZB + .06, 10); // shelf: shampoo, shower gel, soap
      noSh(box(1.26, .01, .014, led, xc, 2.385, ZB + .012)); pic(1.3, .9, glowM, xc, 1.94, ZB + .004, 0).rotation.z = PI; // light washing down the slab
      noSh(box(.74, .016, .46, taupe, xc + .3, .012, ZF + .36)); // bath mat
    });
    // a towel on a brass hook at the end of each fin, two robes in the corner by the door
    [-12.43, -11.03, -9.63].forEach((x, i) => { rod([x, 1.66, ZF + .045], [x, 1.68, ZF + .085], .008, brass); ico(.016, brass, x, 1.685, ZF + .09, null, 0); noSh(soft(.3, .78, .035, .015, i === 1 ? cog : white, x, .9, ZF + .075, null, 1)); });
    for (const [x, c] of [[-9.2, white], [-8.72, taupe]]) { rod([x, 1.74, ZB], [x, 1.76, ZB + .05], .008, brass); ico(.016, brass, x, 1.765, ZB + .055, null, 0); soft(.36, 1.12, .09, .04, c, x, .64, ZB + .06, null, 1); soft(.4, .16, .1, .04, c, x, 1.6, ZB + .065, null, 1); }
    // the glass mists over while someone showers
    if (ctx.SPOTS) dynamic(() => ctx.SPOTS.gym.filter(s => s.shower).forEach(s => { const o = box(1.33, 1.98, .008, M.frost, s.x - .3, .05, ZF - .014); o.castShadow = false; o.visible = false; s.prop = o; }));

    // lockers along the west wall: two tiers of walnut doors in a dark oak carcass, brass pulls and number plates, light under the plinth
    { const n = 10, L = ZS - ZF - .03, z0 = ZF + .03, cw = L / n, zc = z0 + L / 2, fx = X0 + .5;
      box(.5, 1.95, L, oakK, X0 + .25, .07, zc); box(.44, .07, L - .04, ink, X0 + .23, 0, zc); box(.02, .012, L, brass, fx - .01, 2.02, zc); noSh(box(.012, .01, L - .1, led, fx - .03, .052, zc)); { const o = pic(L - .1, .8, glowM, fx + .34, .016, zc, 0); o.rotation.order = 'YXZ'; o.rotation.set(-PI / 2, -PI / 2, 0); }
      for (let i = 0; i < n; i++) for (let t = 0; t < 2; t++) { const z = z0 + cw * (i + .5), y = .1 + t * .96; box(.022, .93, cw - .02, wal, fx + .011, y, z); box(.012, .11, .014, brass, fx + .028, y + (t ? .12 : .7), z + cw / 2 - .06); box(.004, .034, .06, brass, fx + .024, y + .8, z); for (let q = 0; q < 3; q++) noSh(box(.003, .007, cw * .5, oakK, fx + .0235, y + .87 + q * .016, z)); } }

    // a bench in cognac leather in the middle, with what someone left on it: towels, a weekend bag, a bottle; trainers underneath
    { const g = benchS(-11.2, -20.45, 0, 2.6, cog); for (let q = 0; q < 3; q++) soft(.34, .045, .26, .018, q === 1 ? taupe : white, -.85, .44 + q * .045, 0, g, 1); const t = k.cylS(.06, .06, .3, white, -.45, .44, 0, 12, g); t.rotation.x = PI / 2; t.position.y = .5;
      soft(.52, .27, .27, .1, ink, .6, .44, .02, g); box(.4, .008, .012, brass, .6, .712, .02, g); for (const sz of [-.07, .11]) tor(.1, .009, cog, .6, .69, sz, PI, g, 5, 12); cyl(.032, .032, .19, R('#9fc4cf', .2), 1.02, .44, -.05, 10, g); cyl(.02, .024, .03, brass, 1.02, .63, -.05, 8, g);
      for (const [sx, a] of [[.2, .12], [.33, -.06]]) { const s = grp(sx, -.02, a, 0, g); box(.095, .026, .27, white, 0, 0, 0, s); soft(.09, .07, .25, .03, R('#e9e4da', .8), 0, .024, -.005, s, 1); box(.03, .004, .1, cog, 0, .095, .03, s); } }
    // three opal globes on a brass rail over the bench
    { const y = 2.12; rod([-12.1, y, -20.45], [-10.3, y, -20.45], .01, brass, null, 8); for (const x of [-11.9, -11.2, -10.5]) { rod([x, y, -20.45], [x, 2.72, -20.45], .005, brass, null, 5); cyl(.022, .03, .035, brass, x, y - .03, -20.45, 10); noSh(ico(.095, opal, x, y - .115, -20.45, null, 2)); } }

    // the vanity on the gym side: a floating marble top on fluted drawers, two stone bowls with brass taps; mirrors and lights hang above the cut
    { const VZ = -20.3, bz = [VZ - .68, VZ + .68];
      cbox(.52, .13, 2.7, .008, mw, X1 - .27, .75, VZ); box(.42, .29, 2.56, oakK, X1 - .22, .46, VZ); for (let j = 0; j < 51; j++) k.flute(.02, .28, flute, X1 - .432, .465, VZ - 1.25 + j * .05, null, -PI / 2); box(.43, .012, 2.56, brass, X1 - .225, .448, VZ);
      noSh(box(.014, .01, 2.46, led, X1 - .4, .436, VZ)); { const o = pic(2.6, .9, glowM, X1 - .78, .016, VZ, 0); o.rotation.order = 'YXZ'; o.rotation.set(-PI / 2, PI / 2, 0); }
      for (const z of bz) { latheS('wcbasin2', [[.06, 0], [.1, .004], [.14, .018], [.178, .048], [.2, .09], [.211, .13], [.208, .137], [.2, .136], [.19, .1], [.168, .062], [.13, .036], [.08, .026], [.001, .024]], trav, X1 - .3, .88, z, 24); cyl(.02, .02, .006, brass, X1 - .3, .904, z, 10);
        cyl(.022, .026, .02, brass, X1 - .08, .88, z, 10); rod([X1 - .08, .9, z], [X1 - .08, 1.06, z], .012, brass, null, 8); rod([X1 - .08, 1.06, z], [X1 - .24, 1.06, z], .012, brass, null, 8); rod([X1 - .24, 1.06, z], [X1 - .25, 1.03, z], .012, brass, null, 8, .01); rod([X1 - .08, .96, z + .06], [X1 - .08, .97, z + .11], .007, brass); }
      inBucket('upper', () => { for (const z of bz) { box(.02, 1.26, .56, brass, X1 - .024, 1.1, z); noSh(box(.006, 1.2, .5, M.mirror, X1 - .036, 1.13, z)); pic(.5, 1.2, mirT, X1 - .0405, 1.73, z, -PI / 2); }
        for (const z of [VZ - 1.3, VZ, VZ + 1.3]) { noSh(cbox(.03, .7, .03, .012, opal, X1 - .045, 1.33, z)); for (const y of [1.305, 2.03]) box(.04, .025, .04, brass, X1 - .045, y, z); } });
      box(.22, .012, .42, brassD, X1 - .3, .88, VZ); bottle(X1 - .27, .892, VZ - .14); bottle(X1 - .27, .892, VZ - .06, ink); for (const [dz, dy] of [[.07, 0], [.145, 0], [.1075, .062]]) lay(.034, .17, linen, X1 - .3, .926 + dy, VZ + dz, 'x', null, 10);
      orchid(X1 - .22, .88, VZ - 1.18, .9); candle(X1 - .34, .88, VZ + 1.2, .034, .07, R('#e9e0d0', .5)); box(.13, .075, .24, oakK, X1 - .18, .88, VZ + 1.14); cone(.03, .06, M.paper, X1 - .18, .955, VZ + 1.14, 5);
      pouf(X1 - .95, VZ + .68, boucle); cyl(.2, .17, .34, R('#a9825a', .95), X1 - .3, 0, -18.55, 14); ico(.15, linen, X1 - .3, .31, -18.55, null, 1).scale.y = .5; } // basket for used towels

    // south wall: a tall mirror, a console to get ready at, an olive tree in the corner
    box(.6, 1.72, .02, brass, -12.2, .2, ZS - .052); noSh(box(.54, 1.66, .006, M.mirror, -12.2, .23, ZS - .064)); pic(.54, 1.66, mirT, -12.2, 1.06, ZS - .0685, PI);
    consoleS(-10.5, ZS - .21, PI, 1.3); olive(-8.6, -17.65, 2.2, 0, 12);
    // name on the gym side of the door
    inBucket('upper', () => pic(.62, .16, ctexMat(372, 96, (c, W, H) => { c.fillStyle = '#1d1a17'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a24a'; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#e9d9b8'; c.font = '500 44px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if ('letterSpacing' in c) c.letterSpacing = '5px'; c.fillText('KLEEDRUIMTE', W / 2, H / 2 + 3); if ('letterSpacing' in c) c.letterSpacing = '0px'; }, 0, .5), -7.893, 2.47, -22.5, PI / 2));
    // ceiling: a plaster tray with a lowered border, light in the cove, brass downlights
    inBucket('ceil', () => { const Y = 2.56, D = 2.745 - Y, b = .45, zA = ZN + b, zB = ZS - b, xa = X0 + b, xb = X1 - b, zc = (zA + zB) / 2;
      noSh(box(6.2, .03, 6.5, ceilP, -11.05, 2.745, -20.2)); for (const z of [ZN + b / 2, ZS - b / 2]) noSh(box(X1 - X0, D, b, ceilP, CX, Y, z)); for (const x of [X0 + b / 2, X1 - b / 2]) noSh(box(b, D, zB - zA, ceilP, x, Y, zc));
      const wash = (len, x, z, rz) => { const o = pic(len, .75, glowM, x, 2.742, z, 0); o.rotation.set(PI / 2, 0, rz); };
      for (const z of [zA + .01, zB - .01]) noSh(box(xb - xa, .012, .012, led, CX, 2.722, z)); for (const x of [xa + .01, xb - .01]) noSh(box(.012, .012, zB - zA, led, x, 2.722, zc));
      wash(xb - xa, CX, zA + .375, 0); wash(xb - xa, CX, zB - .375, PI); wash(zB - zA, xa + .375, zc, -PI / 2); wash(zB - zA, xb - .375, zc, PI / 2);
      for (const [x, z] of [...XC.map(x => [x, ZN + .23]), [-8.86, ZN + .23], [X0 + .23, -21], [X0 + .23, -19.6], [X0 + .23, -18.2], [X1 - .23, -21.2], [X1 - .23, -20.3], [X1 - .23, -19.4], [-12.2, ZS - .23], [-10.5, ZS - .23]]) { cyl(.05, .05, .006, brass, x, Y - .006, z, 10); noSh(cyl(.034, .034, .004, opal, x, Y - .009, z, 8)); } });
  }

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
      const wz = -16.31, bowl = latheS('wcb2', [[.001, 0], [.085, 0], [.125, .018], [.155, .06], [.175, .13], [.184, .22], [.186, .285], [.182, .3], [.166, .3], [.158, .26], [.146, .2], [.12, .15], [.08, .125], [.001, .115]], M.ceramic, xc, .11, wz, 28); bowl.scale.z = 1.42;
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
    cbox(.02, 1.72, .6, .006, brass, -9.366, .2, -16.05); noSh(box(.006, 1.66, .54, M.mirror, -9.354, .23, -16.05)); pic(.54, 1.66, mirT, -9.3505, 1.06, -16.05, PI / 2); // a tall mirror on the end panel
    for (const x of [-13.6, -12.2, -10.8, -9.4]) { box(.075, 2.08, .07, oakK, x, 0, ZF); box(.012, 2.08, .004, brass, x, 0, ZF + .037); }
    const fluted = (x0, w, n) => { box(w, 2.08, .03, oakK, x0 + w / 2, 0, ZF); for (let j = 0; j < n; j++) k.flute(.02, 2.07, flute, x0 + (j + .5) * w / n, .005, ZF + .014); };
    fluted(-13.83, .1925, 4);
    XS.forEach((xc, i) => {
      fluted(xc - .6625, .2525, 6); fluted(xc + .41, .2525, 6);
      cbox(.8, 2.0, .04, .004, wal, xc, .03, ZF); box(.8, .12, .004, brass, xc, .03, ZF + .022); // door and kick plate
      const hx = xc + .31, hz = ZF + .062; rod([hx, .92, hz], [hx, 1.22, hz], .011, brass, null, 8); for (const y of [.96, 1.18]) rod([hx, y, ZF + .02], [hx, y, hz], .007, brass);
      lay(.036, .012, brass, hx, 1.36, ZF + .026, 'z', null, 16); lay(.023, .014, R('#3fae6a', .4), hx, 1.36, ZF + .027, 'z', null, 12);
      for (const y of [.25, 1.0, 1.75]) cyl(.011, .011, .1, brass, xc - .405, y, ZF + .024, 8);
      for (let q = 0; q <= i; q++) box(.012, .075, .004, brass, xc + (q - i / 2) * .03, 1.6, ZF + .022); // I, II, III
      for (const sx of [-1, 1]) noSh(box(.05, 2.0, .012, oakK, xc + sx * .405, .03, ZF - .03)); // door stops, so no light shows through the gap
    });
    box(FW, .205, .1, oakK, FX, 2.045, ZF); box(FW, .012, .11, brass, FX, 2.25, ZF); noSh(box(4.3, .012, .012, led, FX, 2.033, ZF + .04)); pic(4.3, .6, glowM, FX, 1.735, ZF + .0425, 0).rotation.z = PI;
    // the lock turns red while someone is inside
    const red = std('wcBezet', { color: '#2a0503', emissive: '#ff3b30', emissiveIntensity: 1.5 });
    if (ctx.SPOTS) dynamic(() => ctx.SPOTS.toilet.forEach(s => { const o = lay(.0235, .017, red, s.x + .31, 1.36, ZF + .0275, 'z', null, 12); o.castShadow = false; o.visible = false; s.prop = o; }));

    // the vanity: a standing marble wall with two halo mirrors, a floating marble top on fluted drawers, stone bowls and wall taps
    const VZ = -13.2, VX = -13.8, halo = std('wcHalo', { color: '#2a1a08', emissive: '#ffd49a', emissiveIntensity: 1.2 });
    const spill = ctexAlpha(128, 128, (c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H / 2, W * .27, W / 2, H / 2, W * .5); g.addColorStop(0, 'rgba(255,214,150,.62)'); g.addColorStop(.45, 'rgba(255,205,135,.2)'); g.addColorStop(1, 'rgba(255,200,130,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }, { emissive: '#ffd9a0', ei: .8, rough: 1 });
    for (const dz of [-1, 0, 1]) { const s = box(.06, 2.45, 1.0, mwT, VX, 0, VZ + dz); if (!dz) s.scale.z = -1; } for (const dz of [-.5, .5]) box(.004, 2.45, .008, brass, VX + .031, 0, VZ + dz); box(.075, .014, 3.0, brass, VX, 2.45, VZ);
    cbox(.56, .13, 2.76, .008, mw, -13.5, .75, VZ); box(.44, .29, 2.6, oakK, -13.56, .46, VZ); for (let j = 0; j < 52; j++) k.flute(.02, .28, flute, -13.34, .465, VZ - 1.275 + j * .05, null, PI / 2); box(.45, .012, 2.6, brass, -13.555, .448, VZ);
    noSh(box(.014, .01, 2.5, led, -13.4, .436, VZ)); { const o = pic(2.7, .9, glowM, -13.02, .02, VZ, 0); o.rotation.order = 'YXZ'; o.rotation.set(-PI / 2, -PI / 2, 0); }
    for (const bz of [VZ - .68, VZ + .68]) {
      latheS('wcbasin2', [[.06, 0], [.1, .004], [.14, .018], [.178, .048], [.2, .09], [.211, .13], [.208, .137], [.2, .136], [.19, .1], [.168, .062], [.13, .036], [.08, .026], [.001, .024]], trav, -13.49, .88, bz, 36); cyl(.02, .02, .006, brass, -13.49, .904, bz, 10);
      cbox(.012, .07, .24, .003, brass, -13.764, 1.045, bz); rod([-13.77, 1.08, bz], [-13.6, 1.08, bz], .012, brass, null, 8); rod([-13.6, 1.08, bz], [-13.588, 1.045, bz], .012, brass, null, 8, .01);
      for (const s of [-1, 1]) { lay(.016, .04, brass, -13.745, 1.08, bz + s * .085, 'x', null, 10); rod([-13.73, 1.08, bz + s * .085], [-13.722, 1.118, bz + s * .097], .006, brass); }
      pic(1.56, 1.56, spill, -13.7685, 1.58, bz, PI / 2); noSh(lay(.43, .006, halo, -13.762, 1.58, bz, 'x', null, 32)); tor(.37, .013, brass, -13.752, 1.58, bz, PI * 2, null, 6, 36).rotation.y = PI / 2; noSh(lay(.362, .008, M.mirror, -13.752, 1.58, bz, 'x', null, 32)); pic(.728, .728, mirR, -13.7475, 1.58, bz, PI / 2);
    }
    for (const z of [VZ - 1.3, VZ, VZ + 1.3]) { noSh(cbox(.03, .7, .03, .012, opal, -13.745, 1.23, z)); for (const y of [1.205, 1.93]) box(.04, .025, .04, brass, -13.745, y, z); }
    cbox(.22, .012, .42, .004, brassD, -13.47, .88, VZ); bottle(-13.5, .892, VZ - .14); bottle(-13.5, .892, VZ - .06, R('#2a2420', .2)); for (const [dz, dy] of [[.07, 0], [.145, 0], [.1075, .062]]) lay(.034, .17, linen, -13.47, .926 + dy, VZ + dz, 'x', null, 10); // soap, lotion and rolled towels
    { const x = -13.47, z = VZ - 1.18, y = .88; latheS('wcvase', [[.001, 0], [.05, 0], [.075, .03], [.094, .09], [.1, .16], [.09, .22], [.066, .27], [.044, .3], [.042, .31], [.052, .325], [.04, .32], [.03, .3]], R('#cdbfa8', .8), x, y, z, 24); // pampas in a stone vase
      for (let q = 0; q < 6; q++) { const a = q * 1.05 + .3, t = .05 + (q % 3) * .035, P = [x + Math.sin(a) * t, y + .62 + (q % 2) * .1, z + Math.cos(a) * t], Q = [x + Math.sin(a) * t * 1.8, P[1] + .3, z + Math.cos(a) * t * 1.8]; rod([x, y + .3, z], P, .004, R('#b9a37c', .9), null, 4); rod(P, Q, .032, R(q % 2 ? '#e2d3b4' : '#d5c4a1', .95), null, 6, .006); } }
    { const z = VZ + 1.16; cbox(.13, .075, .24, .008, oakK, -13.48, .88, z); cone(.03, .06, M.paper, -13.48, .955, z, 5); candle(-13.36, .88, z - .2, .034, .07, R('#e9e0d0', .5)); }
    cyl(.2, .17, .34, R('#a9825a', .95), -13.5, 0, VZ + .95, 14); tor(.2, .014, R('#8a6a46', .9), -13.5, .34, VZ + .95, PI * 2, null, 5, 14).rotation.x = PI / 2; ico(.15, linen, -13.5, .31, VZ + .95, null, 1).scale.y = .5; // basket for used towels

    // a cluster of opal globes over the panel
    { const cx = -10.45, cz = -13.25; cyl(.2, .2, .025, R('#5a4326', .5, .6), cx, 2.715, cz, 20); for (const [dx, dz, y, r] of [[0, 0, 2.08, .11], [.27, .1, 2.3, .085], [-.25, .14, 2.2, .095], [.1, -.27, 2.4, .075], [-.15, -.23, 2.02, .1]]) { rod([cx + dx * .5, 2.715, cz + dz * .5], [cx + dx, y + r, cz + dz], .005, brass, null, 5); cyl(.02, .028, .03, brass, cx + dx, y + r - .006, cz + dz, 10); noSh(ico(r, opal, cx + dx, y, cz + dz, null, 2)); } }

    // east wall: marble below, warm plaster above, a bench, a side table and a tree by the window
    for (let q = 0; q < 4; q++) { const s = box(.02, 1.05, 1.4125, mw, -7.09, 0, -16.12375 + q * 1.4125); if (q % 2) s.scale.z = -1; } box(.012, .02, 5.65, brass, -7.106, .985, -14.005); inBucket('upper', () => box(.012, 1.75, 5.65, M.plasterS, -7.087, 1.05, -14.005));
    { const g = grp(-7.44, -13.3, 0); cbox(.44, .15, 1.5, .05, boucle, 0, .29, 0, g); box(.4, .03, 1.44, brass, 0, .26, 0, g); for (const sx of [-1, 1]) { for (const sz of [-1, 1]) rod([sx * .17, 0, sz * .66], [sx * .17, .26, sz * .66], .012, brass, g, 8); rod([sx * .17, .08, -.66], [sx * .17, .08, .66], .007, brass, g, 6); }
      lay(.075, .4, R('#a8703f', .55), 0, .515, -.52, 'x', g, 12); cbox(.3, .05, .34, .02, R('#c9b79b', .95), 0, .44, .46, g); cbox(.22, .012, .3, .003, R('#262524', .7), .02, .49, .46, g).rotation.y = .25; }
    { const x = -7.42, z = -14.4; cyl(.13, .14, .02, brass, x, 0, z, 16); cyl(.016, .016, .5, brass, x, .02, z, 8); cyl(.21, .21, .03, mw, x, .52, z, 20); orchid(x - .02, .55, z + .02, 1.15); candle(x + .09, .55, z - .1, .028, .055, R('#e9e0d0', .5)); }
    olive(-7.72, -16.28, .4);
    { const x = -8.55, z = -16.0; cyl(.21, .21, .02, brass, x, 0, z, 18); latheS('wcpouf', [[.001, 0], [.2, 0], [.235, .02], [.255, .07], [.262, .16], [.258, .25], [.24, .32], [.2, .36], [.12, .374], [.001, .376]], boucle, x, .02, z, 28); tor(.242, .008, R('#d9cfbb', .9), x, .35, z, PI * 2, null, 4, 18).rotation.x = PI / 2; } // pouf
    // south wall: the same marble dado and brass rail on both sides of the door; low slabs finish the window wall beside the vanity
    for (let q = 0; q < 4; q++) { const sl = box(1.14625, 1.05, .012, mw, -13.256875 + q * 1.14625, 0, -11.209); if (q % 2) sl.scale.x = -1; } box(.655, 1.05, .012, mw, -7.4275, 0, -11.209);
    box(4.585, .02, .012, brass, -11.5375, .985, -11.217); box(.655, .02, .012, brass, -7.4275, .985, -11.217);
    for (const [z, l] of [[-14.9775, .555], [-11.4575, .485]]) { box(.02, 1.05, l, mwT, -13.79, 0, z); box(.012, .02, l, brass, -13.776, .985, z); }
    // privacy: the windows of this room are frosted
    noSh(box(.008, .49, 5.6, M.frost, -13.975, .56, -14.0)); noSh(box(1.29, 1.89, .008, M.frost, -8.734, .56, -16.975)); inBucket('upper', () => noSh(box(.008, 1.4, 5.6, M.frost, -13.975, 1.05, -14.0)));
    // art above the dado (only there when the walls stand at full height)
    inBucket('upper', () => { const fr = { c: '#b08d48' }, bg = '#efe7d8', arch = (c, x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); c.fill(); };
      const A = [(c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); arch(c, W * .2, H * .2, W * .6, H * .62, '#c9a57a'); c.fillStyle = '#8a5a3a'; c.beginPath(); c.arc(W * .68, H * .3, W * .1, 0, 7); c.fill(); },
        (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = '#b9824a'; c.beginPath(); c.arc(W * .5, H * .34, W * .2, 0, 7); c.fill(); for (const [y, col] of [[.62, '#d9c3a0'], [.74, '#a67c52'], [.86, '#6f4e37']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * y); c.quadraticCurveTo(W * .5, H * (y - .16), W, H * y); c.lineTo(W, H); c.fill(); } },
        (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); arch(c, W * .14, H * .3, W * .44, H * .54, '#8c6a4a'); arch(c, W * .42, H * .18, W * .44, H * .66, '#d8b98c'); c.strokeStyle = '#b08d48'; c.lineWidth = W * .012; c.beginPath(); c.moveTo(W * .1, H * .84); c.lineTo(W * .9, H * .84); c.stroke(); }];
      A.forEach((d, i) => P1.frame(.5, .72, ctexMat(200, 288, d, 0, .9), -12.25 + i * .75, 1.78, -11.185, PI, fr));
      P1.frame(1.3, .62, ctexMat(416, 200, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) { c.strokeStyle = ['#b08d48', '#8c6a4a', '#c9a57a'][i % 3]; c.lineWidth = 2 + (i % 3); c.beginPath(); c.moveTo(-10, H * (.3 + i * .09)); c.bezierCurveTo(W * .3, H * (.05 + i * .1), W * .6, H * (.6 + i * .05), W + 10, H * (.22 + i * .1)); c.stroke(); } c.fillStyle = '#b9824a'; c.beginPath(); c.arc(W * .78, H * .26, H * .11, 0, 7); c.fill(); }, 0, .9), -7.105, 1.8, -13.3, -PI / 2, fr); });
    // ceiling: a smooth plaster tray instead of office tiles, a lowered border with a light cove, brass downlights
    inBucket('ceil', () => { const pl = ceilP, x0 = -13.83, x1 = -7.08, zN = -16.83, zS = -11.2, cx = (x0 + x1) / 2, Y = 2.56, D = 2.745 - Y, zA = zN + 1.6, zB = zS - .45, xa = x0 + .45, xb = x1 - .45, zc = (zA + zB) / 2;
      noSh(box(x1 - x0, .03, zS - zN, pl, cx, 2.745, (zN + zS) / 2)); noSh(box(x1 - x0, D, 1.6, pl, cx, Y, zN + .8)); noSh(box(x1 - x0, D, .45, pl, cx, Y, zS - .225)); for (const x of [x0 + .225, x1 - .225]) noSh(box(.45, D, zB - zA, pl, x, Y, zc));
      const wash = (len, x, z, rz) => { const o = pic(len, .75, glowM, x, 2.742, z, 0); o.rotation.set(PI / 2, 0, rz); };
      for (const z of [zA + .01, zB - .01]) noSh(box(xb - xa, .012, .012, led, cx, 2.722, z)); for (const x of [xa + .01, xb - .01]) noSh(box(.012, .012, zB - zA, led, x, 2.722, zc));
      wash(xb - xa, cx, zA + .375, 0); wash(xb - xa, cx, zB - .375, PI); wash(zB - zA, xa + .375, zc, -PI / 2); wash(zB - zA, xb - .375, zc, PI / 2);
      for (const [x, z] of [[-13.6, -14.4], [-13.6, -13.2], [-13.6, -12.0], [-12.9, -16.1], [-11.5, -16.1], [-10.1, -16.1], [-7.3, -14.6], [-7.3, -13.3], [-7.3, -12.0], [-11.9, -11.42], [-10.3, -11.42]]) { cyl(.05, .05, .006, brass, x, Y - .006, z, 16); noSh(cyl(.034, .034, .004, opal, x, Y - .009, z, 14)); } });
    { const x = -7.42, z = -11.56; cyl(.125, .115, .4, brassD, x, 0, z, 16); cyl(.13, .13, .02, brass, x, .4, z, 16); ico(.012, brass, x, .43, z, null, 0); box(.06, .012, .05, R('#2a221c', .5), x - .13, 0, z); } // pedal bin by the door
  }
}
