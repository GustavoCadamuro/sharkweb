/* Apex na nuvem (GitHub Actions). Roda a cada hora, mesmo com o computador desligado.
   Le config.json e events.json (escritos pelo app), escreve memory.json. */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const APX = require('./apex.js'), IO = require('./apexio.js');
const E = process.env, ROOT = E.APEX_DIR || path.join(process.cwd(), 'apex');
const rd = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')) } catch { return d } };
const wr = (f, o) => { fs.mkdirSync(ROOT, { recursive: true }); fs.writeFileSync(path.join(ROOT, f), JSON.stringify(o, null, 1)) };
const TGU = E.SL_TG_URL || 'https://api.telegram.org';

/* ---------- Telegram ---------- */
async function tg(method, body) {
  if (!E.TG_TOKEN) return null;
  try { const r = await fetch(TGU + '/bot' + E.TG_TOKEN + '/' + method, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }); return await r.json().catch(() => null) } catch (e) { return null }
}
const tgSend = (text, ask) => E.TG_CHAT ? tg('sendMessage', Object.assign({ chat_id: E.TG_CHAT, text: String(text).slice(0, 3900) }, ask ? { reply_markup: { inline_keyboard: [[{ text: '✅ Autorizar', callback_data: 'ok:' + ask }, { text: '❌ Negar', callback_data: 'no:' + ask }]] } } : {})) : null;

/* ---------- Claude (so quando precisa) ---------- */
function claude(prompt, system, ms) {
  if (!E.CLAUDE_CODE_OAUTH_TOKEN) return null;
  try {
    const bin = E.APEX_CLAUDE || 'claude';
    if (!E.APEX_CLAUDE) { const w = cp.spawnSync(bin, ['--version'], { encoding: 'utf8' }); if (w.error || w.status) cp.spawnSync('npm', ['install', '-g', '@anthropic-ai/claude-code'], { stdio: 'ignore', timeout: 240000 }) }
    const r = cp.spawnSync(bin, ['-p', '--output-format', 'text', '--max-turns', '2', '--append-system-prompt', system || ''], { input: prompt, encoding: 'utf8', timeout: ms || 150000, env: Object.assign({}, E) });
    if (r.status !== 0 || !String(r.stdout || '').trim()) return null;
    return String(r.stdout).trim();
  } catch (e) { return null }
}
const jparse = t => { try { const m = /\{[\s\S]*\}/.exec(String(t || '')); return m ? JSON.parse(m[0]) : null } catch { return null } };

