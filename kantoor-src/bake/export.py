# Step 1 of the light bake: take the finished building out of the page as plain triangles with a colour.
# Usage: python3 export.py <url of a page that starts the office with capture on and puts it in window.K> <out.bin>
# The page is opened with a date in February, so nothing of Christmas ends up in the light.
import sys, base64, json, struct
from playwright.sync_api import sync_playwright
url, out = sys.argv[1], sys.argv[2]
FAKE = """(() => { const RD = Date, at = new RD('2027-02-15T12:00:00+01:00').getTime(); window.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(at); } static now() { return at; } }; })()"""
JS = """() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g2 = cv.getContext('2d', { willReadFrequently: true }), lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
  const avg = t => { if (!t || !t.image || !t.image.width) return null; g2.clearRect(0, 0, 16, 16); g2.drawImage(t.image, 0, 0, 16, 16); const d = g2.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0, a = 0; for (let i = 0; i < d.length; i += 4) { const w = d[i + 3] / 255; r += lin(d[i]) * w; g += lin(d[i + 1]) * w; b += lin(d[i + 2]) * w; a += w; } return a ? [r / a, g / a, b / a, a / 256] : [0, 0, 0, 0]; };
  const groups = { base: 0, upper: 1, ceil: 2, cap: 3 }; const P = [], C = [], E = [], F = [], log = [];
  K.setTime('night'); // lamps at their night strength: that is where their light counts
  for (const name in groups) { const G = K.scene.children.find(o => o.name === name); if (!G) { log.push('geen groep ' + name); continue; }
    for (const m of G.children) { const mt = m.material, pos = m.geometry.attributes.position.array, col = m.geometry.attributes.color && mt.vertexColors ? m.geometry.attributes.color.array : null, n = pos.length / 9;
      const tex = avg(mt.map), et = avg(mt.emissiveMap), c = mt.color, al = [c.r, c.g, c.b].map((v, i) => v * (tex ? tex[i] : 1)), alpha = (mt.transparent ? mt.opacity : 1) * (tex && (mt.transparent || mt.alphaTest) ? tex[3] : 1);
      const ei = mt.emissiveIntensity || 0, em = mt.emissive ? [mt.emissive.r, mt.emissive.g, mt.emissive.b].map((v, i) => v * ei * (et ? et[i] : 1)) : [0, 0, 0];
      // polished metal reflects in one direction; for the soft light it is a greyer surface
      const k = mt.metalness > .6 ? .7 : 1;
      P.push(pos); const cc = new Float32Array(n * 3), ee = new Float32Array(n * 3), ff = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { cc[i * 3 + j] = Math.min(.92, al[j] * k * (col ? (col[i * 9 + j] + col[i * 9 + 3 + j] + col[i * 9 + 6 + j]) / 3 : 1)); ee[i * 3 + j] = em[j]; } ff[i * 2] = alpha; ff[i * 2 + 1] = groups[name]; }
      C.push(cc); E.push(ee); F.push(ff); log.push([name, mt.name || mt.type, n, alpha.toFixed(2), al.map(v => v.toFixed(2)).join('/'), em.map(v => v.toFixed(2)).join('/')].join(' ')); } }
  const join = a => { let n = 0; for (const x of a) n += x.length; const o = new Float32Array(n); n = 0; for (const x of a) { o.set(x, n); n += x.length; } return o; };
  const b64 = f => { const u = new Uint8Array(f.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  const L = []; K.scene.traverse(o => { if (o.isPointLight) L.push([o.position.x, o.position.y, o.position.z, o.userData.i, o.distance, o.decay, o.userData.street ? 1 : 0, o.color.r, o.color.g, o.color.b]); });
  window.__X = [join(P), join(C), join(E), join(F)].map(b64); return { log, n: window.__X.map(s => s.length), lights: L }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'])
    pg = b.new_page(viewport={'width': 400, 'height': 300}); pg.add_init_script(FAKE); pg.goto(url); pg.wait_for_function('window.READY || window.ERR', timeout=180000)
    r = pg.evaluate(JS); raw = []
    for i in range(4):
        s = ''.join(pg.evaluate('([i, a, b]) => window.__X[i].slice(a, b)', [i, a, a + 8000000]) for a in range(0, r['n'][i], 8000000)); raw.append(base64.b64decode(s))
    b.close()
n = len(raw[0]) // 36; lights = r['lights']
assert len(raw[1]) == n * 12 and len(raw[2]) == n * 12 and len(raw[3]) == n * 8
with open(out, 'wb') as f:
    f.write(struct.pack('<ii', n, len(lights))); [f.write(x) for x in raw]; [f.write(struct.pack('<10f', *l)) for l in lights]
open(out + '.txt', 'w').write('\n'.join(r['log']) + '\n\n' + '\n'.join(map(str, lights)))
print(n, 'driehoeken,', len(lights), 'lampen')
