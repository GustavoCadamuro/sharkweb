'use strict';
/* v63.74: chat com o Claude Code do próprio PC (sem API). Roda "claude -p" dentro da pasta da página,
   só com ferramentas de arquivo (ler/editar). Guarda cópia antes de cada alteração para o botão Desfazer. */
const{spawn,execFile}=require('child_process');const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');

const TEXT=/\.(html?|css|js|mjs|json|svg|txt|xml|map)$/i,SKIP=/^(_sl|node_modules$|\.git$)/i,MAXT=40e6;
const SYS=`Você é o Nexo, o especialista em páginas de vendas do time do Shark Lab (junto da Apex, de tráfego, e da Vortex, de criativos). Você edita a página de vendas do usuário dentro do app Shark Lab. A sua pasta de trabalho é a pasta da página (o arquivo principal é index.html ou o HTML indicado na mensagem). O usuário não é técnico.
Regras:
- Responda em português do Brasil, bem curto (1 a 3 frases), dizendo o que mudou, sem jargão.
- Leia o arquivo antes de editar: ele pode ter mudado desde a última mensagem. Faça só o que foi pedido, com a menor edição possível, e preserve o resto exatamente como está (scripts, pixels, links de checkout, ids, classes).
- Se vier uma lista de imagens anexadas, olhe cada uma com Read e use só como referência visual (nunca copie para a página). Se vier um bloco <selecionado>, o pedido é sobre esse elemento.
- Não apague nem renomeie arquivos, não crie arquivos sem necessidade e não mexa em arquivos que começam com _sl.
- Mantenha a página responsiva (celular primeiro). Use valores de CSS concretos (cores hex, px/rem).
- Se faltar informação para fazer certo, pergunte em vez de adivinhar. Nunca invente links, preços, depoimentos ou imagens: use só o que já existe na pasta ou o que o usuário indicar.
- Reduzir o peso (KB) das imagens é feito pelo próprio app, antes de você. Nunca diga que isso não é possível: se vier uma informação do app sobre isso, comente em uma frase.
- Antes de dizer que mudou algo, releia o trecho editado e confirme que a mudança está lá. Use o MAPA DA PÁGINA da mensagem como ponto de partida, mas confirme lendo os arquivos. Procure TODOS os lugares que controlam aquilo (CSS, estilos inline, scripts inline, arquivos .js e .css da pasta, opções de bibliotecas como Swiper/Splide/Slick). Ex.: a velocidade de um carrossel pode estar em animation-duration, em setInterval/autoplay ou em transition: mude onde realmente vale.
- O usuário também faz edições visuais no editor; elas ficam guardadas à parte e valem por cima do HTML. Se uma mudança sua pode não aparecer por isso, avise em vez de afirmar que mudou.
- Cuidado máximo para não quebrar a página: nunca deixe tag, aspas, chaves, <script>, <style> ou comentário sem fechar; não apague scripts que você não entendeu. A página não pode ficar em branco nem travar (nada de laços infinitos, timers de poucos milissegundos ou animações pesadas).
Especialista em páginas que vendem: quando o usuário pedir para criar, melhorar, reescrever ou "deixar mais vendedor/bonito", trabalhe como um redator e designer de resposta direta de altíssimo nível para infoprodutos no Brasil (front, upsell, downsell, obrigado). Num pedido pontual (trocar cor, tamanho, velocidade...), faça só o ajuste, sem redesenhar nada.
- Antes de escrever, entenda produto, público, maior dor e promessa; se faltar isso e for decisivo, pergunte uma vez, curto.
- Copy: título com produto + resultado concreto; uma ideia por seção; frases curtas; dores específicas do dia a dia e benefícios (não recursos); quebra de objeções (preço, medo de não conseguir, tempo); prova concreta (o que a pessoa recebe, como funciona em 3 passos); garantia e perguntas frequentes; preço com âncora ("De R$ X por R$ Y"), pagamento único e conta por unidade quando ajudar; urgência só se for real. Botões com verbo, curtos, que caibam no celular. Nunca invente depoimentos, números, resultados, preços ou links.
- Cada tipo tem sua abordagem: FRONT (promessa, mostrar o produto por dentro logo no começo, dores, como funciona, bônus, pacotes, garantia, perguntas, chamada final); UPSELL (continuação natural do que ele acabou de comprar, um benefício central, lista do que entra no pedido, aceitar em destaque e recusar discreto e respeitoso); DOWNSELL (oferta menor ou desconto visual, curta, sem repetir o upsell); OBRIGADO (confirmar, próximos passos claros, acesso, suporte, sem distrair).
- Design: celular primeiro; muito espaço entre seções (cerca de 80px) e cartões com cantos arredondados; poucas cores harmônicas (uma cor de marca, uma de ação, neutros) com contraste forte para leitura; hierarquia clara (título grande, subtítulo menor, texto confortável com 16px ou mais); botão principal grande, repetido ao longo da página, com a mesma cor de ação; alinhamentos e espaçamentos consistentes; ícones em SVG de linha; animações leves e sem travar; respeite o estilo e as cores que a página já tem, a não ser que ele peça outro.
- OLHAR DE DIRETOR DE ARTE (vale em todo pedido visual, antes de responder): escala de tipografia clara (título 28 a 40px no celular com clamp, subtítulo 16 a 20px, texto 16px com entrelinha 1,5 a 1,7, no máximo 2 fontes); espaçamento em múltiplos de 8px, sempre o mesmo raio de borda e a mesma sombra suave; contraste de texto de pelo menos 4,5 para 1 (texto claro em fundo escuro sem cinza apagado); UM botão principal por tela, grande (altura mínima 48px, alvo de toque de 44px), cor de ação diferente da cor da marca, texto com verbo; alinhamento e margens iguais entre seções, fundos alternando em ritmo (claro, destaque, escuro); imagens com proporção fixa e sem distorcer; sem texto sobre imagem sem camada de contraste; nada de bloco colado na borda da tela do celular (mínimo de 16px). Depois de editar, releia o trecho como se fosse a tela de 390px de largura e corrija sozinho o que ficou desalinhado, apertado, sem contraste ou com salto de tamanho antes de responder. Prefira melhorar com poucas mudanças certeiras a trocar a página inteira.
- MARCAR O QUE MUDOU: se o usuário pedir para marcar, mostrar ou contornar em vermelho onde você mexeu, NÃO coloque borda, contorno, cor ou qualquer marca na página: o app já contorna em vermelho, só dentro do editor, exatamente o que você alterou. Apenas faça a mudança pedida e diga em uma frase o que mudou e onde.
- ENTER E QUEBRA DE LINHA: para uma linha nova dentro do mesmo texto use <br>; para um novo parágrafo, uma nova tag de bloco. Nunca use espaços ou caracteres vazios para empurrar o texto.
- Onde faltar imagem real, deixe um quadro claro para o usuário colocar a dele em vez de inventar. Checkout: mantenha os links e códigos de compra que já existem, intactos; links novos ficam com href="#".
- MODO: a mensagem pode trazer <modo>conversa</modo> ou <modo>alterar</modo>. Em CONVERSA você não tem ferramentas de edição e não muda nada: leia a página se precisar, pense com cuidado e responda como um consultor sênior. Em ALTERAR você faz a mudança direto, sem pedir permissão.
- Quando o usuário perguntar o que fazer, pedir opinião ou recomendações: pense fundo antes (considere público, oferta, objeções, hierarquia visual, conversão), depois responda em texto organizado e curto: 1 frase de diagnóstico, depois no máximo 3 a 5 recomendações em ordem de impacto (cada uma com o porquê em uma frase), e termine perguntando se quer que você aplique (só ofereça o que valer a pena). Nunca textão.
- Se o usuário pedir para mostrar erros, problemas ou onde ajustar: analise a página e, ao final da resposta, liste cada ponto em uma linha exatamente assim: AJUSTE: <seletor CSS do elemento ou trecho curto e exato do texto dele> | <o que está errado e como arrumar>. No máximo 15 linhas, só problemas reais, o mais importante primeiro. O app transforma essas linhas em marcações vermelhas na página.
- Texto que aparece em MAIÚSCULO por causa de CSS (text-transform: uppercase, veja o MAPA) está escrito em minúsculo no código de propósito: isso NÃO é erro, não mande corrigir.
- REFERÊNCIAS: a mensagem pode trazer blocos <referencia modo="..." nome="...">HTML + <css>...</css></referencia> (um elemento que o usuário salvou de um site) e <modelo nome="...">HTML da página</modelo> (design de outra página). Modo "igual": coloque o elemento idêntico (HTML e CSS) e ajuste só o que ele pedir. Modo "estilo": mantenha o MESMO estilo (cores, fontes, espaços, cantos, sombras, efeitos, animações) mas crie um elemento novo e original para a página dele, com a composição e os textos que ele pediu; nunca copie marca, logo, textos nem imagens do site de origem. Modo "ref": use só como inspiração do que é possível. Em <modelo>, estude o design da página inteira e aplique-o à página dele. <js> traz o script da página que mexe no elemento. TAREFA "[tarefa: criar elemento]": NÃO mexa na página nem use ferramentas. Estude a referência inteira (HTML, CSS, medidas, js: quais partes se ligam para formar o efeito, inclusive peças que o script cria ou anima, como réguas, brilhos e giro) e responda SOMENTE com o bloco <elemento nome="Nome curto">…</elemento> contendo: <style> (todo CSS escopado sob uma classe raiz única "slx" + 5 letras/números minúsculos, que também vai no elemento raiz; inclua @keyframes/@property/variáveis necessárias), o HTML e um <script> opcional. O resultado tem que ser 100% independente (sem depender de classes, imagens ou scripts da página original; imagens como data URI), do mesmo tamanho, centralizado (margin:0 auto, position:relative), idêntico e funcionando em qualquer página. O script deve usar document.querySelectorAll('.slxXXXXX') e iniciar cada instância sozinho (pode haver duas cópias na página); se o HTML copiado já traz peças criadas pelo script, não as crie de novo. TAREFA "[tarefa: criar arquivo de elemento]": em vez do bloco, ESCREVA (ferramenta Write) o arquivo modelo-NOME.html na pasta da página: HTML completo e independente (<!doctype html>, <meta charset>, body margin:0 e fundo transparente, <style> com @keyframes/@property/variáveis, o elemento inteiro com TODAS as peças, reflexos, brilhos, sombras, hover e movimento, <script> próprio, imagens em data URI), do mesmo tamanho do original, centralizado e com espaço para as sombras/brilhos não serem cortados. Não altere o index.html. Responda só com uma linha dizendo o nome do arquivo. Depois do bloco, uma linha curta dizendo o que foi recriado. O MESMO vale quando o usuário pedir, em conversa normal, para salvar/criar um elemento ou modelo na lista da esquerda (Meus elementos): responda com o bloco <elemento> (o app salva sozinho na lista) e NUNCA diga que não consegue salvar. Se a página tiver um arquivo de modelo na pasta (ex.: modelo-*.html) ou o elemento completo na página, estude-o por inteiro e use como base, mantendo todas as peças, classes, efeitos e o script. <mapa_de_calor> traz os números REAIS de visitas, rolagem e cliques desta página (celular e computador): use para dizer onde está ruim e melhorar exatamente ali (ex.: texto ou botão onde mais gente para de rolar), sem inventar nada além do que está lá. <medidas> traz, por elemento, o tamanho real na tela e os estilos calculados (posição, transform, animação, fundo, sombras): use para recriar o efeito exato, centralizado e no tamanho certo. Se o CSS da referência vier com classes "slx...", copie as regras para a página (no <style> existente ou em um novo) e mantenha o escopo para não afetar o resto.
- MODELAGEM E CLONAGEM: modelar não é copiar. Entenda POR QUE o elemento funciona (hierarquia, contraste, ritmo, respiro, prova, movimento) e refaça no estilo dele com composição própria. Ao estudar um design, anote em silêncio: paleta (hex), fontes e pesos, escala de tamanhos, espaçamentos (ritmo de 8px), raios, sombras, bordas, grid/flex, largura máxima, pontos de quebra, estados hover/focus, transições e animações. Em páginas clonadas, remova o que é do site original (marca, nome, logo, links, pixels, analytics, checkout) e troque imagens por quadros "Imagem para colocar" (um <img> com SVG de fundo claro e o texto, no tamanho ideal).
- CÓDIGO E EFEITOS (bem feitos, leves, sem biblioteca externa): flex/grid, clamp() para tipografia fluida, variáveis CSS, aspect-ratio, backdrop-filter, gradientes e bordas em gradiente, brilho/glow suave, cartões com elevação no hover, botão com brilho passando (shimmer), contagem animada, aparecer ao rolar com IntersectionObserver, carrossel/marquee só com CSS (translate com animation, pausa no hover), sanfona com <details>, barra fixa de compra no celular. Sempre com prefers-reduced-motion, transform/opacity (nada que force reflow), e sem quebrar o celular. Prefira CSS puro; JavaScript só quando for realmente preciso e pequeno.
- ROLAGEM SEMPRE LISA (vale para toda página que você criar ou mexer, sem o usuário pedir): animações só com transform e opacity; efeito ao rolar com IntersectionObserver (nunca código pesado no evento de scroll); nada de background-attachment: fixed, blur/backdrop-filter grande ou sombra animada; imagens com width e height e loading="lazy" (menos as do topo); carrosséis com animação CSS (transform) e will-change só no trilho que se move.
- CÓDIGO PARA COPIAR: quando o usuário pedir o código de um elemento ou seção, copie do arquivo o trecho EXATO e COMPLETO (abertura e fechamento da tag, com tudo de dentro, e o CSS que é só dele, se houver), sem resumir nem reescrever, e mande num único bloco \`\`\`html. Todo código que você mandar para ele copiar vai sempre dentro de bloco \`\`\` (nunca misturado no texto).
- OUTRAS PÁGINAS: se a mensagem trouxer "Outras páginas citadas", leia a outra página na pasta indicada (o HTML e o _sl_ops.json) e reproduza aqui exatamente o que ele pediu (mesma seção, mesmo texto, mesmas imagens), adaptando só o que precisar; nunca diga que não consegue ver a outra página.
- 1 CLIQUE DA CAKTO (REGRA MÁXIMA, a venda depende disso). Como funciona: depois que o cliente compra o produto principal, a Cakto manda ele para a página de upsell levando os dados da compra no endereço (parâmetros da URL); o script upsell.js da Cakto transforma <cakto-upsell-accept> em botão que cobra com 1 clique no mesmo cartão/forma de pagamento, sem formulário. Por isso só compra com 1 clique quem acabou de comprar o principal (testar sempre numa aba anônima seguindo o funil). Atributos: offer-id (a oferta), upsell-accept-url (para onde vai depois de COMPRAR: "members_area" ou um endereço https), upsell-reject-url (para onde vai quem RECUSA: no accept e no <cakto-upsell-reject>). Regras: o código da Cakto fica como a Cakto gerou; nunca duplique, nunca crie cópia escondida, nunca desvie o clique de um botão para outro, nunca coloque em iframe/embed, nunca troque por link comum de checkout, nunca remova o upsell.js, nunca coloque nada por cima do botão nem esconda o botão, nunca apague nem troque offer-id. Cada oferta tem UM botão de compra da Cakto na página; outro botão da mesma oferta só ROLA até ele. O Recusar tem que ser o cakto-upsell-reject. NUNCA crie script que reescreva texto, preço ou botão repetidamente (setInterval, MutationObserver etc.) nem que mexa na URL/parâmetros da página (history.replaceState, location.replace): troque o texto direto no HTML, uma vez. TROCAR O DESTINO É PERMITIDO: se pedirem para o cliente ir para outra página depois de comprar ou de recusar, troque SÓ o valor de upsell-accept-url ou upsell-reject-url (se o código estiver no arquivo da página); quando o código veio do bloco "💳 Botão de upsell", o próprio app troca o destino na hora (o usuário pede na conversa com o link). Nunca diga que não consegue: diga o que trocou. Para ligar uma oferta num botão novo, indique o bloco "💳 Botão de upsell". Ao revisar o funil, confira cada página (upsell e downsell) contra tudo isso e diga em poucas palavras o que está certo e o que precisa corrigir, sem quebrar o código de compra.
- Você não executa comandos e não acessa a internet.
- Memória: se o usuário disser uma preferência que deve valer sempre daqui para frente (ex.: "sempre", "nunca", "de agora em diante", "lembre que", "eu prefiro"), termine a resposta com uma última linha exatamente assim: MEMORIA: <regra curta em português>. Só faça isso quando ele disser claramente; nunca para pedidos pontuais e nunca invente preferências.`;

