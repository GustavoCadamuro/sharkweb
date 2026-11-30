import sys,time
sys.path.insert(0,'/tmp/v63fx')
from pwlib import *
ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
now=int(time.time()*1000)
OP=lambda v,t:{'op':'attr','path':[1,0],'k':'title','v':v,'t':t,'g':t}
with sync_playwright() as p:
    b,ctx,pg=boot(p,412,860)
    A,B=OP('a',now-9000),OP('b',now-5000)
    pg.evaluate("""(a)=>{window.__a=a}""",[A,B])
    add_page(pg,'pl1','Página publicada','lp1',pub=True,ops=[A,B],pubN=2,url='https://oferta.exemplo.com/',domain='oferta.exemplo.com',dest='ht',addr=1,
             pubOps=[A,B],pubAt=now-3600e3,updated=now-4000,
             pubHist=[{'at':now-86400e3,'ops':[A],'sig':'x'}])
    pg.evaluate("""()=>{const p=pages.find(x=>x.id=='pl1');p.pubSig=sigOf(p.ops);cfg.ht={host:'x',user:'u',pass:'p',tls:0,dir:'/d'};p.htDir=dirFor('oferta.exemplo.com')}""")
    pg.evaluate("render()");time.sleep(.8)
    pg.evaluate("abrir('pl1')");time.sleep(2.5)
    # abre Publicacao
    pg.evaluate("document.querySelector('#dock .dk-more').click()");time.sleep(.6)
    pg.evaluate("[...document.querySelectorAll('.md button,.md .row,.md [onclick]')].find(e=>/Publicação e endereço/.test(e.textContent)).click()");time.sleep(1.0)
    ok('aba Publicacao aberta',pg.evaluate("tab=='pub'"))
    ok('mostra "Voltar para a publicacao de ..."',pg.evaluate("/Voltar para a publicação de/.test((document.querySelector('.pc-back')||{}).textContent||'')"))
    ok('bloco Titulo e compartilhamento fechado e resumido',pg.evaluate("(()=>{const d=document.querySelector('#seob');return !!d&&!d.open&&/usa os da página original/.test(d.textContent)})()"))
    pg.evaluate("document.querySelector('#seob summary').scrollIntoView()");time.sleep(.3)
    pg.screenshot(path='/tmp/v63fx/pub_closed.png')
    pg.tap('#seob summary');time.sleep(1.2)
    ok('abre ao tocar',pg.evaluate("document.querySelector('#seob').open&&!!document.querySelector('#seoT')"))
    pg.fill('#seoT','Método Foco — 7 dias');pg.fill('#seoD','Foque em 7 dias de verdade, com suporte e garantia.');time.sleep(.6)
    # imagem: escolhe um arquivo de verdade pelo seletor
    pg.evaluate("""async()=>{const c=document.createElement('canvas');c.width=900;c.height=500;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,900,500);g.addColorStop(0,'#0b3b8c');g.addColorStop(1,'#22d3ee');x.fillStyle=g;x.fillRect(0,0,900,500);x.fillStyle='#fff';x.font='bold 80px sans-serif';x.fillText('Foco Total',220,280);const b=await new Promise(r=>c.toBlob(r,'image/png'));await seoImg(new File([b],'a.png',{type:'image/png'}),'m');const c2=document.createElement('canvas');c2.width=c2.height=200;const y=c2.getContext('2d');y.fillStyle='#16a34a';y.fillRect(0,0,200,200);y.fillStyle='#fff';y.font='bold 120px sans-serif';y.fillText('F',60,150);const b2=await new Promise(r=>c2.toBlob(r,'image/png'));await seoImg(new File([b2],'i.png',{type:'image/png'}),'i')}""");time.sleep(1.5)
    ok('imagem e icone salvos',pg.evaluate("!!(cur.seo&&cur.seo.m&&cur.seo.i)"),pg.evaluate("cur.seo"))
    ok('previa mostra imagem',pg.evaluate("!!document.querySelector('#seoPv .wai img')&&document.querySelector('#seoPv .wai img').naturalWidth>0"))
    ok('estado: alteracoes nao publicadas',pg.evaluate("dirty()"))
    pg.evaluate("document.querySelector('#seob').scrollIntoView()");time.sleep(.5)
    pg.screenshot(path='/tmp/v63fx/pub_open.png')
    # SEO no que o celular publica (siteFiles do celular)
    inj=pg.evaluate("trkHtml(null,'https://oferta.exemplo.com/')")
    ok('bloco SEO no inject',('<!--slseo' in inj) and 'og:image' in inj,inj[:80])
    h=pg.evaluate("""async(inj)=>{const F=await siteFiles('pl1',inj,[]);const e=F['/index.html'];return new TextDecoder().decode(e)}""",inj) if pg.evaluate("typeof siteFiles")=='function' else None
    print('siteFiles global:',pg.evaluate("typeof siteFiles"))
    # voltar para a anterior: modal de confirmacao
    pg.evaluate("document.querySelector('.pc-back').scrollIntoView({block:'center'})");time.sleep(.3)
    pg.evaluate("window.__hf=[];api.hftp=async a=>{window.__hf.push(a);return{ok:true,live:{state:'ok'}}};0")
    pg.tap('.pc-back');time.sleep(.8)
    ok('pede confirmacao',pg.evaluate("!!document.querySelector('#ac_y')"))
    pg.screenshot(path='/tmp/v63fx/pub_back.png')
    pg.tap('#ac_y');time.sleep(1.5)
    print('HF',pg.evaluate("JSON.stringify(window.__hf).slice(0,300)"), pg.evaluate("(document.querySelector('.ov')||{}).innerText||'sem modal'"))
    ok('publicou a anterior (1 operacao)',pg.evaluate("window.__hf.length==1&&Array.isArray(window.__hf[0].ops)&&window.__hf[0].ops.length==1"),pg.evaluate("window.__hf.map(a=>a.ops&&a.ops.length)"))
    ok('envia o bloco SEO',pg.evaluate("/slseo/.test(window.__hf[0].inject||'')"))
    ok('sem rolagem horizontal',pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
    print('erros:',pg.errs[:6]);b.close()
