# Makes the portraits for the portal: python3 beeld.py   (run in kantoor-src; writes ../www/kantoor/gezichten/<id>-kop.webp and <id>.webp)
import base64, functools, http.server, io, json, os, subprocess, sys, tempfile, threading
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__)); src = os.path.dirname(here); out = os.path.join(src, '..', 'www', 'kantoor', 'gezichten'); os.makedirs(out, exist_ok=True)
wie = sys.argv[1:]; tmp = tempfile.mkdtemp(); js = os.path.join(tmp, 'b.js')
subprocess.run(['npx', 'esbuild', 'gezichten/beeld.js', '--bundle', '--minify', '--format=iife', '--target=es2020', '--outfile=' + js], cwd=src, check=True, stderr=subprocess.DEVNULL)
open(os.path.join(tmp, 'i.html'), 'w').write('<!doctype html><meta charset=utf-8><body><script src="b.js"></script>'); os.symlink(os.path.abspath(os.path.join(out, '..')), os.path.join(tmp, 'k'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=tmp)); threading.Thread(target=srv.serve_forever, daemon=True).start()
POSE = {'sophie': 'lezen', 'hunter': 'hoi', 'mila': 'lezen', 'fenna': 'lezen', 'lotte': 'hoi', 'alex': 'koffie', 'sem': 'koffie', 'iris': 'lezen', 'g03': 'hoi', 'g08': 'koffie', 'g12': 'koffie', 'g05': 'hoi', 'g10': 'lezen', 'g13': 'lezen', 'g16': 'koffie', 'g07': 'hoi'}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(); pg.on('pageerror', lambda e: print('FOUT', str(e)[:300])); pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/i.html'); pg.wait_for_function('window.BEELD || window.MIS'); print(pg.evaluate('window.MIS || ""'))
    for i in pg.evaluate('BEELD.ids'):
        if wie and i not in wie: continue
        for soort, w, h in (('kop', 320, 320), ('heel', 360, 720)):
            u = pg.evaluate('([i, s, p, w, h]) => BEELD.maak(i, s, p, w, h)', [i, soort, 'kop' if soort == 'kop' else POSE.get(i, 'sta'), w * 3, h * 3])
            im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
            # shrink with the colour multiplied by the alpha, otherwise a dark seam shows around the figure
            import numpy as np
            a = np.asarray(im).astype('f4') / 255; a[..., :3] *= a[..., 3:]; ch = [Image.fromarray(a[..., k]).resize((w, h), Image.LANCZOS) for k in range(4)]; a = np.stack([np.asarray(c) for c in ch], -1); al = np.clip(a[..., 3:], 0, 1); a = np.concatenate([np.where(al > .003, a[..., :3] / np.maximum(al, .003), 0), al], -1)
            im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1'), 'RGBA'); im.save(os.path.join(out, i + ('-kop' if soort == 'kop' else '') + '.webp'), quality=84, method=6, alpha_quality=90)
    b.close()
n = [f for f in os.listdir(out) if f.endswith('.webp')]; print(len(n), 'beelden,', sum(os.path.getsize(os.path.join(out, f)) for f in n) // 1024, 'kB')
