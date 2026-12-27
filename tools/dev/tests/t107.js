const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e107-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1500,1300);w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const rows=()=>ev("document.querySelectorAll('.ct tbody tr').length");
ok('menu: Dashboard, Campanhas, Raio-x, Páginas, Produtos, Vendas, Criativos (v63.154)',await ev("(()=>{const n=[...document.querySelectorAll('#side .nav')].map(x=>x.dataset.v);return n[0]=='dash'&&n[1]=='camp'&&n[2]=='rx'&&n[3]=='list'&&n[4]=='prod'&&n[5]=='vnd'&&n[6]=='cri'})()"));
ok('Campanhas logo abaixo',await ev("document.querySelectorAll('#side .nav')[1].dataset.v=='camp'"));
// ---- padrão ao entrar
await ev("dd.per='30';dd.prod='x';cst='all';cf='bleed';go('camp')");await sl(300);
ok('ao entrar: período Hoje',await ev("dd.per=='0'"));ok('ao entrar: status Ativas',await ev("cst=='on'"));ok('ao entrar: resultado Todos e produto limpo',await ev("cf=='all'&&dd.prod==''"));
await ev("dDemo(1)");await sl(1800);
ok('linhas aparecem',await rows()>2,await rows());
ok('Ativas: nenhuma pausada na lista',await ev("document.querySelectorAll('.ct tbody tr.paused').length==0"));
ok('Ativas: toggle amarelo só na linha com erro',await ev("[...document.querySelectorAll('.ct tbody .tg.warn')].every(t=>t.closest('tr').querySelector('.cer'))"));
ok('Ativas: toggles ligados',await ev("[...document.querySelectorAll('.ct tbody .tg input')].every(x=>x.checked)"));
ok('Ativas: nenhum texto Pausada',await ev("!/Pausada|Sem conjuntos/.test(document.querySelector('.ct tbody').innerText)"));
ok('resumo com 5 cartões',await ev("document.querySelectorAll('.cst>div').length==5"));
ok('comparação vs ontem',await ev("/vs ontem/.test(document.querySelector('.cst').innerText)"),await ev("document.querySelector('.cst').innerText.replace(/\\n/g,' | ')"));
// ---- Todas / Desativadas
await ev("cS('all')");await sl(200);
ok('Todas: mostra pausada com toggle desligado',await ev("[...document.querySelectorAll('.ct tbody tr.paused')].some(tr=>/Pausada/.test(tr.innerText)&&!tr.querySelector('.tg input').checked)"));
ok('Todas: campanha ligada sem conjuntos ativos aparece em amarelo',await ev("[...document.querySelectorAll('.ct tbody tr.paused')].some(tr=>/Conjuntos desligados/.test(tr.innerText)&&tr.querySelector('.tg.warn'))"));
ok('Todas: ativas vêm primeiro',await ev("!document.querySelector('.ct tbody tr').classList.contains('paused')"));
await ev("cS('off')");await sl(200);
ok('Desativadas: só não rodando',await ev("[...document.querySelectorAll('.ct tbody tr')].every(tr=>tr.classList.contains('paused')||!tr.querySelector('.tg'))&&document.querySelectorAll('.ct tbody tr.paused').length>=2"));
await ev("cS('on')");await sl(200);
// ---- sem -/+ e orçamento
ok('sem botões − e +',await ev("!document.querySelector('.rb')&&!/[−+]\\s?20%/.test(document.querySelector('.ct').innerText)"));
await ev("document.querySelector('a.bv').click()");await sl(300);const cur=await ev("+document.querySelector('#dbv').value");ok('clicar no orçamento abre a janela',cur>0,cur);
await ev("[...document.querySelectorAll('.cbq button')].find(b=>b.dataset.p=='20').click()");ok('atalho +20% preenche',Math.abs(await ev("+document.querySelector('#dbv').value")-cur*1.2)<0.02);
ok('+20% não avisa reinício',await ev("!/reiniciar/.test(document.querySelector('#dbw').innerText)"));
await ev("document.querySelector('#dbv').value='"+(cur*1.5)+"';document.querySelector('#dbv').dispatchEvent(new Event('input'))");ok('aviso acima de 20%',await ev("/reiniciar/.test(document.querySelector('#dbw').innerText)"));
await ev("document.querySelector('#dby').click()");await sl(500);
ok('orçamento salvo',await ev("Object.values(dd.meta).some(m=>Math.abs(m.db-"+cur*1.5+")<0.02)"));
ok('aviso com Desfazer',await ev("document.querySelector('#snk.on')&&/Desfazer/.test(document.querySelector('#snk').innerText)"));
ok('histórico guardou',await ev("(cfg.chist||[]).length==1&&cfg.chist[0].w=='b'"));
await ev("document.querySelector('#snk button').click()");await sl(500);
ok('desfazer volta o orçamento',await ev("Object.values(dd.meta).some(m=>Math.abs(m.db-"+cur+")<0.02)&&(cfg.chist||[]).length==2&&cfg.chist[0].u==1"));
// ---- ligar / pausar com desfazer
await ev("cmSave({shield:false})");
const id0=await ev("Object.keys(dd.meta).find(k=>dd.meta[k].run=='on')");
await ev("dToggle('"+id0+"',false,null)");await sl(400);ok('pausar',await ev("dd.meta['"+id0+"'].eff=='PAUSED'"));
ok('pausar mostra Desfazer',await ev("/Desfazer/.test(document.querySelector('#snk').innerText)"));
await ev("document.querySelector('#snk button').click()");await sl(400);ok('desfazer religa',await ev("dd.meta['"+id0+"'].eff=='ACTIVE'&&dd.meta['"+id0+"'].run=='on'"));
// ---- alinhamento (centro do texto do título x centro do valor)
ok('títulos alinhados com os valores',await ev("(()=>{const th=[...document.querySelectorAll('.ct thead th')],tr=document.querySelector('.ct tbody tr'),td=[...tr.children];let bad=[];th.forEach((h,i)=>{if(i<2||i==th.length-1)return;const r1=document.createRange();const tn=h.querySelector('.tl')?h.querySelector('.tl').firstChild:h.firstChild;r1.selectNodeContents(tn||h);const a=r1.getBoundingClientRect(),r2=document.createRange();r2.selectNodeContents(td[i]);const b=r2.getBoundingClientRect();if(!b.width)return;const d=Math.abs((a.left+a.right)/2-(b.left+b.right)/2);if(d>3)bad.push(h.innerText+':'+Math.round(d))});return bad.join(',')||true})()"));
console.log('INFO largura tabela',await ev("document.querySelector('.ctw').scrollWidth+' x '+document.querySelector('.ctw').clientWidth"));ok('cabeçalho e total fixos',await ev("getComputedStyle(document.querySelector('.ct th')).position=='sticky'&&getComputedStyle(document.querySelector('.ct tfoot td')).position=='sticky'"));
// ---- Personalizar
await ev("cmOpen()");await sl(200);ok('painel abre',await ev("!!document.querySelector('#cpz .cpw')&&document.querySelectorAll('#cpz .cpw').length==22"));
const hdr=()=>ev("[...document.querySelectorAll('.ct thead th')].map(h=>h.innerText.trim()).filter(Boolean).join('|')");
ok('padrão tem CPM, CTR e CPC',/CPM/.test(await hdr())&&/CTR/.test(await hdr())&&/CPC/.test(await hdr()),await hdr());
await ev("cmTog('rev',false)");ok('desligar Faturamento',!/FATURAMENTO/i.test(await hdr()));
await ev("cmTog('roi',true)");ok('ligar ROI',/ROI/.test(await hdr()));
const h1=await hdr();await ev("cmMv('roi',-1)");const h2=await hdr();ok('subir ROI muda a ordem',h1!=h2&&h2.indexOf('ROI')<h1.indexOf('ROI'));
await ev("cmDs({dataTransfer:{setData(){}}},'cpc');cmDp({preventDefault(){}},'spend')");ok('arrastar CPC para antes do Gasto',(await hdr()).indexOf('CPC')<(await hdr()).indexOf('GASTO')||(await hdr()).toUpperCase().indexOf('CPC')<(await hdr()).toUpperCase().indexOf('GASTO'),await hdr());
await ev("cmView(['spend','profit'])");ok('jeito pronto aplica',(await hdr()).split('|').length==3,await hdr());
await ev("cmView(CVIEWS[3][1])");ok('Completo mostra tudo',(await hdr()).split('|').length>=21);
await ev("cmAddView();document.querySelector('#cvn').value='Meu jeito';cmSaveView()");ok('salvar jeito',await ev("cmCfg().views.length==1&&cmCfg().views[0].n=='Meu jeito'"));
await ev("cmReset()");ok('voltar ao padrão',await ev("JSON.stringify(cmCfg().cols)==JSON.stringify(CDEF)"));
await ev("cmDens('c')");ok('linhas compactas',await ev("!!document.querySelector('.ctw.cp')"));await ev("cmDens('n')");
await ev("cmMaxSet('25')");ok('CPA máximo pinta o CPA',await ev("document.querySelectorAll('.ct td.cgd,.ct td.cbd').length>0"));await ev("cmMaxSet('')");
fs.writeFileSync('/tmp/camp3.png',(await w.webContents.capturePage()).toPNG());
await ev("cmClose()");
// ---- navegar: conjuntos / anúncios / drill
await ev("dLvl('s')");await sl(1500);ok('conjuntos',await ev("dd.lvl=='s'&&!!document.querySelector('.ct')"));
await ev("dLvl('a')");await sl(1500);ok('anúncios sem coluna Orçamento',await ev("!/ORÇAMENTO/i.test(document.querySelector('.ct thead').innerText)"));
await ev("dLvl('c')");await sl(1500);
await ev("cDrill('"+id0+"')");await sl(1500);ok('drill abre conjuntos da campanha',await ev("dd.lvl=='s'&&!!document.querySelector('.cchip')"));await ev("cDrillX()");await sl(200);ok('ver todos remove o filtro',await ev("!document.querySelector('.cchip')"));
await ev("dLvl('c')");await sl(1500);
// ---- histórico e erros
await ev("cHist()");await sl(200);ok('histórico abre',await ev("/Orçamento de|Pausou|Ligou/.test(document.querySelector('.ov').innerText)"));await ev("document.querySelector('.ov').remove()");
ok('erro amigável: permissão',await ev("/ads_management/.test(fbErr('(#200) permission denied'))"));ok('erro amigável: limite',await ev("/pausa/.test(fbErr('(#17) User request limit reached'))"));
// ---- status real (conta de verdade, sem demo)
const t=await ev(`(()=>{const M={c:{C1:{eff:'ACTIVE',st:'ACTIVE'},C2:{eff:'ACTIVE',st:'ACTIVE'},C3:{eff:'ACTIVE',st:'ACTIVE'},C4:{eff:'PAUSED',st:'PAUSED'}},s:{S1:{eff:'PAUSED',st:'PAUSED',par:'C1'},S2:{eff:'ACTIVE',st:'ACTIVE',par:'C2'},S3:{eff:'ACTIVE',st:'ACTIVE',par:'C3'}},a:{A1:{eff:'PAUSED',st:'PAUSED',par:'S2'},A2:{eff:'ACTIVE',st:'ACTIVE',par:'S3'}}};dRun(M);return M.c.C1.run+'|'+M.c.C2.run+'|'+M.c.C3.run+'|'+M.c.C4.run+'|'+M.s.S2.run+'|'+M.s.S3.run})()`);
ok('status real: ligada sem conjunto ativo = idle; sem anúncio ativo = idle; com anúncio = on',t=='idle|idle|on||idle|on',t);
// ---- sair e voltar
await ev("cS('all');dd.per='7'");await ev("go('dash')");await sl(300);ok('dashboard volta ao período dele',await ev("dd.per=='30'&&dd.lvl=='c'"));
await ev("go('camp')");await sl(300);ok('voltar às campanhas lembra o filtro (Todas) e o período',await ev("dd.per=='0'&&cst=='all'"));
// ---- menu
await ev("sideCol(true)");await sl(300);ok('menu recolhe',await ev("document.querySelector('#side').getBoundingClientRect().width<90"));ok('menu recolhido sem texto vazando',await ev("[...document.querySelectorAll('#side .nav')].every(n=>n.getBoundingClientRect().width<=70)"));fs.writeFileSync('/tmp/camp2.png',(await w.webContents.capturePage()).toPNG());await ev("sideCol(false)");await sl(300);ok('menu reabre',await ev("document.querySelector('#side').getBoundingClientRect().width>150"));
await sl(1500);fs.writeFileSync('/tmp/camp1.png',(await w.webContents.capturePage()).toPNG());
await ev("go('dash')");await sl(500);ok('produto restaurado no dashboard',await ev("dd.prod=='x'"));await ev("dd.prod='';dFilt('prod','')");await sl(800);console.log('DBG',await ev("JSON.stringify({cerr:dd.cerr,res:!!dd.res,busy:dd.busy,demo:dd.demo,view:view,ads:dd.raw&&dd.raw.ads&&dd.raw.ads.length,ord:dd.raw&&dd.raw.orders&&dd.raw.orders.length,per:dd.per,rng:dRange(),prod:dd.prod,plat:dd.plat,acc:dd.acc,sp:dd.sp,K:dd.res.K.spend,tbl:!!document.querySelector('.dx table.dt'),mel:/Melhores campanhas/i.test(document.querySelector('#main').innerText),rows:dd.res.rows.length,lvl:dd.lvl,sp:dd.res.rows.map(r=>r.name+':'+r.spend+':'+r.sales).join(' / ')})"));ok('dash sem tabela de campanhas',await ev("!document.querySelector('.dx table.dt')&&/Melhores campanhas/i.test(document.querySelector('#main').innerText)"));
}catch(e){console.log('ERR',e)}app.exit(0)});
