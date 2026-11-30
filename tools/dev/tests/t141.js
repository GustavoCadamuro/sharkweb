const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path'),http=require('http');
app.commandLine.appendSwitch('host-resolver-rules','MAP teste.exemplo.com 127.0.0.1:8941');
const UD='/tmp/e141-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/p1fx',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[{op:'code',css:'.x{color:red}',js:'console.log(1)',t:1},{op:'code',css:'',js:'// ola\nwindow.__b=2',t:2}],updated:1,hk:'pabc123def',heat:1,pub:true,pubAt:Date.now(),url:'https://teste.exemplo.com/provaflash/',domain:'teste.exemplo.com'}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
let SCRIPT='',hits=[];
const srv=http.createServer((q,r)=>{if(q.url.startsWith('/_slh/collect.php')){hits.push(q.url);let b='';q.on('data',x=>b+=x);q.on('end',()=>{r.statusCode=204;r.end()});return}r.setHeader('content-type','text/html');r.end('<!doctype html><html><head><meta charset=utf-8>'+SCRIPT+'</head><body><h1>pagina '+q.url+'</h1></body></html>')}).listen(8941,'127.0.0.1');
srv.on('error',e=>console.log('SRVERR',e.message));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);await ev("cfg.ht={host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/teste.exemplo.com/public_html'};cfg.doms=[{h:'teste.exemplo.com',dir:'/domains/teste.exemplo.com/public_html'}];sc();1");await ev("abrir('pa')");await sl(3500);
const lk=async u=>{await ev(`cur.url=${JSON.stringify(u)};heatIgnore()`);await sl(300);const v=await ev("document.querySelector('.md input[readonly]').value"),t=await ev("document.querySelector('.md').innerText");await ev("document.querySelector('.ov')&&document.querySelector('.ov').remove()");return{v,t}};
let r=await lk('https://oferta.portaldaprogramacao.site/provaflash/');
ok('link com o caminho da página',r.v=='https://oferta.portaldaprogramacao.site/provaflash/?sl_off=1',r.v);ok('link para voltar a contar',r.t.includes('https://oferta.portaldaprogramacao.site/provaflash/?sl_off=0'));
r=await lk('https://oferta.portaldaprogramacao.site/provaflash/?utm_source=fb&utm_campaign=a%7Cb');
ok('com parâmetros: junta com &',r.v=='https://oferta.portaldaprogramacao.site/provaflash/?utm_source=fb&utm_campaign=a%7Cb&sl_off=1',r.v);
r=await lk('https://oferta.portaldaprogramacao.site/up/downsell/#topo');
ok('com # fica antes do #',r.v=='https://oferta.portaldaprogramacao.site/up/downsell/?sl_off=1#topo',r.v);
r=await lk('https://oferta.portaldaprogramacao.site/');ok('raiz continua certa',r.v=='https://oferta.portaldaprogramacao.site/?sl_off=1',r.v);
r=await lk('https://oferta.portaldaprogramacao.site/x/?sl_off=0');ok('não duplica sl_off',r.v=='https://oferta.portaldaprogramacao.site/x/?sl_off=1',r.v);
// visitas de verdade: sandbox
SCRIPT=await ev("cur.url='https://teste.exemplo.com/provaflash/';heatHtml(cur)");ok('script do mapa existe',SCRIPT.length>500);
const visit=async u=>{hits=[];const x=new BrowserWindow({show:false,width:600,height:500});await x.loadURL(u);await sl(2600);x.destroy();return hits.length};
ok('visita normal registra',(await visit('http://teste.exemplo.com/provaflash/'))>0);
ok('abrir o link sl_off=1 não registra',(await visit('http://teste.exemplo.com/provaflash/?sl_off=1'))==0);
ok('outra página do mesmo domínio também não registra',(await visit('http://teste.exemplo.com/upsell/'))==0);
ok('sl_off=0 volta a registrar',(await visit('http://teste.exemplo.com/provaflash/?sl_off=0'))>0);
// codigos adicionados
await ev("tab='ai';side()");await sl(300);
ok('lista de códigos tem 2',await ev("(document.querySelector('.ulb summary')&&[...document.querySelectorAll('summary')].some(s=>/Códigos adicionados \\(2\\)/.test(s.textContent)))"));
await ev("cdShow(0)");await sl(200);ok('Ver mostra o código',/color:red/.test(await ev("document.querySelector('.md textarea').value")));await ev("document.querySelector('.ov').remove()");
await ev("cdDel(0);1");await sl(300);await ev("[...document.querySelectorAll('.ov button')].find(b=>b.textContent=='Apagar').click()");await sl(800);
ok('apagou 1 (sobra 1)',await ev("cur.ops.filter(o=>o.op=='code').length==1&&cur.ops[0].js.includes('__b')"));
ok('arquivo de ops atualizado',JSON.parse(fs.readFileSync(d+'/_sl_ops.json','utf8')).length==1);
}catch(e){console.log('ERR',e)}srv.close();app.exit(0)});
