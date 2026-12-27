/* v63.150: publicar so sobe o que mudou; pagina inicial do dominio (regra no servidor); prova no ar do endereco protegido (parte "no ar" so roda com SLWEB=http://127.0.0.1:porta apontando para a pasta do FTP) */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e208-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const FT='/tmp/ftproot2/domains/t208.exemplo.com/public_html';fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT,{recursive:true});
fs.writeFileSync(FT+'/index.html','<!doctype html><title>ANTIGO</title>SITE ANTIGO');fs.writeFileSync(FT+'/.htaccess','RewriteEngine On\nRewriteBase /\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteCond %{REQUEST_FILENAME} !-d\nRewriteRule . /index.html [L]\n# meu\n');
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/fx196',d,{recursive:true});
const d2=path.join(UD,'mirrors','pb');fs.mkdirSync(d2,{recursive:true});fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/fx195',d2,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify(['pa','pb'].map(id=>({id,name:id,mirror:true,files:1,ops:[],updated:1}))));
require('/tmp/dk140/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
const WEB=process.env.SLWEB||'';
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c),H="{host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/t208.exemplo.com/public_html'}";
const OPS=[{op:'attr',path:[0,1],k:'src',v:'/uploads/slide0.webp',t:1},{op:'attr',path:[1,0],k:'src',v:'/uploads/slide1.webp',t:2},{op:'attr',path:[1,1],k:'src',v:'/uploads/slide2.webp',t:3},{op:'attr',path:[1,2],k:'src',v:'/uploads/slide0.webp',t:4}];
const pub=async(id,p,x)=>JSON.parse(await ev("api.hftp({h:"+H+",mirror:'"+id+"',inject:'',ops:"+(id=='pa'?JSON.stringify(OPS):'[]')+",path:'"+p+"',owner:{id:'"+id+"',name:'A'},force:true,speed:{on:true},heat:{tok:'abc'}"+(x||'')+"}).then(x=>JSON.stringify(x))"));
const mt=f=>fs.statSync(f).mtimeMs;
let r=await pub('pa','robotica');ok('1ª publicação envia tudo',r.ok&&r.same===0&&r.n>5,JSON.stringify({n:r.n,same:r.same}));
const O=fs.readdirSync(FT+'/robotica/_o').filter(f=>/\.webp$/.test(f)),f0=FT+'/robotica/_o/'+O[0],t0=mt(f0),h0=mt(FT+'/_slh/collect.php'),n1=r.n;
const pj=JSON.parse(fs.readFileSync(FT+'/robotica/_sl_pub.json','utf8'));ok('guarda a marca de cada arquivo',pj.files&&Object.keys(pj.files).length==n1&&/^[0-9a-f]{40}$/.test(pj.files['/robotica/index.html']));
await sl(1100);r=await pub('pa','robotica');ok('2ª publicação só envia o que mudou',r.ok&&r.same>=O.length&&r.same==r.n-1,JSON.stringify({n:r.n,same:r.same,leves:O.length}));
ok('imagem leve não foi reenviada',mt(f0)==t0);ok('mapa de calor não foi reenviado',mt(FT+'/_slh/collect.php')==h0&&r.heat===true);
ok('a página nova está no ar',fs.readFileSync(FT+'/robotica/index.html','utf8').includes('sl-pub:'+JSON.parse(fs.readFileSync(FT+'/robotica/_sl_pub.json','utf8')).token));
fs.rmSync(f0);fs.writeFileSync(FT+'/robotica/_o/'+O[1],'x');const s2=r.same,mt2=mt(FT+'/robotica/_o/'+O[2]);r=await pub('pa','robotica');ok('arquivo apagado ou quebrado no servidor sobe de novo',r.ok&&r.same==s2-2&&fs.existsSync(f0)&&fs.statSync(FT+'/robotica/_o/'+O[1]).size>10,JSON.stringify({same:r.same,antes:s2}));
{const jf=FT+'/robotica/_sl_pub.json',j=JSON.parse(fs.readFileSync(jf,'utf8'));delete j.files;fs.writeFileSync(jf,JSON.stringify(j));r=await pub('pa','robotica');ok('página publicada antes desta versão: imagens leves já não sobem de novo',r.ok&&r.same==O.length&&mt(FT+'/robotica/_o/'+O[2])==mt2,JSON.stringify({same:r.same,leves:O.length}))}
/* pagina de app (com endereco provisorio) + pagina inicial */
r=await pub('pb','slides',WEB?",domain:'"+WEB+"/slides'":'');ok('página de app publicada',r.ok&&r.back===1,JSON.stringify({live:r.live&&r.live.state,guard:r.guard}));
if(WEB)ok('prova no ar: endereço provisório volta para a página',r.live&&r.live.state=='ok'&&r.guard===1,JSON.stringify(r.live)+' '+r.guard);
const hr=async(s)=>JSON.parse(await ev("api.hroot({h:"+H+",dir:'/domains/t208.exemplo.com/public_html',slug:'"+s+"'"+(WEB?",host:'"+WEB+"'":'')+"}).then(x=>JSON.stringify(x))")),ht=()=>fs.readFileSync(FT+'/.htaccess','utf8');
r=await hr('naoexiste');ok('página inicial: recusa caminho que não existe',!r.ok&&/Não achei/.test(r.error||''),JSON.stringify(r));
r=await hr('slides');const a=ht();ok('página inicial gravada depois da regra do endereço e antes do resto',r.ok&&a.startsWith('# Shark Lab: volta para a pagina certa (inicio)')&&a.indexOf('pagina inicial (inicio)')>a.indexOf('pagina certa (fim)')&&a.indexOf('RewriteRule . /index.html [L]\n# meu\n')>a.indexOf('pagina inicial (fim)')&&/RewriteRule \^\(\?:index\\\.html\)\?\$ \/slides\/ \[R=302,L\]/.test(a),JSON.stringify(r)+a.slice(0,60));
if(WEB){const g=async u=>{const x=await fetch(WEB+u,{redirect:'follow'});return{u:x.url.replace(WEB,''),t:(/<title>([^<]*)/.exec(await x.text())||[])[1]}};let x=await g('/?utm_source=FB&fbclid=1');ok('no ar: só o domínio vai para a página com os dados do anúncio',x.u=='/slides/?utm_source=FB&fbclid=1'&&x.t!='ANTIGO',JSON.stringify(x));x=await g('/qualquercoisa');ok('no ar: endereço que não existe também',x.u=='/slides/',JSON.stringify(x));x=await g('/?a=1&sl=robotica');ok('no ar: endereço provisório continua indo para a própria página',x.u=='/robotica/?a=1',JSON.stringify(x));x=await g('/robotica/');ok('no ar: as páginas continuam abrindo',x.u=='/robotica/',JSON.stringify(x))}
if(WEB){/* tela: acha pagina publicada com o codigo antigo, publica de novo e pergunta a pagina inicial */
const fi=FT+'/slides/index.html',NEW='"/"+(q.length>1?q+"&":"?")+"sl=slides"+location.hash)',OLD='"/"+q+location.hash)';await hr('');fs.writeFileSync(fi,fs.readFileSync(fi,'utf8').replace(NEW,OLD));
await ev("cfg.ht={host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/t208.exemplo.com/public_html'};cfg.doms=[{h:'"+WEB+"',dir:'/domains/t208.exemplo.com/public_html'}];delete cfg.aud;cfg.home={};Object.assign(pages.find(p=>p.id=='pb'),{pub:true,domain:'"+WEB+"',path:'slides',dest:'ht',pubOps:[],name:'Slides',pubAt:Date.now()});Object.assign(pages.find(p=>p.id=='pa'),{pub:true,domain:'"+WEB+"',path:'robotica',dest:'ht',pubOps:"+JSON.stringify(OPS)+",pubAt:5,name:'Robo'});pubAudit();1");
const md=()=>ev("(()=>{const m=[...document.querySelectorAll('.ov .md')].pop();return m?m.innerText:''})()"),clk=t=>ev("(()=>{const b=[...document.querySelectorAll('.ov .md button')].find(b=>b.textContent=="+JSON.stringify(t)+");if(b)b.click();return !!b})()"),wait=async(f,n)=>{for(let i=0;i<(n||80);i++){if(await f())return true;await sl(250)}return false};
ok('tela: avisa só a página com o código antigo',await wait(async()=>/Páginas para publicar de novo/.test(await md()))&&/Slides/.test(await md())&&!/Robo/.test(await md()),(await md()).slice(0,200));
await clk('Publicar todas de novo');ok('tela: publicou de novo com o código novo',await wait(async()=>fs.readFileSync(fi,'utf8').includes(NEW),120));
ok('tela: depois pergunta a página inicial mostrando o que aparece hoje',await wait(async()=>/Página inicial de/.test(await md()))&&/ANTIGO/.test(await md()),(await md()).slice(0,200));
ok('tela: sugere a página publicada por último',await ev("document.querySelector('#hmsel').value")=='slides');
await clk('Salvar');ok('tela: página inicial gravada e conferida no ar',await wait(async()=>(await ev("cfg.home['"+WEB+"']"))=='slides',60)&&/\/slides\/ \[R=302,L\]/.test(ht()));
ok('tela: marcou como conferido',(await ev('cfg.aud'))==150);await ev("pubAudit();1");await sl(2500);ok('tela: sem pendência não pergunta de novo',!(await md()));}
r=await hr('robotica');ok('trocar a página inicial não duplica a regra',r.ok&&ht().split('pagina inicial (inicio)').length==2&&/\/robotica\/ \[R=302,L\]/.test(ht())&&ht().split('pagina certa (inicio)').length==2);
r=await pub('pb','outra');ok('publicar outra página mantém a página inicial',r.ok&&/\/robotica\/ \[R=302,L\]/.test(ht()));
r=await hr('');ok('desfazer tira só a página inicial',r.ok&&ht().indexOf('pagina inicial')<0&&ht().split('pagina certa (inicio)').length==2&&/# meu\n$/.test(ht()));
ok('página antiga da raiz nunca foi apagada',/SITE ANTIGO/.test(fs.readFileSync(FT+'/index.html','utf8')));
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
