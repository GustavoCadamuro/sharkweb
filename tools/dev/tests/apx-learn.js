/* v63.154: Apex aprendendo (motor puro). Produto de cada campanha, horarios, quanto aguenta, sugestoes. E a prova de que as regras nao mudam. */
const path = require('path'), D = path.join(__dirname, '../../../desktop/');
const APX = require(D + 'apex.js'), L = require(D + 'apexlearn.js');
let nok = 0, nfail = 0; const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c || x === undefined ? '' : ' ' + (typeof x == 'string' ? x : JSON.stringify(x)))); c ? nok++ : nfail++ };
const ROB = '+500 Slides visuais de robótica', INF = '+500 Slides Visuais de Informática Básica', BUMP = 'Todos os Bônus Acima Robótica';
const NOW = Date.parse('2026-12-20T15:00:00-03:00'), H = 36e5, day = n => APX.addDay(APX.spDay(NOW), n);
const A = '120000000000001', B_ = '120000000000002', C = '120000000000003', Dd = '120000000000004', E = '120000000000005', F = '120000000000006', G = '120000000000007';
const NAMES = { [A]: 'Robô - Cv 19 (CL)', [B_]: 'Robô - Cv 25 (CL)', [C]: 'Info - Cv 7', [Dd]: 'Cv 40 info (CL)', [E]: 'Teste novo 3', [F]: 'Biologia ES - Cv 1', [G]: 'Info - Cv 9 página trocada' };
let oid = 0;
const ord = (cid, prod, t, o) => Object.assign({ id: ++oid, st: 'paid', amount: 24.9, fees: 1.2, created: new Date(t).toISOString(), paid: new Date(t).toISOString(), camp: NAMES[cid] + '|' + cid, offer: '', parent: '', prod }, o || {});
function snap(extraOrders, rowsBy) {
  const ads = [], meta = {}, orders = [];
  for (const cid in NAMES) { meta[cid] = { name: NAMES[cid], st: 'ACTIVE', eff: 'ACTIVE', db: 30, ct: '2026-11-01T10:00:00Z' }; for (let d = -6; d <= 0; d++) { const r = (rowsBy && rowsBy[cid] && rowsBy[cid][d]) || { spend: 12, clicks: 14, imps: 900, ic: 1 }; ads.push(Object.assign({ date: day(d), cid, name: NAMES[cid], lpv: 0, pur: 0 }, r)) } }
  /* A vende robotica quase sempre entre 6h e 8h; C vende informatica a tarde */
  for (let d = -6; d <= 0; d++) { for (const h of [6, 7, 7, 8]) orders.push(ord(A, ROB, APX.dayStart(day(d)) + h * H + 6e5)); orders.push(ord(A, BUMP, APX.dayStart(day(d)) + 7 * H, { offer: 'orderbump' })); if (d < 0) for (const h of [14, 15]) orders.push(ord(C, INF, APX.dayStart(day(d)) + h * H)) }
  return { ads, meta, orders: orders.concat(extraOrders || []) };
}
const ADS = {
  a1: { c: A, n: 'ad', u: '', l: ['https://oferta.portaldaprogramacao.site/robotica/?utm_source=FB'], b: 'Professor de Robótica, já imaginou ter centenas de slides prontos?' },
  a2: { c: B_, n: 'ad', u: '', l: ['https://oferta.portaldaprogramacao.site/robotica/'], b: 'Mais de 500 slides de Arduino e sensores' },
  a3: { c: C, n: 'ad', u: '', l: ['https://oferta.portaldaprogramacao.site/informatica/'], b: 'Professor de Informática' },
  a6: { c: F, n: 'ad', u: '', l: ['https://oferta.outrosite.com/biologia/'], b: 'Profesor de Biología, más de 500 diapositivas' },
  a7: { c: G, n: 'ad', u: '', l: ['https://oferta.portaldaprogramacao.site/robotica/'], b: '' }
};
const cfg = APX.conf({ on: true, observe: false });

/* 1. pecas pequenas */
ok('endereço vira chave sem ? nem #', L.linkKey('https://www.Oferta.site/Robotica/pg/x?a=1#b') == 'oferta.site/robotica/pg');
ok('palavras do nome sem lixo', JSON.stringify(L.toks('Robô - Cv 19 (CL) — Cópia')) == '["robo"]', L.toks('Robô - Cv 19 (CL) — Cópia'));
ok('robo ~ robotica, pro nao e parecido com professor', L.near('robo', 'robotica') && !L.near('pro', 'professor'));
ok('palavra que so um produto tem', L.distinct([ROB, INF])[ROB].join() == 'robotica' && L.distinct([ROB, INF])[INF].join() == 'informatica', L.distinct([ROB, INF]));
ok('nome curto do produto', L.shortName(ROB, [ROB, INF]) == 'Robótica' && L.shortName(INF, [ROB, INF]) == 'Informática', L.shortName(ROB, [ROB, INF]) + '|' + L.shortName(INF, [ROB, INF]));

