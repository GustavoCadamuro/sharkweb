const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path'),cp=require('child_process');
const UD='/tmp/e101-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const FT='/tmp/ftproot2/domains/teste.exemplo.com/public_html';fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT,{recursive:true});
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/popfx',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/tmp/slw/v49/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const H="{host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/teste.exemplo.com/public_html'}";
await ev("cfg.ht="+H+";sc();1");
// 1) instala por FTP
const tok='tokenabcdefghijklmnopqrstuv123456';
const r=await ev(`api.trkSetup({h:${H},dir:'/domains/teste.exemplo.com/public_html',tok:'${tok}',px:'123456789012',ct:'EAAtoken|x'})`);
ok('instalou',r.ok&&r.hs&&r.hs.length==24,JSON.stringify(r));
for(const f of ['t.php','h.php','r.php','config.php','.htaccess','index.html','data/.htaccess'])ok('  _slt/'+f,fs.existsSync(FT+'/_slt/'+f));
const cfgp=fs.readFileSync(FT+'/_slt/config.php','utf8');ok('  config sem a chave',!cfgp.includes(tok)&&cfgp.includes("'px'=>'123456789012'"));
ok('  php válido',cp.spawnSync('php',['-l',FT+'/_slt/h.php']).status===0&&cp.spawnSync('php',['-l',FT+'/_slt/config.php']).status===0);
// 2) servidor php + vendas simuladas
const ph=cp.spawn('php',['-S','127.0.0.1:8981','-t',FT],{stdio:'ignore'});await sl(1200);
const hs=r.hs,post=(p,b)=>fetch('http://127.0.0.1:8981/_slt/h.php?s='+hs+'&p='+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(x=>x.text());
const day=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
await post('kiwify',{order_id:'K1',order_status:'paid',webhook_event_type:'order_approved',payment_method:'pix',Commissions:{charge_amount:9700,kiwify_fee:700},TrackingParameters:{utm_source:'FB',utm_campaign:'Camp A|120384000000000A'}});
await post('kiwify',{order_id:'K2',order_status:'paid',webhook_event_type:'order_approved',payment_method:'credit_card',Commissions:{charge_amount:19700,kiwify_fee:1100},TrackingParameters:{utm_source:'TikTok',utm_campaign:'Camp TT|7000000000000000001'}});
await post('hotmart',{event:'PURCHASE_APPROVED',data:{purchase:{transaction:'HP1',status:'APPROVED',price:{value:97},payment:{type:'PIX'},origin:{sck:'vabc123def456'}}}});
await fetch('http://127.0.0.1:8981/_slt/t.php',{method:'POST',headers:{'user-agent':'Mozilla/5.0 (Linux; Android 13) Chrome/120 Mobile'},body:JSON.stringify({v:'vabc123def456',e:'pv',u:{s:'FB',c:'Camp A|120384000000000A'},p:'/'})});
await fetch('http://127.0.0.1:8981/_slt/t.php',{method:'POST',headers:{'user-agent':'Mozilla/5.0 (Linux; Android 13) Chrome/120 Mobile'},body:JSON.stringify({v:'vabc123def456',e:'ck',u:{s:'FB',c:'Camp A|120384000000000A'},p:'/'})});
// 3) painel pega tudo (sem Cakto/Meta de verdade: injeta anuncios de exemplo no calculo)
const raw=await ev(`api.dash({trk:{dom:'http://127.0.0.1:8981',tok:'${tok}'},from:'${day}',to:'${day}'})`);
ok('painel recebeu as 3 vendas',raw.orders&&raw.orders.length==3,raw.orders&&raw.orders.map(o=>o.id+':'+o.amount).join(','));
ok('visitas vieram',raw.trk&&raw.trk.visits.length>=1&&raw.trk.visits.some(v=>v.ck==1),JSON.stringify(raw.trk&&raw.trk.visits));
const out=await ev(`(()=>{dd.plat='';const raw={orders:${JSON.stringify(raw.orders)},trk:${JSON.stringify(raw.trk)},ads:[{date:'${day}',cid:'120384000000000A',name:'Camp A',spend:50,imps:1000,clicks:80,plat:'fb'},{date:'${day}',cid:'7000000000000000001',name:'Camp TT',spend:30,imps:500,clicks:40,plat:'tt'}],err:{}};const R=dcalc(raw,'${day}','${day}');dd.plat='tt';const T=dcalc(raw,'${day}','${day}');dd.plat='fb';const F=dcalc(raw,'${day}','${day}');dd.plat='';return{all:R.K,tt:T.K,fb:F.K,ps:R.PS,rows:R.rows.map(r=>[r.name,r.plat,r.sales,r.rev,r.vis||0])}})()`);
console.log(JSON.stringify(out.rows),JSON.stringify(out.ps));
ok('todos: 3 vendas, R$ 391',out.all.sales==3&&Math.round(out.all.rev)==391,out.all.sales+' '+out.all.rev);
ok('todos: gasto 80',out.all.spend==80);
ok('filtro TikTok: 1 venda de 197, gasto 30',out.tt.sales==1&&out.tt.rev==197&&out.tt.spend==30,JSON.stringify([out.tt.sales,out.tt.rev,out.tt.spend]));
ok('filtro Facebook: 2 vendas (uma veio pelo visitante da Hotmart)',out.fb.sales==2&&out.fb.rev==194&&out.fb.spend==50,JSON.stringify([out.fb.sales,out.fb.rev,out.fb.spend]));
ok('visitas e checkout somam',out.all.visits==1&&out.all.cks==1);
ok('vendas por plataforma',out.ps.kiwify&&out.ps.kiwify.n==2&&out.ps.hotmart&&out.ps.hotmart.n==1);
// 4) telas
await ev("dd.per='0';dd.demo=0;cfg.trk={dom:'x.com',dir:'/d',hs:'abc',at:Date.now(),on:1};cfg.trkTok='"+tok+"';sc();dConn('v')");await sl(300);
ok('modal Vendas abre com endereços',await ev("document.querySelectorAll('#dcn .hk input').length")==6);
await ev("dConn('a')");ok('aba Anúncios (TikTok, Google, Taboola)',/TikTok Ads[\s\S]*Google Ads[\s\S]*Taboola/i.test(await ev("document.getElementById('dcn').innerText")));
await ev("dConn('l')");ok('aba Links com 4 plataformas',await ev("document.querySelectorAll('#dcn .hk').length")==4);
await ev("document.getElementById('dcn').remove()");
await ev("go('dash')");await sl(2500);await ev(`dd.raw={orders:${JSON.stringify(raw.orders)},trk:${JSON.stringify(raw.trk)},ads:[{date:'${day}',cid:'120384000000000A',name:'Camp A',spend:50,imps:1000,clicks:80,plat:'fb'},{date:'${day}',cid:'7000000000000000001',name:'Camp TT',spend:30,imps:500,clicks:40,plat:'tt'}],err:{}};dd.res=dcalc(dd.raw,'${day}','${day}');dd.at=Date.now();dash()`);await sl(500);
const tx=await ev("document.getElementById('main').innerText");
ok('painel mostra filtros e funil',/Facebook/.test(tx)&&/TikTok/.test(tx)&&/Do clique no anúncio até a venda/i.test(tx)&&/Vendas por plataforma/i.test(tx));
{const im=await w.webContents.capturePage();fs.writeFileSync('/tmp/dashui.png',im.toPNG())}
ph.kill();
}catch(e){console.log('ERR',e)}app.exit(0)});
