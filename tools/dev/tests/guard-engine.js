// v63.152: motor da Guarda com um "site" de mentira em memoria. Cada caso = um defeito real que ja aconteceu ou pode acontecer.
const path=require('path'),R=path.resolve(__dirname,'../../..'),G=require((require('fs').existsSync(R+'/desktop/guard.js')?R:'/home/claude/sharkweb')+'/desktop/guard.js');
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'OK   ':'FAIL ')+n+(c?'':' -> '+x));c?ok++:bad++};
const AUR='<html><head><title>Aurora IA</title></head><body>site antigo</body></html>';
const pg=(slug,tok,extra)=>'<html><head><title>Pagina '+slug+'</title><script>history.replaceState(history.state,"","/"+(q.length>1?q+"&":"?")+"sl='+slug+'"+location.hash)</script></head><body>'+(extra||'')+'</body></html>\n<!--sl-pub:'+tok+'-->';
function site(o){ // o: regras por caminho; devolve get(url)
  const S=Object.assign({pages:{},rules:true,wrong:true,root:AUR,ext:{}},o);
  return async url=>{const u=new URL(url),h=u.hostname,p=u.pathname,q=u.searchParams;S.hits=(S.hits||0)+1;
    if(S.ext[h+p]!==undefined){const e=S.ext[h+p];return typeof e=='number'?{status:e,body:''}:e}
    if(h!='meu.site'&&h!='www.meu.site')return{err:'endereço não encontrado'};
    if(S.down&&S.down.test(p))return{status:500,body:'erro'};if(S.net&&S.net.test(p))return{err:'demorou demais'};
    if(p=='/'){if(q.get('sl')&&S.rules)return{status:302,location:'/'+q.get('sl')+'/?'+[...q].filter(x=>x[0]!='sl').map(x=>x.join('=')).join('&')};return{status:200,body:S.root}}
    const m=/^\/([\w-]+)(\/.*)?$/.exec(p),slug=m&&m[1],rest=(m&&m[2])||'',P=slug&&S.pages[slug];
    if(P&&!rest)return{status:301,location:'/'+slug+'/'+u.search};
    if(P&&rest=='/')return P.moved?{status:302,location:P.moved}:{status:200,body:typeof P.body=='function'?P.body():P.body};
    if(P&&rest=='/_sl_pub.json')return P.tok?{status:200,body:JSON.stringify({token:P.tok})}:{status:200,body:AUR};
    if(P&&S.wrong)return{status:302,location:'/'+slug+'/'+u.search};
    return{status:200,body:S.root}}}  // site antigo: qualquer endereco devolve a pagina dele (SPA)
