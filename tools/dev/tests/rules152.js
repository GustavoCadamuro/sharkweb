// Regras da raiz (v63.152) num Apache de verdade: endereco provisorio, endereco errado (2 formas) e pagina inicial (2 formas).
const fs=require('fs'),cp=require('child_process'),http=require('http'),path=require('path');
const R=process.env.SLROOT||'/home/claude/sharkweb',src=fs.readFileSync(R+'/desktop/main.js','utf8');
const line=n=>{const m=src.split('\n').find(l=>l.startsWith('const '+n+'='));if(!m)throw new Error('nao achei '+n);return m};
const X=new Function(['HTS','HTA','WA_RX','NOFILE','wrongRule','HM_RX','homeRule'].map(line).join('\n')+'\nreturn{HTS,HTA,wrongRule,homeRule}')();
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(c?'':' -> '+x));c?ok++:bad++};
const PORT=18000+Math.floor(Math.random()*2000),D='/tmp/rep/w152/site';
fs.rmSync(D,{recursive:true,force:true});
const W=(p,t)=>{fs.mkdirSync(path.dirname(D+p),{recursive:true});fs.writeFileSync(D+p,t)};
W('/index.html','<h1>AURORA site antigo</h1>');
for(const s of['robotica','bio','roboup1'])W('/'+s+'/index.html','<h1>pagina '+s+'</h1><!--sl-pub:tok'+s+'-->'),W('/'+s+'/_sl_pub.json','{"token":"tok'+s+'"}'),W('/'+s+'/.htaccess','<IfModule mod_headers.c>\nHeader set Cache-Control "no-cache"\n</IfModule>\n');
W('/a/b/index.html','<h1>pagina a/b</h1><!--sl-pub:tokab-->');W('/robotica/assets/app.js','js');W('/robotica/_o/x.webp','img');W('/_sl_abcdef12/api.php','<?php');W('/semindex/arq.txt','t');
fs.writeFileSync('/tmp/rep/w152/ap.conf',`ServerRoot /etc/apache2\nServerName localhost\nPidFile /tmp/rep/w152/ap.pid\nErrorLog /tmp/rep/w152/ap.err\nUser www-data\nGroup www-data\nIncludeOptional mods-enabled/*.load\nIncludeOptional mods-enabled/mime.conf\nIncludeOptional mods-enabled/dir.conf\nListen 127.0.0.1:${PORT}\n<Directory ${D}>\nAllowOverride All\nRequire all granted\n</Directory>\nDocumentRoot ${D}\n`);
cp.execSync('chmod -R a+rX /tmp/rep/w152');
const get=(p,m)=>new Promise(r=>{const q=http.request({host:'127.0.0.1',port:PORT,path:p,method:m||'GET'},x=>{let b='';x.on('data',d=>b+=d);x.on('end',()=>r({st:x.statusCode,loc:x.headers.location||'',b}))});q.on('error',e=>r({st:0,b:String(e)}));q.end()});
const follow=async p=>{let r,n=0;do{r=await get(p);if(r.st>=300&&r.st<400&&r.loc){p=r.loc.replace(/^https?:\/\/[^/]+/,'')}else break}while(++n<6);return Object.assign(r,{at:p,hops:n})};
(async()=>{
 cp.spawn('apache2',['-f','/tmp/rep/w152/ap.conf','-DFOREGROUND'],{stdio:'ignore',detached:true}).unref();
 for(let i=0;i<50;i++){if((await get('/')).st)break;await new Promise(r=>setTimeout(r,100))}
 for(const [wv,hv,home] of[[0,0,'bio'],[1,1,'bio'],[0,-1,''],[1,0,'bio'],[0,1,'robotica']]){
  const tag='[errado v'+wv+(home?' + inicial v'+hv+' ('+home+')':' sem inicial')+'] ';
  W('/.htaccess',X.HTS+X.wrongRule(wv,['robotica','bio','roboup1'])+(home?X.homeRule(home,hv):'')+X.HTA);await new Promise(r=>setTimeout(r,60));
  let r=await follow('/robotica/');T(tag+'pagina abre',r.st==200&&/tokrobotica/.test(r.b)&&r.hops==0,r.st+' '+r.at);
  r=await follow('/robotica/errado?utm_source=fb&utm_campaign=Cv21');T(tag+'/robotica/errado volta para /robotica/ com a UTM',r.st==200&&/tokrobotica/.test(r.b)&&r.at=='/robotica/?utm_source=fb&utm_campaign=Cv21',r.st+' '+r.at+' '+r.b.slice(0,40));
  r=await follow('/robotica/a/b/c/d');T(tag+'endereco errado fundo volta para /robotica/',/tokrobotica/.test(r.b)&&r.at=='/robotica/',r.at);
  r=await follow('/roboup1/index.htm');T(tag+'outra pagina: errado volta para ela mesma',/tokroboup1/.test(r.b),r.at+' '+r.b.slice(0,30));
  r=await get('/robotica/assets/app.js');T(tag+'arquivo que existe continua igual',r.st==200&&r.b=='js',r.st);
  r=await get('/robotica/assets/falta.js');T(tag+'script que falta NAO vira redirecionamento',r.st<300||r.st>=400,r.st+' '+r.loc);
  r=await get('/robotica/_o/x.webp');T(tag+'imagem continua igual',r.st==200&&r.b=='img',r.st);
  r=await get('/robotica/errado','POST');T(tag+'envio (POST) nao e redirecionado',!(r.st>=300&&r.st<400),r.st);
  r=await follow('/?utm_source=fb&sl=robotica');T(tag+'endereco provisorio volta para a pagina',/tokrobotica/.test(r.b)&&/^\/robotica\/\?utm_source=fb/.test(r.at),r.at);
  r=await get('/_sl_abcdef12/api.php');T(tag+'ponto de encontro do celular intacto',r.st==200&&r.loc=='',r.st);
  r=await get('/.well-known/acme-challenge/abc');T(tag+'validacao do certificado (.well-known) nao e redirecionada',!(r.st>=300&&r.st<400),r.st+' '+r.loc);
  r=await get('/_sl_abcdef12/falta');T(tag+'pasta do sistema nao e redirecionada',!(r.st>=300&&r.st<400),r.st+' '+r.loc);
  if(wv==0){r=await follow('/a/b/errado');T(tag+'pagina em dois niveis: errado volta para /a/b/',/tokab/.test(r.b)&&r.at=='/a/b/',r.at)}
  if(home){
   r=await follow('/?fbclid=1');T(tag+'so o dominio abre a pagina inicial',new RegExp('tok'+home).test(r.b)&&r.at=='/'+home+'/?fbclid=1',r.at);
   r=await follow('/robotca?utm_source=fb');T(tag+'endereco que nao existe vai para a pagina inicial',new RegExp('tok'+home).test(r.b)&&r.at=='/'+home+'/?utm_source=fb',r.st+' '+r.at+' '+r.b.slice(0,30));
   r=await follow('/naoexiste/x/y');T(tag+'pasta que nao existe vai para a pagina inicial',new RegExp('tok'+home).test(r.b),r.at);
   r=await get('/favicon.ico');T(tag+'icone que falta nao e redirecionado',!(r.st>=300&&r.st<400),r.st);
   r=await follow('/semindex/outro');T(tag+'pasta sem pagina: errado vai para a inicial',new RegExp('tok'+home).test(r.b),r.at);
  }else{
   r=await follow('/');T(tag+'sem pagina inicial: o dominio fica como estava',/AURORA/.test(r.b)&&r.hops==0,r.at);
   r=await follow('/robotca');T(tag+'sem pagina inicial: endereco que nao existe fica como estava',/AURORA/.test(r.b),r.at);
  }
  r=await get('/robotica/');T(tag+'nenhum laco de redirecionamento',r.st==200,r.st);
 }
 /* pagina inicial apontando para pasta que sumiu: nunca fica em laco */
 for(const hv of[0,1]){W('/.htaccess',X.HTS+X.wrongRule(0,[])+X.homeRule('sumiu',hv)+X.HTA);await new Promise(r=>setTimeout(r,60));const r=await follow('/qualquer');T('pagina inicial que sumiu (v'+hv+'): sem laco',r.hops<=2&&r.st!=0&&r.st<500,r.hops+' '+r.st+' '+r.at)}
 console.log('RESULT ok='+ok+' bad='+bad);try{process.kill(+fs.readFileSync('/tmp/rep/w152/ap.pid','utf8'))}catch{}process.exit(0)})();
