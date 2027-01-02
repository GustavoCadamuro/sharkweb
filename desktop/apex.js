/* Apex: gestor de trafego do Shark Lab. Motor unico (celular, computador e nuvem).
   Nao conhece tela nem rede: recebe dados, decide, confere e manda executar por io.
   v63.147: a meia-noite tudo volta ao orcamento inicial (mem.base), mesmo o que o dono mudou de dia.
   v63.151: o inicial e FIXO (cfg.init, R$ 15 para todas). O que ele muda das 23h as 6h vale so ate a proxima meia-noite (base.kv/kd) e nunca vira o inicial.
   v63.88: escada de aumento, teto, mudanca manual, diminuir, SEM UTM e modo "so observar".
   v63.161 (pedido dele 02/01): campanha que ELE cria com mais de R$ 30 (ownMin) tem o inicial dela (o valor que ele pos, mem.own) e sobe 30% do orcamento atual a cada venda (ownUp).
            Quem comecou com ate R$ 30, ou ja existia antes de 01/01/2027, fica na regra de sempre em tudo. Teste lado a lado com o motor anterior: tests/apx-own.js.
   v63.159 (pedido dele 28/12): (1) NUNCA escreve um orcamento sem conferir, na hora, que o valor no Facebook ainda e o que ele leu (ele baixou de 620 para 400 e, no mesmo minuto, o Apex gravou 715 em cima);
   (2) diminuir pelo que aconteceu nas ultimas ~2 horas: sem venda e com prejuizo corta mais, com venda e prejuizo corta menos, sem muito prejuizo nao mexe. */
