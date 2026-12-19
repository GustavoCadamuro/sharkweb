const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e193-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/fx190b',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(5000);const fr=()=>w.webContents.mainFrame.frames.find(f=>/mirror/.test(f.url));
const p=await fr().executeJavaScript("(()=>{const e=document.querySelector('img.slot');const a=[];let x=e;while(x&&x!==document.body){a.unshift([...x.parentElement.children].indexOf(x));x=x.parentElement}return JSON.stringify(a)})()");
const png='data:image/png;base64,'+require('zlib').deflateSync(Buffer.alloc(1)).toString('base64');
await ev("tell({cmd:'imgset',items:[{p:"+p+",k:'i',src:'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22600%22 height=%22900%22%3E%3Crect width=%22600%22 height=%22900%22 fill=%22red%22/%3E%3C/svg%3E'}]});1");await sl(1500);
const s=await fr().executeJavaScript("(()=>{const e=document.querySelector('img.slot');const c=getComputedStyle(e);return JSON.stringify({cls:e.className,bw:c.borderTopWidth,bg:c.backgroundColor,ar:c.aspectRatio,h:Math.round(e.getBoundingClientRect().height),w:Math.round(e.getBoundingClientRect().width)})})()");console.log('img',s);const j=JSON.parse(s);
ok('quadro virou imagem normal (sem linha)',j.bw=='0px'&&/\bok\b/.test(j.cls));ok('sem proporção fixa: a imagem usa o próprio tamanho',j.h>j.w*1.3,j.w+'x'+j.h);
}catch(e){console.log('ERR',e)}app.exit(0)});
