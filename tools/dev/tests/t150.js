const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e150-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/p1fx',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);await ev("abrir('pa')");await sl(3000);
const sz=()=>ev("(()=>{const b=document.querySelector('#heatb'),r=b.getBoundingClientRect(),c=getComputedStyle(b);return JSON.stringify([Math.round(r.width),Math.round(r.height),c.backgroundColor,c.borderRadius])})()");
const a=await sz();await ev("heat.badge=1;heatBadge();1");await sl(200);const b=await sz();
console.log(a,b);ok('ícone com bolinha continua do mesmo tamanho e cor',a==b);
const wsz=JSON.parse(b);ok('botão normal (não vira bolinha)',wsz[0]>=28&&wsz[1]>=28);
fs.writeFileSync('/tmp/heatb.png',(await w.webContents.capturePage({x:0,y:0,width:900,height:80})).toPNG());
}catch(e){console.log('ERR',e)}app.exit(0)});
