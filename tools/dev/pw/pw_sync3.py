import sys,time,json,base64
sys.path.insert(0,'/tmp/v63fx')
from pwlib import *
exec(open('/tmp/v63fx/pw_sync.py').read().split("with sync_playwright()")[0].split("from pwlib import *")[1])
ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
def wait(pg,js,n=25):
    for i in range(n):
        pg.evaluate("SYNC.flush()");time.sleep(1)
        if pg.evaluate(js):return True
    return False
with sync_playwright() as p:
    bA,cA,A=boot(p,412,860);bB,cB,B=boot(p,412,860)
    setup(A,'A');setup(B,'B')
    # 1) pagina criada no A aparece no B
    add_page(A,'plA','Pagina do PC','lp1')
    A.evaluate("""()=>{const n={id:'prod1',kind:'product',name:'Fones',color:'#22c55e',img:'',items:[{pid:'plA',role:'front',n:1}],created:Date.now(),updated:Date.now()};pages.push(n);sv()}""")
    A.evaluate("SYNC.flush()");time.sleep(3)
    ok('B recebe pagina do PC',wait(B,"pages.some(p=>p.id=='plA')"))
    ok('B recebe produto Fones',wait(B,"pages.some(p=>p.id=='prod1')"))
    ok('B arquivos da pagina',wait(B,"api._fKeys('plA').then(k=>k.length>0)"))
    # 2) pagina criada no B aparece no A
    add_page(B,'plB','Pagina do celular','lp1')
    B.evaluate("SYNC.flush()");time.sleep(3)
    ok('A recebe pagina do celular',wait(A,"pages.some(p=>p.id=='plB')"))
    # 3) A manda para a lixeira -> B esconde
    A.evaluate("()=>{const p=pages.find(x=>x.id=='plA');p.trash=Date.now();p.updated=Date.now();sv()}")
    ok('B ve a lixeira',wait(B,"(pages.find(x=>x.id=='plA')||{}).trash>0"))
    B.evaluate("go('list')");time.sleep(.6)
    ok('B nao lista a pagina excluida',not B.evaluate("document.querySelector('#gr').innerText.includes('Pagina do PC')"))
    # 4) A esvazia a lixeira (exclui de vez) -> B some
    A.evaluate("()=>{trashDrop('plA');sv()}");time.sleep(1)
    ok('B remove de vez',wait(B,"!pages.some(p=>p.id=='plA')",30),B.evaluate("JSON.stringify(SYNC.info())"))
    # 5) produto renomeado/novo item
    A.evaluate("()=>{const q=pages.find(x=>x.id=='prod1');q.name='Fones v2';q.updated=Date.now();sv()}")
    ok('B ve produto renomeado',wait(B,"(pages.find(x=>x.id=='prod1')||{}).name=='Fones v2'"))
    print('erros:',[e for e in A.errs+B.errs if '404' not in e][:5], A.evaluate("JSON.stringify(SYNC.info())"))
    bA.close();bB.close()
