// v63.152: publicar pelo CELULAR (ponto de encontro api.php v6 de verdade, em "php -S") grava as mesmas regras do computador; conferido num Apache de verdade.
const fs=require('fs'),http=require('http'),cr=require('crypto'),cp=require('child_process'),path=require('path'),os=require('os');
const R0=path.resolve(__dirname,'../../..'),R=fs.existsSync(R0+'/desktop/main.js')?R0:'/home/claude/sharkweb';
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(c?'':' -> '+x));c?ok++:bad++};
const sha1=b=>cr.createHash('sha1').update(b).digest('hex'),sl=ms=>new Promise(r=>setTimeout(r,ms)),KEY='k'.repeat(24);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'slhp-')),pub=tmp+'/home/domains/loja.test/public_html',hub=pub+'/_sl_abcdef12';fs.mkdirSync(hub,{recursive:true});
const php=Buffer.from(/const HUBPHP=Buffer\.from\('([A-Za-z0-9+/=]+)'/.exec(fs.readFileSync(R+'/desktop/main.js','utf8'))[1],'base64');fs.writeFileSync(hub+'/api.php',php);
fs.writeFileSync(hub+'/config.php',"<?php return ['kh'=>'"+cr.createHash('sha256').update(KEY).digest('hex')+"','dir'=>'d_0123456789ab'];");
const SPA='RewriteEngine On\nRewriteBase /\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteCond %{REQUEST_FILENAME} !-d\nRewriteRule . /index.html [L]\n# meu\n';
fs.writeFileSync(pub+'/index.html','<title>Aurora IA</title>antigo');fs.writeFileSync(pub+'/.htaccess',SPA);
const PP=20000+Math.floor(Math.random()*9000),AP=PP+1,U='http://127.0.0.1:'+PP+'/_sl_abcdef12/api.php',W='http://127.0.0.1:'+AP;
const P=cp.spawn('php',['-S','127.0.0.1:'+PP,'-t',pub],{stdio:'ignore'});
fs.writeFileSync(tmp+'/ap.conf',`ServerRoot /etc/apache2\nServerName localhost\nPidFile ${tmp}/ap.pid\nErrorLog ${tmp}/ap.err\nUser www-data\nGroup www-data\nIncludeOptional mods-enabled/*.load\nIncludeOptional mods-enabled/mime.conf\nIncludeOptional mods-enabled/dir.conf\nListen 127.0.0.1:${AP}\n<Directory ${pub}>\nAllowOverride All\nRequire all granted\n</Directory>\nDocumentRoot ${pub}\n`);
const call=(q,method,body)=>new Promise(res=>{const u=new URL(U+'?'+q),b=body==null?null:Buffer.isBuffer(body)?body:Buffer.from(JSON.stringify(body));const rq=http.request({host:u.hostname,port:u.port,path:u.pathname+u.search,method:method||'GET',headers:Object.assign({'X-SL-Key':KEY},b?{'content-length':b.length}:{})},r=>{const ch=[];r.on('data',d=>ch.push(d));r.on('end',()=>{let j=null;try{j=JSON.parse(Buffer.concat(ch).toString())}catch{}res({st:r.statusCode,j})})});rq.on('error',e=>res({st:0,j:null,e:String(e)}));if(b)rq.write(b);rq.end()});
const get=(p)=>new Promise(r=>{http.get(W+p,x=>{let b='';x.on('data',d=>b+=d);x.on('end',()=>r({st:x.statusCode,loc:x.headers.location||'',b}))}).on('error',e=>r({st:0,b:String(e)}))});
const follow=async p=>{let r,n=0;do{r=await get(p);if(r.st>=300&&r.st<400&&r.loc)p=r.loc.replace(/^https?:\/\/[^/]+/,'');else break}while(++n<6);return Object.assign(r,{at:p})};
const publish=async(slug,html)=>{const F={['/'+slug+'/index.html']:Buffer.from(html),['/'+slug+'/a.css']:Buffer.from('b{}')},files={};for(const p in F){const h=sha1(F[p]);files[p]=[F[p].length,h];const r=await call('a=put&h='+h+'&off=0&total='+F[p].length,'POST',F[p]);if(!r.j||!r.j.ok)return{put:r}}return(await call('a=publish','POST',{dir:'/domains/loja.test/public_html',slug,files,tok:'0123456789abcdef',owner:{id:'pa',name:'A'},force:true})).j};
const ht=()=>fs.readFileSync(pub+'/.htaccess','utf8'),n=(s,t)=>s.split(t).length-1;
(async()=>{try{
 for(let i=0;i<60;i++){const r=await call('a=ping');if(r.st==200)break;await sl(100)}
 let r=await call('a=ping');T('ponto de encontro na versão 6 (o app reinstala sozinho quando está na 5)',r.j&&r.j.v===6,JSON.stringify(r.j));
 r=await publish('robotica','<title>Robo</title>pagina<!--sl-pub:t1-->');T('celular publicou a página',r&&r.ok==1,JSON.stringify(r));
 let a=ht();T('gravou as duas regras antes do que já existia, uma vez cada',n(a,'pagina certa (inicio)')==1&&n(a,'endereco errado (inicio)')==1&&a.endsWith(SPA)&&a.indexOf('(fim)')<a.indexOf('RewriteBase'),a.slice(0,200));
 r=await publish('upsell1','<title>Up</title>up<!--sl-pub:t2-->');a=ht();T('segunda publicação não repete as regras',r&&r.ok==1&&n(a,'pagina certa (inicio)')==1&&n(a,'endereco errado (inicio)')==1&&a.endsWith(SPA));
 /* servidor que so tinha a regra da versao 5 */
 const v5=a.replace(/# Shark Lab: endereco errado \(inicio\)[\s\S]*?\(fim\)\n/,'');fs.writeFileSync(pub+'/.htaccess',v5);r=await publish('robotica','<title>Robo</title>pagina 2<!--sl-pub:t3-->');a=ht();
 T('servidor só com a regra antiga: ganha a do endereço errado sem repetir a outra',n(a,'pagina certa (inicio)')==1&&n(a,'endereco errado (inicio)')==1&&a.endsWith(SPA),a.slice(0,160));
 cp.execSync('chmod -R a+rX '+tmp);const A=cp.spawn('apache2',['-f',tmp+'/ap.conf','-DFOREGROUND'],{stdio:'ignore'});let up=false;for(let i=0;i<50&&!up;i++){up=(await get('/')).st==200;if(!up)await sl(120)}
 if(!up){T('servidor de teste (apache2) subiu',false,'instale com apt-get install -y apache2')}else{
  let x=await follow('/robotica/errado?utm_source=FB');T('no ar: /robotica/errado volta para /robotica/ com os dados do anúncio',x.st==200&&/sl-pub:t3/.test(x.b)&&x.at=='/robotica/?utm_source=FB',x.st+' '+x.at);
  x=await follow('/?a=1&sl=upsell1');T('no ar: endereço provisório volta para a página',/sl-pub:t2/.test(x.b)&&x.at=='/upsell1/?a=1',x.at);
  x=await get('/_sl_abcdef12/api.php');T('no ar: o ponto de encontro não é redirecionado',!(x.st>=300&&x.st<400),x.st);
  x=await follow('/robotica/');T('no ar: a página abre normal',x.st==200&&/sl-pub:t3/.test(x.b)&&x.at=='/robotica/')}
 try{A.kill()}catch{}
}catch(e){console.log('FAIL erro '+(e&&e.stack||e));bad++}
console.log('RESULT ok='+ok+' bad='+bad);try{P.kill()}catch{}try{process.kill(+fs.readFileSync(tmp+'/ap.pid','utf8'))}catch{}fs.rmSync(tmp,{recursive:true,force:true});process.exit(0)})();
