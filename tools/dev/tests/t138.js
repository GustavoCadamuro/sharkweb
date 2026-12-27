const{app,BrowserWindow}=require('electron');const fs=require('fs'),http=require('http');
const UD='/tmp/e138-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
/* v63.152: o teste sobe sozinho o servidor do rastreamento (php na porta 8931). Antes dependia de alguem ter ligado a mao; sem ele o teste travava no meio e ninguem via. */
const PHPS=require('child_process').spawn('php',['-S','127.0.0.1:8931','-t','/tmp/slw/php1'],{stdio:'ignore'});PHPS.on('error',()=>{});
const MODE=process.env.MODE||'all'; // all = API lista tudo | main = API padrao so lista principal (extras so pelo filtro offer_type)
const mk=(id,ref,ot,par,amt,prod,extra)=>Object.assign({id,refId:ref,status:'paid',type:'unique',offer_type:ot,parent_order:par,baseAmount:String(amt),discount:'0.00',amount:String(amt),fees:'1.00',paymentMethod:'pix',createdAt:'2026-11-25T01:00:00-03:00',paidAt:'2026-11-25T01:00:05-03:00',product:{name:prod},customer:{email:'ana@x.com'},utm_source:'',utm_medium:'',utm_campaign:'',utm_content:'',sck:null},extra||{});
const MAIN=mk('o1','M1','main','',16,'Produto A',{utm_source:'fb',utm_campaign:'CAMP1|123',utm_medium:'set|9',utm_content:'ad|7'});
const BUMP=mk('o2','B1','orderbump','M1',16,'Bump B');
const UP=mk('o3','U1','upsell','M1',null,'Upsell U',{baseAmount:'27.90',amount:null,createdAt:'2026-11-25T01:04:00-03:00',paidAt:'2026-11-25T01:04:03-03:00'});
const DOWN=mk('o4','D1','downsell','U1',9.9,'Downsell D',{createdAt:'2026-11-25T01:05:00-03:00',paidAt:'2026-11-25T01:05:03-03:00'});
const OTHER=mk('o5','M2','main','',16,'Produto A',{customer:{email:'bia@x.com'},utm_source:'fb',utm_campaign:'CAMP2|456',createdAt:'2026-11-25T02:00:00-03:00',paidAt:'2026-11-25T02:00:05-03:00'});
const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://x');res.setHeader('content-type','application/json');
 if(u.pathname=='/public_api/token/'){res.end(JSON.stringify({access_token:'T',expires_in:3600}));return}
 if(u.pathname=='/public_api/orders/'){const ot=u.searchParams.get('offer_type');let L=[MAIN,BUMP,UP,DOWN,OTHER];if(MODE=='main'&&!ot)L=L.filter(o=>o.offer_type=='main');if(MODE=='none')L=L.filter(o=>o.offer_type=='main');if(ot){const s=ot.split(',');L=L.filter(o=>s.includes(o.offer_type))}
  const ord=u.searchParams.get('ordering')||'';L=L.slice().sort((a,b)=>String(b[ord.includes('paid')?'paidAt':'createdAt']).localeCompare(String(a[ord.includes('paid')?'paidAt':'createdAt'])));res.end(JSON.stringify({count:L.length,next:null,previous:null,results:L}));return}
 res.statusCode=404;res.end('{}')}).listen(8932,'127.0.0.1');
process.env.SL_CAKTO_URL='http://127.0.0.1:8932';
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=2&&!/Electron Security|sandbox/.test(m))console.log('CONSOLE',l,m.slice(0,300))});await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const run=async(label,trk)=>{const r=await ev(`api.dash({ck:{id:'a',sec:'b'},mt:null,tt:null,tb:null,gg:null,trk:${JSON.stringify(trk)},from:'2026-11-24',to:'2026-11-26',lvl:'c'})`);
 const o=r.orders||[];console.log(label,'pedidos:',o.map(x=>x.prod+':'+x.amount+(x.camp?'['+x.camp+']':'[-]')).join(' | '),'err',JSON.stringify(r.err));
 const res=await ev(`(()=>{const raw=${JSON.stringify(r)};raw.ads=[];const x=dcalc(raw,'2026-11-25','2026-11-25');return{rev:x.K.rev,sales:x.K.sales,rows:x.rows.map(c=>({n:c.name,rev:c.rev,sales:c.sales}))}})()`);console.log(label,'dcalc',JSON.stringify(res));return{o,res}};
