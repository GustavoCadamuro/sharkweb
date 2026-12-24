/* v63.136: Cakto igual no computador, no celular e no Apex (uma regra so, no trkx.js) e busca de paginas ao mesmo tempo, com o mesmo resultado da busca antiga */
const{app}=require('electron');const fs=require('fs');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
const SLX=require('/home/claude/sharkweb/desktop/trkx.js');
const day=s=>new Date(s).toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
/* pedidos falsos: 12 dias, varios status, ofertas e pix pago depois */
let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;const O=[];const now=Date.parse('2026-12-24T03:00:00-03:00');
for(let i=0;i<930;i++){const c=now-Math.floor(rnd()*12*864e5),st=['paid','paid','waiting_payment','refused','refund_requested','refunded','paid'][Math.floor(rnd()*7)],pd=st=='waiting_payment'||st=='refused'?null:new Date(c+Math.floor(rnd()*3*36e5)).toISOString(),base=[10,19.9,27,47][Math.floor(rnd()*4)];
O.push({id:'o'+i,refId:'R'+i,status:st,createdAt:new Date(c).toISOString(),paidAt:pd,baseAmount:base,amount:+(base*1.04).toFixed(2),discount:0,fees:+(base*.1).toFixed(2),commissions:[{type:'producer',commissionValue:+(base*.9).toFixed(2)}],offer_type:rnd()<.3?'upsell':'main',product:{name:'Robotica'},customer:{email:'c'+(i%300)+'@x.com',phone:'1199'+i,docNumber:'1'+i},paymentMethod:'pix',utm_campaign:'c1'})}
let live=0,peak=0,calls=0;
const BASE='https://api.cakto.test';
function api(u){const x=new URL(u),q=x.searchParams;let L=O.slice();const g=(k,f)=>{const v=q.get(k);if(v)L=L.filter(o=>f(o,v))};
g('createdAt__gte',(o,v)=>Date.parse(o.createdAt)>=Date.parse(v));g('paidAt__gte',(o,v)=>o.paidAt&&Date.parse(o.paidAt)>=Date.parse(v));g('status',(o,v)=>v.toLowerCase().split(',').includes(o.status));g('offer_type',(o,v)=>v.split(',').includes(o.offer_type));
const ord=q.get('ordering')||'-createdAt',f=ord.replace('-',''),d=ord[0]=='-'?-1:1;L.sort((a,b)=>d*((Date.parse(a[f])||0)-(Date.parse(b[f])||0)));
const lim=+q.get('limit')||100,pg=+q.get('page')||1,res=L.slice((pg-1)*lim,pg*lim);let next=null;if(pg*lim<L.length){const n=new URL(u);n.searchParams.set('page',String(pg+1));next=n.href}return{count:L.length,next,results:res}}
const get=async u=>{calls++;live++;peak=Math.max(peak,live);await new Promise(r=>setTimeout(r,15));live--;return api(u)};
/* busca antiga (v63.135), para comparar o resultado */
async function oldWay(from){const stop=(()=>{const x=new Date(from+'T12:00:00Z');x.setUTCDate(x.getUTCDate()-6);return x.toISOString().slice(0,10)})(),seen=new Map();
const walk=async(url,stopOnOld,max)=>{const out=[];let p=0,done=false;while(url&&!done&&p++<max){const j=api(url);for(const o of j.results){if(stopOnOld&&day(o.createdAt)<stop){done=true;break}out.push(o)}url=j.next}return out};
const B=BASE+'/public_api/orders/?limit=100&ordering=',XT='&offer_type='+encodeURIComponent('orderbump,upsell,downsell'),PS='&status=paid,refund_requested,prechargeback,in_protest,MED',PAID='&paidAt__gte='+encodeURIComponent(from+'T00:00:00-03:00');
const r=[await walk(B+'-createdAt',true,400),await walk(B+'-paidAt'+PS+PAID,false,60),await walk(B+'-createdAt'+XT+'&createdAt__gte='+encodeURIComponent(stop+'T00:00:00-03:00'),true,60),await walk(B+'-paidAt'+PS+XT+PAID,false,60)];
for(const o of [].concat(...r))if(!seen.has(o.id))seen.set(o.id,SLX.ckMap(o));return seen}
app.whenReady().then(async()=>{try{
for(const from of ['2026-12-24','2026-12-18','2026-12-23']){calls=0;peak=0;const t0=Date.now();const got=await SLX.ckOrdersWith(get,BASE,from,4),ms=Date.now()-t0,exp=await oldWay(from);
const G=new Map(got.map(o=>[o.id,o]));const miss=[...exp.keys()].filter(k=>!G.has(k)),extra=[...G.keys()].filter(k=>!exp.has(k)),diff=[...exp.keys()].filter(k=>G.has(k)&&JSON.stringify(G.get(k))!==JSON.stringify(exp.get(k)));
ok('mesmos pedidos da busca antiga ('+from+')',!miss.length&&!extra.length&&!diff.length,`faltou ${miss.length} sobrou ${extra.length} diferente ${diff.length} de ${exp.size}`);
ok('páginas ao mesmo tempo, no máximo 4 ('+from+')',peak>1&&peak<=4,'pico '+peak+' chamadas '+calls+' '+ms+'ms')}
const o=SLX.ckMap({id:1,status:'refund_requested',createdAt:'2026-12-23T10:00:00-03:00',paidAt:'2026-12-23T10:01:00-03:00',baseAmount:27,amount:28.4,commissions:[{type:'producer',commissionValue:24.5}],customer:{phone:'(11) 9999'}});
ok('regra: líquido, reembolso pedido sai, telefone',o.amount==24.5&&o.fees==2.5&&o.st=='refunded'&&!!o.refunded&&o.ph=='119999',JSON.stringify(o));
const mob=fs.readFileSync('/home/claude/sharkweb/mobile/m-core.js','utf8'),www=fs.readFileSync('/home/claude/sharkweb/www/m-core.js','utf8'),mn=fs.readFileSync('/home/claude/sharkweb/desktop/main.js','utf8'),ax=fs.readFileSync('/home/claude/sharkweb/desktop/apexio.js','utf8');
ok('celular usa a mesma regra do computador',/window\.SLX\.ckMap/.test(mob)&&!/const ckAmt/.test(mob)&&/window\.SLX\.ckOrdersWith/.test(mob)&&mob===www);
ok('computador e Apex usam a mesma regra',/ckMap=SLX0\.ckMap/.test(mn)&&!/const ckGross/.test(mn)&&/ckMap = SLX\.ckMap/.test(ax)&&!/const ckGross/.test(ax));
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
