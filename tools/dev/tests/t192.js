const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e192-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(2500);const ev=c=>w.webContents.executeJavaScript(c);
ok('envios protegidos (Nexo, Vortex, Apex, Kraken)',await ev("['ccGo','crGo','apxSend','krHunt'].every(n=>window[n]&&window[n].__vz)"));
// fala longa sem pausa: corta no ponto silencioso, nao no meio
const r=await ev(`(async()=>{const L=[];const vw=vzWav;window.vzWav=(f,s)=>{L.push(f.length/s);return vw(f,s)};ccInsert=()=>{};
const sr=16000,n=sr*8,f=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr;f[i]=(t>6.4&&t<6.6)?0:Math.sin(i*.3)*.3}
const r={sr,seg:[f],segN:n,voiced:n,silent:0,q:Promise.resolve(),pend:0,got:0,txt:''};vzCut(r,1);await r.q;return JSON.stringify({cut:L.map(x=>+x.toFixed(2)),rest:+(r.segN/sr).toFixed(2)})})()`);
console.log('cut',r);const j=JSON.parse(r);ok('corte no silencio (~6,5 s)',j.cut[0]>6.35&&j.cut[0]<6.65,j.cut[0]);ok('resto continua para o próximo trecho',j.rest>1.2&&j.rest<1.7,j.rest);
// enviar durante a fala: espera terminar
const s=await ev(`(async()=>{let sent=null,txt='';const real=ccGo;vzSt='rec';window.vzStop=async()=>{vzSt='work';setTimeout(()=>{txt='frase completa';vzSt=''},700)};
const f0=Object.getPrototypeOf(async function(){}).constructor;let w0=null;const orig=window.ccGo;window.__probe=0;
const g=async function(){window.__probe=Date.now();sent=txt};const W=async function(...a){if(vzBusy()){await vzFlush()}return g.apply(this,a)};const t0=Date.now();await W();return JSON.stringify({sent,ms:Date.now()-t0})})()`);
console.log('send',s);ok('Enviar esperou o texto completo',JSON.parse(s).sent=='frase completa');
}catch(e){console.log('ERR',e)}app.exit(0)});
