/* v63.85 Configuracoes com menu lateral: nada some, nada desconecta, status por secao */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs');
const UD='/tmp/e173-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1400,900);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
// estado antes: tudo conectado
await ev("cfg.nl='nlTOKEN';cfg.ht={host:'ftp.x.com',user:'u',pass:'p',dir:'/d',tls:1};cfg.ak='sk-ant-xyz';cfg.am='claude-opus-5-5';cfg.ck={id:'CID',sec:'CSEC'};cfg.mt={tok:'MTOK',acct:'123',ver:''};cfg.doms=[{h:'oferta.site.com',d:'/o'}];cfg.sync={on:1,url:'https://x.y/z',key:'k'};cfg.trk={x:1};sc();0");
const before=await ev("JSON.stringify(cfg)");
await ev("go('cfg');0");await sl(600);
ok('7 secoes no menu lateral (v63.154: Avisos de segurança por último)',await ev("document.querySelectorAll('.cfn button').length==7&&[...document.querySelectorAll('.cfn b')].map(b=>b.textContent).join('|')=='Conexões|Claude|Hospedagem e domínio|Custos e impostos|Dados e backup|Visual e atualização|Avisos de segurança'"),await ev("[...document.querySelectorAll('.cfn b')].map(b=>b.textContent).join('|')"));
ok('abre em Conexoes com Cakto e Meta visiveis e as outras ocultas',await ev("(()=>{const v=s=>!document.querySelector('.cfs[data-s='+s+']').hidden;return v('con')&&!v('ai')&&!v('host')&&!v('cost')&&!v('data')&&/Cakto/.test(document.querySelector('.cfs[data-s=con]').textContent)&&/Meta Ads/.test(document.querySelector('.cfs[data-s=con]').textContent)})()"));
ok('campos salvos continuam preenchidos (todas as secoes)',await ev("(()=>{const g=i=>document.querySelector('#'+i);return g('nl').value=='nlTOKEN'&&g('hth').value=='ftp.x.com'&&g('htu').value=='u'&&g('htp').value=='p'&&g('htd').value=='/d'&&g('ak').value=='sk-ant-xyz'&&g('am').value=='claude-opus-5-5'&&g('cki').value=='CID'&&g('cks').value=='CSEC'&&g('mtt').value=='MTOK'&&g('mta').value=='123'&&!!g('bks')&&!!g('sdom')&&!!g('dct')})()"));
ok('status: tudo conectado aparece como Conectado',await ev("[...document.querySelectorAll('.cfn em')].slice(0,3).every(e=>/Conectado/.test(e.textContent))&&[...document.querySelectorAll('.cfb')].every(b=>b.classList.contains('ok'))"),await ev("[...document.querySelectorAll('.cfn em')].map(e=>e.textContent).join('|')"));
for(const [k,txt] of [['ai','Claude'],['host','Netlify'],['cost','Custos'],['data','Backup'],['con','Cakto']]){
  await ev("cfgTab('"+k+"');0");await sl(80);
  ok('menu '+k+': mostra so a secao certa',await ev("(()=>{const v=[...document.querySelectorAll('.cfs')].filter(s=>!s.hidden);return v.length==1&&v[0].dataset.s=='"+k+"'&&new RegExp('"+txt+"').test(v[0].textContent)&&v[0].offsetHeight>50&&document.querySelector('.cfn button.on').dataset.s=='"+k+"'})()"))}
// abrir a lista de dominios de outro lugar revela a secao certa
await ev("syncGoCfg('#sdom');0");await sl(500);
ok('atalho para dominios abre Hospedagem e domínio',await ev("!document.querySelector('.cfs[data-s=host]').hidden&&document.querySelector('#sdom').offsetHeight>20"));
ok('abrir configuracoes nao muda nenhum dado salvo',await ev("JSON.stringify(cfg)")==before);
// editar e salvar numa secao funciona e atualiza o status
await ev("cfgTab('con');$('#cki').value='';$('#cks').value='';document.querySelector('button[onclick=\"dSave(\\'ck\\')\"]').click();0");await sl(600);
ok('apagar a chave da Cakto muda o status para Falta conectar',await ev("(()=>{const b=document.querySelector('.cfb[data-k=ck]');return b&&/Falta/.test(b.textContent)&&/Falta/.test(document.querySelector('.cfn [data-s=con] em').textContent)})()"),await ev("document.querySelector('.cfn [data-s=con] em').textContent"));
await ev("cfgTab('con');$('#cki').value='CID';$('#cks').value='CSEC';document.querySelector('button[onclick=\"dSave(\\'ck\\')\"]').click();0");await sl(500);
ok('salvar de novo volta a Conectado',await ev("/Conectado/.test(document.querySelector('.cfn [data-s=con] em').textContent)"));
// Custos: salvar
await ev("cfgTab('cost');$('#dct').value='6';$('#dcc').value='12.5';document.querySelector('button[onclick=\"dSave(\\'dc\\')\"]').click();0");await sl(400);
ok('custos salvam e status vira Configurado',await ev("dcfg().tax==6&&dcfg().cost==12.5&&/Configurado/.test(document.querySelector('.cfn [data-s=cost] em').textContent)"),await ev("JSON.stringify(dcfg())"));
// celular: lista no topo (janela estreita)
w.setSize(420,900);await sl(500);
ok('tela estreita: menu vira lista acima do conteudo',await ev("(()=>{const n=document.querySelector('.cfn').getBoundingClientRect(),c=document.querySelector('.cfc').getBoundingClientRect();return n.bottom<=c.top+2&&n.width>300})()"));
const img=await w.webContents.capturePage();fs.mkdirSync('/tmp/shots',{recursive:true});fs.writeFileSync('/tmp/shots/9cfg-mob.png',img.toPNG());
w.setSize(1400,900);await sl(500);await ev("cfgTab('con');0");await sl(200);const i2=await w.webContents.capturePage();fs.writeFileSync('/tmp/shots/9cfg.png',i2.toPNG());
ok('sem erros de script na tela',errs.length==0,errs.slice(0,3).join(' | '));
console.log('FIM');app.exit(0)}catch(e){console.log('EXC',e&&e.stack||e);app.exit(1)}});
