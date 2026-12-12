// Parquet floors, painted on a square canvas that repeats, without random numbers (so nothing here touches the seeded office).
import { hsh } from './stone.js';

// One piece of wood in its own frame: x runs along the grain over [0, len], y across it over [0, wid]. The caller has moved,
// turned and clipped the canvas. A tone, a few broad streaks, fine grain lines that wander, and now and then a cathedral figure.
function plank(c, len, wid, tone, seed) {
  c.fillStyle = tone; c.fillRect(-4, -4, len + 8, wid + 8);
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? 'rgba(255,240,215,.07)' : 'rgba(40,22,8,.085)'; c.fillRect(-4, hsh(seed + i * 1.7) * wid, len + 8, wid * (.06 + hsh(seed + i * 2.9) * .2)); }
  const n = Math.max(6, Math.round(wid / 4.5));
  for (let i = 0; i < n; i++) { const y0 = (i + hsh(seed + i * 3.1)) * wid / n, a = .4 + hsh(seed + i * 5.3) * 2.4, ph = hsh(seed + i * 7.7) * 6.28, f = (1.2 + hsh(seed + i * 1.3) * 2.5) * 6.28 / len;
    c.strokeStyle = `rgba(48,27,10,${(.05 + hsh(seed + i * 9.1) * .15).toFixed(3)})`; c.lineWidth = .6 + hsh(seed + i * 4.3) * 1.2; c.beginPath(); c.moveTo(-4, y0 + Math.sin(-4 * f + ph) * a); for (let x = 12; x <= len + 16; x += 16) c.lineTo(x, y0 + Math.sin(x * f + ph) * a); c.stroke(); }
  if (hsh(seed + 40) < .28) { const cx = len * (.25 + hsh(seed + 41) * .5), cy = wid * (.35 + hsh(seed + 42) * .3); c.strokeStyle = 'rgba(48,27,10,.13)'; c.lineWidth = 1; for (let q = 1; q < 5; q++) { c.beginPath(); c.ellipse(cx, cy, len * .06 * q, wid * .1 * q, 0, 0, 6.3); c.stroke(); } }
}
// a rectangular board at (x, y), w by h, grain along its long side; g is half the width of the joint
function board(c, x, y, w, h, tone, seed, g = 1.2) { c.save(); c.beginPath(); c.rect(x + g, y + g, w - 2 * g, h - 2 * g); c.clip(); if (w >= h) { c.translate(x, y); plank(c, w, h, tone, seed); } else { c.translate(x + w, y); c.rotate(Math.PI / 2); plank(c, h, w, tone, seed); } c.restore(); }
const tone = (T, seed) => T[Math.floor(hsh(seed) * T.length) % T.length];

export const OAK = ['#c49a68', '#b98d5c', '#cda670', '#b48652', '#c2935e', '#bb9060'], SMOKED = ['#8a6746', '#7b5a3c', '#94714f', '#705137', '#84613f', '#7f5d40'],
  HONEY = ['#b88a58', '#a97b4b', '#c29766', '#9d7144', '#b3854f'], WALNUT = ['#69493a', '#775743', '#5d4132', '#7e5d47', '#553b2d', '#70503e'], WALNUTR = ['#7d5238', '#6e452d', '#8a5f42', '#633c27', '#76492f'];

