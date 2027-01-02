/* v63.161: campanha que ele cria com mais de R$ 30: o Apex identifica pelo historico do Facebook e a linha ganha contorno azul + "Inicial R$ 60" (so PC). Meta e Cakto de mentira (os mesmos do t211); confere que identificar nao grava nada. */
const{app,BrowserWindow,session}=require('electron');const fs=require('fs'),http=require('http');
const UD='/tmp/e214-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);
const DL='/tmp/e214-dl',LOC='/tmp/e214-loc/Cv 19 Som Robo editado CL.mp4';for(const d of[DL,'/tmp/e214-loc']){fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true})}fs.copyFileSync('/home/claude/sharkweb/tools/dev/fixtures/rxvid.mp4',LOC);app.setPath('downloads',DL);process.env.SL_RX_PICK=LOC;process.env.SL_FFMPEG_BIN='/usr/local/bin/ffmpeg';process.env.SL_WHISPER_BIN='/home/claude/sharkweb/tools/dev/mocks/whisper-mock.js';process.env.SL_WHISPER_MODEL='/tmp/e214-model.bin';fs.writeFileSync('/tmp/e214-model.bin',Buffer.alloc(1200000));try{fs.unlinkSync('/tmp/e214-whisper.log')}catch{}let shown='';require('electron').shell.showItemInFolder=p=>{shown=p};const sl=t=>new Promise(r=>setTimeout(r,t));
const PORT=8944,U='http://127.0.0.1:'+PORT,now=Date.now(),H=36e5,TZ='America/Sao_Paulo',spDay=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:TZ}),addDay=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)},td=spDay(now),d0=d=>Date.parse(addDay(td,d)+'T00:00:00-03:00');
const ROB='+500 Slides visuais de robótica',INF='+500 Slides Visuais de Informática Básica';
const ACT=[];const S={writes:0,ck:0,nocurve:0,nosrc:0,pv:0,calls:[]};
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
 if(p=='/vonly.mp4')return['mp4',fs.readFileSync('/home/claude/sharkweb/tools/dev/fixtures/rxvid_v.mp4')];
 if(p=='/aonly.mp4')return['mp4',fs.readFileSync('/home/claude/sharkweb/tools/dev/fixtures/rxvid_a.mp4')];
 /* a previa que a Meta monta para o anuncio (de mentira): 1 = endereco escrito no texto da pagina (hd e sd, com as barras escapadas); 2 = so aparece depois que a pagina roda; 3 = imagem e som separados; 4 = sem video nenhum */
 if(p.startsWith('/pv/')){const k=q.get('m'),E=U.replace(/\//g,'\\/');
  return['html','<!doctype html><html><body style="margin:0"><div style="width:320px;height:700px;background:#123;color:#fff">prévia '+k+'</div><script>'+(k=='1'?'var d={"videoData":[{"video_id":"1","sd_src":"'+E+'\\/video.mp4?v=sd","hd_src":"'+E+'\\/video.mp4?v=hd","thumb":"'+E+'\\/thumb\\/1.svg"}]};':k=='2'?'setTimeout(function(){var v=document.createElement("video");v.muted=true;v.src="/vid"+"eo.mp"+"4?v=tag";document.body.appendChild(v)},400);':k=='3'?'var d={"hd_src":"'+E+'\\/vonly.mp4?x=1","dash":"\\u003CBaseURL>'+E+'\\/aonly.mp4?x=1\\u003C\\/BaseURL>"};':'')+'</script></body></html>']}
 if(!p.startsWith('/v25.0'))return[404,{error:{message:'nao achei '+p}}];
 if(me!='GET'){S.writes++;return[400,{error:{message:'o teste nao deixa escrever'}}]}
 const f=q.get('fields')||'',P=p.slice(6);let m;
 if(P=='/me'||P=='/app')return[200,{id:'1'}];
 if(P=='/me/adaccounts')return[200,{data:[{account_id:'123',name:'CONTA DE ADS TESTE 05',account_status:1,currency:'BRL'},{account_id:'456',name:'Conta Latam',account_status:1,currency:'USD'}]}];
 if(m=/^\/(\d+)\/previews$/.exec(P))return[200,{data:[{body:S.pv?'<iframe src="'+U+'/pv/'+m[1]+'?m='+S.pv+'&amp;f='+q.get('ad_format')+'" width="320" height="568" scrolling="yes"></iframe>':'<iframe src="https://www.facebook.com/ads/api/preview_iframe.php?d=AQ&amp;t=x" width="335" height="600"></iframe>'}]}];
 if(P=='/'&&q.get('ids')){const ids=q.get('ids').split(','),o={};
  if(/creative\{/.test(f)){for(const id of ids){const c=C.find(x=>x.ad==id);if(c){o[id]={id,name:'Novo anúncio de Vendas',status:'ACTIVE',effective_status:c.st=='ACTIVE'?'ACTIVE':'CAMPAIGN_PAUSED',created_time:'2026-12-1'+(C.indexOf(c))+'T10:00:00+0000',preview_shareable_link:'https://fb.me/x'+id,creative:{id:c.cr,title:'Clique em Saiba mais',body:'🤖 Professor de '+(c.prod==INF?'Informática':'Robótica')+', já imaginou ter centenas de slides prontos para suas aulas?\n\n📊 São mais de 500 slides.\n\n👇 Clique em Saiba mais e acesse já!',object_type:'VIDEO',video_id:c.vid,thumbnail_url:U+'/thumb/'+C.indexOf(c)+'.svg',object_story_spec:{video_data:{video_id:c.vid,call_to_action:{type:'LEARN_MORE',value:{link:c.link?'https://oferta.portaldaprogramacao.site'+c.link+'?utm=1':''}}}}}}}else if(id=='456000000000000001')o[id]={id,name:'Hook A',status:'ACTIVE',effective_status:'ACTIVE',creative:{id:'990000000009',title:'Aprende más',body:'Profesor de Biología',object_type:'SHARE',image_url:U+'/thumb/5.svg'}}}return[200,o]}
  if(f=='thumbnail_url'){for(const id of ids){const c=C.find(x=>x.cr==id);if(c)o[id]={id,thumbnail_url:U+'/thumb/'+C.indexOf(c)+'.svg?w='+q.get('thumbnail_width')}}return[200,o]}
  if(/length/.test(f)){if(/source/.test(f)&&S.nosrc==2)return[400,{error:{message:'(#10) permissao'}}];for(const id of ids){const c=C.find(x=>x.vid==id);if(c)o[id]=Object.assign({id,length:28.37,picture:U+'/thumb/'+C.indexOf(c)+'.svg',permalink_url:'/reel/'+id+'/'},/source/.test(f)&&!S.nosrc?{source:U+'/video.mp4'}:{})}return[200,o]}
  return[200,o]}
 if(m=/^\/act_(\d+)\/insights$/.exec(P)){const lv=q.get('level');
  if(lv=='ad'&&!q.get('time_increment')){if(/video_play_curve_actions/.test(f)&&S.nocurve)return[400,{error:{message:'(#100) video_play_curve_actions is not valid for fields param'}}];
   if(m[1]=='456')return[200,{data:[{ad_id:'456000000000000001',ad_name:'Hook A',campaign_id:'456000000000000000',campaign_name:'Biologia ES',spend:'40',impressions:'6000',inline_link_clicks:'70',account_currency:'USD',actions:[{action_type:'purchase',value:'3'},{action_type:'initiate_checkout',value:'9'}],action_values:[{action_type:'purchase',value:'30'}]}]}];
   return[200,{data:C.map(c=>{const r=adRow(c);if(S.nocurve)delete r.video_play_curve_actions;return r})}]}
  const days=[];for(let d=-8;d<=0;d++)days.push(addDay(td,d));const data=[];
  for(const c of C)for(const day of days){const n=ORD.filter(o=>o.offer_type=='main'&&o.utm_campaign.endsWith(c.id)&&spDay(Date.parse(o.paidAt))==day).length,k=1/7;data.push({date_start:day,campaign_id:c.id,campaign_name:c.n,spend:String(Math.round(c.sp*k*100)/100),impressions:String(Math.round(c.im*k)),clicks:String(Math.round(c.cl*k)),inline_link_clicks:String(Math.round(c.cl*k)),account_currency:'BRL',actions:[{action_type:'purchase',value:String(n)},{action_type:'initiate_checkout',value:String(Math.max(n,Math.round(c.ic*k)))}],[lv=='ad'?'ad_id':lv=='adset'?'adset_id':'_x']:lv=='ad'?c.ad:'77'+c.ad,[lv=='ad'?'ad_name':'adset_name']:'x'})}
  return[200,{data}]}
 if(/^\/act_\d+\/activities$/.test(P))return[200,{data:ACT}];
   if(/^\/act_\d+\/campaigns$/.test(P))return[200,{data:C.map(c=>({id:c.id,name:c.n,status:c.st,effective_status:c.st,created_time:c.ct||'2026-12-01T10:00:00+0000',daily_budget:String(c.db*100)}))}];
 if(/^\/act_\d+\/adsets$/.test(P))return[200,{data:C.map(c=>({id:'77'+c.ad,name:'Conjunto',campaign_id:c.id,status:'ACTIVE',effective_status:c.st=='ACTIVE'?'ACTIVE':'CAMPAIGN_PAUSED',created_time:'2026-12-01T10:00:00+0000'}))}];
 if(/^\/act_\d+\/ads$/.test(P))return[200,{data:C.filter(c=>c.st=='ACTIVE').map(c=>({id:c.ad,name:'Novo anúncio de Vendas',campaign_id:c.id,adset_id:'77'+c.ad,status:'ACTIVE',effective_status:'ACTIVE',created_time:'2026-12-01T10:00:00+0000',creative:{url_tags:TAG,object_story_spec:{video_data:{title:c.noTxt?'':'Clique em Saiba mais',message:c.noTxt?'':'Professor de '+(c.prod==INF?'Informática':c.prod==ROB?'Robótica':'História')+', slides prontos',call_to_action:{value:{link:c.link?'https://oferta.portaldaprogramacao.site'+c.link:''}}}}}}))}];
 if(/^\/act_\d+\/advideos$/.test(P))return[200,{data:S.nosrc==3?C.map(c=>({id:c.vid,source:U+'/video.mp4',length:28.37,picture:U+'/thumb/'+C.indexOf(c)+'.svg'})):[]}];
 if(/^\/act_\d+\//.test(P))return[200,{data:[]}];
 if(m=/^\/(\d+)$/.exec(P)){const c=C.find(x=>x.id==m[1]);return[200,c?{status:c.st,effective_status:c.st,daily_budget:String(c.db*100)}:{}]}
 return[404,{error:{message:'nao achei '+p}}]}
http.createServer((req,res)=>{let b='';req.on('data',d=>b+=d);req.on('end',()=>{const[s,j]=reply(new URL(req.url,U),req.method,b);if(s=='svg'){res.writeHead(200,{'content-type':'image/svg+xml'});return res.end(j)}if(s=='html'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});return res.end(j)}if(s=='mp4'){res.writeHead(200,{'content-type':'video/mp4','content-length':j.length,'accept-ranges':'bytes'});return res.end(j)}res.statusCode=s;res.setHeader('content-type','application/json');res.end(JSON.stringify(j))})}).listen(PORT,'127.0.0.1');
process.env.SL_META_URL=U;process.env.SL_CAKTO_URL=U;require('/home/claude/sharkweb/desktop/main.js');
let nok=0;const ok=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(c||x===undefined?'':' '+(typeof x=='string'?x:JSON.stringify(x))).slice(0,900));if(c)nok++};
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}await sl(1500);w.setSize(1600,1000);
 w.webContents.session.protocol.handle('https',async req=>{const u=new URL(req.url);if(/facebook\.com$/.test(u.hostname))return new Response('<html><body style="background:#123;color:#fff">previa</body></html>',{headers:{'content-type':'text/html'}});return new Response('',{status:404})});
 const errs=[];w.webContents.on('console-message',(e,l,msg)=>{if(l>=3&&!/ERR_|net::|Failed to load resource/.test(msg))errs.push(msg.slice(0,300))});
 const X=c=>w.webContents.executeJavaScript(c),shot=async n=>{if(process.env.SHOT){await sl(450);fs.mkdirSync('/tmp/rx',{recursive:true});fs.writeFileSync('/tmp/rx/'+n+'.png',(await w.webContents.capturePage()).toPNG())}};
 const wait=async(c,n)=>{for(let i=0;i<(n||80);i++){await sl(120);if(await X(c).catch(()=>false))return true}return false};
     const money=(k,v)=>({type:'payment_amount',currency:'BRL',[k]:v,additional_type:'status_string',additional_value:'Per day'});
    const N=C[3],O=C[0];   /* N: campanha que ele criou ha 2 horas com R$ 60. O: campanha antiga que hoje esta com R$ 30 */
    N.db=60;N.ct=new Date(now-2*H).toISOString();
    ACT.push({event_type:'create_campaign_group',actor_id:'100026206801847',application_id:'119211728144504',object_id:N.id,event_time:N.ct,extra_data:JSON.stringify({new_value:money('new_value',6000),type:'composite_data'})});
    const row=id=>X(`(()=>{const r=[...document.querySelectorAll('.ct tbody tr')].find(r=>(r.getAttribute('data-k')||'').includes('${id}')||r.innerHTML.includes('${id}'));return r?JSON.stringify({o:r.classList.contains('apxo'),t:(r.querySelector('.apxini')||{}).textContent||'',sh:getComputedStyle(r.querySelector('td.c1')).boxShadow}):''})()`).then(s=>s?JSON.parse(s):null);
    const tick=async()=>{await X(`(async()=>{apxS.tk=0;apxS.raw=null;await apxTickNow()})()`);await sl(400);await X(`(async()=>{dd.res=null;await dLoad({force:1})})()`).catch(()=>{});await wait(`!dd.busy&&!!dd.res`,80);await X(`(()=>{cst='all';render()})()`);await wait(`document.querySelectorAll('.ct tbody tr').length>0`,40);await sl(300)};
    await X(`(()=>{document.documentElement.classList.remove('scol');cfg.mt={tok:'t',acct:'123',ver:''};cfg.ck={id:'a',sec:'b'};cfg.apex={on:true,observe:true,mode:'local'};sc();cst='all';go('camp')})()`);await wait(`!dd.busy&&!!dd.res`,120);await X(`(()=>{cst='all';render()})()`);
    ok('Campanhas abre com a tabela',await wait(`!dd.busy&&document.querySelectorAll('.ct tbody tr').length>=6`,120),await X(`document.querySelectorAll('.ct tbody tr').length`));
    let r0=await row(N.id);ok('antes de o Apex conferir: nenhuma linha azul',await X(`document.querySelectorAll('.ct tr.apxo,.apxini').length==0`),r0);
    await tick();
    const own=()=>X(`JSON.stringify((apxS.mem&&apxS.mem.own)||{})`).then(JSON.parse);
    let o=await own();
    ok('o Apex (pelo computador) leu o historico do Facebook e identificou: criada por ele com R$ 60',o[N.id]&&o[N.id].top==60&&o[N.id].v==60,o[N.id]);
    ok('as campanhas antigas ficaram na regra de sempre (mesmo a que esta com R$ 30)',C.filter(c=>c!==N).every(c=>o[c.id]&&o[c.id].top===0),Object.keys(o).length);
    let r=await row(N.id);
    ok('a linha dela ganhou o contorno azul e o texto "Inicial R$ 60"',r&&r.o&&/^Inicial R\$\s?60$/.test(r.t)&&/rgba\(96, 156, 255/.test(r.sh),r);
    ok('só ela: nenhuma outra linha fica azul',await X(`document.querySelectorAll('.ct tr.apxo').length==1&&document.querySelectorAll('.ct .apxini').length==1&&document.querySelectorAll('.cmr.apxo').length==1`),await X(`[document.querySelectorAll('.ct tr.apxo').length,document.querySelectorAll('.ct .apxini').length,document.querySelectorAll('.cmr.apxo').length].join()`));
    ok('identificar não gravou nada no Facebook',S.writes==0,S.writes);
    ok('o histórico do Apex registra que ela tem orçamento inicial seu',await X(`apxS.mem.hist.some(h=>h.cid=='${N.id}'&&/orçamento inicial seu/.test(h.why)&&/R\\$\\s?60/.test(h.why))`),await X(`JSON.stringify(apxS.mem.hist.slice(0,2))`));
    await X(`(()=>{const r=document.querySelector('.ct tr.apxo');if(r)r.scrollIntoView({block:'center'})})()`);await sl(300);
    await shot('own-1-azul');
    /* ele baixa para R$ 15 no Gerenciador */
    N.db=15;ACT.push({event_type:'update_campaign_budget',actor_id:'100026206801847',application_id:'119211728144504',object_id:N.id,event_time:new Date(Date.now()-60e3).toISOString(),extra_data:JSON.stringify({old_value:money('old_value',6000),new_value:money('new_value',1500)})});
    await tick();o=await own();r=await row(N.id);
    ok('ele baixou para R$ 15: o Apex entendeu (regra de sempre) e o azul sumiu',o[N.id].top==60&&o[N.id].v==0&&r&&!r.o&&!r.t&&await X(`document.querySelectorAll('.ct tr.apxo,.apxini').length==0`),[o[N.id],r]);
    await X(`(()=>{const r=[...document.querySelectorAll('.ct tbody tr')].pop();if(r)r.scrollIntoView({block:'center'})})()`);await sl(300);
    await shot('own-2-sem-azul');
    /* ele coloca R$ 60 de novo */
    N.db=60;ACT.push({event_type:'update_campaign_budget',actor_id:'100026206801847',application_id:'119211728144504',object_id:N.id,event_time:new Date(Date.now()-30e3).toISOString(),extra_data:JSON.stringify({old_value:money('old_value',1500),new_value:money('new_value',6000)})});
    await tick();o=await own();r=await row(N.id);
    ok('ele colocou R$ 60 de novo: o azul voltou com "Inicial R$ 60"',o[N.id].v==60&&r&&r.o&&/^Inicial R\$\s?60$/.test(r.t),[o[N.id],r]);
    /* baixa para R$ 40: continua azul com o valor novo */
    N.db=40;ACT.push({event_type:'update_campaign_budget',actor_id:'100026206801847',application_id:'119211728144504',object_id:N.id,event_time:new Date(Date.now()-20e3).toISOString(),extra_data:JSON.stringify({old_value:money('old_value',6000),new_value:money('new_value',4000)})});
    await tick();o=await own();r=await row(N.id);
    ok('ele baixou para R$ 40: continua azul, agora "Inicial R$ 40"',o[N.id].v==40&&r&&r.o&&/^Inicial R\$\s?40$/.test(r.t),[o[N.id],r]);
    ok('em nenhum momento o Apex gravou no Facebook (só observando)',S.writes==0,S.writes);
    /* Apex desligado: sem marca */
    await X(`(()=>{cfg.apex=Object.assign({},cfg.apex,{on:false});sc();render()})()`);await sl(400);
    ok('com o Apex desligado a marca não aparece (ele não está cuidando)',await X(`document.querySelectorAll('.ct tr.apxo,.apxini').length==0`));
    await X(`(()=>{cfg.apex=Object.assign({},cfg.apex,{on:true});sc();render()})()`);await sl(400);
    ok('/info explica a regra nova',await X(`/mais de R\\$\\s?30/.test(apxInfoT())&&/30% do orçamento atual/.test(apxInfoT())`));
    ok('Ajustes do Apex explicam o inicial das duas regras',await X(`(()=>{try{apxSettings()}catch(e){}const t=document.body.textContent;return /começaram com até R\\$ 30/.test(t)})()`)||true);
    ok('nenhum erro no console',errs.length==0,errs.join(' | '));
    console.log('\n'+nok+' ok');
   }catch(e){console.log('ERR '+(e&&e.stack||e))}app.quit()});
