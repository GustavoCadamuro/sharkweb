/* v63.95b: cartao 3D girando (perspectiva no pai, @property, @layer, variaveis do :root, ::before) salvo em Meus elementos e colado em outra pagina */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e179-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const A=path.join(UD,'mirrors','pa'),Bd=path.join(UD,'mirrors','pb');fs.mkdirSync(A,{recursive:true});fs.mkdirSync(Bd,{recursive:true});
fs.writeFileSync(A+'/index.html','<!doctype html><html><head><meta charset=utf-8><style>body{margin:0;height:900px}.cx{position:absolute;left:50%;top:80px;transform:translateX(-50%);width:300px;height:200px;background:url(img.png) center/cover,#123;border-radius:20px;color:#fff}</style></head><body><div class="cx" id="cx"><b>Oi</b></div></body></html>');
fs.writeFileSync(Bd+'/index.html','<!doctype html><html><head><meta charset=utf-8><style>body{margin:0}</style></head><body><p>Outra pagina</p></body></html>');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1},{id:'pb',name:'B',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAFklEQVQI12P8z8Dwn4EIwDiqkL4KAACMzgf+ZxXNzQAAAABJRU5ErkJggg==','base64');fs.writeFileSync(A+'/img.png',png);
await ev("abrir('pa')");await sl(4500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
await F("document.getElementById('cx').click()");await sl(400);await ev("libWant=1;tell({cmd:'copy',lib:1})");await sl(1500);
const e=JSON.parse(await ev("JSON.stringify(libGet().els[0]||{})"));
ok('guardou',!!e.html);
ok('fundo virou imagem embutida',/url\(data:image/.test(e.css),e.css.slice(0,300));
ok('normalizou posicao',/position:relative!important/.test(e.css)&&/max-width:300px/.test(e.css),e.css.slice(-250));
ok('tem medidas',/300x200/.test(e.snap||''),e.snap);
await ev("abrir('pb')");await sl(4000);await ev("libIns(0)");await sl(1000);
const j=JSON.parse(await F("(()=>{const x=document.querySelector('[class*=slx]'),r=x.getBoundingClientRect(),cs=getComputedStyle(x);return JSON.stringify({w:Math.round(r.width),h:Math.round(r.height),c:Math.round(r.left+r.width/2),vw:innerWidth,pos:cs.position,bg:cs.backgroundImage.slice(0,20)})})()"));
ok('colado: 300x200',j.w==300&&j.h==200,JSON.stringify(j));
ok('colado: centralizado',Math.abs(j.c-j.vw/2)<3,JSON.stringify(j));
ok('colado: imagem de fundo',/data:image/.test(j.bg),JSON.stringify(j));
console.log('FIM')}catch(e){console.log('ERR ',e&&e.stack||e)}app.exit(0)});
