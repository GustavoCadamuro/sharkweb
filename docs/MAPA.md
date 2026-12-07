# Mapa do Shark Lab (gerado por tools/map.py, nao editar)

Procure uma funcao: `grep "^nome " docs/FUNCOES.txt` (arquivo, linha). Leia so o trecho: Read com offset/limit.
ATENCAO: o index.html tem linhas enormes (uma tela inteira em 1 linha). Sempre use limit pequeno e `cut -c1-300` ao inspecionar.

## Arquivos

- `acorn.js` (9 linhas) 
- `acut.js` (105 linhas) Corte de fala natural: segue as regras da skill "audio".
- `adl.js` (89 linhas) v63.80: Biblioteca de Anuncios do Facebook dentro do Shark Lab.
- `agent.js` (498 linhas) 
- `apex.js` (524 linhas) Apex: gestor de trafego do Shark Lab. Motor unico (celular, computador e nuvem).
- `apexcloud.js` (119 linhas) Apex na nuvem (GitHub Actions). Roda a cada hora, mesmo com o computador desligado.
- `apexio.js` (52 linhas) Apex: leitura de dados (Facebook + Cakto) e acoes, fora do app. Usado pela nuvem.
- `apexmain.js` (168 linhas) Apex no computador: instalacao da nuvem (GitHub), Telegram, chave do Claude e chat.
- `cc.js` (247 linhas) v63.74: chat com o Claude Code do próprio PC (sem API). Roda "claude -p" dentro da pasta da página,
- `crea.js` (298 linhas) v63.80: secao Criativos (copy com o Claude do PC + edicao de audio/video) e analise da Biblioteca de Anuncios.
- `diag.js` (26 linhas) Shark Lab - verificacao da copia da pagina (so roda quando a copia e aberta com ?diag=1, nunca na pagina publi
- `h2i.js` (2 linhas) # sourceMappingURL=html-to-image.js.map
- `main.js` (862 linhas) v63.85: todo "Salvar/Baixar" vai direto para a pasta Downloads do Windows, sem janela (nome repetido vira "nom
- `nacl.js` (1 linhas) 
- `patch-x.js` (42 linhas) elementos de conversao: blocos com data-sl-x (no editor so aparecem como cartoes; na pagina funcionam de verda
- `patch.js` (85 linhas) 
- `preload.js` (2 linhas) 
- `trkx.js` (164 linhas) Shark Lab: gasto de anuncios (TikTok, Taboola, Google) e vendas por webhook. Usado no computador e no celular.
- `usage.js` (19 linhas) v63.84: uso do Claude na semana. Guarda SO o que o proprio Claude informa (rate_limit_event); nunca estima.
- `vz.js` (106 linhas) v63.77: reconhecimento de voz no proprio PC (whisper.cpp), com pontuacao. Baixa uma vez (programa + modelo) e 
- `index.html` (4711 linhas) tela inteira do app (CSS + HTML + 1 script grande). O celular e gerado a partir dele por `tools/port.py` (www/)
- `../mobile/m-core.js` camada do celular (mesma `api` do desktop); `m-ui.js`, `boot.js`, `speed.js`, `sw.js`

## Secoes do index.html (marcadores)

- 500: v63: visual novo (azul-tubarão) e toques finais
- 620: v63.54: rolagem lateral, olhinho, produto
- 649: v63.55: Personalizar em duas listas
- 656: v63.55: erro de vinculação
- 658: v63.55: funil
- 668: v63.55: vendas por horário
- 675: v63.56: lista corrida, sem rolagem vertical interna
- 682: v63.57: seleção, escudo, status, colunas
- 694: v63.58: cores por métrica, caixinha do orçamento, olhinho do Dashboard
- 722: v63.59: funil e mapa no Dashboard, olhinho só nos números
- 752: v63.59: Campanhas com mais respiro
- 805: v63.92: Campanhas clean e profissional (só visual)
- 850: v63.84: Criativos premium (limpo, espaçado)
- 1267: v63.36: conectar PC e celular de forma guiada
- 1303: v63.37: aviso de renovação da hospedagem (Hostinger) + proteção do site publicado
- 1334: v63.47: Mapa de calor (dados reais das visitas)
- 1418: v63.68: velocidade da página (nota 0 a 100 como o Google PageSpeed)
- 1546: v63.17: seções (divisórias) na tela Páginas: só organização visual
- 1586: v63: miniaturas. Cada aparelho guarda as suas (fora dos arquivos da página), então nunca v
- 1602: v63: Continuar de onde parou (celular). Discreto: some sozinho quando não há nada pendente
- 1855: v63.80: CRIATIVOS
- 2009: Vortex: Variações de criativo (v63.83)
- 2214: v63.84: EDITOR DE ÁUDIO (manual, sem Claude)
- 2386: v63.84: anel de uso do Claude (so dados que o proprio Claude informa)
- 2397: v63.80: BIBLIOTECA DE ANUNCIOS
- 2432: v63.85: VIPER (espião de ofertas que escalam)
- 2556: Apex: gestor de tráfego (v63.82)
- 3045: v63.35: Qualidade da imagem (peso em KB/MB) + Imagens pesadas
- 3104: Velocidade (v49)
- 3133: v63: Título e compartilhamento (aba do navegador, Google, WhatsApp e Facebook)
- 3161: v63: voltar para a publicação anterior (guarda as 2 últimas; vale para as edições do edito
- 3169: v63: imagens para anúncios (Facebook e Instagram): quadrada, vertical e stories
- 3204: v63: lixeira (30 dias) e backup
- 3239: v61: Ver minhas modificações (celular)
- 3271: Dashboard
- 3381: Vendas por horário (v63.55): bloco com período e produto próprios
- 3414: v63.53: Campanhas (status real, metricas escolhidas, desfazer)
- 3482: v63.57: desativadas hoje, seleção em lote, escudo
- 3633: v63.62: codigo de rastreio das campanhas (copiar e colar nos anuncios)
- 3662: v63.65: Verificar UTM — quais campanhas estao com o codigo colado certo nos anuncios
- 3814: v63.50: tela Campanhas, v63.49: dashboard novo + mapa de calor + rastreamento de vendas (U
- 3902: Ponte com o Claude (plano Pro, sem chave de API)
- 3922: Página inteira: copiar o código e aplicar trocas (v55)
- 3934: v63.14: Criar Upsell / Downsell (só gera e copia o prompt)
- 4023: Funis
- 4076: v63.8: Produtos (pastas de páginas por produto; só organização)
- 4091: v63.33: trocar de página do mesmo produto sem sair do editor
- 4101: v63.73: Copiar funil (páginas do produto num código só, para mandar ao Claude como referên
- 4121: v63.73: Fixar, Duplicar e arrastar (Produtos e Páginas)
- 4164: v63.30: Criar funil (cola o código do Claude → produto + páginas + funil ligado)
- 4668: v63.95: Meus elementos, modelos e referências do Nexo (biblioteca global, vale para todos 

## Linhas gigantes (mais de 6000 caracteres)

102 (6k), 1014 (7k), 3511 (121k)
