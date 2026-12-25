# Shark Lab — guia do projeto (leia isto primeiro, é curto)

App do Gustavo (pt-BR, não técnico: respostas curtas e simples, um passo por vez). PC = Electron (zip pequeno + INSTALAR.bat); celular = APK Capacitor. Fonte única da tela: `desktop/index.html`; o celular é gerado de lá (`python3 tools/port.py` → `www/`). Detalhes de código: `docs/MAPA.md` e `grep "^nome " docs/FUNCOES.txt` (arquivo:linha). **index.html tem linhas gigantes: nunca dê cat/grep sem `cut -c1-300`; use Read com offset/limit pequeno.**

## Regras dele (valem sempre)
- "conversa comigo antes" / "lista antes de atualizar" / "não faz ainda" → NÃO mexer em nada até ele dizer claramente "pode fazer". Pergunta ou lista não é autorização. Pendências em lote: memória `/areas/shark-lab-pendencias.md` (ler antes de atualizar).
- Só funções úteis de verdade, sem peso, tela limpa (principalmente no celular). Nada quebrado. Zip pequeno.
- Atualização/reinstalação NUNCA liga o Apex nem apaga imagens/dados dele. Nunca mudar visual/texto de botão dele ao ligar um código de checkout.
- Respostas finais: 3 a 8 linhas, o que mudou e o que ele precisa fazer. Sem textão.

## Economizar token (sem perder qualidade)
1. Comece por este arquivo + `docs/MAPA.md`; ache a função com grep em `docs/FUNCOES.txt` e leia só o trecho.
2. Não releia arquivo grande já lido; edite com Edit (pequeno) ou script python de troca exata; confira com `node --check`.
3. Testes: SEMPRE `bash tools/dev/test.sh` (ou `test.sh t166 apex`): imprime só resumo e falhas. Nunca cole saída inteira.
4. Lançar: `bash tools/dev/release.sh "vXX.YY: resumo\n\nCo-Authored-By: ...\nClaude-Session: ..."` faz porta, mapa, commit, push, zip, espera APK e confere certificado. Depois SendUserFile do zip e do APK. **Regra dele (03/12): só PC por padrão** (`SKIP_APK=1 bash tools/dev/release.sh ...`, manda só o zip `SharkLab-XX.YY.zip`; o nome leva a versão para ele nunca reinstalar um zip antigo); APK/celular só quando ele pedir (`bash tools/dev/release.sh --apk`, junta as pendências).
5. Pedidos em lote; conversa nova a cada atualização grande (o contexto está aqui + memória). Modelo médio por padrão; só o mais forte para problema difícil.
6. Não instalar skills genéricas (Graphify, Superpowers, etc.): testado, não compensa neste projeto.
7. Pesquisa na web só quando o dado muda com o tempo; resposta curta, fontes ao final.

## Ambiente novo (sessão nova)
`bash tools/dev/setup.sh` (1 min, baixa Electron 33.2.1) — ou só rode `test.sh`, que chama o setup se faltar. Tudo fica em `/tmp/slw`. Testes e fixtures: `tools/dev/{tests,pw,mocks,fixtures,pack}`. APK: GitHub Actions gera ao dar push em main (release `apk-atual`, certificado fixo `511b9a45…0239` — se mudar, parar e avisar). Usar `gh api` (REST); `gh release`/GraphQL não funciona na sessão.

## Por tipo de tarefa
- **Atualizar o Shark Lab:** ler pendências → MAPA → editar → `test.sh` → `release.sh`. Conferir que nada some das páginas dele (imagens!). Número da versão vai só na mensagem do commit.
- **Apex (gestor de tráfego):** motor único `desktop/apex.js` (puro, testável: `test.sh apex`); nuvem `apexcloud.js` (GitHub Actions de hora em hora); app `apexmain.js` + bloco `apx*` no index.html. Começa DESLIGADO. Nunca deixar a IA executar ação direto: regras → revisor → ação. Detalhes em `/areas/shark-lab-gestor-de-trafego.md`.
- **Ontem e hoje (Campanhas, só celular, v63.145):** bloco `oh*` no index.html (`ohOn`, `ohSt` decide a cor, `ohOk` = sem vendas completas da Cakto nunca pinta de vermelho). Liga em `localStorage sl_oh`, usa `dd.res` (hoje) e `dd.prev` (ontem). Teste: `test.sh t204`.
- **Vendas (PC e celular, v63.146):** bloco `vd*` no index.html (`vnd` tela, `vdGroups` junta bumps e tira das cobranças quem já pagou o mesmo produto, `vdLoad` rápido a cada 30 s, `vdWa` confere na Cakto antes de abrir o WhatsApp, `vdEdit` mensagem). Leitura única em `trkx.js` (`ckSales`, `ckSale`), canal `vend` no main.js e m-core.js. SÓ LEITURA na Cakto. `cfg.vch` (já chamei) e `cfg.vmsg` sincronizam. Cores em variáveis (`--v1`…), porque o Visual 2 (`st2Gen`) clareia cor escrita direto. Teste: `test.sh t205`.
- **Kraken (cérebro de ofertas, só PC):** `desktop/kraken.js` (fala com o Claude do PC: várias perguntas ao mesmo tempo, modelo `best` = Fable e, se não der, Opus; `fast` = Sonnet; confere links) + bloco `KRAKEN-PC` no index.html (v63.144: descobre `KR_PES` 3 pesquisadores com internet → fatos em `KR.d.bra`; `din()` lê ofertas rodando na Biblioteca → `KR.d.mon`; `krSugs` buscas do Google; memória cresce a cada caçada → 5 criadores `KR_LENS` cruzam tudo → cada candidata conferida por código `krMkt` (`adl:check`, 3 janelas) → duelo `KR_SYSU` numa chamada só, modelo `best`, texto ao vivo → régua do código em `put` → `krPub`; nº 1 = `x.top`; detalhes só ao abrir, `krDos`). Gosto dele: material ÚTIL que ninguém anuncia (padrão robótica), nunca joguinho/baralho/mimo (`KR_BOBO`) nem kit genérico; quer quantidade e velocidade. Uau/Normal (`x.gosto`) entra em `krCtx`; `krTalk` conversa; `krPlan` monta o funil; `krPrompt` copia o prompt). Caçada guarda ponto de retomada em `KR.d.run`. Limite: `why()`/`usageNow()` só dizem "limite" com uso real em 100%; ocupado tenta de novo, modelo recusado troca. Teste: `test.sh t201 t202` (Claude de mentira em `mocks/krmock.js`). O celular recebe só um aviso (`port.py` troca o bloco).
- **Páginas de vendas/funil:** skill `pagina` (padrão ProvaFlash v2, quadros "Imagem para colocar", links href="#", data-sl). Botão de compra Cakto: só ligar ao botão existente, preservando 100% código, visual e texto.
- **Áudio/vídeo (cortes):** skill `audio` (cortes naturais) e `video-making`; nome do arquivo "Cv [número] Som [nicho] editado"; entregar no chat com SendUserFile (não salvar em pasta dele). Whisper só no PC dele (`vz.js`).
- **Criativos/copy:** roteiro curto e direto, ticket baixo, ganchos fortes, sem inventar depoimento/número; Higgsfield para gerar mídia só quando ele pedir. Copy: dores reais do dia a dia, frases curtas, benefício antes de recurso.
- **Claude dentro do app (cc.js / chat das páginas / Apex chat):** usa `claude -p` com a assinatura dele. Reduzir gasto = prompt curto, contexto só do necessário, modelo médio, sessão reaproveitada. Qualquer mudança aqui é atualização (precisa do "pode fazer").
