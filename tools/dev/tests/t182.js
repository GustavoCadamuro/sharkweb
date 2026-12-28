/* v63.115: Viper 2 — caçada completa com fixture (sem rede), ranking, em alta, curtir, não é isso, favoritos, pausa, modelar e ficha */
const{app,BrowserWindow}=require('electron');const fs=require('fs');
const S='/tmp/slw';
process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG='/tmp/mock182.log';try{fs.unlinkSync('/tmp/mock182.log')}catch{}
/* v63.152: as datas do exemplo andam junto com o calendario (o exemplo e de 08/12/2026). Sem isso o teste quebrava sozinho com o passar dos dias: o anuncio "novo" deixava de ser novo. */
{const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],sh=Math.round((new Date(new Date().toISOString().slice(0,10)+'T12:00:00Z')-new Date('2026-12-08T12:00:00Z'))/864e5);
 const h=fs.readFileSync(S+'/adl/fix2.html','utf8').replace(/iniciada em (\d{1,2}) de ([a-zç]{3})\. de (\d{4})/g,(m,d,mo,y)=>{const t=new Date(Date.UTC(+y,MES.indexOf(mo),+d,12));t.setUTCDate(t.getUTCDate()+sh);return'iniciada em '+t.getUTCDate()+' de '+MES[t.getUTCMonth()]+'. de '+t.getUTCFullYear()});
 fs.writeFileSync(S+'/adl/fix2_hoje.html',h)}
