/* v63.158: (1) Dashboard com "atualizar sozinho" continua atualizando por tras em qualquer tela (so PC) e nunca apaga numero certo quando a busca falha;
   (2) o botao so diz "Atualizando"; (3) aviso "Paginas para publicar de novo" com "Nao mostrar novamente" (so volta com pagina NOVA com problema) */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),http=require('http');
const UD='/tmp/e212-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify(['pa','pb','pc'].map(id=>({id,name:id,files:1,ops:[],updated:1}))));
const T=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});let ckMs=40,ckN=0,fbN=0,ckBad=0,fbBad=0,spend='7.5',nOrd=1;
const ord=i=>({id:'o'+i,refId:'R'+i,status:'paid',offer_type:'main',baseAmount:'20',discount:'0',amount:'20',fees:'1',paymentMethod:'pix',createdAt:T+'T00:0'+i+':00-03:00',paidAt:T+'T00:0'+i+':30-03:00',product:{name:'P'},customer:{email:'c'+i+'@x.com'},commissions:[{type:'producer',commissionValue:19}],utm_campaign:'Camp A|120300001',utm_source:'FB'});
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');r.setHeader('content-type','application/json');if(/token/.test(u.pathname)){r.end(JSON.stringify({access_token:'T',expires_in:3600}));return}ckN++;if(ckBad){r.statusCode=500;r.end('{"detail":"fora do ar"}');return}const L=u.searchParams.get('offer_type')?[]:Array.from({length:nOrd},(_,i)=>ord(i+1));setTimeout(()=>r.end(JSON.stringify({count:L.length,next:null,results:L})),ckMs)}).listen(8952,'127.0.0.1');
http.createServer((q,r)=>{fbN++;const u=new URL(q.url,'http://x');r.setHeader('content-type','application/json');if(fbBad){r.statusCode=500;r.end(JSON.stringify({error:{message:'fora do ar',code:1}}));return}let d=[];if(/insights/.test(u.pathname))d=[{date_start:T,campaign_id:'120300001',campaign_name:'Camp A',spend,impressions:'100',clicks:'9',inline_link_clicks:'8',account_currency:'BRL'}];else if(/campaigns/.test(u.pathname))d=[['120300001','Camp A','ACTIVE']].map(c=>({id:c[0],name:c[1],status:c[2],effective_status:c[2],daily_budget:'3000',created_time:'2026-12-01T00:00:00-0300'}));setTimeout(()=>r.end(JSON.stringify({data:d})),40)}).listen(8953,'127.0.0.1');
/* site de mentira: /velha/ e /velha2/ ainda com o codigo antigo do endereco; /nova/ ja certa */
const OLDC='history.replaceState(history.state,"","/"+q+location.hash)';let webN=0;
http.createServer((q,r)=>{webN++;const p=new URL(q.url,'http://x').pathname;r.setHeader('content-type','text/html');r.end('<!doctype html><title>t</title><script>'+(/^\/velha2?\//.test(p)?OLDC:'var ok=1')+'</script>')}).listen(8954,'127.0.0.1');const WEB='http://127.0.0.1:8954';
process.env.SL_CAKTO_URL='http://127.0.0.1:8952';process.env.SL_META_URL='http://127.0.0.1:8953';require('/home/claude/sharkweb/desktop/main.js');const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3&&!/Electron Security|sandbox/.test(m))console.log('CONSOLE',m.slice(0,300))});await sl(1500);const ev=c=>w.webContents.executeJavaScript(c),wait=async(c,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await ev(c))return Date.now()-t;await sl(40)}return -1};
const prof=()=>ev("dd.res?Math.round(dd.res.K.profit*100)/100:null"),st=()=>ev("JSON.stringify([view,dd.busy,dd.res&&Math.round(dd.res.K.profit*100)/100,dd.res&&dd.res.K.sales,dwB,Math.round((Date.now()-dd.at)/1000)])");
await ev("cfg.ck={id:'a',sec:'b'};cfg.mt={tok:'tkn123456',acct:'111'};cfg.autoC=0;cfg.autoD=1;0");
/* ---------- 1. o botao so diz Atualizando ---------- */
ckMs=900;await ev("go('dash');0");await wait("!!dd.res&&!dd.busy",6000);await ev("dLoad({force:1});0");await sl(250);
const bt=await ev("(()=>{const b=document.querySelector('.dtop button.b');return b?b.textContent.trim():''})()");ok('Dashboard: enquanto busca o botão só diz "Atualizando"',bt=='Atualizando',bt);
await wait("!dd.busy",6000);ok('Dashboard carregou: lucro 19 − 7,50',await prof()==11.5,await st());
await ev("go('camp');0");await wait("document.querySelectorAll('.ct tbody tr').length>=1&&!dd.busy",8000);await ev("dLoad({force:1});0");await sl(250);
const bc=await ev("(()=>{const b=document.querySelector('.dtop button.b');return b?b.textContent.trim():''})()");ok('Campanhas: o botão também só diz "Atualizando" (sem Facebook e Cakto)',bc=='Atualizando',bc);await wait("!dd.busy",8000);
ok('o tempo de cada busca continua no "Atualizado" (passar o mouse)',/Facebook/.test(await ev("(document.querySelector('.dag')||{}).title||''")));ckMs=40;
/* ---------- 2. atualiza por tras em outra tela ---------- */
await ev("go('dash');0");await wait("!!dd.res&&!dd.busy",6000);await ev("go('list');0");await sl(300);
spend='9.5';nOrd=2;let f0=fbN;await ev("dd.at=Date.now()-200000;dWarm(18e4);0");let t=await wait("dd.res&&Math.abs(dd.res.K.profit-28.5)<.01&&!dwB",6000);
ok('nas Páginas, com o automático ligado, o Dashboard atualiza por trás (2 vendas − 9,50 = 28,50)',t>=0&&fbN>f0&&await ev("view")=='list',await st());
ok('a cópia guardada também fica em dia',await ev("!!DSM.d&&DSM.d.rr==dKey(0)&&Date.now()-DSM.d.at<5000&&DSM.d.raw.orders.length==2"));
f0=fbN;const c0=ckN;await ev("go('dash');0");await sl(500);const tx=await ev("document.querySelector('#main').innerText");
ok('voltou ao Dashboard: número novo já na tela, sem esperar e sem buscar de novo',/28,50/.test(tx)&&fbN==f0&&ckN==c0&&!(await ev("dd.busy")),fbN-f0+' '+tx.replace(/\s+/g,' ').slice(0,120));
ok('o gráfico por horário acompanha (2 vendas)',await ev("Array.isArray(hrs.raw)&&hrs.raw.length==2"),await ev("hrs.raw&&hrs.raw.length"));
/* ---------- 3. falha nunca apaga o numero certo ---------- */
await ev("go('list');0");await sl(200);ckBad=1;spend='99';f0=fbN;const at0=await ev("dd.at=Date.now()-200000;dd.at");await ev("dWarm(18e4);0");await sl(300);await wait("!dwB",8000);
ok('Cakto fora do ar por trás: mantém o número certo de antes (não troca por erro)',fbN>f0&&await prof()==28.5&&await ev("dd.at")==at0&&await ev("!dd.raw.err||!Object.values(dd.raw.err).some(Boolean)"),await st());
ckBad=0;fbBad=1;await ev("dWarm(18e4);0");await sl(300);await wait("!dwB",8000);ok('Facebook fora do ar por trás: também mantém',await prof()==28.5&&await ev("dd.at")==at0,await st());fbBad=0;spend='9.5';
/* ---------- 4. desligado ou no celular nao busca nada por tras ---------- */
f0=fbN;await ev("cfg.autoD=0;dWarm(18e4);0");await sl(600);ok('com o automático desligado não busca nada por trás',fbN==f0&&!(await ev("dwB")));await ev("cfg.autoD=1;0");
/* ---------- 5. o relogio do app faz sozinho (a cada 30 s confere; passa de 3 min sem atualizar: busca) ---------- */
spend='10.5';nOrd=3;await ev("dd.at=Date.now()-200000;0");t=await wait("dd.res&&Math.abs(dd.res.K.profit-46.5)<.01",36000);
ok('sem ninguém pedir: o relógio do app atualiza por trás nas Páginas (3 vendas − 10,50 = 46,50)',t>=0&&await ev("view")=='list',t+' ms '+await st());
/* ---------- 6. com Campanhas aberta: vai para a copia e o Dashboard pega ao abrir ---------- */
await ev("go('camp');0");await wait("document.querySelectorAll('.ct tbody tr').length>=1&&!dd.busy&&!dd.part",8000);
spend='12';nOrd=4;await sl(30);await ev("if(cSv&&cSv.x)cSv.x.at=Date.now()-200000;if(DSM.d)DSM.d.at=Date.now()-200000;dWarm(18e4);0");t=await wait("!dwB&&!!DSM.d&&Date.now()-DSM.d.at<4000&&DSM.d.raw.orders.length==4",8000);
ok('com Campanhas aberta o Dashboard atualiza por trás sem mexer na tela das Campanhas',t>=0&&await ev("view=='camp'&&!!dd.res&&!dd.busy"),await st());
f0=fbN;await ev("go('dash');0");await sl(500);const tx2=await ev("document.querySelector('#main').innerText");
ok('saiu de Campanhas para o Dashboard: número novo na hora (4 vendas − 12 = 64,00)',/64,00/.test(tx2)&&await prof()==64&&!(await ev("dd.stale"))&&fbN==f0,fbN-f0+' '+await st());
/* ---------- 7. aviso de publicar de novo: Nao mostrar novamente ---------- */
const md=()=>ev("(()=>{const m=[...document.querySelectorAll('.ov .md')].pop();return m?m.innerText:''})()"),clk=x=>ev("(()=>{const b=[...document.querySelectorAll('.ov .md button')].find(b=>b.textContent=="+JSON.stringify(x)+");if(b)b.click();return !!b})()"),waitf=async(f,n)=>{for(let i=0;i<(n||60);i++){if(await f())return true;await sl(200)}return false};
await ev("go('list');cfg.autoD=0;0");await ev("document.querySelectorAll('.ov').forEach(o=>o.remove());cfg.ht={host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/x'};delete cfg.aud;delete cfg.audNo;cfg.home={'"+WEB+"':''};Object.assign(pages.find(p=>p.id=='pa'),{pub:true,domain:'"+WEB+"',path:'velha',dest:'ht',name:'Página velha'});Object.assign(pages.find(p=>p.id=='pb'),{pub:true,domain:'"+WEB+"',path:'nova',dest:'ht',name:'Página nova'});pubAudit();1");
ok('o aviso aparece com a página do código antigo e tem "Não mostrar novamente"',await waitf(async()=>/Páginas para publicar de novo/.test(await md()))&&/Página velha/.test(await md())&&!/Página nova/.test(await md())&&/Não mostrar novamente/.test(await md())&&/Agora não/.test(await md())&&/Publicar todas de novo/.test(await md()),(await md()).slice(0,160));
if(process.env.SHOT){try{fs.mkdirSync('/tmp/rx',{recursive:true});fs.writeFileSync('/tmp/rx/au1.png',(await w.webContents.capturePage()).toPNG())}catch(e){}}
await clk('Agora não');await sl(200);await ev("pubAudit();1");ok('"Agora não" continua como era: volta na próxima vez',await waitf(async()=>/Páginas para publicar de novo/.test(await md())));
await clk('Não mostrar novamente');await sl(300);ok('clicou em "Não mostrar novamente": guardou e avisou onde resolver depois',await ev("Array.isArray(cfg.audNo)&&cfg.audNo.length==1")&&/Avisos de segurança/.test(await ev("$('#toast').textContent"))&&!(await md()),await ev("JSON.stringify(cfg.audNo)"));
let w0=webN;await ev("pubAudit();1");await waitf(async()=>webN>=w0+2,30);await sl(700);ok('não aparece mais para as mesmas páginas (mas continua conferindo)',!(await md())&&webN>w0&&(await ev("cfg.aud"))!=150);
ok('a opção fica guardada no arquivo de configurações',await waitf(async()=>{try{return /audNo/.test(fs.readdirSync(UD).filter(f=>/\.json$/.test(f)).map(f=>fs.readFileSync(UD+'/'+f,'utf8')).join(''))}catch(e){return false}},20));
await ev("Object.assign(pages.find(p=>p.id=='pc'),{pub:true,domain:'"+WEB+"',path:'velha2',dest:'ht',name:'Outra velha'});pubAudit();1");
ok('problema NOVO (outra página com o código antigo): o aviso volta e mostra todas',await waitf(async()=>/Páginas para publicar de novo/.test(await md()))&&/Outra velha/.test(await md())&&/Página velha/.test(await md()),(await md()).slice(0,200));
await clk('Não mostrar novamente');await sl(300);await ev("pubAudit();1");await sl(1500);ok('dispensou de novo: fica quieto',!(await md())&&await ev("cfg.audNo.length==2"));
}catch(e){console.log('ERR',e&&e.stack||e)}app.exit(0)});
