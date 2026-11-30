const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e84-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pm1');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/v63fx/pages/imgs',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pm1',name:'M',mirror:true,files:5,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m,li,src)=>{if(l>=2)console.log('CONSOLE',m,src,li)});w.show();w.focus();w.webContents.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pm1')");await sl(3500);
const F=()=>w.webContents.mainFrame.frames[0];const fe=c=>F().executeJavaScript(c);
// 1) lista
await ev("imgsOpen()");await sl(3500);
const rows=await ev("JSON.stringify(imgRows.map(r=>[r.u,r.sz,r.k,r.els.length]))");console.log(rows);
ok('4 linhas',JSON.parse(rows).length==4);
ok('urls relativas (sem mirror://)',JSON.parse(rows).every(r=>r[0].startsWith('/')),JSON.parse(rows)[0][0]);
ok('miniaturas chegaram',await ev("document.querySelectorAll('.imt[style*=background-image]').length")>=3,await ev("document.querySelectorAll('.imt[style*=background-image]').length"));
fs.writeFileSync('/tmp/img84a.png',(await w.webContents.capturePage()).toPNG());
// 2) ir para imagem
await ev("imgsGo(0)");await sl(1500);
ok('selecionou prova',await ev("!!si&&si.img&&si.img.includes('prova')"));
ok('Qualidade aberta',await ev("!!document.querySelector('#sc_qld[open]')"));
await sl(500);console.log('peso',await ev("document.querySelector('#qlc').innerText"));
// 3) aplicar 12 KB
await ev("qlV.n=12;qlV.u='KB'");await ev("qlGo()");await sl(5000);
const src=await ev("si.img");ok('src webp',/\/uploads\/\d+-prova\.webp$/.test(src),src);
const f=path.join(d,src);ok('arquivo gravado',fs.existsSync(f)&&fs.statSync(f).size<=12300&&fs.statSync(f).size>5000,fs.existsSync(f)&&fs.statSync(f).size);
ok('Era -> agora',/Era .* agora/.test(await ev("document.querySelector('#qlc').innerText")),await ev("document.querySelector('#qlc').innerText"));
ok('so',await ev("si.so")=='img/prova.png');
await ev("qlGo(1)");await sl(800);ok('voltou',await ev("si.img")=='img/prova.png');
// 4) bg
await ev("tell({cmd:'goto',path:[0]})");await sl(900);
ok('bg',await ev("!!si.bgi"),await ev("si.bgi"));
await ev("qlV.n=30;qlV.u='KB'");await ev("qlGo()");await sl(5000);
ok('bg trocado',await ev("/uploads/.test(si.bgi)"),await ev("si.bgi"));
ok('bg aplicado no DOM',await fe("getComputedStyle(document.querySelector('.hero')).backgroundImage.includes('uploads')"));
// 5) otimizar pesadas
await ev("imgsOpen()");await sl(3500);
const hv=await ev("[...document.querySelectorAll('.ov .row button')].map(b=>b.textContent).join('|')");console.log('botoes',hv);
await ev("[...document.querySelectorAll('.ov .row button')].find(b=>/Otimizar/.test(b.textContent))&&[...document.querySelectorAll('.ov .row button')].find(b=>/Otimizar/.test(b.textContent)).click()");
for(let i=0;i<30&&await ev("qlBusy");i++)await sl(1000);await sl(2500);
console.log('ops',await ev("JSON.stringify(cur.ops.map(o=>o.op+':'+(o.k||'')+':'+(o.path||[]).join('.')))"));
const hero=await fe("[...document.querySelectorAll('img')].map(i=>i.getAttribute('src'))");console.log('srcs',JSON.stringify(hero));
ok('hero trocado nas 2',hero.filter(s=>/hero\.webp/.test(s)).length==2);
await sl(900);console.log('lista',await ev("document.querySelector('#imgl')&&document.querySelector('#imgl').innerText.replace(/\\n+/g,' | ')"));
fs.writeFileSync('/tmp/img84b.png',(await w.webContents.capturePage()).toPNG());
}catch(e){console.log('ERR',e)}app.exit(0)});
