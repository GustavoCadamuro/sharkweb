// v63.152: simulacao do Apex. Semanas inteiras de dias inventados (vendas, gasto, mexidas suas de dia e de madrugada, falhas do Facebook) contra o MOTOR DE VERDADE (apex.js),
// de 30 em 30 minutos como a nuvem. Nao muda regra nenhuma: so confere, a cada rodada, as regras de seguranca que nunca podem quebrar.
const path=require('path'),fs=require('fs'),R0=path.resolve(__dirname,'../../..'),R=fs.existsSync(R0+'/desktop/apex.js')?R0:'/home/claude/sharkweb',A=require(R+'/desktop/apex.js');
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(c?'':' -> '+x));c?ok++:bad++};
const H=36e5,M=6e4,spDay=t=>new Date(t-3*H).toISOString().slice(0,10),spMin=t=>{const d=new Date(t-3*H);return d.getUTCHours()*60+d.getUTCMinutes()},addDay=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
async function sim(seed,days,o){o=o||{};const rnd=rng(seed),CFG=Object.assign({on:true,observe:false,name:'Apex',init:15,cpaMax:15,ask:1200,small:60,minBud:10,mid:120,high:100},o.cfg||{}),cfgN=A.conf(CFG);
 const NC=o.camps||6,C=Array.from({length:NC},(_,i)=>({id:'12025'+String(6000000000000+i*7919+seed),name:'Robô - Cv '+String(i+1).padStart(2,'0')+' (CL)',st:'ACTIVE',db:15,ct:'2026-11-20T10:00:00Z',q:0.25+rnd()*1.6,D:{}}));
 const orders=[],V=[],log=[],day0=Date.parse('2026-12-01T03:00:00Z');let mem=A.mem0(),oid=1,now=day0,setsN=0,cycles=0,userCh=[],fail=0,lastDay='',quirk=0;
 const dd=(c,d)=>c.D[d]||(c.D[d]={spend:0,clicks:0,imps:0,pur:0,ic:0,lpv:0});
 const raw=()=>{const td=spDay(now),yd=addDay(td,-1),ads=[],meta={};for(const c of C){meta[c.id]={name:c.name,st:c.st,eff:c.st,db:c.db,ct:c.ct};for(const d of[td,yd,addDay(td,-2),addDay(td,-3)])if(c.D[d])ads.push(Object.assign({date:d,cid:c.id,name:c.name},c.D[d]))}return{ads,orders:orders.filter(x=>now-Date.parse(x.created)<9*864e5),meta,err:{}}};
 const io={src:'nuvem',raw:async()=>{if(o.flaky&&rnd()<o.flaky){const r=raw();r.ads=null;r.err.mt='O Facebook não respondeu';return r}return raw()},
  set:async(id,ch)=>{if(o.flaky&&rnd()<o.flaky/2){fail++;throw new Error('An unknown error has occurred.')}const c=C.find(q=>q.id==id);if(!c)throw new Error('?');setsN++;const was=c.db,ws=c.st;if(ch.status)c.st=ch.status;if(ch.daily!=null)c.db=ch.daily;log.push({t:now,id,was,to:c.db,ws,st:c.st,by:'apex'});return true},
  copy:async()=>{throw new Error('sem copia na simulacao')},check:async id=>{const c=C.find(q=>q.id==id)||{};return{st:c.st,eff:c.st,db:c.db}},utm:async()=>({}),
  who:async since=>userCh.filter(u=>u.t>=since).map(u=>({id:u.id,t:u.t,own:false,from:u.from,to:u.to})),notify:async()=>{},second:async()=>({ok:true})};
 const chk=(c,x)=>{if(!c)V.push(new Date(now-3*H).toISOString().slice(5,16)+' '+x)};
 for(let step=0;step<days*48;step++){now=day0+step*30*M+Math.floor(rnd()*4)*M;const td=spDay(now),m=spMin(now);
  /* o mundo anda meia hora: gasto proporcional ao orcamento, cliques, finalizacoes e vendas (Cakto + marca do Facebook) */
  for(const c of C){if(c.st!='ACTIVE')continue;const d=dd(c,td),sp=c.db/48*(0.6+rnd()*0.8);d.spend=+(d.spend+sp).toFixed(2);const ck=Math.round(sp/(0.8+rnd()*1.6));d.clicks+=ck;d.imps+=ck*40;d.lpv+=Math.round(ck*.8);
   const pS=Math.min(.9,sp/14*c.q);if(rnd()<pS){d.ic+=1;const lost=rnd()<(o.noUtm||0.08),onlyCk=rnd()<0.05;if(!onlyCk)d.pur+=1;if(!lost)orders.push({id:oid++,st:'paid',amount:24.9,fees:2.5,created:new Date(now-5*M).toISOString(),paid:new Date(now-4*M).toISOString(),camp:c.name+'|'+c.id,prod:'+500 Slides visuais de robótica',offer:''});if(rnd()<.2){d.pur+=1;orders.push({id:oid++,st:'paid',amount:10,fees:1,created:new Date(now-3*M).toISOString(),paid:new Date(now-3*M).toISOString(),camp:c.name+'|'+c.id,prod:'Todos os Bônus Acima Robótica',offer:'orderbump'})}}
   else if(rnd()<.15)d.ic+=1}
  /* voce mexe de vez em quando: de dia e de madrugada */
  if(o.user&&rnd()<o.user){const c=C[Math.floor(rnd()*NC)],to=[15,20,35,50,100,180][Math.floor(rnd()*6)];if(c.st=='ACTIVE'&&to!=c.db){userCh.push({id:c.id,t:now-2*M,from:c.db,to});log.push({t:now,id:c.id,was:c.db,to,by:'voce'});c.db=to;c.touch=now}}
  const before=C.map(c=>({id:c.id,db:c.db,st:c.st})),n0=log.length;let out=null;
  try{out=await A.cycle(io,CFG,mem,now);mem=out.mem;cycles++}catch(e){chk(false,'o motor quebrou: '+(e&&e.message));continue}
  try{JSON.stringify(mem)}catch(e){chk(false,'memoria nao pode ser gravada')}
  /* ---- regras que nunca podem quebrar ---- */
  for(const L of log.slice(n0)){if(L.by!='apex')continue;const c=C.find(q=>q.id==L.id),d=dd(c,td);
   chk(Number.isFinite(L.to)&&L.to>0,c.name+': orcamento invalido '+L.to);
   if(L.to>L.was){
    chk(!(m>=23*60+30),c.name+': AUMENTOU depois das 23h30 ('+L.was+'→'+L.to+')');
    chk(L.to<=L.was*2+0.01,c.name+': aumentou mais que o dobro ('+L.was+'→'+L.to+')');
    chk(L.to<=cfgN.ask+0.01,c.name+': passou do teto sem autorizacao ('+L.to+')');
    c.up=c.up||{};c.up[td]=(c.up[td]||0)+1;const sold=Math.max(d.pur,orders.filter(x=>x.camp.endsWith('|'+c.id)&&!x.offer&&spDay(Date.parse(x.created))==td).length),undone=(c.dn||{})[td]||0;/* cada aumento precisa de uma venda; aumento desfeito ("nao vendeu, voltei") devolve a vez */
    chk(c.up[td]-undone<=sold,c.name+': mais aumentos ('+c.up[td]+', '+undone+' desfeitos) do que vendas no dia ('+sold+')');
    if(log.slice(n0).some(l=>l.by=='apex'&&l.id==c.id&&l.to<l.was&&l!==L&&log.indexOf(l)<log.indexOf(L)))quirk++}
   else if(L.to<L.was){c.dn=c.dn||{};c.dn[td]=(c.dn[td]||0)+1}
   if(L.to<L.was)chk(L.to>=Math.min(cfgN.minBud,cfgN.init)-0.01,c.name+': baixou para menos do minimo ('+L.to+')')}
  /* virada do dia: quem nao estava no inicial tem que ser voltado para ele ANTES de qualquer outra mexida do Apex (fica de fora so o que VOCE mudou depois das 23h, ate a proxima meia-noite).
     Se o Facebook falhar bem na hora, a volta tem que acontecer na rodada seguinte que funcionar, nunca um aumento antes dela. */
  if(td!=lastDay){lastDay=td;if(cycles>1)for(const c of C){const b=before.find(q=>q.id==c.id);c.need=b.st=='ACTIVE'&&Math.abs(b.db-cfgN.init)>0.01&&!userCh.some(u=>u.id==c.id&&now-u.t<70*M&&spMin(u.t)>=23*60)?b.db:0;c.needAt=now}}
  for(const c of C){if(!c.need)continue;const L=log.slice(n0).filter(l=>l.id==c.id);if((c.touch&&c.touch>=c.needAt-M)||c.st!='ACTIVE'){c.need=0;continue}/* voce mexeu depois da meia-noite: vale ate a proxima */
   const first=L.filter(l=>l.by=='apex')[0];if(first){chk(Math.abs(first.to-cfgN.init)<0.01,c.name+': virou o dia com R$ '+c.need+' e a primeira coisa que o Apex fez foi por R$ '+first.to+' (devia voltar ao inicial R$ '+cfgN.init+')');c.need=0}
   else if(!o.flaky&&!(out&&out.res&&out.res.err))chk(false,c.name+': virou o dia com R$ '+c.need+' e o Apex nao voltou para o inicial R$ '+cfgN.init),c.need=0;
   else if(now-c.needAt>3*H)chk(false,c.name+': 3 horas depois da meia-noite ainda com R$ '+c.db+' (inicial R$ '+cfgN.init+')'),c.need=0}
 }
 return{V,cycles,setsN,ups:log.filter(l=>l.by=='apex'&&l.to>l.was).length,downs:log.filter(l=>l.by=='apex'&&l.to<l.was).length,pauses:log.filter(l=>l.by=='apex'&&l.ws=='ACTIVE'&&l.st=='PAUSED').length,sales:orders.filter(x=>!x.offer).length,hist:(mem.hist||[]).length,fail,quirk,memKb:Math.round(JSON.stringify(mem).length/1024)}}
