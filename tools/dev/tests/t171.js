/* v63.85: Cakto - paginação por redirecionamento (header some), token vencido, mensagens de erro */
const http=require('http');const {make}=require('/home/claude/sharkweb/desktop/apexio.js');
let ok=0,bad=0;const T=(n,c,x)=>{if(c){ok++;console.log('OK  '+n)}else{bad++;console.log('FAIL '+n+' '+(x||''))}};
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
const mk=(id)=>({id,status:'paid',amount:24.9,baseAmount:24.9,fees:1,createdAt:new Date().toISOString(),paidAt:new Date().toISOString(),offer:{type:'main'},product:{name:'P'},utm_campaign:'123',refId:'r'+id});
let mode='redir',tokCalls=0,badAuth=0,expire=false;
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x'),p=u.pathname,J=(o,c)=>{r.writeHead(c||200,{'content-type':'application/json'});r.end(JSON.stringify(o))};
 if(p=='/public_api/token/'){tokCalls++;return J({access_token:'tk'+tokCalls,expires_in:3600})}
 if(p=='/public_api/orders/'){const a=q.headers.authorization||'';
  if(expire&&a=='Bearer tk1'){return J({detail:'Token expirado'},401)}
  if(!a.startsWith('Bearer tk')){badAuth++;return J({detail:'As credenciais de autenticação não foram fornecidas.'},401)}
  if(mode=='noperm')return J({detail:'Você não tem permissão para executar essa ação.'},403);
  const pg=+(u.searchParams.get('page')||1);
  if(mode=='redir'&&pg==2&&!u.searchParams.get('r')){r.writeHead(301,{location:'/public_api/orders/?page=2&r=1&limit=100&ordering='+(u.searchParams.get('ordering')||'')});return r.end()}
  const res=Array.from({length:3},(_,i)=>mk(pg*10+i));
  return J({results:res,next:pg<3?'http://127.0.0.1:'+srv.address().port+'/public_api/orders/?page='+(pg+1)+'&limit=100&ordering=-createdAt':null})}
 J({},404)});
srv.listen(0,'127.0.0.1',async()=>{const base='http://127.0.0.1:'+srv.address().port;
 const mkx=()=>make({CK_ID:'a',CK_SEC:'b',FB_TOKEN:'t',FB_ACCT:'1'},{ck:base,fb:base});
 try{
  let o=await mkx().raw?null:null;
 }catch(e){}
 const run=async()=>{const x=mkx();const R=await x.raw();return R};
 let R=await run();T('pagina 2 via redirecionamento mantém o login (sem erro)',!(R.err&&R.err.ck),JSON.stringify(R.err));
 T('pegou pedidos das 3 páginas',(R.orders||[]).length>=9,(R.orders||[]).length);T('nenhuma chamada ficou sem login',badAuth==0,badAuth);
 mode='plain';expire=true;tokCalls=0;R=await run();T('token vencido: renova e continua',!(R.err&&R.err.ck)&&tokCalls>=2,JSON.stringify(R.err)+tokCalls);
 expire=false;mode='noperm';R=await run();T('sem permissão: mensagem clara',R.err&&/Leitura e Pedido/.test(R.err.ck||'')&&/403/.test(R.err.ck),R.err&&R.err.ck);
 // uso real da conta (endpoint de uso da Anthropic simulado)
 const fsx=require('fs'),os=require('os'),pth=require('path'),D=fsx.mkdtempSync(pth.join(os.tmpdir(),'cc-'));fsx.writeFileSync(pth.join(D,'.credentials.json'),JSON.stringify({claudeAiOauth:{accessToken:'TOKX'}}));
 let hit=null;const us=http.createServer((q,r)=>{hit=q.headers;r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify({five_hour:{utilization:12.5,resets_at:new Date(Date.now()+3e6).toISOString()},seven_day:{utilization:47,resets_at:new Date(Date.now()+3e8).toISOString()}}))}).listen(0,'127.0.0.1',async()=>{
  process.env.CLAUDE_CONFIG_DIR=D;process.env.SL_USAGE_URL='http://127.0.0.1:'+us.address().port+'/api/oauth/usage';const U=require('/home/claude/sharkweb/desktop/usage.js');const n=await U.real(true),g=U.get();
  T('uso real: lê as duas janelas',n==2&&g.seven_day&&Math.abs(g.seven_day.u-0.47)<1e-6&&Math.abs(g.five_hour.u-0.125)<1e-6,JSON.stringify(g));
  T('uso real: manda login e cabeçalho beta',hit&&hit.authorization=='Bearer TOKX'&&/oauth/.test(hit['anthropic-beta']||''));
  T('uso real: valor exato (não é "pelo menos")',g.seven_day.a==0);
  us.close();srv.close();console.log('RESULT ok='+ok+' bad='+bad);process.exit(0)})});
