/* v63.149: recarregar ou abrir no navegador enquanto a pagina /pagina/ abre nunca mostra a pagina antiga da raiz (endereco provisorio com ?sl=, regra no servidor, .htaccess que ja existia continua) */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e207-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const FT='/tmp/ftproot2/domains/t207.exemplo.com/public_html';fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT,{recursive:true});
fs.writeFileSync(FT+'/index.html','<!doctype html><title>ANTIGO</title>SITE ANTIGO');fs.writeFileSync(FT+'/.htaccess','RewriteEngine On\nRewriteBase /\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteCond %{REQUEST_FILENAME} !-d\nRewriteRule . /index.html [L]\n# meu\n');
for(const id of['pa','pr']){const d=path.join(UD,'mirrors',id);fs.mkdirSync(d,{recursive:true});if(id=='pa')fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/fx195',d,{recursive:true});else fs.writeFileSync(d+'/index.html','<!doctype html><html><head><title>RAIZ NOVA</title></head><body>raiz</body></html>')}
fs.writeFileSync(UD+'/pages.json',JSON.stringify(['pa','pr'].map(id=>({id,name:id,mirror:true,files:1,ops:[],updated:1}))));
require('/tmp/dk140/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const pub=async(id,p,x)=>JSON.parse(await w.webContents.executeJavaScript("api.hftp({h:{host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/t207.exemplo.com/public_html'},mirror:'"+id+"',inject:'',ops:[],path:'"+p+"',owner:{id:'"+id+"',name:'A'},force:true"+(x||'')+"}).then(x=>JSON.stringify(x))"));
let r=await pub('pa','robotica');ok('publicou',r.ok&&r.back===1,JSON.stringify(r).slice(0,200));
const ht=()=>fs.readFileSync(FT+'/.htaccess','utf8'),n=s=>s.split('(inicio)').length-1;
ok('regras entraram (endereco provisorio + endereco errado, v63.152) e o que ja existia ficou',n(ht())==2&&ht().split('pagina certa (inicio)').length==2&&ht().split('endereco errado (inicio)').length==2&&/RewriteRule \. \/index\.html \[L\]\n# meu\n$/.test(ht()));
r=await pub('pa','ofertas/black');ok('segunda publicacao nao repete as regras',r.ok&&n(ht())==2);
ok('pagina da raiz nao foi mexida',/SITE ANTIGO/.test(fs.readFileSync(FT+'/index.html','utf8')));
const h=fs.readFileSync(FT+'/robotica/index.html','utf8');ok('endereco provisorio leva o nome da pagina',h.includes('"sl=robotica"+location.hash')&&/var SP="\/robotica\/"/.test(h));
r=await pub('pa','compat',',nr:1');ok('modo compativel tambem',r.ok&&/"sl=compat"/.test(fs.readFileSync(FT+'/compat/index.html','utf8')));
if(process.env.KEEP)fs.cpSync(FT,'/tmp/rep/ap',{recursive:true});
r=await pub('pr','');ok('raiz nova sai com a regra e com a volta pelo codigo',r.ok&&n(ht())==1&&/sl=\(\\w/.test(fs.readFileSync(FT+'/index.html','utf8')));
if(process.env.KEEP)fs.cpSync(FT,'/tmp/rep/ap2',{recursive:true});
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
