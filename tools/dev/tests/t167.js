/* Editor (v63.83): abre no Nexo, conversa por pagina, trabalho em segundo plano, microfone solto, imagens protegidas, diario, modelo barato */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const S='/tmp/slw';
process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG='/tmp/mock167.log';try{fs.unlinkSync('/tmp/mock167.log')}catch{}
const UD='/tmp/e167-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const mk=(id,src)=>{const d=path.join(UD,'mirrors',id);fs.mkdirSync(d,{recursive:true});fs.copyFileSync(S+'/cc/'+src+'/index.html',d+'/index.html');return d};
const da=mk('pa','pg'),db=mk('pb','pg'),dc=mk('pc','pg2');
fs.mkdirSync(dc+'/img',{recursive:true});fs.copyFileSync(S+'/cc/pg2/img/grande.png',dc+'/img/grande.png');
// pagina d: imagem como arquivo solto (a.png) para testar o cofre
const dd=mk('pd','pg');fs.writeFileSync(dd+'/index.html',fs.readFileSync(dd+'/index.html','utf8').replace('<h1','<img src="a.png" alt="x"><h1'));fs.writeFileSync(dd+'/a.png',fs.readFileSync(S+'/cc/pg2/img/grande.png').subarray(0,200000));
const P=(id,n)=>({id,name:n,mirror:true,files:1,ops:[],updated:1});
fs.writeFileSync(UD+'/pages.json',JSON.stringify([P('pa','A'),P('pb','B'),P('pc','C'),P('pd','D')]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
const LOG=()=>{try{return fs.readFileSync('/tmp/mock167.log','utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l))}catch{return[]}};
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const wait=async(cond,n=80)=>{for(let i=0;i<n&&await ev(cond);i++)await sl(250)};
// 1) abre no Nexo
await ev("abrir('pa')");await sl(3000);
ok('editor abre direto na aba do Claude (Nexo)',await ev("tab=='ai'"),await ev("tab"));
ok('aba chama Nexo',await ev("/Nexo/.test(document.body.innerText)"));
ok('caixa de chat existe',await ev("!!document.querySelector('#ccin')"));
// 2) rascunho por pagina
await ev("ccDraft='rascunho da A';side();0");await sl(200);
await ev("abrir('pb')");await sl(2500);
ok('pagina B abre com chat vazio (rascunho nao vaza)',await ev("ccDraft==''&&(document.querySelector('#ccin')||{}).value==''"),await ev("ccDraft"));
await ev("abrir('pa')");await sl(2500);
ok('rascunho da A volta ao reabrir A',await ev("ccDraft=='rascunho da A'"),await ev("ccDraft"));
await ev("ccDraft='';side();0");
// 3) trabalho em segundo plano
await ev("ccDraft='DEMORA2 muda o título';side();0");await sl(300);await ev("ccGo();0");await sl(1200);
ok('A trabalhando',await ev("ccB()"));
await ev("abrir('pb')");await sl(2500);
ok('B livre enquanto A trabalha',!(await ev("ccB()")));
ok('A continua rodando em segundo plano',await ev("!!ccRn['pa']"),await ev("JSON.stringify(Object.keys(ccRn))"));
// B tambem pode pedir ao mesmo tempo
await ev("ccDraft='muda o título para Titulo da B';side();0");await sl(300);await ev("ccGo();0");await wait("ccB()");await sl(1200);
ok('B terminou o seu pedido sozinha',/Titulo da B/.test(fs.readFileSync(db+'/index.html','utf8')));
ok('A ainda nao foi mexida por B',!/Titulo da B/.test(fs.readFileSync(da+'/index.html','utf8')));
for(let i=0;i<30&&!/Feito em segundo plano/.test(fs.readFileSync(da+'/index.html','utf8'));i++)await sl(500);
ok('A terminou em segundo plano (arquivo mudou)',/Feito em segundo plano/.test(fs.readFileSync(da+'/index.html','utf8')));
await sl(1500);
ok('A marcada como nao publicada (bolinha vermelha)',await ev("pgDirty(pages.find(p=>p.id=='pa'))"));
await ev("abrir('pa')");await sl(2500);
ok('ao voltar para A a conversa continua de onde parou',/feito/i.test(await ev("document.querySelector('#ccm').innerText")),await ev("document.querySelector('#ccm').innerText.slice(0,200)"));
ok('A nao fica presa em "trabalhando"',!(await ev("ccB()")));
// 4) microfone: nao fica preso ao trocar de pagina
await ev("vzSt='rec';vzUi&&vzUi();0");
await ev("abrir('pb')");await sl(1500);
ok('trocar de pagina solta o microfone',await ev("vzSt==''&&!vzR"),await ev("vzSt"));
await ev("vzSt='work';vzWork=Date.now()-120000;0");await ev("abrir('pa')");await sl(1500);
ok('microfone travado em transcrevendo tambem solta',await ev("vzSt==''"),await ev("vzSt"));
ok('botao do microfone volta ao normal',await ev("(()=>{const b=document.querySelector('#ccmic');return !b||!/ on/.test(' '+b.className)})()"));
// 5) modelo barato e esforco menor em pedido simples
const Lx=LOG();const simple=Lx.find(x=>/Titulo da B/.test(x.inp));
ok('pedido curto usa modelo mais barato',!!simple&&simple.args.includes('--model')&&simple.args[simple.args.indexOf('--model')+1]=='sonnet',simple&&simple.args.join(' ').slice(0,200));
// 6) mapa da pagina so quando mudou
await ev("abrir('pb')");await sl(2000);
await ev("ccDraft='muda o título para Segundo da B';side();0");await sl(300);await ev("ccGo();0");await wait("ccB()");await sl(1000);
const Ly=LOG();const l1=Ly.find(x=>/Titulo da B/.test(x.inp)),l2=Ly.find(x=>/Segundo da B/.test(x.inp));
ok('2o pedido sem repetir o mapa grande (se a pagina nao mudou)',!!l1&&!!l2&&l2.inp.length<=l1.inp.length,(l1&&l1.inp.length)+' -> '+(l2&&l2.inp.length));
// 7) imagens nunca somem
await ev("abrir('pc')");await sl(3000);
const h0=fs.readFileSync(dc+'/index.html','utf8');
await ev("ccDraft='IMGSUMIR muda a cor do botão';side();0");await sl(300);await ev("ccGo();0");await wait("ccB()",120);await sl(2500);
ok('Claude tirou a imagem -> o app desfez sozinho',fs.readFileSync(dc+'/index.html','utf8')==h0&&/<img/.test(fs.readFileSync(dc+'/index.html','utf8')));
ok('avisou que voltou por causa da imagem',/imagem|voltei/i.test(await ev("document.querySelector('#ccm').innerText")),await ev("document.querySelector('#ccm').innerText.slice(-200)"));
ok('arquivo da imagem continua',fs.existsSync(dc+'/img/grande.png'));
await ev("abrir('pd')");await sl(3000);
const s0=fs.statSync(dd+'/a.png').size;
await ev("ccDraft='IMGZAP muda a cor do botão';side();0");await sl(300);await ev("ccGo();0");await wait("ccB()",120);await sl(2500);
ok('Claude apagou o arquivo da imagem -> voltou',fs.existsSync(dd+'/a.png')&&fs.statSync(dd+'/a.png').size==s0,fs.existsSync(dd+'/a.png')?fs.statSync(dd+'/a.png').size+' vs '+s0:'sumiu');
const vault=path.join(UD,'imgsafe');ok('cofre de imagens criado',fs.existsSync(vault)&&fs.readdirSync(vault).length>=1);
// 8) memoria compartilhada (diario)
const dj=path.join(UD,'cc-diario.json');ok('diario compartilhado gravado',fs.existsSync(dj)&&Object.keys(JSON.parse(fs.readFileSync(dj,'utf8'))).length>=1);
await ev("abrir('pb')");await sl(2000);
await ev("ccDraft='muda o título para Terceiro da B';side();0");await sl(300);await ev("ccGo();0");await wait("ccB()");await sl(800);
const lz=LOG().find(x=>/Terceiro da B/.test(x.inp));
ok('Nexo recebe o que foi feito nas outras paginas',!!lz&&/(DIARIO|Diário|diário|outras páginas)/i.test(lz.sys),lz&&lz.sys.slice(-300));
ok('Nexo se apresenta com o nome',!!lz&&/Você é o Nexo/.test(lz.sys));
console.log('FIM');app.exit(0)}catch(e){console.log('ERR',e&&e.stack||e);app.exit(1)}});
