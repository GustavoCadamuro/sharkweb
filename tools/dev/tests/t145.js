const{app,BrowserWindow}=require('electron');const fs=require('fs');const sl=t=>new Promise(r=>setTimeout(r,t));
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{
const html='<!DOCTYPE html><html><head><meta charset=utf-8><style>body{margin:0}section{height:900px}a.b{display:block;padding:20px}</style></head><body><a class=b id=btn href="#preco">Ir</a><section>um</section><section id=preco>dois</section><section>tres</section><script>'+fs.readFileSync('/home/claude/sharkweb/desktop/patch.js','utf8').replace(/<\/script>/g,'<\\/script>')+'</script></body></html>';
fs.writeFileSync('/tmp/p145.html',html);const T={};
for(const sp of ['l','','r']){const w=new BrowserWindow({show:true,width:700,height:500});await w.loadFile('/tmp/p145.html');await sl(600);
await w.webContents.executeJavaScript(`${sp?`document.getElementById('btn').setAttribute('data-slsp','${sp}');`:''}window.__t0=performance.now();window.__done=0;document.getElementById('btn').click();(function f(){var t=document.getElementById('preco').getBoundingClientRect().top;if(Math.abs(t-12)<=2&&!window.__done)window.__done=performance.now()-window.__t0;else if(!window.__done)requestAnimationFrame(f)})();0`);
await sl(2000);T[sp||'m']=Math.round(await w.webContents.executeJavaScript('window.__done'));w.close()}
console.log(JSON.stringify(T));ok('lento > médio > rápido',T.l>T.m&&T.m>T.r);
}catch(e){console.log('ERR',e)}app.exit(0)});
