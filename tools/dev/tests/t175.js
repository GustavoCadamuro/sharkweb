/* v63.105 Estilo 2 (dashboard/campanhas) + atualizar sozinho */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs');
const UD='/tmp/e175-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1400,900);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
const fs2=require('fs');fs2.mkdirSync('/tmp/shots',{recursive:true});
const shot=async n=>{await sl(900);const im=await w.webContents.capturePage();fs2.writeFileSync('/tmp/shots/'+n+'.png',im.resize({width:1100}).toPNG())};
await ev("cfg.sty=1;dDemo(1);0");
for(const v of ['camp','dash','cri','list','prod','adl','fnl','cfg']){await ev("go('"+v+"');0");await sl(v=='camp'||v=='dash'?2200:600);await shot('s2_'+v)}
await ev("cfg.sty=0;stApply();go('camp');0");await sl(1500);await shot('s1_camp');
console.log('errs '+errs.join('|').slice(0,400));console.log((errs.length?'FAIL ':'OK   ')+'todas as telas abrem nos dois visuais sem erro'+(errs.length?' '+errs.join('|').slice(0,300):''));app.exit(0)}catch(e){console.log('FAIL excecao '+e.message);app.exit(1)}});
