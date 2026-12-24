/* v63.138: Kraken so diz "limite" quando a assinatura esta mesmo em 100%; ocupado = tenta de novo; modelo recusado = usa outro */
const{app,BrowserWindow}=require('electron');const fs=require('fs'),http=require('http');
const S='/tmp/slw';process.env.SL_CLAUDE_BIN=S+'/cc/krmock.js';process.env.MOCK_LOG='/tmp/krmock202.log';process.env.KRMOCK_CTL='/tmp/krmock202.ctl';process.env.SL_KR_WAIT='5';
const CD='/tmp/cc202';fs.mkdirSync(CD,{recursive:true});fs.writeFileSync(CD+'/.credentials.json',JSON.stringify({claudeAiOauth:{accessToken:'t'}}));process.env.CLAUDE_CONFIG_DIR=CD;
let U={five_hour:{utilization:34,resets_at:new Date(Date.now()+36e5).toISOString()},seven_day:{utilization:51,resets_at:new Date(Date.now()+864e5).toISOString()}};
http.createServer((q,r)=>{r.setHeader('content-type','application/json');r.end(JSON.stringify(U))}).listen(8941,'127.0.0.1');process.env.SL_USAGE_URL='http://127.0.0.1:8941/';
const ctl=o=>{try{fs.unlinkSync(process.env.MOCK_LOG)}catch{}fs.writeFileSync(process.env.KRMOCK_CTL,JSON.stringify(o))},log=()=>{try{return fs.readFileSync(process.env.MOCK_LOG,'utf8').trim().split('\n').map(l=>JSON.parse(l))}catch{return[]}};ctl({});
const UD='/tmp/e202-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json','[]');require('/home/claude/sharkweb/desktop/main.js');const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}await sl(2000);const ev=c=>w.webContents.executeJavaScript(c);
let n=0;const ask=async()=>JSON.parse(await ev(`api.krAsk({rid:'z${++n}',sys:'JUIZ DO TORNEIO',msg:'N = 1 FINALISTAS (JSON): []',model:'best',effort:'low',mins:2}).then(r=>JSON.stringify(r))`));
ctl({busy:3});let r=await ask();ok('ocupado ("not your usage limit"): tenta de novo sozinho e responde, no mesmo modelo',r.ok&&r.modelName=='Fable'&&log().filter(x=>x.fail=='busy').length==3,JSON.stringify(r).slice(0,120));
ctl({say:{fable:'Fable 5.2 needs usage credits. Run /usage-credits to turn them on'}});r=await ask();ok('modelo que pede créditos: continua no Opus',r.ok&&r.modelName=='Opus'&&!r.limit,JSON.stringify(r).slice(0,120));
ctl({say:{fable:"You've hit your Fable limit",opus:"You've hit your Opus limit · resets 5pm"}});r=await ask();ok('limite só de um modelo: usa o modelo padrão',r.ok&&!r.limit&&log().some(x=>x.model=='default'),JSON.stringify(r).slice(0,120));
await ev('0');ctl({say:{default:'Usage limit weird',opus:'Usage limit weird',fable:'Usage limit weird'}});r=await ask();ok('com saldo sobrando nunca diz que o limite acabou; mostra a resposta real e as porcentagens',!r.ok&&!r.limit&&/não acabou \(5 horas: 34%, semana: 51%\)/.test(r.error)&&/Usage limit weird/.test(r.error),r.error);
U.five_hour.utilization=100;r=await ask();ok('100% de verdade: avisa e diz a hora que volta',!r.ok&&r.limit==1&&/chegou a 100%. Volta às \d\d:\d\d/.test(r.error),r.error);
ctl({});await ev("go('kra');0");await sl(500);await ev("krHunt();0");await sl(1500);ok('caçada nem começa com 100% e nada é gasto; cartão de continuar aparece',await ev("!KR.busy&&!!document.querySelector('.krres.lim')&&!!document.querySelector('.ov')")&&!log().length);
}catch(e){console.log('ERR '+e.stack)}app.exit(0)});
