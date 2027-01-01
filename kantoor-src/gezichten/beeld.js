// Portraits of everyone in the office, for the portal: the same figures as in the 3D office, alone in front of nothing.
// Built and driven by beeld.py; not part of the site.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCharacter } from '../character.js';
import { team, dirs, staff, faces } from '../roster.js';
const all = [...team, ...dirs, ...staff, ...faces], R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.outputColorSpace = THREE.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0, 0); document.body.appendChild(R.domElement);
const S = new THREE.Scene(); S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .5;
const key = new THREE.DirectionalLight('#fff0dc', 2.7); key.position.set(-1.6, 3.1, 2.9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 2.2, bottom: -.3, near: .5, far: 8 }); key.shadow.bias = -.0005; key.shadow.normalBias = .012; key.shadow.radius = 4; key.target.position.set(0, 1, 0); S.add(key, key.target);
const rim = new THREE.DirectionalLight('#ffd9a4', 2.2); rim.position.set(2.4, 2.4, -2.2); rim.target.position.set(0, 1.3, 0); S.add(rim, rim.target);
const fill = new THREE.HemisphereLight('#f4efe8', '#6b5a48', .55); S.add(fill);
const schaduw = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(40,26,14,.62)'); r.addColorStop(.5, 'rgba(40,26,14,.26)'); r.addColorStop(1, 'rgba(40,26,14,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); const m = new THREE.Mesh(new THREE.PlaneGeometry(.66, .46), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(.02, .004, .03); return m; })();
const cam = new THREE.PerspectiveCamera(20, 1, .1, 30);
// three ways to stand, so a page full of people does not look like a row of pawns
const POSE = { sta: { sl: -.05, el: -.22, slz: -.07, sr: -.05, er: -.22, srz: .07, look: -.1, nod: .02, turn: .32 },
  hoi: { sl: -.05, el: -.25, slz: -.07, sr: -2.35, er: -.95, srz: .35, look: -.12, nod: -.02, turn: .22 },
  lezen: { sl: -.62, el: -1.35, slz: .1, sr: -.05, er: -.3, srz: .06, look: -.08, nod: .16, turn: .36, phone: 1 },
  koffie: { sl: -.05, el: -.22, slz: -.07, sr: -.55, er: -1.45, srz: -.05, look: -.14, nod: .02, turn: .3, cup: 1 },
  kop: { sl: .02, el: -.15, slz: -.05, sr: .02, er: -.15, srz: .05, look: -.26, nod: .03, turn: .44 } };
window.BEELD = { ids: all.map(a => a.id), maak(id, soort, pose, w, h) {
  const a = { ...all.find(x => x.id === id), xmas: 0 }, c = buildCharacter(a), g = new THREE.Group(), L = c.bones, p = POSE[pose]; g.add(c.mesh);
  // long hair grows with the head: what hangs below the chin is drawn up again, and ends before it thins out to a thread
  { const P = c.mesh.geometry.attributes.position, I = c.mesh.geometry.attributes.skinIndex, hdI = 9, y0 = 1.545; for (let i = 0; i < P.count; i++) if (I.getX(i) === hdI) { const y = P.getY(i) - y0; if (y < -.06) P.setY(i, y0 - .06 + Math.max(-.2, (y + .06) * .42)); } } g.scale.setScalar(a.h || 1); S.add(g); if (soort === 'heel') S.add(schaduw); else S.remove(schaduw);
  L.sl.rotation.set(p.sl, 0, p.slz); L.sr.rotation.set(p.sr, 0, p.srz); L.el.rotation.x = p.el; L.er.rotation.x = p.er; L.hd.rotation.set(p.nod, p.look, 0); L.cup.scale.setScalar(p.cup || 0); L.phone.scale.setScalar(p.phone || 0); L.hl.rotation.x = -.03; L.hr.rotation.x = .05; g.rotation.y = p.turn;
  // as a figurine on a shelf: a big head, a small body, sturdy shoes. The same person, easier to recognise at the size of a stamp
  const F = window.VORM || { kop: 1.62, kopY: -.03, been: .43, romp: .62, breed: .84, arm: .76 };
  L.body.scale.set(F.breed, F.romp, F.breed); L.hd.scale.set(F.kop / F.breed, F.kop / F.romp, F.kop / F.breed); L.hd.position.y += F.kopY; for (const k of ['hl', 'hr']) { L[k].scale.set(1.06, F.been / F.romp, 1.06); } for (const k of ['sl', 'sr']) L[k].scale.set(1.06, F.arm, 1.06); L.eyes.scale.set(1.1, 1.24, 1.02);
  c.mesh.castShadow = c.mesh.receiveShadow = true; g.updateMatrixWorld(true); c.mesh.skeleton.update(); c.mesh.computeBoundingBox(); g.position.y = -c.mesh.boundingBox.min.y * (a.h || 1); g.updateMatrixWorld(true); const hd = new THREE.Vector3(); L.hd.getWorldPosition(hd);
  R.setPixelRatio(1); R.setSize(w, h, false); cam.aspect = w / h;
  if (soort === 'kop') { const y = hd.y + .1; cam.fov = 14; cam.position.set(0, y + .06, 3.05); cam.lookAt(hd.x * .6, y, 0); } else { const V = window.KADER || [.8, 6.5, .6]; cam.fov = 13; cam.position.set(0, V[0], V[1]); cam.lookAt(0, V[2], 0); }
  cam.updateProjectionMatrix(); R.render(S, cam); const u = R.domElement.toDataURL('image/png'); S.remove(g); return u; } };
