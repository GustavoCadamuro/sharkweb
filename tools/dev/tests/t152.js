const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const S='/tmp/slw';
process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG='/tmp/mock152.log';try{fs.unlinkSync('/tmp/mock152.log')}catch{}
const UD='/tmp/e152-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.copyFileSync(S+'/cc/pg/index.html',d+'/index.html');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'A',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);await ev("abrir('pa')");await sl(3500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
const H=()=>F("document.getElementById('tt').textContent");
const disk=()=>fs.readFileSync(d+'/index.html','utf8');
await ev("tab='ai';side();0");await sl(2500);
ok('status pronto',await ev("!!(ccS&&ccS.installed&&ccS.loggedIn!==false)"),await ev("JSON.stringify(ccS)"));
ok('caixa de chat existe',await ev("!!document.querySelector('#ccin')&&!!document.querySelector('#ccm')"));
// 1) pedido simples
await ev("document.querySelector('#ccin').value='muda o título para Novo Título Top';ccGo();0");
for(let i=0;i<40&&await ev("ccB()");i++)await sl(250);
ok('terminou',!(await ev("ccB()")));
ok('arquivo mudou',/Novo Título Top/.test(disk()));
await sl(3000);ok('preview atualizou',(await H())=='Novo Título Top',await H());
const t1=await ev("document.querySelector('#ccm').innerText");console.log('CHAT',JSON.stringify(t1));
ok('mostra resposta e Desfazer',/mudei o título/.test(t1)&&/Desfazer/.test(t1));
const L=fs.readFileSync('/tmp/mock152.log','utf8').trim().split('\n').map(JSON.parse);const a=L[0].args;
ok('cwd = pasta da página',L[0].cwd==d,L[0].cwd);
ok('so ferramentas de arquivo',a[a.indexOf('--tools')+1]=='Read,Edit,Write,Glob,Grep');
ok('usa --session-id na 1a',a.includes('--session-id')&&!a.includes('--resume'));
ok('pagina marcada alterada',await ev("!!cur.cdirty"));
// 2) segunda mensagem usa resume
await ev("document.querySelector('#ccin').value='muda o título para Segundo';ccGo();0");
for(let i=0;i<40&&await ev("ccB()");i++)await sl(250);await sl(2500);
const L2=fs.readFileSync('/tmp/mock152.log','utf8').trim().split('\n').map(JSON.parse);const a2=L2[1].args;
ok('2a mensagem usa --resume com mesmo id',a2.includes('--resume')&&a2[a2.indexOf('--resume')+1]==a[a.indexOf('--session-id')+1]);
ok('2a mudou',/Segundo/.test(disk())&&(await H())=='Segundo');
// 3) desfazer
await ev("ccUndo();0");await sl(3500);
ok('desfazer volta ao Novo Título Top',/Novo Título Top/.test(disk())&&(await H())=='Novo Título Top',await H());

