const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const S='/tmp/slw';
process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG='/tmp/mock163.log';try{fs.unlinkSync('/tmp/mock163.log')}catch{}
process.env.SL_ADL_URL='file://'+S+'/adl/fix.html';
const UD='/tmp/e163-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
ok('itens no menu (v63.155: Dashboard, Campanhas, Páginas, Produtos, Vendas, Criativos, Kraken; Raio-x logo acima de Funis)',await ev("(()=>{const n=[...document.querySelectorAll('#side .nav')].map(x=>x.dataset.v);return n.slice(0,7).join()=='dash,camp,list,prod,vnd,cri,kra'&&n.indexOf('rx')==n.indexOf('fnl')-1&&n.indexOf('adl')==n.indexOf('fin')+1})()"));
await ev("go('cri');0");await sl(2500);
ok('tela inicial da Vortex abre',await ev("cr.tab=='home'&&document.querySelectorAll('.vxcd').length==7"),await ev("document.querySelector('#main').innerText.slice(0,200)"));
await ev("vxGoTab('criar');0");await sl(1200);
ok('criar com a Vortex abre',await ev("!!document.querySelector('.crw2')"),await ev("document.querySelector('#main').innerText.slice(0,200)"));
ok('painel de briefing',await ev("!!document.querySelector('.crtb2')"));
ok('botoes de acao',(await ev("document.querySelectorAll('.crab').length"))>=10,await ev("document.querySelectorAll('.crab').length"));
await ev("crSend('Crie um gancho para um curso de inglês');0");for(let i=0;i<60&&await ev("cr.busy");i++)await sl(300);await sl(800);
const L=()=>fs.readFileSync('/tmp/mock163.log','utf8').trim().split('\n').map(JSON.parse);
const l=L()[L().length-1];
ok('claude chamado com prompt de criativos',/criativos|criativo/i.test(l.sys),l.sys.slice(0,60));
ok('pergunta chegou com acento',/inglês/.test(l.inp));
ok('resposta na tela',/Pare de perder vendas/.test(await ev("document.querySelector('#crm').innerText")),await ev("document.querySelector('#crm').innerText.slice(0,200)"));
ok('negrito renderizado',await ev("!!document.querySelector('#crm .crm.a b')"));
// salvar na biblioteca
await ev("crToLib(cr.chat.length-1);0");await sl(500);
ok('copy foi para a biblioteca',await ev("cr.lib.length")==1);
await ev("cr.tab='lib';criView();0");await sl(500);
ok('biblioteca lista a copy',await ev("document.querySelectorAll('.lbc').length")==1);
await ev("crSt(0);0");await sl(300);
ok('status muda (testando->validada)',await ev("cr.lib[0].status")=='validada',await ev("cr.lib[0].status"));
// busca
await ev("cr.q='zzzz';criView();0");await sl(300);
ok('busca filtra',await ev("document.querySelectorAll('.lbc').length")==0);
await ev("cr.q='';criView();0");
// ganchos
await ev("cr.tab='lib';criView();0");
await sl(300);
// persistencia
await sl(1200);
ok('estado salvo em disco',fs.existsSync(path.join(UD,'crea'))&&fs.readdirSync(path.join(UD,'crea')).length>0,fs.existsSync(path.join(UD,'crea'))&&fs.readdirSync(path.join(UD,'crea')).join(','));
// copy validada alimenta IA
await ev("cr.tab='criar';criView();0");await sl(500);
await ev("crSend('Outro gancho');0");for(let i=0;i<60&&await ev("cr.busy");i++)await sl(300);await sl(500);
const l2=L()[L().length-1];
const vf=path.join(UD,'crea','work','validadas.md');ok('copy validada vai para a IA',fs.existsSync(vf)&&/Pare de perder vendas/.test(fs.readFileSync(vf,'utf8')),fs.existsSync(vf)?fs.readFileSync(vf,'utf8').slice(0,60):'sem arquivo');
// aba audio
await ev("cr.tab='av';criView();0");await sl(500);
ok('aba audio/video com area de soltar',await ev("!!document.querySelector('.avdz')"));
ok('botoes de audio',await ev("document.querySelector('#main').innerText")&&/Limpar e editar/.test(await ev("document.querySelector('#main').innerText")),'');
// Anuncios (Viper 2: busca manual continua funcionando)
await ev("go('adl');0");await sl(1500);
ok('tela anuncios abre (Viper)',await ev("!!document.querySelector('.vqq')&&!!document.querySelector('#vqn')"));
await ev("document.querySelector('#alq').value='curso';alGo();0");await sl(500);
for(let i=0;i<80&&await ev("al.busy");i++)await sl(500);await sl(800);
ok('cartoes de anuncios em grade',(await ev("document.querySelectorAll('.vqc').length"))>=2,await ev("document.querySelectorAll('.vqc').length"));
await ev("alModel(al.res[0].id);0");await sl(1500);
ok('Modelar leva para Criativos',await ev("view")=='cri');
await ev("cr.lib.unshift({id:crId(),title:'Modelo: Loja A',txt:'x',status:'testando',res:'',nicho:'',ts:Date.now()});crSv();0");
// biblioteca organizada
await ev("go('cri');cr.tab='lib';cr.open=null;criView();0");await sl(800);
ok('biblioteca em linhas',await ev("document.querySelectorAll('.lbc').length")>=1);
await ev("document.querySelector('.lbc').click();0");await sl(300);
ok('linha abre com texto completo',await ev("!!document.querySelector('.lbc.open .lbd')"));
console.log('ERROS CONSOLE:',JSON.stringify(errs).slice(0,600));
}catch(e){console.log('ERR',e)}app.exit(0)});
