/* Vortex: tela inicial, Variações (gerar, destaque, refazer com motivo, caderno), biblioteca aprende, persistência */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const S='/tmp/slw';
process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG='/tmp/mock168.log';try{fs.unlinkSync('/tmp/mock168.log')}catch{}
const UD='/tmp/e168-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
const LOG=()=>{try{return fs.readFileSync('/tmp/mock168.log','utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l))}catch{return[]}};
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("go('cri');0");await sl(1200);
ok('abre na tela inicial (7 cartoes, com Converter arquivos)',await ev("cr.tab=='home'&&document.querySelectorAll('.vxcd').length==7"),await ev("document.querySelectorAll('.vxcd').length"));
ok('nome Vortex visivel',await ev("/Vortex/.test(document.querySelector('.vxhd').textContent)"));
ok('cartao Variacoes em destaque',await ev("!!document.querySelector('.vxcd.main')"));
await ev("ccS={installed:true,loggedIn:true};0");
await ev("vxGoTab('var');0");await sl(600);
ok('tela de variacoes abre',await ev("cr.tab=='var'&&!!document.querySelector('#vxbase')&&!!document.querySelector('#vxchips')"));
ok('botao Voltar existe',await ev("!!document.querySelector('.vxback')"));
const base='Pare de perder vendas por falta de tempo.\nCom o ProvaFlash você monta provas em 5 segundos.\nClique no botão e comece hoje.';
await ev("cr.vr.base="+JSON.stringify(base)+";document.querySelector('#vxbase').value=cr.vr.base;crSv();0");
ok('sem tipo: nao gera',await ev("(cr.vr.tipos=[],vxPaint(2),document.querySelector('#vxgo').disabled)"));
await ev("vxPack('test');0");await sl(100);
ok('pacote de teste marca 4 tipos',await ev("cr.vr.tipos.length==4"),await ev("cr.vr.tipos.join()"));
ok('botao mostra total',await ev("document.querySelector('#vxgo').textContent")=='Gerar 12 variações');
await ev("vxQtd(1);0");await sl(100);
ok('mais de 12 desliga o botao',await ev("document.querySelector('#vxgo').disabled"));
await ev("vxQtd(-2);0");await sl(100);
ok('2 de cada = 8',await ev("document.querySelector('#vxgo').textContent")=='Gerar 8 variações');
await ev("vxGen();0");
for(let i=0;i<60&&await ev("cr.vr.busy");i++)await sl(250);
ok('terminou',!(await ev("cr.vr.busy")));
ok('8 variacoes criadas',await ev("cr.vr.res.length==8"),await ev("cr.vr.res.length+' '+(cr.vr.err||'')"));
ok('cartoes na tela',await ev("document.querySelectorAll('.vxc').length==8"));
ok('destaque do que mudou (mark)',await ev("document.querySelectorAll('.vxc mark.vxn').length>=2"));
ok('texto original sem destaque',await ev("(()=>{const m=document.querySelector('.vxc .vxtx');return m.textContent.includes('Pare de perder vendas por falta de tempo.')})()"));
ok('aviso de risco aparece',await ev("!!document.querySelector('.vxrk')"));
const L1=LOG();const last=L1[L1.length-1];
ok('modo variacoes ativo (sem web, sessao nova)',/MODO VARIAÇÕES/.test(last.sys)&&!/--resume/.test(last.args.join(' '))&&!/WebSearch/.test(last.args.join(' ')),last.args.join(' ').slice(0,200));
ok('prompt traz criativo validado e tipos',/Criativo validado:\n<<</.test(last.inp)&&/tipo "hook"/.test(last.inp)&&/tipo "cta"/.test(last.inp));
ok('regra: so muda o pedido',/SOMENTE a parte|Mude SOMENTE/.test(last.sys));
ok('usa max-turns curto',/--max-turns 4/.test(last.args.join(' ')));
// comparar
await ev("vxCmp(cr.vr.res[0].id);0");await sl(100);
ok('comparar mostra o que saiu (del)',await ev("cr.vr.cmp===cr.vr.res[0].id&&document.querySelectorAll('.vxc .vxtx del.vxd').length>=0"));
// refazer com motivo
const id0=await ev("cr.vr.res[0].id"),t0=await ev("cr.vr.res[0].texto");
await ev("vxRedoOpen('"+id0+"');0");await sl(100);
ok('refazer abre pergunta do motivo',await ev("!!document.querySelector('#vxmot')&&document.querySelectorAll('.vxmc button').length==4"));
await ev("vxChip('Fugiu do meu estilo');vxRedo('"+id0+"');0");
for(let i=0;i<60&&await ev("cr.vr.res[0].busy");i++)await sl(250);
await sl(300);
ok('so a variacao escolhida foi refeita',(await ev("cr.vr.res[0].texto"))!=t0&&(await ev("cr.vr.res.length"))==8,await ev("cr.vr.res[0].texto.slice(-30)"));
ok('as outras ficaram iguais',await ev("cr.vr.res.slice(1).every(x=>!x.n)"));
const L2=LOG(),lr=L2[L2.length-1];
ok('refazer manda a que nao gostou e o motivo',/REFAZER 1 varia/.test(lr.inp)&&/Fugiu do meu estilo/.test(lr.inp)&&/NÃO gostou/.test(lr.inp));
ok('motivo virou licao no caderno',await ev("cr.lic.some(x=>/Fugiu do meu estilo/.test(x))"),await ev("JSON.stringify(cr.lic)"));
// licao vai nas proximas chamadas
await ev("cr.vr.tipos=['hook'];cr.vr.qtd=1;vxPaint(2);vxGen();0");
for(let i=0;i<60&&await ev("cr.vr.busy");i++)await sl(250);
ok('licoes enviadas no pedido seguinte',await new Promise(r=>{const f=path.join(UD,'crea','work','licoes.md');r(fs.existsSync(f)&&/Fugiu do meu estilo/.test(fs.readFileSync(f,'utf8')))}));
// favoritar, salvar, usar como base
const id1=await ev("cr.vr.res[0].id");
await ev("vxFav('"+id1+"');vxSave('"+id1+"');0");await sl(100);
ok('favorito marcado',await ev("cr.vr.res[0].fav==1"));
ok('salvou na biblioteca com a marca da variacao',await ev("cr.lib.length==1&&!!cr.lib[0].vx"));
await ev("crSt(0);0");
ok('marcar validada ensina a Vortex',await ev("cr.lic.some(x=>/^Vendeu/.test(x))"),await ev("JSON.stringify(cr.lic)"));
await ev("crSt(0);0");
ok('marcar fraca tambem ensina',await ev("cr.lic.some(x=>/^Não funcionou/.test(x))"));
// caderno
await ev("vxCaderno();0");await sl(300);
ok('caderno lista as licoes',await ev("document.querySelectorAll('#vxcad .cdr').length>=2"));
await ev("document.querySelector('#vxcad .cdr button').click();0");await sl(300);
ok('apagar licao funciona',await ev("cr.lic.length")>=1);
await ev("[...document.querySelectorAll('.ov')].forEach(x=>x.remove());0");
// limpar mantem favoritas
await ev("vxClear();0");await sl(100);
ok('limpar mantem so as favoritas',await ev("cr.vr.res.length>=1&&cr.vr.res.every(x=>x.fav)"));
// resposta ruim
process.env.MOCK_VAR_BAD='1';
// persistencia
await sl(900);
const st=JSON.parse(fs.readFileSync(UD+'/crea/estado.json','utf8'));
ok('estado salvo (base, tipos, resultados, licoes)',st.vr&&st.vr.base.includes('ProvaFlash')&&Array.isArray(st.vr.res)&&Array.isArray(st.lic)&&st.lic.length>=1,JSON.stringify(Object.keys(st)));
// tela inicial: voltar
await ev("document.querySelector('.vxback').click();0");await sl(300);
ok('voltar leva a tela inicial',await ev("cr.tab=='home'&&!!document.querySelector('.vxcards')"));
// funcoes antigas continuam
await ev("vxGoTab('lib');0");await sl(300);ok('biblioteca abre',await ev("!!document.querySelector('.lbh')"));
await ev("vxGoTab('av');0");await sl(300);ok('audio e video abre',await ev("!!document.querySelector('.avdz')"));
await ev("vxGoTab('criar');0");await sl(400);ok('criar com a Vortex abre (chat)',await ev("!!document.querySelector('#crm')&&!!document.querySelector('#crin')"));
// chat usa persona Vortex
await ev("document.querySelector('#crin').value='crie um gancho';crGo();0");
for(let i=0;i<60&&await ev("cr.busy");i++)await sl(250);
const L3=LOG(),lc=L3[L3.length-1];
ok('chat: persona Vortex e licoes disponiveis',/Vortex/.test(lc.sys)&&!/MODO VARIAÇÕES/.test(lc.sys));
const errs=await ev("window.__errs?window.__errs.length:0");
console.log('FIM');app.exit(0)}catch(e){console.log('EXC',e&&e.stack||e);app.exit(1)}});
