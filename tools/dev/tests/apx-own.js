// v63.161 (pedido dele 02/01): campanha que ELE cria com mais de R$ 30 tem o inicial dela (o valor que ele pos) e sobe 30% do orcamento atual a cada venda.
// Campanha que comecou com ate R$ 30, ou que ja existia antes de 01/01/2027, NAO pode mudar em nada.
// Parte A: a regra nova, caso a caso, num "Facebook" de mentira com historico (quem criou, quem mudou o orcamento).
// Parte B: o motor de HOJE (fixtures/apex-63160.js, a v63.160 como ele usa) e o motor novo lado a lado, rodada por rodada, em semanas de dias inventados
//          so com campanhas da regra de sempre: tudo o que o Apex grava, avisa e guarda tem que sair IGUAL.
// Parte C: semanas misturando campanhas com inicial dele e campanhas da regra de sempre: as regras novas nunca podem quebrar.
const path=require('path'),fs=require('fs'),crypto=require('crypto'),R0=path.resolve(__dirname,'../../..'),R=fs.existsSync(R0+'/desktop/apex.js')?R0:'/home/claude/sharkweb';
global.APXL=require(R+'/desktop/apexlearn.js');   /* os dois motores usam o mesmo aprendizado */
const A=require(R+'/desktop/apex.js'),OLD=require(R+'/tools/dev/fixtures/apex-63160.js');
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(c?'':' -> '+(x===undefined?'':typeof x=='string'?x:JSON.stringify(x))));c?ok++:bad++};
const H=36e5,M=6e4,realNow=Date.now,realRand=Math.random;
/* so para o teste andar rapido: a conta de data e hora de Sao Paulo (a parte lenta do motor) e feita uma vez por horario e guardada. O resultado e o mesmo, vale igual para os dois motores. */
for(const fn of['toLocaleDateString','toLocaleString']){const real=Date.prototype[fn],memo=new Map();Date.prototype[fn]=function(l,o){const k=this.getTime()+'|'+l+'|'+(o?JSON.stringify(o):'');let v=memo.get(k);if(v===undefined){v=real.call(this,l,o);if(memo.size>4e6)memo.clear();memo.set(k,v)}return v}}
const sp=s=>Date.parse(s.replace(' ','T')+':00-03:00'),spDay=t=>new Date(t-3*H).toISOString().slice(0,10),spMin=t=>{const d=new Date(t-3*H);return d.getUTCHours()*60+d.getUTCMinutes()},addDay=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const CFG={on:true,observe:false,name:'Apex',init:15,cpaMax:15,ask:200};
const ID=n=>'1202570562808'+String(30000+n);

/* ---------- um Facebook de mentira, com historico da conta ---------- */
function World(t0,Eng){
 const W={now:sp(t0),C:[],orders:[],sets:[],msgs:[],hist:[],mem:null,oid:1,bornFail:0,noMk:false,bornCalls:0,E:Eng||A};
 W.at=s=>{W.now=sp(s)};W.fwd=m=>{W.now+=m*M};W.c=id=>W.C.find(q=>q.id==id);
 W.add=(id,o)=>{o=o||{};const c={id,name:o.name||('Cv '+id.slice(-2)),st:o.st||'ACTIVE',db:o.db==null?15:o.db,ct:o.ct?sp(o.ct):W.now,D:{}};W.C.push(c);W.hist.push({id,t:c.ct,mk:1,own:!!o.app,to:c.db});return c};
 W.user=(id,to)=>{const c=W.c(id);W.hist.push({id,t:W.now-2*M,own:false,from:c.db,to});c.db=to};          /* ele, no Gerenciador de Anuncios */
 W.app=(id,to,t)=>{const c=W.c(id);W.hist.push({id,t:t||W.now,own:true,from:c.db,to});c.db=to};          /* pelo token do Shark Lab, sem a memoria deste Apex saber */
 W.day=id=>{const c=W.c(id),d=spDay(W.now);return c.D[d]||(c.D[d]={spend:0,clicks:0,imps:0,pur:0,ic:0,lpv:0})};
 W.spend=(id,v,clicks,ic)=>{const d=W.day(id);d.spend=+(d.spend+v).toFixed(2);d.clicks+=clicks==null?Math.round(v/1.2):clicks;d.imps+=400;d.ic+=ic||0};
 W.sale=id=>{const c=W.c(id),d=W.day(id);d.ic+=1;d.pur+=1;W.orders.push({id:W.oid++,st:'paid',amount:24.9,fees:2.5,created:new Date(W.now-5*M).toISOString(),paid:new Date(W.now-4*M).toISOString(),camp:c.name+'|'+c.id,prod:'+500 Slides',offer:''})};
 W.raw=()=>{const td=spDay(W.now),ads=[],meta={};for(const c of W.C){meta[c.id]={name:c.name,st:c.st,eff:c.st,db:c.db,ct:new Date(c.ct).toISOString()};for(const d of[td,addDay(td,-1),addDay(td,-2),addDay(td,-3)])if(c.D[d])ads.push(Object.assign({date:d,cid:c.id,name:c.name},c.D[d]))}return{ads,orders:W.orders.filter(x=>W.now-Date.parse(x.created)<9*864e5),meta,err:{}}};
 W.io={src:'pc',raw:async()=>W.raw(),
  set:async(id,ch)=>{const c=W.c(id);if(!c)throw new Error('?');W.sets.push({t:W.now,id,daily:ch.daily,status:ch.status});if(ch.status)c.st=ch.status;if(ch.daily!=null){W.hist.push({id,t:W.now,own:true,from:c.db,to:ch.daily,apex:1});c.db=ch.daily}return true},
  copy:async id=>{const n='9'+String(id).slice(1);W.add(n,{db:W.c(id).db,app:1,st:'PAUSED',name:W.c(id).name+' — Cópia'});return n},
  check:async id=>{const c=W.c(id)||{};return{st:c.st,eff:c.st,db:c.db}},utm:async()=>({}),
  who:async since=>W.hist.filter(h=>!h.mk&&h.t>=since).map(h=>({id:h.id,t:h.t,own:h.own,from:h.from,to:h.to})),
  born:async(id,since)=>{W.bornCalls++;if(W.bornFail>0){W.bornFail--;throw new Error('o Facebook nao respondeu')}const mk=W.hist.find(h=>h.mk&&h.id==id);return{ok:true,full:true,v0:mk&&!W.noMk?mk.to:0,app:!!(mk&&mk.own),ev:W.hist.filter(h=>!h.mk&&h.id==id&&h.t>=since).map(h=>({id:h.id,t:h.t,own:h.own,from:h.from,to:h.to}))}},
  notify:async t=>{W.msgs.push(String(t))},second:async()=>({ok:true}),sleep:async()=>{}};
 W.tick=async cfg=>{Date.now=()=>W.now;const n0=W.sets.length,m0=W.msgs.length;let out;try{out=await W.E.cycle(W.io,cfg||CFG,W.mem,W.now)}finally{Date.now=realNow}W.mem=out.mem;W.last={sets:W.sets.slice(n0),msgs:W.msgs.slice(m0),out};return W.last};
 W.own=id=>(W.mem.own||{})[id];W.ini=id=>A.ownOf(W.mem,id);
 W.log=id=>(W.mem.hist||[]).filter(h=>h.cid==id);
 return W;
}
/* venda + checagem: devolve o orcamento depois */
const sell=async(W,id,cfg)=>{W.fwd(12);W.spend(id,3,4);W.sale(id);await W.tick(cfg);return W.c(id).db};

