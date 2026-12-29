const A=require('/home/claude/sharkweb/desktop/apex.js');
let ok=0,bad=0;const T=(n,c)=>{if(c){ok++;console.log('OK  '+n)}else{bad++;console.log('FAIL '+n)}};
const H=36e5;
// agora fixo: 15h de SP (18h UTC) em 2026-11-26
const NOW=Date.parse('2026-11-26T18:00:00Z'),TD='2026-11-26',YD='2026-11-25';
const NOWL=Date.parse('2026-11-27T02:40:00Z');          // 23h40 de SP, ainda dia 26
const NEXT=Date.parse('2026-11-27T03:05:00Z');          // 00h05 de SP, dia 27
const ordAt=(id,cid,amt,t,offer)=>({id,st:'paid',amount:amt,fees:amt*.05,created:new Date(t).toISOString(),paid:new Date(t).toISOString(),camp:'Cv 1|'+cid,prod:'ProvaFlash',offer:offer||''});
const ord=(id,cid,amt,hAgo,offer)=>ordAt(id,cid,amt,NOW-hAgo*H,offer);
function raw(cs,orders,td,yd){td=td||TD;yd=yd||YD;const ads=[],meta={};for(const c of cs){meta[c.id]={name:c.name||('C'+c.id),st:c.st||'ACTIVE',eff:c.eff||c.st||'ACTIVE',db:c.db===undefined?30:c.db,ct:c.ct||'2026-11-20T10:00:00Z'};if(c.t)ads.push(Object.assign({date:td,cid:c.id,name:meta[c.id].name,spend:0,clicks:0,imps:0,pur:0,ic:0,lpv:0},c.t));if(c.y)ads.push(Object.assign({date:yd,cid:c.id,name:meta[c.id].name,spend:0,clicks:0,imps:0,pur:0,ic:0,lpv:0},c.y))}return{ads,orders:orders||[],meta,err:{}}}
const cfg=(o)=>Object.assign({on:true,observe:false,cpaMax:15,ask:200},o||{});
const dec=(r,c,m,now)=>{now=now||NOW;const B=A.build(r,c,now);return A.decide(B,A.conf(c),A.memFix(m||{}),now)};
const sale=(cid,n,h0)=>Array.from({length:n},(_,i)=>ord(100+i+(+cid%1000)*10,cid,24.9,h0+i*.5));
// mundo de mentira: o Facebook guarda o que o Apex muda
function world(camps,orders,td,yd){const W={camps,orders:orders||[],td,yd,sets:[],msgs:[],utm:null};
 W.io=(x)=>Object.assign({raw:async()=>raw(W.camps.map(c=>Object.assign({},c)),W.orders,W.td,W.yd),set:async(id,ch)=>{W.sets.push([id,ch]);const c=W.camps.find(q=>q.id==id);if(c){if(ch.status)c.st=ch.status;if(ch.daily)c.db=ch.daily}},copy:async()=>'999',check:async id=>{const c=W.camps.find(q=>q.id==id)||{};return{st:c.st||'ACTIVE',db:c.db}},notify:async t=>{W.msgs.push(t)}},x||{});
 return W}
const C1='2222222222';
const redo=()=>{const m=A.mem0();m.snap[C1]=[{t:NOW-3*H,d:TD,sp:40,pf:15}];return m};
const redOrders=[ord(1,C1,24.9,6),ord(2,C1,24.9,5.5),ord(3,C1,24.9,5)];

(async()=>{
// ---- configuracao ----
T('c1 sem dizer nada, so observa',A.conf({on:true}).observe===true&&A.conf({}).observe===true);
T('c2 so age se disser observe:false',A.conf({observe:false}).observe===false);
T('c3 teto padrao 200, abaixo de 60 dobra',A.conf({}).ask==200&&A.conf({}).small==60);

// ---- desativar ----
let d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20,ic:0}}]),cfg());{const e=dec(raw([{id:'1111111111',db:15,t:{spend:14.51,clicks:9,ic:2}}]),cfg({cpaMax:15}));T('1x Cv40: 1o dia, 2 finalizacoes, R$14,51: nao desativa',!e.actions.some(a=>a.type=='pause'));const f=dec(raw([{id:'1111111111',db:15,t:{spend:16,clicks:9,ic:2}}]),cfg({cpaMax:15}));T('1y 1o dia, 2 finalizacoes, gastou R$16: testa mais um dia',!f.actions.some(a=>a.type=='pause'));}
T('1 criativo novo gasta sem vender desativa',d.actions.length==1&&d.actions[0].type=='pause'&&/novo/i.test(d.actions[0].why));
d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}]),cfg());T('2 ontem nao vendeu e hoje gastou: desativa',d.actions.length==1&&/Ontem não vendeu/.test(d.actions[0].why));
d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}],[ord(1,'1111111111',24.9,30),ord(2,'1111111111',24.9,29)]),cfg());T('3 vendeu ontem e hoje nao: nao aumenta nem desativa',d.actions.length==0&&d.notes.some(n=>n.k=='hold'));
d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20,ic:4}}]),cfg());T('4 novo com checkouts e CPC baixo: mais um dia',d.actions.length==0&&d.notes.some(n=>/mais um dia/.test(n.t)));
d=dec(raw([{id:'1111111111',t:{spend:40,clicks:20}}]),cfg({locked:{'1111111111':{}}}));T('5 travada nao mexe',d.actions.length==0);
d=dec(raw([{id:'1111111111',t:{spend:36,clicks:3}}]),cfg());T('6 CPC absurdo sem vender: desativa',d.actions.length==1&&d.actions[0].type=='pause');
d=dec(raw([{id:'1111111111',t:{spend:36,clicks:3},y:{spend:20,clicks:20}}],[ord(1,'1111111111',24.9,30)]),cfg({cpaMax:99}));T('6b vendeu ontem: CPC absurdo nao desativa',d.actions.length==0);
d=dec(raw([{id:'1111111111',t:{spend:20,clicks:20},y:{spend:5,clicks:5}}],sale('1111111111',1,2)),cfg());T('6c campanha que esta vendendo hoje nunca desativa',!d.actions.some(a=>a.type=='pause'));
d=dec(raw([{id:'1111111111',st:'PAUSED',t:{spend:16,clicks:20}}]),cfg());T('7 ja desativada nao age',d.actions.length==0);
d=dec(raw([1,2,3,4,5].map(i=>({id:'10000000000'+i,t:{spend:20,clicks:20}}))),cfg());T('8 desativar em massa bloqueado',d.blocked&&!d.actions.length);

