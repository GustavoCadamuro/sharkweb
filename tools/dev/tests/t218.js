/* v63.162: FinCut · legenda automática. A fala é ouvida no próprio computador (whisper de mentira nos testes), a tela desenha a legenda e o ffmpeg de verdade
   coloca por cima do vídeo. Confere o texto ("mais de 500" vira "+500", bloco não termina em "de"), o tempo (legenda só aparece quando há fala) e a cor. */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs'),cp=require('child_process');
process.env.SL_FFMPEG_BIN='/usr/local/bin/ffmpeg';process.env.SL_WHISPER_BIN='/home/claude/sharkweb/tools/dev/mocks/whisper-mock.js';process.env.SL_WHISPER_MODEL='/tmp/e218-model.bin';fs.writeFileSync('/tmp/e218-model.bin',Buffer.alloc(2e6));
const UD='/tmp/e218-ud',DL='/tmp/e218-dl';for(const d of[UD,DL]){fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true})}app.setPath('userData',UD);app.setPath('downloads',DL);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');
const V=UD+'/fala.mp4';cp.execSync(`ffmpeg -v error -y -f lavfi -i "color=c=0x202020:s=540x960:r=30:d=11" -f lavfi -i "sine=f=300:d=11" -c:v libx264 -preset ultrafast -pix_fmt yuv420p -c:a aac -shortest ${V}`);
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+String(x).slice(0,500):''));
/* quantos pontos da cor da legenda há na faixa onde ela fica, no instante t */
const blue=(f,t,col)=>{const b=cp.execSync(`ffmpeg -v error -ss ${t} -i "${f}" -frames:v 1 -vf scale=540:960 -f rawvideo -pix_fmt rgb24 -`,{maxBuffer:1e8}),W=540,H=960;let n=0;for(let y=Math.round(H*.62);y<Math.round(H*.84);y++)for(let x=0;x<W;x++){const i=(y*W+x)*3;if(Math.abs(b[i]-col[0])<45&&Math.abs(b[i+1]-col[1])<45&&Math.abs(b[i+2]-col[2])<45)n++}return n};
const white=(f,t,y0,y1)=>{const b=cp.execSync(`ffmpeg -v error -ss ${t} -i "${f}" -frames:v 1 -vf scale=540:960 -f rawvideo -pix_fmt rgb24 -`,{maxBuffer:1e8}),W=540,H=960;let n=0;for(let y=Math.round(H*y0);y<Math.round(H*y1);y++)for(let x=0;x<W;x++){const i=(y*W+x)*3;if(b[i]>225&&b[i+1]>225&&b[i+2]>225)n++}return n};
const durOf=f=>{try{return parseFloat(cp.execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${f}"`).toString())}catch{return 0}};
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1500,1000);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3&&!/Failed to load resource|net::ERR|favicon/.test(m))errs.push(m)});
ipcMain.removeHandler('av:status');ipcMain.handle('av:status',()=>({ffmpeg:true,voz:true,win:true}));
// 1) o texto da legenda
const W0=[["Professor",0,.5],["de",.5,.6],["Robótica,",.6,1.2],["já",1.3,1.45],["imaginou",1.45,2],["ter",2,2.2],["centenas",2.2,2.8],["de",2.8,2.9],["slides",2.9,3.4],["prontos?",3.4,4],["[Música]",4,4.5],["São",4.6,4.8],["mais",4.8,5],["de",5,5.1],["500",5.1,5.7],["slides",5.7,6.2],["organizados",6.2,7],["por",7,7.2],["tema.",7.2,7.8],["Clique",9,9.4],["em",9.4,9.5],["Saiba",9.5,9.9],["mais.",9.9,10.4]].map(x=>({t:x[0],a:x[1],b:x[2]}));
const PG=JSON.parse(await ev("JSON.stringify(capPages(capWords("+JSON.stringify(W0)+")).map(p=>p.map(w=>w.t)))")),flat=PG.flat();
ok('"mais de 500" vira "+500" e marcação [Música] sai',flat.includes('+500')&&!flat.includes('mais')&&!flat.some(t=>/^\[/.test(t))&&flat.filter(t=>t=='de').length==2,JSON.stringify(PG));
ok('blocos de até 4 palavras, quebrando na pontuação',PG.every(p=>p.length>=1&&p.length<=4)&&PG[0].join(' ')=='Professor de Robótica,'&&PG.some(p=>p[p.length-1]=='prontos?'),JSON.stringify(PG));
ok('nenhum bloco termina em "de", "por", "em"',PG.every(p=>p.length==1||!/^(de|por|em|a|o|e|com)$/i.test(p[p.length-1])),JSON.stringify(PG));
ok('nenhuma palavra se perde',flat.join(' ')=='Professor de Robótica, já imaginou ter centenas de slides prontos? São +500 slides organizados por tema. Clique em Saiba mais.',flat.join(' '));
// 2) janela de exportar
await ev("FN.open=null;go('fin');0");await sl(600);await ev("finCreate();0");await sl(900);
await ev("edAddList([{path:'"+V+"',name:'fala.mp4'}]);0");for(let i=0;i<80&&await ev("cr.ed.files.some(f=>!f.dur)||!cr.ed.clips.length");i++)await sl(250);await sl(500);
await ev("try{localStorage.removeItem('fnXf');localStorage.removeItem('fnCap')}catch{};cr.ed.xf='mp4';edExpOpen();0");await sl(400);
ok('Exportar em MP4 oferece a legenda automática, desligada por padrão',await ev("(()=>{const c=document.querySelector('.ov .fncap input[type=checkbox]');return !!c&&!c.checked&&!document.querySelector('.ov .fncs')&&/sem usar o Claude/.test(document.querySelector('.ov .fncap').textContent)})()"));
await ev("(()=>{const c=document.querySelector('.ov .fncap input[type=checkbox]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))})();0");await sl(300);
ok('ligou: 6 cores, posição e prévia desenhada',await ev("(()=>{const cv=document.querySelector('.ov #fncpv');if(!cv||document.querySelectorAll('.ov .fncs>button').length!=6||document.querySelectorAll('.ov .fncy button').length!=2)return false;const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let n=0;for(let i=0;i<d.length;i+=16)if(Math.abs(d[i]-30)<30&&Math.abs(d[i+1]-107)<30&&d[i+2]>225)n++;return n>50})()"));
ok('a voz alta e o nome continuam na janela (nada saiu)',await ev("!!document.querySelector('.ov .alck input')&&!!document.querySelector('.ov .edex .vqin')&&!!document.querySelector('.ov .fnxm')"));
await ev("document.querySelectorAll('.ov .fncs>button')[2].click();0");await sl(250);
ok('cor escolhida fica guardada',await ev("cr.ed.capc=='#12A150'&&JSON.parse(localStorage.getItem('fnCap')).c=='#12A150'&&JSON.parse(localStorage.getItem('fnCap')).on==1"));
await ev("document.querySelectorAll('.ov .fncs>button')[0].click();0");await sl(250);
// 3) exporta com legenda (ffmpeg de verdade)
await ev("document.querySelectorAll('.ov').forEach(o=>o.remove());cr.ed.xn='Cv 50 Som Robo editado';cr.ed.xr='720';edExport();0");
const F1=DL+'/Cv 50 Som Robo editado.mp4';for(let i=0;i<240&&!(fs.existsSync(F1)&&!await ev("!!cr.ed.exp"));i++)await sl(500);await sl(600);
ok('vídeo com legenda salvo em Downloads com o nome escolhido',fs.existsSync(F1)&&fs.statSync(F1).size>20000,fs.readdirSync(DL).join(','));
ok('aviso diz que saiu com legenda',await ev("/com legenda/.test(document.body.innerText)"));
const d1=durOf(F1);ok('mesma duração do vídeo (não corta nem estica)',Math.abs(d1-11)<.35,d1);
const BL=[30,107,255],b03=blue(F1,0.3,BL),b84=blue(F1,8.4,BL),b92=blue(F1,9.2,BL),b47=blue(F1,4.7,BL);
ok('palavra falada com fundo azul no começo (0,3 s) e no fim (9,2 s)',b03>400&&b92>300,JSON.stringify({b03,b92}));
ok('sem fala (8,4 s, entre "tema." e "Clique"): nenhuma legenda na tela',b84<20&&white(F1,8.4,.62,.84)<20,JSON.stringify({b84,w:white(F1,8.4,.62,.84)}));
ok('legenda volta quando a fala volta (4,7 s)',b47>200,b47);
ok('texto branco na faixa de baixo (73% da altura) e nada no meio da tela',white(F1,0.3,.66,.80)>300&&white(F1,0.3,.3,.55)<20,JSON.stringify([white(F1,0.3,.66,.80),white(F1,0.3,.3,.55)]));
// 4) sem legenda continua igual
await ev("cr.ed.cap=0;edCapSv();cr.ed.xn='Sem legenda';edExport();0");const F2=DL+'/Sem legenda.mp4';for(let i=0;i<160&&!(fs.existsSync(F2)&&!await ev("!!cr.ed.exp"));i++)await sl(500);await sl(400);
ok('com a legenda desligada, o vídeo sai sem legenda (como sempre)',fs.existsSync(F2)&&blue(F2,0.3,BL)<20&&white(F2,0.3,.62,.84)<20,fs.existsSync(F2)?blue(F2,0.3,BL):'não salvou');
// 5) outra cor e no meio
await ev("cr.ed.cap=1;cr.ed.capc='#F5B300';cr.ed.capy='m';edCapSv();cr.ed.xn='Amarela no meio';edExport();0");const F3=DL+'/Amarela no meio.mp4';for(let i=0;i<240&&!(fs.existsSync(F3)&&!await ev("!!cr.ed.exp"));i++)await sl(500);await sl(400);
const midY=(f,t,col)=>{const b=cp.execSync(`ffmpeg -v error -ss ${t} -i "${f}" -frames:v 1 -vf scale=540:960 -f rawvideo -pix_fmt rgb24 -`,{maxBuffer:1e8}),W=540,H=960;let n=0;for(let y=Math.round(H*.42);y<Math.round(H*.58);y++)for(let x=0;x<W;x++){const i=(y*W+x)*3;if(Math.abs(b[i]-col[0])<45&&Math.abs(b[i+1]-col[1])<45&&Math.abs(b[i+2]-col[2])<45)n++}return n};
ok('cor amarela e posição no meio valem no vídeo',fs.existsSync(F3)&&midY(F3,0.3,[245,179,0])>300&&blue(F3,0.3,[245,179,0])<20,fs.existsSync(F3)?JSON.stringify([midY(F3,0.3,[245,179,0]),blue(F3,0.3,[245,179,0])]):'não salvou');
// 5b) chamada animada (CTA): entra quando a fala diz "Clique" (9,0 s), palavra por palavra, com a setinha; antes disso não aparece nada
const band=(f,t,y0,y1,test)=>{const b=cp.execSync(`ffmpeg -v error -ss ${t} -i "${f}" -frames:v 1 -vf scale=540:960 -f rawvideo -pix_fmt rgb24 -`,{maxBuffer:1e8}),W=540,H=960;let n=0;for(let y=Math.round(H*y0);y<Math.round(H*y1);y++)for(let x=0;x<W;x++){const i=(y*W+x)*3;if(test(b[i],b[i+1],b[i+2]))n++}return n},isW=(r,g,b)=>r>225&&g>225&&b>225,isB=(r,g,b)=>Math.abs(r-30)<45&&Math.abs(g-107)<45&&Math.abs(b-255)<45;
await ev("cr.ed.xf='mp4';edExpOpen();0");await sl(400);
ok('com a legenda ligada aparece a opção da chamada animada, desligada por padrão',await ev("(()=>{const c=document.querySelector('.ov .fnct input');return !!c&&!c.checked&&!document.querySelector('.ov .fnci')})()"));
await ev("(()=>{const c=document.querySelector('.ov .fnct input');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))})();0");await sl(300);
ok('ligou: campo com o texto padrão "Clique no botão abaixo"',await ev("(document.querySelector('.ov .fnci')||{}).value=='Clique no botão abaixo'&&JSON.parse(localStorage.getItem('fnCap')).cta==1"));
await ev("document.querySelectorAll('.ov').forEach(o=>o.remove());cr.ed.capc='#1E6BFF';cr.ed.capy='b';edCapSv();cr.ed.xn='Com chamada';edExport();0");const F5=DL+'/Com chamada.mp4';for(let i=0;i<300&&!(fs.existsSync(F5)&&!await ev("!!cr.ed.exp"));i++)await sl(500);await sl(400);
ok('vídeo com legenda e chamada salvo',fs.existsSync(F5)&&Math.abs(durOf(F5)-11)<.35,fs.readdirSync(DL).join(','));
if(fs.existsSync(F5)){const w85=band(F5,8.5,.455,.655,isW),a85=band(F5,8.5,.60,.655,isB),w105=band(F5,10.5,.46,.60,isW),a105=band(F5,10.5,.60,.66,isB),w905=band(F5,9.05,.46,.60,isW),c105=band(F5,10.5,.67,.80,isW);
ok('antes de a fala dizer "Clique" (8,5 s) a chamada não aparece',w85<20&&a85<20,JSON.stringify({w85,a85}));
ok('depois (10,5 s): texto da chamada na tela e setinha na cor da legenda',w105>1500&&a105>150,JSON.stringify({w105,a105}));
ok('entrada suave: no primeiro instante (9,05 s) ainda há pouco texto',w905<w105*.5,JSON.stringify({w905,w105}));
ok('a legenda continua embaixo junto com a chamada',c105>200,c105);
const cy=t=>{const b=cp.execSync(`ffmpeg -v error -ss ${t} -i "${F5}" -frames:v 1 -vf scale=540:960 -f rawvideo -pix_fmt rgb24 -`,{maxBuffer:1e8}),W=540,H=960;let n=0,sy=0;for(let y=Math.round(H*.59);y<Math.round(H*.665);y++)for(let x=0;x<W;x++){const i=(y*W+x)*3;if(isB(b[i],b[i+1],b[i+2])){n++;sy+=y}}return n?sy/n:0},ys=[10.2,10.4,10.6,10.8].map(cy);
ok('a setinha fica balançando (muda de altura)',ys.every(v=>v>0)&&Math.max(...ys)-Math.min(...ys)>2.5,JSON.stringify(ys))}
await ev("cr.ed.cta=0;edCapSv();0");
// 5c) conferir o texto antes de gravar (opcional): corrige uma palavra, apaga um trecho
ok('regra da conferência: mesma quantidade de palavras mantém o tempo de cada uma; linha vazia sai; quantidade diferente divide o tempo do trecho',await ev("(()=>{const P=[[{t:'São',a:1,b:1.2},{t:'quinhetos',a:1.2,b:2}],[{t:'fora',a:3,b:3.5}],[{t:'um',a:4,b:4.4},{t:'dois',a:4.4,b:5}]],R=capFix(P,['São quinhentos','','um só trecho']);return R.length==2&&R[0][1].t=='quinhentos'&&R[0][1].a==1.2&&R[0][1].b==2&&R[1].length==3&&Math.abs(R[1][0].a-4)<1e-9&&Math.abs(R[1][2].b-5)<1e-9&&R[1][0].b<=R[1][1].a+1e-9})()"));
await ev("document.querySelectorAll('.ov').forEach(o=>o.remove());cr.ed.xf='mp4';edExpOpen();0");await sl(400);
if(process.env.SHOT){try{await ev("cr.ed.cta=1;edExpRe();0");w.setSize(1500,980);await sl(600);fs.writeFileSync('/tmp/up/ex.png',(await w.webContents.capturePage()).toPNG());await ev("cr.ed.cta=0;edExpRe();0")}catch(e){}}
w.setSize(1280,700);await sl(500);ok('em tela baixa (700 px) a janela Exportar cabe inteira: o meio rola e o botão Exportar fica à vista',await ev("(()=>{const m=document.querySelector('.ov .md'),b=m.querySelector('.row button.b'),r=m.getBoundingClientRect(),q=b.getBoundingClientRect(),x=m.querySelector('.fnxp');return r.top>=0&&r.bottom<=innerHeight&&q.bottom<=innerHeight&&q.top>0&&x.scrollHeight>=x.clientHeight})()"),await ev("JSON.stringify(document.querySelector('.ov .md').getBoundingClientRect())+innerHeight"));
await ev("(()=>{const x=document.querySelector('.ov .md>.fnxp');x.scrollTop=140;cr.ed.capy='m';edExpRe();window.__st=document.querySelector('.ov .md>.fnxp').scrollTop;cr.ed.capy='b';edExpRe()})();0");ok('trocar uma opção não joga a janela de volta para o topo',await ev('window.__st')>=100,await ev('window.__st'));w.setSize(1500,980);await sl(300);
ok('opção "Conferir o texto antes de gravar", desligada por padrão',await ev("(()=>{const c=[...document.querySelectorAll('.ov .fncl')].find(l=>/Conferir o texto/.test(l.textContent));return !!c&&!c.querySelector('input').checked})()"));
await ev("document.querySelectorAll('.ov').forEach(o=>o.remove());cr.ed.capr=1;cr.ed.cta=0;cr.ed.capc='#1E6BFF';cr.ed.capy='b';edCapSv();cr.ed.xn='Conferida';edExport();0");
for(let i=0;i<240&&!await ev("!!document.querySelector('.ov .fncrv')");i++)await sl(500);
const RV=await ev("[...document.querySelectorAll('.ov .fncrv input')].map(x=>x.value)")||[];
if(process.env.SHOT){try{w.setSize(1500,980);await sl(500);fs.writeFileSync('/tmp/up/rv.png',(await w.webContents.capturePage()).toPNG())}catch(e){}}
ok('depois de ouvir, abre a conferência com um trecho por linha',RV.length>=4&&/\+500/.test(RV.join(' '))&&RV[0]=='Professor de Robótica,',JSON.stringify(RV));
ok('enquanto ele confere, nada foi salvo ainda',!fs.existsSync(DL+'/Conferida.mp4'));
await ev("(()=>{[...document.querySelectorAll('.ov .fncrv input')].forEach(x=>{if(/clique|saiba/i.test(x.value))x.value=''});document.querySelector('.ov .md .row button.b').click()})()");
const F6=DL+'/Conferida.mp4';for(let i=0;i<300&&!(fs.existsSync(F6)&&!await ev("!!cr.ed.exp"));i++)await sl(500);await sl(400);
ok('gravou: o trecho apagado fica sem legenda (9,2 s) e o resto continua (0,3 s)',fs.existsSync(F6)&&blue(F6,9.2,BL)<20&&white(F6,9.2,.62,.84)<20&&blue(F6,0.3,BL)>400,fs.existsSync(F6)?JSON.stringify([blue(F6,9.2,BL),blue(F6,0.3,BL)]):'não salvou');
await ev("cr.ed.xn='Cancelada';edExport();0");for(let i=0;i<240&&!await ev("!!document.querySelector('.ov .fncrv')");i++)await sl(500);
await ev("document.querySelector('.ov .md .row button:not(.b)').click();0");await sl(1500);
ok('Cancelar na conferência: nada é salvo e ele é avisado',!fs.existsSync(DL+'/Cancelada.mp4')&&await ev("!cr.ed.exp&&/Cancelado/.test(document.body.innerText)"));
await ev("cr.ed.capr=0;edCapSv();0");
ok('a letra da legenda vem junto do app (Montserrat ExtraBold) e fica carregada',await ev("capFont().then(k=>k==1&&document.fonts.check('900 40px SLCap'))"),await ev("capFont().then(k=>k+'|'+document.fonts.check('900 40px SLCap'))"));
// 6) se não der para ouvir a fala, o vídeo sai mesmo assim e ele é avisado
process.env.SL_WHISPER_BIN='/tmp/nao-existe-whisper';
await ev("cr.ed.xn='Falhou a legenda';edExport();0");const F4=DL+'/Falhou a legenda.mp4';for(let i=0;i<160&&!(fs.existsSync(F4)&&!await ev("!!cr.ed.exp"));i++)await sl(500);await sl(400);
ok('falha ao ouvir a fala: vídeo salvo sem legenda e aviso claro',fs.existsSync(F4)&&midY(F4,0.3,[245,179,0])<20&&await ev("/salvo sem legenda/.test(document.body.innerText)"),fs.readdirSync(DL).join(','));
ok('sem erro no console',!errs.length,errs.join(' | '));
}catch(e){console.log('ERR  '+(e&&e.stack||e))}app.exit(0)});
