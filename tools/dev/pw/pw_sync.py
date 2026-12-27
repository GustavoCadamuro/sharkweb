import sys,time,json,base64
sys.path.insert(0,'/tmp/v63fx')
from pwlib import *
ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
# Ponto de encontro de verdade: o mesmo api.php que vai para a Hostinger (tirado do main.js), rodando com "php -S".
# Os aparelhos falam com ele por hub(); setup(pg,'A') liga a sincronizacao de um aparelho.
import os,re,subprocess,hashlib,shutil,socket,atexit,urllib.request,urllib.error,urllib.parse
LOG=[]
KEY='k'*24
_H={'p':None,'port':0}
def J(o,st=200):return {'status':st,'b64':base64.b64encode(json.dumps(o).encode()).decode()}
def _php():
    if _H['p']:return
    root='/tmp/v63fx/hub%d'%os.getpid();shutil.rmtree(root,ignore_errors=True)
    d=root+'/home/domains/hub.test/public_html/_sl_abcdef12';os.makedirs(d)
    src=open('/home/claude/sharkweb/desktop/main.js',encoding='utf8').read()
    open(d+'/api.php','wb').write(base64.b64decode(re.search(r"const HUBPHP=Buffer\.from\('([A-Za-z0-9+/=]+)'",src).group(1)))
    open(d+'/config.php','w').write("<?php return ['kh'=>'%s','dir'=>'d_0123456789ab'];"%hashlib.sha256(KEY.encode()).hexdigest())
    s=socket.socket();s.bind(('127.0.0.1',0));_H['port']=s.getsockname()[1];s.close()
    _H['root']=root+'/home/domains/hub.test/public_html'
    _H['p']=subprocess.Popen(['php','-S','127.0.0.1:%d'%_H['port'],'-t',_H['root']],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    atexit.register(lambda:(_H['p'].kill(),shutil.rmtree(root,ignore_errors=True)))
    for i in range(50):
        try:socket.create_connection(('127.0.0.1',_H['port']),.2).close();break
        except OSError:time.sleep(.1)
def huburl():_php();return 'http://127.0.0.1:%d/_sl_abcdef12/api.php'%_H['port']
def php(url,method,body):
    _php();u=urllib.parse.urlparse(url)
    rq=urllib.request.Request('http://127.0.0.1:%d%s?%s'%(_H['port'],u.path,u.query),data=(body if method=='POST' else None),method=method or 'GET',headers={'X-SL-Key':KEY,'Content-Type':'application/octet-stream'})
    try:
        with urllib.request.urlopen(rq,timeout=30) as r:return {'status':r.status,'b64':base64.b64encode(r.read()).decode()}
    except urllib.error.HTTPError as e:return {'status':e.code,'b64':base64.b64encode(e.read()).decode()}
def hub(url,method,b64):
    q=dict(urllib.parse.parse_qsl(urllib.parse.urlparse(url).query));a=q.get('a','');body=base64.b64decode(b64 or '');method=method or 'GET';LOG.append(a)
    if a=='ping':return J({'post':8000000})
    if a=='settings':return J({'data':{},'rev':'1'})
    return php(url,method,body)
def setup(pg,name):
    pg.expose_function('hubcall',lambda url,method,b64:hub(url,method,b64))
    pg.evaluate("()=>{api.shttp=async(o)=>await window.hubcall(o.url,o.method||'GET',o.b64||'')}")
    pg.evaluate("([u,k])=>{cfg.sync={on:true,url:u,key:k};sc();SYNC.start()}",[huburl(),KEY])
    pg.wait_for_timeout(300)
with sync_playwright() as p:
    ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
    def wait(pg,js,n=25):
        for i in range(n):
            pg.evaluate("SYNC.flush()");time.sleep(1)
            if pg.evaluate(js):return True
        return False
    bA,cA,A=boot(p,412,860);bB,cB,B=boot(p,412,860)
    setup(A,'A');setup(B,'B')
    add_page(A,'plA','Pagina A','lp1')
    A.evaluate("SYNC.flush()");time.sleep(2)
    ok('B recebe a pagina do A',wait(B,"pages.some(p=>p.id=='plA'&&!p.stub)"))
    ok('B recebe os arquivos',wait(B,"api._fKeys('plA').then(k=>k.length>0)"))
    ok('sem erro de sincronizacao',not A.evaluate("SYNC.info().err") and not B.evaluate("SYNC.info().err"),A.evaluate("SYNC.info().err")+' | '+B.evaluate("SYNC.info().err"))
    bA.close();bB.close()