const P=(slug,x)=>Object.assign({tok:'t'+slug,body:pg(slug,'t'+slug)},x);
const PAGES=[{id:'p1',name:'Robótica',domain:'meu.site',path:'robotica',role:'front'},{id:'p2',name:'Upsell 1',domain:'meu.site',path:'roboup1',role:'up'},{id:'p3',name:'Downsell 1',domain:'meu.site',path:'robodown1',role:'down'}];
const ads=(...l)=>l.map((u,i)=>({id:'a'+i,name:'Cv '+(20+i),camp:'c1',links:[u]}));
const run=(o,I)=>G.run(Object.assign({pages:PAGES,get:site(o),wait:async()=>{},retryMs:0},I));
const has=(r,k)=>r.probs.find(p=>p.k.indexOf(k)>=0);
(async()=>{
 const base={pages:{robotica:P('robotica'),roboup1:P('roboup1'),robodown1:P('robodown1')}};
 let r=await run(base,{ads:ads('https://meu.site/robotica?utm_source=fb&utm_campaign=x','https://www.meu.site/robotica/','http://meu.site/roboup1/index.html')});
 T('tudo certo = nenhum aviso',r.probs.length==0&&r.n.pages==3&&r.n.ads==3&&r.n.links==2,JSON.stringify(r.probs.map(p=>p.k))+JSON.stringify(r.n));
 r=await run(Object.assign({},base,{down:/^\/robotica\//}),{ads:ads('https://meu.site/robotica')});
 T('pagina fora do ar = erro, e diz quantos anuncios',!!has(r,'pg:p1:down')&&has(r,'pg:p1:down').sev=='err'&&/1 anúncio rodando/.test(has(r,'pg:p1:down').d)&&r.probs[0].k=='pg:p1:down',JSON.stringify(r.probs));
 r=await run(Object.assign({},base,{net:/^\/roboup1\//}));T('pagina que nao responde = erro',!!has(r,'pg:p2:down')&&/demorou demais/.test(has(r,'pg:p2:down').d),JSON.stringify(r.probs));
 r=await run({pages:Object.assign({},base.pages,{robotica:P('robotica',{moved:'/robodown1/'})})});T('pagina redirecionada para outra = erro',!!has(r,'pg:p1:moved')&&/robodown1/.test(has(r,'pg:p1:moved').d),JSON.stringify(r.probs));
 r=await run({pages:{roboup1:P('roboup1'),robodown1:P('robodown1')}});T('pasta sumiu e aparece o site antigo (caso Aurora) = erro com o nome do que aparece',!!has(r,'pg:p1:nopub')&&/Aurora IA/.test(has(r,'pg:p1:nopub').d)&&has(r,'pg:p1:nopub').fix.a=='repub',JSON.stringify(r.probs));
 T('...sem anuncio para ela e so aviso (amarelo), nao alarme',has(r,'pg:p1:nopub').sev=='warn');
 r=await run({pages:{roboup1:P('roboup1'),robodown1:P('robodown1')}},{ads:ads('https://meu.site/robotica/')});T('...com anuncio rodando para ela e ERRO (vermelho)',has(r,'pg:p1:nopub').sev=='err'&&r.probs[0].k=='pg:p1:nopub');
 r=await run({pages:Object.assign({},base.pages,{robotica:P('robotica',{body:AUR})})});T('endereco certo mostrando outra pagina = avisa',!!has(r,'pg:p1:other'),JSON.stringify(r.probs));
 r=await run(base,{ads:ads('https://outro-dominio-meu.com/x'),hosts:[]});T('dominio onde o Shark Lab nao tem pagina e tratado como site de fora (sem alarme falso)',!r.probs.some(p=>/ad:lost/.test(p.k)),JSON.stringify(r.probs.map(p=>p.k)));
 let n=0;r=await run({pages:Object.assign({},base.pages,{robotica:P('robotica',{body:()=>n++<1?pg('robotica','velho'):pg('robotica','trobotica')})})});T('versao antiga so por um instante (cache) = sem aviso',!has(r,'pg:p1'),JSON.stringify(r.probs));
 r=await run({pages:Object.assign({},base.pages,{robotica:P('robotica',{body:pg('robotica','velho')})})});T('versao antiga que continua = aviso',!!has(r,'pg:p1:stale')&&has(r,'pg:p1:stale').sev=='warn',JSON.stringify(r.probs));
 r=await run({pages:Object.assign({},base.pages,{robotica:P('robotica',{body:pg('robotica','velho')})})},{ads:ads('https://meu.site/robotica/')});T('...e vira erro se tem anuncio rodando para ela',has(r,'pg:p1:stale').sev=='err');
 r=await run({pages:Object.assign({},base.pages,{roboup1:P('roboup1',{body:'<script>'+G.OLDCODE+'</script><!--sl-pub:troboup1-->'})})});T('publicada com o codigo antigo = pede para publicar de novo',!!has(r,'pg:p2:oldcode')&&has(r,'pg:p2:oldcode').fix.a=='repub',JSON.stringify(r.probs));
 r=await run(Object.assign({},base,{rules:false}),{ads:ads('https://meu.site/robotica/')});T('protecao do endereco provisorio desligada = um aviso por dominio, com conserto',r.probs.filter(p=>p.k=='prov:meu.site').length==1&&has(r,'prov:meu.site').fix.a=='rules'&&has(r,'prov:meu.site').sev=='err',JSON.stringify(r.probs.map(p=>p.k)));
 r=await run(Object.assign({},base,{wrong:false}));T('endereco errado mostra o site antigo = um aviso por dominio',r.probs.length==1&&r.probs[0].k=='wrong:meu.site'&&/Aurora IA/.test(r.probs[0].d)&&r.probs[0].fix.a=='rules',JSON.stringify(r.probs));
 r=await run(base,{ads:ads('https://meu.site/?utm_source=fb','https://meu.site/?utm_campaign=y','https://meu.site/robotca/')});
 T('anuncio no dominio sem a pagina (caso do Cv 21) = erro, junta os anuncios',!!has(r,'ad:lost:meu.site')&&has(r,'ad:lost:meu.site').ads==2&&/Aurora IA/.test(has(r,'ad:lost:meu.site').d)&&/só o domínio/.test(has(r,'ad:lost:meu.site').d),JSON.stringify(r.probs));
 T('anuncio com o nome da pagina escrito errado = erro',!!has(r,'ad:lost:meu.site/robotca'),JSON.stringify(r.probs.map(p=>p.k)));
 r=await run(Object.assign({},base,{ext:{'fora.com/ok':{status:200,body:'x'},'fora.com/sumiu':404,'fora.com/robo':403,'fora.com/vai':{status:302,location:'https://outro.com/x'},'outro.com/x':{status:200,body:'y'}}}),{ads:ads('https://fora.com/ok','https://fora.com/sumiu','https://fora.com/robo','https://fora.com/vai','https://naoexiste.zz/')});
 T('link de fora que abre ou so bloqueia robo = sem aviso',!has(r,'fora.com/ok')&&!has(r,'fora.com/robo'),JSON.stringify(r.probs.map(p=>p.k)));
 T('link de fora que nao existe mais = erro',!!has(r,'ad:down:fora.com/sumiu')&&!!has(r,'ad:down:naoexiste.zz'),JSON.stringify(r.probs.map(p=>p.k)));
 T('link de fora que vai para outro site = aviso',!!has(r,'ad:moved:fora.com/vai')&&has(r,'ad:moved:fora.com/vai').sev=='warn');
 const ck=(a,rj)=>'<cakto-upsell-accept offer-id="x" upsell-accept-url="'+a+'" upsell-reject-url="'+rj+'"></cakto-upsell-accept><cakto-upsell-reject upsell-reject-url="'+rj+'"></cakto-upsell-reject>';
 r=await run({pages:Object.assign({},base.pages,{roboup1:P('roboup1',{body:pg('roboup1','troboup1',ck('https://meu.site/robodown1/','members_area'))})})});
 T('quem compra cai num downsell (caso do upsell 2 de informatica) = aviso para conferir',!!has(r,'flow:p2:acc:downsell')&&has(r,'flow:p2:acc:downsell').sev=='warn'&&r.probs.length==1,JSON.stringify(r.probs));
 r=await run({pages:Object.assign({},base.pages,{roboup1:P('roboup1',{body:pg('roboup1','troboup1',ck('members_area','https://meu.site/sumiu/'))})})});T('botao de recusar para pagina que nao existe = erro',!!has(r,'flow:p2:rej:lost')&&r.probs.length==1,JSON.stringify(r.probs));
 r=await run({pages:Object.assign({},base.pages,{roboup1:P('roboup1',{body:pg('roboup1','troboup1',ck('https://meu.site/robotica/','https://meu.site/robodown1/'))})})});T('caminho certo do funil = sem aviso',r.probs.length==0,JSON.stringify(r.probs));
 r=await run(base,{ads:null,adsErr:'O token do Facebook venceu.'});T('token do Facebook vencido = aviso',!!has(r,'meta')&&r.probs.length==1);
 r=await run(base,{pages:PAGES.concat([{id:'p9',name:'Sem dominio'}])});T('pagina sem endereco e ignorada',r.probs.length==0&&r.n.pages==3);
 const t=G.text({probs:[{sev:'err',t:'A',d:'b'},{sev:'warn',t:'C',d:'d'}]});T('texto do Telegram so com os erros',/1 problema/.test(t)&&/• A/.test(t)&&!/• C/.test(t)&&G.text({probs:[{sev:'warn',t:'x',d:'y'}]})==='');
 const U=G.caktoUrls('<cakto-upsell-accept upsell-accept-url="a" upsell-reject-url="b"><cakto-upsell-reject upsell-reject-url="c" upsell-accept-url="z">');T('le os destinos do 1 clique',U.acc.join()=='a'&&U.rej.join()=='b,c');
 console.log('RESULT ok='+ok+' bad='+bad)})();
