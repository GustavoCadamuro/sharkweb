/* v63.154: Raio-x dos Criativos (aba nova), Cérebro do Apex e aviso da Guarda dentro de Configurações. Meta e Cakto de mentira; confere que NADA e escrito. */
const{app,BrowserWindow,session}=require('electron');const fs=require('fs'),http=require('http');
const UD='/tmp/e211-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
const PORT=8941,U='http://127.0.0.1:'+PORT,now=Date.now(),H=36e5,TZ='America/Sao_Paulo',spDay=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:TZ}),addDay=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)},td=spDay(now),d0=d=>Date.parse(addDay(td,d)+'T00:00:00-03:00');
const ROB='+500 Slides visuais de robótica',INF='+500 Slides Visuais de Informática Básica';
const S={writes:0,ck:0,nocurve:0,nosrc:0,calls:[]};
/* campanhas: uma por criativo, anuncio com o nome padrao */
const C=[
 {id:'120256903991670054',n:'Robô - Cv 19 (CL)',st:'ACTIVE',db:30,link:'/robotica/',sp:329,im:18097,cl:183,ic:44,pur:27,v3:6100,cv:[100,58,44,38,34,31,29,22,20,19,18,17,16,15,14,10,7,5],sales:22,prod:ROB,hrs:[6,7,7,8]},
 {id:'120256807970030054',n:'Robô - Cv 01 (CL)',st:'ACTIVE',db:15,link:'/robotica/',sp:272,im:11609,cl:170,ic:35,pur:25,v3:3900,cv:[100,55,40,34,30,27,25,23,21,20,19,18,17,16,15,11,8,6],sales:24,prod:ROB,hrs:[6,7,8]},
 {id:'120256870698490054',n:'Robô - Cv 10 (CL)',st:'ACTIVE',db:15,link:'/robotica/',sp:250,im:10040,cl:146,ic:28,pur:18,v3:3000,cv:[100,52,38,30,26,23,21,19,18,17,16,15,14,13,12,9,6,4],sales:12,prod:ROB,hrs:[7,8,9]},
 {id:'120256870698500054',n:'Robô - Cv 25 (CL)',st:'ACTIVE',db:15,link:'/robotica/',sp:31,im:5200,cl:34,ic:7,pur:0,v3:720,cv:[100,31,20,14,11,9,8,7,6,6,5,5,4,4,4,3,2,1],sales:0,prod:ROB},
 {id:'120256832480520054',n:'Info - Cv 7 (CL)',st:'ACTIVE',db:15,link:'/informatica/',sp:120,im:7400,cl:96,ic:22,pur:11,v3:2300,cv:[100,54,41,31,27,24,22,20,19,18,17,16,15,14,13,10,7,5],sales:9,prod:INF,hrs:[14,15]},
 {id:'120256832480530054',n:'Cv 40 info (CL)',st:'ACTIVE',db:15,link:'',noTxt:1,sp:28,im:4100,cl:40,ic:3,pur:0,v3:1250,cv:[100,56,42,30,25,22,20,18,17,16,15,14,13,12,11,8,6,4],sales:0,prod:INF},
 {id:'120256832480540054',n:'Teste novo 3',st:'ACTIVE',db:15,link:'/outra/',sp:26,im:4800,cl:11,ic:1,pur:0,v3:1700,cv:[100,60,46,35,31,28,26,24,22,21,20,19,18,17,16,12,9,6],sales:0,prod:''},
 {id:'120256870698510054',n:'Robô - Cv 13 (CL) — Cópia',st:'PAUSED',db:15,link:'/robotica/',sp:335,im:10573,cl:181,ic:38,pur:30,v3:3300,cv:[100,53,40,31,27,24,22,20,19,18,17,16,15,14,13,10,7,5],sales:20,prod:ROB,hrs:[6,7]}
];
C.forEach((c,i)=>{c.ad=c.id.slice(0,-2)+'9'+i;c.cr='99000000000'+i;c.vid='88000000000'+i;c.plays=Math.round(c.im*.95)});
const TAG='utm_source=FB&utm_medium={{adset.name}}|{{adset.id}}&utm_campaign={{campaign.name}}|{{campaign.id}}&utm_content={{ad.name}}|{{ad.id}}';
/* pedidos da Cakto: vendas espalhadas nos ultimos 6 dias, nos horarios de cada campanha; com bump junto */
const ORD=[];let oid=0;
for(const c of C){for(let k=0;k<c.sales;k++){const d=-(k%6),h=(c.hrs||[10])[k%(c.hrs||[10]).length],t=Math.min(now-6e5,d0(d)+h*H+k*6e4);const o={id:++oid,status:'paid',amount:24.9,fees:1.2,createdAt:new Date(t).toISOString(),paidAt:new Date(t).toISOString(),utm_campaign:c.n+'|'+c.id,utm_content:'Novo anúncio de Vendas|'+c.ad,offer_type:'main',product:{name:c.prod}};ORD.push(o);if(k%3==0)ORD.push(Object.assign({},o,{id:++oid,amount:12.9,offer_type:'orderbump',product:{name:'Todos os Bônus Acima'}}))}}
const one=v=>[{action_type:'video_view',value:String(v)}];
function adRow(c){const p=c.plays,q=(f)=>one(Math.round(p*f/100));const r={ad_id:c.ad,ad_name:'Novo anúncio de Vendas',adset_id:'77'+c.ad,campaign_id:c.id,campaign_name:c.n,spend:String(c.sp),impressions:String(c.im),reach:String(Math.round(c.im*.7)),frequency:'1.43',inline_link_clicks:String(c.cl),account_currency:'BRL',actions:[{action_type:'purchase',value:String(c.pur)},{action_type:'initiate_checkout',value:String(c.ic)},{action_type:'landing_page_view',value:String(Math.round(c.cl*.2))},{action_type:'video_view',value:String(c.v3)}],action_values:[{action_type:'purchase',value:String(c.pur*24.9)}],video_play_actions:one(p),video_p25_watched_actions:q(c.cv[7]),video_p50_watched_actions:q(c.cv[14]),video_p75_watched_actions:q(c.cv[16]),video_p95_watched_actions:q(c.cv[17]),video_p100_watched_actions:q(c.cv[17]*.8),video_thruplay_watched_actions:q(c.cv[15]),video_avg_time_watched_actions:one(4)};r.video_play_curve_actions=[{action_type:'video_view',value:c.cv.concat([0,0,0,0])}];return r}
function reply(u,me,body){const p=u.pathname,q=u.searchParams;S.calls.push(me+' '+p+(q.get('level')?'?level='+q.get('level'):''));
 if(p=='/public_api/token/')return[200,{access_token:'T',expires_in:3600}];
 if(p.startsWith('/public_api/')){if(me!='GET')S.ck++;return p=='/public_api/orders/'?[200,{results:ORD,next:null}]:[404,{}]}
 if(p.startsWith('/thumb/')){const i=+p.replace(/\D/g,'')%6,cols=[['#1e3a8a','#0ea5e9'],['#7c2d12','#f59e0b'],['#14532d','#22c55e'],['#581c87','#c084fc'],['#7f1d1d','#fb7185'],['#0f172a','#64748b']][i];return['svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cols[0]}"/><stop offset="1" stop-color="${cols[1]}"/></linearGradient></defs><rect width="360" height="640" fill="url(#g)"/><rect x="40" y="170" width="280" height="170" rx="14" fill="#fff" opacity=".92"/><rect x="62" y="196" width="150" height="16" rx="6" fill="${cols[0]}"/><rect x="62" y="228" width="236" height="10" rx="5" fill="#94a3b8"/><rect x="62" y="250" width="200" height="10" rx="5" fill="#94a3b8"/><circle cx="270" cy="300" r="22" fill="${cols[1]}"/><rect x="60" y="430" width="240" height="30" rx="8" fill="#fff" opacity=".9"/><rect x="90" y="476" width="180" height="24" rx="8" fill="#fde047"/></svg>`]}
 if(p=='/video.mp4')return['mp4',fs.readFileSync('/home/claude/sharkweb/tools/dev/fixtures/rxvid.mp4')];
 if(!p.startsWith('/v25.0'))return[404,{error:{message:'nao achei '+p}}];
 if(me!='GET'){S.writes++;return[400,{error:{message:'o teste nao deixa escrever'}}]}
 const f=q.get('fields')||'',P=p.slice(6);let m;
 if(P=='/me'||P=='/app')return[200,{id:'1'}];
 if(P=='/me/adaccounts')return[200,{data:[{account_id:'123',name:'CONTA DE ADS TESTE 05',account_status:1,currency:'BRL'},{account_id:'456',name:'Conta Latam',account_status:1,currency:'USD'}]}];
 if(m=/^\/(\d+)\/previews$/.exec(P))return[200,{data:[{body:'<iframe src="https://www.facebook.com/ads/api/preview_iframe.php?d=AQ&amp;t=x" width="335" height="600"></iframe>'}]}];
 if(P=='/'&&q.get('ids')){const ids=q.get('ids').split(','),o={};
  if(/creative\{/.test(f)){for(const id of ids){const c=C.find(x=>x.ad==id);if(c){o[id]={id,name:'Novo anúncio de Vendas',status:'ACTIVE',effective_status:c.st=='ACTIVE'?'ACTIVE':'CAMPAIGN_PAUSED',created_time:'2026-12-1'+(C.indexOf(c))+'T10:00:00+0000',preview_shareable_link:'https://fb.me/x'+id,creative:{id:c.cr,title:'Clique em Saiba mais',body:'🤖 Professor de '+(c.prod==INF?'Informática':'Robótica')+', já imaginou ter centenas de slides prontos para suas aulas?\n\n📊 São mais de 500 slides.\n\n👇 Clique em Saiba mais e acesse já!',object_type:'VIDEO',video_id:c.vid,thumbnail_url:U+'/thumb/'+C.indexOf(c)+'.svg',object_story_spec:{video_data:{video_id:c.vid,call_to_action:{type:'LEARN_MORE',value:{link:c.link?'https://oferta.portaldaprogramacao.site'+c.link+'?utm=1':''}}}}}}}else if(id=='456000000000000001')o[id]={id,name:'Hook A',status:'ACTIVE',effective_status:'ACTIVE',creative:{id:'990000000009',title:'Aprende más',body:'Profesor de Biología',object_type:'SHARE',image_url:U+'/thumb/5.svg'}}}return[200,o]}
  if(f=='thumbnail_url'){for(const id of ids){const c=C.find(x=>x.cr==id);if(c)o[id]={id,thumbnail_url:U+'/thumb/'+C.indexOf(c)+'.svg?w='+q.get('thumbnail_width')}}return[200,o]}
  if(/length/.test(f)){if(/source/.test(f)&&S.nosrc==2)return[400,{error:{message:'(#10) permissao'}}];for(const id of ids){const c=C.find(x=>x.vid==id);if(c)o[id]=Object.assign({id,length:28.37,picture:U+'/thumb/'+C.indexOf(c)+'.svg',permalink_url:'/reel/'+id+'/'},/source/.test(f)&&!S.nosrc?{source:'https://video.local/video.mp4'}:{})}return[200,o]}
  return[200,o]}
 if(m=/^\/act_(\d+)\/insights$/.exec(P)){const lv=q.get('level');
  if(lv=='ad'&&!q.get('time_increment')){if(/video_play_curve_actions/.test(f)&&S.nocurve)return[400,{error:{message:'(#100) video_play_curve_actions is not valid for fields param'}}];
   if(m[1]=='456')return[200,{data:[{ad_id:'456000000000000001',ad_name:'Hook A',campaign_id:'456000000000000000',campaign_name:'Biologia ES',spend:'40',impressions:'6000',inline_link_clicks:'70',account_currency:'USD',actions:[{action_type:'purchase',value:'3'},{action_type:'initiate_checkout',value:'9'}],action_values:[{action_type:'purchase',value:'30'}]}]}];
   return[200,{data:C.map(c=>{const r=adRow(c);if(S.nocurve)delete r.video_play_curve_actions;return r})}]}
  const days=[];for(let d=-8;d<=0;d++)days.push(addDay(td,d));const data=[];
  for(const c of C)for(const day of days){const n=ORD.filter(o=>o.offer_type=='main'&&o.utm_campaign.endsWith(c.id)&&spDay(Date.parse(o.paidAt))==day).length,k=1/7;data.push({date_start:day,campaign_id:c.id,campaign_name:c.n,spend:String(Math.round(c.sp*k*100)/100),impressions:String(Math.round(c.im*k)),clicks:String(Math.round(c.cl*k)),inline_link_clicks:String(Math.round(c.cl*k)),account_currency:'BRL',actions:[{action_type:'purchase',value:String(n)},{action_type:'initiate_checkout',value:String(Math.max(n,Math.round(c.ic*k)))}],[lv=='ad'?'ad_id':lv=='adset'?'adset_id':'_x']:lv=='ad'?c.ad:'77'+c.ad,[lv=='ad'?'ad_name':'adset_name']:'x'})}
  return[200,{data}]}
 if(/^\/act_\d+\/campaigns$/.test(P))return[200,{data:C.map(c=>({id:c.id,name:c.n,status:c.st,effective_status:c.st,created_time:'2026-12-01T10:00:00+0000',daily_budget:String(c.db*100)}))}];
 if(/^\/act_\d+\/adsets$/.test(P))return[200,{data:C.map(c=>({id:'77'+c.ad,name:'Conjunto',campaign_id:c.id,status:'ACTIVE',effective_status:c.st=='ACTIVE'?'ACTIVE':'CAMPAIGN_PAUSED',created_time:'2026-12-01T10:00:00+0000'}))}];
 if(/^\/act_\d+\/ads$/.test(P))return[200,{data:C.filter(c=>c.st=='ACTIVE').map(c=>({id:c.ad,name:'Novo anúncio de Vendas',campaign_id:c.id,adset_id:'77'+c.ad,status:'ACTIVE',effective_status:'ACTIVE',created_time:'2026-12-01T10:00:00+0000',creative:{url_tags:TAG,object_story_spec:{video_data:{title:c.noTxt?'':'Clique em Saiba mais',message:c.noTxt?'':'Professor de '+(c.prod==INF?'Informática':c.prod==ROB?'Robótica':'História')+', slides prontos',call_to_action:{value:{link:c.link?'https://oferta.portaldaprogramacao.site'+c.link:''}}}}}}))}];
 if(/^\/act_\d+\//.test(P))return[200,{data:[]}];
 if(m=/^\/(\d+)$/.exec(P)){const c=C.find(x=>x.id==m[1]);return[200,c?{status:c.st,effective_status:c.st,daily_budget:String(c.db*100)}:{}]}
 return[404,{error:{message:'nao achei '+p}}]}
http.createServer((req,res)=>{let b='';req.on('data',d=>b+=d);req.on('end',()=>{const[s,j]=reply(new URL(req.url,U),req.method,b);if(s=='svg'){res.writeHead(200,{'content-type':'image/svg+xml'});return res.end(j)}if(s=='mp4'){res.writeHead(200,{'content-type':'video/mp4','content-length':j.length,'accept-ranges':'bytes'});return res.end(j)}res.statusCode=s;res.setHeader('content-type','application/json');res.end(JSON.stringify(j))})}).listen(PORT,'127.0.0.1');
process.env.SL_META_URL=U;process.env.SL_CAKTO_URL=U;require('/home/claude/sharkweb/desktop/main.js');
let nok=0;const ok=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(c||x===undefined?'':' '+(typeof x=='string'?x:JSON.stringify(x))).slice(0,900));if(c)nok++};
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}await sl(1500);w.setSize(1600,1000);
 w.webContents.session.protocol.handle('https',async req=>{const u=new URL(req.url);if(u.hostname=='video.local')return new Response(fs.readFileSync('/home/claude/sharkweb/tools/dev/fixtures/rxvid.mp4'),{headers:{'content-type':'video/mp4'}});if(/facebook\.com$/.test(u.hostname))return new Response('<html><body style="background:#123;color:#fff">previa</body></html>',{headers:{'content-type':'text/html'}});return new Response('',{status:404})});
 const errs=[];w.webContents.on('console-message',(e,l,msg)=>{if(l>=3&&!/ERR_|net::|Failed to load resource/.test(msg))errs.push(msg.slice(0,300))});
 const X=c=>w.webContents.executeJavaScript(c),shot=async n=>{if(process.env.SHOT){await sl(450);fs.mkdirSync('/tmp/rx',{recursive:true});fs.writeFileSync('/tmp/rx/'+n+'.png',(await w.webContents.capturePage()).toPNG())}};
 const wait=async(c,n)=>{for(let i=0;i<(n||80);i++){await sl(120);if(await X(c).catch(()=>false))return true}return false};
 /* ---------- 1. menu e tela vazia ---------- */
 await X(`(()=>{document.documentElement.classList.remove('scol');try{localStorage.removeItem('scol')}catch{};window.__cp=[];navigator.clipboard.writeText=async x=>{__cp.push(x)};delete cfg.mt;delete cfg.ck;cfg.apex={};go('rx')})()`);await sl(300);
 ok('menu: Raio-x logo depois de Campanhas e antes de Páginas',await X(`(()=>{const n=[...document.querySelectorAll('#side .nav')].map(e=>e.dataset.v);return n.indexOf('rx')==n.indexOf('camp')+1&&n.indexOf('list')==n.indexOf('rx')+1})()`));
 ok('sem o Facebook conectado explica o que fazer',await X(`/Conecte o Facebook/.test(document.querySelector('.rx').textContent)`));
 /* ---------- 2. carrega os criativos ---------- */
 await X(`(()=>{cfg.mt={tok:'t',acct:'123',ver:''};cfg.ck={id:'a',sec:'b'};go('dash');go('rx')})()`);
 ok('carregou',await wait(`RXS.rows&&!RXS.busy&&document.querySelectorAll('.rxc').length>0`,120),await X(`JSON.stringify([RXS.err,RXS.busy,(RXS.rows||[]).length])`));
 const cards=()=>X(`JSON.stringify([...document.querySelectorAll('.rxc')].map(e=>({n:e.querySelector('h3').textContent,v:e.querySelector('.rxv').textContent,pd:(e.querySelector('.rxpd')||{}).textContent||'',st:[...e.querySelectorAll('.rxst b')].map(b=>b.textContent),nm:e.querySelector('.rxnm').textContent,ap:!!e.querySelector('svg.ap'),weak:(e.querySelector('.rxst .weak small')||{}).textContent||'',dg:(e.querySelector('.rxdg')||{}).textContent||''})))`).then(JSON.parse);
 let L=await cards();
 ok('só os que estão rodando (7) e o nome do criativo é o da campanha',L.length==7&&L[0].n=='Robô - Cv 19 (CL)'&&await X(`document.querySelector('.rxseg .on').textContent=='Rodando7'`),L.map(x=>x.n));
 ok('vendas vêm da Cakto (produto principal), não do pixel',/22\s*vendas/.test(L[0].nm)&&!/27/.test(L[0].nm)&&await X(`/Vendas/.test(document.querySelector('.rxk').textContent)&&RXS.ck===true`),L[0].nm);
 ok('vencedor, não vende e poucos dados',L.find(x=>x.n=='Robô - Cv 01 (CL)').v=='Vencedor'&&L.find(x=>x.n=='Robô - Cv 25 (CL)').v=='Não vende'&&L.every(x=>x.v),L.map(x=>x.n+':'+x.v));
 ok('gancho fraco marcado em vermelho com a explicação',(()=>{const c=L.find(x=>x.n=='Robô - Cv 25 (CL)');return c.weak=='Gancho'&&/Onde mais perde: gancho/.test(c.dg)})(),L.find(x=>x.n=='Robô - Cv 25 (CL)'));
 ok('para o dedo mas não clica',(()=>{const c=L.find(x=>x.n=='Teste novo 3');return c.weak=='Cliques'&&/clica/.test(c.dg)})(),L.find(x=>x.n=='Teste novo 3'));
 ok('curva exata (linha cheia) e marcas 3 s / 10 s / fim',L.every(x=>!x.ap)&&await X(`/3 s\\s*38%/.test(document.querySelector('.rxc .rxrt').textContent)&&/fim/.test(document.querySelector('.rxc .rxrt').textContent)`),await X(`document.querySelector('.rxc .rxrt').textContent`));
 ok('miniatura do criativo carregou (tamanho maior pedido à Meta)',await wait(`(()=>{const i=document.querySelector('.rxc .rxth img');return i&&i.complete&&i.naturalWidth>0&&/w=360/.test(i.src)})()`,30));
 ok('produto de cada criativo (venda, página aprendida e nome)',L.find(x=>x.n=='Robô - Cv 19 (CL)').pd=='Robótica'&&L.find(x=>x.n=='Info - Cv 7 (CL)').pd=='Informática',L.map(x=>x.n+':'+x.pd));
 ok('padrões da conta no topo',await X(`document.querySelectorAll('.rxi>div').length>=2&&/Melhor gancho/.test(document.querySelector('.rxi').textContent)`),await X(`(document.querySelector('.rxi')||{}).textContent`));
 ok('nada passa da largura',await X(`[...document.querySelectorAll('.rx .pad,.rxc,.rxb,.rxk,.rxt,.rxh')].every(e=>e.scrollWidth<=e.clientWidth+1)&&document.querySelector('#main').scrollWidth<=document.querySelector('#main').clientWidth+1`));
 await shot('rx1');
 /* ---------- 3. copiar para o Claude ---------- */
 await X(`document.querySelector('.rxc .rxac .rxbt').click()`);await sl(200);let cp=await X(`__cp[0]||''`);
 ok('Copiar pro Claude: campanha, retenção, vendas e o pedido',/Raio-x do criativo "Robô - Cv 19 \(CL\)" · últimos 7 dias/.test(cp)&&/RETENÇÃO DO VÍDEO \(28,4 s\)/.test(cp)&&/3 s: 38/.test(cp)&&/22 vendas do produto principal \(Cakto\)/.test(cp)&&/Produto: \+500 Slides visuais de robótica/.test(cp)&&/me diga o que melhorar/.test(cp),cp);
 ok('botão mostra Copiado',await X(`/Copiado/.test(document.querySelector('.rxc .rxac .rxbt').textContent)&&/colar/.test(document.querySelector('#toast').textContent)`));
 await X(`document.querySelector('#rxall').click()`);await sl(200);cp=await X(`__cp[1]||''`);ok('Copiar tudo: uma linha por criativo da lista',cp.split('\n').filter(l=>/^\d+\. "/.test(l)).length==7&&/quais criativos devo manter/.test(cp),cp.slice(0,300));
 /* ---------- 4. filtros e ordem ---------- */
 await X(`RXS.tab='all';rxPaint()`);ok('Todos mostra também o parado',(await cards()).length==8&&await X(`[...document.querySelectorAll('.rxc')].some(e=>/Parado/.test(e.textContent))`));
 await wait(`[...document.querySelectorAll('.rxc')].some(e=>/Cv 40 info/.test(e.textContent)&&/Informática/.test((e.querySelector('.rxpd')||{}).textContent||''))`,80);await X(`[...document.querySelectorAll('.rxcp')].find(b=>b.textContent=='Informática').click()`);L=await cards();ok('filtro por produto',L.length==2&&L.every(x=>x.pd=='Informática'),L.map(x=>x.n));
 await X(`RXS.prod='';RXS.tab='on';RXS.sort='cpa';rxPaint()`);L=await cards();ok('ordenar por venda mais barata',L[0].n=='Robô - Cv 01 (CL)',L.map(x=>x.n));
 await X(`RXS.sort='hook';rxPaint()`);L=await cards();ok('ordenar por melhor gancho',L[0].n=='Teste novo 3',L.map(x=>x.n+':'+x.st[0]));await X(`RXS.sort='spend';rxPaint()`);
 /* ---------- 5. detalhe e vídeo ---------- */
 await X(`document.querySelector('.rxc .rxac .rxbt:nth-child(2)').click()`);await sl(300);
 ok('detalhe: gráfico grande, quedas, caminho e diagnóstico',await X(`!!document.querySelector('#rxm #rxbig svg')&&/saem antes de 3 s/.test(document.querySelector('.rxdr').textContent)&&document.querySelectorAll('.rxfn>div').length==5&&/Clique em Saiba mais/.test(document.querySelector('.rxmt').textContent)&&/oferta\\.portaldaprogramacao\\.site\\/robotica\\/$/.test(document.querySelector('.rxmt a').textContent)`),await X(`document.querySelector('#rxm').innerText.slice(0,500)`));
 await X(`(()=>{const s=document.querySelector('#rxbig svg'),r=s.getBoundingClientRect(),k=r.width/720,x=r.left+(40+3/28.4*666)*k;s.dispatchEvent(new MouseEvent('mousemove',{clientX:x,clientY:r.top+50,bubbles:true}))})()`);await sl(100);
 ok('passar o mouse mostra quantos continuam naquele segundo',await X(`/Aos 3 s.*38 continuam/.test(document.querySelector('#rxrd').textContent)`),await X(`document.querySelector('#rxrd').textContent`));
 await shot('rx2');
 await X(`document.querySelector('#rxmv .rxpl').click()`);ok('vídeo toca dentro do Shark Lab quando a Meta libera o arquivo',await wait(`(()=>{const v=document.querySelector('#rxmv video');return v&&v.readyState>=2})()`,60),await X(`document.querySelector('#rxmv').innerHTML.slice(0,200)`));
 await X(`(()=>{const v=document.querySelector('#rxmv video');v.pause();Object.defineProperty(v,'currentTime',{get:()=>7,configurable:true});v.dispatchEvent(new Event('timeupdate'))})()`);await sl(200);ok('o gráfico acompanha o vídeo',await X(`/Aos 7 s.*22 continuam/.test(document.querySelector('#rxrd').textContent)&&document.querySelector('#rxbig .cr').style.display!='none'`),await X(`document.querySelector('#rxrd').textContent`));
 await X(`rxClose()`);S.nosrc=1;await X(`rxLoad(1)`);await wait(`!RXS.busy`,80);await X(`rxOpen(RXS.rows[0].id,1)`);
 ok('sem o arquivo do vídeo, mostra a prévia da própria Meta',await wait(`!!document.querySelector('#rxmv iframe')&&/preview_iframe\\.php\\?d=AQ&t=x/.test(document.querySelector('#rxmv iframe').src)`,60),await X(`document.querySelector('#rxmv').innerHTML.slice(0,200)`));
 await X(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`);await sl(80);ok('Esc fecha o detalhe',await X(`!document.querySelector('#rxm')`));
 /* ---------- 6. Meta sem a curva: cai para as marcas e avisa ---------- */
 S.nocurve=1;S.nosrc=2;await X(`rxLoad(1)`);await wait(`!RXS.busy&&RXS.curve===false`,80);L=await cards();
 ok('sem a curva usa as marcas (linha tracejada) e avisa, sem inventar',L.length==7&&L.every(x=>x.ap)&&await X(`/não liberou a curva/.test((document.querySelector('.rxw')||{}).textContent||'')&&/marcas da Meta/.test(document.querySelector('.rxc .cap').textContent)`),await X(`(document.querySelector('.rxw')||{}).textContent`));
 S.nocurve=0;S.nosrc=0;
 /* ---------- 7. várias contas ---------- */
 await X(`rxAccPick()`);ok('lista as contas do token',await wait(`document.querySelectorAll('#rxam .rxal label').length==2&&/Conta Latam/.test(document.querySelector('#rxam').textContent)&&document.querySelectorAll('#rxam input:checked').length==1`,40),await X(`(document.querySelector('#rxam')||{}).innerText`));
 await X(`(()=>{document.querySelectorAll('#rxam input').forEach(i=>i.checked=true);document.querySelector('#rxaok').click()})()`);await wait(`!RXS.busy&&RXS.rows&&RXS.rows.length==9`,80);
 ok('duas contas: junta os criativos, guarda a escolha e não muda a conta do Apex',await X(`RXS.rows.length==9&&cfg.rxAcc.join()=='123,456'&&cfg.mt.acct=='123'&&/2 contas/.test(document.querySelector('#rxacb').textContent)`),await X(`JSON.stringify([RXS.rows.length,cfg.rxAcc,RXS.err])`));
 ok('conta em dólar: valores em dólar, imagem sem retenção e sem vencedor inventado',await X(`(()=>{const e=[...document.querySelectorAll('.rxc')].find(e=>/Biologia ES/.test(e.textContent));return e&&/US\\$/.test(e.querySelector('.rxnm').textContent)&&/não é vídeo/.test(e.querySelector('.rxch').textContent)&&/Conta Latam/.test(e.textContent)})()`),await X(`([...document.querySelectorAll('.rxc')].find(e=>/Biologia ES/.test(e.textContent))||{}).innerText`));
 await X(`cfg.rxAcc=[];sc();rxLoad(1)`);await wait(`!RXS.busy&&RXS.rows.length==8`,80);
 /* ---------- 8. Cérebro do Apex ---------- */
 await X(`go('camp')`);await wait(`!!document.querySelector('#apx')&&!dd.busy`,80);
 ok('botão Cérebro na barra do Apex, com o Apex DESLIGADO',await X(`!!document.querySelector('#apx .apbr')&&!apxOn()`));
 await X(`apxBrain()`);ok('Cérebro abre com as campanhas',await wait(`document.querySelectorAll('#apxbr .abc').length>=7`,100),await X(`(document.querySelector('#apxbr')||{}).innerText`));
 const BR=()=>X(`JSON.stringify([...document.querySelectorAll('#apxbr .abc')].map(e=>({n:e.querySelector('h5').textContent,p:e.querySelector('.abp').textContent,c:e.querySelector('.abp').className.replace('abp ',''),w:e.querySelector('.abpd span').textContent,f:e.querySelector('.abf').textContent,h:e.querySelectorAll('.abhr .pk').length})))`).then(JSON.parse);
 let K=await BR(),kk=n=>K.find(x=>x.n==n);
 ok('quem vendeu: produto certo',kk('Robô - Cv 19 (CL)').c=='certa'&&/Robótica · certo/.test(kk('Robô - Cv 19 (CL)').p)&&/venda/.test(kk('Robô - Cv 19 (CL)').w),kk('Robô - Cv 19 (CL)'));
 ok('sem venda mas com a mesma página: certo, e diz a pista',kk('Robô - Cv 25 (CL)').c=='certa'&&/mesma página/.test(kk('Robô - Cv 25 (CL)').w),kk('Robô - Cv 25 (CL)'));
 ok('só o nome: provável',kk('Cv 40 info (CL)').c=='provavel'&&/Informática · provável/.test(kk('Cv 40 info (CL)').p),kk('Cv 40 info (CL)'));
 ok('sem pista: pergunta, com os produtos como opção',kk('Teste novo 3').c=='duvida'&&await X(`document.querySelectorAll('#apxbr .abq>div').length==1&&/De qual produto é "Teste novo 3"/.test(document.querySelector('#apxbr .abq').textContent)&&[...document.querySelectorAll('#apxbr .abo button')].map(b=>b.textContent).join('|')=='Robótica|Informática|Outro produto'`),await X(`(document.querySelector('#apxbr .abq')||{}).innerText`));
 ok('horário de pico da campanha (6h às 9h) no gráfico de horas',/Vende mais das 06h às 09h/.test(kk('Robô - Cv 19 (CL)').f)&&kk('Robô - Cv 19 (CL)').h==3,kk('Robô - Cv 19 (CL)'));
 ok('quanto já aguentou num dia',/Já aguentou R\$/.test(kk('Robô - Cv 19 (CL)').f),kk('Robô - Cv 19 (CL)').f);
 await shot('br1');
 ok('contador de dúvidas no botão Cérebro',await X(`/Cérebro1/.test(document.querySelector('#apx .apbr').textContent)`),await X(`document.querySelector('#apx .apbr').textContent`));
 await X(`[...document.querySelectorAll('#apxbr .abo button')].find(b=>b.textContent=='Informática').click()`);await wait(`!document.querySelector('#apxbr .abq')&&[...document.querySelectorAll('#apxbr .abc')].some(e=>/Teste novo 3/.test(e.textContent)&&/você me disse/.test(e.textContent))`,80);
 ok('responder: guarda em cfg.cprod, a pergunta some e vira certo',await X(`cfg.cprod['120256832480540054']=='${INF}'&&!document.querySelector('#apxbr .abq')&&!/Cérebro\\d/.test(document.querySelector('#apx .apbr').textContent)`),await X(`JSON.stringify(cfg.cprod)`));
 await X(`document.querySelector('#apxbr').remove();cst='all';dCalc();dRe()`);await sl(500);
 ok('etiqueta do produto na linha da campanha: certo, provável (com ?) e nada em campanha parada',await X(`(()=>{const t=(id,on)=>apxTag({id,on});return />Robótica</.test(t('120256870698500054',true))&&/class=apxpd/.test(t('120256870698500054',true))&&/>Informática \\?</.test(t('120256832480530054',true))&&/>Informática</.test(t('120256832480540054',true))&&t('120256870698500054',false)==''})()`),await X(`apxTag({id:'120256832480530054',on:true})+apxTag({id:'120256832480540054',on:true})`));
 await shot('camp1');
 const ctx=JSON.parse(await X(`apxContext().then(c=>JSON.stringify(c.aprendizado||null))`));
 ok('o chat recebe o aprendizado (produto, pico, quanto aguentou, dúvidas)',!!ctx&&ctx.campanhas.find(c=>c.nome=='Robô - Cv 19 (CL)').produto==ROB&&/06h às 09h/.test(ctx.campanhas.find(c=>c.nome=='Robô - Cv 19 (CL)').pico_de_vendas)&&ctx.produtos.length==2,ctx&&ctx.campanhas[0]);
 ok('o chat também recebe o Raio-x dos criativos (gancho, retenção, ponto fraco)',await X(`apxContext().then(c=>{const l=c.criativos&&c.criativos.lista,x=l&&l.find(q=>q.campanha=='Robô - Cv 25 (CL)');return !!x&&x.ponto_fraco=='Gancho'&&/%/.test(x.gancho)&&/%/.test(x.continuam_aos_3s)&&l.length==8})`),await X(`apxContext().then(c=>JSON.stringify((c.criativos||{}).lista||null).slice(0,400))`));
 ok('o chat pode anotar o produto que você disser (e só produto que existe)',await X(`(async()=>{const a=await apxAuto({op:'produto',cid:'120256832480530054',produto:'${INF}'}),b=await apxAuto({op:'produto',cid:'120256832480530054',produto:'Produto inventado'});return /Anotei/.test(a||'')&&b===null&&cfg.cprod['120256832480530054']=='${INF}'})()`));
 /* ---------- 9. Guarda: sai do menu, fica em Configurações ---------- */
 await X(`(()=>{GRD.probs=[{k:'x1',sev:'err',t:'Página fora do ar',d:'teste'}];GRD.at=Date.now();grdPaint()})()`);
 ok('aviso da Guarda não ocupa mais o menu: só um pontinho em Configurações',await X(`!document.querySelector('#grd').innerHTML&&!!document.querySelector('#side .nav[data-v=cfg] .ndot:not(.wn)')&&/1 problema/.test(document.querySelector('#side .nav[data-v=cfg]').title)`));
 await X(`go('cfg')`);await sl(500);ok('Configurações: "Avisos de segurança" é a última seção da lista da esquerda e mostra o problema',await X(`(()=>{const b=[...document.querySelectorAll('.cfn [data-s]')],l=b[b.length-1];return l.dataset.s=='grd'&&/Avisos de segurança/.test(l.textContent)&&/1 problema/.test(l.querySelector('em').textContent)})()`),await X(`[...document.querySelectorAll('.cfn [data-s]')].map(b=>b.textContent).join('|')`));
 await X(`document.querySelector('.cfn [data-s=grd]').click()`);await sl(200);ok('a Guarda inteira fica lá dentro, com o botão Abrir',await X(`(()=>{const sec=document.querySelector('.cfs[data-s=grd]'),h=sec&&[...sec.querySelectorAll('h4')].find(h=>h.textContent=='Guarda');return !!h&&!sec.hidden&&/1 problema/.test(sec.textContent)&&!!sec.querySelector('button')&&document.querySelectorAll('.cfs:not([hidden])').length==1&&![...document.querySelectorAll('.cfs[data-s=host] h4')].some(h=>h.textContent=='Guarda')})()`));
 await shot('cfg1');
 await X(`(()=>{GRD.probs=[];grdPaint()})()`);ok('sem problema o pontinho some e a seção diz Tudo certo',await X(`!document.querySelector('#side .nav .ndot')&&/Tudo certo/.test(document.querySelector('.cfn [data-s=grd] em').textContent)`),await X(`document.querySelector('.cfn [data-s=grd] em').textContent`));
 /* ---------- 10. nada foi escrito e nenhum erro ---------- */
 ok('SÓ LEITURA: nenhuma escrita na Meta nem na Cakto',S.writes==0&&S.ck==0,JSON.stringify([S.writes,S.ck]));
 ok('Apex continuou desligado e nenhum orçamento mudou',await X(`!apxOn()`)&&!S.calls.some(c=>/^POST \/v25/.test(c)));
 ok('nenhum erro no console',errs.length==0,errs.join(' | '));
 /* ---------- 11. celular: nada quebra e a aba nao aparece ---------- */
 const ses=session.fromPartition('m211'),m=new BrowserWindow({show:true,width:400,height:860,useContentSize:true,webPreferences:{session:ses}}),me=[];m.webContents.on('console-message',(e,l,msg)=>{if(l>=3&&!/ServiceWorker|ERR_|net::|Failed to load/.test(msg))me.push(msg.slice(0,300))});
 await m.loadFile('/home/claude/sharkweb/www/index.html');for(let i=0;i<80;i++){await sl(100);if(await m.webContents.executeJavaScript('!!(window.api&&window.api.mobile&&typeof go=="function")').catch(()=>false))break}await sl(600);
 ok('celular: abre sem erro, com os motores novos carregados e a aba Raio-x escondida',await m.webContents.executeJavaScript(`typeof APXL=='object'&&typeof RX=='object'&&typeof rxView=='function'&&(()=>{const n=document.querySelector('.nav[data-v=rx]');return !n||getComputedStyle(n).display=='none'})()`)&&me.length==0,me.join(' | '));
 console.log('\n'+nok+' ok');
}catch(e){console.log('ERR '+(e&&e.stack||e))}app.quit()});
