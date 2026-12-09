const{app,BrowserWindow,nativeImage}=require('electron');const fs=require('fs'),path=require('path');
const S='/tmp/slw';
process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG='/tmp/mock184.log';try{fs.unlinkSync('/tmp/mock184.log')}catch{}
const UD='/tmp/e184-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.copyFileSync(S+'/cc/pg/index.html',d+'/index.html');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);await ev("abrir('pa')");await sl(3500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
const H=()=>F("document.getElementById('tt').textContent");
await ev("tab='ai';side();0");await sl(2000);
await ev("document.querySelector('#ccin').value='muda o título para Novo Título Top';ccGo();0");
for(let i=0;i<40&&await ev("ccB()");i++)await sl(250);await sl(3000);
ok('nexo mudou',(await H())=='Novo Título Top',await H());
await F("(()=>{const e=document.getElementById('btn');for(const t of ['mousedown','mouseup','click'])e.dispatchEvent(new MouseEvent(t,{bubbles:true,cancelable:true,view:window}));return 1})()");await sl(600);
for(const k of [5,7,3]){await ev("bDesign("+k+");0");await sl(900)}
const n0=await ev("cur.ops.length");ok('3 edições manuais',n0>=3,n0);
// cliques rápidos: 4 desfazer seguidos (3 manuais + Nexo)
await ev("undo();undo();undo();undo();0");for(let i=0;i<40&&await ev("hqN>0");i++)await sl(150);await sl(3000);
ok('rapido: tudo desfeito',(await ev("cur.ops.length"))==0,await ev("cur.ops.length"));
ok('rapido: titulo original',(await H())=='Título Original',await H());
ok('redo guardado',(await ev("rd.length"))==4,await ev("rd.length"));
await ev("redo();redo();redo();redo();0");for(let i=0;i<40&&await ev("hqN>0");i++)await sl(150);await sl(3000);
ok('refazer: nexo voltou',(await H())=='Novo Título Top',await H());
ok('refazer: edicoes voltaram',(await ev("cur.ops.length"))==n0,await ev("cur.ops.length"));
await ev("undo();0");for(let i=0;i<20&&await ev("hqN>0");i++)await sl(150);await sl(2500);
ok('undo depois do redo tira 1 manual',(await ev("cur.ops.length"))==n0-1&&(await H())=='Novo Título Top');
// historico
await ev("histToggle();0");await sl(300);const ht=await ev("document.querySelector('#hist').innerText");
ok('historico mostra Nexo, Atual e original',/Nexo/.test(ht)&&/Atual/.test(ht)&&/Página original/.test(ht),JSON.stringify(ht.slice(0,300)));
try{const im=await w.webContents.capturePage();fs.writeFileSync('/tmp/h184.png',im.toPNG())}catch{}
ok('historico com refazer ativo',await ev("!document.querySelector('#hist .hvb button:nth-child(2)').disabled"));
await ev("histToggle();0");
// imagem nova otimizada ao publicar
const big=nativeImage.createFromBuffer(Buffer.from((()=>{const W=2400,Hh=1600,b=Buffer.alloc(W*Hh*4);for(let i=0;i<W*Hh;i++){b[i*4]=(i*7)%255;b[i*4+1]=(i*13)%255;b[i*4+2]=(i>>3)%255;b[i*4+3]=255}return b})()),{width:2400,height:1600});
fs.writeFileSync(d+'/foto.jpg',big.toJPEG(95));const s0=fs.statSync(d+'/foto.jpg').size;
const r1=await ev("nxImgOpt(cur)");const s1=fs.statSync(d+'/foto.jpg').size;
ok('imagem nova otimizada',r1==1&&s1<s0,s0+' -> '+s1);ok('original guardado',fs.existsSync(d+'/_sl_bak/foto.jpg'));
ok('largura maxima 1400',nativeImage.createFromPath(d+'/foto.jpg').getSize().width==1400);
const r2=await ev("nxImgOpt(cur)");ok('não otimiza de novo',r2==0&&fs.statSync(d+'/foto.jpg').size==s1);
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