process.env.SL_ADL_URL='file://'+S+'/adl/fix2_hoje.html';
const UD='/tmp/e182-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("go('adl');0");await sl(1500);
ok('tela nova da Viper abre',await ev("!!document.querySelector('.vqq')&&!!document.querySelector('#vqn')&&/Caçar anúncios/.test(document.querySelector('#vpgo').textContent)"));
ok('padrão Brasil + low ticket + 60',await ev("al.country=='BR'&&al.vq.want==60&&/Low ticket/.test(document.querySelector('.vqq').innerText)"));
await ev("al.vq.nichos='professores';al.vq.want=30;alViper();0");await sl(1500);
ok('progresso com as 5 fases',await ev("document.querySelectorAll('.vqst li').length")==5,await ev("(document.querySelector('#vqprog')||{}).innerText"));
for(let i=0;i<220&&await ev("al.busy");i++)await sl(500);await sl(800);
const res=JSON.parse(await ev("JSON.stringify(al.res.map(e=>({id:e.id,n:e.n,sc:e.sc,mod:e.ai&&e.ai.mod,rep:e.rep})))"));
ok('entregou só os qualificados (3, cópia da mesma oferta sai)',res.length==3&&!res.some(e=>e.id=='2000000000008'),JSON.stringify(res));
ok('fora: imóvel, ticket alto, imagem, novo',!res.some(e=>/000000000(5|6|7|4)$/.test(e.id)),JSON.stringify(res.map(e=>e.id)));
ok('ranking numerado com nota',res[0]&&res[0].n==1&&res[0].sc>0);
ok('IA deu nota de modelável',res.every(e=>e.mod>0),JSON.stringify(res));
ok('mesma oferta em 2 páginas',res.some(e=>e.rep==2));
ok('cartões na tela',await ev("document.querySelectorAll('.vqc').length")==3,await ev("document.querySelectorAll('.vqc').length"));
ok('número #1 e motivo',await ev("/#1/.test(document.querySelector('.vqc .vqn').textContent)&&/dias no ar/.test(document.querySelector('.vqc .vqr').textContent)"));
ok('resumo da caçada',await ev("/3 de 30 anúncios qualificados/.test(document.querySelector('.vqsum').innerText)"),await ev("(document.querySelector('.vqsum')||{}).innerText"));
ok('padrões da caçada',await ev("!!document.querySelector('.vqpat')"));
ok('em alta separado (anúncio novo com cópias)',await ev("al.vq.hot.length==1&&al.vq.hot[0].id=='2000000000004'"),await ev("JSON.stringify(al.vq.hot.map(x=>x.id))"));
ok('não repetir: entregues marcados como vistos',await ev("!!al.vq.seen['2000000000001']"));
ok('aprende palavras-chave',await ev("Object.keys(al.vq.kwst).length")>=3,await ev("JSON.stringify(Object.keys(al.vq.kwst))"));
ok('aprende palavras novas da IA',await ev("al.vq.seeds.includes('planejamento pronto')"));
const L=()=>fs.readFileSync('/tmp/mock182.log','utf8').trim().split('\n').map(JSON.parse);
ok('IA pensou nas palavras com o nicho',L().some(l=>/\[VIPER·PALAVRAS\]/.test(l.inp)&&/professores/.test(l.inp)));
ok('IA só nos finalistas',L().filter(l=>/\[VIPER·ANÁLISE\]/.test(l.inp)).every(l=>!/2000000000005|2000000000006/.test(l.inp)));
const id1=res[0].id,id2=res[1].id;
await ev("vqLike('"+id1+"');0");await sl(200);
ok('curtir',await ev("al.vq.likes.length==1&&document.querySelector('#vp"+id1+" .vqi.on')!=null"));
await ev("vqFav('"+id1+"');0");await sl(300);
ok('favoritar',await ev("al.vq.vfav.length==1"));
await ev("vqNope('"+id2+"');0");await sl(200);
ok('não é isso some',await ev("!al.res.some(e=>e.id=='"+id2+"')&&Object.keys(al.vq.nope).length==1"));
await ev("al.tab='hot';adlView();0");await sl(400);
ok('aba Em alta mostra o cartão',await ev("document.querySelectorAll('.vqc').length")==1);
await ev("al.tab='favs';adlView();0");await sl(400);
ok('aba Favoritos',await ev("document.querySelectorAll('.vqc').length")==1);
await ev("al.tab='busca';adlView();0");await sl(300);
// pausa e retomada
await ev("al.vq.showSeen=1;alViper();0");await sl(4000);await ev("alViper();0");for(let i=0;i<60&&await ev("al.busy");i++)await sl(300);await sl(300);
ok('parar guarda a caçada',await ev("!!al.vq.hunt&&!!al.vq.hunt.paused&&/Continuar/.test(document.querySelector('#vqprog').innerText)"),await ev("(document.querySelector('#vqprog')||{}).innerText"));
await ev("vqDrop();0");await sl(300);ok('descartar',await ev("al.vq.hunt==null"));
// ficha do produto
await ev("crProdPaste();0");await sl(300);
await ev("document.querySelector('#crpkt').value='Produto: InfoFlash\\nPúblico: professores de informática\\nDores: montar prova leva horas\\nPromessa: prova pronta em 5 segundos';document.querySelector('.ov [data-i=\"1\"]').click();0");await sl(400);
ok('ficha colada vira produto',await ev("cr.prods.some(p=>p.produto=='InfoFlash'&&/informática/.test(p.publico)&&/5 segundos/.test(p.promessa))"));
await ev("crProdPaste();0");await sl(300);
await ev("document.querySelector('#crpkt').value='Produto: Slides de Programação\\nPúblico: professores de programação\\nOferta: (preencha: preço)\\n\\nProduto: Planner Teste\\nNicho: mães';document.querySelector('.ov [data-i=\"1\"]').click();0");await sl(400);
ok('colar 2 fichas de uma vez',await ev("cr.prods.length")==3&&await ev("!cr.prods.find(p=>p.produto=='Slides de Programação').oferta"),await ev("JSON.stringify(cr.prods.map(p=>p.produto))"));
ok('ficha achada pelo nome da página',/Dores: montar prova/.test(await ev("fichaFor('Página do InfoFlash - vendas')")));
ok('Apex recebe as fichas',/InfoFlash/.test(await ev("prodsCtx()")));
// modelar
await ev("al.tab='busca';adlView();vqModel('"+id1+"');0");await sl(400);
ok('janela Modelar com o produto',await ev("/Modelar para o meu produto/.test(document.querySelector('.ov').innerText)&&!!document.querySelector('#vqmp')"));
await ev("document.querySelector('#vqmp').value=String(vqProds().findIndex(p=>p.produto=='InfoFlash'));document.querySelector('.ov [data-i=\"1\"]').click();0");await sl(1500);for(let i=0;i<40&&await ev("cr.busy");i++)await sl(300);
const lm=L().filter(l=>/MEU PRODUTO para esta modelagem: InfoFlash/.test(l.inp)).pop();
ok('Modelar leva para a Vortex com o produto',await ev("view")=='cri'&&!!lm,await ev("view"));
ok('Vortex em modo modelar',!!lm&&/MODO MODELAR/.test(lm.sys));
const saved=JSON.parse(fs.readFileSync(UD+'/adlib.json','utf8'));
ok('tudo salvo em disco',saved.v2&&saved.v2.likes.length==1&&saved.v2.vfav.length==1&&Object.keys(saved.v2.kwst).length>=3);
ok('sem erros no console',!errs.length,JSON.stringify(errs).slice(0,400));
if(process.env.SHOT){try{await ev("go('adl');0");w.setSize(1600,1000);await sl(1200);require('fs').writeFileSync('/tmp/rx/vp1.png',(await w.webContents.capturePage()).toPNG());await ev("(document.querySelector('#main .pad')||document.querySelector('#main')).scrollTop=700;0");await sl(500);require('fs').writeFileSync('/tmp/rx/vp1b.png',(await w.webContents.capturePage()).toPNG())}catch(e){console.log('SHOT '+e)}}
}catch(e){console.log('ERR',e)}app.exit(0)});
