const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e128-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});
const ev=c=>w.webContents.executeJavaScript(c);w.setSize(1500,900);await sl(800);
// ---- sincronizar fácil de achar (sem sincronização)
ok('item no menu lateral',await ev("!!document.querySelector('#sysn .nav.sny')"));
await ev("go('dash')");await sl(300);
ok('aviso no Dashboard',await ev("(()=>{const e=document.querySelector('.dtd .syn');return !!e&&!e.hidden&&getComputedStyle(e).display!='none'&&/Sincronizar com o celular/.test(e.innerText)})()"),await ev("(document.querySelector('.dtd .syn')||{}).innerText"));
await ev("dDemo(1)");await sl(1800);
await ev("go('camp')");await sl(1500);
ok('aviso nas Campanhas',await ev("(()=>{const e=document.querySelector('.dtop .syn');return !!e&&!e.hidden&&getComputedStyle(e).display!='none'})()"));
// clique manda direto para onde precisa (falta a Hostinger)
await ev("document.querySelector('#sysn .nav.sny').click()");await sl(400);
ok('abre aviso do que falta',await ev("/Falta conectar a Hostinger/.test(document.body.innerText)"));
await ev("[...document.querySelectorAll('.ov button')].find(b=>/Abrir configurações/.test(b.innerText)).click()");await sl(900);
ok('foi para Configurações',await ev("view=='cfg'"));
ok('rolou até o campo da Hostinger',await ev("(()=>{const r=document.querySelector('#hth').getBoundingClientRect();return r.top>0&&r.bottom<innerHeight})()"));
// com domínio, o assistente abre direto
await ev("cfg.ht={host:'ftp.x.com',user:'u',pass:'p',dir:'/public_html'};cfg.doms=[{h:'meusite.com',dir:'/public_html/meusite.com'}];0");
await ev("go('camp')");await sl(900);
await ev("document.querySelector('.dtop .syn').click()");await sl(400);
ok('assistente "Sincronizar com o celular" abre',await ev("/Ativar agora/.test(document.body.innerText)&&/meusite\\.com/.test(document.body.innerText)"));
await ev("[...document.querySelectorAll('.ov button')].find(b=>/Agora não/.test(b.innerText)).click()");await sl(200);
// sincronizado: some tudo
await ev("cfg.sync={on:1,url:'http://127.0.0.1:1/x.php',key:'k'.repeat(24)};syncUi();0");await sl(100);
ok('sincronizado: aviso some do menu',await ev("!document.querySelector('#sysn .nav.sny')"));
ok('sincronizado: aviso some das Campanhas',await ev("(()=>{const e=document.querySelector('.dtop .syn');return !e||e.hidden})()"));
await ev("delete cfg.sync;syncUi();0");await sl(100);
ok('dessincronizado: volta o aviso',await ev("!!document.querySelector('#sysn .nav.sny')&&!document.querySelector('.dtop .syn').hidden"));
// menu recolhido: só o ícone, mas visível
ok('recolhido mostra ícone da nuvem',await ev("(()=>{const e=document.querySelector('#sysn .nav.sny');const r=e.getBoundingClientRect();return r.width>30&&r.height>30&&!!e.querySelector('svg')})()"));
fs.writeFileSync('/tmp/v60a.png',(await w.webContents.capturePage()).toPNG());
await ev("sideCol(false)");await sl(500);
ok('aberto mostra o texto',await ev("/Sincronizar celular/.test(document.querySelector('#sysn').innerText)"));
fs.writeFileSync('/tmp/v60b.png',(await w.webContents.capturePage()).toPNG());
await ev("sideCol(true)");await sl(300);
// ---- setas
ok('setas desligadas por padrão',await ev("cmCfg().vs===false&&!document.querySelector('.cvs')"),await ev("document.querySelectorAll('.cvs').length"));
await ev("cmOpen()");await sl(300);
ok('controle no Personalizar',await ev("/Setas ▲▼ embaixo do lucro/.test(document.querySelector('#cpz').innerText)"));
await ev("[...document.querySelectorAll('#cpz .cseg button')].find(b=>b.innerText=='Ligadas').click()");await sl(400);
ok('ligar mostra as setas',await ev("cmCfg().vs===true&&document.querySelectorAll('.cvs').length>0"),await ev("document.querySelectorAll('.cvs').length"));
ok('fica salvo',await ev("JSON.parse(localStorage.getItem('cfg')).cm.vs===true"));
await ev("[...document.querySelectorAll('#cpz .cseg button')].find(b=>b.innerText=='Desligadas').click()");await sl(300);
ok('desligar tira as setas',await ev("document.querySelectorAll('.cvs').length==0"));
await ev("cmClose()");
// ---- modo limpo
const before=JSON.parse(await ev("JSON.stringify({cols:document.querySelectorAll('.ct thead th').length,vis:['.cst>div','.ctl','.cft2','.cprn','.dtop .cpz'].map(q=>{const e=document.querySelector(q);return e?getComputedStyle(e).display!='none':false})})"));
fs.writeFileSync('/tmp/v60c.png',(await w.webContents.capturePage()).toPNG());
ok('botão Modo limpo na barra',await ev("!!document.querySelector('.dtop .clm')&&/Modo limpo/.test(document.querySelector('.dtop .clm').innerText)"));
await ev("document.querySelector('.dtop .clm').click()");await sl(600);
const after=JSON.parse(await ev("JSON.stringify({cln:!!document.querySelector('.cx.cln'),cols:[...document.querySelectorAll('.ct thead th')].filter(t=>getComputedStyle(t).display!='none').map(t=>t.innerText.trim()),hid:['.ctl','.cft2','.cnm small','.dtop .cpz','.dtop .csh','.cst>div:nth-child(2)','.cst .cdl'].map(q=>{const e=document.querySelector(q);return e?getComputedStyle(e).display=='none':true}),big:document.querySelector('.cst')?'x':'none',saved:JSON.parse(localStorage.getItem('cfg')).cm.clean})"));
ok('modo limpo ligado',after.cln&&after.saved===true);
ok('esconde o excesso',after.hid.every(x=>x),after.hid.join());
ok('mostra todas as métricas',after.cols.length>=before.cols-1,after.cols.length+' vs '+before.cols);
ok('só as campanhas, sem resumo',after.big=='none');
fs.writeFileSync('/tmp/v60d.png',(await w.webContents.capturePage()).toPNG());
ok('tabela ainda tem linhas e botão ligar/desligar',await ev("document.querySelectorAll('.ct tbody tr').length>0&&!!document.querySelector('.ct tbody .c0 *')"));
ok('botão Modo limpo continua visível',await ev("getComputedStyle(document.querySelector('.cfb .clm')).display!='none'&&document.querySelector('.cfb .clm').classList.contains('on')"));
await ev("document.querySelector('.cfb .clm').click()");await sl(500);
ok('desligar volta ao completo',await ev("!document.querySelector('.cx.cln')&&!document.querySelector('.cft2')&&getComputedStyle(document.querySelector('.dtop .cpz')).display!='none'"));
ok('mesmas colunas de antes',(await ev("document.querySelectorAll('.ct thead th').length"))==before.cols);
// reabrir mantém
await ev("document.querySelector('.dtop .clm').click()");await sl(300);await ev("go('dash')");await sl(400);await ev("go('camp')");await sl(900);
ok('modo limpo lembrado ao voltar',await ev("!!document.querySelector('.cx.cln')"));
await ev("(document.querySelector('.cfb .clm')||{click(){}}).click()");await sl(200);
}catch(e){console.log('ERR',e)}app.exit(0)});