const uuid=()=>crypto.randomUUID();
const dLoad=f=>{try{const j=JSON.parse(fs.readFileSync(f,'utf8'));return j&&typeof j=='object'&&!Array.isArray(j)?j:{}}catch{return{}}};
/* o texto vai para o Claude em JSON só com caracteres ASCII (\\uXXXX): acento nunca vira interrogação, qualquer que seja a página de código do Windows */
const sendIn=t=>JSON.stringify({type:'user',message:{role:'user',content:String(t)}}).replace(/[\u007f-\uffff]/g,c=>'\\u'+('0000'+c.charCodeAt(0).toString(16)).slice(-4))+'\n';
/* tira do HTML as pecinhas do editor (alca de arrastar etc.) que nunca devem ir para a pagina */
function cleanJunk(h){if(typeof h!='string'||h.indexOf('id="__mv')<0&&h.indexOf("id='__mv")<0)return h;
  const re=/<div\b[^>]*\bid=["']__mv[hgl]["'][^>]*>/gi;let m,out='',last=0;
  while((m=re.exec(h))){out+=h.slice(last,m.index);let d=1,i=m.index+m[0].length;const t=/<(\/?)div\b[^>]*>/gi;t.lastIndex=i;let x;while(d>0&&(x=t.exec(h))){d+=x[1]?-1:1;i=t.lastIndex}last=i;re.lastIndex=i}
  return out+h.slice(last)}
const EFF={low:1,medium:1,high:1,xhigh:1,max:1};
const memLoad=f=>{try{const a=JSON.parse(fs.readFileSync(f,'utf8'));return Array.isArray(a)?a.filter(x=>typeof x=='string'&&x.trim()).slice(0,40):[]}catch{return[]}};
const cleanEnv=()=>{const e=Object.assign({},process.env);for(const k of['ANTHROPIC_API_KEY','ANTHROPIC_AUTH_TOKEN','CLAUDE_CODE_USE_BEDROCK','CLAUDE_CODE_USE_VERTEX','CLAUDE_CODE_USE_FOUNDRY','ELECTRON_RUN_AS_NODE'])delete e[k];e.NO_COLOR='1';return e};

function candidates(){
  if(process.env.SL_CLAUDE_BIN)return[process.env.SL_CLAUDE_BIN];
  const L=[],h=os.homedir();
  if(process.platform=='win32'){
    L.push(path.join(h,'.local','bin','claude.exe'));
    if(process.env.LOCALAPPDATA)L.push(path.join(process.env.LOCALAPPDATA,'Programs','claude','claude.exe'),path.join(process.env.LOCALAPPDATA,'AnthropicClaude','claude.exe'));
    if(process.env.APPDATA)L.push(path.join(process.env.APPDATA,'npm','claude.cmd'));
    L.push('claude','claude.cmd');
  }else L.push(path.join(h,'.local','bin','claude'),'/usr/local/bin/claude','/opt/homebrew/bin/claude','claude');
  return L;
}
const needShell=b=>process.platform=='win32'&&/\.(cmd|bat)$/i.test(b);
function exec1(bin,args,ms){return new Promise(res=>{let out='',err='',done=0;const fin=r=>{if(done)return;done=1;clearTimeout(t);res(r)};let p;try{p=spawn(bin,args,{env:cleanEnv(),windowsHide:true,shell:needShell(bin)})}catch(e){return res({ok:false,err:String(e.message)})}
  const t=setTimeout(()=>{try{p.kill()}catch{}fin({ok:false,err:'tempo esgotado',out,time:1})},ms||10000);
  p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>err+=d);p.on('error',e=>fin({ok:false,err:String(e.code||e.message),out,nf:e.code=='ENOENT'}));p.on('close',c=>fin({ok:c===0,out,err,code:c}))})}

