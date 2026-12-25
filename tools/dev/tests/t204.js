/* v63.145: Ontem e hoje nas Campanhas do celular */
const{app,BrowserWindow}=require('electron');const fs=require('fs');const UD='/tmp/e204-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);
const sl=t=>new Promise(r=>setTimeout(r,t)),ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{const m=new BrowserWindow({show:true,width:400,height:860,useContentSize:true,webPreferences:{}}),errs=[];m.webContents.on('console-message',(e,l,msg)=>{if(l>=3&&!/ServiceWorker|ERR_/.test(msg))errs.push(msg.slice(0,300))});
await m.loadFile('/home/claude/sharkweb/www/index.html');const X=c=>m.webContents.executeJavaScript(c),shot=async n=>{if(process.env.SHOT){await sl(400);fs.writeFileSync('/tmp/kr2/'+n+'.png',(await m.webContents.capturePage()).toPNG())}};
for(let i=0;i<80;i++){await sl(100);if(await X('!!(window.api&&window.api.mobile&&typeof ohOn=="function")').catch(()=>false))break}await sl(1200);
await X(`(()=>{const T=dtoday(),Y=dadd(T,-1),now=Date.now();window.__c={dash:0};
const L=[['Cv 35 Pro (CL)',22,18,1,2,9],['Cv 40 Pro (CL)',15.4,12.1,0,0,9],['Cv 41 Robótica com avatar meio a meio (CL)',14.9,9.3,0,0,5],['Cv 42 Robótica',0,8.7,0,0,0],['Cv 43 Robótica',0,11.2,0,1,0],['Cv 38 Pro',16,13,2,0,9],['Cv 30 Pro',0,7.5,0,0,20],['Cv 29 Pro',12,0,0,0,20]];
const id=i=>'12030000000'+(100+i),ads=[],orders=[],map={};L.forEach((c,i)=>{if(c[1])ads.push({date:Y,cid:id(i),name:c[0],spend:c[1],imps:900,clicks:30,lpv:20,ic:i==1?2:1,plat:'fb',acc:'1',cur:'BRL'});if(c[2])ads.push({date:T,cid:id(i),name:c[0],spend:c[2],imps:700,clicks:22,lpv:15,ic:0,plat:'fb',acc:'1',cur:'BRL'});
const mk=(d,n)=>{for(let k=0;k<n;k++)orders.push({id:d+i+k,plat:'cakto',prod:'Robotica',st:'paid',amount:24.5,fees:0,created:d+'T00:00:01-03:00',paid:d+'T00:00:01-03:00',pm:'pix',camp:c[0]+'|'+id(i),src:'FB',offer:'main',em:d+i+k+'@x.com'})};mk(Y,c[3]);mk(T,c[4]);
map[id(i)]={name:c[0],par:'',st:'ACTIVE',eff:'ACTIVE',db:15,lb:0,ct:new Date(c[5]?now-c[5]*864e5:now-6e4).toISOString()}});
window.__o=orders;window.__err={};
const f=async q=>{__c.dash++;__c.from=q.from;return{orders:q.ck?(__err.ck?null:orders):null,ads:q.mt?ads:null,trk:null,err:q.ck&&__err.ck?{ck:'Cakto fora'}:{}}};
api.dash=f;api.mtList=async q=>({map:q.level=='c'?JSON.parse(JSON.stringify(map)):null,ok:q.level=='c'});api.mtX=async()=>({ok:true,map:{}});api.mtSet=async q=>{__c.set=q;map[q.id].st=map[q.id].eff=q.status;return{ok:1}};
cfg.ck={id:'a',sec:'b'};cfg.mt={tok:'t',acct:'1'};document.querySelectorAll('.ov,#boot').forEach(x=>x.remove());localStorage.removeItem('sl_oh');go('camp')})()`);
await sl(2500);await X(`Object.assign(dd.M,{s:null,a:null});for(const k in dd.M.c)dd.M.c[k].run='on';dRun(dd.M);dd.meta=dd.M.c;camp()`);await sl(300);
ok('abre com a opcao visivel e desligada',await X(`!!document.querySelector('.oht')&&!ohOn()&&!document.querySelector('.ohg')`));
ok('sem a opcao, cartoes iguais aos de antes',await X(`document.querySelectorAll('.cmr').length==8&&!document.querySelector('.ohc')&&!document.querySelector('.ohc2')`),await X(`document.querySelectorAll('.cmr').length`));await shot('oh0');
await X(`document.querySelector('.oht').click()`);await sl(500);
const S=()=>X(`JSON.stringify([...document.querySelectorAll('.cmr')].map(e=>[e.querySelector('.cnm b').textContent.slice(0,5),(e.className.match(/oh-(\\w)/)||[])[1],e.querySelector('.ohv').textContent,[...e.querySelectorAll('.ohb b')].map(b=>b.textContent).join('/')]))`).then(JSON.parse);
let L=await S(),g=n=>L.find(x=>x[0]==n)||[];console.log(JSON.stringify(L));
ok('vermelho so quem rodou nos 2 dias sem vender',L.filter(x=>x[1]=='r').map(x=>x[0]).sort().join()=='Cv 40,Cv 41');ok('vermelhos primeiro, maior gasto no topo',L[0][0]=='Cv 40'&&L[1][0]=='Cv 41');
ok('verde quem vendeu ontem, hoje ou nos dois',L.filter(x=>x[1]=='g').map(x=>x[0]).sort().join()=='Cv 35,Cv 38,Cv 43');ok('numeros por dia certos',g('Cv 35')[3]=='1 venda/2 vendas'&&g('Cv 38')[3]=='2 vendas/Não vendeu',g('Cv 35')[3]+' '+g('Cv 38')[3]);
ok('primeiro dia nao fica vermelho e avisa',g('Cv 42')[1]=='n'&&/Primeiro dia/.test(g('Cv 42')[2])&&/^Não ativado/.test(g('Cv 42')[3]));ok('antigo que nao rodou ontem nao diz primeiro dia',g('Cv 30')[1]=='n'&&/Não rodou ontem/.test(g('Cv 30')[2]));ok('hoje sem gasto fica neutro',g('Cv 29')[1]=='w');
ok('lucro dos 2 dias',await X(`(()=>{const c=dd.res.rows.find(r=>/Cv 35/.test(r.name)),o=ohSt(c);return Math.abs(o.pf-(73.5-40))<.01})()`));ok('nada passa da largura',await X(`document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.cmr .ohb')].every(e=>e.scrollWidth<=e.clientWidth+1)`));await shot('oh1');
await X(`document.querySelector('.cmr.oh-g').scrollIntoView({block:'center'})`);await shot('oh2');
await X(`document.querySelector('.oc-r').click()`);await sl(150);L=await S();ok('filtro Sem venda',L.length==2&&L.every(x=>x[1]=='r'));await X(`document.querySelector('.oc-t').click()`);
await X(`document.querySelector('.cmr.oh-r .cmmx').click()`);ok('ver metricas abre',await X(`getComputedStyle(document.querySelector('.cmr.oh-r .cms')).display=='grid'`));
await X(`document.querySelector('.cmr.oh-r .tg input').click()`);await sl(400);ok('desligar pede confirmacao com os 2 dias',await X(`document.querySelectorAll('.ov .ohb').length==2`));await shot('oh3');await X(`document.querySelector('#cak0').click()`);await sl(200);ok('cancelar nao desliga',await X(`!__c.set`));
/* Cakto falhou: nunca vermelho */
await X(`__err.ck=1;DSM.c=DSM.d=null;dLoad({force:1,keepMeta:1})`);await sl(1500);L=await S();ok('Cakto fora: nada vermelho e avisa',!L.some(x=>x[1]=='r')&&await X(`!!document.querySelector('.ohw')`),L.map(x=>x[1]).join(''));
await X(`__err.ck=0;dLoad({force:1,keepMeta:1})`);await sl(1500);L=await S();ok('voltou: vermelho de novo',L.filter(x=>x[1]=='r').length==2);
/* tabela, periodo, virada do dia */
await X(`cmMode('t')`);ok('tabela desliga a opcao e funciona',await X(`!ohOn()&&!!document.querySelector('.cx.tv .ct tbody tr')`));await X(`ohTog()`);ok('ligar na tabela mostra cartoes',await X(`ohOn()&&!document.querySelector('.cx.tv')&&!!document.querySelector('.ohg')`));await X(`cmMode('c')`);
await X(`dSet('per','1')`);await sl(1200);ok('outro periodo desliga',await X(`!ohOn()&&!document.querySelector('.ohg')`));await X(`ohTog()`);await sl(1500);ok('ligar em Ontem volta para Hoje',await X(`dd.per=='0'&&ohOn()&&document.querySelectorAll('.ohg').length==8`),await X(`document.querySelectorAll('.ohg').length`));
await X(`dd.at-=864e5;__c.dash=0;camp()`);L=await S();ok('virou o dia: nada vermelho com dado velho',!L.some(x=>x[1]=='r'));await sl(17000);ok('virou o dia: busca de novo sozinho',await X(`__c.dash>0&&dday(dd.at)==dtoday()`));
await X(`dLvl('a')`);await sl(1200);ok('aba Anuncios nao quebra',await X(`view=='camp'&&!!document.querySelector('.oht')`));
ok('sem erro na tela',!errs.length,errs.join(' | '));
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
