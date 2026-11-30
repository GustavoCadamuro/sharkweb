// teste de sincronizacao das configuracoes (computador + celular + hub falso estilo PHP)
const fs=require('fs');const src=fs.readFileSync('/home/claude/sharkweb/desktop/index.html','utf8');
const i0=src.indexOf('function makeSync(E){'),i1=src.indexOf('if(typeof module!=')
const makeSync=new Function(src.slice(i0,i1)+';return makeSync')();
const p0=src.indexOf('const PREF_K='),p1=src.indexOf('function prefApplied(ch){');const p2=src.indexOf('\n',p1);
const prefCode=src.slice(p0,p2);
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));c?ok++:bad++};
// hub falso (PHP: {} vazio vira [])
const hub={rev:0,data:{},posts:0,body:null};
const phpish=v=>Array.isArray(v)?v.map(phpish):v&&typeof v=='object'?(Object.keys(v).length?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,phpish(x)])):[]):v;
const b64=s=>Buffer.from(s).toString('base64');
async function shttp(o){const u=new URL(o.url),a=u.searchParams.get('a'),post=o.method=='POST';const body=o.b64?Buffer.from(o.b64,'base64').toString():'';
 const J=(st,j)=>({status:st,b64:b64(JSON.stringify(j))});
 if(a=='ping')return J(200,{ok:1,post:8e6,v:2});
 if(a=='index')return J(200,{ok:1,rev:0,pages:{}});
 if(a=='settings'){if(post){const b=JSON.parse(body);hub.rev++;hub.posts++;hub.data=phpish(JSON.parse(JSON.stringify(b.data)));return J(200,{ok:1,rev:hub.rev})}return J(200,{ok:1,rev:hub.rev,data:hub.data})}
 return J(404,{})}
function device(name,mobile,initCfg){
  const ctx={name,mobile};
  const code=`let cfg=INIT;const api={mobile:MOB,cfgSave(){}};const localStorage={setItem(){},getItem(){return null}};const dd={};let view='dash';const render=()=>{ctx.rendered=(ctx.rendered||0)+1};const document={querySelector(){return null},activeElement:null};let SYNC={prefKick(){ctx.kicks=(ctx.kicks||0)+1}};
${prefCode}
const sc=()=>{prefTouch()};
return{prefMerge,sc,get cfg(){return cfg},set SYNC(v){SYNC=v},dd}`;
  const D=new Function('INIT','MOB','ctx',code)(initCfg,mobile,ctx);ctx.D=D;
  const E={api:{shttp},store:{_m:{},get(k){return this._m[k]||null},set(k,v){this._m[k]=v}},cfg:()=>D.cfg,getPages:()=>[],setPages(){},uid:()=>'x',visible:()=>true,onStatus(){},prefMerge:D.prefMerge};
  if(mobile)E.shareIn=d=>{D.cfg.doms=d.doms||[]};else E.shareOut=()=>({doms:[{h:'a.com',dir:'/x'}],dir:'/x'});
  const S=makeSync(E);D.SYNC=S;ctx.S=S;return ctx}
