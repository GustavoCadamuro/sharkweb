const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e119-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();const ev=c=>w.webContents.executeJavaScript(c);
for(const [W,H] of [[1712,952],[1366,768]]){w.setSize(W,H);await sl(500);
await ev("go('camp')");await sl(300);await ev("dDemo(1)");await sl(2000);await ev("cS('all')");await sl(200);await ev("cmView(CVIEWS[3][1])");await sl(200);
await ev("(()=>{const r=dd.res.rows;const n=r.length;for(let i=0;i<40;i++){const c=Object.assign({},r[i%n]);c.k='c'+(900000+i);c.name='Campanha extra '+i;r.push(c)}cRefresh()})()");await sl(500);
const m=JSON.parse(await ev("(()=>{const w=document.querySelector('.ctw'),p=document.querySelector('.pad');return JSON.stringify({rows:document.querySelectorAll('.ct tbody tr').length,ctwInner:w.scrollHeight-w.clientHeight,padScroll:p.scrollHeight-p.clientHeight,ov:getComputedStyle(w).overflowY,rh:document.querySelector('.ct tbody tr').getBoundingClientRect().height,pw:p.scrollWidth,pc:p.clientWidth})})()"));
ok(W+': todas as campanhas na lista ('+m.rows+')',m.rows>=47);
ok(W+': tabela sem rolagem vertical própria',m.ctwInner<=1&&m.ov=='hidden',JSON.stringify(m));
ok(W+': página rola',m.padScroll>200);
ok(W+': linhas com altura confortável',m.rh>=60,m.rh);
ok(W+': sem estouro de largura',m.pw<=m.pc+1);
// rolagem com roda: deve ser contínua, sem salto
const seq=[];for(let i=0;i<12;i++){await w.webContents.sendInputEvent({type:'mouseWheel',x:W/2,y:H/2,deltaX:0,deltaY:-120,canScroll:true});await sl(60);seq.push(await ev("document.querySelector('.pad').scrollTop"))}
let mono=true,maxJ=0;for(let i=1;i<seq.length;i++){const d=seq[i]-seq[i-1];if(d<0)mono=false;maxJ=Math.max(maxJ,d)}
ok(W+': rolagem contínua (maior passo '+maxJ+'px)',mono&&maxJ<400,JSON.stringify(seq));
ok(W+': cabeçalho do topo não encolhe ao rolar',await ev("!document.querySelector('.pad').classList.contains('cmpt')&&document.querySelector('.cst').getBoundingClientRect().height>60"));
await ev("document.querySelector('.pad').scrollTop=300");await sl(200);
const b=JSON.parse(await ev("(()=>{const e=document.querySelector('.csb'),s=e.getBoundingClientRect(),t=document.querySelector('.ctw').getBoundingClientRect();return JSON.stringify({vis:getComputedStyle(e).display!='none',pos:getComputedStyle(e).position,bot:s.bottom,top:t.top})})()"));
ok(W+': barrinha do lado fica fixa em cima da tabela (não segue a rolagem)',b.vis&&b.pos=='static'&&b.bot<=b.top+1,JSON.stringify(b));
// atualizar não pula a rolagem
await ev("document.querySelector('.pad').scrollTop=500");await sl(200);const t0=await ev("document.querySelector('.pad').scrollTop");
const tt=Date.now();await ev("cRefresh()");const dt=Date.now()-tt;await sl(100);ok(W+': cRefresh mantém posição ('+dt+'ms)',Math.abs(await ev("document.querySelector('.pad').scrollTop")-t0)<2&&dt<250);
await ev("camp()");await sl(200);ok(W+': camp() mantém posição',Math.abs(await ev("document.querySelector('.pad').scrollTop")-t0)<2);
await ev("document.querySelector('.pad').scrollTop=0;document.querySelector('.ctw').scrollLeft=300");await sl(200);
fs.writeFileSync('/tmp/ll_'+W+'.png',(await w.webContents.capturePage()).toPNG());
await ev("dDemo(0);go('dash');go('camp')");await sl(300);}
}catch(e){console.log('ERR',e)}app.exit(0)});
