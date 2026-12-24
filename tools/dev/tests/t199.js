/* v63.136: Dashboard: Hoje, Ontem e 7 dias usam a mesma busca (troca na hora), Vendas por horario usa as vendas ja buscadas */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),http=require('http');
const UD='/tmp/e199-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const T=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}),Y=(()=>{const x=new Date(T+'T12:00:00Z');x.setUTCDate(x.getUTCDate()-1);return x.toISOString().slice(0,10)})();
const mk=(id,d,amt,st)=>({id,refId:'R'+id,status:st||'paid',offer_type:'main',baseAmount:String(amt),discount:'0',amount:String(amt),fees:'1',paymentMethod:'pix',createdAt:d+'T10:00:00-03:00',paidAt:st=='waiting_payment'?null:d+'T10:01:00-03:00',product:{name:'P'},customer:{email:id+'@x.com'},commissions:[{type:'producer',commissionValue:amt-1}]});
const L=[mk('a',T,20),mk('b',T,30),mk('c',Y,50),mk('d',Y,10,'refund_requested'),mk('e',Y,7,'waiting_payment')];let calls=0;
http.createServer((req,res)=>{const u=new URL(req.url,'http://x');res.setHeader('content-type','application/json');if(u.pathname=='/public_api/token/'){res.end(JSON.stringify({access_token:'T',expires_in:3600}));return}
if(u.pathname=='/public_api/orders/'){calls++;let R=L.slice();const ot=u.searchParams.get('offer_type');if(ot)R=R.filter(o=>ot.split(',').includes(o.offer_type));const st=u.searchParams.get('status');if(st)R=R.filter(o=>st.toLowerCase().split(',').includes(o.status));res.end(JSON.stringify({count:R.length,next:null,results:R}));return}res.statusCode=404;res.end('{}')}).listen(8933,'127.0.0.1');
process.env.SL_CAKTO_URL='http://127.0.0.1:8933';require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("cfg.ck={id:'a',sec:'b'};dd.per='0';go('dash')");for(let i=0;i<60;i++){await sl(100);if(await ev('!!dd.res&&!dd.busy'))break}
const k0=await ev('JSON.stringify(dd.res.K)');const c0=calls;
const p0=await ev('({rev:dd.res.K.rev,sales:dd.res.K.sales})');ok('Hoje: 2 vendas, líquido 48',p0.sales==2&&Math.abs(p0.rev-48)<1e-6,JSON.stringify(p0));
await ev("dSet('per','1')");const r1=await ev('({res:!!dd.res,busy:dd.busy,rev:dd.res&&dd.res.K.rev,sales:dd.res&&dd.res.K.sales,ref:dd.res&&dd.res.K.refN,pend:dd.res&&dd.res.K.pendN})');
ok('Ontem aparece na hora, sem buscar de novo',r1.res&&!r1.busy&&calls==c0&&r1.sales==1&&Math.abs(r1.rev-49)<1e-6&&r1.ref==1,JSON.stringify(r1)+' buscas '+(calls-c0));
await ev("dSet('per','7')");const r7=await ev('({busy:dd.busy,sales:dd.res&&dd.res.K.sales})');ok('7 dias na hora, sem buscar de novo',!r7.busy&&calls==c0&&r7.sales==3,JSON.stringify(r7));
await sl(600);ok('Vendas por horário sem buscar de novo',calls==c0&&!!(await ev('hrs.raw&&hrs.raw.length')),'buscas '+(calls-c0));
await ev("dd.at=Date.now()-120000;dSet('per','0')");const rb=await ev('({res:!!dd.res})');for(let i=0;i<60;i++){await sl(100);if(await ev('!dd.busy'))break}
ok('mais de 1 min: mostra na hora e atualiza por trás',rb.res&&calls>c0,'buscas '+(calls-c0));
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
