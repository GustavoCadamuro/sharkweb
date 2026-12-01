/* v63.85 Viper: pedido -> palavras -> busca -> contagem -> relatorio; grade de anuncios; video; likes reais; +15; limpar */
const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs'),path=require('path'),http=require('http');
const S='/tmp/slw';process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG='/tmp/mock174.log';try{fs.unlinkSync('/tmp/mock174.log')}catch{}
process.env.SL_FFMPEG_BIN='/usr/local/bin/ffmpeg';process.env.SL_VGET_OK='1';process.env.SL_NO_DL_AUTO='1';
const W='/tmp/t174w';fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(W+'/dl',{recursive:true});
fs.writeFileSync(W+'/whisper-cli','#!/bin/sh\necho " Pare de perder vendas hoje. Clique no botão agora mesmo."\n',{mode:0o755});fs.writeFileSync(W+'/modelo.bin',Buffer.alloc(2e6));
process.env.SL_WHISPER_BIN=W+'/whisper-cli';process.env.SL_WHISPER_MODEL=W+'/modelo.bin';
const UD='/tmp/e174-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);app.setPath('downloads',W+'/dl');const sl=t=>new Promise(r=>setTimeout(r,t));
const srv=http.createServer((q,r)=>{if(q.url.startsWith('/v.mp4')){r.setHeader('content-type','video/mp4');r.end(fs.readFileSync(S+'/av/vid.mp4'))}else{r.statusCode=404;r.end()}}).listen(8941,'127.0.0.1');
// pagina de anuncios de mentira (estrutura da Biblioteca da Meta)
const MON=['jan.','fev.','mar.','abr.','mai.','jun.','jul.','ago.','set.','out.','nov.','dez.'];const dt=d=>{const x=new Date(Date.now()-d*864e5);return x.getUTCDate()+' de '+MON[x.getUTCMonth()]+' de '+x.getUTCFullYear()};
const card=(id,pid,adv,days,ver,copy,kind,extra)=>`<div class="x1"><div><div><span>Ativo</span></div><div><span>Identificação da biblioteca: ${id}</span></div><div><span>Veiculação iniciada em ${dt(days)}</span></div><div><span>${ver} anúncios usam este criativo e texto</span></div><div><a href="https://www.facebook.com/ads/library/?view_all_page_id=${pid}"><span>${adv}</span></a></div><div><span>Patrocinado</span></div><div><div>${copy}</div><div>Segunda linha ${id}</div>${extra||''}</div><a href="https://l.facebook.com/l.php?u=https%3A%2F%2F${adv.replace(/\W/g,'')}.com%2Foferta&h=AT0"><div>PAGINA.COM.BR</div></a><div><span>Saiba mais</span></div>${kind=='v'?'<video src="http://127.0.0.1:8941/v.mp4?'+id+'" poster="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width=300 height=300></video>':'<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width=300 height=300>'}</div></div>`;
fs.writeFileSync(W+'/fix.html','<!doctype html><meta charset=utf-8><body><div id=list>'+
 card('2000000000001','901','Loja Alfa',70,8,'Pare de perder vendas hoje','v','<div>1,2 mil curtidas · 45 compartilhamentos</div>')+
 card('2000000000002','901','Loja Alfa',20,1,'Outra copy forte da Alfa','i')+
 card('2000000000003','902','Beta Cursos',45,3,'Aprenda programação em 30 dias','v')+
 card('2000000000004','903','Gama Fit',5,1,'Emagreça sem passar fome','i')+
 card('2000000000005','904','Delta Receitas',12,2,'Receitas rápidas para a semana','v')+
 '</div></body>');
