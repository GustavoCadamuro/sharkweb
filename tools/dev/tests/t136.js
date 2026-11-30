const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e136-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/spfx',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1,pub:true,url:'https://oferta.exemplo.com.br/pa/'}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
let calls=[],mode='ok';
app.whenReady().then(async()=>{ipcMain.removeHandler('shttp');ipcMain.handle('shttp',async(_,{url})=>{calls.push(url);await sl(300);if(mode=='lim')return{status:429,b64:''};const st=/strategy=mobile/.test(url);return{status:200,b64:Buffer.from(JSON.stringify({lighthouseResult:{categories:{performance:{score:st?.78:.96}}}})).toString('base64')}});
try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=2&&!/Electron Security|sandbox/.test(m))console.log('CONSOLE',l,m.slice(0,300))});w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(5000);
await ev("document.querySelector('#spdb').click()");for(let i=0;i<60;i++){await sl(400);if(!(await ev("spd.busy")))break}
ok('medido',await ev("!!spd.res"));
ok('botao google habilitado',await ev("!document.querySelector('#spdp .spo .b2').disabled"));
await ev("spdGoogle()");await sl(1200);
ok('2 chamadas (celular e computador)',calls.length==2&&/strategy=mobile/.test(calls[0]+calls[1])&&/strategy=desktop/.test(calls[0]+calls[1]),calls.length);
const g=await ev("cur.spdG");ok('guardou 78 e 96',g&&g.m.s==78&&g.d.s==96,JSON.stringify(g));
ok('painel mostra 78 e 96',/78/.test(await ev("document.querySelector('#spdp .sgr').textContent"))&&/96/.test(await ev("document.querySelector('#spdp .sgr').textContent")));
await ev("document.querySelector('#spdp').scrollTop=9999");await sl(200);await w.webContents.capturePage().then(i=>fs.writeFileSync('/tmp/e136.png',i.toPNG()));
mode='lim';await ev("spdGoogle()");await sl(1200);
const g2=await ev("cur.spdG");ok('limite mantém o anterior',g2&&g2.m.s==78,JSON.stringify(g2));
ok('aviso de limite',/limite/.test(await ev("document.querySelector('#spdp .spo').textContent")));
// despublicada
await ev("cur.pub=false;spdPaint()");ok('sem publicar: botão desabilitado',await ev("document.querySelector('#spdp .spo .b2').disabled"));
// painel fecha ao abrir o mapa de calor e vice-versa
await ev("cur.pub=true;heatTog()");ok('mapa de calor fecha velocidade',await ev("!document.querySelector('#spdp')&&!!document.querySelector('#heatp')"));
await ev("spdTog()");ok('velocidade fecha mapa de calor',await ev("!!document.querySelector('#spdp')&&!document.querySelector('#heatp')"));
await ev("sair2&&sair2()").catch(()=>{});await sl(600);ok('sair do editor fecha painel',await ev("!document.querySelector('#spdp')"));
}catch(e){console.log('ERR',e)}app.exit(0)});
