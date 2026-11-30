const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e98-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/popfx',d,{recursive:true});
// segundo pop-up diferente: dialog, classe 'modal' com hidden e filho fixed dentro de pai oculto
let h=fs.readFileSync(d+'/index.html','utf8');
h=h.replace('<script>',`<dialog id=dl><h3>Aviso do dialog aqui agora mesmo</h3><button>ok</button></dialog><div id=wr style="display:none"><div class=sheet style="position:fixed;bottom:0;left:0;right:0;background:#eee;padding:20px"><h4>Gaveta lateral</h4><a href=#>Link</a></div></div><div class="x-modal" hidden style="position:fixed;top:0;left:0;width:200px;background:#fff"><p>Modal com atributo hidden</p><button>x</button></div><section id=sec style="background:#e0f2fe;padding:30px"><h2>Seção azul</h2><p>Conteúdo da seção com texto longo para ocupar espaço.</p></section><script>`);
fs.writeFileSync(d+'/index.html',h);
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(4500);const fr=()=>w.webContents.mainFrame.frames[0];const F=c=>fr().executeJavaScript(c);
const L=await ev("fPops");console.log('pops',JSON.stringify(L));ok('acha 4 pop-ups (div, dialog, gaveta, hidden)',L.length===4);
for(let i=0;i<L.length;i++){await ev(`tell({cmd:'popopen',i:${i}})`);await sl(400);const v=await F("(()=>{const e=document.querySelector('[data-sl-pop]');if(!e)return 'none';const t=e.id=='wr'?e.firstElementChild:e;const r=t.getBoundingClientRect();return r.width>5&&r.height>5})()");ok('abre '+L[i].n,v===true,v);}
await ev("tell({cmd:'popclose'})");await sl(300);ok('fechado: nada de marca nem classe',(await F("!document.querySelector('[data-sl-pop]')&&!document.querySelector('#mo.on')&&!document.querySelector('.x-modal:not([hidden])')&&!document.getElementById('dl').open"))===true);
ok('rótulo com 3 palavras',/Abrir · Espera! Leve o…/.test(await ev("popList_()")),(await ev("popList_()")).slice(0,160));

await F("(async()=>{await new Promise(r=>{const x=document.createElement('script');x.src='/__sl/h2i.js';x.onload=r;document.head.appendChild(x)});const d=document.createElement('div');d.id='tall';d.style.cssText='height:6000px;background:linear-gradient(red,blue)';document.body.appendChild(d);const o=htmlToImage.toPng;window.__calls=[];htmlToImage.toPng=function(n,op){window.__calls.push(op.height);if(op.height>3000)return Promise.reject(new Event('error'));return o.call(this,n,op)}})()");await sl(1500);await F("document.body.click()");await ev("shotGo()");let got=null;for(let i=0;i<40&&!got;i++){await sl(500);got=await ev("document.querySelector('#shw img, #shw canvas')?1:0")}
console.log('chamadas',JSON.stringify(await F('window.__calls')));const dm=await ev("(()=>{const i=document.querySelector('#shw img');return i?[i.naturalWidth,i.naturalHeight]:null})()");console.log('dim',JSON.stringify(dm));console.log('print inteiro',got,await ev("document.querySelector('.toast,#toast')?document.querySelector('.toast,#toast').textContent:''"));
}catch(e){console.log('ERR',e)}app.exit(0)});
