/* Apex no computador: instalacao da nuvem (GitHub), Telegram, chave do Claude e chat. */
const fs = require('fs'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
const nacl = require('./nacl.js');

/* ---------- caixa selada (libsodium crypto_box_seal) para guardar segredos no GitHub ---------- */
function blake2b(input, outlen) {
  const M = (1n << 64n) - 1n, IV = [0x6a09e667f3bcc908n, 0xbb67ae8584caa73bn, 0x3c6ef372fe94f82bn, 0xa54ff53a5f1d36f1n, 0x510e527fade682d1n, 0x9b05688c2b3e6c1fn, 0x1f83d9abfb41bd6bn, 0x5be0cd19137e2179n];
  const S = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], [14, 10, 4, 8, 9, 15, 13, 6, 1, 12, 0, 2, 11, 7, 5, 3], [11, 8, 12, 0, 5, 2, 15, 13, 10, 14, 3, 6, 7, 1, 9, 4], [7, 9, 3, 1, 13, 12, 11, 14, 2, 6, 5, 10, 4, 0, 15, 8], [9, 0, 5, 7, 2, 4, 10, 15, 14, 1, 11, 12, 6, 8, 3, 13], [2, 12, 6, 10, 0, 11, 8, 3, 4, 13, 7, 5, 15, 14, 1, 9], [12, 5, 1, 15, 14, 13, 4, 10, 0, 7, 6, 3, 9, 2, 8, 11], [13, 11, 7, 14, 12, 1, 3, 9, 5, 0, 15, 4, 8, 6, 2, 10], [6, 15, 14, 9, 11, 3, 0, 8, 12, 2, 13, 7, 1, 4, 10, 5], [10, 2, 8, 4, 7, 6, 1, 5, 15, 11, 9, 14, 3, 12, 13, 0]];
  const rot = (x, n) => ((x >> BigInt(n)) | (x << BigInt(64 - n))) & M;
  const h = IV.slice(); h[0] ^= 0x01010000n ^ BigInt(outlen);
  const data = Buffer.from(input), blocks = Math.max(1, Math.ceil(data.length / 128));
  let t = 0n;
  for (let b = 0; b < blocks; b++) {
    const blk = Buffer.alloc(128); data.copy(blk, 0, b * 128, Math.min(data.length, (b + 1) * 128));
    const last = b == blocks - 1; t = last ? BigInt(data.length) : t + 128n;
    const m = []; for (let i = 0; i < 16; i++) m.push(blk.readBigUInt64LE(i * 8));
    const v = h.concat(IV); v[12] ^= t & M; v[13] ^= t >> 64n; if (last) v[14] ^= M;
    const G = (a, b2, c, d, x, y) => { v[a] = (v[a] + v[b2] + x) & M; v[d] = rot(v[d] ^ v[a], 32); v[c] = (v[c] + v[d]) & M; v[b2] = rot(v[b2] ^ v[c], 24); v[a] = (v[a] + v[b2] + y) & M; v[d] = rot(v[d] ^ v[a], 16); v[c] = (v[c] + v[d]) & M; v[b2] = rot(v[b2] ^ v[c], 63) };
    for (let r = 0; r < 12; r++) { const s = S[r % 10]; G(0, 4, 8, 12, m[s[0]], m[s[1]]); G(1, 5, 9, 13, m[s[2]], m[s[3]]); G(2, 6, 10, 14, m[s[4]], m[s[5]]); G(3, 7, 11, 15, m[s[6]], m[s[7]]); G(0, 5, 10, 15, m[s[8]], m[s[9]]); G(1, 6, 11, 12, m[s[10]], m[s[11]]); G(2, 7, 8, 13, m[s[12]], m[s[13]]); G(3, 4, 9, 14, m[s[14]], m[s[15]]) }
    for (let i = 0; i < 8; i++) h[i] ^= v[i] ^ v[i + 8];
  }
  const out = Buffer.alloc(64); for (let i = 0; i < 8; i++) out.writeBigUInt64LE(h[i], i * 8); return out.subarray(0, outlen);
}
function sealedBox(msg, pkB64) {
  const pk = new Uint8Array(Buffer.from(pkB64, 'base64')), kp = nacl.box.keyPair();
  const nonce = new Uint8Array(blake2b(Buffer.concat([Buffer.from(kp.publicKey), Buffer.from(pk)]), 24));
  const box = nacl.box(new Uint8Array(Buffer.from(String(msg), 'utf8')), nonce, pk, kp.secretKey);
  return Buffer.concat([Buffer.from(kp.publicKey), Buffer.from(box)]).toString('base64');
}

