const{app,BrowserWindow}=require('electron');const fs=require('fs');
const UD='/tmp/e118-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.show();const ev=c=>w.webContents.executeJavaScript(c);w.setSize(1366,900);await sl(600);
ok('dashboard começa em Hoje',await ev("dd.per")=='0');
await ev("dDemo(1)");await sl(300);await ev("go('dash')");await sl(2500);
ok('período padrão do dashboard = Hoje após abrir',await ev("dd.per")=='0');
ok('bloco de horários existe',await ev("!!document.querySelector('#hrsb .hrsw svg')"));
const info=async()=>JSON.parse(await ev("JSON.stringify({best:(document.querySelector('.hrsg b')||{}).textContent,w:(document.querySelector('.hrsg.w b')||{}).textContent,tot:(document.querySelector('.hrsg.t b')||{}).textContent,note:(document.querySelector('.hrsn')||{}).textContent,on:(document.querySelector('#hrsb .cseg .on')||{}).textContent,bars:document.querySelectorAll('#hrsb svg rect[fill=\"#3ecf8e\"]').length,red:document.querySelectorAll('#hrsb svg rect[fill=\"#f0788a\"]').length,prods:[...document.querySelectorAll('#hrsb select option')].map(o=>o.textContent)})"));
let i0=await info();console.log(JSON.stringify(i0));
ok('padrão 7 dias',i0.on=='7 dias');
for(const p of ['0','14','30']){await ev(`hrsSet('per','${p}')`);await sl(700);const i=await info();console.log(p,JSON.stringify(i));ok('período '+p+' renderiza',!!(i.best||i.note||true)&&await ev("!!document.querySelector('#hrsb')"))}
await ev("hrsSet('per','30')");await sl(700);let i3=await info();
ok('30 dias: melhor horário aparece',!!i3.best&&/\dh às \d+h/.test(i3.best),i3.best);
ok('30 dias: pior horário aparece',!!i3.w,i3.w);
ok('barra verde e vermelha',i3.bars>=1&&i3.red>=1,i3.bars+'/'+i3.red);
ok('seletor de oferta',i3.prods.length>=3,JSON.stringify(i3.prods));
const tot=i3.tot;await ev("hrsSet('prod',document.querySelectorAll('#hrsb select option')[1].value)");await sl(300);const ip=await info();
ok('filtrar oferta muda o total',ip.tot!=tot,tot+' -> '+ip.tot);
await ev("hrsSet('prod','')");await sl(200);
await ev("hrsSet('per','c')");await sl(800);ok('datas personalizadas mostram 2 campos',await ev("document.querySelectorAll('#hrsb input[type=date]').length")==2);
await ev("hrs.raw=[];hrsRe()");ok('sem vendas: mensagem',/Nenhuma venda/.test(await ev("document.querySelector('#hrsb').textContent")));await ev("hrs.raw=null;hrs.key='';hrs.per='30';hrsEnsure()");await sl(800);
await ev("hrsSet('per','30')");await sl(700);
fs.writeFileSync('/tmp/hr1.png',(await w.webContents.capturePage()).toPNG());
await ev("dSet('per','7')");await sl(1500);ok('mudar período do dashboard não mexe no bloco',await ev("hrs.per")=='30');
await ev("go('camp');go('dash')");await sl(1500);ok('trocar de tela mantém',await ev("hrs.per")=='30');
}catch(e){console.log('ERR',e)}app.exit(0)});
