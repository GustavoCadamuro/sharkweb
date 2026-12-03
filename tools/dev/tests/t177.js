/* v63.95: Atualizar das Campanhas: Cakto + Facebook + 4 buscas da Cakto ao mesmo tempo (mesmo resultado, bem mais rapido) */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),http=require('http');
const UD='/tmp/e177-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([]));
const D=350,today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});let ckHits=0,fbHits=0,maxPar=0,par=0;
const mk=(id,extra)=>Object.assign({id,status:'paid',amount:24.9,baseAmount:24.9,fees:1,createdAt:new Date().toISOString(),paidAt:new Date().toISOString(),offer_type:'main',product:{name:'P'},utm_campaign:'123',refId:'r'+id},extra||{});
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x'),p=u.pathname,J=o=>{r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify(o))};
 if(p=='/public_api/token/')return J({access_token:'tk',expires_in:3600});
 par++;maxPar=Math.max(maxPar,par);
 setTimeout(()=>{par--;
  if(p=='/public_api/orders/'){ckHits++;const x=/offer_type/.test(q.url);return J({results:x?[mk(900+ckHits%1,{offer_type:'upsell'})]:[mk(1),mk(2)],next:null})}
  if(/\/insights/.test(p)){fbHits++;return J({data:[{date_start:today,campaign_id:'123',campaign_name:'C1',spend:'10',impressions:'1000',inline_link_clicks:'20',account_currency:'BRL'}],paging:{}})}
  J({data:[]})},D)}).listen(8943,'127.0.0.1');
process.env.SL_CAKTO_URL='http://127.0.0.1:8943';process.env.SL_META_URL='http://127.0.0.1:8943';
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1200);const ev=c=>w.webContents.executeJavaScript(c);
const t0=Date.now();const r=await ev(`api.dash({ck:{id:'a',sec:'b'},mt:{tok:'t',acct:'111,222'},from:'${today}',to:'${today}',lvl:'c'}).then(x=>JSON.stringify({o:x.orders&&x.orders.map(o=>o.id),a:x.ads&&x.ads.map(a=>a.acc+'|'+a.plat),e:x.err}))`);const ms=Date.now()-t0;const j=JSON.parse(r);
ok('traz as vendas (inclusive upsell) e os anuncios das 2 contas',j.o&&j.o.length==3&&j.a&&j.a.length==2&&/fb/.test(j.a[0]),r);
ok('sem erros',Object.keys(j.e).length==0,r);
ok('Cakto fez as 4 buscas e o Facebook as 2 contas',ckHits==4&&fbHits==2,ckHits+'/'+fbHits);
ok('rodou ao mesmo tempo (pico de pedidos paralelos > 3)',maxPar>=5,'pico '+maxPar);
ok('rapido: menos de 1,6 s (antes seria ~'+(6*D/1000)+' s)',ms<1600,ms+' ms');
// Cakto com erro nao derruba o Facebook
srv.removeAllListeners('request');srv.on('request',(q,rs)=>{const p=new URL(q.url,'http://x').pathname;if(p=='/public_api/token/'){rs.writeHead(200,{'content-type':'application/json'});return rs.end('{"access_token":"tk","expires_in":3600}')}if(p=='/public_api/orders/'){rs.writeHead(403,{'content-type':'application/json'});return rs.end('{"detail":"sem permissao"}')}rs.writeHead(200,{'content-type':'application/json'});rs.end(JSON.stringify({data:[{date_start:today,campaign_id:'1',campaign_name:'C',spend:'5',impressions:'10',clicks:'1'}],paging:{}}))});
const r2=JSON.parse(await ev(`api.dash({ck:{id:'a',sec:'b'},mt:{tok:'t',acct:'111'},from:'${today}',to:'${today}',lvl:'c'}).then(x=>JSON.stringify({o:x.orders,a:x.ads&&x.ads.length,e:x.err}))`));
ok('erro da Cakto aparece e o Facebook continua vindo',r2.o==null&&r2.a==1&&/permiss|Leitura/i.test(r2.e.ck||''),JSON.stringify(r2));
console.log('FIM')}catch(e){console.log('ERR ',e&&e.stack||e)}srv.close();app.exit(0)});