// ---- aumentar: abaixo de 60 dobra sempre ----
d=dec(raw([{id:C1,db:15,t:{spend:20,clicks:20,ic:3,pur:1}}],sale(C1,1,1)),cfg());T('10 15->30 com 1 venda',d.actions.length==1&&d.actions[0].type=='scale'&&d.actions[0].from==15&&d.actions[0].to==30);
d=dec(raw([{id:C1,db:30,t:{spend:20,clicks:20,ic:3,pur:1}}],sale(C1,1,1)),cfg());T('10b 30->60',d.actions[0]&&d.actions[0].to==60);
d=dec(raw([{id:C1,db:15,t:{spend:20,clicks:10,ic:0,pur:1}}],sale(C1,1,1)),cfg());T('10c dobra mesmo com CPC caro (abaixo de 60)',d.actions[0]&&d.actions[0].to==30);
d=dec(raw([{id:C1,db:15,t:{spend:20,clicks:10,ic:1,pur:3}}],sale(C1,1,1)),cfg());T('10d 1 finalizacao e 3 compras no Facebook = upsell: conta 1 venda e avisa',d.actions[0]&&d.actions[0].to==30&&/upsell/.test(d.actions[0].why));
d=dec(raw([{id:C1,db:15,t:{spend:5,clicks:20,ic:3,pur:1}}],sale(C1,1,1)),cfg());T('10d mesmo gastando pouco e com prejuizo, venda dobra',d.actions[0]&&d.actions[0].to==30);
// ---- de 60 pra cima: o CPC decide ----
d=dec(raw([{id:C1,db:60,t:{spend:24,clicks:30,ic:6,pur:2}}],sale(C1,2,2)),cfg());T('11 CPC 0,80: dobra 60->120',d.actions[0]&&d.actions[0].to==120);
d=dec(raw([{id:C1,db:60,t:{spend:45,clicks:30,ic:6,pur:2}}],sale(C1,2,2)),cfg());T('11b CPC 1,50: sobe 50% (60->90)',d.actions[0]&&d.actions[0].to==90);
d=dec(raw([{id:C1,db:60,t:{spend:75,clicks:30,ic:3,pur:2}}],sale(C1,2,2)),cfg());T('11c CPC 2,50 caro: passo menor (80)',d.actions[0]&&d.actions[0].to==80);
d=dec(raw([{id:C1,db:60,t:{spend:75,clicks:30,ic:20,pur:2}}],sale(C1,2,2)),cfg());T('11d CPC caro mas mais da metade chega no checkout: 60->90',d.actions[0]&&d.actions[0].to==90);
d=dec(raw([{id:C1,db:90,t:{spend:24,clicks:30,ic:6,pur:2}}],sale(C1,2,2)),cfg());T('11e 90 com CPC maravilhoso: dobra ate 120 no maximo',d.actions[0]&&d.actions[0].to==120);
// horarios: oferta que vende de manha, agora e 15h e os proximos 3 horarios nao vendem
const mornOrders=Array.from({length:30},(_,i)=>ordAt(300+i,C1,24.9,Date.parse('2026-11-'+(10+Math.floor(i/6))+'T10:'+String(10+i).padStart(2,'0')+':00Z')));
d=dec(raw([{id:C1,db:60,t:{spend:24,clicks:30,ic:6,pur:2}}],[...mornOrders,...sale(C1,2,2)]),cfg());T('11f CPC maravilhoso mas horarios fracos: so 50%',d.actions[0]&&d.actions[0].to==90&&/horários/.test(d.actions[0].why));
// acima de 120: passos pequenos
d=dec(raw([{id:C1,db:150,t:{spend:40,clicks:30,ic:6,pur:3}}],sale(C1,3,2)),cfg());T('12 150 com CPC bom: passo pequeno (175)',d.actions[0]&&d.actions[0].to==175&&!A.needsAsk(d.actions[0],cfg()));
d=dec(raw([{id:C1,db:190,t:{spend:40,clicks:30,ic:6,pur:3}}],sale(C1,3,2)),cfg());T('12b 190 nao passa do teto: para em 200 sem pedir',d.actions[0]&&d.actions[0].to==200&&!A.needsAsk(d.actions[0],cfg()));
d=dec(raw([{id:C1,db:200,t:{spend:40,clicks:30,ic:6,pur:3}}],sale(C1,3,2)),cfg());T('12c no teto: pede autorizacao',d.actions[0]&&d.actions[0].to>200&&d.actions[0].ceil&&A.needsAsk(d.actions[0],cfg()));
d=dec(raw([{id:C1,db:200,t:{spend:40,clicks:30,ic:6,pur:3}}],sale(C1,3,2)),cfg({ask:300}));T('12d teto 300: ainda nao precisa pedir',d.actions[0]&&!A.needsAsk(d.actions[0],cfg({ask:300})));
d=dec(raw([{id:C1,db:150,t:{spend:90,clicks:30,ic:6,pur:3}}],sale(C1,3,2)),cfg());T('12e 150 com custo por venda acima do limite: nao aumenta',!d.actions.length&&/acima do limite/.test(d.notes[0].t));
// a cada venda, sem espera
let mem=A.mem0();mem.lastScale[C1]={at:NOW-.2*H,db:30,from:15};
d=dec(raw([{id:C1,db:30,t:{spend:20,clicks:20,ic:3,pur:2}}],[ord(1,C1,24.9,1),ord(2,C1,24.9,.1)]),cfg(),mem);T('13 vendeu de novo logo depois do aumento: aumenta de novo (sem espera)',d.actions[0]&&d.actions[0].to==60);
d=dec(raw([{id:C1,db:30,t:{spend:20,clicks:20,ic:3,pur:1}}],[ord(1,C1,24.9,1)]),cfg(),mem);T('13b sem venda nova desde o aumento: nao aumenta',!d.actions.length);
d=dec(raw([{id:C1,db:30,t:{spend:20,clicks:20,ic:3,pur:0}}],[ord(1,C1,24.9,1,'orderbump')]),cfg());T('13c order bump nao conta como venda',!d.actions.length);
// depois das 23h30 nada aumenta
d=dec(raw([{id:C1,db:15,t:{spend:20,clicks:20,pur:1}}],[ordAt(1,C1,24.9,NOWL-6e5)]),cfg(),null,NOWL);T('14 23h40 nao aumenta',!d.actions.length&&/23h30/.test(d.idle[C1]));
let mr=A.mem0();mr.lastScale[C1]={at:NOWL-2e5,db:15,from:15,reset:1};
d=dec(raw([{id:C1,db:15,t:{spend:2,clicks:2,pur:1}}],[ordAt(1,C1,24.9,NOWL+3e5)],'2026-11-27','2026-11-26'),cfg(),mr,NEXT);T('14b venda das 23h45 conta para o dia seguinte e aumenta 00h05',d.actions[0]&&d.actions[0].to==30);
// reembolsos
// ---- seguranca contra dado incompleto ----
d=dec(raw([{id:'1111111111',t:{spend:20,clicks:20},y:{spend:20,clicks:25,pur:3}}]),cfg());T('40 ontem o Facebook viu compras mas nao achei pedidos: nao desativa',!d.actions.some(a=>a.type=='pause'));
d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}],[{id:9,st:'paid',amount:24.9,fees:1,created:new Date(NOW-2*H).toISOString(),paid:new Date(NOW-2*H).toISOString(),camp:'',prod:'X'}]),cfg());T('41 venda de hoje sem campanha: nao desativa e avisa',!d.actions.length&&/sem campanha/.test(d.blocked||''));
d=dec(raw([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}],[{id:9,st:'paid',amount:9.9,fees:1,created:new Date(NOW-2*H).toISOString(),paid:new Date(NOW-2*H).toISOString(),camp:'',prod:'X',offer:'orderbump'}]),cfg());T('41b bump sem campanha nao trava',d.actions.some(a=>a.type=='pause'));
mem=redo();d=dec(raw([{id:C1,db:150,t:{spend:90,clicks:40,ic:6,pur:11}}],redOrders),cfg(),mem);T('42 Facebook mostra 11 compras e achei 3: nao diminui',!d.actions.some(a=>a.type=='down'));
// ---- SEM UTM ----
mem=A.mem0();mem.utm[C1]={st:'no'};
d=dec(raw([{id:C1,db:15,t:{spend:20,clicks:20,pur:1}}],sale(C1,1,1)),cfg(),mem);T('15 sem UTM: nao mexe (nem aumenta)',!d.actions.length&&/UTM/.test(d.idle[C1]));
d=dec(raw([{id:C1,t:{spend:40,clicks:20}}]),cfg(),mem);T('15b sem UTM: nem desativa',!d.actions.length);
T('15c utChk: vazio, incompleto e completo',A.utChk('')=='no'&&A.utChk('utm_source=fb')=='bad'&&A.utChk('utm_source=fb&utm_medium=cpc&utm_campaign={{campaign.id}}|{{campaign.name}}&utm_content={{ad.name}}')=='ok');
const um=A.utmFrom({a1:{c:'11',u:''},a2:{c:'11',u:'utm_source=a&utm_medium=b&utm_campaign={{campaign.id}}&utm_content=c'},a3:{c:'22',u:'utm_source=a&utm_medium=b&utm_campaign={{campaign.id}}&utm_content=c'}},NOW);
T('15d um anuncio sem UTM marca a campanha',um['11'].st=='bad'&&um['22'].st=='ok');
// venda sem UTM nao e mais adivinhada
let B=A.build(raw([{id:'3333333333',t:{spend:20,clicks:10,pur:2}}],[{id:5,st:'paid',amount:24.9,fees:1,created:new Date(NOW-2*H).toISOString(),paid:new Date(NOW-2*H).toISOString(),camp:'',prod:'X'}]),cfg(),NOW);
T('16 venda sem UTM: so marca se o Meta marcou compra sobrando (v63.102)',B.camps['3333333333'].T.sales==1&&B.unmatched==0);
d=dec(raw([{id:'3333333333',t:{spend:20,clicks:10,pur:2}}]),cfg());T('16b Facebook viu compras sem pedido: nao desativa',!d.actions.length);
B=A.build(raw([{id:'3333333333',t:{spend:20,clicks:10}}],[ord(1,'3333333333',24.9,2),ord(2,'3333333333',9.9,2,'orderbump')]),cfg(),NOW);T('16c bump nao conta como venda principal',B.camps['3333333333'].T.main==1&&B.camps['3333333333'].T.sales==2);

// ---- diminuir ----
d=dec(raw([{id:C1,db:150,t:{spend:90,clicks:40,ic:6,pur:3}}],redOrders),cfg(),redo());T('17 150 com prejuizo e sem venda nas ultimas horas: reduz 30% (105) (v63.159)',d.actions.length==1&&d.actions[0].type=='down'&&d.actions[0].to==105);
mem=redo();mem.orig[C1]={base:70,day:TD};
d=dec(raw([{id:C1,db:150,t:{spend:90,clicks:40,ic:6,pur:3}}],redOrders),cfg(),mem);T('17b nunca abaixo do dobro do original (70 -> piso 140)',d.actions[0]&&d.actions[0].to==140);
mem=redo();mem.orig[C1]={base:80,day:TD};
d=dec(raw([{id:C1,db:150,t:{spend:90,clicks:40,ic:6,pur:3}}],redOrders),cfg(),mem);T('17c piso maior que o corte: nao diminui',!d.actions.some(a=>a.type=='down'));
d=dec(raw([{id:C1,db:150,t:{spend:90,clicks:40,ic:6,pur:4}}],[...redOrders,ord(9,C1,24.9,.5)]),cfg(),redo());T('17d vendeu na ultima hora: nao diminui',!d.actions.some(a=>a.type=='down'));
d=dec(raw([{id:C1,db:90,t:{spend:90,clicks:40,ic:6,pur:3}}],redOrders),cfg(),redo());T('17e orcamento ate 100 nao diminui',!d.actions.some(a=>a.type=='down'));
mem=redo();mem.downAt[C1]=NOW-1*H;
d=dec(raw([{id:C1,db:150,t:{spend:90,clicks:40,ic:6,pur:3}}],redOrders),cfg(),mem);T('17f no maximo um corte a cada 2 horas',!d.actions.some(a=>a.type=='down'));
mem=redo();mem.snap[C1]=[{t:NOW-3*H,d:TD,sp:80,pf:-30}];
d=dec(raw([{id:C1,db:150,t:{spend:90,clicks:40,ic:6,pur:3}}],redOrders),cfg(),mem);T('17g gastou pouco na janela (R$10): nao diminui',!d.actions.some(a=>a.type=='down'));
d=dec(raw([{id:C1,db:150,t:{spend:90,clicks:40,ic:6,pur:3}}],redOrders),cfg(),null);T('17h sem fotos antigas: nao diminui',!d.actions.some(a=>a.type=='down'));

