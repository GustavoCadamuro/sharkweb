const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e125-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});
const ev=c=>w.webContents.executeJavaScript(c);w.setSize(1500,820);await sl(600);
await ev("go('camp')");await sl(300);await ev("dDemo(1)");await sl(2200);
// ordem por lucro
const pr=JSON.parse(await ev("JSON.stringify([...document.querySelectorAll('.ct tbody tr')].map(r=>r.querySelector('.lc')&&r.querySelector('.lc').innerText))"));console.log(pr.join(' | '));
const nums=pr.map(t=>t==null||t=='—'?null:parseFloat(t.replace(/[^\d,\-]/g,'').replace(',','.'))).filter(x=>x!==null);
ok('lucro em ordem decrescente',nums.every((v,i)=>i==0||nums[i-1]>=v),nums.join(','));
// ordem por clique e voltar entrando de novo
await ev("cSort('clicks')");await sl(200);ok('ordenou por cliques',await ev("dd.sort=='clicks'"));
await ev("go('dash')");await sl(300);await ev("go('camp')");await sl(600);
ok('ao voltar, lucro de novo',await ev("dd.sort=='profit'&&dd.dir==-1"));
// modal de cores
ok('botão cores existe',await ev("!!document.querySelector('.ccr')"));
await ev("document.querySelector('.ccr').click()");await sl(300);
ok('modal abre',await ev("!!document.querySelector('.ccm .crr')"));
ok('cpm 3 campos',await ev("document.querySelectorAll('.crr[data-k=cpm] input').length==3"));
fs.writeFileSync('/tmp/v58a.png',(await w.webContents.capturePage()).toPNG());
// digitar regras do CPM: verde abaixo de 20, vermelho acima de 50, amarelo acima de 35
await ev("(()=>{const r=document.querySelector('.crr[data-k=cpm]');const i=r.querySelectorAll('input');[['0','20'],['1','35'],['2','50']].forEach(([n,v])=>{i[+n].value=v;i[+n].dispatchEvent(new Event('input',{bubbles:true}))})})()");await sl(500);
const cor=await ev("JSON.stringify(cfg.cm.cor)");console.log(cor);
ok('regras salvas (cpm: verde<20, amarelo>35, vermelho<50?)',JSON.parse(cor).cpm.g[0]=='<'&&JSON.parse(cor).cpm.y[0]=='>'&&JSON.parse(cor).cpm.r[0]=='>');
// ctr: verde acima de 2
await ev("(()=>{const r=document.querySelector('.crr[data-k=ctr]');const i=r.querySelectorAll('input');i[0].value='2';i[0].dispatchEvent(new Event('input',{bubbles:true}))})()");await sl(400);
ok('ctr verde acima de 2%',JSON.parse(await ev("JSON.stringify(cfg.cm.cor.ctr)")).g.join()=='>,2');
// toggle op
await ev("document.querySelector('.crr[data-k=cpc] .crc.tnG .cro').click()");
await ev("(()=>{const r=document.querySelector('.crr[data-k=cpc]');const i=r.querySelectorAll('input');i[0].value='1,5';i[0].dispatchEvent(new Event('input',{bubbles:true}))})()");await sl(300);
ok('cpc op invertido e vírgula',JSON.stringify(await ev("cfg.cm.cor.cpc.g"))=='[">",1.5]',await ev("JSON.stringify(cfg.cm.cor.cpc.g)"));
fs.writeFileSync('/tmp/v58b.png',(await w.webContents.capturePage()).toPNG());
await ev("document.querySelector('#ccd').click()");await sl(700);
ok('modal fechou',await ev("!document.querySelector('.ccm')"));
const kc=await ev("document.querySelectorAll('.ct td .kc').length");ok('células coloridas na tabela',kc>0,kc);
ok('cores só nas métricas configuradas',await ev("[...document.querySelectorAll('.ct td .kc')].length>0&&document.querySelectorAll('.ct tbody tr:first-child td .kc').length<=3"));
await ev("document.querySelector('.ctw').scrollLeft=0");
fs.writeFileSync('/tmp/v58c.png',(await w.webContents.capturePage()).toPNG());
// tooltip orçamento
const th=JSON.parse(await ev("(()=>{const r=document.querySelector('.ct th.nos').getBoundingClientRect();return JSON.stringify([r.left+r.width/2,r.top+r.height/2])})()"));
w.webContents.sendInputEvent({type:'mouseMove',x:Math.round(th[0]),y:Math.round(th[1])});await sl(400);
ok('caixinha do orçamento',await ev("!!document.getElementById('cbt')"),await ev("document.getElementById('cbt')&&document.getElementById('cbt').innerText.replace(/\\n/g,' | ')"));
fs.writeFileSync('/tmp/v58d.png',(await w.webContents.capturePage()).toPNG());
w.webContents.sendInputEvent({type:'mouseMove',x:10,y:400});await sl(300);
ok('caixinha some',await ev("!document.getElementById('cbt')"));
// dashboard
await ev("go('dash')");await sl(900);
ok('olhinho no dashboard',await ev("!!document.querySelector('h1 .dpe')"));
fs.writeFileSync('/tmp/v58e.png',(await w.webContents.capturePage()).toPNG());
await ev("document.querySelector('.dpe').click()");await sl(600);
ok('números escondidos',await ev("document.querySelector('.pad.dx').classList.contains('dpv')&&cfg.dpv===true"));
ok('filtros ainda clicáveis',await ev("getComputedStyle(document.querySelector('.dfl')).filter=='none'&&getComputedStyle(document.querySelector('.dk4 .dk b')).filter.includes('blur')"));
fs.writeFileSync('/tmp/v58f.png',(await w.webContents.capturePage()).toPNG());
await ev("dRe&&0");await ev("go('camp')");await sl(300);await ev("go('dash')");await sl(700);
ok('continua escondido ao voltar',await ev("document.querySelector('.pad.dx').classList.contains('dpv')"));
await ev("document.querySelector('.dpe').click()");await sl(300);
ok('mostra de novo',await ev("!document.querySelector('.pad.dx').classList.contains('dpv')&&!cfg.dpv"));
}catch(e){console.log('ERR',e)}app.exit(0)});
