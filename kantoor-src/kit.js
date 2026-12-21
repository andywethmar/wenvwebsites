// Toolkit for the office: materials, low-poly primitives and the static merge.
// Plain colours are baked into vertex colours, so hundreds of props end up in a handful of draw calls.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as TX from './textures.js';

export function makeKit(scene) {
  /* ---------- materials ---------- */
  const MATS = {};
  function std(key, p = {}, set = null) {
    if (MATS[key]) return MATS[key];
    const m = new (p.physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)();
    const { physical, smooth, flat, ns, ...rest } = p; if (flat) m.flatShading = true;
    if (set) { if (set.map) m.map = set.map; if (set.normalMap) { m.normalMap = set.normalMap; m.normalScale.set(ns || .6, ns || .6); } if (set.roughnessMap) m.roughnessMap = set.roughnessMap; m.userData.wuv = set.size; }
    for (const k in rest) { if (m[k] && m[k].isColor) m[k].set(rest[k]); else m[k] = rest[k]; }
    m.name = key; MATS[key] = m; return m;
  }
  // vertex-colour finishes: one material each, whatever the colour
  const FIN = { matte: { roughness: .9 }, satin: { roughness: .6 }, gloss: { roughness: .22, envMapIntensity: 1.15 }, metal: { roughness: .36, metalness: .78 }, chrome: { roughness: .14, metalness: 1 }, leaf: { roughness: .72, side: THREE.DoubleSide } };
  const VCM = {}; for (const k in FIN) { VCM[k] = new THREE.MeshStandardMaterial({ vertexColors: true, ...FIN[k] }); VCM[k].name = 'vc-' + k; }
  const TOK = new Map(), WHITE = new THREE.Color(1, 1, 1);
  const paint = (c, fin = 'matte') => { const k = c + '|' + fin; let t = TOK.get(k); if (!t) TOK.set(k, t = { vc: 1, mat: VCM[fin], col: new THREE.Color(c) }); return t; };
  const R = (c, r = .5, mt = 0) => paint(c, mt >= .9 ? 'chrome' : mt >= .4 ? 'metal' : r <= .3 ? 'gloss' : r <= .62 ? 'satin' : 'matte');
  const shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
  const mixc = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

  /* ---------- buckets ---------- */
  const BUCKETS = { base: [], upper: [], cap: [], ceil: [] }; const S = { B: 'base', STATIC: true }; const TMPG = [];
  const GC = {}; const G = (k, f) => GC[k] || (GC[k] = f());
  const facet = g => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n; };
  // round things shade round: faces that meet at less than 55 degrees share a normal, rims and caps stay crisp
  const round = (g, a = .96) => toCreasedNormals(g, a);
  function flip(g) { for (const k of Object.keys(g.attributes)) { const at = g.attributes[k], it = at.itemSize, arr = at.array; for (let i = 0; i + 2 < at.count; i += 3) for (let j = 0; j < it; j++) { const t = arr[(i + 1) * it + j]; arr[(i + 1) * it + j] = arr[(i + 2) * it + j]; arr[(i + 2) * it + j] = t; } } return g; }
  function orient(g) { // radial shapes (lathes): flip everything when most faces look at the axis
    const p = g.attributes.position; let s = 0; const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Vector3();
    for (let i = 0; i + 2 < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.subVectors(b, a).cross(m.subVectors(c, a)); m.addVectors(a, b).add(c); s += n.x * m.x + n.z * m.z; }
    if (s < 0) { flip(g); g.computeVertexNormals(); } return g; }
  function colorize(geo, col) { const n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; }
  function add(geo, m, x = 0, y = 0, z = 0, p, shadow = true) {
    const tok = m && m.vc ? m : null; const o = new THREE.Mesh(geo, tok ? tok.mat : m); if (tok) o.userData.col = tok.col;
    o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; (p || scene).add(o);
    if (S.STATIC) { o.userData.b = S.B; BUCKETS[S.B].push(o); } else if (tok && !geo.attributes.color) o.geometry = colorize(geo.clone(), tok.col);
    return o;
  }
  const inBucket = (b, fn) => { const pb = S.B; S.B = b; try { return fn(); } finally { S.B = pb; } };
  const dynamic = fn => { const ps = S.STATIC; S.STATIC = false; try { return fn(); } finally { S.STATIC = ps; } };
  // take something out again that was only built to keep the seeded stream in step: its meshes leave the buckets, so they are neither merged nor drawn
  const drop = o => { if (!o) return; o.traverse(m => { if (!m.isMesh) return; const l = BUCKETS[m.userData.b], i = l ? l.lastIndexOf(m) : -1; if (i >= 0) l.splice(i, 1); }); if (o.parent) o.parent.remove(o); };

  /* ---------- primitives (y is always the underside, except ico/tor/pic: centre) ---------- */
  const box = (w, h, d, m, x, y, z, p) => add(G(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), m, x, y + h / 2, z, p);
  // a chamfer of 6 mm or less is not worth its 96 extra triangles: those boxes stay sharp
  const cbox = (w, h, d, c, m, x, y, z, p) => c <= .006 ? box(w, h, d, m, x, y, z, p) : add(G(`cb${w},${h},${d},${c}`, () => new RoundedBoxGeometry(w, h, d, 1, Math.max(.001, Math.min(c, w / 2.01, h / 2.01, d / 2.01)))), m, x, y + h / 2, z, p);
  const cyl = (rt, rb, h, m, x, y, z, s = 10, p) => add(G(`c${rt},${rb},${h},${s}`, () => round(new THREE.CylinderGeometry(rt, rb, h, s))), m, x, y + h / 2, z, p);
  const cylS = (rt, rb, h, m, x, y, z, s = 24, p) => add(G(`cs${rt},${rb},${h},${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s)), m, x, y + h / 2, z, p);
  const tube = (rt, rb, h, m, x, y, z, s = 10, p) => add(G(`tu${rt},${rb},${h},${s}`, () => round(new THREE.CylinderGeometry(rt, rb, h, s, 1, true))), m, x, y + h / 2, z, p);
  // one flute of a fluted panel: half an open tube, round side towards local +z (ry turns it), smooth, 8 triangles; y is the underside
  const flute = (r, h, m, x, y, z, p, ry = 0) => { const o = add(G(`fl${r},${h}`, () => new THREE.CylinderGeometry(r, r, h, 4, 1, true, -Math.PI / 2, Math.PI)), m, x, y + h / 2, z, p); o.rotation.y = ry; return o; };
  const cone = (r, h, m, x, y, z, s = 8, p) => add(G(`co${r},${h},${s}`, () => round(new THREE.ConeGeometry(r, h, s))), m, x, y + h / 2, z, p);
  const ico = (r, m, x, y, z, p, d = 1) => add(G(`i${r},${d}`, () => r < .3 ? round(new THREE.IcosahedronGeometry(r, d)) : facet(new THREE.IcosahedronGeometry(r, d))), m, x, y, z, p);
  const tor = (r, t, m, x, y, z, arc = Math.PI * 2, p, rs = 6, ts = 18) => add(G(`t${r},${t},${arc},${rs},${ts}`, () => round(new THREE.TorusGeometry(r, t, rs, ts, arc), 1.2)), m, x, y, z, p);
  const latheGeo = (pts, s) => orient(round(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, .0001), y)), s)));
  const lathe = (key, pts, m, x, y, z, s = 10, p) => add(G('la' + key + s, () => latheGeo(pts, s)), m, x, y, z, p);
  const pic = (w, h, m, x, y, z, ry = 0, p) => { const o = add(G(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)), m, x, y, z, p, false); o.rotation.y = ry; return o; };
  const grp = (x = 0, z = 0, r = 0, y = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; (p || scene).add(g); if (S.STATIC) TMPG.push(g); return g; };
  const flat = (w, d, m, x, z, y = 0) => { const o = box(w, .012, d, m, x, y, z); o.castShadow = false; return o; };
  const _y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
  function rod(a, b, r, m, p, s = 6, r2 = r) { // cylinder from point a to point b
    _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = _d.length(); const o = add(G(`c${r2},${r},1,${s}`, () => round(new THREE.CylinderGeometry(r2, r, 1, s))), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, p);
    o.scale.y = len; o.quaternion.setFromUnitVectors(_y, _d.normalize()); return o; }
  function beam(a, b, w, h, m, p) { // box from a to b (w across, h up)
    _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = _d.length(); const o = add(G(`b1,1,1`, () => new THREE.BoxGeometry(1, 1, 1)), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, p);
    o.scale.set(w, len, h); o.quaternion.setFromUnitVectors(_y, _d.normalize()); return o; }

  // loft through rings of [x,y,z]; every triangle is turned to face away from the ring centres
  function loftGeo(rings, capA = true, capB = true) {
    const pos = []; const cen = rings.map(r => { const c = [0, 0, 0]; for (const p of r) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; } return c.map(v => v / r.length); });
    const tri = (a, b, c, o) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, mx = (a[0] + b[0] + c[0]) / 3 - o[0], my = (a[1] + b[1] + c[1]) / 3 - o[1], mz = (a[2] + b[2] + c[2]) / 3 - o[2];
      if (nx * mx + ny * my + nz * mz < 0) pos.push(...a, ...c, ...b); else pos.push(...a, ...b, ...c); };
    for (let i = 0; i < rings.length - 1; i++) { const A = rings[i], Bq = rings[i + 1], n = A.length, o = [(cen[i][0] + cen[i + 1][0]) / 2, (cen[i][1] + cen[i + 1][1]) / 2, (cen[i][2] + cen[i + 1][2]) / 2];
      for (let j = 0; j < n; j++) { const k = (j + 1) % n; tri(A[j], A[k], Bq[j], o); tri(A[k], Bq[k], Bq[j], o); } }
    const all = cen.reduce((s, c) => [s[0] + c[0], s[1] + c[1], s[2] + c[2]], [0, 0, 0]).map(v => v / cen.length);
    for (const [on, r, c] of [[capA, rings[0], cen[0]], [capB, rings[rings.length - 1], cen[cen.length - 1]]]) if (on) for (let j = 0; j < r.length; j++) tri(c, r[j], r[(j + 1) % r.length], all);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
  // 8-point ring: a rectangle of half-size w x d with cut corners
  const ring8 = (w, d, y, k = .68, ox = 0, oz = 0) => { const a = w * k, b = d * k; return [[a, d], [w, b], [w, -b], [a, -d], [-a, -d], [-w, -b], [-w, b], [-a, d]].map(([x, z]) => [x + ox, y, z + oz]); };
  const loft = (key, rings, m, x, y, z, p, capA = true, capB = true) => add(G('lo' + key, () => loftGeo(rings, capA, capB)), m, x, y, z, p);
  function extrGeo(pts, depth, bevel = 0) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, bevel ? { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 4 } : { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return facet(g); }
  const extr = (key, pts, depth, m, x, y, z, p, bevel = 0) => add(G('ex' + key, () => extrGeo(pts, depth, bevel)), m, x, y, z, p);

  /* ---------- canvas textures (redrawn once the web font is in) ---------- */
  const REDRAW = [];
  function ctex(w, h, fn) { const t = TX.draw(w, h, fn); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; REDRAW.push(() => { fn(t.image.getContext('2d'), w, h); t.needsUpdate = true; }); return t; }
  function ctexMat(w, h, fn, emissive = false, rough = .7) { const t = ctex(w, h, fn); return emissive ? new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: emissive === true ? 1 : emissive, roughness: .3 }) : new THREE.MeshStandardMaterial({ map: t, roughness: rough }); }
  function ctexAlpha(w, h, fn, o = {}) { const t = ctex(w, h, fn); return new THREE.MeshStandardMaterial({ map: t, transparent: !o.test, alphaTest: o.test || 0, roughness: o.rough ?? .7, side: o.double ? THREE.DoubleSide : THREE.FrontSide, emissive: o.emissive ? new THREE.Color(o.emissive) : new THREE.Color(0), emissiveMap: o.emissive ? t : null, emissiveIntensity: o.ei ?? 1, depthWrite: !!o.test }); }
  if (typeof document !== 'undefined' && document.fonts && document.fonts.load) Promise.all(['300', '400', '500', '600', '700'].map(w => document.fonts.load(w + ' 40px Jost'))).then(r => { if (r.some(x => x && x.length)) REDRAW.forEach(f => f()); }).catch(() => { });

  /* ---------- merge ---------- */
  const GROUPS = {};
  function mergeMeshes(list, local = null) {
    const mat = list[0].material, wuv = mat.userData.wuv, vc = mat.vertexColors; const inv = local ? new THREE.Matrix4().copy(local.matrixWorld).invert() : null, mx = new THREE.Matrix4();
    const geos = list.map(m => { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); mx.copy(m.matrixWorld); if (inv) mx.premultiply(inv); g.applyMatrix4(mx); if (mx.determinant() < 0) flip(g);
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
      const n = g.attributes.position.count; if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
      if (vc) { if (!g.attributes.color) colorize(g, m.userData.col || WHITE); } else if (g.attributes.color) g.deleteAttribute('color');
      if (wuv) { const p = g.attributes.position, uv = g.attributes.uv, P = p.array; for (let t = 0; t + 2 < p.count; t += 3) { const a = t * 3, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2];
        const ax = Math.abs(uy * vz - uz * vy), ay = Math.abs(uz * vx - ux * vz), az = Math.abs(ux * vy - uy * vx); // the face decides the projection, the same for its three corners
        for (let i = t; i < t + 3; i++) { if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i) / wuv, p.getZ(i) / wuv); else if (ax >= az) uv.setXY(i, p.getZ(i) / wuv, p.getY(i) / wuv); else uv.setXY(i, p.getX(i) / wuv, p.getY(i) / wuv); } } }
      return g; });
    const mg = mergeGeometries(geos, false); geos.forEach(g => g.dispose()); return mg; }
  const keyOf = m => m.material.uuid + '|' + (m.castShadow ? 1 : 0);
  function mergeStatics() {
    scene.updateMatrixWorld(true); let tris = 0;
    for (const b in BUCKETS) { let grpB = GROUPS[b]; if (!grpB) { grpB = new THREE.Group(); grpB.name = b; scene.add(grpB); GROUPS[b] = grpB; }
      const by = new Map(); for (const m of BUCKETS[b]) { const k = keyOf(m); if (!by.has(k)) by.set(k, []); by.get(k).push(m); }
      for (const list of by.values()) { const mg = mergeMeshes(list); if (!mg) continue; tris += mg.attributes.position.count / 3; const o = new THREE.Mesh(mg, list[0].material); o.castShadow = list[0].castShadow; o.receiveShadow = true; o.matrixAutoUpdate = false; grpB.add(o); }
      for (const m of BUCKETS[b]) m.parent && m.parent.remove(m); BUCKETS[b].length = 0; }
    for (let i = TMPG.length - 1; i >= 0; i--) { const g = TMPG[i]; if (!g.children.length && g.parent) g.parent.remove(g); } TMPG.length = 0;
    return tris; }
  // merge a dynamic group's meshes per material (doors, lifts, anything that moves as one piece)
  function bake(g) { g.updateMatrixWorld(true); const ms = []; g.traverse(o => { if (o.isMesh) ms.push(o); }); const by = new Map(); for (const m of ms) { const k = keyOf(m); if (!by.has(k)) by.set(k, []); by.get(k).push(m); }
    const out = []; for (const list of by.values()) { const mg = mergeMeshes(list, g); const o = new THREE.Mesh(mg, list[0].material); o.castShadow = list[0].castShadow; o.receiveShadow = true; out.push(o); }
    for (const m of ms) m.parent.remove(m); for (const o of out) g.add(o); return g; }

  return { THREE, TX, scene, std, MATS, VCM, paint, R, shade, mixc, BUCKETS, GROUPS, S, G, facet, round, flip, orient, colorize, add, inBucket, dynamic, drop,
    box, cbox, rbox: cbox, cyl, cylS, tube, flute, cone, ico, sph: ico, tor, latheGeo, lathe, pic, grp, flat, rod, beam, loftGeo, ring8, loft, extrGeo, extr, ctex, ctexMat, ctexAlpha, mergeMeshes, mergeStatics, bake };
}