process.env.SL_ADL_URL='file://'+W+'/fix.html';
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
const LOG=()=>{try{return fs.readFileSync('/tmp/mock174.log','utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l))}catch{return[]}};
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1500,1000);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3)errs.push(m)});
ipcMain.removeHandler('av:status');ipcMain.handle('av:status',()=>({ffmpeg:true,voz:true,win:true}));
ok('menu: Viper com icone proprio',await ev("(()=>{const n=document.querySelector('#side .nav[data-v=adl]');return !!n&&/Viper/.test(n.textContent)&&!!n.querySelector('svg')})()"));
await ev("go('adl');0");await sl(1500);
ok('tela do Viper: pedido, quantidade, pais, tipo e botao',await ev("!!document.querySelector('#vpr')&&document.querySelectorAll('.vpo .seg button').length==3&&!!document.querySelector('#vpgo')&&!!document.querySelector('.vph svg')&&/Mandar o Viper/.test(document.querySelector('#vpgo').textContent)"));
ok('vazio: mostra exemplos e nao mostra botao de +15',await ev("document.querySelectorAll('.vpex button').length==3&&!document.querySelector('.vpmore')"));
await ev("document.querySelector('.vpo .seg button').click();0");await sl(500);
ok('quantidade 15 escolhida',await ev("al.want==15&&document.querySelector('.vpo .seg .on').textContent=='15'"));
await ev("$('#vpr').value='emagrecimento, só vídeos';alViper();0");await sl(700);
for(let i=0;i<200&&await ev("al.busy");i++)await sl(500);await sl(800);
const L=LOG();
ok('Viper pediu as palavras (modo viper, pedido do usuario)',L.length>=1&&/emagrecimento, só vídeos/.test(L[0].inp)&&/Viper/.test(L[0].sys),L[0]&&L[0].sys.slice(-80));
ok('buscou e trouxe os anuncios em grade',await ev("document.querySelectorAll('.vpg .vpt').length==5"),await ev("document.querySelectorAll('.vpt').length+' '+(al.err||'')"));
ok('contou os anuncios dos anunciantes (dado real)',await ev("Object.keys(al.cnt).length>=1"),await ev("JSON.stringify(al.cnt)"));
ok('relatorio no topo com o que modelar',await ev("!!document.querySelector('.vprep')&&al.rep&&al.rep.pick=='Loja A'&&!al.rep.live"),await ev("JSON.stringify(al.rep).slice(0,120)"));
ok('relatorio do Viper usa so os dados lidos (dias no ar, duplicados) e nao manda abrir paginas',L.length>=2&&/dias no ar/.test(L[L.length-1].inp)&&/duplicados/.test(L[L.length-1].inp)&&!/WebFetch/.test(L[L.length-1].inp));
const A1=await ev("(()=>{const t=document.querySelector('#vp2000000000001');return t?{top:t.classList.contains('top'),txt:t.innerText}:null})()");
ok('anuncio forte tem borda vermelha',A1&&A1.top,JSON.stringify(A1));
ok('cartao mostra dias, duplicados e anuncios do anunciante',A1&&/70 dias no ar/.test(A1.txt)&&/8 duplicados/.test(A1.txt)&&/anúncios? do anunciante/.test(A1.txt),A1&&A1.txt);
ok('curtidas e compartilhamentos so quando existem (reais)',A1&&/Curtidas 1,2 mil/.test(A1.txt)&&/Compart\. 45/.test(A1.txt)&&!/Curtidas/.test(await ev("document.querySelector('#vp2000000000002').innerText")));
ok('video: botoes Transcrever copy; imagem: Copiar copy',await ev("/Transcrever copy/.test(document.querySelector('#vp2000000000001 .vpf').textContent)&&/Copiar copy/.test(document.querySelector('#vp2000000000002 .vpf').textContent)"));
// tocar dentro do Shark Lab
await ev("document.querySelector('#vp2000000000001 .vpm').click();0");await sl(600);
ok('video toca dentro do cartao (com som e baixar)',await ev("(()=>{const v=document.querySelector('#vp2000000000001 video');return !!v&&/127.0.0.1:8941/.test(v.src)&&v.controls&&!!document.querySelector('#vsn2000000000001')&&!!document.querySelector('#vp2000000000001 .vpct')})()"));
await ev("alMute('2000000000001');0");ok('mudo liga e desliga',await ev("document.querySelector('#vp2000000000001 video').muted")==true);
await ev("alMute('2000000000001');0");ok('som volta',await ev("document.querySelector('#vp2000000000001 video').muted")==false);
// baixar vai para Downloads
await ev("alDl('2000000000001');0");for(let i=0;i<40&&!fs.readdirSync(W+'/dl').length;i++)await sl(250);
const dls=fs.readdirSync(W+'/dl');ok('baixar: vai direto para Downloads com o nome do anunciante',dls.length==1&&/Loja Alfa/.test(dls[0])&&fs.statSync(W+'/dl/'+dls[0]).size>1000,JSON.stringify(dls));
await ev("alDl('2000000000001');0");for(let i=0;i<40&&fs.readdirSync(W+'/dl').length<2;i++)await sl(250);
ok('baixar de novo nao sobrescreve',fs.readdirSync(W+'/dl').length==2,JSON.stringify(fs.readdirSync(W+'/dl')));
// transcrever
await ev("alTx('2000000000001');0");for(let i=0;i<60&&!(await ev("!!al.tx['2000000000001']"));i++)await sl(250);await sl(300);
ok('transcrever copy: fala do video aparece no cartao',await ev("!!al.tx['2000000000001']&&/Pare de perder vendas/.test(document.querySelector('#vtx2000000000001').innerText)"),await ev("JSON.stringify(al.tx)"));
// modelar leva a fala junto
await ev("alModel('2000000000001');0");await sl(1800);
for(let i=0;i<60&&await ev("cr.busy");i++)await sl(300);
const L2=LOG(),lm=L2[L2.length-1];
ok('Modelar abre o Criar com a copy + a fala e o modo modelar',await ev("view")=='cri'&&/Modele este anúncio/.test(lm.inp)&&/Fala do vídeo/.test(lm.inp)&&/MODO MODELAR/.test(lm.sys),lm.sys.slice(-100));
await ev("go('adl');0");await sl(1200);
ok('ao voltar a lista e a fala continuam',await ev("document.querySelectorAll('.vpt').length==5&&/Pare de perder/.test(document.querySelector('#vtx2000000000001').innerText)"));
// ordenar e filtrar
await ev("al.only='video';alList();0");ok('filtro so videos',await ev("document.querySelectorAll('.vpt').length==3"));
await ev("al.only='all';al.vsort='days';alList();0");ok('ordenar por dias no ar',await ev("document.querySelector('.vpt').id")=='vp2000000000001');
await ev("al.vsort='sc';alList();0");
// +15 acrescenta sem apagar
const ids0=await ev("al.res.map(a=>a.id)");
await ev("alMore(15);0");await sl(500);for(let i=0;i<120&&await ev("al.busy");i++)await sl(500);await sl(500);
ok('+15 nao apaga os anuncios que ja estavam',(await ev("al.res.length"))>=5&&ids0.every(async i=>true)&&await ev("("+JSON.stringify(ids0)+").every(i=>al.res.some(a=>a.id==i))&&document.querySelectorAll('.vpt').length==al.res.length"));
ok('+15 mantem o relatorio e a fala',await ev("!!al.rep&&!!al.tx['2000000000001']"));
// persistencia
await sl(1200);const sv=JSON.parse(fs.readFileSync(UD+'/adlib.json','utf8'));
ok('tudo salvo em disco (anuncios, relatorio, fala, contagens)',sv.last.res.length>=5&&sv.vp&&sv.vp.rep&&sv.vp.rep.pick=='Loja A'&&sv.vp.tx['2000000000001']&&Object.keys(sv.vp.cnt).length>=1,JSON.stringify(Object.keys(sv.vp||{})));
// favoritar / radar pelo menu
await ev("alFavK(al.res[0].pid?alKey(al.res[0].pid):'');0");await sl(200);
ok('favoritar anunciante pelo menu',await ev("al.favs.length==1"));
// limpar so quando clica
await ev("alClear();0");await sl(400);
ok('Limpar apaga a lista e o relatorio mas mantem favoritos',await ev("al.res.length==0&&!al.rep&&document.querySelectorAll('.vpt').length==0&&al.favs.length==1"));
// busca manual sem IA
const nIa=LOG().length;
await ev("$('#alq').value='curso';alGo();0");await sl(500);for(let i=0;i<80&&await ev("al.busy");i++)await sl(500);await sl(500);
ok('busca manual funciona sem chamar o Claude',await ev("document.querySelectorAll('.vpt').length==5")&&LOG().length==nIa);
ok('sem erros de script na tela',errs.length==0,errs.slice(0,3).join(' | '));
console.log('FIM');srv.close();app.exit(0)}catch(e){console.log('EXC',e&&e.stack||e);app.exit(1)}});
