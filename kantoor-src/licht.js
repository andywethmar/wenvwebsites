// The light inside: worked out beforehand by following it through the building (see bake/), read here per point in space.
// It takes the place of the lamps in the rooms (they threw no shadows) and it shades the soft light of the day: darker under a desk and in a corner,
// a little of the colour of the floor on the wall next to it, pools of light under the lamps. Two houses: 'open' for the overview, 'walk' with the roof on.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const NX = 99, NY = 9, NZ = 114, DAYMAX = 1.3, LAMPMAX = 1;                       // the same numbers are in bake/pack.py
const tex1 = () => { const t = new THREE.Data3DTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, 1); t.needsUpdate = true; return t; };
const dummy = tex1(), dummy2 = (() => { const t = new THREE.DataTexture(new Uint8Array([180, 180, 180, 255]), 1, 1); t.needsUpdate = true; return t; })();
// gOn: how far it has faded in; gWalk: which house; gLamp: strength of the lamps; gTune: fill, colour that bleeds, shading of reflections, strength of the lamp's own gloss
export const U = { gA: { value: dummy }, gB: { value: dummy }, gC: { value: dummy }, gF: { value: dummy2 }, gOn: { value: 0 }, gWalk: { value: 0 }, gLamp: { value: 0 }, gTune: { value: new THREE.Vector4(.7, .45, .85, 1) }, gGain: { value: 1.1 },
  // the floor as a soft mirror: the room seen from under the floor, how deep that picture is, and the way there and back
  gM: { value: dummy2 }, gMd: { value: dummy2 }, gMo: { value: 0 }, gMm: { value: new THREE.Matrix4() }, gMi: { value: new THREE.Matrix4() }, gMs: { value: new THREE.Vector2(1, 1) } };
