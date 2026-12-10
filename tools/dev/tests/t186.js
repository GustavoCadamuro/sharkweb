/* v63.120: FinCut 2 players (nao para no corte), lixeira acompanha a visao, soltar em qualquer lugar, encaixar antes/depois, lembra formato, nome vira o da edicao; Vortex Converter; visual nao volta sozinho; faturamento = preco da venda */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs'),cp=require('child_process');
const S='/tmp/slw';process.env.SL_FFMPEG_BIN='/usr/local/bin/ffmpeg';
const UD='/tmp/e186-ud',DL='/tmp/e186-dl';for(const d of[UD,DL]){fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true})}app.setPath('userData',UD);app.setPath('downloads',DL);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');
const WEBA=UD+'/voz.weba';cp.execSync(`ffmpeg -v error -y -f lavfi -i "sine=f=300:d=2" -c:a libopus -f webm ${WEBA}`);
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
const V=S+'/av/vid.mp4';
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1500,1000);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
ipcMain.removeHandler('av:status');ipcMain.handle('av:status',()=>({ffmpeg:true,voz:true,win:true}));
// visual escolhido nao volta sozinho
await ev("stSet(1);cfg.sty=0;sc();stApply();0");ok('Visual 2 nao volta sozinho para o Visual 1',await ev("cfg.sty===1&&document.body.classList.contains('st2')"));
await ev("stSet(0);stApply();0");ok('Visual 1 escolhido por ele continua valendo',await ev("cfg.sty===0"));await ev("stSet(1);0");
// FinCut
await ev("FN.open=null;go('fin');0");await sl(600);await ev("finCreate();0");await sl(900);
ok('soltar arquivo: a tela inteira do FinCut aceita',await ev("!!document.querySelector('#fnroot[ondrop]')&&!document.querySelector('#edw[ondrop]')"));
await ev("edAddList([{path:'"+V+"',name:'vid.mp4'}]);0");for(let i=0;i<60&&await ev("cr.ed.files.some(f=>!f.dur)||!cr.ed.clips.length");i++)await sl(250);await sl(500);
await ev("cr.ed.t=1.5;edSplit();cr.ed.t=3;edSplit();0");await sl(200);
await ev("(()=>{const L=cr.ed.clips.slice().sort((a,b)=>a.t-b.t);cr.ed.sel=L[1].id;cr.ed.msel=[L[1].id];edDelSel();const R=cr.ed.clips.slice().sort((a,b)=>a.t-b.t);R[1].t=edEnd(R[0]);edAfter()})();0");await sl(400);
// toca 1,0 -> 2,3 s passando pelo corte em 1,5: o relogio nao pode ficar parado no corte
await ev("cr.ed.t=1.0;edPlay();window.__mx=0;window.__lt=cr.ed.t;window.__lw=performance.now();window.__li=setInterval(()=>{const n=performance.now();if(cr.ed.t>__lt+0.001){__lt=cr.ed.t;__lw=n}else __mx=Math.max(__mx,n-__lw)},20);0");await sl(1400);
const st=JSON.parse(await ev("clearInterval(__li);JSON.stringify({t:cr.ed.t,on:cr.ed.on,p:edVA().paused,mx:__mx,sw:!!cr.ed.vb})"));await ev("edStop();0");
ok('toca direto pelo corte (2 players, sem parar)',st.on&&!st.p&&st.t>1.8&&st.mx<250&&st.sw,JSON.stringify(st));
// lixeira acompanha a visao
await ev("(()=>{const R=cr.ed.clips.slice().sort((a,b)=>a.t-b.t);R[1].t=edEnd(R[0])+40;edAfter();edZoomStep&&edZoomStep(1);edZoomStep(1);edZoomStep(1)})();0");await sl(300);
const g=JSON.parse(await ev("(()=>{const tl=$('#edtl'),b=document.querySelector('#edsc .gp');if(!b)return'null';tl.scrollLeft=ED.PAD+(+b.dataset.s+5)*cr.ed.pps;tl.dispatchEvent(new Event('scroll'));const x=parseFloat(b.style.left);return JSON.stringify({x,a:tl.scrollLeft,b:tl.scrollLeft+tl.clientWidth})})()"));
ok('lixeirinha fica na parte do vazio que esta na tela',g&&g.x>=g.a&&g.x<=g.b,JSON.stringify(g));
// encaixar antes/depois
await ev("(()=>{cr.ed.clips=[];const f=cr.ed.files[0];['A','B','C'].forEach((n,i)=>cr.ed.clips.push({id:n,f:f.id,a:0,b:1,t:i}));edAfter()})();0");
await ev("(()=>{const k=cr.ed.clips.find(z=>z.id=='C');edInsert(k,{id:'A',side:'l'});edAfter()})();0");
const ord=await ev("cr.ed.clips.slice().sort((a,b)=>a.t-b.t).map(k=>k.id+':'+k.t.toFixed(1)).join(' ')");
ok('arrastar e soltar ANTES de outro trecho encaixa e empurra',ord=='C:0.0 A:1.0 B:2.0',ord);
await ev("(()=>{const k=cr.ed.clips.find(z=>z.id=='C');edInsert(k,{id:'A',side:'r'});edAfter()})();0");
const ord2=await ev("cr.ed.clips.slice().sort((a,b)=>a.t-b.t).map(k=>k.id+':'+k.t.toFixed(1)).join(' ')");
ok('soltar DEPOIS de outro trecho',ord2=='A:0.0 C:1.0 B:2.0',ord2);
await ev("cr.ed.ins={id:'A',side:'r'};edDraw();cr.ed.ins=null;0");ok('borda verde desenha sem erro',true);
// exportar: lembra o formato e o nome vira o da edicao
await ev("try{localStorage.removeItem('fnXf')}catch{};document.querySelectorAll('.ov').forEach(o=>o.remove());cr.ed.xn='Cv 99 Som Pro editado';cr.ed.xf='mp3';edExport();0");
for(let i=0;i<120&&!fs.existsSync(DL+'/Cv 99 Som Pro editado.mp3');i++)await sl(250);await sl(600);
ok('exportou em Downloads',fs.existsSync(DL+'/Cv 99 Som Pro editado.mp3'));
ok('nome digitado vira o nome da edicao',await ev("finCur().name=='Cv 99 Som Pro editado'"),await ev("finCur().name"));
await ev("cr.ed.xf='mp4';edExpOpen();0");await sl(300);ok('lembra o ultimo formato (MP3)',await ev("cr.ed.xf=='mp3'&&!!document.querySelector('.ov .fnxs button.on')&&document.querySelector('.ov .fnxs button.on').textContent=='MP3'"));
await ev("document.querySelectorAll('.ov').forEach(o=>o.remove());0");
// Vortex: converter
await ev("go('cri');0");await sl(500);await ev("cr.tab='home';criView();0");await sl(300);
ok('Vortex mostra Converter arquivos',/Converter arquivos/.test(await ev("document.querySelector('.vxcards').innerText")));
await ev("vxGoTab('cv');0");await sl(300);
await ev("cvSet({path:'"+WEBA+"',name:'voz.weba'});CV.fmt='mp3';cvRun();0");for(let i=0;i<80&&!fs.existsSync(DL+'/voz.mp3');i++)await sl(250);await sl(500);
ok('.weba vira MP3 em Downloads',fs.existsSync(DL+'/voz.mp3')&&/Mostrar na pasta/.test(await ev("document.querySelector('.cvw').innerText")));
await ev("CV.fmt='mp4';cvRun();0");for(let i=0;i<120&&!fs.existsSync(DL+'/voz.mp4');i++)await sl(250);await sl(800);
const pr=fs.existsSync(DL+'/voz.mp4')?cp.execSync("ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0 '"+DL+"/voz.mp4'").toString().trim():'';
ok('audio vira video vertical 9:16 com tela preta',pr=='1080,1920',pr);
await ev("cvSet({path:'"+V+"',name:'vid.mp4'});CV.fmt='mp3';cvRun();0");for(let i=0;i<80&&!fs.existsSync(DL+'/vid.mp3');i++)await sl(250);
ok('video vira MP3',fs.existsSync(DL+'/vid.mp3'));
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
