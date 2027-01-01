# Mapa do Shark Lab (gerado por tools/map.py, nao editar)

Procure uma funcao: `grep "^nome " docs/FUNCOES.txt` (arquivo, linha). Leia so o trecho: Read com offset/limit.
ATENCAO: o index.html tem linhas enormes (uma tela inteira em 1 linha). Sempre use limit pequeno e `cut -c1-300` ao inspecionar.

## Arquivos

- `acorn.js` (9 linhas) 
- `acut.js` (105 linhas) Corte de fala natural: segue as regras da skill "audio".
- `adl.js` (118 linhas) v63.80: Biblioteca de Anuncios do Facebook dentro do Shark Lab.
- `agent.js` (564 linhas) 
- `apex.js` (633 linhas) Apex: gestor de trafego do Shark Lab. Motor unico (celular, computador e nuvem).
- `apexcloud.js` (149 linhas) Apex na nuvem (GitHub Actions). Roda a cada hora, mesmo com o computador desligado.
- `apexio.js` (53 linhas) Apex: leitura de dados (Facebook + Cakto) e acoes, fora do app. Usado pela nuvem.
- `apexlearn.js` (258 linhas) Apex aprendendo (v63.154). Motor puro: nao conhece tela nem rede e NUNCA decide nem mexe em campanha.
- `apexmain.js` (169 linhas) Apex no computador: instalacao da nuvem (GitHub), Telegram, chave do Claude e chat.
- `cc.js` (429 linhas) v63.74: chat com o Claude Code do próprio PC (sem API). Roda "claude -p" dentro da pasta da página,
- `crea.js` (364 linhas) v63.80: secao Criativos (copy com o Claude do PC + edicao de audio/video) e analise da Biblioteca de Anuncios.
- `diag.js` (26 linhas) Shark Lab - verificacao da copia da pagina (so roda quando a copia e aberta com ?diag=1, nunca na pagina publi
- `guard.js` (124 linhas) Guarda do Shark Lab (v63.152).
- `h2i.js` (2 linhas) # sourceMappingURL=html-to-image.js.map
- `kraken.js` (123 linhas) v63.137: KRAKEN - cerebro de ofertas. Aqui fica so a parte do computador: falar com o Claude (varias perguntas
- `main.js` (1115 linhas) v63.85: todo "Salvar/Baixar" vai direto para a pasta Downloads do Windows, sem janela (nome repetido vira "nom
- `nacl.js` (1 linhas) 
- `patch-x.js` (42 linhas) elementos de conversao: blocos com data-sl-x (no editor so aparecem como cartoes; na pagina funcionam de verda
- `patch.js` (96 linhas) v63.114: a página sempre abre no topo ao atualizar (não volta para a oferta); o link com #oferta, #planos etc.
- `preload.js` (2 linhas) 
- `rx.js` (249 linhas) Raio-x dos Criativos (v63.154). Motor puro: recebe os numeros de cada anuncio (Meta) e as vendas (Cakto) e dev
- `trkx.js` (277 linhas) Shark Lab: gasto de anuncios (TikTok, Taboola, Google) e vendas por webhook. Usado no computador e no celular.
- `usage.js` (21 linhas) v63.84: uso do Claude na semana. Guarda SO o que o proprio Claude informa (rate_limit_event); nunca estima.
- `viper.js` (179 linhas) v63.115: VIPER 2 — motor puro (sem tela, sem rede): qualifica, pontua, ranqueia e aprende.
- `vz.js` (106 linhas) v63.77: reconhecimento de voz no proprio PC (whisper.cpp), com pontuacao. Baixa uma vez (programa + modelo) e 
- `index.html` (6965 linhas) tela inteira do app (CSS + HTML + 1 script grande). O celular e gerado a partir dele por `tools/port.py` (www/)
- `../mobile/m-core.js` camada do celular (mesma `api` do desktop); `m-ui.js`, `boot.js`, `speed.js`, `sw.js`

## Secoes do index.html (marcadores)

- 285: v63.153: Nexo nova (cores em variaveis: o Visual 2 nao mexe nelas, entao fica igual nos do
- 594: v63.108: celular (Visual 2 padrão)
- 622: v63.109: Campanhas no celular — setinha dos filtros e modo Tabela
- 669: v63.154: Raio-x dos Criativos e Cérebro do Apex ===== (cores em variaveis: iguais nos dois
- 813: v63.157: busca rapida (Ctrl+K, so PC) ===== (cores em variaveis: iguais nos dois visuais)
- 819: v63.146: Vendas ===== (cores em variaveis: o Visual 2 clareia cor escrita direto)
- 847: v63.145: Ontem e hoje (celular)
- 869: v63: visual novo (azul-tubarão) e toques finais
- 989: v63.54: rolagem lateral, olhinho, produto
- 1018: v63.55: Personalizar em duas listas
- 1025: v63.55: erro de vinculação
- 1027: v63.55: funil
- 1037: v63.55: vendas por horário
- 1044: v63.56: lista corrida, sem rolagem vertical interna
- 1051: v63.57: seleção, escudo, status, colunas
- 1063: v63.58: cores por métrica, caixinha do orçamento, olhinho do Dashboard
- 1091: v63.59: funil e mapa no Dashboard, olhinho só nos números
- 1121: v63.59: Campanhas com mais respiro
- 1174: v63.92: Campanhas clean e profissional (só visual)
- 1219: v63.84: Criativos premium (limpo, espaçado)
- 1785: v63.36: conectar PC e celular de forma guiada
- 1821: v63.37: aviso de renovação da hospedagem (Hostinger) + proteção do site publicado
- 1852: v63.47: Mapa de calor (dados reais das visitas)
- 1936: v63.68: velocidade da página (nota 0 a 100 como o Google PageSpeed)
- 2064: v63.17: seções (divisórias) na tela Páginas: só organização visual
- 2104: v63: miniaturas. Cada aparelho guarda as suas (fora dos arquivos da página), então nunca v
- 2121: v63: Continuar de onde parou (celular). Discreto: some sozinho quando não há nada pendente
- 2415: v63.153: Nexo nova. Olha a página de verdade, planeja, faz, confere na tela e só então res
- 2545: v63.80: CRIATIVOS
- 2708: Vortex: Variações de criativo (v63.83)
- 2737: v63.120: Vortex · Converter arquivos
- 2925: v63.84: EDITOR DE ÁUDIO (manual, sem Claude)
- 3107: v63.116: FINCUT — editor de vídeo e áudio com projetos (o editor antigo vira o motor)
- 3202: v63.84: anel de uso do Claude (so dados que o proprio Claude informa)
- 3219: v63.80: BIBLIOTECA DE ANUNCIOS
- 3254: v63.85: VIPER (espião de ofertas que escalam)
- 3309: v63.115: VIPER 2 — caçador autônomo de anúncios escalados (low ticket)
- 3492: Apex: gestor de tráfego (v63.82)
- 3817: v63.122: Botao de upsell da Cakto (1 clique) ligado a um botao que ja existe na pagina, se
- 4689: v63.35: Qualidade da imagem (peso em KB/MB) + Imagens pesadas
- 4769: Velocidade (v49)
- 4798: v63: Título e compartilhamento (aba do navegador, Google, WhatsApp e Facebook)
- 4826: v63: voltar para a publicação anterior (guarda as 2 últimas; vale para as edições do edito
- 4834: v63: imagens para anúncios (Facebook e Instagram): quadrada, vertical e stories
- 4869: v63: lixeira (30 dias) e backup
- 4951: v61: Ver minhas modificações (celular)
- 4983: Dashboard
- 5083: v63.157: busca rapida (Ctrl+K, so PC): digita o nome de uma tela, pagina ou produto e pula
- 5095: v63.157: carregamento honesto: o botao diz o que ainda esta buscando; depois, passando o m
- 5147: Vendas por horário (v63.55): bloco com período e produto próprios
- 5181: v63.146: VENDAS (quem comprou, quem gerou Pix e nao pagou, reembolsos). So le a Cakto
- 5522: v63.53: Campanhas (status real, metricas escolhidas, desfazer)
- 5621: v63.57: desativadas hoje, seleção em lote, escudo
- 5774: v63.62: codigo de rastreio das campanhas (copiar e colar nos anuncios)
- 5803: v63.65: Verificar UTM — quais campanhas estao com o codigo colado certo nos anuncios
- 5976: v63.50: tela Campanhas, v63.49: dashboard novo + mapa de calor + rastreamento de vendas (U
- 6067: Ponte com o Claude (plano Pro, sem chave de API)
- 6087: Página inteira: copiar o código e aplicar trocas (v55)
- 6099: v63.14: Criar Upsell / Downsell (só gera e copia o prompt)
- 6188: Funis
- 6241: v63.8: Produtos (pastas de páginas por produto; só organização)
- 6256: v63.33: trocar de página do mesmo produto sem sair do editor
- 6266: v63.73: Copiar funil (páginas do produto num código só, para mandar ao Claude como referên
- 6286: v63.73: Fixar, Duplicar e arrastar (Produtos e Páginas)
- 6329: v63.30: Criar funil (cola o código do Claude → produto + páginas + funil ligado)
- 6837: v63.152: Guarda. Confere sozinha (so le) se as paginas no ar e os links dos anuncios conti
- 6922: v63.95: Meus elementos, modelos e referências do Nexo (biblioteca global, vale para todos 

## Linhas gigantes (mais de 6000 caracteres)

114 (6k), 1236 (7k), 1242 (11k), 5650 (121k)
