// How the animals stand, sit and lie. Metres and radians, from the standing animal: trunk (x y z, p pitch: minus is nose up, w yaw, r roll), back (r1, r2), neck (n), head (hp: pitch in the world),
// paws: v front, a hind (x outwards, y up, z forward, h turn of the paw / of the middle foot, t toes, o how far the elbow or the knee points out); with L or R only that side. Tail s1..s4, ears o.
export const HOUDING = {
  golden: {
    stand: { np: -.05, hp: .02, s1p: -.20, s2p: .05, s3p: .15, s4p: .1 },
    zit: { p: -.80, y: -.300, z: .095, r1p: .05, r2p: .05, np: .42, hp: .05, vz: .02, vx: -.006, az: .245, ax: .050, ah: -1.28, ao: .9, s1p: .62, s2p: .14, s3p: .05, s1w: .15, s2w: .25, s3w: .2 },
    lig: { y: -.290, p: .02, r1p: .02, r2p: -.06, np: -.08, hp: .06, vx: .022, vz: .205, vh: -1.36, vo: .55, ax: .062, az: .108, ah: -1.34, ao: 1.3, s1p: -.55, s2p: .30, s3p: .18, s1w: .25, s2w: .35, s3w: .3 },
    slaap: { y: -.292, p: .02, r1p: .03, r2p: .12, np: .98, hp: .16, nw: .10, hr: .08, vx: .030, vz: .205, vh: -1.36, vo: .6, ax: .066, az: .108, ah: -1.34, ao: 1.3, s1p: -.55, s2p: .30, s3p: .18, s1w: .45, s2w: .5, s3w: .45, oog: 0 },
    krul: { y: -0.305, x: -.10, z: .02, w: -1.05, r: 0.05, r1w: 0.72, r2w: 0.82, r2p: 0.1, np: 1.3, nw: 0.85, hw: 0.45, hp: 0.26, hr: 0.06, vm: 1, am: 1, vx: .004, vz: 0.125, vh: -1.36, vo: .5, ax: .050, az: .120, ah: -1.34, ao: 1.3, s1p: -.50, s2p: .25, s3p: .15, s1w: -.70, s2w: -.65, s3w: -.6, s4w: -.55, oog: 0 },
    buig: { p: .42, y: .01, z: -.03, r1p: .05, r2p: -.02, np: -.62, hp: -.10, vz: .20, vh: -1.30, vx: .01, vo: .3, az: -.02, s1p: .15, s2p: .25, s3p: .2, k: .10 },
    snuffel: { np: .95, hp: .62, r2p: .10, vz: .02, s1p: -.15, s2p: .1, s3p: .2 },
    pak: { np: 1.25, hp: .85, r2p: .22, r1p: .10, p: .10, y: -.02, vz: .06, s1p: -.1, s2p: .1, s3p: .2, k: .42 },
  },
  teckel: {
    stand: { np: -.05, s1p: .10, s2p: .15, s3p: .2, s4p: .2 },
    zit: { p: -.50, y: -.088, z: .022, r1p: .04, r2p: .04, np: .24, hp: .04, az: .085, ax: .018, ah: -1.15, ao: .9, s1p: .55, s2p: .2, s3p: .1, s1w: .2, s2w: .25 },
    lig: { y: -.080, np: -.10, hp: .05, vx: .010, vz: .070, vh: -1.25, vo: .6, ax: .026, az: .038, ah: -1.25, ao: 1.3, s1p: -.20, s2p: .1, s3p: .1, s1w: .25, s2w: .3, s3w: .2 },
    slaap: { y: -.082, r1p: .02, r2p: .08, np: .80, hp: .10, nw: .12, hr: .08, vx: .014, vz: .070, vh: -1.25, vo: .6, ax: .028, az: .038, ah: -1.25, ao: 1.3, s1p: -.20, s2p: .1, s1w: .45, s2w: .5, s3w: .4, oog: 0 },
    krul: { y: -0.086, x: -.035, w: -1.05, r: 0.04, r1w: .72, r2w: .80, r2p: .08, np: 1.02, nw: .75, hw: .40, hp: 0.18, hr: .08, vm: 1, am: 1, vx: .002, vz: .035, vh: -1.25, vo: .5, ax: .020, az: .042, ah: -1.25, ao: 1.3, s1p: -.15, s1w: -.7, s2w: -.6, s3w: -.5, s4w: -.4, oog: 0 },
    buig: { p: .35, np: -.50, hp: -.10, vz: .07, vh: -1.15, vo: .3, s1p: .35, s2p: .2, s3p: .2 },
    snuffel: { np: .55, hp: .45, s1p: .1, s2p: .1 },
  },
  kat: {
    stand: { np: -.05, hp: .02, s1p: .90, s2p: .40, s3p: .05, s4p: -.55 },
    laag: { np: -.05, hp: .02, s1p: -.35, s2p: -.05, s3p: .35, s4p: .45 },
    zit: { p: -.78, y: -.128, z: .050, r1p: .18, r2p: .22, np: .10, hp: .04, vz: -.005, vx: -.014, az: .135, ax: .016, ah: -1.25, ao: .9, s1p: .36, s2p: .22, s3p: .05, s1w: .60, s2w: .95, s3w: .95, s4w: .70 },
    brood: { y: -.138, r1p: -.05, r2p: .02, np: -.02, hp: .06, vx: -.014, vz: .020, vh: 1.35, vt: 2.2, vy: .010, vo: .5, ax: .020, az: .062, ah: -1.28, ao: 1.2, s1p: -.55, s2p: .32, s3p: .12, s1w: .55, s2w: .8, s3w: .8, s4w: .6, oog: .55 },
    lig: { y: -.138, r1p: -.03, np: -.10, hp: .04, vx: .006, vz: .090, vh: -1.36, vo: .5, ax: .022, az: .062, ah: -1.28, ao: 1.2, s1p: -.55, s2p: .32, s3p: .12, s1w: .3, s2w: .35, s3w: .3, s4w: .3 },
    krul: { y: -0.15, x: -.05, w: -1.15, r: 0.04, r1w: 0.84, r2w: 0.95, r2p: 0.08, np: 1.25, nw: 0.95, hw: 0.4, hp: 0.34, hr: 0.06, vm: 1, am: 1, vx: -0.018, vz: 0.03, vh: -1.36, vo: .5, ax: .008, az: 0.056, ah: -1.3, ao: 1.1, s1p: -.62, s2p: .36, s3p: .14, s1w: -.80, s2w: -.85, s3w: -.8, s4w: -.7, oog: 0 },
    rek: { p: .48, y: .012, z: -.03, r1p: .10, np: -.72, hp: -.15, vz: .125, vh: -1.20, vo: .3, az: -.02, s1p: .75, s2p: .35, s3p: -.2, oog: .3 },
    hurk: { y: -.060, p: -.10, np: -.30, hp: -.25, vz: .01, az: .045, ah: -.55, s1p: -.2, s2p: .1 },
    vlieg: { p: -.45, r1p: -.05, np: .05, hp: -.10, vz: .11, vy: .09, vh: .25, vt: .3, az: -.15, ay: -.035, ah: .55, at: .9, s1p: .2, s2p: .1 },
    was: { p: -.78, y: -.128, z: .050, r1p: .18, r2p: .30, np: .60, hp: .72, nw: .10, vLz: .060, vLx: -.030, vLy: .168, vLh: .9, vLt: 1.2, vLo: .5, vRz: -.005, vRx: .010, az: .135, ax: .016, ah: -1.25, ao: .9, s1p: .36, s2p: .22, s3p: .05, s1w: .60, s2w: .95, s3w: .95, s4w: .70, oog: .5 },
  },
};
// walking: v the speed the numbers belong to, f steps a second, sta part of a step on the floor, til how high a paw lifts, smal paws closer under the body, zak how much lower the trunk goes, dein up and down,
// orde: when left hind, left front, right hind and right front go
export const GANG = {
  golden: { v: .6, f: 1.45, sta: .62, til: .050, smal: .018, zak: .014, dein: .005, orde: [0, .75, .5, .25] },
  teckel: { v: .38, f: 2.5, sta: .52, til: .050, smal: .014, zak: .010, dein: .010, orde: [0, .5, .5, 0] },
  kat: { v: .42, f: 1.75, sta: .62, til: .046, smal: .026, zak: .016, dein: .004, orde: [0, .75, .5, .25] },
};
