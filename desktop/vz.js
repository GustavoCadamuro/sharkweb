'use strict';
/* v63.77: reconhecimento de voz no proprio PC (whisper.cpp), com pontuacao. Baixa uma vez (programa + modelo) e depois funciona offline, sem API e sem custo. */
const{spawn}=require('child_process');const netm=require('net');const fs=require('fs'),path=require('path'),os=require('os');
const ZIPS=()=>process.env.SL_VZ_ZIP_URL?[process.env.SL_VZ_ZIP_URL]:['https://github.com/ggml-org/whisper.cpp/releases/download/b5907/whisper-bin-x64.zip','https://github.com/ggml-org/whisper.cpp/releases/download/b5454/whisper-bin-x64.zip'];
const MODEL=()=>process.env.SL_VZ_MODEL_URL||'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small-q5_1.bin';
/* v63.162: o texto de apoio ensina ao reconhecimento as palavras que ele mais fala (pedidos no imperativo e os nomes do app). Caso real: falava "faça" e saia "fácil" */
const PROMPT='Faça, mude, troque, coloque, deixe, aumente, diminua, tire e arrume. No Shark Lab, a Nexo edita a página de vendas, a Apex cuida das campanhas, a Vortex faz o criativo, o Kraken e a Viper acham ofertas e o FinCut edita o vídeo. Upsell, downsell, front, order bump, checkout da Cakto, pixel, UTM, copy, hook, CTA, CBO, ROAS, Pix, Facebook.';
/* palavras do dia a dia (em ingles/jargao) que a transcricao costuma errar */
const TERMS=[[/\b(?:ap|up|ab|ape|upe)[\s-]?(?:sel|sell|cel|cell|sau)\b/gi,'upsell'],[/\b(?:down|dau[mn]|dawn|daum)[\s-]?(?:sel|sell|cel|cell)\b/gi,'downsell'],[/\b(?:tchat|tchate|chet|chate|xate|chatt|chet)\b/gi,'chat'],[/\b(?:fronte|fron)\b/gi,'front'],[/\b(?:ruque|rook|hok|rouk|huque)\b/gi,'hook'],[/\bcheck[\s-]?out\b/gi,'checkout'],[/\b(?:chequi?-?aut|cheque-?aute)\b/gi,'checkout'],[/\bshark[\s-]?lab\b/gi,'Shark Lab'],[/\bcakto\b/gi,'Cakto'],[/\bface[\s-]?book\b/gi,'Facebook'],[/\bu[\s.-]?t[\s.-]?m\b/gi,'UTM'],[/\bv[\s.-]?s[\s.-]?l\b/gi,'VSL'],[/\bc[\s.-]?t[\s.-]?a\b/gi,'CTA'],[/\broas\b/gi,'ROAS'],[/\bcop[iy]\b/gi,'copy'],[/\bpixel\b/gi,'pixel']];
/* v63.162: nomes do app e o "faça" que vira "fácil" (so quando a frase mostra que era um pedido: "Fácil essa atualização" -> "Faça essa atualização"; "fácil de usar" fica) */
const FCA='(?:isso|essa?s?|esses?|est[ea]s?|aquel[ea]s?|uma?|os?|as?|de novo|tudo|igual|outr[oa]s?|agora|tamb[eé]m|ent[aã]o|bem feit[oa]|muito bem|s[oó])';
const TERMS2=[[/\b(?:short|shot|xarque|xark|sharque|charque|shark|sharc)[\s-]?(?:lab|labe|leb|l[aá]bi|labs)\b/gi,'Shark Lab'],[/\b(?:cacto|kakto|cakito|cackto|ckato|kacto|c[aá]queto|c[aá]kito|kakito|cakt)\b/gi,'Cakto'],
 [/\b(a|à|da|na|pra|para a|pela|com a|essa|minha)\s+anexo\b/gi,'$1 Nexo'],[/\b(o|do|no|pro|pelo|esse)\s+anexo\s+(?=(?:fez|faz|fazer|pode|consegue|vai|est[aá]|t[aá]|precisa|tem|respondeu|errou|mudou|criou|entend\w+)\b)/gi,'$1 Nexo '],[/\b(?:n[eé]kso|nexu|necso|n[eé]quiso)\b/gi,'Nexo'],
 [/(?<![\wÀ-ÿ])(?:[aá]p[eé]x|apeks|apecs|eipex|eipeks)\b/gi,'Apex'],[/\b(?:v[oó]rtex|vortecs|vertex|v[oó]rteks)\b/gi,'Vortex'],[/\b(?:craquem|cr[aá]quen|kraquen|craken|cracken|cr[aá]quem|kr[aá]ken)\b/gi,'Kraken'],[/\b(?:v[aá]iper|vaipper|v[ií]per)\b/gi,'Viper'],[/\b(?:fin|fim|fing)[\s-]?(?:cut|cat|kat|cute|c[aã]t)\b/gi,'FinCut'],
 [/(?<![\wÀ-ÿ])(?:order|ordem|[oó]rder)[\s-]?(?:bump|bamp|b[aâ]mp|bomp|bumpe)\b|\borderbump\b/gi,'order bump'],[/\bc[\s.-]?b[\s.-]?o\b/gi,'CBO'],[/\bc[\s.-]?p[\s.-]?a\b/gi,'CPA'],[/\bc[\s.-]?p[\s.-]?c\b/gi,'CPC'],[/\bpics\b/gi,'Pix'],
 [new RegExp('(^|[.!?…]\\s+|\\n)(f)[áa]cil(?=\\s+'+FCA+'\\b)','gi'),(m,a,f)=>a+(f=='F'?'Faça':'faça')],[new RegExp('\\b(e|aí|então|agora|depois|por favor,?|pode|quero que|preciso que|que você|que ela|que ele)\\s+fácil(?=\\s+'+FCA+'\\b)','gi'),'$1 faça']];