const A=await run('[API]',null);
ok('API: faturamento liquido = (16+16+27,90+9,90+16) - 5 taxas',Math.abs(A.res.rev-80.8)<0.001,A.res.rev);
ok('API: 5 vendas',A.res.sales==5,A.res.sales);
const c1=A.res.rows.find(r=>/CAMP1/.test(r.n)||r.n=='Campanha 123'||/123/.test(r.n));
ok('API: extras entram na campanha do principal (69,80 - 4 taxas = 65,80 liquido)',c1&&Math.abs(c1.rev-65.8)<0.001&&c1.sales==4,JSON.stringify(c1));
ok('API: nada ficou em "(sem UTM)"',!A.res.rows.some(r=>/sem UTM/.test(r.n)),JSON.stringify(A.res.rows.map(r=>r.n)));
const PHPD='/tmp/slw/php1/_slt/data/orders.jsonl';fs.writeFileSync(PHPD,'');
const post=b=>new Promise((r,no)=>{const q=http.request({host:'127.0.0.1',port:8931,path:'/_slt/h.php?p=cakto&s=HS1',method:'POST',headers:{'content-type':'application/json'}},x=>{x.resume();x.on('end',r)});q.on('error',e=>no(new Error('servidor do rastreamento (php 8931) nao respondeu: '+e.message)));q.end(JSON.stringify(b))});
for(let i=0;i<40;i++){const up=await new Promise(r=>{const q=http.get('http://127.0.0.1:8931/_slt/r.php',x=>{x.resume();r(true)});q.on('error',()=>r(false))});if(up)break;await sl(150)}
const W=o=>({id:o.id,refId:o.refId,status:'paid',offer_type:o.offer_type,parent_order:o.parent_order,baseAmount:o.baseAmount,amount:o.amount,fees:1,paymentMethod:'pix',customer:o.customer,product:o.product,utm_source:o.utm_source||null,utm_campaign:o.utm_campaign||null,utm_medium:o.utm_medium||null,utm_content:o.utm_content||null,createdAt:o.createdAt,paidAt:o.paidAt});
await post({event:'purchase_approved',data:[W(MAIN),W(BUMP),W(UP),W(DOWN)]});
const B=await run('[API+TRK]',{dom:'http://127.0.0.1:8931',tok:'tok1234567890123456789012345678'});
ok(MODE+' API+rastreamento (V2): sem repetir e sem perder (80,80 liquido = 85,80 menos 5 taxas / 5 vendas)',Math.abs(B.res.rev-80.8)<0.001&&B.res.sales==5,B.res.rev+' / '+B.res.sales);
if(MODE=='all'){
 fs.writeFileSync(PHPD,'');for(const o of [MAIN,BUMP,UP,DOWN])await post({event:'purchase_approved',data:W(o)});
 const r=await ev(`api.dash({ck:null,mt:null,tt:null,tb:null,gg:null,trk:${JSON.stringify({dom:'http://127.0.0.1:8931',tok:'tok1234567890123456789012345678'})},from:'2026-11-24',to:'2026-11-26',lvl:'c'})`);
 const res=await ev(`(()=>{const raw=${JSON.stringify(r)};raw.ads=[];const x=dcalc(raw,'2026-11-25','2026-11-25');return{rev:x.K.rev,sales:x.K.sales,rows:x.rows.map(c=>({n:c.name,rev:c.rev,sales:c.sales}))}})()`);
 console.log('[TRK so, eventos separados]',JSON.stringify(res));
 ok('so rastreamento (um webhook por pedido): soma tudo e atribui a mesma campanha',Math.abs(res.rev-69.8)<0.001&&res.sales==4&&res.rows.length==1&&/CAMP1/.test(res.rows[0].n),JSON.stringify(res.rows));
 // principal sem UTM (organico): extras continuam contando no total, sem quebrar
 fs.writeFileSync(PHPD,'');const MO=Object.assign({},MAIN,{utm_source:null,utm_campaign:null,utm_medium:null,utm_content:null});for(const o of [MO,BUMP])await post({event:'purchase_approved',data:W(o)});
 const r2=await ev(`api.dash({ck:null,mt:null,tt:null,tb:null,gg:null,trk:${JSON.stringify({dom:'http://127.0.0.1:8931',tok:'tok1234567890123456789012345678'})},from:'2026-11-24',to:'2026-11-26',lvl:'c'})`);
 const res2=await ev(`(()=>{const raw=${JSON.stringify(r2)};raw.ads=[];const x=dcalc(raw,'2026-11-25','2026-11-25');return{rev:x.K.rev,sales:x.K.sales}})()`);
 ok('principal sem UTM: total continua 32',Math.abs(res2.rev-32)<0.001&&res2.sales==2,JSON.stringify(res2));
}
}catch(e){console.log('ERR ',e&&e.message||e)}try{PHPS.kill()}catch{}srv.close();app.exit(0)});