// ---- mudanca manual ----
let W=world([{id:C1,db:150,t:{spend:20,clicks:20},y:{spend:30,clicks:30}}],[],TD,YD);
mem=A.mem0();mem.lastSet[C1]={db:60,at:NOW-H};
let o=await A.cycle(W.io(),cfg(),mem,NOW);
T('18 voce mudou o orcamento: Apex percebe e anota',o.mem.hist.some(h=>h.type=='manual'&&h.from==60&&h.to==150)&&o.mem.man[C1]);
T('18b respeita: nao desativa nas 3 horas seguintes',W.sets.length==0);
o=await A.cycle(W.io(),cfg(),o.mem,NOW+3.2*H);
T('18c passadas 3h sem vender: volta a regra normal e desativa',W.sets.length==1&&W.sets[0][1].status=='PAUSED');
W=world([{id:C1,db:150,t:{spend:10,clicks:20},y:{spend:30,clicks:30}}],[],TD,YD);mem=A.mem0();mem.lastSet[C1]={db:60,at:NOW-H};
o=await A.cycle(W.io(),cfg({ask:1000}),mem,NOW);W.orders=[ordAt(1,C1,24.9,NOW+30*6e4)];W.camps[0].t.pur=1;W.camps[0].t.ic=1;
o=await A.cycle(W.io(),cfg({ask:1000}),o.mem,NOW+40*6e4);T('18d mudou na mao e depois vendeu: segue aumentando',W.sets.length==1&&W.sets[0][1].daily>150);
W=world([{id:C1,st:'ACTIVE',db:30,t:{spend:20,clicks:20},y:{spend:30,clicks:30}}],[],TD,YD);mem=A.mem0();mem.pausedBy[C1]={at:NOW-30*H,p7:10};mem.lastSet[C1]={db:30,at:NOW-30*H};
o=await A.cycle(W.io(),cfg(),mem,NOW);T('18e voce reativou o que o Apex desativou: respeita (nao desativa de novo)',W.sets.length==0&&o.mem.hist.some(h=>h.type=='manual'&&/reativou/.test(h.why)));

// ---- meia-noite: tudo volta ao inicial ----
W=world([{id:C1,db:120,t:{spend:20,clicks:20,pur:1}}],[],TD,YD);mem=A.mem0();mem.orig[C1]={base:15,day:TD};mem.lastSet[C1]={db:120,at:NOWL-5*H};
o=await A.cycle(W.io(),cfg(),mem,NOWL);T('19z 23h40 ainda nao volta (agora e a meia-noite)',W.sets.length==0);
W.td='2026-11-27';W.yd=TD;o=await A.cycle(W.io(),cfg(),o.mem,NEXT);
T('19 00h05: volta ao orcamento inicial (15)',W.sets.length==1&&W.sets[0][1].daily==15&&o.mem.hist.some(h=>h.type=='reset'&&h.status=='ok')&&!o.mem.orig[C1]);
W=world([{id:C1,db:120}],[],TD,YD);mem=A.mem0();mem.orig[C1]={base:15,day:TD};mem.lastSet[C1]={db:120,at:NOW};
o=await A.cycle(W.io(),cfg(),mem,NOW);T('19b as 15h nao volta nada',W.sets.length==0&&o.mem.orig[C1]);
W=world([{id:C1,db:120}],[],'2026-11-27','2026-11-26');mem=A.mem0();mem.orig[C1]={base:15,day:TD};mem.lastSet[C1]={db:120,at:NOW};
o=await A.cycle(W.io(),cfg(),mem,NEXT);T('19c se a nuvem atrasou, volta no primeiro ciclo do dia seguinte',W.sets.length==1&&W.sets[0][1].daily==15);
W=world([{id:C1,db:120}],[],'2026-11-27',TD);mem=A.mem0();mem.orig[C1]={base:15,day:TD};mem.lastSet[C1]={db:120,at:NOW};
o=await A.cycle(W.io(),cfg({locked:{[C1]:{}}}),mem,NEXT);T('19d (campanha com cadeado tambem volta: so o orcamento)',W.sets.length==1);

// ---- agir de verdade: aumenta, guarda original, confere ----
W=world([{id:C1,db:15,t:{spend:20,clicks:20,ic:3,pur:1}}],sale(C1,1,1),TD,YD);
o=await A.cycle(W.io(),cfg(),null,NOW);
T('20 agindo: aumenta 15->30, guarda original 15 e registra',W.sets.length==1&&W.sets[0][1].daily==30&&o.mem.orig[C1].base==15&&o.mem.lastSet[C1].db==30&&o.mem.hist[0].status=='ok');
T('20b aviso tem o motivo',W.msgs.some(m=>/Aumentei/.test(m)&&/dobro/.test(m)));
W.orders=[...W.orders,ordAt(50,C1,24.9,NOW+10*6e4)];W.camps[0].t.pur=2;
o=await A.cycle(W.io(),cfg(),o.mem,NOW+20*6e4);T('20c vendeu de novo: 30->60 na hora',W.sets.length==2&&W.sets[1][1].daily==60&&o.mem.orig[C1].base==15);
o=await A.cycle(W.io(),cfg(),o.mem,NOW+6e4*40);T('20d sem venda nova: nao mexe e nao acha que foi voce',W.sets.length==2&&!o.mem.hist.some(h=>h.type=='manual'));
// desligado
W=world([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}],[],TD,YD);o=await A.cycle(W.io(),cfg({on:false}),null,NOW);T('21 desligado nao age',W.sets.length==0);
// erro de dados
W=world([]);o=await A.cycle({raw:async()=>({err:{ck:'401'}}),set:async()=>{W.sets.push(1)},notify:async t=>W.msgs.push(t)},cfg(),null,NOW);T('22 erro da Cakto: nao age e avisa',!W.sets.length&&W.msgs.length==1);
// revisor
W=world([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}],[],TD,YD);
const r2=raw([{id:'1111111111',t:{spend:16,clicks:20,pur:1},y:{spend:20,clicks:25}}],[ord(1,'1111111111',24.9,.2)]);
let n2=0;o=await A.cycle(W.io({raw:async()=>(++n2==1?raw([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}]):r2)}),cfg(),null,NOW);T('23 revisor cancela se entrou venda na segunda leitura',W.sets.length==0&&o.mem.hist[0].status=='denied');
W=world([{id:C1,db:15,t:{spend:20,clicks:20,pur:1}}],sale(C1,1,1),TD,YD);n2=0;
o=await A.cycle(W.io({raw:async()=>(++n2==1?raw([{id:C1,db:15,t:{spend:20,clicks:20,pur:1}}],sale(C1,1,1)):raw([{id:C1,db:15,t:{spend:20,clicks:20}}]))}),cfg(),null,NOW);T('23b revisor cancela aumento se a venda sumiu',W.sets.length==0&&o.mem.hist[0].status=='denied');

// ---- teto: pedir autorizacao ----
W=world([{id:C1,db:200,t:{spend:40,clicks:20,ic:6,pur:3}}],sale(C1,3,2),TD,YD);mem=A.mem0();mem.lastSet[C1]={db:200,at:NOW-H};
o=await A.cycle(W.io(),cfg(),mem,NOW);
T('24 no teto: nao mexe e pede autorizacao (vale 2h)',W.sets.length==0&&o.mem.pend.length==1&&o.mem.pend[0].exp-NOW==2*H&&o.res.asked.length==1);
T('24b aviso fala do teto',W.msgs.some(m=>/teto/.test(m)&&/Autoriza/.test(m)));
let pid=o.mem.pend[0].id;A.applyEvent(o.mem,{k:'approve',pid,val:250},NOW);
o=await A.cycle(W.io(),cfg(),o.mem,NOW+6e4);T('24c autorizado com valor escolhido (250): executa exatamente 250',W.sets.length==1&&W.sets[0][1].daily==250&&o.mem.orig[C1].base==200);
W=world([{id:C1,db:200,t:{spend:40,clicks:20,ic:6,pur:3}}],sale(C1,3,2),TD,YD);mem=A.mem0();mem.lastSet[C1]={db:200,at:NOW-H};
o=await A.cycle(W.io(),cfg(),mem,NOW);pid=o.mem.pend[0].id;A.applyEvent(o.mem,{k:'deny',pid},NOW);
o=await A.cycle(W.io(),cfg(),o.mem,NOW+10*6e4);T('24d negou: nao pergunta de novo sem venda nova',W.sets.length==0&&o.mem.pend.length==0);
W.orders=[...W.orders,ordAt(77,C1,24.9,NOW+15*6e4)];o=await A.cycle(W.io(),cfg(),o.mem,NOW+20*6e4);T('24e vendeu de novo: pergunta outra vez',o.mem.pend.length==1);
o=await A.cycle(W.io(),cfg(),o.mem,NOW+20*6e4+2.5*H);T('24f pedido vencido (2h) some e nao executa',o.mem.pend.length==0&&W.sets.length==0);
T('24g sem autorizar, a revisao nao deixa passar do teto',!A.review({type:'scale',cid:C1,from:200,to:230,baseT:0},A.build(raw([{id:C1,db:200,t:{spend:40,clicks:20,pur:3}}],sale(C1,3,2)),cfg(),NOW),cfg(),A.mem0(),NOW).ok);
T('24h aprovado com valor menor que o atual nao vale',(()=>{const m=A.mem0();m.pend.push({id:'p',exp:NOW+H,a:{type:'scale',from:200,to:230}});A.applyEvent(m,{k:'approve',pid:'p',val:150});return m.pend[0].a.to==230})());

