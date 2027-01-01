// Fur and short hair: thin shells over a surface, and every hair is a cone that stands through them. One draw call for a whole coat.
// A point carries the way its hair lies and how long it is (kam), its colour and how thick the coat is there (kl). The shells are instances of one mesh.
// Where the coat ends (the hairline) one hair stops before the other. No // comments inside the shader strings: they switch off the rest of the line.
import * as THREE from 'three';
import { lit } from './licht.js';

// soft edges through coverage: the picture itself stays closed there, otherwise the page shines through as a light rim
export const rand = m => Object.assign(m, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });

const hs = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
let tegel = null;
function haren(n = 256, m = 40) { // a tile with m x m hairs: how high the hair is that stands over a place, and a number of its own for that hair
  if (tegel) return tegel; const d = new Uint8Array(n * n * 4), k = n / m, H = []; for (let i = 0; i < m * m; i++) H.push([hs(i * 1.31 + .7), hs(i * 2.17 + 9.1), .5 + .5 * hs(i * 3.7 + 4.4), hs(i * 5.3 + 1.9)]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x + .5) / k, v = (y + .5) / k, cx = Math.floor(u), cy = Math.floor(v); let b = 0, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = H[((cy + j + m) % m) * m + (cx + i + m) % m], e = Math.hypot(u - cx - i - q[0], v - cy - j - q[1]), h = Math.max(0, 1 - e / .78) ** .8 * q[2]; if (h > b) { b = h; id = q[3]; } }
    const o = (y * n + x) * 4; d[o] = b * 255; d[o + 1] = id * 255; d[o + 2] = 0; d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return tegel = t; }

// o: lagen (shells), lang (longest hair, m), haar (distance between two hairs, m), donker (how dark it is down between the hairs), glans, kaart (colour picture; without it the colour of the points),
// pluk (0..1: how much the hair stands in tufts, some longer and lighter than others), pk (hairs across a tuft)
export function vachtStof({ lagen = 16, lang = .02, haar = .0011, donker = .38, glans = .35, kaart = null, ruw = .7, pluk = 0, pk = 6 } = {}) {
  const U = { uN: { value: lagen }, uL: { value: lang }, uF: { value: 1 / (40 * haar) }, uD: { value: donker }, uG: { value: glans }, uK: { value: new THREE.Vector2(pluk, 1 / pk) }, tVacht: { value: haren() } };
  const m = new THREE.MeshStandardMaterial({ map: kaart, roughness: ruw, metalness: 0 }); m.alphaToCoverage = true; rand(m); m.userData.U = U;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = `attribute vec4 kam, kl; uniform float uN, uL; varying float vH; varying vec3 vRu, vNr, vRi, vKa; varying vec4 vKl;
` + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  { float h = ( float( gl_InstanceID ) + .3 ) / uN, l = kam.w * uL, s = length( kam.xyz ); vH = h; vRu = position; vNr = normal; vKl = kl; vKa = kam.xyz; transformed += ( normal * h * ( 1. - .55 * s * h ) + kam.xyz * h * ( .35 + .65 * h ) ) * l; vec3 r = normalize( normal * ( 1. - .7 * s ) + kam.xyz * 1.4 );
  #ifdef USE_SKINNING
    r = ( skinMatrix * vec4( r, 0. ) ).xyz;
  #endif
    vRi = normalize( normalMatrix * r ); }`);
    sh.fragmentShader = `uniform sampler2D tVacht; uniform float uF, uD, uG; uniform vec2 uK; varying float vH; varying vec3 vRu, vNr, vRi, vKa; varying vec4 vKl;
vec3 recht( vec3 c ) { return c * ( c * ( c * .305306011 + .682171111 ) + .012522878 ); }
` + sh.fragmentShader.replace('#include <map_fragment>', `vec3 pu = vRu * uF, px = dFdx( pu ), py = dFdy( pu ), an = abs( vNr ); vec4 hr = an.y > an.x && an.y > an.z ? textureGrad( tVacht, pu.xz, px.xz, py.xz ) : an.x > an.z ? textureGrad( tVacht, pu.zy, px.zy, py.zy ) : textureGrad( tVacht, pu.xy, px.xy, py.xy );
  bool vy = an.y > an.x && an.y > an.z, vx = an.x > an.z; vec2 pv = ( vy ? pu.xz : vx ? pu.zy : pu.xy ) * uK.y + .010 * ( hr.g - .5 ), pk = ( vy ? vKa.xz : vx ? vKa.zy : vKa.xy ); pk *= .034 / max( length( pk ), .05 ); vec4 hp = ( texture2D( tVacht, pv ) * 1.2 + texture2D( tVacht, pv + pk ) + texture2D( tVacht, pv - pk ) + texture2D( tVacht, pv + pk * 2. ) * .6 ) / 3.8; hp = clamp( ( hp - .5 ) * 1.5 + .5, 0., 1. ); float tuf = mix( 1., .42 + .85 * hp.r, uK.x );
  float dek = clamp( ( hr.r * tuf - vH * .92 ) / max( fwidth( hr.r ), .07 ) + .5, 0., 1. ) * clamp( ( vKl.a * 1.25 - .10 - hr.g ) * 7., 0., 1. ) * mix( .5, 1., smoothstep( .15, .85, vKl.a ) ); if ( dek < .05 ) discard; diffuseColor.a = dek;
  #ifdef USE_MAP
    vec3 vk = diffuse * texture2D( map, vMapUv ).rgb;
  #else
    vec3 vk = recht( vKl.rgb );
  #endif
  diffuseColor.rgb = vk * mix( .84, 1.14, hr.g ) * mix( 1., .74 + .5 * hp.g, uK.x * .8 ) * mix( uD, 1.08, smoothstep( 0., .85, vH ) );`).replace('#include <alphatest_fragment>', '')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n  material.specularColor *= .25;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ vec3 V = normalize( vViewPosition ), T = normalize( vRi ); float fr = 1. - clamp( dot( normal, V ), 0., 1. ); reflectedLight.directDiffuse *= 1. + fr * fr * .5; reflectedLight.indirectDiffuse *= 1. + fr * fr * .35;
  #if NUM_DIR_LIGHTS > 0
    vec3 Hv = normalize( directionalLights[ 0 ].direction + V ); float th = dot( T, Hv ), sg = pow( sqrt( max( 0., 1. - th * th ) ), 46. ) * clamp( dot( normal, directionalLights[ 0 ].direction ) + .25, 0., 1. ); reflectedLight.directSpecular += directionalLights[ 0 ].color * sg * uG * vH * mix( vec3( 1. ), diffuseColor.rgb, .6 ) * .16 * clamp( dot( reflectedLight.directDiffuse, vec3( 2. ) ), 0., 1. );
  #endif
}`); lit(sh); };
  m.customProgramCacheKey = () => 'vacht' + (kaart ? 1 : 0); return m; }

// a mesh of shells; g: geometry with position, normal, kam, kl (and uv, skinIndex, skinWeight)
export function schillen(g, stof, n = stof.userData.U.uN.value) { const q = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); q.instanceCount = n; q.boundingSphere = g.boundingSphere; q.userData = g.userData; q.drawRange = g.drawRange; return q; }
export function lagen(m, n) { n = Math.max(1, Math.round(n)); m.geometry.instanceCount = n; m.material.userData.U.uN.value = n; }
