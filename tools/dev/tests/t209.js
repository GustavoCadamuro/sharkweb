/* v63.152: Guarda de ponta a ponta com servidor de verdade (FTP + Apache): endereco errado volta para a pagina, a Guarda acha cada defeito, o botao conserta, e as copias da sincronizacao sao juntadas. */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process');
const UD='/tmp/e209-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const DIR='/domains/t209.exemplo.com/public_html',FT='/tmp/ftproot2'+DIR;fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT,{recursive:true});
const SPA='RewriteEngine On\nRewriteBase /\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteCond %{REQUEST_FILENAME} !-d\nRewriteRule . /index.html [L]\n# meu\n';
fs.writeFileSync(FT+'/index.html','<!doctype html><title>Aurora IA</title>SITE ANTIGO');fs.writeFileSync(FT+'/.htaccess',SPA);
for(const[id,fx]of[['pa','fx196'],['pb','fx195'],['pc','fx196'],['pd','fx196']]){const d=path.join(UD,'mirrors',id);fs.mkdirSync(d,{recursive:true});fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/'+fx,d,{recursive:true})}
fs.appendFileSync(path.join(UD,'mirrors','pd','index.html'),'<!-- diferente -->');
const PG=(id,name,x)=>Object.assign({id,name,mirror:true,files:1,ops:[],updated:1},x||{});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([PG('pa','Robo'),PG('pb','Slides'),PG('pc','Robo (versão do outro aparelho)'),PG('pd','Robo (versão deste aparelho)'),
 {id:'r1',kind:'product',name:'Robótica',color:'#22c55e',img:'',items:[{pid:'pa',role:'front'}],created:1,updated:5},
 {id:'r2',kind:'product',name:'Robótica (versão deste aparelho)',color:'#22c55e',img:'',items:[{pid:'pa',role:'front'},{pid:'pb',role:'up'}],created:2,updated:3},
 {id:'r3',kind:'product',name:'Robótica (versão do outro aparelho) (versão deste aparelho)',color:'#22c55e',img:'',items:[{pid:'pa',role:'front'}],created:3,updated:4}]));
