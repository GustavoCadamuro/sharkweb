/* v63.116: FinCut — tela inicial com edicoes salvas, editor com zoom/minimapa, velocidade, volume, marcadores, exportar para Downloads */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs');
const S='/tmp/slw';process.env.SL_FFMPEG_BIN='/usr/local/bin/ffmpeg';process.env.SL_FFDBG='/tmp/fcdbg.txt';
const UD='/tmp/e183-ud',DL='/tmp/e183-dl';for(const d of[UD,DL]){fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true})}app.setPath('userData',UD);app.setPath('downloads',DL);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');fs.copyFileSync(S+'/av/aud.wav',DL+'/narracao.wav');fs.copyFileSync(S+'/av/vid.mp4',DL+'/Cv 40 cru.mp4');
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
const A=S+'/av/aud.wav',V=S+'/av/vid.mp4';
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1500,1000);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
ipcMain.removeHandler('av:status');ipcMain.handle('av:status',()=>({ffmpeg:true,voz:true,win:true}));
ok('FinCut na barra lateral',await ev("!!document.querySelector('#side .nav[data-v=fin]')"));
await ev("FN.open=null;go('fin');0");await sl(700);
ok('tela inicial: logo, Nova edição e vazio',await ev("!!document.querySelector('.fnh svg')&&!!document.querySelector('.fnnew')&&!!document.querySelector('.fnem')"));
await ev("finCreate();0");await sl(900);
ok('Nova edição abre o editor com nome',await ev("FN.open&&!!document.querySelector('.fne')&&document.querySelector('.fnnm').value=='Edição 1'"));
ok('editor: biblioteca, prévia, ferramentas, zoom, linha do tempo e minimapa',await ev("['#fnlb','#edpv','#edpl','#fnsp','#fnvl','#edzm','#edtl','#edmm'].every(s=>!!document.querySelector(s))"));
await ev("edAddList([{path:'"+A+"',name:'aud.wav'},{path:'"+V+"',name:'vid.mp4'}]);0");for(let i=0;i<60&&await ev("cr.ed.files.some(f=>!f.dur)||Object.keys(cr.ed.peaks).length<2");i++)await sl(250);await sl(400);
ok('arquivos entram e o primeiro vai para a linha do tempo',await ev("cr.ed.files.length==2&&cr.ed.clips.length==1"));
ok('salvamento automático na edição',await ev("finCur().ed.files.length==2&&finCur().ed.clips.length==1"));
await ev("edPut(cr.ed.files[1].id);0");await sl(300);
const d0=await ev("edDur()");
await ev("cr.ed.sel=cr.ed.clips[0].id;cr.ed.msel=[cr.ed.clips[0].id];finSpeed(2);0");await sl(200);
const d1=await ev("edDur()"),L0=await ev("cr.ed.clips[0].b-cr.ed.clips[0].a");
ok('velocidade 2x encurta o trecho e puxa o resto',Math.abs((d0-d1)-L0/2)<.05,d0+' '+d1+' '+L0);
await ev("cr.ed.t=0.5;edSplit();0");await sl(100);
ok('cortar trecho em 2x corta no ponto certo do arquivo',await ev("(()=>{const c=cr.ed.clips.slice().sort((a,b)=>a.t-b.t);return c.length==3&&Math.abs(c[0].b-1)<.02&&c[1].sp==2&&Math.abs(c[1].a-1)<.02})()"),await ev("JSON.stringify(cr.ed.clips)"));
await ev("cr.ed.sel=cr.ed.clips.slice().sort((a,b)=>b.t-a.t)[0].id;cr.ed.msel=[cr.ed.sel];finVol(150,1);0");await sl(100);
ok('volume do trecho',await ev("cr.ed.clips.some(c=>c.vol==1.5)"));
await ev("cr.ed.t=1.2;finMark();0");ok('marcador',await ev("cr.ed.marks.length==1&&cr.ed.marks[0].n==1"));
await ev("edZoom(0);0");const z0=await ev("cr.ed.pps");await ev("edZoomStep(1);edZoomStep(1);0");const z1=await ev("cr.ed.pps");
ok('zoom aproxima',z1>z0*2,z0+' '+z1);
await ev("cr.ed.t=1;edZoomCur();0");ok('zoom no cursor (perto para cortar palavra)',await ev("cr.ed.pps>=400&&cr.ed.zm==1"),await ev("cr.ed.pps"));
ok('minimapa mostra a janela do zoom',await ev("(()=>{const c=document.querySelector('#edmm'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<60&&d[i+1]>180&&d[i+2]>200)n++;return n>20})()"));
await ev("edUndo();0");ok('desfazer funciona',await ev("!cr.ed.clips.some(c=>c.vol==1.5)"));await ev("edRedo();0");
// exportar para Downloads, vertical, voz alta
await ev("cr.ed.xn='Cv 40 Som Info editado';cr.ed.xf='mp4';cr.ed.xsz='v';cr.ed.xq='baixa';cr.ed.loud=1;edExport();0");
for(let i=0;i<160&&!fs.existsSync(DL+'/Cv 40 Som Info editado.mp4');i++)await sl(250);await sl(600);
ok('exportou direto em Downloads com o nome do padrão',fs.existsSync(DL+'/Cv 40 Som Info editado.mp4'));
const pr=require('child_process').execSync("ffprobe -v error -show_entries stream=width,height -of csv=p=0 '"+DL+"/Cv 40 Som Info editado.mp4'").toString();
ok('vídeo vertical 1080x1920',/1080,1920/.test(pr),pr);
ok('selo Exportado na edição',await ev("!!finCur().exp"));
await ev("cr.ed.xn='mus test';cr.ed.xf='mp3';cr.ed.loud=0;cr.ed.mus={path:'"+A+"',name:'aud.wav',vol:.1};edExport();0");
for(let i=0;i<120&&!fs.existsSync(DL+'/mus test.mp3');i++)await sl(250);ok('exportar com música de fundo',fs.existsSync(DL+'/mus test.mp3'));
// voltar: edição salva em bloco com capa
await ev("finBack();0");await sl(1500);
ok('voltar mostra a edição em bloco',await ev("document.querySelectorAll('.fnc').length==1&&/Edição 1/.test(document.querySelector('.fnc').innerText)&&!!document.querySelector('.fnx')"));
for(let i=0;i<20&&!(await ev("!!FN.ps[0].cover"));i++)await sl(300);
ok('capa tirada do vídeo',await ev("/^data:image\\/jpeg/.test(FN.ps[0].cover||'')"));
await ev("finDup(FN.ps[0].id);0");await sl(300);ok('duplicar',await ev("FN.ps.filter(p=>!p.del).length==2"));
await ev("finRename(FN.ps[0].id,'Teste B');finView();0");await sl(300);
await ev("FN.q='teste b';finGrid();0");ok('busca por nome',await ev("document.querySelectorAll('.fnc').length==1"));await ev("FN.q='';finView();0");
await ev("finDel(FN.ps[0].id);0");await sl(300);ok('excluir vai para a lixeira',await ev("document.querySelectorAll('.fnc').length==1&&!!document.querySelector('.fntr')"));
await ev("finRestore(FN.ps.find(p=>p.del).id);0");await sl(300);ok('recuperar da lixeira',await ev("document.querySelectorAll('.fnc').length==2"));
// reabrir mantem tudo
await ev("finOpen(FN.ps.find(p=>p.name=='Edição 1').id);0");await sl(1200);
ok('reabrir: trechos, velocidade, volume e marcador voltam',await ev("cr.ed.clips.length==3&&cr.ed.clips.some(c=>c.sp==2)&&cr.ed.clips.some(c=>c.vol==1.5)&&cr.ed.marks.length==1"));
// biblioteca de downloads
await ev("FN.lib='dl';finLibPaint();0");await sl(800);
ok('biblioteca mostra a pasta Downloads',await ev("document.querySelectorAll('.fndi').length")>=3,await ev("document.querySelectorAll('.fndi').length"));
await ev("finDlAdd([...FN.dl.files].findIndex(f=>f.name=='narracao.wav'));0");await sl(800);
ok('puxar arquivo da biblioteca',await ev("cr.ed.files.some(f=>f.name=='narracao.wav')"));
await sl(1000);const st=JSON.parse(fs.readFileSync(UD+'/fincut.json','utf8'));
ok('edições salvas em disco',st.ps.length==2&&st.ps.some(p=>p.ed.marks.length==1));
ok('sem erros de script',errs.length==0,errs.slice(0,3).join(' | '));
console.log('FIM');app.exit(0)}catch(e){console.log('EXC',e&&e.stack||e);app.exit(1)}});
