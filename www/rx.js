/* Raio-x dos Criativos (v63.154). Motor puro: recebe os numeros de cada anuncio (Meta) e as vendas (Cakto) e devolve
   a curva de retencao, onde as pessoas desistem, o diagnostico e o texto para copiar e mandar ao Claude.
   Nao conhece tela nem rede. SO LEITURA: nada aqui altera campanha, anuncio ou pedido. Nunca inventa numero: sem dado, diz que nao tem. */
(function (root, factory) { if (typeof module == 'object' && module.exports) module.exports = factory(); else root.RX = factory(); })(typeof self != 'undefined' ? self : this, function () {
  const num = v => { v = +v; return isFinite(v) ? v : 0 };
  const rnd = (v, n) => { const p = Math.pow(10, n == null ? 2 : n); return Math.round(v * p) / p };
  /* a curva da Meta: 15 pontos de 1 em 1 segundo (0 a 14), depois blocos: 15-20, 20-25, 25-30, 30-40, 40-50, 50-60 e 60+ */
  const BL = [[15, 20], [20, 25], [25, 30], [30, 40], [40, 50], [50, 60], [60, 0]];   /* cada bloco vai para o meio dele no grafico */
  const money = (v, cur) => { try { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: cur || 'BRL' }) } catch (e) { return (cur || '') + ' ' + rnd(v).toLocaleString('pt-BR') } };
  const pc = (v, d) => { if (v == null || !isFinite(v)) return '—'; const k = d === 0 ? 1 : d === 2 ? 100 : 10; return (Math.round(v * 100 * k) / k).toLocaleString('pt-BR') + '%' };
  const sec = t => (Math.round(t * 10) / 10).toLocaleString('pt-BR') + ' s';
  const med = a => { a = a.filter(x => x != null && isFinite(x)).sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2 };

  /* ---------- curva de retencao: de quem comecou a ver, quantos continuam em cada momento ---------- */
  function retention(r) {
    const len = num(r.vd && r.vd.len) || 0, base = num(r.plays) || 0, P = [];
    const cv = Array.isArray(r.curve) ? r.curve.map(num) : null;
    if (cv && cv.length >= 6 && cv[0] > 0) {
      const top = cv[0];
      for (let i = 0; i < cv.length && i < 15 + BL.length; i++) {
        if (i < 15) { if (len && i > len + .5) break; P.push({ t: i, v: Math.min(1, cv[i] / top) }); continue }
        const b = BL[i - 15]; if (len && b[0] >= len - .5) break; const end = b[1] ? (len ? Math.min(b[1], len) : b[1]) : (len || 70), t = b[1] ? (b[0] + end) / 2 : (len ? Math.min(len, 65) : 65);
        P.push({ t: rnd(t, 1), v: Math.min(1, cv[i] / top), r: [b[0], rnd(end, 1)] });
      }
      if (len && P.length && P[P.length - 1].t < len - .5 && base > 0 && num(r.p100) > 0) P.push({ t: rnd(len, 1), v: Math.min(P[P.length - 1].v, num(r.p100) / base), e: 1 });
      mono(P); return { pts: P, exact: true, len, unit: 's' };
    }
    if (base <= 0 || !(num(r.p25) || num(r.v3) || num(r.thru))) return { pts: [], exact: false, len, unit: 's' };
    if (len > 0) {
      P.push({ t: 0, v: 1 });
      if (num(r.v3) > 0 && len > 3.5) P.push({ t: 3, v: num(r.v3) / base });
      if (num(r.thru) > 0 && len > 16) P.push({ t: 15, v: num(r.thru) / base });
      for (const [q, k] of [[.25, 'p25'], [.5, 'p50'], [.75, 'p75'], [.95, 'p95'], [1, 'p100']]) if (r[k] != null) P.push({ t: rnd(q * len, 1), v: num(r[k]) / base });
      P.sort((a, b) => a.t - b.t); mono(P); return { pts: P, exact: false, len, unit: 's' };
    }
    P.push({ t: 0, v: 1 }); for (const [q, k] of [[25, 'p25'], [50, 'p50'], [75, 'p75'], [95, 'p95'], [100, 'p100']]) if (r[k] != null) P.push({ t: q, v: num(r[k]) / base });
    mono(P); return { pts: P, exact: false, len: 0, unit: '%' };
  }
  function mono(P) { for (let i = 0; i < P.length; i++) { P[i].v = Math.max(0, Math.min(1, P[i].v)); if (i && P[i].v > P[i - 1].v) P[i].v = P[i - 1].v } const o = []; for (const p of P) { if (o.length && Math.abs(o[o.length - 1].t - p.t) < .05) o[o.length - 1].v = Math.min(o[o.length - 1].v, p.v); else o.push(p) } P.length = 0; P.push(...o) }
  /* valor da curva num momento qualquer (linha reta entre os pontos) */
  function at(pts, t) { if (!pts.length) return null; if (t <= pts[0].t) return pts[0].v; for (let i = 1; i < pts.length; i++) if (t <= pts[i].t) { const a = pts[i - 1], b = pts[i]; return a.v + (b.v - a.v) * (t - a.t) / Math.max(.001, b.t - a.t) } return pts[pts.length - 1].v }
  /* onde as pessoas saem: o comeco (3 s) e a maior queda depois dele */
  function drops(R) {
    const P = R.pts, o = { early: null, cliff: null, half: null, end: null }; if (P.length < 2) return o;
    if (R.unit == 's') { const v3 = at(P, 3); if (P[P.length - 1].t >= 3 && v3 != null) o.early = { t: 3, left: rnd(v3, 3), lost: rnd(1 - v3, 3) } }
    let best = null;
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (R.unit == 's' && b.t <= 3) continue; if (b.e || a.v < .03) break;   /* o fim do video e plateia minuscula nao contam como queda */ const dt = Math.max(.5, b.t - a.t), of = (a.v - b.v) / a.v, rate = of / dt; if (of >= .08 && (!best || rate > best.rate)) best = { a: a.r ? a.r[0] : a.t, b: b.r ? b.r[1] : b.t, of: rnd(of, 3), from: rnd(a.v, 3), to: rnd(b.v, 3), rate } }
    if (best) { delete best.rate; o.cliff = best }
    for (let i = 1; i < P.length; i++) if (P[i].v <= .5) { const a = P[i - 1], b = P[i]; o.half = rnd(a.v == b.v ? b.t : a.t + (a.v - .5) / (a.v - b.v) * (b.t - a.t), 1); break }
    o.end = rnd(P[P.length - 1].v, 4);
    return o;
  }

  /* ---------- numeros de cada criativo ---------- */
  function metrics(r) {
    const imps = num(r.imps), clicks = num(r.clicks), ic = num(r.ic), spend = num(r.spend), plays = num(r.plays), v3 = num(r.v3), thru = num(r.thru);
    const hasCk = r.sales != null, sales = hasCk ? num(r.sales) : num(r.pur), rev = hasCk && (!r.cur || r.cur == 'BRL') ? num(r.rev) : num(r.pv);   /* conta em outra moeda: o faturamento vem do pixel, que ja esta na moeda da conta */
    const video = plays > 0 || v3 > 0;
    const m = { video, hasCk, sales, rev, spend, imps, clicks, ic,
      hook: video && imps >= 1 && v3 > 0 ? v3 / imps : null,
      hold: video && v3 > 0 && thru > 0 ? Math.min(1, thru / v3) : null,
      avg: num(r.avg) || null,
      ctr: imps > 0 ? clicks / imps : null, cpc: clicks > 0 ? spend / clicks : null, cpm: imps > 0 ? spend / imps * 1000 : null,
      icr: clicks > 0 ? Math.min(1, ic / clicks) : null,
      buy: ic > 0 ? Math.min(1, sales / ic) : null,
      cpa: sales > 0 ? spend / sales : null, roas: spend > 0 && rev > 0 ? rev / spend : null, freq: num(r.freq) || null,
      /* chegada na pagina: so vale quando o pixel marca direito (checkouts nunca podem passar das chegadas) */
      conn: clicks > 0 && num(r.lpv) > 0 && num(r.lpv) >= ic ? Math.min(1, num(r.lpv) / clicks) : null, connBad: clicks >= 20 && num(r.lpv) < ic };
    return m;
  }
  /* a media dos seus proprios criativos (mediana), so com quem tem dado suficiente */
  function bench(rows) {
    const M = rows.map(metrics), pick = (k, ok) => med(M.filter(ok).map(m => m[k]));
    return { hook: pick('hook', m => m.imps >= 1000), hold: pick('hold', m => m.imps >= 1000), ctr: pick('ctr', m => m.imps >= 1000), cpc: pick('cpc', m => m.clicks >= 20), cpm: pick('cpm', m => m.imps >= 1000), icr: pick('icr', m => m.clicks >= 30), buy: pick('buy', m => m.ic >= 5), cpa: pick('cpa', m => m.sales >= 2), n: M.filter(m => m.imps >= 1000).length };
  }
  /* referencias comuns do mercado, usadas so quando voce ainda tem poucos criativos para comparar */
  const REF = { hook: .25, hold: .25, ctr: .01 };   /* pagina e checkout variam demais de oferta para oferta: so comparo com os seus proprios numeros */
  const ST = { hook: 'Gancho', hold: 'Meio do vídeo', ctr: 'Cliques', icr: 'Ida ao checkout', buy: 'Compra' };   /* os mesmos nomes dos quadrinhos da tela */

  /* endereco da pagina sem ? nem #: para saber quais criativos mandam para a MESMA pagina */
  const pageKey = u => { try { const x = new URL(String(u)); return x.hostname.toLowerCase().replace(/^www\./, '') + x.pathname.toLowerCase().replace(/\/+$/, '') } catch (e) { return '' } };
  function pages(rows) { const o = {}; for (const r of rows) { const k = pageKey(r.cr && r.cr.link); if (!k) continue; const q = o[k] || (o[k] = { clicks: 0, ic: 0, n: 0 }); q.clicks += num(r.clicks); q.ic += num(r.ic); q.n++ } return o }
  function analyze(r, B, opt) {
    opt = opt || {}; const m = metrics(r), R = retention(r), D = drops(R), cur = r.cur || 'BRL', cpaMax = num(opt.cpaMax) || 0;
    const own = B && B.n >= 4, ref = k => own && B[k] != null ? B[k] : REF[k], src = own ? 'a média dos seus criativos' : 'a referência comum';
    /* cada etapa: quanto esta em relacao a referencia (1 = igual, abaixo de 1 = pior) */
    const stages = [];
    /* so julgo uma etapa quando, no ritmo da referencia, ja era para ter pelo menos 5 pessoas passando por ela (senao e sorte ou azar) */
    const push = (k, v, ok, n) => { if (v == null || !ok) return; const b = ref(k); if (b == null || (n != null && n * b < 5)) return; stages.push({ k, name: ST[k], v, ref: b, ratio: b > 0 ? v / b : 1 }) };
    push('hook', m.hook, m.imps >= 800); push('hold', m.hold, m.imps >= 800 && num(r.v3) >= 60, num(r.v3)); push('ctr', m.ctr, m.imps >= 800, m.imps); push('icr', m.icr, m.clicks >= 25, m.clicks); push('buy', m.buy, m.ic >= 5, m.ic);
    const weak = stages.slice().sort((a, b) => a.ratio - b.ratio)[0], strong = stages.slice().sort((a, b) => b.ratio - a.ratio)[0];
    /* poucos checkouts, mas a MESMA pagina converte bem com outros criativos: o problema e quem o criativo traz, nao a pagina */
    let sib = null; { const k = pageKey(r.cr && r.cr.link), pg = k && opt.pages && opt.pages[k]; if (pg && pg.n >= 2) { const cl = pg.clicks - m.clicks, ic = pg.ic - m.ic; if (cl >= 40) sib = { rate: ic / cl, n: pg.n - 1 } } }
    const wrong = !!(weak && weak.k == 'icr' && weak.ratio < .8 && sib && sib.rate >= weak.ref * .8);
    const also = stages.filter(s => s != weak && s.ratio < .65).sort((a, b) => a.ratio - b.ratio);
    const few = m.imps < 800 || (m.spend < (cpaMax || 5) * .4 && m.sales == 0);
    let v = 'test', vt = 'Em teste';
    if (few) { v = 'new'; vt = 'Poucos dados' }
    else if (m.sales >= 3 && (cpaMax ? m.cpa <= cpaMax : (m.roas || 0) >= 1.5)) { v = 'win'; vt = 'Vencedor' }
    else if (m.sales >= 1 && (cpaMax ? m.cpa <= cpaMax * 1.3 : (m.roas || 0) >= 1)) { v = 'ok'; vt = 'Vendendo' }
    else if (m.sales == 0 && cpaMax && m.spend >= cpaMax * 1.5) { v = 'bad'; vt = 'Não vende' }
    else if (m.sales >= 1 && cpaMax && m.cpa > cpaMax * 1.3) { v = 'cost'; vt = 'Venda cara' }
    /* frase do diagnostico */
    const L = [];
    const say = s => ({
      hook: 'só ' + pc(s.v) + ' de quem vê o anúncio para pelo menos 3 segundos (' + src + ' é ' + pc(s.ref) + '). O começo não está parando o dedo.',
      hold: 'as pessoas param para ver, mas saem logo: de quem viu 3 segundos, só ' + pc(s.v) + ' chega aos 15 (' + src + ' é ' + pc(s.ref) + ').',
      ctr: 'só ' + pc(s.v, 2) + ' de quem vê clica (' + src + ' é ' + pc(s.ref, 2) + '). Falta uma chamada mais forte para o clique.',
      icr: 'só ' + pc(s.v) + ' dos cliques vão para o checkout (' + src + ' é ' + pc(s.ref) + '). O anúncio traz gente, a página não segura.',
      buy: 'só ' + pc(s.v) + ' de quem abre o checkout compra (' + src + ' é ' + pc(s.ref) + '). O gargalo está no checkout.'
    }[s.k]);
    if (few) L.push('Ainda tem poucos dados para julgar (' + m.imps.toLocaleString('pt-BR') + ' pessoas viram).');
    else {
      if (wrong) L.push('Onde mais perde: depois do clique. Só ' + pc(weak.v) + ' dos cliques vão para o checkout, mas ' + (sib.n == 1 ? 'o outro criativo' : 'os outros ' + sib.n + ' criativos') + ' na mesma página chegam a ' + pc(sib.rate) + '. A página funciona: é este criativo que está trazendo gente menos interessada.');
      else if (weak && weak.ratio < .8) L.push('Onde mais perde: ' + weak.name.toLowerCase() + '. ' + say(weak).replace(/^./, c => c.toUpperCase()));
      if (weak && weak.ratio < .8 && also.length) L.push('Também abaixo: ' + also.map(s => s.name.toLowerCase() + ' (' + pc(s.v, s.k == 'ctr' ? 2 : 1) + ', contra ' + pc(s.ref, s.k == 'ctr' ? 2 : 1) + ')').join(' e ') + '.');
      const okAll = !(weak && weak.ratio < .8) && stages.length, sg = strong && strong.ratio >= 1.25 && (!weak || strong.k != weak.k) ? 'Ponto forte: ' + strong.name.toLowerCase() + ' (' + pc(strong.v, strong.k == 'ctr' ? 2 : 1) + ', contra ' + pc(strong.ref, strong.k == 'ctr' ? 2 : 1) + ' d' + src + ').' : '';
      if (okAll && sg) L.push(sg);
      if (okAll) L.push('Nenhuma etapa está muito abaixo d' + src + '.'); else if (sg) L.push(sg);
      if (m.video && D.early && R.unit == 's') L.push((R.exact ? '' : 'Pelas marcas que a Meta entrega, ') + pc(D.early.lost, 0) + ' saem antes dos 3 segundos' + (D.cliff ? '; depois, a maior queda é entre ' + sec(D.cliff.a) + ' e ' + sec(D.cliff.b) + ' (saem ' + pc(D.cliff.of, 0) + ' dos que ainda estavam).' : '.'));
      if (m.freq && m.freq >= 2.5) L.push('Cada pessoa já viu esse anúncio ' + rnd(m.freq, 1).toLocaleString('pt-BR') + ' vezes em média: está começando a cansar.');
    }
    /* a resposta em duas linhas, para o topo do detalhe */
    const refTxt = own ? 'Sua média é ' : 'A referência é ', strongTxt = strong && strong.ratio >= 1.25 && (!weak || strong.k != weak.k) ? 'Ponto forte: ' + strong.name.toLowerCase() + ' (' + pc(strong.v, strong.k == 'ctr' ? 2 : 1) + ', contra ' + pc(strong.ref, strong.k == 'ctr' ? 2 : 1) + ').' : '';
    let head;
    if (few) head = { t: 'Ainda é cedo para julgar', s: 'Só ' + m.imps.toLocaleString('pt-BR') + ' pessoas viram este anúncio. Deixe gastar mais um pouco.' };
    else if (wrong) head = { t: 'Traz gente menos interessada', s: 'Só ' + pc(weak.v) + ' dos cliques vão ao checkout. Na mesma página, ' + (sib.n == 1 ? 'o outro criativo chega' : 'os outros criativos chegam') + ' a ' + pc(sib.rate) + '.' };
    else if (weak && weak.ratio < .8) { const d = weak.k == 'ctr' ? 2 : weak.k == 'buy' ? 0 : 1, T = { hook: ['O começo não prende', 'Só ' + pc(weak.v, d) + ' param para ver 3 segundos.'], hold: ['Perde gente no meio do vídeo', 'De quem viu 3 segundos, só ' + pc(weak.v, d) + ' chega aos 15.'], ctr: ['Assistem, mas não clicam', 'Só ' + pc(weak.v, d) + ' de quem vê clica no link.'], icr: ['Clicam, mas não vão ao checkout', 'Só ' + pc(weak.v, d) + ' dos cliques chegam ao checkout.'], buy: ['Chegam ao checkout e não compram', 'Só ' + pc(weak.v, d) + ' de quem abre o checkout compra.'] }[weak.k]; head = { t: T[0], s: T[1] + ' ' + refTxt + pc(weak.ref, d) + '.' } }
    else if (v == 'win' || v == 'ok') head = { t: v == 'win' ? 'Está funcionando' : 'Está vendendo', s: strongTxt || (stages.length ? 'Nenhuma etapa está abaixo d' + src + '.' : '') };
    else head = { t: v == 'cost' ? 'Vende, mas a venda sai cara' : v == 'bad' ? 'Gastou e não vendeu' : 'Em teste', s: stages.length ? 'Nenhuma etapa está muito abaixo d' + src + '.' : 'Ainda não há dados suficientes para comparar as etapas.' };
    return { m, R, D, head, stages, weak: weak && weak.ratio < .8 && !few ? weak : null, low: few ? [] : also.map(s => s.k), wrong, strong: strong && strong.ratio >= 1.25 && !few ? strong : null, v, vt, few, lines: L, cur, own };
  }

  /* ---------- padroes da conta: o que os que vendem tem de diferente ---------- */
  function insights(rows, A, B, opt) {
    const out = [], X = rows.map((r, i) => ({ r, a: A[i] })).filter(x => !x.a.few);
    if (!X.length) return out;
    const tot = { hook: 0, ctr: 0, icr: 0, buy: 0 }; let n = 0; for (const x of X) if (x.a.weak) { tot[x.a.weak.k] = (tot[x.a.weak.k] || 0) + 1; n++ }
    const top = Object.keys(tot).sort((a, b) => (tot[b] || 0) - (tot[a] || 0))[0];
    if (n >= 2 && tot[top] >= Math.max(2, n * .5)) out.push({ k: 'weak', t: 'Em ' + tot[top] + ' de ' + X.length + ' criativos o ponto mais fraco é o mesmo: ' + ST[top].toLowerCase() + '. É onde vale mexer primeiro.' });
    const W = X.filter(x => x.a.v == 'win' || x.a.v == 'ok'), Lz = X.filter(x => x.a.v == 'bad' || x.a.v == 'cost');
    if (W.length >= 2 && Lz.length >= 2) for (const [k, nm] of [['hook', 'param para ver 3 segundos'], ['hold', 'chegam aos 15 segundos'], ['ctr', 'clicam']]) { const w = med(W.map(x => x.a.m[k])), l = med(Lz.map(x => x.a.m[k])); if (w != null && l != null && l > 0 && w >= l * 1.25) { out.push({ k: 'pat', t: 'Nos criativos que vendem, ' + pc(w, k == 'ctr' ? 2 : 1) + ' ' + nm + '; nos que não vendem, ' + pc(l, k == 'ctr' ? 2 : 1) + '. Esse é o sinal para olhar num criativo novo.' }); break } }
    const bh = X.filter(x => x.a.m.hook != null).sort((a, b) => b.a.m.hook - a.a.m.hook)[0]; if (bh && X.length >= 3) out.push({ k: 'hook', id: bh.r.id, t: 'Melhor gancho: "' + nameOf(bh.r) + '" (' + pc(bh.a.m.hook) + ' param para ver). Use esse começo como modelo.' });
    const bc = X.filter(x => x.a.m.cpa != null && x.a.m.sales >= 2).sort((a, b) => a.a.m.cpa - b.a.m.cpa)[0]; if (bc && X.length >= 3) out.push({ k: 'cpa', id: bc.r.id, t: 'Venda mais barata: "' + nameOf(bc.r) + '" (' + money(bc.a.m.cpa, bc.r.cur) + ' por venda, ' + bc.a.m.sales + ' vendas).' });
    out.splice(3);
    const nb = rows.filter(r => metrics(r).connBad).length; if (nb >= Math.max(2, rows.length * .5)) out.push({ k: 'pix', t: 'O pixel não está marcando todas as chegadas na página (em ' + nb + ' criativos a Meta registrou menos chegadas do que checkouts). Por isso o Raio-x não mostra essa etapa.' });
    return out.slice(0, 4);
  }
  /* o nome do criativo: quando o anuncio tem nome padrao ("Novo anuncio de Vendas"), vale o nome da campanha */
  const GEN = /^(novo an[uú]ncio|new .* ad|an[uú]ncio|ad)\b/i;
  function nameOf(r) { const a = String(r.name || '').trim(), c = String(r.cname || '').trim(); if (!c) return a || String(r.id || ''); if (!a || GEN.test(a) || r.solo) return c; return c + ' · ' + a }

  /* ---------- texto para copiar e mandar ao Claude ---------- */
  function copyText(r, a, opt) {
    opt = opt || {}; const m = a.m, cur = a.cur, L = [], R = a.R, D = a.D, B = opt.bench || {}, cmp = (k, v) => a.own && B[k] != null ? ' (média dos meus criativos: ' + (k == 'cpc' || k == 'cpm' ? money(B[k], cur) : pc(B[k])) + ')' : '';
    L.push('Raio-x do criativo "' + nameOf(r) + '"' + (opt.period ? ' · ' + opt.period : '') + (opt.acct ? ' · conta ' + opt.acct : ''));
    if (r.prod) L.push('Produto: ' + r.prod);
    L.push('Resultado: gastou ' + money(m.spend, cur) + ' · ' + m.sales + (m.hasCk ? (m.sales == 1 ? ' venda' : ' vendas') + ' do produto principal (Cakto)' : ' compra(s) pelo pixel da Meta') + (m.cpa != null ? ' · ' + money(m.cpa, cur) + ' por venda' : '') + (m.roas != null ? ' · retorno de ' + rnd(m.roas).toLocaleString('pt-BR') + 'x' : '') + ' · situação: ' + a.vt + '.');
    L.push('Alcance: ' + m.imps.toLocaleString('pt-BR') + ' impressões' + (m.freq ? ' · cada pessoa viu ' + rnd(m.freq, 1).toLocaleString('pt-BR') + ' vez(es)' : '') + (m.cpm != null ? ' · ' + money(m.cpm, cur) + ' a cada mil' : '') + '.');
    if (m.video && R.pts.length > 1) {
      L.push(''); L.push('RETENÇÃO DO VÍDEO' + (R.len ? ' (' + sec(R.len) + ')' : '') + (R.exact ? '' : ' · só as marcas que a Meta entrega') + '. De cada 100 pessoas que começaram a ver, continuam:');
      const skip = new Set([9, 11, 13]), last = R.pts[R.pts.length - 1];
      L.push(R.pts.slice(1).filter(p => !(R.exact && skip.has(p.t))).map(p => (R.unit != 's' ? p.t + '% do vídeo' : p.r ? p.r[0] + ' a ' + String(p.r[1]).replace('.', ',') + ' s' : p == last && R.len && Math.abs(p.t - R.len) < .6 ? 'fim' : sec(p.t)) + ': ' + rnd(p.v * 100, 1).toLocaleString('pt-BR')).join(' · '));
      if (R.len && R.unit == 's' && D.end != null) L.push('Chegam ao fim: ' + rnd(D.end * 100, 1).toLocaleString('pt-BR') + ' de cada 100.');
      if (D.early) L.push('Nos 3 primeiros segundos saem ' + pc(D.early.lost, 0) + '.' + (D.cliff ? ' Depois, a maior queda é entre ' + sec(D.cliff.a) + ' e ' + sec(D.cliff.b) + ': saem ' + pc(D.cliff.of, 0) + ' dos que ainda estavam.' : ''));
      if (D.half != null && R.unit == 's') L.push('Metade já saiu aos ' + sec(D.half) + '.' + (m.avg ? ' Tempo médio assistido: ' + sec(m.avg) + '.' : ''));
    } else if (!m.video) L.push('Este anúncio não é vídeo (ou a Meta não entregou dados de vídeo).');
    L.push(''); L.push('CAMINHO ATÉ A COMPRA');
    if (m.hook != null) L.push('Gancho (pararam 3 s ÷ viram): ' + pc(m.hook) + cmp('hook'));
    if (m.hold != null) L.push('Seguram até 15 s (de quem viu 3 s): ' + pc(m.hold) + cmp('hold'));
    L.push('Cliques no link: ' + m.clicks.toLocaleString('pt-BR') + (m.ctr != null ? ' · ' + pc(m.ctr, 2) + ' de quem viu' + cmp('ctr') : '') + (m.cpc != null ? ' · ' + money(m.cpc, cur) + ' por clique' : ''));
    if (m.conn != null) L.push('Chegaram na página: ' + pc(m.conn, 0) + ' dos cliques');
    L.push('Foram ao checkout: ' + m.ic + (m.icr != null ? ' (' + pc(m.icr) + ' dos cliques' + cmp('icr').replace(/^ \(/, '; ').replace(/\)$/, '') + ')' : ''));
    L.push((m.hasCk ? 'Compraram (Cakto): ' : 'Compras (pixel): ') + m.sales + (m.buy != null ? ' (' + pc(m.buy, 0) + ' dos checkouts)' : '') + (m.hasCk && num(r.pur) ? ' · o pixel da Meta marcou ' + num(r.pur) + ' (inclui bump e upsell)' : ''));
    if (a.lines.length) { L.push(''); L.push('DIAGNÓSTICO DO SHARK LAB'); for (const t of a.lines) L.push('- ' + t) }
    const cr = r.cr || {}; if (cr.title || cr.body || cr.link) { L.push(''); L.push('ANÚNCIO'); if (cr.title) L.push('Título: ' + cr.title); if (cr.body) L.push('Texto: ' + String(cr.body).replace(/\s*\n+\s*/g, ' / ').slice(0, 900)); if (cr.link) L.push('Página: ' + String(cr.link).split('?')[0]) }
    L.push(''); L.push(opt.ask || 'Com base nesses números, me diga o que melhorar neste criativo (gancho, ritmo, copy e chamada para o clique) e me dê 3 ideias de variação.');
    return L.join('\n');
  }
  function copyAll(rows, A, opt) {
    opt = opt || {}; const L = ['Raio-x dos meus criativos' + (opt.period ? ' · ' + opt.period : '') + ' · ' + rows.length + ' criativos', ''];
    const B = opt.bench || {}; if (B.n >= 4) L.push('Média dos meus criativos: gancho ' + pc(B.hook) + ' · cliques ' + pc(B.ctr, 2) + ' · checkout ' + pc(B.icr) + ' dos cliques · compra ' + pc(B.buy, 0) + ' dos checkouts.', '');
    rows.forEach((r, i) => { const a = A[i], m = a.m, R = a.R; L.push((i + 1) + '. "' + nameOf(r) + '"' + (r.prod ? ' [' + r.prod + ']' : '') + ' — ' + a.vt + ' · gastou ' + money(m.spend, a.cur) + ' · ' + m.sales + ' venda(s)' + (m.cpa != null ? ' · ' + money(m.cpa, a.cur) + ' por venda' : '') + (m.hook != null ? ' · gancho ' + pc(m.hook) : '') + (m.video && R.unit == 's' && R.pts.length > 1 ? ' · retenção 3 s ' + pc(at(R.pts, 3), 0) + (R.pts[R.pts.length - 1].t >= 10 ? ', 10 s ' + pc(at(R.pts, 10), 0) : '') + (a.D.end != null && R.len ? ', fim ' + pc(a.D.end) : '') : '') + (m.ctr != null ? ' · cliques ' + pc(m.ctr, 2) : '') + (m.icr != null ? ' · checkout ' + pc(m.icr) : '') + (a.weak ? ' · ponto fraco: ' + a.weak.name.toLowerCase() : '')) });
    for (const t of opt.insights || []) L.push('', '• ' + t.t);
    L.push('', opt.ask || 'Com base nisso, me diga quais criativos devo manter, quais devo trocar e o que os melhores têm em comum para eu repetir nos próximos.');
    return L.join('\n');
  }

  /* ---------- vendas de verdade (Cakto) de cada anuncio, pela UTM ---------- */
  const isMain = o => { const f = String(o.offer || '').toLowerCase(); return !(/bump|upsell|downsell/.test(f) || (o.parent && String(o.parent).length > 3)) };
  function joinSales(rows, orders, from, to, dayOf) {
    const byAd = {}, byCamp = {}, cN = {}; for (const r of rows) { byAd[String(r.id)] = r; (byCamp[String(r.cid)] || (byCamp[String(r.cid)] = [])).push(r); r.sales = 0; r.rev = 0; r.pp = {} }
    for (const r of rows) r.solo = (byCamp[String(r.cid)] || []).length == 1;
    const seen = new Set();
    for (const o of orders || []) {
      if (!o || o.st != 'paid') continue; if (o.id != null) { if (seen.has(o.id)) continue; seen.add(o.id) }
      const d = dayOf ? dayOf(o.paid || o.created) : String(o.paid || o.created || '').slice(0, 10); if ((from && d < from) || (to && d > to)) continue;
      let r = null; for (const i of String(o.cont || '').match(/\d{10,}/g) || []) if (byAd[i]) { r = byAd[i]; break }
      if (!r) { for (const i of String(o.camp || '').match(/\d{10,}/g) || []) { const l = byCamp[i]; if (l) { r = l.length == 1 ? l[0] : l.slice().sort((a, b) => num(b.spend) - num(a.spend))[0]; break } } }
      if (!r) continue; r.rev += num(o.amount); if (isMain(o)) { r.sales++; if (o.prod) r.pp[o.prod] = (r.pp[o.prod] || 0) + 1 }
    }
    for (const r of rows) { let b = '', n = 0; for (const p in r.pp) if (r.pp[p] > n) { n = r.pp[p]; b = p } if (b) r.prodSale = b; delete r.pp; r.rev = rnd(r.rev) }
    return rows;
  }

  /* ---------- v63.157: a fala do video em frases, cada uma com o seu tempo ----------
     Recebe as palavras do reconhecimento de voz [{t,a,b}] (a e b em segundos). Fecha a frase no ponto final, numa pausa longa, ou
     numa virgula quando ela ja esta comprida. Nunca inventa texto: so junta o que foi ouvido. */
  function phrases(words) {
    const W = (words || []).filter(w => w && String(w.t || '').trim()).map(w => ({ t: String(w.t).trim(), a: num(w.a), b: num(w.b) })), out = []; let cur = null;
    const close = () => { if (cur) { out.push({ a: rnd(cur.a, 2), b: rnd(cur.b, 2), t: cur.t.replace(/\s+([,.;:!?…])/g, '$1').trim() }); cur = null } };
    for (let i = 0; i < W.length; i++) {
      const w = W[i], nx = W[i + 1];
      if (!cur) cur = { a: w.a, b: w.b, t: w.t, n: 1 }; else { cur.t += ' ' + w.t; cur.b = Math.max(cur.b, w.b); cur.n++ }
      const gap = nx ? nx.a - w.b : 9, end = /[.!?…]["')\]]?$/.test(w.t), comma = /[,;:]$/.test(w.t);
      if (end || gap >= .7 || (cur.n >= 9 && (comma || gap >= .3)) || cur.n >= 16) close();
    }
    close(); return out;
  }
  /* liga cada frase a retencao: quantos ainda assistiam quando ela comecou e quando terminou; marca a frase da maior queda e as do comeco (gancho) */
  function talk(ph, R, D) {
    const P = (R && R.pts) || [], ok = P.length > 1 && R.unit == 's', mx = ok ? P[P.length - 1].t : 0, ov = (p, a, b) => Math.max(0, Math.min(p.b, b) - Math.max(p.a, a));
    const L = (ph || []).map(p => { const o = { a: p.a, b: p.b, t: p.t, v0: null, v1: null, lost: null, tag: '' }; if (ok && p.a <= mx) { o.v0 = at(P, Math.min(p.a, mx)); o.v1 = at(P, Math.min(p.b, mx)); if (o.v0 > 0 && o.v1 != null) o.lost = rnd(Math.max(0, (o.v0 - o.v1) / o.v0), 3) } return o });
    let ci = -1;
    if (ok && D && D.cliff) { let best = 0; L.forEach((p, i) => { const k = ov(p, D.cliff.a, D.cliff.b); if (k > best + 1e-9) { best = k; ci = i } }); if (ci < 0) for (let i = L.length - 1; i >= 0; i--) if (L[i].b <= D.cliff.a + .01) { ci = i; break } }   /* queda num silencio: vale a frase que acabou logo antes */
    L.forEach((p, i) => { p.tag = i == ci ? 'cliff' : p.a < 3 ? 'hook' : '' });
    return { list: L, cliff: ci >= 0 ? L[ci] : null, hook: L.filter(p => p.a < 3).map(p => p.t).join(' ') };
  }
  /* a copy falada, pronta para copiar: paragrafos de ate 3 frases */
  function talkText(ph) { const o = []; let c = [], n = 0; for (const p of ph || []) { c.push(p.t); if (/[.!?…]["')\]]?$/.test(p.t)) n++; if (n >= 3) { o.push(c.join(' ')); c = []; n = 0 } } if (c.length) o.push(c.join(' ')); return o.join('\n\n') }

  /* ---------- v63.156: achar o endereco do arquivo do video dentro do texto da previa que a propria Meta monta ----------
     A previa traz o endereco escrito de varios jeitos (com barras escapadas, dentro de JSON, dentro de HTML). Devolve os candidatos
     em ordem: primeiro os que ja vem com som e imagem juntos (hd, depois sd), por ultimo os pedacos separados (dash). So le texto. */
  const VK = ['browser_native_hd_url', 'playable_url_quality_hd', 'hd_src_no_ratelimit', 'hd_src', 'video_hd_url', 'hd_url', 'browser_native_sd_url', 'playable_url', 'sd_src_no_ratelimit', 'sd_src', 'video_sd_url', 'sd_url', 'video_url', 'videoURL', 'videoUrl', 'video_src', 'src'];
  function vscan(html, ok) {
    const out = [], seen = new Set(); let t = String(html || ''); if (t.length > 6e6) t = t.slice(0, 6e6);
    for (let i = 0; i < 2; i++) t = t.replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\\//g, '/').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\\"/g, '"');
    const put = (u, k) => { u = u.replace(/[)\]}'",;]+$/, ''); if (seen.has(u) || (ok && !ok(u))) return; seen.add(u); out.push({ u, k }) };
    const re1 = new RegExp('(?:^|[^A-Za-z0-9_])(' + VK.join('|') + ')["\']?\\s*:\\s*"(https?://[^"\\\\\\s<>]+)"', 'g'); let m;   /* a chave vem com ou sem aspas */
    while ((m = re1.exec(t)) && out.length < 40) if (/\.(mp4|m4v|mov)(\?|$)/i.test(m[2])) put(m[2], m[1]);
    const re2 = /https?:\/\/[A-Za-z0-9.:-]+\/[^"'\\\s<>]+?\.(?:mp4|m4v|mov)[^"'\\\s<>]*/g;
    while ((m = re2.exec(t)) && out.length < 60) put(m[0], t.slice(Math.max(0, m.index - 9), m.index) == '<BaseURL>' ? 'dash' : 'html');
    const rank = x => { const i = VK.indexOf(x.k); return i >= 0 ? i : x.k == 'html' ? 50 : 90 };
    return out.sort((a, b) => rank(a) - rank(b));
  }

  return { retention, drops, metrics, bench, pages, pageKey, analyze, insights, copyText, copyAll, joinSales, nameOf, at, money, pc, sec, BL, REF, ST, vscan, VK, phrases, talk, talkText };
});
