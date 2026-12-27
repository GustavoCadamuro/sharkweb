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
    else:
        from urllib.parse import urlparse,parse_qs
        q=parse_qs(urlparse(u).query);ot=q.get('offer_type',[None])[0]
        L=ALL if not ot else [o for o in ALL if o['offer_type'] in ot.split(',')]
        body={'count':len(L),'next':None,'previous':None,'results':L}
    route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},body=json.dumps(body))
with sync_playwright() as p:
    b,ctx,pg=boot(p,390,844)
    ctx.route('https://api.cakto.com.br/**',api_route)
    r=pg.evaluate("api.dash({ck:{id:'a',sec:'b'},mt:null,tt:null,tb:null,gg:null,trk:null,from:'2026-11-24',to:'2026-11-26',lvl:'c'})")
    o=r.get('orders') or []
    print([ (x['prod'],x['amount'],x['camp']) for x in o], r.get('err'))
    ok('celular: 4 pedidos (principal+bump+upsell+downsell)',len(o)==4,len(o))
    ok('celular: soma liquida 65,80 (69,80 menos R$ 1 de taxa em cada um dos 4; regra da v63.136)',abs(sum(x['amount'] for x in o)-65.8)<0.001,sum(x['amount'] for x in o))
    ok('celular: extras herdam a campanha',all(x['camp']=='CAMP1|123' for x in o),[x['camp'] for x in o])
    print(pg.errs)
    b.close()
