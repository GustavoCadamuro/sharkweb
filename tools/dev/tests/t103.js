const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e103-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const FT='/tmp/ftproot2/domains/teste.exemplo.com/public_html';fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT+'/_slh/data',{recursive:true});fs.mkdirSync(FT+'/_slt/data',{recursive:true});
fs.writeFileSync(FT+'/_slh/data/pabc123def.log','x\n');fs.writeFileSync(FT+'/_slh/data/poutro1234.log','y\n');for(const f of['orders.jsonl','visits.jsonl','raw.json','capi.json'])fs.writeFileSync(FT+'/_slt/data/'+f,'z');
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/popfx',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1,hk:'pabc123def',pub:true,pubAt:Date.now(),url:'https://teste.exemplo.com/',domain:'teste.exemplo.com'},{id:'pb',name:'B',mirror:true,files:1,ops:[],updated:1,pub:true,pubAt:Date.now()-1,url:'https://teste.exemplo.com/b/',domain:'teste.exemplo.com'}]));
require('/tmp/slw/v49/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const H="{host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/teste.exemplo.com/public_html'}";
await ev("cfg.ht="+H+";cfg.doms=[{h:'teste.exemplo.com',dir:'/domains/teste.exemplo.com/public_html'}];sc();1");
await ev("abrir('pa')");await sl(4500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
const bins=Array.from({length:100},(_,i)=>i<40?50-i*0.25:i<45?40-(i-40)*7:5);
await ev(`heat.st='ok';heat.data={ok:1,n:{m:50,d:50},eng:{m:900,d:900},bins:{m:${JSON.stringify(bins)},d:${JSON.stringify(bins)}}};heatTog();heatPanel()`);await sl(400);
const tx=await ev("document.getElementById('heatp').innerText");
ok('botão Ver onde mais saem',/Ver onde mais saem/.test(tx));ok('botões ignorar/zerar',/Ignorar minhas visitas/.test(tx)&&/Zerar mapa de calor/.test(tx));
ok('drop calculado',await ev("(()=>{const g=heatDrop('m');return g&&g.y>38&&g.y<46&&g.p>=30})()"),await ev("JSON.stringify(heatDrop('m'))"));
await ev("document.querySelector('.hgo').click()");await sl(1800);
ok('overlay ligado',await F("!!document.getElementById('__slheat')"));
ok('rolou até a saída',await F("window.scrollY>0||document.documentElement.scrollHeight<=innerHeight"),await F("window.scrollY+'/'+document.documentElement.scrollHeight+'/'+innerHeight"));
// badge
await ev("heat.badge=1;heatBadge()");ok('bolinha no ícone',await ev("document.getElementById('heatb').classList.contains('hdot')"));
await ev("heatGo()");ok('bolinha some ao clicar',await ev("!document.getElementById('heatb').classList.contains('hdot')"));
// ignorar
await ev("heatIgnore()");await sl(200);ok('ignorar mostra link',await ev("[...document.querySelectorAll('.ov input')].some(i=>i.value=='https://teste.exemplo.com/?sl_off=1')"));await ev("document.querySelector('.ov').remove()");
// zerar mapa
await ev("heatZero()");await sl(200);ok('zerar pede confirmação',await ev("/Zerar o mapa de calor\\?/.test(document.querySelector('.ov').innerText)"));
ok('ainda não apagou',fs.existsSync(FT+'/_slh/data/pabc123def.log'));
await ev("[...document.querySelectorAll('.ov button')].find(b=>/Sim, zerar/.test(b.textContent)).click()");await sl(2500);
ok('apagou só desta página',!fs.existsSync(FT+'/_slh/data/pabc123def.log')&&fs.existsSync(FT+'/_slh/data/poutro1234.log'));
// zerar rastreamento
await ev("cfg.trk={dom:'teste.exemplo.com',dir:'/domains/teste.exemplo.com/public_html',hs:'x',on:1};1");
await ev("trkZero()");await sl(200);ok('rastreamento pede confirmação',await ev("/Zerar dados do rastreamento/.test(document.querySelector('.ov').innerText)"));
await ev("[...document.querySelectorAll('.ov button')].find(b=>/Sim, zerar/.test(b.textContent)).click()");await sl(2500);
ok('apagou dados do rastreamento',['orders.jsonl','visits.jsonl','raw.json','capi.json'].every(f=>!fs.existsSync(FT+'/_slt/data/'+f)));
// dirty
ok('páginas publicadas ficam azuis após instalar',await ev("(()=>{pages.forEach(p=>p.cdirty=0);const n=trkDirty('teste.exemplo.com');return n==2&&pages.every(p=>p.cdirty>p.pubAt)})()"));
// scripts com sl_off
ok('heat html tem sl_off',await ev("heatHtml(cur).includes('sl_off')"));
ok('tracker tem sl_off',await ev("TRKJS.includes('sl_off')"));
fs.writeFileSync('/tmp/heatui2.png',(await w.webContents.capturePage()).toPNG());
}catch(e){console.log('ERR',e)}app.exit(0)});