/* 2. produto de cada campanha */
let mem = APX.mem0(), S = snap(), B = APX.build(S, cfg, NOW);
let r = L.learn(mem, B, cfg, NOW, { ads: ADS, orders: S.orders });
const pr = id => mem.lrn.pr[id], lv = id => L.level(pr(id));
ok('quem vendeu: produto principal (o bump nao conta)', pr(A).p == ROB && pr(A).s == 'venda' && lv(A) == 'certa' && pr(C).p == INF, pr(A));
ok('sem venda, mesma pagina de quem vendeu: certa', pr(B_).p == ROB && lv(B_) == 'certa' && pr(B_).s == 'pista' && /mesma página/.test(pr(B_).w[0]), pr(B_));
ok('so o nome parecido: provavel (nao entra nas regras)', pr(Dd).p == INF && lv(Dd) == 'provavel', pr(Dd));
ok('sem pista nenhuma: duvida e pergunta', lv(E) == 'duvida' && mem.lrn.ask[E] && mem.lrn.ask[E].o.includes(ROB) && mem.lrn.ask[E].o.includes(INF), [pr(E), mem.lrn.ask[E]]);
ok('produto que eu nao conheco (biologia): pergunta, nao chuta', lv(F) == 'duvida' && !!mem.lrn.ask[F], pr(F));
ok('pagina diz um produto e o nome diz outro: pergunta', lv(G) == 'duvida' && !!mem.lrn.ask[G] && mem.lrn.ask[G].o[0] == ROB, pr(G));
ok('nao pergunta de quem ja sabe', !mem.lrn.ask[A] && !mem.lrn.ask[B_] && !mem.lrn.ask[Dd] && r.asks == 3, r);
/* so o certo entra no motor */
let n = L.applyProd(mem, B);
ok('entrega ao motor so o que e certo e so onde nao havia produto', B.camps[B_].prod == ROB && !B.camps[Dd].prod && !B.camps[E].prod && !B.camps[G].prod && n == 1, [n, B.camps[B_].prod, B.camps[Dd].prod]);
ok('quem ja tinha produto por venda nao e trocado', B.camps[A].prod && B.camps[C].prod == INF);

/* 3. voce respondeu: vira certo e ensina */
const cfg2 = APX.conf({ on: true, observe: false, cprod: { [E]: INF, [G]: INF } }); B = APX.build(S, cfg2, NOW); L.learn(mem, B, cfg2, NOW + 6e4, { ads: ADS, orders: S.orders });
ok('resposta do dono: certa e a pergunta some', pr(E).p == INF && pr(E).s == 'voce' && lv(E) == 'certa' && !mem.lrn.ask[E] && !mem.lrn.ask[G]);
/* 4. errei: a venda corrige e eu conto */
mem = APX.mem0(); S = snap(); B = APX.build(S, cfg, NOW); L.learn(mem, B, cfg, NOW, { ads: ADS, orders: S.orders });
const S2 = snap([ord(B_, INF, NOW - H), ord(B_, INF, NOW - 2 * H)]); B = APX.build(S2, cfg, NOW); r = L.learn(mem, B, cfg, NOW + 6e4, { ads: ADS, orders: S2.orders });
ok('vendeu outro produto: corrige e avisa', pr(B_).p == INF && pr(B_).s == 'venda' && r.notes.length == 1 && /Corrigi/.test(r.notes[0].t) && mem.lrn.miss == 1, r.notes);
/* a pagina passou a ser dos dois produtos: deixa de ser prova */
ok('pagina dividida entre dois produtos nao da mais certeza', L.level(mem.lrn.pr[G]) != 'certa', mem.lrn.pr[G]);

/* 4b. quem so vende UM produto: sem pagina desconhecida e provavel (sem pergunta boba); com pagina nova, pergunta */
{ const m1 = APX.mem0(), s1 = snap(); s1.orders = s1.orders.filter(o => o.prod != INF); const b1 = APX.build(s1, cfg, NOW);
  L.learn(m1, b1, cfg, NOW, { ads: { a1: ADS.a1, a6: ADS.a6 }, orders: s1.orders });
  ok('um produto so: campanha sem página nova é provável e não pergunta', L.level(m1.lrn.pr[E]) == 'provavel' && m1.lrn.pr[E].p == ROB && !m1.lrn.ask[E], m1.lrn.pr[E]);
  ok('um produto so: campanha com página que não conheço: pergunta', L.level(m1.lrn.pr[F]) == 'duvida' && !!m1.lrn.ask[F] && m1.lrn.ask[F].o.join() == ROB, [m1.lrn.pr[F], m1.lrn.ask[F]]);
  ok('provável nunca entra nas regras', (L.applyProd(m1, b1), !b1.camps[E].prod && !b1.camps[F].prod)) }
