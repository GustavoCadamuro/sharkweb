/* v63.95b: cartao 3D girando (perspectiva no pai, @property, @layer, variaveis do :root, ::before) salvo em Meus elementos e colado em outra pagina */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e180-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const A=path.join(UD,'mirrors','pa'),Bd=path.join(UD,'mirrors','pb');fs.mkdirSync(A,{recursive:true});fs.mkdirSync(Bd,{recursive:true});
fs.writeFileSync(A+'/index.html','<!doctype html><html><head><meta charset=utf-8><style>body{margin:0}.cardx{width:200px;height:100px;background:#246;color:#fff}</style></head><body><div class="cardx" id="cx">x</div><script>document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll(".cardx").forEach(function(e){e.setAttribute("data-vivo","sim");e.textContent="vivo"})})</script></body></html>');
fs.writeFileSync(Bd+'/index.html','<!doctype html><html><head><meta charset=utf-8><style>body{margin:0}</style></head><body><p>Outra pagina</p></body></html>');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1},{id:'pb',name:'B',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(4500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
await F("document.getElementById('cx').click()");await sl(400);await ev("libWant=1;tell({cmd:'copy',lib:1})");await sl(1500);
const e=JSON.parse(await ev("JSON.stringify(libGet().els[0]||{})"));
ok('guardou o script',/DOMContentLoaded/.test(e.js||''),JSON.stringify(e).slice(0,200));
await ev("abrir('pb')");await sl(4000);await ev("libIns(0)");await sl(1200);
const r=await F("(()=>{const x=document.querySelector('.cardx');return x?x.getAttribute('data-vivo')+'|'+x.textContent:'nao'})()");
ok('colado: script rodou na outra pagina',r=='sim|vivo',r);
// resposta da Nexo vira elemento
const t=await ev("(()=>{libNx=null;const r=libFromNexo('<elemento nome=\"Teste Nexo\"><style>.slxab123{color:red}</style><div class=\"slxab123\">oi</div><script>document.querySelectorAll(\".slxab123\").forEach(function(e){e.dataset.v=1})</script></elemento>Recriei tudo.');const x=libGet().els[0];return JSON.stringify({r,n:x.name,s:x.sid,js:!!x.js,css:x.css.length>0,html:x.html})})()");
const j=JSON.parse(t);
ok('Nexo: resposta vira elemento salvo',j.n=='Teste Nexo'&&j.s=='slxab123'&&j.js&&j.css&&!/script|style/.test(j.html)&&/Recriei/.test(j.r),t);
console.log('FIM')}catch(e){console.log('ERR ',e&&e.stack||e)}app.exit(0)});
