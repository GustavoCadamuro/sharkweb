/* v63.162: Nexo. Revisão completa medida pelo app (só leitura, não acende o Publicar), imagem mais leve pelo chat (a selecionada e todas),
   "velocidade do site" não é animação, e pixel por produto. Casos reais dele (02/01): "quero que essa imagem fique mais leve, porém com a qualidade visual boa"
   (a Nexo dizia que não conseguia) e "mais leve ... priorizando a velocidade do site" (ela respondia sobre animação). */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path'),zlib=require('zlib');
const S='/tmp/slw',LOGF='/tmp/mock215.log';
process.env.SL_TESTHOOK='1';process.env.SL_CLAUDE_BIN=S+'/cc/mockclaude.js';process.env.MOCK_LOG=LOGF;try{fs.unlinkSync(LOGF)}catch{}
const UD='/tmp/e215-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
function png(w,h,seed){let z=seed||7;const rnd=()=>{z=(z*1103515245+12345)&0x7fffffff;return z/0x7fffffff};const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++){raw[y*(w*4+1)]=0;for(let x=0;x<w;x++){const i=y*(w*4+1)+1+x*4;raw[i]=(x*200/w+rnd()*28)|0;raw[i+1]=(y*200/h+rnd()*28)|0;raw[i+2]=(120+rnd()*28)|0;raw[i+3]=255}}
 const T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;T[n]=c>>>0}const crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^(c>>>8);return(~c)>>>0},ch=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
 const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw,{level:6})),ch('IEND',Buffer.alloc(0))])}
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFElEQVR4nGNkYPjPgA0wYRUdtBIAO0wBD1mDrLQAAAAASUVORK5CYII=','base64');
const HTML=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Robótica</title><style>body{font-family:Arial,sans-serif;margin:0;padding:24px;color:#0e2a67}h1{font-size:28px}p{line-height:1.5}.b{display:block;padding:16px;margin:14px 0;background:#12823f;color:#fff;border-radius:12px;text-align:center;text-decoration:none;font-weight:700}.car{animation:gira 20s linear infinite}@keyframes gira{to{transform:translateX(-10px)}}</style></head>
<body><h1 id="tt">Slides de Robótica</h1><p id="p1">Mais de 500 slides prontos para a sua aula de robótica, organizados por tema.</p><img id="big" src="big.png" width="300" height="210" style="display:block;width:300px;height:210px"><img id="big2" src="big2.png" width="300" height="210" style="display:block;width:300px;height:210px"><img id="sm" src="a.png" width="80" height="80" style="display:block;width:80px;height:80px"><div class="car">carrossel</div>
<a class="b" id="buy" href="https://pay.cakto.com.br/abc123">Quero os slides por R$ 19,90</a><a class="b" id="dead" href="#">Botão sem link</a><a id="an" href="#naoexiste" style="display:inline-block;padding:10px 40px">Ver os pacotes</a></body></html>`;
const d=path.join(UD,'mirrors','pa');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/index.html',HTML);fs.writeFileSync(d+'/a.png',PNG);fs.writeFileSync(d+'/big.png',png(1000,700,7));fs.writeFileSync(d+'/big2.png',png(900,630,99));
const d2=path.join(UD,'mirrors','pb');fs.mkdirSync(d2,{recursive:true});fs.writeFileSync(d2+'/index.html',HTML.replace('Slides de Robótica','Upsell'));fs.writeFileSync(d2+'/a.png',PNG);fs.writeFileSync(d2+'/big.png',PNG);fs.writeFileSync(d2+'/big2.png',PNG);
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'Front Robótica',mirror:true,files:1,ops:[],updated:1},{id:'pb',name:'Upsell Um',mirror:true,files:1,ops:[],updated:1,trk:{px:'1204209062072286',gt:'',ev:false,ut:1}},
 {id:'r1',kind:'product',name:'Robótica',color:'#22c55e',img:'',items:[{pid:'pa',role:'front'},{pid:'pb',role:'up'}],created:1,updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+String(x).slice(0,500):''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setContentSize(1500,940);await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);const errs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=3&&!/Failed to load resource|net::ERR|favicon/.test(m))errs.push(m)});
await ev("abrir('pa')");await sl(3500);const F=c=>w.webContents.mainFrame.frames[0].executeJavaScript(c);
const disk=()=>fs.readFileSync(d+'/index.html','utf8'),LOG=()=>{try{return fs.readFileSync(LOGF,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse)}catch{return[]}};
const shot=async n=>{try{fs.writeFileSync('/tmp/nx-t215-'+n+'.png',(await w.webContents.capturePage()).toPNG())}catch{}};
const last=()=>ev("JSON.stringify((()=>{const m=ccGet('pa').m;const x=m[m.length-1]||{};return{t:x.t,e:x.e||0,bk:x.bk||null,sg:x.sg||null,n:m.length,fxs:(x.fxs||[]).length,au:!!x.au}})())").then(JSON.parse);
const run=async(t,max)=>{await ev("document.querySelector('#ccin').value="+JSON.stringify(t)+";ccGo();0");await sl(400);for(let i=0;i<(max||360)&&await ev("ccB()");i++)await sl(250);await sl(1800)};
await ev("tab='ai';side();0");await sl(2500);

// 1) entender o pedido (só pelo que ele escreveu)
const K=async(t)=>ev("nxKind("+JSON.stringify(t)+")");
const kinds=[['Faça uma revisão completa desta página, do início ao fim: veja se está tudo certo, se tem algum problema e se algo está pesando.','review'],['verifica se tá tudo certo nessa página','review'],['tem algum erro na página?','review'],['faz uma verificação completa pra ver se tem imagem pesada sem necessidade','review'],['posso publicar?','review'],
 ['Revise a copy da página inteira e me diga, em ordem de impacto, o que você mudaria para vender mais.',''],['analisa o mapa de calor da página e vê onde tem problema',''],['verifica se o botão verde está com o link certo',''],
 ['deixa as imagens mais leves','imgall'],['otimiza as imagens da página','imgall'],['as fotos estão pesadas, diminui o peso delas','imgall'],
 ['deixa o site mais rápido','speed'],['a página está demorando para carregar','speed'],['quero o site carregando mais rápido','speed'],
 ['troca o texto do botão para LEVE O COMPLETO na página',''],['aumenta a velocidade do carrossel',''],['a página trava ao rolar, arruma',''],['deixa a animação do título mais rápida',''],['muda o título para Teste',''],['otimiza a copy da página para vender mais','']];
let kb=[];for(const [t,k] of kinds){const g=await K(t);if(g!==k)kb.push(t+' => '+g+' (esperado '+k+')')}
ok('entende revisão, imagem leve e velocidade do site sem confundir com outros pedidos ('+kinds.length+' frases)',!kb.length,kb.join(' | '));
ok('tela vazia ganhou a sugestão "Revisão completa da página"',await ev("/Revisão completa/.test(document.querySelector('#ccm .nxem .nxsg').textContent)"));

// 2) revisão completa: mede, não muda nada, não acende o Publicar
const h0=disk(),n0=LOG().length,files0=fs.readdirSync(d).sort().join(',');
await run('Faça uma revisão completa desta página, do início ao fim: veja se está tudo certo, se tem algum problema e se algo está pesando.',480);
let L=LOG(),l0=L[L.length-1]||{args:[],inp:''},m=await last();await shot('1-revisao');
const AU=JSON.parse(await ev("JSON.stringify((ccGet('pa').m.find(x=>x.au)||{}).au||null)"));const key=k=>AU&&AU.it.find(x=>x.k==k);
ok('a revisão chamou a Nexo uma vez, em modo conversa (sem ferramenta de edição)',L.length==n0+1&&l0.args[l0.args.indexOf('--tools')+1]=='Read,Glob,Grep',l0.args.join(' '));
ok('a Nexo recebeu o que o app mediu',/<revisao_medida>[\s\S]*\[PROBLEMA\] 1 botão sem destino[\s\S]*\[ATENÇÃO\] 2 imagens pesadas[\s\S]*<\/revisao_medida>/.test(l0.inp),l0.inp.slice(0,1500));
ok('e o que a tela do celular mostrou (fotos de verdade)',/Tela do celular \(390 px\)/.test(l0.inp)&&/FOTOS DA PÁGINA/.test(l0.inp)&&/A página abre sem erro de código/.test(l0.inp),l0.inp.slice(-900));
ok('preços e tipo da página vão junto',/Preços que aparecem na página: R\$19,90/.test(l0.inp)&&/Tipo da página: página de vendas/.test(l0.inp));
ok('cartão: botão sem destino em vermelho',!!key('btn')&&key('btn').s=='bad'&&/Botão sem link/.test(key('btn').d),JSON.stringify(key('btn')));
ok('cartão: link interno para parte que não existe',!!key('anch')&&key('anch').s=='warn',JSON.stringify(AU&&AU.it.map(x=>x.k+':'+x.s)));
ok('cartão: 2 imagens pesadas, com nome e peso, e botão Deixar leve',!!key('img')&&key('img').s=='warn'&&/big\.png \(\d/.test(key('img').d)&&key('img').fx=='img',JSON.stringify(key('img')));
ok('cartão: checkout achado',!!key('buy')&&key('buy').s=='ok'&&/abc123/.test(key('buy').d),JSON.stringify(key('buy')));
ok('cartão: velocidade medida (celular e computador)',!!key('spd')&&/Nota estimada: \d+ no celular e \d+ no computador/.test(key('spd').d),JSON.stringify(key('spd')));
ok('cartão: pixel do produto reconhecido (vem da outra página do produto)',!!key('px')&&key('px').s=='ok'&&/72286/.test(key('px').d),JSON.stringify(key('px')));
ok('cartão: celular conferido na foto e página sem erro de código',!!key('mob')&&key('mob').s=='ok'&&!!key('err')&&key('err').s=='ok',JSON.stringify(AU&&AU.it.map(x=>x.k+':'+x.s)));
ok('veredito fechado: tem problema (vermelho) e mostra na tela',AU&&AU.done==1&&AU.v=='bad'&&await ev("!!document.querySelector('#ccm .nxrv.bad')&&document.querySelectorAll('#ccm .nxri.bad').length>=1&&/Deixar leve/.test(document.querySelector('#ccm .nxrv').textContent)"),JSON.stringify(AU&&[AU.done,AU.v]));
ok('resposta da Nexo limpa (sem VEREDITO/IDEIAS) e com o ponto dela marcado',/A página funciona/.test(m.t)&&!/VEREDITO|IDEIAS|AJUSTE/.test(m.t)&&m.fxs==1,JSON.stringify(m));
ok('ideias opcionais viram botões separados dos problemas',AU&&AU.ideas&&AU.ideas.length==2&&await ev("document.querySelectorAll('#ccm .nxrd .nxsg button').length")==2);
ok('NADA mudou: arquivo igual, nenhum arquivo novo, nenhuma edição',disk()===h0&&fs.readdirSync(d).sort().join(',')===files0&&await ev("(cur.ops||[]).length")==0);
ok('Publicar continua apagado depois da revisão',await ev("!dirty()&&document.querySelector('#pbtn').classList.contains('idle')"));
ok('cartão fica guardado na conversa',await ev("(()=>{ccSave('pa');const o=JSON.parse(localStorage.getItem(ccKey('pa')));return o.m.some(x=>x.au&&x.au.it&&x.au.it.length>5)})()"));
// a Nexo tenta mexer durante a revisão: não consegue (conversa não tem ferramenta) e nada fica alterado
await run('verifica se tá tudo certo nessa página NXPERF',480);m=await last();L=LOG();l0=L[L.length-1];
const AU2=JSON.parse(await ev("JSON.stringify((ccGet('pa').m.filter(x=>x.au).pop()||{}).au||null)"));
ok('mesmo com a Nexo dizendo "perfeito", o que o app mediu manda no veredito',AU2&&AU2.done==1&&AU2.v=='bad'&&/Está tudo certo/.test(m.t),JSON.stringify(AU2&&[AU2.done,AU2.v]));

// 3) "essa imagem mais leve": o app faz na hora, com números, sem gastar o Claude
await ev("imgsMeasure().then(q=>{const r=q.rows.find(x=>/big\\.png/.test(x.u));tell({cmd:'goto',path:r.els[0].p})});0");await sl(1800);
ok('imagem pesada selecionada',await ev("!!si&&si.img!=null&&/big\\.png/.test(si.img||si.iu||'')"),await ev("JSON.stringify(si&&[si.img,si.iu])"));
ok('com a imagem selecionada, o pedido dele é entendido',(await K('quero que essa imagem fique mais leve, porém com a qualidade visual boa'))=='imgone'&&(await K('deixa mais leve essa imagem de 400 KB mantendo a qualidade, priorizando a velocidade do site'))=='imgone');
const nb=LOG().length,szB=fs.statSync(d+'/big.png').size;
await run('quero que essa imagem fique mais leve, porém com a qualidade visual boa');m=await last();await shot('2-imagem');
const src1=await F("document.getElementById('big').getAttribute('src')");const f1=path.join(d,decodeURIComponent(String(src1).replace(/^\//,'')));
ok('respondeu com os números de antes e depois',/Pronto ✔ Deixei essa imagem mais leve: era [\d,]+ (KB|MB) e agora tem [\d,]+ KB \(\d+% menor\)/.test(m.t)&&!m.e,m.t);
ok('a imagem da página virou a versão leve (WebP) e bem menor',/\.webp$/.test(src1)&&fs.existsSync(f1)&&fs.statSync(f1).size<szB*.5,src1+' '+(fs.existsSync(f1)?fs.statSync(f1).size:'-')+' de '+szB);
ok('não gastou o Claude e a original continua guardada',LOG().length==nb&&fs.existsSync(d+'/big.png')&&fs.statSync(d+'/big.png').size==szB);
ok('agora sim o Publicar acende (ele pediu a mudança)',await ev("dirty()"));
await run('deixa essa imagem mais leve');m=await last();
ok('pedir de novo não estraga: diz que já está leve e não mexe',/já está leve/.test(m.t)&&(await F("document.getElementById('big').getAttribute('src')"))==src1,m.t);

// 4) todas as imagens, pergunta x pedido
await ev("tell({cmd:'desel'});0");await sl(600);const ops1=await ev("(cur.ops||[]).length");
await run('as imagens estão pesadas?');m=await last();
ok('pergunta só mede (não mexe) e oferece o botão',/Medi as \d+ imagens/.test(m.t)&&/big2\.png/.test(m.t)&&await ev("(cur.ops||[]).length")==ops1&&m.sg&&m.sg.length==1,JSON.stringify(m));
await run('deixa as imagens da página mais leves');m=await last();const src2=await F("document.getElementById('big2').getAttribute('src')");
ok('pedido deixa leves as pesadas e lista cada uma',/deixei 1 mais leve/.test(m.t)&&/big2\.png: [\d,]+ (KB|MB) → [\d,]+ KB/.test(m.t)&&/\.webp$/.test(src2),m.t+' '+src2);
await run('deixa o site mais rápido');m=await last();
ok('"site mais rápido" responde com a nota de velocidade e sem falar de animação',/Nota de velocidade: \d+ no celular/.test(m.t)&&!/anima|carross|tempo/i.test(m.t),m.t);
ok('nada disso gastou o Claude',LOG().length==nb);

// 5) pedido misto vai para a Nexo com a informação do app, e "velocidade do site" não vira pedido de animação
let n5=LOG().length;await run('deixa o site mais rápido e muda o título para Mix Um');L=LOG();l0=L[L.length-1];
ok('pedido misto: a Nexo faz a outra parte e recebe os números do app',L.length==n5+1&&/Mix Um/.test(disk())&&/\[Informação do app: /.test(l0.inp)&&/Medi as \d+ imagens/.test(l0.inp),'chamadas '+(L.length-n5)+' '+l0.inp.slice(-400));
ok('e não houve a segunda volta de "nenhum tempo mudou"',!L.slice(n5).some(x=>/velocidade\/tempo/.test(x.inp)));
n5=LOG().length;await run('aumenta a VELOCIDADE do carrossel');L=LOG();
ok('velocidade de carrossel continua sendo pedido de animação (procura o tempo de verdade)',L.length==n5+2&&/velocidade\/tempo/.test(L[L.length-1].inp)&&/44s/.test(disk()),'chamadas '+(L.length-n5));

// 6) pixel por produto
ok('página sem pixel usa o do produto ao publicar',await ev("pxFor(cur)=='1204209062072286'&&/fbq\\('init','1204209062072286'\\)/.test(trkHtml(null,'https://x.com/'))"));
ok('página com pixel próprio não muda',await ev("(()=>{const p=pages.find(x=>x.id=='pb');return pxFor(p)=='1204209062072286'&&pxOwn(p)=='1204209062072286'})()"));
await ev("tab='pub';side();0");await sl(700);
ok('campo do pixel mostra de onde vem',await ev("(()=>{const e=document.querySelector('#px');return !!e&&e.value==''&&/Usando o do produto: 1204209062072286/.test(e.placeholder)})()"));
ok('sem erro no console',!errs.length,errs.join(' | '));
}catch(e){console.log('ERR  '+(e&&e.stack||e))}app.exit(0)});
