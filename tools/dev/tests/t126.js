const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e126-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});
const ev=c=>w.webContents.executeJavaScript(c);w.setSize(1500,900);await sl(800);
ok('menu lateral começa recolhido',await ev("document.documentElement.classList.contains('scol')"));
const src=fs.readFileSync('/home/claude/sharkweb/desktop/index.html','utf8');
ok('sem atualização automática',!/dLoad\(\{quiet:1\}\)/.test(src));
await ev("go('dash')");await sl(300);await ev("dDemo(1)");await sl(2200);
ok('funil no Dashboard',await ev("!!document.querySelector('.dvf')&&document.querySelectorAll('.dvfs').length==4"),await ev("[...document.querySelectorAll('.dvfs b')].map(b=>b.innerText).join(',')"));
ok('% dos cliques no funil',await ev("[...document.querySelectorAll('.dvfs em')].some(e=>/dos cliques/.test(e.innerText))"));
ok('mapa presente',await ev("document.querySelectorAll('#wmc .wml path').length>=150"),await ev("document.querySelectorAll('#wmc .wml path').length"));
ok('países pintados',await ev("document.querySelectorAll('#wmc .wmx path, #wmc .wmd').length>=3"),await ev("document.querySelectorAll('#wmc .wmx path, #wmc .wmd').length"));
ok('ranking com Brasil em primeiro',await ev("document.querySelector('.wmr span').innerText=='Brasil'"),await ev("[...document.querySelectorAll('.wmr span')].map(x=>x.innerText).join(' | ')"));
await ev("document.getElementById('wmc').scrollIntoView({block:'center'})");await sl(300);
fs.writeFileSync('/tmp/v59a.png',(await w.webContents.capturePage()).toPNG());
// tooltip
const pt=JSON.parse(await ev("(()=>{const p=document.querySelector('#wmc .wmx path[data-c=BR]');const r=p.getBoundingClientRect();return JSON.stringify([r.left+r.width*.55,r.top+r.height*.5])})()"));
w.webContents.sendInputEvent({type:'mouseMove',x:Math.round(pt[0]),y:Math.round(pt[1])});await sl(300);
ok('caixinha do país',await ev("!!document.getElementById('wmt')&&/Brasil/.test(document.getElementById('wmt').innerText)"),await ev("document.getElementById('wmt')&&document.getElementById('wmt').innerText.replace(/\\n/g,' | ')"));
fs.writeFileSync('/tmp/v59b.png',(await w.webContents.capturePage()).toPNG());
w.webContents.sendInputEvent({type:'mouseMove',x:5,y:5});await sl(250);
ok('caixinha some',await ev("!document.getElementById('wmt')"));
await ev("wmSet('n')");await sl(200);ok('troca para vendas',await ev("document.querySelector('.wmsg button.on').innerText=='Vendas'&&/vend/.test(document.querySelector('.wmr b').innerText)"));
await ev("wmSet('rev')");
// atualizado centralizado
await ev("window.scrollTo(0,0);document.querySelector('.pad').scrollTop=0");await sl(200);
const al=JSON.parse(await ev("(()=>{const a=document.querySelector('.dagr').getBoundingClientRect(),b=document.querySelector('.dtop button.b').getBoundingClientRect();return JSON.stringify([a.top+a.height/2,b.top+b.height/2,document.querySelector('.dagr').innerText])})()"));
ok('"Atualizado" alinhado ao botão',Math.abs(al[0]-al[1])<=2,al.join(' / '));
await ev("dd.at=Date.now()-3*60000-5000;document.querySelector('.dagr').textContent=agoTxt()");ok('há 3 minutos',await ev("document.querySelector('.dagr').innerText=='Atualizado há 3 minutos'"));
await ev("dd.at=Date.now()-61*60000");ok('há 1 hora',await ev("agoTxt()=='Atualizado há 1 hora'"));await ev("dd.at=Date.now()");
// olhinho só nos números
await ev("document.querySelector('.dpe').click()");await sl(700);
const info=JSON.parse(await ev("JSON.stringify({pvn:document.querySelectorAll('.pad.dx .pvn').length,h4:[...document.querySelectorAll('.pad.dx h4')].some(h=>h.closest('.pvn')||getComputedStyle(h).filter!='none'),title:getComputedStyle(document.querySelector('.dtop h1')).filter,filt:getComputedStyle(document.querySelector('.dfl')).filter,kpi:getComputedStyle(document.querySelector('.dk4 .dk b,.s2k b')).filter,lab:getComputedStyle(document.querySelector('.dk4 .dk span,.s2k span')).filter})"));console.log(JSON.stringify(info));
ok('números borrados',info.pvn>20&&/blur/.test(info.kpi));
ok('títulos e rótulos nítidos',!info.h4&&info.title=='none'&&info.filt=='none'&&info.lab=='none');
fs.writeFileSync('/tmp/v59c.png',(await w.webContents.capturePage()).toPNG());
await ev("document.getElementById('wmc').scrollIntoView({block:'center'})");await sl(500);
fs.writeFileSync('/tmp/v59d.png',(await w.webContents.capturePage()).toPNG());
await ev("document.querySelector('.dpe').click()");await sl(300);
ok('mostra de novo',await ev("getComputedStyle(document.querySelector('.dk4 .dk b,.s2k b')).filter=='none'"));
// Campanhas
await ev("go('camp')");await sl(2200);
ok('sem funil nas Campanhas',await ev("!document.querySelector('#cfn')&&!document.querySelector('.fzl')"));
const at1=await ev("dd.at");
let loads=0;await ev("window.__ld=0;const _o=dLoad;dLoad=function(){window.__ld++;return _o.apply(this,arguments)};0");
await ev("go('dash')");await sl(500);await ev("go('camp')");await sl(800);await ev("go('dash')");await sl(500);
ok('trocar de tela não recarrega',(await ev("window.__ld"))==0,await ev("window.__ld"));
ok('cada tela guarda a sua hora',await ev("dd.at>0"));
}catch(e){console.log('ERR',e)}app.exit(0)});
