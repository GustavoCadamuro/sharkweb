const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e129-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});
const ev=c=>w.webContents.executeJavaScript(c);w.setSize(1500,900);await sl(800);
await ev("go('dash')");await sl(300);await ev("dDemo(1)");await sl(1800);await ev("go('camp')");await sl(1500);
// alerta vermelhinho ao lado de Selecionar
await ev("dd.res.rows.forEach((r,i)=>{if(i==0){r.spend=80;r.sales=0;r.rev=0;r.profit=-80}});cRefresh();camp()");await sl(500);
ok('barra larga de alerta sumiu',await ev("!document.querySelector('.cal')"));
ok('alerta vermelhinho ao lado de Selecionar',await ev("(()=>{const b=document.querySelector('.ctl .cbl2'),s=document.querySelector('.ctl .csel');return !!b&&!!s&&b.nextElementSibling==s&&/sem vender/.test(b.innerText)})()"),await ev("(document.querySelector('.cbl2')||{}).innerText"));
fs.writeFileSync('/tmp/v61a.png',(await w.webContents.capturePage()).toPNG());
// clicar leva ao filtro e dá para voltar
await ev("document.querySelector('.cbl2').click()");await sl(500);
ok('filtro de "gastando sem vender" ativo',await ev("cf=='bleed'&&!!document.querySelector('.cchip.cflt')"));
ok('tem botão de voltar',await ev("/Ver todas/.test(document.querySelector('.cchip.cflt .cfv').innerText)"));
fs.writeFileSync('/tmp/v61b.png',(await w.webContents.capturePage()).toPNG());
await ev("document.querySelector('.cchip.cflt .cfv').click()");await sl(500);
ok('voltar limpa o filtro',await ev("cf=='all'&&!document.querySelector('.cchip.cflt')"));
// mesmo em modo limpo dá para voltar
await ev("cmSave({clean:true});cBleed()");await sl(500);
ok('modo limpo: aviso de filtro visível',await ev("getComputedStyle(document.querySelector('.cchip.cflt')).display!='none'"));
await ev("document.querySelector('.cchip.cflt .cfv').click()");await sl(300);
// orçamento no modo limpo
ok('modo limpo mostra Orçamento',await ev("[...document.querySelectorAll('.ct thead th')].some(t=>/Orçamento/i.test(t.innerText)&&getComputedStyle(t).display!='none')"));
await ev("[...document.querySelectorAll('.ct tbody a.bv')][0].click()");await sl(400);
ok('clicar no orçamento abre aumentar/diminuir',await ev("!!document.querySelector('.cbm')&&document.querySelectorAll('.cbm .cbq button').length==4"));
await ev("document.querySelector('#dbx').click()");await sl(200);
fs.writeFileSync('/tmp/v61c.png',(await w.webContents.capturePage()).toPNG());
await ev("cmSave({clean:false});camp()");await sl(400);
// esconder resumo
ok('resumo visível por padrão',await ev("getComputedStyle(document.querySelector('.cst')).display!='none'"));
await ev("document.querySelector('.crs').click()");await sl(400);
ok('botão Resumo esconde',await ev("getComputedStyle(document.querySelector('.cst')).display=='none'&&cmCfg().hs===true"));
ok('mantém Selecionar, abas e Selecionar',await ev("!!document.querySelector('.csel')&&document.querySelectorAll('.ctabs>button').length==3"));
fs.writeFileSync('/tmp/v61d.png',(await w.webContents.capturePage()).toPNG());
ok('fica salvo',await ev("JSON.parse(localStorage.getItem('cfg')).cm.hs===true"));
await ev("document.querySelector('.crs').click()");await sl(300);
ok('mostrar de novo',await ev("getComputedStyle(document.querySelector('.cst')).display!='none'"));
// configurações: sincronização em primeiro
await ev("go('cfg')");await sl(500);
ok('Sincronização é o primeiro bloco em Configurações',await ev("document.querySelector('.pad .blk h4').innerText"),await ev("document.querySelector('.pad .blk h4').innerText"));
fs.writeFileSync('/tmp/v61e.png',(await w.webContents.capturePage()).toPNG());
}catch(e){console.log('ERR',e)}app.exit(0)});
