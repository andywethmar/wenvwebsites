# Step 3 of the light bake: squeeze the two houses into two pictures the page can read.
# Usage: python3 pack.py <folder with open.* and dicht.*> <out folder>   ->  licht.jpg (the light in the rooms), licht-vloer.jpg (soft shadows on the floor and the ground outside)
# licht.jpg:       9 layers side by side (tiles of 104 x 120, 99 x 114 used), 8 rows: for 'open' and 'walk' each: day colour, day direction, lamp colour, lamp direction
# licht-vloer.jpg: grey, tiles of 496 x 568: open day | open lamps / walk day | walk lamps / ground (440 x 320); each is the fine light on the floor divided by what the coarse grid says there
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, out = sys.argv[1], sys.argv[2]
NX, NY, NZ, FX, FZ, GX, GZ = 99, 9, 114, 490, 568, 440, 320; X0, Y0, Z0, DX, DY, DZ, FS = -14.7, .08, -24.1, .3, .33, .3, .06
LUM = np.array([.2126, .7152, .0722]); DAYMAX, LAMPMAX, G = 1.3, 1.0, 2.2       # the same numbers are in licht.js
def load(p): return np.fromfile(f'{src}/{p}.vol', '<f4').reshape(NY, NZ, NX, 37), np.fromfile(f'{src}/{p}.vloer', '<f4').reshape(FZ, FX, 3, 3)
def parts(v, k): return v[..., k * 12:k * 12 + 3].astype('f8'), np.stack([v[..., k * 12 + 3 + 3 * j:k * 12 + 6 + 3 * j] @ LUM for j in range(3)], -1).astype('f8')
def fill(a, ok):  # cells inside solid things take the light of their neighbours
    a = a.copy(); ok = ok.copy()
    for _ in range(6):
        w = nd.uniform_filter(ok.astype('f8'), 3, mode='nearest'); s = np.stack([nd.uniform_filter(a[..., j] * ok, 3, mode='nearest') for j in range(a.shape[-1])], -1); n = ~ok & (w > 1e-6); a[n] = s[n] / w[n][:, None]; ok |= n
    return a
def lvl(m): return np.maximum(m @ LUM, 1e-5)
def house(day, lamp):  # mean and vector -> mean and direction (0..1 long)
    r = []
    for m, V in (day, lamp):
        d = V / (2 * lvl(m)[..., None]); n = np.linalg.norm(d, axis=-1, keepdims=True); d = d / np.maximum(n, 1e-6) * np.minimum(n, .97); r += [np.maximum(m, 0), d]
    return r
def side(m, d, n):
    r = np.linalg.norm(d, axis=-1); q = .5 + .5 * (d @ np.array(n, float)) / np.maximum(r, 1e-4); a = (1 - r) / (1 + r); p = 1 + 2 * r; return m * (a + (1 - a) * (p + 1) * q ** p)[..., None]
# daylight indoors with the roof on comes through the windows: it runs from full at the glass to almost nothing in the hall. The eye evens that out, and so does this curve
def window(x): return .55 * x / (x + .055)
vo, fo = load('open'); vd, fd = load('dicht'); oko, okd = vo[..., 36] > 0, vd[..., 36] > 0
def day(v): a, b = parts(v, 0), parts(v, 1); return a[0] + .9 * b[0], a[1] + .9 * b[1]
def L(v): return parts(v, 2)
def both(p, ok): return fill(p[0], ok), fill(p[1], ok)
do, dd, lo, ld = both(day(vo), oko), both(day(vd), okd), both(L(vo), oko), both(L(vd), okd)
OPENSHARE = .62; x = lvl(dd[0]); g = (window(x) / x)[..., None]; dw = (OPENSHARE * do[0] + g * dd[0], OPENSHARE * do[1] + g * dd[1])
# lamps: as bright on average as the old lights without shadows were (floor .0565 in red, walls about .03)
SO, SD = 1.5, .74
sets = house(do, (lo[0] * SO, lo[1] * SO)) + house(dw, (ld[0] * SD, ld[1] * SD))
enc = lambda a, mx: np.clip(a / mx, 0, 1) ** (1 / G) * 255; rows = []
for i, a in enumerate(sets):
    e = (a * .5 + .5) * 255 if i % 2 else enc(a, DAYMAX if i % 4 == 0 else LAMPMAX)
    rows.append(np.concatenate([np.pad(e[y], ((0, 120 - NZ), (0, 104 - NX), (0, 0)), mode='edge') for y in range(NY)], 1))
