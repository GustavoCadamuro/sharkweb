/* v63.160: regras do aviso de Pix (PixEngine.java) x tela de Vendas (vdGroups): a mesma pessoa, o mesmo valor, e quando avisar. So Node + javac. */
const fs=require('fs'),cp=require('child_process'),path=require('path');const R=path.resolve(__dirname,'../../..'),W='/tmp/slw/pix';const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(c||x===undefined?'':' '+x));
if(!fs.existsSync(W+'/jj/src'))cp.execSync(`rm -rf ${W}/jj && mkdir -p ${W} && git clone -q --depth 1 https://github.com/stleary/JSON-java ${W}/jj`);
const S=W+'/src/com/sharklab/app';fs.rmSync(W+'/src',{recursive:true,force:true});fs.mkdirSync(S,{recursive:true});fs.copyFileSync(R+'/android/app/src/main/java/com/sharklab/app/PixEngine.java',S+'/PixEngine.java');
fs.writeFileSync(S+'/Cli.java',`package com.sharklab.app;import java.nio.file.*;import java.util.*;import org.json.*;
public class Cli{public static void main(String[] a)throws Exception{JSONArray cs=new JSONArray(new String(Files.readAllBytes(Paths.get(a[0])),"UTF-8")),out=new JSONArray();TimeZone z=TimeZone.getTimeZone("America/Sao_Paulo");
for(int i=0;i<cs.length();i++){JSONObject c=cs.getJSONObject(i);Map<String,PixEngine.Order> m=PixEngine.map();PixEngine.read(c,m);PixEngine.Plan p=PixEngine.plan(m.values(),c.getJSONObject("cfg"),c.optJSONObject("sent")==null?new JSONObject():c.getJSONObject("sent"),c.getLong("now"),z);
JSONArray r=new JSONArray(),g=new JSONArray();for(PixEngine.Group x:p.ready)r.put(new JSONObject().put("id",x.id).put("key",x.key).put("line",PixEngine.line(x)).put("ago",PixEngine.ago(c.getLong("now")-x.t)));for(PixEngine.Group x:PixEngine.groups(m.values(),new HashSet<>()))g.put(x.id+"/"+x.key+"/"+Math.round(x.value*100)+"/"+x.kind+"/"+x.t);
out.put(new JSONObject().put("ready",r).put("next",p.next).put("groups",g).put("paid",new JSONArray(p.paid)));}
Files.write(Paths.get(a[1]),out.toString().getBytes("UTF-8"));}}`);
const env={...process.env};delete env.JAVA_TOOL_OPTIONS;
cp.execSync(`rm -rf ${W}/out && javac -nowarn -d ${W}/out $(find ${W}/jj/src/main/java -name '*.java') ${S}/*.java 2>&1`,{env});
const run=cs=>{fs.writeFileSync(W+'/in.json',JSON.stringify(cs));cp.execSync(`java -cp ${W}/out com.sharklab.app.Cli ${W}/in.json ${W}/o.json 2>&1`,{env});return JSON.parse(fs.readFileSync(W+'/o.json','utf8'))};
/* a tela de verdade */
const H=fs.readFileSync(R+'/desktop/index.html','utf8'),cut=(a,b)=>{const i=H.indexOf(a);return H.slice(i,H.indexOf(b,i))};
global.window=global;const X=require(R+'/desktop/trkx.js');const sale=(global.SLX||X).ckSale;
const js=new Function('VD',cut('const vdHash=','const vdWho=')+cut('const vdWho=','/* junta o principal')+cut('function vdGroups(){','function vdList()')+';return vdGroups()');
const M=6e4,HR=60*M,N0=Date.parse('2027-01-01T15:00:00-03:00');let n=0;
const P=['+500 Slides de Robótica','Apostilas','Informática Básica'],PE=[['Maria Silva','MARIA@x.com','5511900000001'],['JOÃO','joao@x.com','+55 (21) 90000-0002'],['Ana','','5531900000003'],['','sem@x.com',''],['Zé','ze@x.com','5541900000005']];
const iso=(t,k)=>k?new Date(t).toISOString():new Date(t-3*HR).toISOString().replace('Z','456-03:00');
const o=(p,st,prod,v,t,e)=>Object.assign({id:'i'+(++n),status:st,offer_type:'main',baseAmount:String(v),discount:'0',amount:String(v),paymentMethod:'pix',createdAt:iso(t,n%2),product:{name:P[prod]},customer:{name:PE[p][0],email:PE[p][1],phone:PE[p][2],docNumber:null}},e||{});
const C={min:10,quiet:true,since:0};
/* 1) 400 listas aleatorias: mesmo agrupamento da tela */
let sd=7;const rnd=k=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd%k};const ST=['waiting_payment','waiting_payment','canceled','paid','refused','refunded','processing'],cs=[],ex=[];
for(let i=0;i<400;i++){const L=[];for(let j=0,z=1+rnd(14);j<z;j++){const t=N0-rnd(600)*M-rnd(1000),p=rnd(5),s=ST[rnd(7)];L.push(o(p,s,rnd(3),10+rnd(5000)/100,t,{discount:rnd(4)?'0':'2.5'}));if(!rnd(3))L.push(o(p,s,rnd(3),5,t+20+rnd(900),{offer_type:'orderbump'}))}
 const ts=new Set(L.map(x=>Date.parse(x.createdAt)));if(ts.size!=L.length){i--;continue}
 cs.push({results:L,cfg:C,now:N0});const VD={m:new Map(L.map(x=>[x.id,sale(x)]))};ex.push(js(VD).filter(g=>g.k=='pix'||g.k=='exp').map(g=>[g.id,g.ck,Math.round(g.v*100),g.k,g.t].join('/')))}
