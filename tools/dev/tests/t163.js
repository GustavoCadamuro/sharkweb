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
ok('itens no menu (Criativos 1o)',await ev("(()=>{const n=[...document.querySelectorAll('#side .nav')].map(x=>x.dataset.v);return n[2]=='cri'&&n.indexOf('adl')==n.indexOf('prod')+1})()"));
await ev("go('cri');0");await sl(2500);
ok('tela inicial da Vortex abre',await ev("cr.tab=='home'&&document.querySelectorAll('.vxcd').length==5"),await ev("document.querySelector('#main').innerText.slice(0,200)"));
await ev("vxGoTab('criar');0");await sl(1200);
ok('criar com a Vortex abre',await ev("!!document.querySelector('.crgrid')"),await ev("document.querySelector('#main').innerText.slice(0,200)"));
ok('painel de briefing',await ev("!!document.querySelector('.crbrief')"));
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
ok('biblioteca lista a copy',await ev("document.querySelectorAll('.crit').length")==1);
await ev("crSt(0);0");await sl(300);
ok('status muda (testando->validada)',await ev("cr.lib[0].status")=='validada',await ev("cr.lib[0].status"));
// busca
await ev("cr.q='zzzz';criView();0");await sl(300);
ok('busca filtra',await ev("document.querySelectorAll('.crit').length")==0);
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
// Anuncios
await ev("go('adl');0");await sl(1500);
ok('tela anuncios abre',await ev("!!document.querySelector('.alq')"));
await ev("document.querySelector('#alq').value='curso';alGo();0");
for(let i=0;i<80&&await ev("al.busy");i++)await sl(500);await sl(800);
ok('cards de anunciantes',(await ev("document.querySelectorAll('.alc').length"))>=2,await ev("document.querySelectorAll('.alc').length"));
await ev("alTog(0);0");await sl(300);
ok('card abre com botoes',await ev("!!document.querySelector('.alc.open .alact')"));
await ev("alFavT(0);0");await sl(300);
ok('favorito salvo',await ev("al.favs.length")==1);
await ev("alAna(0);0");for(let i=0;i<60&&await ev("al.anaBusy");i++)await sl(300);await sl(500);
ok('analise aparece',await ev("!!document.querySelector('#alana')&&document.querySelector('#alana').innerText.length>40"),await ev("(document.querySelector('#alana')||{innerText:'-'}).innerText.slice(0,100)"));
await ev("(document.querySelector('#alana .alah button')||{click(){}}).click();alMake(0);0");await sl(1500);
ok('Criar o meu leva para Criativos',await ev("view")=='cri');
await ev("go('adl');0");await sl(1200);
await ev("al.res=[];al.minD=0;al.minC=0;alAutoRun('curso de teste');0");for(let i=0;i<120&&await ev("al.busy");i++)await sl(500);await sl(600);
ok('pesquisar sozinho acha anuncios',(await ev("al.res.length"))>0,await ev("al.res.length"));
ok('relatorio com o que modelar',/MODELAR|Loja A/.test(await ev("(al.ana&&al.ana.t)||''")),await ev("(al.ana&&al.ana.pick)||'-'"));
ok('escolhido identificado',await ev("(al.ana&&al.ana.pick)||''")=='Loja A');
await ev("alAutoSave();0");await sl(300);
ok('salva modelo na biblioteca',await ev("cr.lib.some(x=>/Modelo: Loja A/.test(x.title))"));
// biblioteca organizada
await ev("go('cri');cr.tab='lib';cr.open=null;criView();0");await sl(800);
ok('biblioteca em linhas',await ev("document.querySelectorAll('.crrow').length")>=1);
await ev("document.querySelector('.crrow').click();0");await sl(300);
ok('linha abre com texto completo',await ev("!!document.querySelector('.crit.open .crbd')"));
console.log('ERROS CONSOLE:',JSON.stringify(errs).slice(0,600));
}catch(e){console.log('ERR',e)}app.exit(0)});
