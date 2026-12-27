/* v63.153: Nexo nova. Olha a pagina de verdade (fotos), plano, antes/depois, conferencia na tela, revisora, guarda da Cakto, troca de modelo,
   opcoes, versoes, fila, edicoes visuais realinhadas quando a estrutura muda, e a tela nova sem perder nenhuma funcao antiga. */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const S='/tmp/slw',LOGF='/tmp/mock210.log';
process.env.SL_TESTHOOK='1';process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG=LOGF;process.env.MOCK_BADMODEL='fable';try{fs.unlinkSync(LOGF)}catch{}
const UD='/tmp/e210-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFElEQVR4nGNkYPjPgA0wYRUdtBIAO0wBD1mDrLQAAAAASUVORK5CYII=','base64');
const HTML=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Upsell</title><style>body{font-family:Arial,sans-serif;margin:0;padding:24px;color:#0e2a67}h1{font-size:28px}p{line-height:1.5}#btn{display:block;padding:16px;background:#12823f;color:#fff;border-radius:12px;text-align:center;text-decoration:none;font-weight:700}section{padding:20px 0}</style></head>
<body><h1 id="tt">Título Original</h1><p id="p1">Texto de teste da página, com uma explicação curta do produto.</p><img id="im" src="a.png" width="200" height="120" style="display:block;width:200px;height:120px;object-fit:cover"><cakto-upsell-accept offer-id="abc123" upsell-accept-url="members_area" upsell-reject-url="https://exemplo.com/nao"><a id="btn" href="#">Quero agora</a></cakto-upsell-accept><cakto-upsell-reject upsell-reject-url="https://exemplo.com/nao">Não, obrigado</cakto-upsell-reject></body></html>`;
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/index.html',HTML);fs.writeFileSync(d+'/a.png',PNG);fs.writeFileSync(d+'/b.png',PNG);
fs.cpSync('/home/claude/sharkweb/tools/dev/fixtures/nxfx',path.join(UD,'mirrors','pc'),{recursive:true});
const d2=path.join(UD,'mirrors','pb');fs.mkdirSync(d2,{recursive:true});fs.writeFileSync(d2+'/index.html',HTML);
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'Front Robótica',mirror:true,files:1,ops:[],updated:1},{id:'pb',name:'Upsell Um',mirror:true,files:1,ops:[],updated:1,pub:true,domain:'https://exemplo.com',path:'up1',pubAt:1766850000000},
 {id:'r1',kind:'product',name:'Robótica',color:'#22c55e',img:'',items:[{pid:'pa',role:'front'},{pid:'pb',role:'up'}],created:1,updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+String(x).slice(0,400):''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setContentSize(1500,940);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3&&!/Failed to load resource|net::ERR|favicon/.test(m))errs.push(m)});
await ev("abrir('pa')");await sl(3500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
const H=()=>F("document.getElementById('tt').textContent"),disk=()=>fs.readFileSync(d+'/index.html','utf8'),LOG=()=>{try{return fs.readFileSync(LOGF,'utf8').trim().split('\n').map(JSON.parse)}catch{return[]}};
const shot=async n=>{try{fs.writeFileSync('/tmp/nx-t210-'+n+'.png',(await w.webContents.capturePage()).toPNG())}catch{}};
const last=()=>ev("JSON.stringify((()=>{const m=ccGet('pa').m;const x=m[m.length-1]||{};return{t:x.t,e:x.e||0,bk:x.bk||null,pl:x.pl||null,sg:x.sg||null,ck:x.ck||null,wn:x.wn||null,rv:x.rv||'',ba:x.ba||null,fx:x.fx||0,dp:x.dp||0,opts:x.opts||null,od:x.od||null,n:m.length,fxs:(x.fxs||[]).length}})())").then(JSON.parse);
const run=async(t,max)=>{await ev("document.querySelector('#ccin').value="+JSON.stringify(t)+";ccGo();0");await sl(400);for(let i=0;i<(max||240)&&await ev("ccB()");i++)await sl(250);await sl(2600)};
await ev("tab='ai';side();0");await sl(2500);

// 1) tela nova, sem perder o que existia
ok('painel da Nexo novo e mais largo',await ev("!!document.querySelector('.chat.nx')&&document.querySelector('#sp').classList.contains('nxw')&&document.querySelector('#sp').offsetWidth>=380"));
ok('cabeçalho: nome, estado e 4 botões',await ev("document.querySelectorAll('.nx .nxh .nxib').length==4&&/Pronta/.test(document.querySelector('#nxst').textContent)"));
ok('modo Rápido e Caprichado (Caprichado é o padrão)',await ev("(()=>{const b=document.querySelectorAll('.nxmd button');return b.length==2&&b[1].classList.contains('on')&&!b[0].classList.contains('on')})()"));
ok('funções antigas continuam na tela: esforço, memória, upsell, modo manual',await ev("!!document.querySelector('#cceff')&&!!document.querySelector('.ccmm')&&!!document.querySelector('.upw')&&!!document.querySelector('.upw2')&&!!document.querySelector('#brgq')&&!!document.querySelector('#ccmic')&&!!document.querySelector('#ccclip')"));
ok('gaveta "Mais" começa fechada e abre',await ev("(()=>{const a=document.querySelector('#nxdrw').hidden;nxMore(1);const b=!document.querySelector('#nxdrw').hidden&&document.querySelector('#nxdrw').offsetHeight>200;nxMore(0);return a&&b&&document.querySelector('#nxdrw').hidden})()"));
ok('tela vazia com sugestões da página',await ev("document.querySelectorAll('#ccm .nxem .nxsg button').length>=3"));
ok('rodapé de segurança',await ev("/Nunca altero o código de compra da Cakto/.test(document.querySelector('.nxft').textContent)"));
await shot('1-vazio');

// 2) pedido pontual (Caprichado): foto antes/depois, conferência e contexto da página
await run('muda o título para Simples Um');let m=await last(),L=LOG(),l0=L[L.length-1];
ok('mudou o arquivo e a prévia',/Simples Um/.test(disk())&&(await H())=='Simples Um');
ok('pedido pontual usa o modelo leve',l0.args.includes('--model')&&l0.args[l0.args.indexOf('--model')+1]=='sonnet',l0.args.join(' '));
ok('Nexo recebe o que é a página (produto, tipo, endereço da página irmã)',/\[SOBRE ESTA PÁGINA: [^\]]*Front Robótica[^\]]*Front do produto "Robótica"[^\]]*ainda NÃO publicada[^\]]*Upsell "Upsell Um" = https:\/\/exemplo\.com\/up1\//.test(l0.inp),l0.inp.slice(0,500));
ok('antes e depois guardados em arquivo',!!(m.ba&&m.ba.a&&m.ba.d&&fs.existsSync(m.ba.a)&&fs.existsSync(m.ba.d)&&fs.statSync(m.ba.d).size>800),JSON.stringify(m.ba));
ok('conferências reais na resposta',!!m.ck&&m.ck.includes('Conferi na tela do celular')&&m.ck.includes('Código de compra da Cakto intacto')&&m.ck.includes('Suas imagens continuam na página')&&m.ck.includes('Página abre sem erro'),JSON.stringify(m.ck));
ok('cartão pronto: Publicar agora, Desfazer e Ver o que mudou',await ev("(()=>{const a=[...document.querySelectorAll('#ccm .nxac button')].map(b=>b.textContent.trim());return a.includes('Publicar agora')&&a.some(x=>/Desfazer/.test(x))&&a.includes('Ver o que mudou')&&!!document.querySelector('#ccm .nxok')&&document.querySelectorAll('#ccm .nxba img').length==2})()"));
await sl(600);await shot('2-pronto');
await ev("nxDiff(ccGet('pa').m.length-1);0");await sl(1800);ok('Ver o que mudou marca na página',(await F("document.querySelectorAll('#__slmk .m').length"))>=1&&await ev("!!document.querySelector('#mkp')"));await ev("mkClear();0");

// 3) plano e próximos passos (linhas de serviço não aparecem no texto)
await run('NXPLANO troca o título');m=await last();
ok('plano virou dados',!!m.pl&&m.pl.length==2&&m.pl[0]=='Trocar o título',JSON.stringify(m.pl));
ok('próximos passos viraram botões (o comprido demais fica fora)',!!m.sg&&m.sg.length==2&&(await ev("document.querySelectorAll('#ccm>.nxsg button').length"))==2,JSON.stringify(m.sg));
ok('texto limpo, sem PLANO nem SUGESTOES',!/PLANO:|SUGEST/.test(m.t)&&/Pronto, título novo/.test(m.t),m.t);

// 4) criar/melhorar: olha a página, modelo forte (com troca se recusar), esforço alto e revisora
await run('melhora o topo da página NXREV');m=await last();L=LOG();
let iM=L.map((x,i)=>/NXREV/.test(x.inp)&&!/^REVIS/.test(x.inp)?i:-1).filter(i=>i>=0),lf=L[iM[0]],lo=L[iM[iM.length-1]];
ok('tentou o modelo mais forte e, recusado, trocou sozinho para o próximo',iM.length==2&&lf.args[lf.args.indexOf('--model')+1]=='fable'&&lo.args[lo.args.indexOf('--model')+1]=='opus',iM.length+' '+(lf&&lf.args.join(' ').slice(-90)));
ok('esforço alto no pedido de melhorar',lo.args[lo.args.indexOf('--effort')+1]=='high');
ok('recebeu as fotos da página (celular e computador)',/\[FOTOS DA PÁGINA[^\]]*celular-1\.jpg[^\]]*computador-1\.jpg/.test(lo.inp)&&lo.args.includes('--add-dir'),lo.inp.slice(0,300));
const lr=L.find(x=>/^REVISÃO NA TELA/.test(x.inp));
ok('revisora rodou com fotos do depois e corrigiu',!!lr&&/depois-celular-\d\.jpg/.test(lr.inp)&&/REVOK/.test(disk())&&!/REVFIX/.test(disk()),lr&&lr.inp.slice(0,200));
ok('resposta diz o que a revisão ajustou e confere celular e computador',/alinhei o título/.test(m.rv)&&m.ck.includes('Conferi na tela do celular e do computador')&&/Melhorei o topo/.test(m.t),JSON.stringify([m.rv,m.ck,m.t]));
await shot('3-revisado');

// 5) conferência na tela: algo passou da largura do celular -> conserta sozinha; se não der, avisa
await run('NXLARGO coloca uma faixa');m=await last();
ok('viu a rolagem para o lado e consertou sozinha',!/id="larg"/.test(disk())&&m.fx==1&&!m.wn,JSON.stringify([m.fx,m.wn,m.t]));
await run('NXLARGO2 coloca uma faixa');m=await last();
ok('quando não consegue consertar, avisa com clareza',/id="larg"/.test(disk())&&!!m.wn&&/largura da tela/.test(m.wn[0]),JSON.stringify(m.wn));
await ev("ccUndo();0");await sl(3000);ok('desfazer tira a faixa',!/id="larg"/.test(disk()));

// 6) guarda do código de compra da Cakto
await run('NXCK1 arruma aí embaixo');m=await last();
ok('Cakto mudou sem pedir: voltou como era e manteve o resto',/offer-id="abc123"/.test(disk())&&/id="extra"/.test(disk())&&m.ck.includes('Código de compra da Cakto intacto'),JSON.stringify(m.ck));
const befCk=disk();await run('NXCK2 arruma aí embaixo');m=await last();
ok('Cakto mudou e não voltou: desfaz tudo e explica',disk()==befCk&&m.e==1&&/código de compra da Cakto/.test(m.t),m.t);
await run('NXCK2 troca a oferta do checkout');m=await last();
ok('quando VOCÊ pede para mexer na compra, deixa',/offer-id="HACK"/.test(disk())&&m.ck.includes('Código da Cakto alterado como você pediu'),JSON.stringify(m.ck));
await ev("ccUndo();0");await sl(3000);ok('desfazer devolve a oferta',/offer-id="abc123"/.test(disk()));

// 7) opções: 3 versões, a página só muda quando escolhe
const befOp=disk();await ev("nxOptTog();0");ok('botão de opções liga',await ev("document.querySelector('#nxop').classList.contains('on')"));
await run('NXOPC deixa o título mais forte',400);m=await last();
ok('3 opções com foto, e a página ainda igual',!!m.opts&&m.opts.length==3&&m.opts.every(o=>o.img&&fs.existsSync(o.img))&&disk()==befOp&&!m.bk,JSON.stringify(m.opts&&m.opts.map(o=>[o.k,o.t,!!o.img])));
ok('cartões das opções na tela',(await ev("document.querySelectorAll('#ccm .nxoc').length"))==3&&(await ev("document.querySelectorAll('#ccm .nxoc button').length"))==3);
await sl(500);await shot('4-opcoes');
await ev("nxPick(ccGet('pa').m.length-1,'B');0");await sl(4500);m=await last();
ok('escolher a opção B coloca a B na página (com desfazer)',/Versão B/.test(disk())&&(await H())=='Versão B'&&!!m.bk,await H());
ok('opção escolhida fica marcada',await ev("!!document.querySelector('#ccm .nxoc.pk')&&document.querySelectorAll('#ccm .nxoc button').length==0"));
await ev("ccUndo();0");await sl(3000);ok('desfazer a opção volta ao que era',disk()==befOp);

// 8) edições visuais x estrutura: a Nexo põe uma seção no topo e as edições à mão continuam no MESMO elemento
await ev("cur.ops.push({op:'text',path:[1],html:'Texto editado à mão',t:Date.now()},{op:'attr',path:[2],k:'src',v:'b.png',t:Date.now()});api.mops({id:cur.id,ops:cur.ops}).then(()=>loadFr(1));0");await sl(3000);
ok('edição à mão aparece na página',(await F("document.getElementById('p1').textContent"))=='Texto editado à mão'&&/b\.png$/.test(await F("document.getElementById('im').getAttribute('src')")));
await run('NXTOPO coloca uma faixa em cima');m=await last();L=LOG();lo=L[L.length-1];
ok('Nexo recebe a lista das edições visuais',/<edicoes_visuais>\n#1 texto de <p id=p1> agora é: “Texto editado à mão”\n#2 imagem trocada em <img id=im>/.test(L.filter(x=>/NXTOPO/.test(x.inp)).pop().inp),lo.inp.slice(0,700));
ok('posições realinhadas (1→2 e 2→3) e gravadas',(await ev("JSON.stringify(cur.ops.map(o=>o.path))"))=='[[2],[3]]'&&JSON.stringify(JSON.parse(fs.readFileSync(d+'/_sl_ops.json','utf8')).map(o=>o.path))=='[[2],[3]]',await ev("JSON.stringify(cur.ops.map(o=>o.path))"));
ok('na página: texto e imagem editados continuam no lugar certo, e a seção nova não foi atropelada',(await F("document.getElementById('p1').textContent"))=='Texto editado à mão'&&/b\.png$/.test(await F("document.getElementById('im').getAttribute('src')"))&&(await F("document.querySelector('#novo h2').textContent"))=='Seção nova no topo'&&(await F("document.getElementById('tt').textContent"))!='Texto editado à mão');
await ev("ccUndo();0");await sl(3500);
ok('desfazer devolve as posições antigas',(await ev("JSON.stringify(cur.ops.map(o=>o.path))"))=='[[1],[2]]'&&!/id="novo"/.test(disk())&&(await F("document.getElementById('p1').textContent"))=='Texto editado à mão',await ev("JSON.stringify(cur.ops.map(o=>o.path))"));

// 9) a Nexo muda exatamente o que uma edição à mão controlava: a edição antiga sai (e volta no desfazer)
await ev("cur.ops.unshift({op:'text',path:[0],html:'Título à mão',t:Date.now()});api.mops({id:cur.id,ops:cur.ops}).then(()=>loadFr(1));0");await sl(3000);
ok('título à mão vale por cima do arquivo',(await H())=='Título à mão');
await run('NXSOLTA troca o título');m=await last();
ok('SOLTAR: a edição antiga saiu e o título novo aparece',(await H())=='Título pela Nexo'&&m.dp==1&&(await ev("cur.ops.length"))==2&&!/SOLTAR/.test(m.t),JSON.stringify([await H(),m.dp,m.t]));
await ev("ccUndo();0");await sl(3500);
ok('desfazer devolve a edição que tinha saído',(await ev("cur.ops.length"))==3&&(await ev("cur.ops[0].html"))=='Título à mão'&&(await H())=='Título à mão',await H());
await run('NXTXT reescreve o título');m=await last();
ok('mesmo sem avisar: se a Nexo reescreveu o texto que a edição controlava, a mudança nova vale',(await H())=='Reescrito pela Nexo'&&m.dp==1&&(await ev("cur.ops.length"))==2,JSON.stringify([await H(),m.dp]));

// 10) versões: voltar a página para antes de um pedido
const hs=await ev("api.ccHist({id:'pa'})");
ok('lista de versões com o pedido e a hora',Array.isArray(hs)&&hs.length>=3&&hs.every(x=>x.bk&&x.time>0)&&hs.some(x=>/NXPLANO/.test(x.prompt)),JSON.stringify(hs.map(x=>x.prompt)).slice(0,300));
const hp=hs.find(x=>/NXPLANO/.test(x.prompt));await ev("nxBack('"+hp.bk+"');0");await sl(4500);
ok('voltar versão: a página fica como estava antes daquele pedido',/Simples Um/.test(disk())&&!/Com plano/.test(disk())&&(await ev("!!cur.cdirty")),disk().slice(380,520));
await ev("nxHist();0");await sl(700);ok('janela de versões abre',/Versões da página/.test(await ev("document.body.innerText")));await shot('5-versoes');await ev("[...document.querySelectorAll('.ov')].forEach(x=>x.remove());0");

// 11) fila: escrever o próximo pedido enquanto ela trabalha
await ev("cur.ops=[];api.mops({id:cur.id,ops:[]});0");await sl(400);
await ev("document.querySelector('#ccin').value='troca o texto DEMORA2';ccGo();0");await sl(1200);
ok('trabalhando: estado e botão Parar',await ev("ccB()")&&await ev("/Trabalhando/.test(document.querySelector('#nxst').textContent)&&document.querySelector('#ccgo').textContent=='Parar'"));
await shot('6-trabalhando');
ok('barra de escrever em uma linha só também enquanto trabalha',await ev("(()=>{const b=document.querySelector('.nxbar');const t=[...b.children].filter(x=>x.offsetParent).map(x=>x.offsetTop+x.offsetHeight/2);return Math.max(...t)-Math.min(...t)<8})()"));
ok('cartão de passos aparece enquanto trabalha',await ev("!!document.querySelector('#nxlv .nxs')"),await ev("JSON.stringify([ccRn.pa&&ccRn.pa.live,(document.querySelector('#nxlv')||{}).outerHTML])"));
await ev("document.querySelector('#ccin').value='muda o título para Fila Dois';ccGo();0");await sl(500);
ok('segundo pedido entra na fila (não cancela o primeiro)',await ev("ccB()")&&await ev("ccGet('pa').m.some(x=>x.q)&&/Na fila/.test(document.querySelector('#ccm').innerText)"));
for(let i=0;i<120;i++){await sl(300);if(/Fila Dois/.test(disk())&&!(await ev("ccB()")))break}await sl(2500);
ok('ao terminar, o pedido da fila roda sozinho',/Fila Dois/.test(disk())&&(await H())=='Fila Dois'&&!(await ev("ccGet('pa').m.some(x=>x.q)")),await H());

// 12) modo Rápido: direto, sem fotos nem conferência extra
await ev("nxMode(1);0");const nL=LOG().length;await run('muda o título para Ligeiro');m=await last();L=LOG();lo=L[L.length-1];
ok('Rápido: muda, sem antes/depois e com aviso de resposta curta',/Ligeiro/.test(disk())&&!m.ba&&!m.ck&&/Modo raio/.test(lo.inp)&&!/FOTOS DA PÁGINA/.test(lo.inp),JSON.stringify([m.ba,m.ck]));
ok('Rápido: uma volta só, modelo leve e sem o aviso errado de velocidade',L.length-nL==1&&lo.args[lo.args.indexOf('--model')+1]=='sonnet'&&!/Nenhum tempo ou velocidade/.test(await ev("document.querySelector('#ccm').innerText")),(L.length-nL)+' '+lo.args.join(' ').slice(-80));
ok('Rápido continua com Desfazer',await ev("[...document.querySelectorAll('#ccm .nxac button')].some(b=>/Desfazer/.test(b.textContent))"));
await ev("nxMode(0);0");

// 13) conversa: analisar a página no celular usa as fotos e não altera nada
const befChat=disk();await run('Analise esta página no celular e mostre onde ajustar, ERROS DA PAGINA');m=await last();L=LOG();lo=L[L.length-1];
ok('conversa com fotos, só leitura',/--tools Read,Glob,Grep/.test(lo.args.join(' '))&&/FOTOS DA PÁGINA/.test(lo.inp)&&disk()==befChat&&m.fxs==2,lo.inp.slice(0,200));
ok('botão Mostrar onde ajustar continua',/Mostrar onde ajustar \(2\)/.test(await ev("(document.querySelector('#ccm .ccrb')||{}).innerText||''")));

// 13b) fotos de uma página de vendas longa de verdade (barra fixa, carrossel, aparecer ao rolar)
{const t0=Date.now(),r=await global.__slShots('pc',{maxM:8,maxP:2});
ok('página longa: uma foto por tela no celular e 2 no computador, em poucos segundos',!!r&&r.m.length>=5&&r.p.length==2&&Date.now()-t0<15000&&r.m.every((x,i)=>!i||x.y>r.m[i-1].y),r&&(r.m.length+' '+r.p.length+' '+(Date.now()-t0)));
ok('página longa: medidas certas e nenhum alarme falso',!!r.info&&r.info.w==390&&r.info.h>3500&&r.info.ox==0&&r.info.bi.length==0&&r.info.ds.length==0,JSON.stringify(r.info));
ok('página longa: o que aparece ao rolar já está visível nas fotos (foto do meio não é tela em branco)',r.m[2].img.toJPEG(70).length>12000,String(r.m[2].img.toJPEG(70).length))}

// 14) acabamento: nada estoura, conversa nova, sem erro no console
ok('nada estoura para o lado no painel',await ev("(()=>{const c=document.querySelector('.chat.nx'),m=document.querySelector('#ccm'),b=document.querySelector('.nxbar');return c.scrollWidth<=c.clientWidth&&m.scrollWidth<=m.clientWidth&&b.scrollWidth<=b.clientWidth+1})()"));
ok('barra de escrever em uma linha só no tamanho normal',await ev("(()=>{const b=document.querySelector('.nxbar');const t=[...b.children].filter(x=>x.offsetParent).map(x=>x.offsetTop+x.offsetHeight/2);return Math.max(...t)-Math.min(...t)<8})()"));
ok('nome e estado inteiros no cabeçalho',await ev("(()=>{const s=document.querySelector('#nxst');return s.scrollWidth<=s.clientWidth+1})()"));
await ev("cfg.sty=1;stApply();0");await sl(900);await shot('8-visual2');ok('Visual 2: o painel da Nexo fica com as mesmas cores',await ev("getComputedStyle(document.querySelector('#sp')).backgroundColor")=='rgb(22, 26, 49)'&&await ev("getComputedStyle(document.querySelector('#ccm .mg.a')).backgroundColor")=='rgb(27, 32, 64)',await ev("getComputedStyle(document.querySelector('#sp')).backgroundColor+' '+getComputedStyle(document.querySelector('#ccm .mg.a')).backgroundColor"));await ev("cfg.sty=0;stApply();0");await sl(400);
await ev("nxNew();0");await sl(300);ok('conversa nova limpa só a conversa',await ev("ccGet('pa').m.length==0&&ccGet('pa').sid==''")&&/Ligeiro|Fila Dois/.test(disk()));
{const m0=await ev("JSON.stringify((JSON.parse(localStorage.getItem('sl_cc_pa')||'{}').m||[]).length)");await ev("(()=>{const f=document.querySelector('#ccm');f.innerHTML='<div class=\"mg u\">Deixa o botão de comprar maior no celular e muda o título para “+500 Slides de Robótica prontos para usar”.</div>'+nxLiveH({tier:'full',st:{look:'ok',do:'on'},th:[],pl:['Trocar o título do topo','Botão verde: de 44 para 58 px de altura, só no celular','Checkout da Cakto e suas imagens: não mexo'],tool:'Editando index.html…',t:''})})()");await sl(500);await shot('7-passos')}
ok('sem erro no console',errs.length==0,errs.slice(0,3).join(' | '));
}catch(e){console.log('FAIL erro no teste '+(e&&e.stack||e))}app.exit(0)});
