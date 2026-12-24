/* v63.137: KRAKEN novo - cacada inteira com a equipe de IAs (Claude de mentira), retomada de onde parou, modelo reserva, provas com link conferido, funil e prompt */
const{app,BrowserWindow}=require('electron');const fs=require('fs');
const S='/tmp/slw';process.env.SL_CLAUDE_BIN=S+'/cc/krmock.js';process.env.MOCK_LOG='/tmp/krmock201.log';process.env.KRMOCK_CTL='/tmp/krmock201.ctl';process.env.SL_ADL_URL='file://'+S+'/adl/fix.html';process.env.SL_KR_WAIT='5';process.env.SL_KR_LINKS=JSON.stringify({'https://morto.exemplo/x':'bad'});
try{fs.unlinkSync(process.env.MOCK_LOG)}catch{}const ctl=o=>fs.writeFileSync(process.env.KRMOCK_CTL,JSON.stringify(o));ctl({failFable:1,failAll:'TORNEIO'});
const UD='/tmp/e201-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
const log=()=>{try{return fs.readFileSync(process.env.MOCK_LOG,'utf8').trim().split('\n').map(l=>JSON.parse(l))}catch{return[]}};
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3&&!/Electron Security|sandbox/.test(m))console.log('CONSOLE',m.slice(0,300))});await sl(2200);const ev=c=>w.webContents.executeJavaScript(c);
const wait=async(c,ms)=>{for(let i=0;i<ms/100;i++){if(await ev(c))return true;await sl(100)}return false};
await ev("go('kra');0");await sl(600);
ok('tela: comando com onde caçar, quantas ideias e o botão',await ev("!!document.querySelector('.krctl .krgo')&&document.querySelectorAll('.krctl .krseg').length==2&&/Caçar produtos/.test(document.querySelector('.krgo').textContent)"));
ok('envio protegido continua (krHunt)',await ev("!!(window.krHunt&&window.krHunt.__vz)"));
/* Biblioteca: todos os termos ja em memoria menos um (para o teste ser rapido) */
await ev(`(()=>{for(const L of ['dem','mud','for','viz'])for(let n=1;n<=9;n++){if(L=='dem'&&n==1)continue;const t='termo '+L+' '+n;KR.d.adc[t]={t:Date.now(),s:{termo:t,link:'https://www.facebook.com/ads/library/?q='+encodeURIComponent(t),totalMeta:n%2?0:14,lidos:n%2?0:14,anunciantes:n%2?0:3,maisAntigoDias:n%2?0:41,top:[]}};if(n%2)KR.d.adc['amplo '+L+' '+n]={t:Date.now(),s:{termo:'amplo '+L+' '+n,link:'https://www.facebook.com/ads/library/?q=a',totalMeta:0,lidos:0,anunciantes:0,maisAntigoDias:0,top:[]}}}})();KR.gap=30;KR.n=5;KR.scope='any';krView();0`);
ev("krHunt();0");ok('equipe ao vivo aparece (10 IAs)',await wait("document.querySelectorAll('.krag').length==10",4000));
ok('caçadores em 4 faixas ao mesmo tempo',await wait("document.querySelectorAll('.krag.on,.krag.ok').length>=5",4000));
ok('caçada para no torneio (erro de teste) e guarda o ponto',await wait("!KR.busy&&KR.d.run&&!!KR.d.run.fin&&!KR.d.run.dos",60000),await ev("JSON.stringify({busy:!!KR.busy,run:KR.d.run&&Object.keys(KR.d.run),err:KR.d.run&&KR.d.run.err})"));
const L1=log();ok('4 caçadores com pesquisa na internet, uma vez cada',['H-dem','H-mud','H-for','H-viz'].every(r=>L1.filter(x=>x.role==r&&!x.fail).length==1&&L1.find(x=>x.role==r&&!x.fail).web),L1.map(x=>x.role+':'+x.model+(x.fail?'!':'')).join(' '));
ok('modelo mais forte falhou só na largada (os 4 caçadores juntos) e o resto foi direto no reserva',L1.filter(x=>x.model=='fable').length<=4&&L1.filter(x=>x.model=='fable').every(x=>/^H-/.test(x.role))&&L1.filter(x=>x.model=='opus').length>=6);
ok('verificador no modelo leve',L1.filter(x=>x.role=='VERIFICADOR').every(x=>x.model=='sonnet'&&x.web)&&L1.some(x=>x.role=='VERIFICADOR'));
ok('aviso de retomar aparece',await ev("document.querySelectorAll('.ov').forEach(o=>o.remove());krView().then(()=>!!document.querySelector('.krres'))"));
ctl({failFable:1});const n1=log().length;ev("krHunt(1);0");
ok('continua de onde parou e termina',await wait("!KR.busy&&!KR.d.run&&KR.d.ideas.length>0",60000),await ev("JSON.stringify({busy:!!KR.busy,run:!!KR.d.run,n:KR.d.ideas.length})"));
const L2=log().slice(n1);ok('na retomada só rodou o torneio (nada refeito)',L2.length==1&&L2[0].role=='TORNEIO',L2.map(x=>x.role).join(' '));
const R=JSON.parse(await ev(`JSON.stringify({n:KR.d.ideas.length,ids:KR.d.ideas.map(x=>({t:x.titulo,m:x.mode,e:x.escala,nota:x.nota,crit:!!x.crit,pan:(x.painel||[]).length,g:(x.ganchos||[]).length,pv:x.provas})),hist:KR.d.hist[0],seen:KR.d.seen.map(s=>s.r),model:KR.model})`));
ok('5 ideias, cada uma com tipo, escala, nota, critérios, painel e 10 ganchos',R.n==5&&R.ids.every(x=>/^(mina|escalada)$/.test(x.m)&&/^(baixo|medio|alto)$/.test(x.e)&&x.nota>60&&x.nota<100&&x.crit&&x.pan==3&&x.g==10),JSON.stringify(R.ids.map(x=>[x.m,x.e,x.nota])));
ok('saturadas, reprovadas pelo crítico e pelos compradores ficaram de fora',!R.ids.some(x=>/oferta 2 exclusivadem2|oferta 1 exclusivaviz1|oferta 3 exclusivafor3|oferta 2 exclusivamud2|oferta 3 exclusivaviz3|oferta 3 exclusivamud3/.test(x.t))&&['saturada','crítico','compradores','ok'].every(r=>R.seen.includes(r)),R.ids.map(x=>x.t).join(' | ')+' '+[...new Set(R.seen)].join(','));
const pv=[].concat(...R.ids.map(x=>x.pv));
ok('prova com link morto perde o link e vira estimativa; link vivo fica',!pv.some(p=>/morto/.test(p.u||''))&&pv.some(p=>p.est&&/gente pedindo/.test(p.t))&&pv.some(p=>/vivo\.exemplo/.test(p.u||'')&&!p.est)&&pv.some(p=>/Biblioteca de Anúncios/.test(p.t)&&/facebook\.com\/ads\/library/.test(p.u||'')));
ok('histórico e motor registrados',R.hist&&R.hist.n==5&&R.hist.found==36&&R.hist.pass==8&&R.model=='Opus',JSON.stringify(R.hist)+' '+R.model);
await ev("krView();0");await sl(300);
ok('vitrine de cartões',await ev("document.querySelectorAll('.krc').length==5&&!!document.querySelector('.krnota')"));await ev("krOpen(KR.sel);0");await sl(200);
ok('ideia aberta: nota explicada, painel, abas',await ev("!!document.querySelector('.krcrit')&&!!document.querySelector('.krpan')&&document.querySelectorAll('.krtabs button').length==4"));await ev("krTab('prv');0");ok('aba Provas',await ev("!!document.querySelector('.krpf')&&!!document.querySelector('.krest')"));await ev("krTab('fun');0");ok('aba Funil com 7 páginas',await ev("document.querySelectorAll('.krchips button').length==7"));
/* funil: upsell 1 com downsell, upsell 2 sem downsell */
await ev("KR.st={ups:2,dn:[1,0,1]};krDetPaint();0");const id=await ev("KR.sel");ev(`krPromptGo('${id}');0`);
ok('estrategista + crivo montam a escada',await wait("!KR.busy&&!!(krCur().funil&&krCur().funil.etapas.length==2)",30000));
const F=JSON.parse(await ev("JSON.stringify({f:krCur().funil,p:KR.lastPrompt,lad:document.querySelectorAll('.krstp').length,ta:!!document.querySelector('.krta')})"));
ok('opção escolhida pelo crivo, com preço ajustado e downsell só onde foi pedido',F.f.key=='u2d10'&&F.f.etapas[0].up.nome=='Up1 opção 1'&&F.f.etapas[0].up.por==24.9&&F.f.etapas[0].up.nota==86&&F.f.etapas[0].down&&F.f.etapas[0].down.por==12.9&&!F.f.etapas[1].down&&F.lad==3,JSON.stringify(F.f.etapas.map(e=>[e.up.nome,e.up.por,!!e.down])));
ok('prompt completo: 4 páginas na ordem, caminho do comprador, imagem nativa e regras',F.ta&&/\[\[PÁGINA: front\]\][\s\S]*\[\[PÁGINA: upsell 1\]\][\s\S]*\[\[PÁGINA: downsell 1\]\][\s\S]*\[\[PÁGINA: upsell 2\]\]/.test(F.p)&&!/downsell 2/.test(F.p)&&/Sua\+imagem/.test(F.p)&&/data-sl="sim"/.test(F.p)&&/upsell 1: aceitou → upsell 2; recusou → downsell 1/.test(F.p)&&/upsell 2: aceitou → área de membros; recusou → área de membros/.test(F.p)&&/De R\$\s?47,90 por R\$\s?24,90/.test(F.p),F.p.length);
await ev("document.querySelectorAll('.ov').forEach(o=>o.remove());0");const n2=log().length;ev(`krCreate('${id}');0`);
ok('criar funil completo: páginas criadas e produto montado',await wait("!KR.busy&&!!krCur().pid",40000),await ev("JSON.stringify({busy:KR.busy&&KR.busy.txt,pid:krCur().pid})"));
const L3=log().slice(n2);const C=JSON.parse(await ev(`JSON.stringify({pg:pages.map(p=>p.name),pr:prodL().map(p=>[p.name,p.items.length]),st:krCur().status,code:!!(KR.parts[KR.sel]&&KR.parts[KR.sel].done),css:Object.values(KR.parts[KR.sel].pg).filter(t=>/com-css-do-front/.test(t)).length})`));
ok('escada reaproveitada (sem planejar de novo) e 4 páginas pela Nexo',L3.length==4&&L3.every(x=>x.role=='NEXO'),L3.map(x=>x.role).join(' '));
ok('produto com 4 páginas; as 3 seguintes receberam o visual da primeira',C.pr.length==1&&C.pr[0][1]==4&&C.pg.filter(n=>/ · /.test(n)).length==4&&C.st=='criada'&&C.code&&C.css==3,JSON.stringify(C));
await ev("document.querySelectorAll('.ov').forEach(o=>o.remove());0");ev(`krDeep('${id}');0`);
const dq=await wait("!KR.busy&&!!(krCur()&&krCur().deep)",20000);console.log('DEEP',dq,await ev("JSON.stringify({sel:KR.sel,cur:!!krCur(),busy:KR.busy&&KR.busy.txt,d:krCur()&&krCur().deep,n:krCur()&&[krCur().nota,krCur().nota0],ov:[...document.querySelectorAll('.ov')].map(o=>o.textContent.slice(0,120))})"));ok('aprofundar: pesquisa extra guardada e nota ajustada',dq&&await ev("(()=>{const x=krCur();return x.nota==Math.min(99,x.nota0+5)&&x.deep.provas.some(p=>p.est&&!p.u)&&x.deep.provas.some(p=>/vivo/.test(p.u))&&x.deep.publico.u.includes('ibge')&&x.deep.objecoes.length==1})()"));
/* segunda cacada: nada repetido */
ev("KR.n=5;krHunt();0");ok('segunda caçada termina',await wait("!KR.busy&&KR.d.hist.length==2",70000),await ev("JSON.stringify({busy:KR.busy&&KR.busy.txt,h:KR.d.hist.length,run:KR.d.run&&KR.d.run.err})"));
ok('nenhuma ideia repetida entre as caçadas',await ev("(()=>{const t=KR.d.ideas.map(x=>x.titulo);return new Set(t).size==t.length&&t.length>5})()"),await ev("KR.d.ideas.length"));
ok('marcar vendeu e descartar',await ev("(()=>{const a=KR.d.ideas[0].id,b=KR.d.ideas[1].id,n=KR.d.ideas.length;krMark(a,'vendeu');krDisc(b);return KR.d.ideas.find(x=>x.id==a).status=='vendeu'&&krLive().length==n-1&&/TESTOU E VENDERAM/.test(krCtx())&&KR.d.disc.length==1})()"));
await ev("KR.open=null;krView();krClear();0");await sl(200);await ev("document.querySelector('#ac_y').click();0");await sl(200);ok('limpar busca: tira as ideias, guarda as marcadas e dá para voltar pela lixeira',await ev("krLive().length==2&&krLive().every(x=>/vendeu|criada/.test(x.status))&&!KR.d.run&&!!document.querySelector('.krfoot')"),await ev("JSON.stringify([KR.d.ideas.map(x=>x.status),!!KR.d.run,!!KR.busy,!!document.querySelector('.krfoot'),view])"));await ev("KR.d.ideas.filter(x=>x.status=='descartada').slice(1).forEach(x=>krBack(x.id));0");
const www=fs.readFileSync('/home/claude/sharkweb/www/app.js','utf8');ok('celular não carrega o código do Kraken (só o aviso)',!/KR_CORE|krHunt\(/.test(www.replace(/'krHunt'/g,''))&&/async function krView\(\)/.test(www)&&/O Kraken funciona no computador/.test(www));
await sl(600);const sv=JSON.parse(fs.readFileSync(UD+'/kraken/kraken.json','utf8'));ok('tudo guardado no computador',sv.ideas.length>5&&sv.hist.length==2&&!sv.run&&Object.keys(sv.adc).length>20);
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
