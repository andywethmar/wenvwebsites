// People: rigged characters, their routines (desk, coffee, restroom, games, meetings) and the directors who walk tasks over.
import * as TX from './textures.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function buildPeople({ THREE, scene, SHOW, rnd, pick, tagsEl, onSelect }) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const team = [
    { id: 'noor', name: 'Noor', role: 'Projectleider', color: '#f4a259', pants: '#3b3f4a', skin: '#f1c8a5', hair: '#3b2416', hs: 'long', wear: 'cardigan', inner: '#f4f1de', x: -12.5, row: 1 },
    { id: 'hunter', name: 'Hunter', role: 'Sales & prospectie', color: '#ffbe0b', pants: '#2b2f3a', skin: '#e2a982', hair: '#5a3a22', hs: 'side', wear: 'plaid', glasses: 1, beard: 1, x: -9.5, row: 1 },
    { id: 'sanne', name: 'Sanne', role: 'Design', color: '#e05297', pants: '#2f3640', skin: '#e8b48f', hair: '#d9a441', hs: 'bun', wear: 'tee', shoe: '#f4f4f4', x: -6.5, row: 1 },
    { id: 'daan', name: 'Daan', role: 'Frontend', color: '#3a86ff', pants: '#283044', skin: '#c68863', hair: '#1d1d1d', hs: 'curly', wear: 'hoodie', phones: 1, x: -3.5, row: 1 },
    { id: 'sem', name: 'Sem', role: 'Hosting & backend', color: '#8338ec', pants: '#2b2b33', skin: '#f3cfb3', hair: '#2b2b2b', hs: 'buzz', wear: 'hoodie', beard: 1, phones: 1, x: -.5, row: 1 },
    { id: 'lotte', name: 'Lotte', role: 'Klantenservice', color: '#ff70a6', pants: '#3a3a46', skin: '#f6d1b8', hair: '#b5651d', hs: 'pony', wear: 'sweater', x: -12.5, row: 2 },
    { id: 'mila', name: 'Mila', role: 'SEO & teksten', color: '#1fb5a4', pants: '#40394a', skin: '#8d5b3e', hair: '#120c08', hs: 'afro', wear: 'shirt', x: -9.5, row: 2 },
    { id: 'fenna', name: 'Fenna', role: 'Socials & content', color: '#fb5607', pants: '#2f3542', skin: '#eac0a0', hair: '#e8c07d', hs: 'bob', wear: 'tee', shoe: '#f4f4f4', x: -6.5, row: 2 },
    { id: 'iris', name: 'Iris', role: 'Analytics', color: '#00b4d8', pants: '#2d3142', skin: '#d9a07a', hair: '#2a1a12', hs: 'bun', wear: 'cardigan', inner: '#ffffff', glasses: 1, x: -3.5, row: 2 },
    { id: 'bram', name: 'Bram', role: 'Testen', color: '#3f7d3a', pants: '#33373f', skin: '#f0c9a8', hair: '#8a4b22', hs: 'short', wear: 'plaid', phones: 1, x: -.5, row: 2 }];
  const dirs = [
    { id: 'andy', name: 'Andy', role: 'Directeur', color: '#ff6b4a', jacket: '#262b36', pants: '#1f2a36', skin: '#f0c7a4', hair: '#4a3020', hs: 'side', wear: 'blazer', dx: 7, side: 8.4 },
    { id: 'alex', name: 'Alex', role: 'Directeur', color: '#7b61ff', jacket: '#33293f', pants: '#22262e', skin: '#eabf9b', hair: '#2a1c12', hs: 'short', wear: 'blazer', beard: 1, dx: 11.5, side: 12.9 }];
  const guards = [
    { id: 'kees', name: 'Kees', role: 'Beveiliging', color: '#c9a24a', jacket: '#c8a46a', pants: '#4a3326', skin: '#e9b98f', hair: '#3a2a1e', hs: 'short', wear: 'uniform', beard: 1, guard: 1, post: { x: -.5, z: 10.55, r: 0 }, cap: '#3d3424' },
    { id: 'mo', name: 'Mo', role: 'Beveiliging', color: '#4d72e0', jacket: '#bcd3ea', pants: '#1c1d22', skin: '#c68863', hair: '#151515', hs: 'buzz', wear: 'uniform', glasses: 2, guard: 1, post: { x: 3.5, z: 10.55, r: 0 }, cap: '#15171c' }];
  guards.push({ id: 'eva', name: 'Eva', role: 'Receptie', color: '#e76f51', jacket: '#e76f51', inner: '#f4f1de', pants: '#2b2d35', skin: '#f1c8a5', hair: '#6b3e26', hs: 'long', wear: 'cardigan', guard: 1, recep: 1, post: { x: 3.78, z: 7.7, r: -Math.PI / 2 } });
  const people = [...dirs, ...team], all = [...people, ...guards];
  const ROWZ = { 1: 2.6, 2: 6.2 }, AISLE = { 1: 4.7, 2: 8.2 };
  const isDir = a => a.role === 'Directeur';

  /* materials */
  const fabN = TX.fabric('#ffffff', .2).normalMap;
  const cm = {}; const cloth = c => cm['f' + c] || (cm['f' + c] = new THREE.MeshStandardMaterial({ color: c, roughness: .92, normalMap: fabN, normalScale: new THREE.Vector2(.5, .5) }));
  const skinM = c => cm['s' + c] || (cm['s' + c] = new THREE.MeshPhysicalMaterial({ color: c, roughness: .55, sheen: .4, sheenColor: new THREE.Color('#ffd0c0'), sheenRoughness: .6 }));
  const mat = c => cm['m' + c] || (cm['m' + c] = new THREE.MeshStandardMaterial({ color: c, roughness: .6 }));
  const hairM = c => cm['h' + c] || (cm['h' + c] = new THREE.MeshStandardMaterial({ color: c, roughness: .5, metalness: .05 }));
  const GC = {}; const geo = (k, f) => GC[k] || (GC[k] = f());
  const SG = r => geo('s' + r, () => new THREE.SphereGeometry(r, 24, 18)), CAP = (r, l) => geo('k' + r + l, () => new THREE.CapsuleGeometry(r, l, 6, 18)), CG = (a, b, h) => geo('c' + a + b + h, () => new THREE.CylinderGeometry(a, b, h, 20)), BG = (w, h, d) => geo('b' + w + h + d, () => Math.min(w, h, d) < .012 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * .32));
  function P(g, m, x, y, z, p) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
  const pivot = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const blobT = TX.draw(64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const blobM = new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false });

  // low-poly people with real proportions (about 1.75 m), faceted like a management game
  const lp = c => cm['l' + c] || (cm['l' + c] = new THREE.MeshStandardMaterial({ color: c, roughness: .8, normalMap: fabN, normalScale: new THREE.Vector2(.35, .35) }));
  const SKN = c => cm['k' + c] || (cm['k' + c] = new THREE.MeshPhysicalMaterial({ color: c, roughness: .6, sheen: .3, sheenColor: new THREE.Color('#ffd6c8') }));
  const plaidM = c => cm['p' + c] || (cm['p' + c] = new THREE.MeshStandardMaterial({ roughness: .9, map: TX.draw(64, 64, (x, w, h) => { const b = new THREE.Color(c); x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#' + b.clone().multiplyScalar(.45).getHexString(); for (let i = 0; i < 64; i += 16) { x.fillRect(i, 0, 6, h); x.fillRect(0, i, w, 6); } x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 8; i < 64; i += 16) { x.fillRect(i, 0, 1, h); x.fillRect(0, i, w, 1); } }) }));
  const TC = (rt, rb, h, s = 14) => geo(`tc${rt},${rb},${h},${s}`, () => new THREE.CylinderGeometry(rt, rb, h, Math.max(s, 12)));
  const IC = (r, d = 1) => geo(`ic${r},${d}`, () => new THREE.IcosahedronGeometry(r, Math.max(d + 1, 2)));
  function build(a, i) {
    a.i = i; a.done = 0; a.state = 'idle'; a.task = ''; a.note = ''; a.wait = 0; a.queue = []; a.ph = 0; a.blink = rnd() * 4; a.breakT = (SHOW ? 15 : 40) + rnd() * (SHOW ? 120 : 260);
    const g = new THREE.Group(); scene.add(g); a.g = g; const body = pivot(g, 0, 0, 0); const L = a.L = { body };
    const top = a.wear === 'plaid' ? plaidM(a.color) : lp(a.jacket || a.color), pants = lp(a.pants), sk = SKN(a.skin), hair = lp(a.hair), shoe = lp(a.shoe || '#24252b'), dark = lp('#1d1e22');
    // legs
    for (const s of [-1, 1]) { const hip = pivot(body, s * .095, .9, 0); P(TC(.075, .062, .44), pants, 0, -.22, 0, hip); const knee = pivot(hip, 0, -.44, 0);
      P(TC(.06, .05, .42), pants, 0, -.21, 0, knee); P(BG(.1, .07, .25), shoe, 0, -.44, .05, knee); P(BG(.105, .025, .26), lp('#eeeeee'), 0, -.475, .05, knee);
      L[s < 0 ? 'hl' : 'hr'] = hip; L[s < 0 ? 'kl' : 'kr'] = knee; }
    // pelvis + torso
    P(BG(.29, .16, .19), pants, 0, .92, 0, body); P(BG(.3, .04, .2), dark, 0, .99, 0, body);
    const tor = P(TC(.2, .165, .48, 16), top, 0, 1.24, 0, body); tor.scale.z = .62; tor.rotation.y = Math.PI / 8;
    const shl = P(CAP(.09, .26), top, 0, 1.44, 0, body); shl.rotation.z = Math.PI / 2; shl.scale.z = .9;
    P(TC(.05, .055, .1, 6), sk, 0, 1.52, 0, body);
    const w = a.wear;
    if (w === 'blazer') { P(BG(.1, .34, .02), lp('#f4f4f4'), 0, 1.3, .118, body); P(BG(.035, .28, .025), lp(a.color), 0, 1.28, .125, body); for (const s of [-1, 1]) { const l = P(BG(.06, .3, .02), lp('#14171d'), s * .07, 1.3, .12, body); l.rotation.z = s * .3; } }
    else if (w === 'hoodie') { const hd = P(geo('hood', () => new THREE.TorusGeometry(.12, .045, 5, 8)), top, 0, 1.49, -.07, body); hd.rotation.x = 1.3; P(BG(.2, .1, .02), lp(new THREE.Color(a.color).multiplyScalar(.8).getStyle()), 0, 1.06, .115, body); for (const s of [-1, 1]) P(BG(.012, .14, .012), lp('#f4f4f4'), s * .04, 1.34, .12, body); }
    else if (w === 'shirt') { for (const s of [-1, 1]) { const c = P(BG(.08, .045, .05), lp('#ffffff'), s * .05, 1.49, .07, body); c.rotation.z = s * .5; } P(BG(.012, .36, .012), lp('#e9e9e9'), 0, 1.28, .12, body); }
    else if (w === 'cardigan') { P(BG(.1, .4, .02), lp(a.inner), 0, 1.26, .116, body); for (let k = 0; k < 3; k++) P(BG(.02, .02, .01), lp('#d9c9a8'), .06, 1.38 - k * .1, .122, body); }
    else if (w === 'sweater') { P(BG(.16, .04, .13), lp(new THREE.Color(a.color).multiplyScalar(.8).getStyle()), 0, 1.5, 0, body); P(BG(.36, .05, .2), lp(new THREE.Color(a.color).multiplyScalar(.85).getStyle()), 0, 1.01, 0, body); }
    else if (w === 'uniform') { for (const s2 of [-1, 1]) { const c = P(BG(.08, .045, .05), top, s2 * .05, 1.49, .07, body); c.rotation.z = s2 * .5; P(BG(.1, .025, .12), lp('#2a2a2e'), s2 * .16, 1.49, 0, body); P(BG(.07, .07, .015), lp(new THREE.Color(a.jacket).multiplyScalar(.85).getStyle()), s2 * .07, 1.36, .117, body); }
      P(BG(.035, .3, .015), lp('#1c1c1f'), 0, 1.3, .122, body); P(BG(.05, .05, .01), lp('#d4af37'), -.08, 1.39, .124, body); P(BG(.3, .045, .2), lp('#2a1d14'), 0, 1.0, 0, body); P(BG(.05, .035, .02), lp('#d4af37'), 0, 1.0, .1, body); P(BG(.06, .1, .05), lp('#1c1c1f'), .14, .96, .03, body); }
    else if (w === 'plaid') { const pm = plaidM(a.color); tor.material = pm; for (const s2 of [-1, 1]) { const c = P(BG(.08, .045, .05), pm, s2 * .05, 1.49, .07, body); c.rotation.z = s2 * .5; } P(BG(.012, .36, .012), lp('#222'), 0, 1.28, .12, body); }
    else { P(BG(.12, .08, .02), lp('#ffffff'), 0, 1.3, .118, body); P(BG(.08, .045, .022), lp(a.color), 0, 1.3, .121, body); }
    if (a.cap) { P(BG(.26, .03, .25), lp(a.cap), 0, 1.71, .03, body); const cp = P(IC(.125, 1), lp(a.cap), 0, 1.69, -.01, body); cp.scale.set(1, .55, 1.02); P(BG(.16, .015, .1), lp(a.cap), 0, 1.69, .14, body); P(geo('star5', () => new THREE.CylinderGeometry(.028, .028, .008, 5)), lp('#e8e8e8'), 0, 1.73, .118, body).rotation.x = Math.PI / 2; }
    if (!isDir(a) && !a.guard) { for (const s of [-1, 1]) { const l = P(BG(.01, .26, .01), lp('#1b1b1b'), s * .05, 1.33, .12, body); l.rotation.z = s * .2; } P(BG(.06, .085, .008), lp('#ffffff'), 0, 1.16, .127, body); P(BG(.06, .02, .01), lp(a.color), 0, 1.19, .128, body); }
    // arms
    const short = w === 'tee';
    for (const s of [-1, 1]) { const sh = pivot(body, s * .215, 1.44, 0); P(TC(.058, .05, .28), top, 0, -.14, 0, sh); const el = pivot(sh, 0, -.28, 0);
      P(TC(.048, .04, .25), short ? sk : top, 0, -.125, 0, el); if (!short) P(TC(.042, .042, .025), lp('#f0f0f0'), 0, -.245, 0, el);
      const hand = P(BG(.07, .09, .04), sk, 0, -.3, .005, el); P(BG(.025, .04, .025), sk, -s * .035, -.28, .02, el);
      L[s < 0 ? 'sl' : 'sr'] = sh; L[s < 0 ? 'el' : 'er'] = el; sh.rotation.z = s * .06; }
    L.cup = P(TC(.04, .035, .1), lp('#ffffff'), 0, -.34, .06, L.er); L.cup.visible = false;
    L.phone = P(BG(.065, .13, .01), lp('#111'), 0, -.34, .05, L.el); L.phone.visible = false;
    // head
    const hd = L.hd = pivot(body, 0, 1.64, 0);
    const head = P(IC(.115, 1), sk, 0, 0, 0, hd); head.scale.set(.92, 1.08, .98);
    P(BG(.15, .07, .13), sk, 0, -.075, .02, hd);
    P(BG(.03, .05, .04), sk, 0, -.02, .115, hd);
    L.eyes = [];
    for (const s of [-1, 1]) { P(BG(.025, .05, .035), sk, s * .108, -.01, 0, hd); const eg = pivot(hd, s * .042, .012, .105); P(BG(.026, .02, .006), lp('#ffffff'), 0, 0, 0, eg); P(BG(.013, .016, .006), lp('#1c140e'), 0, 0, .003, eg); L.eyes.push(eg);
      const br = P(BG(.04, .011, .01), lp(a.hair), s * .043, .045, .108, hd); br.rotation.z = -s * .12; }
    P(BG(.045, .01, .01), lp('#8a4038'), 0, -.07, .1 + (a.beard ? .012 : 0), hd);
    const hs = a.hs, cap = (sy = .72, ex = 1) => { const c = P(IC(.125, 1), hair, 0, .035, -.012, hd); c.scale.set(1.0 * ex, sy, 1.02 * ex); return c; };
    if (hs === 'afro') P(IC(.17, 1), hair, 0, .06, -.03, hd);
    else if (hs === 'buzz') cap(.6, .98);
    else { cap(hs === 'bob' ? .8 : .72, hs === 'bob' ? 1.06 : 1);
      if (hs === 'short') { P(BG(.2, .05, .06), hair, 0, .085, .085, hd).rotation.x = -.3; }
      if (hs === 'side') { const f = P(BG(.22, .06, .07), hair, .02, .09, .08, hd); f.rotation.z = -.2; f.rotation.x = -.3; }
      if (hs === 'long') { P(BG(.25, .3, .08), hair, 0, -.1, -.09, hd); for (const s of [-1, 1]) P(BG(.05, .24, .09), hair, s * .115, -.06, .0, hd); }
      if (hs === 'bob') for (const s of [-1, 1]) P(BG(.05, .15, .2), hair, s * .115, -.04, -.02, hd);
      if (hs === 'bun') P(IC(.06, 0), hair, 0, .13, -.09, hd);
      if (hs === 'pony') { const t = P(TC(.045, .015, .26, 5), hair, 0, -.06, -.15, hd); t.rotation.x = .35; }
      if (hs === 'curly') for (let k = 0; k < 11; k++) { const t = k / 11 * Math.PI * 2; P(IC(.055, 0), hair, Math.cos(t) * .1, .08 + Math.sin(k * 1.7) * .03, Math.sin(t) * .09 - .02, hd); } }
    if (a.beard) P(BG(.15, .07, .1), hair, 0, -.095, .05, hd);
    if (a.glasses) { for (const s of [-1, 1]) P(BG(a.glasses === 2 ? .05 : .04, a.glasses === 2 ? .035 : .028, .008), lp(a.glasses === 2 ? '#0b0b0b' : '#151515'), s * .043, .012, .118, hd); P(BG(.022, .008, .008), lp('#151515'), 0, .018, .119, hd); }
    if (a.phones) { const hp = P(geo('hp', () => new THREE.TorusGeometry(.13, .013, 4, 10, Math.PI)), lp('#1b1b1b'), 0, .02, -.005, hd); for (const s of [-1, 1]) P(BG(.03, .06, .06), lp('#1b1b1b'), s * .125, -.01, 0, hd); }
    const NOW = new Date(); if (NOW.getMonth() === 11 && !a.guard) {
      if (i % 2 === 0) { const h = pivot(hd, .02, .12, -.01); h.rotation.z = -.2; P(geo('phat', () => new THREE.ConeGeometry(.07, .2, 6)), lp(pick(['#e63946', '#3a86ff', '#ffbe0b', '#8338ec'])), 0, .1, 0, h); P(IC(.025, 0), lp('#ffffff'), 0, .21, 0, h); }
      else for (const s of [-1, 1]) { const an = pivot(hd, s * .07, .11, -.02); an.rotation.z = -s * .35; P(TC(.012, .015, .2, 4), lp('#6b4423'), 0, .1, 0, an); for (const k of [.07, .14]) { const b2 = P(TC(.01, .012, .08, 4), lp('#6b4423'), s * .03, k, 0, an); b2.rotation.z = -s * .9; } } }
    const bl = new THREE.Mesh(geo('blob', () => new THREE.PlaneGeometry(1, 1)), blobM); bl.rotation.x = -Math.PI / 2; bl.scale.set(.7, .7, 1); bl.renderOrder = 2; scene.add(bl); a.blob = bl;
    const t = document.createElement('div'); t.className = 'tag'; t.style.setProperty('--c', a.color);
    t.innerHTML = `<div class="r"><i></i><b>${esc(a.name)}</b><span class="ro">${esc(a.role)}</span><span class="st"></span></div><div class="t"></div>`; a.st = t.querySelector('.st'); a.tt = t.querySelector('.t');
    t.onclick = () => onSelect(a); tagsEl.appendChild(t); a.tag = t; a.screenOn = () => a.state === 'work' || (isDir(a) && a.seated);
    sit(a);
  }
  team.forEach((a, i) => { a.seat = { x: a.x, z: ROWZ[a.row] + .9 }; build(a, i); });
  dirs.forEach((d, i) => { d.seat = { x: d.dx, z: 7.2 }; build(d, i + 20); });
  guards.forEach((d, i) => { d.seat = { x: d.post.x, z: d.post.z }; build(d, i + 30); });
  const byId = id => all.find(a => a.id === id);

  /* movement */
  function seatAt(a, x, z, r) { a.seated = true; a.g.position.set(x, -.42, z); a.g.rotation.y = r; }
  function sit(a) { a.state = 'idle'; a.task = ''; a.note = ''; if (a.guard) { if (a.recep) { seatAt(a, a.post.x, a.post.z, a.post.r); return; } a.seated = false; a.g.position.set(a.post.x, -.24, a.post.z); a.g.rotation.y = a.post.r; return; } seatAt(a, a.seat.x, a.seat.z, Math.PI); if (a.queue.length) a.queue.shift()(); }
  function walk(a, path, cb) { a.state = 'walk'; a.seated = false; a.g.position.y = 0; a.path = path.map(p => ({ ...p })); a.cb = cb; }
  const face = (a, b) => { a.g.rotation.y = Math.atan2(b.g.position.x - a.g.position.x, b.g.position.z - a.g.position.z); };
  const backOf = (a, path) => path.slice(0, -1).reverse().concat([{ ...a.seat }]);
  const dOut = d => [{ x: d.side, z: d.seat.z }, { x: d.side, z: 4.5 }];
  const toAgent = (d, a) => { const z = AISLE[a.row]; return [...dOut(d), { x: 4.6, z: 4.5 }, { x: 2.3, z: 4.6 }, ...(a.row === 2 ? [{ x: 2.3, z }] : []), { x: a.seat.x - .85, z }, { x: a.seat.x - .85, z: a.seat.z + .15 }]; };
  function errand(d, path, wait, note, onAt) { const go = () => { d.note = note; walk(d, path, () => { d.state = 'talk'; onAt && onAt(); d.wait = wait; d.after = () => { d.note = 'Terug naar kantoor'; walk(d, backOf(d, path), () => sit(d)); }; }); }; d.state === 'idle' ? go() : d.queue.push(go); }
  let dirTurn = 0;
  function pickDir() { const free = dirs.filter(d => d.state === 'idle' && !d.queue.length); const d = free.length === 1 ? free[0] : dirs[dirTurn % 2]; dirTurn = dirs.indexOf(d) + 1; return d; }

  const toHub = a => isDir(a) ? [...dOut(a), { x: 4.6, z: 4.5 }, { x: 2.3, z: 4.5 }, { x: 2.3, z: -.5 }] : [{ x: a.seat.x, z: AISLE[a.row] }, { x: 2.3, z: AISLE[a.row] }, { x: 2.3, z: -.5 }];
  const WINGP = [{ x: 2.3, z: -8.3 }, { x: 2.5, z: -9.4 }, { x: 2.5, z: -10.1 }];
  const GR = [...WINGP, { x: -2, z: -10.1 }, { x: -2, z: -11.9 }];
  const SPOTS = {
    coffee: [5.6, 6.4, 7.2, 8].map(x => ({ x, z: -7.65, r: Math.PI, act: 'coffee', via: [{ x: 2.3, z: -3.5 }, { x: 5, z: -3.5 }, { x: 5.4, z: -6.8 }] })),
    toilet: [-12.9, -11.5, -10.1].map(x => ({ x, z: -14.6, r: Math.PI, act: 'hide', hz: -16.1, via: [...WINGP, { x: -8.5, z: -10.1 }, { x: -8.5, z: -11.9 }, { x, z: -13.6 }] })),
    game: [{ x: -3.95, z: -14.2, r: Math.PI / 2, act: 'play', via: [...GR, { x: -3.95, z: -12.4 }] }, { x: -.05, z: -14.2, r: -Math.PI / 2, act: 'play', via: [...GR, { x: -.05, z: -12.4 }] },
      { x: -6.1, z: -15.85, r: Math.PI, act: 'play', via: [...GR, { x: -5.65, z: -12.4 }] }, { x: -5.2, z: -15.85, r: Math.PI, act: 'play', via: [...GR, { x: -5.2, z: -12.4 }] },
      { x: 2.3, z: -15.6, r: -Math.PI / 2, act: 'sitplay', via: [...GR, { x: 1.6, z: -12.4 }, { x: 1.6, z: -15.6 }] }, { x: 2.3, z: -14.8, r: -Math.PI / 2, act: 'sitplay', via: [...GR, { x: 1.6, z: -12.4 }, { x: 1.6, z: -14.8 }] }],
    meet: [...[-1.65, -.55, .55, 1.65].map(x => ({ x, z: -3.75, r: Math.PI, act: 'meet', via: [{ x: 2.3, z: -2.8 }, { x, z: -2.8 }] })), ...[-1.65, -.55, .55, 1.65].map(x => ({ x, z: -6.25, r: 0, act: 'meet', via: [{ x: 2.3, z: -7.3 }, { x, z: -7.3 }] })),
      { x: -2.9, z: -4.4, r: Math.PI / 2, act: 'meetstand', via: [{ x: 2.3, z: -2.8 }, { x: -2.9, z: -2.8 }] }, { x: -2.9, z: -5.6, r: Math.PI / 2, act: 'meetstand', via: [{ x: 2.3, z: -2.8 }, { x: -2.9, z: -2.8 }, { x: -2.9, z: -4.9 }] }],
    pool: [{ x: -10.4, z: -4.2, r: Math.PI / 2, act: 'pool', via: [{ x: 2.3, z: -1.2 }, { x: -7, z: -1.2 }, { x: -10.4, z: -2.4 }] }, { x: -6.8, z: -5, r: -Math.PI / 2, act: 'pool', via: [{ x: 2.3, z: -1.2 }, { x: -6.8, z: -1.2 }] }],
    sofa: [{ x: -9.6, z: -8.1, r: 0, act: 'sofa', via: [{ x: 2.3, z: -1.2 }, { x: -7, z: -1.2 }, { x: -7.3, z: -6.4 }, { x: -9.6, z: -6.4 }] }, { x: -8.4, z: -8.1, r: 0, act: 'sofa', via: [{ x: 2.3, z: -1.2 }, { x: -7, z: -1.2 }, { x: -7.3, z: -6.4 }, { x: -8.4, z: -6.4 }] }],
  };
  const LABEL = { coffee: 'Koffie halen', hide: 'Toilet', play: 'Gamepauze', sitplay: 'Gamepauze', meet: 'In overleg', meetstand: 'In overleg', pool: 'Potje pool', sofa: 'Even pauze' };
  function outing(a, spot, dur) { spot.busy = a; const path = [...toHub(a), ...spot.via, { x: spot.x, z: spot.z }]; a.note = LABEL[spot.act]; a.away = { spot, path };
    walk(a, path, () => { a.state = 'away'; a.act = spot.act; a.g.rotation.y = spot.r; a.awayT = dur;
      if (spot.act.startsWith('meet') && !meeting) { comeBack(a); return; }
      if (spot.act === 'meet' || spot.act === 'sitplay' || spot.act === 'sofa') seatAt(a, spot.x, spot.z, spot.r);
      if (spot.act === 'hide') { a.g.position.z = spot.hz; a.g.visible = false; }
      if (spot.act === 'coffee') a.L.cup.visible = true; if (spot.act === 'sofa') a.L.phone.visible = true; }); }
  function comeBack(a) { const { spot, path } = a.away; spot.busy = null; a.g.visible = true; a.L.cup.visible = false; a.L.phone.visible = false; a.g.position.set(spot.x, 0, spot.z); a.act = ''; a.away = null; a.note = 'Terug naar de plek'; walk(a, backOf(a, path), () => sit(a)); }
  const free = l => l.filter(s => !s.busy);
  function takeBreak(a) { const r = rnd(), busy = !isDir(a) && openOf(a).length && !SHOW; let k = 'coffee';
    if (r > .4 && r < .6) k = 'toilet'; else if (r >= .6 && r < .75) k = busy ? 'coffee' : 'game'; else if (r >= .75 && r < .87) k = busy ? 'coffee' : 'pool'; else if (r >= .87) k = 'sofa';
    const f = free(SPOTS[k]); if (!f.length) return; const sp = pick(f);
    outing(a, sp, k === 'coffee' ? 14 + rnd() * 10 : k === 'toilet' ? 12 + rnd() * 8 : k === 'sofa' ? 25 + rnd() * 20 : 30 + rnd() * 40); }
  let meeting = null;
  function join(a) { if (!meeting) return; if (a.state === 'idle' || a.state === 'work') { const f = free(SPOTS.meet); if (f.length) outing(a, f[0], Infinity); } else a.queue.push(() => join(a)); }
  function startMeeting(ids) { if (meeting || !ids.length) return; meeting = { ids }; ids.forEach(id => join(byId(id))); }
  function endMeeting() { if (!meeting) return; meeting = null; for (const a of people) if (a.state === 'away' && a.act && a.act.startsWith('meet')) comeBack(a); }

  /* tasks: set from outside (portal); website shows generic work */
  let TASKS = {};
  const openOf = a => SHOW ? (isDir(a) ? [] : [{ txt: '' }]) : (TASKS[a.id] || []);
  function deliver(agentId, text, onArrive) { const A = byId(agentId), d = pickDir(); errand(d, toAgent(d, A), 1.8, `Taak voor ${A.name}`, () => { face(d, A); d.done++; onArrive && onArrive(d); }); return d; }
  function brief(agentId, onArrive) { const A = byId(agentId), d = pickDir(); errand(d, toAgent(d, A), 3, `Overleg met ${A.name}`, () => { face(d, A); onArrive && onArrive(d); }); return d; }

  let showT = { dir: 25, meet: 70 };
  function showcaseTick(dt) { showT.dir -= dt; showT.meet -= dt;
    if (showT.dir <= 0) { showT.dir = 45 + rnd() * 60; const a = pick(team); if (a.state === 'work' || a.state === 'idle') { const d = pickDir(); errand(d, toAgent(d, a), 2.5, `Overleg met ${a.name}`, () => face(d, a)); } }
    if (showT.meet <= 0) { if (meeting) { endMeeting(); showT.meet = 150 + rnd() * 120; } else { const ids = [...team].sort(() => rnd() - .5).slice(0, 3 + Math.floor(rnd() * 3)).map(a => a.id); ids.push(pick(dirs).id); startMeeting(ids); showT.meet = 50 + rnd() * 30; } } }

  function sim(dt, T) {
    for (const a of all) {
      if (a.state === 'talk') { a.wait -= dt; if (a.wait <= 0) { a.state = 'stand'; a.after(); } }
      if (a.state === 'away' && a.awayT !== Infinity) { a.awayT -= dt; if (a.awayT <= 0) comeBack(a); }
      if (a.state === 'walk') { const g = a.g.position; let step = 1.5 * dt;
        while (step > 0 && a.path.length) { const p = a.path[0], dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz);
          if (d > .001) { const ty = Math.atan2(dx, dz); let dy = ty - a.g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); a.g.rotation.y += dy * Math.min(1, dt * 10); }
          if (d <= step) { g.x = p.x; g.z = p.z; step -= d; a.path.shift(); } else { g.x += dx / d * step; g.z += dz / d * step; step = 0; } }
        a.ph += dt * 7.2; if (!a.path.length) { a.state = 'stand'; a.cb && a.cb(); } }
      if (!a.guard && (a.state === 'idle' || a.state === 'work') && !a.queue.length) { a.breakT -= dt; if (a.breakT <= 0) { a.breakT = (SHOW ? 90 : 180) + rnd() * (SHOW ? 200 : 360); takeBreak(a); } }
    }
    for (const a of team) if (a.state === 'idle' || a.state === 'work') { const o = openOf(a); if (o.length) { a.state = 'work'; a.task = o[0].txt + (o.length > 1 ? ` (+${o.length - 1})` : ''); } else { a.state = 'idle'; a.task = ''; } }
    if (SHOW) showcaseTick(dt);
    for (const a of all) pose(a, T);
  }
  function pose(a, T) {
    const L = a.L, st = a.state, act = a.act || ''; let hl = 0, kl = 0, hr = 0, kr = 0, sl = -.05, el = -.12, sr = -.05, er = -.12, bob = 0, look = Math.sin(T * .4 + a.i * 1.7) * .15, tilt = 0;
    const breathe = Math.sin(T * 1.6 + a.i) * .006;
    if (st === 'walk') { const s = Math.sin(a.ph); hl = s * .5; hr = -s * .5; kl = Math.max(0, -s) * .75; kr = Math.max(0, s) * .75; sl = -s * .38; sr = s * .38; el = er = -.28; bob = Math.abs(Math.cos(a.ph)) * .035; look = 0; }
    else if (a.seated) { hl = hr = -1.52; kl = kr = 1.52;
      if (a.recep) { sl = sr = -.55; el = -1.0 + Math.max(0, Math.sin(T * 14)) * .06 * (Math.sin(T * .2) > 0 ? 1 : 0); er = -1.0; look = Math.sin(T * .3 + 1) * .5; }
      else       if (st === 'work') { sl = sr = -.5; el = -1.05 + Math.sin(T * 18 + a.i) * .05; er = -1.05 + Math.sin(T * 18 + a.i + 1.7) * .05; look = Math.sin(T * .3 + a.i) * .08; tilt = -.08; }
      else if (act === 'meet') { sl = sr = -.42; el = er = -.62; look = Math.sin(T * .7 + a.i) * .35; }
      else if (act === 'sitplay') { sl = sr = -.5; el = -1.15 + Math.sin(T * 9) * .08; er = -1.15 + Math.cos(T * 11) * .08; look = 0; }
      else if (act === 'sofa') { sl = -.9; el = -1.3; sr = -.1; er = -.4; look = 0; tilt = -.25; }
      else { sl = sr = -.2; el = er = -.75; } }
    else if (st === 'away' && act === 'coffee') { sr = -.45; er = -1.6 + Math.max(0, Math.sin(T * .8)) * .4; }
    else if (st === 'away' && act === 'play') { sr = -.9 + Math.sin(T * 7 + a.i) * .35; er = -.5; sl = -.6; el = -.6; look = 0; }
    else if (st === 'away' && act === 'pool') { const k = (Math.sin(T * 1.3 + a.i) * .5 + .5); sr = -1.1; er = -.4 - k * .4; sl = -.9; el = -.3; tilt = .35; look = 0; }
    else if (a.guard) { sl = sr = .25; el = er = -.35; look = Math.sin(T * .35 + a.i * 2) * .55; }
    else if (st === 'talk' || st === 'stand' || act === 'meetstand') { sr = -.6 + Math.sin(T * 5) * .2; er = -.6; look = Math.sin(T * 2) * .1; }
    L.hl.rotation.x = hl; L.hr.rotation.x = hr; L.kl.rotation.x = kl; L.kr.rotation.x = kr; L.sl.rotation.x = sl; L.sr.rotation.x = sr; L.el.rotation.x = el; L.er.rotation.x = er;
    L.body.position.y = bob; L.body.rotation.x = tilt * .3; L.body.scale.set(1, 1 + breathe, 1); L.hd.rotation.y = look; L.hd.rotation.x = tilt * .5;
    a.blink -= .016; const bl = a.blink < 0 ? .12 : 1; if (a.blink < -.12) a.blink = 2 + rnd() * 4; for (const e of L.eyes) e.scale.y = bl;
    a.blob.position.set(a.g.position.x, .018, a.g.position.z); a.blob.visible = a.g.visible && !a.seated;
  }
  function tagUpdate(a, on) {
    const stt = a.recep ? 'Aan de balie' : a.guard ? 'Op post' : a.state === 'work' ? 'Aan het werk' : a.state === 'idle' ? (isDir(a) ? 'Op kantoor' : 'Beschikbaar') : (a.note || 'Onderweg');
    if (a.st.textContent !== '· ' + stt) a.st.textContent = '· ' + stt;
    const cls = 'tag' + (isDir(a) ? ' dir' : '') + (a.state === 'work' ? ' work' : '') + (on ? ' on' : ''); if (a.tag.className !== cls) a.tag.className = cls;
    a.tag.dataset.s = a.state === 'work' ? 'w' : a.state === 'idle' ? 'i' : 'a';
    const t = SHOW ? '' : a.state === 'work' ? a.task : ''; if (a.tt.textContent !== t) a.tt.textContent = t; a.tt.style.display = t ? '' : 'none';
  }
  const status = a => ({ work: 'Aan het werk: ' + a.task, walk: a.note || 'Onderweg', talk: a.note || 'In gesprek', stand: a.note || 'In gesprek', away: a.note || 'Even weg', idle: isDir(a) ? 'Op kantoor' : 'Beschikbaar' })[a.state] + (a.queue.length ? ` · ${a.queue.length} wachtend` : '');
  return { people, all, guards, team, dirs, byId, sim, pose, tagUpdate, status, deliver, brief, startMeeting, endMeeting, get meeting() { return meeting; }, setTasks(t) { TASKS = t || {}; }, openOf };
}