/* Facebook de mentira (so a lista de anuncios) */
const ADS=[];const FB=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify(/\/ads\?/.test(q.url)?{data:ADS.map((l,i)=>({id:'9'+i,name:'Cv '+(20+i),campaign_id:'c1',creative:{url_tags:'',object_story_spec:{link_data:{link:l}}}}))}:{data:[]}))}).listen(0,'127.0.0.1');
const AP=18300+Math.floor(Math.random()*400),WEB='http://127.0.0.1:'+AP,AD='/tmp/e209-ap';fs.rmSync(AD,{recursive:true,force:true});fs.mkdirSync(AD,{recursive:true});
fs.writeFileSync(AD+'/ap.conf',`ServerRoot /etc/apache2\nServerName localhost\nPidFile ${AD}/ap.pid\nErrorLog ${AD}/ap.err\nUser www-data\nGroup www-data\nIncludeOptional mods-enabled/*.load\nIncludeOptional mods-enabled/mime.conf\nIncludeOptional mods-enabled/dir.conf\nListen 127.0.0.1:${AP}\n<Directory /tmp/ftproot2>\nAllowOverride All\nRequire all granted\n</Directory>\nDocumentRoot ${FT}\n`);
let APA=null;try{APA=cp.spawn('apache2',['-f',AD+'/ap.conf','-DFOREGROUND'],{stdio:'ignore'});APA.on('error',()=>{APA=null})}catch{APA=null}
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
FB.on('listening',()=>{process.env.SL_META_URL='http://127.0.0.1:'+FB.address().port;require('/tmp/dk140/main.js');
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3&&!/Failed to load resource|net::ERR|favicon/.test(m))errs.push(m)});
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c),H="{host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'"+DIR+"'}";
let up=false;for(let i=0;i<40&&!up;i++){try{up=(await fetch(WEB+'/')).status==200}catch{}if(!up)await sl(150)}
if(!up){console.log('FAIL servidor de teste (apache2) nao subiu: instale com apt-get install -y apache2');return app.exit(0)}
const chmod=()=>{try{cp.execSync('chmod -R a+rX /tmp/ftproot2')}catch{}};
const pub=async(id,p)=>{const r=JSON.parse(await ev("api.hftp({h:"+H+",mirror:'"+id+"',inject:'',ops:[],path:'"+p+"',owner:{id:'"+id+"',name:'"+id+"'},force:true,domain:'"+WEB+"/"+p+"'}).then(x=>JSON.stringify(x))"));chmod();return r};
const g=async u=>{const x=await fetch(WEB+u,{redirect:'follow'});const t=await x.text();return{u:x.url.replace(WEB,''),st:x.status,t:(/<title>([^<]*)/.exec(t)||[])[1],m:(/sl-pub:(\w+)/.exec(t)||[])[1]||''}},ht=()=>fs.readFileSync(FT+'/.htaccess','utf8');
/* ---- 1) publicar ja deixa o endereco errado protegido ---- */
let r=await pub('pa','robotica');ok('publicou a 1ª página',r.ok&&r.back===1,JSON.stringify(r).slice(0,200));
r=await pub('pb','slides');ok('publicou a 2ª página (de app, com endereço provisório)',r.ok&&r.guard===1,JSON.stringify({g:r.guard,l:r.live}));
let a=ht();ok('regras na ordem certa: provisório, endereço errado e depois o que já existia',a.startsWith('# Shark Lab: volta para a pagina certa (inicio)')&&a.indexOf('endereco errado (inicio)')>a.indexOf('pagina certa (fim)')&&a.indexOf('RewriteRule . /index.html [L]\n# meu\n')>a.indexOf('endereco errado (fim)')&&a.split('endereco errado (inicio)').length==2,a.slice(0,300));
let x=await g('/robotica/errado?utm_source=FB&utm_campaign=Cv21');ok('no ar: /robotica/errado volta para /robotica/ com os dados do anúncio',x.u=='/robotica/?utm_source=FB&utm_campaign=Cv21'&&!!x.m&&x.t!='Aurora IA',JSON.stringify(x));
x=await g('/slides/a/b/c');ok('no ar: endereço errado fundo volta para a própria página',x.u=='/slides/'&&!!x.m,JSON.stringify(x));
x=await g('/?utm=1&sl=slides');ok('no ar: endereço provisório continua voltando para a página',x.u=='/slides/?utm=1'&&!!x.m,JSON.stringify(x));
x=await g('/');ok('no ar: sem página inicial escolhida, o domínio fica como estava',x.t=='Aurora IA'&&x.u=='/',JSON.stringify(x));
/* ---- 2) Guarda: tudo certo, fora as copias ---- */
await ev("cfg.ht="+H+";cfg.doms=[{h:'"+WEB+"',dir:'"+DIR+"'}];cfg.aud=150;cfg.home={'"+WEB+"':''};cfg.mt={tok:'t',acct:'123',ver:''};Object.assign(pages.find(p=>p.id=='pa'),{pub:true,domain:'"+WEB+"',path:'robotica',dest:'ht',pubOps:[],pubAt:Date.now()});Object.assign(pages.find(p=>p.id=='pb'),{pub:true,domain:'"+WEB+"',path:'slides',dest:'ht',pubOps:[],pubAt:Date.now()});sc();1");
ADS.push(WEB+'/robotica?utm_source=FB',WEB+'/slides/');
const run=async()=>{await ev("grdRun(1);1");for(let i=0;i<240;i++){await sl(250);if(!(await ev("GRD.busy")))break}return JSON.parse(await ev("JSON.stringify({p:GRD.probs.map(p=>({k:p.k,sev:p.sev,t:p.t,d:p.d,a:p.fix&&p.fix.a})),n:GRD.n,err:GRD.err,side:(document.querySelector('#side .nav[data-v=cfg] .ndot')?document.querySelector('#side .nav[data-v=cfg]').title:'')||''})"))};
const has=(R,k)=>R.p.find(p=>p.k.indexOf(k)>=0),clk=async t=>ev("(()=>{const b=[...document.querySelectorAll('#grdm button')].find(b=>b.textContent.trim()=="+JSON.stringify(t)+");if(b)b.click();return !!b})()"),idle=async n=>{for(let i=0;i<(n||240);i++){await sl(250);if(!(await ev("GRD.busy||[...document.querySelectorAll('#grdm button')].some(b=>b.textContent=='Um instante…')")))return true}return false};
let R=await run();
ok('Guarda: páginas e anúncios certos = só o aviso das cópias',R.p.length==1&&R.p[0].k=='dup'&&R.p[0].sev=='warn'&&R.n.pages==2&&R.n.ads==2&&!R.err,JSON.stringify(R));
ok('aviso amarelo só como pontinho em Configurações (fora do menu)',/1 aviso/.test(R.side)&&await ev("!!document.querySelector('#side .nav[data-v=cfg] .ndot.wn')&&!document.querySelector('#grd').innerHTML"),R.side);
/* ---- 3) juntar as copias ---- */
await ev("grdOpen();1");await sl(300);ok('painel mostra o aviso com o botão de juntar',await ev("/cópias? repetidas?/.test(document.querySelector('#grdm').innerText)&&[...document.querySelectorAll('#grdm button')].some(b=>b.textContent=='Juntar agora')"),await ev("document.querySelector('#grdm').innerText"));
await clk('Juntar agora');await idle();await sl(600);
const st=JSON.parse(await ev("JSON.stringify({prods:pages.filter(p=>p.kind=='product'&&!p.trash).map(p=>[p.name,(p.items||[]).map(i=>i.pid).join()]),lixo:pages.filter(p=>p.trash).map(p=>p.id).sort(),pg:pages.filter(p=>!p.kind&&!p.trash).map(p=>p.name).sort()})"));
ok('produto: sobrou um só, com as páginas de todas as cópias',st.prods.length==1&&st.prods[0][0]=='Robótica'&&st.prods[0][1]=='pa,pb',JSON.stringify(st.prods));
ok('cópias foram para a lixeira (dá para recuperar), nada apagado de vez',st.lixo.join()=='pc,r2,r3'&&await ev("pages.length==7"),JSON.stringify(st.lixo));
ok('cópia de página com conteúdo DIFERENTE fica (nunca perde trabalho)',st.pg.includes('Robo (versão deste aparelho)')&&!st.pg.includes('Robo (versão do outro aparelho)'),JSON.stringify(st.pg));
R=await run();ok('depois de juntar: Guarda sem avisos e menu limpo',R.p.length==0&&!R.side.trim(),JSON.stringify(R));
ok('painel diz o que está protegido',await ev("/Suas páginas abrem no endereço certo/.test(document.querySelector('#grdm').innerText)&&/Os anúncios mandam para as páginas certas/.test(document.querySelector('#grdm').innerText)"),await ev("document.querySelector('#grdm').innerText"));
/* ---- 4) regra do endereco errado some do servidor: avisa e conserta ---- */
fs.writeFileSync(FT+'/.htaccess',ht().replace(/# Shark Lab: endereco errado \(inicio\)[\s\S]*?\(fim\)\n?/,''));R=await run();
ok('sem a regra: avisa que endereço errado mostra outra página',!!has(R,'wrong:127.0.0.1:'+AP)&&has(R,'wrong:').a=='rules'&&/Aurora IA/.test(has(R,'wrong:').d),JSON.stringify(R.p));
await clk('Proteger agora');await idle();await sl(500);chmod();x=await g('/robotica/errado2');ok('botão Proteger agora recoloca a regra e funciona no ar',x.u=='/robotica/'&&/endereco errado \(inicio\)/.test(ht()),JSON.stringify(x));
for(let i=0;i<80&&await ev("GRD.busy");i++)await sl(250);R=JSON.parse(await ev("JSON.stringify({p:GRD.probs.map(p=>p.k)})"));ok('...e a Guarda confere de novo sozinha: limpo',R.p.length==0,JSON.stringify(R));
/* ---- 5) pasta da pagina some (caso Aurora): erro vermelho e conserto ---- */
fs.rmSync(FT+'/robotica',{recursive:true,force:true});R=await run();
ok('página sumiu e aparece o site antigo: ERRO, com o nome do que aparece e os anúncios',!!has(R,'pg:pa:nopub')&&has(R,'pg:pa:nopub').sev=='err'&&/Aurora IA/.test(has(R,'pg:pa:nopub').d)&&/1 anúncio rodando/.test(has(R,'pg:pa:nopub').d),JSON.stringify(R.p));
ok('alarme vermelho só como pontinho em Configurações',/1 problema/.test(R.side)&&await ev("!!document.querySelector('#side .nav[data-v=cfg] .ndot:not(.wn)')&&!document.querySelector('#grd').innerHTML"),R.side);
await clk('Publicar de novo');for(let i=0;i<160&&!fs.existsSync(FT+'/robotica/index.html');i++)await sl(250);chmod();await idle();for(let i=0;i<80&&await ev("GRD.busy");i++)await sl(250);await sl(400);
x=await g('/robotica/');R=JSON.parse(await ev("JSON.stringify({p:GRD.probs.map(p=>p.k),side:(document.querySelector('#side .nav[data-v=cfg] .ndot')?document.querySelector('#side .nav[data-v=cfg]').title:'')||''})"));
ok('botão Publicar de novo recoloca a página no ar e o alarme some',x.st==200&&!!x.m&&R.p.length==0&&!R.side.trim(),JSON.stringify(x)+JSON.stringify(R));
/* ---- 6) anuncio apontando para o dominio sem a pagina (caso do Cv 21) e para endereco digitado errado ---- */
ADS.length=0;ADS.push(WEB+'/?utm_source=FB&utm_campaign=Cv21',WEB+'/robotica/',WEB+'/robotca/');R=await run();
{const q=R.p.find(p=>p.k=='ad:lost:127.0.0.1:'+AP);ok('anúncio só com o domínio: ERRO dizendo qual anúncio e o que abre',!!q&&/Cv 20/.test(q.d)&&/Aurora IA/.test(q.d)&&/só o domínio/.test(q.d)&&q.sev=='err',JSON.stringify(R.p))}
ok('anúncio com o nome da página errado: ERRO',R.p.some(p=>/ad:lost:.*robotca/.test(p.k)),JSON.stringify(R.p.map(p=>p.k)));
/* ---- 7) ignorar ---- */
await ev("grdMute(GRD.probs.find(p=>/robotca/.test(p.k)).k);1");await sl(200);ok('Ignorar tira o aviso da lista e do contador',/1 problema/.test(await ev("(document.querySelector('#side .nav[data-v=cfg] .ndot')?document.querySelector('#side .nav[data-v=cfg]').title:'')||''"))&&await ev("/Mostrar 1 ignorado/.test(document.querySelector('#grdm').innerText)"));
ADS.length=0;ADS.push(WEB+'/robotica/');
/* ---- 8) pagina antiga que ficou no servidor ---- */
fs.mkdirSync(FT+'/velha',{recursive:true});fs.writeFileSync(FT+'/velha/index.html','<title>Upsell antigo</title>x<!--sl-pub:zz-->');fs.writeFileSync(FT+'/velha/_sl_pub.json',JSON.stringify({token:'zz',name:'Upsell Aurora',at:5}));chmod();R=await run();
ok('página antiga ainda no ar que não está no app: aviso com o nome',!!has(R,'orph:127.0.0.1:'+AP+'/velha')&&/Upsell Aurora/.test(has(R,'orph:').d)&&has(R,'orph:').sev=='warn'&&R.p.filter(p=>p.sev=='err').length==0,JSON.stringify(R.p));
/* ---- 9) pagina inicial + endereco que nao existe em lugar nenhum ---- */
r=JSON.parse(await ev("api.hroot({h:"+H+",dir:'"+DIR+"',slug:'slides',host:'"+WEB+"'}).then(x=>JSON.stringify(x))"));chmod();
ok('página inicial: gravada e conferida no ar (domínio, endereço errado e endereço que não existe)',r.ok&&r.wrong===1&&r.any===1,JSON.stringify(r));
x=await g('/naoexiste?utm_source=FB');ok('no ar: endereço que não existe vai para a página inicial com os dados do anúncio',x.u=='/slides/?utm_source=FB'&&!!x.m,JSON.stringify(x));
x=await g('/robotica/zzz');ok('no ar: endereço errado dentro de outra página continua voltando para ELA (não para a inicial)',x.u=='/robotica/',JSON.stringify(x));
r=JSON.parse(await ev("api.hroot({h:"+H+",dir:'"+DIR+"',host:'"+WEB+"',up:1}).then(x=>JSON.stringify(x))"));ok('atualizar as regras mantém a página inicial escolhida',r.ok&&r.slug=='slides'&&/\/slides\/ \[R=302,L\]/.test(ht())&&ht().split('pagina inicial (inicio)').length==2&&/# meu\n$/.test(ht()),JSON.stringify(r));
/* regra antiga (v63.150/151) e trocada pela nova sem perder a escolha */
fs.writeFileSync(FT+'/.htaccess','# Shark Lab: volta para a pagina certa (inicio)\nRewriteEngine On\nRewriteCond %{QUERY_STRING} ^(?:(.*)&)?sl=([A-Za-z0-9_][A-Za-z0-9_-]*(?:/[A-Za-z0-9_-]+)*)(?:&(.*))?$\nRewriteRule ^(?:index\\.html)?$ /%2/?%1&%3 [R=302,L,NE]\n# Shark Lab: volta para a pagina certa (fim)\n# Shark Lab: pagina inicial (inicio)\nRewriteEngine On\nRewriteCond %{ENV:REDIRECT_STATUS} ^$\nRewriteRule ^(?:index\\.html)?$ /robotica/ [R=302,L]\n# Shark Lab: pagina inicial (fim)\n'+SPA);
r=await pub('pb','slides');a=ht();x=await g('/');const y=await g('/slides/qq');
ok('servidor com a regra da versão anterior: publicar atualiza para a nova e mantém a página inicial',r.ok&&/THE_REQUEST/.test(a)&&/endereco errado \(inicio\)/.test(a)&&/\/robotica\/ \[R=302,L\]/.test(a)&&!/REDIRECT_STATUS/.test(a)&&x.u=='/robotica/'&&y.u=='/slides/',JSON.stringify([x,y])+a.slice(0,200));
ok('página antiga da raiz nunca foi apagada',/SITE ANTIGO/.test(fs.readFileSync(FT+'/index.html','utf8')));
ok('sem erro na tela',!errs.length,errs.join(' | ').slice(0,400));
}catch(e){console.log('ERR '+(e&&e.stack||e))}try{APA&&APA.kill()}catch{}try{process.kill(+fs.readFileSync(AD+'/ap.pid','utf8'))}catch{}app.exit(0)})});
