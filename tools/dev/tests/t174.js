/* v63.105 Estilo 2 (dashboard/campanhas) + atualizar sozinho */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs');
const UD='/tmp/e174-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1400,900);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
await ev("cfg.sty=1;cfg.autoD=0;cfg.autoC=0;dDemo(1);go('dash');0");await sl(2500);
ok('estilo2 aplica classe',await ev("document.body.classList.contains('st2')"));
ok('dashboard estilo2 grade',await ev("!!document.querySelector('.s2g')&&document.querySelectorAll('.s2k').length==14"),await ev("document.querySelectorAll('.s2k').length"));
ok('dashboard mantem blocos abaixo',await ev("!!document.querySelector('.dsh')&&document.body.innerText.includes('Faturamento')"));
await ev("stSet(0);go('dash');0");await sl(800);/* v63.120: o visual fica guardado a parte (slSty); trocar e pelo stSet */
ok('estilo atual sem grade',await ev("!document.querySelector('.s2g')&&!document.body.classList.contains('st2')"));
await ev("stSet(1);go('camp');0");await sl(1500);
ok('campanhas estilo2 tabela',await ev("document.body.classList.contains('st2')&&!!document.querySelector('.ct')"));
await ev("go('cfg');cfgTab('vis');0");await sl(500);
ok('config visual tem botoes e checks',await ev("!!document.querySelector('[data-s=vis] input[type=checkbox]')&&document.querySelectorAll('[data-s=vis] input[type=checkbox]').length==2"));
await ev("autoSet('autoD',true);stSet(0);0");
ok('config salva',await ev("cfg.autoD==1&&cfg.sty==0&&!document.body.classList.contains('st2')"));
await ev("cfg.autoC=0;cfg.autoD=0;go('camp');0");await sl(1200);
ok('campanhas: botao redondo auto desligado e riscado',await ev("(()=>{const b=document.querySelector('.dtop .dpa');return !!b&&!b.classList.contains('on')&&b.getAttribute('aria-pressed')=='false'})()"));
await ev("document.querySelector('.dtop .dpa').click()");await sl(600);
ok('campanhas: clique liga o auto',await ev("cfg.autoC==1&&document.querySelector('.dtop .dpa').classList.contains('on')"));
ok('campanhas: sem Modo limpo e sem botoes soltos no topo',await ev("!document.querySelector('.clm,.crt,.cvu,.cpz,.cey')&&document.querySelectorAll('.dtop button').length<=4"),await ev("document.querySelectorAll('.dtop button').length"));
await ev("document.querySelector('.dtop .cmx').click()");await sl(300);
ok('campanhas: menu Mais com 7 opcoes',await ev("document.querySelectorAll('#lmenu button').length==7"));
await ev("lmHide();go('dash');0");await sl(1200);
ok('dashboard: botao auto ao lado do olhinho',await ev("!!document.querySelector('.dtop h1 .dpe + .dpa')"));
await ev("cfg.autoC=0;cfg.autoD=0;sc();0");
ok('sem erro de script',errs.length==0,errs.join('|').slice(0,300));
app.exit(0)}catch(e){console.log('FAIL excecao '+e.message);app.exit(1)}});
