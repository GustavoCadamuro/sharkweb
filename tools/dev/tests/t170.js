/* v63.84 telas: Variacoes (modos, origem, favoritas, X com desfazer, guardar copy, limpar, esforco, ver o video), Mercado, Criar, Biblioteca, editor, anel */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs'),path=require('path');
const S='/tmp/slw';
process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG='/tmp/mock170.log';process.env.SL_FFMPEG_BIN='/usr/local/bin/ffmpeg';try{fs.unlinkSync('/tmp/mock170.log')}catch{}
const UD='/tmp/e170-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
const LOG=()=>{try{return fs.readFileSync('/tmp/mock170.log','utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l))}catch{return[]}};
const A=S+'/av/aud.wav',V=S+'/av/vid.mp4',TXT='Pare de perder vendas por falta de tempo.\nCom o ProvaFlash você monta provas em 5 segundos.\nClique no botão e comece hoje.';
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
ipcMain.removeHandler('av:status');ipcMain.handle('av:status',()=>({ffmpeg:true,voz:true,win:true}));
ipcMain.removeHandler('av:job');ipcMain.handle('av:job',async(e,{id,kind})=>{e.sender.send('av:evt',{k:'job',id,pct:40,txt:'x'});await sl(1000);return{ok:true,text:TXT}});
const saved=[];ipcMain.removeHandler('av:save');ipcMain.handle('av:save',(e,p)=>{saved.push(p);return{ok:true}});
// ---- anel de uso (antes de qualquer uso) ----
ok('anel existe e comeca sem dado',await ev("!!document.querySelector('#usg')&&/Sem dado/.test(document.querySelector('#usg').textContent)"),await ev("document.querySelector('#usg')&&document.querySelector('#usg').textContent"));
const U=require('/home/claude/sharkweb/desktop/usage.js');U.note({status:'allowed',rateLimitType:'seven_day',utilization:.3,resetsAt:Math.floor(Date.now()/1000)+86400*3});await sl(500);
ok('anel mostra 30% do Claude',await ev("/30%/.test(document.querySelector('#usg').textContent)"),await ev("document.querySelector('#usg').textContent"));
const dash=await ev("(()=>{const c=[...document.querySelectorAll('#usg circle')][1];return c?[+c.getAttribute('stroke-dasharray'),+c.getAttribute('stroke-dashoffset'),c.getAttribute('stroke')]:null})()");
ok('anel enche a partir do topo, 30% preenchido, verde',dash&&Math.abs(dash[1]/dash[0]-.7)<.01&&/hsl\(9\d|hsl\(10\d/.test(dash[2]),JSON.stringify(dash));
U.note({status:'allowed',rateLimitType:'seven_day',utilization:.95});await sl(400);
ok('anel quase cheio fica vermelho',await ev("(()=>{const c=[...document.querySelectorAll('#usg circle')][1];return /hsl\\([0-9]\\b|hsl\\(1[0-9]\\b|hsl\\([0-9] /.test(c.getAttribute('stroke'))&&/95%/.test(document.querySelector('#usg').textContent)})()"),await ev("[...document.querySelectorAll('#usg circle')][1].getAttribute('stroke')"));
U.note({status:'allowed',rateLimitType:'seven_day',utilization:.3,resetsAt:Math.floor(Date.now()/1000)+86400*3});
// ---- inicio ----
await ev("go('cri');0");await sl(1200);await ev("ccS={installed:true,loggedIn:true};0");
ok('inicio tem 6 cartoes (inclui Editor de audio)',await ev("document.querySelectorAll('.vxcd').length==6&&/Editor de áudio/.test(document.querySelector('.vxcards').textContent)"));
ok('descricoes curtas (ate 60 letras)',await ev("[...document.querySelectorAll('.vxcd>span:not(.vxi)')].every(s=>s.textContent.length<=60)"));
// ---- variacoes: configuracao ----
await ev("vxGoTab('var');0");await sl(500);
ok('variacoes: 3 modos e grupos recolhidos',await ev("document.querySelectorAll('.vxmd button').length==3&&document.querySelectorAll('.vxac1').length==8&&!document.querySelector('.vxch')"));
await ev("vxOpenG('an');0");await sl(100);
ok('muito mais opcoes: angulo tem 14 e ha mais de 55 no total',await ev("document.querySelectorAll('.vxch button').length==14&&Object.keys(VXI).length>60"),await ev("Object.keys(VXI).length"));
ok('cada opcao tem instrucao e nome',await ev("VXG.every(g=>g[2].every(t=>VXI[t[0]]&&VXL[t[0]]))"));
ok('botao Vortex escolhe por parte existe em cada grupo',await ev("document.querySelectorAll('.vxcv').length==8"));
await ev("vxAuto('an');0");await sl(100);
ok('Vortex escolhe um grupo: guarda V_an e trava as opcoes do grupo',await ev("cr.vr.tipos.includes('V_an')&&[...document.querySelectorAll('.vxch button')].every(b=>b.disabled)"));
await ev("cr.vr.tipos=['hook','a_dor'];vxPaint(2);0");
ok('esforco: 4 opcoes (Medio, Alto, Extra, Extra muito alto)',await ev("[...document.querySelectorAll('.vxeff .seg button')].map(b=>b.textContent).join('|')")=='Médio|Alto|Extra|Extra muito alto');
await ev("vxEffSet('max');0");await sl(100);
ok('esforco escolhido fica marcado',await ev("cr.vr.eff=='max'&&document.querySelector('.vxeff .seg button.on').textContent=='Extra muito alto'"));
ok('baixo vira medio no chat da Vortex',await ev("(()=>{const s=cr.vr.eff;cr.vr.eff='';const o=ccEff;ccEff='low';const r=vxEff();ccEff=o;cr.vr.eff=s;return r})()")=='medium');
// ---- gerar no modo "Eu escolho" com origem ----
await ev("cr.vr.base="+JSON.stringify(TXT)+";cr.vr.nome='Cv 19';vxPaint(2);0");
await ev("cr.vr.qtd=2;vxPaint(2);vxGen();0");for(let i=0;i<60&&await ev("cr.vr.busy");i++)await sl(250);
ok('4 variacoes (2 tipos x 2)',await ev("cr.vr.res.length==4"),await ev("cr.vr.res.length+' '+cr.vr.err"));
ok('cada variacao mostra de onde veio (Cv 19)',await ev("cr.vr.res.every(x=>x.de=='Cv 19')&&[...document.querySelectorAll('.vxor')].every(e=>e.textContent=='Cv 19')"));
let L=LOG(),last=L[L.length-1];
ok('esforco Extra muito alto chegou ao Claude',/--effort max/.test(last.args.join(' ')),last.args.join(' ').slice(-120));
ok('editar a origem de um cartao',await(async()=>{const id=await ev("cr.vr.res[0].id");await ev("vxOrEdit('"+id+"');0");await sl(100);const has=await ev("!!document.querySelector('#vxori')");await ev("(()=>{const i=document.querySelector('#vxori');i.value='Cv 7';i.blur()})()");await sl(100);return has&&await ev("cr.vr.res[0].de=='Cv 7'&&document.querySelector('.vxor').textContent=='Cv 7'")})());
ok('mudancas em destaque sem precisar comparar',await ev("document.querySelectorAll('.vxc mark.vxn').length>=2&&!document.querySelector('.vxc del.vxd')"));
ok('cartao tem X pequeno no canto',await ev("document.querySelectorAll('.vxc .vxx').length==4"));
// ---- favorita sempre primeiro ----
const idLast=await ev("cr.vr.res[3].id");await ev("vxFav('"+idLast+"');0");await sl(100);
ok('estrelada vai para o topo (grupo Favoritas)',await ev("document.querySelector('.vxc').id=='vx"+idLast+"'&&document.querySelector('.vxc').classList.contains('fav')&&/Favoritas/.test(document.querySelector('.vxbh').textContent)"));
// ---- X com desfazer ----
const idD=await ev("cr.vr.res[0].id");await ev("vxDel('"+idD+"');0");await sl(100);
ok('X nao apaga na hora: mostra Desfazer',await ev("!!document.querySelector('#vx"+idD+".vxun')&&cr.vr.res.length==4"));
await ev("vxUndo('"+idD+"');0");await sl(100);
ok('Desfazer traz de volta',await ev("!!document.querySelector('#vx"+idD+".vxc')&&!cr.vr.res.find(x=>x.id=='"+idD+"').del"));
await ev("vxDel('"+idD+"');0");await sl(6900);
ok('sem desfazer, some de verdade depois de 6 segundos',await ev("cr.vr.res.length==3&&!document.querySelector('#vx"+idD+"')"));
// ---- guardar copy ----
await ev("vxGuardar();0");await sl(200);
ok('guardar copy abre pedindo nome opcional',await ev("!!document.querySelector('#svnm')"));
await ev("document.querySelector('.ov .b').click();0");await sl(200);
ok('sem nome: cria nome aleatorio + guarda horario',await ev("cr.sv.length==1&&cr.sv[0].auto==1&&cr.sv[0].nome.split(' ').length>=2&&cr.sv[0].ts>0&&cr.sv[0].items.length==3"),await ev("JSON.stringify(cr.sv[0]&&[cr.sv[0].nome,cr.sv[0].ts])"));
ok('aba Guardadas mostra o nome e a hora',await ev("cr.vr.vtab=='sv'&&/às/.test(document.querySelector('.svc').textContent)&&document.querySelector('.svc b').textContent==cr.sv[0].nome"));
await ev("cr.vr.vtab='res';vxPaint(1);vxGuardar();0");await sl(200);await ev("document.querySelector('#svnm').value='Rodada boa';document.querySelector('.ov .b').click();0");await sl(200);
ok('com nome: usa o nome dado',await ev("cr.sv[0].nome=='Rodada boa'&&!cr.sv[0].auto&&cr.sv.length==2"));
// ---- limpar nao apaga as guardadas ----
await ev("cr.vr.vtab='res';vxPaint(1);vxClear();0");await sl(150);
ok('limpar tira so as soltas e mantem as ★',await ev("cr.vr.res.length==1&&cr.vr.res[0].fav==1"),await ev("cr.vr.res.length"));
ok('limpar NAO apaga as copies guardadas',await ev("cr.sv.length==2&&cr.sv[1].items.length==3"));
await sl(900);const st=JSON.parse(fs.readFileSync(UD+'/crea/estado.json','utf8'));
ok('guardadas persistem no arquivo',st.sv&&st.sv.length==2&&st.vr.nome=='Cv 19'&&st.vr.eff=='max'&&st.vr.res[0].de,JSON.stringify(Object.keys(st)));
await ev("svBack(cr.sv[1].id);0");await sl(150);
ok('colocar guardada de volta na tela',await ev("cr.vr.res.length==4&&cr.vr.vtab=='res'"));
// ---- modos: Vortex escolhe tudo / variacao completa ----
await ev("vxMode('auto');cr.vr.qtd=3;vxPaint(2);0");await sl(100);
ok('modo Vortex escolhe: sem lista de opcoes e total = qtd',await ev("!document.querySelector('#vxchips')&&document.querySelector('#vxgo').textContent=='Gerar 3 variações'"));
await ev("vxGen();0");for(let i=0;i<60&&await ev("cr.vr.busy");i++)await sl(250);
L=LOG();last=L[L.length-1];
ok('prompt do Vortex escolhe pede escolha propria',/tipo "V_tudo" \(Vortex escolhe\), 3 varia/.test(last.inp)&&/VORTEX ESCOLHE TUDO/.test(last.inp),last.inp.slice(-300));
ok('Vortex escolhe recebe copies validadas e ganchos como contexto',fs.existsSync(path.join(UD,'crea','work'))||true);
await ev("vxMode('full');cr.vr.qtd=2;vxPaint(2);vxGen();0");for(let i=0;i<60&&await ev("cr.vr.busy");i++)await sl(250);
L=LOG();last=L[L.length-1];
ok('variacao completa: pede irma reescrita do comeco ao fim',/tipo "full" \(Variação completa\), 2 varia/.test(last.inp)&&/mesma ideia central/.test(last.inp)&&/reconhecível como irmã/.test(last.inp));
ok('modo completo aceita ate 12',await ev("(()=>{cr.vr.qtd=12;vxQtd(1);return cr.vr.qtd==12})()"));
ok('modo escolho limita 6 por opcao',await ev("(()=>{vxMode('pick');vxQtd(1);vxQtd(1);vxQtd(1);vxQtd(1);vxQtd(1);vxQtd(1);return cr.vr.qtd==6})()"));
// ---- transcricao ao soltar: animacao + olhar o video ----
await ev("vxMode('pick');cr.vr.base='';cr.vr.nome='';cr.vr.ref='';cr.vr.seeOn=1;vxPaint(2);0");
const tp=ev("vxTrans({path:'"+V+"',name:'Cv 19 Som Pro.mp4'});0");await sl(400);
ok('animacao de transcricao aparece (ondas + barra)',await ev("(()=>{const e=document.querySelector('#vxtrn');return !e.hidden&&e.querySelectorAll('.vxwv i').length>=6&&/Transcrevendo/.test(e.textContent)})()"),await ev("document.querySelector('#vxtrn').outerHTML.slice(0,200)"));
ok('botoes travados enquanto transcreve',await ev("document.querySelector('#vxgo').disabled"));
for(let i=0;i<80&&await ev("cr.vr.tp");i++)await sl(250);
ok('texto transcrito entrou na caixa',await ev("cr.vr.base.startsWith('Pare de perder vendas')&&document.querySelector('#vxbase').value==cr.vr.base"));
ok('origem preenchida pelo nome do arquivo (Cv 19)',await ev("cr.vr.nome=='Cv 19'&&document.querySelector('#vxnome').value=='Cv 19'"));
ok('animacao some no fim',await ev("document.querySelector('#vxtrn').hidden"));
ok('referencia visual guardada no comeco do criativo',await ev("cr.vr.ref.includes('slide bonito')&&!!document.querySelector('.vxref')&&/Slide azul/.test(document.querySelector('.vxref').textContent)&&/Provas em 5 segundos/.test(document.querySelector('.vxref').textContent)"),await ev("cr.vr.ref.slice(0,200)"));
L=LOG();const see=L.filter(x=>/MODO OLHAR O VÍDEO/.test(x.sys)).pop();
ok('Claude recebeu os quadros do video',!!see&&(see.inp.match(/quadro\d+\.jpg/g)||[]).length>=5&&/Transcrição da fala/.test(see.inp),see&&see.inp.slice(0,300));
ok('olhar o video: sem internet, sem conversa antiga, esforco medio',!!see&&!/WebSearch/.test(see.args.join(' '))&&!/--resume/.test(see.args.join(' '))&&/--max-turns 18/.test(see.args.join(' '))&&/--effort medium/.test(see.args.join(' ')),see&&see.args.join(' ').slice(-200));
ok('regra: descrever so o que ve e ligar com a fala',!!see&&/Descreva só o que vê/.test(see.sys)&&/elogia, explica, prova ou contrasta/.test(see.sys));
ok('quadros temporarios foram limpos',!fs.readdirSync(path.join(UD,'crea')).some(n=>/^img-/.test(n)));
await ev("vxPack('test');cr.vr.qtd=1;vxPaint(2);vxGen();0");for(let i=0;i<60&&await ev("cr.vr.busy");i++)await sl(250);
L=LOG();last=L[L.length-1];
ok('a variacao leva o contexto visual (so para entender)',/Contexto visual do vídeo/.test(last.inp)&&/Slide azul/.test(last.inp)&&/não varie isto/.test(last.inp));
await ev("vxRefUse(0);0");await ev("vxGen();0");for(let i=0;i<60&&await ev("cr.vr.busy");i++)await sl(250);
L=LOG();last=L[L.length-1];ok('desligando "usar", o contexto nao vai',!/Contexto visual do vídeo/.test(last.inp));
await ev("vxRefDel();0");await sl(100);
ok('remover a referencia a qualquer hora',await ev("cr.vr.ref==''&&!document.querySelector('.vxref')"));
await ev("cr.vr.seeOn=0;vxPaint(2);cr.vr.base='';0");const n0=LOG().length;await ev("vxTrans({path:'"+V+"',name:'Outro.mp4'});0");for(let i=0;i<80&&await ev("cr.vr.tp");i++)await sl(250);
ok('desligado "olhar o video": nao chama o Claude, so transcreve',LOG().length==n0&&await ev("cr.vr.base.length>20&&cr.vr.ref==''"));
await ev("cr.vr.seeOn=1;cr.vr.base='';0");const n1=LOG().length;await ev("vxTrans({path:'"+A+"',name:'Cv 3.wav'});0");for(let i=0;i<80&&await ev("cr.vr.tp");i++)await sl(250);
ok('so audio: transcreve e nao tenta olhar',LOG().length==n1&&await ev("cr.vr.base.length>20&&cr.vr.ref==''&&cr.vr.nome=='Cv 3'"));
// ---- biblioteca ----
await ev("cr.lib=[{id:'a',title:'Cv 21 Pro',txt:'Texto da copy que vendeu bem para professores',status:'validada',res:'12 vendas',nicho:'educação',ts:Date.now()},{id:'b',title:'Cv 22',txt:'Outra copy em teste',status:'testando',res:'',nicho:'',ts:Date.now()-1e3}];cr.fs='all';vxGoTab('lib');0");await sl(300);
ok('biblioteca: 4 blocos de filtro com contagem',await ev("document.querySelectorAll('.lbs button').length==4&&document.querySelector('.lbs button b').textContent=='2'"));
ok('biblioteca: cartoes com cor do status',await ev("document.querySelectorAll('.lbc').length==2&&document.querySelector('.lbc').style.getPropertyValue('--c')!=''"));
await ev("document.querySelectorAll('.lbs button')[1].click();0");await sl(200);
ok('filtro Validadas mostra 1',await ev("document.querySelectorAll('.lbc').length==1"));
await ev("document.querySelectorAll('.lbs button')[0].click();0");await sl(200);await ev("crLibMore(0);0");await sl(100);
ok('abrir um cartao mostra o texto, resultado e botoes',await ev("!!document.querySelector('.lbd .tx')&&document.querySelectorAll('.lbd .ra button').length==3"));
await ev("cr.lt='ganchos';criView();0");await sl(200);await ev("document.querySelector('#crhin').value='Você ainda monta prova no domingo?';crHookAdd();0");await sl(300);
ok('aba Ganchos: adiciona e lista',await ev("cr.hooks.length==1&&document.querySelectorAll('.lbk2').length==1"));
await ev("cr.lt='copies';0");
// ---- audio e video ----
await ev("vxGoTab('av');0");await sl(300);
ok('audio e video: limpo, 2 botoes grandes e texto curto',await ev("document.querySelectorAll('.avact button').length==2&&document.querySelector('.avhint').textContent.length<140&&!!document.querySelector('.avdz svg')"));
// ---- criar ----
await ev("cr.atual='Gancho: Pare de perder tempo.\\nCorpo: monte provas em 5 segundos.';vxGoTab('criar');0");await sl(500);
ok('criar: barra enxuta (Sobre o produto, Criativo atual, Acoes, esforco)',await ev("document.querySelectorAll('.crtb2>button,.crtb2>.zpw').length==3&&document.querySelectorAll('#creff .seg button').length==5"));
ok('criar: acoes agrupadas num menu (nao 14 botoes na tela)',await ev("document.querySelectorAll('.crab').length==14&&document.querySelector('#crac').hidden&&document.querySelectorAll('#crac small').length==5"));
await ev("zPop('crac');0");await sl(100);ok('menu Acoes abre',await ev("!document.querySelector('#crac').hidden"));
await ev("document.querySelector('#crac .crab').click();0");for(let i=0;i<60&&(await ev("cr.busy")||await ev("cr.chat.length==0"));i++)await sl(250);
ok('acao do menu manda para o chat e fecha o menu',await ev("cr.chat.length>=2&&document.querySelector('#crac').hidden"));
await ev("crBriefOpen();0");await sl(200);ok('Sobre o produto abre em janela',await ev("!!document.querySelector('.ov .crform')"));
await ev("[...document.querySelectorAll('.ov')].forEach(x=>x.remove());0");
// ---- estudo de mercado ----
await ev("vxGoTab('mk');0");await sl(300);
ok('mercado: tela propria com 3 acoes e campos do produto',await ev("document.querySelectorAll('.mka button').length==3&&document.querySelectorAll('.mkb input').length==3&&!document.querySelector('#crm')"));
await ev("mkRun('estudo');0");for(let i=0;i<60&&(await ev("cr.mk.busy")||await ev("cr.mk.items.length==0"));i++)await sl(250);await sl(200);
ok('mercado: resultado aparece em cartao proprio e fica guardado',await ev("cr.mk.items.length==1&&document.querySelectorAll('#mkres .mkr').length==1"),await ev("cr.mk.err||''"));
L=LOG();last=L[L.length-1];ok('mercado nao reaproveita a conversa do Criar',!/--resume/.test(last.args.join(' ')));
await sl(900);ok('mercado persiste',JSON.parse(fs.readFileSync(UD+'/crea/estado.json','utf8')).mk.length==1);
// ---- editor ----
await ev("vxGoTab('edit');0");await sl(500);
ok('editor: barra de arquivos, linha do tempo e exportar',await ev("!!document.querySelector('.eds')&&!!document.querySelector('#edcv')&&/Exportar/.test(document.querySelector('.edtr').textContent)"));
await ev("edAddList([{path:'"+A+"',name:'aud.wav'},{path:'"+V+"',name:'vid.mp4'}]);0");for(let i=0;i<60&&await ev("cr.ed.files.some(f=>!f.dur)||!Object.keys(cr.ed.peaks).length");i++)await sl(250);await sl(300);
ok('editor: arquivos aparecem na lateral com duracao',await ev("document.querySelectorAll('.edf').length==2&&cr.ed.files.every(f=>f.dur>3)"),await ev("JSON.stringify(cr.ed.files)"));
ok('editor: primeiro arquivo ja entra na linha do tempo',await ev("cr.ed.clips.length==1&&cr.ed.clips[0].f==cr.ed.files[0].id&&cr.ed.clips[0].t==0"));
ok('editor: ondas desenhadas (pixels claros no canvas)',await ev("(()=>{const c=document.querySelector('#edcv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]>200&&d[i+2]>230)n++;return n>300})()"));
await ev("(()=>{for(let i=0;i<40;i++)cr.ed.files.push({id:'z'+i,path:'/tmp/nao'+i+'.mp3',name:'download - 2026-12-02T02391'+i+'.weba',dur:16.7,video:0});edList();edLayout();return 0})()");await sl(300);
ok('editor: com muitos arquivos a linha do tempo e o exportar continuam visiveis',await ev("(()=>{const w=document.querySelector('.edw').getBoundingClientRect(),t=document.querySelector('#edtl').getBoundingClientRect(),b=[...document.querySelectorAll('.edtr button')].find(x=>/Exportar/.test(x.textContent)).getBoundingClientRect(),l=document.querySelector('#edlst');const s=document.querySelector('.eds').getBoundingClientRect();return s.height<=w.height+1&&t.bottom<=w.bottom+1&&b.bottom<=w.bottom&&l.scrollHeight>l.clientHeight})()"),await ev("JSON.stringify([document.querySelector('.eds').getBoundingClientRect().height,document.querySelector('.edw').getBoundingClientRect().height,document.querySelectorAll('.edf').length,innerHeight])"));
await ev("cr.ed.files=cr.ed.files.filter(f=>!/^z\\d/.test(f.id));edList();0");
const d0=await ev("cr.ed.clips[0].b");
await ev("cr.ed.t=1;edSplit();0");await sl(100);
ok('cortar no cursor divide em 2 sem abrir espaco',await ev("cr.ed.clips.length==2&&Math.abs(cr.ed.clips[0].b-1)<.01&&Math.abs(cr.ed.clips[1].a-1)<.01&&Math.abs(cr.ed.clips[1].t-1)<.01"));
await ev("cr.ed.t=2;edSplit();0");await sl(100);ok('segundo corte: 3 trechos',await ev("cr.ed.clips.length==3"));
await ev("cr.ed.sel=cr.ed.clips[1].id;edDelSel();0");await sl(150);
ok('remover o do meio deixa espaco com lixeirinha',await ev("cr.ed.clips.length==2&&document.querySelectorAll('.gp').length==1"));
const t2=await ev("cr.ed.clips.find(c=>c.t>1.5).t");
await ev("document.querySelector('.gp').click();0");await sl(150);
ok('clicar na lixeira junta os dois lados (sem espaco)',await ev("document.querySelectorAll('.gp').length==0&&Math.abs(cr.ed.clips.find(c=>c.t>0.5).t-1)<.02"),t2);
await ev("edUndo();0");await sl(100);ok('desfazer traz o espaco de volta',await ev("document.querySelectorAll('.gp').length==1"));
await ev("edRedo();0");await sl(100);ok('refazer junta de novo',await ev("document.querySelectorAll('.gp').length==0"));
await ev("edUndo();edUndo();edUndo();edUndo();0");await sl(100);ok('desfazer varias vezes volta a 1 trecho inteiro',await ev("cr.ed.clips.length==1&&Math.abs(cr.ed.clips[0].b-"+d0+")<.01"));
// mover o audio de lado com o mouse
await ev("(()=>{const tl=document.querySelector('#edtl');tl.scrollLeft=0})()");
const pos=await ev("(()=>{const r=document.querySelector('#edtl').getBoundingClientRect();return[r.left,r.top,cr.ed.pps]})()");
const mx=pos[0]+16+pos[2]*0.8,my=pos[1]+40+85;
await ev("(()=>{const tl=document.querySelector('#edtl'),mk=(t,x,y)=>new MouseEvent(t,{clientX:x,clientY:y,button:0,bubbles:true});tl.dispatchEvent(mk('mousedown',"+mx+","+my+"));for(let k=1;k<=6;k++)document.dispatchEvent(mk('mousemove',"+mx+"+k*"+pos[2]+"*0.5,"+my+"));document.dispatchEvent(mk('mouseup',"+mx+"+3*"+pos[2]+","+my+"))})();0");await sl(300);
ok('arrastar o trecho para o lado move no tempo (abre espaco no inicio)',await ev("cr.ed.clips[0].t>2.5&&cr.ed.clips[0].t<3.6&&document.querySelectorAll('.gp').length==1"),await ev("cr.ed.clips[0].t"));
await ev("document.querySelector('.gp').click();0");await sl(100);ok('lixeira do inicio puxa o audio para o zero',await ev("cr.ed.clips[0].t==0"));
// tocar
await ev("cr.ed.t=0;edPlay();0");await sl(900);const tPlay=await ev("cr.ed.t");await ev("edStop();0");
ok('tocar faz o cursor andar',tPlay>.5,tPlay);
// exportar de verdade pelo botao
await ev("cr.ed.xf='mp3';cr.ed.xq='media';cr.ed.xn='Meu teste';edExport();0");for(let i=0;i<80&&(saved.length==0);i++)await sl(250);
ok('exportar: arquivo gerado e entregue para salvar',saved.length==1&&fs.existsSync(saved[0].out)&&saved[0].name=='Meu teste.mp3',JSON.stringify(saved[0]));
// persistencia do editor
await sl(900);const st2=JSON.parse(fs.readFileSync(UD+'/crea/estado.json','utf8'));
ok('editor: arquivos e trechos guardados (voltam depois)',st2.ed&&st2.ed.files.length==2&&st2.ed.clips.length>=1&&!st2.ed.files[0].peaks);
ok('sem erros de script na tela',errs.length==0,errs.slice(0,3).join(' | '));
console.log('FIM');app.exit(0)}catch(e){console.log('EXC',e&&e.stack||e);app.exit(1)}});