/* chamado pouco antes da meia-noite: espera virar o dia para voltar os orcamentos na hora certa */
async function waitMidnight() {
  const n = Date.now(), ms = APX.dayStart(APX.addDay(APX.spDay(n), 1)) - n, c = APX.conf(rd('config.json', {})), m = rd('memory.json', {});
  if (!E.GITHUB_RUN_NUMBER || !c.on || ms <= 0 || ms > 6 * 60000 || (m.pc && n - m.pc.at < 8 * 60000)) return;
  await new Promise(r => setTimeout(r, ms + 8000));
}
async function main() {
  await waitMidnight();
  const now = Date.now(), cfg = APX.conf(rd('config.json', {})), mem = APX.memFix(rd('memory.json', {}));
  if (!cfg.on && !mem.last) { console.log('Apex desligado'); }
  /* eventos do app */
  const evs = rd('events.json', []); const seen = new Set(mem.seen || []);
  for (const ev of Array.isArray(evs) ? evs : []) {
    if (!ev || !ev.id || seen.has(ev.id)) continue; seen.add(ev.id);
    APX.applyEvent(mem, ev, now);
  }
  mem.seen = [...seen].slice(-300);
  /* respostas do Telegram */
  const chat = String(E.TG_CHAT || '');
  if (E.TG_TOKEN && chat) {
    const u = await tg('getUpdates', { offset: (mem.tgOff || 0) + 1, timeout: 0, allowed_updates: ['callback_query', 'message'] });
    for (const up of (u && u.result) || []) {
      mem.tgOff = Math.max(mem.tgOff || 0, up.update_id);
      const cq = up.callback_query, ms = up.message;
      if (cq && cq.message && String(cq.message.chat.id) == chat) {
        const m = /^(ok|no):(.+)$/.exec(cq.data || ''); const p = m && mem.pend.find(x => x.id == m[2]);
        if (p && now < p.exp) { if (m[1] == 'ok') p.ok = true; else p.no = true; await tg('answerCallbackQuery', { callback_query_id: cq.id, text: m[1] == 'ok' ? 'Autorizado' : 'Negado' }) }
        else await tg('answerCallbackQuery', { callback_query_id: cq.id, text: 'Esse pedido já passou.' });
      } else if (ms && ms.text && String(ms.chat.id) == chat) {
        const t = ms.text.trim().toLowerCase();
        if (/^\/?(pausar tudo|pausartudo|pausar)$/.test(t)) mem.cmd = 'panic';
        else if (/^\/?(ligar|ligar apex)$/.test(t)) { mem.off = false; await tgSend('Ligado. Vou seguir as regras.') }
        else if (/^\/?(desligar|desligar apex)$/.test(t)) { mem.off = true; await tgSend('Desligado. Não vou mexer em nada.') }
        else if (/^\/?(status|oi|start)$/.test(t)) mem.cmd = 'status';
        else if (/^\/?info$/.test(t)) mem.cmd = 'info';
        else { const m2 = /^\/?(pausar|desativar|desativa|ativar|reativar|ativa)\s+(.{2,80})$/.exec(t); if (m2) { mem.cmd2 = mem.cmd2 || []; mem.cmd2.push({ op: /^(pausar|desativar|desativa)$/.test(m2[1]) ? 'PAUSED' : 'ACTIVE', q: m2[2].trim() }) } }
      }
    }
  }
  const io = IO.make(E);
  const live = Object.assign({}, cfg, { on: cfg.on && !mem.off });
  const ioc = {
    src: 'nuvem', raw: io.raw, set: io.set, copy: io.copy, check: io.check, utm: io.utm, who: io.who, born: io.born,
    notify: async (t, o) => { await tgSend(t, o && o.ask) },
    second: async a => {
      const r = claude('Você é o revisor independente de um gestor de tráfego. Procure erros nesta decisão antes de ela ser executada. Seja rigoroso e curto.\nDecisão: ' + JSON.stringify({ tipo: a.type, campanha: a.name, orcamento_de: a.from, para: a.to, numeros: a.nums, motivo: a.why }) + '\nRegras: só aumentar quando entrou venda nova da oferta principal; abaixo de R$60 pode dobrar; acima disso o CPC decide o tamanho; nunca mais que o dobro de uma vez; acima de R$120 o custo por venda tem que ficar até R$' + (cfg.cpaMax * 1.2).toFixed(0) + '. Desativar só se ontem não vendeu e hoje gastou o limite sem vender.\nResponda só com JSON: {"ok":true|false,"reason":"uma frase"}', 'Responda somente JSON.', 90000);
      const j = jparse(r); return j && typeof j.ok == 'boolean' ? j : null;
    }
  };
  if (mem.cmd == 'panic') {
    mem.cmd = ''; let list = [];
    try { const R = await io.raw(); const B = APX.build(R, cfg, now); for (const c of Object.values(B.camps)) if (c.on) { try { await io.set(c.cid, { status: 'PAUSED' }); list.push(c.cid) } catch (e) { } } } catch (e) { }
    mem.off = true; const h = APX.logAct(mem, { type: 'panic', cid: '', name: 'Todas as campanhas', why: 'Você mandou pausar tudo pelo Telegram.' }, 'ok', { list }); h.list = list;
    await tgSend('⏸ Pausei ' + list.length + ' campanha(s) e desliguei o Apex.');
  } else {
    /* computador aberto vigia mais rápido: a nuvem só fica de reserva */
    const pcOn = mem.pc && now - mem.pc.at < Math.max(12, 2.5 * (mem.pc.every || 5)) * 60000 && !(APX.spDay(mem.pc.at) != APX.spDay(now) && now - APX.dayStart(APX.spDay(now)) > 3 * 60000); /* virou o dia e o computador nao apareceu: a nuvem faz a volta */
    const out = pcOn ? { mem, res: {}, B: null } : await APX.cycle(ioc, live, mem, now);
    Object.assign(mem, out.mem);
    if (mem.cmd == 'status') { mem.cmd = ''; const l = mem.last || {}; await tgSend(cfg.name + ' está ' + (live.on ? (live.observe === false ? 'agindo' : 'só observando') : 'desligado') + '. ' + (l.n != null ? 'Vigiando ' + l.n + ' campanha(s).' : '') + ' Última checagem: agora.') }
    if (mem.cmd == 'info') { mem.cmd = ''; await tgSend(APX.info(live, { on: live.on, cloud: true }).join('\n\n')) }
    if (mem.cmd2 && mem.cmd2.length) {
      const list = mem.cmd2.splice(0, 5);
      for (const x of list) {
        try {
          const B = out.B || APX.build(await io.raw(), cfg, now), q = x.q.replace(/^a campanha\s+/, '').replace(/[“”"]/g, '').trim();
          const all = Object.values(B.camps), hit = all.filter(c => String(c.cid) == q || String(c.name || '').toLowerCase().includes(q));
          if (hit.length != 1) { await tgSend(hit.length ? 'Achei mais de uma campanha com "' + q + '": ' + hit.slice(0, 6).map(c => c.name).join('; ') + '. Escreva um pedaço maior do nome.' : 'Não achei campanha com "' + q + '".'); continue }
          const c = hit[0]; await io.set(c.cid, { status: x.op });
          APX.logAct(mem, { type: x.op == 'PAUSED' ? 'pause' : 'react', cid: c.cid, name: c.name, why: 'Você mandou pelo Telegram.', nums: {} }, 'ok');
          if (x.op == 'PAUSED') mem.pausedBy[c.cid] = { at: now, p7: 0, user: 1 }; else delete mem.pausedBy[c.cid];
          await tgSend((x.op == 'PAUSED' ? '⏸ Desativei "' : '▶️ Ativei "') + c.name + '".');
        } catch (e) { await tgSend('❌ Não consegui: ' + String(e && e.message || e).slice(0, 140)) }
      }
    }
    await morning(cfg, mem, out.B, now);
  }
  mem.cloud = { at: now, run: E.GITHUB_RUN_NUMBER || 0 };
  { let gt; try { await Promise.race([guard(mem, now, io), new Promise(r => { gt = setTimeout(r, 150000); gt.unref && gt.unref() })]) } catch (e) { console.log('Guarda falhou:', e && e.message || e) } clearTimeout(gt) } /* no maximo 2,5 min; nunca segura a gravacao da memoria do Apex */
  wr('memory.json', mem);
  console.log('Apex ok', JSON.stringify(mem.last || {}));
}

/* ---------- Guarda (v63.152): com o computador desligado, confere os links dos anuncios e as paginas no ar. SO LE e so avisa pelo Telegram.
   Nao faz parte das regras do Apex e nunca mexe em campanha. Um erro so e avisado se continuar na segunda conferida (25 s depois); o mesmo aviso nao repete por 6 horas; quando some, avisa que resolveu. */
async function guard(mem, now, io) {
  const g = rd('guard.json', null); /* escrito so pelo app do computador */ if (!g || g.on === false || !Array.isArray(g.pages) || !E.TG_CHAT || !E.TG_TOKEN) return;
  let G; try { G = require('./guard.js') } catch (e) { return }
  const S = mem.guard && typeof mem.guard == 'object' ? mem.guard : (mem.guard = {}); S.sent = S.sent || {};
  let ads = null; try { const m = await io.utm(); ads = Object.keys(m).map(id => ({ id, name: m[id].n, camp: m[id].c, links: m[id].l || [] })) } catch (e) { ads = null } /* token vencido: o proprio Apex ja avisa */
  if (!g.pages.length && !(ads && ads.length)) return;
  const once = () => G.run({ pages: g.pages, hosts: g.hosts || [], ads, get: u => G.nodeGet(u) });
  const R = await once(); if (R.net && !R.net.ok && R.net.err) return; /* a nuvem ficou sem rede: nao e defeito das paginas */
  const mute = new Set(Array.isArray(g.mute) ? g.mute : []); /* o que voce mandou ignorar no app tambem fica quieto aqui */
  let errs = R.probs.filter(p => p.sev == 'err' && !mute.has(p.k));
  if (errs.length) { await new Promise(r => setTimeout(r, +E.SL_GUARD_WAIT >= 0 && E.SL_GUARD_WAIT !== undefined ? +E.SL_GUARD_WAIT : 25000)); const R2 = await once(), k2 = new Set(R2.probs.filter(p => p.sev == 'err').map(p => p.k)); errs = errs.filter(p => k2.has(p.k)) }
  for (const k of mute) delete S.sent[k]; /* ignorado some em silencio, sem "resolvido" */
  const live = new Set(errs.map(p => p.k)), fresh = errs.filter(p => !(S.sent[p.k] && now - S.sent[p.k].at < 6 * 36e5)), gone = Object.keys(S.sent).filter(k => !live.has(k));
  if (fresh.length) { for (const p of fresh) S.sent[p.k] = { at: now, t: p.t }; await tgSend(G.text({ probs: fresh })) }
  if (gone.length) { const L = gone.map(k => S.sent[k]).filter(x => x && now - x.at < 2 * 864e5); for (const k of gone) delete S.sent[k]; if (L.length) await tgSend('✅ Guarda: resolvido\n' + L.map(x => '• ' + x.t).join('\n')) }
  S.at = now; S.n = R.n; S.bad = errs.map(p => ({ k: p.k, t: p.t, d: p.d })).slice(0, 12);
}

/* resumo da manha: uma vez por dia */
async function morning(cfg, mem, B, now) {
  const today = APX.spDay(now), hr = APX.hourSP(now); if (!B || mem.sentDay == today || hr < (cfg.morning == null ? 8 : cfg.morning)) return;
  mem.sentDay = today;
  const Cs = Object.values(B.camps); const sum = k => Cs.reduce((q, c) => q + (c.Y[k] || 0), 0);
  const spend = sum('spend'), rev = sum('rev'), profit = sum('profit'), main = sum('main');
  const acts = mem.hist.filter(h => now - h.at < 24 * 36e5 && (h.status == 'ok' || h.status == 'obs'));
  const base = '☀️ Resumo de ontem\nLucro ' + APX.brl(profit) + ' · Faturamento ' + APX.brl(rev) + ' · Gasto ' + APX.brl(spend) + ' · ' + main + ' vendas.\n' + (acts.length ? (acts.some(h => h.status == 'obs') ? 'Eu estava só observando. Teria feito: ' : 'Ações: ') + acts.slice(0, 6).map(h => ({ pause: 'pausar', scale: 'aumentar', down: 'diminuir', react: 'reativar', dup: 'duplicar', manual: 'você mudou', reset: 'voltar ao inicial' }[h.type] || h.type) + ' ' + h.name).join('; ') + '.' : 'Não precisei mexer em nada.');
  let text = base;
  const ai = claude('Escreva em português do Brasil, em até 5 linhas curtas e simples, o resumo da manhã para o dono das campanhas. Dados de ontem: ' + JSON.stringify({ lucro: profit, faturamento: rev, gasto: spend, vendas: main, acoes: acts.slice(0, 8).map(h => ({ tipo: h.type, campanha: h.name, motivo: h.why, resultado: h.out && h.out.t })), licoes: mem.les.slice(0, 6).map(l => l.t) }) + '\nDepois, se aprendeu algo útil e novo, devolva até 2 lições curtas. Responda só JSON: {"resumo":"...","licoes":["..."]}', 'Você é o ' + cfg.name + ', gestor de tráfego pago. Sem enrolação.', 120000);
  const j = jparse(ai); if (j && j.resumo) { text = '☀️ ' + String(j.resumo).slice(0, 900); (Array.isArray(j.licoes) ? j.licoes : []).slice(0, 2).forEach(t => { if (t && String(t).length > 8) APX.addLesson(mem, String(t).slice(0, 240), 'auto', '') }) }
  /* v63.154: o que o Apex aprendeu (no maximo 3 linhas; so conselho e duvidas, nunca acao) */
  try { const LL = require('./apexlearn.js').morning(mem); if (LL.length) text += '\n\n' + LL.join('\n') } catch (e) { }
  await tgSend(text);
}

main().catch(async e => { console.error('Apex falhou:', e && e.stack || e); try { await tgSend('⚠️ O Apex na nuvem teve um erro: ' + String(e && e.message || e).slice(0, 200)) } catch { } process.exit(1) });
