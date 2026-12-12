// Stone and mirror glass, painted on a canvas without random numbers (so nothing here touches the seeded office).

export const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const cloud = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

// A vein is a ribbon that wanders: its heading drifts on two slow waves, its width swells and thins,
// a wide faint halo lies under a fine core, and thinner veins branch off it.
export function vein(c, x, y, ang, len, w, rgb, al, seed, depth = 0) {
  const n = Math.max(10, Math.round(len / 6)), st = len / n, p1 = hsh(seed) * 6.283, p2 = hsh(seed + 1) * 6.283, f1 = (.9 + hsh(seed + 2)) * 5 / n, f2 = (.9 + hsh(seed + 3)) * 14 / n, sway = depth ? .32 : .46, P = [];
  for (let i = 0; i <= n; i++) { const a = ang + Math.sin(i * f1 + p1) * sway + Math.sin(i * f2 + p2) * .18, t = i / n;
    P.push([x, y, -Math.sin(a), Math.cos(a), w * (.28 + .72 * Math.abs(Math.sin(i * f2 * .8 + p1))) * (depth ? Math.cos(t * 1.45) : 1)]); x += Math.cos(a) * st; y += Math.sin(a) * st; }
  if (w > 12) { const stp = Math.max(1, Math.round(w * .55 / st)); for (let i = 0; i <= n; i += stp) cloud(c, P[i][0], P[i][1], P[i][4] * 1.1 + w * .55, rgb, al * .36); return; } // a broad band is a row of soft clouds, and it does not branch
  for (const [k, a] of [[7, .055], [3, .13], [1, .75]]) { c.fillStyle = `rgba(${rgb},${(al * a).toFixed(3)})`; c.beginPath();
    for (let i = 0; i <= n; i++) { const [px, py, nx, ny, h] = P[i], q = h * k * .5; if (i) c.lineTo(px + nx * q, py + ny * q); else c.moveTo(px + nx * q, py + ny * q); }
    for (let i = n; i >= 0; i--) { const [px, py, nx, ny, h] = P[i], q = h * k * .5; c.lineTo(px - nx * q, py - ny * q); } c.closePath(); c.fill(); }
  if (depth < 2) for (let b = 0; b < (depth ? 1 : 3); b++) { const i = Math.floor(n * (.15 + hsh(seed + 7 + b * 3) * .65)), sd = hsh(seed + 8 + b * 3) < .5 ? -1 : 1;
    vein(c, P[i][0], P[i][1], ang + sd * (.35 + hsh(seed + 9 + b * 3) * .55), len * (.25 + hsh(seed + 10 + b) * .3), w * .55, rgb, al * .8, seed * 1.7 + b * 31.3 + 3, depth + 1); }
}

// A slab: soft clouds first, then the veins, all leaning the same way so two slabs can be book-matched.
// veins: [rgb, alpha, how many, width, heading (1.57 is straight down), seed]; widths are for a slab 512 px wide.
export function stone(c, W, H, base, clouds, veins) {
  c.fillStyle = base; c.fillRect(0, 0, W, H); const u = W / 512;
  for (let i = 0; i < 22; i++) cloud(c, hsh(i * 3.1 + 1) * W, hsh(i * 5.3 + 2) * H, W * (.1 + hsh(i * 7.7 + 3) * .16), clouds[i % clouds.length][0], clouds[i % clouds.length][1]);
  for (const [rgb, al, n, w, lean, seed] of veins) for (let i = 0; i < n; i++) { const a = lean + (hsh(seed + i * 3.3) - .5) * .3, len = H * 1.2 / Math.sin(a);
    vein(c, W * (i + .2 + hsh(seed + i * 7.7) * .6) / n - Math.cos(a) * len * .5, -H * .08, a, len, w * u * (.7 + hsh(seed + i) * .6), rgb, al, seed + i * 13.1); }
}
// warm marble: cream, with broad soft bands, two bold gold veins and finer taupe ones
export const WARM = ['#efe6d7', [['206,182,146', .2], ['255,252,244', .3], ['196,170,132', .14]],
  [['188,160,120', .22, 2, 30, 1.1, 5], ['172,128,66', .78, 2, 5, 1.12, 21], ['126,102,84', .5, 2, 2.6, 1.2, 47], ['192,150,92', .55, 3, 1.4, 1.02, 83]]];

// dark marble: deep brown with a net of pale and golden veins
export const DARK = ['#4b382c', [['40,28,21', .3], ['128,98,74', .24], ['30,20,15', .25]],
  [['236,218,190', .5, 2, 2.6, 1.1, 91], ['206,160,96', .5, 3, 1.4, 1.28, 133], ['236,218,190', .34, 3, 1.0, .92, 177], ['236,218,190', .3, 2, 1.0, 2.1, 211]]];

