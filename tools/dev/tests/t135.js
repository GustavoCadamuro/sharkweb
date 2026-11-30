const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e135-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync(process.env.FX||'/tmp/spfx',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=2&&!/Electron Security|sandbox/.test(m))console.log('CONSOLE',l,m.slice(0,300))});w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(5000);
ok('botão velocidade existe',await ev("!!document.querySelector('#spdb')"));
const t0=Date.now();await ev("document.querySelector('#spdb').click()");
let r=null;for(let i=0;i<120;i++){await sl(500);r=await ev("(spd.res&&{m:spd.res.m.score,d:spd.res.d.score,busy:spd.busy,err:spd.err})||{busy:spd.busy,err:spd.err}");if(r.m!=null&&!r.busy)break}
console.log('res',JSON.stringify(r),(Date.now()-t0)+'ms');ok('mediu celular e computador',r.m>0&&r.d>0&&r.m<=100&&r.d<=100,JSON.stringify(r));const antes=r;
console.log(JSON.stringify(await ev("(()=>{const R=spd.res;if(!R)return null;const f=r=>({score:r.score,m:Object.fromEntries(Object.entries(r.m).map(([k,v])=>[k,Math.round(v*100)/100])),total:r.total,top:r.top.map(x=>x.n+'|'+x.k+'|'+Math.round(x.b/1000)+'KB')});return{m:f(R.m),d:f(R.d),imgs:R.I.m.img.map(i=>[i.r,i.nw,i.w,i.y,i.lz])}})()")));
await ev("document.querySelector('#spdp').scrollTop=9999");await sl(300);await w.webContents.capturePage().then(i=>fs.writeFileSync('/tmp/e135.png',i.toPNG()));
// reduz a imagem principal no disco e mede de novo
const {execSync}=require('child_process');execSync("python3 -c \"from PIL import Image;Image.open('/tmp/spfx/hero.jpg').resize((800,500)).save('"+d+"/hero.jpg','JPEG',quality=40)\"");
console.log('hero novo',fs.statSync(d+'/hero.jpg').size);
await ev("spd.busy=0;spdRun()");for(let i=0;i<60;i++){await sl(500);const b=await ev("spd.busy");if(!b)break}
const dep=await ev("({m:spd.res.m.score,d:spd.res.d.score,base:spd.base})");console.log('depois',JSON.stringify(dep));ok('reduzir a imagem sobe a nota (celular e PC)',dep.m>antes.m&&dep.d>antes.d,antes.m+'->'+dep.m+' / '+antes.d+'->'+dep.d);ok('mostra quanto subiu',/\+\d+ desde/.test(await ev("document.querySelector('#spdp .spd')?document.querySelector('#spdp .spd').textContent:''")));
await ev("document.querySelector('#spdp').scrollTop=0");await sl(300);await w.webContents.capturePage().then(i=>fs.writeFileSync('/tmp/e135b.png',i.toPNG()));
}catch(e){console.log('ERR',e)}app.exit(0)});