const r0=run(cs);let bad=-1;r0.forEach((r,i)=>{if(JSON.stringify(r.groups)!=JSON.stringify(ex[i])&&bad<0)bad=i});ok('400 listas: mesmas pessoas, valor e codigo da tela de Vendas',bad<0,bad<0?'':JSON.stringify([r0[bad].groups,ex[bad]]));
ok('as listas tinham gente para cobrar',ex.filter(x=>x.length).length>200);
/* 2) quando avisar */
const one=(L,cfg,now,sent)=>({results:L,cfg:Object.assign({},C,cfg),now:now||N0,sent});
const a=o(0,'waiting_payment',0,24.9,N0-12*M),b=o(1,'waiting_payment',1,12.9,N0-4*M),ab=o(0,'waiting_payment',1,5,N0-12*M+30,{offer_type:'orderbump'});
const nt=Date.parse('2027-01-02T00:05:00-03:00'),mo=Date.parse('2027-01-02T07:00:06-03:00'),x1=o(2,'waiting_payment',0,1234.5,nt-15*M),key=run([one([a],{})])[0].ready[0].key;
const r=run([one([a,ab,b],{}),one([a],{min:15}),one([a,o(0,'paid',0,24.9,N0-2*M)],{}),one([a],{},N0,{[key]:N0-5*M}),one([a],{called:{[key]:N0-3*M}}),one([a],{since:N0-5*M}),one([x1],{},nt),one([x1],{quiet:false},nt),one([x1],{},mo),
 one([o(0,'waiting_payment',0,9,N0-13*HR)],{}),one([o(0,'waiting_payment',0,9,N0-20*M,{paymentMethod:'boleto'})],{}),one([o(0,'canceled',0,9,N0-40*M)],{min:30}),one([o(0,'refused',0,9,N0-40*M,{paymentMethod:'credit_card'})],{}),one([a,o(4,'waiting_payment',1,10,N0-11*M)],{}),one([],{})]);
ok('10 min: avisa so quem passou do tempo',r[0].ready.length==1&&r[0].ready[0].id==a.id,JSON.stringify(r[0].ready));ok('texto: produto, valor com o bump e primeiro nome',r[0].ready[0].line=='+500 Slides de Robótica · R$ 29,90 · Maria'&&r[0].ready[0].ago=='há 12 min',r[0].ready[0].line);
ok('acorda na hora certa do proximo',r[0].next==N0+6*M,r[0].next-N0);ok('15 min: ainda nao avisa',!r[1].ready.length&&r[1].next==N0+3*M);ok('ja pagou: nao avisa e a notificacao antiga some',!r[2].ready.length&&r[2].paid.includes(key));
ok('um aviso so por pessoa',!r[3].ready.length);ok('ja chamou no WhatsApp: nao avisa',!r[4].ready.length);ok('ligou agora: nao despeja Pix antigo',!r[5].ready.length);
ok('madrugada: espera ate as 7h',!r[6].ready.length&&r[6].next==Date.parse('2027-01-02T07:00:05-03:00'));ok('madrugada desligada: avisa na hora',r[7].ready.length==1&&/R\$ 1\.234,50/.test(r[7].ready[0].line),JSON.stringify(r[7].ready));ok('de manha chega o da noite',r[8].ready.length==1&&r[8].ready[0].ago=='há 7 h'||r[8].ready[0].ago=='há 7 h e 10 min',JSON.stringify(r[8].ready));
ok('Pix de mais de 12 h nao avisa',!r[9].ready.length);ok('boleto nao avisa',!r[10].ready.length);ok('Pix vencido ainda avisa',r[11].ready.length==1);ok('cartao recusado nao avisa',!r[12].ready.length);ok('duas pessoas juntas',r[13].ready.length==2);ok('sem pedidos: quieto',!r[14].ready.length&&r[14].next==0);
