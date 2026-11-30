const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e100-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/popfx',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("cfg.ht={host:'x',user:'u',pass:'p',tls:0,dir:'/d'};1");
await ev("abrir('pa')");await sl(4500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
ok('ícone na barra',await ev("!!document.getElementById('heatb')"));
await ev("heatTog()");await sl(300);ok('painel abre',await ev("!!document.getElementById('heatp')"));
ok('sem publicar: avisa',/Publique a página/.test(await ev("document.getElementById('heatp').innerText")),(await ev("document.getElementById('heatp').innerText")).replace(/\n/g,' | ').slice(0,200));
await ev("cur.pub=true;cur.url='https://teste.exemplo.com/';heat.st='ok';heat.data={ok:1,n:{m:50,d:20},eng:{m:900,d:500},bins:{m:Array.from({length:100},(_,i)=>Math.max(2,50-Math.floor(i/2.2))),d:Array.from({length:100},(_,i)=>Math.max(1,20-Math.floor(i/6)))},clk:{m:[[10,5,4]],d:[]}};heat.on=1;heatSend();heatPanel()");await sl(500);
ok('calor aparece na página',await F("!!document.getElementById('__slheat')"));
ok('legenda aparece',await F("!!document.getElementById('__slheatlg')"));
ok('painel mostra números',/50[\s\S]*visitas/.test(await ev("document.getElementById('heatp').innerText")),(await ev("document.getElementById('heatp').innerText")).replace(/\n/g,' | ').slice(0,300));
await ev("heat.mode='d';heatSend()");await sl(300);ok('PC: n diferente',await F("document.getElementById('__slheatlg').innerText.includes('20 visitas')"));
{const im=await w.webContents.capturePage();fs.writeFileSync('/tmp/heatui.png',im.toPNG())}
await ev("heat.on=0;heatSend()");await sl(300);ok('desligar remove',await F("!document.getElementById('__slheat')&&!document.getElementById('__slheatlg')"));
await ev("heat.on=1;heatSend();loadFr(1)");await sl(3500);ok('volta depois de recarregar o editor',await F("!!document.getElementById('__slheat')"));
await ev("heatSet(false)");ok('desligar coleta tira do HTML',await ev("!trkHtml(cur,'https://x/').includes('_slh')")&&await ev("cur.heat===0"));
await ev("heatSet(true)");ok('ligar coleta põe no HTML',await ev("trkHtml(cur,'https://x/').includes('_slh/collect.php')"));
ok("publicada fica azul ao mudar",await ev("(cur.pub=true,cur.pubAt=Date.now()-5000,heatSet(false),cur.cdirty>cur.pubAt)"));
}catch(e){console.log('ERR',e)}app.exit(0)});
