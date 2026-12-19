const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e190-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync(process.env.FX||'/home/claude/sharkweb/tools/dev/fixtures/fx190',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=2&&!/Electron Security|sandbox|upsell\.js|ERR_/.test(m))console.log('CONSOLE',l,m.slice(0,300))});w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(5000);
let r=await ev("ckRun().then(d=>JSON.stringify((d&&d.r||[]).map(x=>x.t+(x.fix?'*':''))))");console.log('scan1',r);
ok('acusa falta do upsell.js',/"js\*"/.test(r));ok('acusa algo por cima do botão',/"cov\*"/.test(r));ok('não acusa recusar',!/rej/.test(r));ok('não acusa duplicado',!/dup/.test(r));
// destino: trocar so o link depois da compra
let x=await ev("ckDest('','accept','https://oferta.portaldaprogramacao.site/roboup2/')");await sl(2500);
const f=fs.readFileSync(d+'/index.html','utf8');ok('destino trocado no arquivo',x===true&&/upsell-accept-url="https:\/\/oferta\.portaldaprogramacao\.site\/roboup2\/"/.test(f));
ok('recusar e oferta intactos',/offer-id="abc1234"/.test(f)&&/upsell-reject-url="members_area">Sim/.test(f)&&/<cakto-upsell-reject upsell-reject-url="members_area">/.test(f));
ok('nada duplicado',(f.match(/<cakto-upsell-accept/g)||[]).length==1);
// corrigir: abre o aviso e clica em Corrigir (publicar interceptado)
await ev("window.__pc=0;pubClick=function(){window.__pc++};1");
await ev("ckRun().then(d=>ckModal(d,()=>{})).then(()=>1)");await sl(600);
const bt=await ev("[...document.querySelectorAll('button')].map(b=>b.textContent).filter(t=>/Corrigir|mesmo assim/.test(t)).join('|')");console.log('botoes',bt);
await ev("[...document.querySelectorAll('button')].find(b=>/Corrigir e publicar/.test(b.textContent)).click()");await sl(5500);
r=await ev("ckRun().then(d=>JSON.stringify((d&&d.r||[]).map(x=>x.t)))");console.log('scan2',r);
ok('depois de corrigir: nada acusado',r=='[]',r);ok('publicar chamado de novo',await ev("window.__pc")>=1);
const st=await ev("JSON.stringify(cur.ops.map(o=>o.op+':'+(o.k||Object.keys(o.props||{}).join(','))))");console.log('ops',st);
const fr=w.webContents.mainFrame.frames.find(f=>/mirror|pa/.test(f.url))||w.webContents.mainFrame.frames[0];if(fr){console.log('frame',fr.url);console.log('dbg',await fr.executeJavaScript("JSON.stringify({z:getComputedStyle(document.querySelector('cakto-upsell-accept')).zIndex,pos:getComputedStyle(document.querySelector('cakto-upsell-accept')).position,st:document.querySelector('cakto-upsell-accept').getAttribute('style'),js:!!document.querySelector('script[src*=\"upsell.js\"]'),slck:!!window.__SLCK,edit:!!window.__SL_EDIT,nops:(window.__SL_OPS||[]).length})"))}
// pagina sem problema: nao fala nada (sem cobertura, com script)
}catch(e){console.log('ERR',e)}app.exit(0)});
