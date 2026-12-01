/* v63.85 editor: soltar arquivos, MP4 so com audio, marcar silencios, quadrado de selecao + Juntar, zoom no conteudo */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs'),path=require('path'),cp=require('child_process');
const S='/tmp/slw';process.env.SL_FFMPEG_BIN='/usr/local/bin/ffmpeg';process.env.SL_NO_DL_AUTO='1';
const UD='/tmp/e172-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([]));
const W='/tmp/t172av';fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(W,{recursive:true});
// 1s tom, 2s silencio, 1s tom, 0.3s silencio curto, 1s tom  -> 5.3s
const FF='/usr/local/bin/ffmpeg';
cp.execFileSync(FF,['-y','-f','lavfi','-i','sine=f=440:d=1','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-f','lavfi','-i','sine=f=330:d=1','-f','lavfi','-i','sine=f=550:d=1','-filter_complex','[1:a]atrim=0:2[s1];[1:a]atrim=0:0.3[s2];[0:a][s1][2:a][s2][3:a]concat=n=5:v=0:a=1','-ar','44100','-ac','1',W+'/fala.wav'],{stdio:'ignore'});
fs.copyFileSync(W+'/fala.wav',W+'/fala.xyz');
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1500,950);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
ipcMain.removeHandler('av:status');ipcMain.handle('av:status',()=>({ffmpeg:true,voz:true,win:true}));
const saved=[];ipcMain.removeHandler('av:save');ipcMain.handle('av:save',(_,a)=>{saved.push(a);return{ok:true}});
await ev("vxGoTab('edit');0");await sl(500);
// formatos desconhecidos entram se tiverem audio
const chk=await ev("api.avChk({paths:['"+W+"/fala.xyz','/etc/hostname']})");
ok('aceita extensao desconhecida quando tem audio e recusa texto',chk.length==1&&chk[0].name=='fala.xyz',JSON.stringify(chk));
// soltar: varios arquivos entram prontos na linha do tempo
await ev("edAddList([{path:'"+W+"/fala.wav',name:'fala.wav'},{path:'"+S+"/av/aud.wav',name:'aud.wav'}],1);0");
for(let i=0;i<80&&await ev("cr.ed.clips.length<2");i++)await sl(250);await sl(300);
ok('soltar: todos os arquivos ja ficam na linha do tempo',await ev("cr.ed.clips.length==2&&cr.ed.clips[1].t>=cr.ed.clips[0].b-.02"),await ev("JSON.stringify(cr.ed.clips)"));
// zoom foca no conteudo
const z=await ev("(()=>{const tl=document.querySelector('#edtl'),d=edDur();return{pps:cr.ed.pps,w:tl.clientWidth,end:ED.PAD+d*cr.ed.pps,sw:document.querySelector('#edsc').offsetWidth,zv:+document.querySelector('#edzm').value}})()");
ok('zoom: tudo cabe na tela com pouca folga no fim',z.end<=z.w&&z.end>z.w*0.85&&z.sw<=z.w+2,JSON.stringify(z));
await ev("edZoom(100);0");await sl(100);ok('zoom maximo chega a 400 e volta para tudo na tela',await ev("cr.ed.pps>=399")&&(await ev("edZoom(0);cr.ed.pps"))<z.pps*1.02);
// remover o segundo e trabalhar so com a fala
await ev("cr.ed.sel=cr.ed.clips[1].id;cr.ed.msel=[];edDelSel();0");await sl(200);
ok('so a fala na linha',await ev("cr.ed.clips.length==1"));
const dur0=await ev("edDur()");
// silencios
await ev("edSilMark('n');0");await sl(200);
const sg=await ev("cr.ed.sil&&cr.ed.sil.segs");
ok('silencios: acha o silencio longo (2s) e ignora a pausa curta',sg&&sg.length==1&&sg[0].t0>1&&sg[0].t0<1.4&&sg[0].t1>2.6&&sg[0].t1<3,JSON.stringify(sg));
ok('silencios: barra de revisao aparece com botao de apagar',await ev("!document.querySelector('#edsb').hidden&&/Apagar e fechar/.test(document.querySelector('#edsb').textContent)"));
await ev("edSilMark('s');0");const sgs=await ev("cr.ed.sil&&cr.ed.sil.segs");ok('sensibilidade suave tambem acha o longo',sgs&&sgs.length==1);
await ev("edSilMark('n');edSilApply();0");await sl(200);
const dur1=await ev("edDur()");
ok('apagar tira o silencio e fecha o espaco (sobra ~0,2+0,3 de margem)',dur0-dur1>1.2&&dur0-dur1<1.8&&await ev("cr.ed.clips.length==2&&document.querySelectorAll('.gp').length==0&&cr.ed.clips[1].t<=cr.ed.clips[0].b-cr.ed.clips[0].a+cr.ed.clips[0].t+.01"),dur0+' -> '+dur1);
await ev("edUndo();0");await sl(100);ok('desfazer volta o silencio',await ev("Math.abs(edDur()-"+dur0+")<.02&&cr.ed.clips.length==1"));
// quadrado de selecao + juntar
await ev("cr.ed.t=1;edSplit();cr.ed.t=3;edSplit();0");await sl(100);
ok('3 trechos antes de juntar',await ev("cr.ed.clips.length==3"));
const pos=await ev("(()=>{const r=document.querySelector('#edtl').getBoundingClientRect();return[r.left,r.top,cr.ed.pps]})()");
// arrasta um quadrado no fundo sobre os dois primeiros trechos (de baixo para cima, na regiao abaixo da faixa)
const yb=Math.round(pos[1]+270);
const x0=Math.round(pos[0]+ED_PAD()+0.2*pos[2]),x1=Math.round(pos[0]+ED_PAD()+2.5*pos[2]);function ED_PAD(){return 16}
w.webContents.sendInputEvent({type:'mouseMove',x:x0,y:yb});w.webContents.sendInputEvent({type:'mouseDown',x:x0,y:yb,button:'left',clickCount:1});
for(const [x,y] of [[x0+20,yb-20],[x1,yb-150],[x1,yb-200]])w.webContents.sendInputEvent({type:'mouseMove',x,y});
const mid=await ev("!!cr.ed.box&&cr.ed.msel.length");
w.webContents.sendInputEvent({type:'mouseUp',x:x1,y:yb-200,button:'left',clickCount:1});await sl(200);
ok('quadrado: escolhe os trechos tocados',mid>=1&&await ev("cr.ed.msel.length==2&&!cr.ed.box"),mid+' '+await ev("JSON.stringify(cr.ed.msel)"));
ok('botao Juntar liga com 2 escolhidos',await ev("(()=>{const b=document.querySelector('#edjn');return !b.disabled&&b.textContent=='Juntar'})()"));
await ev("edJoin();0");await sl(100);
ok('juntar: os 2 viram um bloco (mesmo g)',await ev("(()=>{const g=cr.ed.clips.filter(c=>c.g);return g.length==2&&g[0].g==g[1].g})()")&&await ev("document.querySelector('#edjn').textContent=='Separar'"));
// mover o bloco junto
await ev("(()=>{const e=cr.ed,L=e.clips.filter(c=>c.g),o=e.clips.find(c=>!c.g);o.t+=3;edSave();edDraw()})()");
// arrasta o bloco pelo mouse para a direita ate bater no outro: o bloco inteiro anda e nao sobrepoe
const y2=Math.round(pos[1]+140),xm=Math.round(pos[0]+16+0.5*pos[2]);
await ev("cr.ed.sel=cr.ed.clips.find(c=>c.g).id;cr.ed.msel=cr.ed.clips.filter(c=>c.g).map(c=>c.id);edDraw();0");
const t0s=await ev("cr.ed.clips.filter(c=>c.g).map(c=>c.t)");
w.webContents.sendInputEvent({type:'mouseMove',x:xm,y:y2});w.webContents.sendInputEvent({type:'mouseDown',x:xm,y:y2,button:'left',clickCount:1});
for(const dx of [10,30,60])w.webContents.sendInputEvent({type:'mouseMove',x:xm+dx,y:y2});w.webContents.sendInputEvent({type:'mouseUp',x:xm+60,y:y2,button:'left',clickCount:1});await sl(200);
const t1s=await ev("cr.ed.clips.filter(c=>c.g).map(c=>c.t)");
ok('mover o bloco move os dois trechos pelo mesmo tanto',t1s.length==2&&Math.abs((t1s[0]-t0s[0])-(t1s[1]-t0s[1]))<.001&&Math.abs(t1s[0]-t0s[0])>.05,JSON.stringify([t0s,t1s]));
// cortar dentro do bloco mantem o bloco
const gc=await ev("cr.ed.clips.filter(c=>c.g).length");
await ev("(()=>{const k=cr.ed.clips.find(c=>c.g);cr.ed.t=k.t+(k.b-k.a)/2;edSplit()})()");
ok('cortar dentro do bloco mantem o bloco junto',await ev("cr.ed.clips.filter(c=>c.g).length")==gc+1);
// separar
await ev("(()=>{const e=cr.ed;const g=e.clips.find(c=>c.g).g;e.msel=e.clips.filter(c=>c.g==g).map(c=>c.id);e.sel=e.msel[0];edBar();edJoin()})()");
ok('separar solta o bloco',await ev("cr.ed.clips.every(c=>!c.g)"));
// export mp4 so de audio
await ev("cr.ed.clips=cr.ed.clips.slice(0,1);cr.ed.msel=[];cr.ed.sel='';edDraw();0");
await ev("cr.ed.xf='mp4';cr.ed.xq='baixa';cr.ed.xn='So audio';edExport();0");for(let i=0;i<120&&saved.length==0;i++)await sl(250);
const info=saved[0]?cp.spawnSync(FF,['-i',saved[0].out]).stderr.toString():'';
ok('MP4 so com audio sai com imagem preta',saved.length==1&&/Video: h264/.test(info)&&/Audio:/.test(info),info.slice(-300));
await ev("edExpOpen();0");await sl(200);ok('opcao MP4 liga mesmo sem video',await ev("!Array.from(document.querySelectorAll('.ov .seg button')).find(b=>/MP4/.test(b.textContent)).disabled"));
ok('sem erros de script na tela',errs.length==0,errs.slice(0,3).join(' | '));
console.log('FIM');app.exit(0)}catch(e){console.log('EXC',e&&e.stack||e);app.exit(1)}});
