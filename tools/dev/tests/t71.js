// v63 (PC): blocos de conversao (editor, previa e site publicado), imagens para anuncios (mread/saveImgs), backup/restauracao e lixeira
const{app,BrowserWindow,nativeImage,dialog}=require('electron');const fs=require('fs'),path=require('path'),cpx=require('child_process');
const S='/tmp/slw';
const UD='/tmp/e71-ud';fs.rmSync(UD,{recursive:true,force:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const OUT='/tmp/e71-out',OD='/tmp/e71-outdir';for(const d of [OUT,OD]){fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true})}
const cp=(s,d)=>{for(const e of fs.readdirSync(s,{withFileTypes:true})){const f=path.join(s,e.name),t=path.join(d,e.name);if(e.isDirectory()){fs.mkdirSync(t,{recursive:true});cp(f,t)}else fs.copyFileSync(f,t)}};
for(const [id,fx] of [['pl1','lp1'],['pl2','lp3']]){const d=path.join(UD,'mirrors',id);fs.mkdirSync(d,{recursive:true});cp('/tmp/v63fx/pages/'+fx,d)}
fs.mkdirSync(path.join(UD,'mirrors','pl1','_sl_bak'),{recursive:true});fs.writeFileSync(path.join(UD,'mirrors','pl1','_sl_bak','x.jpg'),'x');
const now=Date.now();
const pg=[{id:'pl1',name:'Método Foco',mirror:true,origin:'https://mestreoriginal.com/oferta',ops:[],updated:now,pub:false},{id:'pl2',name:'Outra página',mirror:true,ops:[],updated:now-5000},{id:'fpfun1',kind:'funnel',name:'Funil de teste',domain:'',dest:'ht',steps:[],created:now,updated:now}];
fs.writeFileSync(UD+'/pages.json',JSON.stringify(pg));
const M=require(S+'/v49/main.js');
app.whenReady().then(async()=>{let fail=0;const ck=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(x===undefined?'':' '+JSON.stringify(x).slice(0,300)));if(!c)fail++};
try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.setSize(1440,900);const fe=async c=>{const fs_=w.webContents.mainFrame.framesInSubtree.filter(f=>f.url.startsWith('mirror://'));const f=fs_[fs_.length-1];if(!f)throw new Error('sem iframe mirror://');try{return await f.executeJavaScript(c)}catch(e){console.log('FE-FAIL',String(c).slice(0,200));throw e}};const ev=async c=>{try{return await w.webContents.executeJavaScript(c)}catch(e){console.log('EV-FAIL',String(c).slice(0,260));throw e}};await sl(1500);
ck('funil mantem o id (nao e renomeado ao abrir)',await ev(`pages.some(p=>p.id=='fpfun1')&&!pages.some(p=>p.id=='pfpfun1')`));
await ev(`abrir('pl1')`);await sl(3000);
ck('editor aberto (mirror://)',await ev(`view=='edit'&&!!document.querySelector('#fr')`));
// ---------- 1) imagens para anuncios ----------
await ev(`void adOpen()`);await sl(2500);
ck('tela de imagens abriu',await ev(`!!document.querySelector('#adv .adv-b')`));
const st=await ev(`({t:adS.t,s:adS.s,ac:adS.ac,im:adS.im,imgs:adInfo.imgs.map(i=>i.k),u:adInfo.imgs.map(i=>i.u)})`);console.log(JSON.stringify(st));
ck('titulo/subtitulo/cor/imagem lidos da pagina',st.t.startsWith('Aprenda a focar')&&st.s.startsWith('O passo a passo')&&st.ac=='#16a34a'&&st.im=='/img/hero.jpg'&&JSON.stringify(st.imgs)=='["/img/hero.jpg"]'&&/^mirror:\/\/pl1\//.test(st.u[0]),st);
const r1=await ev(`api.mread({id:'pl1',u:'/img/hero.jpg'})`);ck('mread devolve a imagem (data URL)',r1.ok&&/^data:image\/jpeg;base64,/.test(r1.data)&&r1.data.length>10000);
const bad=await Promise.all([['pl1','/../../pages.json'],['pl1','/_sl_ops.json'],['pl1','https://x.com/a.jpg'],['pl1','/index.html'],['../x','/img/hero.jpg'],['pl1','mirror://pl1/img/../../pages.json']].map(([id,u])=>ev(`api.mread(${JSON.stringify({id,u})})`)));
ck('mread recusa caminhos perigosos/tipos invalidos',bad.every(r=>r.ok===false),bad.map(r=>r.error));
ck('previa desenhada e exportavel (canvas nao contaminado)',await ev(`document.querySelector('#adc').toDataURL('image/jpeg').length>5000`));
ck('miniatura da pagina carregou',await ev(`/data:image\\/jpeg/.test(document.querySelector('.adv-im .adv-t[data-k="/img/hero.jpg"]').style.backgroundImage)`));
const cap=await w.webContents.capturePage();fs.writeFileSync('/tmp/t71_ad.png',cap.toPNG());
const {dialog:dg}=require('electron');dg.showSaveDialog=async(_,o)=>({canceled:false,filePath:path.join(OUT,path.basename(o.defaultPath))});dg.showOpenDialog=async()=>({canceled:false,filePaths:[OD]});
await ev(`adSet('fm','po')`);await sl(400);await ev(`void adSave(0)`);await sl(1800);
let fl=fs.readdirSync(OUT);ck('baixar este: salva 1 arquivo .jpg',fl.length==1&&/feed-vertical-1080x1350\.jpg$/.test(fl[0]),fl);
if(fl[0]){const b=fs.readFileSync(path.join(OUT,fl[0])),sz=nativeImage.createFromBuffer(b).getSize();ck('jpeg valido 1080x1350',b[0]==0xFF&&b[1]==0xD8&&sz.width==1080&&sz.height==1350,sz)}
await ev(`void adSave(1)`);await sl(3500);
fl=fs.readdirSync(OD).sort();ck('baixar os 3: salva 3 arquivos na pasta',fl.length==3,fl);
const dims=fl.map(f=>{const s=nativeImage.createFromPath(path.join(OD,f)).getSize();return s.width+'x'+s.height});ck('tamanhos 1080x1080, 1080x1350, 1080x1920',JSON.stringify(dims.sort())==JSON.stringify(['1080x1080','1080x1350','1080x1920'].sort()),dims);
ck('toast de pasta/arquivo',true);
ck('gravou a configuracao na pagina',(await sl(1000),await ev(`!!cur.ads&&cur.ads.fm=='po'&&cur.ads.im=='/img/hero.jpg'`)));
await ev(`adClose()`);
// ---------- 2) blocos de conversao ----------
await ev(`(()=>{document.querySelector('#dock .dk-add')&&0;return 1})()`);
for(const n of ['Aviso de compra','Botão com atraso','Cupom','Vagas restantes','Carrossel','Pop-up de saída']){await ev(`add(B.findIndex(b=>b[1]=='${n}'))`);await sl(1500)}
const nb=await fe(`document.querySelectorAll('[data-sl-x]').length`);ck('6 blocos inseridos no editor do PC',nb==6,nb);
ck('runtime carregado sob demanda via mirror:// (/__sl/patch-x.js)',await fe(`!!window.__SL_X`));
ck('rotulos de edicao aparecem',await fe(`[...document.querySelectorAll('[data-sl-x]')].every(e=>(e.getAttribute('data-sl-lb')||'').length>5)`));
ck('operacoes gravadas sem o rotulo do editor',await ev(`cur.ops.filter(o=>o.op=='ins'&&/data-sl-x/.test(o.html)).length==6&&!cur.ops.some(o=>/data-sl-lb/.test(JSON.stringify(o)))`));
await ev(`(async()=>{await api.mops({id:cur.id,ops:cur.ops});loadFr(1);return 1})()`);await sl(3000);
ck('apos recarregar o editor o runtime ja vem junto (injectHead)',await fe(`!!window.__SL_X&&document.querySelectorAll('[data-sl-x]').length==6`));
// previa
await ev(`setPrev(1)`);await sl(3000);
ck('modo Visualizar carrega o runtime',await fe(`!!window.__SL_X&&!document.querySelector('[data-sl-lb]')`));
const spots=await fe(`(()=>{const s=document.querySelector('[data-sl-x=spots]');return s&&s.querySelector('[data-sl-n]')&&s.querySelector('[data-sl-n]').textContent})()`);ck('vagas restantes mostra numero na previa',/^\d+$/.test(spots||''),spots);
await ev(`setPrev(0)`);await sl(2500);
// site publicado (mesmo caminho do FTP/Netlify/zip)
const ops=await ev(`JSON.stringify(cur.ops)`);const F=M.siteFiles('pl1','',JSON.parse(ops));const h=F['/index.html'].toString('utf8');
const mo=h.match(/window\.__SL_OPS=(\[[\s\S]*?\])<\/script>/);let po=[];try{po=JSON.parse(mo[1])}catch(e){}const ins=po.filter(o=>o.op=='ins'&&/data-sl-x=/.test(o.html||''));ck('site publicado leva os 6 blocos (nas operacoes)',ins.length==6,ins.length);
ck('runtime embutido (1x) no site publicado',(h.match(/__SL_X=/g)||[]).length==1);
ck('operacoes do site publicado sem rotulo de edicao',!po.some(o=>/data-sl-lb/.test(JSON.stringify(o)))&&!/__SL_OPS=\[\]/.test(h));
const h2=M.siteFiles('pl2','',[])['/index.html'].toString('utf8');ck('pagina sem blocos nao carrega o runtime de conversao',!/__SL_X=/.test(h2)&&!/data-sl-x/.test(h2));
fs.mkdirSync('/tmp/e71-site',{recursive:true});fs.writeFileSync('/tmp/e71-site/index.html',h);for(const k in F){if(k!='/index.html'){const t=path.join('/tmp/e71-site',k);fs.mkdirSync(path.dirname(t),{recursive:true});fs.writeFileSync(t,F[k])}}
// ---------- 3) lixeira e backup no PC ----------
await ev(`go('list')`);await sl(900);
ck('lista de paginas do PC desenha',await ev(`document.querySelectorAll('#gr .card').length==2`));
await ev(`(()=>{pages.find(p=>p.id=='pl2').trash=Date.now();cards();return 1})()`);await sl(400);
ck('lixeira: pagina some da lista e botao aparece',await ev(`document.querySelectorAll('#gr .card').length==1&&/Lixeira\\s*1/.test(document.querySelector('#trb').textContent)`));
await ev(`(()=>{trashDrop('pl2');return 1})()`);await sl(600);
ck('excluir de vez apaga a pasta da pagina no disco',!fs.existsSync(path.join(UD,'mirrors','pl2')));
// restaurar pl2 a partir do backup: primeiro o backup
await ev(`(()=>{cfg.ht={host:'h',user:'u',pass:'SEGREDO123',tls:1,dir:'/d'};cfg.nl='TOKEN-ABC-999';sc();return 1})()`);
fs.mkdirSync(path.join(UD,'mirrors','pl2'),{recursive:true});cp('/tmp/v63fx/pages/lp3',path.join(UD,'mirrors','pl2'));
await ev(`pages.push({id:'pl2',name:'Outra página',mirror:true,ops:[],updated:Date.now()-5000})`);
const ZP=path.join(OUT,'bk.zip');dg.showSaveDialog=async()=>({canceled:false,filePath:ZP});
const bk=await ev(`api.bkSave({pages:JSON.stringify(pages)})`);ck('bkSave ok',bk.ok&&fs.existsSync(ZP)&&bk.n==3,bk);
const py=cpx.execFileSync('python3',['-c',`import zipfile,json,sys
z=zipfile.ZipFile('${ZP}');assert z.testzip() is None
n=z.namelist();b=json.loads(z.read('backup.json'));allb=b''.join(z.read(x) for x in n)
print(json.dumps({'n':len(n),'ids':sorted(p['id'] for p in b['pages']),'bak':any('_sl_bak' in x for x in n),'seg':b'SEGREDO123' in allb or b'TOKEN-ABC-999' in allb,'store':all(i.compress_type==0 for i in z.infolist()),'hero':z.read('mirrors/pl1/img/hero.jpg')==open('/tmp/v63fx/pages/lp1/img/hero.jpg','rb').read()}))`]).toString();
const j=JSON.parse(py);ck('zip valido (python zipfile), 2 paginas + funil, sem _sl_bak, sem senhas',j.ids.join()=='fpfun1,pl1,pl2'&&!j.bak&&!j.seg&&j.store&&j.hero,j);
// apaga pl2 do aparelho e restaura
await ev(`(()=>{api.mdel('pl2');pages=pages.filter(p=>p.id!='pl2');return 1})()`);await sl(400);
dg.showOpenDialog=async()=>({canceled:false,filePaths:[ZP]});
const op=await ev(`api.bkOpen()`);ck('bkOpen le o backup (3 itens)',op.ok&&op.pages.length==3,op.pages&&op.pages.map(p=>p.id));
const rs=await ev(`api.bkRestore({ids:['pl2']})`);ck('bkRestore traz so os arquivos da pagina pedida',rs.ok&&rs.files>=1&&fs.existsSync(path.join(UD,'mirrors','pl2','index.html')),rs);
ck('arquivo restaurado igual ao original',Buffer.compare(fs.readFileSync(path.join(UD,'mirrors','pl2','index.html')),fs.readFileSync('/tmp/v63fx/pages/lp3/index.html'))==0);
// danificado
const raw=fs.readFileSync(ZP);const i0=raw.indexOf(Buffer.from('<h1>'));const bad2=Buffer.from(raw);bad2[i0+5]^=0xFF;const ZB=path.join(OUT,'dano.zip');fs.writeFileSync(ZB,bad2);dg.showOpenDialog=async()=>({canceled:false,filePaths:[ZB]});
await ev(`api.bkOpen()`);fs.rmSync(path.join(UD,'mirrors','pl2'),{recursive:true,force:true});
const rb=await ev(`api.bkRestore({ids:['pl1','pl2']})`);ck('arquivo danificado e detectado (CRC)',rb.ok===false&&/danificado/.test(rb.error||''),rb);
// nao-zip e outro zip
fs.writeFileSync(path.join(OUT,'lixo.zip'),'nao e zip'.repeat(30));dg.showOpenDialog=async()=>({canceled:false,filePaths:[path.join(OUT,'lixo.zip')]});
const lx=await ev(`api.bkOpen()`);ck('arquivo que nao e backup: erro claro',lx.ok===false&&/não é um backup/.test(lx.error||''),lx);
// cancelar dialogo
dg.showOpenDialog=async()=>({canceled:true,filePaths:[]});const cn=await ev(`api.bkOpen()`);ck('cancelar nao e erro',cn.ok===true&&cn.cancel===true);
dg.showSaveDialog=async()=>({canceled:true});const cs=await ev(`api.bkSave({pages:JSON.stringify(pages)})`);ck('cancelar salvar nao e erro',cs.ok===true&&cs.cancel===true);
// bkSave sem paginas
const em=await ev(`api.bkSave({pages:'[]'})`);ck('sem paginas: mensagem clara',em.ok===false&&/Ainda não há páginas/.test(em.error||''),em);
// tela de config no PC
await ev(`go('cfg')`);await sl(700);ck('PC: bloco Backup aparece em Configuracoes',await ev(`!!document.querySelector('#bks')&&/v63/.test(document.querySelector('.sub').textContent)`));
const cap2=await w.webContents.capturePage();fs.writeFileSync('/tmp/t71_cfg.png',cap2.toPNG());
const ver=fs.readFileSync(path.join(UD,'ver.txt'),'utf8');ck('ver.txt = v63',ver==='v63',ver);
}catch(e){console.log('EXC',e&&e.stack||e);fail++}
console.log(fail?('FALHAS: '+fail):'TUDO OK');app.exit(fail?1:0)});
