const{app,BrowserWindow,nativeImage}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e134-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync(process.env.FX||'/tmp/shfx',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=2&&!/Electron Security|sandbox/.test(m))console.log('CONSOLE',l,m.slice(0,300))});w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(5000);
await ev("tab='ai';side()").catch(()=>{});await sl(500);
if(process.env.SEC){await ev("tell({cmd:'goto',path:[3]})");await sl(800)}const t0=Date.now();
if(process.env.DOM)await ev("api.shotCap=undefined");
await ev("shotGo("+(process.env.SEC?1:0)+")");let got=false;for(let i=0;i<150&&!got;i++){await sl(400);got=await ev("!!document.querySelector('#shw')");const tt=await ev("(document.querySelector('#toast')||{}).textContent||''");if(/Não deu|demorou/.test(tt)){console.log('TOAST',tt);break}}
ok('overlay abriu',got,(Date.now()-t0)+'ms');
const dm=await ev("(()=>{const i=document.querySelector('#shi');return i?[i.naturalWidth,i.naturalHeight]:null})()");console.log('dim',JSON.stringify(dm));
if(got){const u=await ev("document.querySelector('#shi').src");fs.writeFileSync('/tmp/e134_full.png',Buffer.from(u.split(',')[1],'base64'));await w.webContents.capturePage().then(i=>fs.writeFileSync('/tmp/e134.png',i.toPNG()))}
if(got&&!process.env.SEC){const u=await ev("document.querySelector('#shi').src");const ni=nativeImage.createFromDataURL(u),sz=ni.getSize(),bm=ni.toBitmap();const px=(x,y)=>{const i=(y*sz.width+x)*4;return[bm[i+2],bm[i+1],bm[i]]};const sc=sz.height/5051;
const cols=[[238,17,17],[238,136,0],[204,187,0],[17,170,17],[0,136,204],[85,34,204],[204,34,170],[51,51,51],[0,170,170],[170,85,0]];let bad=0;cols.forEach((c,k)=>{for(const o of [20,250,480]){const p=px(8,Math.floor((51+500*k+o)*sc));if(Math.abs(p[0]-c[0])+Math.abs(p[1]-c[1])+Math.abs(p[2]-c[2])>14)bad++}});
ok('faixas de cor nas posições certas (sem emendas)',bad==0,bad);ok('altura proporcional a 5051',Math.abs(sz.height/sz.width-5051/390)<.02,sz.width+'x'+sz.height);ok('cabeçalho fixo no topo',px(8,5)[0]<60)}
const hid=await ev("(()=>{const f=document.querySelector('#fr');return f?f.getBoundingClientRect().toJSON():null})()");console.log('fr',JSON.stringify(hid));
}catch(e){console.log('ERR',e)}app.exit(0)});