// ---- so observar ----
W=world([{id:C1,db:15,t:{spend:20,clicks:20,ic:3,pur:1}}],sale(C1,1,1),TD,YD);
o=await A.cycle(W.io(),cfg({observe:true}),null,NOW);
T('25 observando: nao mexe em nada no Facebook',W.sets.length==0&&o.mem.hist[0].status=='obs'&&o.mem.hist[0].to==30);
T('25b avisa o que faria',W.msgs.some(m=>/Só observando/.test(m)&&/aumentaria/.test(m)));
W.orders=[...W.orders,ordAt(50,C1,24.9,NOW+10*6e4)];W.camps[0].t.pur=2;o=await A.cycle(W.io(),cfg({observe:true}),o.mem,NOW+20*6e4);
T('25c observando segue "como se tivesse feito": 30->60',W.sets.length==0&&o.mem.hist[0].from==30&&o.mem.hist[0].to==60);
T('25d mapa mostra o que faria em cada campanha',o.mem.map[C1]&&o.mem.map[C1].sim==60&&o.mem.map[C1].k=='scale'&&o.mem.map[C1].to==60);
W.td='2026-11-27';W.yd=TD;W.camps[0].t={};o=await A.cycle(W.io(),cfg({observe:true}),o.mem,NEXT);T('25e 00h05 observando: volta ao inicial de mentira e limpa',W.sets.length==0&&!o.mem.sim[C1]&&o.mem.hist[0].type=='reset'&&o.mem.hist[0].status=='obs');
// sem dizer nada tambem so observa
W=world([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}],[],TD,YD);o=await A.cycle(W.io(),{on:true},null,NOW);T('25f ligado sem escolher modo: so observa',W.sets.length==0&&o.mem.hist[0].status=='obs'&&o.mem.hist[0].type=='pause');
// observando e voce muda na mao: tira da simulacao
W=world([{id:C1,db:15,t:{spend:20,clicks:20,pur:1}}],sale(C1,1,1),TD,YD);o=await A.cycle(W.io(),cfg({observe:true}),null,NOW);W.camps[0].db=40;
o=await A.cycle(W.io(),cfg({observe:true}),o.mem,NOW+6e4*5);T('25g observando: se voce muda, anota e para de simular',!o.mem.sim[C1]&&o.mem.hist.some(h=>h.type=='manual'));
// virar "agindo" depois de observar nao leva lixo
W=world([{id:C1,db:15,t:{spend:20,clicks:20,pur:1}}],sale(C1,1,1),TD,YD);o=await A.cycle(W.io(),cfg({observe:true}),null,NOW);
o=await A.cycle(W.io(),cfg(),o.mem,NOW+6e4*5);T('25h ao passar para agindo, comeca de verdade sem lixo da simulacao',Object.keys(o.mem.sim).length==0);

// ---- SEM UTM pela leitura dos anuncios ----
W=world([{id:C1,db:15,t:{spend:20,clicks:20,pur:1}}],sale(C1,1,1),TD,YD);
o=await A.cycle(W.io({utm:async()=>({a1:{c:C1,n:'ad',u:''}})}),cfg(),null,NOW);T('26 anuncio sem UTM: campanha marcada e nao mexe',o.mem.utm[C1].st=='no'&&W.sets.length==0&&o.mem.map[C1].fl.utm==1);
o=await A.cycle(W.io({utm:async()=>({a1:{c:C1,n:'ad',u:'utm_source=a&utm_medium=b&utm_campaign={{campaign.id}}&utm_content=c'}})}),cfg(),o.mem,NOW+6e4);T('26b UTM colada: sai da marcacao e volta a agir',o.mem.utm[C1].st=='ok'&&W.sets.length==1);
o=await A.cycle(W.io({utm:async()=>{throw new Error('fb')}}),cfg(),o.mem,NOW+12e4);T('26c falha ao ler anuncios: mantem o que sabia',o.mem.utm[C1].st=='ok');

// ---- duplicar vencedora (so sem venda nova pendente) ----
mem=A.mem0();mem.lastScale[C1]={at:NOW-.2*H,db:130,from:65};
const rd=raw([{id:C1,db:130,t:{spend:40,clicks:30,ic:8,pur:5},y:{spend:50,clicks:40,pur:4}}],[...sale(C1,5,5),...Array.from({length:4},(_,i)=>ord(700+i,C1,24.9,30+i))]);
d=dec(rd,cfg(),mem);T('27 duplica vencedora quando nao ha venda nova',d.actions.some(a=>a.type=='dup'));
// ---- reativar pausada ----
mem=A.mem0();mem.pausedBy[C1]={at:NOW-30*H,p7:20};
d=dec(raw([{id:C1,st:'PAUSED',db:30}]),cfg(),mem);T('28 reativa a que o Apex pausou e dava lucro',d.actions.some(a=>a.type=='react'));
// ---- desfazer e licoes ----
const hh=(await A.cycle(world([{id:'1111111111',t:{spend:16,clicks:20},y:{spend:20,clicks:25}}],[],TD,YD).io(),cfg(),null,NOW)).mem.hist[0];T('29 desfazer desativar = ativar',A.undoOf(hh).status=='ACTIVE');
const mm=A.mem0();for(let i=0;i<4;i++)mm.hist.push({id:'h'+i,at:NOW-30*H,type:'pause',cid:'7777777777',prod:'ProvaFlash',status:'ok',out:{r:i<3?'bad':'good'}});
A.evaluate(mm,A.build(raw([]),cfg(),NOW),cfg(),NOW);T('30 aprende: sobe limite do produto',A.limFor(cfg(),mm,'ProvaFlash')>15);