// The toilet floor as a map of the room (200 px per metre, west on the left, north on top):
// slabs of 1.2 x 0.6 m in half bond, each with its own tone and veins, around a dark inlaid panel.
export function drawWcFloor(c, W, H) {
  const S = 200, SW = 240, SH = 120, px = x => (x + 14) * S, pz = z => (z + 17) * S;
  c.fillStyle = '#d9c9ab'; c.fillRect(0, 0, W, H);
  for (let r = 0; r * SH < H; r++) for (let q = -1; q * SW < W; q++) { const x0 = q * SW + (r % 2) * SW / 2, y0 = r * SH, sd = q * 37.3 + r * 91.7 + 11, h = hsh(sd);
    c.save(); c.beginPath(); c.rect(x0, y0, SW, SH); c.clip();
    c.fillStyle = h < .45 ? `rgba(150,116,76,${(.02 + hsh(sd + 1) * .08).toFixed(3)})` : `rgba(248,240,220,${(.06 + hsh(sd + 1) * .2).toFixed(3)})`; c.fillRect(x0, y0, SW, SH);
    cloud(c, x0 + hsh(sd + 2) * SW, y0 + hsh(sd + 3) * SH, 50 + hsh(sd + 4) * 70, '172,140,100', .16); cloud(c, x0 + hsh(sd + 5) * SW, y0 + hsh(sd + 6) * SH, 50 + hsh(sd + 7) * 80, '252,246,232', .26);
    const a = hsh(sd + 8) < .5 ? .45 + hsh(sd + 9) * .5 : 2.2 + hsh(sd + 9) * .5, len = SH * 1.3 / Math.sin(a); // the veins cross the slab at a slant, to the left or to the right
    vein(c, x0 + SW * (.2 + hsh(sd + 10) * .6) - Math.cos(a) * len * .5, y0 - 8, a, len, 2.2 + hsh(sd + 11) * 1.6, '170,128,70', .6, sd * 1.3 + 5);
    if (h > .35) vein(c, x0 + SW * hsh(sd + 12) - Math.cos(a) * len * .5, y0 - 8, a + (hsh(sd + 13) - .5) * .4, len, 1.2, '124,100,80', .42, sd * 2.1 + 9);
    if (h > .6) vein(c, x0 + SW * hsh(sd + 14) - Math.cos(a) * len * .5, y0 - 8, a + .25, len, 3, '255,250,238', .5, sd * 3.7 + 2);
    c.restore(); }
  c.strokeStyle = 'rgba(104,84,60,.5)'; c.lineWidth = 1.2; c.beginPath(); for (let r = 0; r * SH <= H; r++) { c.moveTo(0, r * SH + .5); c.lineTo(W, r * SH + .5); for (let q = -1; q * SW < W; q++) { const x = q * SW + (r % 2) * SW / 2 + .5; c.moveTo(x, r * SH); c.lineTo(x, r * SH + SH); } } c.stroke();
  // the panel: a plain band between two brass strips (real metal, laid in rooms.js) around a dark field of three slabs
  c.fillStyle = '#e6dac4'; c.fillRect(px(-12.55), pz(-14.2), 4.2 * S, 1.9 * S);
  const X0 = px(-12.41), X1 = px(-8.49), Z0 = pz(-14.06), Z1 = pz(-12.44), PW = X1 - X0, PH = Z1 - Z0;
  c.save(); c.beginPath(); c.rect(X0, Z0, PW, PH); c.clip(); c.fillStyle = '#5b4434'; c.fillRect(X0, Z0, PW, PH);
  for (let i = 0; i < 18; i++) cloud(c, X0 + hsh(i * 2.9 + 40) * PW, Z0 + hsh(i * 4.1 + 41) * PH, 60 + hsh(i * 6.3 + 42) * 110, i % 2 ? '40,28,21' : '128,98,74', .32);
  for (let s = 0; s < 3; s++) { c.save(); c.beginPath(); c.rect(X0 + s * PW / 3, Z0, PW / 3, PH); c.clip(); const x0 = X0 + s * PW / 3, m = s === 1 ? -1 : 1; // the middle slab mirrors its neighbours
    for (let i = 0; i < 5; i++) { const a = m > 0 ? .75 + hsh(i * 3.7 + 60) * .6 : Math.PI - .75 - hsh(i * 3.7 + 60) * .6, len = PH * 1.3 / Math.sin(a), xs = m > 0 ? hsh(i * 5.1 + 61) : 1 - hsh(i * 5.1 + 61);
      vein(c, x0 + PW / 3 * xs - Math.cos(a) * len * .5, Z0 - 8, a, len, i % 3 ? 1.4 : 2.7, i % 3 === 1 ? '206,160,96' : '236,218,190', i % 3 ? .48 : .56, 70 + i * 9.7); }
    c.restore(); }
  c.strokeStyle = 'rgba(30,20,14,.55)'; c.lineWidth = 1.2; c.beginPath(); for (const s of [1, 2]) { c.moveTo(X0 + s * PW / 3, Z0); c.lineTo(X0 + s * PW / 3, Z1); } c.stroke();
  c.restore();
}

