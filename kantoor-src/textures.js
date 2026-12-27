// Procedural PBR textures: colour, roughness and normal maps drawn on canvas, so the office ships without image files.
import * as THREE from 'three';

let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const pick = a => a[Math.floor(rnd() * a.length)];
export const reseed = s => { seed = s; };

// value noise + fbm (tileable over the canvas size)
function hash(x, y, p) { x = ((x % p) + p) % p; y = ((y % p) + p) % p; let h = x * 374761393 + y * 668265263; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, y, p) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, p), b = hash(xi + 1, yi, p), c = hash(xi, yi + 1, p), d = hash(xi + 1, yi + 1, p); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export function fbm(x, y, p, oct = 4) { let s = 0, a = .5, f = 1; for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f, p * f); a *= .5; f *= 2; } return s; }

let MAXANI = 8;
export const setAniso = n => { MAXANI = n; };
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return { r: (n >> 16 & 255) / 255, g: (n >> 8 & 255) / 255, b: (n & 255) / 255 }; };
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = MAXANI;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function draw(w, h, fn, srgb = true) { const c = canvas(w, h); fn(c.getContext('2d'), w, h); return tex(c, srgb); }

// height canvas -> tangent-space normal map
function normalFrom(hc, strength) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data;
  const out = canvas(w, h), ctx = out.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
  const H = (x, y) => src[((((y + h) % h) * w + ((x + w) % w)) * 4)] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (-dx / l * .5 + .5) * 255; d[i + 1] = (dy / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); return tex(out, false);
}
function noiseFill(ctx, w, h, p, oct, fn) {
  const img = ctx.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = fbm(x / w * p, y / h * p, p, oct); const [r, g, b] = fn(v, x, y); const i = (y * w + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; }
  ctx.putImageData(img, 0, 0);
}

// a set = {map, normalMap, roughnessMap, size (metres one tile covers)}
function set(color, height, rough, strength, size) {
  return { map: color ? tex(color) : null, normalMap: height ? normalFrom(height, strength) : null, roughnessMap: rough ? tex(rough, false) : null, size };
}

