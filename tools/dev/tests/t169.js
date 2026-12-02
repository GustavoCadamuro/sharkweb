/* v63.84 backend: quadros do video, ondas do audio, exportar linha do tempo, .weba, uso semanal */
const{app,BrowserWindow,dialog,session,shell}=require('electron');const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const S='/tmp/slw';process.env.SL_FFMPEG_BIN='/usr/local/bin/ffmpeg';
const UD='/tmp/e169-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
const FF='/usr/local/bin/ffmpeg';const dur=f=>{const r=cp.spawnSync(FF,['-i',f],{encoding:'utf8'});const m=/Duration: (\d+):(\d+):([\d.]+)/.exec(r.stderr);return m?+m[1]*3600+ +m[2]*60+ +m[3]:-1};
const info=f=>cp.spawnSync(FF,['-i',f],{encoding:'utf8'}).stderr;
app.whenReady().then(async()=>{try{
new BrowserWindow({show:false});app.on('window-all-closed',e=>{});const fake={};const im={handle:(n,f)=>fake[n]=f};
const mod=require('/home/claude/sharkweb/desktop/crea.js');mod(im,{userData:()=>UD,dialog,win:()=>null,BrowserWindow,session,shell,vz:{ready:()=>true,tmp:()=>os.tmpdir()},cc:{},net:require('electron').net});
const ev={sender:{isDestroyed:()=>false,send(){}}};const A=S+'/av/aud.wav',V=S+'/av/vid.mp4';
const da=dur(A),dv=dur(V);ok('arquivos de teste existem',da>3&&dv>3,da+' '+dv);
// weba: aceito na lista e no limpar
const W='/tmp/e169.weba';try{fs.rmSync(W,{force:true})}catch{}cp.spawnSync(FF,['-y','-i',A,'-c:a','libopus',W]);if(!fs.existsSync(W)||fs.statSync(W).size<500)fs.copyFileSync(A,W);
ok('weba criado para o teste',fs.existsSync(W)&&dur(W)>3);
const chk=await fake['av:chk'](ev,{paths:[W,'/tmp/x.txt']});ok('av:chk aceita .weba e recusa .txt',chk.length==1&&/weba$/.test(chk[0].path),JSON.stringify(chk));
let seen=null;const dlg={showOpenDialog:async(w,o)=>{seen=o;return{canceled:true,filePaths:[]}}};
const modP=require('/home/claude/sharkweb/desktop/crea.js');
// quadros do video
let r=await fake['av:frames'](ev,{file:V,max:5});
ok('quadros: 5 imagens do video',r.ok&&r.items.length==5&&r.items.every(x=>fs.existsSync(x.path)&&fs.statSync(x.path).size>500),JSON.stringify(r).slice(0,200));
ok('quadros: instantes crescentes e dentro da duracao',r.ok&&r.items.every((x,i)=>i==0||x.t>=r.items[i-1].t)&&r.items[4].t<=Math.ceil(dv),JSON.stringify(r.items&&r.items.map(x=>x.t)));
ok('quadros: so em pasta propria (quadros)',r.ok&&r.items.every(x=>x.path.includes('/crea/quadros/')));
r=await fake['av:frames'](ev,{file:A,max:5});ok('quadros: so audio nao tem imagem',r.ok===false&&r.novideo==1,JSON.stringify(r));
r=await fake['av:frames'](ev,{file:'/tmp/nao-existe.mp4'});ok('quadros: arquivo inexistente da erro simples',r.ok===false&&!!r.error);
// ondas
r=await fake['ed:peaks'](ev,{file:A});const pk=r.ok?Buffer.from(r.peaks,'base64'):Buffer.alloc(0);
ok('ondas: 100 por segundo',r.ok&&Math.abs(pk.length-da*100)<=3,pk.length+' vs '+da*100);
ok('ondas: tem som e valores variam',pk.some(x=>x>20)&&Math.max(...pk)<=255,Math.max(...pk));
r=await fake['ed:peaks'](ev,{file:V});ok('ondas: video informa que tem imagem',r.ok&&r.video===true||r.video===1,JSON.stringify(r).slice(0,100));
r=await fake['ed:peaks'](ev,{file:W});ok('ondas: weba le',r.ok&&Buffer.from(r.peaks,'base64').length>200);
r=await fake['ed:peaks'](ev,{file:'/tmp/nao.mp3'});ok('ondas: arquivo inexistente da erro',r.ok===false&&!!r.error);
// exportar com espaco vazio no meio
const files=[{id:'a',path:A},{id:'v',path:V}];
let x=await fake['ed:export'](ev,{id:'t1',clips:[{f:'a',a:0,b:2,t:0},{f:'a',a:3,b:5,t:3}],files,fmt:'mp3',q:'alta',name:'Teste um'});
ok('exportar mp3 com espaco: 2s + 1s vazio + 2s = 5s',x.ok&&Math.abs(dur(x.out)-5)<.2,x.ok?dur(x.out):JSON.stringify(x));
ok('nome do arquivo respeitado',x.ok&&path.basename(x.out)=='Teste um.mp3');
x=await fake['ed:export'](ev,{id:'t2',clips:[{f:'a',a:0,b:2,t:0},{f:'a',a:3,b:5,t:2}],files,fmt:'mp3',q:'alta',name:'Junto'});
ok('depois de fechar o espaco: 4s',x.ok&&Math.abs(dur(x.out)-4)<.2,x.ok?dur(x.out):JSON.stringify(x));
const qa=await fake['ed:export'](ev,{id:'t3',clips:[{f:'a',a:0,b:4,t:0}],files,fmt:'mp3',q:'alta',name:'qa'}),qb=await fake['ed:export'](ev,{id:'t4',clips:[{f:'a',a:0,b:4,t:0}],files,fmt:'mp3',q:'baixa',name:'qb'});
ok('qualidade baixa gera arquivo menor',qa.ok&&qb.ok&&fs.statSync(qb.out).size<fs.statSync(qa.out).size,(qa.ok&&fs.statSync(qa.out).size)+' '+(qb.ok&&fs.statSync(qb.out).size));
x=await fake['ed:export'](ev,{id:'t5',clips:[{f:'a',a:0,b:3,t:0}],files,fmt:'wav',q:'alta',name:'w'});ok('exportar wav',x.ok&&/pcm_s16le/.test(info(x.out)),x.ok?'':JSON.stringify(x));
x=await fake['ed:export'](ev,{id:'t6',clips:[{f:'a',a:0,b:3,t:0}],files,fmt:'m4a',q:'media',name:'m'});ok('exportar m4a',x.ok&&/Audio: aac/.test(info(x.out)),x.ok?'':JSON.stringify(x));
x=await fake['ed:export'](ev,{id:'t7',clips:[{f:'v',a:0,b:2,t:0},{f:'v',a:3,b:5,t:3}],files,fmt:'mp4',q:'media',name:'vid'});
ok('exportar mp4: tem imagem e som, 5s com espaco',x.ok&&/Video: h264/.test(info(x.out))&&/Audio: aac/.test(info(x.out))&&Math.abs(dur(x.out)-5)<.3,x.ok?dur(x.out):JSON.stringify(x));
x=await fake['ed:export'](ev,{id:'t8',clips:[{f:'a',a:0,b:2,t:0}],files,fmt:'mp4',q:'media',name:'semvideo'});ok('mp4 sem video: sai com tela preta (permitido desde a v63.85)',x.ok===true&&x.dur>0,JSON.stringify(x));
x=await fake['ed:export'](ev,{id:'t9',clips:[],files,fmt:'mp3',q:'alta',name:'vazio'});ok('nada na linha do tempo: avisa',x.ok===false&&!!x.error);
x=await fake['ed:export'](ev,{id:'t10',clips:[{f:'zzz',a:0,b:2,t:0}],files,fmt:'mp3',q:'alta',name:'x'});ok('clipe de arquivo desconhecido e ignorado',x.ok===false);
x=await fake['ed:export'](ev,{id:'t11',clips:[{f:'a',a:0,b:2,t:0}],files,fmt:'mp3',q:'alta',name:'../../fora'});ok('nome malicioso fica dentro da pasta de saida',x.ok&&path.resolve(x.out).startsWith(path.resolve(UD)),x.ok?x.out:'');
// cancelar uma exportacao longa
const long=fake['ed:export'](ev,{id:'t12',clips:Array.from({length:40},(_,i)=>({f:'v',a:0,b:5,t:i*5})),files,fmt:'mp4',q:'alta',name:'longa'});
await new Promise(r=>setTimeout(r,500));await fake['av:cancel'](ev,{id:'t12'});x=await long;ok('cancelar exportacao para e avisa',x.ok===false,JSON.stringify(x).slice(0,120));
// uso semanal
const U=require('/home/claude/sharkweb/desktop/usage.js');
ok('uso: sem dado no comeco',U.get().seven_day===null);
U.note({status:'allowed',rateLimitType:'seven_day',utilization:.42,resetsAt:Math.floor(Date.now()/1000)+86400});
let g=U.get();ok('uso: guarda o que o Claude informou (42%)',g.seven_day&&Math.abs(g.seven_day.u-.42)<1e-9&&g.seven_day.reset>Date.now(),JSON.stringify(g));
ok('uso: 5 horas fica separado',g.five_hour===null);
U.note({status:'allowed',rateLimitType:'seven_day'});ok('uso: sem numero nao inventa (continua 42%)',Math.abs(U.get().seven_day.u-.42)<1e-9);
U.note({status:'allowed_warning',rateLimitType:'seven_day',surpassedThreshold:.75});g=U.get();ok('uso: aviso do Claude vira valor minimo (75%)',g.seven_day.u==.75&&g.seven_day.a==1,JSON.stringify(g.seven_day));
U.note({status:'rejected',rateLimitType:'seven_day'});ok('uso: limite batido = 100%',U.get().seven_day.u==1);
U.note({status:'allowed',rateLimitType:'five_hour',utilization:.1});ok('uso: 5h guardado',Math.abs(U.get().five_hour.u-.1)<1e-9);
U.note(null);U.note({rateLimitType:'outro',utilization:.9});ok('uso: lixo e ignorado',U.get().seven_day.u==1);
await new Promise(r=>setTimeout(r,300));ok('uso: salvo em arquivo',fs.existsSync(UD+'/claude-uso.json')&&JSON.parse(fs.readFileSync(UD+'/claude-uso.json','utf8')).seven_day.u==1);
ok('uso: IPC devolve o mesmo',JSON.stringify(await fake['usage:get']())==JSON.stringify(U.get()));
console.log('FIM');app.exit(0)}catch(e){console.log('EXC',e&&e.stack||e);app.exit(1)}});
