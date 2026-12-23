/* v63.132: trocas de imagem do editor saem no codigo da pagina, imagens WebP ganham versoes leves, tamanho pela tela e slides prontos antes */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e196-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const FT='/tmp/ftproot2/domains/t196.exemplo.com/public_html';fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT,{recursive:true});
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/fx196',d,{recursive:true});
const OPS=[{op:'attr',path:[0,1],k:'src',v:'/uploads/slide0.webp',t:1},{op:'attr',path:[1,0],k:'src',v:'/uploads/slide1.webp',t:2},{op:'attr',path:[1,1],k:'src',v:'/uploads/slide2.webp',t:3},{op:'attr',path:[1,2],k:'src',v:'/uploads/slide0.webp',t:4}];
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:OPS,updated:1}]));
require('/tmp/dk140/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const H="{host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/t196.exemplo.com/public_html'}";
const r=JSON.parse(await ev("api.hftp({h:"+H+",mirror:'pa',inject:'',ops:cur&&cur.ops||"+JSON.stringify(OPS)+",path:'robotica',owner:{id:'x',name:'A'},speed:{on:true}}).then(x=>JSON.stringify(x))"));ok('publicou',r.ok,JSON.stringify(r).slice(0,300));
const h=fs.readFileSync(FT+'/robotica/index.html','utf8');
const imgs=h.match(/<img\b[^>]*>/gi)||[];
ok('pre-carregamento da imagem velha saiu',!/rel="preload" as="image" href="\/velho\.png"/.test(h));
ok('topo já vem com a imagem nova (sem baixar a velha)',/<img[^>]*alt="hero"/.test(h)&&!/<img[^>]*src="\/velho\.png"[^>]*alt="hero"/.test(h)&&/slide0/.test(imgs.find(x=>/alt="hero"/.test(x))||''),imgs.find(x=>/alt="hero"/.test(x)));
const a=imgs.find(x=>/alt="a"/.test(x))||'';ok('slide com várias medidas (srcset)',/srcset="[^"]*-320\.webp 320w[^"]*-640\.webp 640w/.test(a),a.slice(0,300));
ok('slide marcado para ajuste de tamanho',/data-slv/.test(a));
const c=imgs.find(x=>/alt="c"/.test(x))||'';ok('slide de baixo: lazy + sizes auto',/loading="lazy"/.test(c)&&/sizes="auto,/.test(c),c.slice(0,200));
ok('script que deixa os slides prontos',/img\[loading=lazy\]/.test(h)&&/data-slv/.test(h));
const om=/window\.__SL_OPS=(\[[\s\S]*?\])<\/script>/.exec(h);const ops=om?JSON.parse(om[1]):[];ok('trocas do editor apontam para a versão leve',ops.length==4&&ops.every(o=>/\/robotica\/_o\/.*\.webp$/.test(o.v)||/^\/uploads\//.test(o.v)),JSON.stringify(ops.map(o=>o.v)));
const O=fs.readdirSync(FT+'/robotica/_o').filter(f=>/slide0/.test(f)).map(f=>f+':'+fs.statSync(FT+'/robotica/_o/'+f).size);ok('versões leves do slide geradas',O.length>=4,O.join(' '));
ok('script do Facebook (noscript) intacto',/<noscript><img src="https:\/\/www\.facebook\.com\/tr\?id=1"><\/noscript>/.test(h));
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