const PARS = `
uniform highp sampler3D gA, gB, gC; uniform sampler2D gF; uniform float gOn, gWalk, gLamp, gMo, gGain; uniform vec4 gTune; uniform sampler2D gM, gMd; uniform mat4 gMm, gMi; uniform vec2 gMs;
const vec3 gLum = vec3( .2126, .7152, .0722 );
// the soft light of the room the office was lit with, as six directions
vec3 gStudio( vec3 n ) { vec3 q = n * n; return vec3( q.x * ( n.x > 0. ? .81 : .64 ) + q.y * ( n.y > 0. ? 1.63 : .70 ) + q.z * ( n.z > 0. ? 1.49 : .55 ) ); }
// light from one side: mean m, direction d (longer is sharper), on a face that looks along n
float gSide( vec3 d, vec3 n ) { float r = length( d ), q = clamp( .5 + .5 * dot( d, n ) / max( r, 1e-4 ), 0., 1. ), a = ( 1. - r ) / ( 1. + r ), p = 1. + 2. * r; return a + ( 1. - a ) * ( p + 1.) * pow( q, p ); }
float gFill( float v ) { return min( v * ( 1. + gTune.x ) / ( v + gTune.x ), 1.12 ); }
// what a polished floor shows at p: sharp where something stands on it, softer the further away the thing is
vec4 gMirror( vec3 p, vec3 n, float rough ) {
	vec4 h = gMm * vec4( p.x, 0., p.z, 1. ); vec2 u = clamp( h.xy / h.w + n.xz * .04, .002, .998 ); float z = texture2D( gMd, u ).r;
	vec4 w = gMi * vec4( vec3( u, z ) * 2. - 1., 1. ); float d = z > .9999 ? 12. : distance( w.xyz / w.w, vec3( p.x, 0., p.z ) ), far = distance( cameraPosition, p );
	float px = clamp( rough * rough * 1.15 * d / ( d + far ) * gMs.y, .5, gMs.y * .09 ), l = max( log2( px ) - .6, 0. ); vec2 s = vec2( .55, 1. ) * px / gMs;
	vec3 c = textureLod( gM, u, l ).rgb * 2. + textureLod( gM, u + s * vec2( .7, .7 ), l ).rgb + textureLod( gM, u + s * vec2( -.7, .7 ), l ).rgb + textureLod( gM, u + s * vec2( .7, -.7 ), l ).rgb + textureLod( gM, u - s * vec2( .7, .7 ), l ).rgb
		+ textureLod( gM, u + s * vec2( 0., 1.35 ), l ).rgb + textureLod( gM, u - s * vec2( 0., 1.35 ), l ).rgb;
	return vec4( min( c / 8., vec3( 6. ) ), 1. ); }
`;
const MAPS = `
#if defined( RE_IndirectDiffuse ) && defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
{
	vec3 gP = ( vec4( - vViewPosition, 0. ) * viewMatrix ).xyz + cameraPosition, gN = inverseTransformDirection( geometryNormal, viewMatrix );
	vec3 gR = reflect( - geometryViewDir, geometryNormal ); gR = inverseTransformDirection( normalize( mix( gR, geometryNormal, material.roughness * material.roughness ) ), viewMatrix );
	iblIrradiance += PI * envMapIntensity * gStudio( gN );
	vec3 gSpec = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ); float gO = 1.;
	#ifdef USE_CLEARCOAT
	clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
	if ( gOn > 0. ) {
		vec3 lo = gP - vec3( -14.7, -.05, -24.1 ), hi = vec3( 14.7, 3.05, 9.8 ) - gP;
		float gIn = gOn * smoothstep( 0., .3, min( min( lo.x, lo.z ), min( hi.x, hi.z ) ) ) * smoothstep( 0., .25, hi.y ) * step( 0., lo.y );
		if ( gIn > 0. ) {
			vec3 q = ( ( gP + gN * .2 - vec3( -14.7, .08, -24.1 ) ) / vec3( .3, .33, .3 ) + .5 ) / vec3( ${NX}., ${NZ}., ${NY}. ).xzy;
			vec4 A = texture( gA, q.xzy ), B = texture( gB, q.xzy ), C = texture( gC, q.xzy ); vec3 dl = vec3( A.w, B.w, C.w );
			vec3 day = A.rgb * gSide( C.xyz, gN ) / ( .58 + .42 * gN.y ), lamp = B.rgb * gSide( dl, gN );
			if ( gP.y < .06 && gN.y > .8 ) { vec2 f = ( gP.xz - vec2( -14.7, -24.1 ) ) / .06; f.y = clamp( f.y, .5, 567.5 ); f.x = clamp( f.x, .5, 489.5 ); float gy = gWalk * 568.;
				day *= pow2( texture2D( gF, ( f + vec2( 0., gy ) ) / vec2( 992., 1456. ) ).r ) * 2.; lamp *= pow2( texture2D( gF, ( f + vec2( 496., gy ) ) / vec2( 992., 1456. ) ).r ) * 2.; }
			day += .07 * gWalk; float l = max( dot( day, gLum ), 1e-4 ); // a room without a window keeps a little light of its own
 vec3 F = mix( vec3( 1. ), day / l, gTune.y ) * gFill( l ) * gGain; F = mix( vec3( 1. ), F, gIn );
			irradiance *= F; iblIrradiance *= F; lamp *= gLamp * gIn; iblIrradiance += PI * lamp;
			// what shines: a reflection in a dark corner is dark too, and the lamps show in it
			gSpec *= 1. - .4 * gWalk * gIn; float so = gFill( dot( A.rgb, gLum ) * gSide( C.xyz, gR ) / ( .58 + .42 * gR.y ) ); gO = mix( 1., min( so, 1. ), gIn * gTune.z ); gSpec = gSpec * gO + B.rgb * gSide( dl, gR ) * gLamp * gIn;
			#ifdef USE_CLEARCOAT
			clearcoatRadiance *= gO;
			#endif
			float gG = gTune.w; if ( gMo > 0. && gP.y < .035 && gN.y > .8 && material.roughness < .72 ) { vec4 m = gMirror( gP, gN, material.roughness ); float k = m.a * gMo * gIn * smoothstep( .72, .5, material.roughness ); gSpec = mix( gSpec, m.rgb, k ); gG *= 1. - k * .7; }
			float gD = length( dl ); if ( gD > .05 && gG > 0. ) { vec3 gH = ( viewMatrix * vec4( dl / gD, 0. ) ).xyz; float nl = clamp( dot( geometryNormal, gH ), 0., 1. );
				reflectedLight.directSpecular += nl * gD * PI * 2. * B.rgb * gLamp * gIn * gG * BRDF_GGX( gH, geometryViewDir, geometryNormal, material ); }
		} else if ( gP.y < -.12 && gN.y > .5 ) { vec2 f = ( gP.xz - vec2( -32., -25. ) ) / .15; vec2 e = min( f, vec2( 440., 320. ) - f ); float k = gOn * smoothstep( 0., 6., min( e.x, e.y ) );
			if ( k > 0. ) { float v = pow2( texture2D( gF, ( clamp( f, vec2( .5 ), vec2( 439.5, 319.5 ) ) + vec2( 0., 1136. ) ) / vec2( 992., 1456. ) ).r ); float F = mix( 1., gFill( v ), k ); irradiance *= F; iblIrradiance *= F; gSpec *= F; } }
	}
	radiance += gSpec;
}
#else
	#include <lights_fragment_maps>
#endif
`;
// called for every material that takes light (own shader changes of a material call it too)
export function lit(sh) { Object.assign(sh.uniforms, U); sh.fragmentShader = sh.fragmentShader.replace('void main() {', PARS + 'void main() {').replace('#include <lights_fragment_maps>', MAPS)
  // nothing painted white gives back all the light it gets: with a little less, white furniture keeps its shape in the sun
  .replace('#include <lights_physical_fragment>', '{ float w = dot( diffuseColor.rgb, vec3( .2126, .7152, .0722 ) ); if ( w > .6 ) diffuseColor.rgb *= ( .6 + ( w - .6 ) * .5 ) / w; }\n#include <lights_physical_fragment>'); return sh; }
