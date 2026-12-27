import sys,time,json
sys.path.insert(0,'/tmp/v63fx')
from pwlib import *
ok=lambda n,c,x='':print(('OK   ' if c else 'FAIL ')+n+((' '+str(x)) if x!='' else ''))
def mk(id,ref,ot,par,amt,prod,**kw):
    d=dict(id=id,refId=ref,status='paid',type='unique',offer_type=ot,parent_order=par,baseAmount=str(amt),discount='0.00',amount=None if amt is None else str(amt),fees='1.00',paymentMethod='pix',createdAt='2026-11-25T01:00:00-03:00',paidAt='2026-11-25T01:00:05-03:00',product={'name':prod},customer={'email':'ana@x.com'},utm_source='',utm_medium='',utm_campaign='',utm_content='',sck=None)
    d.update(kw);return d
MAIN=mk('o1','M1','main','',16,'Produto A',utm_source='fb',utm_campaign='CAMP1|123',utm_medium='set|9',utm_content='ad|7')
BUMP=mk('o2','B1','orderbump','M1',16,'Bump B')
UP=mk('o3','U1','upsell','M1',None,'Upsell U',baseAmount='27.90',createdAt='2026-11-25T01:04:00-03:00',paidAt='2026-11-25T01:04:03-03:00')
DOWN=mk('o4','D1','downsell','U1',9.9,'Downsell D',createdAt='2026-11-25T01:05:00-03:00',paidAt='2026-11-25T01:05:03-03:00')
ALL=[MAIN,BUMP,UP,DOWN]
def api_route(route):
    u=route.request.url
    if '/public_api/token/' in u: body={'access_token':'T','expires_in':3600}
    elif 'page=2' in u: body={'count':1,'next':None,'previous':None,'results':[mk('o9','M9','main','',20,'Produto A',utm_source='fb',utm_campaign='CAMP1|123')]}
    elif 'paidAt__gte' in u or 'offer_type' in u: body={'count':0,'next':None,'previous':None,'results':[]}
    else: body={'count':2,'next':'http://api.cakto.com.br/public_api/orders/?page=2&limit=100','previous':None,'results':[MAIN]}  # count = total de verdade (a leitura da v63.136 usa ele para saber quantas paginas buscar)
    route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},body=json.dumps(body))
with sync_playwright() as p:
    b,ctx,pg=boot(p,390,844)
    ctx.route('https://api.cakto.com.br/**',api_route)
    blocked=[]
    ctx.route('http://api.cakto.com.br/**',lambda r:(blocked.append(r.request.url),r.abort()))
    r=pg.evaluate("api.dash({ck:{id:'a',sec:'b'},mt:null,tt:null,tb:null,gg:null,trk:null,from:'2026-11-24',to:'2026-11-26',lvl:'c'})")
    o=r.get('orders') or []
    ok('celular: segunda página da Cakto (link http) é lida por https',len(o)==2 and not blocked,(len(o),blocked,r.get('err')))
    ok('celular: sem erro da Cakto',not (r.get('err') or {}).get('ck'),r.get('err'))
    pg.evaluate("cfg.ck=null;cfg.mt=null;dd.demo=0;USG.d=null;dDemo(1);go('dash')");time.sleep(2.2)
    ok('Painel do celular: cartão do uso do Claude (sem dado) lá embaixo',pg.evaluate("(()=>{const e=document.getElementById('usgd');return !!e&&/Sem dado/.test(e.innerText)&&e.getBoundingClientRect().height>60})()"))
    pg.evaluate("SYNCO.shareIn({usg:{u:.42,reset:Date.now()+4*864e5,at:Date.now()-120000,a:0},doms:[]})");time.sleep(.4)
    ok('anel recebe o uso vindo do computador',pg.evaluate("(()=>{const e=document.getElementById('usgd');return /42%/.test(e.innerHTML)&&/2 min/.test(e.innerText)&&!!e.querySelector('circle[stroke-dasharray]')})()"))
    pg.evaluate("document.getElementById('usgd').scrollIntoView()");time.sleep(.3)
    pg.screenshot(path='/tmp/v65a.png')
    ok('sem rolagem lateral',pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
    b.close()
