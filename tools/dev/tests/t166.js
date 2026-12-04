const{app,BrowserWindow}=require('electron');const fs=require('fs'),http=require('http');
const UD='/tmp/e166-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
require('/home/claude/sharkweb/desktop/main.js');
const U=process.env.SL_META_URL;const get=p=>new Promise(r=>http.get(U+p,x=>{let b='';x.on('data',d=>b+=d);x.on('end',()=>r(JSON.parse(b)))}));
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev(`cfg.mt={tok:'t',acct:'123'};cfg.ck={id:'a',sec:'b'};cfg.apex={};window.SL_GH_URL='${U}';go('camp');0`);
for(let i=0;i<40;i++){await sl(300);if(await ev("!!document.querySelector('#apx')&&!dd.busy"))break}
ok('barra do Apex aparece nas Campanhas',await ev("!!document.querySelector('#apx')"));
ok('comeca DESLIGADO',await ev("!document.querySelector('#apxsw').checked&&!apxOn()"));
ok('selo mostra Desligada',(await ev("document.querySelector('#apxmd').textContent"))=='Desligada');
ok('sem borda neon desligada',!(await ev("document.querySelector('#main').classList.contains('apxob')")));
// v63.92: botao direito na campanha + visual
const RC="(()=>{const r=document.querySelector('tr[data-k=\"c1111111111\"]');r.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:320,clientY:300}));return 1})()";
await ev(RC);await sl(150);
ok('botao direito abre o menu',await ev("!!document.querySelector('#cctm')"));
ok('menu tem cadeado, pausar, orcamento, duplicar e copiar',await ev("(()=>{const t=document.querySelector('#cctm').textContent;return /Apex: não mexer/.test(t)&&/Pausar campanha/.test(t)&&/Alterar orçamento/.test(t)&&/Duplicar/.test(t)&&/Copiar nome/.test(t)})()"));
ok('linha fica marcada enquanto o menu esta aberto',await ev("!!document.querySelector('tr.cctr')"));
await ev("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));0");await sl(100);
ok('Esc fecha o menu',await ev("!document.querySelector('#cctm')&&!document.querySelector('tr.cctr')"));
await ev(RC);await sl(150);await ev("document.querySelector('#cctm .ccti.lk').click();0");await sl(500);
ok('cadeado trava a campanha para a Apex',await ev("apxLocked('1111111111')&&!document.querySelector('#cctm')&&/🔒/.test(document.querySelector('tr[data-k=\"c1111111111\"] .cnm b').textContent)"));
await ev(RC);await sl(150);
ok('menu agora oferece liberar',await ev("/Liberar para a Apex/.test(document.querySelector('#cctm').textContent)"));
await ev("document.querySelector('#cctm .ccti.lk').click();0");await sl(500);
ok('liberar destrava de novo',await ev("!apxLocked('1111111111')&&!/🔒/.test(document.querySelector('tr[data-k=\"c1111111111\"] .cnm b').textContent)"));
await ev("document.body.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));0");
ok('botao direito fora da tabela nao abre menu',await ev("!document.querySelector('#cctm')"));
ok('barra de rolagem lateral nao fica seguindo (static)',await ev("(()=>{const e=document.querySelector('.csb');return !e||getComputedStyle(e).position=='static'})()"));
ok('sem botao Pausar tudo quando desligado',!(await ev("!![...document.querySelectorAll('#apx .apb')].find(b=>/Pausar tudo/.test(b.textContent))")));
// ligar: pede confirmacao
await ev("(()=>{const e=document.querySelector('#apxsw');e.checked=true;apxToggle(e)})();0");await sl(300);
ok('ligar abre confirmacao',await ev("!!document.querySelector('#ac_y')"));
await ev("document.querySelector('#ac_n').click();0");await sl(200);
ok('cancelar nao liga',!(await ev("apxOn()")));
await ev("(()=>{const e=document.querySelector('#apxsw');e.checked=true;apxToggle(e)})();0");await sl(300);await ev("document.querySelector('#ac_y').click();0");
for(let i=0;i<40;i++){await sl(400);if(await ev("(apxMemLoc().hist||[]).length>0"))break}
ok('ligou depois de confirmar',await ev("apxOn()"));
ok('ligou so observando (selo e borda neon)',await ev("apxMode()==1&&document.querySelector('#apxmd').textContent=='Observando'&&document.querySelector('#main').classList.contains('apxob')"));
ok('neon: degrade fino so no alto da barra da Apex',await ev("(()=>{const b=document.querySelector('#apx');const c=getComputedStyle(b,'::before');return b.classList.contains('obs')&&c.content!='none'&&c.height=='1px'&&c.backgroundImage.includes('linear-gradient')})()"));
ok('moldura neon em volta da tela removida',await ev("getComputedStyle(document.querySelector('#main'),'::before').display=='none'"));
const m0=JSON.parse(await ev("JSON.stringify(apxMemLoc())"));
ok('observando: registrou o que faria',m0.hist.some(h=>h.type=='pause'&&h.cid=='1111111111'&&h.status=='obs'),JSON.stringify(m0.hist.map(h=>[h.type,h.cid,h.status])));
ok('observando: Facebook nao recebeu nada',!(await get('/_state')).sets.length);
ok('mapa guardado com a campanha',await ev("!!(apxMemLoc().map||{})['1111111111']"));
await ev("apxMap();0");await sl(500);
ok('botao Mapa abre e mostra o que faria',await ev("!!document.querySelector('#apxmap')&&/Só observando/.test(document.querySelector('#apxmap').textContent)&&/Desativaria/.test(document.querySelector('#apxmap').textContent)"),await ev("(document.querySelector('#apxmap')||{textContent:''}).textContent.slice(0,200)"));
await ev("document.querySelector('#apxmap').remove();0");
await ev("(()=>{const e=document.querySelector('#apxob');e.checked=false;apxObToggle(e)})();0");await sl(300);
ok('desligar Só observar pede confirmacao',await ev("!!document.querySelector('#ac_y')"));
await ev("document.querySelector('#ac_y').click();0");
for(let i=0;i<50;i++){await sl(400);if(await ev("(apxMemLoc().hist||[]).some(h=>h.status=='ok')"))break}
ok('agora esta Agindo',await ev("apxMode()==2&&document.querySelector('#apxmd').textContent=='Agindo'&&!document.querySelector('#main').classList.contains('apxob')"));
const m=JSON.parse(await ev("JSON.stringify(apxMemLoc())"));
ok('Apex pausou a campanha que gastou sem vender',m.hist.some(h=>h.type=='pause'&&h.cid=='1111111111'&&h.status=='ok'),JSON.stringify(m.hist.map(h=>[h.type,h.cid,h.status])));
const S1=await get('/_state');
ok('Facebook recebeu a pausa',S1.sets.some(x=>x.id=='1111111111'&&x.status=='PAUSED'),JSON.stringify(S1.sets));
ok('campanha SEM UTM nao foi mexida',!S1.sets.some(x=>x.id=='4444444444'));
ok('nao mexeu na campanha vendendo bem sem motivo',!S1.sets.some(x=>x.id=='2222222222'&&x.status=='PAUSED'));
ok('botao Pausar tudo aparece ligado',await ev("(()=>{render();return !![...document.querySelectorAll('#apx .apb')].find(b=>/Pausar tudo/.test(b.textContent))})()"));
ok('SEM UTM aparece marcado',await ev("(()=>{apxS.mem.utm=Object.assign({},apxS.mem.utm,{'4444444444':{st:'no'}});dd.lvl='c';return /SEM UTM/.test(apxTag({id:'4444444444',on:true}))})()"));
ok('botao Desativadas mostra o numero',await ev("(()=>{render();const b=document.querySelector('#apx .apoff');return !!b&&/1/.test(b.textContent)&&!b.classList.contains('dim')})()"));
await ev("apxOff();0");await sl(500);
ok('Desativadas lista nome e motivo de hoje',await ev("/Cv 1/.test(document.querySelector('#apxoff').textContent)&&/sem vender/.test(document.querySelector('#apxoff').textContent)"),await ev("document.querySelector('#apxoff').textContent.slice(0,200)"));
await ev("document.querySelector('#apxoff').remove();0");
// historico
await ev("apxHist();0");await sl(500);
const hh=await ev("document.querySelector('#apxhist').textContent");
ok('historico mostra a acao e Desfazer',/Desativou/.test(hh)&&/Desfazer/.test(hh)&&/sem vender/.test(hh),hh.slice(0,160));
const hid=m.hist.find(h=>h.type=='pause').id;
await ev(`apxUndo('${hid}');0`);await sl(400);await ev("document.querySelector('#ac_y').click();0");await sl(1200);
ok('desfazer pergunta se quer travar',await ev("/Travar esta campanha/.test(document.body.textContent)"));
await ev("document.querySelector('#ac_y').click();0");await sl(500);
const S2=await get('/_state');
ok('desfazer reativou no Facebook',S2.sets.some(x=>x.id=='1111111111'&&x.status=='ACTIVE'));
ok('campanha ficou travada depois do desfazer',await ev("apxLocked('1111111111')"));
ok('nome mostra cadeado',await ev("(()=>{dd.lvl=='c';return cName({name:'X'},{id:'1111111111',mt:1,fb:1},{}).includes('🔒')})()"));
await ev("apxLock('1111111111',false);0");ok('destravar funciona',!(await ev("apxLocked('1111111111')")));
document_ok=await ev("document.querySelector('#apxhist')&&document.querySelector('#apxhist').remove();1");
// chat
await ev("apxPick('3333333333');0");
await ev("apxChat();0");await sl(300);
ok('chat mostra a campanha selecionada',await ev("document.querySelector('#apxchh').textContent.includes('Cv 3')||document.querySelector('#apxchh').textContent.includes('3333333333')"),await ev("document.querySelector('#apxchh').textContent"));
const thk=await ev("(()=>{document.querySelector('#apxin').value='essa não mexe mais';apxSend();return apxS.think==1&&document.querySelector('#apxch').classList.contains('thk')&&document.querySelector('#apx')==null||apxS.think==1})()");
ok('mascote pula enquanto pensa',thk&&await ev("document.querySelector('#apxch').classList.contains('thk')"));
for(let i=0;i<40;i++){await sl(300);if(!(await ev("apxS.busy")))break}
ok('resposta do chat aparece',await ev("document.querySelector('#apxmsg').textContent.includes('travei essa')"),await ev("document.querySelector('#apxmsg').textContent.slice(-300)"));
ok('chat travou a campanha escolhida',await ev("apxLocked('3333333333')"));
ok('mascote para de pular',await ev("!apxS.think"));
await ev("document.querySelector('#apxin').value='errou porque produto P vende de noite';apxSend();0");
for(let i=0;i<40;i++){await sl(300);if(!(await ev("apxS.busy")))break}
await sl(500);
ok('licao guardada pelo chat',await ev("(apxMemLoc().les||[]).some(l=>/vende de noite/.test(l.t))"));
await ev("apxAsk('/info');0");await sl(300);
ok('/info lista as regras reais',await ev("/Teto/.test(document.querySelector('#apxmsg').textContent)&&/23h30/.test(document.querySelector('#apxmsg').textContent)&&/a cada 5 minutos/.test(document.querySelector('#apxmsg').textContent)"));
ok('atalho /info visivel no chat',await ev("!!document.querySelector('#apxchh .apinf')"));
await ev("apxChat();0");
// ajustes
await ev("apxSet();0");await sl(300);
ok('ajustes mostram permissao com padrao 200',await ev("document.querySelector('#apx_ask')&&document.querySelector('#apx_ask').value=='200'&&/Teto do Apex/.test(document.body.textContent)"));
await ev("document.querySelector('#apx_ask').value='350';document.querySelector('#apx_cpa').value='18';apxCeil();[...document.querySelectorAll('.md button')].find(b=>b.textContent=='Salvar').click();0");await sl(300);
ok('ajustes salvos',await ev("cfg.apex.ask==350&&cfg.apex.cpaMax==18"));
// pausar tudo
await ev("apxPanic();0");await sl(300);await ev("document.querySelector('#ac_y').click();0");await sl(1800);
const S3=await get('/_state');
ok('pausar tudo pausou as ativas no Facebook',S3.sets.filter(x=>x.status=='PAUSED').length>=2,JSON.stringify(S3.sets.slice(-4)));
ok('pausar tudo desligou o Apex',!(await ev("apxOn()")));
ok('pausar tudo registrou no historico',await ev("(apxMemLoc().hist||[]).some(h=>h.type=='panic')"));
// alinhamento do botao
await ev("go('camp');0");await sl(800);
const al=await ev("(()=>{const a=document.querySelector('.dtop .crt'),b=document.querySelector('.dtop .cvu');if(!a||!b)return null;const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return [Math.round(x.bottom),Math.round(y.bottom),getComputedStyle(a).marginBottom]})()");
ok('Codigo de rastreio alinhado com os outros botoes',al&&al[0]==al[1]&&al[2]=='0px',JSON.stringify(al));
// limpar biblioteca
const cl=await ev("(()=>{al.res=[{k:1}];al.q='x';al.ana={t:1};alClear();return [al.res.length,al.q,al.ana]})()");
ok('Limpar zera resultados, texto e analise',cl[0]==0&&cl[1]==''&&cl[2]===null,JSON.stringify(cl));
// origem das vendas
const so=await ev(`(()=>{utv.sd=Math.round((Date.now()-Date.parse('2026-11-25T12:00:00-03:00'))/864e5);dd.raw={orders:[{id:1,st:'paid',amount:30,prod:'P',paid:'2026-11-25T10:00:00-03:00',camp:'Cv 2|2222222222'},{id:2,st:'paid',amount:30,prod:'P',paid:'2026-11-25T11:00:00-03:00',camp:''},{id:3,st:'paid',amount:30,prod:'P',paid:'2026-11-25T12:00:00-03:00',camp:'xyz'},{id:4,st:'paid',amount:10,prod:'P',offer:'orderbump',paid:'2026-11-25T12:00:00-03:00',camp:''}],ads:[{cid:'2222222222',name:'Cv 2 vendendo'}]};utv.tab='v';utOpen();utDraw();return document.querySelector('#utm').textContent})()`);
ok('verificacao mostra vendas com e sem campanha',/1 com campanha/.test(so)&&/2 sem campanha/.test(so)&&/Sem UTM/.test(so)&&/não bate/.test(so),so.slice(0,260));
ok('bump nao conta como venda',/3 vendas no total/.test(so));
ok('Codigo de rastreio tem aba da pagina com o codigo',await ev("(()=>{ktT='p';cTrk();const t=document.querySelector('#ktm').textContent;const r=/Para colar na página de vendas/.test(t)&&/Para colar no anúncio/.test(t)&&/cakto\\.com\\.br/.test(t)&&KT_PG.startsWith('<script>')&&KT_PG.endsWith('</script>');ktT='a';document.querySelector('#ktm').remove();return r})()"));
ok('Conferir numeros mostra faturamento e dia',await ev("(()=>{const h=utNumH();return /Faturamento/.test(h)&&/Hoje/.test(h)&&/Ontem/.test(h)})()"));
ok('chat tem microfone e copiar',await ev("(()=>{if(!document.querySelector('#apxch'))apxChat();apxS.chat.push({r:'a',t:'oi'});apxChatPaint();const o=document.querySelector('#apxch');if(!o)return false;const r=!!o.querySelector('.ccmic')&&!!o.querySelector('.apcp');apxChat();return r})()"));
// nuvem
const gt=await ev("api.axGhTest({pat:'p',repo:'u/apex'})");ok('teste do GitHub ok',gt.ok&&gt.def=='main',JSON.stringify(gt));
const bad=await ev("api.axGhTest({pat:'p',repo:'semBarra'})");ok('repositorio invalido recusado',!bad.ok);
const ins=await ev("api.axInstall({pat:'p',repo:'u/apex',secrets:{FB_TOKEN:'tok',FB_ACCT:'123',CK_ID:'a',CK_SEC:'b',TG_TOKEN:'t:1',TG_CHAT:'5',CLAUDE_CODE_OAUTH_TOKEN:''},config:{on:false}})");
const G=(await get('/_state')).gh;
ok('instalou na nuvem',ins.ok,JSON.stringify(ins).slice(0,200));
ok('segredos guardados criptografados',Object.keys(G.secrets).length==6&&!Object.values(G.secrets).some(v=>/tok|123/.test(Buffer.from(v,'base64').toString('latin1').slice(0,6))),Object.keys(G.secrets).join(','));
ok('programa e agenda enviados',['apex/run/apex.js','apex/run/apexcloud.js','apex/run/apexio.js','apex/run/trkx.js','.github/workflows/apex.yml','apex/config.json','apex/run/VERSION'].every(f=>G.files[f]));
ok('primeira checagem pedida',G.disp>=1);
// app <-> nuvem: ajustes, eventos e memoria
await ev("cfg.apex={gh:{repo:'u/apex',pat:'p',ok:1},mode:'cloud',tg:{tok:'t:1',chat:'5',ok:1}};0");
await ev("apxSave('on',true);0");await sl(2500);
const cf=JSON.parse(Buffer.from((await get('/_state')).gh.files['apex/config.json'].content,'base64').toString());
ok('ajustes vao para a nuvem sem chaves',cf.on===true&&!JSON.stringify(cf).includes('"pat"')&&!JSON.stringify(cf).includes('t:1'),JSON.stringify(cf).slice(0,120));
await ev("apxEvent({k:'lesson',t:'teste de licao'});0");await sl(1500);
const evs=JSON.parse(Buffer.from((await get('/_state')).gh.files['apex/events.json'].content,'base64').toString());
ok('evento enviado para a nuvem',evs.some(e=>e.k=='lesson'&&e.t=='teste de licao'));
// memoria da nuvem
await ev(`apxGhPut('memory.json',{v:1,hist:[],les:[{t:'da nuvem',at:Date.now()}],pend:[],last:{at:Date.now()-3*36e5,ok:true,n:2}},'t')`);
const mm=await ev("apxMem(true).then(m=>JSON.stringify([m.les.length,apxStat()]))");
ok('le memoria da nuvem e avisa se parou',/da nuvem|1/.test(mm)&&/não checa/.test(mm),mm);
await ev("apxCloudUpd();0");
await ev("apxRunNow();0");await sl(500);ok('checar agora chama a nuvem',(await get('/_state')).gh.disp>=2);
}catch(e){console.log('ERR',e)}app.exit(0)});