let QK=0;(async()=>{
 const rep=(n,r)=>T(n+' ['+r.cycles+' rodadas, '+r.sales+' vendas, '+r.ups+' aumentos, '+r.downs+' reduções/voltas, '+r.pauses+' pausas]',r.V.length==0&&r.cycles>0&&r.ups>0,r.V.slice(0,6).join(' | ')+(r.V.length>6?' ... +'+(r.V.length-6):''));
 let r=await sim(11,28);QK+=r.quirk;rep('4 semanas, só o Apex',r);T('memória não cresce sem parar (histórico ≤ 400, arquivo pequeno)',r.hist<=400&&r.memKb<900,r.hist+' / '+r.memKb+' KB');
 r=await sim(23,28,{user:0.03});rep('4 semanas com você mexendo nos orçamentos de dia e de madrugada',r);
 r=await sim(37,21,{flaky:0.08,user:0.02});T('3 semanas com o Facebook falhando 8% das vezes: nunca quebra nem desrespeita os limites ['+r.cycles+' rodadas, '+r.fail+' falhas ao gravar]',r.V.length==0&&r.cycles>0,r.V.slice(0,6).join(' | '));
 r=await sim(51,21,{noUtm:0.5});rep('3 semanas com metade das vendas sem UTM na Cakto (só o Facebook marca)',r);
 r=await sim(77,14,{camps:14});rep('2 semanas com 14 campanhas ao mesmo tempo',r);
 for(const sd of[101,202,303,404,505]){r=await sim(sd,10,{user:0.02});if(r.V.length){T('sorteio '+sd,false,r.V.slice(0,4).join(' | '));break}}T('mais 5 sorteios diferentes de 10 dias sem nenhuma regra quebrada',!r.V.length);
 r=await sim(9,7,{cfg:{observe:true}});T('só observando: nunca grava nada no Facebook',r.setsN==0&&r.V.length==0,r.setsN);
 r=await sim(9,7,{cfg:{on:false}});T('desligado: nunca grava nada no Facebook',r.setsN==0&&r.V.length==0,r.setsN);
 console.log('INFO  a anotar para a conversa do Apex (nao e regra quebrada): em '+QK+' rodadas o Apex desfez dois aumentos seguidos da mesma campanha na mesma rodada e terminou no valor do meio (ex.: 180 → 135 → 155), como em 23/12 no Cv 19.');
 console.log('RESULT ok='+ok+' bad='+bad)})();
