const{app,BrowserWindow,clipboard}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e146-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const NEW='TEXTO NOVO DA EDICAO';const ops=[{op:'text',path:[0,0,0],html:NEW}];
for(const id of['pa','pb']){const d=path.join(UD,'mirrors',id);fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/p1fx',d,{recursive:true})}
fs.writeFileSync(UD+'/mirrors/pa/_sl_ops.json',JSON.stringify(ops));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'Front A',mirror:true,files:1,ops,updated:1},{id:'pb',name:'Upsell B',mirror:true,files:1,ops:[],updated:1},{id:'pr1',kind:'product',name:'Prod X',items:[{pid:'pa',role:'front'},{pid:'pb',role:'up'}],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m.slice(0,200))});w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("prodOpen('pr1')");await sl(600);
ok('botão Copiar funil aparece',await ev("[...document.querySelectorAll('#main button')].some(b=>b.textContent=='Copiar funil')"));
await ev("fcOpen('pr1')");await sl(300);
ok('modal com 2 páginas marcadas',await ev("document.querySelectorAll('.fcl input:checked').length")==2);
clipboard.writeText('x');
await ev("document.querySelector('.ov .row button[data-i=\"1\"]').click()");await sl(9000);
const t0=clipboard.readText(),t=t0.slice(t0.indexOf('\n\n')+2);console.log('LEN',t.length);ok('sem meta de editor',!/no-referrer/.test(t));
ok('tem as 2 páginas separadas',/\[\[PÁGINA: front\]\]/.test(t)&&/\[\[PÁGINA: upsell\]\]/.test(t)&&(t.match(/\[\[FIM\]\]/g)||[]).length==2);
ok('traz a edição visual da página (texto novo)',t.includes(NEW));
ok('sem scripts do editor',!/__sl\//.test(t.replace(/\[\[[^\]]*\]\]/g,''))&&!/__SL_EDIT/.test(t));
// desmarcar uma
await ev("fcOpen('pr1')");await sl(300);await ev("document.querySelector('.fcl input[data-p=\"pa\"]').click()");await sl(100);
ok('botão mostra 1 página',await ev("document.querySelector('.ov .row button[data-i=\"1\"]').textContent")=='Copiar 1 página');
clipboard.writeText('x');await ev("document.querySelector('.ov .row button[data-i=\"1\"]').click()");await sl(5000);
const t20=clipboard.readText(),t2=t20.slice(t20.indexOf('\n\n')+2);ok('só a página marcada',(t2.match(/\[\[FIM\]\]/g)||[]).length==1&&/upsell/.test(t2)&&!/\[\[PÁGINA: front\]\]/.test(t2),t2.length);
// no editor: atalho de cima
await ev("abrir('pa')");await sl(3000);await ev("swOpen()");await sl(300);
ok('atalho de cima tem Copiar funil',await ev("[...document.querySelectorAll('.ov button')].some(b=>b.textContent=='Copiar funil')"));
}catch(e){console.log('ERR',e)}app.exit(0)});
