/* v63.119: FinCut — silencio no comeco, play depois do corte, barra unica, exportar simples (qualidade em p, 60 fps, tamanho igual ao video) */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs'),cp=require('child_process');
const S='/tmp/slw';process.env.SL_FFMPEG_BIN='/usr/local/bin/ffmpeg';
const UD='/tmp/e185-ud',DL='/tmp/e185-dl';for(const d of[UD,DL]){fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true})}app.setPath('userData',UD);app.setPath('downloads',DL);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');
/* audio: 1,0 s de ruido baixo, 1,5 s de "fala", 0,9 s de ruido, 1,2 s de fala */
const SIL=UD+'/sil.wav';cp.execSync(`ffmpeg -v error -y -f lavfi -i "anoisesrc=a=0.006:d=1.0" -f lavfi -i "sine=f=220:d=1.5,volume=0.6" -f lavfi -i "anoisesrc=a=0.006:d=0.9" -f lavfi -i "sine=f=300:d=1.2,volume=0.6" -filter_complex "[0][1][2][3]concat=n=4:v=0:a=1" -ar 44100 ${SIL}`);
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
const V=S+'/av/vid.mp4';
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1500,1000);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
ipcMain.removeHandler('av:status');ipcMain.handle('av:status',()=>({ffmpeg:true,voz:true,win:true}));
await ev("FN.open=null;go('fin');0");await sl(600);await ev("finCreate();0");await sl(900);
ok('barra unica: play, cortar, silencios e zoom juntos',await ev("(()=>{const b=document.querySelector('.fnbar');return !!b&&['#edpl','#edtm','#edsil','#eddel','#edzm','#fnclip'].every(s=>b.querySelector(s))&&!document.querySelector('.fntr2')})()"));
await ev("edAddList([{path:'"+SIL+"',name:'sil.wav'}]);0");for(let i=0;i<60&&await ev("cr.ed.files.some(f=>!f.dur)||!Object.keys(cr.ed.peaks).length");i++)await sl(250);await sl(500);
await ev("edSilMark('n');0");await sl(300);const sg=JSON.parse(await ev("JSON.stringify((cr.ed.sil&&cr.ed.sil.segs)||[])"));
ok('acha o silencio do comeco',sg.length>=1&&sg[0].t0<0.05&&sg[0].t1>0.7&&sg[0].t1<1.0,JSON.stringify(sg));
ok('acha o silencio do meio sem comer a fala',sg.some(s=>s.t0>2.5&&s.t0<2.75&&s.t1>3.1&&s.t1<3.4),JSON.stringify(sg));
// video: cortar o meio e tocar passando pelo corte
await ev("edSilClear&&edSilClear();cr.ed.clips=[];cr.ed.files=[];cr.ed.peaks={};edAddList([{path:'"+V+"',name:'vid.mp4'}]);0");for(let i=0;i<60&&await ev("cr.ed.files.some(f=>!f.dur)||!cr.ed.clips.length");i++)await sl(250);await sl(500);
await ev("cr.ed.t=1.5;edSplit();cr.ed.t=3;edSplit();0");await sl(200);const nc=await ev("cr.ed.clips.length");
await ev("(()=>{const L=cr.ed.clips.slice().sort((a,b)=>a.t-b.t);cr.ed.sel=L[1].id;cr.ed.msel=[L[1].id];edDelSel();const R=cr.ed.clips.slice().sort((a,b)=>a.t-b.t);R[1].t=edEnd(R[0]);edAfter()})();0");await sl(300);
ok('cortou e removeu o meio',nc==3&&(await ev("cr.ed.clips.length"))==2&&Math.abs((await ev("edDur()"))-4.5)<0.1,nc+' '+(await ev("edDur()")));
try{await w.webContents.capturePage().then(im=>fs.writeFileSync('/tmp/f185.png',im.toPNG()))}catch{}
await ev("cr.ed.t=1.0;edPlay();window.__lg=[];window.__li=setInterval(()=>{const v=document.querySelector('#edv');__lg.push([cr.ed.t.toFixed(2),v.currentTime.toFixed(2),v.paused?1:0,v.seeking?1:0,v.readyState,cr.ed.cc?1:0])},100);0");await sl(1700);
const st=JSON.parse(await ev("JSON.stringify({t:cr.ed.t,on:cr.ed.on,p:document.querySelector('#edv').paused,ct:document.querySelector('#edv').currentTime})"));
ok('toca passando pelo corte (video andando depois do corte)',st.on&&!st.p&&st.t>1.9&&st.ct>3.2,JSON.stringify(st));
await ev("edStop();0");await sl(300);await ev("edPlay();0");await sl(900);const st2=JSON.parse(await ev("JSON.stringify({t:cr.ed.t,p:document.querySelector('#edv').paused})"));
console.log('LOG',await ev("clearInterval(__li);JSON.stringify(__lg)"));ok('pausa e volta a tocar',!st2.p&&st2.t>st.t+0.4,JSON.stringify(st2));await ev("edStop();0");
// exportar: janela simples
await ev("edExpOpen();0");await sl(400);const tx=await ev("document.querySelector('.ov .edex').innerText");try{await w.webContents.capturePage().then(im=>fs.writeFileSync('/tmp/x185.png',im.toPNG()))}catch{}console.log('HTML',(await ev("document.querySelector('.ov .edex').outerHTML")).slice(0,600));
ok('exportar: nome, formato, 360p a 4K, voz alta desmarcada, mais opcoes',/Nome/.test(tx)&&/360p/.test(tx)&&/4K/.test(tx)&&/60 fps/i.test(tx)&&!(await ev("document.querySelector('.ov .alck input').checked"))&&!!(await ev("document.querySelector('.ov .fnxm')"))&&!(await ev("document.querySelector('.ov .fnxm').open")),tx);
await ev("document.querySelector('.ov').remove();cr.ed.xn='teste480';cr.ed.xf='mp4';cr.ed.xr='480';cr.ed.xsz='auto';edExport();0");
for(let i=0;i<160&&!fs.existsSync(DL+'/teste480.mp4');i++)await sl(250);await sl(500);
const pr=fs.existsSync(DL+'/teste480.mp4')?cp.execSync("ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate -of csv=p=0 '"+DL+"/teste480.mp4'").toString().trim():'';
ok('480p no tamanho do video (4:3) e 60 fps',pr=='640,480,60/1',pr);
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