// What a mirror in the toilets sees, out of focus: warm plaster over a marble dado with its brass rail, the lit walnut stalls on one side,
// the globes of the lamp (round mirror) or the olive tree (tall mirror), and a sheen across the glass.
export function drawMirror(c, W, H, round) {
  c.clearRect(0, 0, W, H); c.save(); c.beginPath(); if (round) c.arc(W / 2, H / 2, W / 2 - 1, 0, 7); else c.rect(0, 0, W, H); c.clip();
  const rail = round ? .6 : .55; let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6ead2'); g.addColorStop(.16, '#e3d3b6'); g.addColorStop(rail - .01, '#d2c0a2'); g.addColorStop(rail, '#b08a48'); g.addColorStop(rail + .018, '#c9a660'); g.addColorStop(rail + .022, '#f1e9da'); g.addColorStop(1, '#e0d3bd'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) vein(c, W * (.1 + i * .3), H * rail, 1.1, H * .6, W / 90, '176,134,76', .5, 300 + i * 7); // veins in the dado
  if (round) { g = c.createLinearGradient(W * .6, 0, W, 0); g.addColorStop(0, 'rgba(126,74,42,0)'); g.addColorStop(.35, 'rgba(126,74,42,.9)'); g.addColorStop(1, 'rgba(92,52,30,.95)'); c.fillStyle = g; c.fillRect(W * .6, H * .2, W * .4, H); // the stalls
    g = c.createLinearGradient(0, H * .16, 0, H * .36); g.addColorStop(0, 'rgba(255,214,150,0)'); g.addColorStop(.3, 'rgba(255,220,160,.95)'); g.addColorStop(1, 'rgba(255,200,130,0)'); c.fillStyle = g; c.fillRect(W * .68, H * .16, W * .32, H * .2);
    for (const [x, y, r] of [[.34, .3, .085], [.44, .22, .07], [.25, .21, .075], [.38, .13, .06]]) { cloud(c, W * x, H * y, W * r * 2.4, '255,236,196', .5); cloud(c, W * x, H * y, W * r, '255,252,240', 1); } }
  else { for (let i = 0; i < 16; i++) cloud(c, W * (.5 + hsh(i * 2.3 + 90) * .5), H * (.1 + hsh(i * 3.9 + 91) * .42), W * (.12 + hsh(i * 5.7 + 92) * .14), i % 3 ? '118,134,96' : '150,162,124', .5);
    c.strokeStyle = 'rgba(110,94,76,.5)'; c.lineWidth = W * .028; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * .76, H * .84); c.quadraticCurveTo(W * .72, H * .6, W * .78, H * .4); c.stroke(); cloud(c, W * .76, H * .9, W * .3, '226,214,194', .95); }
  g = c.createLinearGradient(0, H * .15, W, H * .85); g.addColorStop(.2, 'rgba(255,255,255,0)'); g.addColorStop(.34, 'rgba(255,255,255,.2)'); g.addColorStop(.42, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.1)'); g.addColorStop(.56, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .25, W / 2, H / 2, Math.max(W, H) * .62); g.addColorStop(0, 'rgba(50,34,18,0)'); g.addColorStop(1, 'rgba(50,34,18,.3)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.restore();
}