// ---- /info ----
const inf=A.info(cfg({observe:true}),{on:true,cloud:true}).join('\n');
T('31 /info lista as regras com os numeros reais',/OBSERVANDO/.test(inf)&&/60/.test(inf)&&/200/.test(inf)&&/meia-noite \(00:00\)/.test(inf)&&/23:00 às 6:00/.test(inf)&&/5 minutos/.test(inf)&&/SEM UTM/.test(inf)&&/reduzida: 15% se teve venda, 30% se não teve nenhuma/.test(inf)&&/o seu valor vira a referência/.test(inf)&&/confiro no Facebook o valor daquele instante/.test(inf));
T('31b /info muda com o teto',/R\$\s?300/.test(A.info(cfg({ask:300}),{on:true}).join('\n')));
T('31c /info desligada diz que esta desligada',/DESLIGADA/.test(A.info(cfg(),{on:false})[0]));
{const cf=A.conf({});const mk=(db,cpc)=>({db,T:{clicks:40,cpc,ic:0,spend:30,main:1,cpa:15},prod:'x'});const B={prods:{}};
const to=(db,cpc)=>A.stepUp(mk(db,cpc),cf,B,10).to;
T('32 escada: abaixo de 60 dobra mesmo com CPC caro',to(30,2.5)==60);
T('32b escada: 60 com CPC 1,20 (muito bom) dobra para 120',to(60,1.2)==120);
T('32c escada: 60 com CPC 0,80 (maravilhoso) dobra',to(60,0.8)==120);
T('32d escada: 60 com CPC 1,80 (razoavel) sobe 50%',to(60,1.8)==90);
T('32e escada: acima de 100 sobe em passo pequeno',to(150,1.2)>150&&to(150,1.2)<=180);}
{ // ---- v63.99c: limite nunca acima do orcamento diario ----
 const dN=A.decide(A.build(raw([{id:'1111111111',db:15,t:{spend:15.2,clicks:12,ic:0}}]),cfg({cpaMax:15}),NOW),A.conf(cfg({cpaMax:15})),A.memFix({adj:{ProvaFlash:{lim:1.5,at:NOW}}}),NOW);
 T('39 criativo novo gastou o orcamento (R$15) sem vender, mesmo com limite aprendido alto: desativa',dN.actions.length==1&&dN.actions[0].type=='pause');
}
{ // ---- v63.98b: so conta o produto principal e o que o gerenciador mostra ----
 let Wb=world([{id:C1,db:60,t:{spend:20,clicks:20,ic:3,pur:2}}],[ord(1,C1,24.9,2),ord(2,C1,24.9,1.5),Object.assign(ord(3,C1,9.9,1.4),{offer:'order_bump'}),Object.assign(ord(4,C1,19.9,1.3),{offer:'upsell'}),Object.assign(ord(5,C1,9.9,1.2),{offer:'order_bump'})],TD,YD);
 let mb=A.mem0();mb.lastScale[C1]={at:NOW-3*H,db:60,from:30,fbp:0};mb.lastSet[C1]={db:60,at:NOW-3*H};
 let ob=await A.cycle(Wb.io(),cfg({ask:1000}),mb,NOW);
 T('36 5 pedidos (2 principais + bump/upsell) e gerenciador com 2: aumenta um passo so',Wb.sets.length==1&&Wb.sets[0][1].daily>60&&Wb.sets[0][1].daily<=120);
 T('36b guarda quantas vendas o gerenciador tinha (2)',ob.mem.lastScale[C1].fbp==2);
 Wb=world([{id:C1,db:60,t:{spend:20,clicks:20,ic:3,pur:1}}],[ord(1,C1,24.9,2),Object.assign(ord(2,C1,9.9,1.5),{offer:'order_bump'}),Object.assign(ord(3,C1,19.9,1.4),{offer:'upsell'})],TD,YD);
 mb=A.mem0();mb.lastScale[C1]={at:NOW-3*H,db:60,from:30,fbp:1};mb.lastSet[C1]={db:60,at:NOW-3*H};
 ob=await A.cycle(Wb.io(),cfg({ask:1000}),mb,NOW);
 T('37 so bump e upsell novos, gerenciador sem venda nova: nao aumenta',Wb.sets.length==0);
 Wb=world([{id:C1,db:60,t:{spend:20,clicks:20,ic:3,pur:3}}],[ord(1,C1,24.9,2),ord(2,C1,24.9,1.5),ord(3,C1,24.9,1)],TD,YD);
 mb=A.mem0();mb.lastScale[C1]={at:NOW-3*H,db:60,from:30,fbp:2};mb.lastSet[C1]={db:60,at:NOW-3*H};
 ob=await A.cycle(Wb.io(),cfg({ask:1000}),mb,NOW);
 T('38 gerenciador mostra so 1 venda nova: sobe uma vez (nao por 2)',Wb.sets.length==1);
}
{ // ---- v63.147: orcamento inicial a meia-noite ----
 const D27='2026-11-27',at=(h,m,d)=>Date.parse((d||TD)+'T'+String(h).padStart(2,'0')+':'+String(m||0).padStart(2,'0')+':00-03:00'),no={sleep:async()=>{}};
 const start=async(db,x)=>{const W=world([Object.assign({id:C1,db,t:{spend:5,clicks:9,ic:1}},x||{})],[],TD,YD);const o=await A.cycle(W.io(no),cfg({ask:1000}),A.mem0(),at(9));return{W,m:o.mem}};
 const go=async(q,t,x,c)=>{if(A.spDay(t)==D27&&q.W.td==TD){q.W.td=D27;q.W.yd=TD;q.W.camps.forEach(c=>{c.y=c.t;c.t={spend:1,clicks:2}})}q.W.sets=[];q.W.msgs=[];const o=await A.cycle(q.W.io(Object.assign({},no,x||{})),cfg(Object.assign({ask:1000},c||{})),q.m,t);q.m=o.mem;q.r=o.res;return q};
 const db=q=>q.W.camps[0].db,B0=q=>q.m.base[C1].v;
 // o caso real: 155 -> 180 feito pelo Apex com a memoria perdida, depois 180 -> 205
 let q=await start(15);q.W.camps[0].db=155;q.m.lastSet[C1]={db:155,at:at(17,31)};q.m.base[C1].cur=155;q.m.base[C1].at=at(17,31);q.m.orig[C1]={base:15,day:TD};
 q.W.camps[0].db=180;q.W.orders=[ordAt(1,C1,24.9,at(18,20))];q.W.camps[0].t={spend:60,clicks:60,ic:5,pur:5};await go(q,at(19));
 T('50 155->180 depois de venda: entende que foi o Apex',q.m.hist.some(h=>/foi o próprio Apex/.test(h.why))&&!q.m.man[C1]&&B0(q)==15);
 await go(q,at(23,31));T('50b 23h31 nao mexe',q.W.sets.length==0);
 await go(q,at(0,2,D27));T('50c 00h02 volta para 15 (o caso do Cv 19)',db(q)==15&&q.r.reset==1&&q.W.msgs.some(m=>/Meia-noite: voltei 1 campanha ao/.test(m)));
 await go(q,at(0,7,D27));T('50d nao repete',q.W.sets.length==0&&!q.W.msgs.length&&!q.m.man[C1]);
 // voce aumentou de dia
 q=await start(15);q.W.camps[0].db=100;await go(q,at(15));T('51 voce aumentou de dia: respeita e avisa que volta',q.W.sets.length==0&&q.m.hist.some(h=>h.type=='manual'&&/À meia-noite ela volta/.test(h.why)));
 await go(q,at(0,1,D27));T('51b meia-noite volta mesmo sendo voce que mudou',db(q)==15);
 // 22h59 volta, 23h10 fica
 q=await start(15);q.W.camps[0].db=70;await go(q,at(22,59));await go(q,at(0,1,D27));T('52 mudou 22h59: volta',db(q)==15);
 q=await start(15);await go(q,at(23,5));q.W.camps[0].db=70;await go(q,at(23,10));await go(q,at(0,1,D27));T('52b mudou 23h10: fica nesta meia-noite',db(q)==70&&B0(q)==70&&q.W.sets.length==0);
 // depois da meia-noite, e no dia seguinte volta para esse valor
 q=await start(15);await go(q,at(0,1,D27));q.W.camps[0].db=35;await go(q,at(1,5,D27));T('53 mudou 01h04: fica',db(q)==35&&B0(q)==35);
 q.W.camps[0].db=90;await go(q,at(14,0,D27));q.W.td='2026-11-28';await go(q,at(0,1,'2026-11-28'));T('53b no outro dia volta para 15, nao para o que voce pos de madrugada',db(q)==15);
 // Facebook diz quem mudou e quando
 q=await start(15);q.W.camps[0].db=30;q.W.orders=[ordAt(1,C1,24.9,at(23,20))];await go(q,at(23,40),{who:async()=>[{id:C1,t:at(23,30),own:false,from:15,to:30}]});T('54 dobrou a noite depois de venda, mas o Facebook diz que foi voce: fica',B0(q)==30);
 q=await start(15);q.W.camps[0].db=30;q.W.orders=[ordAt(1,C1,24.9,at(22,50))];await go(q,at(0,20,D27),{who:async()=>[{id:C1,t:at(22,55),own:true,from:15,to:30}]});T('54b o Facebook diz que foi o Apex: volta',db(q)==15);
 q=await start(15);q.W.camps[0].db=80;await go(q,at(0,32,D27),{who:async()=>[{id:C1,t:at(20),own:false,from:15,to:80}]});T('54c computador desligado: mudou as 20h, visto 00h32: volta',db(q)==15);
 q=await start(15);q.W.camps[0].db=80;await go(q,at(8,0,D27),{who:async()=>[{id:C1,t:at(0,40,D27),own:false,from:15,to:80}]});T('54d mudou 00h40, visto so as 8h: fica',db(q)==80&&B0(q)==80);
 q=await start(15);q.W.camps[0].db=80;await go(q,at(0,3,D27),{who:async()=>{throw new Error('x')}});T('54e historico do Facebook fora do ar: na duvida protege o dinheiro',db(q)==15);
 // mudou dentro do Shark Lab
 q=await start(15);A.applyEvent(q.m,{k:'bud',cid:C1,v:30,at:at(23,30)},at(23,31));q.W.camps[0].db=30;q.W.orders=[ordAt(1,C1,24.9,at(23,20))];await go(q,at(23,32),{who:async()=>[{id:C1,t:at(23,30),own:true,from:15,to:30}]});T('55 voce mudou pelo Shark Lab a noite: respeita',B0(q)==30);
 // abaixo do inicial nunca sobe
 q=await start(50);q.W.camps[0].db=10;await go(q,at(15));await go(q,at(0,1,D27));T('56 abaixo do inicial: nao sobe',db(q)==10&&q.W.sets.length==0);
 // Facebook nao aceitou
 q=await start(15);q.W.camps[0].db=100;await go(q,at(15));let n=0;await go(q,at(0,1,D27),{set:async()=>{n++;throw new Error('fora do ar')}});
 T('57 Facebook recusou: tenta 2 vezes, avisa e nao da como feito',n==2&&q.W.msgs.some(m=>/ainda está em/.test(m))&&q.m.base[C1].day==TD&&q.m.hist.some(h=>h.type=='reset'&&h.status=='fail'));
 await go(q,at(0,6,D27),{set:async()=>{throw new Error('fora do ar')}});T('57b nao repete o aviso',!q.W.msgs.some(m=>/ainda está em/.test(m)));
 await go(q,at(0,11,D27));T('57c na proxima checagem volta',db(q)==15&&q.m.man[C1].at<at(16));
 q=await start(15);q.W.camps[0].db=100;await go(q,at(15));let k=0;await go(q,at(0,1,D27),{check:async()=>{k++;return{st:'ACTIVE',db:k==1?100:q.W.camps[0].db}}});T('57d disse que mudou mas nao mudou: refaz na hora',q.r.reset==1&&q.W.sets.length==2);
 q=await start(15);q.W.camps[0].db=100;await go(q,at(15));await go(q,at(0,1,D27),{check:async()=>{throw new Error('x')}});T('57e nao deu para conferir: nao da como feito',q.m.base[C1].day==TD);
 await go(q,at(0,6,D27));T('57f depois aparece certo: fecha sem dizer que foi voce',q.W.sets.length==0&&q.m.base[C1].day==D27&&q.m.man[C1].at<at(16)&&B0(q)==15);
 q=await start(15);q.W.camps[0].db=100;await go(q,at(15));await go(q,at(0,1,D27));q.W.camps[0].db=100;await go(q,at(0,6,D27),{who:async()=>[]});T('57g valor antigo reapareceu: volta de novo',db(q)==15);
 // cadeado, sem conferir depois da volta
 q=await start(15);q.W.camps[0].db=100;await go(q,at(15),{},{locked:{[C1]:{}}});await go(q,at(0,1,D27),{},{locked:{[C1]:{}}});T('58 com cadeado, o que voce mudou fica',db(q)==100);
 // venda depois da meia-noite dobra a partir do inicial, nao do valor antigo
 q=await start(15);q.W.camps[0].db=100;await go(q,at(15));q.W.td=D27;q.W.yd=TD;q.W.camps[0].t={spend:3,clicks:5,ic:1,pur:1};q.W.orders=[ordAt(9,C1,24.9,at(0,1,D27))];await go(q,at(0,4,D27));T('59 vendeu logo apos a meia-noite: 15->30, nunca a partir de 100',q.W.sets.every(s=>s[1].daily<=30)&&db(q)==30);
 // aumento antigo em observacao nao ressuscita o orcamento de ontem
 q=await start(15);q.W.camps[0].db=135;await go(q,at(22));q.m.watch=[{cid:C1,at:at(23),from:90,to:135,name:'x',sp0:0}];await go(q,at(0,1,D27));q.W.camps[0].t={spend:60,clicks:60,ic:3};await go(q,at(5,0,D27));T('60 vigia de aumento antigo nao volta para 90',!q.W.sets.some(s=>s[1].daily==90));
 // atualizacao no meio do dia: acha o inicial pelo historico
 q={W:world([{id:C1,db:205,t:{spend:5,clicks:9,ic:1}}],[],TD,YD),m:A.mem0()};q.m.hist=[{id:'b',at:at(18),type:'scale',cid:C1,status:'ok',from:180,to:205},{id:'a',at:at(10),type:'scale',cid:C1,status:'ok',from:15,to:30}];q.m.orig[C1]={base:180,day:TD};await go(q,at(19));T('61 primeira vez: inicial pelo historico do dia',B0(q)==15);
 // ---- v63.151: inicial fixo (caso real do Cv 19, 26 e 27/12) ----
 const D28='2026-11-28',D29='2026-11-29',nx=(q,d,y)=>{q.W.td=d;q.W.yd=y;q.W.camps.forEach(c=>{c.y=c.t;c.t={spend:1,clicks:2}});q.W.orders=[]};
 q=await start(15);q.W.camps[0].db=180;await go(q,at(22));q.W.camps[0].db=35;await go(q,at(1,30,D27),{who:async()=>[{id:C1,t:at(1,4,D27),own:false,from:180,to:35}]});T('63 180, voce baixou para 35 a 01h04: fica 35 nesse dia',db(q)==35&&q.W.sets.length==0&&q.m.hist.some(h=>/até a próxima meia-noite/.test(h.why)));
 q.W.camps[0].db=160;q.m.lastSet[C1]={db:160,at:at(22,1,D27)};q.m.base[C1].cur=160;await go(q,at(22,30,D27));nx(q,D28,D27);await go(q,at(0,1,D28));T('63b na meia-noite seguinte volta para 15 (antes voltava para 35)',db(q)==15&&B0(q)==15);
 q.W.camps[0].db=20;await go(q,at(3,0,D28),{who:async()=>[{id:C1,t:at(2,47,D28),own:false,from:35,to:20}]});T('63c voce pos 20 as 02h47: fica',db(q)==20&&q.W.sets.length==0);
 nx(q,D29,D28);await go(q,at(0,1,D29));T('63d e volta para 15 na meia-noite',db(q)==15);
 q=await start(15);q.W.camps[0].db=160;q.m.base[C1]={v:35,cur:160,at:at(23,45),day:TD};await go(q,at(0,1,D27));T('63e memoria antiga com 35 guardado: ignora e volta para 15',db(q)==15);
 q=await start(15);await go(q,at(23,5));q.W.camps[0].db=70;await go(q,at(23,10));await go(q,at(0,1,D27));q.W.camps[0].db=140;q.m.lastSet[C1]={db:140,at:at(14,0,D27)};q.m.base[C1].cur=140;await go(q,at(15,0,D27));nx(q,D28,D27);await go(q,at(0,1,D28));T('63f mudou 23h10: vale o dia seguinte inteiro e depois volta para 15',db(q)==15);
 q=await start(15);q.W.camps[0].db=90;await go(q,at(15),{},{init:30});await go(q,at(0,1,D27),{},{init:30});T('64 inicial trocado nos ajustes para 30: volta para 30',db(q)==30);
 T('64b sem ajuste nenhum o inicial e 15',A.conf({}).init==15&&A.conf({init:0}).init==15&&/R\$\s?15/.test(A.info(cfg(),{on:true}).filter(x=>/meia-noite \(00:00\)/.test(x))[0]));
 for(const v of [15,30,60,80,90,100,120,135,155,180,205]){const c=A.conf({ask:1000});for(const cpc of [.8,1.6,2.5]){const B=A.build(raw([{id:C1,db:v,t:{spend:cpc*20,clicks:20,ic:2,pur:2}}],[]),c,NOW),s=A.stepUp(B.camps[C1],c,B,15);if(!A.ownStep(v,s.to,c,1))T('62 passo '+v+'->'+s.to,false)}}
 T('62 todo aumento do Apex e reconhecido como dele',true);
}
{ // ---- v63.98: 21h30 e "foi o proprio Apex" ----
 const N22=Date.parse('2026-11-27T01:00:00Z');   // 22h00 de SP, ainda dia 26
 let Wn=world([{id:C1,db:30,t:{spend:10,clicks:10},y:{spend:30,clicks:30}}],[],TD,YD);
 let mn=A.mem0();mn.lastSet[C1]={db:60,at:N22-2*H};mn.orig[C1]={base:15,day:TD};
 let on=await A.cycle(Wn.io(),cfg(),mn,N22);
 T('33 baixou depois das 21h30: Apex entende e anota',on.mem.hist.some(h=>h.type=='manual'&&/21h30/.test(h.why)&&h.from==60&&h.to==30)&&on.mem.man[C1]&&on.mem.man[C1].k=='night');
 T('33b mantem o original (23h30 continua valendo)',!!on.mem.orig[C1]);
 Wn.orders=[ordAt(1,C1,24.9,N22+10*6e4)];
 on=await A.cycle(Wn.io(),cfg({ask:1000}),on.mem,N22+20*6e4);
 T('33c depois de baixar a noite, mesmo vendendo, nao aumenta',Wn.sets.length==0);
 // baixou de tarde (antes das 21h30): regra normal
 Wn=world([{id:C1,db:30,t:{spend:10,clicks:10},y:{spend:30,clicks:30}}],[],TD,YD);mn=A.mem0();mn.lastSet[C1]={db:60,at:NOW-H};
 on=await A.cycle(Wn.io(),cfg(),mn,NOW);
 T('33d baixou de tarde: segue a regra normal (espera 3h)',on.mem.hist.some(h=>h.type=='manual'&&/Respeito e espero/.test(h.why))&&on.mem.man[C1].k=='budget');
 // 30 -> 60 depois de venda = o proprio Apex (memoria perdida)
 Wn=world([{id:C1,db:60,t:{spend:20,clicks:20},y:{spend:30,clicks:30}}],[ord(5,C1,24.9,.5)],TD,YD);mn=A.mem0();mn.lastSet[C1]={db:30,at:NOW-2*H};
 on=await A.cycle(Wn.io(),cfg(),mn,NOW);
 T('34 30->60 depois de venda: entende que foi o Apex, nao "voce mudou"',!on.mem.hist.some(h=>h.type=='manual')&&on.mem.hist.some(h=>/não conto como mudança sua/.test(h.why))&&!on.mem.man[C1]);
 // origem do registro
 Wn=world([{id:C1,db:16,t:{spend:16,clicks:20},y:{spend:20,clicks:25}}],[],TD,YD);
 const ioN=Wn.io();ioN.src='nuvem';on=await A.cycle(ioN,cfg(),A.mem0(),NOW);
 T('35 o que o Apex faz com o PC desligado fica marcado "nuvem"',on.mem.hist.length>0&&on.mem.hist.every(h=>h.src=='nuvem'));
}
{ // ---- v63.99d: primeiro dia foi ontem ----
 const c0=cfg({cpaMax:15}),dec=(y)=>A.decide(A.build(raw([{id:'1111111111',db:15,t:{spend:0,clicks:0},y}]),c0,NOW),A.conf(c0),A.memFix({}),NOW);
 const d1=dec({spend:15.97,clicks:5,ic:0});
 T('40 primeiro dia foi ontem, gastou o orcamento, 0 venda, CPC caro: desativa na virada',d1.actions.length==1&&d1.actions[0].type=='pause');
 const d2=dec({spend:15.97,clicks:20,ic:4});
 T('40b mesmo caso mas com checkouts e CPC bom: nao desativa',!d2.actions.some(a=>a.type=='pause'));
}
{ // ---- v63.99e: o gerenciador manda: venda sem UTM na Cakto tambem aumenta ----
 let Wc=world([{id:C1,db:15,t:{spend:6,clicks:5,ic:1,pur:1}}],[],TD,YD);
 let oc=await A.cycle(Wc.io(),cfg({ask:1000}),A.mem0(),NOW);
 T('41 gerenciador marca 1 venda, Cakto sem pedido ligado: dobra 15 para 30',Wc.sets.length==1&&Wc.sets[0][1].daily==30);
 Wc=world([{id:C1,db:30,t:{spend:9,clicks:8,ic:1,pur:1}}],[],TD,YD);
 let mc=A.mem0();mc.lastScale[C1]={at:NOW-2*H,db:30,from:15,fbp:1};mc.lastSet[C1]={db:30,at:NOW-2*H};
 oc=await A.cycle(Wc.io(),cfg({ask:1000}),mc,NOW);
 T('41b a mesma venda nao conta duas vezes',Wc.sets.length==0);
}
{ // ---- v63.99e: venda so no gerenciador sem finalizacao nao conta ----
 let W0=world([{id:C1,db:15,t:{spend:6,clicks:0,ic:0,pur:1}}],[],TD,YD);
 await A.cycle(W0.io(),cfg({ask:1000}),A.mem0(),NOW);
 T('41c venda no gerenciador com 0 clique e 0 finalizacao: nao aumenta',W0.sets.length==0);
 W0=world([{id:C1,db:15,t:{spend:6,clicks:1,ic:0,pur:1}}],[],TD,YD);
 await A.cycle(W0.io(),cfg({ask:1000}),A.mem0(),NOW);
 T('41d 1 clique, 0 finalizacao e 1 venda: algo errado, nao aumenta',W0.sets.length==0);
}
{ // ---- v63.99e: primeiro dia, 23h30, sem venda: desativa na hora ----
 const c0=cfg({cpaMax:15}),dn=(tt)=>A.decide(A.build(raw([{id:'1111111111',db:15,t:tt}]),c0,NOWL),A.conf(c0),A.memFix({}),NOWL);
 T('42 primeiro dia, 23h40, gastou os R$15 sem nenhuma finalizacao: desativa',dn({spend:15,clicks:5,ic:0}).actions.some(a=>a.type=='pause'));
 T('42x primeiro dia, 23h40, 1 finalizacao: testa mais um dia',!dn({spend:15,clicks:5,ic:1}).actions.some(a=>a.type=='pause'));
 T('42y primeiro dia, 23h40, sem finalizacao mas so gastou R$8: nao desativa',!dn({spend:8,clicks:5,ic:0}).actions.some(a=>a.type=='pause'));
 T('42b com 4 finalizacoes: nao desativa',!dn({spend:8,clicks:5,ic:4}).actions.some(a=>a.type=='pause'));
 T('42c com CPC baixo (R$0,80): nao desativa',!dn({spend:8,clicks:10,ic:1}).actions.some(a=>a.type=='pause'));
 T('42d com venda: nao desativa',!dn({spend:8,clicks:5,ic:1,pur:1}).actions.some(a=>a.type=='pause'));
 const dd=A.decide(A.build(raw([{id:'1111111111',db:15,t:{spend:8,clicks:5,ic:1},y:{spend:10,clicks:6,ic:1}}]),c0,NOWL),A.conf(c0),A.memFix({}),NOWL);
 T('42e nao e primeiro dia (gastou ontem): essa regra nao age',!dd.actions.some(a=>/primeiro dia: às 23h30/.test(a.why)));
}
{ // ---- v63.101: venda com UTM de campanha parada vai para a campanha com compra no Meta ----
 const ads=[{cid:'2222222222',date:'2026-12-04',spend:8,pur:1},{cid:'3333333333',date:'2026-12-04',spend:0,pur:0},{cid:'3333333333',date:'2026-12-03',spend:9,pur:0}];
 const od=(camp,paid)=>({st:'paid',offer:'main',camp,paid,amount:18});
 const os=[od('3333333333','2026-12-04T17:00:00Z'),od('3333333333','2026-12-03T17:00:00Z')];
 const n=A.fixOrders(os,ads);
 T('43 venda de campanha parada hoje vai para a que tem compra no Meta',n==1&&os[0].camp=='2222222222'&&os[0].campFix=='3333333333');
 T('43b venda de campanha que gastou naquele dia nao muda',os[1].camp=='3333333333');
 T('43c sem campanha com compra sobrando: nao mexe',A.fixOrders([od('3333333333','2026-12-04T17:00:00Z')],[{cid:'2222222222',date:'2026-12-04',spend:8,pur:0},{cid:'3333333333',date:'2026-12-04',spend:0,pur:0}])==0);
}
 { const od=(camp,paid)=>({st:'paid',offer:'main',camp,paid,amount:18}),ads2=[{cid:'2222222222',date:'2026-12-04',spend:8,pur:1,name:'Cv 37'}],o1=[od('120256128561370054','2026-12-04T17:00:00Z'),od('','2026-12-03T17:00:00Z')];
 T('43d UTM com id que nem esta nos dados vai para a campanha com compra',A.fixOrders(o1,ads2)==1&&o1[0].camp=='2222222222');
 const o2=[od('Cv 37|9','2026-12-04T17:00:00Z')];T('43e UTM por nome de campanha que gastou: nao muda',A.fixOrders(o2,ads2)==0);
 const o3=[od('','2026-12-04T17:00:00Z')];T('43f venda sem UTM vai para a campanha com compra no Meta',A.fixOrders(o3,ads2)==1&&o3[0].camp=='2222222222') }
{ // ---- v63.104: um dobro por compra marcada no Meta ----
 const c0=cfg({ask:1000}),W3=world([{id:C1,db:15,t:{spend:20,clicks:20,ic:3,pur:1}}],sale(C1,1,1),TD,YD);
 let o3=await A.cycle(W3.io(),c0,null,NOW);const d1=W3.sets.length;
 W3.orders=[...W3.orders,ordAt(60,C1,24.9,NOW+10*6e4)];o3=await A.cycle(W3.io(),c0,o3.mem,NOW+40*6e4);
 T('44 uma compra no Meta: dobra uma vez so (mesmo com venda nova na Cakto)',d1==1&&W3.sets.length==1);
 W3.camps[0].t.pur=2;o3=await A.cycle(W3.io(),c0,o3.mem,NOW+80*6e4);
 T('44b segunda compra no Meta: dobra de novo',W3.sets.length==2);
}

