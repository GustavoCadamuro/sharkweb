'use strict';
/* v63.137: KRAKEN - cerebro de ofertas. Aqui fica so a parte do computador: falar com o Claude (varias perguntas ao mesmo tempo,
   modelo mais forte com reserva), conferir links e guardar as ideias. A equipe de IAs e a tela ficam no index.html. Nada roda sozinho. */
const{spawn}=require('child_process');const fs=require('fs'),path=require('path');
module.exports=function setup(ipcMain,H){
  const D=()=>path.join(H.userData(),'kraken'),F=()=>path.join(D(),'kraken.json');
  const RUN=new Map();
  const send=(wc,o)=>{try{if(!wc.isDestroyed())wc.send('kr:evt',o)}catch{}};
  ipcMain.handle('kr:load',()=>{try{return{ok:true,d:JSON.parse(fs.readFileSync(F(),'utf8'))}}catch{return{ok:true,d:null}}});
  ipcMain.handle('kr:save',(_,d)=>{try{fs.mkdirSync(D(),{recursive:true});const t=F()+'.tmp';fs.writeFileSync(t,JSON.stringify(d||{}));fs.renameSync(t,F());return{ok:true}}catch(e){return{ok:false,error:String(e.message||e)}}});
  ipcMain.handle('kr:cancel',(_,{rid})=>{const r=RUN.get(String(rid||''));if(r){r.canceled=1;try{if(r.p){if(process.platform=='win32')spawn('taskkill',['/pid',String(r.p.pid),'/T','/F'],{windowsHide:true});else r.p.kill('SIGTERM')}}catch{}}return{ok:true}});
  /* v63.137: escolha do modelo. 'best' = o mais forte que a assinatura liberar (Fable; se nao der, Opus); 'fast' = Sonnet (so juntar informacao).
     Se o modelo mais forte falhar logo no comeco (sem acesso, nome desconhecido, limite), a mesma pergunta e refeita no proximo da lista. */
  /* v63.138: null = o modelo que o Claude do PC ja usa normalmente (ultima reserva: se o Nexo funciona, o Kraken funciona) */
  const CHAIN={best:['fable','opus',null],fast:['sonnet',null],fable:['fable','opus',null],opus:['opus',null],sonnet:['sonnet',null],haiku:['haiku',null]},SKIP=new Map();
  /* v63.138: motivo REAL da recusa. Antes qualquer texto com "limit" ou "usage" virava "limite atingido" (ate "muitos pedidos ao mesmo tempo, nao e o seu limite") */
  const why=(t,et)=>{t=String(t||'');et=String(et||'');
    if(/authentication|not logged|\/login|invalid api key|oauth token|credentials/i.test(t)||/authentication/.test(et))return'auth';
    if(/not your usage limit|temporarily|overloaded|too many requests|(?:error|status)\D{0,8}(429|500|502|503|504|529)\b|try again in a moment|internal server error|connection error|timed out|ECONN|ENOTFOUND|socket hang/i.test(t)||/overloaded|server_error/.test(et))return'busy';
    if(/usage credits|extra usage|credit balance|selected model|unknown (model|option)|invalid model|model\b.{0,80}(not available|not found|unavailable|doesn't exist|not exist|not supported|don't have access|no access)/i.test(t))return'model';
    if(/limit|quota/i.test(t)||et=='rate_limit')return'limit';
    return'other'};
  const hm=t=>{const d=new Date(t);return d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'})+(d.toDateString()==new Date().toDateString()?'':' de '+d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}))};
  /* pergunta a propria Anthropic quanto da assinatura foi usado: so isso decide se o limite acabou de verdade */
  async function usageNow(){const U=require('./usage.js');let n=0;try{n=await U.real(true)}catch{}const g=U.get(),pc=x=>x&&!x.stale?Math.round(x.u*100):null,five=pc(g.five_hour),week=pc(g.seven_day);
    if(!n)return{known:0};const full=week>=100?'seven_day':five>=100?'five_hour':'';return{known:1,five,week,full:full?1:0,reset:full?(g[full].reset||0):0,which:full=='seven_day'?'da semana':'das 5 horas'}}
  const limMsg=u=>'Limite do Claude '+u.which+' chegou a 100%'+(u.reset?'. Volta às '+hm(u.reset)+'.':'.');
  ipcMain.handle('kr:usage',async()=>{const u=await usageNow();if(u.full)u.msg=limMsg(u);return u});
  const nice=m=>{m=String(m||'');return /fable/i.test(m)?'Fable':/opus/i.test(m)?'Opus':/sonnet/i.test(m)?'Sonnet':/haiku/i.test(m)?'Haiku':''};
  /* uma pergunta ao Claude do PC (assinatura do usuario). web=1 libera pesquisa na internet. Devolve o texto final e o modelo que respondeu. */
  ipcMain.handle('kr:ask',async(e,{rid,sys,msg,web,effort,model,mins,turns})=>{
    rid=String(rid||Date.now());if(RUN.has(rid))return{ok:false,error:'Já estou trabalhando nisso.'};
    const cc=H.cc&&H.cc();const b=cc&&cc.findBin?await cc.findBin():null;if(!b)return{ok:false,needInstall:1,error:'O Claude do computador não foi encontrado.'};
    try{fs.mkdirSync(D(),{recursive:true})}catch{}
    const sysF=path.join(D(),'sys-'+rid.replace(/\W/g,'').slice(0,24)+'.txt');try{fs.writeFileSync(sysF,String(sys||''))}catch(er){return{ok:false,error:String(er.message||er)}}
    const wc=e.sender,lim=Math.max(2,Math.min(45,+mins||15))*60000,mt=String(Math.max(2,Math.min(90,+turns||(web?40:4))));
    let chain=(CHAIN[String(model||'')]||[null]).slice();chain=chain.filter(m=>!m||!(SKIP.get(m)>Date.now()));
    const slot={p:null,canceled:0};RUN.set(rid,slot);
    const once=mdl=>new Promise(res=>{let p,buf='',out='',done=0,last='',used='',seen=0,errs='',raw='',et='';const t0=Date.now();
      const args=['-p','--input-format','stream-json','--output-format','stream-json','--verbose','--tools',web?'WebSearch,WebFetch':'Read','--strict-mcp-config','--disable-slash-commands','--max-turns',mt,'--append-system-prompt-file',sysF];
      if(/^(low|medium|high|xhigh|max)$/.test(String(effort||'')))args.push('--effort',effort);
      if(mdl)args.push('--model',mdl);
      const end=o=>{if(done)return;done=1;clearTimeout(tm);o.ms=Date.now()-t0;o.seen=seen;if(used)o.model=used;res(o)};
      const tm=setTimeout(()=>{slot.timeout=1;try{p.kill()}catch{}end({ok:false,timeout:1,error:'Demorou demais. Tente de novo.'})},lim);
      try{p=spawn(b.bin,args,{cwd:D(),env:cc.cleanEnv(),windowsHide:true,shell:cc.needShell(b.bin),stdio:['pipe','pipe','pipe']})}catch(er){return end({ok:false,error:String(er.message||er)})}
      slot.p=p;
      p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!l)continue;let o;try{o=JSON.parse(l)}catch{continue}
        if(o.type=='system'&&o.model)used=String(o.model);
        else if(o.type=='assistant'&&o.error){et=String(o.error);const x=o.message&&Array.isArray(o.message.content)&&o.message.content.find(c=>c&&c.text);if(x)raw=String(x.text)}
        else if(o.type=='assistant'&&o.message&&Array.isArray(o.message.content)){seen++;if(o.message.model&&!/synthetic/i.test(o.message.model))used=String(o.message.model);for(const c of o.message.content){if(c.type=='tool_use'){const q=c.input&&(c.input.query||c.input.url)||'';const t=c.name=='WebSearch'?'Pesquisando: '+String(q).slice(0,70):c.name=='WebFetch'?'Lendo página: '+String(q).replace(/^https?:\/\//,'').slice(0,60):'Pensando…';if(t!==last){last=t;send(wc,{rid,k:'p',txt:t})}}}}
        else if(o.type=='rate_limit_event'&&o.rate_limit_info){try{require('./usage.js').note(o.rate_limit_info)}catch{}}
        else if(o.type=='result'){out=String(o.result||'');if(o.is_error||(!out&&/^error/.test(String(o.subtype||'')))){const t=out||raw||(/max_turns/.test(String(o.subtype||''))?'usou todas as pesquisas permitidas antes de responder':String(o.subtype||''));return end({ok:false,raw:t.slice(0,400),why:why(t,et)})}}}});
      p.stderr.on('data',d=>{if(errs.length<600)errs+=d});
      p.on('error',er=>end({ok:false,error:String(er.message||er)}));
      p.on('close',()=>{if(slot.canceled)return end({ok:false,canceled:1});try{require('./usage.js').bump(1500)}catch{}const t=errs.trim()||raw;end(out?{ok:true,text:out}:{ok:false,raw:t.slice(0,400),why:why(t,et)})});
      try{p.stdin.write(cc.sendIn(String(msg||'')));p.stdin.end()}catch(er){end({ok:false,error:String(er.message||er)})}});
    let r=null,u=null;const say=t=>send(wc,{rid,k:'p',txt:t}),K=process.env.SL_KR_WAIT?+process.env.SL_KR_WAIT:1000,WAIT=[6,15,35,70];
    const nap=async ms=>{const t=Date.now()+ms;while(Date.now()<t&&!slot.canceled)await new Promise(r=>setTimeout(r,Math.min(400,ms)))};
    try{for(let i=0;i<chain.length;i++){
        for(let k=0;;k++){r=await once(chain[i]);if(r.ok||r.canceled||slot.canceled||r.timeout||r.why!='busy'||k>=WAIT.length)break;/* Claude ocupado: espera um pouco mais a cada vez e tenta de novo sozinho */say('Claude ocupado. Tento de novo em '+WAIT[k]+' s…');await nap(WAIT[k]*K*(1+Math.random()*.4));if(slot.canceled)break}
        if(r.ok||r.canceled||slot.canceled||r.timeout||r.why=='auth')break;
        if(r.why=='limit'||r.why=='model'){u=await usageNow();if(u.full)break;/* a conta tem saldo: so este modelo recusou */if(chain[i])SKIP.set(chain[i],Date.now()+18e5)}
        if(r.why=='other'&&r.seen)break;
        if(i+1<chain.length)say('O modelo '+(nice(chain[i])||'escolhido')+' não respondeu. Continuando com o '+(nice(chain[i+1])||'modelo padrão')+'…')}
      if(r&&!r.ok&&!r.canceled&&!r.timeout&&!slot.canceled){if(!u)u=await usageNow();const said=r.raw?' O Claude respondeu: “'+r.raw.slice(0,220)+'”':'';
        if(u.full){r.limit=1;r.reset=u.reset;r.error=limMsg(u)}
        else if(r.why=='auth')r.error='O Claude do computador saiu da conta. Entre de novo nele e continue de onde parou.';
        else if(r.why=='limit'&&!u.known&&/(hit|reached|out of)/i.test(r.raw)){r.limit=1;r.error='Limite do Claude: ele avisou que acabou, e não consegui conferir a porcentagem.'+said}
        else r.error=(r.why=='busy'?'O Claude está sobrecarregado agora e não aceitou depois de várias tentativas.':'O Claude do computador recusou o pedido.')+(u.known?' O seu limite não acabou (5 horas: '+(u.five==null?'?':u.five)+'%, semana: '+(u.week==null?'?':u.week)+'%).':'')+said}}
    finally{RUN.delete(rid);try{fs.unlinkSync(sysF)}catch{}}
    if(slot.canceled)return{ok:false,canceled:1};
    if(r&&r.model)r.modelName=nice(r.model);return r||{ok:false,error:'O Claude não respondeu.'};
  });
  /* v63.137: confere se os links das provas existem de verdade (nada de link inventado). ok = abriu; bad = nao existe; unk = o site nao deixou conferir */
  ipcMain.handle('kr:links',async(_,{urls})=>{const out={},L=[...new Set((Array.isArray(urls)?urls:[]).map(String).filter(u=>/^https:\/\//i.test(u)))].slice(0,120);
    let fake=null;try{if(process.env.SL_KR_LINKS)fake=JSON.parse(process.env.SL_KR_LINKS)}catch{}
    const one=async u=>{if(fake)return fake[u]||'ok';const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),9000);
      try{const r=await fetch(u,{method:'GET',redirect:'follow',signal:ac.signal,headers:{'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36','accept':'text/html,*/*','accept-language':'pt-BR,pt;q=0.9'}});try{ac.abort()}catch{}return r.status==404||r.status==410?'bad':r.status<400?'ok':'unk'}
      catch(er){const m=String(er&&(er.cause&&er.cause.code||er.message)||'');return /ENOTFOUND|EAI_AGAIN|ERR_NAME_NOT_RESOLVED/i.test(m)?'bad':'unk'}finally{clearTimeout(tm)}};
    let i=0;const run=async()=>{while(i<L.length){const u=L[i++];out[u]=await one(u)}};await Promise.all(Array.from({length:8},run));return{ok:true,st:out}});
};
