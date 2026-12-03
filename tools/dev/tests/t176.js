/* v63.95: Meus elementos (salvar com CSS, arrastar de volta, excluir), referencias do Nexo, Usar como modelo, nome Nexo */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e176-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/popfx',d,{recursive:true});
fs.writeFileSync(path.join(d,'index.html'),'<!doctype html><html><head><meta charset=utf-8><title>t</title><style>body{margin:0;font-family:sans-serif}.card{margin:20px;padding:24px;background:linear-gradient(135deg,#0ea5e9,#7c3aed);border-radius:22px;color:#fff;animation:pul 2s infinite}.card h3{margin:0 0 8px;font-size:26px}.card:hover{transform:scale(1.02)}@keyframes pul{50%{opacity:.8}}@media(max-width:600px){.card{padding:12px}}.outro{color:red}.btn{display:block;margin:20px;padding:14px;background:#2563eb;color:#fff}</style></head><body><h1>Titulo</h1><div class=card id=cx><h3>Cartao bonito</h3><p>Texto do cartao</p><img src="x.png" width=40 height=40></div><p class=outro>outro</p><button class=btn>Comprar</button></body></html>');
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'Pagina Modelo',mirror:true,files:1,ops:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m)});w.show();w.focus();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
await ev("abrir('pa')");await sl(4500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);const shot=async n=>{const im=await w.webContents.capturePage();fs.writeFileSync('/tmp/t176'+n+'.png',im.toPNG())};
ok('Nexo: nome visivel no cabecalho do chat',await ev("ccH.toString().includes('class=nxh')&&ccH.toString().includes('<b>Nexo</b>')"));
ok('palette tem "Meus elementos" antes de "Para vender mais"',await ev("(()=>{const t=document.getElementById('pal').textContent;return t.indexOf('Meus elementos')>0&&t.indexOf('Meus elementos')<t.indexOf('Para vender mais')})()"));
await ev("tab='el';side()");await F("document.getElementById('cx').click()");await sl(500);
await ev("libWant=1;tell({cmd:'copy',lib:1})");await sl(800);
ok('elemento salvo na biblioteca',await ev("libGet().els.length==1"),await ev("JSON.stringify(libGet().els.map(e=>e.name))"));
const e=JSON.parse(await ev("JSON.stringify(libGet().els[0])"));
ok('guarda o html com a classe de escopo',/class="[^"]*slx[a-z0-9]{5}/.test(e.html)&&e.sid.length==8,e.html.slice(0,120));
ok('guarda o CSS do elemento (gradiente, hover, media, keyframes)',/linear-gradient/.test(e.css)&&/:hover/.test(e.css)&&/@media/.test(e.css)&&/@keyframes pul/.test(e.css),e.css.slice(0,300));
ok('CSS com escopo (nao solta regra global)',!/(^|\})\s*\.card\s*\{/.test(e.css)&&e.css.includes('.'+e.sid+' .card'),e.css.slice(0,200));
ok('nao leva CSS de outro elemento',!/\.outro/.test(e.css)&&!/\.btn/.test(e.css));
ok('imagem relativa virou inline/placeholder',/<img[^>]+src="data:/.test(e.html),e.html.slice(-160));
ok('icone e nome',!!e.ic&&/Cartao/.test(e.name),e.ic+' '+e.name);
ok('persistiu em arquivo (biblioteca.json)',fs.existsSync(UD+'/biblioteca.json')&&/Cartao/.test(fs.readFileSync(UD+'/biblioteca.json','utf8')));
ok('aparece na barra da esquerda',await ev("document.getElementById('pal').innerText.includes('Cartao')"));
const before=await F("document.querySelectorAll('.card').length");
await ev("libIns(0)");await sl(900);
ok('clicar insere na pagina (2 cartoes, 2o com CSS proprio)',(await F("document.querySelectorAll('.card,[class*=slx]').length"))>=2&&await F("!!document.querySelector('style[data-sl-lib]')"));
ok('inserido tem escopo novo (classe diferente da original)',await F("(()=>{const s=document.querySelector('style[data-sl-lib]');return !!s&&!s.textContent.includes('"+e.sid+"')})()"));
ok('inserido fica estilizado (gradiente aplicado)',await F("(()=>{const el=document.querySelector('[class*=slx]');return !!el&&/gradient/.test(getComputedStyle(el).backgroundImage)})()"),await F("(()=>{const el=document.querySelector('[class*=slx]');return el?el.outerHTML.slice(0,200)+' | '+getComputedStyle(el).backgroundImage.slice(0,60)+' | css='+(document.querySelector('style[data-sl-lib]')||{textContent:''}).textContent.slice(0,200):'sem'})()"));
await shot('a');
// referencias do Nexo
await ev("ccRefAdd('el',libGet().els[0].id,'estilo')");
ok('chip de referencia aparece com o modo',await ev("document.getElementById('ccrf')?/Mesmo estilo/.test(document.getElementById('ccrf').innerText):(tab='ai',side(),/Mesmo estilo/.test(document.getElementById('ccrf').innerText))"),await ev("document.getElementById('ccrf')&&document.getElementById('ccrf').innerText"));
await ev("ccS={installed:true,loggedIn:true};tab='ai';side()");await sl(400);await shot('b');await ev("ccRefMode(0)");ok('clicar no chip troca o modo',await ev("ccRef[0].mode=='ref'"));
const txt=await ev("ccRefText()");ok('texto da referencia vai para o Nexo com modo, html e css',/<referencia modo="ref"/.test(txt)&&/<css>/.test(txt)&&/Cartao bonito/.test(txt),txt.slice(0,150));
// modelo
await ev("modeloOpen('pa')");await sl(300);await shot('c');await ev("document.querySelector('.ov').remove()");await ev("modeloOpen('pa')");await sl(200);ok('janela Usar como modelo abre',await ev("!!document.getElementById('mdn')"));
await ev("document.getElementById('mdn').value='500 slides de geografia';document.getElementById('mdd').value='slides para professores';document.querySelector('.ov [data-x=\"1\"]').click()");await sl(2500);
ok('criou pagina nova (original intacta)',await ev("pages.length==2&&pages.some(p=>p.name=='500 slides de geografia')&&pages.some(p=>p.name=='Pagina Modelo')"),await ev("JSON.stringify(pages.map(p=>p.name))"));
ok('modelo guardado',await ev("libGet().models.length==1&&libGet().models[0].pid=='pa'"));
ok('pasta da pagina nova tem o design copiado',fs.readdirSync(UD+'/mirrors').length==2);
await ev("libPick()");await sl(300);await shot('d');ok('seletor abre',await ev("!!document.querySelector('.lbp')"));
await ev("document.querySelector('.lbt [data-t=mo]').click()");await sl(200);ok('aba Modelos lista o modelo',await ev("/Pagina Modelo/.test(document.querySelector('.lbp').innerText)"));
await ev("document.querySelector('.ov').remove()");
const mb=await ev("modelBrief('pa')");ok('resumo do modelo sem scripts e dentro do limite',mb.length>100&&mb.length<=50100&&!/<script/i.test(mb),mb.length);
// excluir
await ev("libGet().els.splice(0,1);libPut();pal();1");ok('excluir tira da barra e do arquivo',!(await ev("document.getElementById('pal').innerText.includes('Cartao')"))&&!/Cartao/.test(fs.readFileSync(UD+'/biblioteca.json','utf8')));
{const im=await w.webContents.capturePage();fs.writeFileSync('/tmp/t176.png',im.toPNG())}
console.log('FIM')}catch(e){console.log('ERR ',e&&e.stack||e)}app.exit(0)});
