// v63.152: sincronizacao de paginas e produtos entre dois aparelhos, contra o ponto de encontro DE VERDADE (o api.php do main.js rodando em "php -S").
// Cobre o defeito das copias "(versão deste aparelho)" em Produtos: produto nunca vira copia, nome de copia nao empilha, e nada fica indo e voltando.
const fs=require('fs'),http=require('http'),cr=require('crypto'),cp=require('child_process'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'../../..'),ROOT=fs.existsSync(R+'/desktop/index.html')?R:'/home/claude/sharkweb';
const src=fs.readFileSync(ROOT+'/desktop/index.html','utf8'),i0=src.indexOf('function makeSync(E){'),i1=src.indexOf("if(typeof module!=",i0);
const makeSync=new Function(src.slice(i0,i1)+';return makeSync')();
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));c?ok++:bad++};
const sha1=b=>cr.createHash('sha1').update(b).digest('hex'),sl=ms=>new Promise(r=>setTimeout(r,ms));
const KEY='k'.repeat(24),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sl61-')),dir=tmp+'/home/domains/hub.test/public_html/_sl_abcdef12';
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(dir+'/api.php',Buffer.from(/const HUBPHP=Buffer\.from\('([A-Za-z0-9+/=]+)'/.exec(fs.readFileSync(ROOT+'/desktop/main.js','utf8'))[1],'base64'));
fs.writeFileSync(dir+'/config.php',"<?php return ['kh'=>'"+cr.createHash('sha256').update(KEY).digest('hex')+"','dir'=>'d_0123456789ab'];");
const PORT=20000+Math.floor(Math.random()*20000),php=cp.spawn('php',['-S','127.0.0.1:'+PORT,'-t',tmp+'/home/domains/hub.test/public_html'],{stdio:'ignore'});
const URL0='http://127.0.0.1:'+PORT+'/_sl_abcdef12/api.php';
const shttp=o=>new Promise(res=>{const u=new URL(o.url),body=o.b64?Buffer.from(o.b64,'base64'):null;
  const rq=http.request({host:u.hostname,port:u.port,path:u.pathname+u.search,method:o.method||'GET',headers:Object.assign({},o.headers||{},body?{'content-length':body.length}:{})},r=>{const ch=[];r.on('data',d=>ch.push(d));r.on('end',()=>res({status:r.statusCode,b64:Buffer.concat(ch).toString('base64')}))});
  rq.on('error',e=>res({status:0,error:String(e.message)}));if(body)rq.write(body);rq.end()});
let UID=0;
function device(name){
  const F={},D={name,pages:[],F};
  const api={shttp,
    sfList:async id=>Object.entries(F[id]||{}).map(([p,b])=>({p,s:b.length,h:sha1(b)})),
    sfRead:async({id,p,off,len})=>({b64:F[id][p].subarray(off,off+len).toString('base64')}),
    sfWrite:async({id,p,b64,off,total})=>{const b=Buffer.from(b64||'','base64');F[id]=F[id]||{};const k='~'+p,cur=off?F[id][k]||Buffer.alloc(0):Buffer.alloc(0),n=Buffer.concat([cur,b]);if(n.length>=total){F[id][p]=n;delete F[id][k]}else F[id][k]=n;return{ok:true}},
    sfRm:async({id,p})=>{if(F[id])delete F[id][p]},mdup:async({from,to})=>{F[to]=Object.assign({},F[from]||{});return{ok:true}},mdel:async id=>{delete F[id]},save:async()=>{}};
  const store={_m:{},get(k){return this._m[k]||null},set(k,v){this._m[k]=v}};
  const E={api,store,cfg:()=>({sync:{on:1,url:URL0,key:KEY}}),getPages:()=>D.pages,setPages:a=>{D.pages=a},uid:()=>name+'c'+(++UID),visible:()=>true,onStatus(){},onChange(){}};
  D.S=makeSync(E);D.E=E;D.get=id=>D.pages.find(p=>p.id==id);
  D.page=(id,nm,html,x)=>{F[id]={'/index.html':Buffer.from(html)};D.pages.push(Object.assign({id,name:nm,ops:[],mirror:true,updated:Date.now()},x||{}))};
  D.names=()=>D.pages.filter(p=>!p.trash).map(p=>p.name).sort().join(' | ');
  D.run=async()=>{await D.S.run(true);const e=D.S.info().err;if(e)console.log('   ('+name+' erro: '+e+')')};
  return D}
const settle=async(...ds)=>{for(let i=0;i<4;i++)for(const d of ds)await d.run()};
const copies=d=>d.pages.filter(p=>/\(versão/.test(p.name||'')).map(p=>p.name);
(async()=>{try{
for(let i=0;i<60;i++){const r=await shttp({url:URL0+'?a=ping',headers:{'X-SL-Key':KEY}});if(r.status==200)break;await sl(100)}
const A=device('A'),B=device('B');
/* 1) basico */
A.page('p1','Front','<h1>front</h1>');A.page('p2','Upsell','<h1>up</h1>');A.page('p3','Down','<h1>down</h1>');
A.pages.push({id:'pr1',kind:'product',name:'Robotica',color:'#22c55e',img:'',items:[{pid:'p1',role:'front'},{pid:'p2',role:'up'}],created:1,updated:Date.now()});
await settle(A,B);
T('B recebe paginas, arquivos e o produto',!!B.get('p1')&&!!B.get('pr1')&&B.F.p1&&B.F.p1['/index.html'].toString()=='<h1>front</h1>'&&B.get('pr1').items.length==2,B.names());
/* 2) os dois mexem no MESMO produto: um coloca p3, o outro tira p2 e troca o nome */
await sl(5);A.get('pr1').items.push({pid:'p3',role:'down'});A.get('pr1').updated=Date.now();
await sl(5);B.get('pr1').items=B.get('pr1').items.filter(i=>i.pid!='p2');B.get('pr1').name='Robótica nova';B.get('pr1').updated=Date.now();
await settle(A,B);
const ia=A.get('pr1').items.map(i=>i.pid).join(),ib=B.get('pr1').items.map(i=>i.pid).join();
T('produto editado nos dois: nenhuma copia',!copies(A).length&&!copies(B).length&&A.pages.filter(p=>p.kind=='product').length==1&&B.pages.filter(p=>p.kind=='product').length==1,copies(A).concat(copies(B)).join());
T('junta: o que um colocou entra, o que o outro tirou sai',ia=='p1,p3'&&ib=='p1,p3',ia+' / '+ib);
T('vale o nome mais recente nos dois',A.get('pr1').name=='Robótica nova'&&B.get('pr1').name=='Robótica nova');
/* 3) parear de novo (um aparelho perde a memoria da sincronizacao) com o produto diferente em cada lado */
B.S.reset();await sl(5);B.get('pr1').color='#ef4444';B.get('pr1').updated=Date.now();await sl(5);A.get('pr1').pin=1;A.get('pr1').updated=Date.now();
await settle(A,B);
T('parear de novo: nenhuma copia de produto nem de pagina',!copies(A).length&&!copies(B).length&&A.pages.length==4&&B.pages.length==4,A.pages.length+'/'+B.pages.length+' '+copies(A).concat(copies(B)).join());
T('produto igual nos dois depois de parear',JSON.stringify(A.get('pr1'))==JSON.stringify(B.get('pr1')));
/* 3b) parear de novo sem base, cada lado com uma pagina a mais no produto: ficam as duas */
A.S.reset();B.S.reset();A.page('p4','Extra A','<p>a</p>');B.page('p5','Extra B','<p>b</p>');await sl(5);
A.get('pr1').items.push({pid:'p4',role:'other'});A.get('pr1').updated=Date.now();await sl(5);B.get('pr1').items.push({pid:'p5',role:'other'});B.get('pr1').updated=Date.now();
await settle(A,B);
const s3=d=>d.get('pr1').items.map(i=>i.pid).sort().join();
T('sem base: junta as paginas dos dois lados',s3(A)=='p1,p3,p4,p5'&&s3(B)=='p1,p3,p4,p5'&&!copies(A).length&&!copies(B).length,s3(A)+' / '+s3(B));
/* 4) pagina com o mesmo conteudo e ficha diferente (ex.: publicou num, renomeou no outro): sem copia */
await sl(5);A.get('p1').pubAt=Date.now();A.get('p1').pub=true;A.get('p1').url='https://x.com/front/';A.get('p1').updated=Date.now();
await sl(5);B.get('p1').pin=1;B.get('p1').updated=Date.now();
await settle(A,B);
T('pagina com o mesmo conteudo: sem copia',!copies(A).length&&!copies(B).length&&JSON.stringify(A.get('p1'))==JSON.stringify(B.get('p1')),copies(A).concat(copies(B)).join());
/* 5) conflito de verdade: os dois editaram o CONTEUDO da mesma pagina */
await sl(5);A.get('p2').ops=[{op:'text',path:[0],v:'do A',t:1}];A.get('p2').updated=Date.now();
await sl(5);B.get('p2').ops=[{op:'text',path:[0],v:'do B',t:2}];B.get('p2').updated=Date.now();
await settle(A,B);
const c5=copies(A);
T('conteudo editado nos dois: fica a mais recente e UMA copia da outra',c5.length==1&&copies(B).length==1&&A.get('p2').ops[0].v=='do B'&&B.get('p2').ops[0].v=='do B',c5.join());
const cA=A.pages.find(p=>/\(versão/.test(p.name)),cB=B.pages.find(p=>p.id==cA.id);
T('a copia guarda o trabalho do outro e chega nos dois aparelhos',cA.ops[0].v=='do A'&&!!cB&&cB.ops[0].v=='do A'&&!cA.pub);
/* 5b) conflito de novo NA COPIA: o nome nao empilha */
await sl(5);cA.ops=[{op:'text',path:[0],v:'A2',t:3}];cA.updated=Date.now();await sl(5);cB.ops=[{op:'text',path:[0],v:'B2',t:4}];cB.updated=Date.now();
await settle(A,B);
T('nome de copia nao empilha',![...A.pages,...B.pages].some(p=>(String(p.name).match(/\(versão/g)||[]).length>1),copies(A).join(' ; '));
/* 6) arquivo mudou num lado e a ficha no outro: conflito de verdade continua virando copia (nunca perde trabalho) */
/* 7) estabilidade: depois de tudo, rodar de novo nao muda nem envia nada */
const snap=d=>JSON.stringify(d.pages.map(p=>[p.id,p.name,p.updated]).sort());
const a0=snap(A),b0=snap(B),idx=async()=>JSON.parse(Buffer.from((await shttp({url:URL0+'?a=index',headers:{'X-SL-Key':KEY}})).b64,'base64').toString()).rev;
const r0=await idx();await settle(A,B);await settle(B,A);
T('sem mudanca = nada vai e volta',snap(A)==a0&&snap(B)==b0&&(await idx())==r0,(await idx())+' x '+r0);
T('os dois aparelhos com as mesmas paginas',A.names()==B.names(),A.names()+' /// '+B.names());
T('sem erro de sincronizacao',!A.S.info().err&&!B.S.info().err,A.S.info().err+'|'+B.S.info().err);
/* 8) excluir de vez num aparelho some no outro (nao volta como copia) */
A.S.tomb('p5');A.pages=A.pages.filter(p=>p.id!='p5');delete A.F.p5;await settle(A,B);
T('pagina apagada some no outro aparelho',!B.get('p5')&&!A.get('p5'));
}catch(e){console.log('FAIL erro '+(e&&e.stack||e));bad++}
console.log('RESULT ok='+ok+' bad='+bad);php.kill();fs.rmSync(tmp,{recursive:true,force:true});process.exit(0)})();
