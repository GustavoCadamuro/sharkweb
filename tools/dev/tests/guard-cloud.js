// v63.152: a Guarda na nuvem (apexcloud.js de verdade, com Facebook, Telegram e site de mentira). Confere: so avisa erro confirmado, nao repete, avisa quando resolve, e nunca atrapalha o Apex.
const fs=require('fs'),http=require('http'),cp=require('child_process'),path=require('path'),os=require('os');
const R0=path.resolve(__dirname,'../../..'),R=fs.existsSync(R0+'/desktop/apexcloud.js')?R0:'/home/claude/sharkweb';
const ENV0=Object.assign({},process.env);for(const k of Object.keys(ENV0))if(/CLAUDE|ANTHROPIC/i.test(k))delete ENV0[k];/* sem isso o Apex tentaria chamar o Claude de verdade */
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(c?'':' -> '+x));c?ok++:bad++};
const S={tg:[],ads:[],down:{},flaky:0,hits:0},PORT=21000+Math.floor(Math.random()*8000),U='http://127.0.0.1:'+PORT;
const page=s=>'<html><head><title>Pagina '+s+'</title></head><body>x</body></html><!--sl-pub:t'+s+'-->';
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{const u=new URL(q.url,U),p=u.pathname,J=(o,st)=>{r.writeHead(st||200,{'content-type':'application/json'});r.end(JSON.stringify(o))},H=(t,st,h)=>{r.writeHead(st||200,Object.assign({'content-type':'text/html'},h||{}));r.end(t)};
 if(/^\/botT\/sendMessage/.test(p)){try{S.tg.push(JSON.parse(b).text)}catch{}return J({ok:true,result:{}})}
 if(/^\/botT\//.test(p))return J({ok:true,result:[]});
 if(/\/act_123\/ads$/.test(p))return J({data:S.ads.map((l,i)=>({id:'9'+i,name:'Cv '+(20+i),campaign_id:'c1',creative:{url_tags:'utm_source=fb',object_story_spec:{link_data:{link:l}}}}))});
 if(/^\/v\d+\.\d+\//.test(p)||/^\/(public_api|oauth|api)\b/.test(p))return J({data:[],results:[],access_token:'x'});
 S.hits++;const m=/^\/([\w-]+)(\/.*)?$/.exec(p),slug=m&&m[1],rest=(m&&m[2])||'';
 if(p=='/'){const sl=u.searchParams.get('sl');return sl?H('',302,{location:'/'+sl+'/'}):H('<title>Aurora IA</title>antigo')}
 if(['robotica','roboup1'].includes(slug)){if(S.down[slug])return H('erro',500);if(S.flaky>0&&slug=='robotica'&&rest=='/'){S.flaky--;return H('erro',502)}
  if(!rest)return H('',301,{location:'/'+slug+'/'+u.search});if(rest=='/')return H(page(slug));if(rest=='/_sl_pub.json')return J({token:'t'+slug});return H('',302,{location:'/'+slug+'/'})}
 return H('<title>Aurora IA</title>antigo')})}).listen(PORT,'127.0.0.1',main);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'slgc-')),A=dir+'/apex';fs.mkdirSync(A);