// wood grain into a rectangle on ctx (and height ctx), grain running along the long side
function grain(c, hc, x, y, w, h, base, dark, rot) {
  c.save(); hc.save(); c.translate(x, y); hc.translate(x, y); if (rot) { c.rotate(rot); hc.rotate(rot); }
  c.fillStyle = base; c.fillRect(0, 0, w, h); hc.fillStyle = '#d0d0d0'; hc.fillRect(0, 0, w, h);
  const along = w > h, L = along ? w : h, S = along ? h : w, off = rnd() * 1000;
  for (let i = 0; i < S * 0.9; i++) {
    const s = (i / (S * .9)) * S; const a = .04 + .1 * fbm(s * .08 + off, off, 64, 2);
    c.strokeStyle = `rgba(${dark},${a})`; c.lineWidth = .6 + rnd() * 1.2; c.beginPath();
    for (let t = 0; t <= L; t += 8) { const wob = Math.sin(t * .015 + off + s * .03) * 2.2 + (fbm(t * .02 + off, s * .05, 64, 2) - .5) * 5; const px = along ? t : s + wob, py = along ? s + wob : t; t ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  }
  if (rnd() < .35) { const kx = along ? rnd() * L : S * (.2 + rnd() * .6), ky = along ? S * (.2 + rnd() * .6) : rnd() * L; const g = c.createRadialGradient(kx, ky, 0, kx, ky, S * .18); g.addColorStop(0, `rgba(${dark},.55)`); g.addColorStop(1, `rgba(${dark},0)`); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  // bevel at the plank edges in the height map
  hc.strokeStyle = '#000'; hc.lineWidth = 3; hc.strokeRect(1, 1, w - 2, h - 2); hc.strokeStyle = '#606060'; hc.lineWidth = 2; hc.strokeRect(3, 3, w - 6, h - 6);
  c.strokeStyle = 'rgba(30,15,5,.55)'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2);
  c.restore(); hc.restore();
}

export function planks(tones, dark, size = 2.4) {
  const N = 1024, c = canvas(N, N), h = canvas(N, N), ctx = c.getContext('2d'), hx = h.getContext('2d');
  const rows = 8, rh = N / rows;
  for (let r = 0; r < rows; r++) { let x = -rnd() * 400; while (x < N) { const len = 300 + rnd() * 360; grain(ctx, hx, x, r * rh, len, rh, pick(tones), dark); if (x + len > N) grain(ctx, hx, x - N, r * rh, len, rh, pick(tones), dark); x += len; } }
  const rr = canvas(256, 256); noiseFill(rr.getContext('2d'), 256, 256, 8, 4, v => { const g = 110 + v * 80; return [g, g, g]; });
  return set(c, h, rr, 2.4, size);
}
export function woodPanel(base, dark, size = 1.2) { // continuous grain for table tops
  const N = 1024, c = canvas(N, N), h = canvas(N, N), ctx = c.getContext('2d'), hx = h.getContext('2d');
  grain(ctx, hx, -4, -4, N + 8, N + 8, base, dark);
  return set(c, null, null, 0, size);
}
export function carpet(base, size = 1) {
  const N = 512, c = canvas(N, N), h = canvas(N, N), ctx = c.getContext('2d'), hx = h.getContext('2d');
  const b = hexRGB(base);
  noiseFill(ctx, N, N, 64, 3, (v, x, y) => { const t = ((Math.floor(x / 128) + Math.floor(y / 128)) % 2) ? .97 : 1.02; const s = (.82 + v * .36) * t; return [b.r * 255 * s, b.g * 255 * s, b.b * 255 * s]; });
  noiseFill(hx, N, N, 128, 2, v => { const g = v * 255; return [g, g, g]; });
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; for (let i = 0; i <= N; i += 128) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, N); ctx.moveTo(0, i); ctx.lineTo(N, i); ctx.stroke(); }
  return set(c, h, null, 3, size);
}
export function fabric(base, size = .35) {
  const N = 256, c = canvas(N, N), h = canvas(N, N), ctx = c.getContext('2d'), hx = h.getContext('2d'); const b = hexRGB(base);
  noiseFill(ctx, N, N, 16, 3, (v, x, y) => { const wv = ((x >> 1) + (y >> 1)) % 2 ? .93 : 1.05; const s = (.88 + v * .22) * wv; return [b.r * 255 * s, b.g * 255 * s, b.b * 255 * s]; });
  noiseFill(hx, N, N, 32, 2, (v, x, y) => { const g = (((x >> 1) + (y >> 1)) % 2 ? 90 : 170) + v * 60; return [g, g, g]; });
  return set(c, h, null, 2.5, size);
}
export function plaster(base, size = 2) {
  const N = 512, c = canvas(N, N), h = canvas(N, N), b = hexRGB(base);
  noiseFill(c.getContext('2d'), N, N, 16, 5, v => { const s = .95 + v * .08; return [b.r * 255 * s, b.g * 255 * s, b.b * 255 * s]; });
  noiseFill(h.getContext('2d'), N, N, 32, 4, v => { const g = v * 255; return [g, g, g]; });
  return set(c, h, null, .8, size);
}
export function brick(size = 1.2) { // Dutch red-brown brick in half-bond
  const N = 512, c = canvas(N, N), h = canvas(N, N), ctx = c.getContext('2d'), hx = h.getContext('2d');
  ctx.fillStyle = '#b9b2a6'; ctx.fillRect(0, 0, N, N); hx.fillStyle = '#000'; hx.fillRect(0, 0, N, N);
  const bw = 96, bh = 32, m = 5;
  for (let r = 0; r < N / bh; r++) for (let k = -1; k < N / bw + 1; k++) {
    const x = k * bw + (r % 2 ? bw / 2 : 0), y = r * bh; const t = pick(['#7a3b2a', '#8a4430', '#6e3326', '#93503a', '#7f4030', '#5f2c22']);
    ctx.fillStyle = t; ctx.fillRect(x + m / 2, y + m / 2, bw - m, bh - m);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(${rnd() > .5 ? '255,220,200' : '0,0,0'},${rnd() * .12})`; ctx.fillRect(x + m / 2 + rnd() * (bw - m), y + m / 2 + rnd() * (bh - m), 2, 2); }
    hx.fillStyle = '#c8c8c8'; hx.fillRect(x + m / 2, y + m / 2, bw - m, bh - m);
  }
  return set(c, h, null, 4, size);
}
export function klinkers(size = 1.2) { // herringbone street pavers
  const N = 512, c = canvas(N, N), h = canvas(N, N), ctx = c.getContext('2d'), hx = h.getContext('2d');
  ctx.fillStyle = '#5c5048'; ctx.fillRect(0, 0, N, N); hx.fillStyle = '#000'; hx.fillRect(0, 0, N, N);
  const u = 32;
  for (let i = -2; i < N / u + 2; i++) for (let j = -2; j < N / u + 2; j++) {
    const x = i * u * 2 + (j % 2) * u, y = j * u; const hor = (i + j) % 2 === 0;
    const w = hor ? u * 2 : u, hh = hor ? u : u * 2;
    ctx.fillStyle = pick(['#8a6f60', '#7b6152', '#94786a', '#6f574a', '#85695a']); ctx.fillRect(x + 2, y + 2, w - 4, hh - 4);
    hx.fillStyle = '#bbb'; hx.fillRect(x + 2, y + 2, w - 4, hh - 4);
  }
  return set(c, h, null, 3, size);
}
export function asphalt(size = 3) {
  const N = 512, c = canvas(N, N), h = canvas(N, N);
  noiseFill(c.getContext('2d'), N, N, 64, 3, (v, x, y) => { const g = 38 + v * 26 + (hash(x, y, 9999) > .97 ? 30 : 0); return [g, g, g + 2]; });
  noiseFill(h.getContext('2d'), N, N, 128, 2, v => { const g = v * 255; return [g, g, g]; });
  return set(c, h, null, 2, size);
}
export function grass(size = 4) {
  const N = 512, c = canvas(N, N), h = canvas(N, N);
  // freshly mown: bands of a mower's width that lie the other way and catch the light differently
  noiseFill(c.getContext('2d'), N, N, 32, 5, (v, x, y) => { const n = hash(x, y, 7777) * .25, st = 1 + .05 * Math.max(-1, Math.min(1, Math.sin(y / N * Math.PI * 4) * 6)); return [(38 + v * 34 + n * 16) * st, (72 + v * 46 + n * 22) * st, (30 + v * 22) * st]; });
  noiseFill(h.getContext('2d'), N, N, 128, 2, v => { const g = v * 255; return [g, g, g]; });
  return set(c, h, null, 2, size);
}
export function terrazzo(size = 1.5) {
  const N = 512, c = canvas(N, N), ctx = c.getContext('2d');
  noiseFill(ctx, N, N, 8, 3, v => { const g = 226 + v * 18; return [g, g - 2, g - 6]; });
  for (let i = 0; i < 1400; i++) { const r = 1 + rnd() * 5; ctx.fillStyle = pick(['#9a9590', '#6f6a66', '#c7b8a6', '#e7e2da', '#a8786a', '#5f6a66']); ctx.beginPath(); ctx.ellipse(rnd() * N, rnd() * N, r, r * (.5 + rnd() * .5), rnd() * 3, 0, 7); ctx.fill(); }
  return set(c, null, null, 0, size);
}
export function tiles(color, grout, size = .6, n = 4) {
  const N = 256, c = canvas(N, N), h = canvas(N, N), ctx = c.getContext('2d'), hx = h.getContext('2d'); const s = N / n;
  ctx.fillStyle = grout; ctx.fillRect(0, 0, N, N); hx.fillStyle = '#000'; hx.fillRect(0, 0, N, N);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const b = new THREE.Color(color); const k = .96 + rnd() * .08; ctx.fillStyle = '#' + b.multiplyScalar(k).getHexString(); ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); hx.fillStyle = '#ccc'; hx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); }
  return set(c, h, null, 2, size);
}
export function concrete(size = 3) {
  const N = 512, c = canvas(N, N), h = canvas(N, N);
  noiseFill(c.getContext('2d'), N, N, 16, 5, v => { const g = 150 + v * 50; return [g, g - 2, g - 6]; });
  noiseFill(h.getContext('2d'), N, N, 64, 3, v => { const g = v * 255; return [g, g, g]; });
  return set(c, h, null, 1.2, size);
}
export function felt(base, size = .5) {
  const N = 256, c = canvas(N, N), h = canvas(N, N), b = hexRGB(base);
  noiseFill(c.getContext('2d'), N, N, 32, 4, v => { const s = .85 + v * .3; return [b.r * 255 * s, b.g * 255 * s, b.b * 255 * s]; });
  noiseFill(h.getContext('2d'), N, N, 64, 3, v => { const g = v * 255; return [g, g, g]; });
  return set(c, h, null, 2, size);
}
export function leather(base, size = .4) {
  const N = 256, c = canvas(N, N), h = canvas(N, N), b = hexRGB(base);
  noiseFill(c.getContext('2d'), N, N, 12, 4, v => { const s = .93 + v * .14; return [b.r * 255 * s, b.g * 255 * s, b.b * 255 * s]; });
  noiseFill(h.getContext('2d'), N, N, 96, 3, v => { const g = 70 + Math.max(0, Math.min(1, (v - .32) * 2.6)) * 150; return [g, g, g]; }); // a fine pebble grain
  return set(c, h, null, 1.1, size);
}
export function brushed(size = .5) {
  const N = 256, r = canvas(N, N), ctx = r.getContext('2d');
  ctx.fillStyle = '#707070'; ctx.fillRect(0, 0, N, N);
  for (let i = 0; i < 900; i++) { const g = 80 + rnd() * 90; ctx.strokeStyle = `rgb(${g},${g},${g})`; ctx.globalAlpha = .4; ctx.beginPath(); const y = rnd() * N; ctx.moveTo(0, y); ctx.lineTo(N, y + rnd() * 2 - 1); ctx.stroke(); }
  return { map: null, normalMap: null, roughnessMap: tex(r, false), size };
}
export function leafTex(kind) { // alpha leaf sprite
  return draw(128, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const g = c.createLinearGradient(0, h, w, 0);
    const cols = kind === 'snake' ? ['#2f5a2a', '#6f8f3a'] : kind === 'fig' ? ['#2c5e24', '#4f8a32'] : ['#1f5a2c', '#3f8a40'];
    g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.beginPath();
    if (kind === 'snake') { c.moveTo(w / 2, 0); c.quadraticCurveTo(w * .95, h * .5, w * .62, h); c.lineTo(w * .38, h); c.quadraticCurveTo(w * .05, h * .5, w / 2, 0); }
    else { c.moveTo(w / 2, 4); c.bezierCurveTo(w * 1.02, h * .25, w * .95, h * .8, w / 2, h - 4); c.bezierCurveTo(w * .05, h * .8, -w * .02, h * .25, w / 2, 4); }
    c.fill();
    if (kind === 'snake') { c.strokeStyle = 'rgba(200,210,120,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * .4, h); c.quadraticCurveTo(w * .12, h * .5, w / 2, 0); c.moveTo(w * .6, h); c.quadraticCurveTo(w * .88, h * .5, w / 2, 0); c.stroke();
      for (let i = 0; i < 14; i++) { c.strokeStyle = 'rgba(20,40,15,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(w * .3, i * 18 + 20); c.quadraticCurveTo(w / 2, i * 18 + 10, w * .7, i * 18 + 20); c.stroke(); } }
    else { c.strokeStyle = 'rgba(200,230,160,.45)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(w / 2, h - 4); c.lineTo(w / 2, 10); c.stroke(); c.lineWidth = 1.2;
      for (let i = 1; i < 8; i++) { const y = h - i * 28; c.beginPath(); c.moveTo(w / 2, y); c.quadraticCurveTo(w * .7, y - 14, w * .88, y - 30); c.moveTo(w / 2, y); c.quadraticCurveTo(w * .3, y - 14, w * .12, y - 30); c.stroke(); } }
  });
}
export function foliageTex() { // canopy blotches for trees and hedges
  return draw(256, 256, (c, w, h) => { c.fillStyle = '#2f5427'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) { const x = rnd() * w, y = rnd() * h, r = 2 + rnd() * 6; c.fillStyle = pick(['#24461f', '#3b6a2f', '#4f7d38', '#1b3818', '#5d8a3d', '#2f5a29']); c.beginPath(); c.ellipse(x, y, r, r * .6, rnd() * 3, 0, 7); c.fill(); } });
}

// ---- stylised (game) textures ----
export function patternCarpet(base, light, dark, size = 2.4) { // red office carpet with blocky pattern, like a management sim
  const N = 1024, c = canvas(N, N), ctx = c.getContext('2d');
  ctx.fillStyle = base; ctx.fillRect(0, 0, N, N);
  const u = 32;
  for (let i = 0; i < 420; i++) { const x = Math.floor(rnd() * N / u) * u, y = Math.floor(rnd() * N / u) * u; const w = u * (1 + Math.floor(rnd() * 3)), h = u * (rnd() > .6 ? 1 : .5);
    ctx.fillStyle = rnd() > .45 ? light : dark; ctx.fillRect(x, y, w, h); }
  for (let i = 0; i < 40; i++) { const x = Math.floor(rnd() * N / u) * u, y = Math.floor(rnd() * N / u) * u, s = u * 2; ctx.strokeStyle = light; ctx.lineWidth = 4; ctx.strokeRect(x + 2, y + 2, s, s); }
  const img = ctx.getImageData(0, 0, N, N), d = img.data; for (let i = 0; i < d.length; i += 4) { const n = (hash(i, 7, 99991) - .5) * 22; d[i] += n; d[i + 1] += n; d[i + 2] += n; } ctx.putImageData(img, 0, 0);
  return { map: tex(c), normalMap: null, roughnessMap: null, size };
}
export function herringboneFlat(tones, gap = '#6b4a2e', size = 1.6) { // proper herringbone (4:1 planks), seamless 8x8 plank-width period
  const N = 1024, w = 128, L = 4, c = canvas(N, N), ctx = c.getContext('2d'); ctx.fillStyle = gap; ctx.fillRect(0, 0, N, N);
  const plank = (x, y, pw, ph) => { const col = pick(tones); for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { const X = x * w + ox, Y = y * w + oy; if (X > N || Y > N || X + pw * w < 0 || Y + ph * w < 0) continue;
      ctx.fillStyle = col; ctx.fillRect(X + 3, Y + 3, pw * w - 6, ph * w - 6); const g = ctx.createLinearGradient(X, Y, X + pw * w, Y + ph * w); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.1)'); ctx.fillStyle = g; ctx.fillRect(X + 2, Y + 2, pw * w - 4, ph * w - 4);
      ctx.strokeStyle = 'rgba(60,30,10,.18)'; ctx.lineWidth = 1.2; for (let k = 0; k < 9; k++) { ctx.beginPath(); if (pw > ph) { const yy = Y + 10 + rnd() * (w - 20); ctx.moveTo(X + 6, yy); ctx.lineTo(X + pw * w - 6, yy + (rnd() - .5) * 6); } else { const xx = X + 10 + rnd() * (w - 20); ctx.moveTo(xx, Y + 6); ctx.lineTo(xx + (rnd() - .5) * 6, Y + ph * w - 6); } ctx.stroke(); } } };
  for (let s8 = -1; s8 < 2; s8++) for (let t = 0; t < 8; t++) { plank(t, t + 8 * s8, L, 1); plank(t + L, t - L + 1 + 8 * s8, 1, L); }
  return { map: tex(c), normalMap: null, roughnessMap: null, size };
}
export function checker(a, b, size = 1.2) { return { map: draw(128, 128, (c, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * 64, j * 64, 64, 64); } c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; c.strokeRect(0, 0, 128, 128); c.beginPath(); c.moveTo(64, 0); c.lineTo(64, 128); c.moveTo(0, 64); c.lineTo(128, 64); c.stroke(); }), normalMap: null, roughnessMap: null, size }; }
export function stripes(a, b, n = 8, size = 1) { return { map: draw(64, 128, (c, w, h) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(0, i * h / n, w, h / n); } }), normalMap: null, roughnessMap: null, size }; }
