const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const S='/tmp/slw';
process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG='/tmp/mock158.log';try{fs.unlinkSync('/tmp/mock158.log')}catch{}
const UD='/tmp/e158-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.copyFileSync(S+'/cc/pg2/index.html',d+'/index.html');fs.mkdirSync(d+'/img',{recursive:true});fs.copyFileSync(S+'/cc/pg2/img/grande.png',d+'/img/grande.png');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);await ev("abrir('pa')");await sl(3500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
const H=()=>F("document.getElementById('tt').textContent");
const disk=()=>fs.readFileSync(d+'/index.html','utf8');
await ev("tab='ai';side();0");await sl(2500);
const sz0=fs.statSync(d+'/img/grande.png').size;
await ev("document.querySelector('#ccin').value='otimiza as imagens pesadas do site';ccGo();0");
for(let i=0;i<120&&await ev("ccB()");i++)await sl(500);await sl(1500);
/* v63.162: este pedido é resolvido pelo próprio app (comprime, mede e responde com antes e depois), sem chamar o Claude */
console.log('SRC',(disk().match(/<img[^>]*>/)||[''])[0]);
ok('o app resolve sozinho: o Claude não é chamado',!fs.existsSync('/tmp/mock158.log'));
const up=fs.existsSync(d+'/uploads')?fs.readdirSync(d+'/uploads'):[];console.log('UP',up);
ok('imagem nova menor em uploads',up.length>0&&fs.statSync(d+'/uploads/'+up[0]).size<sz0/2,up.length?fs.statSync(d+'/uploads/'+up[0]).size+' vs '+sz0:'');
const opsT=await ev('JSON.stringify(cur.ops)');ok('pagina aponta para a nova (html ou edicao)',/uploads\/[^"']+\.webp/.test(disk())||/uploads\/[^"']+\.webp/.test(opsT),opsT.slice(0,200));
const CH=await ev("document.querySelector('#ccm').innerText");console.log('CH',JSON.stringify(CH));
ok('a resposta mostra o peso de antes e o de depois',/(KB|MB)[^\n]*→[^\n]*(KB|MB)/.test(CH),String(CH).slice(0,160));
}catch(e){console.log('ERR',e)}app.exit(0)});
