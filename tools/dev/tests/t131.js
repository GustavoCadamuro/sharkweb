const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs');
const UD='/tmp/e131-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
let N=0;const dayS=()=>new Date().toLocaleDateString('sv',{timeZone:'America/Sao_Paulo'});ipcMain.removeHandler('dash');ipcMain.handle('dash',async()=>{N++;const d=dayS();return{ok:true,orders:[{id:'1',plat:'cakto',st:'paid',amount:97,fees:7,created:d+'T10:00:00-03:00',paid:d+'T10:01:00-03:00',pm:'pix',prod:'P',em:'a@a',camp:'',src:''}],ads:[{date:d,cid:'9',name:'C9',spend:10,imps:100,clicks:5,lpv:4,ic:1,cur:'BRL',plat:'fb',acc:'1'}],err:{}}});
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});
const ev=c=>w.webContents.executeJavaScript(c);w.setSize(1500,900);await sl(800);
// ---- sem buscar sozinho + guarda os ultimos numeros
await ev("cfg.mt={tok:'TOK123',acct:'1'};cfg.sync={on:1,url:'http://127.0.0.1:1/x',key:'k'.repeat(24)};try{localStorage.removeItem('sl_dsd');localStorage.removeItem('sl_dsc')}catch(e){};0");
await ev("go('dash')");await sl(1200);
await sl(1200);
ok('abre o Dashboard já mostrando os números, sem clicar',N>=1&&await ev("!!dd.res"));
await sl(1500);const N1=N;
await ev("go('list')");await sl(200);await ev("dd.res=null;dd.raw=null;dd.prev=null;dd.at=0;hrs.raw=null;hrs.key='';0");await ev("go('dash')");await sl(1200);
ok('abrir de novo usa o que ficou guardado, sem buscar',N==N1&&await ev("!!dd.res&&/Atualizado/.test(document.getElementById('main').innerText)"),'N='+N+' N1='+N1);
await ev("dLoad()");await sl(900);
ok('Atualizar busca de novo',N>N1);
ok('guardado no aparelho',await ev("!!localStorage.getItem('sl_dsd')"));
// ---- pendente paga some
const pend=await ev(`(()=>{const d=dday(new Date().toISOString()),t=h=>d+'T'+h+':00-03:00';const mk=o=>Object.assign({plat:'cakto',amount:50,fees:0,pm:'pix',prod:'P',camp:'',src:''},o);
const raw={orders:[mk({id:'a',st:'waiting_payment',created:t('09:00'),em:'x@y'}),mk({id:'b',st:'paid',created:t('09:05'),paid:t('09:06'),em:'x@y'}),mk({id:'c',st:'waiting_payment',created:t('09:30'),em:'z@y'}),mk({id:'d',st:'waiting_payment',created:t('09:40'),em:'x@y',prod:'Outro'})],ads:[],trk:null,err:{},lvl:'c'};
const r=dcalc(raw,d,d);return[r.K.pendN,r.K.sales]})()`);
ok('pendente some se o mesmo cliente pagou o mesmo produto',pend[0]==2&&pend[1]==1,JSON.stringify(pend));
// ---- campanhas
await ev("dDemo(1)");await sl(1500);await ev("go('camp')");await sl(1500);
ok('normal: Ativas/Desativadas fica na linha de filtros',await ev("!!document.querySelector('.cfb .cseg')&&!document.querySelector('.ctabs .cseg')"));
fs.writeFileSync('/tmp/v63a.png',(await w.webContents.capturePage()).toPNG());
await ev("cClean()");await sl(700);
fs.writeFileSync('/tmp/v63b.png',(await w.webContents.capturePage()).toPNG());
ok('limpo: sem título, sem botões do topo',await ev("!document.querySelector('.dtop')&&!document.querySelector('.cst')&&!document.querySelector('.ctabs')&&!document.querySelector('.crt')&&!document.querySelector('.cpz')"));
ok('limpo: só a barra com Campanhas/Conjuntos/Anúncios, Período e Mais filtros',await ev("(()=>{const b=document.querySelector('.cfb');const vis=[...b.children].filter(e=>getComputedStyle(e).display!='none').map(e=>e.className.split(' ')[0]);return b.querySelectorAll('.cseg.cnl button').length==3&&!!b.querySelector('.clm')&&!!b.querySelector('.cft')&&!b.querySelector('.cs')&&vis.join(',')})()"));
ok('limpo: sem barra de rolagem lateral',await ev("(()=>{const w=document.querySelector('.ctw');return getComputedStyle(w).scrollbarWidth=='none'&&(!document.querySelector('.csb')||getComputedStyle(document.querySelector('.csb')).display=='none')})()"));
ok('limpo: mostra todas as métricas (mesmas colunas do normal)',await ev("document.querySelectorAll('.ct thead th').length>=8"));
ok('limpo: tabela de campanhas aparece com orçamento',await ev("document.querySelectorAll('.ct tbody tr').length>3&&/Orçamento|ORÇAMENTO/i.test(document.querySelector('.ct thead').innerText)"));
await ev("document.querySelector('.cft').click()");await sl(300);
ok('limpo: Mais filtros abre com Ativas/Desativadas',await ev("(()=>{const a=document.querySelector('.cfa');return !!a&&getComputedStyle(a).display!='none'&&a.querySelectorAll('.cseg button').length==3})()"));
fs.writeFileSync('/tmp/v63c.png',(await w.webContents.capturePage()).toPNG());
await ev("document.querySelectorAll('.cnl button')[1].click()");await sl(1200);
ok('limpo: troca para Conjuntos',await ev("dd.lvl=='s'&&!!document.querySelector('.cx.cln')"));
await ev("cClean()");await sl(600);
ok('sair do limpo volta o topo',await ev("!!document.querySelector('.dtop')&&!!document.querySelector('.cgp .cey')"));
}catch(e){console.log('ERR',e.message)}app.exit(0)});
