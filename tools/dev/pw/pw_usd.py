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
def usd(id,st,utm):
    return dict(id='u'+str(id),refId='U'+str(id),status=st,currency='USD',type='unique',offer_type='main',parent_order='',baseAmount='9.99',discount='0.00',amount='11.86',fees='1.20',commissions=[{'type':'producer','commissionValue':8.79}],paymentMethod='debit_card',createdAt='2026-11-25T02:00:00-03:00',paidAt='2026-11-25T02:00:05-03:00' if st=='paid' else None,product={'name':'Biologia'},customer={'email':'c%s@x.com'%id},utm_source='',utm_medium='',utm_campaign='CAMP1|123' if utm else '',utm_content='',sck=None,countryCode='AR')
USD=[usd(1,'paid',1),usd(2,'paid',0),usd(3,'canceled',1)]
S={'usd':0,'fxfail':1,'fx':0}
def api_route(route):
    u=route.request.url
    if '/public_api/token/' in u: body={'access_token':'T','expires_in':3600}
    else:
        from urllib.parse import urlparse,parse_qs
        q=parse_qs(urlparse(u).query);ot=q.get('offer_type',[None])[0];cu=q.get('currency',[None])[0]
        if cu:
            S['usd']+=1;L=[] if ot else USD+[MAIN]
        else: L=ALL if not ot else [o for o in ALL if o['offer_type'] in ot.split(',')]
        body={'count':len(L),'next':None,'previous':None,'results':L}
    route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},body=json.dumps(body))
def fx_route(route):
    S['fx']+=1
    if S['fxfail']: route.fulfill(status=500,headers={'access-control-allow-origin':'*'},body='x')
    else: route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},body=json.dumps({'USDBRL':{'bid':'5.4000'}}))
Q="api.dash({ck:{id:'a',sec:'b'},mt:null,tt:null,tb:null,gg:null,trk:null,from:'2026-11-24',to:'2026-11-26',lvl:'c'%s})"
with sync_playwright() as p:
    b,ctx,pg=boot(p,390,844)
    ctx.route('https://api.cakto.com.br/**',api_route);ctx.route('https://fx.teste/**',fx_route)
    pg.evaluate("window.SL_FX='https://fx.teste/usd'")
    r=pg.evaluate(Q%'');o=r.get('orders') or [];u=r.get('usd') or {}
    ok('celular sem cotação: as vendas em dólar ficam de fora e vem o aviso (miss=fx, 2 pagas)',len(o)==4 and u.get('miss')=='fx' and u.get('paid')==2 and not [x for x in o if x.get('cur')=='USD'],[len(o),u])
    S['fxfail']=0
    r=pg.evaluate(Q%'');o=r.get('orders') or [];u=r.get('usd') or {};U=[x for x in o if x.get('cur')=='USD']
    ok('celular com cotação 5,40: 3 pedidos em dólar entram (2 pagos), cada pago vale R$ 47,47 (US$ 8,79 que ele recebe)',len(o)==7 and len(U)==3 and all(x['amount']==47.47 and x['usd']==8.79 and x['fx']==5.4 for x in U if x['st']=='paid') and len([x for x in U if x['st']=='paid'])==2,[(x['st'],x['amount'],x.get('usd')) for x in U])
    ok('celular: as vendas em real não mudam (65,80) e o pedido em real que veio na busca de dólar não é contado duas vezes nem convertido',abs(sum(x['amount'] for x in o if x.get('cur')!='USD')-65.8)<0.001 and len([x for x in o if x['ref']=='M1'])==1)
    ok('celular: devolve a cotação usada',u.get('rate')==5.4 and not u.get('miss'),u)
    n0=S['usd'];r=pg.evaluate(Q%',brl:1');o=r.get('orders') or []
    ok('celular, Apex (brl): só as vendas em real e nem pede as de dólar',len(o)==4 and S['usd']==n0 and not r.get('usd'),[len(o),S['usd'],n0])
    t=pg.evaluate("(()=>{dUsd({usd:{n:3,paid:2,rate:5.4,at:Date.now(),src:'teste',miss:''}});return dUsdTxt()})()")
    ok('celular: texto da cotação pronto para a tela',('2 vendas em dólar' in t) and ('5,40' in t),t)
    print(pg.errs)
    b.close()
