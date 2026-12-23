/* v63.133: site publicado sem nada escondido, duplicado ou pesado: <picture> so com <img> ganha versoes leves, pre-carregamento sem duplicado e da versao leve, imagem escondida nao e baixada, pre-carregamento criado pelo app de imagem que nao aparece e cortado */
const{app,BrowserWindow,session}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e197-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const FT='/tmp/ftproot2/domains/t197.exemplo.com/public_html';fs.rmSync(FT,{recursive:true,force:true});fs.mkdirSync(FT,{recursive:true});
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/fx197',d,{recursive:true});
const OPS=[{op:'attr',path:[0,1,0],k:'src',v:'/uploads/pop.webp',t:1},{op:'attr',path:[1,0],k:'src',v:'/uploads/s1.webp',t:2},{op:'attr',path:[1,1],k:'src',v:'/uploads/s2.webp',t:3},{op:'text',path:[3,0],html:'texto novo',t:3.5},{op:'mvto',path:[1,3],to:[1,2],pos:'after',t:3.6},{op:'attr',path:[0,1,0],k:'src',v:'/uploads/hero.webp',t:4}];
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:OPS,updated:1}]));
require('/tmp/dk140/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const H="{host:'127.0.0.1:2121',user:'u',pass:'p',tls:0,dir:'/domains/t197.exemplo.com/public_html'}";
const r=JSON.parse(await ev("api.hftp({h:"+H+",mirror:'pa',inject:'',ops:"+JSON.stringify(OPS)+",path:'robotica',owner:{id:'x',name:'A'},speed:{on:true}}).then(x=>JSON.stringify(x))"));ok('publicou',r.ok,JSON.stringify(r).slice(0,400));
const h=fs.readFileSync(FT+'/robotica/index.html','utf8');const imgs=h.match(/<img\b[^>]*>/gi)||[];
const hero=imgs.find(x=>/alt="hero"/.test(x))||'';ok('topo dentro de <picture> ganhou versões leves',/srcset="[^"]*_o\/[^"]*320\.webp 320w/.test(hero)&&/data-slv/.test(hero),hero.slice(0,240));
const pl=(h.match(/<link\b[^>]*rel="?preload"?[^>]*>/gi)||[]).filter(x=>/as="?image/i.test(x));
ok('um só pré-carregamento do topo, da versão leve',pl.filter(x=>/hero/.test(x)).length==1&&/imagesrcset/.test(pl.find(x=>/hero/.test(x))||''),pl.join(' | ').slice(0,400));
ok('guarda contra imagem morta criada pelo app',/D=\[[^\]]*velho\.png/.test(h),(h.match(/D=\[[^\]]*\]/)||[''])[0]);
/* abre a pagina publicada de verdade (como celular) e ve o que foi baixado */
const ses=session.fromPartition('v197');ses.protocol.handle('mirror',req=>{const u=new URL(req.url);let p=decodeURIComponent(u.pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(FT,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return new Response('',{status:404});const e=path.extname(f).slice(1);return new Response(fs.readFileSync(f),{headers:{'content-type':{html:'text/html',js:'text/javascript',webp:'image/webp',png:'image/png'}[e]||'application/octet-stream'}})});
const v=new BrowserWindow({show:false,width:390,height:844,webPreferences:{session:ses,offscreen:true}});await v.loadURL('mirror://pub/robotica/');await sl(2500);
const R=JSON.parse(await v.webContents.executeJavaScript('JSON.stringify({res:performance.getEntriesByType("resource").map(r=>r.name.replace(location.origin,"")),app:!!window.__app,off:document.querySelectorAll("link[rel=sl-off]").length,hero:document.querySelector("img[alt=hero]").currentSrc.replace(location.origin,""),heroSS:!!document.querySelector("img[alt=hero]").getAttribute("srcset"),f:[].map.call(document.querySelectorAll(".faixa img"),i=>({cur:i.currentSrc.replace(location.origin,""),ss:!!i.getAttribute("srcset")}))})'));
ok('app rodou e a imagem morta não foi baixada',R.app&&R.off==1&&!R.res.some(x=>/velho\.png/.test(x)),JSON.stringify(R.res));
ok('imagem escondida (pop-up) só na versão pequena',!R.res.some(x=>/\/uploads\/pop\.webp|pop\.[0-9a-f]+-(480|640|944)/.test(x)),JSON.stringify(R.res.filter(x=>/pop/.test(x))));
ok('carrossel: original e cópia com a imagem nova, nada antigo',R.f.every(x=>/s[12]\./.test(x.cur)&&!/old/.test(x.cur))&&!R.res.some(x=>/\/old\//.test(x)),JSON.stringify(R.f));
ok('carrossel: original manteve a versão leve',R.f[0].ss&&R.f[1].ss&&/_o\//.test(R.f[0].cur),JSON.stringify(R.f[0]));
ok('topo manteve a versão leve mesmo com troca antiga no histórico',R.heroSS,'');
ok('topo baixou a versão leve, não a pesada',/_o\//.test(R.hero)&&!R.res.some(x=>/\/uploads\/hero\.webp/.test(x)),R.hero);
v.destroy();
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
