/* Apex: gestor de trafego do Shark Lab. Motor unico (celular, computador e nuvem).
   Nao conhece tela nem rede: recebe dados, decide, confere e manda executar por io. */
(function (root, factory) { if (typeof module == 'object' && module.exports) module.exports = factory(); else root.APX = factory(); })(typeof self != 'undefined' ? self : this, function () {
  const TZ = 'America/Sao_Paulo', H = 3600e3;
  const DEF = {
    on: false, mode: 'local', name: 'Apex',
    cpaMax: 15, lim: {}, cpcMax: 10, cpcLow: 1.5, icMany: 3,
    ask: 200, minNew: 2, gapH: 2, refMax: 0.2, small: 60, minBud: 10,
    fin: { fees: 1, tax: 0, cost: 0 },
    locked: {}, morning: 8, review: 1
  };
  const brl = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const spDay = t => t ? new Date(t).toLocaleDateString('sv-SE', { timeZone: TZ }) : '';
  const hourSP = t => +new Date(t).toLocaleString('en-GB', { timeZone: TZ, hour: '2-digit', hour12: false }) % 24;
  const addDay = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
  const num = v => { v = +v; return isFinite(v) ? v : 0 };
  const rnd = (v, n) => { const p = Math.pow(10, n || 2); return Math.round(v * p) / p };
  let clock = () => Date.now();
  const uid = () => clock().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ---------- configuracao ---------- */
  function conf(c) {
    c = c && typeof c == 'object' ? c : {};
    const o = Object.assign({}, DEF, c);
    o.fin = Object.assign({}, DEF.fin, c.fin || {});
    o.lim = c.lim && typeof c.lim == 'object' ? c.lim : {};
    o.locked = c.locked && typeof c.locked == 'object' ? c.locked : {};
    o.cpaMax = num(o.cpaMax) > 0 ? num(o.cpaMax) : DEF.cpaMax;
    o.ask = num(o.ask) >= 0 ? num(o.ask) : DEF.ask;
    o.cpcMax = num(o.cpcMax) > 0 ? num(o.cpcMax) : DEF.cpcMax;
    o.minNew = Math.max(1, Math.round(num(o.minNew)) || DEF.minNew);
    return o;
  }
  function mem0() { return { v: 1, hist: [], les: [], pend: [], watch: [], lastScale: {}, adj: {}, hrs: {}, alerts: {}, seen: [], pausedBy: {}, reac: {}, dupAt: {}, downAt: {}, last: null } }
  function memFix(m) {
    m = m && typeof m == 'object' ? m : {};
    const b = mem0(); for (const k in b) if (m[k] === undefined || (Array.isArray(b[k]) != Array.isArray(m[k]))) m[k] = b[k];
    return m;
  }

  /* ---------- montar os numeros de cada campanha ---------- */
  const isMain = o => { const f = String(o.offer || '').toLowerCase(); return !(f == 'orderbump' || f == 'upsell' || f == 'downsell' || f == 'order_bump') };
  const blank = () => ({ spend: 0, clicks: 0, imps: 0, ic: 0, lpv: 0, fbp: 0, sales: 0, main: 0, rev: 0, fees: 0, est: 0 });
  function profitOf(d, fin) { return d.rev - (fin.fees ? d.fees : 0) - d.rev * num(fin.tax) / 100 - d.sales * num(fin.cost) - d.spend }

  function build(snap, cfg, now) {
    cfg = conf(cfg); const fin = cfg.fin, today = spDay(now), yday = addDay(today, -1);
    const camps = {}, byId = {}, byName = {};
    const mk = (cid, name) => camps[cid] || (camps[cid] = { cid: String(cid), name: name || '', d: {}, ord: [], prod: '', meta: null });
    for (const r of snap.ads || []) { const c = mk(r.cid, r.name); if (r.name) c.name = r.name; byId[String(r.cid)] = c; byName[String(r.name || '').toLowerCase()] = c;
      const d = c.d[r.date] || (c.d[r.date] = blank()); d.spend += num(r.spend); d.clicks += num(r.clicks); d.imps += num(r.imps); d.ic += num(r.ic); d.lpv += num(r.lpv); d.fbp += num(r.pur) }
    for (const id in snap.meta || {}) { const m = snap.meta[id]; const c = mk(id, m.name); c.meta = m; if (m.name && !c.name) c.name = m.name; byId[String(id)] = c; if (m.name) byName[m.name.toLowerCase()] = c }
    const find = u => { if (!u) return null; const ids = String(u).match(/\d{10,}/g) || []; for (const i of ids) if (byId[i]) return byId[i]; const l = String(u).toLowerCase().trim(), p = l.split('|')[0].trim(); return byName[l] || byName[p] || null };
    const un = [], seen = new Set(), PO = {};
    for (const o of snap.orders || []) {
      if (o.id != null) { if (seen.has(o.id)) continue; seen.add(o.id) }
      if (o.prod) { const q = PO[o.prod] || (PO[o.prod] = { paid: 0, ref: 0, main: 0, rev: 0, hrs: Array(24).fill(0), mh: 0 }); const st = o.st;
        if (st == 'paid') { const t = Date.parse(o.paid || o.created) || 0; q.paid++; q.rev += num(o.amount); if (isMain(o)) { q.main++; if (t > now - 30 * 864e5) { q.hrs[hourSP(t)]++; q.mh++ } } }
        else if (st == 'refunded' || st == 'chargedback' || st == 'chargeback') q.ref++ }
      if (o.st != 'paid') continue;
      const t = Date.parse(o.paid || o.created) || 0, day = spDay(t), c = find(o.camp);
      if (c) { const d = c.d[day] || (c.d[day] = blank()); d.sales++; if (isMain(o)) d.main++; d.rev += num(o.amount); d.fees += num(o.fees); c.ord.push({ t, main: isMain(o), amt: num(o.amount) }); if (o.prod) c.prod = c.prod || o.prod; if (o.prod) (c.pp || (c.pp = {}))[o.prod] = ((c.pp || {})[o.prod] || 0) + 1 }
      else un.push({ o, day, t });
    }
    /* vendas sem UTM: o Facebook diz que a campanha vendeu naquele dia, entao entram nela (so as do mesmo dia) */
    for (const c of Object.values(camps)) {
      let tot = 0, fb = 0; for (const k in c.d) { tot += c.d[k].sales; fb += c.d[k].fbp } if (tot > 0 || !fb) continue;
      for (const day in c.d) { let n = c.d[day].fbp; for (let i = 0; i < un.length && n > 0; i++) { const x = un[i]; if (x.day != day) continue; un.splice(i--, 1); const d = c.d[day]; d.sales++; if (isMain(x.o)) d.main++; d.rev += num(x.o.amount); d.fees += num(x.o.fees); d.est++; c.ord.push({ t: x.t, main: isMain(x.o), amt: num(x.o.amount) }); if (x.o.prod) c.prod = c.prod || x.o.prod; n-- } }
    }
    for (const c of Object.values(camps)) {
      if (!c.prod && c.pp) { let b = '', n = 0; for (const p in c.pp) if (c.pp[p] > n) { n = c.pp[p]; b = p } c.prod = b }
      if (!c.prod && cfg.cprod && cfg.cprod[c.cid]) c.prod = cfg.cprod[c.cid];
      for (const k in c.d) { const d = c.d[k]; d.profit = profitOf(d, fin); d.cpc = d.clicks ? d.spend / d.clicks : 0; d.cpa = d.main ? d.spend / d.main : 0 }
      c.T = c.d[today] || blank(); c.Y = c.d[yday] || blank();
      for (const x of [c.T, c.Y]) { if (x.profit === undefined) { x.profit = profitOf(x, fin); x.cpc = x.clicks ? x.spend / x.clicks : 0; x.cpa = x.main ? x.spend / x.main : 0 } }
      const m = c.meta || {}; c.on = m.st == 'ACTIVE' && !/PAUSED|ARCHIVED|DELETED|DISAPPROVED/.test(String(m.eff || '')); c.db = num(m.db); c.ct = m.ct ? Date.parse(m.ct) || 0 : 0;
    }
    const prods = {}; for (const p in PO) { const q = PO[p]; const n = q.paid + q.ref; prods[p] = { ticket: q.main ? q.rev / q.main : 0, refRate: n >= 8 ? q.ref / n : 0, hrs: q.hrs, mh: q.mh } }
    return { now, today, yday, camps, prods, unmatched: un.length };
  }

  const limFor = (cfg, mem, prod) => { const b = num(prod && cfg.lim && cfg.lim[prod]) || cfg.cpaMax, a = num(mem && mem.adj && mem.adj[prod] && mem.adj[prod].lim) || 1; return rnd(b * Math.min(1.5, Math.max(.8, a)), 2) };
  const cumShare = (B, prod, h) => { const p = B.prods[prod]; if (!p || p.mh < 15) { const f = [0, 0, 0, 0, 0, 0, .01, .03, .06, .10, .15, .21, .27, .33, .39, .45, .52, .59, .67, .75, .83, .90, .96, 1]; return f[h] }
    let a = 0, t = 0; for (let i = 0; i < 24; i++) { t += p.hrs[i]; if (i <= h) a += p.hrs[i] } return t ? a / t : 0 };

  /* ---------- decidir ---------- */
  function decide(B, cfg0, mem, now) {
    const cfg = conf(cfg0); mem = memFix(mem); const out = [], notes = [], hr = hourSP(now);
    const act = Object.values(B.camps).filter(c => c.on);
    const H1 = id => mem.hist.filter(h => h.cid == id);
    const sinceMain = (c, t) => c.ord.filter(o => o.t > t && o.main).length;
    for (const c of Object.values(B.camps)) {
      if (cfg.locked[c.cid]) continue;
      const T = c.T, Y = c.Y, L = limFor(cfg, mem, c.prod), nm = c.name || ('Campanha ' + c.cid), p = c.prod;
      const ageMin = c.ct ? (now - c.ct) / 60000 : 1e9;
      const base = { cid: c.cid, name: nm, prod: p, nums: { spend: rnd(T.spend), sales: T.main, cpa: rnd(T.cpa), cpc: rnd(T.cpc), ic: T.ic, profit: rnd(T.profit), ySpend: rnd(Y.spend), yProfit: rnd(Y.profit), lim: L } };
      if (c.on) {
        if (ageMin < 20) continue;
        const hasY = Y.spend >= 1;
        const trackGap = T.fbp >= 2 && T.sales == 0;
        /* 1. gastou o ticket do funil sem vender */
        if (T.spend >= L && T.sales == 0 && T.fbp == 0) {
          const lowCpc = T.clicks > 0 && T.cpc <= cfg.cpcLow;
          if (hasY) {
            if (Y.profit >= 0 && (Y.sales > 0)) { notes.push({ cid: c.cid, k: 'hold', t: nm + ': gastou ' + brl(T.spend) + ' sem vender, mas ontem foi bom. Segui esperando.' }); continue }
            out.push(Object.assign({ type: 'pause', why: 'Gastou ' + brl(T.spend) + ' sem vender e ontem também foi ruim.' }, base)); continue;
          }
          if (T.ic >= cfg.icMany && lowCpc) { notes.push({ cid: c.cid, k: 'hold', t: nm + ': criativo novo com ' + T.ic + ' checkouts e CPC baixo. Deixei mais um dia.' }); continue }
          out.push(Object.assign({ type: 'pause', why: 'Criativo novo gastou ' + brl(T.spend) + ' sem vender.' }, base)); continue;
        }
        /* 2. clique absurdamente caro */
        if (T.clicks >= 3 && T.cpc >= cfg.cpcMax && T.sales == 0 && T.fbp == 0) { out.push(Object.assign({ type: 'pause', why: 'CPC de ' + brl(T.cpc) + ' está muito fora do normal.' }, base)); continue }
        /* 3. vende, mas esta no prejuizo dois dias */
        if (c.db > 0 && T.main > 0 && Y.main > 0 && T.spend >= 2 * L && Y.spend >= 2 * L && T.profit < 0 && Y.profit < 0 && T.cpa > 1.5 * cfg.cpaMax && Y.cpa > 1.5 * cfg.cpaMax) {
          const l = mem.downAt[c.cid] || 0; const to = Math.max(cfg.minBud, Math.round(c.db * .7));
          if (now - l > 24 * H && to < c.db) out.push(Object.assign({ type: 'down', from: c.db, to, why: 'Vende, mas deu prejuízo ontem e hoje (CPA ' + brl(T.cpa) + ').' }, base)); continue;
        }
        /* 4. escalar pelo custo */
        const pr = B.prods[p] || { refRate: 0 }, ls = mem.lastScale[c.cid];
        const gateHour = cumShare(B, p, hr) >= .10 || T.main >= 3;
        const okCost = T.main >= 2 && T.cpa > 0 && T.cpa <= cfg.cpaMax && T.profit > 0 && T.spend >= Math.min(L, 8);
        if (okCost && c.db > 0 && !trackGap) {
          if (!gateHour) { notes.push({ cid: c.cid, k: 'skip', t: nm + ': ainda é cedo no dia para aumentar.' }); continue }
          if (pr.refRate > cfg.refMax) { notes.push({ cid: c.cid, k: 'skip', t: nm + ': muitos reembolsos (' + Math.round(pr.refRate * 100) + '%), não aumentei.' }); continue }
          if (ls && (now - ls.at < cfg.gapH * H || sinceMain(c, ls.at) < cfg.minNew)) { notes.push({ cid: c.cid, k: 'skip', t: nm + ': espero mais ' + cfg.minNew + ' vendas novas desde o último aumento.' }); continue }
          const strong = T.cpc > 0 && T.cpc <= cfg.cpcLow && T.ic >= cfg.icMany * 2 && T.cpa <= .6 * cfg.cpaMax && T.main >= 4;
          const f = c.db <= cfg.small ? 2 : strong ? 2 : 1.4, to = Math.round(c.db * f);
          if (to > c.db) out.push(Object.assign({ type: 'scale', from: c.db, to, why: 'Vendeu ' + T.main + 'x com CPA de ' + brl(T.cpa) + '.' }, base));
        }
        /* 5. duplicar vencedora */
        if (okCost && Y.profit > 0 && Y.main >= 3 && T.main >= 5 && c.db >= 120 && !trackGap) {
          const l = mem.dupAt[c.cid] || 0; const wk = mem.hist.filter(h => h.type == 'dup' && now - h.at < 7 * 864e5).length;
          if (now - l > 3 * 864e5 && wk < 2) out.push(Object.assign({ type: 'dup', from: c.db, to: c.db, why: 'Lucrou ontem e hoje com ' + T.main + ' vendas. Duplico para vender mais.' }, base));
        }
      } else if (c.meta && c.meta.st == 'PAUSED') {
        /* 6. reativar pausada pelo Apex que tinha lucro */
        const pb = mem.pausedBy[c.cid];
        if (pb && now - pb.at > 24 * H && now - pb.at < 5 * 864e5 && pb.p7 > 0 && now - (mem.reac[c.cid] || 0) > 7 * 864e5 && hr >= 7 && hr <= 20)
          out.push(Object.assign({ type: 'react', why: 'Estava pausada por um dia ruim, mas no geral dava lucro (' + brl(pb.p7) + '). Tentando de novo.', from: c.db, to: c.db }, base));
      }
    }
    /* alertas */
    const al = [], k = x => x + ':' + B.today;
    const fresh = key => !mem.alerts[k(key)];
    const tSp = act.reduce((q, c) => q + c.T.spend, 0), prev = [1, 2, 3].map(i => Object.values(B.camps).reduce((q, c) => q + (c.d[addDay(B.today, -i)] ? c.d[addDay(B.today, -i)].spend : 0), 0)).filter(x => x > 0);
    if (prev.length >= 2) { const avg = prev.reduce((a, b) => a + b, 0) / prev.length; const fr = Math.max(.25, (hr + 1) / 24); if (tSp > avg * fr * 1.6 + 30 && fresh('spike')) al.push({ key: 'spike', t: 'O gasto de hoje já está em ' + brl(tSp) + ', bem acima do normal (média ' + brl(avg) + ' por dia).' }) }
    const cps = act.filter(c => c.T.clicks >= 5).map(c => c.T.cpc).sort((a, b) => a - b);
    if (cps.length >= 3) { const med = cps[Math.floor(cps.length / 2)]; for (const c of act) if (!cfg.locked[c.cid] && c.T.clicks >= 5 && c.T.cpc >= Math.max(3, med * 3) && fresh('cpc' + c.cid) && !out.find(a => a.cid == c.cid)) al.push({ key: 'cpc' + c.cid, t: (c.name || c.cid) + ': CPC de ' + brl(c.T.cpc) + ' (o normal é ' + brl(med) + ').' }) }
    const mains = act.reduce((q, c) => q + c.T.main, 0), ym = [1, 2, 3].map(i => Object.values(B.camps).reduce((q, c) => q + (c.d[addDay(B.today, -i)] ? c.d[addDay(B.today, -i)].main : 0), 0)), avgM = ym.reduce((a, b) => a + b, 0) / 3;
    const exp = avgM * cumShare(B, '', hr);
    if (exp >= 4 && mains <= exp * .4 && fresh('drop')) al.push({ key: 'drop', t: 'As vendas caíram: ' + mains + ' até agora, o normal seria perto de ' + Math.round(exp) + '.' });
    const nAct = act.length, np = out.filter(a => a.type == 'pause').length;
    let blocked = null;
    if (nAct >= 4 && np >= 3 && np / nAct > .4) { blocked = 'Ia pausar ' + np + ' de ' + nAct + ' campanhas de uma vez. Parece problema nos dados, então não pausei nenhuma.'; }
    return { actions: blocked ? out.filter(a => a.type != 'pause') : out, alerts: al, notes, blocked };
  }

  /* ---------- aprovacao e revisor ---------- */
  function needsAsk(a, cfg) { cfg = conf(cfg); if (a.type == 'scale' || a.type == 'dup' || a.type == 'react') return num(a.to) > cfg.ask; return false }

  /* O revisor nao repete a regra: confere por outro caminho se a decisao ainda faz sentido com dados novos */
  function review(a, B2, cfg0, mem, now) {
    const cfg = conf(cfg0), pb = [], c = B2.camps[a.cid];
    if (!cfg.on) pb.push('O Apex foi desligado.');
    if (!c) { pb.push('Não achei a campanha nos dados novos.'); return { ok: false, problems: pb } }
    if (cfg.locked[a.cid]) pb.push('A campanha está com 🔒 Não mexer.');
    const isOn = c.on, T = c.T;
    if (a.type == 'pause' || a.type == 'down' || a.type == 'scale' || a.type == 'dup') if (!isOn) pb.push('A campanha já não está ativa.');
    if (a.type == 'react' && isOn) pb.push('A campanha já foi reativada.');
    const near = (x, y, tol) => Math.abs(num(x) - num(y)) <= Math.max(tol, Math.abs(num(y)) * .15);
    if (a.type == 'pause') {
      if (T.sales > 0 || T.fbp > 0) pb.push('Entrou venda nesse meio tempo.');
      if (a.nums && !near(T.spend, a.nums.spend, 3) && T.spend < a.nums.spend) pb.push('O gasto agora (' + brl(T.spend) + ') não bate com o que eu li antes (' + brl(a.nums.spend) + ').');
    }
    if (a.type == 'scale' || a.type == 'dup') {
      if (!near(c.db, a.from, 1)) pb.push('O orçamento atual (' + brl(c.db) + ') mudou desde que decidi (' + brl(a.from) + ').');
      if (a.type == 'scale' && num(a.to) > num(a.from) * 2 + 1) pb.push('O aumento passa de 2x.');
      if (T.main < 2) pb.push('Faltam vendas para provar (' + T.main + ').');
      if (T.profit <= 0) pb.push('Hoje não está dando lucro.');
      if (a.nums && T.main < a.nums.sales) pb.push('Hoje a campanha tem menos vendas do que eu li antes.');
      if (T.cpa > cfg.cpaMax * 1.05) pb.push('O CPA subiu para ' + brl(T.cpa) + '.');
    }
    if (a.type == 'down') if (!near(c.db, a.from, 1)) pb.push('O orçamento atual mudou.');
    if (num(a.to) > cfg.ask && !a.approved && (a.type == 'scale' || a.type == 'dup' || a.type == 'react')) pb.push('Passa do limite de ' + brl(cfg.ask) + ' e você ainda não autorizou.');
    return { ok: !pb.length, problems: pb };
  }

  /* ---------- historico, aprendizado ---------- */
  function logAct(mem, a, st, extra) {
    const h = Object.assign({ id: uid(), at: clock(), type: a.type, cid: a.cid, name: a.name, why: a.why, nums: a.nums, from: a.from, to: a.to, prod: a.prod, status: st, out: null }, extra || {});
    mem.hist.unshift(h); if (mem.hist.length > 400) mem.hist.length = 400; return h;
  }
  function undoOf(h) { if (!h || h.status != 'ok') return null; if (h.type == 'pause') return { status: 'ACTIVE' }; if (h.type == 'react') return { status: 'PAUSED' }; if (h.type == 'scale' || h.type == 'down') return { daily: h.from }; if (h.type == 'dup' && h.newId) return { status: 'PAUSED', id: h.newId }; if (h.type == 'panic') return { many: h.list || [] }; return null }

  function evaluate(mem, B, cfg0, now) {
    const cfg = conf(cfg0);
    for (const h of mem.hist) {
      if (h.out || h.status != 'ok') continue; const age = now - h.at; if (age < 20 * H) continue;
      const c = B.camps[h.cid]; if (!c) { if (age > 3 * 864e5) h.out = { r: 'meh', t: 'sem dados' }; continue }
      if (h.type == 'pause') {
        const late = c.ord.filter(o => o.t > h.at); const rev = late.reduce((q, o) => q + o.amt, 0), spent = (c.T.spend + c.Y.spend);
        if (late.length && rev > 0 && (c.T.profit + c.Y.profit) > 0) h.out = { r: 'bad', t: 'Depois da pausa ainda entraram ' + late.length + ' venda(s): pausei cedo.' };
        else h.out = { r: 'good', t: 'Sem vendas depois da pausa. Evitou mais gasto.' };
      } else if (h.type == 'scale') {
        const m = c.ord.filter(o => o.t > h.at && o.main).length, sp = c.T.spend + c.Y.spend;
        if (m >= cfg.minNew && c.T.cpa > 0 && c.T.cpa <= cfg.cpaMax * 1.15) h.out = { r: 'good', t: 'Continuou vendendo (' + m + ' vendas) com custo bom.' };
        else if (m == 0 && c.T.spend >= limFor(cfg, mem, h.prod)) h.out = { r: 'bad', t: 'Depois do aumento gastou sem vender.' };
        else if (age > 36 * H) h.out = { r: 'meh', t: 'Resultado neutro.' };
      } else if (h.type == 'down' || h.type == 'react' || h.type == 'dup') { if (age > 30 * H) h.out = { r: (c.Y.profit > 0 ? 'good' : 'meh'), t: c.Y.profit > 0 ? 'Ficou no lucro.' : 'Sem melhora clara.' } }
    }
    /* limite por produto: se pausou cedo demais varias vezes, aumento um pouco */
    const by = {}; for (const h of mem.hist) if (h.type == 'pause' && h.out && h.prod && now - h.at < 21 * 864e5) { const q = by[h.prod] || (by[h.prod] = { g: 0, b: 0 }); h.out.r == 'bad' ? q.b++ : q.g++ }
    const L = mem.les.filter(x => x.src == 'auto' && x.k != 'hrs');
    for (const p in by) { const q = by[p], n = q.g + q.b; if (n >= 3 && q.b / n >= .5) { const cur = (mem.adj[p] && mem.adj[p].lim) || 1; if (cur < 1.5 && !(mem.adj[p] && now - (mem.adj[p].at || 0) < 3 * 864e5)) { mem.adj[p] = { lim: rnd(Math.min(1.5, cur * 1.15), 2), at: now }; addLesson(mem, 'Em ' + p + ' pausei cedo demais ' + q.b + ' de ' + n + ' vezes. Subi o limite sem venda para ' + brl(limFor(cfg, mem, p)) + '.', 'auto', 'adj:' + p) } } }
    return mem;
  }
  function addLesson(mem, t, src, k) { if (k) mem.les = mem.les.filter(x => x.k != k); mem.les.unshift({ id: uid(), at: clock(), t, src: src || 'auto', k: k || '' }); if (mem.les.length > 80) mem.les.length = 80 }
  function hoursLessons(B, mem) {
    for (const p in B.prods) { const q = B.prods[p]; if (q.mh < 15) continue; let best = 0, bs = 0; for (let h = 0; h < 22; h++) { const s = q.hrs[h] + q.hrs[h + 1] + q.hrs[h + 2]; if (s > bs) { bs = s; best = h } } const share = Math.round(bs / q.mh * 100); if (share >= 30) addLesson(mem, p + ' vende mais entre ' + best + 'h e ' + (best + 3) + 'h (' + share + '% das vendas).', 'auto', 'hrs:' + p) }
  }

  /* eventos vindos do app (licao, autorizar, negar, desfazer, ligar, desligar) */
  function applyEvent(mem, ev, now) {
    if (!ev || typeof ev != 'object') return;
    if (ev.k == 'lesson') { addLesson(mem, String(ev.t || '').slice(0, 300), 'user', ''); if (ev.adj && ev.adj.prod && +ev.adj.lim > 0) mem.adj[ev.adj.prod] = { lim: Math.min(1.5, Math.max(.8, +ev.adj.lim)), at: now || Date.now() } }
    else if (ev.k == 'approve') { const p = mem.pend.find(x => x.id == ev.pid); if (p) p.ok = true }
    else if (ev.k == 'deny') { const p = mem.pend.find(x => x.id == ev.pid); if (p) p.no = true }
    else if (ev.k == 'undo') { const h = mem.hist.find(x => x.id == ev.did); if (h) { h.status = 'undone'; h.out = { r: 'meh', t: 'Desfeito por você.' } } }
    else if (ev.k == 'off') mem.off = true; else if (ev.k == 'on') mem.off = false;
    else if (ev.k == 'hist' && ev.h) { mem.hist.unshift(ev.h); if (mem.hist.length > 400) mem.hist.length = 400 }
  }

  /* ---------- um ciclo completo ---------- */
  async function cycle(io, cfg0, mem0_, now) { try { return await cycle1(io, cfg0, mem0_, now) } finally { clock = () => Date.now() } }
  async function cycle1(io, cfg0, mem0_, now) {
    const cfg = conf(cfg0), mem = memFix(mem0_); now = now || clock(); const t0 = Date.now(); clock = () => now + (Date.now() - t0);
    const res = { acted: [], asked: [], alerts: [], blocked: null, skipped: null, notes: [] };
    const say = async (t, o) => { try { if (io.notify) await io.notify(t, o) } catch (e) { } };
    let raw; try { raw = await io.raw() } catch (e) { raw = { err: { net: String(e && e.message || e) } } }
    const er = raw.err || {}; const errTxt = er.mt || er.ck || er.net || '';
    if (errTxt || !raw.ads || !raw.orders) {
      const k = 'err:' + spDay(now); res.skipped = 'dados'; mem.last = { at: now, ok: false, err: String(errTxt || 'sem dados').slice(0, 200) };
      if (!mem.alerts[k]) { mem.alerts[k] = 1; await say('⚠️ ' + cfg.name + ' não conseguiu ler seus dados (' + String(errTxt || 'sem resposta').slice(0, 160) + '). Não mexi em nada.') }
      return { mem, res };
    }
    const B = build(raw, cfg, now);
    evaluate(mem, B, cfg, now); hoursLessons(B, mem);
    /* quem pausei: guarda o lucro de 7 dias para poder reativar */
    if (!cfg.on) { mem.last = { at: now, ok: true, off: true, n: Object.values(B.camps).filter(c => c.on).length }; return { mem, res, B } }
    const dec = decide(B, cfg, mem, now); res.blocked = dec.blocked; res.notes = dec.notes;
    if (dec.blocked) { const k = 'blk:' + spDay(now); if (!mem.alerts[k]) { mem.alerts[k] = 1; await say('⚠️ ' + dec.blocked) } }
    for (const al of dec.alerts) { mem.alerts[al.key + ':' + B.today] = 1; res.alerts.push(al.t); await say('⚠️ ' + al.t) }
    let list = dec.actions.filter(a => !(mem.pend || []).some(p => p.a.cid == a.cid && p.a.type == a.type && now < p.exp));
    /* pedidos que voce autorizou */
    const approved = (mem.pend || []).filter(p => p.ok && now < p.exp); mem.pend = (mem.pend || []).filter(p => !p.ok && now < p.exp && !p.no);
    for (const p of approved) list.push(Object.assign({}, p.a, { approved: true }));
    const needs = list.filter(a => needsAsk(a, cfg) && !a.approved), go = list.filter(a => !needs.includes(a));
    for (const a of needs) { const id = uid(); mem.pend.push({ id, at: now, exp: now + 6 * H, a }); res.asked.push(a); logAct(mem, a, 'pending', { pid: id }); await say('🔔 ' + cfg.name + ' quer ' + (a.type == 'scale' ? 'aumentar "' + a.name + '" de ' + brl(a.from) + ' para ' + brl(a.to) : a.type == 'dup' ? 'duplicar "' + a.name + '"' : 'reativar "' + a.name + '"') + '. ' + a.why + ' Autoriza?', { ask: id }) }
    if (!go.length) { mem.last = { at: now, ok: true, n: Object.values(B.camps).filter(c => c.on).length, acts: 0 }; return { mem, res, B } }
    /* ler de novo logo antes de agir */
    let B2 = B; try { const r2 = await io.raw(); if (r2 && r2.ads && r2.orders && !(r2.err && (r2.err.mt || r2.err.ck))) B2 = build(r2, cfg, clock()); else throw new Error('releitura falhou') } catch (e) { await say('⚠️ ' + cfg.name + ' não conseguiu reler os dados antes de agir. Não mexi em nada.'); mem.last = { at: now, ok: false, err: 'releitura' }; return { mem, res, B } }
    let nScale = 0;
    for (const a of go) {
      if (a.type == 'scale' && ++nScale > 5) continue;
      const rv = review(a, B2, cfg, mem, clock());
      let ok2 = rv.ok, why2 = rv.problems.join(' ');
      if (ok2 && io.second && (a.type == 'scale' || a.type == 'dup') && num(a.to) >= cfg.ask * .6) { try { const s = await io.second(a, B2); if (s && s.ok === false) { ok2 = false; why2 = 'A segunda conferência não concordou: ' + String(s.reason || '').slice(0, 160) } } catch (e) { } }
      if (!ok2) { logAct(mem, a, 'denied', { why: a.why + ' (não fiz: ' + why2 + ')' }); await say('🛑 Cancelei: ' + (a.name || a.cid) + '. ' + why2); continue }
      try {
        let h, newId = '';
        if (a.type == 'pause') await io.set(a.cid, { status: 'PAUSED' });
        else if (a.type == 'react') await io.set(a.cid, { status: 'ACTIVE' });
        else if (a.type == 'scale' || a.type == 'down') await io.set(a.cid, { daily: a.to });
        else if (a.type == 'dup') { newId = await io.copy(a.cid); if (!newId || newId == 'ok') throw new Error('O Facebook não devolveu a cópia'); await io.set(newId, { status: 'ACTIVE' }) }
        let conf1 = true; if (io.check && a.type != 'dup') { try { const m = await io.check(a.cid); conf1 = a.type == 'pause' ? m.st != 'ACTIVE' : a.type == 'react' ? m.st == 'ACTIVE' : Math.abs(num(m.db) - a.to) <= 1 } catch (e) { conf1 = true } }
        h = logAct(mem, a, conf1 ? 'ok' : 'unsure', { newId, approved: !!a.approved }); res.acted.push(h);
        if (a.type == 'pause') mem.pausedBy[a.cid] = { at: clock(), p7: rnd(Object.values(B2.camps[a.cid].d).reduce((q, d) => q + d.profit, 0)) };
        if (a.type == 'react') mem.reac[a.cid] = clock();
        if (a.type == 'scale') { mem.lastScale[a.cid] = { at: clock(), db: a.to, from: a.from }; mem.watch.push({ cid: a.cid, at: clock(), from: a.from, to: a.to, name: a.name, sp0: B2.camps[a.cid].T.spend }) }
        if (a.type == 'down') mem.downAt[a.cid] = clock();
        if (a.type == 'dup') mem.dupAt[a.cid] = clock();
        await say((a.type == 'pause' ? '⏸ Pausei' : a.type == 'scale' ? '📈 Aumentei' : a.type == 'down' ? '📉 Baixei' : a.type == 'react' ? '▶️ Reativei' : '🧬 Dupliquei') + ' "' + (a.name || a.cid) + '"' + (a.type == 'scale' || a.type == 'down' ? ' de ' + brl(a.from) + ' para ' + brl(a.to) : '') + '. ' + a.why + (conf1 ? '' : ' (o Facebook ainda não mostrou a mudança)'));
      } catch (e) { logAct(mem, a, 'fail', { why: a.why + ' (falhou: ' + String(e && e.message || e).slice(0, 120) + ')' }); await say('❌ Não consegui ' + (a.type == 'pause' ? 'pausar' : 'alterar') + ' "' + (a.name || a.cid) + '": ' + String(e && e.message || e).slice(0, 140)) }
    }
    /* depois de aumentar: se piorou, volta */
    const keep = [];
    for (const w of mem.watch) {
      const c = B.camps[w.cid]; if (!c || clock() - w.at > 8 * H || !c.on) continue;
      if (clock() - w.at < 45 * 60000) { keep.push(w); continue }
      const m = c.ord.filter(o => o.t > w.at && o.main).length, sp = c.T.spend, L = limFor(cfg, mem, c.prod);
      if (m == 0 && sp - (w.sp0 || 0) >= L * 1.5 && !cfg.locked[w.cid]) {
        try { await io.set(w.cid, { daily: w.from }); logAct(mem, { type: 'down', cid: w.cid, name: w.name, from: w.to, to: w.from, why: 'Depois de subir o orçamento não entrou venda. Voltei para ' + brl(w.from) + '.', nums: {}, prod: c.prod }, 'ok', { revert: 1 }); await say('↩️ Voltei "' + (w.name || w.cid) + '" para ' + brl(w.from) + ': depois do aumento não vendeu.') } catch (e) { keep.push(w) }
      } else keep.push(w);
    }
    mem.watch = keep;
    mem.last = { at: now, ok: true, n: Object.values(B.camps).filter(c => c.on).length, acts: res.acted.length };
    return { mem, res, B };
  }

  return { applyEvent, DEF, conf, mem0, memFix, build, decide, review, needsAsk, cycle, evaluate, addLesson, logAct, undoOf, limFor, cumShare, hoursLessons, brl, spDay, addDay, hourSP, uid, isMain, rnd };
});
