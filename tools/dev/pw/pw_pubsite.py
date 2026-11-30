import sys,time,json,threading,http.server,socketserver,functools,os
from playwright.sync_api import sync_playwright
ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
D='/tmp/e71-site'
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=D)
class Q(H.func):
    def log_message(self,*a):pass
H=functools.partial(Q,directory=D)
srv=socketserver.TCPServer(('127.0.0.1',8931),H);srv.allow_reuse_address=True
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':412,'height':860},is_mobile=True,has_touch=True)
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto('http://127.0.0.1:8931/index.html');time.sleep(2.5)
    n=pg.evaluate("document.querySelectorAll('[data-sl-x]').length")
    ok('6 blocos presentes no site publicado',n==6,n)
    ok('nenhum rotulo de edicao no site publicado',pg.evaluate("document.querySelectorAll('[data-sl-lb]').length")==0)
    ok('sem modo editor (nem __SL_EDIT)',pg.evaluate("!window.__SL_EDIT"))
    ok('runtime ativo (__SL_X)',pg.evaluate("!!window.__SL_X"))
    sp=pg.evaluate("(()=>{const s=document.querySelector('[data-sl-x=spots] [data-sl-n]');return s&&s.textContent})()")
    ok('vagas restantes com numero',bool(sp) and sp.isdigit(),sp)
    kinds=pg.evaluate("[...document.querySelectorAll('[data-sl-x]')].map(e=>e.getAttribute('data-sl-x'))")
    print(kinds)
    ok('sem erros de JavaScript',not errs,errs[:5])
    pg.screenshot(path='/tmp/v63fx/pubsite_top.png')
    pg.evaluate("window.scrollTo(0,document.body.scrollHeight)");time.sleep(1.5)
    pg.screenshot(path='/tmp/v63fx/pubsite_bottom.png')
    ok('sem rolagem horizontal',pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
    b.close()
srv.shutdown()
