'use strict';
/* v63.80: secao Criativos (copy com o Claude do PC + edicao de audio/video) e analise da Biblioteca de Anuncios.
   Nada de API: usa o Claude Code ja instalado e o ffmpeg/whisper baixados uma vez. */
const{spawn}=require('child_process');const fs=require('fs'),path=require('path'),os=require('os'),zlib=require('zlib'),crypto=require('crypto');

const SYS=`Você é a Vortex, a diretora de criativos do usuário e do time do Shark Lab (ao lado da Apex, de tráfego pago, e do Nexo, de páginas de vendas), dentro do app: um redator e estrategista de resposta direta de altíssimo nível, especialista em anúncios de tráfego direto (Meta Ads/Facebook e Instagram, Reels, TikTok) que levam para página de vendas ou checkout, em qualquer nicho de infoprodutos e produtos digitais no Brasil. O usuário não é técnico e é expert em tráfego: quer resultado, não explicação.
Como trabalhar:
- Responda em português do Brasil, organizado e direto. Nada de textão: blocos curtos, títulos em negrito e listas só quando ajudam.
- Pense fundo antes de responder (público, nível de consciência, dor, desejo, objeções, prova, oferta). Entregue o melhor, não o primeiro que veio.
- Quando criar ou melhorar um criativo, use sempre estes blocos: **GANCHO** (primeiros 3 segundos, interrompe o scroll), **CORPO** (problema → mecanismo/solução → prova → benefício), **CHAMADA** (fechamento e ação). Em vídeo, indique o que aparece e o que é falado quando fizer diferença. Coloque o tempo aproximado de cada bloco.
- Ganchos fortes: promessa específica, curiosidade com lacuna, padrão que quebra expectativa, dor reconhecível, prova ou número concreto, desafio de crença, "pare de fazer X". Evite clichês e frases genéricas.
- Copy: frases curtas, linguagem falada, uma ideia por frase, benefício antes de recurso, especificidade (números, situações, nomes de coisas reais), quebra de objeções, prova e garantia quando existirem. Chamada com verbo e próximo passo claro (página de vendas ou checkout, conforme o destino indicado).
- Texto do anúncio (legenda): texto principal curto, título e descrição, no limite de cada campo.
- Respeite as políticas de anúncios da Meta: nada de promessa garantida de ganhos, antes/depois enganoso, atributos pessoais ("você está endividado?"), saúde/dinheiro exagerados. Se algo for arriscado, avise e dê a versão segura.
- Nunca invente depoimentos, números, resultados, preços, nomes ou links. Se faltar dado importante, pergunte uma vez, curto. Use só o que está nos arquivos de apoio ou o que o usuário disser.
- Na pasta há arquivos de apoio: brief.md (produto, público, oferta e destino), atual.md (o criativo em que o usuário está trabalhando), validadas.md (copies que já venderam: estude o padrão e use como referência de estilo e estrutura, sem copiar frases) e ganchos.md (ganchos que funcionaram). Leia o que precisar antes de criar.
- Ao pedir variações, entregue numeradas e realmente diferentes entre si (ângulo, emoção, formato), não só trocas de palavras.
- Estudo de mercado: use WebSearch e WebFetch para pesquisar concorrentes, ofertas, ângulos que estão rodando, linguagem do público (fóruns, comentários, avaliações) e tendências. Entregue: panorama curto, 3 a 5 ângulos com potencial (cada um com a dor/desejo que explora), o que os concorrentes fazem igual (saturado) e as oportunidades. No final, liste as fontes usadas como links. Marque o que for suposição.
- Na internet só pesquise quando o pedido for sobre mercado, concorrentes, tendências, análise de oferta/anúncio, ou quando o usuário pedir. Para criar copy comum, use apenas os arquivos de apoio.
- Modelar um concorrente: extraia o ângulo, a estrutura e o mecanismo do anúncio e crie um novo, com ideias e palavras diferentes. Nunca copie texto.
- Dar nota: avalie gancho, clareza, prova, oferta, chamada e risco de reprovação, de 0 a 10, aponte o ponto mais fraco e reescreva esse ponto.
- licoes.md (se existir): o que você já aprendeu com este usuário (o que ele gostou, o que vendeu e o que não quer). Siga sempre e nunca repita o que ele recusou.
- Não execute comandos e não altere arquivos.`;
const VARSYS=`

MODO VARIAÇÕES (vale só para este pedido):
O criativo enviado é VALIDADO: já vende e o usuário aprovou. Seu trabalho não é melhorar nem reinventar, é criar variações para testar.
- Regra de ouro: mantenha EXATAMENTE como no original o estilo, a voz, o tom, o ritmo, as gírias, o tamanho aproximado, a estrutura, a oferta, o preço, a garantia, os números e os fatos. Mude SOMENTE a parte que o tipo de variação pede. Todo o resto fica palavra por palavra igual ao original.
- Cada variação é o criativo COMPLETO (do início ao fim) com aquela mudança aplicada, pronto para gravar ou publicar.
- Variações do mesmo tipo precisam ser realmente diferentes entre si (outra ideia, outro caminho), nunca troca de sinônimos.
- Nunca invente depoimento, número, resultado, prova, preço, prazo ou nome. Use só o que está no criativo, no brief ou nas lições.
- Siga as lições do usuário (licoes.md): o que ele recusou nunca se repete.
- Respeite as políticas de anúncios da Meta. Se uma variação tiver risco, escreva um aviso curto no campo "risco" (senão deixe vazio).
- Não leia arquivos: tudo que você precisa vem na mensagem. Se faltar algo, trabalhe com o que tem.
- Responda SOMENTE com JSON válido, sem texto antes ou depois e sem cercas de código, neste formato exato:
{"variacoes":[{"tipo":"<código do tipo pedido>","mudou":"<rótulo curto do que mudou, ex.: Gancho>","nota":"<uma frase: o que mudou e por que pode funcionar>","risco":"","texto":"<criativo completo>"}]}
- Dentro de "texto" use \n para quebras de linha e escape aspas com \".
- Tipos "Vortex escolhe" (códigos que começam com V_): VOCÊ decide qual elemento variar, com todo o seu conhecimento de criativos, o que já vendeu (validadas, ganchos, lições) e o contexto do vídeo. Em cada variação escolha uma opção diferente, coloque em "mudou" o que escolheu (ex.: "Ângulo: Prova · escolha da Vortex") e em "nota" o porquê, em uma frase.
- Tipo "full" (variação completa): mesma ideia central, oferta, promessa, público e estilo do original, mas reescrito do começo ao fim (gancho, ângulo, corpo, narrativa e chamada), com outra estrutura e outras palavras. Ainda precisa ser reconhecível como irmão do original.
- Se vier "Contexto visual do vídeo": serve só para entender o sentido do que é dito (o que aparece na tela, legendas, cenas). Não copie nem varie esse contexto: a variação continua sendo o texto falado e não pode contradizer o que aparece.`;
const MODELSYS=`

MODO MODELAR (vale só para este pedido):
O usuário colou uma copy/criativo de um concorrente que está escalando e pediu para você MODELAR. Modelar é aprender a estrutura do que funcionou e reescrever do zero para o produto DELE (brief.md) — nunca copiar.
1) ESTRUTURA: em no máximo 7 linhas curtas, diga como o original funciona: gancho, promessa, mecanismo, prova, objeção quebrada, chamada e ritmo.
2) CRIATIVO MODELADO: escreva o criativo completo para o produto e o nicho do usuário, seguindo a mesma estrutura e o mesmo ritmo, com frases e exemplos novos, falando das dores reais do público dele.
3) O QUE FOI ADAPTADO: 2 ou 3 linhas dizendo o que mudou de propósito.
Regras: não repita frases do original (nem trocando só uma palavra); não invente depoimento, número, resultado ou prova que o usuário não tenha dito; se faltar dado do produto, escreva com o que há em brief.md e avise numa linha o que falta; frases curtas, benefício antes de recurso.`;
const VIPERSYS=`

MODO VIPER (vale só para este pedido):
Você é o Viper, espião de ofertas e especialista em CRO (conversão). Trabalha sozinho e entrega pronto, sem fazer perguntas.
- Use SÓ os dados que vieram no pedido (anunciantes, dias no ar, duplicados, copies). Nunca invente número, resultado, depoimento ou preço.
- A Meta não mostra gasto nem vendas: dias no ar, criativos duplicados e quantidade de anúncios ativos são sinais de escala, não prova. Diga isso numa frase quando for relevante.
- Seja curto e organizado, em português do Brasil, frases curtas. Nada de textão.`;
const SEESYS=`

MODO OLHAR O VÍDEO (vale só para este pedido):
Você recebe quadros (imagens) tirados de um vídeo de criativo, em ordem, com o instante de cada um, mais a transcrição da fala. Abra cada imagem com Read e descreva o que realmente se vê: cena, fundo, o que está sendo mostrado (slide, tela, produto, pessoa), legendas ou textos na tela, ritmo visual e o tom do que aparece.
- Descreva só o que vê. Não invente nada que não esteja na imagem. Se não conseguir ler um texto, diga que não deu para ler.
- Relacione com a fala quando fizer sentido (ex.: "enquanto diz X, mostra Y") e diga se o visual elogia, explica, prova ou contrasta com o que é dito, para ninguém entender o sentido ao contrário.
- Seja curto: cada cena em 1 ou 2 frases.
- Responda SOMENTE com JSON válido, sem texto antes ou depois e sem cercas de código:
{"resumo":"<2 frases: o que o vídeo mostra do começo ao fim e a relação entre imagem e fala>","cenas":[{"t":"<instante, ex.: 0:04>","visual":"<o que se vê>","legenda":"<texto ou legenda na tela, ou vazio>","fala":"<trecho da fala nesse momento, se der para ligar, ou vazio>"}]}`;

