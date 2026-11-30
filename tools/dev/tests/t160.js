const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const S='/tmp/slw';
process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG='/tmp/mock160.log';try{fs.unlinkSync('/tmp/mock160.log')}catch{}
const UD='/tmp/e160-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.copyFileSync(S+'/cc/pg4/index.html',d+'/index.html');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);await ev("abrir('pa')");await sl(3500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
const H=()=>F("document.getElementById('tt').textContent");
const disk=()=>fs.readFileSync(d+'/index.html','utf8');
await ev("tab='ai';side();0");await sl(2500);
ok('status pronto',await ev("!!(ccS&&ccS.installed&&ccS.loggedIn!==false)"),await ev("JSON.stringify(ccS)"));
ok('caixa de chat existe',await ev("!!document.querySelector('#ccin')&&!!document.querySelector('#ccm')"));
const L=()=>fs.readFileSync('/tmp/mock160.log','utf8').trim().split('\n').map(JSON.parse);
await ev("ccDraft='VELOCIDADE deixa o carrossel mais lento';side();0");await sl(400);await ev("ccGo();0");for(let i=0;i<80&&await ev("ccBusy");i++)await sl(500);await sl(2500);
ok('mapa da pagina foi enviado ao Claude',/<mapa_da_pagina>[\s\S]*carousel[\s\S]*20s[\s\S]*Provas/.test(L()[0].inp),L()[0].inp.slice(0,300));
ok('mapa lista o setInterval',/setInterval/.test(L()[0].inp));
ok('sem mudanca de tempo: tentou de novo sozinho',L().length>=2&&/velocidade\/tempo/.test(L()[1].inp));
ok('tempo mudou de verdade no arquivo',/44s/.test(disk())&&!/20s/.test(disk()),disk().slice(200,300));
ok('pagina nao foi revertida',!/voltei tudo/.test(await ev("document.querySelector('#ccm').innerText")));
ok('especialista no prompt do sistema',/Especialista em páginas que vendem/.test(L()[0].sys)&&/UPSELL/.test(L()[0].sys));
// pedido de velocidade que nunca muda: avisa
await ev("ccDraft='VELOCIDADE NUNCA deixa mais rapido';side();0");await sl(400);await ev("ccGo();0");for(let i=0;i<80&&await ev("ccBusy");i++)await sl(500);await sl(2500);
ok('avisa que nenhum tempo mudou',/Nenhum tempo ou velocidade mudou/.test(await ev("document.querySelector('#ccm').innerText")));
}catch(e){console.log('ERR',e)}app.exit(0)});