// The antique mirror behind the bar: bronze glass, mottled with age, with the lamps of the room as soft points of light.
export function drawBarMirror(c, W, H) {
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8a7256'); g.addColorStop(.5, '#6b563f'); g.addColorStop(1, '#4a3a2b'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) cloud(c, hsh(i * 2.7 + 400) * W, hsh(i * 4.3 + 401) * H, W * (.04 + hsh(i * 6.1 + 402) * .09), i % 3 ? '40,28,18' : '176,150,112', i % 3 ? .22 : .2);
  for (let i = 0; i < 9; i++) { const x = W * (.06 + i * .11), y = H * (.18 + hsh(i * 3.3 + 410) * .2); cloud(c, x, y, W * .05, '255,220,160', .5); cloud(c, x, y, W * .018, '255,246,224', .95); }
  g = c.createLinearGradient(0, 0, W, H); g.addColorStop(.25, 'rgba(255,255,255,0)'); g.addColorStop(.36, 'rgba(255,244,224,.14)'); g.addColorStop(.44, 'rgba(255,255,255,0)'); g.addColorStop(.62, 'rgba(255,244,224,.08)'); g.addColorStop(.68, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}

// A floor of marble slabs that repeats: 2.4 x 2.4 m on a square canvas, slabs of 1.2 x 0.6 m in half bond.
// Eight different slabs; the ones cut by the edge of the canvas continue on the other side.
export function drawTiles(c, W, H) {
  const SW = W / 2, SH = H / 4; c.fillStyle = '#d9c9ab'; c.fillRect(0, 0, W, H);
  for (let r = 0; r < 4; r++) for (let q = -1; q < 2; q++) { const x0 = q * SW + (r % 2) * SW / 2, y0 = r * SH, sd = ((((q % 2) + 2) % 2) + r * 2) * 53.7 + 300, h = hsh(sd);
    c.save(); c.beginPath(); c.rect(x0, y0, SW, SH); c.clip();
    c.fillStyle = h < .45 ? `rgba(150,116,76,${(.02 + hsh(sd + 1) * .08).toFixed(3)})` : `rgba(248,240,220,${(.06 + hsh(sd + 1) * .2).toFixed(3)})`; c.fillRect(x0, y0, SW, SH);
    cloud(c, x0 + hsh(sd + 2) * SW, y0 + hsh(sd + 3) * SH, SW * (.2 + hsh(sd + 4) * .3), '172,140,100', .16); cloud(c, x0 + hsh(sd + 5) * SW, y0 + hsh(sd + 6) * SH, SW * (.2 + hsh(sd + 7) * .32), '252,246,232', .26);
    const a = hsh(sd + 8) < .5 ? .45 + hsh(sd + 9) * .5 : 2.2 + hsh(sd + 9) * .5, len = SH * 1.3 / Math.sin(a), u = SW / 240;
    vein(c, x0 + SW * (.2 + hsh(sd + 10) * .6) - Math.cos(a) * len * .5, y0 - 8, a, len, (2.2 + hsh(sd + 11) * 1.6) * u, '170,128,70', .6, sd * 1.3 + 5);
    if (h > .35) vein(c, x0 + SW * hsh(sd + 12) - Math.cos(a) * len * .5, y0 - 8, a + (hsh(sd + 13) - .5) * .4, len, 1.2 * u, '124,100,80', .42, sd * 2.1 + 9);
    if (h > .6) vein(c, x0 + SW * hsh(sd + 14) - Math.cos(a) * len * .5, y0 - 8, a + .25, len, 3 * u, '255,250,238', .5, sd * 3.7 + 2);
    c.restore(); }
  c.strokeStyle = 'rgba(104,84,60,.5)'; c.lineWidth = 2; c.beginPath(); for (let r = 0; r <= 4; r++) { c.moveTo(0, r * SH); c.lineTo(W, r * SH); if (r < 4) for (let q = 0; q <= 2; q++) { const x = q * SW + (r % 2) * SW / 2; c.moveTo(x % W, r * SH); c.lineTo(x % W, r * SH + SH); } } c.stroke();
}

// mocha marble: the mid tone between the cream and the dark stone
export const TAUPE = ['#8c7155', [['104,82,60', .24], ['168,142,112', .24], ['78,60,44', .18]],
  [['236,224,204', .4, 2, 2.4, 1.1, 301], ['120,96,72', .42, 3, 1.6, 1.25, 337], ['214,180,120', .4, 2, 1.2, .95, 371]]];
// A round inlay for the lobby floor: a compass star of cream marble on taupe, inside a band of dark stone, with lines of brass between the stones
// and the monogram in the middle. Everything outside the circle stays clear, so the slabs of the floor show around it.
export function drawMedallion(c, W, H) {
  const cx = W / 2, cy = H / 2, R = W * .492, PI = Math.PI, gold = '#c9a24a', goldL = '#e6cc86';
  c.clearRect(0, 0, W, H);
  const fill = (path, pal, rot = 0) => { c.save(); c.beginPath(); path(); c.clip(); c.translate(cx, cy); c.rotate(rot); c.translate(-cx, -cy); stone(c, W, H, ...pal); c.restore(); };
  const ring = (r, w, col = gold) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(cx, cy, r, 0, 6.3); c.stroke(); };
  const P = (a, r) => [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
  fill(() => c.arc(cx, cy, R, 0, 6.3), DARK); fill(() => c.arc(cx, cy, R * .86, 0, 6.3), TAUPE);
  // sixteen points: eight long, eight short; every point is two facets, one a shade darker, so the star seems cut in relief
  for (const [n, len, half, off] of [[8, .6, .16, PI / 8], [8, .84, .2, 0]]) for (let i = 0; i < n; i++) { const a = off + i * 2 * PI / n, tip = P(a, R * len), b = P(a, R * .1);
    for (const sd of [-1, 1]) { const w = P(a + sd * half * 1.7, R * .26), path = () => { c.moveTo(...b); c.lineTo(...w); c.lineTo(...tip); c.closePath(); };
      fill(path, WARM, a + sd * .5); if (sd > 0) { c.save(); c.beginPath(); path(); c.fillStyle = 'rgba(112,84,52,.26)'; c.fill(); c.restore(); }
      c.strokeStyle = gold; c.lineWidth = W / 380; c.lineJoin = 'round'; c.beginPath(); path(); c.stroke(); } }
  fill(() => c.arc(cx, cy, R * .2, 0, 6.3), DARK, 1); ring(R * .2, W / 170); ring(R * .2 - W / 110, W / 500, goldL);
  ring(R * .86, W / 150); ring(R * .86 + W / 90, W / 520, goldL); ring(R * .93, W / 400); ring(R - W / 190, W / 110); ring(R - W / 190, W / 520, goldL);
  for (let i = 0; i < 32; i++) { const p = P(i * PI / 16 + PI / 32, R * .93); c.fillStyle = gold; c.beginPath(); c.arc(p[0], p[1], W / 230, 0, 6.3); c.fill(); }
  c.fillStyle = gold; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${Math.round(W * .1)}px Jost, sans-serif`; c.fillText('W&V', cx, cy + W * .006);
}

// The lobby floor: square slabs of 0.8 m, a shade deeper than the hall, with a small dark stone set in brass where four slabs meet.
// Two by two slabs on a square canvas that repeats every 1.6 m.
export function drawCabochon(c, W, H) {
  const S = W / 2, k = S * .09, u = S / 300; c.fillStyle = '#cbb695'; c.fillRect(0, 0, W, H);
  for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) { const x0 = q * S, y0 = r * S, sd = (q + r * 2) * 61.3 + 500, h = hsh(sd);
    c.save(); c.beginPath(); c.rect(x0, y0, S, S); c.clip();
    c.fillStyle = h < .5 ? `rgba(140,106,70,${(.03 + hsh(sd + 1) * .07).toFixed(3)})` : `rgba(248,238,216,${(.05 + hsh(sd + 1) * .14).toFixed(3)})`; c.fillRect(x0, y0, S, S);
    cloud(c, x0 + hsh(sd + 2) * S, y0 + hsh(sd + 3) * S, S * (.25 + hsh(sd + 4) * .3), '160,128,90', .16); cloud(c, x0 + hsh(sd + 5) * S, y0 + hsh(sd + 6) * S, S * (.25 + hsh(sd + 7) * .3), '246,238,220', .24);
    const a = hsh(sd + 8) < .5 ? .5 + hsh(sd + 9) * .45 : 2.2 + hsh(sd + 9) * .45, len = S * 1.3 / Math.sin(a);
    vein(c, x0 + S * (.2 + hsh(sd + 10) * .6) - Math.cos(a) * len * .5, y0 - 8, a, len, (2 + hsh(sd + 11) * 1.4) * u, '160,118,62', .55, sd * 1.3 + 5);
    if (h > .3) vein(c, x0 + S * hsh(sd + 12) - Math.cos(a) * len * .5, y0 - 8, a + (hsh(sd + 13) - .5) * .4, len, 1.1 * u, '118,94,72', .4, sd * 2.1 + 9);
    c.restore(); }
  c.strokeStyle = 'rgba(112,88,60,.55)'; c.lineWidth = 2; for (const p of [0, S, W]) { c.beginPath(); c.moveTo(p, 0); c.lineTo(p, H); c.moveTo(0, p); c.lineTo(W, p); c.stroke(); }
  for (const px of [0, S, W]) for (const py of [0, S, W]) { const path = () => { c.beginPath(); c.moveTo(px, py - k); c.lineTo(px + k, py); c.lineTo(px, py + k); c.lineTo(px - k, py); c.closePath(); };
    c.save(); path(); c.clip(); c.translate(px - W * .3, py - H * .6); stone(c, W, H, ...DARK); c.restore(); c.strokeStyle = '#c9a24a'; c.lineWidth = W / 300; path(); c.stroke(); }
}
