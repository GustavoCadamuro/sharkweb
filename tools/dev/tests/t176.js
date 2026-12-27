/* v63.105 Estilo 2 (dashboard/campanhas) + atualizar sozinho */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs');
const UD='/tmp/e175-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1400,900);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
await ev("cfg.sty=1;stApply();0");await sl(500);
{const t=await ev("(()=>{const e=document.querySelector('#side');const c=getComputedStyle(e);return c.backgroundColor+' | '+c.backgroundImage.slice(0,120)+' | '+e.className+' | body '+getComputedStyle(document.body).backgroundColor})()");console.log(t);console.log((/gradient|rgb/.test(t)&&/body rgb/.test(t)?'OK   ':'FAIL ')+'menu do Visual 2 tem fundo proprio')}
app.exit(0)}catch(e){console.log('FAIL excecao '+e.message);app.exit(1)}});
