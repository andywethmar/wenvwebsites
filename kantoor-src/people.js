// People: who sits where, how they walk (a small route network), what they do on a break, and how they move.
import * as THREE from 'three';
import * as TX from './textures.js';
let PB = null, PBt = 0; // the ping-pong ball: made the first time somebody plays
import { buildCharacter } from './character.js';
import { HY } from './mens.js';
import { beker, glas, mobiel, muts, DINGEN } from './inhand.js';
import { makePadel } from './padel.js';
import { COURT, inCourt } from './tuin.js';
import { team as TEAM, dirs as DIRS, staff as STAFF, faces as FACES } from './roster.js';

export function buildPeople({ scene, SHOW, rnd, pick, tagsEl, onSelect, W, base, isWet, hooks = {}, EX, outY = -.275, autoLunch = true, ctx = {}, MM = null, mensen = null }) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const team = TEAM.map(a => ({ ...a })), dirs = DIRS.map(a => ({ ...a })), guards = STAFF.map(a => ({ ...a }));
  const people = [...dirs, ...team], all = [...people, ...guards];
  const isDir = a => !!a.dir, byId = id => all.find(a => a.id === id);
  if (base) for (const d of dirs) d.photo = base + d.id + '.jpg';
  // the floor is one level; the ramp in front of the door goes down to the pavement, a step leads from the plunge deck to the garden and from the terrace to the lawn
  const groundY = (x, z) => x > 14.05 && z < -3 ? (inCourt(x, z, .1) ? COURT.y + .005 : x < 17.05 && z < -20.2 ? .012 : Math.max(outY, (z + 20.2) / .55 * outY)) : x < -14.3 && z > -1.2 ? Math.max(outY, (z + 1.2) / .5 * outY) : z > 9.3 && x > -14 ? Math.max(outY, (z - 9.3) / 1.2 * outY) : 0;
  const PAD = makePadel(scene, ctx);

  /* ---------- build ---------- */
  const blobM = new THREE.MeshBasicMaterial({ map: TX.draw(64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }), blobG = new THREE.PlaneGeometry(1, 1);
  // The people come from a file (mens.js). Until it is in, the poses turn an empty doll; if it does not come, everybody gets the figure built here (character.js).
  const LEDEN = ['body', 'hl', 'kl', 'hr', 'kr', 'sl', 'el', 'sr', 'er', 'hd', 'eyes', 'cup', 'phone'], SPORT = { run: 1, cycle: 1, lift: 1, squat: 1, boxing: 1, padel: 1 }, WET = { swim: 1, tub: 1, sauna: 1, lounge: 1 };
  let mislukt = !MM;
  const pop = () => { const o = {}; for (const k of LEDEN) o[k] = new THREE.Object3D(); return o; };
  const over = (van, naar) => { for (const k in van) for (const c of van[k].children.slice()) if (!LEDEN.includes(c.name)) naar[k].add(c); }; // what somebody holds goes along
  const kleed = a => { const p = WET[a.act] ? 'zwem' : SPORT[a.act] ? 'sport' : ''; if (a.k) a.k.kleed(p); else if (a.meshes) { a.meshes[0].visible = p !== 'zwem'; a.meshes[1].visible = p === 'zwem'; } pakVast(a); }; // other clothes in the gym, on the court and in the wellness
  const zitY = a => -(a.hy * a.sc - (a.zit + (a.k ? .085 : .065))); // so high that the hips rest on the seat
  function trek(a, D) { const B = MM.skelet(D.d), m = MM.bouw(D, B), oud = a.L; a.sc = (a.h || 1) * (a.f ? 1.775 : 1.785) / D.d.top; a.g.scale.setScalar(a.sc); a.g.add(B.body, m.grp); over(oud, B); a.L = B; a.k = m; a.hy = HY; a.hand = D.d.bot.wl[1] - D.d.bot.el[1] - .088; a.tris = m.tris(0); if (a.pd && a.pd.bat) a.pd.bat.position.y = a.hand;
    for (const h of [m.haar, m.kort, m.glazen]) if (h) (ctx.noAO || (ctx.noAO = [])).push(h); if (m.haar) (ctx.haarAO || (ctx.haarAO = [])).push(m.haar); B.cup.add(beker(), glas()); B.phone.add(mobiel()); if (a.xmas) B.hd.add(muts(a.xmas, D.d)); if (a.seated) a.g.position.y = zitY(a); kleed(a); m.lod(1); }
  function oud(a) { const c = buildCharacter(a); a.g.add(c.mesh); over(a.L, c.bones); a.L = c.bones; a.tris = c.tris;
    if (!a.guard || a.recep) { const c2 = buildCharacter({ ...a, wear: 'swim' }); c.mesh.updateMatrixWorld(true); c2.mesh.bind(c.mesh.skeleton, c.mesh.bindMatrix); c2.mesh.visible = false; a.g.add(c2.mesh); a.meshes = [c.mesh, c2.mesh]; } kleed(a); } /* swimwear for the wellness, on the same bones */
  const VAST = { lift: ['halter', 'halter'], pong: [0, 'batje'], sing: [0, 'micro'], boxing: ['handschoen', 'handschoen'], lunch: [0, 'vork'], sitplay: [0, 'console'] };
  function pakVast(a) { for (const o of a.inHand || []) o.parent && o.parent.remove(o); a.inHand = []; if (!a.k) return; (VAST[a.act] || []).forEach((n, i) => { if (!n) return; const o = DINGEN[n](); o.traverse(m => { m.castShadow = !!m.isMesh; }); o.position.set(n === 'console' ? -.155 : 0, a.hand + (n === 'handschoen' ? .004 : 0), .014); a.L[i ? 'er' : 'el'].add(o); a.inHand.push(o); }); }
  function build(a, i) {
    a.i = i; a.done = 0; a.state = 'idle'; a.task = ''; a.note = ''; a.wait = 0; a.queue = []; a.ph = rnd() * 6; a.blink = rnd() * 4; a.sc = a.h || 1; a.breakT = (SHOW ? 12 : 40) + rnd() * (SHOW ? 110 : 260);
    const g = new THREE.Group(); g.scale.setScalar(a.sc); scene.add(g); a.g = g; a.L = pop(); a.hy = .9; a.zit = .47; a.hand = -.305; if (mislukt) oud(a);
    const bl = new THREE.Mesh(blobG, blobM); bl.rotation.x = -Math.PI / 2; bl.scale.set(.7, .7, 1); bl.renderOrder = 2; scene.add(bl); a.blob = bl;
    const t = document.createElement('div'); t.className = 'tag'; t.style.setProperty('--c', a.color);
    t.innerHTML = `<div class="r">${a.photo ? `<img src="${esc(a.photo)}" alt="">` : ''}<i></i><b>${esc(a.name)}</b><span class="ro">${esc(a.role)}</span><span class="st"></span></div><div class="t"></div>`; a.st = t.querySelector('.st'); a.tt = t.querySelector('.t');
    { const im = t.querySelector('img'); if (im) im.addEventListener('error', () => im.remove()); }
    t.onclick = () => { a.tagOpen = !a.tagOpen; onSelect(a); }; /* a tag shows only the name; a tap opens what they are doing */ tagsEl.appendChild(t); a.tag = t;
    a.screenOn = () => a.state === 'work' || ((isDir(a) || a.recep) && a.seated && a.state === 'idle');
    sit(a);
  }
  for (const a of people) a.seat = W.SEATS[a.id];
  for (const g of guards) { if (g.recep) g.seat = W.SEATS[g.id]; else { g.post = { x: EX + (g.id === 'kees' ? -1.55 : 1.55), z: 11.6, r: g.id === 'kees' ? .2 : -.2 }; g.seat = { x: g.post.x, z: g.post.z, r: g.post.r, at: 'out' }; } }
  dirs.forEach((d, i) => build(d, i + 20)); team.forEach((a, i) => build(a, i)); guards.forEach((d, i) => build(d, i + 30));
  const klaar = mislukt ? Promise.resolve(false) : mensen.then(wie => { for (const a of all) if (!a.k && !a.extra) { if (wie[a.id]) trek(a, wie[a.id]); else oud(a); } return true; }).catch(e => { mislukt = true; if (typeof console !== 'undefined') console.warn('[kantoor] mensen', e); for (const a of all) if (!a.k && !a.meshes) oud(a); return false; });
  let reserve = null; // the faces for colleagues hired in the portal: a file of their own, fetched with the first one
  const nieuweling = a => { if (mislukt) return; (reserve || (reserve = MM.laad('mens2'))).then(wie => trek(a, wie[a.gezicht] || wie.g01)).catch(() => oud(a)); };

  // a colleague hired in the portal: gets one of the spare faces and a place at the flex table, and on the first day walks in from the street
  function hire(d, seat, walkIn) { if (byId(d.id)) return byId(d.id); const a = { ...(FACES.find(f => f.id === d.face) || FACES[0]), id: d.id, name: d.name, role: d.role, color: d.color || '#a8814a', extra: 1, seat }; a.gezicht = (FACES.find(f => f.id === d.face) || FACES[0]).id; team.push(a); people.push(a); all.push(a); build(a, 40 + all.length); nieuweling(a);
    if (walkIn) { a.g.position.set(N.out[0], groundY(...N.out), N.out[1]); a.note = 'Eerste werkdag'; walk(a, [...route('out', seat.at).map(pt), { x: seat.x, z: seat.z }], () => sit(a)); a.note = 'Eerste werkdag'; } return a; }

  /* ---------- routes ---------- */
  const N = W.NAV.N, adj = {}; for (const [a, b] of W.NAV.E) { const d = Math.hypot(N[a][0] - N[b][0], N[a][1] - N[b][1]); (adj[a] || (adj[a] = [])).push([b, d]); (adj[b] || (adj[b] = [])).push([a, d]); }
  function route(from, to) { if (from === to) return [from]; const dist = { [from]: 0 }, prev = {}, done = new Set(), q = [from];
    while (q.length) { q.sort((a, b) => dist[a] - dist[b]); const u = q.shift(); if (u === to) break; if (done.has(u)) continue; done.add(u); for (const [v, d] of adj[u] || []) { const nd = dist[u] + d; if (dist[v] === undefined || nd < dist[v]) { dist[v] = nd; prev[v] = u; q.push(v); } } }
    const out = [to]; let c = to; while (c !== from) { c = prev[c]; if (!c) return [from, to]; out.unshift(c); } return out; }
  const pt = n => ({ x: N[n][0], z: N[n][1] });
  const pathTo = (a, spot) => [...route(a.seat.at, spot.at).map(pt), ...(spot.pre || []).map(([x, z]) => ({ x, z })), { x: spot.x, z: spot.z }];
  const backOf = (a, path) => path.slice(0, -1).reverse().concat([{ x: a.seat.x, z: a.seat.z }]);

  /* ---------- movement ---------- */
  function seatAt(a, x, z, r, top = .47) { a.seated = true; a.zit = top; a.g.position.set(x, zitY(a), z); a.g.rotation.y = r; }
  function sit(a) { a.state = 'idle'; a.task = ''; a.note = ''; a.act = ''; a.carry = 0; a.turnTo = null; if (a.post) { a.seated = false; a.g.position.set(a.post.x, groundY(a.post.x, a.post.z), a.post.z); a.g.rotation.y = a.post.r; } else seatAt(a, a.seat.x, a.seat.z, a.seat.r, a.seat.top || (isDir(a) ? .48 : .47)); if (a.queue.length) a.queue.shift()(); }
  function walk(a, path, cb) { a.state = 'walk'; a.seated = false; a.turnTo = null; a.g.position.y = groundY(a.g.position.x, a.g.position.z); a.path = path.map(p => ({ ...p })); a.cb = cb; }
  const face = (a, b) => { a.g.rotation.y = Math.atan2(b.g.position.x - a.g.position.x, b.g.position.z - a.g.position.z); };
  // a director walks to someone's desk; the colleague turns the chair towards them
  function errand(d, A, wait, note, onAt) { const tp = A.seat.talk || { x: A.seat.x + .75, z: A.seat.z }, spot = { x: tp.x, z: tp.z, at: A.seat.at };
    const go = () => { d.note = note; const path = pathTo(d, spot); walk(d, path, () => { d.state = 'talk'; face(d, A); if (A.seated && (A.state === 'idle' || A.state === 'work')) A.turnTo = d; onAt && onAt(); d.wait = wait;
      d.after = () => { if (A.turnTo === d) A.turnTo = null; d.note = 'Terug naar kantoor'; walk(d, backOf(d, path), () => sit(d)); }; }); }; d.state === 'idle' ? go() : d.queue.push(go); }
  let dirTurn = 0;
  function pickDir() { const free = dirs.filter(d => d.state === 'idle' && !d.queue.length); const d = free.length === 1 ? free[0] : dirs[dirTurn % 2]; dirTurn = dirs.indexOf(d) + 1; return d; }

  /* ---------- breaks and gatherings ---------- */
  const SP = W.SPOTS, SEATED = { meet: .47, sitplay: .48, sofa: .48, lunch: .455, drinksit: .48, interview: .46, tub: .22, sauna: .53, lounge: .4, kijk: .175 };
  const LABEL = { coffee: 'Koffie halen', hide: 'Toilet', play: 'Gamepauze', pong: 'Potje pingpong', sitplay: 'Gamepauze', meet: 'In overleg', meetstand: 'In overleg', pool: 'Potje pool', sofa: 'Even pauze', outside: 'Even naar buiten', water: 'Water halen', print: 'Even printen', bar: 'Drankje aan de bar', lunch: 'Lunchen met het team', rack: 'Servers nalopen', run: 'Hardlopen op de loopband', cycle: 'Spinning in de gym', lift: 'Krachttraining', squat: 'Squats op het kunstgras', boxing: 'Boksen in de gym', smoothie: 'Smoothie aan de gymbar', sing: 'Karaoke!', dance: 'Meezingen', drinksit: 'Borrel', interview: 'Interview in de studio', film: 'Camera bij de opname', swim: 'Baantjes zwemmen', tub: 'In de jacuzzi', sauna: 'Even in de sauna', lounge: 'Relaxen in de wellness', padel: 'Potje padel', kijk: 'Kijken bij padel', putt: 'Even putten' };
  function outing(a, spot, dur) { spot.busy = a; const path = pathTo(a, spot); a.note = spot.note || LABEL[spot.act]; a.away = { spot, path };
    walk(a, path, () => { a.state = 'away'; a.act = spot.act; a.g.rotation.y = spot.r; a.awayT = dur;
      if (spot.act.startsWith('meet') && !meeting) { comeBack(a); return; } if (spot.act === 'lunch' && !lunch) { comeBack(a); return; } if (spot.borrel && !borrel) { comeBack(a); return; }
      if (SEATED[spot.act]) seatAt(a, spot.x, spot.z, spot.r, spot.head ? .48 : SEATED[spot.act]);
      if (spot.prop) spot.prop.visible = true; if (spot.y) a.g.position.y = spot.y;
      if (spot.act === 'hide') { a.g.position.z = spot.hz; a.g.visible = false; }
      if (spot.act === 'padel') { PAD.erbij(a, SP.padel.indexOf(spot)); a.alleen = 0; }
      kleed(a); }); }
  function comeBack(a) { if (!a.away) return; const pm = a.pongMate; if (pm) { a.pongMate = null; if (pm.pongMate === a) { pm.pongMate = null; comeBack(pm); } } const { spot, path } = a.away, maats = a.pd ? PAD.list.filter(b => b !== a) : []; if (a.pd) PAD.eraf(a); spot.busy = null; if (spot.prop) spot.prop.visible = false; a.g.visible = true; if (spot.act !== 'padel') a.g.position.set(spot.x, 0, spot.z); a.carry = a.act === 'coffee' || a.act === 'water'; a.act = ''; kleed(a); a.away = null; a.note = 'Terug naar de plek'; walk(a, backOf(a, path), () => sit(a)); for (const b of maats) if (b.pd) comeBack(b); } // a game of padel ends for everybody at once
  const free = l => l.filter(s => !s.busy);
  // padel: two or four colleagues; whoever is asked walks along
  const kanMee = b => (!b.guard || b.recep) && b.id !== 'eva' && (b.state === 'idle' || b.state === 'work') && !b.queue.length && !(openOf(b).length && !isDir(b) && !SHOW);
  function startPadel(a, dur) { if (!SP.padel || SP.padel.some(s => s.busy) || (isWet && isWet())) return false; const rest = all.filter(b => b !== a && kanMee(b)); if (!rest.length) return false; const wie = [a]; let want = rest.length > 5 && rnd() < .45 ? 3 : 1; while (want-- > 0 && rest.length) wie.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]); if (wie.length === 3) wie.pop();
    wie.forEach((b, i) => outing(b, SP.padel[i], dur || 90 + rnd() * 60)); return true; }
  // at the start somebody can already be somewhere, without the walk
  function alvast(a, spot, dur) { if (!a || !spot || spot.busy) return; outing(a, spot, dur); const cb = a.cb; a.path = []; a.g.position.set(spot.x, groundY(spot.x, spot.z), spot.z); a.state = 'stand'; cb(); }
  function takeBreak(a) { if (borrel || rec) return; const r = rnd(), busy = !isDir(a) && !a.guard && openOf(a).length && !SHOW; let kd;
    if (a.id === 'bob' && r < .55) kd = 'rack'; else if (a.recep) kd = r < .65 ? 'coffee' : 'toilet'; else if (r < .3) kd = 'coffee'; else if (r < .44) kd = 'toilet'; else if (r < .52) kd = 'water'; else if (r < .58 && !isDir(a)) kd = 'print';
    else kd = busy ? 'coffee' : pick(['game', 'pool', 'sofa', 'outside', 'bar', 'gym', 'gym', 'pool', 'outside', 'gym', 'wellness', 'wellness', 'padel', 'padel', 'padel', 'putt']);
    if ((kd === 'outside' || kd === 'putt') && isWet && isWet()) kd = 'sofa'; if (kd === 'putt' && !SP.putt) kd = 'outside';
    if (kd === 'padel') { if (startPadel(a)) return; kd = PAD.bezig && free(SP.tribune).length ? 'tribune' : 'coffee'; } // the court is taken: have a look from the stand
    const f = free(SP[kd]); if (!f.length) return; let sp = pick(f);
    if (sp.act === 'pong') { // ping-pong takes two: bring a free colleague to the other end, or play something else
      const other = SP.game.find(s => s.act === 'pong' && s !== sp && !s.busy), mate = other && all.find(b => b !== a && (!b.guard || b.recep) && (b.state === 'idle' || b.state === 'work') && !b.queue.length && !(openOf(b).length && !isDir(b) && !SHOW));
      if (other && mate) { const d = 30 + rnd() * 40; a.pongMate = mate; mate.pongMate = a; outing(a, sp, d); outing(mate, other, d); return; }
      const g2 = f.filter(s => s.act !== 'pong'); if (!g2.length) return; sp = g2[0]; }
    outing(a, sp, kd === 'rack' ? 18 + rnd() * 16 : kd === 'coffee' ? 14 + rnd() * 10 : kd === 'toilet' ? 12 + rnd() * 8 : kd === 'water' ? 6 + rnd() * 5 : kd === 'print' ? 8 + rnd() * 6 : kd === 'sofa' ? 25 + rnd() * 20 : 30 + rnd() * 40); }
  let meeting = null, lunch = null, borrel = null, rec = null;
  // everyone who is asked comes over; whoever is busy elsewhere finishes that first
  function join(a, list, kind) { if (kind === 'meet' ? !meeting : kind === 'borrel' ? !borrel : !lunch) return;
    if (a.state === 'idle' || a.state === 'work') { let f = free(list); if (kind === 'meet') { const head = meeting.big && isDir(a) && f.find(s => s.head); f = head ? [head] : f.filter(s => !s.head); } if (f.length) outing(a, f[0], Infinity); }
    else if (a.state === 'away' && a.awayT !== Infinity) { comeBack(a); a.queue.push(() => join(a, list, kind)); } else a.queue.push(() => join(a, list, kind)); }
  function startMeeting(ids, topic) { ids = (ids || []).filter(id => { const a = byId(id); return a && (!a.guard || a.recep); }); if (meeting || lunch || !ids.length) return false;
    meeting = { ids: ids.slice(), topic: topic || '', t0: Date.now(), big: ids.length > 7 }; [...ids].sort((x, y) => (byId(y).dir ? 1 : 0) - (byId(x).dir ? 1 : 0)).forEach(id => join(byId(id), SP.meet, 'meet')); hooks.onMeeting && hooks.onMeeting(meeting); return true; }
  function endMeeting() { if (!meeting) return; meeting = null; for (const a of all) if (a.state === 'away' && a.act && a.act.startsWith('meet')) comeBack(a); hooks.onMeeting && hooks.onMeeting(null); }
  function startLunch(auto) { if (lunch) return; if (meeting) endMeeting(); lunch = { auto: !!auto }; for (const a of [...people, ...guards.filter(g => g.recep)]) join(a, SP.lunch, 'lunch'); hooks.onLunch && hooks.onLunch(true); }
  function endLunch() { if (!lunch) return; lunch = null; for (const a of all) if (a.state === 'away' && a.act === 'lunch') comeBack(a); hooks.onLunch && hooks.onLunch(false); }
  // a borrel: the karaoke goes on, drinks at the bar; Thursday and Friday afternoon on their own, from the portal whenever you like
  function startBorrel(auto) { if (borrel || lunch) return false; if (meeting) endMeeting(); borrel = { auto: !!auto }; SP.borrel.forEach(s => { s.borrel = 1; }); for (const a of [...people, ...guards.filter(g => g.recep)]) join(a, SP.borrel, 'borrel'); hooks.onBorrel && hooks.onBorrel(true); return true; }
  function endBorrel() { if (!borrel) return; borrel = null; for (const a of all) if (a.state === 'away' && a.away && a.away.spot.borrel) comeBack(a); hooks.onBorrel && hooks.onBorrel(false); }
  // an interview in the studio: a director asks, a colleague answers, someone films; ON AIR is lit while they record
  function record(dur) { if (rec || meeting || lunch || borrel) return false; const ok = a => a && a.state !== 'walk' && (a.state === 'idle' || a.state === 'work') && !a.queue.length;
    const d = dirs.filter(ok), g = team.filter(ok); if (!d.length || g.length < 2) return false; const D = d[Math.floor(rnd() * d.length)], G = g.splice(Math.floor(rnd() * g.length), 1)[0], C = g[Math.floor(rnd() * g.length)];
    dur = dur || (SHOW ? 75 : 240 + rnd() * 240); rec = { t: dur + 20 }; [D, G, C].forEach((a, i) => outing(a, SP.studio[i], dur)); return true; }
  let recT = SHOW ? 120 : 900; // no rnd() here: a call at build time would shift everything people draw after it
  // Mo walks a round through the building now and then
  const mo = byId('mo'); let patrolT = (SHOW ? 50 : 120) + rnd() * 60;
  function patrol() { if (!mo || mo.state !== 'idle') return; mo.note = 'Ronde door het pand'; walk(mo, [pt('out'), ...W.PATROL.map(pt), { x: mo.post.x, z: mo.post.z }], () => sit(mo)); }
  // lunch is at 12.30 in Vinkeveen, wherever the visitor is
  const nlFmt = (() => { try { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }); } catch (e) { return null; } })();
  function lunchTime() { const d = new Date(); let h = d.getHours(), m = d.getMinutes(), wd = d.getDay() > 0 && d.getDay() < 6;
    if (nlFmt) try { const p = Object.fromEntries(nlFmt.formatToParts(d).map(x => [x.type, x.value])); h = +p.hour % 24; m = +p.minute; wd = !/Sat|Sun/.test(p.weekday); } catch (e) { }
    const t = h * 60 + m; return wd && t >= 750 && t < 780; }
  function borrelTime() { const d = new Date(); let h = d.getHours(), m = d.getMinutes(), w = d.getDay();
    if (nlFmt) try { const p = Object.fromEntries(nlFmt.formatToParts(d).map(x => [x.type, x.value])); h = +p.hour % 24; m = +p.minute; w = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday); } catch (e) { }
    const t = h * 60 + m; return (w === 4 || w === 5) && t >= 990 && t < 1110; }

  /* ---------- tasks: set from outside (portal); the website shows generic work ---------- */
  let TASKS = {};
  const openOf = a => SHOW ? (isDir(a) || a.guard ? [] : [{ txt: '' }]) : (TASKS[a.id] || []);
  function deliver(agentId, text, onArrive) { const A = byId(agentId), d = pickDir(); errand(d, A, 1.8, `Taak voor ${A.name}`, () => { d.done++; onArrive && onArrive(d); }); return d; }
  function brief(agentId, onArrive) { const A = byId(agentId), d = pickDir(); errand(d, A, 3, `Overleg met ${A.name}`, () => { onArrive && onArrive(d); }); return d; }
  const showT = { dir: 22, meet: 60, n: 0, bor: 240, pad: 120 }; let clockT = 0;
  function showcaseTick(dt) { showT.dir -= dt; showT.meet -= dt; showT.bor -= dt; if (!PAD.list.length) showT.pad -= dt;
    if (showT.pad <= 0) { showT.pad = 25 + rnd() * 30; const vrij = team.filter(kanMee); if (vrij.length > 3 && !lunch && !borrel && !rec) startPadel(vrij[Math.floor(rnd() * vrij.length)]); } // on the website the court is seldom empty
    if (showT.bor <= 0) { if (borrel) { endBorrel(); showT.bor = 300 + rnd() * 160; } else if (!meeting && !lunch && !rec) { startBorrel(); showT.bor = 85; } else showT.bor = 20; }
    if (showT.dir <= 0) { showT.dir = 45 + rnd() * 60; const a = pick(team); if ((a.state === 'work' || a.state === 'idle') && !meeting && !lunch) { const d = pickDir(); errand(d, a, 2.5, `Overleg met ${a.name}`); } }
    if (showT.meet <= 0 && !lunch && !borrel) { if (meeting) { endMeeting(); showT.meet = 150 + rnd() * 120; } else { const allHands = showT.n++ % 3 === 2, ids = allHands ? people.map(a => a.id) : [...team].sort(() => rnd() - .5).slice(0, 3 + Math.floor(rnd() * 3)).map(a => a.id).concat([pick(dirs).id]); startMeeting(ids, allHands ? 'Weekstart' : pick(['Planning', 'Nieuwe websites', 'Design review', 'Livegang'])); showT.meet = (allHands ? 70 : 50) + rnd() * 30; } } }

  function sim(dt, T) {
    if (autoLunch) { clockT -= dt; if (clockT <= 0) { clockT = 5; const want = lunchTime(); if (want && !lunch) startLunch(true); else if (!want && lunch && lunch.auto) endLunch(); const wb = borrelTime(); if (wb && !borrel && !lunch) startBorrel(true); else if (!wb && borrel && borrel.auto) endBorrel(); } }
    if (rec) { rec.t -= dt; if (rec.t <= 0) rec = null; } else if (!SHOW || showT.n > 0) { recT -= dt; if (recT <= 0) { recT = SHOW ? 200 + rnd() * 120 : 1500 + rnd() * 1500; record(); } }
    patrolT -= dt; if (patrolT <= 0) { patrolT = (SHOW ? 170 : 300) + rnd() * 120; patrol(); }
    for (const a of all) {
      if (a.state === 'talk') { a.wait -= dt; if (a.wait <= 0) { a.state = 'stand'; a.after(); } }
      if (a.state === 'away' && a.awayT !== Infinity) { a.awayT -= dt; if (a.awayT <= 0) comeBack(a); }
      if (a.state === 'walk') { const g = a.g.position; let step = 1.45 * dt;
        while (step > 0 && a.path.length) { const p = a.path[0], dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz);
          if (d > .001) { const ty = Math.atan2(dx, dz); let dy = ty - a.g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); a.g.rotation.y += dy * Math.min(1, dt * 10); }
          if (d <= step) { g.x = p.x; g.z = p.z; step -= d; a.path.shift(); } else { g.x += dx / d * step; g.z += dz / d * step; step = 0; } }
        g.y = groundY(g.x, g.z); a.ph += dt * 7.4; if (!a.path.length) { a.state = 'stand'; a.cb && a.cb(); } }
      if ((!a.guard || a.recep) && (a.state === 'idle' || a.state === 'work') && !a.queue.length && !meeting && !lunch && !borrel) { a.breakT -= dt; if (a.breakT <= 0) { a.breakT = (SHOW ? 80 : 180) + rnd() * (SHOW ? 190 : 360); takeBreak(a); } }
      // at the own desk: swivel towards a visitor, and back to the screen afterwards
      if (a.seated && !a.post && (a.state === 'idle' || a.state === 'work')) { let want = a.seat.r; if (a.turnTo) { let d = Math.atan2(a.turnTo.g.position.x - a.g.position.x, a.turnTo.g.position.z - a.g.position.z) - a.seat.r; d = Math.atan2(Math.sin(d), Math.cos(d)); want = a.seat.r + Math.max(-1.5, Math.min(1.5, d)); }
        let dy = want - a.g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); a.g.rotation.y += dy * Math.min(1, dt * 5); }
    }
    for (const a of team) if (a.state === 'idle' || a.state === 'work') { const o = openOf(a); if (o.length) { a.state = 'work'; a.task = o[0].txt + (o.length > 1 ? ` (+${o.length - 1})` : ''); } else { a.state = 'idle'; a.task = ''; } }
    if (SHOW) showcaseTick(dt);
    for (const s of SP.pool) if (s.prop && s.prop.visible) s.prop.children[0].position.z = Math.sin(T * 1.3 + s.x) * .07;
    if (SP.poolBalls) { // a shot every few seconds while someone is at the table: the white rolls, the red drops into the corner pocket
      const { cb, ob } = SP.poolBalls, on = SP.pool.some(s => s.prop && s.prop.visible), u = on ? (T % 7) / 7 : 0, e = t => t < 0 ? 0 : t > 1 ? 1 : 1 - (1 - t) * (1 - t), k = e((u - .12) / .1), m = e((u - .215) / .22), back = e((u - .86) / .12);
      cb.position.x = -10.65 + (k - back) * .84 + (m - back) * .12; cb.position.z = -6.55 - (k - back) * .16 + (m - back) * .1;
      ob.position.x = -9.75 + m * 1.0; ob.position.z = -6.72 - m * .46; ob.visible = !(u > .44 && u < .86); ob.position.y = .863 - (m > .98 ? .05 : 0); }
    if (PAD.list.length) { PAD.step(dt); const nat = isWet && isWet(); for (const a of PAD.list.slice()) { if (!a.pd) continue; const samen = PAD.list.length > 1 || all.some(b => b !== a && b.away && b.away.spot.act === 'padel'); a.alleen = samen ? 0 : (a.alleen || 0) + dt; if (nat || a.alleen > 4) comeBack(a); } }
    if (SP.putt) for (const s of SP.putt) if (s.prop.visible) { const u = (T + s.ver * 3) % 7.5, e = (a, b) => { const t = Math.max(0, Math.min(1, (u - a) / (b - a))); return t * t * (3 - 2 * t); }; s.zw = e(1.3, 2.1) * .36 - e(2.1, 2.42) * .72 + e(2.8, 3.6) * .36; s.club.rotation.x = s.zw; const r = u < 2.27 ? 0 : 1 - Math.pow(1 - Math.min(1, (u - 2.27) / 1.9), 2.2), mis = Math.floor((T + s.ver * 3) / 7.5) % 4 === 3; s.rol = r; s.bal.position.z = .05 + (s.ver - .05) * r * (mis ? 1.13 : 1); s.bal.position.x = mis ? r * .09 : 0; s.bal.visible = mis ? u < 6.6 : u < 4.2 || u > 6.4; if (!mis && u > 6.4) s.bal.position.set(0, .027, .05); } // putting: draw back, tap, and the ball rolls into the cup, three times out of four
    for (const a of all) pose(a, T, dt);
    for (const s of SP.pool) { const a = s.busy; if (!s.prop || !s.prop.visible || !a || !a.k || a.act !== 'pool') continue; // the cue runs through both hands: over the front one, held by the back one
      const q = s.prop.children[0]; a.g.updateMatrixWorld(true); s.prop.updateMatrixWorld(true); const H = [a.L.er, a.L.el].map((b, i) => s.prop.worldToLocal(b.localToWorld(new THREE.Vector3(0, a.hand + .01, i ? .03 : .012)))), van = new THREE.Vector3(-.22, .02, 1.4).normalize(), naar = H[1].clone().sub(H[0]).normalize();
      q.quaternion.setFromUnitVectors(van, naar); q.position.copy(H[0]).sub(new THREE.Vector3(.12, .98, -.1).addScaledVector(van, .22).applyQuaternion(q.quaternion)); } // it is held 22 cm from its end
  }
  // how far each hand is closed (their right, their left): round a handle, a bat, a cue
  const teug = s => { const t = Math.max(0, Math.min(1, (s - .45) / .45)); return t * t * (3 - 2 * t); }; // now and then a sip, in between the glass stays down
  const GREEP = { padel: [1, .4], putt: [1, 1], pool: [.75, .95], run: [.7, .7], cycle: [.95, .95], lift: [1, 1], boxing: [1, 1], squat: [.1, .1], sing: [.35, 1], film: [.8, .8], sitplay: [.7, .7], play: [.6, .9], pong: [.4, 1], lunch: [.35, .8], rack: [.6, .15], print: [.15, .15], swim: [0, 0], tub: [.2, .2], sauna: [.35, .35], interview: [.3, .3], kijk: [.1, .1], sofa: [.3, .3] }, NAAR = { sitplay: [.62, .62], lunch: [.25, .3], meet: [.3, .3], interview: [.25, .25], film: [.3, .3], run: [.3, .3], boxing: [.35, .35], play: [.25, .25], padel: [0, 0], putt: [0, 0], pool: [0, 0], cycle: [0, 0], squat: [0, 0], lift: [0, 0], swim: [0, 0], tub: [0, 0], sofa: [.3, .2], kijk: [.35, .35], sauna: [.25, .25], sing: [.3, .45], rack: [.3, .1], print: [.2, .2] }, GLAS = { bar: 1, drinksit: 1, dance: 1, smoothie: 1, water: 1 };
  function pose(a, T, dt = .016) {
    const L = a.L, st = a.state, act = a.act || ''; let hl = 0, kl = 0, hr = 0, kr = 0, sl = -.04, el = -.1, sr = -.04, er = -.1, slz = -.06, srz = .06, bob = 0, lean = 0, look = Math.sin(T * .4 + a.i * 1.7) * .14, nod = 0, cup = 0, slok = 0, phone = 0, typen = false, naar = null; // naar: how far the arms turn inwards (their right, their left)
    const breathe = Math.sin(T * 1.6 + a.i) * .005; if (PB && T - PBt > .4) PB.visible = false;
    if (st === 'walk') { const s = Math.sin(a.ph); hl = s * .5; hr = -s * .5; kl = Math.max(0, -s) * .8; kr = Math.max(0, s) * .8; sl = -s * .4; sr = s * .4; el = er = -.3; bob = Math.abs(Math.cos(a.ph)) * .03; look = 0; lean = .04; if (a.carry) { sr = -.34; er = -1.22; cup = 1; } }
    else if (a.seated) { hl = hr = -1.5; kl = kr = 1.5;
      const typing = typen = st === 'work' || (st === 'idle' && !act && (a.recep || isDir(a)) && Math.sin(T * .11 + a.i * 2.3) > -.35);
      if (a.turnTo) { sl = -.3; el = -.75; sr = -.45 + Math.sin(T * 4) * .08; er = -1.0; look = 0; nod = Math.sin(T * 2.2) * .06; }
      else if (typing) { const m = Math.floor(T / 6 + a.i * .37) % 5; lean = .07; nod = .1; sl = sr = -.52; el = -1.02 + Math.sin(T * 17 + a.i) * .05; er = -1.02 + Math.sin(T * 17 + a.i + 1.7) * .05; look = Math.sin(T * .3 + a.i) * .08;
        if (a.seat.top > .55) el = er = -.72; // on the high chair the keyboard is further down
        if (m === 3) { srz = .3; sr = -.45; er = -.95 + Math.sin(T * 2) * .03; look = .1; } if (m === 4 && a.i % 3 === 0) { sl = -.25; el = -2.2; slz = .12; nod = .05; lean = 0; } }
      else if (act === 'lounge') { hl = hr = -1.45; kl = kr = .06; lean = -.6; sl = -.95; el = -1.3; sr = -.15; er = -.35; phone = 1; nod = .3; look = 0; }
      else if (act === 'kijk') { const b = PAD.bezig && PAD.ball, d = b ? Math.atan2(b.position.x - a.g.position.x, b.position.z - a.g.position.z) - a.g.rotation.y : 0, klap = PAD.fase === 'dood'; hl = hr = -1.42; kl = kr = 1.42; lean = .2; look = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(d), Math.cos(d)) * .9)); sl = sr = klap ? -.95 : -.62; el = er = klap ? -1.35 : -1.0; const q = klap ? Math.abs(Math.sin(T * 10 + a.i)) * .3 : .12; slz = .38 - q; srz = -.38 + q; }
      else if (act === 'tub') { sl = sr = -.25; slz = -1.05; srz = 1.05; el = er = -.25; lean = -.25; look = Math.sin(T * .3 + a.i) * .5; nod = -.05; }
      else if (act === 'sauna') { sl = sr = -.4; el = er = -.55; lean = .18; nod = .22 + Math.sin(T * .4 + a.i) * .05; look = Math.sin(T * .2 + a.i) * .2; }
      else if (act === 'drinksit') { const e = slok = teug(Math.sin(T * .7 + a.i * 1.3)); sl = -.4; el = -.7; sr = -.32 - e * .46; er = -1.22 - e * .86; cup = 1; nod = .05; look = Math.sin(T * .5 + a.i) * .3; lean = -.04; }
      else if (act === 'interview') { const talk = Math.sin(T * .35 + (a.away && a.away.spot.lk > 0 ? 0 : Math.PI)) > 0, g = Math.sin(T * 3.1 + a.i); look = a.away ? a.away.spot.lk : 0; lean = .05; sl = -.45; el = -.8; sr = -.45; er = -.85;
        if (talk) { sr = -.75 + g * .12; er = -1.25 + g * .2; srz = .2; nod = Math.sin(T * 2.3) * .05; } else { nod = .08 + Math.max(0, Math.sin(T * 1.4 + a.i)) * .1; } }
      else if (act === 'meet') { sl = sr = -.4; el = er = -.75; look = Math.sin(T * .7 + a.i) * .4; lean = .04; if (Math.sin(T * .5 + a.i * 2.1) > .8) { sr = -.7; er = -1.3 + Math.sin(T * 6) * .15; } }
      else if (act === 'sitplay') { sl = sr = -.5; el = -1.15 + Math.sin(T * 9) * .08; er = -1.15 + Math.cos(T * 11) * .08; look = 0; lean = .1; }
      else if (act === 'sofa') { sl = -.9; el = -1.35; sr = -.1; er = -.4; look = 0; nod = .3; phone = 1; lean = -.12; }
      else if (act === 'lunch') { const e = Math.max(0, Math.sin(T * 1.1 + a.i * 1.9)); sl = -.45; el = -.8; sr = -.5 - e * .35; er = -.9 - e * 1.1; nod = .12 + e * .1; look = Math.sin(T * .6 + a.i) * .35 * (1 - e); lean = .08; }
      else { sl = sr = -.25; el = er = -.7; lean = -.05; } }
    else if (st === 'away' && (act === 'coffee' || act === 'water' || act === 'bar' || act === 'smoothie')) { const e = slok = teug(Math.sin(T * .8 + a.i)); sr = -.32 - e * .46; er = -1.22 - e * .86; cup = 1; if (act === 'bar') { sl = -.5; el = -.9; lean = .06; } }
    else if (st === 'away' && act === 'play') { sr = -.9 + Math.sin(T * 7 + a.i) * .3; er = -.55; sl = -.65; el = -.6; look = 0; nod = .1; }
    else if (st === 'away' && act === 'pong' && (!a.pongMate || a.pongMate.state === 'away')) { // a rally: both players follow the same ball, step sideways with it, bend the knees and swing when it comes to their end
      const sp = a.away && a.away.spot, west = !sp || sp.x < -2.4, c = Math.cos(T * 3.4) * (west ? 1 : -1), hit = Math.max(0, c) ** 2, bz = Math.sin(T * 1.27) * .4 + Math.sin(T * .53) * .18;
      sr = -.5 - hit * 1.0; er = -1.0 + hit * .55; srz = .3 - c * .4; sl = -.3; el = -.75; slz = -.22; hl = -.32 - hit * .1; hr = -.2; kl = .5 + hit * .15; kr = .38; lean = .14 + hit * .08; look = bz * .5 * (west ? -1 : 1); nod = .08; bob = -.035 + Math.abs(Math.sin(T * 3.4)) * .03;
      if (sp) a.g.position.z = sp.z + bz * .75;
      if (!PB && a.g.parent) { PB = new THREE.Mesh(new THREE.SphereGeometry(.021, 10, 8), new THREE.MeshStandardMaterial({ color: '#ff8a1f', emissive: '#ff6a00', emissiveIntensity: .7, roughness: .4 })); a.g.parent.add(PB); }
      if (PB) { PB.visible = true; PBt = T; PB.position.set(-2.4 - Math.cos(T * 3.4) * 1.32, .8 + Math.abs(Math.sin(T * 3.4)) * .26, -13.7 + bz * .8); } }
    else if (st === 'away' && act === 'padel' && a.pd) { const o = PAD.pose(a, T); ({ sl, slz, el, sr, srz, er, hl, hr, kl, kr, lean, bob, look, nod } = o); }
    else if (st === 'away' && act === 'putt') { const s = a.away.spot, z = s.zw || 0; lean = .5; bob = -.045; hl = hr = -.2; kl = kr = .36; sl = sr = -.66; slz = .27 + z * .42; srz = -.27 + z * .42; el = er = -.14; nod = .32 - (s.rol || 0) * .3; look = -(s.rol || 0) * .75; }
    else if (st === 'away' && act === 'pool') { const q = Math.sin(T * 1.3 + a.g.position.x); lean = .72; bob = -.07; hl = hr = -.4; kl = kr = .8; sl = -2.05; el = -.15; slz = .25; sr = .85; er = -2.0 + q * .22; srz = -.2; look = 0; nod = -.55; }
    else if (st === 'away' && act === 'rack') { sl = -.7; el = -1.25; phone = 1; sr = -1.15 + Math.sin(T * 1.7) * .12; er = -.45; nod = .12 + Math.sin(T * .6) * .1; look = Math.sin(T * .5) * .2; }
    else if (st === 'away' && act === 'print') { sl = sr = -.6; el = er = -.8 + Math.sin(T * 2) * .1; nod = .25; look = 0; }
    else if (st === 'away' && act === 'outside') { const e = slok = teug(Math.sin(T * .45 + a.i * 3)); sr = -.32 - e * .46; er = -1.22 - e * .86; if (a.k) cup = 1; sl = -.05; el = -.2; look = Math.sin(T * .25 + a.i) * .5; }
    else if (st === 'away' && act === 'run') { const s = Math.sin(T * 9.5 + a.i); hl = s * .75; hr = -s * .75; kl = Math.max(0, -s) * 1.2 + .1; kr = Math.max(0, s) * 1.2 + .1; sl = -s * .7; sr = s * .7; el = er = -1.35; bob = Math.abs(Math.cos(T * 9.5 + a.i)) * .045; lean = .1; look = 0; }
    else if (st === 'away' && act === 'cycle') { const s = Math.sin(T * 6 + a.i); hl = -.8 + s * .42; kl = 1.25 - s * .42; hr = -.8 - s * .42; kr = 1.25 + s * .42; lean = .5; sl = sr = -1.15; el = er = -.35; nod = -.35; look = 0; }
    else if (st === 'away' && act === 'lift') { const s = Math.sin(T * 2.4 + a.i); sl = sr = -.12; el = -1.25 - s; er = -1.25 + s; slz = -.12; srz = .12; look = 0; nod = .05; }
    else if (st === 'away' && act === 'squat') { const q = (1 - Math.cos(T * 1.9 + a.i)) / 2; hl = hr = -1.25 * q; kl = kr = 1.75 * q; bob = -.36 * q; lean = .3 * q; sl = sr = -1.35; el = er = -.15; look = 0; }
    else if (st === 'away' && act === 'boxing') { const s = Math.sin(T * 7 + a.i), p = Math.max(0, s), q = Math.max(0, -s); sr = -1.25 - p * .45; er = -1.9 + p * 1.7; sl = -1.25 - q * .45; el = -1.9 + q * 1.7; hl = .2; hr = -.2; kl = kr = .15; bob = Math.abs(s) * .02 - .02; lean = .1; look = 0; }
    else if (st === 'away' && act === 'swim') { const s = Math.sin(T * 2.2 + a.i), p = Math.max(0, s); sl = sr = -1.35; slz = -.25 - p * .7; srz = .25 + p * .7; el = er = -.35 - (1 - p) * .6; lean = .2; bob = Math.sin(T * 2.2 + a.i + 1) * .025; nod = -.25; look = 0; kl = kr = .3; hl = hr = -.2; }
    else if (st === 'away' && act === 'sing') { const b = Math.sin(T * 2.2 + a.i); sr = -.85; er = -.5; srz = .1; sl = -.5 + b * .35; el = -1.1 + b * .35; slz = -.25; look = Math.sin(T * .9) * .12; nod = -.12 + Math.sin(T * 3.4) * .06; lean = Math.sin(T * 1.6) * .03; bob = Math.abs(Math.sin(T * 2.2)) * .015; }
    else if (st === 'away' && act === 'dance') { const b = Math.sin(T * 3.2 + a.i); bob = Math.abs(b) * .025; kl = kr = .1 + Math.abs(b) * .12; hl = hr = -.05 - Math.abs(b) * .1; sr = -.34; er = -1.2 + b * .1; cup = 1; sl = -.9 + b * .5; el = -1.3; slz = -.3; look = .35 + Math.sin(T * .6) * .15; nod = -.05 + b * .05; }
    else if (st === 'away' && act === 'film') { sl = sr = -.95; el = er = -.55; slz = .15; srz = -.15; lean = .1; nod = .18; look = 0; }
    else if (a.guard && !a.recep && st === 'idle') { sl = sr = .22; el = er = -.3; slz = .1; srz = -.1; look = Math.sin(T * .35 + a.i * 2) * .6; }
    else if (st === 'talk' || st === 'stand' || act === 'meetstand') { sr = -.6 + Math.sin(T * 5) * .18; er = -.7; sl = -.1; el = -.3; look = Math.sin(T * 2) * .1; }
    let ly = 0, ry = 0; const nw = a.k, hy = a.hy; if (nw) { const los = v => Math.max(0, 1 - Math.abs(v) * 1.1); slz -= .075 * los(sl); srz += .075 * los(sr); const q = naar || (st === 'work' || typen ? [.34, .34] : NAAR[act] || (st === 'walk' ? [.12, .12] : [.14, .14])); ly = (phone ? .5 : q[0]) * (1 - los(el) * .6); ry = -(cup ? .30 + slok * .34 : q[1]) * (1 - los(er) * .6); } // a real arm hangs a little away from the hips
    L.hl.rotation.x = hl - lean; L.hr.rotation.x = hr - lean; L.kl.rotation.x = kl; L.kr.rotation.x = kr; L.sl.rotation.set(sl, ly, slz); L.sr.rotation.set(sr, ry, srz); L.el.rotation.x = el; L.er.rotation.x = er;
    L.body.rotation.x = lean; L.body.position.set(0, bob + hy * (1 - Math.cos(lean)), -hy * Math.sin(lean)); L.body.scale.set(1, 1 + breathe * (nw ? .5 : 1), 1); L.hd.rotation.set(nod, look, 0);
    L.cup.scale.setScalar(cup); L.phone.scale.setScalar(phone); a.blink -= dt;
    if (!nw) { L.eyes.scale.y = a.blink < 0 ? .12 : 1; if (a.blink < -.13) a.blink = 2 + rnd() * 4; }
    else { const z = nw.sk.gez, h = nw.sk.greep, e = k => 1 - Math.exp(-dt * k), hs = n => { const v = Math.sin(n * 127.1 + a.i * 311.7) * 43758.5453; return v - Math.floor(v); };
      z[0] = a.blink < 0 ? Math.sin(Math.PI * Math.min(1, -a.blink / .16)) : 0; if (a.blink < -.16) a.blink = 1.6 + rnd() * 3.6;
      // who speaks: by turns in a talk, whoever gestures in a meeting, the singer, and somebody on the telephone
      const beurt = Math.sin(T * .8 + (a.turnTo ? 0 : Math.PI)) > -.15, zegt = act === 'sing' ? 1 : st === 'talk' || a.turnTo ? (beurt ? 1 : 0) : act === 'interview' ? (Math.sin(T * .35 + (a.away && a.away.spot.lk > 0 ? 0 : Math.PI)) > 0 ? 1 : 0) : act === 'meet' || act === 'meetstand' ? (Math.sin(T * .5 + a.i * 2.1) > .8 ? 1 : 0) : a.seated && el < -2 && st !== 'away' ? .8 : act === 'lunch' || act === 'drinksit' || act === 'bar' || act === 'tub' ? (Math.sin(T * .6 + a.i * 2.4) > .55 ? .7 : 0) : 0;
      const mond = zegt * (.12 + .88 * Math.abs(Math.sin(T * 8.3 + a.i) * Math.sin(T * 3.7 + a.i * 1.9))); z[1] += (mond - z[1]) * e(20);
      const blij = act === 'sing' || act === 'dance' ? .9 : act === 'drinksit' || act === 'bar' || act === 'tub' || act === 'lunch' ? .55 : a.pd ? (a.pd.blij > 0 && PAD.fase === 'dood' ? 1 : .15) : act === 'kijk' ? .6 : zegt ? .4 : .38 + .22 * Math.sin(T * .17 + a.i * 2.7); z[2] += (blij - z[2]) * e(3);
      // the eyes jump from one thing to the next, and rest on whoever they talk to
      const n = Math.floor(T / (1.1 + hs(a.i) * .9) + a.i * .37), rust = st === 'talk' || a.turnTo ? .25 : 1, ox = (hs(n) - .5) * .52 * rust, oy = (hs(n + .31) - .5) * .16 * rust + (st === 'work' ? .07 : phone ? .2 : 0); a.ox = (a.ox || 0) + (ox - (a.ox || 0)) * e(26); a.oy = (a.oy || 0) + (oy - (a.oy || 0)) * e(26); L.ol.rotation.set(a.oy, a.ox, 0); L.or.rotation.set(a.oy, a.ox, 0);
      const G = GREEP[act] || (st === 'walk' ? [.3, .3] : st === 'work' ? [.34, .34] : [.24, .24]), gl = phone ? .62 : G[0], gr = cup ? 0 : G[1]; h[0] += (gl - h[0]) * e(12); h[1] += (gr - h[1]) * e(12); h[2] += ((cup ? 1 : 0) - h[2]) * e(12);
      if (cup) { const gls = GLAS[act] ? 1 : 0; for (const c of L.cup.children) c.visible = (c.name === 'glas') === !!gls; L.cup.rotation.x = Math.max(1.27, Math.min(1.87, -(lean + sr + er) - .8 * slok)); } // it stands in the closed hand: upright, until they drink
      if (phone) L.phone.rotation.x = -.35; }
    a.blob.position.set(a.g.position.x, groundY(a.g.position.x, a.g.position.z) + .018, a.g.position.z); a.blob.visible = a.g.visible && !a.seated && (!!a.k || !!a.L.body.isBone);
  }
  // how fine everybody is drawn: by how large they are in the picture. hoog: the height of the picture in real pixels
  function detail(cam, hoog, k = 1) { const f = hoog / (2 * Math.tan(cam.fov * Math.PI / 360)); for (const a of all) if (a.k) { const p = a.g.position, d = Math.max(.5, Math.hypot(cam.position.x - p.x, cam.position.y - p.y - 1, cam.position.z - p.z)), px = f / d * k, l = px > 170 ? 0 : px > 46 ? 1 : 2; if (l !== a.k.niveau) a.k.lod(l); } }
  function tagUpdate(a, on) {
    const stt = a.state === 'work' ? 'Aan het werk' : a.state === 'idle' ? (a.recep ? 'Aan de balie' : a.guard ? 'Op post' : isDir(a) ? 'Op kantoor' : 'Beschikbaar') : (a.note || 'Onderweg');
    if (a.st.textContent !== '· ' + stt) a.st.textContent = '· ' + stt;
    const cls = 'tag' + (isDir(a) ? ' dir' : '') + (a.state === 'work' ? ' work' : '') + (on ? ' on' : '') + (a.tagOpen ? ' open' : '') + (a.state === 'away' && (a.act === 'lunch' || a.act === 'meet' || a.act === 'meetstand') ? ' mini' : ''); if (a.tag.className !== cls) a.tag.className = cls;
    a.tag.dataset.s = a.state === 'work' ? 'w' : a.state === 'idle' ? 'i' : 'a';
    const t = SHOW ? '' : a.state === 'work' ? a.task : ''; if (a.tt.textContent !== t) a.tt.textContent = t; a.tt.style.display = t ? '' : 'none';
  }
  const status = a => ({ work: 'Aan het werk: ' + a.task, walk: a.note || 'Onderweg', talk: a.note || 'In gesprek', stand: a.note || 'In gesprek', away: a.note || 'Even weg', idle: a.recep ? 'Aan de balie' : a.guard ? 'Op post' : isDir(a) ? 'Op kantoor' : 'Beschikbaar' })[a.state] + (a.queue.length ? ` · ${a.queue.length} wachtend` : '');
  // send someone to a spot by hand (used to stage stills and to test)
  const send = (id, kind, i = 0, dur = 60) => { const a = byId(id), sp = SP[kind] && SP[kind][i]; if (!a || !sp || sp.busy || (a.state !== 'idle' && a.state !== 'work')) return false; outing(a, sp, dur); return true; };
  return { klaar, detail, people, all, guards, team, dirs, byId, hire, sim, pose, tagUpdate, status, deliver, brief, startMeeting, endMeeting, startLunch, endLunch, startBorrel, endBorrel, record, patrol, send, startPadel, alvast, PAD, get meeting() { return meeting; }, get lunch() { return !!lunch; }, get borrel() { return !!borrel; }, get recording() { return !!rec; }, setTasks(t) { TASKS = t || {}; }, openOf };
}
