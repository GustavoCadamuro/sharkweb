# Mapa do Shark Lab (gerado por tools/map.py, nao editar)

Procure uma funcao: `grep "^nome " docs/FUNCOES.txt` (arquivo, linha). Leia so o trecho: Read com offset/limit.
ATENCAO: o index.html tem linhas enormes (uma tela inteira em 1 linha). Sempre use limit pequeno e `cut -c1-300` ao inspecionar.

## Arquivos

- `acorn.js` (9 linhas) 
- `acut.js` (105 linhas) Corte de fala natural: segue as regras da skill "audio".
- `adl.js` (101 linhas) v63.80: Biblioteca de Anuncios do Facebook dentro do Shark Lab.
- `agent.js` (564 linhas) 
- `apex.js` (533 linhas) Apex: gestor de trafego do Shark Lab. Motor unico (celular, computador e nuvem).
- `apexcloud.js` (119 linhas) Apex na nuvem (GitHub Actions). Roda a cada hora, mesmo com o computador desligado.
- `apexio.js` (54 linhas) Apex: leitura de dados (Facebook + Cakto) e acoes, fora do app. Usado pela nuvem.
- `apexmain.js` (168 linhas) Apex no computador: instalacao da nuvem (GitHub), Telegram, chave do Claude e chat.
- `cc.js` (286 linhas) v63.74: chat com o Claude Code do próprio PC (sem API). Roda "claude -p" dentro da pasta da página,
- `crea.js` (344 linhas) v63.80: secao Criativos (copy com o Claude do PC + edicao de audio/video) e analise da Biblioteca de Anuncios.
- `diag.js` (26 linhas) Shark Lab - verificacao da copia da pagina (so roda quando a copia e aberta com ?diag=1, nunca na pagina publi
- `h2i.js` (2 linhas) # sourceMappingURL=html-to-image.js.map
- `kraken.js` (34 linhas) v63.124: KRAKEN - cacador de ofertas validadas. Pesquisa (Claude do PC + Biblioteca de Anuncios), nota, tornei
- `main.js` (987 linhas) v63.85: todo "Salvar/Baixar" vai direto para a pasta Downloads do Windows, sem janela (nome repetido vira "nom
- `nacl.js` (1 linhas) 
- `patch-x.js` (42 linhas) elementos de conversao: blocos com data-sl-x (no editor so aparecem como cartoes; na pagina funcionam de verda
- `patch.js` (92 linhas) v63.114: a página sempre abre no topo ao atualizar (não volta para a oferta); o link com #oferta, #planos etc.
- `preload.js` (2 linhas) 
- `trkx.js` (164 linhas) Shark Lab: gasto de anuncios (TikTok, Taboola, Google) e vendas por webhook. Usado no computador e no celular.
- `usage.js` (21 linhas) v63.84: uso do Claude na semana. Guarda SO o que o proprio Claude informa (rate_limit_event); nunca estima.
- `viper.js` (179 linhas) v63.115: VIPER 2 — motor puro (sem tela, sem rede): qualifica, pontua, ranqueia e aprende.
- `vz.js` (106 linhas) v63.77: reconhecimento de voz no proprio PC (whisper.cpp), com pontuacao. Baixa uma vez (programa + modelo) e 
- `index.html` (5555 linhas) tela inteira do app (CSS + HTML + 1 script grande). O celular e gerado a partir dele por `tools/port.py` (www/)
- `../mobile/m-core.js` camada do celular (mesma `api` do desktop); `m-ui.js`, `boot.js`, `speed.js`, `sw.js`

## Secoes do index.html (marcadores)

- 514: v63.108: celular (Visual 2 padrão)
- 542: v63.109: Campanhas no celular — setinha dos filtros e modo Tabela
- 590: v63: visual novo (azul-tubarão) e toques finais
- 710: v63.54: rolagem lateral, olhinho, produto
- 739: v63.55: Personalizar em duas listas
- 746: v63.55: erro de vinculação
- 748: v63.55: funil
- 758: v63.55: vendas por horário
- 765: v63.56: lista corrida, sem rolagem vertical interna
- 772: v63.57: seleção, escudo, status, colunas
- 784: v63.58: cores por métrica, caixinha do orçamento, olhinho do Dashboard
- 812: v63.59: funil e mapa no Dashboard, olhinho só nos números
- 842: v63.59: Campanhas com mais respiro
- 895: v63.92: Campanhas clean e profissional (só visual)
- 940: v63.84: Criativos premium (limpo, espaçado)
- 1476: v63.36: conectar PC e celular de forma guiada
- 1512: v63.37: aviso de renovação da hospedagem (Hostinger) + proteção do site publicado
- 1543: v63.47: Mapa de calor (dados reais das visitas)
- 1627: v63.68: velocidade da página (nota 0 a 100 como o Google PageSpeed)
- 1755: v63.17: seções (divisórias) na tela Páginas: só organização visual
- 1795: v63: miniaturas. Cada aparelho guarda as suas (fora dos arquivos da página), então nunca v
- 1812: v63: Continuar de onde parou (celular). Discreto: some sozinho quando não há nada pendente
- 2088: v63.80: CRIATIVOS
- 2251: Vortex: Variações de criativo (v63.83)
- 2280: v63.120: Vortex · Converter arquivos
- 2468: v63.84: EDITOR DE ÁUDIO (manual, sem Claude)
- 2650: v63.116: FINCUT — editor de vídeo e áudio com projetos (o editor antigo vira o motor)
- 2745: v63.84: anel de uso do Claude (so dados que o proprio Claude informa)
- 2762: v63.80: BIBLIOTECA DE ANUNCIOS
- 2797: v63.85: VIPER (espião de ofertas que escalam)
- 2852: v63.115: VIPER 2 — caçador autônomo de anúncios escalados (low ticket)
- 3034: Apex: gestor de tráfego (v63.82)
- 3304: v63.122: Botao de upsell da Cakto (1 clique) ligado a um botao que ja existe na pagina, se
- 3793: v63.35: Qualidade da imagem (peso em KB/MB) + Imagens pesadas
- 3873: Velocidade (v49)
- 3902: v63: Título e compartilhamento (aba do navegador, Google, WhatsApp e Facebook)
- 3930: v63: voltar para a publicação anterior (guarda as 2 últimas; vale para as edições do edito
- 3938: v63: imagens para anúncios (Facebook e Instagram): quadrada, vertical e stories
- 3973: v63: lixeira (30 dias) e backup
- 4055: v61: Ver minhas modificações (celular)
- 4087: Dashboard
- 4197: Vendas por horário (v63.55): bloco com período e produto próprios
- 4230: v63.53: Campanhas (status real, metricas escolhidas, desfazer)
- 4298: v63.57: desativadas hoje, seleção em lote, escudo
- 4450: v63.62: codigo de rastreio das campanhas (copiar e colar nos anuncios)
- 4479: v63.65: Verificar UTM — quais campanhas estao com o codigo colado certo nos anuncios
- 4652: v63.50: tela Campanhas, v63.49: dashboard novo + mapa de calor + rastreamento de vendas (U
- 4740: Ponte com o Claude (plano Pro, sem chave de API)
- 4760: Página inteira: copiar o código e aplicar trocas (v55)
- 4772: v63.14: Criar Upsell / Downsell (só gera e copia o prompt)
- 4861: Funis
- 4914: v63.8: Produtos (pastas de páginas por produto; só organização)
- 4929: v63.33: trocar de página do mesmo produto sem sair do editor
- 4939: v63.73: Copiar funil (páginas do produto num código só, para mandar ao Claude como referên
- 4959: v63.73: Fixar, Duplicar e arrastar (Produtos e Páginas)
- 5002: v63.30: Criar funil (cola o código do Claude → produto + páginas + funil ligado)
- 5512: v63.95: Meus elementos, modelos e referências do Nexo (biblioteca global, vale para todos 

## Linhas gigantes (mais de 6000 caracteres)

102 (6k), 957 (11k), 4327 (121k)