/* 5. ficha: horarios, quanto aguenta, tendencia, sequencia */
const rows = { [A]: {}, [C]: {} };
for (let d = -6; d <= 0; d++) rows[A][d] = { spend: d == -2 ? 120 : d == -1 ? 160 : 40, clicks: 60, imps: 4000, ic: 8 };
/* C: 4 dias com 4% de cliques, depois 3 dias com 2% e sem vender */
for (let d = -7; d <= 0; d++) rows[C][d] = d <= -4 ? { spend: 20, clicks: 160, imps: 4000, ic: 4 } : { spend: 20, clicks: 60, imps: 4000, ic: 1 };
function snapP() { const s = snap(null, rows); s.ads.push({ date: day(-7), cid: C, name: NAMES[C], spend: 20, clicks: 160, imps: 4000, ic: 4, lpv: 0, pur: 0 }); s.orders = s.orders.filter(o => !(o.prod == INF && Date.parse(o.paid) > APX.dayStart(day(-3)))); for (const h of [10, 11]) s.orders.push(ord(C, INF, APX.dayStart(day(-7)) + h * H));
  /* A no dia -1 gastou 160 e vendeu so as 4 de sempre (custo 40): estourou */ return s }
mem = APX.mem0(); S = snapP(); B = APX.build(S, cfg, NOW); L.learn(mem, B, cfg, NOW, { ads: ADS, orders: S.orders });
let k = L.card(mem, A, cfg, NOW);
ok('pico de vendas da campanha: 6h as 9h', k.peak && k.peak.from == 6 && k.peak.to == 9 && k.peak.share >= .9, k.peak);
ok('quanto ja aguentou com lucro (dia de R$ 40, custo R$ 10)', k.cap && k.cap.v == 40 && k.cap.cpa == 10 && k.cap.n >= 4, k.cap);
ok('onde o custo estourou (R$ 120)', k.ceil && k.ceil.v == 120 && k.ceil.n == 2, k.ceil);
ok('dias seguidos no lucro param no dia ruim', k.streak == 0, k.streak);
k = L.card(mem, C, cfg, NOW);
ok('perdendo forca: vendia e parou', k.trend == 'down' && /Perdendo força/.test(k.trendT), k);
ok('criativo cansando: cliques cairam', /cansando/.test(k.tired), k.tired);
ok('ficha guarda no maximo 21 dias e 24 horas, em texto curto', typeof mem.lrn.c[A].d == 'string' && L.rows(mem.lrn.c[A].d).length <= 21 && L.rows(mem.lrn.c[A].d).length >= 6 && L.hours(mem.lrn.c[A].hh).length == 24 && typeof mem.lrn.cl[A].k == 'string', mem.lrn.c[A]);
/* dia fechado entra uma vez so, mesmo aprendendo muitas vezes */
const h1 = JSON.stringify(mem.lrn.c[A].h); for (let i = 0; i < 5; i++) L.learn(mem, APX.build(S, cfg, NOW + i * 6e4), cfg, NOW + i * 6e4, { ads: ADS, orders: S.orders });
ok('aprender de novo nao soma as mesmas vendas duas vezes', JSON.stringify(mem.lrn.c[A].h) == h1);

/* 6. sugestoes: so texto, nunca acao */
const tp = mem.lrn.tips;
ok('sugestao de criativo cansando', tp.some(t => t.k == 'tired' && t.cid == C), tp.map(t => t.k));
ok('sugestoes tem no maximo 8 e nao tem acao', tp.length <= 8 && tp.every(t => typeof t.t == 'string' && !t.type && !t.to));
/* vencedora: 5 dias seguidos no lucro */
const rowsW = { [A]: {} }; for (let d = -6; d <= 0; d++) rowsW[A][d] = { spend: 30, clicks: 40, imps: 2500, ic: 6 };
mem = APX.mem0(); S = snap(null, rowsW); B = APX.build(S, cfg, NOW); L.learn(mem, B, cfg, NOW, { ads: ADS, orders: S.orders });
ok('vencedora ha varios dias: sugere variacao', mem.lrn.tips.some(t => t.k == 'win' && t.cid == A) && L.card(mem, A, cfg, NOW).streak >= 4, mem.lrn.tips);
const br = L.brief(mem, B, cfg, NOW);
ok('resumo para o chat: produto, pico e duvidas', br.campanhas.find(c => c.id == A).produto == ROB && /06h às 09h/.test(br.campanhas.find(c => c.id == A).pico_de_vendas) && br.duvidas.length == 3 && br.produtos.includes(INF), br.campanhas.find(c => c.id == A));
ok('linhas da manha: no maximo 3 e avisa das duvidas', L.morning(mem).length <= 3 && L.morning(mem).some(t => /Cérebro/.test(t)), L.morning(mem));

