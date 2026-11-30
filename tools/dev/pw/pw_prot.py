import sys,time,json
sys.path.insert(0,'/tmp/v63fx')
from pwlib import *
ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
with sync_playwright() as p:
    b,ctx,pg=boot(p,412,860)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    add_page(pg,'pi1','Imgs','imgs',ops=[])
    pg.evaluate("render()");time.sleep(.8)
    ok('celular: sem aviso de renovação no menu',pg.evaluate("(()=>{const e=document.querySelector('#hsw');return !e||getComputedStyle(e).display=='none'||e.innerHTML==''})()"))
    pg.evaluate("abrir('pi1')");time.sleep(3)
    # menu Mais
    pg.evaluate("document.querySelector('[data-k=more],#mmore,.mtab[data-k=more]')&&document.querySelector('[data-k=more],#mmore,.mtab[data-k=more]').click()");time.sleep(.6)
    rows=pg.evaluate("[...document.querySelectorAll('.mrow')].map(r=>r.innerText.replace(/\\n/g,' / '))")
    print(rows)
    ok('linha Proteção do site no Mais',any('Proteção do site' in r for r in rows))
    pg.evaluate("[...document.querySelectorAll('.mrow')].find(r=>/Proteção do site/.test(r.innerText)).click()");time.sleep(.8)
    ok('modal abriu',pg.evaluate("document.querySelector('.md h3')&&document.querySelector('.md h3').textContent")=='Proteção do site')
    ok('3 chaves',pg.evaluate("document.querySelectorAll('.md .psw').length")==3)
    ok('padrão baixar ON/zoom OFF/print OFF',pg.evaluate("JSON.stringify([...document.querySelectorAll('.md .psw')].map(x=>x.checked))")=='[true,false,false]')
    pg.screenshot(path='/tmp/v63fx/prot_m.png')
    # alternar zoom pelo toque na linha
    pg.evaluate("document.querySelectorAll('.md .prr')[1].click()");time.sleep(.4)
    ok('zoom ligou e salvou',pg.evaluate("cur.prot&&cur.prot.zm")==1)
    ok('inject reflete',pg.evaluate("/\"zm\":1/.test(trkHtml(cur,''))"))
    ok('sem erros',not errs,errs)
    # config no celular não mostra bloco Hostinger renovação
    pg.evaluate("document.querySelector('.md .row button').click()")
    pg.evaluate("sair&&sair()");time.sleep(.6);pg.evaluate("go('cfg')");time.sleep(.6)
    ok('config do celular sem bloco de renovação',pg.evaluate("!document.querySelector('#hss')"))
    b.close()
