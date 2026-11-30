import sys,time
sys.path.insert(0,'/tmp/v63fx')
from pwlib import *
ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
with sync_playwright() as p:
    b,ctx,pg=boot(p,412,860)
    pg.evaluate("render()");time.sleep(.5)
    pg.tap('text=Importar HTML');time.sleep(.4)
    ok('duas opcoes',pg.evaluate("!!document.querySelector('#impc')&&!!document.querySelector('#impf')"))
    pg.screenshot(path='/tmp/v63fx/imp_1.png')
    pg.tap('#impc');time.sleep(.4)
    code="Claro! Aqui está a página:\n```html\n<!DOCTYPE html><html><head><title>Upsell Apostilas</title></head><body><h1>Oferta especial</h1><p>6 apostilas por R$12,90</p></body></html>\n```\nQualquer ajuste me avise."
    pg.fill('#ipc',code);time.sleep(.2)
    pg.screenshot(path='/tmp/v63fx/imp_2.png')
    pg.evaluate("[...document.querySelectorAll('.md button')].find(b=>b.textContent=='Criar página').click()");time.sleep(2.5)
    ok('abriu no editor',pg.evaluate("view=='edit'"))
    ok('nome do titulo',pg.evaluate("cur.name")=='Upsell Apostilas',pg.evaluate("cur.name"))
    h=pg.evaluate("(async()=>(await api.mhtml({id:cur.id})).html)()")
    ok('html salvo sem texto do chat','Oferta especial' in h and 'Claro!' not in h and '```' not in h)
    pg.evaluate("go('list')");time.sleep(.5)
    pg.tap('text=Importar HTML');pg.tap('#impc');pg.evaluate("[...document.querySelectorAll('.md button')].find(b=>b.textContent=='Criar página').click()");time.sleep(.4)
    ok('avisa vazio',pg.evaluate("getComputedStyle(document.querySelector('#ipe')).display")=='block')
    print('erros:',[e for e in pg.errs if '404' not in e][:4]);b.close()
