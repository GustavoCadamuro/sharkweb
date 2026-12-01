const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e89-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pm1');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/v63fx/pages/imgs',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pm1',name:'M',mirror:true,files:5,ops:[],updated:1,pub:true,pubAt:Date.now()-60000,pubSig:'[]',pubN:0,pubOps:[],url:'https://x.com/',domain:'x.com',addr:1,pubSeo:''}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pm1')");await sl(3000);await ev("tab='el';side();0");await sl(500);
ok('publicada sem alterações',await ev("dirty()")===false,await ev("dirty()"));
await ev("document.querySelectorAll('.prt .psw')[2].click()");await sl(400);
ok('mexeu na proteção -> com alterações',await ev("dirty()")===true);
ok('cartão Publicar mostra "com alterações"',/com alterações/.test(await ev("(document.querySelector('#main,body').innerText||'')+pubCard().replace(/<[^>]+>/g,' ')")));
await ev("cur.pubAt=Date.now()+10;");
ok('depois de publicar volta ao normal',await ev("dirty()")===false);
// funil: assinatura só muda quando a proteção foi mexida
ok('protSig vazio quando nunca mexeu',await ev("protSig({})")==='' && await ev("protSig({prot:{dl:0}})")!=='');
// padrão para quem nunca mexeu
ok('padrão sem prot',await ev("JSON.stringify(protOf({}))")=='{"dl":1,"zm":0,"pr":0}');
ok('desligar tudo = sem script',await ev("protHtml({prot:{dl:0,zm:0,pr:0}})")==='');
}catch(e){console.log('ERR',e)}app.exit(0)});