THREE.MeshStandardMaterial.prototype.onBeforeCompile = function (sh) { lit(sh); };

// the pictures, turned into six small blocks of light on the graphics card (two houses of three)
const UNPACK = `precision highp float; uniform sampler2D src; uniform float layer, row; uniform int part; varying vec2 vUv;
vec3 tile( float k ) { ivec2 p = ivec2( vec2( layer * 104., ( row + k ) * 120. ) + floor( vUv * vec2( ${NX}., ${NZ}. ) ) ); return texelFetch( src, p, 0 ).rgb; }
void main() { vec3 dl = tile( 3. ) * 2. - 1.; gl_FragColor = part == 0 ? vec4( pow( tile( 0. ), vec3( 2.2 ) ) * ${DAYMAX.toFixed(2)}, dl.x ) : part == 1 ? vec4( pow( tile( 2. ), vec3( 2.2 ) ) * ${LAMPMAX.toFixed(2)}, dl.y ) : vec4( tile( 1. ) * 2. - 1., dl.z ); }`;
export function makeLicht(renderer, base, ver = '') {
  const gl = renderer.getContext(), can = !!base && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); let houses = null, now = 'open', T0 = 0;
  const load = n => new Promise((ok, fout) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => fout(new Error(n)); i.src = base + n + ver; });
  const pic = (i, grey) => { const t = new THREE.Texture(i); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = grey ? THREE.LinearFilter : THREE.NearestFilter; if (grey) { t.format = THREE.RedFormat; } t.needsUpdate = true; return t; };
  function unpack(img) { const src = pic(img), m = new THREE.ShaderMaterial({ uniforms: { src: { value: src }, layer: { value: 0 }, row: { value: 0 }, part: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4( position.xy, 0., 1. ); }', fragmentShader: UNPACK, depthTest: false, depthWrite: false, toneMapped: false }), q = new FullScreenQuad(m), old = renderer.getRenderTarget(), auto = renderer.autoClear; renderer.autoClear = false;
    const r = [0, 4].map(row => [0, 1, 2].map(part => { const rt = new THREE.WebGL3DRenderTarget(NX, NZ, NY, { depthBuffer: false }), c = THREE.ClampToEdgeWrapping; // three gives a 3D target plain bytes and hard edges unless the texture itself is told otherwise
      Object.assign(rt.texture, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapR: c, wrapS: c, wrapT: c, generateMipmaps: false, colorSpace: THREE.NoColorSpace });
      for (let l = 0; l < NY; l++) { m.uniforms.layer.value = l; m.uniforms.row.value = row; m.uniforms.part.value = part; renderer.setRenderTarget(rt, l); q.render(renderer); } return rt; }));
    renderer.setRenderTarget(old); renderer.autoClear = auto; q.dispose(); m.dispose(); src.dispose(); return { open: r[0], walk: r[1] }; }
  const bind = () => { if (!houses) return; const h = houses[now]; U.gA.value = h[0].texture; U.gB.value = h[1].texture; U.gC.value = h[2].texture; U.gWalk.value = now === 'walk' ? 1 : 0; };
  return { can, U, house(n) { if (n !== now) { now = n; bind(); } },
    async start() { if (!can) return false; try { const [a, b] = await Promise.all([load('licht.jpg'), load('licht-vloer.jpg')]); await Promise.all([a, b].map(i => i.decode ? Promise.race([i.decode().catch(() => { }), new Promise(r => setTimeout(r, 1200))]) : 0)); houses = unpack(a); U.gF.value = pic(b, true); bind(); return true; } catch (e) { return false; } },
    step(dt) { if (houses && U.gOn.value < 1) U.gOn.value = Math.min(1, U.gOn.value + dt * 1.6); }, now() { if (houses) U.gOn.value = 1; } };
}

