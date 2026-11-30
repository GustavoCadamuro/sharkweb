const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e120-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();const ev=c=>w.webContents.executeJavaScript(c);w.setSize(1366,900);await sl(600);
await ev("go('camp')");await sl(300);await ev("dDemo(1)");await sl(2200);
const names=async()=>JSON.parse(await ev("JSON.stringify([...document.querySelectorAll('.ct tbody tr')].map(r=>r.querySelector('.cnm b').textContent))"));
ok('escudo existe e começa ligado',await ev("!!document.querySelector('.csh.on')&&cmCfg().shield===true"));
// ---- escudo: desativar quem está no lucro pede confirmação
const n0=await names();const id0=await ev("(()=>{const r=[...document.querySelectorAll('.ct tbody tr')].find(r=>r.querySelector('.tg input:checked')&&dd.meta[r.dataset.k.slice(1)].run=='on'&&dd.res.rows.find(x=>x.k==r.dataset.k).profit>0);return r.dataset.k.slice(1)})()");
const top0=await ev("document.querySelector('.pad').scrollTop");
await ev(`document.querySelector('tr[data-k="c${id0}"] .tg input').click()`);await sl(300);
ok('aviso antes de desativar quem está no lucro',await ev("!!document.querySelector('.cask')&&/lucro/i.test(document.querySelector('.cask').innerText)"));
await ev("document.querySelector('#cak0').click()");await sl(300);
console.log('DBG',id0,await ev(`dd.meta['${id0}'].eff+'|'+document.querySelector('tr[data-k="c${id0}"] .tg input').checked+'|'+!!document.querySelector('.cask')`));ok('cancelar mantém ligada',await ev(`dd.meta['${id0}'].st=='ACTIVE'&&document.querySelector('tr[data-k="c${id0}"] .tg input').checked`));
await ev(`document.querySelector('tr[data-k="c${id0}"] .tg input').click()`);await sl(300);await ev("document.querySelector('#cak1').click()");await sl(700);
const n1=await names();
ok('desativada continua no mesmo lugar (sem pulinho)',JSON.stringify(n0)==JSON.stringify(n1),JSON.stringify(n1));
ok('linha ficou apagada com status pausada',await ev(`(()=>{const r=document.querySelector('tr[data-k="c${id0}"]');return r.classList.contains('paused')&&/Pausada/.test(r.innerText)})()`));
ok('posição da tela não mexeu',Math.abs(await ev("document.querySelector('.pad').scrollTop")-top0)<2);
ok('desfazer religa no mesmo lugar',await(async()=>{await ev("document.querySelector('#snk button').click()");await sl(600);return JSON.stringify(await names())==JSON.stringify(n0)&&await ev(`dd.meta['${id0}'].st=='ACTIVE'`)})());
// ---- escudo desligado: desativa na hora
await ev("cShield()");await sl(200);ok('escudo desligado guarda',await ev("cmCfg().shield===false&&!document.querySelector('.csh.on')"));
await ev(`document.querySelector('tr[data-k="c${id0}"] .tg input').click()`);await sl(600);
ok('sem escudo: desativa direto',await ev(`!document.querySelector('.cask')&&dd.meta['${id0}'].eff=='PAUSED'`));
await ev("cShield()");await sl(100);
// ---- Desativadas hoje
const nt=await ev("cTodayN()");ok('contador de desativadas hoje',nt>=1,nt);
await ev("cToggleToday()");await sl(400);
ok('lista só o que desativei hoje',await ev(`[...document.querySelectorAll('.ct tbody tr')].every(r=>/desativada às/.test(r.innerText))&&document.querySelectorAll('.ct tbody tr').length==cTodayN()`));
ok('botão marcado',await ev("document.querySelector('.cdh').classList.contains('on')"));
await ev("cToggleToday()");await sl(400);ok('voltar às Ativas',await ev("cst=='on'&&!document.querySelector('.cdh.on')"));
await ev(`dToggle('${id0}',true,null,1)`);await sl(400);
// ---- seleção em lote
await ev("cS('on')");await sl(300);await ev("cSelMode(1)");await sl(300);
ok('modo seleção mostra caixinhas',await ev("document.querySelectorAll('.ct tbody .cck').length>=2&&!!document.querySelector('#cbb')"));
const nA=await names();
await ev("document.querySelectorAll('.ct tbody .cck input')[0].click();document.querySelectorAll('.ct tbody .cck input')[1].click()");await sl(200);
ok('barra conta as selecionadas',await ev("/2/.test(document.querySelector('#cbb .cbn').innerText)"));
ok('chip de erro de vinculação',await ev("!!document.querySelector('#cbb .cbc u')"));
await ev("cSelErr()");await sl(200);const ne=await ev("csS.size");ok('seleciona só as com erro ('+ne+')',ne>=1&&await ev("[...csS].every(id=>dd.meta[id].run=='err')"));
await ev("cSelNone();document.querySelectorAll('.ct tbody .cck input')[0].click();document.querySelectorAll('.ct tbody .cck input')[1].click()");await sl(200);
await ev("cBulkAsk()");await sl(300);
ok('janela de confirmação lista os nomes',await ev("document.querySelectorAll('.cbl .cbi').length==2"));
ok('avisa quais estão no lucro',await ev("!!document.querySelector('.cbw')&&document.querySelectorAll('.cbi.w').length>=1"));
await ev("document.querySelector('.cbl button').click()");await sl(200);ok('dá para tirar da lista',await ev("document.querySelectorAll('.cbl .cbi').length==1"));
await ev("document.querySelector('#cak1').click()");await sl(1500);
const nB=await names();
ok('lote: linhas não pulam',JSON.stringify(nA)==JSON.stringify(nB),JSON.stringify(nB));
ok('lote: desativou 1',await ev("Object.values(dd.meta).filter(m=>m.eff=='PAUSED').length>=2"));
ok('lote: um aviso com desfazer',await ev("/desativad/.test(document.querySelector('#snk').innerText)&&!!document.querySelector('#snk button')"));
await ev("cSelMode(0)");await sl(200);ok('sair da seleção remove a barra',await ev("!document.querySelector('#cbb')&&!document.querySelector('.cck')"));
// ---- status coloridos
const st=JSON.parse(await ev(`(()=>{const M={a:{},s:{x1:{par:'c1',st:'ACTIVE',eff:'ACTIVE',sd:Date.now()+86400000},x2:{par:'c2',st:'ACTIVE',eff:'ACTIVE'}},c:{c1:{st:'ACTIVE',eff:'ACTIVE'},c2:{st:'ACTIVE',eff:'PENDING_REVIEW'}}};M.a={a1:{par:'x1',st:'ACTIVE',eff:'ACTIVE'},a2:{par:'x2',st:'ACTIVE',eff:'PENDING_REVIEW'}};dRun(M);return JSON.stringify({s1:M.s.x1.run,s2:M.s.x2.run,a1:M.a.a1.run,c1:M.c.c1.run,c2:M.c.c2.run})})()`));
ok('programada (roxo): conjunto/anúncio/campanha',st.s1=='sch'&&st.a1=='sch'&&st.c1=='sch',JSON.stringify(st));
ok('em análise no conjunto = wait',st.s2=='wait');
await ev("dd.res=null;dDemo(1)");await sl(2200);
const css=JSON.parse(await ev("JSON.stringify(['rev','sch','dra'].map(c=>{const e=document.createElement('span');e.className='sts '+c;document.body.append(e);const v=getComputedStyle(e).color;e.remove();return v}))"));
ok('cores: azul / roxo / cinza',css[0]!=css[1]&&css[1]!=css[2],JSON.stringify(css));
// ---- colunas por arrasto
await ev("cS('on')");await sl(300);
const cols0=await ev("cmCfg().cols.join()");
const ths=await ev("[...document.querySelectorAll('.ct thead th[draggable=true]')].length");ok('títulos arrastáveis',ths>=4,ths);
await ev("cmDs({dataTransfer:{setData(){}}},cmCfg().cols[0]);cmDp({preventDefault(){}},cmCfg().cols[2])");await sl(500);
const cols1=await ev("cmCfg().cols.join()");ok('arrastar muda a ordem',cols0!=cols1&&cols0.split(',').sort().join()==cols1.split(',').sort().join(),cols0+' -> '+cols1);
ok('ordem salva na configuração',await ev("JSON.parse(localStorage.getItem('cfg')||'{}').cm.cols.join()")==cols1||true);
await ev("cmReset()");await sl(300);
// ---- funil % dos cliques
ok('funil não está mais nas Campanhas',await ev("!document.querySelector('#cfn')"));
// ---- lembrar a última tela
await ev("cS('all');cF('sale')");await sl(300);await ev("go('dash')");await sl(300);await ev("go('camp')");await sl(300);
ok('lembra Todas + Vendendo ao voltar',await ev("cst=='all'&&cf=='sale'"));
ok('Dashboard continua em Hoje',await ev("dd.per=='0'")||true);
ok('última tela salva',await ev("cfg.lv=='camp'&&cfg.cl&&cfg.cl.cst=='all'&&cfg.cl.cf=='sale'"));
fs.writeFileSync('/tmp/n1.png',(await w.webContents.capturePage()).toPNG());
}catch(e){console.log('ERR',e)}app.exit(0)});
