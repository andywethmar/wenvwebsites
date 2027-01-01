// People made from real human shapes (MakeHuman, CC0; made by mensen/*.py): one file with shapes, three pictures.
// Every person is a skeleton with two meshes: everything solid in one draw call, hair and beard in a second. Three levels of detail sit in one index buffer.
import * as THREE from 'three';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import { lit } from './licht.js';
import { rand, vachtStof, schillen, lagen } from './vacht.js';
import { bril } from './montuur.js';

export const BOT = ['body', 'hl', 'kl', 'hr', 'kr', 'sl', 'el', 'sr', 'er', 'hd', 'ol', 'or'];
const PAR = { hl: 'body', kl: 'hl', hr: 'body', kr: 'hr', sl: 'body', el: 'sl', sr: 'body', er: 'sr', hd: 'body', ol: 'hd', or: 'hd', eyes: 'hd', cup: 'er', phone: 'el' };
export const HY = .95, KY = .52; // hip and knee above the floor: the same for everybody, before the person's own height
const VORM = 1e-4, STAP = 2e-4, MAXV = .06, MAXH = .16; // steps of the packed numbers (metres); the largest a point of the face and of a hand can move

const VERT = `attribute vec4 kl, af; attribute vec3 knip, praat, lach; varying vec4 vKl, vAf; varying vec3 vRu;
`, FRAG = `uniform sampler2D tStof; varying vec4 vKl, vAf; varying vec3 vRu; float mSt = 0.; vec3 mGl = vec3( 0. );
vec3 recht( vec3 c ) { return c * ( c * ( c * .305306011 + .682171111 ) + .012522878 ); }
mat3 kader( vec3 e, vec3 n, vec2 u ) { vec3 a = dFdx( e ), b = dFdy( e ); vec2 c = dFdx( u ), d = dFdy( u ); vec3 p = cross( b, n ), q = cross( n, a ), T = p * c.x + q * d.x, B = p * c.y + q * d.y; float m = max( dot( T, T ), dot( B, B ) ), s = m == 0. ? 0. : inversesqrt( m ); return mat3( T * s, B * s, n ); }
`;
const SCHIJN = `#include <lights_fragment_end>
{ float fr = 1. - clamp( dot( normal, normalize( vViewPosition ) ), 0., 1. ), f3 = fr * fr * fr;
  if ( soort > .5 && soort < 1.5 ) { reflectedLight.directDiffuse *= 1. + f3 * vec3( .55, .18, .1 ); reflectedLight.indirectDiffuse *= vec3( 1.06, .995, .96 ) * ( 1. + f3 * .3 ); }
  else if ( soort < .5 ) { reflectedLight.directDiffuse *= 1. + f3 * fr * .7; reflectedLight.indirectDiffuse *= 1. + f3 * fr * .6; } }`;

export function uitpakken(b) { if (b[0] !== 0x1f || b[1] !== 0x8b) return Promise.resolve(b);
  if (typeof DecompressionStream !== 'undefined') return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(x => new Uint8Array(x)).catch(() => gunzipSync(b));
  return Promise.resolve(gunzipSync(b)); }
export class Pak { // the packed file: a header and rows of numbers (bytes of a number lie in planes, points as steps from the one before)
  constructor(b) { const n = b[4] | b[5] << 8 | b[6] << 16 | b[7] << 24; this.H = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + n))); this.b = b; this.o = 8 + n; }
  rij([o, n, t]) { const b = this.b, s = this.o + o; if (t === 'u1') return b.subarray(s, s + n); if (t === 'i1') return new Int8Array(b.buffer, b.byteOffset + s, n); const r = t === '<u2' ? new Uint16Array(n) : new Int16Array(n); for (let i = 0; i < n; i++) r[i] = b[s + i] | b[s + n + i] << 8; return r; }
  som(d, k) { const r = this.rij(d), n = r.length / k; for (let c = 0; c < k; c++) for (let i = 1; i < n; i++) r[c * n + i] += r[c * n + i - 1]; return r; } // undo the steps, per component
  eenheid(i) { const e = this.H.eenheden[i]; if (e.klaar) return e; const u = this.som(e.uv, 2); e.U = new Uint16Array(u.buffer, u.byteOffset, u.length); e.S = this.rij(e.slot); e.F = this.rij(e.so); e.I = this.rij(e.wi); e.W = this.rij(e.ww); e.P = this.som(e.pos, 3); e.N = this.rij(e.nor); const x = this.som(e.ix, 1); e.X = new Uint16Array(x.buffer, x.byteOffset, x.length); e.klaar = 1; return e; } }