// The sun is a disc, not a point: a shadow is sharp where a thing touches the floor and softer the further away the thing is.
// First a look around for what stands in the way and how far off it is, then that distance sets how wide the edge is blurred.
export function softSun() { const C = THREE.ShaderChunk, t = C.shadowmap_pars_fragment, a = t.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), b = t.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', a); if (a < 0 || b < 0) return;
  const plain = t.slice(a + '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'.length, b);
  C.shadowmap_pars_fragment = t.slice(0, a) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			if ( shadowRadius < 2. ) { ${plain} } else { // a slow device gets the plain edge (sun.shadow.radius = 1)
			vec2 tx = 1. / shadowMapSize; vec3 du = dFdx( shadowCoord.xyz ), dv = dFdy( shadowCoord.xyz ); float det = du.x * dv.y - du.y * dv.x;
			vec2 sl = abs( det ) > 1e-13 ? clamp( vec2( dv.y * du.z - du.y * dv.z, du.x * dv.z - dv.x * du.z ) / det, -2.2, 2.2 ) : vec2( 0. );
			const float WIDE = 15.; float far = 0., n = 0., z0 = shadowCoord.z - shadowBias - .00007; // the slope of the floor is known here, so a centimetre of slack is enough (with more, light creeps in under the furniture)
			for ( int k = 0; k < 10; k ++ ) { float r = sqrt( ( float( k ) + .5 ) / 10. ), t = float( k ) * 2.39996; vec2 o = vec2( cos( t ), sin( t ) ) * r * WIDE * tx; float d = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + o ) ); if ( d < z0 + dot( sl, o ) - .00003 ) { far += d; n += 1.; } }
			if ( n > 0. ) { float w = clamp( ( z0 - far / n ) * 149. * .014 / 60. * shadowMapSize.x, 1.1, WIDE ); shadow = 0.;
				for ( int k = 0; k < 24; k ++ ) { float r = sqrt( ( float( k ) + .5 ) / 24. ), t = float( k ) * 2.39996 + .7; vec2 o = vec2( cos( t ), sin( t ) ) * r * w * tx; shadow += texture2DCompare( shadowMap, shadowCoord.xy + o, z0 + dot( sl, o ) - .00001 * w ); }
				shadow /= 24.; }
			}
		` + t.slice(b); }

// The room as the floor sees it: drawn once per frame at half size, before the picture itself (the sun's shadows are made here and used again).
export function makeMirror(renderer, scene) {
  const dt = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType), rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthTexture: dt }), vc = new THREE.PerspectiveCamera();
  const size = new THREE.Vector2(), rot = new THREE.Matrix4(), look = new THREE.Vector3(), pl = new THREE.Plane(), c4 = new THREE.Vector4(), q = new THREE.Vector4(), UP = new THREE.Vector3(0, 1, 0), P0 = new THREE.Vector3(0, .03, 0), B = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  return { rt, off() { U.gMo.value = 0; },
    draw(cam, hide = []) { renderer.getDrawingBufferSize(size); const w = Math.max(2, size.x >> 1), h = Math.max(2, size.y >> 1); if (rt.width !== w || rt.height !== h) rt.setSize(w, h); U.gMs.value.set(w, h);
      cam.updateMatrixWorld(); rot.extractRotation(cam.matrixWorld); const p = look.setFromMatrixPosition(cam.matrixWorld); if (p.y < .1) return U.gMo.value = 0;
      vc.position.set(p.x, -p.y, p.z); const f = q.set(0, 0, -1, 0).applyMatrix4(rot); vc.up.set(0, 1, 0).applyMatrix4(rot); vc.up.y *= -1; vc.lookAt(p.x + f.x, -(p.y + f.y), p.z + f.z); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); vc.matrixWorldInverse.copy(vc.matrixWorld).invert(); vc.projectionMatrix.copy(cam.projectionMatrix);
      // cut everything off below the floor by tilting the near plane onto it
      pl.setFromNormalAndCoplanarPoint(UP, P0).applyMatrix4(vc.matrixWorldInverse); c4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = vc.projectionMatrix.elements;
      q.set((Math.sign(c4.x) + e[8]) / e[0], (Math.sign(c4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c4.multiplyScalar(2 / c4.dot(q)); e[2] = c4.x; e[6] = c4.y; e[10] = c4.z + 1; e[14] = c4.w; vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
      U.gMm.value.copy(B).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse); U.gMi.value.copy(vc.projectionMatrix).multiply(vc.matrixWorldInverse).invert();
      const old = renderer.getRenderTarget(), vis = hide.filter(o => o.visible); U.gMo.value = 0; U.gM.value = dummy2; U.gMd.value = dummy2; for (const o of vis) o.visible = false;
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, vc); renderer.setRenderTarget(old); for (const o of vis) o.visible = true;
      U.gM.value = rt.texture; U.gMd.value = dt; U.gMo.value = 1; } };
}
