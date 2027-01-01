// The building: shell, rooms and their furniture, plus the seats, break spots and walking routes that go with this layout.
// You enter through the reception (desk, slat wall with the logo); the work floor is on the left, the directors on the right.
import * as THREE from 'three';
import { rnd, pick } from './textures.js';
import { buildFun } from './fun.js';
import { buildGym } from './gym.js';
import { buildRooms, wcFloorMat } from './rooms.js';
import { drawBarMirror } from './stone.js';

export function buildWorld(k, M, P1, P2, ctx) {
  const { R, paint, std, box, cbox, cyl, cone, ico, tor, lathe, pic, grp, rod, beam, add, G, flat, ctexMat, ctexAlpha, inBucket, dynamic, bake } = k;
  const { EX, XMAS, SHOW, plight } = ctx, PI = Math.PI, WH = 2.8, CUT = 1.05, TALL = 2.45;
  const DESKS = {}, SEATS = {}, WALLS = [];

  /* ---------- floors ---------- */
  flat(12.7, 9, M.floorHerring, -7.65, 4.5); flat(6.5, 9, M.marbleLobby, 1.95, 4.5); flat(8.8, 9, M.floorLotus, 9.6, 4.5); // marble with small dark stones set in brass in the lobby; walnut marquetry for the directors (parquet: wood.js)
  flat(12.7, 9, M.floorChevron, -7.65, -4.5); flat(4.9, 9, M.floorVersailles, 1.15, -4.5); flat(1.6, 9, M.marbleFloor, 4.4, -4.5); flat(8.8, 3.05, M.marbleFloor, 9.6, -7.475); flat(8.8, 5.95, M.floorHerring, 9.6, -2.975);
  flat(28, 2.1, M.marbleFloor, 0, -10.05); flat(7, 5.9, wcFloorMat(k), -10.5, -14.05); flat(10, 5.9, M.floorChevron, -2, -14.05); flat(5, 5.9, M.raised, 5.5, -14.05); flat(6, 5.9, M.floorHerringW, 11, -14.05);

  /* ---------- walls ---------- */
  function piece(hz, cx, cz, len, y0, y1, m, t, cutH) { const put = (a, b, bucket) => { if (b - a < .001) return; inBucket(bucket, () => { const o = box(hz ? len : t, b - a, hz ? t : len, m, cx, a, cz); if (m === M.glass || m === M.glassP || m === M.frost) o.castShadow = false; }); };
    if (cutH == null || y1 <= cutH) put(y0, y1, 'base'); else if (y0 >= cutH) put(y0, y1, 'upper'); else { put(y0, cutH, 'base'); put(cutH, y1, 'upper'); } }
  function wall(x1, z1, x2, z2, kind, m, o = {}) {
    const hz = z1 === z2, len = hz ? Math.abs(x2 - x1) : Math.abs(z2 - z1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, back = hz && z1 === -17 && !o.cut, cutH = back ? null : o.tall ? TALL : CUT; WALLS.push([x1, z1, x2, z2]);
    const P = (y0, y1, mm, t, l = len, off = 0) => piece(hz, cx + (hz ? off : 0), cz + (hz ? 0 : off), l, y0, y1, mm, t, cutH);
    if (kind === 'ext') { P(0, .5, M.plasterT, .34, len + .34); P(.5, .56, M.cream, .4, len + .34); P(.56, 2.45, M.glass, .03); P(2.45, 2.56, M.woodD, .2); P(2.56, WH + .25, M.plasterT, .34, len + .34);
      const n = Math.max(1, Math.round(len / 1.8)); for (let i = 0; i <= n; i++) P(.56, 2.45, M.alu, .14, .07, -len / 2 + len * i / n); if (len > 3) P(1.35, 1.39, M.alu, .1);
      if (back) for (let i = 0; i < n; i++) { const off = -len / 2 + len * (i + .5) / n, bl = len / n - .12, drop = 5 + ((i * 7) % 5); for (let q = 0; q < drop; q++) P(2.36 - q * .095, 2.41 - q * .095, M.blind, .02, bl, off); } }
    else if (kind === 'glass') { P(0, .06, M.alu, .1); P(.06, WH - .06, M.glassP, .025); P(WH - .06, WH, M.alu, .1); const n = Math.max(1, Math.round(len / 1.3)); for (let i = 0; i <= n; i++) P(0, WH, M.alu, .08, .05, -len / 2 + len * i / n); P(1.08, 1.2, M.frost, .03); }
    else if (kind === 'plain') { P(0, WH, m, .18, len + .18); P(0, .1, M.woodK, .2, len + .2); }
    else if (m === M.tileW || m === M.plasterD) { P(0, WH, m, .16, len + .16); P(0, .09, M.black, .19, len + .17); }
    else { P(0, .92, M.wains, .17, len + .17); P(.92, .98, M.rail, .2, len + .19); P(.98, WH, m, .16, len + .16); P(0, .1, M.rail, .19, len + .18); P(WH - .08, WH, M.cream, .2, len + .2); for (let i = 0; i <= Math.floor(len / .6); i++) P(.1, .86, M.cream, .19, .03, -len / 2 + i * .6 + .04); }
    if (cutH != null) inBucket('cap', () => { const th = kind === 'ext' ? .36 : kind === 'glass' ? .1 : .2; box(hz ? len + (kind === 'glass' ? 0 : th - .02) : th, .03, hz ? th : len + (kind === 'glass' ? 0 : th - .02), M.cap, cx, cutH, cz); });
  }
  function doorway(x1, z1, x2, z2, m = M.woodD) { // jambs and a lintel around an opening
    const hz = z1 === z2; for (const [px, pz] of [[x1, z1], [x2, z2]]) { box(hz ? .08 : .22, CUT, hz ? .22 : .08, m, px, 0, pz); inBucket('upper', () => box(hz ? .08 : .22, 2.15 - CUT, hz ? .22 : .08, m, px, CUT, pz)); inBucket('cap', () => box(hz ? .09 : .23, .03, hz ? .23 : .09, M.cap, px, CUT, pz)); }
    inBucket('upper', () => { box(hz ? Math.abs(x2 - x1) : .2, WH - 2.15, hz ? .2 : Math.abs(z2 - z1), M.plaster, (x1 + x2) / 2, 2.15, (z1 + z2) / 2); box(hz ? Math.abs(x2 - x1) : .22, .08, hz ? .22 : Math.abs(z2 - z1), m, (x1 + x2) / 2, 2.1, (z1 + z2) / 2); }); }
  wall(-14, 9, EX - 1.3, 9, 'ext'); wall(EX + 1.3, 9, 14, 9, 'ext'); wall(-14, -17, -14, -5.5, 'ext'); wall(-14, -4.1, -14, 9, 'ext'); wall(14, -17, 14, 9, 'ext'); wall(-14, -17, -8, -17, 'ext'); wall(4, -17, 14, -17, 'ext');
  // the gym extension behind the game room: where the back wall was there is now a glass partition with a door, and the gym has its own outer walls with a door to the jetty
  wall(-8, -17, -7, -17, 'plain', M.plaster, { cut: 1 }); wall(-7, -17, -1.15, -17, 'glass', null, { cut: 1 }); wall(-.05, -17, 3, -17, 'glass', null, { cut: 1 }); wall(3, -17, 4, -17, 'plain', M.plaster, { cut: 1 }); doorway(-1.15, -17, -.05, -17, M.alu);
  wall(-8, -23.4, -8, -23.14, 'plain', M.plasterK); wall(-8, -21.86, -8, -17.2, 'plain', M.plasterK); doorway(-8, -23.05, -8, -21.95, M.alu); wall(4, -23.4, 4, -18.75, 'glass'); wall(4, -17.65, 4, -17.2, 'glass'); doorway(4, -18.75, 4, -17.65, M.alu); // door from the gym to the wellness
  wall(4, -23.4, 14, -23.4, 'ext'); wall(14, -23.4, 14, -21.15, 'ext'); wall(14, -20.05, 14, -17, 'ext'); doorway(14, -21.15, 14, -20.05, M.alu); box(10.2, .3, 6.5, M.concrete, 9.05, -.3, -20.2); flat(10, 6.4, M.marbleFloor, 9, -20.2); // the wellness beside the gym, behind the server room and the studio (rooms.js fits it out)
  wall(-8, -23.4, -3.4, -23.4, 'ext'); wall(-2.3, -23.4, 4, -23.4, 'ext'); doorway(-3.4, -23.4, -2.3, -23.4, M.alu);
  // the changing room on the other side of the gym, behind the toilets: the gym's west wall is solid now, with a door at its north end (rooms.js fits the room out)
  wall(-14, -23.4, -14, -17, 'ext'); wall(-14, -23.4, -8, -23.4, 'ext'); box(6.0, .3, 6.3, M.concrete, -11.17, -.3, -20.43); flat(6, 6.4, M.marbleFloor, -11, -20.2);
  box(12.34, .3, 6.3, M.concrete, -2, -.3, -20.43); box(1.5, .06, .9, M.concrete, -2.85, -.3, -24.0).castShadow = false;
  wall(-14, 0, -8.3, 0, 'plain', M.plasterK, { tall: 1 }); wall(-6.9, 0, -1.3, 0, 'glass'); doorway(-8.3, 0, -6.9, 0, M.alu);
  wall(-1.3, 0, 3.6, 0, 'plain', M.plasterS, { tall: 1 }); wall(5.2, 0, 14, 0, 'plain', M.plasterG, { tall: 1 }); doorway(3.6, 0, 5.2, 0);
  wall(-1.3, 0, -1.3, 7.0, 'int', M.plasterW); wall(-1.3, 8.4, -1.3, 9, 'int', M.plasterW); doorway(-1.3, 7.0, -1.3, 8.4);
  wall(5.2, 0, 5.2, 5.7, 'glass'); wall(5.2, 7.1, 5.2, 9, 'glass'); doorway(5.2, 5.7, 5.2, 7.1, M.alu);
  wall(-1.3, -9, -1.3, 0, 'int', M.plasterB); wall(3.6, -9, 3.6, -5.3, 'glass'); wall(3.6, -4.0, 3.6, 0, 'glass'); doorway(3.6, -5.3, 3.6, -4.0, M.alu);
  wall(5.2, -9, 5.2, -8.3, 'int', M.plaster); wall(5.2, -.9, 5.2, 0, 'int', M.plaster);
  wall(-14, -9, -8.3, -9, 'int', M.plasterW); wall(-6.9, -9, 3.7, -9, 'int', M.plasterW); wall(5.1, -9, 14, -9, 'int', M.plasterW); doorway(-8.3, -9, -6.9, -9); doorway(3.7, -9, 5.1, -9);
  for (const [a, b] of [[-14, -9.2], [-7.8, -2.7], [-1.3, 4.8], [6.2, 8.8], [10.2, 14]]) wall(a, -11.1, b, -11.1, 'int', M.plaster); for (const [a, b] of [[-9.2, -7.8], [-2.7, -1.3], [4.8, 6.2], [8.8, 10.2]]) doorway(a, -11.1, b, -11.1);
  wall(-7, -11.1, -7, -17, 'int', M.tileW); wall(3, -11.1, 3, -17, 'int', M.plasterD); wall(8, -11.1, 8, -17, 'int', M.plasterD);
  // terrace door, standing open
  { for (const z of [-5.5, -4.1]) { box(.24, CUT, .1, M.alu, -14, 0, z); inBucket('cap', () => box(.25, .03, .11, M.cap, -14, CUT, z)); }
    inBucket('upper', () => { box(.2, .1, 1.4, M.alu, -14, 2.4, -4.8); for (const z of [-5.5, -4.1]) box(.24, 2.45 - CUT, .1, M.alu, -14, CUT, z); const g = grp(-14.1, -5.45, -.25); box(.05, 2.3, 1.3, M.glass, -.0, .05, .68, g).castShadow = false; for (const z of [.04, 1.32]) box(.06, 2.35, .06, M.alu, 0, .02, z, g); for (const y of [.02, 2.33]) box(.06, .06, 1.34, M.alu, 0, y, .68, g); box(.04, .3, .04, M.chrome, .05, 1, 1.2, g); }); }

  /* ---------- entrance: sliding doors (they move), mat ---------- */
  const DOORS = []; dynamic(() => { for (const s of [-1, 1]) { const g = grp(EX + s * .65, 9.08); box(1.3, 2.3, .035, M.glass, 0, .06, 0, g).castShadow = false; box(1.34, .06, .06, M.alu, 0, .03, 0, g); box(1.34, .06, .06, M.alu, 0, 2.33, 0, g); box(.06, 2.3, .06, M.alu, s * .66, .06, 0, g); box(.05, 2.3, .05, M.alu, -s * .64, .06, 0, g); box(.03, .5, .03, M.chrome, -s * .52, .95, .04, g); DOORS.push({ g, x: EX + s * .65, dir: s, open: 0 }); } });
  // the mat inside the door is in rooms.js

  // our own lines as art: light type on ink, or ink on stone
  function quote(lines, o = {}) { const W = o.w || 512, H = o.h || 640, dark = o.dark !== false; return ctexMat(W, H, (c) => { c.fillStyle = dark ? '#262524' : '#efebe5'; c.fillRect(0, 0, W, H); c.fillStyle = dark ? '#efebe5' : '#111111'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const px = o.px || Math.round(W * .125); c.font = `300 ${px}px Jost, Helvetica, sans-serif`;
      lines.forEach((t, i) => { c.fillStyle = (o.hi ?? -1) === i ? '#c9a24a' : dark ? '#efebe5' : '#111111'; c.fillText(t, W * .09, H * (o.top || .3) + i * px * 1.16); }); c.fillStyle = dark ? '#8d8a84' : '#6f6b66'; c.font = `500 ${Math.round(W * .034)}px Jost, sans-serif`; if ('letterSpacing' in c) c.letterSpacing = '6px'; c.fillText('W&V WEBSITES', W * .09, H * .92); if ('letterSpacing' in c) c.letterSpacing = '0px'; }, false, .85); }
  const QUOTES = [['Eerst je', 'website.', 'Dan jouw', 'prijs.'], ['Binnen', 'dagen', 'live.'], ['Geen', 'prijslijst,', 'geen', 'verrassingen.'], ['Eerst zien,', 'dan bepaal', 'jij de prijs.'], ['Persoonlijk.', 'Eerlijk.', 'Snel.'], ['We komen', 'graag', 'langs.']];
  const qa = (i, dark = true, hi) => quote(QUOTES[i], { dark, hi });

  /* ---------- reception ---------- */
  for (let i = 0; i < 44; i++) { const x = -1.2 + i * .109; box(.055, TALL - .12, .04, M.walnutTop, x, .1, .115); inBucket('upper', () => box(.055, WH - TALL, .04, M.walnutTop, x, TALL, .115)); }
  box(4.9, .1, .06, M.woodK, 1.15, 0, .13);
  { // the logo on the slat wall: dark back layers give the letters depth, the front one glows
    const draw = (col) => (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '500 250px Jost, Helvetica, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '18px'; c.fillText('W&V', w / 2 + 9, 150); c.font = '600 50px Jost, Helvetica, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '15px'; c.fillText('WEBSITES · INNOVATIONS', w / 2 + 7, 334); if ('letterSpacing' in c) c.letterSpacing = '0px'; };
    const backM = ctexAlpha(1024, 400, draw('#3a2a1c'), { test: .5 }), frontM = ctexAlpha(1024, 400, draw('#fff3d6'), { test: .5, emissive: '#ffe9bd', ei: 1.25 });
    for (let i = 0; i < 4; i++) pic(2.9, 1.133, backM, 1.15, 1.83, .142 + i * .008, 0); pic(2.9, 1.133, frontM, 1.15, 1.83, .176, 0); ctx.logoM = frontM; plight(1.15, 2.0, 1.2, 6, 1.1);
  }
  P1.wallLamp(-.75, 2.3, .14, 0); P1.wallLamp(3.05, 2.3, .14, 0);
  const rec = P2.receptionDesk(1.15, 3.2, 0, { tablet: ctexMat(256, 180, (c, w, h) => { c.fillStyle = '#111827'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '500 30px Jost, sans-serif'; c.textAlign = 'center'; c.fillText('Meld je aan', w / 2, 70); c.fillStyle = '#2bd46a'; c.fillRect(58, 104, 140, 40); }, .8) });
  SEATS.eva = rec.seat; DESKS.eva = rec.scr;
  { const g = P1.cabinetLow(1.15, .4, 0, { w: 2.6, h: .78, d: .42, m: M.woodD, door: M.walnutTop, top: M.walnutTop }); P2.printerSmall(g, -.8, .81, 0); for (let i = 0; i < 4; i++) { box(.06, .28, .22, R(pick(P1.BINDC), .6), .2 + i * .065, .81, -.02, g); } P1.miniPlant(g, .95, .81, .02, 1.6); P1.deskLamp(g, -.2, .81, -.05, .6, '#c9a24a'); }
  P1.plant(-.75, .75, 1.35, 'fig', 'basket'); P1.plant(-.86, 4.2, 1.2, 'snake', 'black'); // the lounge, the lamps over the desk and the sculpture are in rooms.js
  P1.plant(4.75, 8.45, 1.25, 'monstera', 'stand'); P1.coatRack(.15, 8.55); P1.umbrellaStand(-.25, 8.7);
  inBucket('upper', () => { P1.clock(-1.2, 2.1, 5.2, PI / 2, .2); P1.frame(.8, .57, folioM(), -1.2, 1.75, 2.6, PI / 2); P1.frame(.62, .78, qa(3), -1.2, 1.85, 4.2, PI / 2); P1.frame(.62, .78, qa(5, false), -1.2, 1.85, 5.6, PI / 2); });
  P2.totem(-.95, 6.7, PI / 2, 'Werkvloer'); P2.totem(4.95, 7.45, -PI / 2, 'Directie'); P2.totem(3.95, .45, 0, 'Boardroom · Kantine', { w: .4 });
  function art(a, b, c2) { return ctexMat(256, 320, (c) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, 256, 320); c.fillStyle = a; c.beginPath(); c.arc(100, 120, 70, 0, 7); c.fill(); c.fillStyle = b; c.fillRect(60, 180, 160, 92); c.fillStyle = c2; c.fillRect(140, 60, 52, 140); }); }
  function folioM() { return ctexMat(420, 300, (c, w, h) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1d1f'; c.fillRect(20, 20, w - 40, 170); c.fillStyle = '#e9c46a'; c.beginPath(); c.arc(110, 105, 46, 0, 7); c.fill(); c.strokeStyle = '#efebe5'; c.lineWidth = 6; for (const cx of [190, 290]) { c.beginPath(); c.arc(cx, 130, 34, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(190, 130); c.lineTo(240, 80); c.lineTo(290, 130); c.stroke(); c.fillStyle = '#1d1d1f'; c.font = '600 26px Jost, sans-serif'; c.fillText('Gemaakt door W&V', 24, 232); c.fillStyle = '#6f6b66'; c.font = '400 18px sans-serif'; c.fillText('Binnen dagen live', 24, 262); }); }
  const poster = (txt, bg, fg, sub) => ctexMat(256, 340, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.globalAlpha = .25; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(40 + i * 50, 120 + (i % 2) * 40, 40, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = fg; c.font = '800 44px Jost, sans-serif'; c.textAlign = 'center'; c.fillText(txt, w / 2, 250); c.font = '500 18px sans-serif'; c.fillText(sub, w / 2, 290); c.textAlign = 'left'; });

  { const m = ctexMat(2048, 512, (c, w, h) => { c.fillStyle = '#2a2927'; c.fillRect(0, 0, w, h); c.fillStyle = '#efebe5'; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = '300 190px Jost, Helvetica, sans-serif'; c.fillText('Eerst je website.', 60, 210); c.fillStyle = '#c9a24a'; c.fillText('Dan jouw prijs.', 60, 420); c.fillStyle = '#8d8a84'; c.font = '500 40px Jost, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '10px'; c.textAlign = 'right'; c.fillText('W&V WEBSITES', w - 60, 470); if ('letterSpacing' in c) c.letterSpacing = '0px'; }, false, .9);
    pic(5.2, 1.3, m, -11.15, 1.72, .095, 0); for (const x of [-13.2, -9.1]) P1.wallLamp(x, 2.38, .1, 0); }

  /* ---------- work floor: two rows of cubicles ---------- */
  const XS = [-12.72, -10.47, -8.22, -5.97, -3.72], ROWN = ['noor', 'sanne', 'daan', 'sem', 'bram'], ROWS = ['hunter', 'lotte', 'mila', 'fenna', 'iris'];
  const KIND = { noor: ['doc', 'crm'], hunter: ['crm', 'mail'], sanne: ['design', 'design'], daan: ['code', 'code'], sem: ['host', 'code'], lotte: ['mail', 'doc'], mila: ['doc', 'charts'], fenna: ['social', 'design'], iris: ['charts', 'charts'], bram: ['test', 'code'] };
  XS.forEach((x, i) => { const a = P2.cubicle(x, 2.3, PI, { kinds: KIND[ROWN[i]], wl: 1, wr: i === 4, ped: i % 2 ? 'r' : 'l', chairC: i % 2 ? '#7a4526' : '#8a5230' }); DESKS[ROWN[i]] = a.scr; SEATS[ROWN[i]] = a.seat;
    const b = P2.cubicle(x, 5.25, 0, { kinds: KIND[ROWS[i]], wl: 1, wr: i === 4, ped: i % 2 ? 'l' : 'r', chairC: i % 2 ? '#8a5230' : '#7a4526', laptop: i === 3 }); DESKS[ROWS[i]] = b.scr; SEATS[ROWS[i]] = b.seat; });
  const rowSign = txt => ctexMat(256, 80, (c, w, h) => { c.fillStyle = '#f7f1e3'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1d1f'; c.font = '700 34px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 2); });
  for (const [z, t] of [[2.77, 'BOUW & DESIGN'], [4.78, 'GROEI & KLANT']]) { box(.04, 1.95, .04, M.brass, -2.52, 0, z); cbox(1.0, .34, .05, .012, R('#3a2619', .5), -2.52, 1.92, z); const m = rowSign(t); pic(.92, .28, m, -2.52, 2.09, z + .028, 0); pic(.92, .28, m, -2.52, 2.09, z - .028, PI); }
  P2.tvStand(-13.35, 3.78, PI / 2 - .12, ctx.boardM, 1.75, { y: .95 });
  P1.filing(-12.3, 8.52, PI, 3, { c: '#3a2619' }); P2.copier(-10.1, 8.45, PI); { const o = P1.boxStack(-9.2, 8.55, 2, .2); k.drop(o); } P2.waterCooler(-8.3, 8.58, PI); P1.cabinetLow(-6.4, 8.6, PI, { w: 1.8, h: .85, d: .42, m: R('#3a2619', .5), door: R('#5a3b27', .5), top: M.marbleW }).add((() => { const g = grp(0, 0); P2.printerSmall(g, -.45, .88, 0); P1.miniPlant(g, .55, .88, 0, 1.5); for (let i = 0; i < 3; i++) box(.06, .28, .22, R(pick(P1.BINDC), .6), .05 + i * .065, .88, 0, g); return g; })());
  P1.plant(-13.45, 8.35, 1.1, 'broad', 'square'); P1.plant(-4.7, 8.45, 1.05, 'snake', 'square'); P1.plant(-2.05, 8.5, 1.15, 'fig', 'square'); P1.coatRack(-3.3, 8.5); P1.bin(-11.2, 8.3, '#5f6368', 1.2); P1.lockers(-13.72, 6.2, PI / 2, 3, { cols: ['#3a2619', '#5a3b27'] });
  if (XMAS) xmasTree(-3.0, 3.78, 1); else { P1.plant(-2.45, 3.3, 1, 'broad', 'square'); P1.plant(-2.45, 4.3, 1, 'snake', 'square'); }
  for (let i = 0; i < 9; i++) P1.papersFloor(-13 + rnd() * 10.5, pick([3.7, 7.3, .5]) + (rnd() - .5) * .9); for (const [x, z] of [[-9.4, 3.9], [-6.2, 7.6], [-11.6, 3.5], [-4.6, 3.4]]) P1.paperPlane(x, z);
  inBucket('ceil', () => { for (const x of XS) for (const z of [2.3, 5.25]) { box(.008, .7, .008, M.black, x, WH - .7, z); cbox(1.2, .05, .14, .012, M.black, x, WH - .75, z); box(1.15, .01, .1, M.panel, x, WH - .76, z).castShadow = false; } });
  { const m = ctexMat(512, 128, (c, w, h) => { c.fillStyle = '#1d1d1f'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2e6c9'; c.font = '600 58px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('W&V · WERKVLOER', w / 2, h / 2 + 4); }, true); inBucket('upper', () => { pic(2.4, .6, m, -7.6, 2.35, 8.84, PI); P1.clock(-13.84, 2.2, 7.6, PI / 2, .22); P1.frame(.62, .78, qa(1, false), -1.42, 1.85, 3.6, -PI / 2); P1.frame(.62, .78, qa(4), -1.42, 1.85, 5.2, -PI / 2); }); }

  /* ---------- directors ---------- */
  P1.bookcase(7.0, .29, 0, { w: 1.7, h: 2.1, cols: 2 }); P1.bookcase(13.0, .29, 0, { w: 1.7, h: 2.1, cols: 2 });
  { // dashboard on the wall between the two directors, their portraits beside it
    P2.tvWall(10.0, 1.02, .1, 0, ctx.kpiM, 2.15); const g = P1.sideboard(10.0, .34, 0, 2.2, { h: .78 }); P1.vase(g, -.85, .78, 0, { c: '#f4f1ea', flowers: ['#ffffff', '#ffe5ec'], n: 5 }); cyl(.05, .06, .02, M.brass, .75, .78, 0, 8, g); cyl(.012, .012, .12, M.brass, .75, .8, 0, 6, g); ico(.055, M.brass, .75, .97, 0, g, 0); cbox(.2, .1, .14, .01, M.woodK, .2, .78, .02, g); for (let i = 0; i < 3; i++) box(.2, .03, .26, R(pick(P1.BOOKC), .8), -.3, .78 + i * .031, 0, g).rotation.y = i * .3;
    const nm = (t) => ctexMat(256, 48, (c, w, h) => { c.fillStyle = '#c9a24a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1d1f'; c.font = '600 26px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, 26); });
    P1.frame(.48, .6, ctx.photoM.andy, 8.42, 2.0, .11, 0, { c: '#c9a24a' }); pic(.4, .07, nm('ANDY'), 8.42, 1.27, .105, 0); P1.frame(.48, .6, ctx.photoM.alex, 11.58, 2.0, .11, 0, { c: '#c9a24a' }); pic(.4, .07, nm('ALEX'), 11.58, 1.27, .105, 0);
    P1.frame(.4, .5, qa(0, true, 3), 5.72, 1.95, .11, 0); }
  const dA = P2.execDesk(7.7, 3.3, PI, { name: 'ANDY WETHMAR', car: '#6a2d35', kind: 'charts', kind2: 'mail', photo: ctx.photoM.andy }); DESKS.andy = dA.scr; SEATS.andy = dA.seat; P1.chairExec(dA.seat.x, dA.seat.z, 0);
  const dB = P2.execDesk(11.7, 3.3, PI, { name: 'ALEX VERMOLEN', car: '#1c3f66', kind: 'crm', kind2: 'doc', photo: ctx.photoM.alex }); DESKS.alex = dB.scr; SEATS.alex = dB.seat; P1.chairExec(dB.seat.x, dB.seat.z, 0);
  for (const x of [7.2, 8.2, 11.2, 12.2]) { const o = P1.chairGuest(x, 4.75, PI + (rnd() - .5) * .3, '#6a442b'); k.drop(o); } // kept for the seeded stream; the lounge that replaced them is in rooms.js
  for (const o of [P1.sofa(13.2, 7.0, -PI / 2, 2.4, M.leatherC, { pillows: ['#264653', '#e9c46a'] }), P1.coffeeTable(11.75, 7.0, PI / 2, 1.2, .6)]) { k.drop(o); }
  { // Sophie, executive assistant: by the door, between the directors and everyone else; she keeps track of the costs
    const g = P1.tableRect(6.75, 8.0, -PI / 2, 1.5, .7, { top: M.oakTop, leg: M.woodK, base: 'panel' }); DESKS.sophie = [P2.monitor(g, -.1, .74, -.17, .1, 'sheet', { w: .6 }), P2.laptop(g, .52, .74, -.02, -.45, 'mail')]; P2.keyboard(g, -.1, .74, .2); P2.mouse(g, .24, .74, .21);
    P2.nameplate(g, -.5, .74, -.26, PI, 'DAPHNE', 'Executive assistant'); P2.phone(g, .56, .74, .24, -.3); P1.deskLamp(g, -.62, .74, -.1, .5, '#c9a24a');
    cbox(.09, .014, .14, .004, M.dark, -.42, .74, .2, g).rotation.y = .25; for (let i = 0; i < 5; i++) box(.075, .003, .16, M.paper, -.56 + (rnd() - .5) * .02, .74 + i * .003, .2, g).rotation.y = -.3 + (rnd() - .5) * .3; box(.012, .008, .04, M.black, -.56, .756, .14, g);
    for (let i = 0; i < 3; i++) { box(.055, .3, .24, R(['#27364a', '#c9a24a', '#8c3b2f'][i], .6), .3 + i * .06, .74, -.2, g); box(.03, .06, .004, M.paper, .3 + i * .06, .9, -.078, g); } cyl(.036, .032, .09, R('#27364a', .5), -.28, .74, -.24, 8, g); for (let i = 0; i < 3; i++) rod([-.28 + (rnd() - .5) * .03, .76, -.24], [-.28 + (rnd() - .5) * .07, .91, -.24 + (rnd() - .5) * .07], .004, R(pick(['#2a5d9f', '#c0392b', '#1d1d1f']), .5), g, 4);
    P1.miniPlant(g, .64, .74, .26, 1.2); P1.chairOffice(6.05, 8.0, PI / 2, { c: '#27364a' }); SEATS.sophie = { x: 6.05, z: 8.0, r: PI / 2 }; P1.filing(5.62, 8.55, PI / 2, 1, { h: 1.1, c: '#3d4a5c' }); }
  P1.plant(5.72, .6, 1.0, 'snake', 'black'); P1.plant(7.55, 8.6, 1.0, 'monstera', 'basket');
  { const g = grp(13.3, 4.6); cyl(.06, .14, .72, M.woodD, 0, 0, 0, 8, g); ico(.26, R('#2f6690', .4), 0, 1.0, 0, g, 1); tor(.28, .012, M.brass, 0, 1.0, 0, PI * 2, g, 4, 16).rotation.y = PI / 2; }
  { box(2.8, .012, .5, std('green', { color: '#2f8f4e', roughness: 1 }), 9.4, .012, 8.5).castShadow = false; cyl(.055, .055, .004, M.black, 10.55, .025, 8.5, 10); rod([10.55, .02, 8.5], [10.55, .5, 8.5], .006, M.aluL, null, 4); box(.14, .09, .004, R('#c1121f', .7), 10.62, .4, 8.5); for (const x of [8.3, 8.6]) ico(.022, M.whiteLac, x, .046, 8.45 + (x - 8.3) * .3, null, 1); rod([8.05, .03, 8.62], [8.05, .92, 8.82], .009, M.steel, null, 4); cbox(.1, .03, .04, .008, M.steel, 8.1, .03, 8.62); }
  inBucket('ceil', () => { for (const x of [7.7, 11.7]) { box(.008, .9, .008, M.black, x, WH - .9, 3.3); cbox(1.4, .04, .2, .012, M.brass, x, WH - .94, 3.3); box(1.35, .01, .15, M.panel, x, WH - .95, 3.3).castShadow = false; } });
  inBucket('upper', () => { P1.frame(.55, .7, art('#2a9d8f', '#f4a261', '#6d597a'), 13.9, 1.75, 2.4, -PI / 2); P1.frame(.62, .82, instaM(), 13.9, 1.85, 5.2, -PI / 2); });
  function instaM() { return ctexMat(320, 420, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#f58529'); g.addColorStop(.5, '#dd2a7b'); g.addColorStop(1, '#8134af'); c.fillStyle = g; c.fillRect(0, 0, w, 54); c.fillStyle = '#fff'; c.font = '600 24px sans-serif'; c.fillText('@wenvwebsites', 16, 36); for (let i = 0; i < 9; i++) { c.fillStyle = ['#d9d2c7', '#262524', '#b9ad9c', '#efebe5', '#6f6b66', '#a3111a', '#16264a', '#2f6b6b', '#e9c46a'][i]; c.fillRect(12 + (i % 3) * 100, 66 + Math.floor(i / 3) * 100, 94, 94); } }); }

  /* ---------- lounge: pool table, bar, sofas ---------- */
  P2.poolTable(-9.9, -6.6); inBucket('upper', () => P2.cueRack(-13.86, 1.2, -3.35, PI / 2));
  { // bar against the west wall, next to the pool table
    const g = grp(-13.62, -7.35, PI / 2), bm = M.woodK; for (const s of [-1, 1]) box(.035, 2.2, .32, bm, s * 1.42, 0, 0, g); box(2.87, .035, .32, bm, 0, 2.165, 0, g); box(2.84, .9, .34, bm, 0, 0, .01, g); box(2.84, 1.3, .015, ctexMat(512, 256, drawBarMirror, 0, .12), 0, .9, -.15, g); cbox(2.9, .04, .4, .01, M.marbleW, 0, .9, .03, g);
    for (let r = 0; r < 3; r++) { const y = 1.24 + r * .32; box(2.8, .02, .26, M.glassT, 0, y, 0, g).castShadow = false; let bx = -1.3; while (bx < 1.3) { const c = pick(['#23402e', '#7a4a2c', '#b8842c', '#2a2420', '#6e2a22', '#d9d2c0', '#3a2a1c']), h = .2 + rnd() * .08; cyl(.032, .034, h, R(c, .2), bx, y + .02, 0, 10, g); cyl(.012, .014, .07, R(c, .2), bx, y + .02 + h, 0, 6, g); box(.046, h * .42, .003, R(c === '#d9d2c0' ? '#2a2420' : '#efe6d2', .8), bx, y + .02 + h * .22, .033, g); cyl(.014, .014, .014, M.brass, bx, y + .09 + h, 0, 6, g); bx += .085 + rnd() * .1; } }
    for (let i = 0; i < 9; i++) cyl(.03, .024, .09, M.glassT, -1.2 + i * .075, .94, .05, 8, g).castShadow = false; for (const x of [.5, 1.0]) { cbox(.42, .5, .03, .01, R('#101114', .15), x - .25 + .25, .2, .185, g); for (let q = 0; q < 6; q++) cyl(.025, .025, .14, R(pick(['#2f6b3a', '#7a4a2c', '#c9a24a']), .3), x - .14 + (q % 3) * .12, .24 + Math.floor(q / 3) * .22, .1, 6, g); }
    const nm = ctexMat(256, 96, (c, w, h) => { c.fillStyle = '#17110c'; c.fillRect(0, 0, w, h); c.font = '600 60px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ffb347'; c.shadowBlur = 16; c.fillStyle = '#ffd59a'; c.fillText('PROOST', 128, 52); c.shadowBlur = 0; }, 1.3); pic(1.3, .46, nm, 0, 2.42, .17, 0, g);
    // counter with a foot rail, taps and stools
    const c = grp(-12.55, -7.35, PI / 2); cbox(3.0, 1.02, .5, .012, R('#3a2619', .5), 0, 0, 0, c); cbox(3.14, .05, .66, .012, M.marbleW, 0, 1.02, .04, c); rod([-1.45, .18, .36], [1.45, .18, .36], .016, M.brass, c, 6); for (const x of [-1.2, 0, 1.2]) rod([x, .18, .36], [x, .18, .26], .012, M.brass, c, 5);
    cyl(.03, .035, .3, M.brass, .5, 1.07, -.05, 8, c); cbox(.26, .06, .08, .015, M.brass, .5, 1.36, -.05, c); for (const s of [-1, 1]) { rod([.5 + s * .08, 1.4, -.02], [.5 + s * .08, 1.52, .03], .012, M.black, c, 5); rod([.5 + s * .08, 1.36, -.01], [.5 + s * .08, 1.3, .04], .008, M.brass, c, 4); } box(.3, .012, .16, M.steel, .5, 1.07, .1, c);
    lathe('icebk', [[.07, 0], [.1, .16], [.09, .16], [.065, .012], [.001, .012]], M.steel, -.6, 1.07, 0, 8, c); rod([-.6, 1.15, 0], [-.55, 1.36, .02], .014, R('#2f6b3a', .2), c, 5); lathe('bowl2', [[.03, 0], [.07, .02], [.09, .05], [.082, .05], [.062, .024], [.001, .018]], M.woodD, -1.05, 1.07, .1, 8, c); for (const x of [-.2, .05, 1.0]) { cyl(.032, .026, .12, M.glassT, x, 1.07, .12, 8, c).castShadow = false; cyl(.028, .024, .07, R('#e0a526', .3), x, 1.075, .12, 8, c); } cyl(.04, .03, .19, M.steel, 1.25, 1.07, -.05, 8, c);
    for (const z of [-8.35, -7.65, -6.95, -6.25]) { const o = P1.stool(-11.98, z, .78, '#6a3a26'); k.drop(o); } } // the old stools only keep the seeded stream in step; the new ones are in rooms.js
  { const g = P1.sideTable(-12.75, -2.55, .24); for (let i = 0; i < 3; i++) box(.18, .03, .25, R(pick(P1.BOOKC), .8), 0, .5 + i * .031, 0, g).rotation.y = i * .4; cyl(.04, .035, .09, M.ceramic, .08, .6, .05, 8, g); }
  { const bc = P1.bookcase(-10.2, -8.71, 0, { w: 2.2, h: 2.15, m: M.woodD }); if (bc) { k.drop(bc); } } { const g = P1.cabinetLow(-1.62, -1.9, -PI / 2, { w: 2.0, h: .8, d: .42, m: M.woodD, top: M.walnutTop }); P1.deskLamp(g, -.7, .83, 0, 2.2, '#c9a24a'); P1.miniPlant(g, .7, .83, 0, 1.8); for (let i = 0; i < 4; i++) box(.2, .032, .27, R(pick(P1.BOOKC), .8), .05, .83 + i * .033, 0, g).rotation.y = (rnd() - .5) * .5; P1.decor(g, -.25, .83, .02, .26); k.drop(g); }
  { const g = P1.sideboard(-1.62, -4.4, -PI / 2, 1.7); cbox(.42, .12, .34, .01, M.woodK, -.35, .72, 0, g); cyl(.15, .15, .012, M.black, -.35, .84, 0, 16, g); cyl(.02, .02, .02, M.brass, -.35, .852, 0, 6, g); rod([-.19, .86, -.12], [-.31, .87, .02], .006, M.aluL, g, 4); for (let i = 0; i < 9; i++) box(.012, .3, .3, R(pick(P1.BOOKC), .8), .2 + i * .014, .72, 0, g); P1.miniPlant(g, .65, .72, 0, 1.5); }
  for (const o of [P1.sofa(-4.0, -8.3, 0, 3.0, M.fabricR, { pillows: ['#f4f1de', '#264653', '#e9c46a'] }), P1.coffeeTable(-4.0, -6.9, 0, 1.25, .62)]) { k.drop(o); } // kept for the seeded stream; the new sofa group is in rooms.js
  { const g = P1.sideTable(-5.95, -8.45, .22); P1.miniPlant(g, 0, .5, 0, 1.6); }
  P2.foosball(-4.4, -2.7, .15); for (const o of [P1.beanbag(-10.9, -1.0, '#8c3b2f'), P1.beanbag(-9.8, -1.25, '#2e3a4d', .95), P1.beanbag(-10.7, -2.2, '#e9c46a', .9)]) { k.drop(o); } // poufs instead, in rooms.js
  P1.plant(-5.9, -.65, 1.1, 'snake', 'grey'); if (XMAS) xmasTree(-8.9, -2.6, 1.15); else P1.plant(-9.0, -2.4, 1.4, 'palm', 'basket');
  inBucket('upper', () => { P1.frame(.62, .78, qa(2), -12.5, 1.85, -8.88, 0); P1.frame(.55, .73, poster('SAMEN', '#e9c46a', '#264653', 'Eén team, één doel'), -5.6, 1.8, -8.88, 0); P1.frame(.62, .78, qa(4, false), -2.4, 1.85, -8.88, 0);  });
  P2.totem(-6.55, -.45, 0, 'Lounge'); P2.totem(-13.6, -3.95, PI / 2, 'Terras', { w: .34, h: 1.2 });

  /* ---------- boardroom: a seat for everyone, the screen shows what the meeting is about ---------- */
  P2.meetingTable(1.15, -5.15, 0, 5.9, 1.5); const MZ = [-7.6, -6.78, -5.97, -5.15, -4.33, -3.52, -2.7];
  P1.chairExec(1.15, -1.72, PI, M.leatherK); // the fourteen chairs, the marble in the table, the lamp and the screen wall are in rooms.js
  { const g = grp(1.15, -5.15, 0, .781); for (const [x, z, r] of [[-.44, -2.0, PI / 2], [.44, -.9, -PI / 2], [-.44, .5, PI / 2], [.44, 1.6, -PI / 2]]) P2.laptop(g, x, 0, z, r, null); for (const [x, z] of [[.42, -2.3], [-.42, -.9], [.44, .3], [-.44, 1.7], [.0, 2.5], [.42, -1.6], [-.44, -2.4]]) { box(.21, .006, .297, M.paper, x, 0, z, g).rotation.y = (rnd() - .5) * .5; rod([x + .14, .008, z - .08], [x + .16, .008, z + .06], .005, R('#1d3557', .5), g, 4); }
    lathe('carafe', [[.05, 0], [.07, .04], [.07, .16], [.035, .24], [.04, .27], [.032, .27], [.028, .24], [.062, .15], [.062, .05], [.001, .04]], M.glassT, 0, 0, -1.3, 8, g).castShadow = false; lathe('carafe', [[.05, 0], [.07, .04], [.07, .16], [.035, .24], [.04, .27], [.032, .27], [.028, .24], [.062, .15], [.062, .05], [.001, .04]], M.glassT, 0, 0, 1.1, 8, g).castShadow = false; for (const [x, z] of [[.15, -1.5], [-.14, -1.15], [.3, .9], [-.3, 1.3], [.2, -.2], [-.25, 2.1]]) cyl(.032, .028, .1, M.glassT, x, 0, z, 8, g).castShadow = false; }
  P2.tvWall(1.15, 1.0, -8.79, 0, ctx.meetM, 1.9); P2.flipchart(-.62, -8.35, .5); { const g = P1.sideboard(1.15, -.38, PI, 2.4); P2.coffeeMachine(g, -.7, .72, 0).scale.setScalar(.8); for (let i = 0; i < 4; i++) cyl(.035, .03, .08, M.ceramic, .1 + i * .1, .72, .02, 8, g); P1.miniPlant(g, .9, .72, 0, 1.4); }
  P1.plant(3.05, -8.5, 1.1, 'snake', 'grey'); P1.plant(-.8, -.7, 1.15, 'fig', 'terra'); 
  inBucket('upper', () => { P2.whiteboardWall(-1.2, 1.0, -5.3, PI / 2, 2.4); P1.frame(.62, .78, qa(0, true, 3), 3.0, 1.85, -8.88, 0); });

  /* ---------- hall ---------- */
  P1.rug(.95, 8.2, M.rugR, 4.4, -4.5); P2.totem(3.78, -5.65, PI / 2, 'Boardroom', { w: .34, h: 1.25 }); P1.plant(4.95, -8.75, .9, 'snake', 'black'); P2.fireExt(3.72, .35, -1.2, PI / 2);
  P1.planterBox(5.2, -6.1, PI / 2, 1.9, { kind: 'broad' }); P1.planterBox(5.2, -3.3, PI / 2, 1.9, { kind: 'snake' });

  /* ---------- canteen: two long tables so the whole team can have lunch together ---------- */
  const marble = ctx.marble = ctexMat(768, 512, (c, W, H) => { // white marble with violet-grey and ochre veins, drawn without random numbers
    c.fillStyle = '#e7e2d9'; c.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { const x = (i * 211) % W, y = (i * 137) % H, r = 60 + (i * 53) % 90, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(120,104,116,.13)'); g.addColorStop(1, 'rgba(120,104,116,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    const vein = (col, n, lw, k) => { c.strokeStyle = col; c.lineJoin = 'round'; for (let i = 0; i < n; i++) { c.lineWidth = lw * (1 + (i % 3) * .7); c.beginPath(); let x = (i * 131 + k) % W, y = -10; c.moveTo(x, y); for (let q = 0; q < 9; q++) { x += 26 + ((i * 17 + q * 41 + k) % 70) - 22; y += H / 8 + ((i * 7 + q * 13) % 20) - 10; c.lineTo(x, y); if ((i + q) % 4 === 0) { c.lineTo(x + 34, y + 12); c.moveTo(x, y); } } c.stroke(); } };
    vein('rgba(72,56,78,.8)', 7, 2.2, 0); vein('rgba(112,90,106,.5)', 11, 1.1, 60); vein('rgba(170,120,70,.55)', 5, 1.7, 200); }, 0, .34);
  const kr = P2.kitchenRun(6.5, 12.9, -8.62, { door: M.woodK, top: marble, noUpper: 1 }); P2.coffeeMachine(kr, -1.55, .92, .02); for (let i = 0; i < 5; i++) cyl(.045, .04, .1, M.ceramic, -1.15 + i * .11, .92, .12, 8, kr); P2.fruitBowl(kr, 1.5, .92, .05); P2.sink(kr, .25, .92, .03); P2.dishRack(kr, 2.6, .3, 0); P2.microwave(kr, -2.6, .3, 0); P2.kettle(kr, -.5, .92, .05); P2.toaster(kr, 2.6, .8, 0); // rack, microwave and toaster now live inside the tall cabinets (see fun.js)
  P2.fridge(13.42, -8.55); P2.waterCooler(5.72, -8.6);
  const shellC = ['#2e2925', '#3a302a', '#2e2925', '#2e2925', '#3a302a', '#2e2925', '#2e2925', '#3a302a'], LUNCH = [], LX = [-1.28, -.43, .43, 1.28];
  // dining chair: honey oak frame with a curved back and arms, dark leather seat and back pads (the seat is as high as the old shell chair)
  function diningChair(x, z, r, c) { const g = grp(x, z, r), wd = R('#b98a58', .55), lt = R(c, .7);
    for (const s of [-1, 1]) { rod([s * .21, 0, .19], [s * .2, .44, .18], .014, wd, g, 6, .02); rod([s * .2, 0, -.2], [s * .19, .8, -.255], .014, wd, g, 6, .02);                  // front and back legs
      rod([s * .19, .66, -.245], [s * .225, .64, .16], .014, wd, g, 6); rod([s * .2, .44, .18], [s * .225, .64, .16], .013, wd, g, 6); }                                              // arm and its support
    cbox(.46, .045, .44, .015, wd, 0, .385, 0, g); cbox(.42, .04, .4, .02, lt, 0, .425, .005, g);
    cbox(.2, .22, .035, .015, lt, 0, .57, -.262, g); for (const s of [-1, 1]) { const p = cbox(.15, .22, .035, .015, lt, s * .155, .57, -.238, g); p.rotation.y = -s * .38; }        // the back curves round in three pads
    rod([-.19, .8, -.255], [-.085, .805, -.285], .014, wd, g, 6); rod([-.085, .805, -.285], [.085, .805, -.285], .014, wd, g, 6); rod([.085, .805, -.285], [.19, .8, -.255], .014, wd, g, 6); return g; }
  [[9.3, -4.75], [9.3, -2.25]].forEach(([tx, tz], t) => { const g = P1.tableRect(tx, tz, 0, 3.6, .92, { top: M.walnutTop, base: 'trestle' });
    LX.forEach((dx, i) => { diningChair(tx + dx, tz - .78, (rnd() - .5) * .12, shellC[(i + t * 3) % 8]); diningChair(tx + dx, tz + .78, PI + (rnd() - .5) * .12, shellC[(i + t * 3 + 4) % 8]); LUNCH.push([tx + dx, tz - .74, 0], [tx + dx, tz + .74, PI]); });
    // on the table: bread, fruit, jugs, plates
    lathe('basket', [[.1, 0], [.16, .08], [.15, .08], [.095, .012], [.001, .012]], R('#c8a36a', .95), -.9, .74, 0, 8, g); for (let i = 0; i < 4; i++) cbox(.12, .06, .07, .025, R('#d9a05b', .8), -.9 + (rnd() - .5) * .12, .78 + i * .012, (rnd() - .5) * .1, g).rotation.y = rnd() * 3;
    lathe('fbowl', [[.05, 0], [.12, .03], [.16, .08], [.15, .08], [.11, .04], [.001, .03]], M.ceramic, .9, .74, .05, 10, g); for (const [c2, dx, dz] of [['#e63946', -.05, 0], ['#ffb703', .06, .03], ['#7cb342', -.02, -.07], ['#f4a259', .04, -.05]]) ico(.042, R(c2, .4), .9 + dx, .82, .05 + dz, g, 1);
    for (const x of [-.6, .66]) { lathe('jug', [[.05, 0], [.065, .03], [.06, .17], [.045, .2], [.05, .22], [.04, .22], [.036, .2], [.052, .165], [.056, .04], [.001, .03]], M.glassT, x, .74, .0, 8, g).castShadow = false; cyl(.05, .054, .13, R(x < 0 ? '#f4a259' : '#bfe3f5', .3), x, .77, 0, 8, g); }
    // the table is laid: a linen runner, a place setting for every seat, candles and a small vase
    box(3.3, .003, .26, R('#565c55', .95), 0, .74, 0, g).castShadow = false;
    LX.forEach((dx, i) => { for (const s of [-1, 1]) { const z = s * .29; cbox(.4, .004, .27, .002, R('#cdbfa6', .95), dx, .74, z, g).castShadow = false; cyl(.105, .105, .01, M.ceramic, dx, .744, z, 16, g); cyl(.075, .075, .004, R('#e9e6de', .4), dx, .754, z, 14, g);
      if ((i + t + (s > 0 ? 1 : 0)) % 3) { if (i % 2) cbox(.11, .04, .1, .012, R('#d9a05b', .8), dx, .757, z, g); else ico(.045, R('#5d8a3d', .8), dx, .785, z, g, 0).scale.set(1.5, .6, 1.5); }
      cbox(.065, .01, .12, .004, R('#f1ede4', .9), dx - s * .165, .744, z, g); box(.011, .003, .11, M.steel, dx - s * .165, .754, z, g); box(.011, .003, .12, M.steel, dx + s * .15, .744, z, g);                // napkin with a fork, a knife
      cyl(.03, .026, .09, M.glassT, dx + s * .17, .74, z - s * .15, 8, g).castShadow = false; const wx = dx + s * .09, wz = z - s * .19; cyl(.027, .027, .004, M.glassT, wx, .74, wz, 10, g).castShadow = false; cyl(.004, .004, .075, M.glassT, wx, .744, wz, 5, g).castShadow = false; cyl(.036, .02, .075, M.glassT, wx, .819, wz, 10, g).castShadow = false; } });
    for (const x of [-1.32, 1.32]) { cyl(.04, .05, .012, M.brass, x, .743, 0, 12, g); cyl(.008, .008, .16, M.brass, x, .755, 0, 6, g); cyl(.014, .014, .1, R('#f4f1ea', .6), x, .915, 0, 8, g); cone(.009, .03, std('kaars', { color: '#200', emissive: '#ffb347', emissiveIntensity: 2.4 }), x, 1.018, 0, 6, g).castShadow = false; }
    lathe('tvaas', [[.03, 0], [.055, .03], [.06, .08], [.035, .12], [.03, .14], [.001, .14]], R('#6e2a25', .5), 0, .743, 0, 12, g); for (let q = 0; q < 7; q++) { const a2 = q * .9, l = cone(.018, .2, R(q % 2 ? '#6f8f6a' : '#8aa585', .8), Math.sin(a2) * .03, .87, Math.cos(a2) * .03, 4, g); l.rotation.z = Math.sin(a2) * .5; l.rotation.x = Math.cos(a2) * .5; }
    for (const dx of [-1.1, 0, 1.1]) P1.pendant(tx + dx, tz, 1.78, { kind: 'dome', c: '#c9a24a', metal: 1, s: .8 }); });
  { // serving trolley with soup and bread
    const g = grp(5.62, -3.52, -PI / 2); for (const y of [.25, .82]) cbox(.9, .03, .5, .01, M.oakTop, 0, y, 0, g); for (const s of [-1, 1]) for (const tt of [-1, 1]) { box(.03, .85, .03, M.black, s * .42, .06, tt * .22, g); cyl(.035, .035, .03, M.black, s * .42, 0, tt * .22, 6, g); }
    lathe('pan', [[.14, 0], [.16, .02], [.16, .2], [.15, .2], [.15, .03], [.001, .03]], M.steel, -.2, .85, 0, 10, g); cyl(.145, .145, .02, R('#c0392b', .5), -.2, 1.01, 0, 10, g); for (const s of [-1, 1]) box(.05, .02, .03, M.black, -.2 + s * .18, .98, 0, g); rod([-.12, 1.02, .05], [.02, 1.2, .12], .008, M.steel, g, 4);
    for (let i = 0; i < 6; i++) lathe('sbowl', [[.03, 0], [.07, .03], [.075, .06], [.068, .06], [.06, .035], [.001, .03]], M.ceramic, .22, .85 + i * .022, .08, 8, g); for (let i = 0; i < 5; i++) cyl(.1, .1, .01, M.ceramic, .22, .28 + i * .012, 0, 12, g); cbox(.3, .1, .2, .02, R('#c8a36a', .95), -.2, .28, 0, g); }
  for (const z of [-3.6, -2.9, -2.2]) { const o = P1.stool(12.98, z, .76, '#8a5a3c'); k.drop(o); } // kept for the seeded stream; Robin's coffee bar stands here now (rooms.js)
  P2.vending(5.6, -4.7, PI / 2); P1.recycling(13.6, -4.75, -PI / 2);
  { // the menu of the week on a big easel board, facing the hall
    const g = grp(5.95, -2.35, 1.05); const m = ctexMat(512, 720, (c, w, h) => { c.fillStyle = '#1f2a26'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e9d9b8'; c.lineWidth = 3; c.strokeRect(18, 18, w - 36, h - 36); c.fillStyle = '#f1f1e8'; c.textAlign = 'center'; c.font = '300 34px Jost, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '8px'; c.fillText('MENU VAN DE WEEK', w / 2 + 4, 84); if ('letterSpacing' in c) c.letterSpacing = '0px'; c.fillStyle = '#c9a24a'; c.fillRect(w / 2 - 60, 104, 120, 3);
      [['maandag', 'Tomatensoep met vers brood'], ['dinsdag', 'Wraps met kip en avocado'], ['woensdag', 'Pizza uit de oven'], ['donderdag', 'Quiche met salade'], ['vrijdag', 'Friet, kroket en borrel']].forEach(([d, t], i) => { c.fillStyle = '#c9a24a'; c.font = '600 26px Jost, sans-serif'; c.fillText(d.toUpperCase(), w / 2, 170 + i * 104); c.fillStyle = '#f1f1e8'; c.font = '300 31px Jost, sans-serif'; c.fillText(t, w / 2, 212 + i * 104); }); c.fillStyle = '#8fa39a'; c.font = '400 22px Jost, sans-serif'; c.fillText('Lunch om 12.30, voor het hele team', w / 2, h - 44); c.textAlign = 'left'; });
    const b = cbox(.86, 1.2, .03, .008, M.woodD, 0, .32, -.06, g); b.rotation.x = -.16; const p = pic(.78, 1.1, m, 0, .93, -.035, 0, g); p.rotation.x = -.16; for (const [sx, sz, tx2] of [[-.36, .12, -.3], [.36, .12, .3], [0, -.5, 0]]) rod([sx, 0, sz], [tx2, 1.5, -.16], .016, M.woodD, g, 5); box(.8, .03, .06, M.woodD, 0, .3, .02, g); }
  P1.plant(13.5, -.65, 1.25, 'fig', 'terra'); P1.plant(5.75, -.55, 1.05, 'monstera', 'grey'); P1.bench(9.6, -.45, PI, 2.4, { cushion: '#7a4a2c' });
  inBucket('upper', () => { P1.clock(13.9, 2.25, -1.7, -PI / 2, .2); P1.frame(.62, .78, qa(5), 6.0, 1.9, -8.88, 0); P1.frame(.62, .78, qa(1, false), 13.9, 1.85, -3.6, -PI / 2); });
  P2.totem(5.0, -.5, -PI / 2, 'Kantine', { w: .34, h: 1.25 });

  /* ---------- corridor and north wing ---------- */
  P1.rug(27, .9, M.rugR, 0, -10.05); P1.plant(-13.3, -10.1, .95, 'snake', 'grey'); P1.plant(13.3, -10.1, .95, 'snake', 'grey'); P2.fireExt(-.2, .35, -9.12, PI);
  P2.totem(-7.45, -10.86, 0, 'Toiletten', { w: .34, h: 1.25 }); P2.totem(-.95, -10.86, 0, 'Gameroom', { w: .34, h: 1.25 }); P2.totem(6.55, -10.86, 0, 'Servers', { w: .34, h: 1.25 }); P2.totem(10.55, -10.86, 0, 'Studio', { w: .34, h: 1.25 });
  inBucket('upper', () => { P1.frame(.62, .78, qa(3, false), -4.6, 1.8, -11, 0); P1.frame(.62, .78, qa(2), 1, 1.8, -11, 0); P1.frame(.55, .7, art('#6d597a', '#e9c46a', '#2a9d8f'), 12, 1.7, -11, 0); P2.exitSign(4.4, 2.5, -9.12, PI); });
  // toilets: the room itself is built in rooms.js; this plant and this bin stay only because they draw from the seeded stream
  for (const o of [P1.plant(-7.6, -16.4, .9, 'snake', 'grey'), P1.bin(-7.5, -12.2, '#8d939a', 1.3)]) { k.drop(o); }
  // game room
  P2.arcade(-6.2, -16.55, 0); P2.arcade(-5.35, -16.55, 0, '#c1121f', '#ffd166', 'RACER'); P1.bookcase(-3.5, -16.75, 0, { w: 1.7, h: 1.55, m: R('#3a2619', .5), back: R('#5a3b27', .5), n: 4, fill: 'boxes' });
  { const m = ctexMat(256, 96, (c, w, h) => { c.fillStyle = '#0b0b14'; c.fillRect(0, 0, w, h); c.font = '800 54px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff4d9d'; c.shadowBlur = 18; c.fillStyle = '#ff8fc7'; c.fillText('GAME ON', 128, 50); c.shadowBlur = 0; }, 1.2); inBucket('upper', () => { pic(1.7, .64, m, -3.5, 2.15, -16.9, 0); P2.dartboard(-1.55, 1.7, -16.92, 0); }); }
  { const gs = ctx.screen('game'); P2.tvWall(1.3, 1.02, -16.93, 0, gs.m, 1.7); const g = P1.cabinetLow(1.3, -16.72, 0, { w: 2.0, h: .46, d: .4, m: M.woodK }); cbox(.3, .06, .24, .01, M.whiteLac, -.5, .46, 0, g); for (const x of [.2, .5]) cbox(.14, .04, .1, .015, M.dark, x, .46, .05, g).rotation.y = .4; }
  for (const o of [P1.sofa(1.3, -14.55, PI, 2.2, M.fabricB, { pillows: ['#e9c46a', '#e76f51'] })]) { k.drop(o); } P2.pingPong(-2.4, -13.7, 0); for (const o of [P1.beanbag(-5.9, -12.6, '#8c3b2f'), P1.beanbag(-4.9, -12.1, '#ffb703', .9)]) { k.drop(o); } P1.plant(2.55, -11.7, .95, 'broad', 'black'); // sofa, rug and beanbags are rebuilt in rooms.js
  { const g = grp(-6.6, -14.2, PI / 2); cbox(.5, .85, .5, .02, M.black, 0, 0, 0, g); box(.44, .78, .01, M.vend || M.glassT, 0, .04, .252, g).castShadow = false; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) cyl(.03, .03, .11, R(pick(['#c1121f', '#2a6fb0', '#2f8f4e', '#f4c20d']), .4), -.15 + j * .1, .1 + i * .25, .12, 6, g); }
  // server room
  for (const z of [-16.35, -14.3]) for (const x of [3.95, 4.8, 5.65]) P2.rack(x, z, 0);
  { cbox(.9, 2.0, .6, .02, M.whiteLac, 7.45, 0, -16.5); for (let i = 0; i < 9; i++) box(.76, .02, .01, R('#b8bcc2', .5), 7.45, 1.2 + i * .07, -16.19); box(.2, .1, .01, M.ledB, 7.45, 1.0, -16.19).castShadow = false; cbox(.7, 1.1, .7, .02, R('#3a3d44', .5), 7.5, 0, -15.3); for (let i = 0; i < 3; i++) box(.05, .03, .012, i ? M.ledG : M.ledR, 7.3 + i * .12, .9, -14.94).castShadow = false;
    // Bob's desk: monitoring on two screens, a laptop, tools within reach
    const g = P1.tableRect(7.35, -12.6, -PI / 2, 1.7, .7, { top: M.walnutTop }); DESKS.bob = [P2.monitor(g, -.31, .74, -.17, .22, 'host'), P2.monitor(g, .31, .74, -.17, -.22, 'charts'), P2.laptop(g, -.66, .74, .1, .5, 'code')]; P2.keyboard(g, 0, .74, .2); P2.mouse(g, .36, .74, .21);
    cyl(.04, .035, .095, R('#8ac926', .35), .58, .74, .14, 8, g); tor(.026, .007, R('#8ac926', .35), .625, .79, .14, PI * 2, g, 4, 8).rotation.y = PI / 2; cbox(.3, .13, .16, .015, R('#c0392b', .4), .64, .74, -.17, g); box(.16, .02, .03, M.dark, .64, .87, -.17, g);
    for (let i = 0; i < 3; i++) cbox(.1, .026, .147, .004, M.aluL, -.02 + (rnd() - .5) * .02, .74 + i * .028, -.27, g).rotation.y = (rnd() - .5) * .3; tor(.07, .012, R('#2a6fb0', .6), -.72, .752, -.2, PI * 2, g, 4, 10).rotation.x = PI / 2; P2.phone(g, .3, .74, -.3, -.3);
    P1.chairOffice(6.65, -12.6, PI / 2, { c: '#2c2e33', head: 1 }); SEATS.bob = { x: 6.65, z: -12.6, r: PI / 2 };
    { const q = grp(7.0, -14.55, .6); for (const s of [-1, 1]) { rod([s * .2, 0, .18], [s * .16, .62, 0], .012, M.aluL, q, 4); rod([s * .2, 0, -.18], [s * .16, .62, 0], .012, M.aluL, q, 4); } for (let i = 0; i < 2; i++) box(.34, .02, .1, M.dark, 0, .2 + i * .21, .12 - i * .06, q); box(.36, .02, .14, M.dark, 0, .62, 0, q); }
    for (let i = 0; i < 6; i++) box(.5, .012, .14, R(i % 2 ? '#f4c20d' : '#1d1d1f', .6), 5.5, .013, -11.55 - i * .0 + 0, null).position.set(4.95 + i * .22, .014, -11.45); cyl(.09, .09, .6, R('#c1121f', .3), 7.75, 0, -11.5, 8); cyl(.03, .05, .1, R('#c1121f', .3), 7.75, .6, -11.5, 6); }
  inBucket('upper', () => { for (const x of [4.3, 5.3]) { box(.3, .06, 5.4, M.aluL, x, 2.4, -14.2); for (let i = 0; i < 4; i++) box(.04, .03, 5.4, R(['#2a6fb0', '#e0a526', '#c0392b', '#ecf0f1'][i], .6), x - .09 + i * .06, 2.46, -14.2); } });
  // studio
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) cbox(.6, .6, .06, .04, (i + j) % 2 ? M.feltB : M.feltG, 8.85 + i * .85, .5 + j * .72, -16.86);
  { const m = ctexMat(256, 80, (c, w, h) => { c.fillStyle = '#3a0000'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3b3b'; c.font = '800 48px Jost, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ON AIR', 128, 42); }, 1.3); cbox(.86, .3, .08, .012, M.black, 13.2, 2.38, -16.86); pic(.8, .25, m, 13.2, 2.53, -16.815, 0); }
  P2.backdrop(11.5, -16.3, 0, 2.6, '#d9d2c7');
  P2.softbox(9.5, -13.6, .95); P2.softbox(13.3, -13.7, -1.0); P2.tripodCam(11.5, -12.75, PI); P2.ringLight(12.35, -12.6, PI);
  { const g = P1.tableRect(8.75, -15.9, PI / 2, 1.5, .65, { top: M.walnutTop, leg: R('#3a2619', .5) }); P2.monitor(g, 0, .74, -.12, 0, 'design', { w: .62 }); P2.keyboard(g, 0, .74, .14); P2.mouse(g, .34, .74, .15); tor(.08, .012, M.black, -.5, .83, .0, PI, g, 4, 8); P1.chairOffice(9.5, -15.9, -PI / 2 + .2, { c: '#2c2e33' }); cbox(.6, .4, .4, .02, R('#22252b', .5), 8.6, 0, -14.6); for (const s of [-1, 1]) box(.03, .03, .42, M.aluL, 8.6 + s * .28, .4, -14.6); }
  P1.plant(13.45, -11.75, 1.0, 'fig', 'black');

  /* ---------- December ---------- */
  function xmasTree(x, z, s) { const g = grp(x, z); cyl(.17 * s, .14 * s, .26 * s, R('#8c2f2a', .6), 0, 0, 0, 8, g); [[.72, .9, .22], [.56, .8, .74], [.4, .68, 1.22], [.23, .52, 1.66]].forEach(([r, h, y], q) => { const c = cone(r, h, R(['#1f4a2c', '#24553a', '#2c6141', '#24553a'][q], .9), 0, y * s, 0, 8, g); c.scale.setScalar(s); c.position.y = (y + h / 2) * s; if (ctx.GREEN) k.drop(c); }); (ctx.INDOOR || (ctx.INDOOR = [])).push({ x, y: -.11 * s, z, s: .6 * s, sx: .55 * s, r: x, c: '#24553a' });
    const fm = ['#ffd9a0', '#ffe6b8', '#ffcf80'].map((c, i) => std('fairy' + i, { color: '#000', emissive: c, emissiveIntensity: 3 })), om = [0, 1, 2, 3].map(q => std('orn' + q, { physical: true, color: ['#c1121f', '#ffd166', '#e0e0e0', '#2a9d8f'][q], roughness: .1, metalness: .7, clearcoat: 1 }));
    for (let q = 0; q < 30; q++) { const t = q * 2.4, y = .35 + q * .057, r = .68 - q * .021; ico(.03 * s, fm[q % 3], Math.cos(t) * r * s, y * s, Math.sin(t) * r * s, g, 0).castShadow = false; } for (let q = 0; q < 11; q++) { const t = rnd() * 6.28, y = .4 + rnd() * 1.3, r = .66 - (y - .4) * .4; ico(.045 * s, om[q % 4], Math.cos(t) * r * s, y * s, Math.sin(t) * r * s, g, 1); }
    const st = add(G('star', () => new THREE.OctahedronGeometry(.13)), std('starM', { color: '#ffd166', emissive: '#ffd166', emissiveIntensity: 2.5 }), 0, 2.26 * s, 0, g); st.castShadow = false; st.scale.setScalar(1.3 * s);
    for (let q = 0; q < 6; q++) { const t = q / 6 * 6.28 + .3, r = .78 * s, w = .22 + rnd() * .1, h = .16 + rnd() * .12, c = pick(['#c1121f', '#2a9d8f', '#e9c46a', '#3a86ff', '#8338ec', '#f4f1ea']); const b = cbox(w, h, .22, .01, R(c, .6), Math.cos(t) * r, 0, Math.sin(t) * r, g); b.rotation.y = t; const rb = box(w + .004, h + .004, .04, R('#f4f1ea', .6), Math.cos(t) * r, 0, Math.sin(t) * r, g); rb.rotation.y = t; } }
  if (XMAS) inBucket('upper', () => { const fm = [0, 1, 2].map(i => std('fairy' + i)); for (let x = -13.8; x < -1.4; x += .3) if (x < -8.3 || x > -6.9) ico(.025, fm[Math.floor((x + 20) * 3) % 3], x, 2.45 + Math.sin(x * 4) * .05, .1, null, 0).castShadow = false; });

  /* ---------- ceiling (walk mode) ---------- */
  inBucket('ceil', () => { const cm = std('ceilM', { color: '#ffffff', roughness: .95 }, k.TX.tiles('#f4f3f0', '#d9d6cf', 1.2, 2)); box(28, .05, 26, cm, 0, WH, -4).castShadow = false; box(12, .05, 6.4, cm, -2, WH, -20.3).castShadow = false; for (let x = -12; x <= 12; x += 4) for (let z = -15; z <= 7; z += 3.5) if (!(z < -9 && z > -11.5)) box(1.2, .01, .6, M.panel, x, WH - .012, z).castShadow = false; });

  /* ---------- routes: nodes people walk between, seats and break spots ---------- */
  const N = { out: [EX, 12.3], door: [EX, 9.1], lobS: [EX, 7.75], lobW: [-.5, 7.75], lobE: [4.45, 6.4], lobM: [4.3, 4.0], lobN: [4.4, 1.2], rec: [3.25, 2.0],
    ooD: [-1.3, 7.75], ooSE: [-1.85, 7.75], ooE: [-1.85, 3.8], ooNE: [-1.85, .55], ooL: [-7.6, .55],
    lgS: [-7.6, -.7], lgC: [-7.6, -4.8], lgN: [-7.6, -8.4], lgD: [-7.6, -9], lgE: [-4.0, -5.5], lgW: [-12.6, -4.8], tD: [-14, -4.8], tO: [-15.3, -4.8],
    cW: [-7.6, -10.05], cWC: [-8.5, -10.05], cG: [-2, -10.05], cH: [4.4, -10.05], cS: [5.5, -10.05], cT: [9.5, -10.05], stI: [9.5, -11.9], stC: [10.3, -13.9],
    hS: [4.4, -.6], hM: [4.4, -4.65], hK: [4.4, -7.5], hN: [4.4, -8.6], mD: [3.6, -4.65], mE: [3.02, -4.65], mEN: [3.02, -7.4], mES: [3.02, -1.5], mSW: [-.72, -1.5], mW: [-.72, -4.65], mWN: [-.72, -7.4],
    kN: [6.1, -7.6], kC: [6.6, -7.3], kM: [6.6, -4.7], kS2: [6.6, -2.1], kS: [6.3, -2.1], wI: [-8.5, -11.9], wC: [-9.0, -14.3], gI: [-2, -11.9], gW: [-5.3, -12.4], gE: [1.3, -12.5], gSE: [2.72, -13.2],
    gM: [-.15, -12.6], gN1: [-.45, -16.2], gDo: [-.6, -17], gyD: [-.6, -17.9], gyC: [-.6, -20.25], gyW: [-5.6, -20.25], gyE: [.6, -20.25], gyNW: [-7.5, -20.7], gyND: [-7.5, -22.5], crD: [-8, -22.5], crI: [-8.9, -22.5], crC: [-8.9, -21.3], wlG1: [1.3, -18.9], wlG2: [3.4, -18.3], wlD: [4.6, -18.4], wlA: [4.75, -19.5], wlC: [7.5, -19.55], wlE: [10.6, -19.6], wlS: [12.55, -20.6], // the wellness ('wl': 'wC' and 'wI' are the toilets)
    sI: [5.5, -11.9], dD: [5.2, 6.4], dI: [5.95, 6.3], dA: [6.35, 2.4], dM: [9.75, 5.25], dB: [10.35, 2.4] };
  const E = [['out', 'door'], ['door', 'lobS'], ['lobS', 'lobW'], ['lobW', 'ooD'], ['ooD', 'ooSE'], ['lobS', 'lobE'], ['lobE', 'lobM'], ['lobM', 'lobN'], ['lobN', 'hS'], ['lobM', 'rec'], ['lobN', 'rec'], ['lobE', 'dD'], ['dD', 'dI'], ['dI', 'dA'], ['dI', 'dM'], ['dM', 'dB'],
    ['ooSE', 'ooE'], ['ooE', 'ooNE'], ['ooL', 'lgS'], ['lgS', 'lgC'], ['lgC', 'lgN'], ['lgN', 'lgD'], ['lgD', 'cW'], ['lgC', 'lgE'], ['lgC', 'lgW'], ['lgW', 'tD'], ['tD', 'tO'],
    ['cW', 'cWC'], ['cW', 'cG'], ['cG', 'cH'], ['cH', 'cS'], ['cS', 'cT'], ['cT', 'stI'], ['stI', 'stC'], ['cS', 'sI'], ['cWC', 'wI'], ['wI', 'wC'], ['cG', 'gI'], ['gI', 'gW'], ['gI', 'gE'], ['gE', 'gSE'], ['cH', 'hN'], ['hN', 'hK'], ['hK', 'hM'], ['hM', 'hS'], ['hM', 'mD'], ['mD', 'mE'], ['mE', 'mEN'], ['mE', 'mES'], ['mES', 'mSW'], ['mSW', 'mW'], ['mW', 'mWN'], ['gI', 'gM'], ['gM', 'gN1'], ['gN1', 'gDo'], ['gDo', 'gyD'], ['gyD', 'gyC'], ['gyC', 'gyW'], ['gyC', 'gyE'], ['gyW', 'gyNW'], ['gyNW', 'gyND'], ['gyND', 'crD'], ['crD', 'crI'], ['crI', 'crC'], ['gyE', 'wlG1'], ['wlG1', 'wlG2'], ['wlG2', 'wlD'], ['wlD', 'wlA'], ['wlA', 'wlC'], ['wlC', 'wlE'], ['wlE', 'wlS'], ['hK', 'kN'], ['kN', 'kC'], ['kC', 'kM'], ['kM', 'kS2'], ['kS2', 'kS'], ['hS', 'kS']];
  const backs = [...XS.map((x, i) => ['n' + i, x]), ['ooL', -7.6], ['ooNE', -1.85]].sort((a, b) => a[1] - b[1]); XS.forEach((x, i) => { N['n' + i] = [x, .55]; N['s' + i] = [x, 7.2]; });
  for (let i = 0; i < backs.length - 1; i++) E.push([backs[i][0], backs[i + 1][0]]); for (let i = 0; i < 4; i++) E.push(['s' + i, 's' + (i + 1)]); E.push(['s4', 'ooSE']);
  // the flex table in the lounge: only there for colleagues hired in the portal (see flex below); its routes are always in the network
  N.fxN = [-11.2, -4.8]; N.fxS = [-9.75, -3.3]; E.push(['lgC', 'fxN'], ['fxN', 'lgW'], ['lgC', 'fxS']);
  ROWN.forEach((id, i) => { SEATS[id].at = 'n' + i; SEATS[id].talk = { x: XS[i] + .72, z: .68 }; }); ROWS.forEach((id, i) => { SEATS[id].at = 's' + i; SEATS[id].talk = { x: XS[i] - .74, z: 6.95 }; });
  SEATS.andy.at = 'dA'; SEATS.alex.at = 'dB'; SEATS.sophie.at = 'dI'; SEATS.sophie.talk = { x: 6.75, z: 6.85 }; SEATS.bob.at = 'sI'; SEATS.bob.talk = { x: 6.55, z: -13.5 }; SEATS.eva.at = 'rec'; SEATS.eva.talk = { x: 2.6, z: 4.35 };
  const S = (x, z, r, act, at, o = {}) => ({ x, z, r, act, at, ...o });
  const SPOTS = {
    coffee: [...[8.0, 8.65, 9.3, 9.95].map(x => S(x, -7.76, PI, 'coffee', 'kC', { pre: [[7.3, -7.8]] })), S(12.15, -2.08, PI, 'coffee', 'kS2', { pre: [[6.95, -.93], [11.45, -.93]], note: 'Koffie bij barista Robin' }), S(11.5, -3.65, PI / 2, 'coffee', 'kS2', { pre: [[6.95, -.93], [11.45, -.93]], note: 'Koffie bij barista Robin' })],
    toilet: [-12.9, -11.5, -10.1].map(x => S(x, -14.95, PI, 'hide', 'wC', { hz: -16.2 })),
    game: [S(-6.2, -15.82, PI, 'play', 'gW'), S(-5.35, -15.82, PI, 'play', 'gW'), S(-4.12, -13.7, PI / 2, 'pong', 'gW'), S(-.68, -13.7, -PI / 2, 'pong', 'gE'), S(.75, -14.68, PI, 'sitplay', 'gSE', { pre: [[2.72, -15.4]] }), S(1.85, -14.68, PI, 'sitplay', 'gSE', { pre: [[2.72, -15.4]] })],
    pool: [S(-8.08, -6.6, -PI / 2, 'pool', 'lgC', { pre: [[-8.0, -5.6]] }), S(-9.9, -5.38, PI, 'pool', 'lgC', { pre: [[-8.6, -5.15]] })],
    bar: [S(-11.95, -7.3, -PI / 2, 'bar', 'lgW', { pre: [[-11.7, -5.4]] }), S(-11.95, -6.6, -PI / 2, 'bar', 'lgW', { pre: [[-11.7, -5.4]] })],
    lunch: LUNCH.map(([x, z, r]) => { const pz = z + (r === 0 ? -.55 : .55); return S(x, z, r, 'lunch', pz < -5 ? 'kC' : pz < -2 ? 'kM' : 'kS2', { pre: [[7.0, pz], [x, pz]] }); }), // into the aisle at the head of the tables first, then along it to the chair
    sofa: [S(-4.95, -8.2, 0, 'sofa', 'lgE', { pre: [[-5.35, -6.15], [-5.15, -7.6]] }), S(-3.05, -8.2, 0, 'sofa', 'lgE', { pre: [[-2.7, -6.15], [-2.9, -7.6]] })],
    outside: [S(-15.35, -6.55, PI / 2 + .5, 'outside', 'tO'), S(-15.7, -3.9, PI / 2, 'outside', 'tO')],
    rack: [S(4.8, -13.45, PI, 'rack', 'sI', { pre: [[5.3, -12.7]] }), S(5.65, -13.45, PI, 'rack', 'sI')],
    gym: [...[-6.7, -5.7, -4.7].map(x => S(x, -21.9, PI, 'run', 'gyW', { pre: [[x, -21.05]], y: .17 })), S(-1.65, -22.05, PI, 'cycle', 'gyC', { pre: [[-1.2, -21.45]], y: .14 }), S(-.8, -22.05, PI, 'cycle', 'gyC', { pre: [[-.35, -21.45]], y: .14 }),
      S(-6.33, -18.15, -PI / 2, 'lift', 'gyW', { pre: [[-6.33, -19.2]] }), S(-4.3, -20.15, -PI / 2, 'squat', 'gyW'), S(1.35, -17.65, PI / 2, 'boxing', 'gyD'), S(1.55, -21.45, PI / 2, 'smoothie', 'gyE'), S(1.55, -20.45, PI / 2, 'smoothie', 'gyE'),
      ...[-11.73, -10.33].map(x => S(x + .3, -21.6, PI, 'hide', 'crC', { pre: [[x + .3, -21.3]], hz: -22.6, shower: 1, note: 'Even douchen na het sporten' }))], // a shower in the changing room: the glass mists over (rooms.js)
    // the borrel: someone sings at the karaoke, someone sings along, the rest at the bar, in a circle by the pool table and on the sofa (people.js starts it)
    borrel: [S(-9.95, -7.98, PI, 'sing', 'lgN', { pre: [[-8.4, -7.72], [-9.95, -7.72]], y: .1, note: 'Karaoke!' }), S(-10.9, -7.72, 2.45, 'dance', 'lgN', { pre: [[-8.4, -7.6], [-10.9, -7.6]], note: 'Meezingen bij de karaoke' }),
      ...[-7.95, -7.3, -6.6, -5.95].map(z => S(-11.95, z, -PI / 2, 'bar', 'lgW', { pre: [[-11.7, -5.4]], note: 'Borrel aan de bar' })),
      ...[[-7.3, -4.7], [-6.6, -5.25], [-7.95, -5.3], [-7.0, -4.25]].map(([x, z]) => S(x, z, Math.atan2(-7.2 - x, -5.0 - z), 'bar', 'lgC', { note: 'Borrel' })),
      S(-4.95, -8.2, 0, 'drinksit', 'lgE', { pre: [[-5.35, -6.15], [-5.15, -7.6]], note: 'Borrel' }), S(-3.05, -8.2, 0, 'drinksit', 'lgE', { pre: [[-2.7, -6.15], [-2.9, -7.6]], note: 'Borrel' })],
    // an interview in the studio: two in the tub chairs at the microphones, one behind the camera (people.js plans it, rooms.js lights ON AIR)
    studio: [S(10.95, -15.1, .35, 'interview', 'stC', { pre: [[10.6, -14.3]], lk: .5, note: 'Interview opnemen in de studio' }), S(12.1, -15.1, -.35, 'interview', 'stC', { pre: [[12.45, -14.3]], lk: -.5, note: 'Interview in de studio' }), S(11.5, -12.3, PI, 'film', 'stI', { pre: [[11.5, -11.95]], note: 'Camera bij de opname' })],
    // the wellness: two swim in the pool, two in the whirlpool, two in the sauna, three on the daybeds (people.js sends them in breaks)
    wellness: [S(6.4, -21.3, PI / 2, 'swim', 'wlA', { pre: [[6.4, -19.95]], y: -1.0 }), S(9.3, -21.9, -PI / 2, 'swim', 'wlC', { pre: [[9.3, -19.95]], y: -1.0 }),
      S(12.75, -18.45, Math.atan2(12.3 - 12.75, -18.75 + 18.45), 'tub', 'wlE', { pre: [[11.05, -19.2], [11.6, -18.75]] }), S(11.9, -19.1, Math.atan2(12.3 - 11.9, -18.75 + 19.1), 'tub', 'wlE', { pre: [[11.05, -19.4]] }),
      S(12.35, -22.72, 0, 'sauna', 'wlS', { pre: [[12.55, -21.5]] }), S(13.1, -22.72, 0, 'sauna', 'wlS', { pre: [[12.55, -21.5]] }),
      ...[5.6, 7.5, 9.4].map(x => S(x, -18.35, PI, 'lounge', x < 7 ? 'wlA' : x < 9 ? 'wlC' : 'wlE', { pre: [[x, -19.5]] }))],
    water: [S(-8.3, 7.95, 0, 'water', 's2')], print: [S(-10.1, 7.85, 0, 'print', 's1')],
    meet: [S(1.15, -1.72, PI, 'meet', 'mES', { pre: [[1.15, -1.2]], head: 1 }), ...MZ.flatMap(z => [S(.06, z, PI / 2, 'meet', z < -6 ? 'mWN' : z < -3.4 ? 'mW' : 'mSW', { pre: [[-.72, z]] }), S(2.24, z, -PI / 2, 'meet', z < -6 ? 'mEN' : z < -3.4 ? 'mE' : 'mES', { pre: [[3.02, z]] })]), S(-.72, -8.3, PI / 2 + .6, 'meetstand', 'mWN'), S(3.02, -8.3, -PI / 2 - .6, 'meetstand', 'mEN')],
  };
  // a cue appears in the hands of whoever plays pool
  dynamic(() => { for (const s of SPOTS.pool) { const g = grp(s.x, s.z, s.r), q = grp(0, 0, 0, 0, g); rod([.12, .98, -.1], [-.1, 1.0, 1.3], .013, R('#c9a06a', .5), q, 6, .006); rod([.12, .98, -.1], [.075, .984, .18], .0135, R('#2a1c14', .5), q, 6, .0125); g.visible = false; s.prop = g; } const bm = c => R(c, .15), cb = ico(.028, bm('#f7f5ef'), -10.65, .863, -6.55, null, 1), ob = ico(.028, bm('#e63946'), -9.75, .863, -6.72, null, 1); SPOTS.poolBalls = { cb, ob }; });
  const PATROL = ['door', 'lobS', 'lobW', 'ooD', 'ooSE', 's2', 's0', 's2', 'ooSE', 'ooE', 'ooNE', 'ooL', 'lgS', 'lgC', 'lgN', 'lgD', 'cW', 'cG', 'cH', 'hN', 'hM', 'hS', 'lobN', 'lobM', 'lobE', 'lobS', 'door', 'out'];
  buildFun(k, M, ctx); buildGym(k, M, ctx); buildRooms(k, M, P1, P2, { ...ctx, SPOTS });
  // a place for a new colleague: two seats on each side of a walnut table between the bar and the reading corner. Built while the office runs, one place at a time
  let flexT = false; const FLEX = [[-11.75, -4.2, 0], [-10.65, -4.2, 0], [-10.65, -2.8, PI], [-11.75, -2.8, PI]], CHAIR = ['#7a4526', '#8a5230', '#3f5a48', '#33475e'];
  function flex(i, kind) { const p = FLEX[i]; if (!p) return null; const [x, z, r] = p; let scr = null;
    dynamic(() => { const g = grp(0, 0); if (!flexT) { flexT = true; const t = P1.tableRect(-11.2, -3.5, 0, 2.5, .8, { top: M.walnutTop, leg: M.woodK, base: 'panel' }); g.add(t); box(.9, .012, .16, M.brass, 0, .741, 0, t); cbox(.3, .05, .1, .01, M.woodK, 0, .745, 0, t); P1.miniPlant(t, -.34, .745, 0, 1.3); P1.miniPlant(t, .34, .745, 0, 1.1); }
      g.add(P1.chairOffice(x, z, r, { c: CHAIR[i] })); const d = grp(x, -3.5, r + PI); g.add(d); const s = P2.laptop(d, 0, .745, .2, 0, kind, M.dark); scr = [s]; cyl(.036, .032, .085, R('#efe9dd', .4), .34, .745, .22, 10, d); box(.19, .012, .25, R(CHAIR[(i + 2) % 4], .6), -.36, .745, .2, d); k.bake(g); });
    return { scr, seat: { x, z, r, at: r ? 'fxS' : 'fxN', talk: { x: x + (x < -11 ? -.85 : .85), z } } }; }
  return { WALLS, DESKS, SEATS, SPOTS, NAV: { N, E }, DOORS, PATROL, CUT, WH, flex };
}
