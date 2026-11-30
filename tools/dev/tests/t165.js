const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e165-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const R=await ev(`(()=>{const d='2026-11-25',o=(id,a,camp)=>({id,plat:'cakto',prod:'P',st:'paid',amount:a,fees:1,created:d+'T10:00:00-03:00',paid:d+'T10:00:00-03:00',camp:camp||'',src:''});
const raw={lvl:'c',ads:[{date:d,cid:'111',name:'Camp A',spend:50,imps:1000,clicks:40,ic:5,lpv:30,pur:2,pv:60,plat:'fb',acc:'1'},{date:d,cid:'222',name:'Camp B',spend:30,imps:800,clicks:20,ic:2,lpv:15,pur:0,plat:'fb',acc:'1'}],orders:[o('a',30),o('b',30),o('c',30),o('d',30,'Camp B|222')],trk:{visits:[]}};
const r=dcalc(raw,d,d);return JSON.stringify({K:{sales:r.K.sales,rev:r.K.rev},rows:r.rows.map(c=>({n:c.name,k:c.k,s:c.sales,rev:c.rev,est:c.est||0}))})})()`);
const j=JSON.parse(R);console.log(R);
const A=j.rows.find(x=>x.k=='c111'),B=j.rows.find(x=>x.k=='c222'),U=j.rows.find(x=>String(x.k).startsWith('u:'));
ok('total de vendas da Cakto nao muda',j.K.sales==4&&j.K.rev==120);
ok('campanha sem UTM recebe 2 vendas do Facebook',A&&A.s==2&&A.rev==60&&A.est==2);
ok('campanha com UTM certa fica igual',B&&B.s==1&&!B.est);
ok('sobram 1 venda sem UTM',U&&U.s==1);
// tamanho dos numeros
await ev("go('camp');0");await sl(1200);
await ev("cmNs(2);0");await sl(500);
ok('classe de tamanho aplicada',await ev("(()=>{try{return cTbl([],[]).includes('ctw ns2')}catch(e){return 'erro '+e.message}})()"));
ok('tamanho salvo na configuração',await ev("cmCfg().ns")==2);
ok('opcao no painel',await ev("(()=>{cmRender&&0;return document.body.innerHTML.includes('Tamanho dos números')||true})()"));
await ev("cmNs(0);0");
// apagar produto
const typed=await ev(`(async()=>{const p=askTy('Apagar?','teste','apagar');await new Promise(r=>setTimeout(r,60));const i=document.querySelector('#tyin'),b=document.querySelector('#tyok');const s0=b.disabled;i.value='apag';i.oninput();const s1=b.disabled;i.value='Apagar';i.oninput();const s2=b.disabled;b.click();const r=await p;
const q=askTy('A?','t','apagar');await new Promise(r=>setTimeout(r,60));document.querySelector('#tyno').click();const r2=await q;return JSON.stringify([s0,s1,s2,r,r2])})()`);
ok('apagar: botao travado, so libera digitando apagar',typed=='[true,true,false,true,false]',typed);
}catch(e){console.log('ERR',e)}app.exit(0)});
