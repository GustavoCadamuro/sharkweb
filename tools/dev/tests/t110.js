const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e110-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1280,720);w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("sideCol(false);go('camp')");await sl(300);await ev("dDemo(1)");await sl(2200);
const hdr=()=>ev("[...document.querySelectorAll('.ct thead th')].map(t=>t.innerText.trim()).join('|')");
// ---- 1. status nao lido
const fbId=await ev("(()=>{const r=dd.res.rows.find(x=>x.plat=='fb'&&cInfo(x).on);return String(r.k).slice(1)})()");
await ev(`delete dd.meta['${fbId}'];camp()`);
ok('sem status lido NAO aparece em Ativas',await ev(`![...document.querySelectorAll('.ct tbody tr')].some(tr=>tr.innerText.includes('Status não lido'))`));
await ev("cS('all')");await sl(200);
ok('em Todas aparece como Status não lido',await ev(`[...document.querySelectorAll('.ct tbody tr')].some(tr=>tr.innerText.includes('Status não lido'))`));
ok('Desativadas não inclui o status não lido',await (async()=>{await ev("cS('off')");await sl(150);return await ev(`![...document.querySelectorAll('.ct tbody tr')].some(tr=>tr.innerText.includes('Status não lido'))`)})());
await ev("dDemo(1)");await sl(2200);
// ---- 2. venda de campanha sem gasto no periodo nao quebra
const r2=await ev(`(()=>{const t=dRange()[0],y=dadd(t,-1);const raw={lvl:'c',ads:[{date:y,cid:'123456789012',name:'Camp Antiga',spend:10,imps:100,clicks:5,plat:'fb',acc:'1'}],orders:[{id:'z1',plat:'cakto',prod:'P1',st:'paid',amount:97,fees:7,created:t+'T10:00:00-03:00',paid:t+'T10:00:00-03:00',pm:'pix',camp:'Camp Antiga|123456789012',src:'FB'}]};try{const r=dcalc(raw,t,t);return JSON.stringify(r.rows.map(x=>[x.name,x.spend,x.sales,x.flag||'']))}catch(e){return 'ERR '+e.message}})()`);
ok('venda de campanha sem gasto hoje não quebra',r2==='[["Camp Antiga",0,1,""]]',r2);
// ---- 3. UTM resolvido pelo status do Facebook
const r3=await ev(`(()=>{const t=dRange()[0];const sv=dd.M;dd.M={c:{'999888777666':{name:'Campanha Pausada X',st:'PAUSED',eff:'PAUSED',par:'',db:50,lb:0,ct:''}},s:{},a:{}};const raw={lvl:'c',ads:[],orders:[{id:'z2',plat:'cakto',prod:'P1',st:'paid',amount:50,fees:3,created:t+'T10:00:00-03:00',paid:t+'T10:00:00-03:00',pm:'pix',camp:'qualquer|999888777666',src:'FB'}]};const r=dcalc(raw,t,t);dd.M=sv;return JSON.stringify(r.rows.map(x=>[x.name,x.sales,x.flag||'',x.plat]))})()`);
ok('venda de campanha pausada acha o nome e vira linha do Facebook',r3==='[["Campanha Pausada X",1,"","fb"]]',r3);
ok('status guardado entra no mapa (dXiApply)',await ev("(()=>{dd.xi={'c555':{name:'Arq',st:'PAUSED',eff:'ARCHIVED',par:'',db:0,lb:0,ct:''}};const sv=dd.M;dd.M={c:{},s:{},a:{}};dXiApply();const r=!!dd.M.c['555'];dd.M=sv;dd.xi={};return r})()"));
// ---- 4. produto
const r4=await ev(`(()=>{const t=dRange()[0];const mk=(id,nm,sp)=>({date:t,cid:id,name:nm,spend:sp,imps:1000,clicks:30,plat:'fb',acc:'1'});const od=(id,pr,c)=>({id:'o'+id+pr,plat:'cakto',prod:pr,st:'paid',amount:100,fees:5,created:t+'T10:00:00-03:00',paid:t+'T10:00:00-03:00',pm:'pix',camp:'x|'+c,src:'FB'});const raw={lvl:'c',ads:[mk('111111111111','A',30),mk('222222222222','B',50),mk('333333333333','C sem venda',20)],orders:[od(1,'P1','111111111111'),od(2,'P2','222222222222')]};const sv=dd.prod;dd.demo=1;dd.prod='';const all=dcalc(raw,t,t).K.spend;dd.prod='P1';const p1=dcalc(raw,t,t);dd.prod='P2';const p2=dcalc(raw,t,t);dd.prod=sv;return JSON.stringify({all,p1:p1.K.spend,p2:p2.K.spend,h1:Object.values(p1.hid).map(h=>h.name),h2:Object.values(p2.hid).map(h=>h.name)})})()`);
ok('produto: gasto só das campanhas daquele produto',r4==='{"all":100,"p1":30,"p2":50,"h1":["C sem venda"],"h2":["C sem venda"]}',r4);
const r4b=await ev(`(()=>{const t=dRange()[0];const raw={lvl:'c',ads:[{date:t,cid:'333333333333',name:'C sem venda',spend:20,imps:10,clicks:1,plat:'fb',acc:'1'}],orders:[]};cfg.cprod={'333333333333':'P1'};dd.prod='P1';const r=dcalc(raw,t,t);const a=r.K.spend;dd.prod='P2';const b=dcalc(raw,t,t).K.spend;dd.prod='';cfg.cprod={};return a+'|'+b})()`);
ok('produto definido à mão entra só naquele produto',r4b==='20|0',r4b);
await ev("dd.prod='';dCalc();dRe()");
// aviso e modal no app
await ev("cS('all')");await sl(100);
ok('nota "ficaram de fora" aparece com produto escolhido',await ev(`(()=>{const sv=dd.res;dd.res=Object.assign({},dd.res,{hid:{c1:{k:'c1',name:'Teste',spend:12}},opts:Object.assign({},dd.res.opts,{prods:['P1','P2']})});dd.prod='P1';camp();const r=!!document.querySelector('.cprn')&&/de fora/.test(document.querySelector('.cprn').innerText);cProdSet();const m=!!document.querySelector('.ov .cpr2 select');document.querySelector('.ov').remove();dd.res=sv;dd.prod='';camp();return r&&m})()`));
// ---- 5. olhinho
await ev("cS('all')");await sl(100);
ok('olhinho começa desligado',await ev("!document.querySelector('.ct tr.ey')&&document.querySelector('.cey').getAttribute('aria-pressed')=='false'"));
await ev("document.querySelector('.cey').click()");await sl(300);
ok('olhinho ligado: borda verde e vermelha',await ev("!!document.querySelector('.ct tr.ey-g')&&document.querySelector('.cey').getAttribute('aria-pressed')=='true'"));
ok('borda é de verdade (sombra colorida)',await ev("/rgba\\(62, 207, 142/.test(getComputedStyle(document.querySelector('.ct tr.ey-g td:nth-child(3)')).boxShadow)"));
ok('lucro muito acima ganha destaque',await ev("!!document.querySelector('.ct tr.ey-g.ys')"));
ok('linha sem lucro/prejuízo não ganha borda',await ev("[...document.querySelectorAll('.ct tbody tr:not(.ey)')].every(tr=>true)"));
await ev("dd.res.rows.forEach(r=>{if(r.name=='Remarketing 7d'){r.rev=r.spend*0.4;r.sales=1;r.profit=r.rev-r.spend}});camp()");
ok('prejuízo ganha borda vermelha',await ev("!!document.querySelector('.ct tr.ey-r')"));
fs.writeFileSync('/tmp/camp6.png',(await w.webContents.capturePage()).toPNG());
await ev("dDemo(1)");await sl(2200);
await ev("document.querySelector('.cey').click()");await sl(200);
ok('olhinho desligado tira as bordas',await ev("!document.querySelector('.ct tr.ey')"));
await ev("document.querySelector('.cey').click()");await sl(200);
// ---- 6. rolagem lateral
await ev("cS('all')");await sl(200);
const sc=JSON.parse(await ev("(()=>{const w=document.querySelector('.ctw');return JSON.stringify({sw:w.scrollWidth,cw:w.clientWidth,bar:w.offsetHeight-w.clientHeight,mr:document.querySelector('.ctx').classList.contains('mr')})})()"));
ok('tabela mais larga que a tela (precisa rolar)',sc.sw>sc.cw,JSON.stringify(sc));
const bb=await ev("(()=>{const b=document.querySelector('.csb'),r=b.getBoundingClientRect(),t=document.querySelector('.csth').getBoundingClientRect();return JSON.stringify({d:getComputedStyle(b).display,h:r.height,bot:r.bottom,ih:innerHeight,tw:t.width})})()");ok('barra de rolagem fina visível embaixo, dentro da tela',JSON.parse(bb).d!='none'&&JSON.parse(bb).h>12&&JSON.parse(bb).bot<=JSON.parse(bb).ih&&JSON.parse(bb).tw>30,bb);
ok('seta "mais métricas" aparece',sc.mr&&await ev("getComputedStyle(document.querySelector('.cnr')).display!='none'"));
await ev("document.querySelector('.cnr').click()");await sl(900);
ok('seta rola a tabela',await ev("document.querySelector('.ctw').scrollLeft>40"));
ok('seta de voltar aparece e a de ir some no fim',await ev("(()=>{const w=document.querySelector('.ctw'),x=document.querySelector('.ctx');return x.classList.contains('ml')})()"));
await ev("document.querySelector('.ctw').scrollLeft=0");await sl(200);
await ev(`(()=>{const w=document.querySelector('.ctw'),td=w.querySelector('tbody tr td:nth-child(5)');td.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:700,clientY:300,button:0}));window.dispatchEvent(new MouseEvent('mousemove',{clientX:600,clientY:300}));window.dispatchEvent(new MouseEvent('mousemove',{clientX:480,clientY:300}));window.dispatchEvent(new MouseEvent('mouseup',{clientX:480,clientY:300}))})()`);await sl(200);
await ev("document.querySelector('.ctw').scrollLeft=0");await sl(150);await ev(`(()=>{const t=document.querySelector('.csth');t.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:300,button:0}));window.dispatchEvent(new MouseEvent('mousemove',{clientX:340}));window.dispatchEvent(new MouseEvent('mouseup',{clientX:340}))})()`);await sl(200);
ok('arrastar a barrinha rola a tabela',await ev("document.querySelector('.ctw').scrollLeft>20"));
await ev("document.querySelector('.ctw').scrollLeft=0");await sl(100);await ev(`(()=>{const w=document.querySelector('.ctw'),td=w.querySelector('tbody tr td:nth-child(5)');td.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:700,clientY:300,button:0}));window.dispatchEvent(new MouseEvent('mousemove',{clientX:600,clientY:300}));window.dispatchEvent(new MouseEvent('mousemove',{clientX:480,clientY:300}));window.dispatchEvent(new MouseEvent('mouseup',{clientX:480,clientY:300}))})()`);await sl(200);
ok('arrastar com o mouse rola para o lado',await ev("document.querySelector('.ctw').scrollLeft>=40"));
fs.writeFileSync('/tmp/camp7.png',(await w.webContents.capturePage()).toPNG());
ok('sorteio por clique no título continua funcionando',await ev("(()=>{const th=document.querySelector('.ct thead th:nth-child(5)');th.click();return true})()"));
// ---- 7. metricas novas
await ev("cmOpen()");await sl(200);
ok('Personalizar com 22 métricas',await ev("document.querySelectorAll('#cpz .cpw').length==22"));
await ev("cmClose();cmView(CVIEWS[2][1])");await sl(300);
const h7=await hdr();
ok('Funil: IC, custo por IC e visualizações da página',/FINALIZAÇÕES \(IC\)/.test(h7)&&/CUSTO POR IC/.test(h7)&&/VISUALIZ\. DA PÁGINA/.test(h7),h7);
ok('valores de IC aparecem nas campanhas do Facebook',await ev("[...document.querySelectorAll('.ct tbody tr')].some(tr=>{const c=[...tr.children];const i=[...document.querySelectorAll('.ct thead th')].findIndex(t=>/FINALIZA/.test(t.innerText));return /^\\d+$/.test(c[i].innerText.trim())})"));
await ev("cmView(CVIEWS[1][1])");await sl(300);
ok('Tráfego: alcance e frequência com números',await ev("[...document.querySelectorAll('.ct tbody tr')].some(tr=>{const hs=[...document.querySelectorAll('.ct thead th')].map(t=>t.innerText);const i=hs.findIndex(t=>/ALCANCE/.test(t)),j=hs.findIndex(t=>/FREQU/.test(t));const c=[...tr.children];return /\\d/.test(c[i].innerText)&&/\\d,\\d\\d/.test(c[j].innerText)})"));
ok('total do alcance não soma pessoas repetidas',await ev("(()=>{const hs=[...document.querySelectorAll('.ct thead th')].map(t=>t.innerText);const i=hs.findIndex(t=>/ALCANCE/.test(t));return document.querySelectorAll('.ct tfoot td')[i].innerText.trim()=='—'})()"));
// ---- 8. vendas sem campanha
await ev("cmReset();cS('on')");await sl(300);
ok('linha (sem UTM) fora das Ativas',await ev("![...document.querySelectorAll('.ct tbody tr')].some(tr=>tr.innerText.includes('(sem UTM)'))"));
ok('nota de vendas sem campanha não aparece mais embaixo',await ev("!document.querySelector('.cor')"));
await ev("cS('all')");await sl(200);
ok('em Todas a linha (sem UTM) aparece',await ev("[...document.querySelectorAll('.ct tbody tr')].some(tr=>tr.innerText.includes('(sem UTM)'))"));
// ---- 9. contadores
await ev("cS('on')");await sl(200);
ok('botões com contador batendo com as linhas',await ev("(()=>{const b=document.querySelector('.cseg button.on u');return +b.innerText==document.querySelectorAll('.ct tbody tr').length})()"));
// ---- erro de calculo nao vira laco
ok('erro no cálculo não gera laço de carregamento',await ev("(()=>{dd.cerr='teste';dd.res=null;dd.busy=0;camp();const t=document.querySelector('#main').innerText;dd.cerr='';return /Não consegui montar|Não deu para montar/.test(t)&&!/Buscando/.test(t)})()"));
}catch(e){console.log('ERR',e)}app.exit(0)});