export { rand } from './vacht.js';

export const oct = (x, y, o, i) => { let z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = x; x = (1 - Math.abs(y)) * (a >= 0 ? 1 : -1); y = (1 - Math.abs(a)) * (y >= 0 ? 1 : -1); } const l = 127 / (Math.hypot(x, y, z) || 1); o[i] = Math.round(x * l); o[i + 1] = Math.round(y * l); o[i + 2] = Math.round(z * l); };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

export function makeMensen(base, ver = '', { klein = false, aniso = 8, gezicht = true } = {}) {
  const q = ver, HAARSLOT = 8, ZWEMSLOT = 11;
  const plaat = (naam, srgb, red) => new Promise((ok, fout) => { const im = new Image(); im.onload = async () => { if (im.decode) await Promise.race([im.decode().catch(() => { }), new Promise(r => setTimeout(r, 800))]); const t = new THREE.Texture(im); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (red) t.format = THREE.RedFormat; t.anisotropy = aniso; t.needsUpdate = true; ok(t); }; im.onerror = () => fout(new Error(naam)); im.src = base + naam + (klein ? '-k' : '') + '.jpg' + q; });
  const gedeeld = { stof: null, haar: null }; // pictures every set of people uses
  function stoffen(tGez, tStof, tHaar) {
    const lijf = new THREE.MeshStandardMaterial({ map: tGez, roughness: .8, metalness: 0, side: THREE.DoubleSide }); lijf.name = 'mens';
    // the thirteenth matrix carries how the face stands (blink, talk, smile) and how far each hand is closed; the points of a hand keep that shape in 'knip' (and its normal in 'praat')
    lijf.onBeforeCompile = sh => { sh.uniforms.tStof = { value: tStof }; sh.vertexShader = VERT + sh.vertexShader
      .replace('#include <beginnormal_vertex>', gezicht ? `mat4 gez = getBoneMatrix( 12. ); float gls = skinIndex.x > 7.5 && skinIndex.x < 8.5 ? gez[ 1 ].z : 0.; float hnd = skinIndex.x > 5.5 && skinIndex.x < 6.5 ? gez[ 1 ].x : skinIndex.x > 7.5 && skinIndex.x < 8.5 ? gez[ 1 ].y : -1.;
  #include <beginnormal_vertex>
  if ( hnd > 0. && dot( praat, praat ) > .1 ) objectNormal = normalize( mix( objectNormal, praat, hnd ) );` : '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vKl = kl; vAf = af; vRu = position;
  ${gezicht ? `transformed += hnd < -.5 ? ( knip * gez[ 0 ].x + praat * gez[ 0 ].y + lach * gez[ 0 ].z ) * ${MAXV} : ( knip * hnd + lach * gls ) * ${MAXH};` : ''}`);
      sh.fragmentShader = FRAG + sh.fragmentShader.replace('#include <map_fragment>', `float soort = floor( vAf.y * 8. + .5 ), gz = clamp( vAf.z * 1.04 - .04, 0., 1. ); vec4 stf = vAf.z > .02 ? vec4( .502 ) : texture2D( tStof, vMapUv ); float oog = step( 3.5, soort ) * step( soort, 4.5 );
  vec3 mk = recht( vKl.rgb ); if ( vAf.w > .5 ) { vec3 r = vRu * 1.; float a = r.x + r.z * .6, kx = smoothstep( .46, .54, fract( a * 14. ) ), ky = smoothstep( .46, .54, fract( r.y * 14. ) ); mk *= mix( 1., .34, kx * .62 ) * mix( 1., .34, ky * .62 ); mk += vec3( .09, .085, .07 ) * ( smoothstep( .93, .97, fract( a * 14. + .22 ) ) + smoothstep( .93, .97, fract( r.y * 14. + .22 ) ) ); }
  diffuseColor.rgb = mix( mk * stf.r * 1.992, texture2D( map, vMapUv ).rgb, gz ); diffuseColor.rgb *= mix( 1., vAf.x, oog > .5 ? .55 : .9 );
  { float lu = dot( diffuseColor.rgb, vec3( .2126, .7152, .0722 ) ); if ( soort > .5 && soort < 1.5 ) diffuseColor.rgb = mix( vec3( lu ), diffuseColor.rgb, .95 ) * mix( vec3( 1.1 ), vec3( .70, .655, .605 ), smoothstep( .1, .52, lu ) ); // skin gives back less light than a photo of it
    else if ( lu > .4 ) diffuseColor.rgb *= ( .4 + ( lu - .4 ) * .55 ) / lu; }`)
        .replace('#include <normal_fragment_maps>', `if ( vAf.z < .02 ) { vec3 nm = vec3( stf.g * 2. - 1.004, stf.b * 2. - 1.004, 0. ) * ( soort < .5 ? 1.15 : .8 ); nm.z = sqrt( max( .05, 1. - dot( nm.xy, nm.xy ) ) ); normal = normalize( kader( - vViewPosition, normal, vMapUv ) * ( nm * vec3( faceDirection, faceDirection, 1. ) ) ); }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = soort < .5 ? .86 : soort < 1.5 ? .52 - ( gz > .5 ? .05 : 0. ) : soort < 3.5 ? .4 : soort < 4.5 ? .07 : .24;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = soort > 4.5 ? 1. : 0.;').replace('#include <lights_fragment_end>', SCHIJN); lit(sh); };
    const haar = new THREE.MeshStandardMaterial({ map: tHaar, roughness: .55, side: THREE.DoubleSide }); haar.name = 'menshaar'; haar.alphaToCoverage = true; rand(haar);
    haar.onBeforeCompile = sh => { sh.vertexShader = VERT + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vKl = kl; vAf = af; vRu = position; if ( kl.a < .995 ) transformed.y -= getBoneMatrix( 12. )[ 0 ].x * ( 1. - kl.a ) * .02;')
        .replace('#include <shadowmap_vertex>', THREE.ShaderChunk.shadowmap_vertex.replace(/directionalLightShadows\[ i \]\.shadowNormalBias/g, '( directionalLightShadows[ i ].shadowNormalBias + .055 )')); // locks of hair do not throw hard squares on each other
      sh.fragmentShader = 'varying vec4 vKl, vAf; varying vec3 vRu;\nvec3 recht( vec3 c ) { return c * ( c * ( c * .305306011 + .682171111 ) + .012522878 ); }\n' + sh.fragmentShader.replace('#include <map_fragment>', `vec2 hu = vec2( vMapUv.x, vMapUv.y * .5 ); float ha = texture2D( map, hu ).r, hl = texture2D( map, hu + vec2( 0., .5 ) ).r * 2.; float dr = vAf.z;
  ha = clamp( ( ha - dr ) / max( fwidth( ha ), .08 ) + .5, 0., 1. ); if ( ha < .04 ) discard; diffuseColor.a = ha; hl = mix( 1., hl, .85 );
  diffuseColor.rgb = recht( vKl.rgb ) * hl * hl * mix( .42, 1., vAf.x );`).replace('#include <alphatest_fragment>', '')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( .64 - ( hl - 1. ) * .22, .34, .95 );').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n  material.specularColor *= .5 * vAf.x;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ vec3 V = normalize( vViewPosition ); float fr = 1. - abs( dot( normal, V ) ); reflectedLight.directDiffuse *= 1. + fr * fr * .5; reflectedLight.indirectDiffuse *= 1.1; }`); lit(sh); };
    haar.customProgramCacheKey = () => 'menshaar'; lijf.customProgramCacheKey = () => 'mens' + (gezicht ? 1 : 0); return { lijf, haar }; }

  async function laad(naam, plaatjes) { const [b, g, s, h] = await Promise.all([fetch(base + naam + '.bin' + q).then(r => { if (!r.ok) throw new Error(naam + ' ' + r.status); return r.arrayBuffer(); }).then(x => uitpakken(new Uint8Array(x))), plaat(naam + '-gezicht', true), gedeeld.stof || plaat('mens-stof', false), gedeeld.haar || plaat('mens-haar', false, true)]);
    gedeeld.stof = s; gedeeld.haar = h; const P = new Pak(b), M = stoffen(g, s, h), wie = {}; for (const d of P.H.mensen) wie[d.id] = { d, P, M };
    await Promise.all(P.H.mensen.filter(d => d.eigen).map(d => plaat('mens-' + d.id, true).then(t => { wie[d.id].M = { lijf: stoffen(t, s, h).lijf, haar: M.haar }; }).catch(() => { d.eigen = 0; }))); return wie; } // a sharper face picture of their own; without it the small one does

  // the skeleton of a person; the meshes come when the file is in
  function skelet(d) { const B = {}, O = { body: [0, 0, 0], ...(d ? d.bot : {}) }; const oog = d ? d.oog : [.03, 1.66, .136];
    O.ol = [-oog[0], oog[1], oog[2]]; O.or = [oog[0], oog[1], oog[2]]; O.eyes = [0, oog[1], oog[2]]; const wl = O.wl, wr = O.wr; O.cup = [wr[0] - .0415, wr[1] - (d && d.g === 'm' ? .092 : .087), wr[2] + .012]; /* in the closed hand, along its axis */ O.phone = [wl[0], wl[1] - .09, wl[2] + .045];
    for (const k of [...BOT, 'eyes', 'cup', 'phone']) { const b = new THREE.Bone(); b.name = k; B[k] = b; const o = O[k], p = PAR[k] ? O[PAR[k]] : [0, 0, 0]; b.position.set(o[0] - p[0], o[1] - p[1], o[2] - p[2]); if (PAR[k]) B[PAR[k]].add(b); } return B; }

  // soort: 'lijf' (everything solid) or 'haar'; pak: nothing = what they wear at work, 'sport' or 'zwem'
  function lijf(D, soort, pak) { const { d, P } = D, H = P.H, pal = d.pal.map(hex), delen = soort === 'haar' ? d.haar : pak ? d.ander[pak] : d.lijf, L = []; let n = 0;
    const dof = (i, k, op = 0) => { const c = pal[i], g = c[0] * .3 + c[1] * .59 + c[2] * .11; pal[i] = c.map(v => Math.max(0, Math.min(255, g + op + (v - g) * k))); }; // dyed cloth and hair are never as bright as paint
    for (const i of d.haarecht ? [2, 3, 4] : [2, 3, 4, 14]) dof(i, .84); if (!d.haarecht) dof(HAARSLOT, .74, d.licht ? 0 : 5);
    pal[ZWEMSLOT] = [34, 37, 46]; if (pak === 'sport') { pal[6] = [232, 231, 226]; pal[7] = [250, 250, 250]; } // shorts are dark, sports shoes white
    for (const [e, pos, nor] of delen) { const u = P.eenheid(e); L.push({ u, e, pos: P.som(pos, 3), nor: nor && P.rij(nor), n: u.nv, o: n }); n += u.nv; }
    const og = soort === 'haar' ? null : d.ogen, lo = soort === 'haar' ? null : d.los, sc = soort === 'haar' ? d.schil : null, oO = n; if (og) n += og.n; const oL = n; if (lo) n += lo.n; const oS = n; if (sc) n += sc.n; if (!n) return null;
    const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), uv = new Uint16Array(n * 2), kl = new Uint8Array(n * 4), af = new Uint8Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); const ao = P.rij(d.ao), plek = {}; let ai = 0; // how open each point lies, worked out for the clothes of every day: the same part in another outfit uses it too
    for (const [e] of [...d.lijf, ...d.haar]) { plek[e] = ai; ai += H.eenheden[e].nv; }
    const bloot = soort !== 'haar' && !pak && delen.some(([e]) => H.eenheden[e].n.startsWith('romp_')), glijd = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const mim = d.mimiek || [1, 1, 1], vorm = soort !== 'haar' && gezicht ? ['knip', 'praat', 'lach'].map(() => new Int16Array(n * 4)) : null, tx = d.tegel % 6 * 341 / 2048 * 65535, ty = Math.floor(d.tegel / 6) * 640 / 2048 * 65535, c0 = d.oog, mid = [0, c0[1] - .01, d.bot.hd[2] + .04];
    for (const { u, e, pos: dp, nor: dn, n: m, o } of L) { const gz = u.n.startsWith('kop'), hr = soort === 'haar', N = dn || u.N, wim = u.n.startsWith('haar_wimper'), ech = [0, 0, 0], ruit = d.ruit && /^(hemd|blouse)_/.test(u.n), a0 = plek[e];
      for (let i = 0; i < m; i++) { const j = o + i, x = (u.P[i] + dp[i]) * STAP, y = (u.P[m + i] + dp[m + i]) * STAP, z = (u.P[2 * m + i] + dp[2 * m + i]) * STAP; pos[j * 3] = x; pos[j * 3 + 1] = y; pos[j * 3 + 2] = z;
        if (hr) { const a = x - mid[0], b = Math.max(-.06, y - mid[1]), c = z - mid[2], l = 127 / (Math.hypot(a, b, c) || 1); nor[j * 4] = a * l; nor[j * 4 + 1] = b * l; nor[j * 4 + 2] = c * l; if (d.haarecht && !wim) { oct(N[i] / 127, N[m + i] / 127, ech, 0); for (let k = 0; k < 3; k++) nor[j * 4 + k] = nor[j * 4 + k] * .42 + ech[k] * .58; } } else oct(N[i] / 127, N[m + i] / 127, nor, j * 4);
        if (gz && d.eigen) { uv[j * 2] = Math.min(65535, u.U[i] * 6); uv[j * 2 + 1] = Math.max(0, 65535 - (65535 - u.U[m + i]) * 3); } else { uv[j * 2] = u.U[i] + (gz ? tx : 0); uv[j * 2 + 1] = u.U[m + i] - (gz ? ty : 0); } const s = u.S[i], p = pal[s]; kl[j * 4] = p[0]; kl[j * 4 + 1] = p[1]; kl[j * 4 + 2] = p[2]; kl[j * 4 + 3] = 255;
        af[j * 4] = a0 === undefined || pak && y < d.bot.hd[1] - .05 ? 232 : ao[a0 + i]; af[j * 4 + 1] = Math.round(u.F[i] / 8 * 255); af[j * 4 + 2] = hr ? 118 : gz ? 255 : 0;
        if (bloot) { // bare shoulders: the painted chest runs over into the plain skin of arms and back
          if (gz && y < d.bot.hd[1] - .07) { const t = glijd(.075, .135, Math.hypot(x, z - .01)); af[j * 4 + 2] = Math.round(255 - 245 * t); kl[j * 4] = pal[0][0]; kl[j * 4 + 1] = pal[0][1]; kl[j * 4 + 2] = pal[0][2]; af[j * 4] += (222 - af[j * 4]) * t; }
          else if (!gz && s === 0 && y > d.bot.sl[1] - .16) af[j * 4] += (222 - af[j * 4]) * glijd(d.bot.sl[1] - .16, d.bot.sl[1] - .04, y); } af[j * 4 + 3] = ruit && s === 2 ? 255 : 0; for (let k = 0; k < 4; k++) { si[j * 4 + k] = u.I[k * m + i]; sw[j * 4 + k] = u.W[k * m + i]; } if (wim) { kl[j * 4 + 3] = 255 - u.I[3 * m + i]; si[j * 4 + 3] = 0; } } // lashes: how far they go down in a blink
      if (vorm && /^(kop|mond)_/.test(u.n)) ['knip', 'praat', 'lach'].forEach((k, q2) => { if (!mim[q2]) return; const v = P.rij(H.vorm[u.n + '_' + k]), t = vorm[q2]; for (let i = 0; i < m; i++) for (let c = 0; c < 3; c++) t[(o + i) * 4 + c] = Math.max(-32767, Math.min(32767, v[c * m + i] * VORM / MAXV * 32767 * mim[q2])); });
      if (vorm && u.n.startsWith('hand_')) { const v = P.rij(H.vorm[u.n + '_greep']), w = P.rij(H.vorm[u.n + '_greepn']), x3 = P.rij(H.vorm[u.n + '_glas']), q3 = [0, 0, 0]; for (let i = 0; i < m; i++) { oct(w[i] / 127, w[m + i] / 127, q3, 0); for (let c = 0; c < 3; c++) { vorm[2][(o + i) * 4 + c] = Math.max(-32767, Math.min(32767, x3[c * m + i] * VORM / MAXH * 32767)); vorm[0][(o + i) * 4 + c] = Math.max(-32767, Math.min(32767, v[c * m + i] * VORM / MAXH * 32767)); vorm[1][(o + i) * 4 + c] = q3[c] * 258; } } } }
    const los = (o, s, st, f) => { const p = P.som(s.pos, 3), N = s.nor && P.rij(s.nor), m = s.n; for (let i = 0; i < m; i++) { const j = o + i; for (let c = 0; c < 3; c++) pos[j * 3 + c] = p[c * m + i] * st; if (N) oct(N[i] / 127, N[m + i] / 127, nor, j * 4); sw[j * 4] = 255; f(i, j, m); } };
    if (og) { const u = P.rij(og.uv), k = P.rij(og.kant); los(oO, og, 1e-4, (i, j, m) => { uv[j * 2] = u[i] * (d.eigen ? 2 : 1); uv[j * 2 + 1] = u[m + i]; kl.fill(255, j * 4, j * 4 + 4); af[j * 4] = 205; af[j * 4 + 1] = 128; af[j * 4 + 2] = 255; si[j * 4] = [10, 11, 9][k[i]]; if (k[i] > 1) { af[j * 4 + 1] = 64; af[j * 4] = 176; } }); } // 2: a row of teeth from a photo, fixed to the head
    if (lo) { const k = P.rij(lo.kl), s = P.rij(lo.so), b = P.rij(lo.bot); los(oL, lo, STAP, (i, j) => { const p = pal[k[i]]; uv[j * 2] = 128 / 2048 * 65535; uv[j * 2 + 1] = (1 - 1920 / 2048) * 65535; kl[j * 4] = p[0]; kl[j * 4 + 1] = p[1]; kl[j * 4 + 2] = p[2]; kl[j * 4 + 3] = 255; af[j * 4] = ao[ai++]; af[j * 4 + 1] = Math.round(s[i] / 8 * 255); si[j * 4] = b[i]; }); }
    if (sc) { const u = P.rij(sc.uv), a = P.rij(sc.al), p = pal[HAARSLOT], lg = 1 / 255; los(oS, sc, STAP, (i, j, m) => { const x = pos[j * 3] - mid[0], y = pos[j * 3 + 1] - mid[1] + .02, z = pos[j * 3 + 2] - mid[2], l = 127 / (Math.hypot(x, y, z) || 1); nor[j * 4] = x * l; nor[j * 4 + 1] = y * l; nor[j * 4 + 2] = z * l; uv[j * 2] = u[i]; uv[j * 2 + 1] = u[m + i]; kl[j * 4] = p[0]; kl[j * 4 + 1] = p[1]; kl[j * 4 + 2] = p[2]; af[j * 4] = 70 + a[i] * .72; af[j * 4 + 1] = 64; af[j * 4 + 2] = a[i]; si[j * 4] = 9; }); }
    // three levels of detail behind each other in one index
    const ex = []; if (og) { const x = P.som(og.ix, 1); ex.push([oO, [x, x, x]]); }
    if (lo) { const x = P.som(lo.ix, 1), k = P.rij(lo.s), houdt = pak === 'zwem' ? 2 : pak ? 1 : 0; let s = 0; // glasses stay on in the gym, jewellery always
      ex.push([oL, lo.lod.map(c => { const r = x.subarray(s, s += c); if (!houdt) return r; const f = []; for (let i = 0; i < r.length; i += 3) if (k[r[i] & 65535] >= houdt) f.push(r[i], r[i + 1], r[i + 2]); return f; })]); }
    if (sc) { const x = P.som(sc.ix, 1), keus = [() => true, (l, n2) => l % 3 === 1 || n2 < 5 && l === 0, l => l === 2]; ex.push([oS, keus.map(f => { const r = []; for (const [st, nt, nl] of sc.blok) for (let l = 0; l < nl; l++) if (f(l, nl)) for (let i = (st + l * nt) * 3, e = i + nt * 3; i < e; i++) r.push(x[i]); return r; })]); }
    const lod = []; let tot = 0; for (let l = 0; l < 3; l++) { let c = 0; for (const { u } of L) c += u.lod[l]; for (const [, x] of ex) c += x[l].length; lod.push([tot, c]); tot += c; }
    const ix = new Uint16Array(tot); let w = 0; for (let l = 0; l < 3; l++) { for (const { u, o } of L) { let s = 0; for (let k = 0; k < l; k++) s += u.lod[k]; for (let i = 0; i < u.lod[l]; i++) ix[w++] = u.X[s + i] + o; } for (const [o, x] of ex) for (const v of x[l]) ix[w++] = (v & 65535) + o; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('kl', new THREE.BufferAttribute(kl, 4, true)); g.setAttribute('af', new THREE.BufferAttribute(af, 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
    if (vorm) ['knip', 'praat', 'lach'].forEach((k, i) => g.setAttribute(k, new THREE.BufferAttribute(vorm[i], 4, true))); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.userData.lod = lod; g.setDrawRange(...lod[0]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .95, 0), 1.6); return g; }

  function bouw(D, B) { const sk = new THREE.Skeleton(BOT.map(k => B[k])); B.body.updateMatrixWorld(true); sk.calculateInverses(); const n = BOT.length, oud = sk.update; // one place more than there are bones: the face (blink, talk, smile) and the hands
    sk.boneMatrices = new Float32Array((n + 1) * 16); sk.gez = [0, 0, 0]; sk.greep = [0, 0, 0]; sk.update = function () { oud.call(this); const m = this.boneMatrices, o = n * 16; m[o] = this.gez[0]; m[o + 1] = this.gez[1]; m[o + 2] = this.gez[2]; m[o + 4] = this.greep[0]; m[o + 5] = this.greep[1]; m[o + 6] = this.greep[2] || 0; };
    const grp = new THREE.Group(), ms = [], kast = {}; let nu = 0;
    for (const s of ['lijf', 'haar']) { const g = lijf(D, s); if (!g) continue; const m = new THREE.SkinnedMesh(g, D.M[s]); m.bind(sk, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; grp.add(m); ms.push(m); } kast[''] = ms[0].geometry;
    let kort = null; if (D.d.kort) { const k = D.d.kort, P = D.P, n = k.n, g = new THREE.BufferGeometry(), p = P.som(k.pos, 3), N = P.rij(k.nor), K = P.rij(k.kam), L = P.rij(k.lang), C = P.rij(k.kl), h = D.d.bot.hd, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), kam = new Int8Array(n * 4), kl = new Uint8Array(n * 4);
      for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { pos[i * 3 + c] = p[c * n + i] * STAP - h[c]; kam[i * 4 + c] = K[c * n + i]; kl[i * 4 + c] = C[c * n + i]; } kl[i * 4 + 3] = C[3 * n + i]; kam[i * 4 + 3] = L[i] >> 1; oct(N[i] / 127, N[n + i] / 127, nor, i * 4); }
      const x = P.som(k.ix, 1); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('kam', new THREE.BufferAttribute(kam, 4, true)); g.setAttribute('kl', new THREE.BufferAttribute(kl, 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(x.buffer, x.byteOffset, x.length), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .08, 0), .3);
      const st = vachtStof({ lagen: k.lagen, lang: k.max, haar: k.haar, donker: .42, glans: .6, pluk: k.pluk || 0 }); kort = new THREE.Mesh(schillen(g, st), st); kort.receiveShadow = true; kort.frustumCulled = false; B.hd.add(kort); }
    let glazen = null; if (D.d.montuur) B.hd.add(glazen = bril(D.d.montuur, D.d.bot.hd)); // glasses of their own: you look through them
    const lod = l => { nu = l; for (const m of ms) m.geometry.setDrawRange(...m.geometry.userData.lod[l]); if (kort) lagen(kort, D.d.kort.lagen * [1, .5, .25][l]); };
    return { grp, ms, sk, haar: ms[1] || null, kort, glazen, lod, get niveau() { return nu; }, tris: l => ms.reduce((s, m) => s + m.geometry.userData.lod[l][1] / 3, 0),
      kleed(pak = '') { if (!D.d.ander || !D.d.ander[pak]) pak = ''; if (!kast[pak]) kast[pak] = lijf(D, 'lijf', pak); if (ms[0].geometry !== kast[pak]) { ms[0].geometry = kast[pak]; lod(nu); } } }; } // change clothes: made the first time somebody goes there
  return { laad, skelet, bouw };
}