const ONLY=process.env.ONLY||'ABCD';   /* ONLY=A (ou B, C, D) roda so uma parte */
(async()=>{
/* ================= Parte A: a regra nova ================= */
if(ONLY.includes('A')){
const a=ID(1),b=ID(2);
{ // A1: o caso dele: campanha criada com R$ 60
 const W=World('2027-01-06 09:00');W.add(a,{db:60,name:'Cv 01 Bio Latam CL'});W.add(b,{db:15,name:'Robô - Cv 30 (CL)'});
 W.fwd(2);let r=await W.tick();
 T('A1 criada por ele com R$ 60: identificada na primeira checagem (inicial R$ 60)',W.own(a)&&W.own(a).top==60&&W.ini(a)==60&&W.mem.base[a].v==60,W.own(a));
 T('A1b a de R$ 15 criada no mesmo dia fica na regra de sempre',W.own(b)&&W.own(b).top===0&&W.ini(b)==0&&W.mem.base[b].v==15,W.own(b));
 T('A1c identificar nao grava nada no Facebook e avisa uma vez',r.sets.length==0&&r.msgs.filter(m=>/🔵/.test(m)&&/R\$\s?60/.test(m)).length==1,r.msgs);
 r=await W.tick();T('A1d nao avisa de novo nem pergunta ao Facebook de novo',r.msgs.filter(m=>/🔵/.test(m)).length==0&&W.bornCalls==2,W.bornCalls);
 W.at('2027-01-06 10:00');W.spend(a,9,8);W.spend(b,9,8);
 const seq=[];for(let i=0;i<5;i++)seq.push(await sell(W,a));
 T('A2 cada venda sobe 30% do orcamento atual: 60 → 78 → 101 → 131 → 170 → 200 (teto)',seq.join()=='78,101,131,170,200',seq.join());
 T('A2b o motivo no Historico fala dos 30% e do inicial dele',/30%/.test(W.log(a).find(h=>h.type=='scale').why)&&/inicial seu/.test(W.log(a).find(h=>h.type=='scale').why),W.log(a)[0]);
 const n0=W.sets.length;W.fwd(12);W.spend(a,3,4);W.sale(a);r=await W.tick();
 T('A2c no teto de R$ 200 nao passa sozinho: pede autorizacao',W.c(a).db==200&&W.sets.length==n0&&r.msgs.some(m=>/🔔/.test(m)),r.msgs);
 const sb=[];for(let i=0;i<3;i++)sb.push(await sell(W,b));
 T('A3 a de R$ 15 continua dobrando como sempre: 15 → 30 → 60, e de 60 para cima pelo CPC',sb[0]==30&&sb[1]==60&&[80,90,120].includes(sb[2]),sb.join());
 W.at('2027-01-06 23:40');W.spend(a,2,2);W.sale(a);W.sale(b);r=await W.tick();
 T('A4 depois das 23h30 nao aumenta (continua valendo)',r.sets.length==0,r.sets);
 W.at('2027-01-07 00:05');r=await W.tick();
 T('A5 meia-noite: a dele volta para R$ 60 (nao R$ 15) e a outra volta para R$ 15',W.c(a).db==60&&W.c(b).db==15&&r.sets.some(s=>s.id==a&&s.daily==60)&&r.sets.some(s=>s.id==b&&s.daily==15),r.sets);
 W.at('2027-01-07 00:35');r=await W.tick();W.at('2027-01-07 09:00');const r2=await W.tick();
 T('A5b depois da volta fica em R$ 60, sem mexer de novo',r.sets.length==0&&r2.sets.length==0&&W.c(a).db==60,[r.sets,r2.sets]);
 W.at('2027-01-08 00:05');r=await W.tick();
 T('A5c dia sem venda: na outra meia-noite continua R$ 60 (nada a gravar)',r.sets.filter(s=>s.id==a).length==0&&W.c(a).db==60,r.sets);
}
{ // A6: o CPC nao muda os 30% (na regra de sempre, de 60 para cima, muda)
 const res=[];for(const[spd,ck]of[[12,15],[18,10],[25,10],[6,5]]){const W=World('2027-01-06 09:00');W.add(a,{db:60});W.add(b,{db:60,ct:'2026-12-20 10:00'});W.fwd(30);await W.tick();W.spend(a,spd,ck);W.spend(b,spd,ck);W.fwd(10);W.sale(a);W.sale(b);await W.tick();res.push(W.c(a).db+'/'+W.c(b).db)}
 T('A6 com CPC 0,80, 1,80, 2,50 ou poucos cliques a dele sobe sempre para 78; a antiga de R$ 60 segue o CPC (120, 90, 80, 90)',res.join()=='78/120,78/90,78/80,78/90',res.join());
}
{ // A7: a linha dos R$ 30 e a data
 const W=World('2027-01-06 09:00');const c30=ID(3),c31=ID(4),old60=ID(5),edge=ID(6),c3001=ID(7);
 W.add(c30,{db:30});W.add(c31,{db:31});W.add(c3001,{db:30.5});W.add(old60,{db:60,ct:'2026-12-31 23:59'});W.add(edge,{db:60,ct:'2027-01-01 00:00'});
 W.fwd(30);await W.tick();
 T('A7 criada com exatamente R$ 30: regra de sempre. Com R$ 31 ou R$ 30,50: inicial dela',W.ini(c30)==0&&W.own(c30).top===0&&W.ini(c31)==31&&W.ini(c3001)==30.5,[W.own(c30),W.own(c31),W.own(c3001)]);
 T('A7b criada em 31/12/2026 (antes da regra) com R$ 60: regra de sempre, sem perguntar ao Facebook; criada em 01/01/2027: inicial dela',W.own(old60).top===0&&W.ini(edge)==60&&W.bornCalls==4,[W.own(old60),W.bornCalls]);
 W.fwd(20);for(const id of[c30,c31,old60])W.spend(id,6,12);W.fwd(5);for(const id of[c30,c31,old60])W.sale(id);await W.tick();
 T('A7c venda: a de 30 dobra (60), a de 31 sobe 30% (40), a antiga de 60 dobra ate 120 pelo CPC bom',W.c(c30).db==60&&W.c(c31).db==40&&W.c(old60).db==120,[W.c(c30).db,W.c(c31).db,W.c(old60).db]);
 W.at('2027-01-07 00:05');await W.tick();
 T('A7d meia-noite: 30 e a antiga voltam para R$ 15; a de 31 volta para R$ 31',W.c(c30).db==15&&W.c(old60).db==15&&W.c(c31).db==31&&W.c(edge).db==60,[W.c(c30).db,W.c(old60).db,W.c(c31).db]);
}
{ // A8: comecou com R$ 15 e SUBIU depois (pelo Apex ou por ele): continua na regra de sempre
 const W=World('2027-01-06 09:00');W.add(a,{db:15});W.add(b,{db:15});W.fwd(30);await W.tick();
 W.spend(a,5,6);await sell(W,a);await sell(W,a);
 T('A8 o Apex subiu a de R$ 15 para R$ 60: continua sem inicial proprio',W.c(a).db==60&&W.ini(a)==0,W.c(a).db);
 W.fwd(10);W.user(b,60);let r=await W.tick();
 T('A8b ele subiu na mao a de R$ 15 para R$ 60: continua na regra de sempre (sem azul)',W.ini(b)==0&&W.own(b).top===0&&/volta para o inicial \(R\$\s?15,00\)/.test(W.log(b).find(h=>h.type=='manual').why),W.log(b)[0]);
 W.spend(b,5,6);W.fwd(10);W.sale(b);await W.tick();
 T('A8c e a venda nela sobe pela regra de sempre (60 → 90 ou 120), nao 78',[90,120,80].includes(W.c(b).db),W.c(b).db);
 W.at('2027-01-07 00:05');await W.tick();
 T('A8d meia-noite: as duas voltam para R$ 15',W.c(a).db==15&&W.c(b).db==15,[W.c(a).db,W.c(b).db]);
 W.mem.base={};W.at('2027-01-09 10:00');W.app(a,120);await W.tick();
 T('A8e mesmo se o Apex ficar dias parado e esquecer o orcamento dela, a decisao nao muda (ja foi tomada)',W.ini(a)==0&&W.mem.base[a].v==15,W.own(a));
}
{ // A9: so desativa por falta de venda depois de gastar o inicial inteiro
 const W=World('2027-01-06 05:00');W.add(a,{db:60});W.add(b,{db:15});W.fwd(30);await W.tick();
 W.at('2027-01-06 12:00');W.spend(a,16,10);W.spend(b,16,10);let r=await W.tick();
 T('A9 gastou R$ 16 sem venda e sem checkout: a de R$ 15 e desativada (como sempre), a de R$ 60 NAO',W.c(b).st=='PAUSED'&&W.c(a).st=='ACTIVE',[W.c(a).st,W.c(b).st]);
 T('A9b o Apex explica que espera gastar R$ 57 (o orcamento do dia)',/R\$\s?57/.test(r.out.mem.map[a].tx),r.out.mem.map[a].tx);
 W.at('2027-01-06 20:00');W.spend(a,42,25);r=await W.tick();
 T('A9c com R$ 58 gastos (quase o dia inteiro) ainda espera bater os R$ 60',W.c(a).st=='ACTIVE',r.out.mem.map[a].tx);
 W.at('2027-01-06 22:00');W.spend(a,3,2);r=await W.tick();
 T('A9d gastou os R$ 60 inteiros sem venda e sem nenhum checkout: ai sim desativa',W.c(a).st=='PAUSED'&&/sem nenhuma finalização/.test(W.log(a).find(h=>h.type=='pause').why),W.log(a)[0]);
 const W2=World('2027-01-06 05:00');W2.add(a,{db:60});W2.fwd(30);await W2.tick();W2.at('2027-01-06 22:00');W2.spend(a,61,30,1);await W2.tick();
 T('A9e com qualquer checkout no primeiro dia ela testa mais um dia (igual a regra de sempre)',W2.c(a).st=='ACTIVE',W2.mem.map[a].tx);
 W2.at('2027-01-07 00:05');await W2.tick();W2.at('2027-01-07 09:00');W2.spend(a,16,10);await W2.tick();
 T('A9f segundo dia sem venda: com R$ 16 gastos ainda nao desativa (na regra de sempre ja desativaria)',W2.c(a).st=='ACTIVE',W2.mem.map[a].tx);
 W2.at('2027-01-07 20:00');W2.spend(a,42,25);await W2.tick();
 T('A9g segundo dia sem venda e gastou o dia inteiro: desativa',W2.c(a).st=='PAUSED',W2.mem.map[a].tx);
}
{ // A10: ele baixa e sobe na mao (opcao A)
 const W=World('2027-01-06 09:00');W.add(a,{db:60});W.fwd(30);await W.tick();
 W.at('2027-01-06 14:00');W.user(a,15);let r=await W.tick();
 T('A10 ele baixou para R$ 15: o azul some e ela passa para a regra de sempre',W.ini(a)==0&&W.own(a).top==60&&W.mem.base[a].v==15&&/regra de sempre/.test(W.log(a)[0].why),W.log(a)[0]);
 W.spend(a,5,6);const d1=await sell(W,a);
 T('A10b com ela em R$ 15, a venda dobra (regra de sempre)',d1==30,d1);
 W.at('2027-01-07 00:05');await W.tick();
 T('A10c meia-noite: volta para R$ 15, nunca para R$ 60 sem ele mandar',W.c(a).db==15,W.c(a).db);
 W.at('2027-01-07 10:00');W.user(a,60);r=await W.tick();
 T('A10d ele colocou R$ 60 de novo: o azul volta com inicial R$ 60',W.ini(a)==60&&/inicial dela agora é R\$\s?60/.test(W.log(a)[0].why),W.log(a)[0]);
 W.at('2027-01-07 15:00');W.user(a,100);r=await W.tick();
 T('A10e ele subiu para R$ 100 de dia: o inicial continua R$ 60 (acima do que ele criou vale so ate a meia-noite)',W.ini(a)==60&&/volta para o inicial dela \(R\$\s?60\)/.test(W.log(a)[0].why),W.log(a)[0]);
 W.at('2027-01-08 00:05');await W.tick();T('A10f meia-noite: de R$ 100 volta para R$ 60',W.c(a).db==60,W.c(a).db);
 W.at('2027-01-08 10:00');W.user(a,40);await W.tick();
 T('A10g ele baixou para R$ 40: o inicial passa a ser R$ 40 (continua azul)',W.ini(a)==40&&W.mem.base[a].v==40,W.own(a));
 W.at('2027-01-08 14:00');W.spend(a,5,6);const d2=await sell(W,a);T('A10h venda: 40 → 52 (30%)',d2==52,d2);
 W.at('2027-01-09 00:05');await W.tick();T('A10i meia-noite: volta para R$ 40',W.c(a).db==40,W.c(a).db);
 W.at('2027-01-09 10:00');W.user(a,50);await W.tick();const i50=W.ini(a);W.at('2027-01-09 11:00');W.user(a,90);await W.tick();
 T('A10j subiu para R$ 50: inicial R$ 50. Subiu para R$ 90: inicial volta ao maximo, os R$ 60 com que ele criou',i50==50&&W.ini(a)==60,[i50,W.ini(a)]);
 W.at('2027-01-10 00:05');await W.tick();T('A10k meia-noite: de R$ 90 volta para R$ 60',W.c(a).db==60,W.c(a).db);
 W.at('2027-01-10 22:00');W.user(a,20);await W.tick();
 T('A10l baixou depois das 21h30 para R$ 20: vira o inicial na hora (azul some) e o Apex nao mexe ate o fim da noite',W.ini(a)==0&&W.mem.man[a].k=='night',W.mem.man[a]);
 W.at('2027-01-11 00:05');await W.tick();W.at('2027-01-12 00:05');await W.tick();
 T('A10m nas meias-noites seguintes ela vai para R$ 15 (regra de sempre) e nunca sobe sozinha',W.c(a).db==15,W.c(a).db);
}
{ // A11: mudanca dele de madrugada (23h as 6h) fica ate a proxima meia-noite
 const W=World('2027-01-06 09:00');W.add(a,{db:60});W.fwd(30);await W.tick();
 W.at('2027-01-06 23:20');W.user(a,100);await W.tick();W.at('2027-01-07 00:05');let r=await W.tick();
 T('A11 subiu para R$ 100 as 23h20: passa da meia-noite com R$ 100',W.c(a).db==100&&r.sets.length==0,r.sets);
 W.at('2027-01-08 00:05');await W.tick();T('A11b na meia-noite seguinte volta para os R$ 60 dela',W.c(a).db==60&&W.ini(a)==60,W.c(a).db);
}
{ // A12: O CASO REAL de 01/01 para 02/01 (Cv 01 Bio Latam CL): criada 23:48 com R$ 60, o Apex de hoje baixou para R$ 15 a meia-noite, e so depois ele instala a versao nova
 const W=World('2027-01-01 23:48',OLD);W.add(a,{db:60,name:'Cv 01 Bio Latam CL'});W.add(b,{db:15,ct:'2026-12-24 02:52',name:'Robô - Cv 21 (CL)'});
 W.at('2027-01-01 23:52');await W.tick();W.at('2027-01-02 00:01');await W.tick();
 T('A12 (com o motor de HOJE) o teste repete o que aconteceu: a meia-noite ela foi de R$ 60 para R$ 15',W.c(a).db==15&&W.hist.some(h=>h.id==a&&h.own&&h.from==60&&h.to==15),W.c(a).db);
 W.at('2027-01-02 00:30');await W.tick();
 W.mem=JSON.parse(JSON.stringify(W.mem));W.E=A;W.at('2027-01-02 01:45');let r=await W.tick();
 T('A12b ele instala a versao nova: pelo historico do Facebook ela ve que ele criou com R$ 60 (inicial R$ 60, azul)',W.ini(a)==60&&W.own(a).top==60,W.own(a));
 T('A12c a versao nova NAO aumenta sozinha de R$ 15 para R$ 60, e avisa que ela esta em R$ 15',r.sets.length==0&&W.c(a).db==15&&r.msgs.some(m=>/🔵/.test(m)&&/está em R\$\s?15/.test(m)&&/coloque R\$\s?60 de novo/.test(m)),r.msgs);
 T('A12d as campanhas antigas dele nao mudam nada',W.own(b).top===0&&W.mem.base[b].v==15,W.own(b));
 W.at('2027-01-02 01:52');W.user(a,60);r=await W.tick();
 T('A12e ele coloca R$ 60 de novo: fica R$ 60, inicial R$ 60, nada gravado por cima',W.c(a).db==60&&W.ini(a)==60&&r.sets.length==0,r.sets);
 W.at('2027-01-02 04:30');await W.tick();W.at('2027-01-02 07:00');W.spend(a,8,7);W.spend(b,8,7);W.fwd(5);W.sale(a);r=await W.tick();
 T('A12f primeira venda de manha: 60 → 78',W.c(a).db==78,W.c(a).db);
 W.at('2027-01-03 00:05');r=await W.tick();
 T('A12g meia-noite de 03/01: volta para R$ 60 (a falha de hoje nao se repete)',W.c(a).db==60&&r.sets.some(s=>s.id==a&&s.daily==60),r.sets);
 // variante: ele coloca os R$ 60 de volta ANTES de instalar
 const V=World('2027-01-01 23:48',OLD);V.add(a,{db:60});V.at('2027-01-01 23:52');await V.tick();V.at('2027-01-02 00:01');await V.tick();V.at('2027-01-02 00:40');V.user(a,60);await V.tick();
 V.mem=JSON.parse(JSON.stringify(V.mem));V.E=A;V.at('2027-01-02 01:45');r=await V.tick();
 T('A12h se ele colocar R$ 60 antes de instalar: a versao nova identifica do mesmo jeito e nao mexe',V.ini(a)==60&&V.c(a).db==60&&r.sets.length==0,[V.own(a),r.sets]);
 V.at('2027-01-03 00:05');await V.tick();T('A12i e na meia-noite seguinte ela fica em R$ 60',V.c(a).db==60,V.c(a).db);
 // variante: o Facebook nao mostra o evento "campanha criada": vale o valor antes da primeira mudanca
 const U=World('2027-01-01 23:48',OLD);U.add(a,{db:60});U.at('2027-01-01 23:52');await U.tick();U.at('2027-01-02 00:01');await U.tick();
 U.mem=JSON.parse(JSON.stringify(U.mem));U.E=A;U.noMk=true;U.at('2027-01-02 01:45');await U.tick();
 T('A12j sem o evento de criacao no historico: usa o valor de antes da primeira mudanca (R$ 60)',U.ini(a)==60,U.own(a));
}
{ // A13: copias
 const W=World('2027-01-06 09:00');const cp=ID(8),cp2=ID(9),mine=ID(10);W.add(a,{db:15});W.fwd(30);await W.tick();
 W.mem.hist.unshift({id:'x',at:W.now,type:'dup',cid:a,newId:cp,status:'ok'});W.add(cp,{db:120,app:1});W.add(cp2,{db:120,app:1});W.add(mine,{db:60});W.fwd(5);await W.tick();
 T('A13 copia feita pelo Apex (ou pelo botao do Shark Lab) com R$ 120: regra de sempre',W.own(cp).top===0&&W.own(cp2).top===0,[W.own(cp),W.own(cp2)]);
 T('A13b copia que ELE fez no Gerenciador e deixou em R$ 60: entra na regra nova',W.ini(mine)==60,W.own(mine));
 W.at('2027-01-07 00:05');await W.tick();T('A13c meia-noite: as copias do Shark Lab voltam para R$ 15',W.c(cp).db==15&&W.c(cp2).db==15&&W.c(mine).db==60,[W.c(cp).db,W.c(mine).db]);
}
{ // A14: o Facebook nao mostra o historico
 const W=World('2027-01-06 09:00');W.add(a,{db:60});W.add(b,{db:15});W.bornFail=99;W.fwd(30);let r=await W.tick();
 W.spend(a,6,6);W.spend(b,6,6);W.fwd(5);W.sale(a);W.sale(b);r=await W.tick();
 T('A14 enquanto nao consegue conferir, a de R$ 60 fica parada (nao aumenta pela regra errada) e a de R$ 15 segue normal',W.c(a).db==60&&W.c(b).db==30&&/conferindo/.test(r.out.mem.map[a].tx),[W.c(a).db,W.c(b).db,r.out.mem.map[a].tx]);
 W.fwd(5);r=await W.tick();
 T('A14b na terceira checagem sem resposta decide pelo que viu: nova e com R$ 60 desde a primeira vez = inicial dela; a de R$ 15 segue na regra de sempre',W.ini(a)==60&&W.own(a).top==60&&W.ini(b)==0&&W.mem.base[b].v==15,[W.own(a),W.own(b)]);
 T('A14c e ja aumenta pelos 30%',W.c(a).db==78,W.c(a).db);
 for(let i=0;i<10;i++){W.fwd(5);await W.tick()}
 T('A14c2 a de R$ 15 (que nunca fica parada) espera o historico por mais tempo e, sem resposta, fica de vez na regra de sempre',W.own(b).top===0&&W.ini(b)==0,W.own(b));
 const W2=World('2027-01-06 23:50');W2.add(a,{db:60});W2.bornFail=2;W2.fwd(3);await W2.tick();W2.at('2027-01-07 00:02');let r2=await W2.tick();
 T('A14d meia-noite enquanto ainda confere: NAO volta para R$ 15',W2.c(a).db==60&&r2.sets.length==0,r2.sets);
 W2.fwd(5);await W2.tick();T('A14e quando o Facebook responde: inicial R$ 60',W2.ini(a)==60&&W2.c(a).db==60,W2.own(a));
 const W3=World('2027-01-06 09:00');delete W3.io.born;W3.add(a,{db:60});W3.add(b,{db:15});W3.fwd(30);await W3.tick();
 T('A14f sem a leitura do historico disponivel: decide na hora pelo que viu',W3.ini(a)==60&&W3.own(b).top===0,[W3.own(a),W3.own(b)]);
 const W4=World('2027-01-08 09:00');delete W4.io.born;W4.add(a,{db:60,ct:'2027-01-05 09:00'});W4.mem=A.mem0();W4.mem.hist.push({id:'h',at:W4.now-H,type:'scale',cid:b,status:'ok',from:30,to:60});W4.add(b,{db:60,ct:'2027-01-07 20:00'});W4.fwd(30);await W4.tick();
 T('A14g sem historico, campanha que ja tinha dias ou que o Apex ja tinha aumentado: regra de sempre (na duvida, protege o dinheiro)',W4.own(a).top===0&&W4.own(b).top===0,[W4.own(a),W4.own(b)]);
}
{ // A15: nuvem com o programa antigo volta para R$ 15 a meia-noite: nao e ele
 const W=World('2027-01-06 09:00');W.add(a,{db:60});W.fwd(30);await W.tick();
 W.at('2027-01-07 08:00');W.app(a,15,sp('2027-01-07 00:01'));let r=await W.tick();
 T('A15 volta para R$ 15 feita por um Apex antigo: o inicial continua R$ 60, avisa, e NAO aumenta sozinho',W.ini(a)==60&&W.c(a).db==15&&r.sets.length==0&&r.msgs.some(m=>/programa antigo/.test(m)),[W.own(a),r.msgs]);
 W.fwd(30);W.user(a,60);await W.tick();T('A15b ele coloca R$ 60 de novo e segue normal',W.ini(a)==60&&W.c(a).db==60,W.own(a));
 const W2=World('2027-01-06 09:00');W2.add(a,{db:60});W2.fwd(30);await W2.tick();W2.at('2027-01-06 15:00');W2.app(a,15);await W2.tick();
 T('A15c ja baixar para R$ 15 de dia pelo app do Shark Lab e ele: o azul some',W2.ini(a)==0,W2.own(a));
}
{ // A16: diminuir orcamento alto: nunca abaixo do inicial dele
 const mk=(db,own)=>{const W=World('2027-01-06 15:00');W.add(a,{db,ct:'2027-01-05 10:00'});const m=A.mem0();m.own[a]=own;m.base[a]={v:own.v||15,cur:db,at:W.now,day:'2027-01-06'};W.spend(a,80,60);W.day(a).pur=2;W.day(a).ic=2;for(let i=0;i<2;i++)W.orders.push({id:W.oid++,st:'paid',amount:24.9,fees:2.5,created:new Date(W.now-(5.5-i)*H).toISOString(),paid:new Date(W.now-(5.5-i)*H).toISOString(),camp:'x|'+a,prod:'P',offer:''});
  const B=A.build(W.raw(),A.conf(CFG),W.now),c=B.camps[a];m.snap[a]=[{t:W.now-3*H,d:'2027-01-06',sp:40,pf:c.T.profit+30,fb:2}];return A.downPlan(m,c,W.now,A.conf(CFG))};
 const d1=mk(110,{top:60,v:60}),d2=mk(110,{top:0,v:0}),d3=mk(150,{top:150,v:150}),d4=mk(104,{top:100,v:100});
 T('A16 inicial dele R$ 60, orcamento R$ 110 com prejuizo: corta para R$ 75 (30%), acima do inicial',d1&&d1.to==75,d1&&d1.to);
 T('A16b na regra de sempre o mesmo corte continua igual',d2&&d2.to==75,d2&&d2.to);
 T('A16c inicial dele R$ 150 e orcamento R$ 150: nao corta (nunca abaixo do inicial)',d3===null,d3);
 T('A16d inicial dele R$ 100 e orcamento R$ 104: o corte para no inicial (R$ 100)',d4&&d4.to==100,d4&&d4.to);
}
{ // A17: aumento do proprio Apex com a memoria nao gravada nao vira "mudanca dele"
 const W=World('2027-01-06 09:00');W.add(a,{db:60});W.fwd(30);await W.tick();W.at('2027-01-06 10:00');W.spend(a,5,6);W.sale(a);
 const keep=JSON.stringify(W.mem);await W.tick();W.mem=JSON.parse(keep);W.fwd(6);let r=await W.tick();
 T('A17 subiu 60 → 78 e a memoria se perdeu: entende que foi o proprio Apex (nao "Você mudou"), inicial continua R$ 60',W.c(a).db==78&&W.ini(a)==60&&W.log(a).some(h=>h.type=='scale'&&/próprio Apex/.test(h.why))&&!W.log(a).some(h=>h.type=='manual'&&/Você mudou/.test(h.why)),W.log(a).map(h=>h.type+':'+h.why.slice(0,60)));
}
{ // A18: so observando e travada
 const W=World('2027-01-06 09:00');W.add(a,{db:60});const O=Object.assign({},CFG,{observe:true});W.fwd(30);await W.tick(O);W.at('2027-01-06 10:00');W.spend(a,5,6);W.sale(a);let r=await W.tick(O);
 T('A18 so observando: identifica, nao grava nada e mostra que subiria para R$ 78',W.ini(a)==60&&W.sets.length==0&&W.mem.sim[a]&&W.mem.sim[a].db==78,W.mem.sim[a]);
 const W2=World('2027-01-06 09:00');W2.add(a,{db:60});const Lk=Object.assign({},CFG,{locked:{[a]:{}}});W2.fwd(30);await W2.tick(Lk);W2.at('2027-01-06 10:00');W2.spend(a,5,6);W2.sale(a);await W2.tick(Lk);W2.at('2027-01-07 00:05');await W2.tick(Lk);
 T('A18b com 🔒 Nao mexer: o Apex nao toca nela',W2.sets.length==0&&W2.c(a).db==60,W2.sets);
 const W3=World('2027-01-06 09:00');W3.add(a,{db:60});W3.fwd(30);await W3.tick(Object.assign({},CFG,{on:false}));
 T('A18c Apex desligado: nao identifica nem mexe (nada muda sozinho ao atualizar)',!(W3.mem.own||{})[a]&&W3.sets.length==0,W3.mem.own);
}
{ // A19: o motor antigo nao estraga a memoria nova; textos
 const W=World('2027-01-06 09:00');W.add(a,{db:60});W.fwd(30);await W.tick();const m2=OLD.memFix(JSON.parse(JSON.stringify(W.mem)));
 T('A19 se um Apex antigo ler a memoria nova, o inicial dele continua guardado',m2.own&&m2.own[a]&&m2.own[a].top==60,m2.own);
 const inf=A.info(CFG,{on:true}).join('\n');
 T('A19b /info explica a regra nova e continua dizendo R$ 15 para as de sempre',/mais de R\$\s?30/.test(inf)&&/30% do orçamento atual/.test(inf)&&/contorno azul/.test(inf)&&/R\$\s?15/.test(A.info(CFG,{on:true}).filter(x=>/meia-noite \(00:00\)/.test(x))[0]),'');
 T('A19c os numeros da regra sao fixos (ajuste antigo publicado na nuvem nao muda): R$ 30 e 30%',A.conf({ownMin:99,ownUp:9}).ownMin==30&&A.conf({ownMin:99,ownUp:9}).ownUp==.3,A.conf({}).ownMin);
 const st=(x,y,n,own)=>A.ownStep(x,y,A.conf(CFG),n,own);
 T('A19d passos do Apex: 60→78 e 60→101 (2 vendas) so na campanha com inicial dele; 60→120 so na regra de sempre',st(60,78,1,true)&&st(60,101,2,true)&&!st(60,120,1,true)&&st(60,120,1,false)&&!st(60,78,1,false),'');
 T('A19e contas do inicial: baixar acompanha, subir volta ate o que ele criou',(()=>{const m={own:{x:{top:60,v:60}}};A.ownHand(m,'x',40);const r1=A.ownOf(m,'x');A.ownHand(m,'x',25);const r2=A.ownOf(m,'x');A.ownHand(m,'x',45);const r3=A.ownOf(m,'x');A.ownHand(m,'x',300);const r4=A.ownOf(m,'x');const o={own:{y:{top:0,v:0}}};A.ownHand(o,'y',80);return r1==40&&r2==0&&r3==45&&r4==60&&A.ownOf(o,'y')==0})(),'');
 const rp=(ev)=>A.ownReplay(60,ev,A.conf(CFG),null),t1=sp('2027-01-06 00:01'),t2=sp('2027-01-06 15:00');
 T('A19f historico: volta da meia-noite, corte e aumento do Apex nao contam; o que ele fez conta',rp([{t:t1,own:true,from:60,to:15}])==60&&rp([{t:t2,own:false,from:60,to:15}])==0&&rp([{t:t2,own:true,from:60,to:78},{t:t2+H,own:true,from:78,to:60}])==60&&rp([{t:t2,own:false,from:60,to:40},{t:t2+H,own:true,from:40,to:52}])==40&&rp([{t:t2,own:true,from:131,to:110}])==60&&rp([{t:t2,own:false,from:60,to:15},{t:t2+H,own:false,from:15,to:60}])==60&&rp([{t:t2,own:true,from:60,to:20}])==0,'');
}
}

/* ================= Parte B: motor de hoje x motor novo, lado a lado ================= */
function seedRand(s){const r=rng(s);Math.random=()=>r()}
async function simX(Eng,seed,days,o,stopAt){o=o||{};const rnd=rng(seed),CF=Object.assign({on:true,observe:false,name:'Apex',init:15,cpaMax:15,ask:1200,small:60,minBud:10,mid:120,high:100},o.cfg||{});
 const NC=o.camps||6,day0=o.day0||Date.parse('2026-12-01T03:00:00Z'),db0=o.db0||(()=>15),ctOf=o.ct||(()=>'2026-11-20T10:00:00Z');
 const C=Array.from({length:NC},(_,i)=>({id:'12025'+String(6000000000000+i*7919+seed),name:'Robô - Cv '+String(i+1).padStart(2,'0')+' (CL)',st:'ACTIVE',db:0,ct:ctOf(i),q:0.25+rnd()*1.6,D:{}}));for(let i=0;i<NC;i++){C[i].db=db0(i,rnd);C[i].db0=C[i].db}
 const orders=[],log=[],tr=[];let mem=Eng.mem0(),oid=1,now=day0,userCh=[],msgs=[],full=null;
 const dd=(c,d)=>c.D[d]||(c.D[d]={spend:0,clicks:0,imps:0,pur:0,ic:0,lpv:0});
 const raw=()=>{const td=spDay(now),yd=addDay(td,-1),ads=[],meta={};for(const c of C){meta[c.id]={name:c.name,st:c.st,eff:c.st,db:c.db,ct:c.ct};for(const d of[td,yd,addDay(td,-2),addDay(td,-3)])if(c.D[d])ads.push(Object.assign({date:d,cid:c.id,name:c.name},c.D[d]))}return{ads,orders:orders.filter(x=>now-Date.parse(x.created)<9*864e5),meta,err:{}}};
 const io={src:'nuvem',raw:async()=>{if(o.flaky&&rnd()<o.flaky){const r=raw();r.ads=null;r.err.mt='O Facebook não respondeu';return r}return raw()},
  set:async(id,ch)=>{if(o.flaky&&rnd()<o.flaky/2)throw new Error('An unknown error has occurred.');const c=C.find(q=>q.id==id);if(!c)throw new Error('?');const was=c.db,ws=c.st;if(ch.status)c.st=ch.status;if(ch.daily!=null)c.db=ch.daily;log.push({t:now,id,was,to:c.db,ws,st:c.st,by:'apex'});return true},
  copy:async()=>{throw new Error('sem copia na simulacao')},check:async id=>{const c=C.find(q=>q.id==id)||{};return{st:c.st,eff:c.st,db:c.db}},utm:async()=>({}),
  who:async since=>userCh.filter(u=>u.t>=since).map(u=>({id:u.id,t:u.t,own:false,from:u.from,to:u.to})),notify:async t=>{msgs.push(String(t))},second:async()=>({ok:true}),sleep:async()=>{}};
 if(o.born=='yes')io.born=async(id,since)=>{const c=C.find(q=>q.id==id);return{ok:true,full:true,v0:c?c.db0:0,app:false,ev:userCh.filter(u=>u.id==id&&u.t>=since).map(u=>({id,t:u.t,own:false,from:u.from,to:u.to})).concat(log.filter(l=>l.id==id&&l.by=='apex'&&l.to!=l.was&&l.t>=since).map(l=>({id,t:l.t,own:true,from:l.was,to:l.to}))).sort((x,y)=>x.t-y.t)}};
 else if(o.born=='fail')io.born=async()=>{throw new Error('o Facebook nao respondeu')};
 const vals=o.vals||[15,20,35,50,100,180];
 try{for(let step=0;step<days*48;step++){now=day0+step*30*M+Math.floor(rnd()*4)*M;const td=spDay(now);
  for(const c of C){if(c.st!='ACTIVE')continue;const d=dd(c,td),spd=c.db/48*(0.6+rnd()*0.8);d.spend=+(d.spend+spd).toFixed(2);const ck=Math.round(spd/(0.8+rnd()*1.6));d.clicks+=ck;d.imps+=ck*40;d.lpv+=Math.round(ck*.8);
   const pS=Math.min(.9,spd/14*c.q);if(rnd()<pS){d.ic+=1;const lost=rnd()<(o.noUtm||0.08),onlyCk=rnd()<0.05;if(!onlyCk)d.pur+=1;if(!lost)orders.push({id:oid++,st:'paid',amount:24.9,fees:2.5,created:new Date(now-5*M).toISOString(),paid:new Date(now-4*M).toISOString(),camp:c.name+'|'+c.id,prod:'+500 Slides visuais de robótica',offer:''});if(rnd()<.2){d.pur+=1;orders.push({id:oid++,st:'paid',amount:12.9,fees:1.4,created:new Date(now-3*M).toISOString(),paid:new Date(now-3*M).toISOString(),camp:c.name+'|'+c.id,prod:'+500 Slides visuais de robótica',offer:'orderbump'})}}
   else if(rnd()<.15)d.ic+=1}
  if(o.user&&rnd()<o.user){const c=C[Math.floor(rnd()*NC)],to=vals[Math.floor(rnd()*vals.length)];if(c.st=='ACTIVE'&&to!=c.db){userCh.push({id:c.id,t:now-2*M,from:c.db,to});log.push({t:now,id:c.id,was:c.db,to,by:'voce'});c.db=to;c.touch=now}}
  if(o.revive&&rnd()<o.revive){const c=C[Math.floor(rnd()*NC)];if(c.st=='PAUSED'){c.st='ACTIVE';log.push({t:now,id:c.id,was:c.db,to:c.db,by:'voce',st:'ACTIVE'})}}
  const n0=log.length,m0=msgs.length;let out=null,err='';Date.now=()=>now;
  try{out=await Eng.cycle(io,CF,mem,now);mem=out.mem}catch(e){err=String(e&&e.stack||e)}finally{Date.now=realNow}
  const ow=mem.own;delete mem.own;const ms=JSON.stringify(mem);if(ow!==undefined)mem.own=ow;const mm=stopAt===step?JSON.parse(ms):null;
  const rec={sets:log.slice(n0).filter(l=>l.by=='apex').map(l=>[l.id,l.was,l.to,l.ws,l.st]),msgs:msgs.slice(m0),err,res:out&&out.res?{a:out.res.acted.map(h=>[h.type,h.cid,h.from,h.to,h.status,h.why]),k:out.res.asked.length,al:out.res.alerts,b:out.res.blocked,s:out.res.skipped,n:out.res.notes,o:out.res.obs.length,r:out.res.reset||0}:null,mem:mm};
  const s=JSON.stringify(rec);tr.push(crypto.createHash('sha1').update(s).update(ms).digest('hex'));if(stopAt===step){full=rec;break}
  if(o.each)o.each({C,now,td,log,n0,mem,out,userCh,orders,CF,step,dd});
 }}finally{Date.now=realNow}
 return{tr,full,sets:log.filter(l=>l.by=='apex').length,ups:log.filter(l=>l.by=='apex'&&l.to>l.was).length,downs:log.filter(l=>l.by=='apex'&&l.to<l.was).length,pauses:log.filter(l=>l.by=='apex'&&l.ws=='ACTIVE'&&l.st=='PAUSED').length,user:userCh.length,sales:orders.filter(x=>!x.offer).length,own:Object.values(mem.own||{}).filter(x=>x.top>0).length,C,mem};
}
const firstDiff=(x,y,p)=>{p=p||'';if(JSON.stringify(x)==JSON.stringify(y))return'';if(x&&y&&typeof x=='object'&&typeof y=='object'){for(const k of new Set([...Object.keys(x),...Object.keys(y)])){const d=firstDiff(x[k],y[k],p+'.'+k);if(d)return d}}return p+': HOJE='+JSON.stringify(x).slice(0,200)+' NOVO='+JSON.stringify(y).slice(0,200)};
let TOT={runs:0,cycles:0,sets:0,ups:0,downs:0,pauses:0,user:0,sales:0,camps:0};
async function same(name,seeds,days,o){o=o||{};let fail='';for(const sd of seeds){seedRand(sd);const x=await simX(OLD,sd,days,o);seedRand(sd);const y=await simX(A,sd,days,o);Math.random=realRand;
  TOT.runs++;TOT.cycles+=x.tr.length;TOT.sets+=x.sets;TOT.ups+=x.ups;TOT.downs+=x.downs;TOT.pauses+=x.pauses;TOT.user+=x.user;TOT.sales+=x.sales;TOT.camps+=x.tr.length*(o.camps||6);
  let i=0;while(i<x.tr.length&&x.tr[i]==y.tr[i])i++;
  if(i<x.tr.length||x.tr.length!=y.tr.length){seedRand(sd);const fx=await simX(OLD,sd,days,o,i);seedRand(sd);const fy=await simX(A,sd,days,o,i);Math.random=realRand;fail='sorteio '+sd+', rodada '+i+' de '+x.tr.length+firstDiff(fx.full,fy.full);break}
  if(y.own){fail='sorteio '+sd+': '+y.own+' campanha(s) ganharam inicial proprio sem dever';break}}
 T(name+' ['+seeds.length+' sorteios de '+days+' dias]',!fail,fail)}
const J6=Date.parse('2027-01-06T03:00:00Z'),ctJ=()=>'2027-01-05T14:00:00Z',SEEDS=[11,23,37,51,77,101,202,303,404,505,606,707];
const low=(i,rnd)=>[15,15,20,30,10,25,15,30][Math.floor(rnd()*8)],mix=(i,rnd)=>[15,30,60,100,45,200,15,80][i%8];
if(ONLY.includes('B')){
await same('B1 campanhas antigas de R$ 15, so o Apex: tudo igual ao motor de hoje',SEEDS,10);
await same('B2 campanhas antigas, ele mexendo nos orcamentos de dia e de madrugada: tudo igual',SEEDS,10,{user:0.03,born:'yes'});
await same('B3 campanhas antigas que hoje estao com R$ 30, 45, 60, 80, 100 e 200 (criadas antes da regra): tudo igual, continuam voltando para R$ 15',SEEDS,8,{db0:mix,camps:8,user:0.02,born:'yes'});
await same('B4 campanhas NOVAS (jan/2027) criadas com ate R$ 30, ele subindo na mao para 35, 50, 100, 180: tudo igual',SEEDS,10,{day0:J6,ct:ctJ,db0:low,user:0.03,born:'yes'});
await same('B5 campanhas novas de ate R$ 30 com o historico do Facebook fora do ar: tudo igual',SEEDS.slice(0,8),8,{day0:J6,ct:ctJ,db0:low,user:0.03,born:'fail'});
await same('B6 campanhas novas de ate R$ 30 sem a leitura do historico: tudo igual',SEEDS.slice(0,8),8,{day0:J6,ct:ctJ,db0:low,user:0.03});
await same('B7 Facebook falhando 8% das vezes e metade das vendas sem UTM: tudo igual',SEEDS.slice(0,8),8,{day0:J6,ct:ctJ,db0:low,user:0.02,flaky:0.08,noUtm:0.5,born:'yes'});
await same('B8 14 campanhas ao mesmo tempo, reativando pausadas: tudo igual',SEEDS.slice(0,6),8,{day0:J6,ct:ctJ,db0:low,camps:14,user:0.03,revive:0.02,born:'yes'});
await same('B9 so observando: tudo igual',SEEDS.slice(0,6),7,{day0:J6,ct:ctJ,db0:low,user:0.03,born:'yes',cfg:{observe:true}});
await same('B10 desligado: tudo igual',SEEDS.slice(0,4),5,{day0:J6,ct:ctJ,db0:low,user:0.03,born:'yes',cfg:{on:false}});
await same('B11 inicial de R$ 20 nos Ajustes e teto de R$ 200: tudo igual',SEEDS.slice(0,8),8,{day0:J6,ct:ctJ,db0:low,user:0.03,born:'yes',cfg:{init:20,ask:200}});
await same('B12 ele mexendo MUITO (10% das rodadas), inclusive valores quebrados: tudo igual',SEEDS.slice(0,8),8,{day0:J6,ct:ctJ,db0:low,user:0.10,born:'yes',vals:[15,20,29.9,30,31,35,50,60,78,100,180,250]});
console.log('INFO  lado a lado: '+TOT.runs+' simulações, '+TOT.cycles+' checagens, '+TOT.camps+' situações de campanha, '+TOT.sales+' vendas, '+TOT.sets+' gravações do Apex ('+TOT.ups+' aumentos, '+TOT.downs+' reduções/voltas, '+TOT.pauses+' pausas), '+TOT.user+' mexidas dele. Nenhuma diferença.');
T('B13 o lado a lado conferiu muita coisa de verdade (aumentos, voltas, pausas, mexidas dele)',TOT.cycles>20000&&TOT.ups>2000&&TOT.downs>1000&&TOT.pauses>50&&TOT.user>500,TOT);
}

/* ================= Parte C: semanas com as duas regras juntas ================= */
async function mixed(seed,days,o){const V=[],st={};o=Object.assign({day0:J6,ct:ctJ,born:'yes',user:0.03,db0:(i)=>[60,15,45,30,100,15,80,31][i%8],camps:8},o||{});let lastDay='',cyc=0;
 const chk=(c,x,now)=>{if(!c)V.push(new Date(now-3*H).toISOString().slice(5,16)+' '+x)};
 o.each=({C,now,td,log,n0,mem,out,userCh,orders,CF,dd})=>{if(!(out&&out.res&&!out.res.skipped))return;cyc++;const cf=A.conf(CF),m=spMin(now);
  for(const c of C){const s=st[c.id]||(st[c.id]={top:c.db0>30?c.db0:0,v:c.db0>30?c.db0:0,seen:0});
   /* o que ELE fez ate agora decide o inicial esperado (modelo do teste, feito a parte do motor) */
   const mine=userCh.filter(u=>u.id==c.id);for(;s.seen<mine.length;s.seen++){if(s.top){const w=Math.min(mine[s.seen].to,s.top);s.v=w>30?w:0}}
   const ini=s.v||cf.init,got=A.ownOf(mem,c.id),wait=!mem.own[c.id]||mem.own[c.id].top===undefined;
   if(!wait)chk(got==s.v,c.name+': o Apex diz inicial proprio '+got+' e o certo e '+s.v,now);else chk(!log.slice(n0).some(l=>l.by=='apex'&&l.id==c.id)||c.db0<=30,c.name+': o Apex mexeu antes de conferir com quanto ela foi criada',now);
   for(const L of log.slice(n0)){if(L.by!='apex'||L.id!=c.id)continue;
    if(L.to>L.was){const sold=Math.max(dd(c,td).pur,orders.filter(x=>x.camp.endsWith('|'+c.id)&&!x.offer&&spDay(Date.parse(x.created))==td).length);
     chk(!(m>=23*60+30),c.name+': AUMENTOU depois das 23h30',now);chk(L.to<=cf.ask+.01,c.name+': passou do teto',now);
     if(s.v)chk(L.to==Math.min(Math.round(L.was*1.3),cf.ask),c.name+' (inicial dele '+s.v+'): aumento '+L.was+'→'+L.to+' nao e 30%',now);
     else if(L.was<60)chk(L.to==Math.min(L.was*2,cf.ask),c.name+' (regra de sempre) abaixo de 60 tem que dobrar: '+L.was+'→'+L.to,now);
     else chk(A.ownStep(L.was,L.to,cf,1,false),c.name+' (regra de sempre): aumento '+L.was+'→'+L.to+' nao e um passo da regra de sempre',now)}
    if(L.to<L.was&&s.v)chk(L.to>=s.v-.01,c.name+': o Apex baixou para '+L.to+', abaixo do inicial dele ('+s.v+')',now)}}
  if(td!=lastDay){lastDay=td;if(cyc>1)for(const c of C){const s=st[c.id],ini=s.v||cf.init;c.need=c.st=='ACTIVE'&&c.dbBefore!=null&&c.dbBefore>ini+.01&&!userCh.some(u=>u.id==c.id&&now-u.t<70*M&&spMin(u.t)>=23*60)?ini:0;c.needAt=now}}
  for(const c of C){if(c.need){const L=log.slice(n0).filter(l=>l.id==c.id);if((c.touch&&c.touch>=c.needAt-M)||c.st!='ACTIVE')c.need=0;else{const f=L.filter(l=>l.by=='apex'&&l.to!=l.was)[0];if(f){chk(Math.abs(f.to-c.need)<.01,c.name+': virou o dia e o Apex pos '+f.to+' (devia voltar ao inicial '+c.need+')',now);c.need=0}else if(now-c.needAt>3*H){chk(false,c.name+': 3 horas depois da meia-noite ainda com '+c.db+' (inicial '+c.need+')',now);c.need=0}}}c.dbBefore=c.db}};
 seedRand(seed);const r=await simX(A,seed,days,o);Math.random=realRand;r.V=V;return r}
if(ONLY.includes('C')){let fail='',tot={ups:0,downs:0,sales:0,user:0,own:0,cyc:0};
 for(const sd of[5,17,29,43,61,83,97,113,131,149]){const r=await mixed(sd,10);tot.ups+=r.ups;tot.downs+=r.downs;tot.sales+=r.sales;tot.user+=r.user;tot.own+=r.own;tot.cyc+=r.tr.length;if(r.V.length){fail='sorteio '+sd+': '+r.V.slice(0,5).join(' | ')+(r.V.length>5?' ... +'+(r.V.length-5):'');break}}
 T('C1 10 sorteios de 10 dias com as duas regras juntas e ele mexendo: quem tem inicial dele sobe sempre 30%, volta sempre para o inicial dele e nunca e baixada abaixo dele; as outras dobram e voltam para R$ 15; o azul bate sempre com o que ele fez ['+tot.cyc+' checagens, '+tot.sales+' vendas, '+tot.ups+' aumentos, '+tot.downs+' reduções/voltas, '+tot.user+' mexidas dele]',!fail&&tot.ups>500&&tot.own>0,fail||tot);
 fail='';for(const sd of[7,19,31,47]){const r=await mixed(sd,8,{flaky:0.08,noUtm:0.4});if(r.V.length){fail='sorteio '+sd+': '+r.V.slice(0,5).join(' | ');break}}
 T('C2 o mesmo com o Facebook falhando 8% das vezes e vendas sem UTM',!fail,fail);
 fail='';for(const sd of[3,13,53]){const r=await mixed(sd,8,{user:0.10,vals:[15,20,29.9,30,31,35,40,50,60,78,100,180,250]});if(r.V.length){fail='sorteio '+sd+': '+r.V.slice(0,5).join(' | ');break}}
 T('C3 o mesmo com ele mexendo em 10% das rodadas, com valores de todo tipo',!fail,fail);
 fail='';for(const sd of[9,21]){const r=await mixed(sd,7,{cfg:{observe:true}});if(r.sets){fail='gravou '+r.sets+' vezes';break}}
 T('C4 so observando com as duas regras: nunca grava nada',!fail,fail);
}
Date.now=realNow;Math.random=realRand;
/* ================= Parte D: a NUVEM de verdade (apexcloud.js + apexio.js + trkx.js) contra um Facebook de mentira, com o historico no formato que o Facebook entrega ================= */
if(ONLY.includes('D')){const cp=require('child_process'),os=require('os'),PORT=8793,U='http://127.0.0.1:'+PORT,dir=fs.mkdtempSync(path.join(os.tmpdir(),'apxown-'));fs.mkdirSync(dir+'/apex');
 const srv=cp.spawn(process.execPath,[R+'/tools/dev/mocks/apx-mock.js',String(PORT)],{stdio:'ignore'});await new Promise(r=>setTimeout(r,900));
 const post=(p,o)=>fetch(U+p,{method:'POST',body:JSON.stringify(o)}).then(r=>r.json()),state=()=>fetch(U+'/_state').then(r=>r.json());
 const run=()=>cp.spawnSync(process.execPath,[R+'/desktop/apexcloud.js'],{env:Object.assign({},process.env,{APEX_DIR:dir+'/apex',SL_META_URL:U,SL_CAKTO_URL:U,SL_TG_URL:U,FB_TOKEN:'t',FB_ACCT:'123',CK_ID:'a',CK_SEC:'b',TG_TOKEN:'T',TG_CHAT:'55'}),encoding:'utf8',timeout:120000});
 const memF=()=>JSON.parse(fs.readFileSync(dir+'/apex/memory.json','utf8'));
 try{
  fs.writeFileSync(dir+'/apex/config.json','{"on":true,"observe":false,"cpaMax":15,"ask":200,"name":"Apex"}');
  const now=realNow(),td=spDay(now),mid=Date.parse(td+'T00:00:00-03:00'),NEW='120257056280830054',OLDC='120256870698490054',GUS='100026206801847',APP='61596562425317';
  const money=(k,v)=>({type:'payment_amount',currency:'BRL',[k]:v,additional_type:'status_string',additional_value:'Per day'});
  const acts=[  /* igual ao historico real da conta dele em 01/01 e 02/01 */
   {event_type:'create_campaign_group',actor_id:GUS,application_id:'119211728144504',object_id:NEW,event_time:new Date(mid-12*M).toISOString(),extra_data:JSON.stringify({new_value:money('new_value',6000),type:'composite_data'})},
   {event_type:'update_campaign_run_status',actor_id:APP,application_id:'777000',object_id:NEW,event_time:new Date(mid+20e3).toISOString(),extra_data:JSON.stringify({old_value:'Active',new_value:'Pending Process',type:'run_status'})},
   {event_type:'update_campaign_budget',actor_id:APP,application_id:'777000',object_id:NEW,event_time:new Date(mid+20e3).toISOString(),extra_data:JSON.stringify({old_value:money('old_value',6000),new_value:money('new_value',1500)})}];
  const camps={[NEW]:{name:'Cv 01 Bio Latam CL',status:'ACTIVE',db:1500,ct:new Date(mid-12*M).toISOString(),rows:{}},[OLDC]:{name:'Robô - Cv 10 (CL)',status:'ACTIVE',db:6000,ct:'2026-12-20T04:57:31Z',rows:{}}};
  await post('/_world',{camps,orders:[],acts,clear:1});
  let r=run(),m=memF(),s=await state();
  T('D1 nuvem: le o historico de verdade (criada por ele com R$ 60, baixada pelo Apex a meia-noite) e identifica inicial R$ 60',m.own&&m.own[NEW]&&m.own[NEW].top==60&&m.own[NEW].v==60,[m.own&&m.own[NEW],(r.stderr||'').slice(0,300)]);
  T('D1b nuvem: a campanha antiga de R$ 60 fica na regra de sempre',m.own&&m.own[OLDC]&&m.own[OLDC].top===0,m.own&&m.own[OLDC]);
  T('D1c nuvem: nao grava nada (nao aumenta sozinha de R$ 15 para R$ 60) e avisa no Telegram',s.sets.length==0&&s.tg.some(x=>/🔵/.test(JSON.stringify(x))&&/Cv 01 Bio Latam CL/.test(JSON.stringify(x))),[s.sets,s.tg.length]);
  camps[NEW].db=6000;acts.push({event_type:'update_campaign_budget',actor_id:GUS,application_id:'119211728144504',object_id:NEW,event_time:new Date(now-3*M).toISOString(),extra_data:JSON.stringify({old_value:money('old_value',1500),new_value:money('new_value',6000)})});
  await post('/_world',{camps,acts,clear:1});r=run();m=memF();s=await state();
  T('D2 nuvem: ele coloca R$ 60 de novo: inicial R$ 60, nada gravado por cima',m.own[NEW].v==60&&s.sets.length==0,[m.own[NEW],s.sets]);
  for(const id of[NEW,OLDC])camps[id].rows={[td]:{spend:9,clicks:14,ic:1,pur:1}};
  const ord=(id,cid)=>({id,status:'paid',amount:24.9,fees:1.2,createdAt:new Date(now-5*M).toISOString(),paidAt:new Date(now-5*M).toISOString(),utm_campaign:'Cv|'+cid,offer_type:'',product:{name:'Bio'}});
  await post('/_world',{camps,orders:[ord(1,NEW),ord(2,OLDC)],clear:1});r=run();m=memF();s=await state();
  const late=spMin(now)>=23*60+30,grace=true;
  const sN=s.sets.find(x=>x.id==NEW),sO=s.sets.find(x=>x.id==OLDC);
  T('D3 nuvem: venda na campanha dele → grava R$ 78 no Facebook (30%); a antiga de R$ 60 segue a regra de sempre (R$ 120 com CPC bom)'+(late?' [depois das 23h30 nada aumenta]':''),late?s.sets.length==0:(sN&&sN.daily=='7800'&&sO&&sO.daily=='12000'),[s.sets,(r.stderr||'').slice(0,200)]);
 }catch(e){T('D nuvem de ponta a ponta',false,String(e&&e.stack||e).slice(0,400))}finally{try{srv.kill()}catch(e){}try{fs.rmSync(dir,{recursive:true,force:true})}catch(e){}}
}
console.log('RESULT ok='+ok+' bad='+bad);process.exit(bad?1:0)})().catch(e=>{Date.now=realNow;console.log('FAIL o teste quebrou -> '+(e&&e.stack||e));process.exit(1)});