fs.writeFileSync(A+'/config.json',JSON.stringify({on:false,name:'Apex'}));
const cfg=g=>g===undefined?fs.rmSync(A+'/guard.json',{force:true}):fs.writeFileSync(A+'/guard.json',JSON.stringify(g));
const PG=[{id:'p1',name:'Robótica',domain:U,path:'robotica',role:'front'},{id:'p2',name:'Upsell 1',domain:U,path:'roboup1',role:'up'}];
const run=prog=>new Promise(res=>{S.tg=[];const c=cp.spawn(process.execPath,[prog||R+'/desktop/apexcloud.js'],{env:Object.assign({},ENV0,{APEX_DIR:A,SL_META_URL:U,SL_CAKTO_URL:U,SL_TG_URL:U,FB_TOKEN:'t',FB_ACCT:'123',FB_VER:'v25.0',CK_ID:'a',CK_SEC:'b',TG_TOKEN:'T',TG_CHAT:'55',SL_GUARD_WAIT:'0',GITHUB_RUN_NUMBER:''})});let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',code=>{let mem={};try{mem=JSON.parse(fs.readFileSync(A+'/memory.json','utf8'))}catch{}res({code,o,mem,tg:S.tg.filter(t=>/Guarda/.test(t)),all:S.tg.slice()})})});
async function main(){try{
 cfg({on:true,pages:PG,hosts:[]});S.ads=[U+'/robotica?utm_campaign=x',U+'/roboup1/'];
 let r=await run();T('tudo certo: nuvem roda, nao manda nada e anota a conferida',r.code===0&&r.tg.length==0&&r.mem.guard&&r.mem.guard.at>0&&r.mem.guard.n.pages==2&&r.mem.guard.n.ads==2&&r.mem.cloud&&r.mem.cloud.at>0,r.code+' '+JSON.stringify(r.all).slice(0,300)+' '+r.o.slice(-300));
 S.down.robotica=1;r=await run();T('pagina de anuncio fora do ar: avisa no Telegram',r.tg.length==1&&/Robótica/.test(r.tg[0])&&/não está abrindo/.test(r.tg[0])&&/1 anúncio rodando/.test(r.tg[0]),JSON.stringify(r.all).slice(0,400)+r.o.slice(-200));
 r=await run();T('mesmo problema: nao repete o aviso',r.tg.length==0&&r.mem.guard.bad.length==1,JSON.stringify(r.tg));
 S.down={};r=await run();T('voltou ao normal: avisa que resolveu, uma vez',r.tg.length==1&&/resolvido/.test(r.tg[0])&&/Robótica/.test(r.tg[0])&&r.mem.guard.bad.length==0,JSON.stringify(r.tg));
 r=await run();T('...e fica quieta depois',r.tg.length==0);
 S.flaky=1;r=await run();T('falha de um instante (so na primeira conferida): nao avisa',r.tg.length==0,JSON.stringify(r.tg));
 S.ads=[U+'/?utm_source=fb',U+'/robotica/'];r=await run();T('anuncio apontando para o dominio sem a pagina (caso do Cv 21): avisa com o nome do anuncio',r.tg.length==1&&/não é página sua/.test(r.tg[0])&&/Cv 20/.test(r.tg[0])&&/Aurora IA/.test(r.tg[0]),JSON.stringify(r.all).slice(0,400));
 cfg({on:true,pages:PG,mute:['ad:lost:127.0.0.1:'+PORT]});r=await run();T('aviso que voce mandou ignorar no app nao volta pelo Telegram',!r.tg.some(t=>/não é página sua/.test(t)),JSON.stringify(r.tg));
 S.ads=[U+'/robotica/'];cfg({on:false,pages:PG});S.down.robotica=1;r=await run();T('desligada no app: nao confere nem avisa',r.tg.length==0&&r.code===0,JSON.stringify(r.tg));
 cfg(undefined);r=await run();T('nuvem sem a lista (app antigo): nada muda, Apex segue',r.tg.length==0&&r.code===0&&r.mem.cloud.at>0,r.o.slice(-200));
 cfg({on:true,pages:'lixo'});r=await run();T('lista estragada: ignora sem quebrar o Apex',r.code===0&&r.tg.length==0);
 cfg({on:true,pages:PG});
 /* guard.js quebrado (copia do programa para uma pasta temporaria, com o arquivo estragado): o Apex roda e grava a memoria do mesmo jeito */
 const tmp=dir+'/prog';fs.mkdirSync(tmp);for(const f of['apex.js','apexio.js','apexcloud.js','trkx.js'])fs.copyFileSync(R+'/desktop/'+f,tmp+'/'+f);fs.writeFileSync(tmp+'/guard.js','throw new Error("quebrado")');fs.rmSync(A+'/memory.json',{force:true});
 r=await run(tmp+'/apexcloud.js');T('guard.js com defeito nunca derruba o Apex (memoria gravada, saida 0)',r.code===0&&fs.existsSync(A+'/memory.json')&&r.mem.cloud&&r.mem.cloud.at>0,r.code+' '+r.o.slice(-300));
 }catch(e){console.log('FAIL erro '+(e&&e.stack||e));bad++}
 console.log('RESULT ok='+ok+' bad='+bad);fs.rmSync(dir,{recursive:true,force:true});process.exit(0)}
