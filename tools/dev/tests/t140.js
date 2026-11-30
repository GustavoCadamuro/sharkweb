const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const OPS=process.env.OPS=='1';
const UD='/tmp/e140-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const FT='/tmp/ftproot2/domains/teste.exemplo.com/public_html';fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT,{recursive:true});
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/p1fx',d,{recursive:true});
const OLD='Caçar questão na internet e achar com erro',NEW='Pedir questão para a IA e passar a tarde conferindo e formatando';
const ops=OPS?[{op:'text',path:[0,0,0],html:OLD}]:[];
if(OPS)fs.writeFileSync(d+'/_sl_ops.json',JSON.stringify(ops));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops,updated:1,pub:true,pubAt:Date.now(),url:'https://teste.exemplo.com/',domain:'teste.exemplo.com'}]));
require('/tmp/dk140/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m.slice(0,200))});w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("cfg.ht={host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/teste.exemplo.com/public_html'};cfg.doms=[{h:'teste.exemplo.com',dir:'/domains/teste.exemplo.com/public_html'}];sc();1");
await ev("abrir('pa')");await sl(4000);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
ok('[antes] editor mostra a frase antiga',(await F("document.body.innerText")).includes(OLD));
await ev(`brgFull(${JSON.stringify('[[TROCAR]]\n'+OLD+'\n[[POR]]\n'+NEW+'\n[[FIM]]')})`);await sl(800);
await ev("document.querySelector('#pvy').click()");await sl(3500);
const t1=await F("document.body.innerText");
ok('[editor] mostra a frase NOVA na hora, sem fechar e abrir',t1.includes(NEW)&&!t1.includes(OLD),JSON.stringify(t1.slice(0,80)));
// aplicar de novo: deve avisar que já foi aplicada
await ev(`brgFull(${JSON.stringify('[[TROCAR]]\n'+OLD+'\n[[POR]]\n'+NEW+'\n[[FIM]]')})`);await sl(800);
const pv=await ev("(document.querySelector('.pvm')||{innerText:''}).innerText");ok('[repetir] avisa que a troca já foi aplicada',/já foi aplicada/i.test(pv)&&!/Não achei este trecho/.test(pv),JSON.stringify(pv.slice(0,160)));
await ev("(document.querySelector('#pvx')||{click(){}}).click()");await sl(300);
if(process.env.UNDO){await ev("brgUndoCode();1");await sl(500);await ev("[...document.querySelectorAll('.ov button')].find(b=>/Desfazer/.test(b.textContent)).click()");await sl(3500);const t=await F("document.body.innerText");ok('[desfazer] volta a frase antiga no editor e nas edições',t.includes(OLD)&&!t.includes(NEW)&&(await ev("JSON.stringify(cur.ops)")).includes(OLD),t.slice(0,60));app.exit(0);return}
// publicar
await ev("pubClick()");await sl(1200);await ev("[...document.querySelectorAll('.md button')].find(b=>b.textContent=='Enviar').click()");console.log('MODAL',JSON.stringify(await ev("(document.querySelector('.md')||{innerText:'-'}).innerText")).slice(0,400));for(let i=0;i<40;i++){await sl(500);const b=await ev("document.querySelector('#pbtn')&&document.querySelector('#pbtn').textContent");if(!/Publicando/.test(b||'')&&i>3)break}await sl(1500);console.log('STATE',JSON.stringify(await ev("({b:(document.querySelector('#pbtn')||{}).textContent,t:[...document.querySelectorAll('.toast,#toast,.tst')].map(x=>x.innerText).join('|'),m:(document.querySelector('.md')||{innerText:''}).innerText.slice(0,300)})")));
const up=fs.existsSync(FT+'/index.html')?fs.readFileSync(FT+'/index.html','utf8'):'';
ok('[site] arquivo publicado tem a frase nova',up.includes(NEW),up.length);
const w2=new BrowserWindow({show:false,width:800,height:600});await w2.loadURL('file://'+FT+'/index.html');await sl(1200);
const live=await w2.webContents.executeJavaScript('document.body.innerText');
ok('[site] ao abrir o site publicado aparece a frase NOVA',live.includes(NEW)&&!live.includes(OLD),JSON.stringify(live.slice(0,80)));
}catch(e){console.log('ERR',e)}app.exit(0)});