(async()=>{
const conn={url:'http://h/api.php',key:'k'.repeat(24),on:1};
const desk=device('pc',false,{sync:conn,ck:{id:'C1',tok:'ck-secret'},mt:{tok:'meta-secret',acct:'123'},dc:{tax:5,cost:2,fees:1},cm:{cols:['profit','roas'],clean:true,cor:{cpm:{g:['<',20]}}},cpl:{'1':'ProdA'},cprod:{},chist:[{t:100,id:'1',w:'s',b:'PAUSED'}],heatTok:'DESK-HEAT',lv:'camp',dpv:1,ht:{host:'ftp',pass:'segredo'}});
const ph=device('cel',true,{sync:conn,heatTok:'PHONE-HEAT',lv:'list',cm:{cols:['spend'],vs:true},cpl:{'2':'ProdB'}});
const R=async d=>{await d.S.run(true)};
await R(desk);
T('computador publicou as configurações',typeof hub.data.pj=='string'&&/ck-secret/.test(hub.data.pj),hub.data.pj&&hub.data.pj.length+' bytes');
T('pj é texto (sem virar lista do PHP)',typeof hub.data.pj=='string');
T('endereço/pastas continuam indo',hub.data.dir=='/x'&&hub.data.doms.length==1);
await R(ph);
const pc=ph.D.cfg;
T('celular recebeu tokens',pc.ck&&pc.ck.tok=='ck-secret'&&pc.mt&&pc.mt.tok=='meta-secret'&&pc.mt.acct=='123');
T('celular recebeu config das campanhas igual',JSON.stringify(pc.cm)==JSON.stringify(desk.D.cfg.cm),JSON.stringify(pc.cm));
T('regras de cor chegaram',pc.cm.cor&&pc.cm.cor.cpm.g[1]==20);
T('celular recebeu config do dashboard',pc.dc&&pc.dc.tax==5);
T('histórico chegou',Array.isArray(pc.chist)&&pc.chist.length==1);
T('produtos por campanha unidos',pc.cpl['1']=='ProdA'&&pc.cpl['2']=='ProdB');
T('token de calor do computador vence',pc.heatTok=='DESK-HEAT');
T('última tela e olhinho ficam por aparelho',pc.lv=='list'&&pc.dpv===undefined);
T('senha da hospedagem NÃO vai',!/segredo/.test(hub.data.pj)&&pc.ht===undefined);
T('celular preservou doms/dir do hub',hub.data.dir=='/x'&&hub.data.doms.length==1);
await R(desk);
T('computador recebeu produto do celular',desk.D.cfg.cpl['2']=='ProdB');
// estabilidade: nada de postar sem mudanca
const p0=hub.posts;await R(desk);await R(ph);await R(desk);await R(ph);
T('sem mudanças = sem novos envios',hub.posts==p0,hub.posts-p0);
// celular muda uma preferência -> computador recebe
await new Promise(r=>setTimeout(r,5));
ph.D.cfg.cm=Object.assign({},ph.D.cfg.cm,{vs:true,clean:false});ph.D.sc();
T('mudança no celular é carimbada',ph.D.cfg.pt.cm>1000);
await R(ph);await R(desk);
T('computador recebeu a mudança do celular',desk.D.cfg.cm.vs===true&&desk.D.cfg.cm.clean===false,JSON.stringify(desk.D.cfg.cm));
T('tela do computador foi redesenhada',desk.rendered>=1,desk.rendered);
// computador muda depois -> celular recebe
await new Promise(r=>setTimeout(r,5));
desk.D.cfg.mt={tok:'meta-NOVO',acct:'123'};desk.D.sc();await R(desk);await R(ph);
T('troca de token no computador chega ao celular',ph.D.cfg.mt.tok=='meta-NOVO');
// conflito: os dois mudam, vale o mais recente
await new Promise(r=>setTimeout(r,5));
ph.D.cfg.dc={tax:9,cost:2,fees:1};ph.D.sc();await new Promise(r=>setTimeout(r,8));desk.D.cfg.dc={tax:7,cost:2,fees:1};desk.D.sc();
await R(desk);await R(ph);await R(desk);
T('conflito: o mais recente vence nos dois',desk.D.cfg.dc.tax==7&&ph.D.cfg.dc.tax==7,desk.D.cfg.dc.tax+'/'+ph.D.cfg.dc.tax);
// histórico unido
desk.D.cfg.chist=[{t:300,id:'2',w:'s',b:'PAUSED'}].concat(desk.D.cfg.chist);desk.D.sc();ph.D.cfg.chist=[{t:200,id:'3',w:'b',a:10,b:20}].concat(ph.D.cfg.chist);ph.D.sc();
await R(ph);await R(desk);await R(ph);
T('histórico junta os dois',desk.D.cfg.chist.length==3&&ph.D.cfg.chist.length==3&&desk.D.cfg.chist[0].t==300,desk.D.cfg.chist.length+'/'+ph.D.cfg.chist.length);
const p1=hub.posts;await R(desk);await R(ph);await R(desk);T('estável de novo',hub.posts==p1,hub.posts-p1);
// celular novo (vazio) herda tudo
const ph2=device('cel2',true,{sync:conn});await R(ph2);
T('celular novo fica idêntico',['ck','mt','dc','cm','chist','cpl','heatTok'].every(k=>JSON.stringify(ph2.D.cfg[k])==JSON.stringify(desk.D.cfg[k])));
// hub antigo sem pj nem nada
hub.data={doms:[],dir:''};hub.rev++;const ph3=device('cel3',true,{sync:conn,mt:{tok:'meu'}});await R(ph3);
T('hub antigo: celular não perde o que tinha',ph3.D.cfg.mt.tok=='meu'&&/meu/.test(hub.data.pj));

// ao colar o código: puxa na hora e avisa se o computador ainda não mandou
hub.data={};hub.rev++;const ph4=device('cel4',true,{sync:conn});
const r1=await ph4.S.prefsNow();T('hub vazio: avisa que ainda não chegou',r1.had===false);
const deskB=device('pcB',false,{sync:conn,mt:{tok:'TOK-B'},ck:{id:'CB'}});await deskB.S.run(true);
const r2=await ph4.S.prefsNow();T('depois que o computador manda: chega na hora',r2.had===true&&ph4.D.cfg.mt.tok=='TOK-B'&&ph4.D.cfg.ck.id=='CB');
console.log('RESULT ok='+ok+' bad='+bad);process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