im = np.clip(np.concatenate(rows, 0) + .5, 0, 255).astype('u1'); Image.fromarray(im, 'RGB').save(out + '/licht.jpg', quality=90, subsampling=0, optimize=True)
# the floor: what the fine map sees against what the grid gives a lying face just above it
def grid_up(m, d):
    fx = (np.arange(FX) + .5) * FS / DX; fz = (np.arange(FZ) + .5) * FS / DZ; y = (.02 + .2 - Y0) / DY
    c = np.stack(np.broadcast_arrays(y, fz[:, None], fx[None, :]), 0); s = lambda a: np.stack([nd.map_coordinates(a[..., j], c, order=1, mode='nearest') for j in range(3)], -1); return lvl(side(s(m), s(d), (0, 1, 0)))
def smooth(a, ok, s):  # take the grain out, without letting the dark inside of furniture run into the light
    w = nd.gaussian_filter(ok.astype('f8'), s); return np.where(w > 1e-4, nd.gaussian_filter(np.where(ok, a, 0), s) / np.maximum(w, 1e-4), 0)
def near(a, ok): i = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); return a[tuple(i)]
def floor(f, m, d, sealed):
    # a spot under a cupboard or in a wall, and the edge around it, is left out: the light next to it runs on there
    ok = (f >= 0) & ~nd.binary_dilation(sealed, np.ones((3, 3))); away = nd.distance_transform_edt(~ok); f = near(smooth(f, ok, .9), ok); r = np.clip(f / np.maximum(grid_up(m, d), 1e-5), 0, 1.7); return np.where(away > 5, 1, r)
fdo, fdd = fo[:, :, 0] @ LUM + .9 * (fo[:, :, 1] @ LUM), fd[:, :, 0] @ LUM + .9 * (fd[:, :, 1] @ LUM); ko, kd = fo[:, :, 0, 0] >= 0, fd[:, :, 0, 0] >= 0
fw = np.where(ko & kd, OPENSHARE * fdo + window(np.maximum(fdd, 0)), -1)
so, sd = (fdo < .012) & (fo[:, :, 2] @ LUM < .002), (fdo < .012) & (fd[:, :, 2] @ LUM < .002)
q = [floor(np.where(ko, fdo, -1), sets[0], sets[1], so), floor(np.where(ko, (fo[:, :, 2] @ LUM) * SO, -1), sets[2], sets[3], so), floor(fw, sets[4], sets[5], sd | so), floor(np.where(kd, (fd[:, :, 2] @ LUM) * SD, -1), sets[6], sets[7], sd)]
gr = np.fromfile(f'{src}/open.grond', '<f4').reshape(GZ, GX); ok = gr >= 0; gr = near(smooth(gr, ok, .6), ok)
P = lambda a: np.pad(a, ((0, 568 - a.shape[0]), (0, 496 - a.shape[1])), mode='edge'); fl = np.concatenate([np.concatenate([P(q[0]), P(q[1])], 1), np.concatenate([P(q[2]), P(q[3])], 1), np.concatenate([np.pad(gr * 2, ((0, 320 - GZ), (0, 496 - GX)), mode='edge'), np.ones((320, 496))], 1)], 0)
Image.fromarray(np.clip(np.sqrt(fl / 2) * 255 + .5, 0, 255).astype('u1'), 'L').save(out + '/licht-vloer.jpg', quality=82, optimize=True)
import os
print('licht.jpg', im.shape, os.path.getsize(out + '/licht.jpg') // 1024, 'kB; licht-vloer.jpg', fl.shape, os.path.getsize(out + '/licht-vloer.jpg') // 1024, 'kB')
ins = np.zeros((FZ, FX), bool); fx = X0 + (np.arange(FX) + .5) * FS; fz = Z0 + (np.arange(FZ) + .5) * FS; ins = (abs(fx)[None, :] < 13.9) & ((fz < 8.9) & (fz > -17))[:, None]
for n, a, m, d in (('open dag', fdo, sets[0], sets[1]), ('loop dag', fw, sets[4], sets[5]), ('open lamp', (fo[:, :, 2] @ LUM) * SO, sets[2], sets[3]), ('loop lamp', (fd[:, :, 2] @ LUM) * SD, sets[6], sets[7])):
    o = ins & ko & kd; print(n, 'vloer gem', a[o].mean().round(4), 'raster', grid_up(m, d)[o].mean().round(4), 'percentielen', np.percentile(a[o], [2, 10, 50, 90, 98]).round(3))
