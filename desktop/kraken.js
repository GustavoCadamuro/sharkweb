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
  const CHAIN={best:['fable','opus'],fast:['sonnet'],fable:['fable','opus'],opus:['opus'],sonnet:['sonnet'],haiku:['haiku']};let skipBest=0;
  const nice=m=>{m=String(m||'');return /fable/i.test(m)?'Fable':/opus/i.test(m)?'Opus':/sonnet/i.test(m)?'Sonnet':/haiku/i.test(m)?'Haiku':''};
  /* uma pergunta ao Claude do PC (assinatura do usuario). web=1 libera pesquisa na internet. Devolve o texto final e o modelo que respondeu. */
  ipcMain.handle('kr:ask',async(e,{rid,sys,msg,web,effort,model,mins,turns})=>{
    rid=String(rid||Date.now());if(RUN.has(rid))return{ok:false,error:'Já estou trabalhando nisso.'};
    const cc=H.cc&&H.cc();const b=cc&&cc.findBin?await cc.findBin():null;if(!b)return{ok:false,needInstall:1,error:'O Claude do computador não foi encontrado.'};
    try{fs.mkdirSync(D(),{recursive:true})}catch{}
    const sysF=path.join(D(),'sys-'+rid.replace(/\W/g,'').slice(0,24)+'.txt');try{fs.writeFileSync(sysF,String(sys||''))}catch(er){return{ok:false,error:String(er.message||er)}}
    const wc=e.sender,lim=Math.max(2,Math.min(45,+mins||15))*60000,mt=String(Math.max(2,Math.min(90,+turns||(web?40:4))));
    let chain=(CHAIN[String(model||'')]||[null]).slice();if(skipBest&&chain.length>1&&chain[0]=='fable')chain.shift();
    const slot={p:null,canceled:0};RUN.set(rid,slot);
    const once=mdl=>new Promise(res=>{let p,buf='',out='',done=0,last='',used='',seen=0,errs='';const t0=Date.now();
      const args=['-p','--input-format','stream-json','--output-format','stream-json','--verbose','--tools',web?'WebSearch,WebFetch':'Read','--strict-mcp-config','--disable-slash-commands','--max-turns',mt,'--append-system-prompt-file',sysF];
      if(/^(low|medium|high|xhigh|max)$/.test(String(effort||'')))args.push('--effort',effort);
      if(mdl)args.push('--model',mdl);
      const end=o=>{if(done)return;done=1;clearTimeout(tm);o.ms=Date.now()-t0;o.seen=seen;if(used)o.model=used;res(o)};
      const tm=setTimeout(()=>{slot.timeout=1;try{p.kill()}catch{}end({ok:false,timeout:1,error:'Demorou demais. Tente de novo.'})},lim);
      try{p=spawn(b.bin,args,{cwd:D(),env:cc.cleanEnv(),windowsHide:true,shell:cc.needShell(b.bin),stdio:['pipe','pipe','pipe']})}catch(er){return end({ok:false,error:String(er.message||er)})}
      slot.p=p;
      p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!l)continue;let o;try{o=JSON.parse(l)}catch{continue}
        if(o.type=='system'&&o.model)used=String(o.model);
        else if(o.type=='assistant'&&o.message&&Array.isArray(o.message.content)){seen++;if(o.message.model&&!/synthetic/i.test(o.message.model))used=String(o.message.model);for(const c of o.message.content){if(c.type=='tool_use'){const q=c.input&&(c.input.query||c.input.url)||'';const t=c.name=='WebSearch'?'Pesquisando: '+String(q).slice(0,70):c.name=='WebFetch'?'Lendo página: '+String(q).replace(/^https?:\/\//,'').slice(0,60):'Pensando…';if(t!==last){last=t;send(wc,{rid,k:'p',txt:t})}}}}
        else if(o.type=='rate_limit_event'&&o.rate_limit_info){try{require('./usage.js').note(o.rate_limit_info)}catch{}}
        else if(o.type=='result'){out=String(o.result||'');if(o.is_error)return end({ok:false,limit:/limit|usage|quota/i.test(out)?1:0,error:/limit|usage|quota/i.test(out)?'Limite de uso do Claude atingido. Tente mais tarde.':(out.slice(0,240)||'O Claude devolveu erro.')})}}});
      p.stderr.on('data',d=>{if(errs.length<600)errs+=d});
      p.on('error',er=>end({ok:false,error:String(er.message||er)}));
      p.on('close',()=>{if(slot.canceled)return end({ok:false,canceled:1});try{require('./usage.js').bump(1500)}catch{}end(out?{ok:true,text:out}:{ok:false,error:(errs.trim().slice(0,200)||'O Claude não respondeu.')})});
      try{p.stdin.write(cc.sendIn(String(msg||'')));p.stdin.end()}catch(er){end({ok:false,error:String(er.message||er)})}});
    let r=null;
    try{for(let i=0;i<chain.length;i++){r=await once(chain[i]);if(r.ok||r.canceled||slot.canceled||r.timeout)break;
        if(i+1<chain.length){/* falhou cedo, sem responder nada: esse modelo nao esta liberado aqui. Nao tenta de novo nele nesta sessao */if(chain[i]=='fable'&&!r.limit&&r.ms<90000&&!r.seen&&/model|modelo|not available|unavailable|access|permission|unknown option|invalid|not found|does not exist/i.test(String(r.error||'')))skipBest=1;send(wc,{rid,k:'p',txt:'O modelo '+nice(chain[i])+' não respondeu. Continuando com o '+nice(chain[i+1])+'…'});r.fell=1}}}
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
