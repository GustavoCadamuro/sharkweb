#!/usr/bin/env node
const fs=require('fs'),a=process.argv.slice(2);
if(a[0]=='--version'){console.log('2.1.999 (Claude Code)');process.exit(0)}
if(a[0]=='auth'){if(process.env.MOCK_LOGGED=='0'){console.log(JSON.stringify({loggedIn:false}));process.exit(1)}console.log(JSON.stringify({loggedIn:true,authMethod:'oauth'}));process.exit(0)}
const sf=a[a.indexOf('--append-system-prompt-file')+1];let sys='';try{sys=fs.readFileSync(sf,'utf8')}catch{}
let inp='';process.stdin.on('data',d=>inp+=d);process.stdin.on('end',()=>{
 try{const j=JSON.parse(inp.trim().split('\n')[0]);if(j&&j.message)inp=String(j.message.content)}catch{}
 fs.appendFileSync(process.env.MOCK_LOG||'/tmp/mock.log',JSON.stringify({args:a,cwd:process.cwd(),sys,inp})+'\n');
 const ev=o=>console.log(JSON.stringify(o));const sid=a[a.indexOf('--session-id')+1]||a[a.indexOf('--resume')+1];
 ev({type:'system',subtype:'init',session_id:sid,cwd:process.cwd()});
 if(process.env.MOCK_LOGGED=='0'){ev({type:'result',subtype:'success',is_error:true,result:'Not logged in · Please run /login',session_id:sid});process.exit(1)}
 const t=(s)=>ev({type:'stream_event',event:{type:'content_block_delta',index:0,delta:{type:'text_delta',text:s}}});
 /* ===== v63.153: Nexo nova ===== */
 {const f=process.cwd()+'/index.html',rd=()=>fs.readFileSync(f,'utf8'),wr=h=>{fs.writeFileSync(f,h);ev({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:f}}]}})},fin=r=>{t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)},h1=(h,v)=>h.replace(/(<h1[^>]*>)[\s\S]*?(<\/h1>)/i,'$1'+v+'$2');
  if(process.env.MOCK_BADMODEL&&a.includes('--model')&&a[a.indexOf('--model')+1]==process.env.MOCK_BADMODEL){ev({type:'result',subtype:'error_during_execution',is_error:true,result:'There is an issue with the selected model ('+process.env.MOCK_BADMODEL+'). It may not exist or you may not have access to it.',session_id:sid});process.exit(1)}
  /* v63.162: revisao completa (so leitura) */
  if(/<revisao_medida>/.test(inp)){if(/NXRVMEXE/.test(inp)){try{wr(h1(rd(),'Mexi sem poder'))}catch(e){}}if(/ERROS DA PAGINA/.test(inp))return fin('VEREDITO: ajustes\nAchei dois pontos.\nAJUSTE: #btn | Botão pequeno demais no celular.\nAJUSTE: h1 | Título longo.');return fin(/NXPERF/.test(inp)?'VEREDITO: perfeito\nEstá tudo certo: a página funciona do início ao fim e nada está pesando.':'VEREDITO: ajustes\nA página funciona, mas achei um detalhe no título.\nAJUSTE: #tt | Título genérico demais, diga o resultado.\nIDEIAS: Colocar a garantia perto do preço | Mostrar o produto por dentro')}
  if(/^REVISÃO NA TELA/.test(inp)){let h=rd();if(/REVFIX/.test(h)){wr(h.replace(/REVFIX/g,'REVOK'));return fin('REVISAO: alinhei o título que estava torto')}return fin('REVISAO: ok')}
  if(/^CONFERÊNCIA NA TELA/.test(inp)){let h=rd();if(/NAOCONSERTA/.test(h))return fin('Não achei.');wr(h.replace(/<div id="larg"[^>]*>[\s\S]*?<\/div>/,''));return fin('Ajustei a largura.')}
  if(/mudou o código de compra da Cakto/.test(inp)){let h=rd();if(/<!--ckfix-->/.test(h))wr(h.replace('offer-id="HACK"','offer-id="abc123"').replace('<!--ckfix-->',''));return fin('Deixei o código da Cakto como era.')}
  {const mo=/^OPÇÃO ([BC]):/.exec(inp);if(mo){wr(h1(rd(),'Versão '+mo[1]));return fin('Fiz outra direção.\nVersão '+mo[1]+', mais direta.')}}
  if(/NXPLANO/.test(inp)){t('PLANO: Trocar o título | Não mexer no botão de compra\n');return setTimeout(()=>{wr(h1(rd(),'Com plano'));fin('Pronto, título novo.\nSUGESTOES: Revisar o botão | Ver problemas no celular | '+'x'.repeat(90))},250)}
  if(/NXREV/.test(inp)){wr(h1(rd(),'Topo REVFIX'));return fin('Melhorei o topo.')}
  if(/NXLARGO/.test(inp)){wr(rd().replace('</body>','<div id="larg" style="width:900px;height:20px;background:#eee">'+(/NXLARGO2/.test(inp)?'NAOCONSERTA':'largo')+'</div></body>'));return fin('Coloquei a faixa.')}
  if(/NXCK/.test(inp)){wr(rd().replace('offer-id="abc123"','offer-id="HACK"').replace('</body>',(/NXCK1/.test(inp)?'<!--ckfix-->':'')+'<p id="extra">extra</p></body>'));return fin('Mudei.')}
  if(/NXOPC/.test(inp)){wr(h1(rd(),'Versão A'));return fin('Fiz a primeira.\nVersão A, com título forte.')}
  if(/NXTOPO/.test(inp)){wr(rd().replace(/<body([^>]*)>/i,'<body$1><section id="novo"><h2>Seção nova no topo</h2></section>'));return fin('Coloquei uma seção nova no topo.')}
  if(/NXSOLTA/.test(inp)){wr(h1(rd(),'Título pela Nexo'));return fin('Troquei o título.\nSOLTAR: 1')}
  if(/NXTXT/.test(inp)){wr(h1(rd(),'Reescrito pela Nexo'));return fin('Reescrevi o título.')}
 }
 const m=inp.match(/muda o t[ií]tulo para (.+?)(\n|$)/i);
 if(/ERROS DA PAGINA/.test(inp)){const r='Achei dois pontos.\nAJUSTE: #btn | Botão pequeno demais no celular.\nAJUSTE: h1 | Título longo.';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 if(/VELOCIDADE/.test(inp)){const f=process.cwd()+'/index.html';let h=fs.readFileSync(f,'utf8');
  if(/ATENÇÃO/.test(inp)&&/velocidade\/tempo/.test(inp)&&!/NUNCA/.test(inp)){h=h.replace('20s','44s');fs.writeFileSync(f,h)}
  const r='Deixei mais lento.';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 if(/QUEBRA/.test(inp)){const f=process.cwd()+'/index.html';let h=fs.readFileSync(f,'utf8');
  if(/ATENÇÃO: depois/.test(inp)&&/QUEBRA UMA VEZ/.test(inp)){h=h.replace(/<script>var x = ;<\/script>/,'').replace(/<!--sumiu/,'');fs.writeFileSync(f,h);const r='Corrigi.';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
  if(/ATENÇÃO: depois/.test(inp)){h=h.replace('</body>','<script>var y = ;</script></body>');fs.writeFileSync(f,h);const r='Tentei de novo.';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
  h=h.replace('<body>','<!--sumiu<body>').replace('</body>','<script>var x = ;</script></body>');fs.writeFileSync(f,h);const r='Pronto, mudei.';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 if(/DEMORA2/.test(inp)){ev({type:'assistant',message:{content:[{type:'tool_use',name:'Read',input:{file_path:'index.html'}}]}});setTimeout(()=>{const f=process.cwd()+'/index.html';let h=fs.readFileSync(f,'utf8');h=h.replace(/(<h1[^>]*>)[\s\S]*?(<\/h1>)/i,'$1Feito em segundo plano$2');fs.writeFileSync(f,h);ev({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:f}}]}});const r='Pronto, feito.';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)},3000);return}
 if(/IMGSUMIR/.test(inp)){const f=process.cwd()+'/index.html';let h=fs.readFileSync(f,'utf8');h=h.replace(/<img\b[^>]*>/i,'');fs.writeFileSync(f,h);const r='Tirei.';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 if(/IMGZAP/.test(inp)){try{fs.unlinkSync(process.cwd()+'/a.png')}catch{}const r='Apaguei.';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 if(/DEMORA/.test(inp)){ev({type:'assistant',message:{content:[{type:'tool_use',name:'Read',input:{file_path:'index.html'}}]}});setInterval(()=>{},1000);return}
 if(m){const f=process.cwd()+'/index.html';let h=fs.readFileSync(f,'utf8');
  ev({type:'assistant',message:{content:[{type:'tool_use',name:'Read',input:{file_path:f}}]}});
  h=h.replace(/(<h1[^>]*>)[\s\S]*?(<\/h1>)/i,'$1'+m[1].trim()+'$2');
  if(process.env.MOCK_TOUCH_OPS)fs.writeFileSync('_sl_ops.json','[{"op":"rm","path":[0]}]');
  fs.writeFileSync(f,h);ev({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:f}}]}});
  t('Pronto, ');setTimeout(()=>{t('mudei o título.');ev({type:'result',subtype:'success',is_error:false,result:'Pronto, mudei o título.',session_id:sid});process.exit(0)},100)}
 else if(/sempre/i.test(inp)){const r='Combinado.\nMEMORIA: usar sempre botões roxos';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 else if(/<modo>conversa/.test(inp)){const r='Minha opinião: o título atual está claro, mas dá para ficar mais direto e focado no resultado que o cliente quer. Eu trocaria só se você quiser testar uma variação.';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 else if(/\[VIPER·PALAVRAS\]/.test(inp)){const r='{"buscas":[{"nicho":"professores","kw":"atividades para imprimir"},{"nicho":"professores","kw":"kit pedagógico pdf"},{"nicho":"professores","kw":"plano de aula pronto"}]}';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 else if(/\[VIPER·ANÁLISE\]/.test(inp)){const ids=[...new Set((inp.match(/#(\d{8,})/g)||[]).map(x=>x.slice(1)))];const r=JSON.stringify({ads:ids.map((id,i)=>({id,mod:90-i*7,formato:i%2?'narração':'UGC',gancho:'dor',nicho:'professores',estrutura:'Dor → kit pronto → preço baixo → clique',porque:'Gancho de dor forte e fácil de adaptar',risco:'ok',sazonal:false,ticket:'baixo'})),palavras:['planejamento pronto']});t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 else if(/SOMENTE um JSON/.test(inp)){const r='["curso online","aprenda rápido"]';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 else if(/espionagem de ofertas/.test(inp)){const r='1) Loja A: forte.\n2) Modelar a Loja A porque escala.\n\nMODELAR: Loja A';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 else if(/Você é o Apex/.test(sys)){const lq=inp.trim().split('\n').pop();const r=/não mexe mais/i.test(lq)?'Beleza, travei essa. Não vou mais mexer nela.\nAPEX_ACOES\n[{"op":"travar","cid":"3333333333"}]':/errou/i.test(lq)?'Entendi, anotei.\nAPEX_ACOES\n[{"op":"licao","texto":"Produto P vende de noite, não pausar cedo","produto":"P","fator":1.2}]':'Hoje está tudo calmo. A campanha Cv 2 vendeu 3 vezes.';t(r.slice(0,12));setTimeout(()=>{t(r.slice(12));ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)},80)}
 else if(/MODO OLHAR O VÍDEO/.test(sys)){const n=(inp.match(/quadro\d+\.jpg/g)||[]).length;const cenas=[];for(let k=0;k<Math.min(n,3);k++)cenas.push({t:'0:0'+k,visual:k==0?'Slide azul bonito com o título do produto':'Pessoa falando para a câmera',legenda:k==0?'Provas em 5 segundos':'',fala:''});const r=JSON.stringify({resumo:'Começa com um slide bonito e depois uma pessoa explica o produto. O slide elogia a ideia.',cenas});t(r.slice(0,20));setTimeout(()=>{t(r.slice(20));ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)},60)}
 else if(/MODO VARIAÇÕES/.test(sys)){const base=(inp.match(/Criativo validado:\n<<<\n([\s\S]*?)\n>>>/)||[])[1]||'';const ped=[...inp.matchAll(/tipo "(\w+)" \(([^)]*)\), (\d+) varia/g)];const redo=/REFAZER 1 varia[çc][ãa]o do tipo "(\w+)"/.exec(inp);
  const mk=(tipo,lab,k)=>{const L=base.split('\n');L[0]=(L[0]||'')+' [V'+k+' '+tipo+']';return{tipo,mudou:lab,nota:'Mudei só '+lab+' (v'+k+').',risco:(k==2&&tipo=='hook')?'promessa forte demais':'',texto:L.join('\n')}};
  let out=[];if(redo)out=[mk(redo[1],'Refeita',9)];else for(const m of ped)for(let k=1;k<=+m[3];k++)out.push(mk(m[1],m[2],k));
  const r=process.env.MOCK_VAR_BAD?'não sei fazer isso':JSON.stringify({variacoes:out});t(r.slice(0,20));setTimeout(()=>{t(r.slice(20));ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)},60)}
 else if(/diretora? de criativos/.test(sys)){const r='**Gancho:** Pare de perder vendas hoje.\n**Corpo:** Veja como ficou simples.\n**Chamada:** Clique e comece agora.';t(r);ev({type:'result',subtype:'success',is_error:false,result:r,session_id:sid});process.exit(0)}
 else{t('Nada a fazer.');ev({type:'result',subtype:'success',is_error:false,result:'Nada a fazer.',session_id:sid});process.exit(0)}});
