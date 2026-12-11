/* Apex: leitura de dados (Facebook + Cakto) e acoes, fora do app. Usado pela nuvem. */
const SLX = require('./trkx.js');
const spDay = s => s ? new Date(s).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }) : '';
const addDay = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
const slp = ms => new Promise(r => setTimeout(r, ms));

async function jf(url, opt) {
  const r = await fetch(url, opt), t = await r.text(); let j = null; try { j = JSON.parse(t) } catch { }
  if (!r.ok) { const e = new Error((j && ((j.error && (j.error.message || j.error)) || j.detail || j.message)) || t.slice(0, 160) || ('Erro ' + r.status)); e.status = r.status; throw e }
  return j;
}
const PAIDLIKE = new Set(['paid', 'refund_requested', 'prechargeback', 'in_protest', 'med']);
const ckGross = o => { const b = +o.baseAmount || 0; const a = b > 0 ? Math.max(0, b - (+o.discount || 0)) : (o.amount == null || o.amount === '' ? NaN : +o.amount); return a > 0 ? Math.round(a * 100) / 100 : 0 };
const ckFees = o => { const cm = Array.isArray(o.commissions) ? o.commissions.filter(c => c && String(c.type || 'producer') == 'producer' && c.commissionValue != null) : []; if (cm.length) { const v = cm.reduce((a, c) => a + (+c.commissionValue || 0), 0); return Math.max(0, Math.round((ckGross(o) - v) * 100) / 100) } return +o.fees || 0 };
const ckAmt = o => Math.max(0, Math.round((ckGross(o) - ckFees(o)) * 100) / 100);
const ckMap = o => { const s0 = String(o.status || '').toLowerCase(), paidAt = o.paidAt || null, like = PAIDLIKE.has(s0) && (s0 == 'paid' || paidAt); return { id: o.id, st: s0 == 'refund_requested' ? 'refunded' : like ? 'paid' : s0, amount: ckAmt(o), fees: ckFees(o), created: o.createdAt, paid: paidAt, refunded: o.refundedAt || o.refundRequestedAt || (s0 == 'refund_requested' ? paidAt || o.createdAt : null), offer: String(o.offer_type || '').toLowerCase(), parent: String(o.parent_order || o.parentOrder || (o.parent && (o.parent.refId || o.parent.id)) || ''), prod: (o.product && o.product.name) || '', camp: o.utm_campaign || '', cont: o.utm_content || '' } };

