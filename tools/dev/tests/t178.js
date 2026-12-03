/* v63.95b: cartao 3D girando (perspectiva no pai, @property, @layer, variaveis do :root, ::before) salvo em Meus elementos e colado em outra pagina */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e178-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const A=path.join(UD,'mirrors','pa'),Bd=path.join(UD,'mirrors','pb');fs.mkdirSync(A,{recursive:true});fs.mkdirSync(Bd,{recursive:true});
fs.writeFileSync(A+'/index.html','<!doctype html><html><head><meta charset=utf-8><style>:root{--hue:260;--glow:rgba(120,90,255,.6)}@property --ang{syntax:"<angle>";inherits:false;initial-value:0deg}@layer base{.stage{display:flex;justify-content:center;padding:40px 0;perspective:900px;position:relative}}.stage .holo{width:220px;height:300px;border-radius:18px;transform-style:preserve-3d;animation:giro 6s linear infinite;background:conic-gradient(from var(--ang),hsl(var(--hue) 80% 60%),#fff,hsl(calc(var(--hue) + 80) 80% 70%));box-shadow:0 20px 60px var(--glow);position:relative}.holo::before{content:"";position:absolute;inset:6px;border-radius:12px;border:2px solid #fff}@keyframes giro{to{transform:rotateY(360deg)}}</style></head><body><h1>Pagina</h1><div class=stage><div class=holo id=hc><b>Marionetes</b></div></div></body></html>');
fs.writeFileSync(Bd+'/index.html','<!doctype html><html><head><meta charset=utf-8><style>body{margin:0}</style></head><body><p>Outra pagina</p></body></html>');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1},{id:'pb',name:'B',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(4500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
await F("document.getElementById('hc').click()");await sl(500);await ev("libWant=1;tell({cmd:'copy',lib:1})");await sl(900);
const e=JSON.parse(await ev("JSON.stringify(libGet().els[0]||{})"));
ok('guardou',!!e.html);
ok('leva a casca com a perspectiva (pai) e o cartao dentro',/class="[^"]*stage[^"]*"/.test(e.html)&&/class="[^"]*holo[^"]*"/.test(e.html),e.html.slice(0,200));
ok('CSS: perspective, preserve-3d, animacao, keyframes, @property, ::before',/perspective/.test(e.css)&&/preserve-3d/.test(e.css)&&/animation/.test(e.css)&&/@keyframes giro/.test(e.css)&&/@property --ang/.test(e.css)&&/::?before/.test(e.css),JSON.stringify(['persp',/perspective/.test(e.css),'3d',/preserve-3d/.test(e.css),'anim',/animation/.test(e.css),'kf',/@keyframes giro/.test(e.css),'prop',/@property --ang/.test(e.css),'bef',/::?before/.test(e.css)]));
ok('variaveis do :root resolvidas (--hue, --glow)',/--hue:\s*260/.test(e.css)&&/--glow/.test(e.css),e.css.slice(0,200));
ok('regra de dentro do @layer foi levada',/perspective:\s*900px/.test(e.css));
// cola em outra pagina
await ev("abrir('pb')");await sl(4000);await ev("libIns(0)");await sl(1000);
const r=await F("(()=>{const h=document.querySelector('.holo'),st=h&&h.parentElement,ch=h&&getComputedStyle(h),cs=st&&getComputedStyle(st);return JSON.stringify({has:!!h,persp:cs&&cs.perspective,ts:ch&&ch.transformStyle,an:ch&&ch.animationName,w:ch&&ch.width,h:ch&&ch.height,bg:ch&&ch.backgroundImage.slice(0,40),hue:ch&&ch.getPropertyValue('--hue').trim(),be:h&&getComputedStyle(h,'::before').content})})()");
const j=JSON.parse(r);
ok('colado: perspectiva do pai igual (900px)',j.persp=='900px',r);
ok('colado: 3D + animacao girando',j.ts=='preserve-3d'&&/giro/.test(j.an),r);
ok('colado: tamanho 220x300',j.w=='220px'&&j.h=='300px',r);
ok('colado: gradiente conico e variaveis',/conic/.test(j.bg)&&j.hue=='260',r);
ok('colado: detalhe ::before presente',/""|"/.test(j.be||'')&&j.be!='none',r);
console.log('FIM')}catch(e){console.log('ERR ',e&&e.stack||e)}app.exit(0)});