const fixTerms=t=>{t=String(t||'');for(const[r,x]of TERMS)t=t.replace(r,x);for(const[r,x]of TERMS2)t=t.replace(r,x);return t};
const tmpBase=()=>{let d=os.tmpdir();if(/[^\x20-\x7e]/.test(d)&&process.platform=='win32'){const p=path.join(process.env.ProgramData||'C:\\ProgramData','SharkLab-tmp');try{fs.mkdirSync(p,{recursive:true});d=p}catch{}}return d};
/* ditado: compara 3 caminhos antes de decidir cada palavra (antes ficava com o primeiro). Computador com poucos nucleos fica no modo antigo, para nao ficar lento */
const BEAM=(os.cpus()||[]).length>=4?3:1;
const GHOST=/^\s*[\[(].*[\])]\s*$|legendas? pela comunidade|obrigado por assistir|inscreva-se no canal/i;

module.exports=function setup(ipcMain,H,net){
  const D=()=>path.join(H.userData(),'voz'),BIN_DIR=()=>path.join(D(),'bin'),MODEL_F=()=>path.join(D(),'modelo.bin');
  let busy=0,run=0;
  const findExe=(dir)=>{try{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){const r=findExe(p);if(r)return r}else if(/^whisper-cli(\.exe)?$/i.test(e.name))return p}}catch{}return null};
  const exe=()=>process.env.SL_WHISPER_BIN||findExe(BIN_DIR());
  const model=()=>process.env.SL_WHISPER_MODEL||MODEL_F();
  const ready=()=>{const e=exe(),m=model();let ok=false;try{ok=!!e&&fs.existsSync(e)&&fs.statSync(m).size>1e6}catch{}return ok};
  const send=(wc,o)=>{try{if(!wc.isDestroyed())wc.send('vz:evt',o)}catch{}};
  ipcMain.handle('vz:status',()=>({ready:ready(),win:process.platform=='win32'||!!process.env.SL_WHISPER_BIN||!!process.env.SL_VZ_ZIP_URL,busy:!!busy}));

  async function dl(url,dest,wc,label,part){
    const x=await net.fetch(url);if(!x.ok)throw new Error('HTTP '+x.status);
    const tot=+x.headers.get('content-length')||0;let got=0,last=0;const out=fs.createWriteStream(dest+'.part');
    const rd=x.body.getReader();
    try{while(true){const{done,value}=await rd.read();if(done)break;got+=value.length;if(!out.write(Buffer.from(value)))await new Promise(r=>out.once('drain',r));const now=Date.now();if(now-last>400){last=now;send(wc,{k:'p',what:label,pct:tot?Math.min(99,Math.round(got/tot*100)):0,part})}}}
    finally{await new Promise(r=>out.end(r))}
    fs.renameSync(dest+'.part',dest)}
  function unzip(zip,dir){return new Promise((res,rej)=>{fs.mkdirSync(dir,{recursive:true});const p=process.platform=='win32'?spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command','Expand-Archive -LiteralPath \''+zip.replace(/'/g,"''")+'\' -DestinationPath \''+dir.replace(/'/g,"''")+'\' -Force'],{windowsHide:true}):spawn('unzip',['-o','-q',zip,'-d',dir]);let er='';p.stderr&&p.stderr.on('data',d=>er+=d);p.on('error',rej);p.on('close',c=>c===0?res():rej(new Error('não consegui abrir o arquivo baixado '+er.slice(0,120))))})}

  ipcMain.handle('vz:install',async e=>{
    if(busy)return{ok:false,error:'Já estou baixando.'};
    if(ready())return{ok:true};
    const wc=e.sender;busy=1;
    try{fs.mkdirSync(D(),{recursive:true});
      if(!exe()){let ok=false,er='';const zf=path.join(D(),'whisper.zip');
        for(const u of ZIPS()){try{await dl(u,zf,wc,'Baixando o programa de voz',1);ok=true;break}catch(x){er=String(x.message||x)}}
        if(!ok)throw new Error('Não consegui baixar o programa de voz ('+er+'). Veja a internet e tente de novo.');
        send(wc,{k:'p',what:'Instalando',pct:99,part:1});
        try{fs.rmSync(BIN_DIR(),{recursive:true,force:true})}catch{}
        await unzip(zf,BIN_DIR());try{fs.rmSync(zf,{force:true})}catch{}
        if(!exe())throw new Error('O programa de voz baixado veio diferente do esperado.')}
      if(!(fs.existsSync(model())&&fs.statSync(model()).size>1e6)){
        try{await dl(MODEL(),MODEL_F(),wc,'Baixando o modelo de voz',2)}catch(x){throw new Error('Não consegui baixar o modelo de voz ('+String(x.message||x)+'). Veja a internet e tente de novo.')}}
      busy=0;return{ok:true}}
    catch(x){busy=0;return{ok:false,error:String(x.message||x)}}});

  const runCli=({wav,prev})=>new Promise(res=>{
    if(!ready())return res({ok:false,error:'O reconhecimento de voz ainda não está instalado.'});if(run)return res({ok:false,error:'Já estou transcrevendo.'});
    let buf;try{buf=Buffer.from(wav)}catch{return res({ok:false,error:'áudio inválido'})}if(buf.length<2000||buf.length>60e6)return res({ok:false,error:'áudio inválido'});
    const f=path.join(tmpBase(),'sl-voz-'+Date.now()+'.wav');try{fs.writeFileSync(f,buf)}catch(x){return res({ok:false,error:String(x.message||x)})}
    const bin=exe(),th=Math.max(2,Math.min(8,(os.cpus()||[]).length-1||4));run=1;let out='',er='',done=0;
    const fin=r=>{if(done)return;done=1;run=0;clearTimeout(tm);try{fs.rmSync(f,{force:true})}catch{}res(r)};
    let p;try{p=spawn(bin,['-m',model(),'-f',f,'-l','pt','-nt','-np','-bs',String(BEAM),'-bo',String(BEAM),'-nf','-t',String(th),'--prompt',PROMPT+(typeof prev=='string'&&prev.trim()?' '+prev.trim().slice(-160):'')],{cwd:path.dirname(bin),windowsHide:true})}catch(x){return fin({ok:false,error:String(x.message||x)})}
    const tm=setTimeout(()=>{try{p.kill()}catch{}fin({ok:false,error:'Demorou demais para transcrever.'})},150000);
    p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>er+=d);p.on('error',x=>fin({ok:false,error:String(x.message||x)}));
    p.on('close',c=>{let t=out.replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean).join(' ').replace(/\s+/g,' ').trim();if(GHOST.test(t))t='';if(c!==0&&!t)return fin({ok:false,error:'Não consegui transcrever.'+(er?' '+er.trim().split('\n').slice(-1)[0].slice(0,100):'')});fin({ok:true,text:fixTerms(t)})})});
  /* modo servidor: o modelo fica carregado na memoria enquanto voce usa o microfone, entao cada trecho de fala
     transcreve bem mais rapido (sem recarregar o modelo toda vez). Se algo falhar, volta sozinho para o modo antigo. */
  const findSrv=dir=>{try{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){const r=findSrv(p);if(r)return r}else if(/^whisper-server(\.exe)?$/i.test(e.name))return p}}catch{}return null};
  const srvExe=()=>process.env.SL_WHISPER_SERVER||findSrv(BIN_DIR());
  const freePort=()=>new Promise(res=>{const s=netm.createServer();s.once('error',()=>res(0));s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>res(p))})});
  let SRV=null,srvFail=0,srvIdle=null,srvNoAc=0;
  const srvKill=()=>{clearTimeout(srvIdle);if(SRV){try{SRV.p.kill()}catch{}SRV=null}};
  process.on('exit',srvKill);
  async function srvUp(){
    if(SRV&&SRV.ok)return SRV;if(SRV&&SRV.starting)return SRV.starting;
    const ex=srvExe();if(!ex||!ready()||srvFail>=2)return null;
    const th=Math.max(2,Math.min(8,(os.cpus()||[]).length-1||4)),port=await freePort();if(!port)return null;
    /* v63.128: trechos curtos (ate ~9 s): contexto de audio menor = transcricao bem mais rapida. Se este whisper nao aceitar, volta ao normal sozinho */const AC=srvNoAc?[]:['-ac','768'];let p;try{p=spawn(ex,['-m',model(),'--host','127.0.0.1','--port',String(port),'-t',String(th),'-l','pt','-nf','-bs',String(BEAM),'-bo',String(BEAM)].concat(AC),{cwd:path.dirname(ex),windowsHide:true,stdio:['ignore','pipe','pipe']})}catch{srvFail++;return null}
    const me={p,port,ok:false};SRV=me;p.stdout.on('data',()=>{});p.stderr.on('data',()=>{});
    p.on('error',()=>{if(SRV===me)SRV=null;srvFail++});p.on('close',()=>{if(SRV===me)SRV=null});
    me.starting=(async()=>{const t0=Date.now();while(Date.now()-t0<45000&&SRV===me){try{const r=await fetch('http://127.0.0.1:'+port+'/',{signal:AbortSignal.timeout(1500)});if(r.status<500){me.ok=true;break}}catch{}await sl(350)}
      delete me.starting;if(!me.ok){try{p.kill()}catch{}if(SRV===me)SRV=null;if(!srvNoAc){srvNoAc=1;return srvUp()}srvFail++;return null}return me})();
    return me.starting}
  const sl=ms=>new Promise(r=>setTimeout(r,ms));
  async function runSrv({wav,prev}){
    const s=await srvUp();if(!s)return null;
    let buf;try{buf=Buffer.from(wav)}catch{return null}if(buf.length<2000||buf.length>60e6)return null;
    try{const fd=new FormData();fd.append('file',new Blob([buf],{type:'audio/wav'}),'a.wav');fd.append('temperature','0');fd.append('temperature_inc','0');fd.append('response_format','text');fd.append('language','pt');fd.append('beam_size',String(BEAM));fd.append('best_of',String(BEAM));
      fd.append('prompt',PROMPT+(typeof prev=='string'&&prev.trim()?' '+prev.trim().slice(-160):''));
      const r=await fetch('http://127.0.0.1:'+s.port+'/inference',{method:'POST',body:fd,signal:AbortSignal.timeout(90000)});
      if(!r.ok)throw new Error('HTTP '+r.status);let t=(await r.text()).replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean).join(' ').replace(/\s+/g,' ').trim();
      if(/^\{/.test(t)){try{t=String(JSON.parse(t).text||'').replace(/\s+/g,' ').trim()}catch{}}
      if(GHOST.test(t))t='';clearTimeout(srvIdle);srvIdle=setTimeout(srvKill,30*60*1000);srvFail=0;return{ok:true,text:fixTerms(t)}}
    catch{srvFail++;srvKill();return null}}
  ipcMain.handle('vz:run',async(_,a)=>{
    if(!ready())return{ok:false,error:'O reconhecimento de voz ainda não está instalado.'};
    if(run)return{ok:false,error:'Já estou transcrevendo.'};
    run=1;try{const r=await runSrv(a||{});if(r)return r}catch{}finally{run=0}
    return runCli(a||{})});
  ipcMain.handle('vz:warm',()=>{if(ready())srvUp().then(s=>{if(s){clearTimeout(srvIdle);srvIdle=setTimeout(srvKill,30*60*1000)}}).catch(()=>{});return{ok:true}});
  /* uso por outros modulos (edicao de audio/video): roda o whisper com argumentos proprios */
  return{ready,exe,model,fixTerms,tmp:tmpBase,
    run(args,o){o=o||{};return new Promise(res=>{if(!ready())return res({ok:false,error:'O reconhecimento de voz ainda não está instalado.'});
      const th=Math.max(2,Math.min(8,(os.cpus()||[]).length-1||4));let out='',er='',done=0,p;const bin=exe();
      const fin=r=>{if(done)return;done=1;clearTimeout(tm);res(r)};
      try{p=spawn(bin,['-m',model()].concat(args,['-l','pt','-bs','1','-bo','1','-nf','-t',String(th)]),{cwd:path.dirname(bin),windowsHide:true})}catch(x){return res({ok:false,error:String(x.message||x)})}
      const tm=setTimeout(()=>{try{p.kill()}catch{}fin({ok:false,error:'Demorou demais para transcrever.'})},o.timeout||3600000);
      if(o.reg)o.reg(p);
      p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>{er+=d;if(o.onPct){const m=String(d).match(/progress\s*=\s*(\d+)%/g);if(m)o.onPct(+m[m.length-1].replace(/\D/g,''))}});
      p.on('error',x=>fin({ok:false,error:String(x.message||x)}));p.on('close',c=>fin({ok:c===0,out,err:er,code:c}))})}}
};

module.exports.fixTerms=fixTerms;
