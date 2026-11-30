import sys,time,json,base64
sys.path.insert(0,'/tmp/v63fx')
from pwlib import *
src=open('/tmp/v63fx/pw_sync.py').read().split("with sync_playwright()")[0].split("from pwlib import *")[1]
src=src.replace("if a=='ping':return J({'post':8000000})","if a=='ping':return J({'ok':1,'v':4,'post':8000000})")
exec(src)
ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
with sync_playwright() as p:
    bA,cA,A=boot(p,412,860);bB,cB,B=boot(p,412,860)
    # A = "PC" ativado ; B = celular sem conexão
    setup(A,'A')
    add_page(A,'plA','Pagina do PC','lp1')
    A.evaluate("""()=>{pages.push({id:'prod1',kind:'product',name:'Fones',color:'#22c55e',img:'',items:[{pid:'plA',role:'front',n:1}],created:Date.now(),updated:Date.now()});sv()}""")
    A.evaluate("SYNC.flush()");time.sleep(3)
    code=A.evaluate("SYNC.encode(cfg.sync)")
    B.expose_function('hubcall',lambda url,method,b64:hub(url,method,b64))
    B.evaluate("()=>{api.shttp=async(o)=>await window.hubcall(o.url,o.method,o.b64)}")
    B.evaluate("render()");time.sleep(1)
    ok('B: pilula amarela',B.evaluate("document.querySelector('#syncs').className.includes('off')"),B.evaluate("document.querySelector('#syncs').textContent"))
    ok('B: cartão Conectar',B.evaluate("!!document.querySelector('.syk')"))
    B.screenshot(path='/tmp/v63fx/sy_off.png')
    # toque na pílula abre o assistente
    B.evaluate("document.querySelector('#syncs').click()");time.sleep(.6)
    ok('B: assistente aberto',B.evaluate("!!document.querySelector('#syc2')"))
    B.screenshot(path='/tmp/v63fx/sy_wiz.png')
    # código errado
    B.evaluate("document.querySelector('#syc2').value='abc'");B.evaluate("document.querySelector('#sywg').click()");time.sleep(.8)
    ok('B: código inválido avisa',B.evaluate("document.querySelector('#sywm').textContent").startswith('Não achei'),B.evaluate("document.querySelector('#sywm').textContent"))
    # mensagem do WhatsApp com texto em volta
    B.evaluate("document.querySelector('#syc2').value=%s"%json.dumps("Oi, o código é: "+code+" valeu"))
    B.evaluate("document.querySelector('#sywg').click()");time.sleep(2)
    ok('B: modal fechou',B.evaluate("!document.querySelector('#syc2')"))
    ok('B: sync ligada',B.evaluate("!!(cfg.sync&&cfg.sync.on&&cfg.sync.key)"))
    ok('B: cartão sumiu',B.evaluate("!document.querySelector('.syk')"))
    for i in range(25):
        B.evaluate("SYNC.flush()");time.sleep(1)
        if B.evaluate("pages.some(p=>p.id=='plA')&&pages.some(p=>p.id=='prod1')"):break
    ok('B recebeu página e produto',B.evaluate("pages.some(p=>p.id=='plA')&&pages.some(p=>p.id=='prod1')"))
    for i in range(30):
        if not B.evaluate("SYNC.info().busy"):break
        time.sleep(1)
    B.evaluate("render()");time.sleep(1.2)
    t=B.evaluate("document.querySelector('#syncs').textContent");print(t)
    g=False
    for i in range(40):
        B.evaluate("syncUi()")
        if B.evaluate("document.querySelector('#syncs').className.includes('ok')"):g=True;break
        time.sleep(.5)
    ok('B: pílula verde (em algum momento)',g,B.evaluate("document.querySelector('#syncs').className"))
    B.screenshot(path='/tmp/v63fx/sy_ok.png')
    # código de servidor que não responde
    B.evaluate("cfg.sync={on:0};sc();SYNC.stop();render()");time.sleep(.5)
    B.evaluate("api.shttp=async()=>({status:0,error:'sem rede'})")
    B.evaluate("syncWiz()");time.sleep(.5)
    B.evaluate("document.querySelector('#syc2').value=%s"%json.dumps(code));B.evaluate("document.querySelector('#sywg').click()");time.sleep(2.5)
    m=B.evaluate("document.querySelector('#sywm')&&document.querySelector('#sywm').textContent");print('erro rede:',m)
    ok('B: sem rede avisa e não liga',m and 'Não consegui conectar' in m and not B.evaluate("!!(cfg.sync&&cfg.sync.on)"))
    print([e for e in A.errs+B.errs if '404' not in e][:5])
    bA.close();bB.close()
