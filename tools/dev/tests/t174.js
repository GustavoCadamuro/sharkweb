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
await ev("cfg.sty=0;go('dash');0");await sl(800);
ok('estilo atual sem grade',await ev("!document.querySelector('.s2g')&&!document.body.classList.contains('st2')"));
await ev("cfg.sty=1;go('camp');0");await sl(1500);
ok('campanhas estilo2 tabela',await ev("document.body.classList.contains('st2')&&!!document.querySelector('.ct')"));
await ev("go('cfg');cfgTab('vis');0");await sl(500);
ok('config visual tem botoes e checks',await ev("!!document.querySelector('[data-s=vis] input[type=checkbox]')&&document.querySelectorAll('[data-s=vis] input[type=checkbox]').length==2"));
await ev("autoSet('autoD',true);stSet(0);0");
ok('config salva',await ev("cfg.autoD==1&&cfg.sty==0&&!document.body.classList.contains('st2')"));
ok('sem erro de script',errs.length==0,errs.join('|').slice(0,300));
app.exit(0)}catch(e){console.log('FAIL excecao '+e.message);app.exit(1)}});
