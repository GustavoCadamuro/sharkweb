const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e115-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();const ev=c=>w.webContents.executeJavaScript(c);w.setSize(1366,768);await sl(600);
// unidade dRun
const u=JSON.parse(await ev(`(()=>{const M={a:{a1:{par:'s1',st:'ACTIVE',eff:'WITH_ISSUES',iss:'Erro de vinculação'},a2:{par:'s1',st:'ACTIVE',eff:'WITH_ISSUES',iss:'Erro de vinculação'},a3:{par:'s2',st:'ACTIVE',eff:'ACTIVE'},a4:{par:'s3',st:'ACTIVE',eff:'WITH_ISSUES',iss:'x'},a5:{par:'s3',st:'ACTIVE',eff:'ACTIVE'},a6:{par:'s4',st:'PAUSED',eff:'PAUSED'},a7:{par:'s5',st:'ACTIVE',eff:'WITH_ISSUES'}},
s:{s1:{par:'c1',st:'ACTIVE',eff:'WITH_ISSUES'},s2:{par:'c2',st:'ACTIVE',eff:'ACTIVE'},s3:{par:'c3',st:'ACTIVE',eff:'ACTIVE'},s4:{par:'c4',st:'ACTIVE',eff:'ACTIVE'},s5:{par:'c5',st:'ACTIVE',eff:'ACTIVE'}},
c:{c1:{st:'ACTIVE',eff:'WITH_ISSUES'},c2:{st:'ACTIVE',eff:'ACTIVE'},c3:{st:'ACTIVE',eff:'WITH_ISSUES'},c4:{st:'ACTIVE',eff:'ACTIVE'},c5:{st:'ACTIVE',eff:'ACTIVE'}}};dRun(M);return JSON.stringify({a1:M.a.a1.run,a3:M.a.a3.run,s1:[M.s.s1.run,M.s.s1.err,M.s.s1.en,M.s.s1.em],s2:M.s.s2.run,s3:[M.s.s3.run,M.s.s3.err,M.s.s3.en],s4:M.s.s4.run,s5:[M.s.s5.run,M.s.s5.en],c1:[M.c.c1.run,M.c.c1.err,M.c.c1.en,M.c.c1.em],c2:[M.c.c2.run,M.c.c2.err],c3:[M.c.c3.run,M.c.c3.err,M.c.c3.en],c4:M.c.c4.run,c5:[M.c.c5.run,M.c.c5.err,M.c.c5.en]})})()`));
ok('anúncio com erro não roda',u.a1=='err'&&u.a3=='on');
ok('conjunto só com anúncios em erro = err',u.s1[0]=='err'&&u.s1[1]==1&&u.s1[2]==2&&u.s1[3]=='Erro de vinculação',JSON.stringify(u.s1));
ok('conjunto normal on',u.s2=='on');
ok('conjunto com 1 de 2 em erro continua on (parcial)',u.s3[0]=='on'&&u.s3[1]==1&&u.s3[2]==1,JSON.stringify(u.s3));
ok('conjunto ativo sem anúncio rodando e sem erro = idle',u.s4=='idle');
ok('conjunto com ad em erro sem mensagem = err',u.s5[0]=='err'&&u.s5[1]==1);
ok('campanha só com erro = err, mensagem herdada',u.c1[0]=='err'&&u.c1[1]==1&&u.c1[3]=='Erro de vinculação',JSON.stringify(u.c1));
ok('campanha normal on, sem erro',u.c2[0]=='on'&&u.c2[1]==0);
ok('campanha com conjunto parcial segue on com aviso',u.c3[0]=='on'&&u.c3[1]==1,JSON.stringify(u.c3));
ok('campanha com conjunto idle = idle',u.c4=='idle');
ok('campanha com conjunto err (sem msg) = err',u.c5[0]=='err',JSON.stringify(u.c5));
// demo na tela
await ev("go('camp')");await sl(300);await ev("dDemo(1)");await sl(2200);await ev("cS('all')");await sl(300);
const rows=JSON.parse(await ev("JSON.stringify([...document.querySelectorAll('.ct tbody tr')].map(r=>({pill:!!r.querySelector('.cer'),part:!!r.querySelector('.cer.pt'),txt:(r.querySelector('.cer')||{}).textContent||'',dot:!!r.querySelector('.sts.on'),pz:r.classList.contains('paused'),lab:(r.querySelector('.sts')||{}).textContent||''})))"));
ok('demo: uma linha com erro total',rows.filter(r=>r.pill&&!r.part).length==1,JSON.stringify(rows.filter(r=>r.pill)));
ok('demo: uma linha com erro parcial',rows.filter(r=>r.part).length==1);
const er=rows.find(r=>r.pill&&!r.part);ok('erro total não tem bolinha verde nem fica apagada',er&&!er.dot&&!er.pz&&true,JSON.stringify(er));
ok('texto do alerta',er&&/Erro de vinculação/.test(er.txt));
await ev("cS('on')");await sl(300);
const cnt=JSON.parse(await ev("JSON.stringify([...document.querySelectorAll('.cseg button u')].map(u=>+u.textContent))"));
const onRows=await ev("document.querySelectorAll('.ct tbody tr').length");
ok('Ativas inclui a de erro',onRows==cnt[0]&&onRows>=3,JSON.stringify(cnt));
const runOn=await ev("document.querySelectorAll('.ct tbody tr .sts.on').length");
ok('rodando (verde) não conta a de erro',runOn==onRows-1-0||runOn<onRows,runOn+'/'+onRows);
await ev("cS('off')");await sl(300);
ok('Desativadas não inclui a de erro',await ev("![...document.querySelectorAll('.ct tbody tr')].some(r=>r.querySelector('.cer'))"));
await ev("cS('on')");await sl(300);fs.writeFileSync('/tmp/er1.png',(await w.webContents.capturePage()).toPNG());
}catch(e){console.log('ERR',e)}app.exit(0)});