const WORKFLOW = `name: Apex
on:
  schedule:
    - cron: '2,32 * * * *'
    - cron: '55 2 * * *'
  workflow_dispatch:
concurrency:
  group: apex
  cancel-in-progress: false
permissions:
  contents: write
jobs:
  vigiar:
    runs-on: ubuntu-latest
    timeout-minutes: 12
    steps:
      - uses: actions/checkout@v4
      - name: Apex
        run: node apex/run/apexcloud.js
        env:
          FB_TOKEN: \${{ secrets.FB_TOKEN }}
          FB_ACCT: \${{ secrets.FB_ACCT }}
          FB_VER: \${{ secrets.FB_VER }}
          CK_ID: \${{ secrets.CK_ID }}
          CK_SEC: \${{ secrets.CK_SEC }}
          TG_TOKEN: \${{ secrets.TG_TOKEN }}
          TG_CHAT: \${{ secrets.TG_CHAT }}
          CLAUDE_CODE_OAUTH_TOKEN: \${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
          GITHUB_RUN_NUMBER: \${{ github.run_number }}
      - name: Guardar memoria
        if: always()
        run: |
          git config user.name "apex"
          git config user.email "apex@users.noreply.github.com"
          git add apex/memory.json
          git diff --cached --quiet || { git commit -q -m "memoria"; for i in 1 2 3 4; do git pull --rebase -X theirs -q && git push -q && break; git rebase --abort 2>/dev/null; sleep 3; done; }
`;
const FILES = ['guard.js', 'apexlearn.js', 'apex.js', 'apexio.js', 'trkx.js', 'apexcloud.js']; /* guard.js primeiro e apexcloud.js por ultimo: a nuvem nunca roda um programa pela metade */

