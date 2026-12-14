'use strict';
/* v63.124: KRAKEN - cacador de ofertas validadas. Pesquisa (Claude do PC + Biblioteca de Anuncios), nota, torneio e
   criacao do funil. Aqui fica so a parte do computador: falar com o Claude e guardar as ideias. Nada roda sozinho. */
const{spawn}=require('child_process');const fs=require('fs'),path=require('path');
module.exports=function setup(ipcMain,H){
  const D=()=>path.join(H.userData(),'kraken'),F=()=>path.join(D(),'kraken.json');
  const RUN=new Map();
  const send=(wc,o)=>{try{if(!wc.isDestroyed())wc.send('kr:evt',o)}catch{}};
  ipcMain.handle('kr:load',()=>{try{return{ok:true,d:JSON.parse(fs.readFileSync(F(),'utf8'))}}catch{return{ok:true,d:null}}});
  ipcMain.handle('kr:save',(_,d)=>{try{fs.mkdirSync(D(),{recursive:true});const t=F()+'.tmp';fs.writeFileSync(t,JSON.stringify(d||{}));fs.renameSync(t,F());return{ok:true}}catch(e){return{ok:false,error:String(e.message||e)}}});
  ipcMain.handle('kr:cancel',(_,{rid})=>{const r=RUN.get(String(rid||''));if(r){r.canceled=1;try{if(process.platform=='win32')spawn('taskkill',['/pid',String(r.p.pid),'/T','/F'],{windowsHide:true});else r.p.kill('SIGTERM')}catch{}}return{ok:true}});
  /* uma pergunta ao Claude do PC (assinatura do usuario). web=1 libera pesquisa na internet. Devolve o texto final. */
  ipcMain.handle('kr:ask',async(e,{rid,sys,msg,web,effort,model,mins})=>{
    rid=String(rid||Date.now());if(RUN.has(rid))return{ok:false,error:'Já estou trabalhando nisso.'};
    const cc=H.cc&&H.cc();const b=cc&&cc.findBin?await cc.findBin():null;if(!b)return{ok:false,needInstall:1,error:'O Claude do computador não foi encontrado.'};
    try{fs.mkdirSync(D(),{recursive:true})}catch{}
    const sysF=path.join(D(),'sys-'+rid.replace(/\W/g,'').slice(0,24)+'.txt');try{fs.writeFileSync(sysF,String(sys||''))}catch(er){return{ok:false,error:String(er.message||er)}}
    const args=['-p','--input-format','stream-json','--output-format','stream-json','--verbose','--tools',web?'WebSearch,WebFetch':'Read','--strict-mcp-config','--disable-slash-commands','--max-turns',web?'40':'4','--append-system-prompt-file',sysF];
    if(/^(low|medium|high|xhigh|max)$/.test(String(effort||'')))args.push('--effort',effort);
    if(/^(sonnet|opus|haiku)$/.test(String(model||'')))args.push('--model',model);
    const wc=e.sender,lim=Math.max(2,Math.min(40,+mins||15))*60000;
    return await new Promise(res=>{let p,buf='',out='',done=0,last='';const end=o=>{if(done)return;done=1;clearTimeout(tm);RUN.delete(rid);try{fs.unlinkSync(sysF)}catch{}res(o)};
      const tm=setTimeout(()=>{const r=RUN.get(rid);if(r)r.canceled=1;try{p.kill()}catch{}end({ok:false,error:'Demorou demais. Tente de novo.'})},lim);
      try{p=spawn(b.bin,args,{cwd:D(),env:cc.cleanEnv(),windowsHide:true,shell:cc.needShell(b.bin),stdio:['pipe','pipe','pipe']})}catch(er){return end({ok:false,error:String(er.message||er)})}
      RUN.set(rid,{p,canceled:0});
      p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!l)continue;let o;try{o=JSON.parse(l)}catch{continue}
        if(o.type=='assistant'&&o.message&&Array.isArray(o.message.content))for(const c of o.message.content){if(c.type=='tool_use'){const q=c.input&&(c.input.query||c.input.url)||'';const t=c.name=='WebSearch'?'Pesquisando: '+String(q).slice(0,70):c.name=='WebFetch'?'Lendo página: '+String(q).replace(/^https?:\/\//,'').slice(0,60):'Pensando…';if(t!==last){last=t;send(wc,{rid,k:'p',txt:t})}}}
        else if(o.type=='rate_limit_event'&&o.rate_limit_info){try{require('./usage.js').note(o.rate_limit_info)}catch{}}
        else if(o.type=='result'){out=String(o.result||'');if(o.is_error)return end({ok:false,error:/limit|usage|quota/i.test(out)?'Limite de uso do Claude atingido. Tente mais tarde.':(out.slice(0,240)||'O Claude devolveu erro.')})}}});
      p.on('error',er=>end({ok:false,error:String(er.message||er)}));
      p.on('close',()=>{const r=RUN.get(rid);if(r&&r.canceled)return end({ok:false,canceled:1});try{require('./usage.js').bump(1500)}catch{}end(out?{ok:true,text:out}:{ok:false,error:'O Claude não respondeu.'})});
      try{p.stdin.write(cc.sendIn(String(msg||'')));p.stdin.end()}catch(er){end({ok:false,error:String(er.message||er)})}});
  });
};
