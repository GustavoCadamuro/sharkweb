// servidor de mentira: Facebook + Cakto + Telegram
const http=require('http');
const spDay=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
const S={gh:{files:{},secrets:{},disp:0},sets:[],tg:[],tgq:[],copies:0,camps:{},acts:null};
function init(){const now=Date.now(),td=spDay(now);
 S.camps={
  '1111111111':{name:'Cv 1 teste novo',status:'ACTIVE',db:3000,ct:new Date(now-2*36e5).toISOString(),rows:{[td]:{spend:16,clicks:20,ic:0,pur:0}}},
  '2222222222':{name:'Cv 2 vendendo',status:'ACTIVE',db:3000,ct:'2026-11-10T10:00:00Z',rows:{[td]:{spend:30,clicks:30,ic:6,pur:3}}},
  '3333333333':{name:'Cv 3 grande',status:'ACTIVE',db:15000,ct:'2026-11-10T10:00:00Z',rows:{[td]:{spend:40,clicks:20,ic:3,pur:3}}},
  '4444444444':{name:'Cv 4 sem utm',status:'ACTIVE',db:3000,ct:'2026-11-10T10:00:00Z',rows:{[td]:{spend:40,clicks:20,ic:1,pur:0}},nutm:1}};
 const mk=(id,cid,h)=>({id,status:'paid',amount:24.9,fees:1.2,createdAt:new Date(now-h*36e5).toISOString(),paidAt:new Date(now-h*36e5).toISOString(),utm_campaign:'Cv|'+cid,offer_type:'',product:{name:'ProvaFlash'}});
 S.orders=[mk(1,'2222222222',3),mk(2,'2222222222',2.5),mk(3,'2222222222',2),mk(4,'3333333333',3),mk(5,'3333333333',2.5),mk(6,'3333333333',2)];
}
init();
const srv=http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{const u=new URL(q.url,'http://x'),p=u.pathname;const J=(o,c)=>{r.writeHead(c||200,{'content-type':'application/json'});r.end(JSON.stringify(o))};
 if(p=='/_state')return J(S);if(p=='/_reset'){S.gh={files:{},secrets:{},disp:0};S.sets=[];S.tg=[];S.tgq=[];S.copies=0;init();return J({ok:1})}
 if(p=='/_tgq'){S.tgq.push(JSON.parse(b));return J({ok:1})}
 /* v63.161: o teste pode trocar as campanhas, os pedidos e o historico da conta (quem criou e quem mudou o orcamento) */
 if(p=='/_world'){const j=JSON.parse(b||'{}');if(j.camps)S.camps=j.camps;if(j.orders)S.orders=j.orders;if(j.acts!==undefined)S.acts=j.acts;if(j.clear){S.sets=[];S.tg=[]}return J({ok:1})}
 let m;

 if(m=/^\/repos\/([^/]+\/[^/]+)(\/.*)?$/.exec(p)){const rest=m[2]||'';
  if(!rest)return J({private:true,default_branch:'main',full_name:m[1],permissions:{push:true}});
  if(rest=='/actions/secrets/public-key')return J({key_id:'k1',key:Buffer.alloc(32,7).toString('base64')});
  let n;if(n=/^\/actions\/secrets\/(\w+)$/.exec(rest)){S.gh.secrets[n[1]]=JSON.parse(b||'{}').encrypted_value;return J({},201)}
  if(/^\/actions\/workflows\/[^/]+\/dispatches$/.test(rest)){S.gh.disp++;return J({},204)}
  if(n=/^\/contents\/(.+)$/.exec(rest)){const f=n[1];if(q.method=='PUT'){const j=JSON.parse(b);const old=S.gh.files[f];if(old&&old.sha!=j.sha)return J({message:'sha does not match'},409);S.gh.files[f]={sha:'s'+Math.random().toString(36).slice(2),content:j.content};return J({content:{sha:S.gh.files[f].sha}})}
   const x=S.gh.files[f];if(!x)return J({message:'Not Found'},404);return J({sha:x.sha,content:x.content})}
 }
 if(m=/^\/bot[^/]+\/(\w+)$/.exec(p)){const body=b?JSON.parse(b):{};if(m[1]=='getUpdates'){const res=S.tgq.splice(0);return J({ok:true,result:res})}S.tg.push({m:m[1],b:body});return J({ok:true,result:{}})}
 if(p=='/public_api/token/')return J({access_token:'tk',expires_in:3600});
 if(p=='/public_api/orders/')return J({results:S.orders,next:null});
 if(m=/^\/v25\.0\/act_\d+\/insights$/.exec(p)){const d=[];for(const id in S.camps){const c=S.camps[id];for(const day in c.rows){const x=c.rows[day];d.push({date_start:day,campaign_id:id,campaign_name:c.name,spend:String(x.spend),impressions:String(x.clicks*30),clicks:String(x.clicks),inline_link_clicks:String(x.clicks),actions:[{action_type:'purchase',value:String(x.pur)},{action_type:'initiate_checkout',value:String(x.ic)}],action_values:[],account_currency:'BRL'})}}return J({data:d})}
 if(m=/^\/v25\.0\/act_\d+\/ads$/.exec(p)){const TAG='utm_source=FB&utm_medium=cpc&utm_campaign={{campaign.id}}|{{campaign.name}}&utm_content={{ad.name}}';return J({data:Object.keys(S.camps).map(id=>({id:'a'+id,name:'ad '+id,campaign_id:id,creative:S.camps[id].nutm?{}:{url_tags:TAG}}))})}
 if(m=/^\/v25\.0\/act_\d+\/campaigns$/.exec(p)){return J({data:Object.keys(S.camps).map(id=>({id,name:S.camps[id].name,status:S.camps[id].status,effective_status:S.camps[id].status,created_time:S.camps[id].ct,daily_budget:String(S.camps[id].db)}))})}
 if(S.acts&&(p=='/v25.0/me'||p=='/v25.0/app'))return J({id:p=='/v25.0/me'?'61596562425317':'777000'});
 if(S.acts&&/^\/v25\.0\/act_\d+\/activities$/.test(p)){const since=+(u.searchParams.get('since')||0);return J({data:S.acts.filter(a=>Date.parse(a.event_time)/1000>=since)})}
 if(m=/^\/v25\.0\/(\d+)\/copies$/.exec(p)){S.copies++;return J({copied_campaign_id:'999'})}
 if(m=/^\/v25\.0\/(\d+)$/.exec(p)){const id=m[1];if(q.method=='POST'){const f=new URLSearchParams(b);const c=S.camps[id];S.sets.push({id,status:f.get('status'),daily:f.get('daily_budget')});if(c){if(f.get('status'))c.status=f.get('status');if(f.get('daily_budget'))c.db=+f.get('daily_budget')}return J({success:true})}const c=S.camps[id]||{status:'ACTIVE',db:0};return J({status:c.status,effective_status:c.status,daily_budget:String(c.db)})}
 J({error:{message:'nao achei '+p}},404)})});
srv.listen(+process.argv[2]||0,()=>console.log('PORT '+srv.address().port));