module.exports = function (ipcMain, H) {
  const GH = () => process.env.SL_GH_URL || 'https://api.github.com', TGU = () => process.env.SL_TG_URL || 'https://api.telegram.org';
  const cc = (H.cc && H.cc()) || {};
  async function gh(pat, method, p, body) {
    const r = await fetch(GH() + p, { method, headers: { Authorization: 'Bearer ' + pat, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'SharkLab', 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch { }
    if (!r.ok && !(method == 'GET' && r.status == 404)) { const e = new Error((j && j.message) || ('Erro ' + r.status)); e.status = r.status; throw e }
    return { status: r.status, j };
  }
  const ver = () => crypto.createHash('sha1').update(FILES.map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n') + WORKFLOW).digest('hex').slice(0, 10);
  const okRepo = repo => /^[\w.-]+\/[\w.-]+$/.test(String(repo || '').trim());
  const errTxt = e => e && e.status == 401 ? 'O GitHub não aceitou a chave. Gere de novo e cole inteira.' : e && e.status == 403 ? 'A chave do GitHub não tem permissão. Marque as permissões Contents, Secrets e Workflows como "Read and write".' : e && e.status == 404 ? 'Não achei esse repositório. Confira o nome (usuário/nome) e se a chave foi liberada para ele.' : String(e && e.message || e);

  ipcMain.handle('ax:ghTest', async (_, { pat, repo }) => {
    try { repo = String(repo || '').trim(); if (!okRepo(repo) || !pat) return { ok: false, error: 'Preencha o repositório (usuário/nome) e a chave.' };
      const r = await gh(String(pat).trim(), 'GET', '/repos/' + repo); if (r.status == 404) return { ok: false, error: errTxt({ status: 404 }) };
      if (!r.j.private) return { ok: false, error: 'Esse repositório é público. Crie um PRIVADO, senão qualquer pessoa veria o histórico do Apex.' };
      if (r.j.permissions && !r.j.permissions.push) return { ok: false, error: errTxt({ status: 403 }) };
      return { ok: true, def: r.j.default_branch || 'main', name: r.j.full_name };
    } catch (e) { return { ok: false, error: errTxt(e) } }
  });
  async function putFile(pat, repo, p, content, msg) {
    const g = await gh(pat, 'GET', '/repos/' + repo + '/contents/' + p); const sha = g.status == 200 && g.j && g.j.sha;
    await gh(pat, 'PUT', '/repos/' + repo + '/contents/' + p, Object.assign({ message: msg || 'Apex', content: Buffer.from(content, 'utf8').toString('base64') }, sha ? { sha } : {}));
  }
  ipcMain.handle('ax:ver', () => ver());
  ipcMain.handle('ax:install', async (_, { pat, repo, secrets, config, onlyFiles }) => {
    const log = [];
    try {
      pat = String(pat || '').trim(); repo = String(repo || '').trim();
      const t = await gh(pat, 'GET', '/repos/' + repo); if (t.status != 200) return { ok: false, error: errTxt({ status: 404 }) };
      if (!t.j.private) return { ok: false, error: 'Esse repositório é público. Crie um PRIVADO.' };
      if (!onlyFiles) {
        const k = await gh(pat, 'GET', '/repos/' + repo + '/actions/secrets/public-key');
        if (!k.j || !k.j.key) return { ok: false, error: 'O GitHub não deu a chave para guardar os segredos. A chave precisa da permissão Secrets.' };
        let n = 0; for (const name of Object.keys(secrets || {})) { const v = String(secrets[name] || ''); if (!v) continue; if (!/^[A-Z0-9_]+$/.test(name)) continue; await gh(pat, 'PUT', '/repos/' + repo + '/actions/secrets/' + name, { encrypted_value: sealedBox(v, k.j.key), key_id: k.j.key_id }); n++ }
        log.push(n + ' segredos guardados com criptografia');
      }
      for (const f of FILES) await putFile(pat, repo, 'apex/run/' + f, fs.readFileSync(path.join(__dirname, f), 'utf8'), 'Apex: ' + f);
      await putFile(pat, repo, 'apex/run/VERSION', ver(), 'Apex: versão');
      log.push('programa do Apex enviado');
      await putFile(pat, repo, '.github/workflows/apex.yml', WORKFLOW, 'Apex: agenda');
      log.push('agenda de 30 em 30 minutos criada');
      if (config != null) { await putFile(pat, repo, 'apex/config.json', typeof config == 'string' ? config : JSON.stringify(config, null, 1), 'Apex: ajustes'); log.push('ajustes enviados') }
      if (!onlyFiles) { try { await gh(pat, 'POST', '/repos/' + repo + '/actions/workflows/apex.yml/dispatches', { ref: t.j.default_branch || 'main' }); log.push('primeira checagem pedida') } catch (e) { log.push('a primeira checagem vai rodar na próxima hora') } }
      return { ok: true, log, ver: ver() };
    } catch (e) { return { ok: false, error: errTxt(e), log } }
  });
  ipcMain.handle('ax:tgFind', async (_, { token }) => {
    try { const r = await fetch(TGU() + '/bot' + String(token || '').trim() + '/getUpdates', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"timeout":0}' }); const j = await r.json().catch(() => null);
      if (!j || !j.ok) return { ok: false, error: 'O Telegram não aceitou esse token. Copie inteiro, com os dois pontos.' };
      const ms = (j.result || []).map(u => u.message && u.message.chat).filter(Boolean); if (!ms.length) return { ok: false, error: 'Ainda não vi sua mensagem. Abra o robô no Telegram, toque em Iniciar e mande "oi". Depois toque aqui de novo.' };
      const c = ms[ms.length - 1]; return { ok: true, chat: String(c.id), who: c.first_name || c.username || '' };
    } catch (e) { return { ok: false, error: 'Sem conexão com o Telegram.' } }
  });
  ipcMain.handle('ax:tgSend', async (_, { token, chat, text }) => {
    try { const r = await fetch(TGU() + '/bot' + String(token || '').trim() + '/sendMessage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: String(chat || '').trim(), text: String(text || '').slice(0, 3900) }) }); const j = await r.json().catch(() => null); return { ok: !!(j && j.ok), error: j && !j.ok ? String(j.description || '') : '' } } catch (e) { return { ok: false, error: 'Sem conexão com o Telegram.' } }
  });
  ipcMain.handle('ax:claudeTok', async () => {
    try {
      if (process.platform == 'win32') { cp.spawn('cmd.exe', ['/c', 'start', 'Chave do Claude', 'cmd', '/k', 'claude setup-token'], { windowsHide: false, detached: true, stdio: 'ignore' }).unref(); return { ok: true } }
      return { ok: false, error: 'Abra um terminal e rode: claude setup-token' };
    } catch (e) { return { ok: false, error: String(e && e.message || e) } }
  });

  /* ---------- chat do Apex (usa o Claude do computador, pela assinatura) ---------- */
  const RUN = new Map();
  const kill = p => { try { if (process.platform == 'win32') cp.spawn('taskkill', ['/pid', String(p.pid), '/T', '/F'], { windowsHide: true }); else p.kill('SIGTERM') } catch { } };
  ipcMain.handle('ax:cancel', (_, { rid }) => { const r = RUN.get(String(rid || '')); if (r) { r.canceled = 1; kill(r.p) } return { ok: true } });
  ipcMain.handle('ax:run', async (e, { prompt, system, rid }) => {
    rid = String(rid || Date.now()); if (RUN.has(rid)) return { ok: false, error: 'Já estou respondendo.' };
    const b = cc.findBin ? await cc.findBin() : null; if (!b) return { ok: false, needInstall: 1 };
    const dir = path.join(H.userData(), 'apex'); try { fs.mkdirSync(dir, { recursive: true }) } catch { }
    const sysF = path.join(dir, 'sys.txt'); try { fs.writeFileSync(sysF, String(system || '')) } catch { }
    const wc = e.sender, send = o => { try { if (!wc.isDestroyed()) wc.send('ax:evt', Object.assign({ rid }, o)) } catch { } };
    return await new Promise(res => {
      const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--include-partial-messages', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--max-turns', '3', '--append-system-prompt-file', sysF];
      let p; try { p = cp.spawn(b.bin, args, { cwd: dir, env: cc.cleanEnv ? cc.cleanEnv() : process.env, windowsHide: true, shell: cc.needShell ? cc.needShell(b.bin) : false, stdio: ['pipe', 'pipe', 'pipe'] }) } catch (er) { return res({ ok: false, error: String(er.message || er) }) }
      const st = { p, canceled: 0 }; RUN.set(rid, st); let buf = '', err = '', final = null, text = '', lim = null;
      const tm = setTimeout(() => { st.timeout = 1; kill(p) }, 6 * 60 * 1000);
      const line = l => { if (!l.trim()) return; let o; try { o = JSON.parse(l) } catch { return }
        if (o.type == 'stream_event' && o.event && o.event.type == 'content_block_delta' && o.event.delta && o.event.delta.type == 'text_delta') { text += o.event.delta.text; send({ k: 'delta', t: o.event.delta.text }) }
        else if (o.type == 'rate_limit_event' && o.rate_limit_info && (require('./usage.js').note(o.rate_limit_info), 0));
        else if (o.type == 'rate_limit_event' && o.rate_limit_info && /reject|exceed|limit_reached/i.test(String(o.rate_limit_info.status || ''))) lim = o.rate_limit_info;
        else if (o.type == 'result') final = o };
      p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { line(buf.slice(0, i)); buf = buf.slice(i + 1) } });
      p.stderr.on('data', d => { err += d });
      p.on('error', er => { clearTimeout(tm); RUN.delete(rid); res({ ok: false, error: er.code == 'ENOENT' ? 'Não encontrei o Claude neste computador.' : String(er.message), needInstall: er.code == 'ENOENT' }) });
      p.on('close', () => { clearTimeout(tm); if (buf.trim()) line(buf); RUN.delete(rid);
        if (st.canceled) return res({ ok: false, canceled: 1 });
        if (st.timeout) return res({ ok: false, error: 'Demorou demais. Tente de novo.' });
        const out = (final && !final.is_error && String(final.result || '').trim()) || text.trim();
        if (final && final.is_error && !out) return res({ ok: false, error: /login/i.test(String(final.result)) ? 'O Claude não está conectado neste computador.' : lim ? 'O limite do seu plano do Claude acabou por agora. Volta em algumas horas.' : String(final.result || err).slice(0, 200) });
        if (!out) return res({ ok: false, error: lim ? 'O limite do seu plano do Claude acabou por agora.' : (String(err).slice(0, 160) || 'Sem resposta.') });
        res({ ok: true, text: out }) });
      try { p.stdin.on('error', () => { }); p.stdin.end(cc.sendIn(String(prompt || ''))) } catch { }
    });
  });
};
module.exports.sealedBox = sealedBox; module.exports.blake2b = blake2b; module.exports.FILES = FILES;