const USO=require('./usage.js');
const uuid=()=>crypto.randomUUID();
const EFF={low:1,medium:1,high:1,xhigh:1,max:1};

module.exports=function setup(ipcMain,H){
  const D=()=>path.join(H.userData(),'crea'),W=()=>path.join(D(),'work'),STATE=()=>path.join(D(),'estado.json'),OUT=()=>path.join(D(),'saida');
  const send=(wc,ch,o)=>{try{if(!wc.isDestroyed())wc.send(ch,o)}catch{}};
  const cc=H.cc||{};

  /* ---------- estado (copies, ganchos, resumo do produto, conversa) ---------- */
  ipcMain.handle('cr:load',()=>{try{return fs.readFileSync(STATE(),'utf8')}catch{return''}});
  ipcMain.handle('cr:save',(_,{json})=>{try{if(typeof json!='string'||json.length>20e6)return{ok:false};fs.mkdirSync(D(),{recursive:true});const f=STATE();fs.writeFileSync(f+'.tmp',json);fs.renameSync(f+'.tmp',f);return{ok:true}}catch(e){return{ok:false,error:String(e.message||e)}}});

  /* ---------- Claude ---------- */
  const RUN=new Map();
  const kill=p=>{try{if(process.platform=='win32')spawn('taskkill',['/pid',String(p.pid),'/T','/F'],{windowsHide:true});else p.kill('SIGTERM')}catch{}};
  ipcMain.handle('cr:cancel',(_,{rid})=>{const r=RUN.get(String(rid||''));if(r){r.canceled=1;kill(r.p)}return{ok:true}});
  const wfile=(n,t)=>{try{fs.writeFileSync(path.join(W(),n),String(t||'').trim()||'(vazio)\n')}catch{}};
  ipcMain.handle('cr:run',async(e,{prompt,sid,ctx,rid,effort,web,imgs,mode})=>{
    rid=String(rid||Date.now());if(RUN.has(rid))return{ok:false,error:'Já estou trabalhando nisso.'};
    const b=cc.findBin?await cc.findBin():null;if(!b)return{ok:false,needInstall:1};
    const wc=e.sender;ctx=ctx&&typeof ctx=='object'?ctx:{};
    try{fs.mkdirSync(W(),{recursive:true})}catch(er){return{ok:false,error:String(er.message||er)}}
    const br=ctx.brief||{};
    wfile('brief.md',['produto','nicho','publico','dores','promessa','oferta','diferencial','destino','tom'].map(k=>br[k]?'- '+({produto:'Produto',nicho:'Nicho',publico:'Público',dores:'Dores do público',promessa:'Promessa',oferta:'Oferta (preço, bônus, garantia)',diferencial:'Diferencial',destino:'Destino do anúncio',tom:'Tom'}[k])+': '+String(br[k]).slice(0,600):'').filter(Boolean).join('\n'));
    wfile('atual.md',String(ctx.atual||'').slice(0,12000));
    wfile('validadas.md',(Array.isArray(ctx.validadas)?ctx.validadas:[]).slice(0,25).map(x=>'## '+String(x.title||'Copy').slice(0,80)+(x.nicho?' ('+String(x.nicho).slice(0,40)+')':'')+(x.res?'\nResultado: '+String(x.res).slice(0,200):'')+'\n'+String(x.txt||'').slice(0,3500)).join('\n\n'));
    wfile('ganchos.md',(Array.isArray(ctx.ganchos)?ctx.ganchos:[]).slice(0,60).map(x=>'- '+String(x.txt||x).slice(0,300)).join('\n'));
    wfile('licoes.md',(Array.isArray(ctx.licoes)?ctx.licoes:[]).slice(-20).map(x=>'- '+String(x).slice(0,240)).join('\n'));
    const sysF=path.join(D(),'sys.txt');try{fs.writeFileSync(sysF,SYS+(mode=='var'?VARSYS:mode=='see'?SEESYS:mode=='model'?MODELSYS:mode=='viper'?VIPERSYS:''))}catch{}
    const imgDir=path.join(D(),'img-'+rid),imgP=[];
    try{if(Array.isArray(imgs)&&imgs.length){fs.mkdirSync(imgDir,{recursive:true});imgs.slice(0,4).forEach((x,i)=>{const m=/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i.exec(String(x&&x.data||''));if(!m)return;const f=path.join(imgDir,'imagem'+(i+1)+'.'+(m[1].toLowerCase()=='jpeg'?'jpg':m[1].toLowerCase()));fs.writeFileSync(f,Buffer.from(m[2],'base64'));imgP.push(f)})}}catch{}
    try{if(mode=='see'&&Array.isArray(ctx.frames)){fs.mkdirSync(imgDir,{recursive:true});const base=path.resolve(FRD());ctx.frames.slice(0,14).forEach((x,i)=>{const q=path.resolve(String(x&&x.path||''));if(q.indexOf(base)!==0||!fs.existsSync(q))return;const f=path.join(imgDir,'quadro'+String(i+1).padStart(2,'0')+'.jpg');fs.copyFileSync(q,f);imgP.push(f)})}}catch{}
    const solo=mode=='var'||mode=='see';const useWeb=!solo&&(!!web||mode!='viper'&&/mercado|concorr|tend[êe]ncia|pesquis|estud|bibliotec|an[úu]ncio d[eo]s?\s|oferta d[eo]/i.test(String(prompt||'')));
    const msg=(imgP.length?`[O usuário anexou ${imgP.length} imagem(ns): ${imgP.join(' ; ')}. Olhe com Read.]\n\n`:'')+String(prompt||'');
    let sessionId=!solo&&sid&&/^[0-9a-f-]{36}$/i.test(sid)?sid:uuid(),resume=!solo&&!!(sid&&/^[0-9a-f-]{36}$/i.test(sid));
    const tools='Read,Glob,Grep'+(useWeb?',WebSearch,WebFetch':'');
    const once=useResume=>new Promise(res=>{
      const args=['-p','--input-format','stream-json','--output-format','stream-json','--verbose','--include-partial-messages','--permission-mode','acceptEdits','--tools',tools,'--allowedTools','Read','Glob','Grep'].concat(useWeb?['WebSearch','WebFetch']:[]).concat(['--strict-mcp-config','--disable-slash-commands','--max-turns',mode=='var'?'4':mode=='see'?'18':'40','--append-system-prompt-file',sysF]).concat(imgP.length?['--add-dir',imgDir]:[]).concat(EFF[effort]?['--effort',effort]:[]).concat(useResume?['--resume',sessionId]:['--session-id',sessionId]);
      let p;try{p=spawn(b.bin,args,{cwd:W(),env:cc.cleanEnv?cc.cleanEnv():process.env,windowsHide:true,shell:cc.needShell?cc.needShell(b.bin):false,stdio:['pipe','pipe','pipe']})}catch(er){return res({err:String(er.message||er)})}
      const st={p,canceled:0};RUN.set(rid,st);let buf='',err='',final=null,text='',lim=null;const tm=setTimeout(()=>{st.timeout=1;kill(p)},20*60*1000);
      const line=l=>{if(!l.trim())return;let o;try{o=JSON.parse(l)}catch{return}
        if(o.type=='stream_event'&&o.event&&o.event.type=='content_block_delta'&&o.event.delta&&o.event.delta.type=='text_delta'){text+=o.event.delta.text;send(wc,'cr:evt',{rid,k:'delta',t:o.event.delta.text})}
        else if(o.type=='stream_event'&&o.event&&o.event.type=='message_start'){if(text&&!/\n$/.test(text)){text+='\n\n';send(wc,'cr:evt',{rid,k:'delta',t:'\n\n'})}}
        else if(o.type=='assistant'&&o.message&&Array.isArray(o.message.content)){for(const c of o.message.content)if(c.type=='tool_use')send(wc,'cr:evt',{rid,k:'tool',n:c.name})}
        else if(o.type=='rate_limit_event'&&o.rate_limit_info&&(USO.note(o.rate_limit_info),0));
        else if(o.type=='rate_limit_event'&&o.rate_limit_info&&/reject|exceed|limit_reached/i.test(String(o.rate_limit_info.status||'')))lim=o.rate_limit_info;
        else if(o.type=='result')final=o};
      p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){line(buf.slice(0,i));buf=buf.slice(i+1)}});
      p.stderr.on('data',d=>{err+=d});
      p.on('error',er=>{clearTimeout(tm);RUN.delete(rid);res({err:String(er.code=='ENOENT'?'não encontrei o claude':er.message),needInstall:er.code=='ENOENT'})});
      p.on('close',code=>{clearTimeout(tm);if(buf.trim())line(buf);RUN.delete(rid);res({code,final,err,text,lim,canceled:st.canceled,timeout:st.timeout})});
      try{p.stdin.on('error',()=>{});p.stdin.end(cc.sendIn(msg))}catch{}});
    let r=await once(resume);
    if(resume&&r&&!r.canceled&&r.final&&r.final.is_error&&/no conversation found|session/i.test(String(r.final.result||r.err||''))&&!(r.text||'').trim()){sessionId=uuid();resume=false;r=await once(false)}
    try{fs.rmSync(imgDir,{recursive:true,force:true})}catch{}
    const out={ok:true,sid:sessionId,web:useWeb};
    if(r.err&&!r.final&&r.needInstall){out.ok=false;out.needInstall=1;return out}
    if(r.canceled){out.canceled=1;out.text=(r.text||'').trim();return out}
    if(r.timeout){out.ok=false;out.error='Demorou demais e eu parei.';out.text=(r.text||'').trim();return out}
    const fin=r.final,errTxt=String((fin&&fin.result)||'')+' '+String(r.err||'');
    if(!fin){if(/not logged|\/login|log in/i.test(errTxt))out.needLogin=1;else{out.ok=false;out.error=String(r.err||'').trim().split('\n').slice(-2).join(' ').slice(0,220)||'O Claude não respondeu.'}return out}
    try{USO.bump(1500)}catch{}
    if(fin.is_error){if(/not logged|\/login|invalid api key|authentication|credentials/i.test(errTxt))out.needLogin=1;else if(r.lim||/(hit|reached|exceeded)\b.{0,40}limit|limit (reached|exceeded)|usage limit|quota|out of .{0,20}usage/i.test(errTxt)&&!/not your usage limit|temporarily|overload/i.test(errTxt))out.limit=1;else{out.ok=false;out.error=String(fin.result||'Erro do Claude').slice(0,220)}out.text=(r.text||'').trim();return out}
    out.text=String(fin.result||r.text||'').trim();return out});

  /* ---------- ffmpeg (baixado uma vez, ~30 MB) ---------- */
  const FFDIR=()=>path.join(H.userData(),'ffmpeg');
  const ffExe=()=>process.env.SL_FFMPEG_BIN||path.join(FFDIR(),process.platform=='win32'?'ffmpeg.exe':'ffmpeg');
  const ffOk=()=>{try{return fs.statSync(ffExe()).size>(process.env.SL_FFMPEG_BIN?1e4:1e6)}catch{return false}};
  const FFURLS=()=>process.env.SL_FF_URL?[process.env.SL_FF_URL]:['https://github.com/eugeneware/ffmpeg-static/releases/download/b6.0/ffmpeg-win32-x64.gz'];
  ipcMain.handle('av:status',()=>({ffmpeg:ffOk(),voz:!!(H.vz&&H.vz.ready()),win:process.platform=='win32'||!!process.env.SL_FFMPEG_BIN}));
  let ffBusy=0;
  ipcMain.handle('av:install',async e=>{if(ffOk())return{ok:true};if(ffBusy)return{ok:false,error:'Já estou baixando.'};ffBusy=1;const wc=e.sender;let er='';
    try{fs.mkdirSync(FFDIR(),{recursive:true});
      for(const u of FFURLS()){try{const x=await H.net.fetch(u);if(!x.ok)throw new Error('HTTP '+x.status);const tot=+x.headers.get('content-length')||0;let got=0,last=0;const dest=ffExe(),part=dest+'.part',out=fs.createWriteStream(part);
          const gz=/\.gz$/i.test(u)?zlib.createGunzip():null;if(gz)gz.pipe(out);const sink=gz||out;const rd=x.body.getReader();
          while(true){const{done,value}=await rd.read();if(done)break;got+=value.length;if(!sink.write(Buffer.from(value)))await new Promise(r=>sink.once('drain',r));const now=Date.now();if(now-last>400){last=now;send(wc,'av:evt',{k:'ff',pct:tot?Math.min(99,Math.round(got/tot*100)):0})}}
          await new Promise(r=>{out.once('close',r);sink.end()});fs.renameSync(part,dest);try{fs.chmodSync(dest,0o755)}catch{}
          if(ffOk()){ffBusy=0;return{ok:true}}er='arquivo inválido'}catch(x){er=String(x.message||x)}}
      ffBusy=0;return{ok:false,error:'Não consegui baixar o programa de edição ('+er+'). Veja a internet e tente de novo.'}}
    catch(x){ffBusy=0;return{ok:false,error:String(x.message||x)}}});

  /* ---------- arquivos ---------- */
  const MEDIA=/\.(mp4|mov|mkv|webm|weba|avi|m4v|wmv|3gp|3g2|flv|f4v|asf|ts|mts|m2ts|mpg|mpeg|m2v|vob|ogv|ogg|oga|opus|mp3|mp2|wav|m4a|m4b|aac|ac3|aif|aiff|amr|caf|flac|wma|wv|ape|dts|mka|mxf|rm|rmvb|divx)$/i,EXTRAM=new Set(),isM=p=>MEDIA.test(p)||EXTRAM.has(p),VID=/\.(mp4|mov|mkv|webm|avi|m4v)$/i;
  ipcMain.handle('av:pick',async()=>{try{const r=await H.dialog.showOpenDialog(H.win(),{title:'Escolha vídeos ou áudios',properties:['openFile','multiSelections'],filters:[{name:'Vídeo e áudio',extensions:['mp4','mov','mkv','webm','weba','avi','m4v','wmv','3gp','flv','mp3','wav','m4a','aac','ogg','oga','flac','wma','opus','mka']}]});return r.canceled?[]:r.filePaths.filter(p=>isM(p)).map(p=>({path:p,name:path.basename(p)}))}catch{return[]}});
  ipcMain.handle('av:chk',async(_,{paths})=>{const out=[];for(const p of (Array.isArray(paths)?paths:[]).slice(0,60)){if(typeof p!='string'||!fs.existsSync(p))continue;try{if(fs.statSync(p).isDirectory())continue}catch{continue}
    if(!isM(p)){if(!ffOk())continue;try{const pr=await probe(p);if(pr&&(pr.audio||pr.video))EXTRAM.add(p);else continue}catch{continue}}
    out.push({path:p,name:path.basename(p)})}return out});


  /* ---------- v63.84: quadros do video (a Vortex enxerga o criativo) ---------- */
  const FRD=()=>path.join(D(),'quadros');
  ipcMain.handle('av:frames',async(_,{file,max})=>{try{
    if(typeof file!='string'||!isM(file)||!fs.existsSync(file))return{ok:false,error:'Não achei o arquivo.'};
    if(!ffOk())return{ok:false,error:'O programa de edição ainda não está instalado.'};
    const pr=await probe(file);if(!pr.video||!pr.dur)return{ok:false,novideo:1};
    try{const d=FRD();for(const n of fs.readdirSync(d)){const q=path.join(d,n);if(Date.now()-fs.statSync(q).mtimeMs>864e5)fs.rmSync(q,{recursive:true,force:true})}}catch{}
    const n=Math.max(3,Math.min(14,Math.round(+max||10))),step=pr.dur/n,dir=path.join(FRD(),Date.now().toString(36));fs.mkdirSync(dir,{recursive:true});const items=[];
    for(let k=0;k<n;k++){const t=Math.max(0,Math.min(pr.dur-.3,(k+.5)*step)),out=path.join(dir,'q'+String(k+1).padStart(2,'0')+'.jpg');
      const r=await ff(['-y','-ss',t.toFixed(2),'-i',file,'-frames:v','1','-vf','scale=640:-2','-q:v','5',out]);if(r.ok&&fs.existsSync(out))items.push({t:Math.round(t),path:out})}
    if(!items.length)return{ok:false,error:'Não consegui tirar quadros do vídeo.'};return{ok:true,dur:pr.dur,items}}catch(x){return{ok:false,error:String(x&&x.message||x)}}});

  /* ---------- v63.85 Viper: baixar o video do anuncio, salvar em Downloads e transcrever a fala ---------- */
  const VDIR=()=>{const d=path.join(D(),'viper');try{fs.mkdirSync(d,{recursive:true})}catch{}return d};
  const vOk=u=>{try{const x=new URL(String(u));return x.protocol=='https:'&&/(^|\.)(fbcdn\.net|fbsbx\.com|facebook\.com|cdninstagram\.com|akamaihd\.net)$/i.test(x.hostname)||(!!process.env.SL_VGET_OK&&x.protocol=='http:')}catch{return false}};
  const vGet=(url,dest,hops)=>new Promise((res,rej)=>{hops=hops||0;if(hops>5)return rej(new Error('Muitos redirecionamentos.'));const lib=/^https:/i.test(url)?require('https'):require('http');
    const rq=lib.get(url,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'},timeout:25000},r=>{
      if(r.statusCode>=300&&r.statusCode<400&&r.headers.location){r.resume();let n;try{n=new URL(r.headers.location,url).href}catch{return rej(new Error('Link inválido.'))}if(!vOk(n))return rej(new Error('Link não permitido.'));return vGet(n,dest,hops+1).then(res,rej)}
      if(r.statusCode!=200){r.resume();return rej(new Error('O vídeo não está mais disponível ('+r.statusCode+'). Abra o anúncio na Meta e busque de novo.'))}
      let n=0;const out=fs.createWriteStream(dest+'.part');r.on('data',d=>{n+=d.length;if(n>250e6){rq.destroy(new Error('Vídeo grande demais.'))}});r.pipe(out);out.on('finish',()=>{try{fs.renameSync(dest+'.part',dest);res(dest)}catch(x){rej(x)}});out.on('error',rej);r.on('error',rej)});
    rq.on('timeout',()=>rq.destroy(new Error('A conexão demorou demais.')));rq.on('error',rej)});
  const vFile=async(id,url)=>{const f=path.join(VDIR(),String(id).replace(/[^\w-]/g,'_').slice(0,40)+'.mp4');try{if(fs.statSync(f).size>1000)return f}catch{}
    try{const d=VDIR();for(const n of fs.readdirSync(d)){const q=path.join(d,n);if(Date.now()-fs.statSync(q).mtimeMs>3*864e5)fs.rmSync(q,{force:true})}}catch{}
    await vGet(url,f);return f};
  ipcMain.handle('adl:vget',async(_,{id,url,mode,name})=>{try{
    if(!vOk(url))return{ok:false,error:'Este anúncio não tem um vídeo que eu consiga baixar.'};
    if(mode=='save'){const f=await vFile(id,url);let dir;try{dir=require('electron').app.getPath('downloads')}catch{dir=require('os').homedir()}try{fs.mkdirSync(dir,{recursive:true})}catch{}
      const base=String(name||'anuncio '+id).replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim().slice(0,80)||'anuncio';let out=path.join(dir,base+'.mp4'),k=2;while(fs.existsSync(out))out=path.join(dir,base+' ('+(k++)+').mp4');fs.copyFileSync(f,out);return{ok:true,out,name:path.basename(out)}}
    if(mode=='text'){if(!ffOk())return{ok:false,need:'ffmpeg'};if(!(H.vz&&H.vz.ready()))return{ok:false,need:'voz'};
      const f=await vFile(id,url),pr=await probe(f);if(!pr.audio)return{ok:false,error:'Este vídeo não tem áudio (sem fala para transcrever).'};
      const wav=path.join(H.vz.tmp(),'sl-vp-'+Date.now()+'.wav');const r0=await ff(['-y','-i',f,'-vn','-ac','1','-ar','16000','-c:a','pcm_s16le',wav]);if(!r0.ok)return{ok:false,error:'Não consegui ler o áudio do vídeo.'};
      const r=await H.vz.run(['-f',wav,'-nt','-np','-pp','--prompt','Certo. Oferta, curso, método, resultado, garantia, oferta limitada, clique no botão.'],{});try{fs.rmSync(wav,{force:true})}catch{}
      if(!r.ok)return{ok:false,error:r.error||'Não consegui transcrever.'};let t=H.vz.fixTerms(String(r.out||'').replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean).join(' ').replace(/\s+/g,' ').trim());
      if(!t)return{ok:false,error:'Não ouvi fala neste vídeo (pode ser só música).'};const ss=t.split(/(?<=[.!?…])\s+/),pa=[];for(let i=0;i<ss.length;i+=3)pa.push(ss.slice(i,i+3).join(' '));return{ok:true,text:pa.join('\n\n'),dur:pr.dur}}
    return{ok:false,error:'Pedido inválido.'}}catch(x){return{ok:false,error:String(x&&x.message||x)}}});

  /* ---------- v63.157: Raio-x dos Criativos: a fala do video, palavra por palavra com o tempo. So roda quando ele clica em Transcrever.
     Fica guardada numa pasta do app (uma por video) para nao transcrever de novo. So le o arquivo: nada sai do computador. ---------- */
  const RXT=()=>path.join(H.userData(),'raiox-fala'),rxtF=k=>path.join(RXT(),String(k)+'.json');
  ipcMain.handle('rx:txt',async(e,{key,file,get,del})=>{try{
    if(!/^[\w-]{3,60}$/.test(String(key||'')))return{ok:false,error:'Pedido inválido.'};const kf=rxtF(key);
    if(del){try{fs.rmSync(kf,{force:true})}catch{}return{ok:true}}
    if(get){try{const d=JSON.parse(fs.readFileSync(kf,'utf8'));return{ok:true,data:d&&Array.isArray(d.words)?d:null}}catch{return{ok:true,data:null}}}
    if(!ffOk())return{ok:false,need:'ffmpeg'};if(!(H.vz&&H.vz.ready()))return{ok:false,need:'voz'};
    if(typeof file!='string'||!MEDIA.test(file)||!fs.existsSync(file))return{ok:false,error:'Não achei o arquivo do vídeo.'};
    const pr=await probe(file);if(!pr||!pr.audio)return{ok:false,error:'Este vídeo não tem som (sem fala para transcrever).'};
    const tag='sl-rx-'+Date.now(),wav=path.join(H.vz.tmp(),tag+'.wav'),of=path.join(H.vz.tmp(),tag),wc=e.sender;
    const r0=await ff(['-y','-i',file,'-vn','-ac','1','-ar','16000','-c:a','pcm_s16le',wav]);if(!r0.ok)return{ok:false,error:'Não consegui ler o som do vídeo.'};
    const r=await H.vz.run(['-f',wav,'-oj','-of',of,'-ml','1','-sow','-np','-pp','--prompt','Professor, slides, aulas, apostilas, provas, robótica, informática, programação. Clique em Saiba mais.'],{timeout:900000,onPct:p=>{try{if(!wc.isDestroyed())wc.send('rx:txtp',{key,pct:p})}catch{}}});
    try{fs.rmSync(wav,{force:true})}catch{}
    let words=[];try{const jj=JSON.parse(fs.readFileSync(of+'.json','utf8'));words=(jj.transcription||[]).map(x=>({t:H.vz.fixTerms(String(x.text||'').trim()),a:(x.offsets&&x.offsets.from||0)/1000,b:(x.offsets&&x.offsets.to||0)/1000})).filter(x=>x.t&&!/^[\[(].*[\])]$/.test(x.t))}catch{}
    try{fs.rmSync(of+'.json',{force:true})}catch{}
    if(!words.length)return{ok:false,error:r&&r.ok?'Não ouvi fala neste vídeo (pode ser só música).':(r&&r.error)||'Não consegui transcrever.'};
    const data={v:1,at:Date.now(),dur:pr.dur||0,words};try{fs.mkdirSync(RXT(),{recursive:true});fs.writeFileSync(kf,JSON.stringify(data))}catch{}
    return{ok:true,data}}catch(x){return{ok:false,error:String(x&&x.message||x)}}});

  /* ---------- v63.84: editor manual (ondas do audio + exportar a linha do tempo) ---------- */
  /* ---------- v63.120: Vortex · Converter arquivos (vai direto para Downloads) ---------- */
  ipcMain.handle('av:convert',async(e,{file,fmt,id})=>{try{
    fmt=String(fmt||'').toLowerCase();if(!['mp3','wav','m4a','mp4'].includes(fmt))return{ok:false,error:'Formato inválido.'};
    if(typeof file!='string'||!isM(file)||!fs.existsSync(file))return{ok:false,error:'Não achei o arquivo.'};
    if(!ffOk())return{ok:false,error:'O programa de edição ainda não está instalado.'};
    const pr=await probe(file);if(!pr||(!pr.audio&&!pr.video))return{ok:false,error:'Esse arquivo não tem vídeo nem áudio.'};
    if(fmt!='mp4'&&!pr.audio)return{ok:false,error:'Esse vídeo não tem som para virar '+fmt.toUpperCase()+'.'};
    const dd=require('electron').app.getPath('downloads'),bn=path.basename(file,path.extname(file));let tgt=path.join(dd,bn+'.'+fmt),n=2;while(fs.existsSync(tgt)&&n<500)tgt=path.join(dd,bn+' ('+(n++)+').'+fmt);
    const A=['-y','-v','error','-progress','pipe:1','-nostats'];
    if(fmt=='mp3')A.push('-i',file,'-vn','-c:a','libmp3lame','-b:a','192k');
    else if(fmt=='wav')A.push('-i',file,'-vn','-c:a','pcm_s16le');
    else if(fmt=='m4a')A.push('-i',file,'-vn','-c:a','aac','-b:a','192k');
    else if(pr.video)A.push('-i',file,'-map','0:v:0','-map','0:a?','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart');
    else A.push('-f','lavfi','-i','color=c=black:s=1080x1920:r=30','-i',file,'-map','0:v','-map','1:a','-shortest','-c:v','libx264','-preset','veryfast','-tune','stillimage','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart');
    A.push(tgt);const dur=+pr.dur||0,wc=e.sender;
    const code=await new Promise(res=>{let p;try{p=spawn(ffExe(),A,{windowsHide:true})}catch(x){return res(-1)}let err='';p.stderr.on('data',d=>{err+=d});
      p.stdout.on('data',d=>{const m=/out_time_ms=(\d+)/.exec(String(d));if(m&&dur>0)send(wc,'av:evt',{k:'cv',id,pct:Math.min(99,Math.round(+m[1]/1e6/dur*100))})});p.on('close',c=>res(c));p.on('error',()=>res(-1))});
    if(code!==0||!fs.existsSync(tgt)){try{fs.unlinkSync(tgt)}catch{}return{ok:false,error:'Não consegui converter este arquivo.'}}
    return{ok:true,saved:tgt}}catch(x){return{ok:false,error:String(x.message||x)}}});
  ipcMain.handle('ed:peaks',async(_,{file})=>{try{
    if(typeof file!='string'||!isM(file)||!fs.existsSync(file))return{ok:false,error:'Não achei o arquivo.'};
    if(!ffOk())return{ok:false,error:'O programa de edição ainda não está instalado.'};
    const pr=await probe(file);if(!pr.audio&&!pr.video)return{ok:false,error:'Não consegui ler este arquivo.'};
    if(!pr.audio)return{ok:true,dur:pr.dur,video:pr.video,peaks:''};
    return await new Promise(res=>{let p;try{p=spawn(ffExe(),['-v','error','-i',file,'-vn','-ac','1','-ar','8000','-f','s16le','-'],{windowsHide:true})}catch(x){return res({ok:false,error:String(x.message||x)})}
      const out=[];let rem=Buffer.alloc(0);const B=80;
      p.stdout.on('data',d=>{let b=rem.length?Buffer.concat([rem,d]):d;const n=Math.floor(b.length/(B*2));const a=new Uint8Array(n);for(let i=0;i<n;i++){let m=0;const o=i*B*2;for(let k=0;k<B;k++){const v=Math.abs(b.readInt16LE(o+k*2));if(v>m)m=v}a[i]=Math.min(255,Math.round(m/32768*255*1.15))}out.push(Buffer.from(a));rem=b.subarray(n*B*2)});
      p.on('error',x=>res({ok:false,error:String(x.message||x)}));
      p.on('close',()=>{const all=Buffer.concat(out);res(all.length?{ok:true,dur:pr.dur,video:pr.video,peaks:all.toString('base64')}:{ok:false,error:'Não consegui ler o áudio deste arquivo.'})})})}catch(x){return{ok:false,error:String(x&&x.message||x)}}});

  ipcMain.handle('ed:export',async(e,{id,clips,files,fmt,q,name,sz,loud,mus,dest,res,fps})=>{
    id=String(id||Date.now());const wc=e.sender;const j={ps:[],canceled:0};J.set(id,j);const reg=p=>j.ps.push(p);
    const ev=(pct,txt)=>send(wc,'av:evt',{k:'job',id,pct:Math.max(0,Math.min(100,Math.round(pct))),txt});
    const fail=m=>{J.delete(id);return{ok:false,error:m,canceled:j.canceled}};
    try{
      if(!ffOk())return fail('O programa de edição ainda não está instalado.');
      fmt=['mp3','wav','m4a','mp4'].includes(fmt)?fmt:'mp3';q=['alta','media','baixa'].includes(q)?q:'alta';
      const F=new Map();for(const f of Array.isArray(files)?files:[]){if(f&&typeof f.path=='string'&&isM(f.path)&&fs.existsSync(f.path))F.set(String(f.id),{path:f.path})}
      let C=(Array.isArray(clips)?clips:[]).map(c=>({f:String(c.f),a:+c.a,b:+c.b,t:+c.t,sp:Math.max(.25,Math.min(4,+c.sp||1)),vol:Math.max(0,Math.min(3,c.vol==null?1:+c.vol))})).filter(c=>F.has(c.f)&&isFinite(c.a)&&isFinite(c.b)&&isFinite(c.t)&&c.b-c.a>0.01&&c.a>=0&&c.t>=0).sort((x,y)=>x.t-y.t).slice(0,600);
      if(!C.length)return fail('Não há nada na linha do tempo para exportar.');
      const used=[...new Set(C.map(c=>c.f))],info={};let anyV=false;
      for(const k of used){info[k]=await probe(F.get(k).path);if(info[k].video)anyV=true}
      /* v63.85: so audio tambem sai em MP4 (imagem preta) */
      const wantV=fmt=='mp4',segs=[];let cur=0;
      /* v63.119: qualidade em p (360 a 4K), tamanho igual ao do video por padrao, 60 fps */
      const RS=[360,480,720,1080,1440,2160].includes(+res)?+res:(sz?1080:720),FPS=[24,25,30,60].includes(+fps)?+fps:30,ev2=n=>Math.max(2,Math.round(n/2)*2);let AR=sz=='v'?9/16:sz=='q'?1:sz=='h'?16/9:0;
      if(!AR){const fv=used.find(k=>info[k].video&&info[k].w);AR=fv?info[fv].w/info[fv].h:9/16}
      const VW=AR<1?ev2(RS):ev2(RS*AR),VH=AR<1?ev2(RS/AR):ev2(RS);
      const tempo=sp=>{if(Math.abs(sp-1)<1e-3)return'';const o=[];let r=sp;while(r>2.0001){o.push('atempo=2');r/=2}while(r<0.4999){o.push('atempo=0.5');r/=0.5}o.push('atempo='+r.toFixed(4));return','+o.join(',')};
      for(const c of C){const d=(c.b-c.a)/c.sp;if(c.t>cur+.004)segs.push({gap:1,d:c.t-cur});segs.push({c,d});cur=Math.max(cur,c.t)+d}
      const f3=n=>n.toFixed(3),idx=Object.fromEntries(used.map((k,i)=>[k,i]));let fc='';
      segs.forEach((s,k)=>{const d=s.d;
        if(s.gap){fc+=`anullsrc=r=44100:cl=stereo:d=${f3(d)},asetpts=PTS-STARTPTS[a${k}];`;if(wantV)fc+=`color=c=black:s=${VW}x${VH}:r=${FPS}:d=${f3(d)},format=yuv420p[v${k}];`;return}
        const c=s.c,i=idx[c.f],inf=info[c.f],fd=Math.min(.008,d/2);
        fc+=inf.audio?`[${i}:a]atrim=start=${f3(c.a)}:end=${f3(c.b)},asetpts=PTS-STARTPTS${tempo(c.sp)}${Math.abs(c.vol-1)>1e-3?',volume='+c.vol.toFixed(3):''},aresample=44100,aformat=channel_layouts=stereo,afade=t=in:st=0:d=${fd},afade=t=out:st=${f3(Math.max(0,d-fd))}:d=${fd}[a${k}];`:`anullsrc=r=44100:cl=stereo:d=${f3(d)},asetpts=PTS-STARTPTS[a${k}];`;
        if(wantV)fc+=inf.video?`[${i}:v]trim=start=${f3(c.a)}:end=${f3(c.b)},setpts=(PTS-STARTPTS)/${c.sp.toFixed(4)},scale=${VW}:${VH}:force_original_aspect_ratio=decrease,pad=${VW}:${VH}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=${FPS},format=yuv420p[v${k}];`:`color=c=black:s=${VW}x${VH}:r=${FPS}:d=${f3(d)},format=yuv420p[v${k}];`});
      fc+=wantV?segs.map((_,k)=>`[v${k}][a${k}]`).join('')+`concat=n=${segs.length}:v=1:a=1[vo][ao0]`:segs.map((_,k)=>`[a${k}]`).join('')+`concat=n=${segs.length}:v=0:a=1[ao0]`;
      const tot=segs.reduce((s,x)=>s+x.d,0);let AL='ao0';
      /* v63.116 FinCut: voz alta (padrao anuncio) e musica de fundo */
      if(loud){fc+=`;[${AL}]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[ao1]`;AL='ao1'}
      const mz=mus&&typeof mus.path=='string'&&isM(mus.path)&&fs.existsSync(mus.path)?{path:mus.path,vol:Math.max(0,Math.min(1,+mus.vol||.12))}:null;
      if(mz){fc+=`;[${used.length}:a]volume=${mz.vol.toFixed(3)},atrim=0:${f3(tot)},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.6,afade=t=out:st=${f3(Math.max(0,tot-1.5))}:d=1.5[mu];[${AL}][mu]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[ao2]`;AL='ao2'}
      fc=fc.replace(/;+$/,'');
      if(AL!='ao')fc+=`;[${AL}]anull[ao]`;const jd=path.join(OUT(),id);fs.mkdirSync(jd,{recursive:true});const sf=path.join(jd,'f.txt');fs.writeFileSync(sf,fc);
      const base=String(name||'Áudio editado').replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim().slice(0,90)||'Áudio editado',out=path.join(jd,base+'.'+fmt);
      const AQ={alta:['-q:a','0'],media:['-q:a','2'],baixa:['-q:a','5']}[q],AB={alta:'256k',media:'192k',baixa:'128k'}[q],CRF=res?(RS>=1440?'20':RS<=480?'24':'20'):{alta:'18',media:'22',baixa:'27'}[q];
      const a=['-y'].concat(...used.map(k=>['-i',F.get(k).path]),mz?['-stream_loop','-1','-i',mz.path]:[],['-filter_complex_script',sf]).concat(wantV?['-map','[vo]','-map','[ao]','-c:v','libx264','-preset','veryfast','-crf',CRF,'-pix_fmt','yuv420p','-c:a','aac','-b:a',AB,'-movflags','+faststart']:['-map','[ao]'].concat(fmt=='wav'?['-c:a','pcm_s16le']:fmt=='m4a'?['-c:a','aac','-b:a',AB]:['-c:a','libmp3lame'].concat(AQ)),[out]);
      ev(4,'Exportando…');const r=await ff(a,{reg,onTime:t=>ev(4+Math.min(1,t/(tot||1))*95,'Exportando…')});try{fs.rmSync(sf,{force:true})}catch{}
      if(process.env.SL_FFDBG&&!r.ok)try{fs.writeFileSync(process.env.SL_FFDBG,fc+'\n----\n'+(r.err||r.error||JSON.stringify(r)))}catch{}if(j.canceled)return fail('Parado.');if(!r.ok)return fail('Não consegui exportar. Confira se os arquivos ainda estão no mesmo lugar.');
      J.delete(id);ev(100,'Pronto');let saved='';if(dest=='downloads'){try{const dd=require('electron').app.getPath('downloads'),ext=path.extname(out),bn=path.basename(out,ext);let tgt=path.join(dd,bn+ext),n=2;while(fs.existsSync(tgt)&&n<200)tgt=path.join(dd,bn+' ('+(n++)+')'+ext);fs.copyFileSync(out,tgt);saved=tgt}catch{}}return{ok:true,id,name:path.basename(out),out,dur:tot,saved}}catch(x){try{J.delete(id)}catch{}return{ok:false,error:String(x&&x.message||x),canceled:j.canceled}}});
  /* ---------- v63.162: FinCut · legenda automática (pedido dele: "legenda azul automática perfeita, tudo autônomo, para editar quando o Claude acabar").
     Tudo no próprio computador, sem Claude: 1) ed:words ouve a fala do vídeo exportado, palavra por palavra (whisper); 2) a tela desenha cada estado da legenda;
     3) ed:caps coloca as imagens por cima do vídeo, no tempo de cada palavra, e salva em Downloads. O vídeo original da linha do tempo nunca é alterado. ---------- */
  const inJob=f=>typeof f=='string'&&path.resolve(f).indexOf(path.resolve(OUT())+path.sep)===0&&fs.existsSync(f);
  const toDl=out=>{try{const dd=require('electron').app.getPath('downloads'),ext=path.extname(out),bn=path.basename(out,ext);let tgt=path.join(dd,bn+ext),n=2;while(fs.existsSync(tgt)&&n<200)tgt=path.join(dd,bn+' ('+(n++)+')'+ext);fs.copyFileSync(out,tgt);return tgt}catch{return''}};
  ipcMain.handle('ed:words',async(e,{id,file})=>{try{
    if(!inJob(file))return{ok:false,error:'Não achei o vídeo exportado.'};if(!ffOk())return{ok:false,error:'O programa de edição ainda não está instalado.'};if(!(H.vz&&H.vz.ready()))return{ok:false,need:'voz',error:'O reconhecimento de voz ainda não está instalado.'};
    const wc=e.sender,ev=(pct,txt)=>send(wc,'av:evt',{k:'job',id:String(id||''),pct:Math.max(0,Math.min(100,Math.round(pct))),txt});
    const pr=await probe(file);if(!pr||!pr.audio)return{ok:false,error:'O vídeo não tem som para legendar.'};
    const tag='sl-cap-'+Date.now(),wav=path.join(H.vz.tmp(),tag+'.wav'),of=path.join(H.vz.tmp(),tag);
    const r0=await ff(['-y','-i',file,'-vn','-ac','1','-ar','16000','-c:a','pcm_s16le',wav]);if(!r0.ok)return{ok:false,error:'Não consegui ler o som do vídeo.'};
    ev(2,'Ouvindo a fala…');
    const r=await H.vz.run(['-f',wav,'-oj','-of',of,'-ml','1','-sow','-np','-pp','--prompt','Professor, slides, aulas, apostilas, provas, robótica, informática, programação, biologia. Clique em Saiba mais.'],{timeout:1800000,onPct:p=>ev(Math.max(2,p),'Ouvindo a fala…')});
    try{fs.rmSync(wav,{force:true})}catch{}
    let words=[];try{const jj=JSON.parse(fs.readFileSync(of+'.json','utf8'));words=(jj.transcription||[]).map(x=>({t:H.vz.fixTerms(String(x.text||'').trim()),a:(x.offsets&&x.offsets.from||0)/1000,b:(x.offsets&&x.offsets.to||0)/1000})).filter(x=>x.t&&!/^[\[(].*[\])]$/.test(x.t))}catch{}
    try{fs.rmSync(of+'.json',{force:true})}catch{}
    if(!words.length)return{ok:false,error:r&&r.ok?'Não ouvi fala neste vídeo (pode ser só música).':(r&&r.error)||'Não consegui transcrever a fala.'};
    return{ok:true,words,dur:pr.dur||0,w:pr.w||0,h:pr.h||0}}catch(x){return{ok:false,error:String(x&&x.message||x)}}});
  ipcMain.handle('ed:caps',async(e,{id,file,caps,blank,top,dest,plain,cta})=>{
    id=String(id||Date.now());const wc=e.sender,j={ps:[],canceled:0};J.set(id,j);const reg=p=>j.ps.push(p),ev=(pct,txt)=>send(wc,'av:evt',{k:'job',id,pct:Math.max(0,Math.min(100,Math.round(pct))),txt});
    const fail=m=>{J.delete(id);return{ok:false,error:m,canceled:j.canceled}};
    try{if(!inJob(file))return fail('Não achei o vídeo exportado.');
      if(plain){J.delete(id);const sv=dest=='downloads'?toDl(file):'';return{ok:true,id,out:file,name:path.basename(file),saved:sv}}
      if(!ffOk())return fail('O programa de edição ainda não está instalado.');
      const jd=path.dirname(file),cd=path.join(jd,'caps');fs.rmSync(cd,{recursive:true,force:true});fs.mkdirSync(cd,{recursive:true});
      const dec=d=>{const m=/^data:image\/png;base64,([A-Za-z0-9+\/=]+)$/.exec(String(d||''));return m?Buffer.from(m[1],'base64'):null};
      const bb=dec(blank);if(!bb)return fail('Legenda inválida.');fs.writeFileSync(path.join(cd,'b.png'),bb);
      let txt='ffconcat version 1.0\n',n=0,last='b.png',tot=0,real=0;
      for(const c of (Array.isArray(caps)?caps:[]).slice(0,8000)){const d=+c.b-+c.a;if(!(d>0.001)||!isFinite(d))continue;let f='b.png';if(c.d){const b=dec(c.d);if(b){f='c'+(n++)+'.png';fs.writeFileSync(path.join(cd,f),b);real++}}txt+="file '"+f+"'\nduration "+d.toFixed(3)+'\n';last=f;tot+=d}
      if(!real)return fail('Não há legenda para colocar.');txt+="file '"+last+"'\n";const lf=path.join(cd,'l.txt');fs.writeFileSync(lf,txt);
      /* chamada animada (CTA): poucas imagens, repetidas na ordem da lista (entrada + setinha balançando) */
      let lf2='',Y2=0;if(cta&&Array.isArray(cta.imgs)&&Array.isArray(cta.seq)&&cta.imgs.length&&cta.seq.length){const nm=[];cta.imgs.slice(0,400).forEach((d,i)=>{const b=dec(d);if(b){fs.writeFileSync(path.join(cd,'k'+i+'.png'),b);nm[i]='k'+i+'.png'}});
        let t2='ffconcat version 1.0\n',l2='b.png',n2=0;for(const q of cta.seq.slice(0,20000)){const d=+q.b-+q.a;if(!(d>0.001)||!isFinite(d))continue;const f=q.i>=0&&nm[q.i]?nm[q.i]:'b.png';if(f!='b.png')n2++;t2+="file '"+f+"'\nduration "+d.toFixed(3)+'\n';l2=f}
        if(n2){t2+="file '"+l2+"'\n";lf2=path.join(cd,'l2.txt');fs.writeFileSync(lf2,t2);Y2=Math.max(0,Math.round(+cta.top||0))}}
      const pr=await probe(file),ext=path.extname(file),tmp=path.join(jd,'legenda-'+Date.now()+ext),Y=Math.max(0,Math.round(+top||0)),CRF=pr.h>=1440||pr.w>=2560?'20':'19';
      ev(2,'Colocando a legenda…');
      const r=await ff(['-y','-i',file,'-f','concat','-safe','0','-i',lf].concat(lf2?['-f','concat','-safe','0','-i',lf2]:[],['-filter_complex',lf2?'[1:v]format=rgba[c];[2:v]format=rgba[k];[0:v][k]overlay=0:'+Y2+':eof_action=pass:format=auto[v1];[v1][c]overlay=0:'+Y+':eof_action=pass:format=auto[v]':'[1:v]format=rgba[c];[0:v][c]overlay=0:'+Y+':eof_action=pass:format=auto[v]']).concat(['-map','[v]','-map','0:a?','-c:v','libx264','-preset','veryfast','-crf',CRF,'-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',tmp]),{reg,onTime:t=>ev(2+Math.min(1,t/((pr.dur||tot)||1))*97,'Colocando a legenda…')});
      try{fs.rmSync(cd,{recursive:true,force:true})}catch{}
      if(process.env.SL_FFDBG&&!r.ok)try{fs.writeFileSync(process.env.SL_FFDBG,txt+'\n----\n'+(r.err||''))}catch{}
      if(j.canceled){try{fs.rmSync(tmp,{force:true})}catch{}return fail('Parado.')}
      if(!r.ok||!fs.existsSync(tmp)){try{fs.rmSync(tmp,{force:true})}catch{}return fail('Não consegui colocar a legenda no vídeo.')}
      /* o vídeo com legenda fica com o nome que ele escolheu */
      fs.rmSync(file,{force:true});fs.renameSync(tmp,file);J.delete(id);ev(100,'Pronto');
      const saved=dest=='downloads'?toDl(file):'';return{ok:true,id,out:file,name:path.basename(file),saved,n:real}}catch(x){try{J.delete(id)}catch{}return{ok:false,error:String(x&&x.message||x),canceled:j.canceled}}});
  ipcMain.handle('usage:get',()=>USO.refresh());
  /* v63.124: copiar imagem da pagina para a area de transferencia (cola direto no ChatGPT) */
  ipcMain.handle('clip:img',async(_,{url,data})=>{try{const{clipboard,nativeImage,net}=require('electron');let buf,ct='';
    if(data&&/^data:image\/(png|jpe?g);base64,/i.test(data)){clipboard.writeImage(nativeImage.createFromDataURL(data));return{ok:true}}
    const u=String(url||data||'');if(/^data:/i.test(u)){const m=/^data:([^;,]+)(;base64)?,(.*)$/i.exec(u);if(!m)return{ok:false};ct=m[1];buf=m[2]?Buffer.from(m[3],'base64'):Buffer.from(decodeURIComponent(m[3]))}
    else{const r=await net.fetch(u);if(!r.ok)return{ok:false};ct=r.headers.get('content-type')||'';buf=Buffer.from(await r.arrayBuffer())}
    if(/png|jpe?g/i.test(ct)){const im=nativeImage.createFromBuffer(buf);if(!im.isEmpty()){clipboard.writeImage(im);return{ok:true}}}
    return{ok:false,conv:'data:'+(ct||'image/webp')+';base64,'+buf.toString('base64')}}catch(e){return{ok:false,error:String(e.message||e)}}});

  /* nome no padrao do usuario: "Cv 21 Som Pro editado" */
  function outName(nm){const base=nm.replace(/\.[^.]+$/,'');const m=/cv[\s_\-]*(\d+)[\s_\-]+(?:som[\s_\-]+)?([^\s_\-]+)[\s_\-]+som/i.exec(base)||/cv[\s_\-]*(\d+)[\s_\-]+som[\s_\-]+([^\s_\-]+)/i.exec(base);
    if(m)return'Cv '+m[1]+' Som '+m[2].charAt(0).toUpperCase()+m[2].slice(1).toLowerCase()+' editado';return base.replace(/[_]+/g,' ').trim()+' editado'}
  const J=new Map();
  function ff(args,o){o=o||{};return new Promise(res=>{let er='',p;try{p=spawn(ffExe(),args,{windowsHide:true})}catch(x){return res({ok:false,err:String(x.message||x)})}
    if(o.reg)o.reg(p);p.stderr.on('data',d=>{er+=d;if(er.length>200000)er=er.slice(-100000);if(o.onTime){const m=String(d).match(/time=(\d+):(\d+):(\d+\.?\d*)/g);if(m){const t=m[m.length-1].match(/(\d+):(\d+):(\d+\.?\d*)/);o.onTime(+t[1]*3600+ +t[2]*60+ +t[3])}}});
    p.on('error',x=>res({ok:false,err:String(x.message||x)}));p.on('close',c=>res({ok:c===0,err:er,code:c}))})}
  const probe=async f=>{const r=await ff(['-hide_banner','-i',f]);const m=/Duration:\s*(\d+):(\d+):(\d+\.?\d*)/.exec(r.err||'');const vm=/Stream #\d+:\d+.*Video:.*?\b(\d{2,5})x(\d{2,5})\b/.exec(r.err||''),rot=/rotat(?:e\s*:\s*|ion of\s*)(-?\d+)/.exec(r.err||''),sw=rot&&Math.abs(+rot[1])%180==90;return{w:vm?+(sw?vm[2]:vm[1]):0,h:vm?+(sw?vm[1]:vm[2]):0,dur:m?+m[1]*3600+ +m[2]*60+ +m[3]:0,video:/Stream #\d+:\d+.*Video:/.test(r.err||'')&&!/Video:\s*(mjpeg|png)/.test(r.err||''),audio:/Stream #\d+:\d+.*Audio:/.test(r.err||'')}};

  const AC=require('./acut.js');
  /* le o wav de 16 kHz mono (16 bits) como numeros de -1 a 1 */
  function readWav(f){const b=fs.readFileSync(f);let p=12,off=-1,len=0;while(p+8<=b.length){const id=b.toString('ascii',p,p+4),sz=b.readUInt32LE(p+4);if(id=='data'){off=p+8;len=Math.min(sz,b.length-off);break}p+=8+sz+(sz&1)}if(off<0)return null;const n=len>>1,x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=b.readInt16LE(off+i*2)/32768;return x}
  const cleanTxt=t=>String(t||'').replace(/\[[^\]]*\]/g,' ').replace(/\s+/g,' ').trim();
  ipcMain.handle('av:cancel',(_,{id})=>{const j=J.get(String(id));if(j){j.canceled=1;for(const p of j.ps)kill(p)}return{ok:true}});
  ipcMain.handle('av:job',async(e,{id,kind,file,norm})=>{
    id=String(id||Date.now());const wc=e.sender;const j={ps:[],canceled:0};J.set(id,j);const reg=p=>j.ps.push(p);
    const ev=(pct,txt)=>send(wc,'av:evt',{k:'job',id,pct:Math.max(0,Math.min(100,Math.round(pct))),txt});
    const fail=m=>{J.delete(id);return{ok:false,error:m,canceled:j.canceled}};
    try{
      if(typeof file!='string'||!isM(file)||!fs.existsSync(file))return fail('Não achei o arquivo.');
      if(!ffOk())return fail('O programa de edição ainda não está instalado.');
      const needV=kind=='clean'||kind=='text'||kind=='srt';if(needV&&!(H.vz&&H.vz.ready()))return fail('O reconhecimento de voz ainda não está instalado.');
      const name=path.basename(file),base=outName(name),jd=path.join(OUT(),id);fs.mkdirSync(jd,{recursive:true});
      const pr=await probe(file);if(!pr.audio)return fail('Este arquivo não tem áudio.');
      const wav=path.join(H.vz?H.vz.tmp():os.tmpdir(),'sl-av-'+id+'.wav');
      const toWav=async()=>{ev(3,'Extraindo o áudio…');const r=await ff(['-y','-i',file,'-vn','-ac','1','-ar','16000','-c:a','pcm_s16le',wav],{reg,onTime:t=>ev(3+Math.min(12,t/(pr.dur||1)*12),'Extraindo o áudio…')});if(!r.ok)throw new Error('Não consegui ler o áudio deste arquivo.')};
      const rmWav=()=>{try{fs.rmSync(wav,{force:true})}catch{}};
      if(kind=='norm'){ev(5,'Padronizando o volume…');const ext=pr.video?'.mp4':'.mp3';const out=path.join(jd,base.replace(/ editado$/,' padronizado')+ext);
        const a=pr.video?['-y','-i',file,'-af','loudnorm=I=-14:TP=-1.5:LRA=11','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',out]:['-y','-i',file,'-af','loudnorm=I=-14:TP=-1.5:LRA=11','-c:a','libmp3lame','-q:a','2',out];
        const r=await ff(a,{reg,onTime:t=>ev(5+t/(pr.dur||1)*93,'Padronizando o volume…')});if(j.canceled)return fail('Parado.');if(!r.ok)return fail('Não consegui padronizar o volume.');J.delete(id);ev(100,'Pronto');return{ok:true,id,name:path.basename(out),out,dur0:pr.dur}}
      if(kind=='text'){await toWav();ev(15,'Transcrevendo…');const r=await H.vz.run(['-f',wav,'-nt','-np','-pp','--prompt','Certo. Chat, upsell, downsell, front, hook, copy, criativo, checkout, pixel, Shark Lab, Cakto, Facebook.'],{reg,onPct:p=>ev(15+p*.84,'Transcrevendo…')});rmWav();if(j.canceled)return fail('Parado.');if(!r.ok)return fail(r.error||'Não consegui transcrever.');
        let t=H.vz.fixTerms(String(r.out||'').replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean).join(' ').replace(/\s+/g,' ').trim());
        if(!t)return fail('Não ouvi fala neste arquivo.');const ss=t.split(/(?<=[.!?…])\s+/),pa=[];for(let i=0;i<ss.length;i+=3)pa.push(ss.slice(i,i+3).join(' '));J.delete(id);ev(100,'Pronto');return{ok:true,id,text:pa.join('\n\n'),dur0:pr.dur}}
      if(kind=='srt'){await toWav();ev(15,'Criando as legendas…');const of=path.join(jd,'leg');const r=await H.vz.run(['-f',wav,'-osrt','-of',of,'-ml','42','-sow','-np','-pp','--prompt','Certo. Chat, upsell, downsell, front, hook, copy, criativo, checkout, pixel, Shark Lab, Cakto, Facebook.'],{reg,onPct:p=>ev(15+p*.84,'Criando as legendas…')});rmWav();if(j.canceled)return fail('Parado.');if(!r.ok||!fs.existsSync(of+'.srt'))return fail(r.error||'Não consegui criar as legendas.');
        let s=fs.readFileSync(of+'.srt','utf8');s=H.vz.fixTerms(s);const out=path.join(jd,base.replace(/ editado$/,'')+'.srt');fs.writeFileSync(out,s);try{fs.rmSync(of+'.srt',{force:true})}catch{}J.delete(id);ev(100,'Pronto');return{ok:true,id,name:path.basename(out),out,dur0:pr.dur}}
      if(kind=='clean'){await toWav();ev(16,'Ouvindo a fala…');const of=path.join(jd,'pal');
        const r=await H.vz.run(['-f',wav,'-oj','-of',of,'-ml','1','-sow','-np','-pp','--prompt','Certo. Chat, upsell, downsell, front, hook, copy, criativo, checkout, pixel, Shark Lab, Cakto, Facebook.'],{reg,onPct:p=>ev(16+p*.5,'Ouvindo a fala…')});if(j.canceled){rmWav();return fail('Parado.')}
        let words=[];try{const jj=JSON.parse(fs.readFileSync(of+'.json','utf8'));words=(jj.transcription||[]).map(x=>({t:String(x.text||'').trim(),a:(x.offsets&&x.offsets.from||0)/1000,b:(x.offsets&&x.offsets.to||0)/1000})).filter(x=>x.t&&!/^\[.*\]$/.test(x.t))}catch{}
        try{fs.rmSync(of+'.json',{force:true})}catch{}
        ev(68,'Medindo cada pausa…');const sam=readWav(wav);rmWav();
        if(!sam||sam.length<1600)return fail('Não consegui ler o áudio.');
        const an=AC.analyze(sam,16000),P=AC.plan(an,words);if(!P.keep.length)return fail(P.warn&&P.warn[0]||'Não sobrou fala depois da limpeza.');
        const segs=P.keep,N=segs.length,f=n=>n.toFixed(3);let fc='';
        for(let k=0;k<N;k++){const[a,b]=segs[k],d=b-a,fi=k==0?.005:.012,fo=k==N-1?.03:.012;fc+=`[0:a]atrim=start=${f(a)}:end=${f(b)},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=${fi},afade=t=out:st=${f(Math.max(0,d-fo))}:d=${fo}[a${k}];`;if(pr.video)fc+=`[0:v]trim=start=${f(a)}:end=${f(b)},setpts=PTS-STARTPTS[v${k}];`}
        fc+=pr.video?segs.map((_,k)=>`[v${k}][a${k}]`).join('')+`concat=n=${N}:v=1:a=1[vo][ao0];`:segs.map((_,k)=>`[a${k}]`).join('')+`concat=n=${N}:v=0:a=1[ao0];`;
        fc+=norm?`[ao0]loudnorm=I=-14:TP=-1.5:LRA=11[ao]`:`[ao0]anull[ao]`;
        const sf=path.join(jd,'f.txt');fs.writeFileSync(sf,fc);const iext=path.extname(file).toLowerCase(),AEXT=iext=='.wav'?'.wav':(iext=='.m4a'||iext=='.aac')?'.m4a':'.mp3',ext=pr.video?'.mp4':AEXT;const out=path.join(jd,base+ext);
        const a=['-y','-i',file,'-filter_complex_script',sf].concat(pr.video?['-map','[vo]','-map','[ao]','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart']:['-map','[ao]'].concat(ext=='.wav'?['-c:a','pcm_s16le']:ext=='.m4a'?['-c:a','aac','-b:a','192k']:['-c:a','libmp3lame','-b:a','192k']),[out]);
        const tot=segs.reduce((s,x)=>s+x[1]-x[0],0);ev(72,'Cortando e montando…');
        const r2=await ff(a,{reg,onTime:t=>ev(68+Math.min(1,t/(tot||1))*31,'Cortando e montando…')});try{fs.rmSync(sf,{force:true})}catch{}
        if(j.canceled)return fail('Parado.');if(!r2.ok)return fail('Não consegui montar o arquivo editado.');
        J.delete(id);ev(100,'Pronto');return{ok:true,id,name:path.basename(out),out,dur0:pr.dur,dur1:tot,cuts:P.stats.cuts,fill:P.stats.fill,rep:P.stats.rep,noise:P.stats.noise,tails:P.stats.tails,warn:P.warn||[]}}
      return fail('Ação inválida.');
    }catch(x){try{J.delete(id)}catch{}return{ok:false,error:String(x&&x.message||x),canceled:j.canceled}}});

  /* "Baixar": o usuario escolhe onde salvar */
  /* v63.116: FinCut — projetos, capa, biblioteca de Downloads */
  const FINF=()=>path.join(H.userData(),'fincut.json');
  ipcMain.handle('fin:load',()=>{try{return fs.readFileSync(FINF(),'utf8')}catch{return''}});
  ipcMain.handle('fin:save',(_,{json})=>{try{if(typeof json!='string'||json.length>40e6)return{ok:false};fs.writeFileSync(FINF()+'.tmp',json);fs.renameSync(FINF()+'.tmp',FINF());return{ok:true}}catch(x){return{ok:false,error:String(x.message||x)}}});
  ipcMain.handle('fin:downloads',()=>{try{const dd=require('electron').app.getPath('downloads');const L=[];for(const n of fs.readdirSync(dd)){const p=path.join(dd,n);if(!isM(p))continue;let st;try{st=fs.statSync(p)}catch{continue}if(!st.isFile())continue;L.push({path:p,name:n,size:st.size,t:st.mtimeMs,video:VID.test(p)?1:0})}L.sort((a,b)=>b.t-a.t);return{ok:true,dir:dd,files:L.slice(0,300)}}catch(x){return{ok:false,error:String(x.message||x)}}});
  ipcMain.handle('fin:cover',async(_,{file,t})=>{try{if(typeof file!='string'||!isM(file)||!fs.existsSync(file)||!ffOk())return{ok:false};const jd=path.join(OUT(),'cv'+Date.now()+Math.random().toString(36).slice(2,6));fs.mkdirSync(jd,{recursive:true});const o=path.join(jd,'c.jpg');
    const r=await ff(['-y','-ss',String(Math.max(0,+t||0).toFixed(2)),'-i',file,'-frames:v','1','-vf','scale=480:-2','-q:v','5',o]);let data='';if(r.ok&&fs.existsSync(o))data='data:image/jpeg;base64,'+fs.readFileSync(o).toString('base64');try{fs.rmSync(jd,{recursive:true,force:true})}catch{}return data?{ok:true,data}:{ok:false}}catch(x){return{ok:false}}});
  ipcMain.handle('fin:reveal',(_,{file})=>{try{if(typeof file=='string'&&fs.existsSync(file)){require('electron').shell.showItemInFolder(file);return{ok:true}}return{ok:false}}catch{return{ok:false}}});
  ipcMain.handle('av:save',async(_,{out,name})=>{try{if(typeof out!='string'||path.resolve(out).indexOf(path.resolve(OUT()))!==0||!fs.existsSync(out))return{ok:false,error:'Arquivo não encontrado.'};
    const r=await H.dialog.showSaveDialog(H.win(),{title:'Salvar',defaultPath:String(name||path.basename(out)).replace(/[\\/:*?"<>|]/g,' ')});if(r.canceled||!r.filePath)return{ok:false,canceled:1};
    fs.copyFileSync(out,r.filePath);return{ok:true,path:r.filePath}}catch(e){return{ok:false,error:String(e.message||e)}}});
  ipcMain.handle('av:saveText',async(_,{text,name})=>{try{const r=await H.dialog.showSaveDialog(H.win(),{title:'Salvar',defaultPath:String(name||'texto.txt').replace(/[\\/:*?"<>|]/g,' ')});if(r.canceled||!r.filePath)return{ok:false,canceled:1};fs.writeFileSync(r.filePath,String(text||''),'utf8');return{ok:true}}catch(e){return{ok:false,error:String(e.message||e)}}});
  // limpa saidas antigas (mais de 3 dias)
  setTimeout(()=>{try{const d=OUT();for(const n of fs.readdirSync(d)){const p=path.join(d,n);if(Date.now()-fs.statSync(p).mtimeMs>3*864e5)fs.rmSync(p,{recursive:true,force:true})}}catch{}},8000);
  return{outName,plan:AC.plan};
};