// ================= v63.159: diminuir pelas ultimas 2 horas + nunca gravar por cima do que ele mudou =================
{
 const old10=Array.from({length:10},(_,i)=>ord(700+i,C1,24.9,4.1+i*.3));                       // 10 vendas de manha (ha mais de 4 h): R$ 249
 const big=(o,x)=>raw([Object.assign({id:C1,db:600,t:Object.assign({spend:300,clicks:200,ic:20,pur:10},x||{})})],o);
 const ph=(h,sp,pf,fb)=>{const m=A.mem0();m.snap[C1]=[{t:NOW-h*H,d:TD,sp,pf,fb:fb==null?10:fb}];return m};
 let d=dec(big(old10),cfg({ask:2000}),ph(2,250,-1));let a=d.actions.find(x=>x.type=='down');
 T('70 R$600, 2 horas gastando R$50 sem nenhuma venda: reduz 30% (420)',!!a&&a.to==420&&d.actions.length==1&&/sem nenhuma venda/.test(a.why)&&/30%/.test(a.why));
 d=dec(big([...old10,ord(720,C1,24.9,1.5)],{pur:11}),cfg({ask:2000}),ph(2,250,-1));a=d.actions.find(x=>x.type=='down');
 T('70b com 1 venda na janela (ha mais de 1 hora) e prejuizo: reduzida leve de 15% (510)',!!a&&a.to==510&&/reduzida leve/.test(a.why));
 d=dec(big([...old10,ord(720,C1,24.9,1.8),ord(721,C1,24.9,1.2)],{pur:12}),cfg({ask:2000}),ph(2,250,-1));
 T('70c vendeu e ficou quase no zero a zero: deixa como esta',!d.actions.some(x=>x.type=='down'));
 d=dec(big([...old10,ord(720,C1,24.9,.5)],{pur:11}),cfg({ask:2000}),ph(2,250,-1));
 T('70d entrou venda na ultima hora: nao reduz',!d.actions.some(x=>x.type=='down'));
 d=dec(big(old10,{pur:11}),cfg({ask:2000}),ph(2,250,-1));
 T('70e o Facebook marcou venda na janela que a Cakto nao ligou: nao reduz (lucro pode estar contado a menos)',!d.actions.some(x=>x.type=='down'));
 d=dec(big(old10),cfg({ask:2000}),ph(1.33,250,-1));const d2=dec(big(old10),cfg({ask:2000}),ph(1.6,250,-1));
 T('70f precisa de pelo menos 1h30 para julgar (1h20 nao, 1h36 sim)',!d.actions.some(x=>x.type=='down')&&d2.actions.some(x=>x.type=='down'&&x.to==420));
 let m=A.mem0();m.snap[C1]=[{t:NOW-3.5*H,d:TD,sp:255,pf:-6,fb:10},{t:NOW-1.6*H,d:TD,sp:280,pf:-31,fb:10}];
 d=dec(raw([{id:C1,db:240,t:{spend:300,clicks:200,ic:20,pur:10}}],old10),cfg({ask:2000}),m);a=d.actions.find(x=>x.type=='down');
 T('70g gastou pouco em 2 h (R$20): olha mais para tras, ate 4 h (R$45 sem venda: 240 -> 170)',!!a&&a.to==170);
 m=A.mem0();m.snap[C1]=[{t:NOW-4.5*H,d:TD,sp:200,pf:49,fb:10}];d=dec(big(old10),cfg({ask:2000}),m);
 T('70h foto de mais de 4 horas nao serve',!d.actions.some(x=>x.type=='down'));
 m=ph(3,250,-1);m.downAt[C1]=NOW-2.5*H;d=dec(big(old10),cfg({ask:2000}),m);const m2=ph(2.2,250,-1);m2.downAt[C1]=NOW-2.5*H;
 T('70i so conta o prejuizo de DEPOIS do ultimo corte',!d.actions.some(x=>x.type=='down')&&dec(big(old10),cfg({ask:2000}),m2).actions.some(x=>x.type=='down'));
 m=ph(3.8,250,-1);m.man[C1]={at:NOW-3.5*H,k:'budget',from:700,to:600};d=dec(big(old10),cfg({ask:2000}),m);
 T('70j depois que voce mexe, so conta o prejuizo de depois da sua mudanca',!d.actions.some(x=>x.type=='down'));
 m=ph(2,250,-1);m.man[C1]={at:NOW-1*H,k:'budget',from:700,to:600};d=dec(big(old10),cfg({ask:2000}),m);
 T('70k voce mexeu ha menos de 3 horas: nao reduz',!d.actions.some(x=>x.type=='down'));
 d=dec(big(old10,{spend:262}),cfg({ask:2000}),ph(2,250,-1));
 T('70l prejuizo pequeno (R$12 em 2 h): nao reduz',!d.actions.some(x=>x.type=='down'));
 // revisor: com os numeros novos o corte tem que ser o mesmo
 const Bk=A.build(big(old10),cfg({ask:2000}),NOW),mk=ph(2,250,-1);
 T('70m revisor confirma o corte',A.review({type:'down',cid:C1,from:600,to:420},Bk,cfg({ask:2000}),mk,NOW).ok);
 T('70n revisor nega se o orcamento mudou (mesmo pouco) ou se o corte seria outro',!A.review({type:'down',cid:C1,from:580,to:405},Bk,cfg({ask:2000}),mk,NOW).ok&&!A.review({type:'down',cid:C1,from:600,to:510},Bk,cfg({ask:2000}),mk,NOW).ok);
 const Bs=A.build(raw([{id:C1,db:520,t:{spend:300,clicks:200,ic:20,pur:11}}],[...old10,ord(720,C1,24.9,.2)]),cfg({ask:2000}),NOW);
 T('70o revisor do aumento: orcamento 600 que virou 520 (13% a menos) agora e negado (antes passava)',!A.review({type:'scale',cid:C1,from:600,to:690,baseT:NOW-H},Bs,cfg({ask:2000}),A.mem0(),NOW).ok);
}
{
 // ---- o caso real de 28/12: ele baixa o orcamento no meio da checagem e o Apex gravava o aumento por cima ----
 const D27='2026-11-27',at=(h,m,d)=>Date.parse((d||TD)+'T'+String(h).padStart(2,'0')+':'+String(m||0).padStart(2,'0')+':00-03:00'),no={sleep:async()=>{}};
 const start=async(db,x)=>{const W=world([Object.assign({id:C1,db,t:{spend:5,clicks:9,ic:1}},x||{})],[],TD,YD);const o=await A.cycle(W.io(no),cfg({ask:1000}),A.mem0(),at(9));return{W,m:o.mem}};
 const go=async(q,t,x,c)=>{q.W.sets=[];q.W.msgs=[];const o=await A.cycle(q.W.io(Object.assign({},no,x||{})),cfg(Object.assign({ask:1000},c||{})),q.m,t);q.m=o.mem;q.r=o.res;return q};
 let q=await start(15);q.W.orders=[ordAt(1,C1,24.9,at(9,10))];q.W.camps[0].t={spend:8,clicks:12,ic:2,pur:1};await go(q,at(9,30));
 T('71 preparo: vendeu e o Apex dobrou 15 -> 30',q.W.sets.length==1&&q.W.sets[0][1].daily==30&&q.W.camps[0].db==30);
 q.W.orders.push(ordAt(2,C1,24.9,at(9,40)));q.W.camps[0].t={spend:12,clicks:20,ic:3,pur:2};
 await go(q,at(10),{check:async()=>({st:'ACTIVE',db:20})});   // ele baixou para 20 enquanto o Apex lia: a leitura ainda mostra 30
 T('71b ele baixou no meio da checagem: o Apex NAO grava o aumento por cima',q.W.sets.length==0&&q.W.camps[0].db==30&&q.W.msgs.some(t=>/Cancelei/.test(t)&&/enquanto eu decidia/.test(t))&&q.m.hist.some(h=>h.status=='denied'&&/mudou de/.test(h.why)));
 q.W.camps[0].db=20;await go(q,at(10,5));
 T('71c na checagem seguinte entende que foi ele, anota e nao sobe sem venda nova',q.W.sets.length==0&&q.m.man[C1]&&q.m.man[C1].k=='budget'&&q.m.man[C1].to==20);
 await go(q,at(10,10));await go(q,at(10,15));T('71d continua sem subir enquanto nao vender',q.W.sets.length==0&&q.W.camps[0].db==20);
 q.W.orders.push(ordAt(3,C1,24.9,at(10,20)));q.W.camps[0].t={spend:14,clicks:24,ic:4,pur:3};await go(q,at(10,30));
 T('71e vendeu de novo: sobe a partir do valor que ELE pos (20 -> 40), nao do antigo',q.W.sets.length==1&&q.W.sets[0][1].daily==40);
 // sem conseguir conferir o valor na hora: nao grava
 q=await start(15);q.W.orders=[ordAt(1,C1,24.9,at(9,10))];q.W.camps[0].t={spend:8,clicks:12,ic:2,pur:1};await go(q,at(9,30),{check:async()=>{throw new Error('fora do ar')}});
 T('72 sem conseguir conferir o orcamento na hora: nao grava nada',q.W.sets.length==0&&q.W.msgs.some(t=>/não consegui conferir/i.test(t)));
 await go(q,at(9,35));T('72b na checagem seguinte, conferindo, faz o aumento',q.W.sets.length==1&&q.W.sets[0][1].daily==30);
 // "voltar" depois de aumento sem venda: so se o orcamento ainda e o que o Apex pos (essa conferencia so roda numa checagem em que ha outra acao: outra campanha vende)
 const C2='4444444444',two=async()=>{const W=world([{id:C1,db:15,t:{spend:5,clicks:9,ic:1}},{id:C2,db:15,t:{spend:3,clicks:5,ic:1}}],[],TD,YD);const q={W,m:(await A.cycle(W.io(no),cfg({ask:1000}),A.mem0(),at(9))).mem};
  q.W.orders=[ordAt(1,C1,24.9,at(9,10))];q.W.camps[0].t={spend:8,clicks:12,ic:2,pur:1};await go(q,at(9,30));
  q.W.camps[0].t={spend:40,clicks:50,ic:4,pur:1};q.W.orders.push(Object.assign(ordAt(2,C2,24.9,at(10,20)),{camp:'Cv 2|'+C2}));q.W.camps[1].t={spend:6,clicks:9,ic:2,pur:1};return q};
 q=await two();await go(q,at(10,30));
 T('73 aumentou, gastou e nao vendeu: volta para 15 (como ja era) e conta como um corte',q.W.sets.some(s=>s[0]==C1&&s[1].daily==15)&&q.m.downAt[C1]>0&&q.W.sets.some(s=>s[0]==C2&&s[1].daily==30));
 q=await two();const realCk=q.W.io().check;await go(q,at(10,30),{check:async id=>id==C1?{st:'ACTIVE',db:25}:realCk(id)});
 T('73b mas se o orcamento ja nao e o que o Apex pos (alguem mexeu agora): nao grava por cima',!q.W.sets.some(s=>s[0]==C1)&&q.W.sets.some(s=>s[0]==C2));
 // fotos: com o PC ligado (checa de 5 em 5 min) tem que guardar horas, nao so as ultimas 24 checagens
 q=await start(15);for(let i=1;i<=66;i++)await go(q,at(9)+i*5*6e4);const sn=q.m.snap[C1]||[];
 T('74 fotos: uma a cada ~10 min, no maximo 30, cobrindo mais de 4 horas (antes eram so 2 h)',sn.length<=30&&sn.length>=25&&sn[sn.length-1].t-sn[0].t>=4*H&&sn.every((x,i)=>!i||x.t-sn[i-1].t>=9.5*6e4)&&sn.every(x=>typeof x.fb=='number'),sn.length);
 // ciclo inteiro: 600 gastando sem vender por 2 horas
 q=await start(600,{t:{spend:5,clicks:9,ic:3,pur:0}});q.W.orders=Array.from({length:8},(_,i)=>ordAt(1+i,C1,24.9,at(7)+i*7*6e4));
 q.m=(await A.cycle(q.W.io(no),cfg({ask:1000}),A.mem0(),at(9))).mem;q.W.sets=[];
 for(let i=1;i<=25;i++){q.W.camps[0].t={spend:5+i*2.4,clicks:9+i*3,ic:3,pur:0};await go(q,at(9)+i*5*6e4);if(q.W.sets.length)break}
 T('75 ciclo: 600 gastando sem vender, perto de 1h30 a 2h depois o Apex reduz 30% (420) e avisa',q.W.sets.length==1&&q.W.sets[0][1].daily==420&&q.W.msgs.some(t=>/Diminuí/.test(t)&&/sem nenhuma venda/.test(t)),JSON.stringify(q.W.sets)+' '+q.W.msgs.join('|').slice(0,160));
 const tcut=q.m.downAt[C1];let nx=0;for(let i=1;i<=20;i++){q.W.camps[0].t.spend+=2.4;await go(q,tcut+i*5*6e4);nx+=q.W.sets.length}
 T('75b depois do corte espera: nao corta de novo antes de 2 horas',nx==0&&q.W.camps[0].db==420);
 q.W.orders.push(ordAt(9,C1,24.9,tcut+101*6e4));q.W.camps[0].t.pur=1;await go(q,tcut+105*6e4);
 T('75c vendeu de novo: volta a subir aos poucos (420 -> 485)',q.W.sets.length==1&&q.W.sets[0][1].daily==485,JSON.stringify(q.W.sets));
}
console.log('RESULT ok='+ok+' bad='+bad);
})().catch(e=>{console.log('ERR '+(e&&e.stack||e))});
