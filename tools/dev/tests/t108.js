const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e108-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1366,768);w.show();await sl(1200);const ev=c=>w.webContents.executeJavaScript(c);
await ev("go('camp')");await sl(300);await ev("dDemo(1)");await sl(1800);await ev("cS('all')");await sl(300);
fs.writeFileSync('/tmp/camp4.png',(await w.webContents.capturePage()).toPNG());
ok('tabela cabe na altura da tela',await ev("document.querySelector('.ctw').getBoundingClientRect().height<=innerHeight"));
await ev("document.querySelector('#main').scrollTop=400");await sl(200);
fs.writeFileSync('/tmp/camp5.png',(await w.webContents.capturePage()).toPNG());
console.log('INFO',await ev("JSON.stringify({sw:document.querySelector('.ctw').scrollWidth,cw:document.querySelector('.ctw').clientWidth,ch:document.querySelector('.ctw').clientHeight})"));
}catch(e){console.log('ERR',e)}app.exit(0)});