function make(env, opt) {
  opt = opt || {};
  const FB = opt.fb || env.SL_META_URL || 'https://graph.facebook.com', CK = opt.ck || env.SL_CAKTO_URL || 'https://api.cakto.com.br';
  const tok = String(env.FB_TOKEN || '').trim(), ver = String(env.FB_VER || '').trim() || 'v25.0', accts = String(env.FB_ACCT || '').split(/[,;\s]+/).filter(Boolean);
  const X = SLX(jf, { fb: FB });
  let ckT = null;
  let ckLast = null;
  async function ckToken() { ckLast = 1; if (ckT && ckT.exp > Date.now() + 60000) return ckT.t; let j; try { j = await jf(CK + '/public_api/token/', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: String(env.CK_ID || '').trim(), client_secret: String(env.CK_SEC || '').trim() }).toString() }) } catch (e) { e.step = 'token'; throw e } if (!j || !j.access_token) { const e = new Error('a Cakto não devolveu o token de acesso'); e.step = 'token'; throw e } ckT = { t: j.access_token, exp: Date.now() + (j.expires_in || 36000) * 1000 }; return ckT.t }
  function ckNorm(u) { try { const x = new URL(u, CK), b = new URL(CK); if (x.host === b.host || /cakto\.com/i.test(x.host)) { x.protocol = b.protocol; x.host = b.host } return x.href } catch (e) { return u } }
  async function ckHit(url, H) { let u = ckNorm(url); for (let hop = 0; hop < 5; hop++) { const r = await fetch(u, { headers: H, redirect: 'manual' }), loc = r.headers.get('location'); if (r.status >= 300 && r.status < 400 && loc) { u = ckNorm(new URL(loc, u).href); continue } const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch (e) { } if (!r.ok) { const d = (j && (j.detail || j.message || (j.error && (j.error.message || j.error)))) || t.slice(0, 160) || ('Erro ' + r.status); const e = new Error(String(d)); e.status = r.status; e.step = 'orders'; throw e } return j } const e = new Error('redirecionamentos demais'); e.step = 'orders'; throw e }
  async function ckGet(url, H) { let err, again = 0; for (let t = 0; t < 4; t++) { try { return await ckHit(url, H) } catch (e) { err = e; if (e.status == 401 && !again++) { ckT = null; H.Authorization = 'Bearer ' + await ckToken(); t--; continue } if (!(e.status == 429 || e.status >= 500 || !e.status)) throw e; await slp(700 * (t + 1)) } } throw err }
  function ckMsg(e) { const m = String((e && e.message) || e) + (e && e.status ? ' · erro ' + e.status : ''); if (e && e.step == 'token') return 'A Cakto não aceitou o client_id e o client_secret (' + m + ').'; if (e && e.step == 'orders' && (e.status == 401 || e.status == 403)) return 'A Cakto aceitou a chave, mas recusou a leitura dos pedidos (' + m + '). Marque as permissões Leitura e Pedido.'; return m }
  async function orders(from) {
    const H = { Authorization: 'Bearer ' + await ckToken() }, stop = addDay(from, -6), seen = new Map();
    const walk = async (url, brk) => { let p = 0; while (url && p++ < 120) { const j = await ckGet(url, H); for (const o of j.results || []) { if (brk && spDay(o.createdAt) < stop) return; if (o.id != null && !seen.has(o.id)) seen.set(o.id, ckMap(o)) } url = j.next || null } };
    await walk(CK + '/public_api/orders/?limit=100&ordering=-createdAt', true);
    try { await walk(CK + '/public_api/orders/?limit=100&ordering=-paidAt&status=paid,refund_requested,prechargeback,in_protest,MED&paidAt__gte=' + encodeURIComponent(from + 'T00:00:00-03:00'), false) } catch (e) { }
    const XT = '&offer_type=' + encodeURIComponent('orderbump,upsell,downsell');
    try { await walk(CK + '/public_api/orders/?limit=100&ordering=-createdAt' + XT + '&createdAt__gte=' + encodeURIComponent(stop + 'T00:00:00-03:00'), true) } catch (e) { }
    try { await walk(CK + '/public_api/orders/?limit=100&ordering=-paidAt&status=paid,refund_requested,prechargeback,in_protest,MED' + XT + '&paidAt__gte=' + encodeURIComponent(from + 'T00:00:00-03:00'), false) } catch (e) { }
    return [...seen.values()];
  }
  async function raw() {
    const R = { ads: null, orders: null, meta: {}, err: {} }, today = spDay(Date.now());
    if (!tok || !accts.length) R.err.mt = 'Faltam o token e o ID da conta do Facebook.';
    else { try { R.ads = []; for (const a of accts) { R.ads.push(...await X.metaRows(tok, a, addDay(today, -7), today, ver, 'c')); Object.assign(R.meta, await X.metaList(tok, a, ver, 'c')) } } catch (e) { R.ads = null; R.err.mt = (/token|OAuth|session|expired|190/i.test(e.message || '') ? 'O token do Facebook venceu ou é inválido. ' : '') + String(e.message || e) } }
    if (!env.CK_ID || !env.CK_SEC) R.err.ck = 'Faltam o client_id e o client_secret da Cakto.';
    else { try { R.orders = await orders(addDay(today, -8)) } catch (e) { R.err.ck = ckMsg(e) } }
    return R;
  }
  const set = (id, ch) => X.metaSet(tok, ver, String(id), ch).then(ok => { if (!ok) throw new Error('O Facebook não confirmou'); return true });
  const copy = id => X.metaCopy(tok, ver, String(id), 'c');
  const check = async id => { const j = await jf(FB + '/' + ver + '/' + encodeURIComponent(id) + '?' + new URLSearchParams({ fields: 'status,effective_status,daily_budget', access_token: tok })); return { st: j.status, eff: j.effective_status, db: j.daily_budget ? (+j.daily_budget) / 100 : 0 } };
  async function utm() { const out = {}; for (const a of accts) Object.assign(out, await X.metaUtm(tok, a, ver)); return out }
  return { raw, set, copy, check, utm, X };
}
module.exports = { make, jf, spDay, addDay };
