const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e143-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.copyFileSync('/tmp/p2fx/index.html',d+'/index.html');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);await ev("abrir('pa')");await sl(3500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
const bg=()=>F("(()=>{const e=document.getElementById('btn');const c=getComputedStyle(e);return c.backgroundImage+'|'+c.backgroundColor+'|'+c.borderRadius+'|'+c.color})()");
const sel=async()=>{await F("(()=>{const e=document.getElementById('btn');for(const t of ['mousedown','mouseup','click'])e.dispatchEvent(new MouseEvent(t,{bubbles:true,cancelable:true,view:window}));return 1})()");await sl(600);console.log('SI',await ev("JSON.stringify(si&&{tag:si.tag})"))};
const o0=await bg();console.log('ORIG',o0);
await sel();await ev("bDesign(2);0");await sl(400);const a=await bg();console.log('A',a,await ev("JSON.stringify(cur.ops.map(o=>[o.op,o.g,Object.keys(o.props||{}).length]))"));
await sl(2000);await ev("bDesign(5);0");await sl(400);const b=await bg();console.log('B',b,await ev("JSON.stringify(cur.ops.map(o=>[o.op,o.g,Object.keys(o.props||{}).length]))"));
ok('A != B',a!=b);
await ev("undo();0");await sl(3000);const u=await bg();console.log('U',u,await ev("JSON.stringify(cur.ops.map(o=>[o.op,o.g]))"));
ok('undo volta ao design A',u==a);
await ev("undo();0");await sl(3000);const u2=await bg();ok('undo 2 volta ao original',u2==o0);
// mudanças rápidas (<1.5s)
await sel();await ev("bDesign(2);0");await sl(300);await ev("bDesign(5);0");await sl(300);console.log('rapido ops',await ev("JSON.stringify(cur.ops.map(o=>[o.op,Object.keys(o.props||{}).length]))"));
await ev("bDesign(7);0");await sl(300);await ev("undo();0");await sl(3000);const u3=await bg();console.log('U3',u3);ok('rapido: undo tira só 1 passo',(await ev("cur.ops.length"))==2);
}catch(e){console.log('ERR',e)}app.exit(0)});
