const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path'),http=require('http');
app.commandLine.appendSwitch('host-resolver-rules','MAP site.exemplo.com 127.0.0.1:8942');app.commandLine.appendSwitch('ignore-certificate-errors');app.commandLine.appendSwitch('no-proxy-server');
const UD='/tmp/e142-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.copyFileSync('/tmp/p2fx/index.html',d+'/index.html');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1,pub:true,pubAt:Date.now(),url:'https://site.exemplo.com/',domain:'site.exemplo.com'}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
const png=fs.readFileSync('/tmp/p2fx/bonus.png');
const srv=require('https').createServer({key:fs.readFileSync('/tmp/k.pem'),cert:fs.readFileSync('/tmp/c.pem')},(q,r)=>{if(q.url.startsWith('/uploads/bonus1.png')){r.setHeader('content-type','image/png');r.end(png)}else{r.statusCode=404;r.end('x')}}).listen(8942,'127.0.0.1');
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);await ev("abrir('pa')");await sl(4000);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
console.log('IM',await F("document.getElementById('im').src+' '+document.getElementById('im').complete"));ok('imagem só do site publicado aparece no editor',await F("document.getElementById('im').complete&&document.getElementById('im').naturalWidth>0"),await F("document.getElementById('im').naturalWidth"));
// ancora exata, sem -2
await F("document.getElementById('x').id='exemplo'");
await ev("tell({cmd:'sel',path:[2]})");
// scroll suave em pagina publicada
const w2=new BrowserWindow({show:true,width:700,height:500});const html=fs.readFileSync(d+'/index.html','utf8').replace('<body>','<body><script>'+fs.readFileSync('/home/claude/sharkweb/desktop/patch.js','utf8').replace(/<\/script>/g,'<\\/script>')+'</script>').replace('</head>','</head>');
fs.writeFileSync('/tmp/p2pub.html',html.replace('<section id=x>','<section id=preco>'));await w2.loadFile('/tmp/p2pub.html');await sl(800);
const y=[];await w2.webContents.executeJavaScript("document.getElementById('btn').click();0");for(let i=0;i<14;i++){await sl(35);y.push(await w2.webContents.executeJavaScript("Math.round(scrollY)"))}await sl(1200);const fin=await w2.webContents.executeJavaScript("({y:Math.round(scrollY),t:Math.round(document.getElementById('preco').getBoundingClientRect().top),h:location.hash})");
console.log('Y',JSON.stringify(y),JSON.stringify(fin));
ok('desliza em etapas (suave)',y.filter((v,i)=>v>0&&v<fin.y&&(i==0||v!=y[i-1])).length>=3);ok("começa a mexer rápido (até 120ms)",y.slice(0,4).some(v=>v>0),JSON.stringify(y.slice(0,4)));
ok('#Preço (maiúscula/acento) chega em #preco',Math.abs(fin.t-12)<=3,fin.t);
}catch(e){console.log('ERR',e)}srv.close();app.exit(0)});
