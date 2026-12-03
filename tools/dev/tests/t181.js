/* v63.95b: cartao 3D girando (perspectiva no pai, @property, @layer, variaveis do :root, ::before) salvo em Meus elementos e colado em outra pagina */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e181-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const A=path.join(UD,'mirrors','pa'),Bd=path.join(UD,'mirrors','pb');fs.mkdirSync(A,{recursive:true});fs.mkdirSync(Bd,{recursive:true});
fs.writeFileSync(A+'/index.html','<!doctype html><html><body><p>base</p></body></html>');fs.writeFileSync(A+'/modelo-carta.html','<!doctype html><html><head><title>Carta teste</title><style>body{margin:0;background:#111}.c{width:200px;height:300px;margin:20px auto;background:#46f}</style></head><body><div class=c></div><script>document.querySelector(".c").textContent="vivo";document.body.style.minHeight="500px";setTimeout(function(){var d=document.createElement("div");d.style.cssText="height:900px;width:10px";document.body.appendChild(d)},1500)</script></body></html>');
fs.writeFileSync(Bd+'/index.html','<!doctype html><html><head><meta charset=utf-8><style>body{margin:0}</style></head><body><p>Outra pagina</p></body></html>');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1},{id:'pb',name:'B',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(4500);
await ev("libFromFiles({clientX:10,clientY:10})");await sl(2500);
const e=JSON.parse(await ev("JSON.stringify(libGet().els[0]||{})"));
ok('importou o arquivo como elemento',e.name=='Carta teste'&&/<iframe srcdoc=/.test(e.html||''),JSON.stringify(e).slice(0,200));
ok('altura medida',(()=>{const q=/max-width:1000px;height:(\d+)px/.exec(e.html);return q&&+q[1]>=500})(),e.html.slice(-200));
await ev("abrir('pb')");await sl(4000);await ev("libIns(0)");await sl(2000);
const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
const r=await F("(()=>{const f=document.querySelector('iframe[title]');return f&&f.contentDocument?f.contentDocument.querySelector('.c').textContent:'nao'})()");
ok('colado: carta funciona sozinha (script rodou)',r=='vivo',r);
await sl(3500);const hh=await F("(()=>{const f=document.querySelector('iframe[title]');return f?f.clientHeight:0})()");ok('auto-ajuste: bloco cresce quando o conteudo cresce (nao corta)',hh>=900,String(hh));
console.log('FIM')}catch(e){console.log('ERR ',e&&e.stack||e)}app.exit(0)});
