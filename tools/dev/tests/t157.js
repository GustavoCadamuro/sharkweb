const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path'),http=require('http');
const S='/tmp/slw',V=S+'/cc/vz';
process.env.SL_VZ_ZIP_URL='http://127.0.0.1:8932/whisper-bin-x64.zip';process.env.SL_VZ_MODEL_URL='http://127.0.0.1:8932/modelo.bin';delete process.env.SL_WHISPER_BIN;
const UD='/tmp/e157-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const srv=http.createServer((q,r)=>{if(q.url=='/whisper-bin-x64.zip'){r.end(fs.readFileSync(V+'/whisper-bin-x64.zip'))}else if(q.url=='/modelo.bin'){r.setHeader('content-length',2000000);r.end(fs.readFileSync(V+'/modelo.bin'))}else if(q.url=='/uploads/missing.webp'){r.setHeader('content-type','image/webp');r.end(Buffer.alloc(5000,1))}else{r.statusCode=404;r.end()}}).listen(8932);
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/index.html','<!doctype html><html><body><h1>x</h1><img src="uploads/missing.webp"></body></html>');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1,url:'http://127.0.0.1:8932/pagina/'}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);await ev("abrir('pa')");await sl(3000);
// imagem que so existe no site publicado
const r1=await ev("api.mread({id:'pa',u:'/uploads/missing.webp'})");ok('mread busca no site publicado',r1&&r1.ok&&/^data:image\/webp/.test(r1.data),JSON.stringify(r1).slice(0,80));
const r2=await ev("api.fsize({id:'pa',files:['/uploads/missing.webp']})");ok('fsize mede a do site publicado',r2['/uploads/missing.webp']==5000,JSON.stringify(r2));
const r3=await ev("api.mread({id:'pa',u:'/uploads/nao-existe.png'})");ok('imagem que nao existe em lugar nenhum da erro claro',r3&&!r3.ok&&/nem no computador/.test(r3.error),r3&&r3.error);
// voz
if(!fs.existsSync(V+'/whisper-bin-x64.zip')){console.log('INFO parte da voz PULADA: o exemplo do whisper (cc/vz) nao esta no repositorio; o ditado so e conferido no computador dele');srv.close();return app.exit(0)}
await ev("tab='ai';side();0");await sl(2500);
const s0=await ev("api.vzStatus()");ok('voz: ainda nao instalada',!s0.ready&&s0.win,JSON.stringify(s0));
const ins=await ev("api.vzInstall()");ok('voz: instalou (programa+modelo)',ins&&ins.ok,JSON.stringify(ins));
ok('voz: pronta',(await ev("api.vzStatus()")).ready);
await ev("(()=>{const ac=new AudioContext();const o=ac.createOscillator();o.frequency.value=440;const g=ac.createGain();g.gain.value=.4;const d=ac.createMediaStreamDestination();o.connect(g);g.connect(d);o.start();navigator.mediaDevices.getUserMedia=async()=>d.stream;window.__ac=ac})()");
await ev("document.querySelector('#ccin').value='Antes.';ccDraft='Antes.';0");
await ev("ccMic();0");await sl(1800);
ok('gravando (botao vermelho e aviso)',await ev("vzSt=='rec'&&document.querySelector('#ccmic').classList.contains('rec')&&/Gravando/.test(document.querySelector('#ccvn').textContent)"));
await ev("ccMic();0");for(let i=0;i<40&&await ev("vzSt");i++)await sl(300);
const v=await ev("document.querySelector('#ccin').value");console.log('TXT',JSON.stringify(v));
ok('texto transcrito entrou na caixa com pontuacao',/Antes\. Olá, mude o título da página para Promoção Final\. Obrigado\./.test(v));
ok('rascunho guardado',await ev("ccDraft==document.querySelector('#ccin').value"));
// ao vivo: fala, pausa, texto aparece ANTES de parar
await ev("(()=>{const ac=new AudioContext();const o=ac.createOscillator();o.frequency.value=440;const g=ac.createGain();g.gain.value=.4;const d=ac.createMediaStreamDestination();o.connect(g);g.connect(d);o.start();window.__g=g;navigator.mediaDevices.getUserMedia=async()=>d.stream})()");
await ev("document.querySelector('#ccin').value='';ccDraft='';0");
await ev("ccMic();0");await sl(1600);
const lv=await ev("document.querySelector('#ccmic').style.getPropertyValue('--lv')");ok('microfone pulsa com o som',parseFloat(lv)>0.05,lv);
await ev("__g.gain.value=0;0");let live='';for(let i=0;i<30&&!/Obrigado/.test(live);i++){await sl(300);live=await ev("document.querySelector('#ccin').value")}
ok('texto apareceu ENQUANTO ainda gravando',/Obrigado/.test(live)&&await ev("vzSt=='rec'"),JSON.stringify(live));
await ev("ccMic();0");for(let i=0;i<40&&await ev("vzSt");i++)await sl(300);
const fin=await ev("document.querySelector('#ccin').value");ok('parar nao duplica o texto',(fin.match(/Obrigado/g)||[]).length==1,JSON.stringify(fin));
// sem texto/ruido: silencio
await ev("(()=>{const ac=new AudioContext();const d=ac.createMediaStreamDestination();navigator.mediaDevices.getUserMedia=async()=>d.stream})()");
await ev("ccMic();0");await sl(1500);await ev("ccMic();0");for(let i=0;i<40&&await ev("vzSt");i++)await sl(300);
ok('silencio nao insere nada',(await ev("document.querySelector('#ccin').value"))==fin);
}catch(e){console.log('ERR',e)}srv.close();app.exit(0)});
