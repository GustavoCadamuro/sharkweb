/* v63.162: fim dos avisos falsos depois de publicar. "O site no ar ainda não atualizou" aparecia com a página já no ar (o esperado era anotado antes de
   a publicação trocar as imagens pelas versões leves) e "O endereço não mostra os arquivos enviados" aparecia quando só o arquivo de controle vinha de cache.
   Servidor web de verdade (neste processo) em cima da pasta do FTP, com botões para simular cache. */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path'),http=require('http');
const UD='/tmp/e216-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const FT='/tmp/ftproot2/domains/t216.exemplo.com/public_html';fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT,{recursive:true});
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/fx196',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'Robótica',mirror:true,files:1,ops:[],updated:1}]));
const PORT=8931,WEB='http://127.0.0.1:'+PORT,MODE={json:'',page:''},OLD='<!doctype html><title>ANTIGA</title>VERSAO ANTIGA\n<!--sl-pub:0123456789abcdef-->',OUTRO='<!doctype html><title>Outro</title>site de outro servidor';
const MIME={html:'text/html; charset=utf-8',json:'application/json',webp:'image/webp',png:'image/png',js:'text/javascript',css:'text/css'};
http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(/\/_sl_pub\.json$/.test(u)&&MODE.json){s.writeHead(200,{'Content-Type':MIME.json});return s.end('{"token":"velho"}')}
 if(u.endsWith('/'))u+='index.html';if(/index\.html$/.test(u)&&MODE.page){s.writeHead(200,{'Content-Type':MIME.html});return s.end(MODE.page=='outro'?OUTRO:OLD)}
 const f=path.join(FT,u);if(!f.startsWith(FT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end('404')}s.writeHead(200,{'Content-Type':MIME[f.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'});s.end(fs.readFileSync(f))}).listen(PORT,'127.0.0.1');
require('/tmp/dk140/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+String(x).slice(0,400):''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c),H="{host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/t216.exemplo.com/public_html'}";
const OPS=[{op:'attr',path:[0,1],k:'src',v:'/uploads/slide0.webp',t:1},{op:'attr',path:[1,0],k:'src',v:'/uploads/slide1.webp',t:2},{op:'attr',path:[1,1],k:'src',v:'/uploads/slide2.webp',t:3},{op:'attr',path:[1,2],k:'src',v:'/uploads/slide0.webp',t:4}];
const pub=async()=>JSON.parse(await ev("api.hftp({h:"+H+",mirror:'pa',inject:'',ops:"+JSON.stringify(OPS)+",path:'robotica',owner:{id:'pa',name:'A'},force:true,speed:{on:true},liveGap:250,domain:'"+WEB+"/robotica'}).then(x=>JSON.stringify(x))"));
const chk=async()=>JSON.parse(await ev("api.liveChk({id:'pa',url:'"+WEB+"/robotica/'}).then(x=>JSON.stringify(x))"));
const opsOf=h=>{const m=/window\.__SL_OPS=(\[[\s\S]*?\])<\/script>/.exec(h);return m?JSON.stringify(JSON.parse(m[1])):''};

// 1) publicação normal com imagens trocadas no editor (o caso dele)
let r=await pub(),live=fs.readFileSync(FT+'/robotica/index.html','utf8');
ok('publicou e a conferência na hora deu certo',r.ok&&r.live&&r.live.state=='ok',JSON.stringify(r.live||r));
const sent=opsOf(live),asked=JSON.stringify(OPS);
ok('a publicação reescreve as edições de imagem para a versão leve (era isso que gerava o aviso falso)',sent&&sent!==asked&&/\/_o\//.test(sent),sent.slice(0,200));
let c=await chk();ok('conferência depois de publicar: igual (pela marca desta publicação)',c.ok&&c.same===true&&c.by=='tok',JSON.stringify(c));
// 2) o arquivo de controle vem de cache, mas a PÁGINA já é a nova: está certo, sem aviso
MODE.json='1';r=await pub();ok('arquivo de controle antigo + página nova = conferido no ar',r.ok&&r.live.state=='ok',JSON.stringify(r.live));MODE.json='';
// 3) a página ainda vem antiga (cache de verdade)
MODE.page='old';r=await pub();ok('página antiga no ar = cópia antiga (cache)',r.ok&&r.live.state=='cache',JSON.stringify(r.live));
c=await chk();ok('conferência diz que ainda não é a nova',c.ok&&c.same===false,JSON.stringify(c));
MODE.page='';c=await chk();ok('quando o cache solta, a conferência passa',c.ok&&c.same===true,JSON.stringify(c));
// 4) endereço apontando para outro lugar de verdade
MODE.page='outro';MODE.json='1';r=await pub();ok('outro servidor no endereço continua sendo avisado',r.ok&&r.live.state=='outro',JSON.stringify(r.live));MODE.page='';MODE.json='';
// 5) tela: sem aviso na hora; confere de novo e só avisa se continuar errado
await ev("window.__liveT=[500,1100,1700];window.__P=pages.find(x=>x.id=='pa');Object.assign(__P,{url:'"+WEB+"/robotica/',pub:true,pubAt:Date.now()});0");
r=await pub();MODE.page='old';
await ev("liveShow({state:'cache'},'127.0.0.1/robotica',__P);liveWatch(__P);0");await sl(250);
ok('cache logo depois de publicar: nenhum aviso abre na hora',await ev("!document.querySelector('.ov')&&!!LIVEL.pa"));
await sl(500);MODE.page='';await sl(1300);
ok('ficou certo na 2ª conferência: avisa que está no ar e não abre aviso de erro',await ev("!document.querySelector('.ov')&&!LIVEL.pa&&/Publicado e conferido/.test(document.body.innerText)"),await ev("document.body.innerText.slice(-300)"));
await ev("__P.pubAt=Date.now();0");MODE.page='old';await ev("liveShow({state:'cache'},'127.0.0.1/robotica',__P);liveWatch(__P);0");await sl(2600);
ok('continuou antigo nas 3 conferências: aí sim avisa, com Publicar de novo',await ev("(()=>{const o=document.querySelector('.ov');return !!o&&/ainda não atualizou/.test(o.textContent)&&/Publicar de novo/.test(o.textContent)})()"));
await ev("document.querySelectorAll('.ov').forEach(x=>x.remove());0");MODE.page='';
await ev("__P.pubAt=Date.now();liveShow({state:'ok'},'127.0.0.1/robotica',__P);liveWatch(__P);0");await sl(900);
ok('tudo certo: um aviso só de sucesso, nenhuma janela',await ev("!document.querySelector('.ov')"));
await ev("liveShow({state:'netlify'},'x',__P);0");await sl(200);
ok('endereço no Netlify em vez da Hostinger continua avisando na hora',await ev("(()=>{const o=document.querySelector('.ov');return !!o&&/Netlify/.test(o.textContent)})()"));
}catch(e){console.log('ERR  '+(e&&e.stack||e))}app.exit(0)});
