import json, http.server, threading, functools, sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='/tmp/gz',**k)
    def log_message(s,*a): pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); port=sv.server_address[1]; threading.Thread(target=sv.serve_forever,daemon=True).start()
uit={}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'])
    for f in sys.argv[2:]:
        pg=b.new_page(); pg.on('pageerror',lambda e:print('FOUT',str(e)[:300])); pg.goto(f'http://127.0.0.1:{port}/lm.html'); r=pg.evaluate('f=>lees(f)',f); print(f,r['w'],r['h'],len(r['lm'])); uit[f]=r; pg.close()
    b.close()
json.dump(uit,open(sys.argv[1],'w'))
