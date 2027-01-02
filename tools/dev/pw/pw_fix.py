import sys,time
sys.path.insert(0,'/tmp/v63fx')
from pwlib import *
ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
def touch(cdp,typ,x,y):
    cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':([{'x':x,'y':y}] if typ!='touchEnd' else [])})
def center(pg,sel):
    r=pg.evaluate("(s)=>{const e=document.querySelector(s);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]}",sel);return r
with sync_playwright() as p:
    b,ctx,pg=boot(p,412,860)
    cdp=ctx.new_cdp_session(pg)
    for i,n in enumerate(['Front A','Upsell B','Solta C']):
        add_page(pg,'pl%d'%i,n,'lp1')
    pg.evaluate("""pages.push({id:'r1',kind:'product',name:'Prod 1',items:[{pid:'pl0',role:'front'},{pid:'pl1',role:'up'}],updated:3},{id:'r2',kind:'product',name:'Prod 2',items:[{pid:'pl2',role:'front'}],updated:2},{id:'r3',kind:'product',name:'Prod 3',items:[],updated:1});sv();go('prod')""");time.sleep(.8)
    order=lambda:pg.evaluate("[...document.querySelectorAll('.pdg .pdc')].map(c=>c.dataset.id).join(',')")
    ok('ordem inicial',order()=='r1,r2,r3',order())
    x,y,w,h=center(pg,'.pdc[data-id="r3"]')
    touch(cdp,'touchStart',x,y);time.sleep(.55);touch(cdp,'touchEnd',x,y);time.sleep(.3)
    ok('segurar abre o menu',pg.evaluate("!!document.querySelector('#lmenu')"))
    pg.screenshot(path='/tmp/v63fx/fix_menu.png')
    pg.tap('#lmenu button:has-text("Fixar")');time.sleep(.4)
    ok('fixou no topo',order()=='r3,r1,r2',order())
    ok('não abriu o produto sem querer',pg.evaluate("view=='prod'"))
    # toque curto abre o produto
    x,y,w,h=center(pg,'.pdc[data-id="r2"]');pg.tap('.pdc[data-id="r2"] .pdt');time.sleep(.6)
    ok('toque normal abre o produto',pg.evaluate("view=='pv'"))
    pg.evaluate("go('prod')");time.sleep(.5)
    # arrastar r2 para antes de r1
    x,y,w,h=center(pg,'.pdc[data-id="r2"]');x2,y2,_,_=center(pg,'.pdc[data-id="r1"]')
    x,y,w,h=center(pg,'.pdc[data-id="r2"]')
    touch(cdp,'touchStart',x,y);time.sleep(.5)
    for k in range(1,7):
        touch(cdp,'touchMove',x,y+(y2-y)*k/6-6);time.sleep(.04)
    touch(cdp,'touchEnd',x,y2-6);time.sleep(.4)
    print(order())
    ok('arrastar muda a ordem',order()!='r3,r1,r2',order())
    # duplicar pelo menu
    x,y,w,h=center(pg,'.pdc[data-id="r1"]')
    touch(cdp,'touchStart',x,y);time.sleep(.55);touch(cdp,'touchEnd',x,y);time.sleep(.3)
    pg.tap('#lmenu button:has-text("Duplicar")');time.sleep(.5)
    if pg.evaluate("!!document.querySelector('#ac_y')"):pg.tap('#ac_y')  # v63.148: no celular duplicar pede confirmacao
    time.sleep(2.5)
    ok("produto duplicado",pg.evaluate("prodL().some(p=>/Prod 1 \\(cópia\\)/.test(p.name))"))
    # paginas
    pg.evaluate("go('list')");time.sleep(.8)
    x,y,w,h=center(pg,'#gr .card[data-id="pl2"] .pv')
    touch(cdp,'touchStart',x,y);time.sleep(.6);touch(cdp,'touchEnd',x,y);time.sleep(.9)  # o toque logo depois de soltar o dedo (menos de ~0,5 s) e ignorado de proposito; com a maquina carregada 0,3 s nao bastava
    ok('páginas: segurar abre o menu',pg.evaluate("!!document.querySelector('#lmenu')"))
    pg.tap('#lmenu button:has-text("Fixar")');time.sleep(.9)
    ok('página fixada primeiro',pg.evaluate("document.querySelector('#gr .card').dataset.id")=='pl2',pg.evaluate("[...document.querySelectorAll('#gr .card')].map(c=>c.dataset.id).join(',')"))
    ok('segurar não abriu a página',pg.evaluate("view=='list'"))
    pg.screenshot(path='/tmp/v63fx/fix_pages.png')
    pg.evaluate("cfg.sync={on:1,url:'https://loja.exemplo.com/s.php',key:'k',dom:'loja.exemplo.com'};sc();go('cfg')");time.sleep(1)
    ov=pg.evaluate("(()=>{const o=[];document.querySelectorAll('#main .box *').forEach(e=>{const r=e.getBoundingClientRect(),b=e.closest('.box').getBoundingClientRect();if(r.width&&(r.right>b.right+.5||r.left<b.left-.5))o.push(e.tagName+' '+(e.textContent||'').trim().slice(0,20))});return o})()")
    ok('configurações: nenhum botão fora do cartão (celular)',not ov,ov)
    ok('sem erros de JS',not [e for e in pg.errs if e.startswith('PE')],pg.errs[:3])
    b.close()