// Herringbone: boards L times as long as wide; the canvas holds 2L board widths each way and repeats.
export function drawHerring(c, N, T, L = 5, joint = '#3a2414') {
  const P = 2 * L, w = N / P; c.fillStyle = joint; c.fillRect(0, 0, N, N);
  const put = (x, y, pw, ph, sd) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { const X = x * w + ox, Y = y * w + oy; if (X >= N || Y >= N || X + pw * w <= 0 || Y + ph * w <= 0) continue; board(c, X, Y, pw * w, ph * w, tone(T, sd), sd * 7.3); } };
  for (let s = -1; s < 2; s++) for (let t = 0; t < P; t++) { put(t, t + P * s, L, 1, t * 3.7 + 11); put(t + L, t - L + 1 + P * s, 1, L, t * 5.9 + 47); }
}
// Chevron (point de Hongrie): four columns of boards mitred at 45 degrees, pointing up and down in turn.
export function drawChevron(c, N, T, joint = '#2e1c10') {
  const C = N / 4, ph = N / 8, wid = ph * Math.SQRT1_2, len = C * Math.SQRT2; c.fillStyle = joint; c.fillRect(0, 0, N, N);
  for (let j = 0; j < 4; j++) { const s = j % 2 ? -1 : 1, x0 = j * C; for (let r = -3; r < 12; r++) { const y = r * ph, sd = ((r + 16) % 8) * 4.1 + j * 23.3 + 5; // row r and row r + 8 are the same board
      c.save(); c.beginPath(); c.moveTo(x0 + 1.2, y + 1.6); c.lineTo(x0 + C - 1.2, y - s * C + 1.6); c.lineTo(x0 + C - 1.2, y - s * C + ph - 1.6); c.lineTo(x0 + 1.2, y + ph - 1.6); c.closePath(); c.clip();
      c.translate(x0, y); c.rotate(-s * Math.PI / 4); c.translate(s > 0 ? -wid - 4 : -4, -2); plank(c, len + wid + 12, wid + 4, tone(T, sd), sd * 3.1); c.restore(); } }
}
// A panel floor in the manner of Versailles: a frame of four boards, a dark fillet, and inside it a basket weave laid on the diagonal.
export function drawVersailles(c, N, T, joint = '#3a2414') {
  const b = N * .085, I = N - 2 * b, q = I * Math.SQRT2 / 4; c.fillStyle = joint; c.fillRect(0, 0, N, N);
  board(c, 0, 0, N, b, tone(T, 1), 3); board(c, 0, N - b, N, b, tone(T, 2), 5); board(c, 0, b, b, I, tone(T, 3), 7); board(c, N - b, b, b, I, tone(T, 4), 9);
  c.save(); c.beginPath(); c.rect(b + 3, b + 3, I - 6, I - 6); c.clip(); c.translate(N / 2, N / 2); c.rotate(Math.PI / 4);
  for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) for (let p = 0; p < 3; p++) { const sd = (i + 3) * 13.1 + (j + 3) * 29.7 + p * 3.3; if ((i + j) & 1) board(c, i * q + p * q / 3, j * q, q / 3, q, tone(T, sd), sd * 2.3, 1); else board(c, i * q, j * q + p * q / 3, q, q / 3, tone(T, sd), sd * 2.3, 1); }
  c.restore();
}
// Marquetry of lotus leaves: every tile is a flower of sixteen segments and eight leaves; the edges of the tiles wave, so they lock into each other.
export function drawLotus(c, N, T, joint = '#2a1a10') {
  const A = N * .065, S = 24, wave = t => A * Math.sin(t * 2 * Math.PI);
  const outline = (x0, y0) => { c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i <= S; i++) c.lineTo(x0 + N * i / S, y0 + wave(i / S)); for (let i = 1; i <= S; i++) c.lineTo(x0 + N + wave(i / S), y0 + N * i / S); for (let i = S - 1; i >= 0; i--) c.lineTo(x0 + N * i / S, y0 + N + wave(i / S)); for (let i = S - 1; i >= 0; i--) c.lineTo(x0 + wave(i / S), y0 + N * i / S); c.closePath(); };
  const out = c, M = Math.ceil(A) + 4, off = c.canvas.cloneNode(); off.width = off.height = N + 2 * M; c = off.getContext('2d'); // one tile on its own canvas (its edges wave past the square), laid nine times below
  { const x0 = M, y0 = M, cx = x0 + N / 2, cy = y0 + N / 2;
    c.save(); outline(x0, y0); c.clip();
    for (let k2 = 0; k2 < 16; k2++) { const a = (k2 + .5) * Math.PI / 8, a0 = k2 * Math.PI / 8, a1 = a0 + Math.PI / 8, R = N * 1.1; // sixteen segments, grain along each one
      c.save(); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); c.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); c.closePath(); c.clip(); c.translate(cx, cy); c.rotate(a); c.translate(0, -N * .18); plank(c, N * .9, N * .36, T[((k2 >> 1) % 3) * 2 + (k2 & 1)], k2 * 17.7 + 3); c.restore(); }
    c.strokeStyle = 'rgba(28,16,8,.5)'; c.lineWidth = 1.4; for (let k2 = 0; k2 < 16; k2++) { const a = k2 * Math.PI / 8; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * N, cy + Math.sin(a) * N); c.stroke(); }
    for (let k2 = 0; k2 < 8; k2++) { const a = k2 * Math.PI / 4, diag = k2 % 2, len = N * (diag ? Math.SQRT1_2 : .5) - 2, hw = N * (diag ? .105 : .085); // eight leaves: to the middle of each edge and to each corner
      for (const sd of [-1, 1]) { c.save(); c.translate(cx, cy); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .5, sd * hw * 2, len, 0); c.closePath(); c.clip(); c.rotate(sd * .16); c.translate(-4, sd > 0 ? -len * .18 : -hw - 4); plank(c, len * 1.15, len * .18 + hw + 8, T[(k2 * 2 + (sd > 0 ? 1 : 4)) % T.length], k2 * 9.3 + sd * 2 + 80); c.restore(); }
      c.save(); c.translate(cx, cy); c.rotate(a); c.strokeStyle = 'rgba(24,14,7,.62)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .5, hw * 2, len, 0); c.quadraticCurveTo(len * .5, -hw * 2, 0, 0); c.moveTo(0, 0); c.lineTo(len, 0); c.stroke(); c.restore(); }
    c.restore(); c.strokeStyle = 'rgba(20,12,6,.75)'; c.lineWidth = 2; outline(x0, y0); c.stroke(); }
  out.fillStyle = joint; out.fillRect(0, 0, N, N); for (const ox of [-1, 0, 1]) for (const oy of [-1, 0, 1]) out.drawImage(off, ox * N - M, oy * N - M);
}
