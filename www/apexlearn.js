/* Apex aprendendo (v63.154). Motor puro: nao conhece tela nem rede e NUNCA decide nem mexe em campanha.
   So aprende e explica: de qual produto e cada campanha (vendas, pagina do anuncio, nome, texto), os horarios em que cada uma vende,
   quanto cada uma ja aguentou gastar com lucro, se esta ganhando ou perdendo forca. Devolve conhecimento, perguntas e sugestoes.
   Tudo fica em mem.lrn. Usado no computador, no celular e na nuvem. As regras do Apex (apex.js) nao mudam por causa deste arquivo:
   a unica coisa que ele entrega ao motor e o produto de uma campanha ainda sem venda, e so quando tem certeza (ou voce respondeu). */
(function (root, factory) { if (typeof module == 'object' && module.exports) module.exports = factory(); else root.APXL = factory(); })(typeof self != 'undefined' ? self : this, function () {
  const TZ = 'America/Sao_Paulo', DAY = 864e5, SURE = .88, LIKELY = .55;
  const num = v => { v = +v; return isFinite(v) ? v : 0 };
  const rnd = (v, n) => { const p = Math.pow(10, n == null ? 2 : n); return Math.round(v * p) / p };
  const spDay = t => t ? new Date(t).toLocaleDateString('sv-SE', { timeZone: TZ }) : '';
  const hourSP = t => +new Date(t).toLocaleString('en-GB', { timeZone: TZ, hour: '2-digit', hour12: false }) % 24;
  const dayNum = d => Math.round(Date.parse(d + 'T12:00:00Z') / DAY);
  const brl = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const pct = v => (Math.round(v * 1000) / 10).toLocaleString('pt-BR') + '%';
  const plain = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const STOP = new Set(('de da do das dos para por com sem em no na nos nas que ou ao aos mais muito novo nova novos copia copy cv cl ad ads anuncio anuncios vendas venda campanha campanhas conjunto teste testes ' +
    'slides slide visuais visual basica basico curso kit pack pacote completo completa plano oferta ofertas produto digital pdf ebook aula aulas pronto prontos pronta prontas professor professores professora acesse clique saiba agora suas seus sua seu ' +
    'site com www http https html php index pagina page the and for with you your los las del una uno con sus').split(' '));
  const toks = s => [...new Set(plain(s).split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !/^\d+$/.test(w) && !STOP.has(w)))];
  const near = (a, b) => a == b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));
  const isMain = o => { const f = String(o.offer || '').toLowerCase(); return !(/bump|upsell|downsell/.test(f) || (o.parent && String(o.parent).length > 3)) };
  const top = m => { let b = '', n = 0, t = 0; for (const p in m || {}) { t += m[p]; if (m[p] > n) { n = m[p]; b = p } } return { p: b, n, t, share: t ? n / t : 0 } };

  /* guardo listas como texto curto: a memoria da nuvem e gravada com uma linha por item, e numero solto ocuparia muito */
  const words = v => Array.isArray(v) ? v : String(v || '').split(' ').filter(Boolean);
  const hours = v => { const a = Array.isArray(v) ? v.map(num) : String(v || '').split(',').map(num); while (a.length < 24) a.push(0); return a.slice(0, 24) };
  const rows = v => Array.isArray(v) ? v : String(v || '').split(';').filter(Boolean).map(x => x.split(',').map(num));
  const packH = a => a.map(v => rnd(v, 2)).join(','), packD = a => a.map(r => r.join(',')).join(';');
  function lrn0() { return { v: 1, kn: {}, cl: {}, pr: {}, ask: {}, c: {}, tips: [], miss: 0, hit: 0 } }
  function fix(mem) {
    const b = lrn0(); let L = mem.lrn; if (!L || typeof L != 'object' || Array.isArray(L)) L = mem.lrn = b;
    for (const k in b) if (L[k] === undefined || Array.isArray(b[k]) != Array.isArray(L[k]) || (typeof b[k] == 'object' && typeof L[k] != 'object')) L[k] = b[k];
    return L;
  }

  /* endereco da pagina do anuncio: dominio + os dois primeiros pedacos do caminho (sem ? nem #) */
  function linkKey(u) {
    try { const x = new URL(String(u)); const h = x.hostname.toLowerCase().replace(/^www\./, ''), p = x.pathname.toLowerCase().split('/').filter(Boolean).slice(0, 2).join('/'); return h + (p ? '/' + p : '') } catch (e) { return '' }
  }
  const keyPath = k => { const i = k.indexOf('/'); return i < 0 ? '' : k.slice(i + 1) }, keyHost = k => k.split('/')[0];

  /* vendas do produto principal por campanha (mesma regra do motor: id da campanha na UTM, senao o nome) */
  function salesBy(orders, B) {
    const out = {}, byName = {}; for (const c of Object.values(B.camps)) if (c.name) byName[String(c.name).toLowerCase()] = c.cid;
    const seen = new Set();
    for (const o of orders || []) {
      if (!o || o.st != 'paid' || !o.prod || !isMain(o)) continue; if (o.id != null) { if (seen.has(o.id)) continue; seen.add(o.id) }
      const u = String(o.camp || ''); let cid = ''; for (const i of u.match(/\d{10,}/g) || []) if (B.camps[i]) { cid = i; break }
      if (!cid) { const l = u.toLowerCase().trim(), q = l.split('|')[0].trim(); cid = byName[l] || byName[q] || '' }
      if (!cid) continue; const m = out[cid] || (out[cid] = {}); m[o.prod] = (m[o.prod] || 0) + 1;
    }
    return out;
  }

  /* o que eu sei de cada campanha: nome, paginas dos anuncios e palavras do texto */
  function facts(L, B, ads, now) {
    for (const c of Object.values(B.camps)) { const f = L.cl[c.cid] || (L.cl[c.cid] = { n: '', k: '', t: '', at: now }); if (c.name) f.n = c.name; if (c.on || num(c.T && c.T.spend) > 0 || num(c.Y && c.Y.spend) > 0) f.at = now }
    if (ads && typeof ads == 'object') {
      const by = {}; for (const id in ads) { const a = ads[id]; if (!a || !a.c) continue; (by[a.c] || (by[a.c] = [])).push(a) }
      for (const cid in by) {
        const f = L.cl[cid] || (L.cl[cid] = { n: '', k: '', t: '', at: now }); const ks = new Set(), tx = new Set();
        for (const a of by[cid]) { for (const l of a.l || []) { const k = linkKey(l); if (k) ks.add(k) } for (const w of toks(a.b || '')) tx.add(w) }
        if (ks.size) f.k = [...ks].slice(0, 3).join(' '); if (tx.size) f.t = [...tx].slice(0, 20).join(' '); f.at = now;
      }
    }
    for (const id in L.cl) if (now - num(L.cl[id].at) > 21 * DAY) { delete L.cl[id]; delete L.pr[id]; delete L.c[id]; delete L.ask[id] }
  }

  /* palavras que so um produto tem no nome (ex.: "robotica", "informatica") */
  function distinct(prods) {
    const T = {}; for (const p of prods) T[p] = toks(p);
    const out = {}; for (const p of prods) out[p] = T[p].filter(w => !prods.some(q => q != p && T[q].some(x => near(x, w))));
    return out;
  }
  /* nome curto do produto para a tela: a palavra que so ele tem */
  function shortName(p, prods) {
    const all = prods && prods.length ? (prods.includes(p) ? prods : prods.concat([p])) : [p], d = distinct(all)[p] || [];
    const src = String(p || ''), w = d.sort((a, b) => b.length - a.length)[0];
    if (w) { const m = src.split(/[^0-9A-Za-zÀ-ÿ]+/).find(x => plain(x) == w); if (m) return m.charAt(0).toUpperCase() + m.slice(1) }
    return src.length > 22 ? src.slice(0, 21).trim() + '…' : src;
  }

  /* de qual produto e esta campanha? junta as pistas e da uma nota de 0 a 1 */
  function infer(f, K) {
    const S = {}, add = (p, s, w) => { const e = S[p] || (S[p] = { s: [], w: [] }); e.s.push(s); if (!e.w.includes(w)) e.w.push(w) };
    const nt = toks(f.n || ''), tt = words(f.t), fk = words(f.k);
    for (const k of fk) {
      const m = K.LK[k];
      if (m) { const b = top(m); if (b.share >= .9) add(b.p, b.t >= 2 ? .95 : .9, 'usa a mesma página de ' + b.t + (b.t == 1 ? ' campanha que já vendeu' : ' campanhas que já venderam') + ' esse produto'); else if (b.share >= .6) add(b.p, .5, 'a página é usada mais por esse produto') }
      const pt = toks(keyPath(k)), hp = plain(keyHost(k));
      for (const p of K.P) { const d = K.D[p] || []; const a = d.find(w => pt.some(x => near(x, w))); if (a) add(p, .6, 'o endereço da página fala de "' + a + '"'); else { const h = d.find(w => w.length >= 6 && hp.includes(w)); if (h) add(p, .3, 'o site fala de "' + h + '"') } }
    }
    for (const t of nt) { const m = K.TK[t]; if (!m) continue; const b = top(m); if (b.share >= .9) add(b.p, b.t >= 3 ? .8 : b.t == 2 ? .7 : .5, 'o nome tem "' + t + '", igual a ' + b.t + (b.t == 1 ? ' campanha' : ' campanhas') + ' desse produto') }
    for (const p of K.P) { const d = K.D[p] || []; const a = d.find(w => nt.some(x => near(x, w))); if (a) add(p, .6, 'o nome da campanha fala de "' + a + '"'); const b = d.find(w => tt.some(x => near(x, w))); if (b) add(p, .45, 'o texto do anúncio fala de "' + b + '"') }
    const R = Object.keys(S).map(p => ({ p, c: 1 - S[p].s.reduce((q, s) => q * (1 - s), 1), w: S[p].w })).sort((a, b) => b.c - a.c);
    /* sem pista nenhuma: se voce so vende um produto e o anuncio nao aponta para uma pagina que eu nao conheco, e provavel que seja ele (nunca certo). Pagina desconhecida: pergunto */
    if (!R.length) { if (K.P.length == 1 && !fk.length) return { p: K.P[0], c: .56, w: ['é o único produto que você vende'], alt: [] }; return { p: '', c: 0, w: [], alt: [] } }
    const best = R[0], sec = R[1];
    return { p: best.p, c: rnd(Math.max(0, best.c - (sec ? sec.c * .6 : 0)), 2), w: best.w.slice(0, 3), alt: R.slice(1, 4).map(x => x.p) };
  }

  /* ---------- produto de cada campanha ---------- */
  function products(mem, B, cfg, now, ctx) {
    const L = fix(mem), notes = [], manual = (cfg && cfg.cprod) || {};
    const sb = ctx && ctx.orders ? salesBy(ctx.orders, B) : {};
    for (const cid in sb) { const b = top(sb[cid]); if (!b.p || b.share < .6) continue; const o = L.kn[cid]; if (!o || o.p != b.p || b.n > o.n) L.kn[cid] = { p: b.p, n: Math.max(b.n, o && o.p == b.p ? o.n : 0), at: now } }
    { const ks = Object.keys(L.kn); if (ks.length > 500) ks.sort((a, b) => num(L.kn[a].at) - num(L.kn[b].at)).slice(0, ks.length - 400).forEach(k => delete L.kn[k]) }
    /* o que as campanhas com produto certo (venda ou sua resposta) ensinam: pagina -> produto, palavra do nome -> produto */
    const sure = {}; for (const cid in L.kn) sure[cid] = L.kn[cid].p; for (const cid in manual) if (manual[cid]) sure[cid] = manual[cid];
    const LK = {}, TK = {}, PC = {};
    for (const cid in sure) { const p = sure[cid], f = L.cl[cid]; PC[p] = (PC[p] || 0) + 1; if (!f) continue; for (const k of words(f.k)) { const m = LK[k] || (LK[k] = {}); m[p] = (m[p] || 0) + 1 } for (const t of toks(f.n || '')) { const m = TK[t] || (TK[t] = {}); m[p] = (m[p] || 0) + 1 } }
    const P = Object.keys(PC), K = { LK, TK, P, D: distinct(P), nKn: Object.keys(sure).length };
    for (const c of Object.values(B.camps)) {
      const cid = c.cid, f = L.cl[cid] || { n: c.name || '', k: '', t: '' }, old = L.pr[cid];
      if (manual[cid]) { L.pr[cid] = { p: manual[cid], c: 1, s: 'voce', w: ['você me disse'], at: now }; delete L.ask[cid]; continue }
      if (L.kn[cid]) {
        const k = L.kn[cid];
        if (old && old.s == 'pista' && old.p) { if (old.p != k.p) { L.miss++; notes.push({ k: 'lrn:' + cid, t: 'Achei que "' + (c.name || cid) + '" era de ' + shortName(old.p, P) + ', mas ela vendeu ' + shortName(k.p, P) + '. Corrigi.' }) } else if (old.c >= LIKELY) L.hit++ }
        L.pr[cid] = { p: k.p, c: 1, s: 'venda', w: [k.n + (k.n == 1 ? ' venda' : ' vendas') + ' desse produto'], at: now }; delete L.ask[cid]; continue;
      }
      const r = infer(f, K);
      L.pr[cid] = { p: r.p, c: r.c, s: 'pista', w: r.w, at: now };
      const live = c.on || num(c.T && c.T.spend) > 0 || num(c.Y && c.Y.spend) > 0;
      if (live && r.c < LIKELY && P.length) { const o = [...new Set([r.p].concat(r.alt, P).filter(Boolean))].slice(0, 5); const a = L.ask[cid]; L.ask[cid] = { at: (a && a.at) || now, n: c.name || cid, o } }
      else delete L.ask[cid];
    }
    for (const cid in L.ask) if (!B.camps[cid] || now - num(L.ask[cid].at) > 21 * DAY) delete L.ask[cid];
    return { notes, K };
  }
  const level = x => !x || !x.p ? 'duvida' : x.c >= SURE ? 'certa' : x.c >= LIKELY ? 'provavel' : 'duvida';
  /* unica coisa entregue ao motor: o produto de campanha ainda sem venda, quando e certo */
  function applyProd(mem, B) {
    const L = mem && mem.lrn; if (!L || !L.pr || !B || !B.camps) return 0; let n = 0;
    for (const c of Object.values(B.camps)) { if (c.prod) continue; const x = L.pr[c.cid]; if (x && x.p && x.c >= SURE) { c.prod = x.p; c.prodBy = x.s; n++ } }
    return n;
  }

  /* ---------- ficha de cada campanha: horarios e dias ---------- */
  function profile(mem, B, cfg, now) {
    const L = fix(mem), today = B.today || spDay(now), tn = dayNum(today);
    for (const c of Object.values(B.camps)) {
      const has = Object.keys(c.d || {}).some(k => num(c.d[k].spend) > 0 || num(c.d[k].main) > 0); if (!has && !L.c[c.cid]) continue;
      const P = L.c[c.cid] || (L.c[c.cid] = { h: '', hd: 0, hh: '', d: '', at: now }); P.at = now;
      const Hh = hours(P.h), Dd = rows(P.d);
      /* dias: [dia, gasto, vendas, faturamento, cliques, impressoes, checkouts, orcamento, lucro] */
      const row = {}; for (const r of Dd) row[r[0]] = r;
      for (const k in c.d || {}) { const d = c.d[k], n = dayNum(k); if (!(num(d.spend) > 0 || num(d.main) > 0)) continue; const o = row[n]; const db = n == tn ? Math.max(num(c.realDb != null ? c.realDb : c.db), o ? num(o[7]) : 0) : (o ? num(o[7]) : 0); row[n] = [n, rnd(d.spend), num(d.main), rnd(d.rev), num(d.clicks), num(d.imps), num(d.ic), rnd(db, 0), rnd(d.profit != null ? d.profit : d.rev - d.spend)] }
      P.d = packD(Object.values(row).sort((a, b) => a[0] - b[0]).filter(r => r[0] > tn - 21));
      /* horarios: dias fechados entram uma vez so no acumulado; os dias abertos entram por cima */
      const byDay = {}; for (const o of c.ord || []) { if (!o.main) continue; const n = dayNum(spDay(o.t)); (byDay[n] || (byDay[n] = [])).push(hourSP(o.t)) }
      const closed = Object.keys(byDay).map(Number).filter(n => n < tn && n > num(P.hd)).sort((a, b) => a - b);
      for (const n of closed) { for (let i = 0; i < 24; i++) Hh[i] = rnd(Hh[i] * .98, 2); for (const h of byDay[n]) Hh[h] = rnd(Hh[h] + 1, 2); P.hd = n }
      P.h = packH(Hh); P.hh = packH(Hh.map((v, i) => v + (byDay[tn] || []).filter(h => h == i).length));
    }
    for (const id in L.c) if (now - num(L.c[id].at) > 21 * DAY) delete L.c[id];
  }

  /* ---------- leitura da ficha ---------- */
  function card(mem, cid, cfg, now) {
    const L = (mem && mem.lrn) || lrn0(), P = L.c[cid], x = L.pr[cid], cpaMax = num(cfg && cfg.cpaMax) || 15, tn = dayNum(spDay(now || Date.now()));
    const o = { cid, prod: x && x.p || '', lvl: level(x), conf: x ? x.c : 0, by: x ? x.s : '', why: (x && x.w) || [], peak: null, cap: null, ceil: null, trend: '', trendT: '', tired: '', streak: 0, days: 0, sales: 0, hrs: null, outc: null };
    const hs = (mem.hist || []).filter(h => h.cid == cid && h.type == 'scale' && h.out); if (hs.length) o.outc = { g: hs.filter(h => h.out.r == 'good').length, b: hs.filter(h => h.out.r == 'bad').length };
    if (!P) return o;
    const hh = hours(P.hh || P.h), tot = hh.reduce((q, v) => q + v, 0); o.sales = rnd(tot, 0); o.hrs = hh.map(v => rnd(v, 1));
    if (tot >= 8) { let b = 0, bs = -1; for (let h = 0; h < 24; h++) { const s = hh[h] + hh[(h + 1) % 24] + hh[(h + 2) % 24]; if (s > bs) { bs = s; b = h } } const share = bs / tot; if (share >= .3) o.peak = { from: b, to: (b + 3) % 24, share: rnd(share, 2), n: rnd(tot, 0) } }
    const D = rows(P.d).filter(r => r[0] < tn && r[1] > 0); o.days = D.length;
    const good = D.filter(r => r[2] >= 2 && r[1] / r[2] <= cpaMax);
    if (good.length) { const g = good.reduce((q, r) => r[1] > q[1] ? r : q); o.cap = { v: g[1], cpa: rnd(g[1] / g[2]), n: good.length, sales: g[2], db: g[7] }; const bad = D.filter(r => r[1] > g[1] * 1.15 && (r[2] == 0 || r[1] / r[2] > cpaMax * 1.2)); if (bad.length) o.ceil = { v: Math.min(...bad.map(r => r[1])), n: bad.length } }
    for (let i = D.length - 1; i >= 0; i--) { if (D[i][8] > 0 && D[i][2] >= 1) o.streak++; else break }
    if (D.length >= 5) {
      const A = D.slice(-3), Bp = D.slice(-7, -3), S = (a, i) => a.reduce((q, r) => q + r[i], 0);
      const sA = S(A, 1), mA = S(A, 2), sB = S(Bp, 1), mB = S(Bp, 2), cA = mA ? sA / mA : 0, cB = mB ? sB / mB : 0;
      if (mB >= 3 && (mA == 0 || cA > cB * 1.4)) { o.trend = 'down'; o.trendT = 'Perdendo força: o custo por venda foi de ' + brl(cB) + ' para ' + (mA ? brl(cA) : 'nenhuma venda') + ' nos últimos 3 dias.' }
      else if (mA >= 3 && cB > 0 && cA < cB * .75) { o.trend = 'up'; o.trendT = 'Melhorando: o custo por venda caiu de ' + brl(cB) + ' para ' + brl(cA) + ' nos últimos 3 dias.' }
      const iA = S(A, 5), iB = S(Bp, 5), tA = iA ? S(A, 4) / iA : 0, tB = iB ? S(Bp, 4) / iB : 0;
      if (iA >= 2000 && iB >= 2000 && tB > 0 && tA < tB * .7) o.tired = 'Os cliques estão caindo: de ' + pct(tB) + ' para ' + pct(tA) + ' de quem vê o anúncio. O criativo está cansando.';
    }
    return o;
  }
  const hh2 = h => String(h).padStart(2, '0') + 'h';

  /* ---------- sugestoes (so conselho: nunca viram acao sozinhas) ---------- */
  function tips(mem, B, cfg, now) {
    const L = fix(mem), out = [], wins = [], hr = hourSP(now), cpaMax = num(cfg && cfg.cpaMax) || 15, tn = dayNum(B.today || spDay(now));
    for (const c of Object.values(B.camps)) {
      if (!c.on) continue; const k = card(mem, c.cid, cfg, now), nm = '"' + (c.name || c.cid) + '"', P = L.c[c.cid], T = c.T || {};
      if (k.streak >= 4) wins.push({ c, n: k.streak });
      if (k.cap && k.cap.v >= 45 && num(T.main) >= 1 && c.db > 0 && c.db <= k.cap.v * .5 && hr >= 6 && hr <= 19) out.push({ id: 'cap:' + c.cid, cid: c.cid, k: 'cap', pr: 2, t: nm + ' já aguentou gastar ' + brl(k.cap.v) + ' num dia com custo de ' + brl(k.cap.cpa) + ' por venda. Hoje está em ' + brl(c.db) + ' e já vendeu. Eu sigo as suas regras; se quiser acelerar, aumente ou me peça no chat.' });
      if (k.tired) out.push({ id: 'tired:' + c.cid, cid: c.cid, k: 'tired', pr: 4, t: nm + ': ' + k.tired + ' Prepare o próximo criativo.' });
      else if (k.trend == 'down') out.push({ id: 'down:' + c.cid, cid: c.cid, k: 'down', pr: 4, t: nm + ': ' + k.trendT });
      if (P) { const R = rows(P.d).filter(r => r[0] >= tn - 2), S = i => R.reduce((q, r) => q + r[i], 0), cl = S(4), ic = S(6), mn = S(2);
        if (ic >= 10 && mn / ic < .25) out.push({ id: 'chk:' + c.cid, cid: c.cid, k: 'chk', pr: 5, t: nm + ': em 3 dias ' + ic + ' pessoas foram ao checkout e só ' + mn + ' compraram. O gargalo está no checkout (preço, Pix, confiança), não no anúncio.' });
        else if (cl >= 80 && ic / cl < .04) out.push({ id: 'pag:' + c.cid, cid: c.cid, k: 'pag', pr: 5, t: nm + ': em 3 dias foram ' + cl + ' cliques e só ' + ic + ' chegaram ao checkout. O anúncio traz gente, mas a página não está segurando.' }) }
      if (k.ceil && c.db > 0 && c.db >= k.ceil.v && num(T.main) == 0 && num(T.spend) >= cpaMax) out.push({ id: 'ceil:' + c.cid, cid: c.cid, k: 'ceil', pr: 6, t: nm + ': acima de ' + brl(k.ceil.v) + ' por dia o custo dela já estourou ' + k.ceil.n + (k.ceil.n == 1 ? ' vez' : ' vezes') + '. Fique de olho hoje.' });
    }
    wins.sort((a, b) => b.n - a.n);
    if (wins.length == 1) out.push({ id: 'win:' + wins[0].c.cid, cid: wins[0].c.cid, k: 'win', pr: 3, t: '"' + (wins[0].c.name || wins[0].c.cid) + '" está há ' + wins[0].n + ' dias seguidos no lucro. Vale criar uma variação desse criativo para ter outra campanha forte.' });
    else if (wins.length > 1) out.push({ id: 'win:' + wins.map(w => w.c.cid).sort().join('+').slice(0, 120), cid: wins[0].c.cid, k: 'win', pr: 3, t: wins.length + ' campanhas estão há 4 dias ou mais seguidos no lucro: ' + wins.slice(0, 4).map(w => '"' + (w.c.name || w.c.cid) + '" (' + w.n + ' dias)').join(', ') + (wins.length > 4 ? ' e mais ' + (wins.length - 4) : '') + '. Vale criar variações desses criativos para ter mais campanhas fortes.' });
    out.sort((a, b) => b.pr - a.pr); L.tips = out.slice(0, 8).map(x => ({ id: x.id, cid: x.cid, k: x.k, t: x.t, at: now }));
    return L.tips;
  }

  /* ---------- como foram as minhas proprias decisoes (o motor confere cada uma no dia seguinte e guarda em hist[].out) ---------- */
  function selfReview(mem, cfg) {
    const small = num(cfg && cfg.small) || 60, mid = num(cfg && cfg.mid) || 120, mk = () => ({ g: 0, b: 0, n: 0 });
    const o = { scale: mk(), pause: mk(), band: [{ k: 'até ' + brl(small), g: 0, b: 0, n: 0 }, { k: 'de ' + brl(small) + ' a ' + brl(mid), g: 0, b: 0, n: 0 }, { k: 'acima de ' + brl(mid), g: 0, b: 0, n: 0 }], hour: [{ k: 'de madrugada', g: 0, b: 0, n: 0 }, { k: 'de manhã', g: 0, b: 0, n: 0 }, { k: 'à tarde', g: 0, b: 0, n: 0 }, { k: 'à noite', g: 0, b: 0, n: 0 }], n: 0, lines: [] };
    const add = (q, r) => { q.n++; if (r == 'good') q.g++; else if (r == 'bad') q.b++ };
    for (const h of (mem && mem.hist) || []) {
      if (!h || h.status != 'ok' || !h.out || !/^(good|bad|meh)$/.test(h.out.r) || h.manual) continue;
      if (h.type == 'scale') { add(o.scale, h.out.r); const to = num(h.to); add(o.band[to <= small ? 0 : to <= mid ? 1 : 2], h.out.r); add(o.hour[Math.floor(hourSP(h.at) / 6)], h.out.r); o.n++ }
      else if (h.type == 'pause') { add(o.pause, h.out.r); o.n++ }
    }
    const fr = q => q.g + ' de ' + (q.g + q.b) + ' deram certo';
    if (o.scale.g + o.scale.b >= 3) o.lines.push('Aumentos: ' + fr(o.scale) + '.');
    for (const q of o.band.concat(o.hour)) if (q.g + q.b >= 4 && q.b / (q.g + q.b) >= .6) o.lines.push('Aumentos ' + q.k + ': só ' + fr(q) + '. É onde as suas regras de aumento menos funcionam.');
    for (const q of o.band.concat(o.hour)) if (q.g + q.b >= 4 && q.g / (q.g + q.b) >= .8) o.lines.push('Aumentos ' + q.k + ': ' + fr(q) + '. É onde mais funcionam.');
    if (o.pause.g + o.pause.b >= 3) o.lines.push('Pausas: ' + o.pause.g + ' de ' + (o.pause.g + o.pause.b) + ' evitaram gasto à toa' + (o.pause.b ? '; em ' + o.pause.b + ' a campanha ainda vendeu depois' : '') + '.');
    o.lines = o.lines.slice(0, 5);
    return o;
  }

  /* ---------- passo completo de aprendizado (chamado a cada checagem) ---------- */
  function learn(mem, B, cfg, now, ctx) {
    const L = fix(mem); now = now || Date.now(); let notes = [];
    try { facts(L, B, ctx && ctx.ads, now) } catch (e) { }
    try { notes = products(mem, B, cfg, now, ctx).notes } catch (e) { }
    try { profile(mem, B, cfg, now) } catch (e) { }
    try { tips(mem, B, cfg, now) } catch (e) { }
    L.at = now;
    return { notes, asks: Object.keys(L.ask).length };
  }

  /* resumo curto para o chat e para o aviso da manha */
  function brief(mem, B, cfg, now) {
    const L = (mem && mem.lrn) || lrn0(), prods = [...new Set(Object.values(L.pr).map(x => x && x.p).filter(Boolean))], camps = [];
    for (const c of Object.values((B && B.camps) || {})) {
      if (!(c.on || num(c.T && c.T.spend) > 0 || num(c.Y && c.Y.spend) > 0)) continue; const k = card(mem, c.cid, cfg, now), o = { id: c.cid, nome: c.name };
      if (k.prod) { o.produto = k.prod; o.certeza_do_produto = k.lvl == 'certa' ? 'certa' : k.lvl == 'provavel' ? 'provável' : 'dúvida'; if (k.by != 'venda' && k.why.length) o.pista = k.why[0] } else o.produto = 'não sei ainda';
      if (k.peak) o.pico_de_vendas = hh2(k.peak.from) + ' às ' + hh2(k.peak.to) + ' (' + Math.round(k.peak.share * 100) + '% das vendas)';
      if (k.cap) o.ja_aguentou = brl(k.cap.v) + '/dia com custo de ' + brl(k.cap.cpa) + ' por venda (' + k.cap.n + ' dia(s) bons)';
      if (k.ceil) o.estourou_acima_de = brl(k.ceil.v) + '/dia';
      if (k.trendT) o.tendencia = k.trendT; if (k.tired) o.criativo = k.tired; if (k.streak >= 2) o.dias_seguidos_no_lucro = k.streak;
      if (k.outc) o.meus_aumentos = k.outc.g + ' deram certo, ' + k.outc.b + ' não';
      camps.push(o);
    }
    let sr = []; try { sr = selfReview(mem, cfg).lines } catch (e) { }
    return { produtos: prods, campanhas: camps.slice(0, 30), duvidas: Object.values(L.ask).slice(0, 6).map(a => a.n), sugestoes: (L.tips || []).slice(0, 6).map(t => t.t), como_foram_minhas_decisoes: sr.length ? sr : undefined };
  }
  /* linhas para o resumo da manha (no maximo 3) */
  function morning(mem) {
    const L = (mem && mem.lrn) || lrn0(), out = [], q = Object.values(L.ask || {});
    for (const t of (L.tips || []).slice(0, 2)) out.push('💡 ' + t.t);
    if (q.length) out.push('❓ Não sei de qual produto ' + (q.length == 1 ? 'é "' + q[0].n + '"' : 'são ' + q.length + ' campanhas') + '. Abra o Shark Lab > Campanhas > Cérebro e me diga.');
    return out;
  }

  return { learn, applyProd, card, tips, brief, morning, selfReview, products, profile, infer, rows, hours, words, linkKey, toks, near, distinct, shortName, salesBy, level, fix, lrn0, hh2, SURE, LIKELY };
});
