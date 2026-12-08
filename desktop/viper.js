/* v63.115: VIPER 2 — motor puro (sem tela, sem rede): qualifica, pontua, ranqueia e aprende.
   Usado pela tela (index.html) e pelos testes (node). Nada aqui gasta IA nem acessa a Meta. */
(function (G) {
  'use strict';
  const DAY = 864e5;
  const nz = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  /* sinais de infoproduto / low ticket */
  const CHK = /(hotmart|kiwify|cakto|eduzz|monetizze|perfectpay|ticto|lastlink|greenn|braip|kirvano|yampi|doppus|pepper|payt|hubla|cartpanda|checkout|pay\.)/i;
  const INFO = /\b(pdf|e-?books?|apostilas?|kits?|packs?|cursos?|mini ?cursos?|metodos?|guias?|planners?|planilhas?|receitas?|materia(l|is)|digital|acesso imediato|acesso vitalicio|area de membros|aulas?|modulos?|templates?|moldes?|atividades|slides|desafio|protocolo|bonus|garantia|passo a passo|do zero|treinamento|mentoria|cardapio|devocional|estudo biblico|planejamento|dinamicas|jogos pedagogicos|ebook|workbook|checklist)\b/;
  const BAD = /\b(imove(l|is)|apartamento|concessionaria|seminovo|clinica|consultorio|prefeitura|vereador|deputado|candidat[oa]|emprestimo|consignado|cartao de credito|frete gratis|loja fisica|delivery|restaurante|imobiliaria|vagas? de emprego|aluguel|lancamento imobiliario|odontolog|estetica facial|barbearia em|pizzaria|hamburgueria|academia em)\b/;
  const SEAS = /\b(natal|natalin[oa]s?|ceia|ano novo|reveillon|black ?friday|pascoa|dia das maes|dia dos pais|dia das criancas|volta as aulas|carnaval|festa junina|halloween|christmas|navidad)\b/;
  const RISK = /(emagrec|perca? \d+ ?kg|perder \d+ ?kg|secar a barriga|diabete|\bcura\b|curar|hipertens|ansiedade|depress|renda extra de r\$|ganhe r\$|ganhar r\$ ?\d|dinheiro rapido|lucro de r\$|fique rico|enriquec|remedio|tratamento)/;

  /* menor preco escrito na copy (R$ 19,90 / R$97 / 1.997) */
  function price(t) {
    const re = /R\$\s*(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+(?:[.,]\d{2})?)/gi; let m; const ps = [];
    while ((m = re.exec(String(t || '')))) {
      let s = m[1];
      if (/,\d{2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
      else if (/^\d{1,3}\.\d{2}$/.test(s)) s = s;               /* 19.90 */
      else s = s.replace(/[.,]/g, '');
      const v = parseFloat(s); if (v > 0 && v < 100000) ps.push(v);
    }
    return ps.length ? Math.min.apply(null, ps) : 0;
  }
  const host = u => { try { return new URL(String(u)).hostname.replace(/^www\./, '') } catch (e) { return '' } };
  /* impressao do criativo: o mesmo anuncio com codigos diferentes tem o mesmo texto */
  function fp(a) {
    const c = nz(a.copy).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (c.length >= 25) return 'c:' + c.slice(0, 90);
    const th = String(a.thumb || '').split('?')[0].split('/').pop();
    return th ? 't:' + th.slice(0, 80) : 'i:' + a.id;
  }
  const days = (a, now) => a.st ? Math.max(0, Math.floor(((now || Date.now()) - a.st) / DAY)) : 0;

  /* junta informacao do lote: quantas paginas rodam a mesma oferta (fp) e quantos anuncios cada pagina tem no lote */
  function context(pool) {
    const byFp = {}, byPid = {};
    for (const a of pool) {
      const f = fp(a), p = a.pid || a.adv || a.id;
      (byFp[f] = byFp[f] || new Set()).add(p);
      byPid[p] = (byPid[p] || 0) + 1;
    }
    return { byFp, byPid };
  }

  /* metricas de um anuncio (sem IA) */
  function enrich(a, ctx, cnt, now) {
    const f = fp(a), p = a.pid || a.adv || a.id, d = days(a, now), ver = Math.max(1, +a.versions || 1);
    const rep = ctx && ctx.byFp[f] ? ctx.byFp[f].size : 1;
    const real = cnt && +cnt[a.pid] || 0, pageAds = Math.max(real, ctx && ctx.byPid[p] || 1);
    const txt = nz((a.copy || '') + ' ' + (a.adv || '')), pr = price(a.copy), h = host(a.link);
    const chk = CHK.test(h) || CHK.test(a.link || ''), info = INFO.test(txt);
    const sDays = Math.min(1, Math.sqrt(d / 90)), sVer = Math.min(1, Math.log2(ver) / Math.log2(20)),
      sPage = Math.min(1, Math.log2(1 + pageAds) / Math.log2(51)), sRep = Math.min(1, (rep - 1) / 3),
      sUp = d <= 21 && ver >= 5 ? 1 : 0;
    const esc = Math.round(100 * (0.38 * sDays + 0.27 * sVer + 0.15 * sPage + 0.15 * sRep + 0.05 * sUp));
    return Object.assign({}, a, {
      fp: f, days: d, ver, rep, pageAds, pageReal: !!real, price: pr, host: h, chk, info,
      seas: SEAS.test(txt), risk: RISK.test(txt), esc, up: !!sUp
    });
  }

  /* filtro duro. o: {seen, nope, showSeen, video, maxDur, minDays, minDaysDup, maxPrice}
     devolve {q: qualificado, hot: em alta, why: motivo de fora} */
  function judge(e, o) {
    o = o || {};
    const minD = o.minDays || 30, minDD = o.minDaysDup || 15, maxP = o.maxPrice || 197, maxDur = o.maxDur || 65;
    const txt = nz((e.copy || '') + ' ' + (e.adv || ''));
    if (o.video !== false && e.media && e.media !== 'video') return { q: 0, hot: 0, why: 'não é vídeo' };
    if (e.dur && e.dur > maxDur) return { q: 0, hot: 0, why: 'mais de 1 minuto' };
    if (BAD.test(txt)) return { q: 0, hot: 0, why: 'não é infoproduto' };
    const nope = o.nope || {};
    if (nope[e.fp] || (e.pid && nope['p:' + e.pid])) return { q: 0, hot: 0, why: 'você marcou "não é isso"' };
    const seen = o.seen || {};
    if (!o.showSeen && (seen[e.id] || seen[e.fp])) return { q: 0, hot: 0, why: 'já visto' };
    if (e.price > maxP) return { q: 0, hot: 0, why: 'ticket alto' };
    if (!(e.chk || e.info || (e.price > 0 && e.price <= maxP))) return { q: 0, hot: 0, why: 'não parece infoproduto' };
    if (e.ai && e.ai.ticket === 'alto') return { q: 0, hot: 0, why: 'ticket alto' };
    const dup = e.ver >= 3 || e.rep >= 2 || e.pageAds >= 5;
    if (e.days >= minD || (e.days >= minDD && dup)) return { q: 1, hot: 0, why: '' };
    if (e.days <= 10 && (e.ver >= 3 || e.rep >= 2 || e.pageAds >= 8)) return { q: 0, hot: 1, why: 'novo' };
    return { q: 0, hot: 0, why: 'pouco tempo no ar' };
  }

  /* aprendizado do gosto (curtidas): pesos por formato, gancho, nicho, palavra e anunciante */
  function likeBonus(e, likes) {
    if (!likes || !likes.length) return 0;
    const ai = e.ai || {}; let s = 0;
    const W = { formato: 2, gancho: 2.5, nicho: 1.5, kw: 1, pid: 1 };
    for (const k in W) {
      const v = k === 'kw' ? e.kw : k === 'pid' ? e.pid : ai[k]; if (!v) continue;
      const n = likes.filter(l => l[k] && nz(l[k]) === nz(v)).length;
      s += W[k] * Math.min(3, n);
    }
    return Math.min(8, Math.round(s));
  }

  /* nota final + ranking com 20% de exploracao (fora do padrao das curtidas) */
  function rank(list, want, likes) {
    const L = list.map(e => {
      const mod = e.ai && e.ai.mod >= 0 ? Math.max(0, Math.min(100, +e.ai.mod)) : 50;
      const base = Math.round(0.65 * e.esc + 0.35 * mod), lb = likeBonus(e, likes);
      return Object.assign({}, e, { mod, base, lb, sc: Math.min(100, base + lb), exp: 0 });
    });
    want = Math.max(1, want || L.length);
    const byS = L.slice().sort((x, y) => y.sc - x.sc || y.days - x.days);
    if (!likes || !likes.length) return byS.slice(0, want).map((e, i) => Object.assign(e, { n: i + 1 }));
    const main = Math.ceil(want * 0.8), take = byS.slice(0, main), ids = new Set(take.map(e => e.id));
    const rest = L.filter(e => !ids.has(e.id)).sort((x, y) => ((x.lb > 0) - (y.lb > 0)) || y.base - x.base).slice(0, want - main);
    rest.forEach(e => { e.exp = e.lb === 0 ? 1 : 0 });
    return take.concat(rest).sort((x, y) => y.sc - x.sc || y.days - x.days).slice(0, want).map((e, i) => Object.assign(e, { n: i + 1 }));
  }

  /* a mesma oferta em varias paginas: fica so o original (quem comecou a rodar primeiro) */
  function dedupe(list) {
    const g = {};
    for (const e of list) { const k = e.fp || e.id, o = g[k]; if (!o || (e.st && (!o.st || e.st < o.st)) || (e.st === o.st && e.esc > o.esc)) g[k] = e }
    return Object.values(g);
  }
  /* motivo curto da posicao (so com dados reais) */
  function reason(e) {
    const p = [e.days + ' dias no ar'];
    if (e.ver > 1) p.push(e.ver + ' cópias');
    if (e.rep > 1) p.push(e.rep + ' páginas com a mesma oferta');
    else if (e.pageAds > 1) p.push(e.pageAds + (e.pageReal ? '' : '+') + ' anúncios da página');
    if (e.price) p.push('R$ ' + e.price.toFixed(2).replace('.', ',').replace(',00', ''));
    return p.join(' · ');
  }

  /* palavras-chave: guarda o que rendeu e o que nao rendeu */
  function kwUpdate(st, kw, found, qual) {
    const k = nz(kw).trim(); if (!k) return st;
    const o = st[k] || { kw: String(kw).trim(), r: 0, f: 0, q: 0, l: 0, t: 0 };
    o.r++; o.f += found || 0; o.q += qual || 0; o.t = Date.now(); st[k] = o; return st;
  }
  function kwGood(st, n) {
    return Object.values(st || {}).filter(o => o.q > 0).sort((a, b) => (b.q / b.r + b.l) - (a.q / a.r + a.l)).slice(0, n || 12).map(o => o.kw);
  }
  function kwBad(st, n) {
    return Object.values(st || {}).filter(o => o.r >= 2 && o.q === 0).sort((a, b) => b.r - a.r).slice(0, n || 15).map(o => o.kw);
  }
  /* ordem das buscas: primeiro as que ja renderam, depois as novas, nunca as ruins */
  function kwPlan(fresh, st, cap) {
    const bad = new Set(kwBad(st, 99).map(nz)), seen = new Set(), out = [];
    const add = k => { const n = nz(k).trim(); if (!n || seen.has(n) || bad.has(n) || n.length < 3) return; seen.add(n); out.push(String(k).trim().slice(0, 80)) };
    (fresh.good || []).forEach(add); (fresh.kws || []).forEach(add);
    return out.slice(0, cap || 40);
  }

  /* "nao repetir": marca como visto (por codigo e por impressao), com limite */
  function markSeen(seen, list, cap) {
    const t = Date.now(); for (const e of list) { seen[e.id] = t; if (e.fp) seen[e.fp] = t }
    const k = Object.keys(seen); cap = cap || 8000;
    if (k.length > cap) k.sort((a, b) => seen[a] - seen[b]).slice(0, k.length - cap).forEach(x => delete seen[x]);
    return seen;
  }

  /* padroes do lote (sem IA) */
  function patterns(list) {
    const cnt = (f) => { const m = {}; list.forEach(e => { const v = f(e); if (v) m[v] = (m[v] || 0) + 1 }); return Object.entries(m).sort((a, b) => b[1] - a[1]) };
    const pr = list.map(e => e.price).filter(Boolean).sort((a, b) => a - b), du = list.map(e => e.dur).filter(Boolean).sort((a, b) => a - b);
    const med = a => a.length ? a[Math.floor(a.length / 2)] : 0;
    return { gancho: cnt(e => e.ai && e.ai.gancho).slice(0, 3), formato: cnt(e => e.ai && e.ai.formato).slice(0, 3), preco: pr.length ? [pr[0], pr[pr.length - 1], med(pr)] : null, dur: med(du) };
  }

  /* le o JSON que a IA devolve (tolerante) */
  function parseJson(t) {
    t = String(t || ''); try { const m = /\{[\s\S]*\}/.exec(t); if (m) return JSON.parse(m[0]) } catch (e) { }
    try { const m = /\[[\s\S]*\]/.exec(t); if (m) return { ads: JSON.parse(m[0]) } } catch (e) { }
    return null;
  }

  /* estimativa honesta de tempo (segundos) */
  const estimate = (nKw, nPages, nAi) => Math.round(nKw * 30 + nPages * 8 + nAi * 45 + 20);

  G.VP = { nz, price, dedupe, host, fp, days, context, enrich, judge, likeBonus, rank, reason, kwUpdate, kwGood, kwBad, kwPlan, markSeen, patterns, parseJson, estimate, SEAS, RISK };
  if (typeof module !== 'undefined' && module.exports) module.exports = G.VP;
})(typeof window !== 'undefined' ? window : globalThis);
