const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e191-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/fx190b',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(5000);
let r=await ev("ckRun().then(d=>JSON.stringify((d&&d.r||[]).map(x=>x.t+':'+x.m)))");ok('página certa (downsell real): não acusa nada',r=='[]',r);
// pedido do usuário na conversa da Nexo (mesmo texto que ele mandou)
const msg="Seguinte, tá vendo esse botão aqui de comprar upsell? depois que a pessoa compra esse upsell através desse botão, ela vai para a área de membros, né? Mas agora eu quero que o botão que ela vá para esse site aqui, porque vai ser o segundo upsell. https://oferta.portaldaprogramacao.site/roboup2/";
ok('regex reconhece o pedido',await ev("CCDEST.test("+JSON.stringify(msg)+")&&/(compr|upsell)/i.test("+JSON.stringify(msg)+")"));
const recus="quando a pessoa clicar em não, obrigado, manda ela para https://oferta.portaldaprogramacao.site/robodown2/";ok('regex reconhece recusa',await ev("CCDEST.test("+JSON.stringify(recus)+")"));
ok('pedido comum não dispara',!(await ev("CCDEST.test('troca o título para Robótica fácil')")));
// bloco 💳 com botão ja ligado: escolher outra pagina troca so o destino
await ev("upWant={offer:'r3ehbrc',acc:'https://oferta.portaldaprogramacao.site/roboup2/'};1");const fr=w.webContents.mainFrame.frames.find(f=>/mirror/.test(f.url));await fr.executeJavaScript("parent.postMessage({sl:1,evt:'upok',already:1,offer:'r3ehbrc',acc:'members_area',rej:'members_area'},'*');1");
await sl(3000);const f=fs.readFileSync(d+'/index.html','utf8');
ok('bloco: destino trocado só no accept',/upsell-accept-url="https:\/\/oferta\.portaldaprogramacao\.site\/roboup2\/" offer-id="r3ehbrc" offer-type="downsell" upsell-reject-url="members_area"/.test(f));
ok('bloco: recusar intacto',/<cakto-upsell-reject data-sl="nao" class="no" upsell-reject-url="members_area">/.test(f));
}catch(e){console.log('ERR',e)}app.exit(0)});
