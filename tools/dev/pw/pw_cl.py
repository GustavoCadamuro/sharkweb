import sys,time
sys.path.insert(0,'/tmp/v63fx')
from pwlib import *
ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
PATH="""(sel)=>{const d=document.querySelector('#fr').contentDocument;const e=d.querySelector(sel);const p=[];let x=e;while(x&&x!==d.body){p.unshift([...x.parentElement.children].indexOf(x));x=x.parentElement}return p}"""
with sync_playwright() as p:
    b,ctx,pg=boot(p,412,860)
    pg.context.grant_permissions(['clipboard-read','clipboard-write'])
    add_page(pg,'pl1','P','rnd',ops=[])
    pg.evaluate("render()");time.sleep(.8);pg.evaluate("abrir('pl1')");time.sleep(2.5)
    pg.locator('text=Claude >> visible=true').last.tap();time.sleep(1.2)
    pg.screenshot(path='/tmp/v63fx/cl_0.png')
    ok('lista campos',pg.evaluate("phList.length")==2,pg.evaluate("phList.map(x=>x.txt)"))
    pg.tap('.clch button:first-child');time.sleep(.2)
    ok('chip preenche',len(pg.evaluate("$('#brgq').value"))>10)
    pg.tap('#brgc');time.sleep(.8)
    clip=pg.evaluate("navigator.clipboard.readText()")
    ok('copiou pagina inteira',clip.startswith('Você é o editor técnico') and '<codigo' in clip,clip[:40])
    # selecionar elemento tocando na pagina real
    pg.touchscreen.tap(206,160);time.sleep(.8);print('apos tocar na pagina',pg.evaluate('[tab,!!si]'));pg.screenshot(path='/tmp/v63fx/cl_1.png')
    for k in range(2):
        if pg.evaluate('tab')!='ai' or not pg.evaluate("!!document.querySelector('#brgc')&&document.querySelector('#brgc').offsetParent"):pg.touchscreen.tap(206,837);time.sleep(1)
    print(pg.evaluate("[tab,clMode(),document.querySelector('#clctx')&&document.querySelector('#clctx').textContent]"));pg.screenshot(path='/tmp/v63fx/cl_1b.png')
    pg.tap('#brgc');time.sleep(.8)
    clip=pg.evaluate("navigator.clipboard.readText()")
    ok('copiou parte',('<selecionados>' in clip),clip[:30])
    # colar resposta
    pg.evaluate("navigator.clipboard.writeText('[[TROCAR]]\\n<p>[CONDIÇÃO DE PAGAMENTO]\\n[[POR]]\\n<p>12x de 1,90\\n[[FIM]]')")
    pg.locator('text=Colar a resposta').tap();time.sleep(.8);pg.screenshot(path='/tmp/v63fx/cl_2.png')
    print('prefill:',pg.evaluate("document.querySelector('#brgt')&&document.querySelector('#brgt').value.slice(0,30)"))
    print(pg.errs)