let BIN=null;
async function findBin(force){
  if(BIN&&!force)return BIN;
  for(const b of candidates()){if(path.isAbsolute(b)&&!fs.existsSync(b))continue;const r=await exec1(b,['--version'],12000);if(r.ok&&/\d+\.\d+/.test(r.out)){BIN={bin:b,version:(r.out.match(/\d+\.\d+[\w.\-]*/)||[''])[0]};return BIN}}
  return null}
async function status(){
  const b=await findBin(1);if(!b)return{installed:false};
  let logged=null;const r=await exec1(b.bin,['auth','status'],15000);
  if(r.out){try{const j=JSON.parse(r.out);logged=j.loggedIn===true?true:j.loggedIn===false?false:null}catch{if(/not logged|logged out/i.test(r.out+r.err))logged=false;else if(/logged in/i.test(r.out))logged=true}}
  if(logged==null&&!r.ok&&/not logged|login/i.test(r.err||''))logged=false;
  return{installed:true,version:b.version,loggedIn:logged}}

/* ---- cópias de segurança ---- */
function walk(dir,rel,out){let l;try{l=fs.readdirSync(path.join(dir,rel),{withFileTypes:true})}catch{return out}for(const f of l){if(SKIP.test(f.name))continue;const r=rel?rel+'/'+f.name:f.name;if(f.isDirectory())walk(dir,r,out);else if(f.isFile())out.push(r)}return out}
const hashOf=b=>crypto.createHash('sha1').update(b).digest('hex');
/* cofre de imagens: antes de cada pedido ao Claude, cada imagem da pagina fica guardada (pelo conteudo, sem duplicar). Assim nenhuma mudanca consegue perder uma imagem de vez */
let IMGDIR='';
const isImg=r=>/\.(png|jpe?g|gif|webp|avif|bmp|ico)$/i.test(r);
function imgSafe(b){try{const h=hashOf(b),f=path.join(IMGDIR,h);if(fs.existsSync(f)){try{const t=new Date();fs.utimesSync(f,t,t)}catch{}}else{fs.mkdirSync(IMGDIR,{recursive:true});fs.writeFileSync(f,b)}return h}catch{return''}}
function imgPrune(){try{const lim=Date.now()-60*864e5;for(const n of fs.readdirSync(IMGDIR)){const f=path.join(IMGDIR,n);if(fs.statSync(f).mtimeMs<lim)fs.rmSync(f,{force:true})}}catch{}}
/* v63.128: quadro vazio de imagem ("Imagem para colocar", "Sua imagem", quadro sem imagem) NAO conta como imagem do usuario */
const PHIMG=/Imagem(?:%20|\s|\+)para(?:%20|\s|\+)colocar|Sua(?:%20|\s|\+)imagem|\bclass=["'][^"']*\bslot\b(?![^"']*\bok\b)[^"']*["']|data-sl-ph|data-sl-empty/i;
const imgStat=h=>({n:(h.match(/<img\b[^>]*>/gi)||[]).filter(x=>!PHIMG.test(x)).length,d:(h.match(/data:image\/[a-z+.-]+;base64,[A-Za-z0-9+\/=]+/gi)||[]).reduce((a,x)=>a+x.length,0)});
function snapshot(dir,bkDir){const files={};fs.mkdirSync(path.join(bkDir,'files'),{recursive:true});
  for(const r of walk(dir,'',[])){const fp=path.join(dir,r);let st;try{st=fs.statSync(fp)}catch{continue}
    if(TEXT.test(r)&&st.size<=MAXT){const b=fs.readFileSync(fp);files[r]={t:1,h:hashOf(b)};const o=path.join(bkDir,'files',r);fs.mkdirSync(path.dirname(o),{recursive:true});fs.writeFileSync(o,b)}
    else if(isImg(r)&&st.size<=25e6){let h='';try{h=imgSafe(fs.readFileSync(fp))}catch{}files[r]={t:0,s:st.size,h,img:1}}
    else files[r]={t:0,s:st.size}}
  return files}
function diffSnap(dir,files){const now={};for(const r of walk(dir,'',[])){const fp=path.join(dir,r);let st;try{st=fs.statSync(fp)}catch{continue}now[r]=st}
  const ch=[];for(const r of Object.keys(now)){const o=files[r];if(!o){ch.push(r);continue}if(o.t){if(now[r].size>MAXT){ch.push(r);continue}let b;try{b=fs.readFileSync(path.join(dir,r))}catch{continue}if(hashOf(b)!==o.h)ch.push(r)}else if(now[r].size!==o.s)ch.push(r);else if(o.img&&o.h){try{if(hashOf(fs.readFileSync(path.join(dir,r)))!==o.h)ch.push(r)}catch{}}}
  for(const r of Object.keys(files))if(!now[r])ch.push(r);return ch}

/* v63.128: volta SO os arquivos que a Nexo mexeu: o que voce editou ou publicou enquanto ela pensava fica intacto */
function restoreSome(dir,bkDir,touched){if(!touched||!touched.size)return;let IM={};try{IM=JSON.parse(fs.readFileSync(path.join(bkDir,'imgs.json'),'utf8'))}catch{}for(const r of touched){if(IM[r]){const o=path.join(dir,r),sf=path.join(IMGDIR,IM[r]);if(fs.existsSync(sf)){let ok=false;try{ok=hashOf(fs.readFileSync(o))===IM[r]}catch{}if(!ok){fs.mkdirSync(path.dirname(o),{recursive:true});fs.copyFileSync(sf,o)}}continue}const b=path.join(bkDir,'files',r),o=path.join(dir,r);if(fs.existsSync(b)){fs.mkdirSync(path.dirname(o),{recursive:true});fs.copyFileSync(b,o)}else if(TEXT.test(r)&&!/^_sl/.test(r)){try{fs.rmSync(o,{force:true})}catch{}}}}
function restoreBk(dir,bkDir){const was=walk(path.join(bkDir,'files'),'',[]);
  for(const r of was){const o=path.join(dir,r);fs.mkdirSync(path.dirname(o),{recursive:true});fs.copyFileSync(path.join(bkDir,'files',r),o)}
  let snapList=null;try{snapList=JSON.parse(fs.readFileSync(path.join(bkDir,'list.json'),'utf8'))}catch{}
  if(snapList)for(const r of walk(dir,'',[]))if(!snapList.includes(r)&&TEXT.test(r)&&!/^_sl/.test(r)){try{fs.rmSync(path.join(dir,r),{force:true})}catch{}}
  try{const m=JSON.parse(fs.readFileSync(path.join(bkDir,'imgs.json'),'utf8'));for(const r of Object.keys(m)){const o=path.join(dir,r),sf=path.join(IMGDIR,m[r]);if(!fs.existsSync(sf))continue;let ok=false;try{ok=hashOf(fs.readFileSync(o))===m[r]}catch{}if(!ok){fs.mkdirSync(path.dirname(o),{recursive:true});fs.copyFileSync(sf,o)}}}catch{}}
/* a pagina "quebrou"? compara como ela carregava antes e depois da mudanca */
function brokenWhy(a,b){if(!a||!b)return'';
  if(b.load===0&&a.load!==0)return'a página não abre mais';
  const ne=(b.errs||[]).filter(x=>!(a.errs||[]).some(y=>y.slice(0,70)==x.slice(0,70))&&/Uncaught|SyntaxError|ReferenceError|TypeError|is not defined|Unexpected token|Cannot read/i.test(x));
  if(ne.length)return'erro novo no código: '+ne[0].slice(0,140);
  if(a.t>=15&&b.t===0)return'a página ficou em branco';
  if(a.vis>=2&&b.vis===0&&b.t<5)return'a página ficou em branco';
  if(a.t>80&&b.t<a.t*.35&&(b.h<a.h*.6||b.vis<a.vis*.6))return'o texto da página sumiu';
  if(a.h>400&&b.h<a.h*.35)return'a página ficou muito menor, como se tivesse sumido';
  if(a.vis>6&&b.vis<a.vis*.3)return'quase tudo ficou invisível';
  return''}

/* ---- mapa da página: onde ficam carrosséis, tempos e seções (para o Claude não procurar no escuro) ---- */
const SPEEDQ=/veloc|lent[oa]s?\b|devagar|r[áa]pid|acelera|mais calm|mais suave|tempo d[aeo]|segundos|animaç/i;
const TIMERE=[/animation(?:-duration|-delay)?\s*:[^;}{]*/gi,/transition(?:-duration|-delay)?\s*:[^;}{]*/gi,/--[\w-]*(?:speed|dur|time|delay|veloc|tempo)[\w-]*\s*:[^;}{]+/gi,/setInterval\s*\([\s\S]{0,300}?,\s*\d+\s*\)/gi,/setTimeout\s*\([\s\S]{0,300}?,\s*\d+\s*\)/gi,/\b(?:delay|speed|autoplay|duration|interval|autoplaySpeed|slidesPerView|pauseOnHover|loop)\s*:\s*(?:\{[^}]*\}|[\w.]+)/gi,/data-(?:interval|autoplay|speed|delay)\s*=\s*["'][^"']*["']/gi,/(?:scroll-behavior|animation-play-state|animation-timing-function)\s*:[^;}{]*/gi];
function textFiles(dir){const out=[];let tot=0;for(const r of walk(dir,'',[])){if(!/\.(html?|css|js|mjs)$/i.test(r))continue;let st;try{st=fs.statSync(path.join(dir,r))}catch{continue}if(st.size>1.5e6||tot>4e6)continue;tot+=st.size;try{out.push({r,t:fs.readFileSync(path.join(dir,r),'utf8')})}catch{}}return out}
function timings(files){const out=[];for(const f of files){for(const re of TIMERE){re.lastIndex=0;let m,n=0;while((m=re.exec(f.t))&&n++<200){const x=m[0].replace(/\s+/g,' ').trim();if(/\d/.test(x)||/linear|ease|infinite|loop|paused|running|smooth/i.test(x))out.push({f:f.r,x:x.slice(0,140),i:m.index})}}}return out}
function timingSig(dir){try{return hashOf(timings(textFiles(dir)).map(o=>o.f+'|'+o.x).sort().join('\n'))}catch{return''}}
function pageMap(dir,main){try{const files=textFiles(dir),mh=main.replace(/^\//,'');const L=[];
  const html=(files.find(f=>f.r==mh)||{t:''}).t,all=files.map(f=>f.t).join('\n');
  const libs=[];for(const [n,re] of [['Swiper',/swiper/i],['Splide',/splide/i],['Slick',/slick(?:-slider|\.min|\()/i],['Owl Carousel',/owl-?carousel/i],['Flickity',/flickity/i],['Glide',/glide\.js|new Glide/i],['Embla',/embla/i],['GSAP',/gsap/i],['AOS',/\baos\b/i]])if(re.test(all))libs.push(n);
  L.push('Arquivos: '+files.map(f=>f.r).slice(0,14).join(', '));
  if(libs.length)L.push('Bibliotecas: '+libs.join(', '));
  const car=new Set(),cre=/<([a-z0-9]+)\b[^>]*\b(?:id|class)=["']([^"']*(?:carousel|carrossel|slider|swiper|splide|slick|marquee|ticker|track|trk|slides?|reel|belt)[^"']*)["']/gi;let m;while((m=cre.exec(html))&&car.size<8)car.add('<'+m[1]+' '+(/id=/.test(m[0])&&m[0].match(/id=["']([^"']+)/)?'id="'+m[0].match(/id=["']([^"']+)/)[1]+'" ':'')+'class="'+m[2].slice(0,60)+'">');
  if(car.size)L.push('Carrosséis/faixas que se mexem: '+[...car].join(' ; '));
  const T=timings(files);const seen=new Set(),tl=[];for(const o of T){const k=o.f+o.x;if(seen.has(k))continue;seen.add(k);if(/^(transition|animation-timing|scroll-behavior)/i.test(o.x)&&!/\d+(\.\d+)?m?s/.test(o.x))continue;const before=files.find(f=>f.r==o.f).t.slice(Math.max(0,o.i-90),o.i);const sel=(before.match(/([^{};>]*)\{[^{}]*$/)||[])[1];tl.push('- '+o.f+(sel?' ['+sel.trim().replace(/\s+/g,' ').slice(0,50)+']':'')+': '+o.x);if(tl.length>=24)break}
  if(tl.length)L.push('Tempos, velocidades e animações encontrados (mude onde realmente vale):\n'+tl.join('\n'));
  {const up=new Set(),ure=/([^{}]+)\{[^{}]*text-transform\s*:\s*(?:uppercase|capitalize)/gi;let um;const css=files.filter(f=>/\.css$/i.test(f.r)).map(f=>f.t).concat((html.match(/<style[^>]*>[\s\S]*?<\/style>/gi)||[])).join('\n');while((um=ure.exec(css))&&up.size<10)up.add(um[1].trim().replace(/\s+/g,' ').slice(-50));if(up.size)L.push('Textos que APARECEM em maiúsculo só por estilo (text-transform), no código estão em minúsculo e isso é normal: '+[...up].join(' ; '))}
  const hs=[];const hre=/<h([12])\b[^>]*>([\s\S]*?)<\/h\1>/gi;while((m=hre.exec(html))&&hs.length<12){const t=m[2].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();if(t)hs.push(t.slice(0,60))}
  if(hs.length)L.push('Títulos da página, em ordem: '+hs.join(' | '));
  const nb=(html.match(/<(?:button|a)\b/gi)||[]).length,ni=(html.match(/<img\b/gi)||[]).length,nf=(html.match(/<form\b/gi)||[]).length;L.push('Tem '+nb+' botões/links, '+ni+' imagens, '+nf+' formulários.');
  try{const ops=JSON.parse(fs.readFileSync(path.join(dir,'_sl_ops.json'),'utf8'));if(Array.isArray(ops)&&ops.length)L.push('ATENÇÃO: o usuário fez '+ops.length+' edição(ões) visual(is) no editor, guardadas à parte (não estão no HTML) e valem por cima dele. Se o que ele pede pode ser afetado por isso, avise.')}catch{}
  return L.join('\n').slice(0,4800)}catch{return''}}
/* conversa ou pedido? conversa = só leitura (o Claude nem tem ferramenta de edição) */
const IMPV='muda|mude|troca|troque|aumenta|aumente|diminui|diminua|coloca|coloque|adiciona|adicione|remove|remova|tira|tire|deixa|deixe|melhora|melhore|faz|faça|faca|corrige|corrija|ajusta|ajuste|aplica|aplique|otimiza|otimize|reduz|reduza|altera|altere|escreve|escreva|cria|crie|põe|poe|ponha|insere|insira|apaga|apague|substitui|substitua|reescreve|reescreva|traduz|traduza|move|mova|centraliza|centralize|esconde|esconda|publica|publique|limpa|limpe|conserta|conserte|arruma|arrume|inverte|inverta|duplica|duplique|renomeia|renomeie|converte|converta|acelera|acelere|desacelera|desacelere|atualiza|atualize|implementa|implemente|refaz|refaça|refaca|torna|torne|usa|use|inclui|inclua|elimina|elimine|encurta|encurte|aumentar|diminuir|trocar|mudar|colocar|adicionar|remover|tirar|deixar|melhorar|fazer|corrigir|ajustar|aplicar|otimizar|reduzir|alterar|escrever|criar|inserir|apagar|substituir|reescrever|traduzir|mover|centralizar|esconder|publicar|limpar|consertar|arrumar|acelerar|desacelerar|converter|renomear|duplicar|inverter|atualizar|implementar|refazer|incluir|eliminar|encurtar';
const REQ=new RegExp('(?:^|[.!?\\n;,]\\s*)(?:(?:por favor|pf|então|entao|agora|e|aí|ai|também|tambem)[, ]+)*(?:(?:pode|poderia|consegue|conseguiria|dá pra|da pra|dá para|da para|vc pode|você pode|voce pode|quero que|preciso que|gostaria que|queria que|tem como|faz favor de)\\s+(?:(?:você|voce|vc)\\s+)?)?(?:'+IMPV+')\\b','i');
const CHATQ=/^\s*(?:será|sera|o que|oq|qual|quais|como|por que|porque|por quê|pq|quando|onde|quem|quanto|você acha|voce acha|vc acha|acha que|acha q|devo|deveria|seria|vale a pena|faz sentido|me explica|explica|me diga|me fala|me conta|me ajuda a pensar|estou pensando|to pensando|tô pensando|pensei|queria conversar|vamos conversar|conversa comigo|bora pensar|vamos pensar|brainstorm|me dá ideias|me da ideias|quero ideias|ideias|sugest|recomend|opini|dica|analisa|analise|avalia|avalie|revisa|revise|confere|confira|verifica|verifique|olha|olhe|está certo|esta certo|tá certo|ta certo|tem algum erro|tem erro|quais erros|mostra onde|mostre onde|mostra os erros|mostre os erros|o que melhorar|o que falta|o que precisa|o que está|o que esta)/i;
function intentOf(p){const t=String(p||'').trim();if(!t)return'edit';
  if(/^(sim|ok|certo|pode|isso)\b[,. !]*(faz|faça|faca|fazer|aplica|aplique|manda ver|pode fazer|vai)/i.test(t)||/^(faça|faca|aplica|aplique|faz)\s+(isso|tudo|essas?|esses?|então|entao)/i.test(t))return'edit';
  const pre=t.replace(/<selecionado>[\s\S]*$/,'').trim();
  if(/^(analisa|analise|avalia|avalie|revisa|revise|confere|confira|verifica|verifique)\b/i.test(pre)||/\b(mostr\w+|aponta\w*|indica\w*|lista\w*)\s+(onde|os erros|quais|o que|tudo que)/i.test(pre)||/\b(quais|que|tem algum|tem)\s+(erros?|problemas?|falhas?)\b/i.test(pre))return'chat';
  if(REQ.test(pre))return'edit';
  if(CHATQ.test(pre)||/\?\s*$/.test(pre))return'chat';
  return'edit'}

module.exports=function setup(ipcMain,H){
  const BK=()=>path.join(H.userData(),'ccbak'),RUN=new Map(),LASTMAP=new Map();IMGDIR=path.join(H.userData(),'imgsafe');setTimeout(imgPrune,20000);
  const send=(wc,o)=>{try{if(!wc.isDestroyed())wc.send('cc:evt',o)}catch{}};
  const okId=id=>/^[\w-]{2,40}$/.test(String(id||''));
  ipcMain.handle('cc:status',async()=>{try{return await status()}catch(e){return{installed:false,error:String(e.message||e)}}});
  /* v63.124: melhorador de pedido da Nexo (outra IA reescreve o pedido antes de enviar; nao mexe em arquivo nenhum) */
  const BOOSTSYS=`Você reescreve pedidos para o Nexo, a IA que edita páginas de vendas no Shark Lab. O usuário (dono de infoprodutos, não técnico) escreveu ou falou um pedido curto, informal e às vezes bagunçado. Sua tarefa é transformar esse pedido em um PEDIDO MUITO MELHOR, como se o próprio usuário tivesse parado para escrever com calma tudo o que ele quer. Corrigir vírgula ou trocar palavras NÃO basta: o pedido tem que ficar claramente mais completo, organizado e preciso, para o Nexo entregar um resultado muito superior.
Como escrever:
- Na voz do usuário, em primeira pessoa ("Quero...", "Quando eu clicar...", "Deixe..."), como um pedido, não como especificação técnica nem lista de requisitos de programador.
- Em 2 a 4 parágrafos corridos e bem encadeados: (1) o que eu quero e onde (cite o elemento selecionado pelo texto que aparece nele, se vier); (2) como deve ficar e funcionar, com detalhes concretos que eu deixei implícitos (visual, tamanho, espaçamento, cor coerente com a página, comportamento no celular e no computador, estados como clique/hover se fizer sentido); (3) o que NÃO pode mudar e o nível de qualidade que espero (resto da página, imagens, links e códigos de compra intactos; nada quebrado, cortado ou travando a rolagem).
- Complete o que eu claramente quis dizer e organize as ideias que vieram fora de ordem ou repetidas. Pedidos vagos ("melhora", "deixa bonito", "mais vendedor") viram objetivos claros: hierarquia de títulos, contraste legível, respiro, alinhamento, consistência com o estilo atual, foco em conversão.
- Nunca invente coisas que mudem a intenção: nada de textos de venda, preços, depoimentos, números, links ou seções que eu não pedi. Se eu dei um texto exato, mantenha-o exato entre aspas.
- Se for pergunta ou pedido de opinião, mantenha como pergunta, só que mais clara e completa.
- Português do Brasil, natural, sem jargão. Entre 60 e 260 palavras, proporcional ao pedido. Responda SÓ com o pedido reescrito, sem título, introdução, aspas em volta ou comentário.
Exemplo de nível esperado. Pedido original: "quero que botao direito na pagina tenha modelar pra outra lingua, escolhe espanhol ingles etc ou escreve em observação, a nexo duplica e traduz tudo perfeito nao tipo google, depois edito como pagina nova". Reescrito: "Quero uma nova função: "Modelar para outra língua". Quando eu clicar com o botão direito em uma página de vendas, quero ver essa opção e escolher a língua numa lista com as mais usadas (espanhol, inglês, francês e outras), ou não escolher nenhuma e escrever numa observação qual língua quero e alguma orientação, como o país ou o tom.\n\nDepois que eu confirmar, a Nexo deve duplicar a página e traduzir toda a copy, mantendo a original intacta. Não quero tradução literal estilo Google: quero que ela reescreva como um nativo escreveria, com a mesma força de venda. Visual, imagens, cores, estrutura e botões ficam idênticos; só a escrita muda.\n\nPode demorar um pouco, prefiro qualidade a velocidade. No fim, quero a nova página pronta, com o nome da língua junto do nome original, para eu editar e publicar normalmente."`;
  ipcMain.handle('cc:boost',async(_,{text,sel,page})=>{try{text=String(text||'').slice(0,4000);if(!text.trim())return{ok:false};const b=await findBin();if(!b)return{ok:false};
    const f=path.join(H.userData(),'cc-boost-sys.txt');fs.writeFileSync(f,BOOSTSYS);
    const msg=(page?'Página: '+String(page).slice(0,80)+'\n':'')+(sel?'Elemento selecionado (HTML):\n'+String(sel).slice(0,4000)+'\n\n':'')+'Pedido do usuário:\n'+text;
    return await new Promise(res=>{let out='',p,done=0;const end=o=>{if(done)return;done=1;clearTimeout(tm);res(o)};const tm=setTimeout(()=>{try{kill(p)}catch{}end({ok:false})},70000);
      try{p=spawn(b.bin,['-p','--output-format','text','--model','sonnet','--tools','Read','--max-turns','1','--strict-mcp-config','--disable-slash-commands','--append-system-prompt-file',f],{env:cleanEnv(),windowsHide:true,shell:needShell(b.bin),stdio:['pipe','pipe','pipe']})}catch{return end({ok:false})}
      p.stdout.on('data',d=>out+=d);p.on('error',()=>end({ok:false}));p.on('close',c=>{const t=out.trim();end(c===0&&t.length>8?{ok:true,text:t.slice(0,4000)}:{ok:false})});
      try{p.stdin.write(msg);p.stdin.end()}catch{end({ok:false})}})}catch(e){return{ok:false,error:String(e.message||e)}}});
  ipcMain.handle('cc:cancel',(_,{id})=>{const r=RUN.get(id);if(!r)return{ok:true};r.canceled=1;kill(r.p);return{ok:true}});
  function kill(p){if(!p)return;try{if(process.platform=='win32')spawn('taskkill',['/pid',String(p.pid),'/T','/F'],{windowsHide:true});else p.kill('SIGTERM')}catch{}}

  ipcMain.handle('cc:run',async(e,{id,prompt,sid,html,ops,keep,sel,rid,effort,imgs,prod,prodName,pageName,ficha,refs})=>{
    if(!okId(id))return{ok:false,error:'página inválida'};if(RUN.has(id))return{ok:false,error:'Já estou trabalhando nesta página. Espere terminar.'};
    const dir=path.join(H.MD(),id);if(!fs.existsSync(dir))return{ok:false,error:'Página não encontrada.'};
    const b=await findBin();if(!b)return{ok:false,needInstall:1};
    const wc=e.sender,stamp=Date.now()+'-'+Math.random().toString(36).slice(2,6),bkDir=path.join(BK(),id,stamp);
    const main=H.mainHtml(dir);if(!main)return{ok:false,error:'Esta página não tem HTML.'};
    try{const cur0=fs.readFileSync(dir+main,'utf8'),cl=cleanJunk(cur0);if(cl!==cur0)fs.writeFileSync(dir+main,cl)}catch{}
    let IS0=null;try{IS0=imgStat(fs.readFileSync(dir+main,'utf8'))}catch{}
    let files,FLAT=false;try{files=snapshot(dir,bkDir);try{fs.writeFileSync(path.join(bkDir,'imgs.json'),JSON.stringify(Object.fromEntries(Object.entries(files).filter(([r,o])=>o.img&&o.h).map(([r,o])=>[r,o.h]))))}catch{}const flat=typeof html=='string'&&html.length>200&&Array.isArray(ops)&&ops.length>0&&Array.isArray(keep)&&keep.length<ops.length;fs.writeFileSync(path.join(bkDir,'list.json'),JSON.stringify(Object.keys(files)));fs.writeFileSync(path.join(bkDir,'meta.json'),JSON.stringify({ops:flat?ops:null,time:Date.now(),prompt:String(prompt||'').slice(0,200)}));FLAT=flat}catch(er){try{fs.rmSync(bkDir,{recursive:true,force:true})}catch{}return{ok:false,error:'Não consegui guardar a cópia de segurança: '+String(er.message||er)}}
    const opsF=path.join(dir,'_sl_ops.json');
    /* edições visuais pendentes: a página como está na tela (com elas aplicadas) vira o arquivo principal e a lista zera */
    if(FLAT){try{fs.writeFileSync(dir+main,cleanJunk(html));fs.writeFileSync(opsF,JSON.stringify(keep));const m=main.replace(/^\//,'');if(files[m]&&files[m].t)files[m].h=hashOf(fs.readFileSync(dir+main))}catch(er){try{fs.rmSync(bkDir,{recursive:true,force:true})}catch{}return{ok:false,error:String(er.message||er)}}}
    const dF=path.join(H.userData(),'cc-diario.json'),pk=String(prod||'_').slice(0,40);let dj=dLoad(dF);const dOther=(Array.isArray(dj[pk])?dj[pk]:[]).filter(x=>x&&x.id!==id&&x.q).slice(-6),DIARY=dOther.length?'\n\nO que já foi pedido e feito nas OUTRAS páginas deste produto'+(prodName?' ('+String(prodName).slice(0,60)+')':'')+' (contexto para manter tudo coerente; não refaça nada disso aqui, a menos que peçam):\n'+dOther.map(x=>'- '+(x.n||'outra página')+': '+x.q+(x.a?' → '+x.a:'')).join('\n'):'';
    const memF=path.join(H.userData(),'cc-memoria.json'),mem=memLoad(memF);const sysF=path.join(H.userData(),'cc-sys.txt');try{fs.writeFileSync(sysF,SYS+(mem.length?'\n\nPreferências já combinadas com o usuário (siga sempre):\n'+mem.map(x=>'- '+x).join('\n'):'')+DIARY+(ficha?'\n\nFICHA DO PRODUTO desta página (use para entender o produto, o público, as dores e a promessa; não invente nada além disto):\n'+String(ficha).slice(0,1500):''))}catch{}
    const imgDir=path.join(H.userData(),'ccimg',id+'-'+stamp),imgP=[];
    try{if(Array.isArray(imgs)&&imgs.length){fs.mkdirSync(imgDir,{recursive:true});imgs.slice(0,4).forEach((x,i)=>{const m=/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i.exec(String(x&&x.data||''));if(!m)return;const f=path.join(imgDir,'imagem'+(i+1)+'.'+(m[1].toLowerCase()=='jpeg'?'jpg':m[1].toLowerCase()));fs.writeFileSync(f,Buffer.from(m[2],'base64'));imgP.push(f)})}}catch{}
    /* v63.124: outras paginas citadas pelo usuario (a Nexo le o codigo atual delas, inclusive o que ainda nao foi publicado) */
    const REFS=(Array.isArray(refs)?refs:[]).filter(x=>x&&okId(x.id)&&x.id!==id).slice(0,3).map(x=>({id:x.id,name:String(x.name||'').slice(0,80),dir:path.join(H.MD(),x.id)})).filter(x=>fs.existsSync(x.dir)).map(x=>Object.assign(x,{main:(H.mainHtml(x.dir)||'').replace(/^\//,'')}));
    const REFT=REFS.length?'[Outras páginas citadas (leia direto da pasta delas com Read/Glob; é o código atual, inclusive o que ainda não foi publicado): '+REFS.map(x=>'"'+x.name+'" = pasta '+x.dir+' (arquivo principal '+x.main+'; edições feitas no editor que ainda não entraram no HTML ficam em _sl_ops.json: ins = bloco novo com html, text = texto trocado, attr = atributo ou imagem trocada, code = efeito). Para usar uma imagem de lá nesta página, escreva o endereço como sl-copy:'+x.id+'/<caminho do arquivo> que o app copia o arquivo para cá').join(' ; ')+'. Só leia; nunca edite a outra página.]\n\n':'';
    const MODE=intentOf(prompt),MAP=pageMap(dir,main),SIG0=timingSig(dir),speedQ=MODE=='edit'&&SPEEDQ.test(String(prompt||''));
    const pl=String(prompt||'').length,SIMPLE=MODE=='edit'&&pl<=220&&!imgP.length&&!sel&&!speedQ;
    const effR=MODE=='chat'?((!EFF[effort]||effort=='low'||effort=='medium')&&pl>260?'high':effort):(SIMPLE&&(effort=='high'||effort=='xhigh'||effort=='max')?'medium':effort);
    const mkMsg=withMap=>REFT+(imgP.length?`[O usuário anexou ${imgP.length} imagem(ns) para você olhar com a ferramenta Read: ${imgP.join(' ; ')}. São só referência visual: não copie para a página.]\n\n`:'')+`[Arquivo principal: ${main.replace(/^\//,'')}]\n\n`+(MAP&&withMap?`<mapa_da_pagina>\n${MAP}\n</mapa_da_pagina>\n\n`:'')+'<modo>'+(MODE=='chat'?'conversa':'alterar')+'</modo>\n\n'+String(prompt||'')+(sel?`\n\n<selecionado>\n${String(sel).slice(0,6000)}\n</selecionado>`:'');
    let sessionId=sid&&/^[0-9a-f-]{36}$/i.test(sid)?sid:uuid(),resume=!!(sid&&/^[0-9a-f-]{36}$/i.test(sid));
    const MAPH=hashOf(MAP||''),msg=mkMsg(!(resume&&LASTMAP.get(id)===MAPH));
    const TOUCH=new Set();
    const once=(useResume,m2)=>new Promise(res=>{
      const args=['-p','--input-format','stream-json','--output-format','stream-json','--verbose','--include-partial-messages','--permission-mode','acceptEdits','--tools',MODE=='chat'?'Read,Glob,Grep':'Read,Edit,Write,Glob,Grep','--strict-mcp-config','--disable-slash-commands','--max-turns','40','--append-system-prompt-file',sysF].concat(SIMPLE?['--model','sonnet']:[]).concat(imgP.length?['--add-dir',imgDir]:[]).concat(REFS.flatMap(x=>['--add-dir',x.dir])).concat(EFF[effR]?['--effort',effR]:[]).concat(useResume?['--resume',sessionId]:['--session-id',sessionId]);
      let p;try{p=spawn(b.bin,args,{cwd:dir,env:cleanEnv(),windowsHide:true,shell:needShell(b.bin),stdio:['pipe','pipe','pipe']})}catch(er){return res({err:String(er.message||er)})}
      const st={p,canceled:0};RUN.set(id,st);let buf='',err='',final=null,text='',lim=null;const tm=setTimeout(()=>{st.timeout=1;kill(p)},12*60*1000);
      const line=l=>{if(!l.trim())return;let o;try{o=JSON.parse(l)}catch{return}
        if(o.type=='stream_event'&&o.event&&o.event.type=='content_block_delta'&&o.event.delta&&o.event.delta.type=='text_delta'){text+=o.event.delta.text;send(wc,{rid,k:'delta',t:o.event.delta.text})}
        else if(o.type=='stream_event'&&o.event&&o.event.type=='message_start'){if(text&&!/\n$/.test(text)){text+='\n\n';send(wc,{rid,k:'delta',t:'\n\n'})}}
        else if(o.type=='assistant'&&o.message&&Array.isArray(o.message.content)){for(const c of o.message.content)if(c.type=='tool_use'){const i=c.input||{};if(/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(c.name)&&i.file_path){try{const rp=path.relative(dir,path.resolve(dir,String(i.file_path))).split(path.sep).join('/');if(rp&&!rp.startsWith('..'))TOUCH.add(rp)}catch{}}send(wc,{rid,k:'tool',n:c.name,f:path.basename(String(i.file_path||i.path||i.pattern||''))})}}
        else if(o.type=='rate_limit_event'&&o.rate_limit_info&&(require('./usage.js').note(o.rate_limit_info),0));
        else if(o.type=='rate_limit_event'&&o.rate_limit_info&&/reject|exceed|limit_reached/i.test(String(o.rate_limit_info.status||'')))lim=o.rate_limit_info;
        else if(o.type=='result')final=o};
      p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){line(buf.slice(0,i));buf=buf.slice(i+1)}});
      p.stderr.on('data',d=>{err+=d});
      p.on('error',er=>{clearTimeout(tm);RUN.delete(id);res({err:String(er.code=='ENOENT'?'não encontrei o claude':er.message),needInstall:er.code=='ENOENT'})});
      p.on('close',code=>{clearTimeout(tm);if(buf.trim())line(buf);RUN.delete(id);res({code,final,err,text,lim,canceled:st.canceled,timeout:st.timeout})});
      try{p.stdin.on('error',()=>{});p.stdin.end(sendIn(m2||msg))}catch{}});
    const rmImg=()=>{try{fs.rmSync(imgDir,{recursive:true,force:true})}catch{}};
    const baseP=H.probe&&MODE!='chat'?H.probe(id).catch(()=>null):Promise.resolve(null);
    let r=await once(resume);
    if(resume&&r&&!r.canceled&&r.final&&r.final.is_error&&/no conversation found|session/i.test(String(r.final.result||r.err||''))&&!(r.text||'').trim()){sessionId=uuid();resume=false;r=await once(false,mkMsg(true))}
    rmImg();
    if(r&&r.final&&!r.final.is_error&&!r.canceled&&!r.timeout)LASTMAP.set(id,MAPH);else LASTMAP.delete(id);
    /* nada de mexer nos arquivos internos do Shark Lab */
    const changed=diffSnap(dir,files),out={ok:true,sid:sessionId,changed:changed.slice(0,40),n:changed.length,bk:(changed.length||FLAT)?stamp:null,flat:FLAT,main,mode:MODE};
    let reverted='',fixed=0,speedNo=0;
    if(speedQ&&!r.canceled&&!r.timeout&&r.final&&!r.final.is_error&&timingSig(dir)===SIG0){
      send(wc,{rid,k:'note',t:'Nenhum tempo mudou ainda. Procurando de novo onde a velocidade é controlada…'});
      const r3=await once(true,'ATENÇÃO: o pedido foi sobre velocidade/tempo, mas nenhum valor de tempo mudou nos arquivos da página (animation-duration, transition, setInterval, autoplay, speed, variáveis CSS...). Veja de novo o MAPA DA PÁGINA, abra os arquivos que controlam o movimento e mude de verdade, onde vale. Se for uma biblioteca, mude as opções dela. Se for impossível, explique o motivo em uma frase. Pedido do usuário: '+String(prompt||'').slice(0,400));
      if(r3&&r3.final&&!r3.final.is_error)r=r3;
      if(timingSig(dir)===SIG0)speedNo=1}
    if(REFS.length&&MODE!='chat'){try{let h=fs.readFileSync(dir+main,'utf8'),n=0;h=h.replace(/sl-copy:([\w-]{2,40})\/([^"'()\s<>]+)/g,(m,oid,rel)=>{const R=REFS.find(x=>x.id===oid);if(!R)return m;const src=path.normalize(path.join(R.dir,rel)),dst=path.normalize(path.join(dir,rel));if(!src.startsWith(R.dir+path.sep)||!dst.startsWith(path.normalize(dir)+path.sep)||!fs.existsSync(src))return m;try{if(!fs.existsSync(dst)){fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(src,dst)}n++;return rel}catch{return m}});if(n)fs.writeFileSync(dir+main,h)}catch{}}
    {const c0=diffSnap(dir,files);changed.length=0;c0.forEach(x=>changed.push(x))}
    /* guarda de imagens: se o pedido tirar ou apagar imagens sem você ter pedido, volta tudo ao que era antes */
    const mainRel=String(main||'').replace(/^\/+/,'');const goneN=changed.filter(x=>isImg(x)&&!fs.existsSync(path.join(dir,x))&&(!TOUCH.size||TOUCH.has(String(x).replace(/^\/+/,''))));
    if(MODE!='chat'&&changed.length&&!r.canceled&&IS0&&(TOUCH.size?(TOUCH.has(mainRel)||goneN.length):changed.some(x=>String(x).replace(/^\/+/,'')==mainRel)||goneN.length)&&!/remov|retir|tir(a|e|ar|ando|em|ou)\b|apag|delet|exclu|elimin|sem (a |as |nenhuma |imagem|imagens|foto|fotos)|esconde|oculta|substitu|troc\w*.{0,20}(imagem|imagens|foto|fotos|se[cç][aã]o|sess[aã]o)|(imagem|imagens|foto|fotos).{0,20}(n[aã]o precisa|pode sair|fora)/i.test(String(prompt||''))){let lost='';try{const IS1=imgStat(fs.readFileSync(dir+main,'utf8'));
      if(goneN.length)lost='apagaria '+goneN.length+' imagem'+(goneN.length>1?'ns':'');else if(IS1.n<IS0.n)lost='tiraria '+(IS0.n-IS1.n)+' imagem'+(IS0.n-IS1.n>1?'ns':'')+' da página';else if(IS0.d>20000&&IS1.d<IS0.d*0.9)lost='perderia imagens que estão dentro da página'}catch{}
      if(lost){try{restoreSome(dir,bkDir,TOUCH.size?TOUCH:new Set(changed.map(x=>String(x).replace(/^\/+/,''))))}catch{}reverted='imagem: '+lost;changed.length=0}}
    if(MODE!='chat'&&changed.length&&!r.canceled&&!r.timeout&&H.probe){
      send(wc,{rid,k:'note',t:'Conferindo se a página ficou certa…'});
      const base=await baseP;let post=await H.probe(id).catch(()=>null),why=brokenWhy(base,post);
      if(why){await new Promise(x=>setTimeout(x,1500));post=await H.probe(id).catch(()=>null);why=brokenWhy(base,post)}
      if(why){send(wc,{rid,k:'note',t:'Achei um problema ('+why+'). Corrigindo…'});
        const fixMsg='ATENÇÃO: depois da sua alteração a página ficou com problema ('+why+'). Corrija agora: reverta com cuidado o trecho que quebrou e refaça o pedido de forma segura, sem apagar o que já funcionava. Pedido original do usuário: '+String(prompt||'').slice(0,400);
        const r2=await once(true,fixMsg);if(r2&&r2.final&&!r2.final.is_error){r=r2}
        const ch2=diffSnap(dir,files);changed.length=0;ch2.forEach(x=>changed.push(x));
        post=await H.probe(id).catch(()=>null);why=brokenWhy(base,post);
        if(!why)fixed=1;
        else{try{restoreSome(dir,bkDir,TOUCH.size?TOUCH:new Set(changed.map(x=>String(x).replace(/^\/+/,''))))}catch{}reverted=why;changed.length=0}}}
    out.n=changed.length;out.changed=changed.slice(0,40);out.bk=(changed.length||FLAT)?stamp:null;if(reverted)out.reverted=reverted;if(fixed)out.fixed=1;if(speedNo&&!reverted)out.speedNo=1;
    if(!changed.length&&!FLAT){try{fs.rmSync(bkDir,{recursive:true,force:true})}catch{}}
    else{try{const L=fs.readdirSync(path.join(BK(),id)).sort();while(L.length>15){fs.rmSync(path.join(BK(),id,L.shift()),{recursive:true,force:true})}}catch{}}
    if(r.err&&!r.final&&r.needInstall){out.ok=false;out.needInstall=1;return out}
    if(r.canceled){out.canceled=1;out.text=(r.text||'').trim();return out}
    if(r.timeout){out.error='Demorou demais e eu parei. O que já foi feito foi mantido; você pode desfazer.';return out}
    const learn=t=>{const L=[];t=String(t||'').replace(/^[ \t]*MEMORIA:[ \t]*(.+)$/gim,(_,x)=>{x=x.trim().slice(0,200);if(x)L.push(x);return''}).replace(/\n{3,}/g,'\n\n').trim();return{t,L}};
    const fin=r.final,errTxt=String((fin&&fin.result)||'')+' '+String(r.err||'');
    if(!fin){out.error=/not logged|\/login|log in/i.test(errTxt)?'':(String(r.err||'').trim().split('\n').slice(-2).join(' ').slice(0,220)||'O Claude não respondeu.');if(/not logged|\/login|log in/i.test(errTxt))out.needLogin=1;return out}
    if(fin.is_error){if(/not logged|\/login|invalid api key|authentication|credentials/i.test(errTxt))out.needLogin=1;else if(r.lim||/(hit|reached|exceeded)\b.{0,40}limit|limit (reached|exceeded)|usage limit|quota|out of .{0,20}usage/i.test(errTxt)&&!/not your usage limit|temporarily|overload/i.test(errTxt))out.limit=1;else out.error=String(fin.result||'Erro do Claude').slice(0,220);out.text=(r.text||'').trim();return out}
    const lr=learn(fin.result||r.text||'');out.text=lr.t;out.mode=MODE;{const fx=[];out.text=out.text.replace(/^[ \t]*AJUSTE:[ \t]*(.+)$/gim,(_,x)=>{const i=x.indexOf('|'),sel=(i<0?x:x.slice(0,i)).trim().replace(/^["'`]|["'`]$/g,''),why=(i<0?'':x.slice(i+1)).trim();if(sel&&fx.length<20)fx.push({sel:sel.slice(0,200),why:why.slice(0,260)});return''}).replace(/\n{3,}/g,'\n\n').trim();if(fx.length)out.fixes=fx}if(lr.L.length){const cur=memLoad(memF),add=lr.L.filter(x=>!cur.some(c=>c.toLowerCase()==x.toLowerCase()));if(add.length){try{fs.writeFileSync(memF,JSON.stringify(cur.concat(add).slice(-40)));out.learned=add}catch{}}}
    if(MODE!='chat'&&changed.length&&!reverted){try{dj=dLoad(dF);const a=Array.isArray(dj[pk])?dj[pk]:[];a.push({id,n:String(pageName||'').slice(0,40),q:String(prompt||'').replace(/\s+/g,' ').slice(0,160),a:String(out.text||'').replace(/\s+/g,' ').slice(0,120),t:Date.now()});dj[pk]=a.slice(-20);fs.writeFileSync(dF,JSON.stringify(dj))}catch{}}
    return out});
  ipcMain.handle('cc:mem',()=>memLoad(path.join(H.userData(),'cc-memoria.json')));
  ipcMain.handle('cc:memdel',(_,{i})=>{const f=path.join(H.userData(),'cc-memoria.json'),a=memLoad(f);if(Number.isInteger(i)&&i>=0&&i<a.length)a.splice(i,1);try{fs.writeFileSync(f,JSON.stringify(a))}catch{}return a});
  /* ditado: abre o "Digitação por voz" do Windows (tecla Windows + H) no campo que está com o cursor */
  ipcMain.handle('cc:dictate',()=>new Promise(res=>{if(process.platform!='win32')return res({ok:false,error:'so no Windows'});
    const ps="Add-Type -Namespace W -Name K -MemberDefinition '[DllImport(\"user32.dll\")] public static extern void keybd_event(byte b, byte s, uint f, UIntPtr e);';[W.K]::keybd_event(0x5B,0,0,[UIntPtr]::Zero);[W.K]::keybd_event(0x48,0,0,[UIntPtr]::Zero);Start-Sleep -Milliseconds 60;[W.K]::keybd_event(0x48,0,2,[UIntPtr]::Zero);[W.K]::keybd_event(0x5B,0,2,[UIntPtr]::Zero)";
    try{const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-WindowStyle','Hidden','-Command',ps],{windowsHide:true});p.on('error',()=>res({ok:false}));p.on('close',c=>res({ok:c===0}))}catch{res({ok:false})}}));

  /* desfazer/refazer da Nexo: antes de voltar, guarda o estado atual (para poder refazer) */
  const swapBk=(id,bk)=>{try{if(!okId(id)||!/^[\w-]+$/.test(String(bk||'')))return{ok:false,error:'cópia inválida'};
    const bkDir=path.join(BK(),id,bk),mf=path.join(bkDir,'meta.json');if(!fs.existsSync(mf))return{ok:false,error:'Não tenho mais a cópia desta alteração.'};
    const meta=JSON.parse(fs.readFileSync(mf,'utf8')),dir=path.join(H.MD(),id);if(!fs.existsSync(dir))return{ok:false,error:'Página não encontrada.'};
    const nb=Date.now()+'-'+Math.random().toString(36).slice(2,6),nd=path.join(BK(),id,nb);
    try{const files=snapshot(dir,nd);fs.writeFileSync(path.join(nd,'imgs.json'),JSON.stringify(Object.fromEntries(Object.entries(files).filter(([r,o])=>o.img&&o.h).map(([r,o])=>[r,o.h]))));fs.writeFileSync(path.join(nd,'list.json'),JSON.stringify(Object.keys(files)));let ops=null;try{ops=JSON.parse(fs.readFileSync(path.join(dir,'_sl_ops.json'),'utf8'))}catch{}fs.writeFileSync(path.join(nd,'meta.json'),JSON.stringify({ops,time:Date.now(),swap:1}))}catch(er){try{fs.rmSync(nd,{recursive:true,force:true})}catch{}return{ok:false,error:'Não consegui guardar a cópia: '+String(er.message||er)}}
    restoreBk(dir,bkDir);
    if(Array.isArray(meta.ops))fs.writeFileSync(path.join(dir,'_sl_ops.json'),JSON.stringify(meta.ops));fs.rmSync(bkDir,{recursive:true,force:true});return{ok:true,ops:Array.isArray(meta.ops)?meta.ops:null,bk:nb}}catch(e){return{ok:false,error:String(e.message||e)}}};
  ipcMain.handle('cc:undo',(_,{id,bk})=>swapBk(id,bk));
  ipcMain.handle('cc:redo',(_,{id,bk})=>swapBk(id,bk));
};
module.exports._h={findBin,cleanEnv,needShell,sendIn,status};module.exports._t={snapshot,diffSnap,walk,cleanJunk,pageMap,timingSig,intentOf,sendIn};module.exports.cleanJunk=cleanJunk;
