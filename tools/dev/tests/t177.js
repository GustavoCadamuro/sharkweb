/* v63.107 adicionar funil (colar e reconhecer), alinhamento do ⋯, cabeçalho que acompanha, Apex erro amigável */
const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e177-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
const A=require('/home/claude/sharkweb/desktop/apex.js');
const fr=A.friendlyErr('<!DOCTYPE html><html><title>Just a moment...</title>',{ck:'x'});
ok('apex erro Cloudflare amigavel',fr.tmp==1&&!/</.test(fr.t)&&/Cakto/.test(fr.t),JSON.stringify(fr));
ok('apex erro normal sem tag',!/</.test(A.friendlyErr('<b>falhou</b> token',{}).t));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1400,760);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
const up='<!doctype html><html><head><title>Oferta especial</title></head><body><h1>Leve mais</h1><a href="#" data-sl="sim">SIM, QUERO</a><a href="#" data-sl="nao">Não, obrigado</a></body></html>';
const dn='<!doctype html><html><head><title>Cupom</title></head><body><h1>Ganhe 30% de desconto com este cupom</h1><button>Quero o desconto</button><a href="#">Não quero</a></body></html>';
await ev("(()=>{const P={id:'rT',kind:'product',name:'Teste',color:PCOL[0],img:'',items:[{pid:'p1',role:'front',color:''},{pid:'p2',role:'up',color:''}],created:Date.now(),updated:Date.now()};pages.push(P);pvId='rT';fqNew('rT');return 0})()");await sl(300);
ok('adicionar funil tem caixa de colar',await ev("!!document.querySelector('#fqt')"));
ok('botao comeca inativo',await ev("document.querySelector('[data-i=\"1\"]').disabled"));
await ev("(t=>{const e=document.querySelector('#fqt');e.value=t;e.dispatchEvent(new Event('input'));return 0})("+JSON.stringify(up+'\n'+dn)+")");await sl(600);
ok('reconheceu 2 paginas',await ev("document.querySelectorAll('.fqr').length")==2,await ev("document.querySelectorAll('.fqr').length"));
ok('upsell e downsell identificados',await ev("(()=>{const t=[...document.querySelectorAll('.fqr span')].map(x=>x.textContent).join('|');return /Upsell/.test(t)&&/Downsell/.test(t)})()"),await ev("[...document.querySelectorAll('.fqr span')].map(x=>x.textContent).join('|')"));
ok('botao adicionar ativo',await ev("!document.querySelector('[data-i=\"1\"]').disabled"));
await ev("document.querySelector('[data-i=\"1\"]').click()");await sl(1500);
ok('upsell novo vira Upsell 2',await ev("pages.some(p=>/Upsell 2$/.test(p.name))&&pages.some(p=>/Downsell 1$/.test(p.name))"),await ev("pages.map(p=>p.name).join('|')"));
await ev("cfg.sty=1;stApply();dDemo(1);go('camp');0");await sl(2500);
const g=await ev("(()=>{const a=document.querySelector('.dtop .cmx'),b=[...document.querySelectorAll('.dtop button.b')].find(x=>/Atualizar/.test(x.textContent));if(!a||!b)return null;const r=a.getBoundingClientRect(),q=b.getBoundingClientRect();return{dy:Math.abs((r.top+r.bottom)/2-(q.top+q.bottom)/2),h1:r.height,h2:q.height}})()");
ok('botao ⋯ alinhado com Atualizar',g&&g.dy<=1.5,JSON.stringify(g));
const fit=await ev("!!document.querySelector('.ctw.fit')");
if(fit)ok('cabecalho: modo fit (ja acompanha)',true);else{
 await ev("(()=>{const p=document.querySelector('.pad');const sp=document.createElement('div');sp.style.height='2400px';p.appendChild(sp);p.scrollTop=900;p.dispatchEvent(new Event('scroll'));return 0})()");await sl(500);
 ok('barra de metricas aparece ao rolar',await ev("(()=>{const e=document.querySelector('#cstk');return !!e&&e.classList.contains('on')&&e.querySelectorAll('th').length>3})()"));
 await ev("document.querySelector('.pad').scrollTop=0");await sl(500);
 ok('barra some no topo',await ev("!document.querySelector('#cstk.on')"));}
ok('toggle com folga da borda',await ev("(()=>{const c=document.querySelector('.ct td.c0');return !c||parseFloat(getComputedStyle(c).paddingLeft)>=18})()"));
ok('sem erros de console',errs.length==0,errs.join('|').slice(0,300));
app.exit(0)}catch(e){console.log('FAIL excecao '+e.message);app.exit(1)}});
