/* v63.131: pagina de app publicada em /pagina/: arquivo proprio editado sobe de novo, pagina sobe por ultimo, sem sobra do Lovable, nome com simbolo tem marca propria, titulo fica */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e195-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const FT='/tmp/ftproot2/domains/t195.exemplo.com/public_html';fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT,{recursive:true});
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/fx195',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/tmp/dk140/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const H="{host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/t195.exemplo.com/public_html'}";
let r=JSON.parse(await ev("api.hftp({h:"+H+",mirror:'pa',inject:'',ops:[],path:'robotica',owner:{id:'x',name:'A'}}).then(x=>JSON.stringify(x))"));ok('1ª publicação',r.ok,JSON.stringify(r).slice(0,200));
const js1=FT+'/assets/index-AbCdEf12-robotica.js';ok('arquivo com a marca da página',fs.existsSync(js1));
const h1=fs.readFileSync(FT+'/robotica/index.html','utf8');ok('sem o contador do Lovable',!/__l5e\/events/.test(h1));ok('título fixo no código da página',/T0=t\.textContent/.test(h1));
fs.writeFileSync(d+'/assets/index-AbCdEf12.js','document.getElementById("root").textContent="TEXTO NOVO DA NEXO";');
r=JSON.parse(await ev("api.hftp({h:"+H+",mirror:'pa',inject:'',ops:[],path:'robotica',owner:{id:'x',name:'A'}}).then(x=>JSON.stringify(x))"));ok('2ª publicação',r.ok,JSON.stringify(r).slice(0,200));
ok('texto novo chegou no site',/TEXTO NOVO DA NEXO/.test(fs.readFileSync(js1,'utf8')));
fs.writeFileSync(FT+'/assets/compartilhado.css','x{}');
r=JSON.parse(await ev("api.hftp({h:"+H+",mirror:'pa',inject:'',ops:[],path:'excel-2',owner:{id:'x',name:'A'}}).then(x=>JSON.stringify(x))"));ok('página com símbolo no nome',r.ok);
const L=fs.readdirSync(FT+'/assets');ok('excel-2 tem marca própria (não usa a de excel2)',L.some(f=>/index-AbCdEf12-excel2x[0-9a-f]{4}\.js$/.test(f)),L.join(','));
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
