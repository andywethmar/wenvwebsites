// Portraits of everyone in the office, for the portal: the same people as in the 3D office, alone in front of nothing.
// Built and driven by beeld.py; not part of the site.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { makeMensen } from '../mens.js';
import { beker, mobiel } from '../inhand.js';
import { team, dirs, staff, faces } from '../roster.js';
const all = [...team, ...dirs, ...staff, ...faces], R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .98; R.outputColorSpace = THREE.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0, 0); document.body.appendChild(R.domElement);
const S = new THREE.Scene(); S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .55;
const key = new THREE.DirectionalLight('#fff0dc', 2.5); key.position.set(-1.6, 3.1, 2.9); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 2.2, bottom: -.3, near: .5, far: 8 }); key.shadow.bias = -.0004; key.shadow.normalBias = .006; key.shadow.radius = 5; key.target.position.set(0, 1, 0); S.add(key, key.target);
const rim = new THREE.DirectionalLight('#ffd9a4', 2.0); rim.position.set(2.4, 2.4, -2.2); rim.target.position.set(0, 1.3, 0); S.add(rim, rim.target);
const fill = new THREE.HemisphereLight('#f4efe8', '#6b5a48', .6); S.add(fill);
const schaduw = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(40,26,14,.62)'); r.addColorStop(.5, 'rgba(40,26,14,.26)'); r.addColorStop(1, 'rgba(40,26,14,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); const m = new THREE.Mesh(new THREE.PlaneGeometry(.78, .5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(.02, .004, .03); return m; })();
const cam = new THREE.PerspectiveCamera(20, 1, .1, 30);
// a few ways to stand, so a page full of people does not look like a row of pawns
const POSE = { sta: { sl: -.05, el: -.20, slz: -.14, sr: -.03, er: -.24, srz: .14, look: -.14, nod: .02, turn: .32, greep: [.26, .26], lach: .5 },
  hoi: { sl: -.05, el: -.22, slz: -.14, sr: -.62, er: -2.15, ry: .12, srz: .42, look: -.14, nod: -.02, turn: .22, greep: [.26, .02], lach: 1 },
  lezen: { sl: -.55, el: -1.45, slz: .0, ly: .42, sr: -.03, er: -.26, srz: .14, look: -.1, nod: .1, turn: .36, phone: 1, greep: [.62, .26], lach: .35 },
  koffie: { sl: -.05, el: -.20, slz: -.14, sr: -.34, er: -1.26, ry: -.34, srz: .06, look: -.16, nod: .02, turn: .3, cup: 1, greep: [.26, 0, 1], lach: .6 },
  kop: { sl: .0, el: -.15, slz: -.12, sr: .0, er: -.15, srz: .12, look: -.24, nod: .02, turn: .40, greep: [.3, .3], lach: .55 } };
const MM = makeMensen('k/', '', { aniso: 8 });
Promise.all([MM.laad('mens'), MM.laad('mens2')]).then(([a, b]) => { const wie = { ...a, ...b }; for (const k in wie) { const h = wie[k].M.haar; h.blending = THREE.NormalBlending; h.needsUpdate = true; } // here nothing lies behind the hair: its edges keep their own openness
  window.BEELD = { ids: all.map(x => x.id).filter(i => wie[i]), maak(id, soort, pose, w, h) {
    const x = all.find(q => q.id === id), D = wie[id], L = MM.skelet(D.d), m = MM.bouw(D, L), g = new THREE.Group(), p = POSE[pose], sc = (x.h || 1) * (x.f ? 1.775 : 1.785) / D.d.top; if (m.kort) m.kort.material.blendSrcAlpha = m.kort.material.blendDstAlpha = THREE.OneFactor; g.add(L.body, m.grp); g.scale.setScalar(sc); S.add(g); if (soort === 'heel') S.add(schaduw); else S.remove(schaduw);
    L.sl.rotation.set(p.sl, p.ly || 0, p.slz); L.sr.rotation.set(p.sr, p.ry || 0, p.srz); L.el.rotation.x = p.el; L.er.rotation.x = p.er; L.hd.rotation.set(p.nod, p.look, 0); L.ol.rotation.set(0, -p.turn - p.look, 0); L.or.rotation.set(0, -p.turn - p.look, 0); L.hl.rotation.set(-.04, 0, -.02); L.hr.rotation.set(.05, 0, .02); g.rotation.y = p.turn;
    m.sk.gez = [0, 0, p.lach]; m.sk.greep = p.greep; if (p.cup) { const b = beker(); L.cup.add(b); L.cup.rotation.x = Math.max(1.27, Math.min(1.87, -(p.sr + p.er))); } if (p.phone) { L.phone.add(mobiel()); L.phone.rotation.x = -.35; }
    g.updateMatrixWorld(true); const hd = new THREE.Vector3(); L.hd.getWorldPosition(hd); R.setPixelRatio(1); R.setSize(w, h, false); cam.aspect = w / h;
    if (soort === 'kop') { const y = hd.y + .068; cam.fov = 14; cam.position.set(hd.x * .5, y + .04, 1.82); cam.lookAt(hd.x * .5, y, 0); } else { cam.fov = 13; cam.position.set(0, 1.2, 8.75); cam.lookAt(0, .925, 0); }
    cam.updateProjectionMatrix(); R.render(S, cam); R.render(S, cam); const u = R.domElement.toDataURL('image/png'); S.remove(g); for (const q of m.ms) q.geometry.dispose(); return u; } }; }).catch(e => { window.MIS = String(e); });
