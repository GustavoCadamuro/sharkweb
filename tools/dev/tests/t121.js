const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e121-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();const ev=c=>w.webContents.executeJavaScript(c);w.setSize(1366,800);await sl(600);
for(const v of ['camp','dash']){
await ev(`go('${v}')`);await sl(300);await ev("dDemo(1)");await sl(2500);
await ev("(()=>{window.__rb=0;window.__mo&&window.__mo.disconnect();window.__mo=new MutationObserver(l=>{for(const r of l)if(r.target.id=='main'&&r.addedNodes.length)window.__rb++});window.__mo.observe(document.getElementById('main'),{childList:true})})()");
await ev("document.querySelector('.pad').scrollTop=250");await sl(200);const t0=await ev("document.querySelector('.pad').scrollTop");
await ev("dLoad({force:1})");await sl(1500);
ok(v+': Atualizar redesenha a tela só uma vez',await ev("window.__rb")==1,await ev("window.__rb"));
ok(v+': sem animação de entrada a cada atualização',await ev("!document.getElementById('main').classList.contains('vin')"));
const t=await ev("document.querySelector('.pad').scrollTop");ok(v+': posição da rolagem mantida',Math.abs(t-t0)<=1,t0+'->'+t);
ok(v+': botão volta ao normal',await ev("(()=>{const b=document.querySelector('.dtop button.b');return !b.disabled&&b.textContent.trim()=='Atualizar'})()"));
}
}catch(e){console.log('ERR',e)}app.exit(0)});