/* 6b. como foram as proprias decisoes */
{ const m2 = APX.mem0(), at = h => APX.dayStart(day(-2)) + h * H, hi = (type, to, h, r, x) => m2.hist.push(Object.assign({ id: 'h' + m2.hist.length, at: at(h), type, to, from: to / 2, status: 'ok', out: { r, t: '' } }, x || {}));
  for (const r of ['good', 'good', 'good', 'bad']) hi('scale', 30, 9, r); for (const r of ['bad', 'bad', 'bad', 'good']) hi('scale', 150, 20, r); for (const r of ['good', 'good', 'bad']) hi('pause', 0, 15, r); hi('scale', 150, 20, 'bad', { status: 'undone' }); hi('scale', 60, 10, 'good', { manual: 1 });
  const sr = L.selfReview(m2, cfg);
  ok('minhas decisoes: conta so as que eu tomei e conferi', sr.scale.g == 4 && sr.scale.b == 4 && sr.pause.g == 2 && sr.pause.b == 1 && sr.n == 11, sr);
  ok('minhas decisoes: mostra onde as regras menos e mais funcionam', sr.lines.some(t => /acima de R\$\s*120,00: só 1 de 4/.test(t)) && sr.lines.some(t => /à noite: só 1 de 4/.test(t)) && sr.lines.some(t => /até R\$\s*60,00: 3 de 4 deram certo/.test(t)) === false && sr.lines.some(t => /Pausas: 2 de 3/.test(t)), sr.lines) }
/* 7. dentro do ciclo de verdade: aprende, nao quebra e NAO muda nenhuma decisao */
(async () => {
  const mk = () => { const s = snap(); const sets = []; return { sets, io: { src: 'pc', noRetry: 1, raw: async () => JSON.parse(JSON.stringify(s)), utm: async () => ADS, set: async (id, ch) => { sets.push([id, ch]) }, check: async id => ({ st: 'ACTIVE', db: 30 }), notify: async () => { } } } };
  const sig = o => JSON.stringify([o.res.acted.map(a => [a.type, a.cid, a.from, a.to]), o.res.asked.map(a => [a.type, a.cid]), Object.values(o.mem.map || {}).map(x => [x.n, x.k, x.to, x.tx])]);
  const x1 = mk(), o1 = await APX.cycle(x1.io, { on: true, observe: false }, APX.mem0(), NOW);
  ok('o ciclo aprende sozinho', o1.mem.lrn && o1.mem.lrn.pr[B_] && o1.mem.lrn.pr[B_].p == ROB && Object.keys(o1.mem.lrn.c).length >= 2, o1.mem.lrn && Object.keys(o1.mem.lrn));
  ok('campanha sem venda recebeu o produto certo dentro do ciclo', o1.B.camps[B_].prod == ROB && o1.B.camps[B_].prodBy == 'pista');
  /* mesmo ciclo com o aprendizado desligado (modulo quebrado): decisoes identicas */
  const keep = L.learn; L.learn = () => { throw new Error('quebrado') };
  const x2 = mk(), o2 = await APX.cycle(x2.io, { on: true, observe: false }, APX.mem0(), NOW); L.learn = keep;
  ok('aprendizado quebrado nao derruba o ciclo', o2.mem.last && o2.mem.last.ok === true, o2.mem.last);
  ok('com ou sem aprendizado as decisoes sao as mesmas', sig(o1) == sig(o2) && JSON.stringify(x1.sets) == JSON.stringify(x2.sets), [sig(o1).slice(0, 300), sig(o2).slice(0, 300)]);
  ok('desligado tambem aprende e nao mexe em nada', await (async () => { const x = mk(), o = await APX.cycle(x.io, { on: false }, APX.mem0(), NOW); return !!(o.mem.lrn && o.mem.lrn.pr[A]) && !x.sets.length })());
  /* memoria nao cresce sem limite */
  const big = JSON.stringify(o1.mem.lrn, null, 1).length; ok('memoria do aprendizado pequena mesmo gravada como na nuvem (' + big + ' bytes para 7 campanhas)', big < 9000, big);
  /* memoria antiga/estragada nao quebra */
  const bad = APX.mem0(); bad.lrn = 'x'; L.learn(bad, APX.build(snap(), cfg, NOW), cfg, NOW, {}); ok('memoria estragada e refeita', typeof bad.lrn == 'object' && !!bad.lrn.pr);
  console.log('\n' + nok + ' ok, ' + nfail + ' falhas'); process.exit(nfail ? 1 : 0);
})();
