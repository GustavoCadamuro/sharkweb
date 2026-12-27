# Apoio dos testes do celular (Playwright). Abre o app do celular (www/) servido em http://127.0.0.1:8920
# num Chrome com tela de celular, cada "aparelho" com o seu armazenamento.
#   b,ctx,pg = boot(p, largura, altura[, 1 = tela de computador])
#   add_page(pg, id, nome, modelo, **campos)   modelo = pasta em /tmp/v63fx/pages (lp1, rnd, imgs...)
# pg.errs junta os erros da pagina: 'PE ...' = erro de JavaScript, 'CE ...' = console.error
import os, base64, hashlib, json, time
from playwright.sync_api import sync_playwright

URL = os.environ.get('SLWWW', 'http://127.0.0.1:8920/')
FX = '/tmp/v63fx/pages'
CHROME = os.environ.get('SLCHROME', '/usr/bin/google-chrome')
READY = "window.api&&api.mobile&&typeof abrir=='function'&&typeof sv=='function'&&typeof render=='function'"


def boot(p, w, h, desk=0):
    b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--no-proxy-server', '--disable-gpu'])
    ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=not desk,
                        device_scale_factor=1, locale='pt-BR', timezone_id='America/Sao_Paulo')
    pg = ctx.new_page()
    pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append('PE ' + str(e)[:300]))
    pg.on('console', lambda m: pg.errs.append('CE ' + m.text[:300]) if m.type == 'error' else None)
    pg.goto(URL)
    pg.wait_for_function(READY, timeout=30000)
    pg.wait_for_timeout(700)
    pg.evaluate("()=>{try{localStorage.setItem('sl_h2','1')}catch(e){};document.querySelectorAll('.ov,#boot').forEach(x=>x.remove())}")
    return b, ctx, pg


def _files(fx):
    root = os.path.join(FX, fx)
    out = []
    for d, _, fs in os.walk(root):
        for f in sorted(fs):
            full = os.path.join(d, f)
            data = open(full, 'rb').read()
            out.append({'p': '/' + os.path.relpath(full, root).replace(os.sep, '/'),
                        'b64': base64.b64encode(data).decode(), 'n': len(data), 'h': hashlib.sha1(data).hexdigest()})
    return out


def add_page(pg, pid, name, fx, **meta):
    fl = _files(fx)
    pg.evaluate("""async([id,name,fl,meta])=>{
      for(const f of fl){const r=await api.sfWrite({id,p:f.p,b64:f.b64,off:0,total:f.n,h:f.h});if(r&&r.ok===false)throw new Error(r.error||'sfWrite')}
      const i=pages.findIndex(x=>x.id==id),pg=Object.assign({id,name,ops:[],mirror:true,files:fl.length,created:Date.now(),updated:Date.now()},meta);
      if(i<0)pages.push(pg);else pages[i]=pg;sv()}""", [pid, name, fl, meta])
    pg.wait_for_timeout(150)
