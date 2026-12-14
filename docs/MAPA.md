# Mapa do Shark Lab (gerado por tools/map.py, nao editar)

Procure uma funcao: `grep "^nome " docs/FUNCOES.txt` (arquivo, linha). Leia so o trecho: Read com offset/limit.
ATENCAO: o index.html tem linhas enormes (uma tela inteira em 1 linha). Sempre use limit pequeno e `cut -c1-300` ao inspecionar.

## Arquivos

- `acorn.js` (9 linhas) 
- `acut.js` (105 linhas) Corte de fala natural: segue as regras da skill "audio".
- `adl.js` (101 linhas) v63.80: Biblioteca de Anuncios do Facebook dentro do Shark Lab.
- `agent.js` (521 linhas) 
- `apex.js` (531 linhas) Apex: gestor de trafego do Shark Lab. Motor unico (celular, computador e nuvem).
- `apexcloud.js` (119 linhas) Apex na nuvem (GitHub Actions). Roda a cada hora, mesmo com o computador desligado.
- `apexio.js` (54 linhas) Apex: leitura de dados (Facebook + Cakto) e acoes, fora do app. Usado pela nuvem.
- `apexmain.js` (168 linhas) Apex no computador: instalacao da nuvem (GitHub), Telegram, chave do Claude e chat.
- `cc.js` (280 linhas) v63.74: chat com o Claude Code do próprio PC (sem API). Roda "claude -p" dentro da pasta da página,
- `crea.js` (344 linhas) v63.80: secao Criativos (copy com o Claude do PC + edicao de audio/video) e analise da Biblioteca de Anuncios.
- `diag.js` (26 linhas) Shark Lab - verificacao da copia da pagina (so roda quando a copia e aberta com ?diag=1, nunca na pagina publi
- `h2i.js` (2 linhas) # sourceMappingURL=html-to-image.js.map
- `kraken.js` (34 linhas) v63.124: KRAKEN - cacador de ofertas validadas. Pesquisa (Claude do PC + Biblioteca de Anuncios), nota, tornei
- `main.js` (878 linhas) v63.85: todo "Salvar/Baixar" vai direto para a pasta Downloads do Windows, sem janela (nome repetido vira "nom
- `nacl.js` (1 linhas) 
- `patch-x.js` (42 linhas) elementos de conversao: blocos com data-sl-x (no editor so aparecem como cartoes; na pagina funcionam de verda
- `patch.js` (92 linhas) v63.114: a página sempre abre no topo ao atualizar (não volta para a oferta); o link com #oferta, #planos etc.
- `preload.js` (2 linhas) 
- `trkx.js` (164 linhas) Shark Lab: gasto de anuncios (TikTok, Taboola, Google) e vendas por webhook. Usado no computador e no celular.
- `usage.js` (21 linhas) v63.84: uso do Claude na semana. Guarda SO o que o proprio Claude informa (rate_limit_event); nunca estima.
- `viper.js` (179 linhas) v63.115: VIPER 2 — motor puro (sem tela, sem rede): qualifica, pontua, ranqueia e aprende.
- `vz.js` (106 linhas) v63.77: reconhecimento de voz no proprio PC (whisper.cpp), com pontuacao. Baixa uma vez (programa + modelo) e 
- `index.html` (5433 linhas) tela inteira do app (CSS + HTML + 1 script grande). O celular e gerado a partir dele por `tools/port.py` (www/)
- `../mobile/m-core.js` camada do celular (mesma `api` do desktop); `m-ui.js`, `boot.js`, `speed.js`, `sw.js`

## Secoes do index.html (marcadores)

- 513: v63.108: celular (Visual 2 padrão)
- 541: v63.109: Campanhas no celular — setinha dos filtros e modo Tabela
- 589: v63: visual novo (azul-tubarão) e toques finais
- 709: v63.54: rolagem lateral, olhinho, produto
- 738: v63.55: Personalizar em duas listas
- 745: v63.55: erro de vinculação
- 747: v63.55: funil
- 757: v63.55: vendas por horário
- 764: v63.56: lista corrida, sem rolagem vertical interna
- 771: v63.57: seleção, escudo, status, colunas
- 783: v63.58: cores por métrica, caixinha do orçamento, olhinho do Dashboard
- 811: v63.59: funil e mapa no Dashboard, olhinho só nos números
- 841: v63.59: Campanhas com mais respiro
- 894: v63.92: Campanhas clean e profissional (só visual)
- 939: v63.84: Criativos premium (limpo, espaçado)
- 1475: v63.36: conectar PC e celular de forma guiada
- 1511: v63.37: aviso de renovação da hospedagem (Hostinger) + proteção do site publicado
- 1542: v63.47: Mapa de calor (dados reais das visitas)
- 1626: v63.68: velocidade da página (nota 0 a 100 como o Google PageSpeed)
- 1754: v63.17: seções (divisórias) na tela Páginas: só organização visual
- 1794: v63: miniaturas. Cada aparelho guarda as suas (fora dos arquivos da página), então nunca v
- 1810: v63: Continuar de onde parou (celular). Discreto: some sozinho quando não há nada pendente
- 2075: v63.80: CRIATIVOS
- 2238: Vortex: Variações de criativo (v63.83)
- 2267: v63.120: Vortex · Converter arquivos
- 2455: v63.84: EDITOR DE ÁUDIO (manual, sem Claude)
- 2637: v63.116: FINCUT — editor de vídeo e áudio com projetos (o editor antigo vira o motor)
- 2732: v63.84: anel de uso do Claude (so dados que o proprio Claude informa)
- 2749: v63.80: BIBLIOTECA DE ANUNCIOS
- 2784: v63.85: VIPER (espião de ofertas que escalam)
- 2839: v63.115: VIPER 2 — caçador autônomo de anúncios escalados (low ticket)
- 3021: Apex: gestor de tráfego (v63.82)
- 3288: v63.122: Botao de upsell da Cakto (1 clique) ligado a um botao que ja existe na pagina, se
- 3737: v63.35: Qualidade da imagem (peso em KB/MB) + Imagens pesadas
- 3796: Velocidade (v49)
- 3825: v63: Título e compartilhamento (aba do navegador, Google, WhatsApp e Facebook)
- 3853: v63: voltar para a publicação anterior (guarda as 2 últimas; vale para as edições do edito
- 3861: v63: imagens para anúncios (Facebook e Instagram): quadrada, vertical e stories
- 3896: v63: lixeira (30 dias) e backup
- 3933: v61: Ver minhas modificações (celular)
- 3965: Dashboard
- 4075: Vendas por horário (v63.55): bloco com período e produto próprios
- 4108: v63.53: Campanhas (status real, metricas escolhidas, desfazer)
- 4176: v63.57: desativadas hoje, seleção em lote, escudo
- 4328: v63.62: codigo de rastreio das campanhas (copiar e colar nos anuncios)
- 4357: v63.65: Verificar UTM — quais campanhas estao com o codigo colado certo nos anuncios
- 4530: v63.50: tela Campanhas, v63.49: dashboard novo + mapa de calor + rastreamento de vendas (U
- 4618: Ponte com o Claude (plano Pro, sem chave de API)
- 4638: Página inteira: copiar o código e aplicar trocas (v55)
- 4650: v63.14: Criar Upsell / Downsell (só gera e copia o prompt)
- 4739: Funis
- 4792: v63.8: Produtos (pastas de páginas por produto; só organização)
- 4807: v63.33: trocar de página do mesmo produto sem sair do editor
- 4817: v63.73: Copiar funil (páginas do produto num código só, para mandar ao Claude como referên
- 4837: v63.73: Fixar, Duplicar e arrastar (Produtos e Páginas)
- 4880: v63.30: Criar funil (cola o código do Claude → produto + páginas + funil ligado)
- 5390: v63.95: Meus elementos, modelos e referências do Nexo (biblioteca global, vale para todos 

## Linhas gigantes (mais de 6000 caracteres)

102 (6k), 956 (10k), 4205 (121k)
