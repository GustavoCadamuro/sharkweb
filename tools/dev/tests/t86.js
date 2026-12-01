const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e86-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pm1');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/v63fx/pages/imgs',d,{recursive:true});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pm1',name:'M',mirror:true,files:5,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
const day=n=>{const t=new Date();return new Date(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()+n,12)).toISOString()};
let LIST=[{id:'11',name:'Premium Web Hosting',st:'active',exp:day(6),nx:day(5),auto:1},{id:'12',name:'meusite.com.br',st:'active',exp:day(200),nx:null,auto:0},{id:'13',name:'Single Web Hosting',st:'expired',exp:day(-90),nx:null,auto:0}],FAIL=null,CALLS=0;
app.whenReady().then(async()=>{try{
ipcMain.removeHandler('hsubs');ipcMain.handle('hsubs',async(_,{tok})=>{CALLS++;if(FAIL)return FAIL;if(tok!='TOK')return{ok:false,error:'A Hostinger não aceitou essa chave.'};return{ok:true,list:LIST}});
let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m,li,src)=>{if(l>=2)console.log('CONSOLE',m,src,li)});w.show();w.focus();w.webContents.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
// 1) sem chave
await ev("go('cfg')");await sl(500);
ok('bloco sem chave',await ev("!!document.querySelector('#hss')&&!!document.querySelector('#hstk')&&!document.querySelector('.hsh')"));
ok('sem aviso no menu',await ev("document.querySelector('#hsw').innerHTML==''"));
// 2) chave errada
await ev("document.querySelector('#hstk').value='ruim';hsTest()");await sl(600);
ok('erro mostrado',/não aceitou/.test(await ev("document.querySelector('#hsr').textContent")),await ev("document.querySelector('#hsr').textContent"));
ok('chave ruim não salva',await ev("!(cfg.hs&&cfg.hs.tok)"));
// 3) chave certa
await ev("document.querySelector('#hstk').value='TOK';hsTest()");await sl(800);
ok('token salvo',await ev("cfg.hs.tok")=='TOK');
ok('manchete Faltam 5 dias (renova antes pela cobrança)',/Faltam 5 dias/.test(await ev("document.querySelector('.hsh b').textContent")),await ev("document.querySelector('.hsh b').textContent"));
ok('manchete vermelha',await ev("document.querySelector('.hsh b').classList.contains('r')"));
ok('3 linhas na lista',await ev("document.querySelectorAll('.hsr').length")==3);
ok('so hospedagem acompanhada',await ev("JSON.stringify([...document.querySelectorAll('.hsr')].map(r=>r.classList.contains('on')))")=='[true,false,false]',await ev("JSON.stringify([...document.querySelectorAll('.hsr')].map(r=>r.classList.contains('on')))"));
ok('menu mostra aviso',/Renova em 5 dias/.test(await ev("document.querySelector('#hsw').textContent")),await ev("document.querySelector('#hsw').textContent"));
ok('data no menu',/Hostinger · \d\d\/\d\d\/\d{4}/.test(await ev("document.querySelector('#hsw').textContent")));
fs.writeFileSync('/tmp/hs86a.png',(await w.webContents.capturePage()).toPNG());
// clicar no aviso leva a Configurações
await ev("go('list')");await sl(400);
ok('aviso na lista',/Renova em 5 dias/.test(await ev("document.querySelector('#hsw').textContent")));
fs.writeFileSync('/tmp/hs86b.png',(await w.webContents.capturePage()).toPNG());
await ev("document.querySelector('#hsw .hsw').click()");await sl(700);
ok('foi para config',await ev("view")=='cfg'&&!!await ev("document.querySelector('#hss')"));
// 4) limites de dias
const set=async(n,auto)=>{await ev(`cfg.hs.last={at:Date.now(),list:[{id:'11',name:'Premium Web Hosting',st:'active',exp:${JSON.stringify(day(n))},nx:null,auto:${auto?1:0}}]};cfg.hs.on=[];cfg.hs.off=[];hsPaint()`);return await ev("document.querySelector('#hsw').textContent")};
ok('8 dias: sem aviso',(await set(8,1))=='');
ok('7 dias: aviso',/Renova em 7 dias/.test(await set(7,1)));
ok('1 dia',/Renova amanhã/.test(await set(1,1)));
ok('hoje',/Renova hoje/.test(await set(0,1)));
ok('sem renovação auto: Vence',/Vence em 3 dias/.test(await set(3,0)));
ok('venceu há 3 dias',/Venceu há 3 dias/.test(await set(-3,0)));
ok('venceu há 40 dias: some',(await set(-40,0))=='');
// 5) tocar na linha liga/desliga
await ev("go('cfg')");await sl(400);
await ev("cfg.hs.last={at:Date.now(),list:"+JSON.stringify(LIST)+"};hsPaint();document.querySelector('#hss').outerHTML=hsBlock()");
await ev("document.querySelectorAll('.hsr')[0].click()");await sl(200);
ok('desligou o aviso',await ev("document.querySelector('#hsw').innerHTML==''&&JSON.stringify(cfg.hs.off)")!=false);
ok('menu sem aviso',await ev("document.querySelector('#hsw').innerHTML===''"));
await ev("document.querySelectorAll('.hsr')[0].click()");await sl(200);
ok('religou',/Renova em/.test(await ev("document.querySelector('#hsw').textContent")));
// 6) remover chave
await ev("hsRm()");await sl(300);
ok('removeu',await ev("!cfg.hs.tok&&document.querySelector('#hsw').innerHTML===''&&!document.querySelector('.hsh')"));
// 7) falha de rede mantém último dado
await ev("document.querySelector('#hstk').value='TOK';hsTest()");await sl(700);
const n0=CALLS;FAIL={ok:false,error:'Sem conexão com a Hostinger.'};await ev("hsFetch()");await sl(500);
ok('rede falhou: mantém aviso',/Renova em/.test(await ev("document.querySelector('#hsw').textContent")));
ok('mostra erro',/Sem conexão/.test(await ev("document.querySelector('#hsr').textContent")),await ev("document.querySelector('#hsr').textContent"));
FAIL=null;
// 8) proteção: painel no estado vazio
await ev("abrir('pm1')");await sl(3500);await ev("tab='el';side();0");await sl(500);
ok('painel proteção',await ev("document.querySelectorAll('.prt .psw').length")==3);
ok('padrão: baixar ON, zoom OFF, print OFF',await ev("JSON.stringify([...document.querySelectorAll('.prt .psw')].map(x=>x.checked))")=='[true,false,false]');
fs.writeFileSync('/tmp/hs86c.png',(await w.webContents.capturePage()).toPNG());
ok('inject padrão tem dl',await ev("/F=\\{\"dl\":1,\"zm\":0,\"pr\":0\\}/.test(trkHtml(cur,''))"));
await ev("document.querySelectorAll('.prt .psw')[1].click()");await sl(300);
ok('zoom ligado salvo',await ev("cur.prot.zm")==1&&await ev("/\"zm\":1/.test(trkHtml(cur,''))"));
await ev("document.querySelectorAll('.prt .psw')[0].click()");await sl(300);
ok('baixar desligado salvo',await ev("cur.prot.dl")==0);
await ev("document.querySelectorAll('.prt .psw')[0].click();document.querySelectorAll('.prt .psw')[1].click()");await sl(300);
ok('inject some se tudo desligado? (dl voltou ON)',await ev("trkHtml(cur,'').includes('F={\"dl\":1')"));
// seleciona um elemento: painel some
await ev("tell({cmd:'goto',path:[0]})");await sl(900);
ok('com elemento selecionado, sem painel',await ev("!document.querySelector('.prt')"));
}catch(e){console.log('ERR',e)}app.exit(0)});
