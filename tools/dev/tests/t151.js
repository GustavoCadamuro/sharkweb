const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e151-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.copyFileSync('/tmp/p2fx/index.html',d+'/index.html');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c),F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);await ev("abrir('pa')");await sl(3500);
await F("(()=>{const e=document.getElementById('btn');for(const t of ['mousedown','mouseup','click'])e.dispatchEvent(new MouseEvent(t,{bubbles:true,cancelable:true,view:window}));return 1})()");await sl(600);
await ev("tab='el';side();1");await sl(300);
const labels=()=>ev("[...document.querySelectorAll('#sp .rw')].find(r=>/Velocidade/.test(r.textContent))?[...document.querySelectorAll('#sp .rw')].find(r=>/Velocidade/.test(r.textContent)).textContent.replace(/\\s+/g,' '):''");
console.log('SEL',await ev("JSON.stringify({h:si&&si.href})"));
// o campo de link aparece em alguma seção; abre se necessário
let L=await labels();console.log('L',JSON.stringify(L));
ok('mostra Lento / Médio / Rápido quando o link é uma âncora',/Lento.*Médio.*Rápido/.test(L));
await ev("[...document.querySelectorAll('#sp .rw .sgm button')].find(b=>b.textContent=='Lento').click()");await sl(500);
ok('guarda a velocidade no botão',await F("document.getElementById('btn').getAttribute('data-slsp')")=='l');
ok('Lento aparece marcado',await ev("(()=>{const r=[...document.querySelectorAll('#sp .rw')].find(r=>/Velocidade/.test(r.textContent));return [...r.querySelectorAll('button.on')].map(b=>b.textContent).join()})()")=='Lento');
ok('vira edição salva',await ev("cur.ops.some(o=>o.op=='attr'&&o.k=='data-slsp'&&o.v=='l')"));
await ev("[...document.querySelectorAll('#sp .rw .sgm button')].find(b=>b.textContent=='Médio').click()");await sl(500);
ok('Médio = padrão (sem atributo)',(await F("document.getElementById('btn').getAttribute('data-slsp')"))===null);
}catch(e){console.log('ERR',e)}app.exit(0)});
