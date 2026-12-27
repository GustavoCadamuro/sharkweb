// Auditoria Cakto com servidor falso: duplicados na paginação, boleto pago tarde, reembolso pedido, 429, recusadas
const http=require('http');const fs=require('fs');
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
const iso=(d,h)=>d+'T'+h+':00:00-03:00';
const addD=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const O=(id,st,amt,created,paid,extra)=>Object.assign({id,refId:id,status:st,amount:String(amt),fees:String(+(amt*.0749).toFixed(2)),createdAt:created,paidAt:paid,paymentMethod:'pix',product:{name:'ProvaFlash'},utm_campaign:'Camp|120300001',countryCode:'BR'},extra||{});
const all=[O('a1','paid',97,iso(today,'10'),iso(today,'10')),O('a2','paid',47,iso(today,'09'),iso(today,'09')),O('a3','refund_requested',97,iso(today,'08'),iso(today,'08')),O('a4','waiting_payment',97,iso(today,'07'),null),O('a5','refused',97,iso(today,'06'),null),O('a6','processing',97,iso(today,'05'),null),O('a7','refunded',97,iso(addD(today,-1),'10'),iso(addD(today,-1),'10'),{refundedAt:iso(today,'03')}),O('late','paid',197,iso(addD(today,-12),'10'),iso(today,'11'))];
all.sort((a,b)=>(b.createdAt>a.createdAt?1:-1));
let calls=0,hit429=0;
const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://x');res.setHeader('content-type','application/json');
 if(u.pathname.endsWith('/token/')){res.end(JSON.stringify({access_token:'t',expires_in:36000}));return}
 calls++;if(calls==2&&!hit429){hit429=1;res.statusCode=429;res.end('{"detail":"throttled"}');return}
 const pg=+(u.searchParams.get('page')||1),lim=+(u.searchParams.get('limit')||100);let list=all.slice();
 if(u.searchParams.get('paidAt__gte')){const st=(u.searchParams.get('status')||'').split(',');list=all.filter(o=>o.paidAt&&st.includes(o.status)&&o.paidAt>=u.searchParams.get('paidAt__gte'));list.sort((a,b)=>b.paidAt>a.paidAt?1:-1)}
 // pagina de 3 em 3, repetindo 1 item entre páginas (pedido novo deslocou a lista)
 const SZ=3,start=Math.max(0,(pg-1)*SZ-(pg>1?1:0)),slice=list.slice(start,start+SZ);
 const next=(pg*SZ<list.length)?'http://127.0.0.1:'+srv.address().port+u.pathname+'?'+new URLSearchParams([...u.searchParams.entries()].filter(e=>e[0]!='page').concat([['page',pg+1]])).toString():null;
 res.end(JSON.stringify({count:list.length,next,previous:null,results:slice}))});
srv.listen(0,'127.0.0.1',()=>{process.env.SL_CAKTO_URL='http://127.0.0.1:'+srv.address().port;
const{app,BrowserWindow}=require('electron');const UD='/tmp/e122-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);fs.writeFileSync(UD+'/pages.json','[]');
const sl=t=>new Promise(r=>setTimeout(r,t));const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
require('/home/claude/sharkweb/desktop/main.js');
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
const ev=c=>w.webContents.executeJavaScript(c);
const r=await ev(`api.dash({ck:{id:'x',sec:'y'},mt:null,tt:null,tb:null,gg:null,trk:null,from:'${today}',to:'${today}',lvl:'c'})`);
const o=r.orders||[];console.log('INFO pedidos recebidos',o.length,r.err&&JSON.stringify(r.err));
ok('sem erro, mesmo com 429 no meio',!(r.err&&r.err.ck)&&hit429==1);
ok('pedidos repetidos pela paginação entram só uma vez',new Set(o.map(x=>x.id)).size==o.length);
ok('boleto/pix pago tarde (criado há 12 dias) entra',o.some(x=>x.id=='late'&&x.st=='paid'));
ok('reembolso pedido sai das vendas e entra nos reembolsos (regra da v63.136)',o.find(x=>x.id=='a3')&&o.find(x=>x.id=='a3').st=='refunded');
ok('país do comprador vem junto',o.every(x=>x.cc=='BR'));
// cálculo no painel
const K=JSON.parse(await ev(`(()=>{dd.raw={orders:${JSON.stringify(o)},ads:[],trk:null,err:{},lvl:'c'};const R=dcalc(dd.raw,'${today}','${today}');return JSON.stringify({sales:R.K.sales,rev:R.K.rev,pend:R.K.pendN,refu:R.K.refuN,refN:R.K.refN})})()`));
ok('vendas de hoje = 2 (a1,a2) + a "late" = 3',K.sales==3,JSON.stringify(K));
ok('faturamento liquido = (97+47+197) menos as taxas = 315,45',Math.abs(K.rev-315.45)<0.01,K.rev);
ok('pendente = 1',K.pend==1);
ok('recusadas = 1 (processando não conta como recusada)',K.refu==1,K.refu);
ok('reembolsos de hoje = 2 (o de ontem devolvido hoje + o pedido de hoje)',K.refN==2,K.refN);
// dedupe no painel (mesmo pedido duas vezes)
const K2=JSON.parse(await ev(`(()=>{const x=${JSON.stringify(o)};const R=dcalc({orders:x.concat(x),ads:[],trk:null,err:{},lvl:'c'},'${today}','${today}');return JSON.stringify({sales:R.K.sales})})()`));
ok('mesmo pedido duplicado não soma duas vezes',K2.sales==3,JSON.stringify(K2));
}catch(e){console.log('ERR',e)}app.exit(0);srv.close()})});