// 4) edicoes visuais pendentes sao incorporadas
await ev("ccDraft='muda o título para Terceiro';0");
await F("(()=>{const e=document.getElementById('btn');for(const t of ['mousedown','mouseup','click'])e.dispatchEvent(new MouseEvent(t,{bubbles:true,cancelable:true,view:window}));return 1})()");await sl(600);
await ev("bDesign(5);0");
await sl(1800);console.log('OPS',await ev("JSON.stringify(cur.ops.map(o=>[o.op,Object.keys(o.props||{})]))"));
const nops=await ev("cur.ops.length");
await ev("ccGo();0");for(let i=0;i<40&&await ev("ccB()");i++)await sl(250);await sl(3000);
console.log('OPS depois',await ev("JSON.stringify(cur.ops.map(o=>o.op))"));
ok('edicoes visuais continuam (sem mexer no HTML pelo dump)',(await ev("cur.ops.length"))==nops,await ev("cur.ops.length"));ok('titulo trocado',(await H())=='Terceiro');ok('html nao ganhou o design do botao',!/<a[^>]*id="btn"[^>]*style="[^"]{60,}/.test(disk()));
await ev("ccUndo();0");await sl(3500);ok('desfazer volta o titulo',(await H())=='Novo Título Top',await H());
// 5) parar
await ev("document.querySelector('#ccin').value='DEMORA muito';ccGo();0");await sl(1500);
ok('ocupado e botao Parar',(await ev("ccB()"))==1&&(await ev("document.querySelector('#ccgo').textContent"))=='Parar');
await ev("ccGo();0");for(let i=0;i<30&&await ev("ccB()");i++)await sl(250);
ok('parou',!(await ev("ccB()")),await ev("document.querySelector('#ccm').lastElementChild.innerText"));
// 5b) esforco, memoria, layout
await ev("document.querySelector('#cceff').value='high';ccEffSet('high');0");
await ev("document.querySelector('#ccin').value='sempre use botões roxos em toda a página, em todos os blocos e também nos botões do final, mantendo o mesmo tamanho, o mesmo espaçamento, as mesmas bordas arredondadas e o mesmo texto que já estão hoje, só trocando a cor para um roxo bonito que combine com o resto da página inteira';ccGo();0");
for(let i=0;i<40&&await ev("ccB()");i++)await sl(250);await sl(1500);
const L5=fs.readFileSync('/tmp/mock152.log','utf8').trim().split('\n').map(JSON.parse),a5=L5[L5.length-1].args;
ok('esforco high enviado',a5.includes('--effort')&&a5[a5.indexOf('--effort')+1]=='high',a5.join(' ').slice(-120));
const ch=await ev("document.querySelector('#ccm').innerText");console.log('CH',JSON.stringify(ch));
ok('anotou e escondeu a linha MEMORIA',/Anotei para sempre: usar sempre botões roxos/.test(ch)&&!/MEMORIA:/.test(ch));
ok('botao Memoria (1)',/Memória \(1\)/.test(await ev("document.querySelector('.ccmm').textContent")));
await ev("document.querySelector('#ccin').value='muda o título para Quarto';ccGo();0");
for(let i=0;i<40&&await ev("ccB()");i++)await sl(250);await sl(1500);
const L6=fs.readFileSync('/tmp/mock152.log','utf8').trim().split('\n').map(JSON.parse);
ok('memoria entra no prompt do proximo pedido',/usar sempre botões roxos/.test(L6[L6.length-1].sys));
ok('esforco guardado',await ev("localStorage.getItem('sl_cc_eff')")=='high');
await ev("ccMemOpen();0");await sl(500);ok('lista memoria no modal',/usar sempre botões roxos/.test(await ev("document.body.innerText")));
await ev("ccMemDel(0);0");await sl(800);ok('apagar memoria',/Ainda não anotou nada/.test(await ev("document.body.innerText")));
await ev("[...document.querySelectorAll('.ov')].forEach(e=>e.remove());0");
ok('botao de voz existe',await ev("!!document.querySelector('#ccmic')"));
await ev("(()=>{const o=ccGet('pa');o.m=[{r:'a',t:'Mudei os botões de compra para um roxo escuro, os textos continuam iguais, e o botão contornado, que já era verde, é só pedir que eu troque de volta.'},{r:'u',t:'muda os botões para a cor roxa escura por favor e deixa igual'}];ccRender()})()");
const wd=await ev("(()=>{const m=document.querySelector('#ccm');return [m.scrollWidth,m.clientWidth,document.querySelector('.chat').scrollWidth,document.querySelector('.chat').clientWidth]})()");
ok('sem estourar para a direita',wd[0]<=wd[1]&&wd[2]<=wd[3],JSON.stringify(wd));
// 5c) setinha de voltar desfaz o Claude, em ordem com as edicoes manuais
await ev("ccDraft='';document.querySelector('#ccin').value='';0");
const before=disk();
await ev("document.querySelector('#ccin').value='muda o título para Quinto';ccGo();0");
for(let i=0;i<40&&await ev("ccB()");i++)await sl(250);await sl(2500);
ok('Claude mudou p/ Quinto',(await H())=='Quinto',await H());
await ev("undo();0");await sl(3500);
ok('setinha (undo) desfez a mudanca do Claude',(await H())=='Quarto',await H());
// edicao manual depois do Claude: setinha desfaz primeiro a manual, depois o Claude
await ev("document.querySelector('#ccin').value='muda o título para Sexto';ccGo();0");
for(let i=0;i<40&&await ev("ccB()");i++)await sl(250);await sl(2500);
await F("(()=>{const e=document.getElementById('btn');for(const t of ['mousedown','mouseup','click'])e.dispatchEvent(new MouseEvent(t,{bubbles:true,cancelable:true,view:window}));return 1})()");await sl(600);
await ev("bDesign(2);0");await sl(500);
ok('1 op manual', (await ev("cur.ops.length"))>=1);
await ev("undo();0");await sl(3000);ok('1o undo tira a edicao manual e mantem Sexto',(await H())=='Sexto',await H());
await ev("undo();0");await sl(3500);ok('2o undo tira o Claude',(await H())=='Quarto',await H());
// pagina ja suja de antes: limpa no proximo pedido
fs.writeFileSync(d+'/index.html',disk().replace('</html>','<div id="__mvh" style="x"><svg><circle/></svg></div></html>'));
await ev("ccDraft='muda o título para Oitavo';side();0");await sl(500);await ev("ccGo();0");for(let i=0;i<40&&await ev("ccB()");i++)await sl(250);await sl(2000);
ok('limpou pagina suja',!/__mv/.test(disk()));
// 5e) pagina quebrada pelo Claude: corrige sozinho / volta tudo
const okH=disk();
await ev("ccDraft='QUEBRA UMA VEZ muda o título';side();0");await sl(400);await ev("ccGo();0");for(let i=0;i<80&&await ev("ccB()");i++)await sl(500);await sl(2500);
ok('quebrou 1 vez: corrigiu sozinho',!/sumiu/.test(disk())&&!/var x = ;/.test(disk()),await ev("document.querySelector('#ccm').lastElementChild.innerText"));
ok('avisou que corrigiu',/corrigi sozinho/.test(await ev("document.querySelector('#ccm').innerText")));
ok('pagina continua visivel',(await F("document.body.innerText.length"))>20);
await ev("ccUndo();0");await sl(3000);
await ev("ccDraft='QUEBRA SEMPRE muda o título';side();0");await sl(400);const bef2=disk();await ev("ccGo();0");for(let i=0;i<80&&await ev("ccB()");i++)await sl(500);await sl(2500);
ok('quebrou sempre: voltou tudo ao que era',disk()==bef2,disk().slice(0,60));
ok('mensagem clara',/voltei tudo ao que era antes/.test(await ev("document.querySelector('#ccm').lastElementChild.innerText")));
ok('pagina visivel de novo',(await F("document.body.innerText.length"))>20);
// 6) sem login
process.env.MOCK_LOGGED='0';await ev("ccS=null;ccCheck();0");await sl(2500);
ok('sem login mostra aviso',/Falta entrar/.test(await ev("document.body.innerText")));
// 7) sem instalar
process.env.SL_CLAUDE_BIN='/nonexistent/claude';await ev("ccS=null;ccCheck();0");await sl(1500);
ok('sem instalar mostra aviso',/ainda não está instalado/.test(await ev("document.body.innerText")));
}catch(e){console.log('ERR',e)}app.exit(0)});
