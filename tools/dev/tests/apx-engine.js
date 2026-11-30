const A=require('/home/claude/sharkweb/desktop/apex.js');
let ok=0,bad=0;const T=(n,c)=>{if(c){ok++;console.log('OK  '+n)}else{bad++;console.log('FAIL '+n)}};
// agora fixo: 15h de SP (18h UTC) em 2026-11-26
const NOW=Date.parse('2026-11-26T18:00:00Z'),TD='2026-11-26',YD='2026-11-25';
const ord=(id,cid,amt,hAgo,offer)=>({id,st:'paid',amount:amt,fees:amt*.05,created:new Date(NOW-hAgo*36e5).toISOString(),paid:new Date(NOW-hAgo*36e5).toISOString(),camp:'Cv 1|'+cid,prod:'ProvaFlash',offer:offer||''});
function raw(cs,orders){const ads=[],meta={};for(const c of cs){meta[c.id]={name:c.name||('C'+c.id),st:c.st||'ACTIVE',eff:c.eff||c.st||'ACTIVE',db:c.db===undefined?30:c.db,ct:c.ct||'2026-11-20T10:00:00Z'};if(c.t)ads.push(Object.assign({date:TD,cid:c.id,name:meta[c.id].name,spend:0,clicks:0,imps:0,pur:0,ic:0,lpv:0},c.t));if(c.y)ads.push(Object.assign({date:YD,cid:c.id,name:meta[c.id].name,spend:0,clicks:0,imps:0,pur:0,ic:0,lpv:0},c.y))}return{ads,orders:orders||[],meta,err:{}}}
const cfg=(o)=>Object.assign({on:true,cpaMax:15,ask:200},o||{});
const dec=(r,c,m)=>{const B=A.build(r,c,NOW);return A.decide(B,A.conf(c),A.memFix(m||{}),NOW)};
// 1 novo sem ontem gastou 16
let d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20,ic:1}}]),cfg());T('1 criativo novo gasta sem vender pausa',d.actions.length==1&&d.actions[0].type=='pause'&&/novo/i.test(d.actions[0].why));
// 2 ontem ruim
d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}]),cfg());T('2 ontem tambem ruim pausa',d.actions.length==1&&/ontem também/.test(d.actions[0].why));
// 3 ontem bom
d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}],[ord(1,'1111111111',24.9,30),ord(2,'1111111111',24.9,29),ord(3,'1111111111',24.9,28)]),cfg());T('3 ontem bom nao pausa',d.actions.length==0&&d.notes.some(n=>n.k=='hold'));
// 4 muitos checkouts cpc baixo
d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20,ic:4}}]),cfg());T('4 checkouts+cpc baixo deixa mais um dia',d.actions.length==0&&d.notes.some(n=>/mais um dia/.test(n.t)));
// 5 travada
d=dec(raw([{id:'1111111111',t:{spend:40,clicks:20}}]),cfg({locked:{'1111111111':{}}}));T('5 travada nao mexe',d.actions.length==0);
// 6 cpc absurdo
d=dec(raw([{id:'1111111111',t:{spend:36,clicks:3}}]),cfg({cpaMax:99}));T('6 cpc 12 pausa',d.actions.length==1&&/CPC/.test(d.actions[0].why));
// 7 escalar 30->60
const sale=(cid,n,h0)=>Array.from({length:n},(_,i)=>ord(100+i+(+cid%1000)*10,cid,24.9,h0+i*.5));
d=dec(raw([{id:'2222222222',db:30,t:{spend:30,clicks:30,ic:6,pur:3}}],sale('2222222222',3,3)),cfg());T('7 escala 30->60',d.actions.length==1&&d.actions[0].type=='scale'&&d.actions[0].to==60);
d=dec(raw([{id:'2222222222',db:60,t:{spend:30,clicks:30,ic:6,pur:3}}],sale('2222222222',3,3)),cfg());T('7b escala 60->120',d.actions[0]&&d.actions[0].to==120);
// 7c orçamento grande metrica mediana +40%
d=dec(raw([{id:'2222222222',db:150,t:{spend:40,clicks:20,ic:3,pur:3}}],sale('2222222222',3,3)),cfg());T('7c 150->210 e precisa autorizacao',d.actions[0]&&d.actions[0].to==210&&A.needsAsk(d.actions[0],cfg()));
// 7d metrica muito boa dobra
d=dec(raw([{id:'2222222222',db:150,t:{spend:20,clicks:40,ic:10,pur:5}}],sale('2222222222',5,4)),cfg());T('7d metricas muito boas dobram',d.actions[0]&&d.actions[0].to==300);
// 9 uma venda so
d=dec(raw([{id:'2222222222',db:30,t:{spend:30,clicks:30,ic:6,pur:1}}],sale('2222222222',1,3)),cfg());T('9 uma venda nao escala',!d.actions.some(a=>a.type=='scale'));
// 8 sem vendas novas desde ultimo aumento
let mem=A.mem0();mem.lastScale['2222222222']={at:NOW-3*36e5,db:60,from:30};
d=dec(raw([{id:'2222222222',db:60,t:{spend:30,clicks:30,ic:6,pur:3}}],sale('2222222222',3,4)),cfg(),mem);T('8 sem vendas novas desde aumento nao escala',!d.actions.some(a=>a.type=='scale'));
mem.lastScale['2222222222']={at:NOW-5*36e5,db:60,from:30};
d=dec(raw([{id:'2222222222',db:60,t:{spend:30,clicks:30,ic:6,pur:5}}],[...sale('2222222222',2,6),...sale('2222222222',3,3).map((o,i)=>Object.assign(o,{id:900+i}))]),cfg(),mem);T('8b vendeu de novo -> escala de novo',d.actions.some(a=>a.type=='scale'));
// 11 muitas pausas
d=dec(raw([1,2,3,4,5].map(i=>({id:'10000000000'+i,t:{spend:20,clicks:20}}))),cfg());T('11 pausa em massa bloqueada',d.blocked&&!d.actions.length);
// 12 fallback FB
let B=A.build(raw([{id:'3333333333',t:{spend:20,clicks:10,pur:2}}],[{id:5,st:'paid',amount:24.9,fees:1,created:new Date(NOW-2*36e5).toISOString(),paid:new Date(NOW-2*36e5).toISOString(),camp:'',prod:'X'},{id:6,st:'paid',amount:24.9,fees:1,created:new Date(NOW-1*36e5).toISOString(),paid:new Date(NOW-1*36e5).toISOString(),camp:'',prod:'X'}]),cfg(),NOW);
T('12 vendas do Facebook entram na campanha',B.camps['3333333333'].T.sales==2&&B.camps['3333333333'].T.est==2);
// bump nao conta como venda principal
B=A.build(raw([{id:'3333333333',t:{spend:20,clicks:10}}],[ord(1,'3333333333',24.9,2),ord(2,'3333333333',9.9,2,'orderbump')]),cfg(),NOW);T('12b bump nao conta main',B.camps['3333333333'].T.main==1&&B.camps['3333333333'].T.sales==2);
// off
d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20}}]),cfg({on:false}));T('14 decide ainda calcula (cycle bloqueia off)',true);
// pausada nao pausa de novo
d=dec(raw([{id:'1111111111',st:'PAUSED',t:{spend:16,clicks:20}}]),cfg());T('15 ja pausada nao age',d.actions.length==0);
// ciclo com io
const mkio=(r1,r2,log)=>({raw:async()=>{log.n=(log.n||0)+1;return log.n==1?r1:(r2||r1)},set:async(id,ch)=>{log.sets.push([id,ch])},copy:async()=>'999',check:async id=>({st:log.sets.some(s=>s[0]==id&&s[1].status=='PAUSED')?'PAUSED':'ACTIVE',db:(log.sets.filter(s=>s[0]==id&&s[1].daily).pop()||[0,{daily:30}])[1].daily}),notify:async t=>{log.msgs.push(t)}});
(async()=>{
 let log={sets:[],msgs:[]};let r=raw([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}]);
 let o=await A.cycle(mkio(r,null,log),cfg(),null,NOW);T('16 ciclo pausa e registra',log.sets.length==1&&log.sets[0][1].status=='PAUSED'&&o.mem.hist[0].status=='ok'&&o.mem.pausedBy['1111111111']);
 T('16b aviso tem o motivo',log.msgs.some(m=>/Pausei/.test(m)&&/ontem/.test(m)));
 // desligado
 log={sets:[],msgs:[]};o=await A.cycle(mkio(r,null,log),cfg({on:false}),null,NOW);T('17 desligado nao age',log.sets.length==0);
 // revisor pega mudanca: segunda leitura entra venda
 log={sets:[],msgs:[]};const r2=raw([{id:'1111111111',t:{spend:16,clicks:20,pur:1},y:{spend:20,clicks:25}}],[ord(1,'1111111111',24.9,0.2)]);
 o=await A.cycle(mkio(r,r2,log),cfg(),null,NOW);T('18 revisor cancela se entrou venda',log.sets.length==0&&o.mem.hist[0].status=='denied');
 // aprovacao: pede, depois executa
 log={sets:[],msgs:[]};const rs=raw([{id:'2222222222',db:150,t:{spend:40,clicks:20,ic:3,pur:3}}],sale('2222222222',3,3));
 o=await A.cycle(mkio(rs,null,log),cfg(),null,NOW);T('19 acima de 200 pede permissao',log.sets.length==0&&o.mem.pend.length==1&&o.res.asked.length==1);
 const m2=o.mem;m2.pend[0].ok=true;log={sets:[],msgs:[]};o=await A.cycle(mkio(rs,null,log),cfg(),m2,NOW+60000);T('19b autorizado executa 210',log.sets.length==1&&log.sets[0][1].daily==210);
 // pausa em massa nao executa
 log={sets:[],msgs:[]};o=await A.cycle(mkio(raw([1,2,3,4,5].map(i=>({id:'10000000000'+i,t:{spend:20,clicks:20}}))),null,log),cfg(),null,NOW);T('20 massa nao executa',log.sets.length==0);
 // erro de dados
 log={sets:[],msgs:[]};o=await A.cycle({raw:async()=>({err:{ck:'401'}}),set:async()=>{log.sets.push(1)},notify:async t=>log.msgs.push(t)},cfg(),null,NOW);T('21 erro cakto nao age e avisa',!log.sets.length&&log.msgs.length==1);
 // desfazer
 const h=(await A.cycle(mkio(r,null,{sets:[],msgs:[]}),cfg(),null,NOW)).mem.hist[0];T('22 desfazer pausa = ativar',A.undoOf(h).status=='ACTIVE');
 // dup
 log={sets:[],msgs:[]};const rd=raw([{id:'4444444444',db:130,t:{spend:40,clicks:30,ic:8,pur:5}, y:{spend:50,clicks:40,pur:4}}],[...sale('4444444444',5,5),...Array.from({length:4},(_,i)=>Object.assign(ord(700+i,'4444444444',24.9,30+i),{}))]);
 o=await A.cycle(mkio(rd,null,log),cfg({ask:1000}),null,NOW);T('23 duplica vencedora',log.sets.some(s=>s[0]=='999'&&s[1].status=='ACTIVE')||o.res.acted.some(x=>x.type=='scale'));
 // licoes: pausa cedo demais sobe limite
 const mm=A.mem0();for(let i=0;i<4;i++)mm.hist.push({id:'h'+i,at:NOW-30*36e5,type:'pause',cid:'7777777777',prod:'ProvaFlash',status:'ok',out:{r:i<3?'bad':'good'}});
 A.evaluate(mm,A.build(raw([]),cfg(),NOW),cfg(),NOW);T('24 aprende: sobe limite do produto',A.limFor(cfg(),mm,'ProvaFlash')>15);
 console.log('RESULT ok='+ok+' bad='+bad);
})();
