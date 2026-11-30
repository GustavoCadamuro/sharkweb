const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e144-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const FT='/tmp/ftproot2/domains/teste.exemplo.com/public_html';fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT,{recursive:true});
const L=[];for(const id of['pa','pb']){const d=path.join(UD,'mirrors',id);fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/p1fx',d,{recursive:true});L.push({id,name:id=='pa'?'Front':'Upsell',mirror:true,files:1,ops:[],updated:1})}
fs.writeFileSync(UD+'/pages.json',JSON.stringify(L));
require('/tmp/dk140/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m.slice(0,200))});w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("cfg.ht={host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/teste.exemplo.com/public_html'};cfg.doms=[{h:'teste.exemplo.com',dir:'/domains/teste.exemplo.com/public_html'}];pages.forEach(p=>{p.domain='teste.exemplo.com';p.addr=1;p.path=p.id=='pa'?'':'up'});sc();1");
await ev("abrir('pa')");await sl(3500);
await ev("cur.ops.push({op:'style',path:[0],props:{color:'red'},t:Date.now()});api.mops({id:cur.id,ops:cur.ops});1");
await ev("pubClick()");await sl(1000);console.log('MD',JSON.stringify(await ev("(document.querySelector('.md')||{innerText:'-'}).innerText")).slice(0,200));
await ev("[...document.querySelectorAll('.md button')].find(b=>b.textContent=='Enviar').click()");await sl(30);
await ev("abrir('pb')");await sl(300);
for(let i=0;i<40;i++){await sl(500);if(await ev("!!pages.find(p=>p.id=='pa').pubAt"))break}await sl(800);
console.log('ST',await ev("JSON.stringify(pages.map(p=>({id:p.id,pub:p.pub,pubAt:!!p.pubAt,pubN:p.pubN,ops:p.ops.length,cur:cur.id})))"));
ok('Front marcada como publicada',await ev("pages.find(p=>p.id=='pa').pub===true"));
ok('Upsell (aberta no meio) NÃO foi marcada',await ev("!pages.find(p=>p.id=='pb').pub&&!pages.find(p=>p.id=='pb').pubAt"));
ok('arquivos chegaram no servidor',fs.existsSync(FT+'/index.html'));
ok('editor continua na outra página',await ev("cur.id=='pb'&&view=='edit'"));
}catch(e){console.log('ERR',e)}app.exit(0)});