(function (root, factory) { if (typeof module == 'object' && module.exports) module.exports = factory(); else root.APX = factory(); })(typeof self != 'undefined' ? self : this, function () {
  const TZ = 'America/Sao_Paulo', H = 3600e3;
  const DEF = {
    on: false, observe: true, mode: 'local', name: 'Apex',
    cpaMax: 15, lim: {}, cpcMax: 10, cpcLow: 1.5, icMany: 3,
    ask: 200,                       /* teto do Apex: acima disso so com a sua autorizacao */
    cpcGreat: 1, cpcVery: 1.5, cpcOk: 2, icRate: .5,
    init: 15,                       /* orcamento inicial de todas as campanhas: para onde voltam a meia-noite */
    ownMin: 30, ownUp: .3,          /* v63.161: campanha que ELE cria com mais de ownMin tem o inicial dela (o valor que ele pos) e sobe ownUp do orcamento atual a cada venda */
    small: 60, mid: 120, high: 100, minBud: 10, refMax: 0.2,
    winH: 3, winMin: 45, cut: .2, askH: 2, graceH: 3,
    dnH: 2, dnMax: 4, dnMin: 30, dnRate: .3, dnCut: .15, dnCut2: .3,   /* diminuir: janela de 2 h (ate 4 h se gastou pouco), minimo gasto na janela, prejuizo minimo (30% do gasto), corte leve e corte maior */
    reset: { h: 23, m: 30 }, night: { h: 21, m: 30 },   /* reset: daqui ate a meia-noite nada aumenta (a volta ao inicial e as 00:00) */
    fin: { fees: 1, tax: 0, cost: 0 },
    locked: {}, morning: 8, review: 1
  };
  const brl = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const spDay = t => t ? new Date(t).toLocaleDateString('sv-SE', { timeZone: TZ }) : '';
  const hourSP = t => +new Date(t).toLocaleString('en-GB', { timeZone: TZ, hour: '2-digit', hour12: false }) % 24;
  const minSP = t => { const p = new Date(t).toLocaleString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }).split(':'); return (+p[0] % 24) * 60 + (+p[1] || 0) };
  const addDay = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
  const dayStart = d => Date.parse(d + 'T00:00:00-03:00');
  const num = v => { v = +v; return isFinite(v) ? v : 0 };
  const rnd = (v, n) => { const p = Math.pow(10, n || 2); return Math.round(v * p) / p };
  const r5 = v => Math.round(v / 5) * 5;
  let clock = () => Date.now();
  /* v63.154: Apex aprendendo. Modulo separado (apexlearn.js) que so aprende e explica; nunca decide. Se faltar ou falhar, tudo segue igual. */
  let LRN; const lrnMod = () => { if (LRN !== undefined) return LRN; try { LRN = (typeof APXL != 'undefined' && APXL) || (typeof require == 'function' ? require('./apexlearn.js') : null) } catch (e) { LRN = null } return LRN };
  const uid = () => clock().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ---------- configuracao ---------- */
  function conf(c) {
    c = c && typeof c == 'object' ? c : {};
    const o = Object.assign({}, DEF, c);
    o.fin = Object.assign({}, DEF.fin, c.fin || {});
    o.lim = c.lim && typeof c.lim == 'object' ? c.lim : {};
    o.locked = c.locked && typeof c.locked == 'object' ? c.locked : {};
    o.reset = DEF.reset; o.night = DEF.night; for (const k of ['dnH', 'dnMax', 'dnMin', 'dnRate', 'dnCut', 'dnCut2', 'ownMin', 'ownUp']) o[k] = DEF[k];
    o.observe = c.observe === false ? false : true;   /* sem dizer nada, so observa */
    const pos = (k, d) => { o[k] = num(o[k]) > 0 ? num(o[k]) : d };
    pos('init', DEF.init); pos('cpaMax', DEF.cpaMax); pos('cpcMax', DEF.cpcMax); pos('cpcGreat', DEF.cpcGreat); pos('cpcVery', DEF.cpcVery); if (o.cpcVery < o.cpcGreat) o.cpcVery = o.cpcGreat; pos('cpcOk', DEF.cpcOk); pos('small', DEF.small); pos('mid', DEF.mid); pos('high', DEF.high); pos('winMin', DEF.winMin); pos('icRate', DEF.icRate);
    o.ask = num(o.ask) >= 0 ? num(o.ask) : DEF.ask;
    if (o.mid < o.small) o.mid = o.small;
    return o;
  }
  function mem0() { return { v: 2, hist: [], les: [], pend: [], watch: [], lastScale: {}, adj: {}, hrs: {}, alerts: {}, seen: [], pausedBy: {}, reac: {}, dupAt: {}, downAt: {}, sim: {}, lastSet: {}, orig: {}, base: {}, him: {}, man: {}, askAt: {}, snap: {}, map: {}, utm: {}, own: {}, last: null } }
  function memFix(m) {
    m = m && typeof m == 'object' ? m : {};
    const b = mem0(); for (const k in b) if (m[k] === undefined || (Array.isArray(b[k]) != Array.isArray(m[k])) || (b[k] && typeof b[k] == 'object' && !Array.isArray(b[k]) && (!m[k] || typeof m[k] != 'object' || Array.isArray(m[k])))) m[k] = b[k];
    return m;
  }

  /* ---------- UTM do anuncio: tem os 4 parametros e o id da campanha? ---------- */
  function utChk(t) {
    const s = String(t || '').trim(); if (!s) return 'no';
    const q = {}; s.split('&').forEach(p => { const i = p.indexOf('='); if (i > 0) q[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1) });
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) if (!q[k]) return 'bad';
    if (!/\{\{\s*campaign\.(id|name)\s*\}\}|\d{10,}/.test(q.utm_campaign)) return 'bad';
    return 'ok';
  }
  function utmFrom(m, now) {
    const by = {}, out = {};
    for (const id in m || {}) { const a = m[id]; if (!a || !a.c) continue; (by[a.c] || (by[a.c] = [])).push(a) }
    for (const cid in by) { let no = 0, bad = 0; for (const a of by[cid]) { const v = utChk(a.u); if (v == 'no') no++; else if (v == 'bad') bad++ } out[cid] = { st: no + bad ? (no == by[cid].length ? 'no' : 'bad') : 'ok', n: by[cid].length, no, bad, at: now } }
    return out;
  }
  const noUtm = (mem, cid) => { const u = mem && mem.utm && mem.utm[cid]; return !!(u && u.st && u.st != 'ok') };

  /* ---------- montar os numeros de cada campanha ---------- */
  const isMain = o => { const f = String(o.offer || '').toLowerCase(); return !(/bump|upsell|downsell/.test(f) || (o.parent && String(o.parent).length > 3)) };
  const blank = () => ({ spend: 0, clicks: 0, imps: 0, ic: 0, lpv: 0, fbp: 0, fbpRaw: 0, sales: 0, main: 0, rev: 0, fees: 0, est: 0 });
  function profitOf(d, fin) { return d.rev - d.rev * num(fin.tax) / 100 - d.sales * num(fin.cost) - d.spend }

  /* venda cujo UTM aponta para campanha que NAO gastou naquele dia (copia de anuncio antigo) vai para a campanha que o Meta marcou compra sem venda ligada */
  function fixOrders(orders, ads) {
    const sp = {}, pu = {}, days = {}, nm = {}; for (const r of ads || []) { const k = r.cid + '|' + r.date; sp[k] = (sp[k] || 0) + num(r.spend); pu[k] = (pu[k] || 0) + num(r.pur); days[r.date] = 1; if (num(r.spend) > 0 && r.name) nm[String(r.name).toLowerCase() + '|' + r.date] = 1 }
    const good = (o, d) => { const u = String(o.camp || ''); for (const i of u.match(/\d{10,}/g) || []) if (sp[i + '|' + d] > 0) return i; const l = u.toLowerCase().trim(), q = l.split('|')[0].trim(); return nm[l + '|' + d] || nm[q + '|' + d] ? 'nome' : null };
    const at = {}, bad = []; let n = 0;
    for (const o of orders || []) { if (o.st != 'paid' || !isMain(o)) continue; const d = spDay(Date.parse(o.paid || o.created) || 0); if (!days[d]) continue; const g = good(o, d); if (!g) bad.push({ o, d }); else if (g != 'nome') { const k = g + '|' + d; at[k] = (at[k] || 0) + 1 } }
    for (const b of bad) { let best = null, bd = 0; for (const k in pu) { const [c, d] = k.split('|'); if (d != b.d) continue; const df = pu[k] - (at[k] || 0); if (df > bd) { bd = df; best = k } } if (best) { b.o.campFix = b.o.camp || ' '; b.o.camp = best.split('|')[0]; at[best] = (at[best] || 0) + 1; n++ } }
    return n;
  }

  function build(snap, cfg, now) {
    cfg = conf(cfg); try { fixOrders(snap.orders, snap.ads) } catch (e) { } const fin = cfg.fin, today = spDay(now), yday = addDay(today, -1);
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
    /* venda sem UTM nao e mais "adivinhada" para nenhuma campanha: fica de fora (campanha sem UTM o Apex nao mexe) */
    for (const c of Object.values(camps)) {
      if (!c.prod && c.pp) { let b = '', n = 0; for (const p in c.pp) if (c.pp[p] > n) { n = c.pp[p]; b = p } c.prod = b }
      if (!c.prod && cfg.cprod && cfg.cprod[c.cid]) c.prod = cfg.cprod[c.cid];
      for (const k in c.d) { const d = c.d[k]; /* compra do Facebook nunca passa das finalizacoes de compra: o que passa e upsell/order bump (pixel marca de novo) e NAO e venda nova da campanha */ d.fbpRaw = d.fbp; if (d.ic >= 1) d.fbp = Math.min(d.fbp, Math.max(d.ic, d.main)); d.profit = profitOf(d, fin); d.cpc = d.clicks ? d.spend / d.clicks : 0; d.cpa = d.main ? d.spend / d.main : 0 }
      c.T = c.d[today] || blank(); c.Y = c.d[yday] || blank();
      for (const x of [c.T, c.Y]) { if (x.profit === undefined) { x.profit = profitOf(x, fin); x.cpc = x.clicks ? x.spend / x.clicks : 0; x.cpa = x.main ? x.spend / x.main : 0 } }
      const m = c.meta || {}; c.on = m.st == 'ACTIVE' && !/PAUSED|ARCHIVED|DELETED|DISAPPROVED/.test(String(m.eff || '')); c.db = num(m.db); c.realDb = c.db; c.ct = m.ct ? Date.parse(m.ct) || 0 : 0;
    }
    const prods = {}; for (const p in PO) { const q = PO[p]; const n = q.paid + q.ref; prods[p] = { ticket: q.main ? q.rev / q.main : 0, refRate: n >= 8 ? q.ref / n : 0, hrs: q.hrs, mh: q.mh } }
    return { now, today, yday, camps, prods, unmatched: un.length, gap: un.filter(x => isMain(x.o) && (x.day == today || x.day == yday)).length };
  }

  const limFor = (cfg, mem, prod) => { const b = num(prod && cfg.lim && cfg.lim[prod]) || cfg.cpaMax, a = num(mem && mem.adj && mem.adj[prod] && mem.adj[prod].lim) || 1; return rnd(b * Math.min(1.5, Math.max(.8, a)), 2) };
  const cumShare = (B, prod, h) => { const p = B.prods[prod]; if (!p || p.mh < 15) { const f = [0, 0, 0, 0, 0, 0, .01, .03, .06, .10, .15, .21, .27, .33, .39, .45, .52, .59, .67, .75, .83, .90, .96, 1]; return f[h] }
    let a = 0, t = 0; for (let i = 0; i < 24; i++) { t += p.hrs[i]; if (i <= h) a += p.hrs[i] } return t ? a / t : 0 };
  /* os proximos 3 horarios costumam vender nessa oferta? */
  function nextHours(B, prod, h) { const p = B.prods[prod]; if (!p || p.mh < 15) return { ok: true, known: false, share: 0 }; let s = 0; for (let i = 1; i <= 3; i++) s += p.hrs[(h + i) % 24]; const share = s / p.mh; return { ok: share >= .10, known: true, share } }

  /* ---------- depois das 23h30 nada aumenta; a meia-noite tudo volta ao inicial ---------- */
  const resetMin = cfg => cfg.reset.h * 60 + cfg.reset.m;
  const lateNow = (cfg, now) => minSP(now) >= resetMin(cfg);
  const lastResetAt = (cfg, now) => { const t = spDay(now); return lateNow(cfg, now) ? dayStart(t) + resetMin(cfg) * 60000 : dayStart(addDay(t, -1)) + resetMin(cfg) * 60000 };

  /* ---------- orcamento inicial de cada campanha ----------
     mem.base[id] = { v: inicial, cur: ultimo valor visto, at: quando vi, day: ultimo dia em que a volta ja foi feita, was/rst: valor antes da ultima volta }
     O inicial (v) e sempre cfg.init. O dono muda de dia: volta a meia-noite. Muda das 23h as 6h: fica como ele deixou (kv) ate o fim do dia kd; na meia-noite seguinte volta ao inicial. */
  const keepNight = (b, v, t) => { b.kv = v; b.kd = minSP(t) >= 23 * 60 ? addDay(spDay(t), 1) : spDay(t); b.v = v };
  const target = (b, today, ini) => b.kv > 0 && b.kd >= today ? b.kv : ini;
  const inNight = t => { const m = minSP(t); return m >= 23 * 60 || m < 6 * 60 };
  /* ---------- v63.161: campanha que ELE criou com mais de R$ 30 (ownMin) ----------
     mem.own[id] = { top, v, at }
       top: orcamento com que ele criou a campanha (0 = regra de sempre, para sempre: comecou com ate R$ 30, ja existia antes de OWN_FROM ou foi copia feita pelo Shark Lab)
       v:   inicial dela agora. Comeca igual ao top. Ele baixa na mao: o v baixa junto (ate R$ 30 vira 0 = regra de sempre enquanto ficar assim).
            Ele sobe de novo: o v volta ate o top; acima do top vale so ate a meia-noite. O Apex NUNCA muda o v e NUNCA aumenta o orcamento para chegar nele.
     Sem "top" = ainda conferindo no Facebook com quanto ela foi criada: { p: primeira vez, n: tentativas, s: orcamento visto }.
     Quem decide e o historico da conta (io.born): orcamento do evento "campanha criada" ou, sem ele, o valor antes da primeira mudanca. */
  const OWN_FROM = Date.parse('2027-01-01T00:00:00-03:00');
  const ownOf = (mem, id) => { const o = mem && mem.own && mem.own[id]; return o && num(o.top) > DEF.ownMin && num(o.v) > DEF.ownMin ? num(o.v) : 0 };
  const ownWait = (mem, id) => { const o = mem && mem.own && mem.own[id]; return !!(o && o.top === undefined && num(o.s) > DEF.ownMin) };   /* so espera quem apareceu com mais de R$ 30; quem apareceu com ate R$ 30 segue a regra de sempre enquanto confiro */
  const iniOf = (mem, cfg, id) => ownOf(mem, id) || cfg.init;
  /* ele pos o orcamento x na mao numa campanha com inicial dele: o inicial acompanha (nunca passa do valor com que ele criou). Devolve true se mudou. */
  function ownHand(mem, id, x) { const o = mem && mem.own && mem.own[id]; if (!o || !(num(o.top) > DEF.ownMin) || !(num(x) > 0)) return false; const w = Math.min(num(x), num(o.top)), nv = w > DEF.ownMin ? w : 0; if (Math.abs(nv - num(o.v)) < .005) return false; o.v = nv; return true }
  /* historico do Facebook desde a criacao -> inicial de agora. Mudanca de fora do Shark Lab e dele. Mudanca que saiu do token do Shark Lab e do Apex quando AUMENTA
     (aumento por venda) ou quando baixa do jeito do Apex (volta da meia-noite, corte de orcamento alto, volta depois de aumento sem venda); senao foi ele pelo app. */
  function ownReplay(top, ev, cfg, him) {
    let v = top, up = null;
    for (const x of ev || []) {
      const to = num(x.to), from = num(x.from); if (!(to > 0)) continue;
      let his = !x.own || !!(him && Math.abs(num(him.v) - to) <= .5 && Math.abs(num(him.at) - num(x.t)) <= 10 * 60000);
      if (!his && from > 0 && to < from) {
        const rst = minSP(x.t) < 60 && (Math.abs(to - cfg.init) <= .5 || Math.abs(to - v) <= .5);
        const cut = from > cfg.high && [cfg.dnCut, cfg.dnCut2, cfg.cut].some(q => Math.abs(to - r5(from * (1 - q))) <= 1);
        const back = !!up && Math.abs(to - up.from) <= 1 && Math.abs(from - up.to) <= 1;
        his = !(rst || cut || back);
      }
      if (x.own && from > 0 && to > from) up = { from, to };
      if (his) v = Math.min(to, top);
    }
    return v > DEF.ownMin ? v : 0;
  }
  /* decide, uma vez por campanha, se ela tem inicial dele. So le o Facebook; nunca mexe em campanha. */
  async function ownScan(io, B, cfg, mem, now, say) {
    let calls = 0;
    for (const id in mem.own) if (!B.camps[id] && now - num(mem.own[id].at || mem.own[id].p) > 60 * 864e5) delete mem.own[id];
    for (const c of Object.values(B.camps)) {
      if (!c.meta) continue; const id = c.cid; let o = mem.own[id];
      if (o && o.top !== undefined) continue;
      if (!(c.ct >= OWN_FROM)) { mem.own[id] = { top: 0, v: 0, at: now }; continue }   /* ja existia antes da regra nova (ou sem data): regra de sempre, para sempre */
      if (mem.hist.some(h => h.type == 'dup' && h.newId && String(h.newId) == id)) { mem.own[id] = { top: 0, v: 0, at: now, by: 'apex' }; continue }   /* copia que o proprio Apex fez */
      if (!(c.realDb > 0)) continue;                                                     /* sem orcamento diario na campanha: o Apex nao mexe nela */
      if (!o) o = mem.own[id] = { p: now, n: 0, s: c.realDb };
      let top = -1, v = 0;
      if (io.born) {
        if (calls >= 8) continue;                                                        /* muitas novas de uma vez: as outras ficam para a proxima checagem */
        calls++; let r = null; try { r = await io.born(id, c.ct - 10 * 60000) } catch (e) { r = null }
        if (r && r.ok !== false && r.full !== false && Array.isArray(r.ev)) {
          const ev = r.ev.filter(x => x && num(x.t) > 0 && num(x.to) > 0 && (x.id === undefined || String(x.id) == id)).sort((a, b) => a.t - b.t);
          let v0 = num(r.v0); if (!(v0 > 0) && ev.length && num(ev[0].from) > 0) v0 = num(ev[0].from); if (!(v0 > 0) && !ev.length) v0 = c.realDb;
          if (v0 > 0) { top = !r.app && v0 > cfg.ownMin ? v0 : 0; v = top ? ownReplay(top, ev, cfg, mem.him[id]) : 0 }
        }
      }
      if (top < 0) {
        /* o Facebook nao mostrou o historico: tenta mais duas checagens; depois decide pelo que o proprio Apex viu (so vale se ela era nova e ninguem subiu) */
        o.n = num(o.n) + 1; if (io.born && o.n < (num(o.s) > cfg.ownMin ? 3 : 12)) continue;   /* quem apareceu com ate R$ 30 nao fica parada enquanto espero, entao posso insistir mais tempo no historico */
        const raised = !!mem.orig[id] || mem.hist.some(h => String(h.cid) == id && ((h.type == 'scale' && (h.status == 'ok' || h.status == 'unsure')) || (h.type == 'manual' && num(h.from) > 0 && num(h.from) <= cfg.ownMin && num(h.to) > cfg.ownMin)));
        top = !raised && num(o.s) > cfg.ownMin && num(o.p) - c.ct <= 24 * H ? num(o.s) : 0; v = top;
      }
      mem.own[id] = { top, v, at: now };
      if (top) {
        const nm = c.name || id, b0 = v => brl(v).replace(',00', '');
        const tx = 'você criou com ' + b0(top) + (v ? (v < top - .5 ? ' e depois baixou para ' + b0(v) + '. O inicial dela é ' + b0(v) : '. Esse é o orçamento inicial só dela') + ': à meia-noite ela volta para ' + b0(v) + ' e cada venda nova sobe 30% do orçamento atual.' : ' e depois baixou para até ' + b0(cfg.ownMin) + ': ela segue a regra de sempre. Se você colocar mais de ' + b0(cfg.ownMin) + ' de novo, volta para a regra do inicial seu.') + (v && c.realDb < v - .5 ? ' Agora ela está em ' + b0(c.realDb) + ': eu nunca aumento sozinho para chegar no inicial. Se quiser, coloque ' + b0(v) + ' de novo no Facebook.' : '');
        logAct(mem, { type: 'manual', cid: id, name: nm, why: 'Campanha com orçamento inicial seu: ' + tx, nums: {} }, 'ok', { own: 1 });
        if (say) await say('🔵 "' + nm + '": ' + tx);
      }
    }
  }
  /* todos os tamanhos de aumento que o Apex da a partir de um valor (tem que acompanhar o stepUp) */
  function steps(db, cfg, own) { if (own) { const t = Math.round(db * (1 + cfg.ownUp)); return [db < cfg.ask ? Math.min(t, cfg.ask) : t] } const o = []; if (db < cfg.small) o.push(db * 2); else if (db < cfg.high) o.push(Math.min(db * 2, cfg.mid), Math.round(db * 1.5), r5(db * 1.3)); else for (const f of [1.2, 1.15, 1.08]) { const t = r5(db * f); o.push(t <= db ? db + 5 : t) } return db < cfg.ask ? o.map(t => Math.min(t, cfg.ask)) : o }
  function ownStep(a, b, cfg, n, own) { let l = [a]; for (let i = 0; i < Math.min(n, 6) && l.length; i++) { l = [...new Set([].concat(...l.map(x => steps(x, cfg, own))))].filter(x => x <= b + 1); if (l.some(x => Math.abs(x - b) <= 1)) return true } return false }
  /* ---------- prejuizo das ultimas horas (fotos tiradas a cada checagem) ---------- */
  function winOf(mem, c, now, cfg) {
    /* a foto mais nova com pelo menos (dnH - 0,5) h; se nesse tempo gastou pouco, volta ate dnMax horas. Nunca usa foto de antes do ultimo corte nem de antes de voce mexer. */
    const arr = (mem.snap && mem.snap[c.cid]) || [], today = spDay(now), lo = (cfg.dnH - .5) * H, hi = cfg.dnMax * H, mn = mem.man && mem.man[c.cid], cutAt = Math.max(num(mem.downAt && mem.downAt[c.cid]), mn ? num(mn.at) : 0); let b = null, first = null;
    for (const s of arr.slice().sort((x, y) => y.t - x.t)) { const age = now - s.t; if (s.d != today || age < lo || age > hi || s.t < cutAt) continue; if (!first) first = s; if (c.T.spend - s.sp >= cfg.dnMin) { b = s; break } }
    b = b || first; if (!b) return null;
    return { sp: c.T.spend - b.sp, pf: c.T.profit - b.pf, h: (now - b.t) / H, mn: c.ord.filter(o => o.main && o.t > b.t).length, fb: b.fb == null ? 0 : Math.max(0, num(c.T.fbp) - num(b.fb)) };
  }
  /* ---------- diminuir (v63.159): orcamento alto que nas ultimas horas gastou e deu prejuizo de verdade ----------
     Sem muito prejuizo (menos de 30% do que gastou na janela ou menos que o custo de uma venda): nao mexe.
     Prejuizo COM venda na janela: corte leve (15%). Prejuizo SEM nenhuma venda na janela: corte maior (30%).
     Nunca: com venda na ultima hora, com venda que so o Facebook marcou na janela (o lucro pode estar contado a menos), mais de um corte a cada dnH horas, abaixo do dobro do inicial. */
  function downPlan(mem, c, now, cfg) {
    if (!(c.db > cfg.high) || now - num(mem.downAt && mem.downAt[c.cid]) <= cfg.dnH * H) return null;
    const w = winOf(mem, c, now, cfg); if (!w || w.sp < cfg.dnMin) return null;
    const loss = -w.pf; if (!(loss >= cfg.cpaMax && loss >= w.sp * cfg.dnRate)) return null;
    if (w.fb > w.mn) return null;
    const lastSale = c.ord.reduce((q, o) => o.main && o.t > q ? o.t : q, 0); if (now - lastSale <= H) return null;
    const pct = w.mn == 0 ? cfg.dnCut2 : cfg.dnCut, ob = mem.base[c.cid] ? num(mem.base[c.cid].v) : mem.orig[c.cid] ? num(mem.orig[c.cid].base) : 0, oi = ownOf(mem, c.cid), floor = oi ? Math.max(cfg.minBud, oi) /* v63.161: campanha com inicial dele nunca e cortada abaixo do inicial dele */ : Math.max(cfg.minBud, 2 * ob), to = Math.max(r5(c.db * (1 - pct)), floor);
    if (!(to < c.db)) return null;
    const hs = w.h < 1.75 ? 'última hora e meia' : 'últimas ' + Math.round(w.h) + ' horas';
    return { to, pct, w, why: 'Na' + (w.h < 1.75 ? ' ' : 's ') + hs + ' gastou ' + brl(w.sp) + ' e deu prejuízo de ' + brl(loss) + (w.mn ? ', com ' + w.mn + ' venda' + (w.mn > 1 ? 's' : '') + ': dei uma reduzida leve de ' : ', sem nenhuma venda: reduzi ') + Math.round(pct * 100) + '%. Se vender de novo, volto a subir aos poucos.' };
  }

  /* ---------- quanto aumentar a cada venda ---------- */
  function stepUp(c, cfg, B, hr, own) {
    const T = c.T, db = c.db, clicks = T.clicks, cpc = T.cpc, icr = clicks > 0 ? T.ic / clicks : 0;
    /* v63.161: campanha que ele criou com mais de R$ 30: cada venda sobe 30% do orcamento atual, sem olhar CPC nem horario */
    if (own > 0) return { to: Math.round(db * (1 + cfg.ownUp)), why: 'Vendeu de novo. Campanha com orçamento inicial seu (' + brl(own) + '): cada venda sobe ' + Math.round(cfg.ownUp * 100) + '% do orçamento atual.' };
    if (db < cfg.small) return { to: db * 2, why: 'Vendeu de novo. Abaixo de ' + brl(cfg.small) + ' eu dobro a cada venda.' };
    let eff = clicks >= 10 && cpc > 0 ? cpc : 0, via = '';
    if (eff >= cfg.cpcOk && icr >= cfg.icRate) { eff = cfg.cpcOk - .01; via = ' (CPC caro, mas ' + Math.round(icr * 100) + '% dos cliques chegam no checkout)' }
    const tier = eff > 0 && eff < cfg.cpcVery ? 'great' : (eff === 0 || eff < cfg.cpcOk) ? 'good' : 'bad';
    const cp = eff === 0 && !via ? 'sem cliques suficientes para medir o CPC' : 'CPC de ' + brl(cpc) + via;
    let to, why;
    if (db < cfg.high) {
      const hh = nextHours(B, c.prod, hr);
      if (tier == 'great' && hh.ok) { to = Math.min(db * 2, cfg.mid); why = 'Vendeu de novo, ' + cp + ' (' + (eff < cfg.cpcGreat ? 'maravilhoso' : 'muito bom') + ')' + (hh.known ? ' e os próximos horários vendem bem nessa oferta' : '') + ': dobrei.' }
      else if (tier == 'great') { to = Math.round(db * 1.5); why = 'Vendeu de novo, ' + cp + ' (' + (eff < cfg.cpcGreat ? 'maravilhoso' : 'muito bom') + '), mas os próximos horários vendem pouco nessa oferta: subi 50%.' }
      else if (tier == 'good') { to = Math.round(db * 1.5); why = 'Vendeu de novo, ' + cp + ': subi 50%.' }
      else { to = r5(db * 1.3); why = 'Vendeu de novo, mas ' + cp + ' está caro: subi só 30%.' }
    } else {
      const f = eff > 0 && eff < cfg.cpcGreat ? 1.2 : tier != 'bad' ? 1.15 : 1.08; to = r5(db * f); if (to <= db) to = db + 5;
      why = 'Vendeu de novo, ' + cp + (T.main ? ' e ' + brl(T.cpa) + ' por venda' : '') + ': subi em passo pequeno.';
    }
    return { to: Math.round(to), why };
  }

  /* ---------- decidir ---------- */
  function decide(B, cfg0, mem, now) {
    const cfg = conf(cfg0); mem = memFix(mem); const out = [], notes = [], idle = {}, hr = hourSP(now), late = lateNow(cfg, now), lr = lastResetAt(cfg, now);
    const act = Object.values(B.camps).filter(c => c.on);
    const sinceMain = (c, t) => c.ord.filter(o => o.t > t && o.main).length;
    for (const c of Object.values(B.camps)) {
      const nm = c.name || ('Campanha ' + c.cid);
      if (cfg.locked[c.cid]) { if (c.on) idle[c.cid] = 'Está com 🔒 Não mexer.'; continue }
      if (c.on && ownWait(mem, c.cid)) { idle[c.cid] = 'Campanha nova com mais de ' + brl(cfg.ownMin) + ': estou conferindo no Facebook com quanto você criou. Ainda não mexo.'; continue }
      const oi = ownOf(mem, c.cid);   /* v63.161: inicial dele (0 = campanha da regra de sempre) */
      const T = c.T, Y = c.Y, p = c.prod; let L = limFor(cfg, mem, c.prod); if (oi > L) L = oi; /* campanha com inicial dele: so desativa por falta de venda depois de gastar o inicial inteiro */ const LF = c.db > 0 ? Math.min(L, c.db) : L; /* criativo novo so e julgado depois de gastar o limite INTEIRO (ex.: R$ 15) */ if (c.db > 0 && c.db * .95 < L) L = rnd(c.db * .95, 2); /* o limite nunca fica acima do orcamento diario: campanha que gastou o orcamento sem vender pode ser desativada */
      const ageMin = c.ct ? (now - c.ct) / 60000 : 1e9;
      const base = { cid: c.cid, name: nm, prod: p, nums: { spend: rnd(T.spend), sales: T.main, cpa: rnd(T.cpa), cpc: rnd(T.cpc), ic: T.ic, profit: rnd(T.profit), ySpend: rnd(Y.spend), yProfit: rnd(Y.profit), lim: L } };
      if (c.on) {
        if (noUtm(mem, c.cid)) { idle[c.cid] = 'Sem UTM: não mexo nessa campanha.'; continue }
        if (ageMin < 20) { idle[c.cid] = 'Campanha muito nova (menos de 20 minutos).'; continue }
        const nh = mem.man[c.cid]; if (nh && nh.k == 'night' && now < nh.until) { idle[c.cid] = 'Você baixou o orçamento à noite (depois das 21h30). Deixo como está: nesse horário vende pouco.'; continue }
        const man = mem.man[c.cid], grace = !!(man && now - man.at < cfg.graceH * H);
        const hasY = Y.spend >= 1, soldY = Y.sales > 0 || Y.fbpRaw > 0, fbGap = T.fbpRaw >= 3 && T.fbpRaw >= 2 * T.main + 2, trackGap = T.fbpRaw >= 2 && T.sales == 0;
        /* 0. primeiro dia do criativo foi ontem: gastou o limite sem vender e sem sinais bons -> desativa na virada do dia */
        if (hasY && !soldY && Y.spend >= LF - .01 && T.sales == 0 && T.fbpRaw == 0 && Y.ic == 0 && !(Y.clicks > 0 && Y.cpc <= cfg.cpcLow) && !Object.keys(c.d).some(k => k < B.yday && c.d[k].spend >= 1)) {
          if (grace) { idle[c.cid] = 'Você mexeu há pouco: espero ' + cfg.graceH + ' horas antes de julgar.'; continue }
          out.push(Object.assign({ type: 'pause', why: 'Criativo novo: ontem foi o primeiro dia, gastou ' + brl(Y.spend) + ' sem vender e sem sinais bons (checkouts ' + Y.ic + ', CPC ' + brl(Y.cpc) + ').' }, base)); continue;
        }
        /* 0b. primeiro dia do criativo e ja sao 23h30: sem venda, poucas finalizacoes e CPC nao baixo -> desativa agora (nao espera amanha) */
        if (late && T.spend >= LF - .01 && T.sales == 0 && T.fbpRaw == 0 && T.ic == 0 && !(T.clicks > 0 && T.cpc <= cfg.cpcLow) && !Object.keys(c.d).some(k => k < B.today && c.d[k].spend >= 1)) {
          if (grace) { idle[c.cid] = 'Você mexeu há pouco: espero ' + cfg.graceH + ' horas antes de julgar.'; continue }
          out.push(Object.assign({ type: 'pause', why: 'Criativo novo, primeiro dia: às 23h30 gastou ' + brl(T.spend) + ' sem vender, com poucas finalizações (' + T.ic + ') e CPC ' + brl(T.cpc) + '. Não espero até amanhã.' }, base)); continue;
        }
        /* 1. desativar: ontem nao vendeu E hoje gastou o limite sem vender */
        if (T.spend >= L && T.sales == 0 && T.fbpRaw == 0) {
          if (grace) { idle[c.cid] = 'Você mexeu há pouco: espero ' + cfg.graceH + ' horas antes de julgar.'; continue }
          if (soldY) { notes.push({ cid: c.cid, k: 'hold', t: nm + ': gastou ' + brl(T.spend) + ' sem vender hoje, mas vendeu ontem. Não mexo; se amanhã também não vender, desativo.' }); idle[c.cid] = 'Vendeu ontem e hoje ainda não vendeu (gastou ' + brl(T.spend) + '). Não aumento nem desativo.'; continue }
          if (hasY) { out.push(Object.assign({ type: 'pause', why: 'Ontem não vendeu e hoje gastou ' + brl(T.spend) + ' sem vender.' }, base)); continue }
          /* criativo novo (1o dia): com finalizacao de compra testa mais um dia; sem nenhuma, so desativa depois de gastar o limite inteiro */
          if (T.ic >= 1) { notes.push({ cid: c.cid, k: 'hold', t: nm + ': criativo novo com ' + T.ic + ' finalização(ões) de compra. Deixo testar mais um dia.' }); idle[c.cid] = 'Criativo novo com ' + T.ic + ' finalização(ões) de compra: testa mais um dia.'; continue }
          if (T.spend < LF - .01) { idle[c.cid] = 'Criativo novo: só julgo depois de gastar ' + brl(LF) + ' (gastou ' + brl(T.spend) + ').'; continue }
          out.push(Object.assign({ type: 'pause', why: 'Criativo novo gastou ' + brl(T.spend) + ' sem vender e sem nenhuma finalização de compra.' }, base)); continue;
        }
        /* 2. clique absurdamente caro, sem vender ontem nem hoje */
        if (!grace && !soldY && T.spend >= L && T.clicks >= 3 && T.cpc >= cfg.cpcMax && T.sales == 0 && T.fbpRaw == 0) { out.push(Object.assign({ type: 'pause', why: 'CPC de ' + brl(T.cpc) + ' está muito fora do normal e não vendeu ontem nem hoje.' }, base)); continue }
        if (trackGap) { idle[c.cid] = 'O Facebook registrou compras que não bateram com pedidos (confira a UTM). Não mexo.'; continue }
        if (c.db <= 0) { idle[c.cid] = 'Sem orçamento diário para eu mexer.'; continue }
        if (late) { idle[c.cid] = 'Depois das 23h30 não aumento nada: à meia-noite o orçamento volta ao inicial.'; continue }
        const pr = B.prods[p] || { refRate: 0 };
        /* 3. diminuir: orcamento alto que nas ultimas ~2 horas deu prejuizo (regra em downPlan) */
        if (c.db > cfg.high && !grace && !fbGap) {
          const dn = downPlan(mem, c, now, cfg);
          if (dn) { out.push(Object.assign({ type: 'down', from: c.db, to: dn.to, why: dn.why }, base)); continue }
        }
        /* 4. aumentar a cada venda nova */
        const ls = mem.lastScale[c.cid], baseT = Math.max(ls ? ls.at : 0, lr);
        /* so conta venda do produto principal E que o gerenciador de anuncios tambem mostra (Meta e a verdade) */
        const fbBase = ls && ls.fbp != null && ls.at >= dayStart(B.today) ? ls.fbp : 0, nsC = sinceMain(c, baseT), ns = c.meta && !(ls && ls.fbp == null && ls.at >= dayStart(B.today)) ? ((T.fbp - fbBase) > nsC && T.ic < 1 ? nsC : Math.max(0, T.fbp - fbBase)) : nsC; /* venda so do gerenciador (sem pedido na Cakto) e sem nenhuma finalizacao de compra: pode ser venda de fora ou erro, nao conta. O gerenciador (Meta) manda: venda que ele marca conta mesmo que a Cakto nao tenha ligado o UTM */
        const nd = ls && ls.day == B.today ? (ls.n || 0) : 0; /* um dobro por venda marcada no gerenciador */
        if (ns >= 1 && !(c.meta && nd >= T.fbp)) {
          if (pr.refRate > cfg.refMax) { notes.push({ cid: c.cid, k: 'skip', t: nm + ': muitos reembolsos (' + Math.round(pr.refRate * 100) + '%), não aumentei.' }); idle[c.cid] = 'Muitos reembolsos (' + Math.round(pr.refRate * 100) + '%): não aumento.'; continue }
          if (c.db >= cfg.mid && T.main > 0 && T.cpa > cfg.cpaMax * 1.2) { notes.push({ cid: c.cid, k: 'skip', t: nm + ': custo por venda de ' + brl(T.cpa) + ' acima do limite, não aumentei.' }); idle[c.cid] = 'Custo por venda de ' + brl(T.cpa) + ' está acima do limite: não aumento.'; continue }
          const st = stepUp(c, cfg, B, hr, oi); let to = st.to;
          if (c.db < cfg.ask && to > cfg.ask) to = cfg.ask;
          if (to > c.db) {
            const atCeil = c.db >= cfg.ask;
            out.push(Object.assign({ type: 'scale', from: c.db, to, why: st.why + (T.fbpRaw > T.fbp ? ' (O Facebook marcou ' + T.fbpRaw + ' compras, mas só ' + T.ic + ' finalizações: o resto é upsell/bump e não conta.)' : '') + (atCeil ? ' O orçamento já está no teto de ' + brl(cfg.ask) + ': preciso da sua autorização.' : to == cfg.ask && st.to > cfg.ask ? ' Parei no teto de ' + brl(cfg.ask) + '.' : ''), baseT, fbBase, n: nd + 1, ceil: atCeil }, base));
            continue;
          }
        }
        idle[c.cid] = T.sales == 0 ? ('Gastou ' + brl(T.spend) + ' de ' + brl(L) + ' sem vender. Esperando a primeira venda.') : 'Esperando a próxima venda para aumentar.';
        /* 5. duplicar vencedora */
        const okCost = T.main >= 2 && T.cpa > 0 && T.cpa <= cfg.cpaMax && T.profit > 0;
        if (okCost && Y.profit > 0 && Y.main >= 3 && T.main >= 5 && c.db >= 120 && !trackGap && !late) {
          const l = mem.dupAt[c.cid] || 0; const wk = mem.hist.filter(h => h.type == 'dup' && now - h.at < 7 * 864e5).length;
          if (now - l > 3 * 864e5 && wk < 2) out.push(Object.assign({ type: 'dup', from: c.db, to: c.db, why: 'Lucrou ontem e hoje com ' + T.main + ' vendas. Duplico para vender mais.' }, base));
        }
      } else if (c.meta && c.meta.st == 'PAUSED') {
        /* 6. reativar pausada pelo Apex que tinha lucro */
        const pb = mem.pausedBy[c.cid];
        if (pb && !late && !noUtm(mem, c.cid) && now - pb.at > 24 * H && now - pb.at < 5 * 864e5 && pb.p7 > 0 && now - (mem.reac[c.cid] || 0) > 7 * 864e5 && hr >= 7 && hr <= 20)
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
    let acts = blocked ? out.filter(a => a.type != 'pause') : out;
    if (B.gap > 0 && acts.some(a => a.type == 'pause' || a.type == 'down')) { acts = acts.filter(a => a.type != 'pause' && a.type != 'down'); blocked = 'Há ' + B.gap + ' venda' + (B.gap > 1 ? 's' : '') + ' de hoje ou ontem sem campanha identificada. Não desativo nem diminuo nada até os números fecharem.' }
    return { actions: acts, alerts: al, notes, idle, blocked };
  }

  /* ---------- aprovacao e revisor ---------- */
  function needsAsk(a, cfg) { cfg = conf(cfg); if (a.type == 'scale' || a.type == 'dup' || a.type == 'react') return num(a.to) > cfg.ask; return false }

  /* O revisor nao repete a regra: confere por outro caminho se a decisao ainda faz sentido com dados novos */
  function review(a, B2, cfg0, mem, now) {
    const cfg = conf(cfg0), pb = [], c = B2.camps[a.cid]; mem = memFix(mem);
    if (!cfg.on) pb.push('O Apex foi desligado.');
    if (!c) { pb.push('Não achei a campanha nos dados novos.'); return { ok: false, problems: pb } }
    if (cfg.locked[a.cid]) pb.push('A campanha está com 🔒 Não mexer.');
    if (noUtm(mem, a.cid)) pb.push('A campanha está sem UTM.');
    const isOn = c.on, T = c.T;
    if (a.type == 'pause' || a.type == 'down' || a.type == 'scale' || a.type == 'dup') if (!isOn) pb.push('A campanha já não está ativa.');
    if (a.type == 'react' && isOn) pb.push('A campanha já foi reativada.');
    const near = (x, y, tol) => Math.abs(num(x) - num(y)) <= Math.max(tol, Math.abs(num(y)) * .15);
    if (a.type == 'pause') {
      if (T.sales > 0 || T.fbp > 0) pb.push('Entrou venda nesse meio tempo.');
      if (c.Y.sales > 0 && c.Y.spend >= 1) pb.push('Ontem a campanha vendeu.');
      const man = mem.man[a.cid]; if (man && now - man.at < cfg.graceH * H) pb.push('Você mexeu na campanha há pouco.');
      if (a.nums && !near(T.spend, a.nums.spend, 3) && T.spend < a.nums.spend) pb.push('O gasto agora (' + brl(T.spend) + ') não bate com o que eu li antes (' + brl(a.nums.spend) + ').');
    }
    if (a.type == 'scale' || a.type == 'dup') {
      if (Math.abs(num(c.db) - num(a.from)) > 1) pb.push('O orçamento atual (' + brl(c.db) + ') mudou desde que decidi (' + brl(a.from) + ').');
      if (a.type == 'scale' && num(a.to) > num(a.from) * 2 + 1) pb.push('O aumento passa de 2x.');
      { const mn = mem.man && mem.man[a.cid]; if (a.type == 'scale' && mn && (mn.k == 'budget' || mn.k == 'night') && num(mn.to) < num(mn.from) && !c.ord.some(o => o.main && o.t > mn.at)) pb.push('Você baixou o orçamento e não entrou venda nova depois: respeito sua decisão.') }
      if (a.type == 'scale' && a.baseT != null && c.ord.filter(o => o.t > a.baseT && o.main).length < 1 && !(a.fbBase != null && T.fbp - a.fbBase >= 1)) pb.push('Não há venda nova desde o último ajuste.');
      if (a.type == 'scale' && num(a.from) >= cfg.mid && T.main > 0 && T.cpa > cfg.cpaMax * 1.25) pb.push('O custo por venda subiu para ' + brl(T.cpa) + '.');
      if (a.type == 'dup') { if (T.main < 2) pb.push('Faltam vendas para provar (' + T.main + ').'); if (T.profit <= 0) pb.push('Hoje não está dando lucro.'); if (T.cpa > cfg.cpaMax * 1.05) pb.push('O CPA subiu para ' + brl(T.cpa) + '.') }
    }
    if (a.type == 'down') {
      if (Math.abs(num(c.db) - num(a.from)) > 1) pb.push('O orçamento atual (' + brl(c.db) + ') mudou desde que decidi (' + brl(a.from) + ').');
      else { const mn = mem.man[a.cid]; if (mn && now - mn.at < cfg.graceH * H) pb.push('Você mexeu na campanha há pouco.'); const dn = downPlan(mem, c, now, cfg); if (!dn) pb.push('O prejuízo das últimas horas não se confirmou.'); else if (Math.abs(dn.to - num(a.to)) > 1) pb.push('Com os números de agora o corte seria outro.') }
    }
    if (num(a.to) > cfg.ask && !a.approved && (a.type == 'scale' || a.type == 'dup' || a.type == 'react')) pb.push('Passa do teto de ' + brl(cfg.ask) + ' e você ainda não autorizou.');
    return { ok: !pb.length, problems: pb };
  }

  /* ---------- historico, aprendizado ---------- */
  function logAct(mem, a, st, extra) {
    const h = Object.assign({ id: uid(), at: clock(), src: mem.curSrc || undefined, type: a.type, cid: a.cid, name: a.name, why: a.why, nums: a.nums, from: a.from, to: a.to, prod: a.prod, status: st, out: null }, extra || {});
    mem.hist.unshift(h); if (mem.hist.length > 400) mem.hist.length = 400; return h;
  }
  function undoOf(h) { if (!h || h.status != 'ok') return null; if (h.type == 'pause') return { status: 'ACTIVE' }; if (h.type == 'react') return { status: 'PAUSED' }; if (h.type == 'scale' || h.type == 'down') return { daily: h.from }; if (h.type == 'dup' && h.newId) return { status: 'PAUSED', id: h.newId }; if (h.type == 'panic') return { many: h.list || [] }; return null }

  function evaluate(mem, B, cfg0, now) {
    const cfg = conf(cfg0);
    for (const h of mem.hist) {
      if (h.out || h.status != 'ok') continue; const age = now - h.at; if (age < 20 * H) continue;
      if (h.type == 'manual' || h.type == 'reset') { h.out = { r: 'meh', t: '' }; continue }
      const c = B.camps[h.cid]; if (!c) { if (age > 3 * 864e5) h.out = { r: 'meh', t: 'sem dados' }; continue }
      if (h.type == 'pause') {
        const late = c.ord.filter(o => o.t > h.at); const rev = late.reduce((q, o) => q + o.amt, 0);
        if (late.length && rev > 0 && (c.T.profit + c.Y.profit) > 0) h.out = { r: 'bad', t: 'Depois da pausa ainda entraram ' + late.length + ' venda(s): pausei cedo.' };
        else h.out = { r: 'good', t: 'Sem vendas depois da pausa. Evitou mais gasto.' };
      } else if (h.type == 'scale') {
        const m = c.ord.filter(o => o.t > h.at && o.main).length;
        if (m >= 1 && c.T.cpa > 0 && c.T.cpa <= cfg.cpaMax * 1.15) h.out = { r: 'good', t: 'Continuou vendendo (' + m + ' vendas) com custo bom.' };
        else if (m == 0 && c.T.spend >= limFor(cfg, mem, h.prod)) h.out = { r: 'bad', t: 'Depois do aumento gastou sem vender.' };
        else if (age > 36 * H) h.out = { r: 'meh', t: 'Resultado neutro.' };
      } else if (h.type == 'down' || h.type == 'react' || h.type == 'dup') { if (age > 30 * H) h.out = { r: (c.Y.profit > 0 ? 'good' : 'meh'), t: c.Y.profit > 0 ? 'Ficou no lucro.' : 'Sem melhora clara.' } }
    }
    /* limite por produto: se pausou cedo demais varias vezes, aumento um pouco */
    const by = {}; for (const h of mem.hist) if (h.type == 'pause' && h.out && h.prod && now - h.at < 21 * 864e5) { const q = by[h.prod] || (by[h.prod] = { g: 0, b: 0 }); h.out.r == 'bad' ? q.b++ : q.g++ }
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
    else if (ev.k == 'approve') { const p = mem.pend.find(x => x.id == ev.pid); if (p) { p.ok = true; const v = Math.round(+ev.val); if (v > 0 && v <= 5000 && p.a && p.a.type == 'scale' && v > num(p.a.from)) p.a.to = v } }
    else if (ev.k == 'deny') { const p = mem.pend.find(x => x.id == ev.pid); if (p) p.no = true }
    else if (ev.k == 'undo') { const h = mem.hist.find(x => x.id == ev.did); if (h) { h.status = 'undone'; h.out = { r: 'meh', t: 'Desfeito por você.' } } }
    else if (ev.k == 'bud' && ev.cid && num(ev.v) > 0) { const id = String(ev.cid), at = ev.at || now || Date.now(), v = num(ev.v), b = mem.base[id]; mem.him[id] = { v, at }; if (b && Math.abs(b.cur - v) <= .5 && inNight(at)) { keepNight(b, v, at); if (spDay(at) > b.day) b.day = spDay(at) } }   /* o dono mudou o orcamento dentro do Shark Lab */
    else if (ev.k == 'off') mem.off = true; else if (ev.k == 'on') mem.off = false;
    else if (ev.k == 'hist' && ev.h) { mem.hist.unshift(ev.h); if (mem.hist.length > 400) mem.hist.length = 400 }
  }

  /* ---------- /info: tudo o que o Apex faz agora, uma frase por linha ---------- */
  function info(cfg0, st) {
    const c = conf(cfg0); st = st || {}; const L = [], b = brl, n0 = v => b(v).replace(',00', '');
    const modo = !st.on ? 'DESLIGADA. Não estou vigiando nem mexendo em nada.' : c.observe ? 'OBSERVANDO. Eu vigio e mostro o que faria, mas não mexo em nada.' : 'AGINDO. Eu mexo de verdade nas campanhas, pelas regras abaixo.';
    L.push('Agora eu estou ' + modo);
    L.push('Com o Shark Lab aberto, eu confiro as campanhas a cada ' + (st.every || 5) + ' minutos' + (st.cloud ? '. Com o computador desligado, a nuvem confere a cada 30 minutos.' : '. Sem a nuvem, só vigio com o Shark Lab aberto.'));
    L.push('Cuido de todas as campanhas, a qualquer hora, sem olhar o horário que você programou.');
    L.push('Se a campanha vender, eu aumento o orçamento na hora, a cada venda nova, sem esperar.');
    L.push('Abaixo de ' + n0(c.small) + ', cada venda dobra o orçamento (15 → 30 → 60), sem olhar o CPC.');
    L.push('De ' + n0(c.small) + ' até ' + n0(c.high) + ': CPC abaixo de ' + b(c.cpcVery) + ' (muito bom ou maravilhoso) e bons horários dobram (60 → 120); CPC até ' + b(c.cpcOk) + ' sobe 50% (60 → 90); CPC mais caro sobe só 30%.');
    L.push('Compra que o Facebook marca acima das finalizações de compra é upsell ou order bump: eu conto no máximo uma venda por finalização. 2 finalizações e 3 compras = 2 vendas.');
    L.push('Se o CPC passa de ' + b(c.cpcOk) + ', mas mais da metade dos cliques chega no checkout, eu trato como CPC bom.');
    L.push('De ' + n0(c.high) + ' para cima eu subo em passos menores (mais 15%, 20% se o CPC for maravilhoso, ou 8% se o CPC for caro), olhando também o custo por venda (até ' + b(c.cpaMax) + ').');
    L.push('Meu teto de orçamento é ' + n0(c.ask) + '. Quando a campanha chega nele, eu marco "Teto do Apex" e peço a sua autorização para passar.');
    L.push('O teto que você muda vale todos os dias, até você mudar de novo. O que você libera acima do teto vale só até a meia-noite.');
    L.push('À meia-noite (00:00) todas as campanhas voltam ao orçamento inicial, mesmo se foi você que aumentou durante o dia: ' + n0(c.init) + ' nas que começaram com até ' + n0(c.ownMin) + ' e, nas que você criou com mais de ' + n0(c.ownMin) + ', o valor que você colocou. Depois eu confiro uma por uma no Facebook; se alguma não voltar, tento de novo e te aviso.');
    L.push('Campanha que você cria com mais de ' + n0(c.ownMin) + ' (ex.: R$ 60): esse valor é o orçamento inicial só dela. À meia-noite ela volta para ele, cada venda nova sobe ' + Math.round(c.ownUp * 100) + '% do orçamento atual (60 → 78 → 101), sem olhar o CPC, e só desativo por falta de venda depois de gastar o inicial inteiro. Em Campanhas ela aparece com contorno azul e "Inicial R$ 60".');
    L.push('Campanha que começou com até ' + n0(c.ownMin) + ' fica na regra de sempre (volta para ' + n0(c.init) + ' e dobra), mesmo que o orçamento dela suba depois, por mim ou por você.');
    L.push('Na campanha com inicial seu: se você baixar o orçamento, o valor que você pôs vira o inicial (com até ' + n0(c.ownMin) + ' ela passa para a regra de sempre e o azul some). Se você subir de novo, o inicial volta, no máximo até o valor com que você criou; acima disso vale só até a meia-noite. Eu nunca aumento sozinho para chegar no inicial.');
    L.push('Se você mudar o orçamento das 23:00 às 6:00, eu deixo do seu jeito até a próxima meia-noite. Aí ela volta para o inicial. O inicial de ' + n0(c.init) + ' só muda se você trocar nos Ajustes ou me pedir aqui.');
    L.push('À meia-noite eu só diminuo, nunca aumento: se a campanha está abaixo do inicial, fica como está. Das 23h30 à meia-noite eu não aumento nada.');
    L.push('Se você baixar o orçamento na mão depois das 21h30, eu deixo como está até o fim da noite: entendo que nesse horário vende pouco.');
    L.push('Se o orçamento subiu igual a um aumento meu depois de uma venda, entendo que fui eu e não conto como mudança sua.');
    L.push('Só desativo campanha que não vendeu ontem e também não vendeu hoje, depois de gastar ' + b(c.cpaMax) + ' hoje sem vender.');
    L.push('Campanha que vendeu ontem e hoje ainda não vendeu: não aumento nem desativo.');
    L.push('Campanha que está vendendo hoje eu nunca desativo, nem por CPC.');
    L.push('Criativo novo (1º dia): com qualquer finalização de compra ele testa mais um dia. Só desativo se gastar ' + b(c.cpaMax) + ' inteiros sem nenhuma finalização de compra; nunca antes disso.');
    L.push('Se o CPC passa de ' + b(c.cpcMax) + ' sem nenhuma venda ontem nem hoje, eu desativo.');
    L.push('Orçamento acima de ' + n0(c.high) + ': eu olho as últimas ' + c.dnH + ' horas (até ' + c.dnMax + ' se gastou pouco). Se gastou ao menos ' + n0(c.dnMin) + ' e deu prejuízo de verdade (mais de ' + Math.round(c.dnRate * 100) + '% do que gastou e mais de ' + b(c.cpaMax) + '), eu dou uma reduzida: ' + Math.round(c.dnCut * 100) + '% se teve venda, ' + Math.round(c.dnCut2 * 100) + '% se não teve nenhuma. Sem muito prejuízo, ou com venda na última hora, eu deixo como está. No máximo um corte a cada ' + c.dnH + ' horas, e nunca abaixo do dobro do inicial (na campanha com inicial seu, nunca abaixo do inicial dela).');
    L.push('Quando você baixa o orçamento, o seu valor vira a referência: só subo de novo com venda nova, e um pouco, a partir do valor que você pôs.');
    L.push('Logo antes de gravar qualquer orçamento eu confiro no Facebook o valor daquele instante. Se alguém mexeu enquanto eu decidia, eu cancelo e não gravo nada por cima.');
    L.push('Se você mudar o orçamento na mão durante o dia, eu respeito até a meia-noite, anoto no Histórico e espero 3 horas antes de julgar de novo.');
    L.push('Campanha sem UTM eu não mexo. Ela aparece marcada com "SEM UTM".');
    L.push('Campanha com 🔒 eu nunca mexo: nem à meia-noite, se foi você que mudou o orçamento dela.');
    L.push('Antes de agir eu releio os dados e um revisor confere a decisão. Se algo mudou, eu cancelo.');
    L.push('Se parecer que mais de 40% das campanhas devem ser desativadas de uma vez, não desativo nenhuma e te aviso.');
    L.push('Produto com mais de ' + Math.round(c.refMax * 100) + '% de reembolso: não aumento o orçamento.');
    const lim = Object.keys(c.lim || {}); if (lim.length) L.push('Limites de gasto sem vender por produto: ' + lim.map(p => p + ' ' + b(c.lim[p])).join('; ') + '.');
    L.push('Eu aprendo sozinho de qual produto é cada campanha (pelas vendas, pela página do anúncio, pelo nome e pelo texto), os horários em que cada uma vende e quanto cada uma já aguentou. Isso serve para explicar e sugerir: não muda nenhuma regra acima. Na dúvida do produto, eu pergunto (Campanhas > Cérebro).');
    return L;
  }

  /* ---------- meia-noite: tudo volta ao orcamento inicial, conferido no Facebook ---------- */
  async function doReset(B, mem, cfg, now, obs, io, say, res) {
    const today = B.today, list = [], bad = [], go = [], zz = ms => io.sleep ? io.sleep(ms) : new Promise(r => setTimeout(r, ms));
    const zero = (id, v) => { mem.lastScale[id] = { at: now, db: v, from: v, reset: 1, n: 0, day: today, fbp: 0 } };
    for (const id of Object.keys(mem.base)) {
      const b = mem.base[id], c = B.camps[id];
      if (!c || !c.meta) { if (now - num(b.at) > 10 * 864e5) delete mem.base[id]; continue }
      if (!(b.day < today)) continue;
      if (c.meta.st != 'ACTIVE' && c.meta.st != 'PAUSED') { b.day = today; continue }
      if (ownWait(mem, id)) continue;   /* v63.161: ainda conferindo com quanto ele criou: nao volto para o inicial errado; vejo de novo na proxima checagem */
      const cur = c.realDb, sm = mem.sim[id], end = () => { b.day = today; b.tr = 0; delete mem.orig[id]; delete mem.sim[id] };
      if (!(cur > 0)) { end(); continue }
      if (obs) { const fr = sm && !sm.off ? sm.db : cur; if (fr > b.v + .5) { list.push({ cid: id, name: c.name, from: fr, to: b.v, sim: 1 }); zero(id, b.v) } end(); continue }
      if (cfg.locked[id] && !mem.orig[id]) { b.v = cur; end(); continue }      /* cadeado: o que voce mudou fica */
      if (cur <= b.v + .5) { if (cur < b.v - .5) b.v = cur; end(); continue }    /* nunca sobe de volta */
      go.push({ id, b, c, cur, end });
    }
    const put = async l => { for (const x of l) { x.err = ''; try { await io.set(x.id, { daily: x.b.v }) } catch (e) { x.err = String(e && e.message || e) || 'erro' } } };
    /* s: 1 voltou, 0 nao voltou, -1 nao deu para conferir */
    const see = async l => { for (const x of l) { if (x.err) { x.s = 0; continue } if (!io.check) { x.s = 1; continue } try { const m = await io.check(x.id); x.s = m ? (Math.abs(num(m.db) - x.b.v) <= 1 ? 1 : 0) : -1 } catch (e) { x.s = -1 } } };
    if (go.length) { await put(go); await see(go); const rt = go.filter(x => x.s != 1); if (rt.length) { await zz(4000); await put(rt.filter(x => x.s == 0)); await see(rt) } }
    for (const x of go) {
      const b = x.b;
      if (x.s == 1) { b.was = x.cur; b.rst = now; b.cur = b.v; b.at = now; mem.lastSet[x.id] = { db: b.v, at: now }; zero(x.id, b.v); x.c.db = x.c.realDb = b.v; mem.watch = mem.watch.filter(w => w.cid != x.id); mem.pend = mem.pend.filter(p => !(p.a && p.a.cid == x.id && p.a.type == 'scale')); x.end(); list.push({ cid: x.id, name: x.c.name, from: x.cur, to: b.v }) }
      else { b.tr = (b.tr || 0) + 1; res.resetErr = (res.resetErr || 0) + 1; if (x.s == 0 || b.tr >= 2) bad.push(x) }   /* o dia nao fecha: tenta de novo na proxima checagem */
    }
    const pl = n => n + ' campanha' + (n == 1 ? '' : 's');
    if (list.length) {
      logAct(mem, { type: 'reset', cid: '', name: pl(list.length), why: (obs ? 'Só observando: à meia-noite eu voltaria ' : 'Meia-noite: voltei ') + pl(list.length) + ' ao orçamento inicial' + (obs ? '' : ' e conferi no Facebook') + ': ' + list.slice(0, 6).map(x => x.name + ' ' + brl(x.from) + ' → ' + brl(x.to)).join('; ') + (list.length > 6 ? '…' : '') + '.', nums: {} }, obs ? 'obs' : 'ok', { list });
      res.reset = list.length; await say((obs ? '👀 Só observando. À meia-noite eu voltaria ' : '🌙 Meia-noite: voltei ') + pl(list.length) + ' ao orçamento inicial' + (obs ? '.' : ' e conferi no Facebook.'));
    }
    const nw = bad.filter(x => !mem.alerts['rst:' + x.id + ':' + today]);
    if (nw.length) {
      for (const x of nw) mem.alerts['rst:' + x.id + ':' + today] = 1;
      const tx = nw.map(x => '"' + (x.c.name || x.id) + '" ainda está em ' + brl(x.cur) + ' (deveria voltar para ' + brl(x.b.v) + ')').join('; ');
      logAct(mem, { type: 'reset', cid: '', name: pl(nw.length), why: 'Não consegui voltar ao orçamento inicial: ' + tx + '. Tento de novo a cada checagem.' + (nw[0].err ? ' Resposta do Facebook: ' + nw[0].err.slice(0, 120) : ''), nums: {} }, 'fail');
      await say('⚠️ Meia-noite: ' + tx + '. Vou tentar de novo a cada checagem, mas confira no Facebook.');
    }
  }

  /* ---------- um ciclo completo ---------- */
  /* erro de leitura: reconhece tela de proteção (Cloudflare "Just a moment"), limite e rede, e devolve texto simples */
  function transient(t) { return /<!doctype|<html|just a moment|cloudflare|attention required|\b429\b|\b5\d\d\b|timeout|timed out|econn|etimedout|enotfound|fetch failed|network|socket|rate limit/i.test(String(t || '')) }
  function friendlyErr(t, er) { t = String(t || ''); const who = er && er.ck ? 'da Cakto' : er && er.mt ? 'do Meta' : ''; if (/<!doctype|<html|just a moment|cloudflare|attention required|challenge/i.test(t)) return { tmp: 1, t: 'O site ' + (who || 'de onde leio os dados') + ' pediu uma verificação de segurança (passageiro).' }; if (/\b429\b|rate limit|muitas/i.test(t)) return { tmp: 1, t: 'Muitos pedidos seguidos ao site ' + (who || '') + '; esperando um pouco.' }; if (/timeout|timed out|econn|etimedout|enotfound|fetch failed|network|socket|sem resposta/i.test(t)) return { tmp: 1, t: 'Sem conexão com o site ' + (who || 'dos dados') + ' agora.' }; if (/\b5\d\d\b/.test(t)) return { tmp: 1, t: 'O site ' + (who || 'dos dados') + ' está fora do ar agora.' }; return { tmp: 0, t: (t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'sem dados') + '.' } }
  async function cycle(io, cfg0, mem0_, now) { try { return await cycle1(io, cfg0, mem0_, now) } finally { clock = () => Date.now() } }
  async function cycle1(io, cfg0, mem0_, now) {
    const cfg = conf(cfg0), mem = memFix(mem0_); mem.curSrc = (io && io.src) || ''; now = now || clock(); const t0 = Date.now(); clock = () => now + (Date.now() - t0);
    const res = { acted: [], asked: [], alerts: [], blocked: null, skipped: null, notes: [], obs: [], observe: cfg.observe };
    const say = async (t, o) => { try { if (io.notify) await io.notify(t, o) } catch (e) { } };
    const rd = async () => { let r; try { r = await io.raw() } catch (e) { r = { err: { net: String(e && e.message || e) } } } return r || { err: { net: 'sem resposta' } } };
    let raw = await rd(), er = raw.err || {}, errTxt = er.mt || er.ck || er.net || '';
    /* erro passageiro (tela de proteção do site, rede, limite): espera e tenta de novo antes de desistir */
    for (const ms of (io.noRetry ? [] : [6000, 20000])) { if (!(errTxt && transient(errTxt))) break; await (io.sleep ? io.sleep(ms) : new Promise(r => setTimeout(r, ms))); raw = await rd(); er = raw.err || {}; errTxt = er.mt || er.ck || er.net || '' }
    if (errTxt || !raw.ads || !raw.orders) {
      const k = 'err:' + spDay(now), fr = friendlyErr(errTxt, er); res.skipped = 'dados'; mem.last = { at: now, ok: false, err: fr.t, tmp: fr.tmp ? 1 : 0 };
      if (!mem.alerts[k]) { mem.alerts[k] = 1; await say('⚠️ ' + cfg.name + ' não conseguiu ler seus dados agora: ' + fr.t + ' Não mexi em nada' + (fr.tmp ? ' e tento de novo na próxima checagem.' : '.')) }
      return { mem, res };
    }
    const B = build(raw, cfg, now);
    /* quais campanhas estao sem UTM (so atualiza se a leitura deu certo) */
    let adsM = null;
    if (io.utm) { try { const m = await io.utm(); if (m && typeof m == 'object') { adsM = m; const nu = utmFrom(m, now); const on = new Set(Object.keys(nu)); for (const cid in mem.utm) if (!on.has(cid) && B.camps[cid] && B.camps[cid].on) delete mem.utm[cid]; Object.assign(mem.utm, nu) } } catch (e) { } }
    /* aprende (produto de cada campanha, horarios, quanto aguenta). So conhecimento: a unica coisa que entra nas regras e o produto de campanha ainda sem venda, quando e certo */
    try { const L = lrnMod(); if (L) { const o = L.learn(mem, B, cfg, now, { ads: adsM, orders: raw.orders }); for (const n of (o && o.notes) || []) addLesson(mem, n.t, 'auto', n.k); L.applyProd(mem, B) } } catch (e) { }
    evaluate(mem, B, cfg, now); hoursLessons(B, mem);
    if (!cfg.on) { mem.last = { at: now, ok: true, off: true, n: Object.values(B.camps).filter(c => c.on).length }; return { mem, res, B } }
    const obs = cfg.observe, today = B.today;
    if (!obs) { mem.sim = {}; for (const id in mem.pausedBy) if (mem.pausedBy[id] && mem.pausedBy[id].obs) delete mem.pausedBy[id] }
    /* fotos do dia: so deste dia */
    for (const id in mem.snap) { mem.snap[id] = (mem.snap[id] || []).filter(s => s.d == today); if (!mem.snap[id].length) delete mem.snap[id] }
    /* algum orcamento mudou fora daqui? pergunta ao Facebook quem mudou e a que horas (se ele nao responder, segue pelas regras) */
    for (const id in mem.base) if (now - num(mem.base[id].at) > 36 * H) delete mem.base[id];   /* ficou parada mais de um dia: comeca de novo pelo valor atual */
    try { await ownScan(io, B, cfg, mem, now, say) } catch (e) { }   /* v63.161: quais campanhas ele criou com mais de R$ 30 (so leitura) */
    const chg = Object.values(B.camps).filter(c => c.meta && c.realDb > 0 && mem.base[c.cid] && Math.abs(mem.base[c.cid].cur - c.realDb) > .5); let evs = null;
    if (chg.length && io.who) { try { evs = await io.who(Math.min(...chg.map(c => num(mem.base[c.cid].at) || now)) - 5 * 60000) } catch (e) { } }
    /* own: true = saiu do Shark Lab, false = foi voce, null = nao sei */
    const whoOf = (id, v, since) => { const h = mem.him[id]; if (h && Math.abs(h.v - v) <= .5 && h.at > since - 5 * 60000) return { t: h.at, own: false }; const e = (Array.isArray(evs) ? evs : []).filter(x => String(x.id) == id && x.t > since - 5 * 60000 && !(num(x.to) > 0 && Math.abs(x.to - v) > .5)).sort((a, b) => b.t - a.t)[0]; return e ? { t: e.t, own: !!e.own } : null };
    for (const id in mem.him) if (now - num(mem.him[id].at) > 2 * 864e5) delete mem.him[id];
    /* mudancas feitas por voce (orcamento ou reativar) */
    for (const c of Object.values(B.camps)) {
      if (c.meta && c.realDb > 0) {
        const id = c.cid, v = c.realDb, b = mem.base[id], ls = mem.lastSet[id];
        if (!b) mem.base[id] = { v: iniOf(mem, cfg, id), cur: v, at: now, day: mem.orig[id] && mem.orig[id].day < today ? mem.orig[id].day : today };
        else {
          b.v = target(b, today, iniOf(mem, cfg, id));
          if (Math.abs(b.cur - v) > .5) {
            const e = c.who = whoOf(id, v, num(b.at)), nS = Math.max((c.ord || []).filter(o => o.main && o.t > (ls ? ls.at : b.at)).length, c.T ? num(c.T.fbp) - (mem.lastScale[id] && mem.lastScale[id].day == today ? num(mem.lastScale[id].fbp) : 0) : 0);
            const old = Math.abs(v - num(b.was)) <= .5 && now - num(b.rst) < 40 * 60000 && !(e && e.t > b.rst);
            const backed = Math.abs(v - b.v) <= .5 && b.day < today && !(e && !e.own);
            /* sobe igual a um aumento do Apex depois de venda, ou desce os 20% dele: e o proprio Apex com a memoria perdida */
            const mine = c.mine = !(e && !e.own) && (v > b.cur ? nS > 0 && ownStep(b.cur, v, cfg, nS, ownOf(mem, id) > 0) : !!(e && e.own) && b.cur > cfg.high && [cfg.dnCut, cfg.dnCut2, cfg.cut].some(q => Math.abs(v - r5(b.cur * (1 - q))) <= 1));
            if (old) b.day = addDay(today, -1);                 /* o Facebook ainda mostra o valor de antes da volta: refaz */
            else if (backed) { b.day = today; b.tr = 0; b.was = b.cur; b.rst = now; mem.lastSet[id] = { db: v, at: now }; mem.lastScale[id] = { at: now, db: v, from: v, reset: 1, n: 0, day: today, fbp: 0 }; delete mem.orig[id] } /* a volta deu certo, so faltava aparecer */
            else if (!mine) {
              /* sem saber a hora certa: na duvida nao vira o inicial (protege o dinheiro) */
              const nr = now - b.at < 40 * 60000 || (inNight(b.at) && inNight(now) && now - b.at < 7 * H), t = e ? e.t : nr || spDay(b.at) == today ? now : b.at, nt = e ? inNight(e.t) : nr && inNight(now);
              /* v63.161: campanha com inicial dele: o valor que ELE poe na mao comanda o inicial (baixou: baixa junto; subiu: volta ate o valor com que criou) */
              if (mem.own[id] && num(mem.own[id].top) > cfg.ownMin) {
                /* baixou para o inicial de todas, logo depois da meia-noite, pelo token do Shark Lab: foi a volta de um Apex com o programa antigo (nuvem desatualizada), nao ele */
                if (e && e.own && v < b.cur && minSP(e.t) < 60 && Math.abs(v - cfg.init) <= .5 && ownOf(mem, id) > cfg.init + .5) c.ownOld = 1;
                else { ownHand(mem, id, v); c.ownSeen = 1 }
                b.v = target(b, today, iniOf(mem, cfg, id));
              }
              if (nt) { keepNight(b, v, t); b.v = target(b, today, iniOf(mem, cfg, id)); c.kept = 1 }
              if (t >= dayStart(today)) b.day = today;
            }
            if (old) mem.lastSet[id] = { db: v, at: ls ? ls.at : now };
            b.cur = v;
          }
          b.at = now;
        }
      }
      if (!c.meta || !c.on) continue; const id = c.cid;
      const pb = mem.pausedBy[id]; if (pb && !pb.obs) { delete mem.pausedBy[id]; mem.man[id] = { at: now, k: 'react' }; logAct(mem, { type: 'manual', cid: id, name: c.name, why: 'Você reativou a campanha. Respeito e espero ' + cfg.graceH + ' horas antes de julgar.', nums: {} }, 'ok') }
      if (c.realDb > 0) {
        const ls = mem.lastSet[id];
        if (ls && Math.abs(ls.db - c.realDb) > .5) {
          const nS = (c.ord || []).filter(o => o.main && o.t > ls.at).length;
          const apexLike = c.realDb > ls.db && (c.mine === undefined ? nS > 0 && ownStep(ls.db, c.realDb, cfg, nS, ownOf(mem, id) > 0) : c.mine);
          const nightCut = c.realDb < ls.db && minSP(now) >= cfg.night.h * 60 + cfg.night.m;
          /* v63.161: campanha com inicial dele. ownTail = o que o Historico diz sobre o inicial depois que ELE mexeu */
          const own1 = !!(mem.own[id] && num(mem.own[id].top) > cfg.ownMin);
          if (own1 && !apexLike && c.mine === undefined && !c.ownSeen && !c.ownOld) { ownHand(mem, id, c.realDb); if (mem.base[id]) mem.base[id].v = target(mem.base[id], today, iniOf(mem, cfg, id)) }
          if (own1 && c.ownOld && !mem.alerts['ownold:' + id + ':' + today]) { mem.alerts['ownold:' + id + ':' + today] = 1; await say('⚠️ "' + (c.name || id) + '" foi para ' + brl(c.realDb) + ' à meia-noite por um Apex com o programa antigo (nuvem desatualizada). O inicial dela continua ' + brl(ownOf(mem, id)) + ' e eu não aumento sozinho. Abra o Shark Lab no computador para atualizar a nuvem e coloque o orçamento de novo.') }
          const ownTail = () => { const q = ownOf(mem, id), b0 = x => brl(x).replace(',00', '');
            if (c.ownOld) return ' Isso foi a volta da meia-noite de um Apex com o programa antigo (nuvem desatualizada), não você. O inicial dela continua ' + b0(q) + '. Eu não aumento sozinho: se quiser, coloque ' + b0(q) + ' de novo.';
            if (!q) return ' Com até ' + b0(cfg.ownMin) + ' ela passa para a regra de sempre (volta para ' + b0(cfg.init) + ' e dobra a cada venda). Se você colocar mais de ' + b0(cfg.ownMin) + ' de novo, ela volta para a regra do inicial seu.';
            if (c.realDb > q + .5) return (c.kept ? ' Como foi entre 23:00 e 6:00, fica assim até a próxima meia-noite; aí ela' : ' À meia-noite ela') + ' volta para o inicial dela (' + b0(q) + ').';
            return ' O inicial dela agora é ' + b0(q) + ' (o valor que você pôs).' };
          if (apexLike) {
            /* o valor bate com um aumento do Apex e entrou venda depois: quase certo que foi o proprio Apex (memoria nao salva). Nao conta como mudanca sua. */
            if (!mem.orig[id]) mem.orig[id] = { base: ls.db, day: B.today };
            mem.lastScale[id] = { at: now, db: c.realDb, from: ls.db };
            logAct(mem, { type: 'scale', cid: id, name: c.name, why: 'O orçamento foi de ' + brl(ls.db) + ' para ' + brl(c.realDb) + ', igual a um aumento do Apex depois de uma venda. Entendo que foi o próprio Apex e não conto como mudança sua.', from: ls.db, to: c.realDb, nums: {} }, 'ok');
          } else if (nightCut) {
            /* baixou depois das 21h30: ele sabe que nesse horario vende pouco. Deixo como esta ate o fim da noite e nao mexo. A volta da meia-noite continua valendo. */
            mem.man[id] = { at: now, k: 'night', from: ls.db, to: c.realDb, until: dayStart(addDay(spDay(now), 1)) }; delete mem.sim[id]; mem.lastScale[id] = { at: now, db: c.realDb, from: ls.db, man: 1, fbp: c.T ? c.T.fbp : 0 };
            logAct(mem, { type: 'manual', cid: id, name: c.name, why: 'Você baixou o orçamento de ' + brl(ls.db) + ' para ' + brl(c.realDb) + ' depois das 21h30. Entendo que nesse horário vende pouco e não mexo mais nessa campanha até o fim da noite.' + (own1 ? ownTail() : c.kept ? ' Fica assim até a próxima meia-noite; aí volta para o inicial (' + brl(cfg.init) + ').' : ''), from: ls.db, to: c.realDb, nums: {} }, 'ok');
          } else {
            mem.man[id] = { at: now, k: 'budget', from: ls.db, to: c.realDb }; delete mem.orig[id]; delete mem.sim[id]; mem.lastScale[id] = { at: now, db: c.realDb, from: ls.db, man: 1, n: c.T ? c.T.fbp : 0, fbp: c.T ? c.T.fbp : 0, day: spDay(now) };
            logAct(mem, { type: 'manual', cid: id, name: c.name, why: 'Você mudou o orçamento de ' + brl(ls.db) + ' para ' + brl(c.realDb) + '. Respeito e espero ' + cfg.graceH + ' horas antes de julgar.' + (own1 ? ownTail() : c.kept ? ' Como foi entre 23:00 e 6:00, fica assim até a próxima meia-noite; aí volta para o inicial (' + brl(cfg.init) + ').' : mem.base[id] && c.realDb > mem.base[id].v + .5 ? ' À meia-noite ela volta para o inicial (' + brl(mem.base[id].v) + ').' : ''), from: ls.db, to: c.realDb, nums: {} }, 'ok');
          }
        }
        mem.lastSet[id] = { db: c.realDb, at: ls && Math.abs(ls.db - c.realDb) <= .5 ? ls.at : now };
      }
    }
    /* no modo observar, as campanhas "viram" o que o Apex teria feito */
    const overlay = BB => { if (!obs) return; for (const c of Object.values(BB.camps)) { const s = mem.sim[c.cid]; if (!s) continue; if (c.meta && Math.abs(s.realDb - c.realDb) <= .5) { c.db = s.db; if (s.off) c.on = false } else delete mem.sim[c.cid] } };
    /* meia-noite: tudo volta ao inicial */
    await doReset(B, mem, cfg, now, obs, io, say, res);
    overlay(B);
    const snapPush = () => { for (const c of Object.values(B.camps)) if (c.on) { const a = mem.snap[c.cid] || (mem.snap[c.cid] = []), l = a[a.length - 1]; if (l && l.d == today && now - l.t < 9.5 * 60000) continue; a.push({ t: now, d: today, sp: c.T.spend, pf: c.T.profit, fb: num(c.T.fbp) }); if (a.length > 30) a.splice(0, a.length - 30) } };
    const dec = decide(B, cfg, mem, now); res.blocked = dec.blocked; res.notes = dec.notes;
    if (dec.blocked) { const k = 'blk:' + spDay(now); if (!mem.alerts[k]) { mem.alerts[k] = 1; await say('⚠️ ' + dec.blocked) } }
    for (const al of dec.alerts) { mem.alerts[al.key + ':' + B.today] = 1; res.alerts.push(al.t); await say('⚠️ ' + al.t) }
    const mapOf = (done) => {
      const M = {};
      for (const c of Object.values(B.camps)) {
        if (!(c.on || (c.T.spend > 0) || mem.sim[c.cid])) continue; const id = c.cid, T = c.T;
        const it = done[id], fl = {}; if (cfg.locked[id]) fl.lock = 1; if (noUtm(mem, id)) fl.utm = 1; if (c.on && c.db > 0 && c.db >= cfg.ask) fl.teto = 1; const mn = mem.man[id]; if (mn && now - mn.at < cfg.graceH * H) fl.man = 1;
        M[id] = { n: c.name || id, db: c.realDb, sim: obs && mem.sim[id] && !mem.sim[id].off ? mem.sim[id].db : null, on: !!c.on, sp: rnd(T.spend), sl: T.main, cpc: rnd(T.cpc), pf: rnd(T.profit), fl, k: it ? it.type : '', from: it ? it.from : null, to: it ? it.to : null, tx: it ? it.why : (dec.idle[id] || ''), st: it ? it.st : '' };
      }
      return M;
    };
    const finish = (done) => { snapPush(); mem.map = mapOf(done || {}); mem.last = { at: now, ok: true, n: Object.values(B.camps).filter(c => c.on).length, acts: res.acted.length, obs: obs ? res.obs.length : 0, observe: obs } };
    let list = dec.actions.filter(a => !(mem.pend || []).some(p => p.a.cid == a.cid && p.a.type == a.type && now < p.exp));
    /* pedidos que voce autorizou (so valem no modo agir) */
    const approved = obs ? [] : (mem.pend || []).filter(p => p.ok && now < p.exp); mem.pend = obs ? (mem.pend || []).filter(p => now < p.exp && !p.no) : (mem.pend || []).filter(p => !p.ok && now < p.exp && !p.no);
    for (const p of approved) list.push(Object.assign({}, p.a, { approved: true }));
    const done = {};
    const needs = list.filter(a => needsAsk(a, cfg) && !a.approved), go = list.filter(a => !needs.includes(a));
    for (const a of needs) {
      const c = B.camps[a.cid], aa = mem.askAt[a.cid];
      if (!obs) { if (aa && !(c && c.ord.some(o => o.main && o.t > aa.at))) continue }
      const txt = a.type == 'scale' ? '"' + a.name + '" bateu o teto de ' + brl(cfg.ask) + ' e vendeu de novo. Posso subir de ' + brl(a.from) + ' para ' + brl(a.to) + '?' : a.type == 'dup' ? 'duplicar "' + a.name + '"' : 'reativar "' + a.name + '"';
      if (obs) { logAct(mem, a, 'obs', { why: a.why + ' (só observando: pediria sua autorização para subir para ' + brl(a.to) + ')' }); res.obs.push(a); done[a.cid] = Object.assign({ st: 'obs' }, a); await say('👀 Só observando. Eu pediria sua autorização: ' + txt) ; continue }
      const id = uid(); mem.pend.push({ id, at: now, exp: now + cfg.askH * H, a }); mem.askAt[a.cid] = { at: now }; res.asked.push(a); done[a.cid] = Object.assign({ st: 'ask' }, a); logAct(mem, a, 'pending', { pid: id }); await say('🔔 ' + cfg.name + ' ' + (a.type == 'scale' ? txt : 'quer ' + txt + '. ' + a.why) + ' Autoriza?', { ask: id });
    }
    if (!go.length) { finish(done); return { mem, res, B } }
    /* ler de novo logo antes de agir */
    let B2 = B; try { const r2 = await io.raw(); if (r2 && r2.ads && r2.orders && !(r2.err && (r2.err.mt || r2.err.ck))) { B2 = build(r2, cfg, clock()); try { const L = lrnMod(); if (L) L.applyProd(mem, B2) } catch (e) { } overlay(B2) } else throw new Error('releitura falhou') } catch (e) { await say('⚠️ ' + cfg.name + ' não conseguiu reler os dados antes de agir. Não mexi em nada.'); mem.last = { at: now, ok: false, err: 'releitura' }; return { mem, res, B } }
    let nScale = 0; const obsLines = [];
    for (const a of go) {
      if (a.type == 'scale' && ++nScale > 8) continue;
      const rv = review(a, B2, cfg, mem, clock());
      let ok2 = rv.ok, why2 = rv.problems.join(' ');
      if (ok2 && io.second && (a.type == 'scale' || a.type == 'dup') && num(a.to) >= cfg.ask * .6) { try { const s = await io.second(a, B2); if (s && s.ok === false) { ok2 = false; why2 = 'A segunda conferência não concordou: ' + String(s.reason || '').slice(0, 160) } } catch (e) { } }
      if (!ok2) { logAct(mem, a, 'denied', { why: a.why + ' (' + (obs ? 'só observando; não faria: ' : 'não fiz: ') + why2 + ')' }); done[a.cid] = Object.assign({ st: 'denied' }, a, { why: 'Revisão cancelou: ' + why2 }); if (!obs) await say('🛑 Cancelei: ' + (a.name || a.cid) + '. ' + why2); continue }
      const c2 = B2.camps[a.cid];
      const verb = a.type == 'pause' ? 'desativaria' : a.type == 'scale' ? 'aumentaria' : a.type == 'down' ? 'diminuiria' : a.type == 'react' ? 'reativaria' : 'duplicaria';
      if (obs) {
        /* so registra o que faria e "vive" nesse mundo de mentira ate voce ligar o Agir */
        logAct(mem, a, 'obs'); res.obs.push(a); done[a.cid] = Object.assign({ st: 'obs' }, a);
        const real = B.camps[a.cid] ? B.camps[a.cid].realDb : 0;
        if (a.type == 'scale' || a.type == 'down') { mem.sim[a.cid] = { db: a.to, realDb: real, at: now }; mem.lastScale[a.cid] = { at: now, db: a.to, from: a.from, n: a.n, day: spDay(now) }; if (a.type == 'scale' && !mem.orig[a.cid]) mem.orig[a.cid] = { base: a.from, day: today }; if (a.type == 'down') mem.downAt[a.cid] = now }
        else if (a.type == 'pause') { mem.sim[a.cid] = { db: B.camps[a.cid].db, realDb: real, at: now, off: 1 }; mem.pausedBy[a.cid] = { at: now, p7: rnd(Object.values(B2.camps[a.cid].d).reduce((q, d) => q + d.profit, 0)), obs: 1 } }
        else if (a.type == 'dup') mem.dupAt[a.cid] = now;
        obsLines.push('• ' + verb + ' "' + (a.name || a.cid) + '"' + (a.type == 'scale' || a.type == 'down' ? ' de ' + brl(a.from) + ' para ' + brl(a.to) : '') + ': ' + a.why);
        continue;
      }
      /* v63.159: confere NA HORA, logo antes de gravar, se o orcamento no Facebook ainda e o que eu li. Se alguem mexeu nesse meio tempo (voce baixou), nao gravo nada por cima. */
      if ((a.type == 'scale' || a.type == 'down') && io.check) {
        let m0 = null; try { m0 = await io.check(a.cid, true) } catch (e) { m0 = null }
        const cur0 = m0 ? num(m0.db) : 0;
        if (!(cur0 > 0) || Math.abs(cur0 - num(a.from)) > 1) {
          const w0 = cur0 > 0 ? 'o orçamento mudou de ' + brl(a.from) + ' para ' + brl(cur0) + ' enquanto eu decidia (alguém mexeu agora). Não gravei nada por cima' : 'não consegui conferir o orçamento atual no Facebook. Não mexi; vejo de novo na próxima checagem';
          logAct(mem, a, 'denied', { why: a.why + ' (não fiz: ' + w0 + '.)' }); done[a.cid] = Object.assign({ st: 'denied' }, a, { why: 'Cancelei: ' + w0 + '.' }); await say('🛑 Cancelei: ' + (a.name || a.cid) + '. ' + w0.charAt(0).toUpperCase() + w0.slice(1) + '.'); continue;
        }
      }
      try {
        let h, newId = '';
        if (a.type == 'pause') await io.set(a.cid, { status: 'PAUSED' });
        else if (a.type == 'react') await io.set(a.cid, { status: 'ACTIVE' });
        else if (a.type == 'scale' || a.type == 'down') await io.set(a.cid, { daily: a.to });
        else if (a.type == 'dup') { newId = await io.copy(a.cid); if (!newId || newId == 'ok') throw new Error('O Facebook não devolveu a cópia'); mem.own[String(newId)] = { top: 0, v: 0, at: clock(), by: 'apex' }; /* v63.161: copia que o Apex faz nunca ganha inicial proprio */ await io.set(newId, { status: 'ACTIVE' }) }
        let conf1 = true; if (io.check && a.type != 'dup') { try { const m = await io.check(a.cid); conf1 = a.type == 'pause' ? m.st != 'ACTIVE' : a.type == 'react' ? m.st == 'ACTIVE' : Math.abs(num(m.db) - a.to) <= 1 } catch (e) { conf1 = true } }
        h = logAct(mem, a, conf1 ? 'ok' : 'unsure', { newId, approved: !!a.approved }); res.acted.push(h); done[a.cid] = Object.assign({ st: 'ok' }, a);
        if (a.type == 'scale' || a.type == 'down') { mem.lastSet[a.cid] = { db: a.to, at: clock() }; if (mem.base[a.cid]) { mem.base[a.cid].cur = a.to; mem.base[a.cid].at = clock() } mem.lastScale[a.cid] = { at: clock(), db: a.to, from: a.from, n: a.n, day: spDay(clock()), fbp: B2.camps[a.cid] ? B2.camps[a.cid].T.fbp : undefined }; if (a.type == 'scale' && !mem.orig[a.cid]) mem.orig[a.cid] = { base: a.from, day: today } }
        if (a.type == 'pause') mem.pausedBy[a.cid] = { at: clock(), p7: rnd(Object.values(B2.camps[a.cid].d).reduce((q, d) => q + d.profit, 0)) };
        if (a.type == 'react') { mem.reac[a.cid] = clock(); delete mem.pausedBy[a.cid] }
        if (a.type == 'scale') mem.watch.push({ cid: a.cid, at: clock(), from: a.from, to: a.to, name: a.name, sp0: B2.camps[a.cid].T.spend });
        if (a.type == 'down') mem.downAt[a.cid] = clock();
        if (a.type == 'dup') mem.dupAt[a.cid] = clock();
        await say((a.type == 'pause' ? '⏸ Desativei' : a.type == 'scale' ? '📈 Aumentei' : a.type == 'down' ? '📉 Diminuí' : a.type == 'react' ? '▶️ Reativei' : '🧬 Dupliquei') + ' "' + (a.name || a.cid) + '"' + (a.type == 'scale' || a.type == 'down' ? ' de ' + brl(a.from) + ' para ' + brl(a.to) : '') + '. ' + a.why + (conf1 ? '' : ' (o Facebook ainda não mostrou a mudança)'));
      } catch (e) { logAct(mem, a, 'fail', { why: a.why + ' (falhou: ' + String(e && e.message || e).slice(0, 120) + ')' }); done[a.cid] = Object.assign({ st: 'fail' }, a); await say('❌ Não consegui ' + (a.type == 'pause' ? 'desativar' : 'alterar') + ' "' + (a.name || a.cid) + '": ' + String(e && e.message || e).slice(0, 140)) }
    }
    if (obsLines.length) await say('👀 Só observando (não mexi em nada). Eu faria:\n' + obsLines.slice(0, 12).join('\n'));
    /* depois de aumentar: se piorou, volta (so agindo de verdade) */
    const keep = [];
    for (const w of obs ? [] : mem.watch) {
      const c = B.camps[w.cid]; if (!c || clock() - w.at > 8 * H || !c.on) continue;
      if (clock() - w.at < 45 * 60000) { keep.push(w); continue }
      const m = c.ord.filter(o => o.t > w.at && o.main).length, sp = c.T.spend, L = limFor(cfg, mem, c.prod);
      if (m == 0 && sp - (w.sp0 || 0) >= L * 1.5 && !cfg.locked[w.cid] && w.from < c.realDb) {
        /* v63.159: so volta se o orcamento ainda e exatamente o que eu pus naquele aumento (conferido na hora). Se voce ou outro aumento mudou depois, nao gravo por cima. */
        let cur1 = c.realDb; if (io.check) { try { const m1 = await io.check(w.cid, true); cur1 = m1 ? num(m1.db) : 0 } catch (e) { cur1 = 0 } }
        if (Math.abs(cur1 - num(w.to)) > 1) { keep.push(w); continue }
        if (w.from < ownOf(mem, w.cid) - .5) { continue }   /* v63.161: nunca volto para um valor abaixo do inicial dele (ele subiu o inicial depois daquele aumento) */
        try { await io.set(w.cid, { daily: w.from }); mem.downAt[w.cid] = clock(); mem.lastSet[w.cid] = { db: w.from, at: clock() }; if (mem.base[w.cid]) { mem.base[w.cid].cur = w.from; mem.base[w.cid].at = clock() } mem.lastScale[w.cid] = { at: clock(), db: w.from, from: w.to }; logAct(mem, { type: 'down', cid: w.cid, name: w.name, from: w.to, to: w.from, why: 'Depois de subir o orçamento não entrou venda. Voltei para ' + brl(w.from) + '.', nums: {}, prod: c.prod }, 'ok', { revert: 1 }); await say('↩️ Voltei "' + (w.name || w.cid) + '" para ' + brl(w.from) + ': depois do aumento não vendeu.') } catch (e) { keep.push(w) }
      } else keep.push(w);
    }
    if (!obs) mem.watch = keep;
    finish(done);
    return { mem, res, B };
  }

  return { friendlyErr, fixOrders, applyEvent, DEF, conf, mem0, memFix, build, decide, review, needsAsk, cycle, evaluate, addLesson, logAct, undoOf, limFor, cumShare, hoursLessons, brl, spDay, addDay, hourSP, minSP, uid, isMain, rnd, info, utChk, utmFrom, stepUp, nextHours, lateNow, winOf, inNight, ownStep, dayStart, downPlan, ownOf, ownWait, iniOf, ownHand, ownReplay, ownScan, OWN_FROM };
});
