/* Guarda do Shark Lab (v63.152).
   Confere, SEM MEXER EM NADA, se o que esta no ar e o que os anuncios apontam continua certo, e devolve uma lista de avisos em portugues simples.
   Motor puro: recebe as paginas publicadas, os anuncios ativos e uma funcao get(url) -> {status, location, body} | {err}.
   Roda no computador (main.js, canal "guard") e na nuvem (apexcloud.js, de hora em hora, avisa pelo Telegram). So le: nunca publica, pausa ou altera nada. */
'use strict';
const SLUG = /^[A-Za-z0-9_][A-Za-z0-9_-]*(?:\/[A-Za-z0-9_-]+)*$/;
const OLDCODE = 'history.replaceState(history.state,"","/"+q+location.hash)';
const hostOf = h => String(h || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');
const pathOf = p => { let s = String(p || ''); try { s = decodeURIComponent(s) } catch (e) { } return s.replace(/\/index\.html?$/i, '/').replace(/^\/+|\/+$/g, '') };
const originOf = d => { const s = String(d || '').trim(); return (/^https?:\/\//i.test(s) ? s : 'https://' + s).replace(/^(https?:\/\/[^/]+).*$/i, '$1') };
const parse = u => { try { return new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u) } catch (e) { return null } };
const markOf = b => { const m = String(b || '').match(/sl-pub:(\w+)/g); return m ? m[m.length - 1].slice(7) : '' };
const titleOf = b => ((/<title[^>]*>([^<]*)/i.exec(String(b || '')) || [])[1] || '').replace(/\s+/g, ' ').trim().slice(0, 70);
const addrOf = (d, p) => hostOf(d) + (p ? '/' + p : '');
/* site de fora: so e problema quando o endereco nao existe ou o servidor caiu (401/403/429 costuma ser protecao contra robo, nao defeito) */
const extBad = r => !!r.err || r.status == 404 || r.status == 410 || r.status >= 500;
const plural = (n, a, b) => n + ' ' + (n == 1 ? a : b);
const namesOf = (L, max) => { const u = [...new Set(L.map(x => String(x || '').trim()).filter(Boolean))]; return u.slice(0, max || 3).map(x => '“' + x.slice(0, 60) + '”').join(', ') + (u.length > (max || 3) ? ' e mais ' + (u.length - (max || 3)) : '') };
/* destinos do botao de 1 clique da Cakto escritos na pagina que esta no ar */
function caktoUrls(body) {
  const acc = [], rej = [], s = String(body || '');
  for (const t of s.match(/<cakto-upsell-(?:accept|reject)\b[^>]*>/gi) || []) {
    const a = /\bupsell-accept-url\s*=\s*"([^"]*)"/i.exec(t), r = /\bupsell-reject-url\s*=\s*"([^"]*)"/i.exec(t);
    if (a && a[1].trim() && /^<cakto-upsell-accept/i.test(t)) acc.push(a[1].trim());
    if (r && r[1].trim()) rej.push(r[1].trim());
  }
  return { acc: [...new Set(acc)], rej: [...new Set(rej)] };
}

async function follow(get, url, max) {
  let u = url; const hops = [];
  for (let i = 0; i <= (max || 6); i++) {
    let r; try { r = await get(u) } catch (e) { r = { err: String(e && e.message || e) } }
    if (!r || r.err) return { err: (r && r.err) || 'sem resposta', url: u, hops };
    if (r.status >= 300 && r.status < 400 && r.location) { let n; try { n = new URL(r.location, u).href } catch (e) { return { status: r.status, url: u, body: '', hops } } hops.push(n); u = n; continue }
    return { status: r.status, url: u, body: String(r.body || ''), hops };
  }
  return { err: 'redirecionamento sem fim', url: u, hops, loop: 1 };
}
async function pool(list, n, fn) { let i = 0; const run = async () => { while (i < list.length) { const k = i++; try { await fn(list[k], k) } catch (e) { } } }; await Promise.all(Array.from({ length: Math.min(n, list.length) }, run)) }

/* I = { pages:[{id,name,domain,path,role,lite}], ads:[{id,name,camp,links:[]}]|null, adsErr, get, wait, now, hosts:[dominios seus mesmo sem pagina] }
   devolve { at, took, n:{pages,ads,links}, probs:[{k,sev:'err'|'warn',t,d,fix:{a,id,dom,url},ads}] } */
async function run(I) {
  const t0 = Date.now(), get = I.get, wait = I.wait || (ms => new Promise(r => setTimeout(r, ms))), stamp = (I.now || t0).toString(36) + Math.random().toString(36).slice(2, 6);
  const probs = [], seen = new Set(), add = p => { if (!seen.has(p.k)) { seen.add(p.k); probs.push(p) } };
  const net = { ok: 0, err: 0 };
  const open = async u => { let r = await follow(get, u); if (r.err && !r.loop) { await wait(I.retryMs == null ? 2500 : I.retryMs); r = await follow(get, u) } if (r.err && !r.loop) net.err++; else net.ok++; return r };
  const bust = u => u + (u.indexOf('?') < 0 ? '?' : '&') + 'slg=' + stamp;
  const pages = (I.pages || []).filter(p => p && p.domain).map(p => Object.assign({}, p, { h: hostOf(p.domain), p: pathOf(p.path), o: originOf(p.domain) }));
  const byKey = new Map(); for (const p of pages) if (!byKey.has(p.h + '/' + p.p)) byKey.set(p.h + '/' + p.p, p);
  const myHosts = new Set([...pages.map(p => p.h), ...(I.hosts || []).map(hostOf)]);
  /* ---- anuncios: junta por destino ---- */
  const tg = new Map(); let nLinks = 0;
  for (const a of I.ads || []) for (const l of [...new Set(a.links || [])]) { const u = parse(l); if (!u || !/^https?:$/.test(u.protocol)) continue; const k = hostOf(u.host) + '/' + pathOf(u.pathname); if (!tg.has(k)) { tg.set(k, { h: hostOf(u.host), p: pathOf(u.pathname), url: l, ads: [] }); nLinks++ } const T = tg.get(k); if (!T.ads.some(x => x.id == a.id)) T.ads.push(a) }
  const adsFor = p => (tg.get(p.h + '/' + p.p) || { ads: [] }).ads;
  if (I.ads == null && I.adsErr) add({ k: 'meta', sev: 'warn', t: 'Não consegui ler seus anúncios', d: String(I.adsErr).slice(0, 200) + ' Sem isso não dá para conferir para onde eles mandam.', fix: { a: 'cfg' } });
  /* ---- cada pagina publicada ---- */
  const st = new Map(), wrongDone = new Set();
  await pool(pages.filter(p => byKey.get(p.h + '/' + p.p) === p), 4, async P => {
    const S = { ok: false, tok: '', live: '', body: '' }; st.set(P.h + '/' + P.p, S);
    const base = P.o + (P.p ? '/' + P.p : ''), addr = addrOf(P.domain, P.p), nm = P.name || addr, A = adsFor(P), nA = A.length, tail = nA ? ' Tem ' + plural(nA, 'anúncio rodando', 'anúncios rodando') + ' para ela.' : '', k = 'pg:' + (P.id || addr) + ':';
    /* vermelho (erro) = esta custando dinheiro agora: pagina fora do ar, ou qualquer defeito numa pagina que tem anuncio rodando. O resto e amarelo (aviso). */
    const E = (code, t, d, fix, warn) => add({ k: k + code, sev: warn && !nA ? 'warn' : 'err', t, d: d + tail, fix: Object.assign({ id: P.id, dom: P.h, url: base + '/' }, fix), ads: nA });
    const r = await open(bust(base + '/'));
    if (r.err) return E('down', '“' + nm + '” não está abrindo', addr + ' não respondeu (' + r.err + ').', { a: 'open' });
    if (r.status != 200) return E('down', '“' + nm + '” não está abrindo', addr + ' respondeu erro ' + r.status + '.', { a: r.status == 404 ? 'repub' : 'open' });
    const f = parse(r.url);
    if (!f || hostOf(f.host) != P.h || pathOf(f.pathname) != P.p) return E('moved', '“' + nm + '” está mandando para outro endereço', 'Quem abre ' + addr + ' vai parar em ' + (f ? addrOf(f.host, pathOf(f.pathname)) : r.url) + '.', { a: 'open' }, 1);
    S.body = r.body; S.live = markOf(r.body);
    if (P.lite) { S.ok = true; return } /* etapa de funil publicado inteiro: so confere se abre no endereco certo */
    const j = await open(bust(base + '/_sl_pub.json')); try { if (j.status == 200) S.tok = String(JSON.parse(j.body).token || '') } catch (e) { }
    const ttl = titleOf(r.body);
    if (!S.tok) return E('nopub', '“' + nm + '” não está publicada no endereço dela', 'Em ' + addr + ' não achei a publicação do Shark Lab' + (ttl ? '; o que aparece lá é “' + ttl + '”' : '') + '. Publicar de novo resolve.', { a: 'repub' }, 1);
    if (!S.live) return E('other', '“' + nm + '” está mostrando outra página', 'Em ' + addr + ' aparece ' + (ttl ? '“' + ttl + '”' : 'uma página') + ' que não é a publicada pelo Shark Lab. Publicar de novo resolve.', { a: 'repub' }, 1);
    if (S.live != S.tok) { await wait(I.retryMs == null ? 4000 : I.retryMs); const r2 = await open(bust(base + '/') + 'b'); if (!r2.err && r2.status == 200 && markOf(r2.body) == S.tok) { S.body = r2.body; S.live = S.tok } else return E('stale', '“' + nm + '” ainda mostra a versão antiga', 'O endereço ' + addr + ' não está mostrando a última publicação. Se continuar assim em alguns minutos, publique de novo.', { a: 'repub' }, 1) }
    S.ok = true;
    if (S.body.indexOf(OLDCODE) >= 0) E('oldcode', '“' + nm + '” foi publicada antes da correção do endereço', 'Quem recarregar a página enquanto ela abre pode cair na página inicial do domínio. Publicar de novo resolve.', { a: 'repub' }, 1);
    if (P.p && SLUG.test(P.p)) {
      if (S.body.indexOf('"sl=' + P.p + '"+location.hash)') >= 0) { const g = await open(P.o + '/?slg=' + stamp + '&sl=' + P.p); if (!(g.status == 200 && markOf(g.body) == S.tok)) add({ k: 'prov:' + P.h, sev: nA ? 'err' : 'warn', t: 'Proteção do endereço desligada em ' + P.h, d: 'Se alguém recarregar “' + nm + '” enquanto ela abre, pode cair em outra página.' + tail, fix: { a: 'rules', dom: P.h }, ads: nA }) }
      if (!wrongDone.has(P.h)) { wrongDone.add(P.h); const w = await open(base + '/sl-guarda-' + stamp); if (!(w.status == 200 && markOf(w.body) == S.tok)) add({ k: 'wrong:' + P.h, sev: 'warn', t: 'Endereço errado em ' + P.h + ' não volta para a página', d: 'Ex.: ' + addr + '/qualquer-coisa ' + (w.err ? 'não abre' : w.status == 200 ? 'mostra ' + (titleOf(w.body) ? '“' + titleOf(w.body) + '”' : 'outra página') : 'dá erro ' + w.status) + ' em vez de voltar para “' + nm + '”.', fix: { a: 'rules', dom: P.h } }) }
    }
  });
  /* ---- caminho do funil (1 clique da Cakto), lido da pagina que esta no ar ---- */
  for (const P of pages) {
    const S = st.get(P.h + '/' + P.p); if (!S || !S.ok || byKey.get(P.h + '/' + P.p) !== P) continue;
    const U = caktoUrls(S.body), nm = P.name || addrOf(P.domain, P.p);
    for (const [kind, list] of [['acc', U.acc], ['rej', U.rej]]) for (const u of list) {
      if (u == 'members_area') continue; const x = parse(u), verb = kind == 'acc' ? 'compra' : 'recusa'; if (!x) { add({ k: 'flow:' + P.id + ':' + kind + ':bad', sev: 'err', t: 'Botão do “' + nm + '” com destino inválido', d: 'Quem ' + verb + ' é mandado para “' + String(u).slice(0, 80) + '”, que não é um endereço.', fix: { a: 'edit', id: P.id } }); continue }
      const h = hostOf(x.host), p = pathOf(x.pathname), T = byKey.get(h + '/' + p), to = addrOf(h, p);
      if (T) { const TS = st.get(h + '/' + p); if (TS && !TS.ok) add({ k: 'flow:' + P.id + ':' + kind + ':down', sev: 'err', t: 'Botão do “' + nm + '” manda para uma página com problema', d: 'Quem ' + verb + ' vai para “' + (T.name || to) + '”, que não está abrindo direito.', fix: { a: 'edit', id: P.id } }); else if (kind == 'acc' && T.role == 'down') add({ k: 'flow:' + P.id + ':acc:downsell', sev: 'warn', t: 'Confira o caminho do “' + nm + '”', d: 'Quem COMPRA vai para “' + (T.name || to) + '”, que é um downsell. O normal é ir para o próximo upsell ou para a área de membros.', fix: { a: 'edit', id: P.id } }) }
      else if (myHosts.has(h)) add({ k: 'flow:' + P.id + ':' + kind + ':lost', sev: 'err', t: 'Botão do “' + nm + '” manda para uma página que não existe', d: 'Quem ' + verb + ' vai para ' + to + ', que não é uma página publicada.', fix: { a: 'edit', id: P.id } });
      else { const r = await open(u); if (extBad(r)) add({ k: 'flow:' + P.id + ':' + kind + ':ext', sev: 'err', t: 'Botão do “' + nm + '” manda para um link que não abre', d: 'Quem ' + verb + ' vai para ' + to + ' (' + (r.err || 'erro ' + r.status) + ').', fix: { a: 'edit', id: P.id } }) }
    }
  }
  /* ---- anuncios que nao apontam para uma pagina sua ---- */
  await pool([...tg.values()].filter(T => !byKey.has(T.h + '/' + T.p)), 4, async T => {
    const to = addrOf(T.h, T.p), who = namesOf(T.ads.map(a => a.name)), n = T.ads.length, ids = T.ads.map(a => a.id);
    const r = await open(T.url);
    if (myHosts.has(T.h)) { const what = r.err ? 'não abre' : r.status != 200 ? 'dá erro ' + r.status : titleOf(r.body) ? 'abre “' + titleOf(r.body) + '”' : 'abre outra página'; return add({ k: 'ad:lost:' + to, sev: 'err', t: plural(n, 'anúncio mandando', 'anúncios mandando') + ' para um endereço que não é página sua', d: who + ' → ' + (T.p ? to : to + ' (só o domínio, sem o nome da página)') + ', que ' + what + '.', fix: { a: 'ads', ids, url: T.url }, ads: n }) }
    if (extBad(r)) return add({ k: 'ad:down:' + to, sev: 'err', t: plural(n, 'anúncio mandando', 'anúncios mandando') + ' para um link que não abre', d: who + ' → ' + to + ' (' + (r.err || 'erro ' + r.status) + ').', fix: { a: 'ads', ids, url: T.url }, ads: n });
    const f = parse(r.url); if (f && hostOf(f.host) != T.h) add({ k: 'ad:moved:' + to, sev: 'warn', t: plural(n, 'anúncio vai', 'anúncios vão') + ' parar em outro site', d: who + ' → ' + to + ', que redireciona para ' + hostOf(f.host) + '.', fix: { a: 'ads', ids, url: T.url }, ads: n });
  });
  probs.sort((a, b) => (a.sev == 'err' ? 0 : 1) - (b.sev == 'err' ? 0 : 1) || (b.ads || 0) - (a.ads || 0));
  return { at: I.now || t0, took: Date.now() - t0, n: { pages: byKey.size, ads: (I.ads || []).length, links: nLinks }, net, probs };
}

/* leitura simples para Node (computador e nuvem): nao segue redirecionamento sozinho, corta em 3 MB, 12 s */
function nodeGet(url, ms) {
  return new Promise(res => {
    try {
      const U = new URL(url), M = require(U.protocol == 'http:' ? 'http' : 'https');
      const rq = M.get(U, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36', accept: 'text/html,*/*', 'accept-encoding': 'identity', 'cache-control': 'no-cache' }, timeout: ms || 12000 }, r => {
        if (r.statusCode >= 300 && r.statusCode < 400) { r.resume(); return res({ status: r.statusCode, location: String(r.headers.location || ''), body: '' }) }
        const ch = []; let n = 0; r.on('data', b => { n += b.length; if (n < 3e6) ch.push(b) }); r.on('end', () => res({ status: r.statusCode, location: '', body: Buffer.concat(ch).toString('utf8') })); r.on('error', e => res({ err: String(e.code || e.message || e) }));
      });
      rq.on('timeout', () => { rq.destroy(); res({ err: 'demorou demais' }) });
      rq.on('error', e => res({ err: e.code == 'ENOTFOUND' ? 'endereço não encontrado' : e.code == 'ECONNREFUSED' ? 'conexão recusada' : /certificate|CERT/i.test(String(e.code || e.message)) ? 'certificado de segurança com problema' : String(e.code || e.message || e) }));
    } catch (e) { res({ err: 'endereço inválido' }) }
  });
}
/* texto curto para o Telegram */
function text(R, max) { const L = (R.probs || []).filter(p => p.sev == 'err').slice(0, max || 6); if (!L.length) return ''; return '🛡 Guarda do Shark Lab: ' + plural(L.length, 'problema', 'problemas') + '\n\n' + L.map(p => '• ' + p.t + '\n  ' + p.d).join('\n\n') }
module.exports = { run, follow, nodeGet, text, caktoUrls, markOf, titleOf, hostOf, pathOf, OLDCODE };
